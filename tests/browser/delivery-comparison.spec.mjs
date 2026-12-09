import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const origin = `http://127.0.0.1:${process.env.SOFA_ISSUE_FIXTURE_PORT || '5171'}`;
const repositories = ['example/control-center', 'example/lighthouse', 'example/domusmind', 'example/raccord', 'example/scoremap'];
const now = new Date(), month = now.toISOString().slice(0, 7), previous = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)).toISOString().slice(0, 7);
function report(repository, period) {
  const start = period + '-01T00:00:00.000Z', end = period === previous ? month + '-01T00:00:00.000Z' : now.toISOString();
  const days = Array.from({ length: Math.ceil((Date.parse(end) - Date.parse(start)) / 86400000) }, (_, index) => ({ date: new Date(Date.parse(start) + index * 86400000).toISOString().slice(0, 10), opened: index === 0 ? 1 : 0, closed: index === 0 ? 2 : 0, events: index === 0 ? 3 : 0, sources: index === 0 ? [{ kind: 'PR merged', number: 8 }, { kind: 'PR merged', number: 8 }] : [] }));
  return { schemaVersion: 1, definitionVersion: 'lcc-label-history.v1', repository: { fullName: repository, id: repositories.indexOf(repository) + 1 }, window: { start, end }, observedAt: now.toISOString(), coverage: 'complete', packageVersion: '0.29.0', workflowScope: ['lighthouse-sdlc-implement.lock.yml'],
    days, issues: [{ number: 7, title: '<img src=x> Source issue', createdAt: start, origin: 'person-opened', lineage: 'Lighthouse labels observed', coverage: 'complete', events: [], segments: [], totals: { 'human-reserved': 7200, 'agent-reserved': 3600, review: 10800, 'pr-wait': 14400, unknown: 1800 } }],
    measurements: { metrics: [{ id: 'delivery.issue-to-integration.v1', status: 'incomplete', meanSeconds: 7200, denominator: 2, censored: 3, coverage: { eligible: 5 } }] },
    measurementDefinitions: ['delivery.issue-to-pr.v1', 'delivery.issue-to-integration.v1'].map(id => ({ id, version: 1, formula: 'Source SDK arithmetic mean', unit: 'seconds' })), gaps: [] };
}
async function fixture(page, before = false) {
  const state = { scope: 'comparison-demo', fail: new Set(), scopedDenied: new Set(), missingDeniedScope: false, denied: false, deniedStatus: 403, malformedDenied: false, delay: 0, reports: new Map(), requests: [], catalog: repositories.map(repository => ({ repository, availability: 'available', issuesRead: true, actionsRead: true })) };
  for (const repository of repositories) for (const period of [previous, month]) state.reports.set(repository + ':' + period, report(repository, period));
  if (before) for (const file of ['delivery-comparison.js', 'health.css']) await page.route('**/' + file, route => route.fulfill({ contentType: file.endsWith('.css') ? 'text/css' : 'text/javascript', body: execFileSync('git', ['show', (process.env.LIGHTHOUSE_COMPARISON_BASE_REVISION || '8507ea6') + ':src/web/public/' + file], { encoding: 'utf8' }) }));
  await page.route('**/workspace/health{,/**}', async route => route.fulfill({ contentType: 'text/html', body: (await readFile(new URL('../../src/web/public/health.html', import.meta.url), 'utf8')).replace('<div id="health-results">', '<p>Demonstration data · browser fixture</p><div id="health-results">') }));
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url()); state.requests.push({ method: route.request().method(), path: url.pathname, month: url.searchParams.get('month') });
    if (url.pathname === '/api/session') return route.fulfill({ json: { authenticated: true, displayName: 'Demo operator', idleDeadline: new Date(Date.now() + 600000).toISOString(), absoluteDeadline: new Date(Date.now() + 600000).toISOString() } });
    if (url.pathname === '/api/connections/github') return route.fulfill({ json: { state: 'linked', login: 'demo', dataScope: state.scope, userId: 1, repositories: state.catalog } });
    if (url.pathname.endsWith('/delivery')) {
      const repository = url.pathname.slice('/api/health/'.length, -'/delivery'.length), key = repository + ':' + url.searchParams.get('month');
      if (state.delay) await new Promise(resolve => setTimeout(resolve, state.delay));
      const denied = state.scopedDenied.has(key);
      if (state.denied && state.malformedDenied) return route.fulfill({ status: 403, contentType: 'text/plain', body: 'Access denied' });
      return route.fulfill({ status: state.denied ? state.deniedStatus : denied ? 403 : 200, json: { dataScope: denied && state.missingDeniedScope ? undefined : state.sourceScope ?? state.scope, actingUserId: 1, repository,
        availability: denied ? 'denied' : state.fail.has(key) ? 'unavailable' : 'available', reason: denied ? 'Current Issues, Pull requests and Actions read authority is required for delivery history.' : state.fail.has(key) ? 'No retained snapshot is available.' : null, facts: denied ? undefined : state.reports.get(key) } });
    }
    return route.fulfill({ json: { dataScope: state.scope, actingUserId: 1, repositories: state.catalog.map(({ repository }) => ({ repository, availability: 'available', observedAt: now.toISOString(), runs: [] })) } });
  });
  await page.goto(origin + '/workspace/health'); await expect(page.locator('#health-status')).toContainText('Configured repositories');
  return state;
}
function visualReports(state) {
  state.fail.add(repositories[4] + ':' + previous);
  state.reports.get(repositories[1] + ':' + previous).coverage = 'incomplete';
  for (const report of state.reports.values()) for (const [index, day] of report.days.entries()) {
    const offset = repositories.indexOf(report.repository.fullName);
    day.opened = (index + offset) % 4 === 0 ? 2 : 0;
    day.closed = (index + offset) % 3 === 0 ? 1 : 0;
    day.events = (index + offset) % 6 === 2 ? 0 : (index * 7 + offset * 3) % 19;
  }
}
const card = (page, repository = repositories[0], period = previous) => page.locator(`.delivery-period[aria-label="${repository} ${period}"]`);
async function read(page) { await page.getByRole('button', { name: 'Read delivery comparison', exact: true }).click(); await expect(page.getByRole('button', { name: 'Read delivery comparison', exact: true })).toBeEnabled(); }

