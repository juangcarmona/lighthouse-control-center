import { test as base, expect } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';

const repository = process.env.LCC_E2E_REPOSITORY;
const issue = Number(process.env.LCC_E2E_ISSUE);
if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository ?? '') || !Number.isSafeInteger(issue) || issue < 1)
  throw Error('Explicit LCC_E2E_REPOSITORY and positive LCC_E2E_ISSUE are required.');
const origin = process.env.LCC_E2E_ORIGIN;
const issuePath = '/workspace/issues/' + repository + '/' + issue;
const controlsPath = '/api/issues/' + repository + '/' + issue + '/controls';

const test = base.extend({
  owner: [async ({ browser }, use) => {
    if (!process.env.LCC_E2E_REALM_FILE || !process.env.LCC_E2E_USER) throw Error('Explicit development realm file and user are required.');
    const realm = JSON.parse(await readFile(process.env.LCC_E2E_REALM_FILE, 'utf8'));
    const user = realm.users?.find(value => value.username === process.env.LCC_E2E_USER);
    const password = user?.credentials?.find(value => value.type === 'password')?.value;
    if (!password) throw Error('Selected development test user is unavailable.');
    const context = await browser.newContext({ baseURL: origin, ignoreHTTPSErrors: false });
    const page = await context.newPage();
    try {
      try {
        await page.goto('/');
        await page.getByRole('button', { name: 'Sign in', exact: true }).click();
        await page.locator('#username').fill(user.username);
        await page.locator('#password').fill(password);
        await page.locator('#kc-login').click();
        await page.waitForURL(url => url.origin === new URL(origin).origin && !url.pathname.startsWith('/signin'));
        expect((await context.request.get('/api/session')).status()).toBe(200);
      } catch { throw Error('Trusted development sign-in failed; login data and traces are intentionally not retained.'); }
      await page.close();
      await use(context);
    } finally { await context.close(); }
  }, { scope: 'worker' }],
  signedPage: async ({ owner }, use) => {
    const page = await owner.newPage();
    await use(page);
    await page.close();
  },
});

test('live repository discovery preserves source identity and collection coverage', async ({ signedPage: page }, info) => {
  await page.goto('/workspace/repositories');
  const repositoryLink = page.getByRole('link', { name: repository, exact: true });
  await expect(repositoryLink).toBeVisible();
  await repositoryLink.click();
  await expect(page).toHaveURL(url => url.pathname === '/workspace/repositories/' + repository);
  await expect(page.locator('.factory-issue').first()).toBeVisible();
  await expect(page.locator('#factory-count')).toContainText('issues');
  await expect(page.locator('#factory-projects')).toContainText('coverage');
  const source = await page.request.get('/api/factory/' + repository + '?number=' + issue);
  expect(source.status()).toBe(200);
  const exact = await source.json();
  expect(exact.availability).toBe('available');
  expect(exact.issues).toHaveLength(1);
  expect(exact.issues[0].number).toBe(issue);
  expect(exact.issues[0].sourceUrl).toBe('https://github.com/' + repository + '/issues/' + issue);
  await page.screenshot({ path: info.outputPath('repository.png') });
});

