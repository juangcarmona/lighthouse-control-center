import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { mkdir } from 'node:fs/promises';
import { readPracticeAssessment } from '../../src/workspace-tools/practice-assessment.mjs';
import { input, fixture as practiceSource } from '../fixtures/practice-source.mjs';
const origin = `http://127.0.0.1:${process.env.LHCC_ISSUE_FIXTURE_PORT || '5171'}`;
const repository = 'example/a-very-long-repository-name-for-engineering-health-evidence-inspection';
const observedAt = '2026-11-11T00:00:00Z';
const screenshotDir = process.env.LIGHTHOUSE_EVIDENCE_DIR || 'test-results/evidence/screenshots';
async function fixture(page) {
  const state = { denied: false, unavailable: false, accountUnavailable: false, tokenUnavailable: false, holdOutputResponse: false, outputRequests: 0, outputStarted: undefined, releaseOutputResponse: undefined, scope: 'health-demo', sourceScope: 'health-demo', runName: 'Verify workspace', methods: [], paths: [], coverage: {
    availability: 'available', percentage: 82.5, linesCovered: 165, linesValid: 200,
    scope: 'Lhcc.Web.Tests exercising Lhcc.Modules.Workspace and Lhcc.Web', sourceCommit: 'a'.repeat(40), testedCommit: 'b'.repeat(40),
    dataScope: 'health-demo', runId: 42, attempt: 2, observedAt, runUrl: 'https://github.com/' + repository + '/actions/runs/42'
  }, practiceScope: 'health-demo', practiceDenied: false, practiceUnavailable: false,
    practiceDelay: 0, dashboardUrl: null };
  state.practiceFacts = await readPracticeAssessment({ ...input, repository }, practiceSource({ repository }));
  await page.route('**/health.js', route => readFile(new URL('../../src/web/public/health.js', import.meta.url), 'utf8').then(body => route.fulfill({ body, contentType: 'text/javascript' })));
  await page.route('**/health.css', route => readFile(new URL('../../src/web/public/health.css', import.meta.url), 'utf8').then(body => route.fulfill({ body, contentType: 'text/css' })));
  await page.route('**/workspace/health**', async route => {
    const html = await readFile(new URL('../../src/web/public/health.html', import.meta.url), 'utf8');
    const context = state.dashboardUrl || state.withDisplayContext ? `<meta name="lcc-display-context" content='${JSON.stringify({ dataScope: state.scope, actingUserId: 1, expiresAt: new Date(Date.now() + 60000).toISOString(),
      repositories: [{ repository, issuesRead: true, actionsRead: true }], telemetryDashboardUrl: state.dashboardUrl })}'>` : '';
    await route.fulfill({ body: html.replace('</head>', context + '</head>').replace('<div id="health-results">', '<p>Demonstration data · browser fixture</p><div id="health-results">'), contentType: 'text/html' });
  });
  await page.route('**/api/**', async route => {
    state.methods.push(route.request().method()); const path = new URL(route.request().url()).pathname; state.paths.push(path);
    if (path === '/api/session') return route.fulfill({ json: { authenticated: true, displayName: 'Demonstration operator', idleDeadline: new Date(Date.now() + 600000).toISOString(), absoluteDeadline: new Date(Date.now() + 600000).toISOString() } });
    if (path === '/api/connections/github') return route.fulfill({ json: state.accountUnavailable ? { state: 'unavailable' } : { state: 'linked', login: 'demo', dataScope: state.scope, userId: 1, repositories: [
      { repository, availability: state.denied ? 'denied' : 'available', actionsRead: true, issuesRead: true },
      { repository: 'example/denied', availability: 'denied' }, { repository: 'example/unavailable', availability: 'unavailable' }] } });
    if (path.includes('/output-tokens/')) {
      state.outputRequests++;
      if (state.holdOutputResponse) await new Promise(resolve => { state.releaseOutputResponse = resolve; state.outputStarted?.(); });
      return route.fulfill(state.accountUnavailable || state.tokenUnavailable
      ? { status: 503, json: { availability: 'unavailable', reason: 'Matching telemetry evidence is unavailable.' } }
      : { json: { availability: 'available', repository, runId: 42, attempt: 2, outputTokens: 11760,
        sourceUrl: 'https://github.com/' + repository + '/actions/runs/42/attempts/2', revision: 'a'.repeat(40),
        sessionId: 'ses_fixture', observedAt, sourceUpdatedAt: observedAt } });
    }
    if (path === '/api/health/coverage/' + repository) return route.fulfill({ json: state.coverage ?? { availability: 'unknown', dataScope: state.scope, reason: 'No matching exact-attempt coverage report is available.' } });
    if (state.unavailable) return route.fulfill({ status: 503, json: {} });
    if (path.endsWith('/practices')) {
      if (state.practiceDelay) await new Promise(resolve => setTimeout(resolve, state.practiceDelay));
      return route.fulfill({ status: state.practiceDenied ? 403 : state.practiceUnavailable ? 503 : 200,
        json: { repository, availability: 'available', dataScope: state.practiceScope, actingUserId: 1, observedAt, facts: state.practiceFacts } });
    }
    return route.fulfill({ json: { dataScope: state.sourceScope, repositories: [{ repository, availability: 'available', observedAt,
      scope: 'Latest 20 workflow runs; not a complete delivery audit', runs: [{ id: 42, name: state.runName, status: 'completed', conclusion: 'failure', runAttempt: 2,
        url: 'https://github.com/' + repository + '/actions/runs/42', sourceRevision: 'a'.repeat(40), updatedAt: observedAt, event: 'workflow_dispatch' }] }] } });
  });
  return state;
}
test('health fleet to project to exact contributing source is read-only and honest', async ({ page }) => {
  const state = await fixture(page); state.runName = '<img src=x> Verify'; await page.goto(origin + '/workspace/health');
  await expect(page.getByRole('heading', { name: 'Needs investigation (1)' })).toBeVisible();
  await expect(page.locator('[data-repository="example/denied"]')).toContainText('Access denied');
  await expect(page.locator('[data-repository="example/unavailable"]')).toContainText('Evidence unavailable');
  await expect(page.locator('[data-repository="' + repository + '"]')).toContainText('deployment environment are not reported');
  await page.getByRole('button', { name: 'Needs investigation 1' }).click();
  await expect(page.locator('.health-row:visible')).toHaveCount(1);
  await page.getByRole('button', { name: 'Evidence unknown 2' }).click();
  await expect(page.locator('.health-row:visible')).toHaveCount(2);
  await page.getByRole('button', { name: 'All 3' }).click();
  await page.getByRole('searchbox', { name: 'Filter projects by repository' }).fill('denied');
  await expect(page.locator('.health-row:visible')).toHaveCount(1);
  await page.getByRole('searchbox', { name: 'Filter projects by repository' }).fill('');
  await page.getByRole('link', { name: repository, exact: true }).click();
  for (const title of ['Delivery', 'Engineering quality', 'Lighthouse adoption/autonomy', 'Resources']) await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  await page.getByRole('link', { name: '<img src=x> Verify', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Open exact contributing GitHub run' })).toHaveAttribute('href', 'https://github.com/' + repository + '/actions/runs/42');
  await expect(page.locator('.health-output-tokens')).toContainText('11,760');
  await expect(page.getByRole('link', { name: 'Open this exact run attempt' })).toHaveAttribute('href', 'https://github.com/' + repository + '/actions/runs/42/attempts/2');
  await expect(page.locator('.health-detail')).toContainText('Not supplied by this source observation');
  await expect(page.locator('.health-detail')).toContainText('numeric unit not applicable');
  await expect(page.locator('.health-detail img')).toHaveCount(0);
  await expect(page.locator('#health-results')).toContainText('Engineering and delivery history use separate private collections');
  expect(state.methods.every(method => method === 'GET')).toBe(true);
  expect(state.paths).toContain('/api/health/' + repository + '/runs/42/output-tokens/2');
});
test('missing output-token evidence stays unknown and never appears as zero', async ({ page }) => {
  const state = await fixture(page); state.tokenUnavailable = true;
  await page.goto(origin + '/workspace/health/' + repository + '/runs/42');
  await expect(page.locator('.health-output-tokens')).toContainText('Output tokens');
  await expect(page.locator('.health-output-tokens')).toContainText('Unknown');
  await expect(page.locator('.health-output-tokens')).toContainText('Matching telemetry evidence is unavailable.');
  await expect(page.locator('.health-output-tokens')).not.toContainText('0 tokens');
});
test('permission loss discards a pending token response and restored same-scope permission rereads it', async ({ page }) => {
  const state = await fixture(page);
  state.holdOutputResponse = true;
  const started = new Promise(resolve => { state.outputStarted = resolve; });
  await page.goto(origin + '/workspace/health/' + repository + '/runs/42');
  await started;
  state.denied = true;
  await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('#health-results')).toContainText('Access denied');
  state.releaseOutputResponse();
  state.holdOutputResponse = false;
  await page.waitForTimeout(20);
  await expect(page.locator('.health-output-tokens')).toHaveCount(0);
  state.denied = false;
  await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('.health-output-tokens')).toContainText('11,760');
  expect(state.outputRequests).toBeGreaterThanOrEqual(2);
});
test('explicit refresh retries an unavailable output-token observation', async ({ page }) => {
  const state = await fixture(page); state.tokenUnavailable = true;
  await page.goto(origin + '/workspace/health/' + repository + '/runs/42');
  await expect(page.locator('.health-output-tokens')).toContainText('Matching telemetry evidence is unavailable.');
  const firstCount = state.outputRequests;
  state.tokenUnavailable = false;
  await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('.health-output-tokens')).toContainText('11,760');
  expect(state.outputRequests).toBe(firstCount + 1);
});
test('health exposes only a configured secure Grafana dashboard link', async ({ page }) => {
  const state = await fixture(page); state.dashboardUrl = 'https://grafana.example/grafana/';
  await page.goto(origin + '/workspace/health/' + repository);
  const dashboard = page.getByRole('link', { name: 'Open agent usage and runner telemetry in Grafana' });
  await expect(dashboard).toHaveAttribute('href', 'https://grafana.example/grafana/d/lighthouse-agent-usage/lighthouse-agent-usage');
  await expect(dashboard).toHaveAttribute('rel', 'noreferrer noopener');
  expect(state.methods.every(method => method === 'GET')).toBe(true);
});
test('project Health shows coverage only with exact attempt evidence and keeps it informational', async ({ page }) => {
  const state = await fixture(page);
  await page.goto(origin + '/workspace/health/' + repository);
  await expect(page.getByText('82.5% line coverage · 165 of 200 lines')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open exact CI run' })).toHaveAttribute('href', state.coverage.runUrl);
  await expect(page.getByText('informational and does not gate CI')).toBeVisible();
  expect(state.paths).toContain('/api/health/coverage/' + repository);
});
test('project Health keeps coverage unknown when no exact-attempt report exists', async ({ page }) => {
  const state = await fixture(page); state.coverage = null;
  await page.goto(origin + '/workspace/health/' + repository);
  await expect(page.getByText('No matching exact-attempt coverage report is available.')).toBeVisible();
  await expect(page.getByText(/% line coverage/)).toHaveCount(0);
});
test('temporary account and source failure retain stale visible evidence but denied authority removes records', async ({ page }) => {
  const state = await fixture(page); await page.goto(origin + '/workspace/health/' + repository + '/runs/42');
  await expect(page.locator('.health-detail')).toContainText('failure');
  state.accountUnavailable = true; await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('.health-detail')).toContainText('Stale');
  await expect(page.locator('.health-detail')).toHaveAttribute('data-observed-at', observedAt);
  await expect(page.locator('#health-status')).toContainText('Previously shown observations may be stale');
  await expect(page.locator('.health-output-tokens')).toContainText('Unknown');
  state.accountUnavailable = false;
  state.unavailable = true; await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('.health-detail')).toContainText('Stale');
  await expect(page.locator('.health-detail')).toHaveAttribute('data-observed-at', observedAt);
  state.denied = true; await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('.health-detail')).toHaveCount(0);
  await expect(page.locator('#health-results')).toContainText('Access denied');
});
test('initial account unavailability does not restore private cached observations', async ({ page }) => {
  const state = await fixture(page); state.accountUnavailable = true;
  await page.addInitScript(({ scope, repository, observedAt }) => {
    const projection = { dataScope: scope, repositories: [{ repository, availability: 'available', observedAt, attention: [],
      runs: [{ id: 42, name: 'PRIVATE CACHED RUN', status: 'completed', conclusion: 'failure' }] }] };
    sessionStorage.setItem('lcc:read-projection:v1:active-scope', scope);
    sessionStorage.setItem(`lcc:read-projection:v1:${encodeURIComponent(scope)}:operations`, JSON.stringify({ version: 1, scope, savedAt: Date.now(), projection }));
  }, { scope: state.scope, repository, observedAt });
  await page.goto(origin + '/workspace/health');
  await expect(page.locator('#health-status')).toContainText('No stored observations were opened');
  await expect(page.locator('.health-row, .health-detail')).toHaveCount(0);
  await expect(page.getByText('PRIVATE CACHED RUN', { exact: true })).toHaveCount(0);
  expect(state.methods.every(method => method === 'GET')).toBe(true);
  expect(state.paths).not.toContain('/api/observations');
});
test('mismatched source scope cannot populate health', async ({ page }) => {
  const state = await fixture(page); state.sourceScope = 'different'; await page.goto(origin + '/workspace/health');
  await expect(page.locator('#health-status')).toContainText('Source account changed');
  await expect(page.locator('.health-row')).toHaveCount(0);
});
test('practice read explains partial levels and exact source attempts without effects', async ({ page }) => {
  const state = await fixture(page); state.withDisplayContext = true; await page.goto(origin + '/workspace/health/' + repository);
  expect(state.paths.some(path => path.endsWith('/practices'))).toBe(false);
  await page.getByRole('button', { name: 'Read engineering practices', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Engineering level · Unverified' })).toBeVisible();
  await page.getByText('tests · met', { exact: true }).click();
  const tests = page.locator('.health-practice').filter({ hasText: 'tests · met' });
  await expect(tests).toContainText('configured CI and merge enforcement is missing or unavailable');
  await expect(tests.getByRole('link', { name: 'Open exact practice execution' })).toHaveAttribute('href', `https://github.com/${repository}/actions/runs/7/attempts/2#job-9`);
  await expect(page.getByText('secrets · missing', { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Health breadcrumb' }).getByRole('link', { name: 'Health', exact: true }).click();
  await expect(page.locator('.health-row').filter({ hasText: repository }).first()).toContainText('Unverified');
  expect(state.methods.every(method => method === 'GET')).toBe(true);
});
test('practice failures, wrong scope and revoked authority do not retain private assessments', async ({ page }) => {
  const state = await fixture(page); await page.goto(origin + '/workspace/health/' + repository);
  state.practiceUnavailable = true;
  await page.getByRole('button', { name: 'Read engineering practices' }).click();
  await expect(page.locator('#engineering')).toContainText('Practice evidence could not be read');
  await expect(page.locator('.health-practice')).toHaveCount(0);
  state.practiceUnavailable = false;
  await page.getByRole('button', { name: 'Read engineering practices' }).click();
  await expect(page.locator('.health-practice')).toHaveCount(14);
  state.practiceScope = 'different';
  await page.getByRole('button', { name: 'Read engineering practices' }).click();
  await expect(page.locator('#health-status')).toContainText('Practice source account changed');
  await expect(page.locator('.health-practice')).toHaveCount(0);
  state.practiceScope = state.scope;
  await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  state.practiceDenied = true;
  await page.getByRole('button', { name: 'Read engineering practices' }).click();
  await expect(page.locator('#health-status')).toContainText('Practice source authority changed');
  await expect(page.locator('.health-practice')).toHaveCount(0);
});
for (const storageBlocked of [false, true]) test(`failed practice reread cannot restore an old assessment; cache writes blocked: ${storageBlocked}`, async ({ page }) => {
  const state = await fixture(page); state.withDisplayContext = true;
  await page.goto(origin + '/workspace/health/' + repository);
  await page.getByRole('button', { name: 'Read engineering practices', exact: true }).click();
  await expect(page.getByText('tests · met', { exact: true })).toBeVisible();
  await page.evaluate(() => {
    sessionStorage.setItem('lcc:draft:v1:health-demo:1:example/repository#7', 'unsent comment');
    sessionStorage.setItem('lcc:read-projection:v1:health-demo:operations', 'other view');
  });
  if (storageBlocked) await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) { if (key.endsWith(':health')) throw Error('Storage unavailable'); return write.call(this, key, value); };
  });
  state.practiceUnavailable = true;
  await page.getByRole('button', { name: 'Read engineering practices', exact: true }).click();
  await expect(page.locator('#engineering')).toContainText('Practice evidence could not be read');
  await expect(page.locator('.health-practice')).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('lcc:draft:v1:health-demo:1:example/repository#7'))).toBe('unsent comment');
  expect(await page.evaluate(() => sessionStorage.getItem('lcc:read-projection:v1:health-demo:operations'))).toBe('other view');
  const reads = state.paths.filter(path => path.endsWith('/practices')).length;
  await page.reload();
  await expect(page.locator('#health-status')).toContainText('Configured repositories only');
  await expect(page.locator('#engineering')).toContainText(storageBlocked ? 'No practice assessment has been read' : 'Practice evidence could not be read');
  await expect(page.locator('.health-practice')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Health breadcrumb' }).getByRole('link', { name: 'Health', exact: true }).click();
  await expect(page.locator('.health-row').filter({ hasText: repository }).first()).toContainText('Unavailable');
  expect(state.paths.filter(path => path.endsWith('/practices')).length).toBe(reads);
});
test('practice loading and stale source states preserve keyboard focus and textual meaning', async ({ page }) => {
  const state = await fixture(page);
  const source = practiceSource({ repository }); source.state.date = '2026-11-01T11:00:00Z';
  state.practiceFacts = await readPracticeAssessment({ ...input, repository }, source); state.practiceDelay = 300;
  await page.goto(origin + '/workspace/health/' + repository);
  await page.getByRole('button', { name: 'Read engineering practices' }).click();
  await expect(page.getByRole('button', { name: 'Reading engineering practices…' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Read engineering practices', exact: true })).toBeFocused();
  await expect(page.getByText('tests · stale', { exact: true })).toBeVisible();
  await expect(page.locator('#engineering')).toContainText('Engineering level · Unverified');
});
test('refresh during a delayed practice read discards old scope facts and restores the read control', async ({ page }) => {
  const state = await fixture(page); state.practiceDelay = 500;
  await page.goto(origin + '/workspace/health/' + repository);
  await page.getByRole('button', { name: 'Read engineering practices' }).click();
  await expect(page.getByRole('button', { name: 'Reading engineering practices…' })).toBeDisabled();
  state.scope = state.sourceScope = 'replacement-scope'; state.coverage.dataScope = state.scope;
  await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.getByRole('button', { name: 'Read engineering practices', exact: true })).toBeEnabled();
  await expect(page.locator('.health-practice')).toHaveCount(0);
  await expect(page.locator('#engineering')).toContainText('No practice assessment has been read');
});
for (const width of [1440, 390]) for (const theme of ['light', 'dark']) test(`health visual contract ${width} ${theme}`, async ({ page }) => {
  const state = await fixture(page); state.withDisplayContext = true;
  await page.setViewportSize({ width, height: 900 }); await page.goto(origin + '/workspace/health/' + repository + '/runs/42');
  await expect(page.locator('.health-detail')).toBeVisible();
  await page.getByRole('button', { name: theme[0].toUpperCase() + theme.slice(1) + ' appearance' }).click();
  const source = page.getByRole('link', { name: 'Open exact contributing GitHub run' });
  await source.focus(); await expect(source).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('link', { name: 'Back to project health' })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
  await mkdir(screenshotDir, { recursive: true });
  await page.screenshot({ path: `${screenshotDir}/health-${width}-${theme}.png`, fullPage: true });
  await page.goto(origin + '/workspace/health');
  await expect(page.locator('[data-repository="example/denied"]')).toBeVisible();
  await page.screenshot({ path: `${screenshotDir}/health-fleet-${width}-${theme}.png`, fullPage: true });
  await page.getByRole('link', { name: repository, exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Resources', exact: true })).toBeVisible();
  await expect(page.locator('#engineering')).toContainText('The producing repository Actions run and exact artifact identity were verified');
  await expect(page.locator('#engineering')).toContainText('informational and does not gate CI');
  await page.screenshot({ path: `${screenshotDir}/health-project-unread-${width}-${theme}.png`, fullPage: true });
  await page.getByRole('button', { name: 'Read engineering practices' }).click();
  await expect(page.locator('.health-practice')).toHaveCount(14);
  const tests = page.getByText('tests · met', { exact: true }); await tests.focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'Open exact practice execution' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
  await page.screenshot({ path: `${screenshotDir}/health-project-${width}-${theme}.png`, fullPage: true });
  await page.locator('#engineering').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${screenshotDir}/health-practices-${width}-${theme}.png`, fullPage: false });
  state.practiceUnavailable = true;
  await page.getByRole('button', { name: 'Read engineering practices', exact: true }).click();
  await expect(page.locator('#engineering')).toContainText('Practice evidence could not be read');
  await page.reload();
  await expect(page.locator('#health-status')).toContainText('Configured repositories only');
  await expect(page.locator('#engineering')).toContainText('Practice evidence could not be read');
  await expect(page.locator('.health-practice')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${screenshotDir}/health-practices-unavailable-${width}-${theme}.png`, fullPage: true });
});