test('five project periods show source counts, waiting, censored means and exact day navigation', async ({ page }) => {
  const state = await fixture(page); await read(page);
  await expect(page.getByRole('button', { name: 'Read delivery comparison', exact: true })).toBeFocused();
  await expect(page.locator('.delivery-comparison-project')).toHaveCount(5);
  await expect(page.locator('.delivery-period')).toHaveCount(10);
  const period = card(page); await expect(period).toContainText('2 measured / 5 eligible · 3 censored');
  const waiting = page.locator('.delivery-comparison-project:visible .delivery-wait-comparison');
  await expect(waiting.getByRole('cell', { name: 'Human reservation · ' + new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(previous + '-01')) + ' · 2.0 h observed', exact: true })).toBeVisible();
  await expect(waiting.getByRole('row', { name: /Agent reservation/ })).toContainText('1.0 h');
  await expect(period.locator('dl>div').filter({ hasText: 'Issues created' }).locator('dd')).toHaveText('1');
  await expect(period.locator('dl>div').filter({ hasText: 'Closure events' }).locator('dd')).toHaveText('2');
  await expect(period.locator('dl>div').filter({ hasText: 'PRs merged' }).locator('dd')).toHaveText('1');
  await expect(page.locator('.delivery-comparison-project').first()).toContainText('not a like-for-like trend');
  const day = period.getByRole('link', { name: new RegExp(previous + '-01:') });
  await expect(day).toHaveAttribute('href', '/workspace/health/example/control-center?deliveryMonth=' + previous + '&deliveryDay=' + previous + '-01#delivery');
  await day.click(); await expect(page.locator('.delivery-history input')).toHaveValue(previous);
  await page.getByRole('button', { name: 'Read delivery history', exact: true }).click();
  await expect(page.getByText('Selected day: ' + previous + '-01', { exact: true })).toBeVisible();
  await page.locator('.delivery-issue summary').click();
  await expect(page.getByRole('link', { name: 'Open source issue #7' })).toHaveAttribute('href', 'https://github.com/example/control-center/issues/7');
  await expect(page.locator('.delivery-issue img')).toHaveCount(0);
  expect(state.requests.every(request => request.method === 'GET')).toBe(true);
});