test('live issue context retains actual description conversation and source provenance', async ({ signedPage: page }, info) => {
  const response = await page.request.get('/api/issues/' + repository + '/' + issue);
  expect(response.status()).toBe(200);
  const source = await response.json();
  expect(source.availability).toBe('available');
  expect(source.issue.number).toBe(issue);
  await page.goto(issuePath);
  await expect(page.locator('#issue-title')).toHaveText(source.issue.title);
  await expect(page.locator('#issue-body')).not.toBeEmpty();
  await expect(page.locator('#conversation-coverage')).toContainText('Source');
  await expect(page.locator('#issue-comments > li')).toHaveCount(source.conversation.items.length);
  await expect(page.locator('#controls-status')).not.toHaveText(/^(Checking|Refreshing)/i);
  await page.screenshot({ path: info.outputPath('issue.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.header-identity strong')).not.toBeEmpty();
  await page.screenshot({ path: info.outputPath('issue-narrow.png') });
});

test('live action authority explains unavailable dependencies without granting a write', async ({ signedPage: page }, info) => {
  const observation = page.waitForResponse(response => new URL(response.url()).pathname === controlsPath && response.request().method() === 'GET', { timeout: 60_000 });
  await page.goto(issuePath);
  const source = await (await observation).json();
  await expect(page.locator('#controls-status')).not.toHaveText(/^(Checking|Refreshing)/i);
  if (source.availability === 'available' && typeof source.facts?.actor?.login === 'string' && source.facts.actor.login.trim()) {
    await expect(page.locator('.header-identity strong')).toHaveText(source.facts.actor.login.trim());
  }
  if (source.availability === 'available' && source.submissionAvailable === true && source.facts?.actions?.comment?.eligible === true) {
    await expect(page.getByLabel('Your comment or answer')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Review comment', exact: true })).toBeEnabled();
  }
  const blocked = source.availability !== 'available' || Object.values(source.facts?.actions ?? {}).some(action => !action.eligible);
  test.skip(!blocked, 'This configured source has no unavailable action prerequisite; the negative example needs another scope.');
  await expect(page.locator('#control-actions button:disabled').first()).toBeVisible();
  await expect(page.locator('#mission-actions')).toContainText(/unavailable|permission|authority|supported/i);
  await page.screenshot({ path: info.outputPath('action-authority.png') });
  await info.attach('source-authority', { body: Buffer.from(JSON.stringify({ availability: source.availability, reason: source.reason,
    missingReadScopes: source.missingReadScopes, sourceWritePerformed: false })), contentType: 'application/json' });
});

test('live anonymous denial returns no protected issue information', async ({ request }) => {
  const response = await request.get('/api/issues/' + repository + '/' + issue, { maxRedirects: 0 });
  expect([401, 403]).toContain(response.status());
  expect(await response.text()).not.toContain('"issue"');
});

test('live delivery evidence distinguishes an exact integrated result from an unmerged proposal', async ({ signedPage: page }, info) => {
  const pullNumber = Number(process.env.LCC_E2E_DELIVERY_PR);
  const proposalNumber = Number(process.env.LCC_E2E_UNMERGED_PROPOSAL_PR);
  const mergedRevision = process.env.LCC_E2E_MERGE_REVISION;
  test.skip(!process.env.LCC_E2E_DELIVERY_PR || !process.env.LCC_E2E_UNMERGED_PROPOSAL_PR || !mergedRevision,
    'Select an integrated PR, an unmerged proposal and an independently observed merge revision.');
  expect(Number.isSafeInteger(pullNumber) && pullNumber > 0).toBe(true);
  expect(Number.isSafeInteger(proposalNumber) && proposalNumber > 0 && proposalNumber !== pullNumber).toBe(true);
  expect(mergedRevision).toMatch(/^[a-f0-9]{40}$/);
  info.annotations.push({ type: 'requirement', description: 'FR-DELIVERY-EVIDENCE / issue #56' });
  const methods = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.origin === new URL(origin).origin && url.pathname.startsWith('/api/')) methods.push(request.method());
  });
  const evidencePath = '/api/issues/' + repository + '/' + issue + '/evidence';
  await page.goto(issuePath);
  await expect(page.locator('#issue-body')).not.toBeEmpty();
  const pending = page.waitForResponse(response => new URL(response.url()).pathname === evidencePath
    && response.request().method() === 'GET', { timeout: 60000 });
  await page.locator('.issue-evidence-details > summary').click();
  const response = await pending;
  expect(response.status()).toBe(200);
  const evidence = await response.json();
  expect(evidence.availability).toBe('available');
  expect(Number.isSafeInteger(evidence.repositoryId) && evidence.repositoryId > 0).toBe(true);
  expect(Number.isSafeInteger(evidence.issueId) && evidence.issueId > 0).toBe(true);
  const pull = evidence.pullRequests.find(value => value.number === pullNumber);
  const proposal = evidence.pullRequests.find(value => value.number === proposalNumber);
  expect(pull?.availability).toBe('available');
  expect(pull.sourceUrl).toBe('https://github.com/' + repository + '/pull/' + pullNumber);
  expect(pull.headRevision).toMatch(/^[a-f0-9]{40}$/);
  expect(proposal?.integration.availability).toBe('unconfirmed');
  expect(proposal.integration.revision).toBeNull();
  const integrated = pull.integration;
  expect(integrated.availability).toBe('available');
  expect(integrated.revision).toBe(mergedRevision);
  expect(integrated.targetBranch).toBe(integrated.defaultBranch);
  expect(integrated.checks.some(check => check.revisionBinding === 'exact'
    && check.headRevision === mergedRevision && check.status === 'completed' && check.conclusion === 'success')).toBe(true);
  expect(integrated.runs.length).toBeGreaterThan(0);
  for (const run of integrated.runs) {
    expect(run.revision).toBe(mergedRevision);
    expect(run.branch).toBe(integrated.defaultBranch);
    expect(run.event).toBe('push');
    expect(Number.isSafeInteger(run.attempt) && run.attempt > 0).toBe(true);
    expect(run.sourceUrl).toBe('https://github.com/' + repository + '/actions/runs/' + run.id);
  }
  const card = page.locator('#related-pr-' + pullNumber);
  await card.getByText('Integration and exact-commit observations', { exact: true }).click();
  await expect(card).toContainText('Integrated revision: ' + mergedRevision);
  await expect(card.getByRole('link', { name: 'Inspect integrated commit' }))
    .toHaveAttribute('href', 'https://github.com/' + repository + '/commit/' + mergedRevision);
  await expect(card).toContainText('Deployment evidence is unavailable');
  await expect(card).toContainText('not delivery acceptance');
  await expect(page.locator('#later-stage-capabilities')).toContainText('does not expose typed Implement, Integrate or Review actions');
  await expect(page.locator('#later-stage-capabilities button')).toHaveCount(0);
  for (const width of [1440, 390]) for (const theme of ['light', 'dark']) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(value => document.documentElement.dataset.lhTheme = value, theme);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await card.locator('h3').scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath('live-integration-' + width + '-' + theme + '.png') });
  }
  expect(methods.length).toBeGreaterThan(0);
  expect(methods.every(method => method === 'GET')).toBe(true);
  const sourceEvidence = {
    requirement: 'FR-DELIVERY-EVIDENCE',
    repository, issue, repositoryId: evidence.repositoryId, issueId: evidence.issueId,
    observedAt: evidence.observedAt, conversationPage: evidence.conversationPage,
    pullRequest: pullNumber, headRevision: pull.headRevision, mergedRevision,
    unmergedProposal: proposalNumber, checks: integrated.checks, runs: integrated.runs,
    reports: evidence.reports.map(report => ({ commentId: report.commentId, availability: report.availability,
      runId: report.runId, attempt: report.attempt, reason: report.reason })),
    sourceWritePerformed: false, limits: evidence.scope,
  };
  const evidenceFile = info.outputPath('source-delivery.json');
  await writeFile(evidenceFile, JSON.stringify(sourceEvidence, null, 2) + '\n');
  await info.attach('source-delivery', { path: evidenceFile, contentType: 'application/json' });
});

