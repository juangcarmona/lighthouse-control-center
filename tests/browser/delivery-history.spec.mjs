import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { issueJourney } from '../../src/reporting/delivery-history.mjs';

const origin = `http://127.0.0.1:${process.env.SOFA_ISSUE_FIXTURE_PORT || '5171'}`, repository = 'example/repo';
const now = new Date(), month = now.toISOString().slice(0, 7), start = month + '-01T00:00:00.000Z';
const window = { start, end: new Date(Math.max(Date.parse(start) + 6 * 3600000, now.getTime())).toISOString() };
const event = (id, hours, name, label) => ({ id, created_at: new Date(Date.parse(start) + hours * 3600000).toISOString(), event: name, label: { name: label }, actor: { id: 1, type: 'User' } });
function report() {
  const issues = [issueJourney({ id: 1, number: 7, title: '<img src=x> Retain delivery history', created_at: start, state: 'open', user: { type: 'User' } },
    [event(1, 1, 'labeled', 'implement'), event(2, 2, 'labeled', 'agent-working'), event(3, 5, 'unlabeled', 'agent-working'), event(4, 5, 'labeled', 'review')], window, true)];
  return { schemaVersion: 1, definitionVersion: 'lcc-label-history.v1', repository: { id: 99, fullName: repository }, window, observedAt: now.toISOString(), coverage: 'complete', issues,
    days: Array.from({ length: Math.ceil((Date.parse(window.end) - Date.parse(start)) / 86400000) }, (_, index) => ({ date: new Date(Date.parse(start) + index * 86400000).toISOString().slice(0, 10), events: index === 0 ? 5 : 0, opened: index === 0 ? 1 : 0, closed: 0 })),
    packageVersion: '0.29.0', gaps: [], frozenSha256: 'a'.repeat(64), definitions: { states: 'Label indications; no active effort inference.' }, measurements: { metrics: [] } };
}
async function fixture(page, before = false) {
  const state = { fail: false, denied: false, delay: 0, scope: 'delivery-demo', report: report(), requests: [] };
  if (before) await page.route('**/health.js', route => route.fulfill({ contentType: 'text/javascript', body: execFileSync('git', ['show', '137df044e871cab6ead7222442a1fb064d611849:src/web/public/health.js'], { encoding: 'utf8' }) }));
  await page.route('**/workspace/health/**', async route => route.fulfill({ contentType: 'text/html', body: (await readFile(new URL('../../src/web/public/health.html', import.meta.url), 'utf8')).replace('<div id="health-results">', '<p>Demonstration data · browser fixture</p><div id="health-results">') }));
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url()); state.requests.push(route.request().method());
    if (url.pathname === '/api/session') return route.fulfill({ json: { authenticated: true, displayName: 'Demo operator', idleDeadline: new Date(Date.now() + 600000).toISOString(), absoluteDeadline: new Date(Date.now() + 600000).toISOString() } });
    if (url.pathname === '/api/connections/github') return route.fulfill({ json: { state: 'linked', login: 'demo', dataScope: state.scope, userId: 1, repositories: [{ repository, availability: 'available', issuesRead: true, actionsRead: true }] } });
    if (url.pathname.endsWith('/delivery')) {
      if (state.delay) await new Promise(resolve => setTimeout(resolve, state.delay));
      return route.fulfill({ status: state.denied ? 403 : state.fail ? 503 : 200, json: { repository, availability: state.fail ? 'unavailable' : 'available', reason: state.fail ? 'No collected snapshot is available.' : null, dataScope: state.scope, actingUserId: 1, facts: state.report } });
    }
    return route.fulfill({ json: { dataScope: state.scope, actingUserId: 1, repositories: [{ repository, availability: 'available', observedAt: now.toISOString(), runs: [] }] } });
  });
  await page.goto(origin + '/workspace/health/' + repository);
  await expect(page.locator('#health-status')).toContainText('Configured repositories');
  return state;
}
test('delivery history filters days and opens exact issue evidence; failed rereads remove superseded charts', async ({ page }) => {
  const state = await fixture(page);
  await page.getByRole('button', { name: 'Read delivery history' }).click();
  await expect(page.getByRole('heading', { name: 'Daily delivery activity' })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(month + '-01:') }).click();
  await expect(page.getByText('Selected day: ' + month + '-01', { exact: true })).toBeVisible();
  await page.locator('.delivery-issue summary').click();
  await expect(page.getByRole('link', { name: 'Open source issue #7' })).toHaveAttribute('href', 'https://github.com/example/repo/issues/7');
  await expect(page.locator('.delivery-issue')).toContainText('Agent reservation: 3.0 h');
  await expect(page.locator('.delivery-issue img')).toHaveCount(0);
  state.fail = true; await page.getByRole('button', { name: 'Read delivery history' }).click();
  await expect(page.getByText('No collected snapshot is available.', { exact: true })).toBeVisible();
  await expect(page.locator('.delivery-days')).toHaveCount(0);
  expect(state.requests.every(method => method === 'GET')).toBe(true);
});
test('delivery denial clears private history', async ({ page }) => {
  const state = await fixture(page); state.denied = true;
  await page.getByRole('button', { name: 'Read delivery history' }).click();
  await expect(page.locator('#health-status')).toContainText('authority changed');
  await expect(page.locator('.delivery-issue')).toHaveCount(0);
});
test('a late delivery response cannot restore history after the acting account changes', async ({ page }) => {
  const state = await fixture(page); state.delay = 500;
  await page.getByRole('button', { name: 'Read delivery history' }).click();
  state.scope = 'replacement-account';
  await page.getByRole('button', { name: 'Refresh health evidence' }).click();
  await expect(page.locator('#health-status')).toContainText('Configured repositories');
  await page.waitForTimeout(600);
  await expect(page.locator('.delivery-issue')).toHaveCount(0);
  await expect(page.locator('#health-status')).not.toContainText('authority changed');
});
for (const width of [1440, 390]) for (const theme of ['light', 'dark']) test(`delivery history visual contract ${width} ${theme}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript(value => localStorage.setItem('lighthouse-theme', value), theme);
  const directory = process.env.LIGHTHOUSE_EVIDENCE_DIR || 'test-results/delivery-history'; await mkdir(directory, { recursive: true });
  await fixture(page, true);
  await page.evaluate(value => document.documentElement.setAttribute('data-lh-theme', value), theme);
  await page.getByRole('heading', { name: 'Delivery', exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${directory}/before-${width}-${theme}.png`, fullPage: true });
  await page.unroute('**/health.js');
  await fixture(page);
  await page.evaluate(value => document.documentElement.setAttribute('data-lh-theme', value), theme);
  await page.getByRole('button', { name: 'Read delivery history' }).click();
  await expect(page.locator('.delivery-issue')).toHaveCount(1);
  await page.locator('.delivery-issue summary').click();
  await page.getByRole('heading', { name: 'Delivery history', exact: true }).scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.screenshot({ path: `${directory}/history-${width}-${theme}.png`, fullPage: true });
});