test('compact project selection exposes one comparison and preserves the same activity and wait scales', async ({ page }) => {
  const state = await fixture(page);
  const other = state.reports.get(repositories[2] + ':' + month);
  other.days[0].events = 18; other.issues[0].totals['human-reserved'] = 14400;
  await read(page);
  await expect(page.locator('.delivery-project-table tbody tr')).toHaveCount(5);
  await expect(page.locator('.delivery-comparison-project:visible')).toHaveCount(1);
  const reads = state.requests.length;
  await page.getByRole('button', { name: 'Inspect delivery for ' + repositories[2], exact: true }).press('Enter');
  await expect(page.locator('.delivery-comparison-project:visible h3')).toHaveText(repositories[2]);
  await expect(page.locator('.delivery-comparison-project:visible h3')).toBeFocused();
  await expect(card(page, repositories[2], previous)).toBeVisible();
  await expect(card(page, repositories[2], month)).toBeVisible();
  const baseline = card(page, repositories[2], previous), comparison = card(page, repositories[2], month);
  expect(Number(await baseline.locator('.delivery-event-bar').first().getAttribute('height'))).toBeLessThan(Number(await comparison.locator('.delivery-event-bar').first().getAttribute('height')));
  const waiting = page.locator('.delivery-comparison-project:visible .delivery-wait-comparison tbody tr').first();
  expect(Number(await waiting.locator('td').nth(0).locator('.delivery-wait-bar').getAttribute('width'))).toBe(199);
  expect(Number(await waiting.locator('td').nth(1).locator('.delivery-wait-bar').getAttribute('width'))).toBe(398);
  expect(state.requests.length).toBe(reads);
});

test('daily series reuse retained data, align calendar positions and expose exact values by keyboard', async ({ page }) => {
  const state = await fixture(page);
  await read(page);
  const before = state.requests.length;
  const baseline = card(page), comparison = card(page, repositories[0], month);
  expect(await baseline.locator('.delivery-chart-target').first().getAttribute('width')).toBe(await comparison.locator('.delivery-chart-target').first().getAttribute('width'));
  const retained = state.reports.get(repositories[0] + ':' + month).days.length;
  await expect(comparison.locator('.delivery-day-link')).toHaveCount(retained);
  if (retained < 31) await expect(comparison.locator('.delivery-outside-window')).toHaveCount(1);
  await page.getByLabel('Daily measure', { exact: true }).selectOption('opened');
  await expect(page.getByLabel('Daily measure', { exact: true })).toBeFocused();
  await expect(baseline.getByRole('heading', { name: 'Issues created per day' })).toBeVisible();
  const day = baseline.getByRole('link', { name: previous + '-01: 1 issues created; collected issue scope complete', exact: true });
  await day.focus(); await expect(baseline.locator('.delivery-day-inspection')).toContainText(previous + '-01: 1 issues created');
  await expect(day).toHaveAttribute('href', '/workspace/health/example/control-center?deliveryMonth=' + previous + '&deliveryDay=' + previous + '-01#delivery');
  await page.getByLabel('Daily measure', { exact: true }).selectOption('closed');
  await expect(baseline.getByRole('link', { name: previous + '-01: 2 closure events; collected issue scope complete', exact: true })).toBeVisible();
  expect(state.requests.length).toBe(before);
});

test('daily values retain exact large counts, incomplete cells and source navigation', async ({ page }) => {
  const state = await fixture(page), report = state.reports.get(repositories[0] + ':' + previous);
  report.days[0].events = 100000; report.days[1].opened = null;
  await read(page);
  const period = card(page), values = period.locator('.delivery-daily-values');
  await values.getByText('Daily values and sources', { exact: true }).click();
  await expect(values.locator('tbody tr').first()).toContainText('100002');
  await expect(values.locator('tbody tr').nth(1)).toContainText('Incomplete');
  await expect(values.locator('tbody tr').nth(1)).toContainText('Unknown');
  await expect(values.getByRole('link', { name: 'Inspect sources for ' + previous + '-01', exact: true })).toHaveAttribute('href', '/workspace/health/example/control-center?deliveryMonth=' + previous + '&deliveryDay=' + previous + '-01#delivery');
  await period.locator('.delivery-day-link').first().focus();
  await expect(period.locator('.delivery-day-inspection')).toContainText('100002 observed events');
  const clipped = await period.locator('.delivery-activity-plot text').evaluateAll(nodes => nodes.some(node => node.getBoundingClientRect().left < node.ownerSVGElement.getBoundingClientRect().left - 1));
  expect(clipped).toBe(false);
});