test('live prepared comment recovery keeps confirmation beside the editor without sending', async ({ signedPage: page }, info) => {
  const expected = process.env.LCC_E2E_PREPARED_ACTION_ID;
  test.skip(!expected, 'Select an existing prepared action explicitly; this case never prepares or sends one.');
  expect(expected).toMatch(/^[a-f0-9]{32}$/);
  const operations = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname === controlsPath && request.method() === 'POST') operations.push(request.postDataJSON()?.operation);
  });
  await page.goto(issuePath);
  await expect(page.getByRole('button', { name: 'Recover previous action', exact: true })).toBeEnabled();
  const receipt = page.waitForResponse(response => new URL(response.url()).pathname === controlsPath && response.request().method() === 'POST'
    && response.request().postDataJSON()?.operation === 'receipt', { timeout: 60_000 });
  await page.getByRole('button', { name: 'Recover previous action', exact: true }).click();
  const recovered = await (await receipt).json();
  expect(recovered.availability).toBe('available');
  expect(recovered.id).toBe(expected);
  expect(recovered.journalState).toBe('prepared');
  expect(recovered.intent?.action).toBe('comment');
  const composer = page.locator('#comment-composer');
  await expect(composer.locator('[role="status"]')).toContainText('Nothing has been sent');
  await expect(composer.getByRole('region', { name: 'Action confirmation', exact: true })).toContainText(recovered.intent.body);
  const confirm = composer.getByRole('button', { name: 'Confirm and send', exact: true });
  await expect(confirm).toBeFocused();
  await expect(confirm).toBeInViewport();
  await expect(page.locator('#conversation-history')).not.toHaveAttribute('open', '');
  await expect(page.locator('#issue-description-details')).not.toHaveAttribute('open', '');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['Light', 'Dark']) {
      await page.getByRole('button', { name: theme + ' appearance', exact: true }).click();
      await confirm.scrollIntoViewIfNeeded();
      await expect(confirm).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(`prepared-${width}-${theme.toLowerCase()}.png`) });
    }
  }
  expect(operations).toEqual(['receipt']);
  await info.attach('prepared-comment-recovery', { body: Buffer.from(JSON.stringify({ actionId: recovered.id,
    journalState: recovered.journalState, sourceWritePerformed: false, prepareRequests: 0, submitRequests: 0 })), contentType: 'application/json' });
});