test('zero observations, missing days and a missing period remain distinct; failed rereads remove old results', async ({ page }) => {
  const state = await fixture(page), first = state.reports.get(repositories[0] + ':' + previous);
  first.days.splice(1, 1); first.coverage = 'incomplete'; first.days[0].closed = null;
  state.fail.add(repositories[1] + ':' + month); await read(page);
  await expect(card(page).getByRole('link', { name: new RegExp(previous + '-02:'), includeHidden: true })).toHaveAttribute('aria-label', new RegExp('activity unavailable'));
  await expect(card(page).locator('dl>div').filter({ hasText: 'Closure events' }).locator('dd')).toHaveText('Unknown');
  await expect(card(page, repositories[2]).getByRole('link', { name: new RegExp(previous + '-02:'), includeHidden: true })).toHaveClass(/is-zero/);
  await expect(card(page, repositories[1], month)).toContainText('No retained snapshot');
  state.fail.add(repositories[0] + ':' + previous); await read(page);
  await expect(card(page).locator('.delivery-calendar')).toHaveCount(0);
  await expect(page.locator('.delivery-comparison-project:visible .delivery-wait-comparison tbody tr').first().locator('td').first()).toHaveText('Unavailable');
});

test('definition changes and stale samples stay visible and unavailable means never become zero', async ({ page }) => {
  const state = await fixture(page), period = state.reports.get(repositories[0] + ':' + previous);
  period.packageVersion = '0.28.0'; period.observedAt = month + '-01T00:00:00Z';
  period.measurements.metrics[0] = { id: 'delivery.issue-to-integration.v1', status: 'unavailable', meanSeconds: 0, denominator: 0 };
  await read(page);
  await expect(page.locator('.delivery-comparison-project').first()).toContainText('Definitions or collection selection differ');
  await expect(card(page).locator('dl>div').filter({ hasText: 'Issue → merge mean' }).locator('dd')).toContainText('Unavailable');
  if (Date.now() - Date.parse(period.observedAt) > 48 * 3600000) await expect(card(page)).toContainText('Stale snapshot');
  period.days.push(period.days[0]); await read(page);
  await expect(card(page)).toContainText('definition is unsupported');
  period.days.pop(); period.days[0].date = previous + '-99'; await read(page);
  await expect(card(page)).toContainText('definition is unsupported');
});

test('denial clears all comparison data and a late response cannot restore a previous account', async ({ page }) => {
  const state = await fixture(page); await read(page); state.denied = true; await page.getByRole('button', { name: 'Read delivery comparison', exact: true }).click();
  await expect(page.locator('#health-status')).toContainText('authority changed'); await expect(page.locator('.delivery-period')).toHaveCount(0);
  state.denied = false; await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('#health-status')).toContainText('Configured repositories'); state.delay = 500;
  await page.getByRole('button', { name: 'Read delivery comparison', exact: true }).click(); state.scope = 'replacement-account';
  await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('#health-status')).toContainText('Configured repositories'); await page.waitForTimeout(600);
  await expect(page.locator('.delivery-period')).toHaveCount(0);
});

test('known denied projects are not read and period changes remove superseded comparisons', async ({ page }) => {
  const state = await fixture(page); state.catalog[1].availability = 'denied';
  await page.getByRole('button', { name: 'Refresh health evidence' }).click(); await expect(page.locator('#health-status')).toContainText('Configured repositories');
  await read(page);
  await expect(card(page, repositories[1])).toContainText('read authority is not confirmed');
  expect(state.requests.filter(request => request.path.endsWith('/delivery'))).toHaveLength(8);
  expect(state.requests.some(request => request.path.includes('/example/lighthouse/delivery'))).toBe(false);
  await page.getByLabel('Baseline month', { exact: true }).fill(month);
  await expect(page.locator('.delivery-period')).toHaveCount(0); await read(page);
  expect(state.requests.filter(request => request.path.endsWith('/delivery'))).toHaveLength(12);
});