test('live uncertain comment recovery keeps the original result beside the editor without resending', async ({ signedPage: page }, info) => {
  const expected = process.env.LCC_E2E_UNCERTAIN_ACTION_ID;
  test.skip(!expected, 'Select an existing uncertain action explicitly; this case never prepares or submits one.');
  expect(expected).toMatch(/^[a-f0-9]{32}$/);
  const operations = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname === controlsPath && request.method() === 'POST') operations.push(request.postDataJSON()?.operation);
  });
  await page.goto(issuePath);
  await expect(page.getByRole('button', { name: 'Recover previous action', exact: true })).toBeEnabled();
  const responseFor = operation => page.waitForResponse(response => new URL(response.url()).pathname === controlsPath
    && response.request().method() === 'POST' && response.request().postDataJSON()?.operation === operation, { timeout: 60_000 });
  const receipt = responseFor('receipt');
  await page.getByRole('button', { name: 'Recover previous action', exact: true }).click();
  const recovered = await (await receipt).json();
  expect(recovered.availability).toBe('available');
  expect(recovered.id).toBe(expected);
  expect(recovered.journalState).toBe('uncertain');
  expect(recovered.intent?.action).toBe('comment');
  const composer = page.locator('#comment-composer');
  const status = composer.locator('[role="status"]');
  await expect(status).toContainText('The source result is not yet confirmed');
  await expect(status).toBeFocused();
  await expect(status).toBeInViewport();
  await expect(composer.getByRole('region', { name: 'Action confirmation', exact: true })).toContainText(recovered.intent.body);
  await expect(page.getByRole('button', { name: 'Confirm and send', exact: true })).toHaveCount(0);
  const reconciliation = responseFor('reconcile');
  await composer.getByRole('button', { name: 'Reconcile source result', exact: true }).click();
  const reconciled = await (await reconciliation).json();
  expect(reconciled.availability).toBe('available');
  expect(reconciled.id).toBe(expected);
  expect(reconciled.intent).toEqual(recovered.intent);
  expect(reconciled.journalState).toBe('uncertain');
  expect(reconciled.receipt?.state).toBe('unknown');
  await expect(status).toContainText('The source result is not yet confirmed');
  await expect(status).toBeFocused();
  await expect(status).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Confirm and send', exact: true })).toHaveCount(0);
  await expect(page.locator('#conversation-history')).not.toHaveAttribute('open', '');
  await expect(page.locator('#issue-description-details')).not.toHaveAttribute('open', '');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['Light', 'Dark']) {
      await page.getByRole('button', { name: theme + ' appearance', exact: true }).click();
      await status.scrollIntoViewIfNeeded();
      await expect(status).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(`uncertain-${width}-${theme.toLowerCase()}.png`) });
    }
  }
  expect(operations).toEqual(['receipt', 'reconcile']);
  await info.attach('uncertain-comment-recovery', { body: Buffer.from(JSON.stringify({ actionId: reconciled.id,
    journalState: reconciled.journalState, receiptState: reconciled.receipt.state, sourceWritePerformed: false,
    prepareRequests: 0, submitRequests: 0, receiptRequests: 1, reconcileRequests: 1 })), contentType: 'application/json' });
});

test('live ordinary comment is confirmed by its source identity without continuation', async ({ signedPage: page }, info) => {
  test.skip(process.env.LCC_E2E_ALLOW_COMMENT !== 'true', 'Actual comment publication requires explicit opt-in on the selected issue.');
  const operations = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname === controlsPath && request.method() === 'POST') operations.push(request.postDataJSON()?.operation);
  });
  const source = await (await page.request.get(controlsPath)).json();
  expect(source.availability, 'Actual source preflight is required; unavailable authority is not a successful comment test.').toBe('available');
  expect(source.facts?.actions?.comment?.eligible).toBe(true);
  expect(source.submissionAvailable).toBe(true);
  await test.step('Open the issue and wait for current comment authority', async () => {
    await page.goto(issuePath, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', { name: 'Review comment', exact: true })).toBeEnabled();
  });
  const previous = await test.step('Recover the existing journal before preparing another action', async () => {
    const recovered = page.waitForResponse(response => response.url().endsWith(controlsPath) && response.request().method() === 'POST'
      && response.request().postDataJSON()?.operation === 'receipt');
    await page.getByRole('button', { name: 'Recover previous action', exact: true }).click();
    const previous = await (await recovered).json();
    expect(previous.availability).toBe('available');
    if (previous.receipt?.state !== 'comment-published') expect(['claimed', 'uncertain']).not.toContain(previous.journalState);
    return previous;
  });
  const confirmPrepared = process.env.LCC_E2E_CONFIRM_PREPARED === 'true';
  if (confirmPrepared) {
    expect(previous.journalState).toBe('prepared');
    expect(previous.intent?.action).toBe('comment');
    expect(previous.intent?.actorId).toBe(source.facts.actor.id);
    expect(previous.intent?.repository?.name).toBe(repository.toLowerCase());
    expect(previous.intent?.issue?.number).toBe(issue);
    expect(previous.intent?.scope).toBe('comment-only');
    expect(previous.intent?.body).toMatch(/^Lighthouse Control Center E2E: ordinary comment confirmation \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\. This action requests no continuation\.$/);
  }
  const body = confirmPrepared ? previous.intent.body
    : 'Lighthouse Control Center E2E: ordinary comment confirmation ' + new Date().toISOString() + '. This action requests no continuation.';
  const confirmation = page.getByRole('region', { name: 'Action confirmation', exact: true });
  await test.step('Prepare an ordinary comment without dispatching continuation', async () => {
    if (!confirmPrepared) {
      await page.getByLabel('Your comment or answer').fill(body);
      const prepared = page.waitForResponse(response => new URL(response.url()).pathname === controlsPath
        && response.request().method() === 'POST' && response.request().postDataJSON()?.operation === 'prepare', { timeout: 45000 });
      await page.getByRole('button', { name: 'Review comment', exact: true }).click();
      const preparation = await (await prepared).json();
      expect(preparation.availability, preparation.reason ?? 'Current preparation must be verified.').toBe('available');
      expect(preparation.journalState).toBe('prepared');
      expect(preparation.intent?.body).toBe(body);
    }
    await expect(confirmation).toContainText('does not resume work');
    await expect(confirmation).toContainText(body);
    await expect(page.getByRole('button', { name: 'Confirm and send', exact: true })).toBeEnabled();
  });
  const result = await test.step('Send once and inspect the actual source receipt', async () => {
    const submitted = page.waitForResponse(response => response.url().endsWith(controlsPath) && response.request().method() === 'POST'
      && response.request().postDataJSON()?.operation === 'submit', { timeout: 45000 });
    await page.getByRole('button', { name: 'Confirm and send', exact: true }).click();
    return (await submitted).json();
  });
  expect(result.receipt?.state).toBe('comment-published');
  expect(result.intent?.action).toBe('comment');
  expect(result.receipt?.questionResolved).toBe(false);
  expect(operations.filter(value => value === 'submit')).toHaveLength(1);
  expect(operations.filter(value => value === 'prepare')).toHaveLength(confirmPrepared ? 0 : 1);
  await expect(confirmation).toContainText('GitHub confirmed that the comment was published.');
  await expect(page.getByRole('button', { name: 'Confirm and send', exact: true })).toHaveCount(0);
  await confirmation.screenshot({ path: info.outputPath('confirmed-comment.png') });
  await page.getByRole('button', { name: 'Refresh source', exact: true }).click();
  await expect(page.locator('#issue-comments')).toContainText(body);
  await info.attach('confirmed-source-comment', { body: Buffer.from(JSON.stringify({ commentId: result.receipt.commentId,
    source: result.receipt.source, actingUserId: result.actingUserId, questionResolved: false, sourceWritePerformed: true,
    prepareOrSubmitRequests: operations.filter(value => ['prepare', 'submit'].includes(value)).length })), contentType: 'application/json' });
  await page.locator('#source-comment-' + result.receipt.commentId).screenshot({ path: info.outputPath('source-comment.png') });
});