test('a mismatched source account clears previously shown comparisons', async ({ page }) => {
  const state = await fixture(page); await read(page); state.sourceScope = 'unrelated-source-account';
  await page.getByRole('button', { name: 'Read delivery comparison', exact: true }).click();
  await expect(page.locator('#health-status')).toContainText('source authority changed');
  await expect(page.locator('.delivery-period')).toHaveCount(0);
});

for (const deniedMonth of [previous, month]) test(`repository delivery denial in ${deniedMonth} clears that project and preserves other authorized periods`, async ({ page }) => {
  const state = await fixture(page);
  state.scopedDenied.add(repositories[1] + ':' + deniedMonth); await read(page);
  for (const period of [previous, month]) {
    await expect(card(page, repositories[1], period)).toContainText('Pull requests and Actions read authority is required');
    await expect(card(page, repositories[1], period).locator('.delivery-calendar')).toHaveCount(0);
    await expect(card(page, repositories[0], period).locator('.delivery-calendar')).toHaveCount(1);
    await expect(card(page, repositories[2], period).locator('.delivery-calendar')).toHaveCount(1);
  }
  await expect(page.locator('#health-status')).toContainText('Configured repositories');
  if (deniedMonth === previous) expect(state.requests.some(request => request.path.endsWith('/example/lighthouse/delivery') && request.month === month)).toBe(false);
});

test('a delivery denial without verified account scope cannot preserve private comparisons', async ({ page }) => {
  const state = await fixture(page); state.scopedDenied.add(repositories[1] + ':' + month); state.missingDeniedScope = true;
  await page.getByRole('button', { name: 'Read delivery comparison', exact: true }).click();
  await expect(page.locator('#health-status')).toContainText('authority changed'); await expect(page.locator('.delivery-period')).toHaveCount(0);
});

for (const status of [401, 409, 'malformed403']) test(`global delivery rejection ${status} clears every private period`, async ({ page }) => {
  const state = await fixture(page); await read(page); state.denied = true;
  state.deniedStatus = typeof status === 'number' ? status : 403; state.malformedDenied = status === 'malformed403';
  await page.getByRole('button', { name: 'Read delivery comparison', exact: true }).click();
  await expect(page.locator('#health-status')).toContainText('authority changed'); await expect(page.locator('.delivery-period')).toHaveCount(0);
});

test('empty incomplete histories cannot imply zero state time and an old partial month is labelled partial', async ({ page }) => {
  const state = await fixture(page), period = state.reports.get(repositories[0] + ':' + previous);
  period.coverage = 'incomplete'; period.issues = []; period.days = period.days.slice(0, 1);
  period.window.end = previous + '-02T00:00:00.000Z'; await read(page);
  await expect(card(page)).toContainText('Partial month collected');
  const waiting = page.locator('.delivery-comparison-project:visible .delivery-wait-comparison tbody tr').first();
  await expect(waiting.locator('td').first()).toHaveText('Unavailable');
  await expect(waiting.locator('td').first().locator('.delivery-wait-bar')).toHaveCount(0);
});

test('comparison reads at most twenty configured projects and reports omitted projects', async ({ page }) => {
  const state = await fixture(page);
  state.catalog = Array.from({ length: 22 }, (_, index) => ({ repository: 'example/project-' + index, availability: 'available', issuesRead: true, actionsRead: true }));
  for (const { repository } of state.catalog) for (const period of [previous, month]) state.reports.set(repository + ':' + period, report(repository, period));
  await page.getByRole('button', { name: 'Refresh health evidence' }).click(); await expect(page.locator('#health-status')).toContainText('Configured repositories');
  await read(page); await expect(page.getByText('Showing the first 20 of 22 configured projects.', { exact: false })).toBeVisible();
  expect(state.requests.filter(request => request.path.endsWith('/delivery'))).toHaveLength(40);
});