test('live ordinary comment recovery confirms the existing source result without resending', async ({ signedPage: page }, info) => {
  const expectedId = Number(process.env.LCC_E2E_RECOVER_COMMENT_ID);
  test.skip(!Number.isSafeInteger(expectedId) || expectedId < 1, 'Recovery needs the exact source comment ID of a previously submitted action.');
  let submissions = 0;
  page.on('request', request => {
    if (new URL(request.url()).pathname === controlsPath && request.method() === 'POST'
        && ['prepare', 'submit'].includes(request.postDataJSON()?.operation)) submissions++;
  });
  await page.goto(issuePath, { waitUntil: 'domcontentloaded' });
  const recover = page.getByRole('button', { name: 'Recover previous action', exact: true });
  await expect(recover).toBeEnabled();
  const response = page.waitForResponse(value => new URL(value.url()).pathname === controlsPath
    && value.request().method() === 'POST' && value.request().postDataJSON()?.operation === 'receipt', { timeout: 45000 });
  await recover.click();
  let result = await (await response).json();
  expect(result.availability).toBe('available');
  expect(result.intent?.action).toBe('comment');
  if (result.receipt?.state !== 'comment-published') {
    const reconciled = page.waitForResponse(value => new URL(value.url()).pathname === controlsPath
      && value.request().method() === 'POST' && value.request().postDataJSON()?.operation === 'reconcile', { timeout: 45000 });
    await page.getByRole('button', { name: 'Reconcile source result', exact: true }).click();
    result = await (await reconciled).json();
  }
  expect(result.receipt?.state).toBe('comment-published');
  expect(result.receipt?.commentId).toBe(expectedId);
  expect(result.receipt?.source).toBe('https://github.com/' + repository + '/issues/' + issue + '#issuecomment-' + expectedId);
  expect(result.receipt?.questionResolved).toBe(false);
  const confirmation = page.getByRole('region', { name: 'Action confirmation', exact: true });
  await expect(confirmation).toContainText('GitHub confirmed that the comment was published.');
  await expect(page.getByRole('button', { name: 'Confirm and send', exact: true })).toHaveCount(0);
  await expect(page.locator('#source-comment-' + expectedId)).toContainText(result.intent.body);
  expect(submissions).toBe(0);
  await info.attach('recovered-source-comment', { body: Buffer.from(JSON.stringify({ commentId: expectedId,
    source: result.receipt.source, actingUserId: result.actingUserId, questionResolved: false,
    sourceWritePerformed: false, prepareOrSubmitRequests: submissions })), contentType: 'application/json' });
  await confirmation.screenshot({ path: info.outputPath('recovered-comment.png') });
});