for (const width of [1440, 390]) for (const theme of ['light', 'dark']) test(`delivery comparison visual contract ${width} ${theme}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await page.addInitScript(value => localStorage.setItem('lcc:appearance', value), theme);
  const directory = process.env.LIGHTHOUSE_COMPARISON_EVIDENCE_DIR || 'test-results/delivery-comparison'; await mkdir(directory, { recursive: true });
  const baseline = await fixture(page, true); visualReports(baseline); await read(page); await page.screenshot({ path: `${directory}/before-${width}-${theme}.png`, fullPage: true });
  await page.unroute('**/delivery-comparison.js'); await page.unroute('**/health.css'); await page.unroute('**/api/**'); await page.unroute('**/workspace/health{,/**}');
  const state = await fixture(page); state.fail.add(repositories[4] + ':' + previous);
  await expect(page.locator('html')).toHaveAttribute('data-lh-theme', theme);
  visualReports(state);
  state.reports.get(repositories[1] + ':' + previous).coverage = 'incomplete'; await read(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await expect(page.locator('.delivery-comparison-project')).toHaveCount(5);
  const geometry = await page.evaluate(() => {
    const header = document.querySelector('.topbar').getBoundingClientRect(), sidebar = document.querySelector('.site-sidebar').getBoundingClientRect();
    return { theme: document.documentElement.dataset.lhTheme, font: getComputedStyle(document.body).fontSize, header: header.height, sidebar: sidebar.width, overflow: document.documentElement.scrollWidth > innerWidth };
  });
  expect(geometry.font).toBe('15px'); expect(geometry.header).toBe(48);
  const labelsClipped = await page.locator('.delivery-comparison-project:visible .delivery-activity-plot text').evaluateAll(nodes => nodes.some(node => {
    const label = node.getBoundingClientRect(), plot = node.ownerSVGElement.getBoundingClientRect();
    return label.left < plot.left - 1 || label.right > plot.right + 1;
  }));
  expect(labelsClipped).toBe(false);
  const ticksOverlap = await page.locator('.delivery-comparison-project:visible .delivery-activity-plot').evaluateAll(plots => plots.some(plot => {
    const ticks = [...plot.querySelectorAll('.delivery-day-tick')].map(node => node.getBoundingClientRect());
    return ticks.some((tick, index) => index && tick.left < ticks[index - 1].right + 2);
  }));
  expect(ticksOverlap).toBe(false);
  if (width === 1440) expect(geometry.sidebar).toBe(184);
  await writeFile(`${directory}/layout-${width}-${theme}.json`, JSON.stringify(geometry, null, 2));
  await test.info().attach('computed-layout', { body: JSON.stringify(geometry), contentType: 'application/json' });
  await page.screenshot({ path: `${directory}/comparison-${width}-${theme}.png`, fullPage: true });
  await page.screenshot({ path: `${directory}/viewport-${width}-${theme}.png` });
  await page.locator('.delivery-comparison-project:visible .delivery-wait-comparison').screenshot({ path: `${directory}/waits-${width}-${theme}.png` });
});


test.describe('coarse-pointer delivery exploration', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 900 } });
  test('project comparison precedes detail and day targets retain touch size', async ({ page }) => {
    await fixture(page); await read(page);
    const portfolio = page.locator('.delivery-projects');
    await expect(portfolio).not.toHaveAttribute('open', '');
    const positions = await page.evaluate(() => [document.querySelector('.delivery-projects').getBoundingClientRect().top, document.querySelector('.delivery-dashboard-detail').getBoundingClientRect().top]);
    expect(positions[0]).toBeLessThan(positions[1]);
    const targets = await card(page).locator('.delivery-chart-target').evaluateAll(nodes => nodes.map(node => ({ width: node.getBoundingClientRect().width, height: node.getBoundingClientRect().height })));
    expect(targets.length).toBeGreaterThan(0);
    expect(targets.every(target => target.width >= 44 && target.height >= 44)).toBe(true);
    await page.getByLabel('Inspect project', { exact: true }).selectOption(repositories[2]);
    await expect(page.locator('.delivery-comparison-project:visible h3')).toHaveText(repositories[2]);
    await page.getByText('Compare 5 projects', { exact: true }).click();
    const structure = await page.locator('.delivery-project-table').ariaSnapshot();
    expect(structure).toContain('columnheader "Issues created"');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
