import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile, mkdir } from 'node:fs/promises';
import { readPracticeAssessment } from '../../src/workspace-tools/practice-assessment.mjs';
import { fixture as practiceSource } from '../fixtures/practice-source.mjs';
import { appendPracticeAssessment } from '../../src/reporting/practice-history.mjs';
import { practiceHistoryFixture } from '../fixtures/practice-history.mjs';
const origin = `http://127.0.0.1:${process.env.SOFA_ISSUE_FIXTURE_PORT || '5171'}`;
const repository = 'example/a-long-repository-for-retained-engineering-evidence';
const screenshots = process.env.LIGHTHOUSE_EVIDENCE_DIR || 'test-results/evidence/screenshots';
async function fixture(page) {
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00Z'));
  const state = { facts: await practiceHistoryFixture(repository), scope: 'history-demo', responseScope: 'history-demo', denied: false, unavailable: false, delay: 0, methods: [], reads: 0 };
  await page.route('**/api/**', async route => {
    state.methods.push(route.request().method()); const path = new URL(route.request().url()).pathname;
    if (path === '/api/session') return route.fulfill({ json: { authenticated: true, displayName: 'Demonstration operator', idleDeadline: '2026-12-10T12:00:00Z', absoluteDeadline: '2026-12-10T12:00:00Z' } });
    if (path === '/api/connections/github') return route.fulfill({ json: { state: 'linked', login: 'demo', dataScope: state.scope, userId: 1, repositories: [{ repository, availability: 'available', actionsRead: true, issuesRead: true }] } });
    if (path.endsWith('/practices')) return route.fulfill({ status: 503, json: { repository, availability: 'unavailable', dataScope: state.scope, actingUserId: 1 } });
    if (path.endsWith('/practice-history')) {
      state.reads++; if (state.delay) await new Promise(resolve => setTimeout(resolve, state.delay));
      return route.fulfill({ status: state.denied ? 403 : state.unavailable ? 503 : 200, json: { repository, availability: state.unavailable ? 'unavailable' : 'available', dataScope: state.responseScope, actingUserId: 1, facts: state.facts, reason: state.unavailable ? 'No valid private practice history is available for this month. Run the practice collector and retry.' : undefined } });
    }
    return route.fulfill({ json: { dataScope: state.scope, actingUserId: 1, repositories: [{ repository, availability: 'available', observedAt: '2026-12-04T12:00:00Z', runs: [] }] } });
  });
  await page.route('**/workspace/health/**', async route => {
    const html = await readFile(new URL('../../src/web/public/health.html', import.meta.url), 'utf8');
    return route.fulfill({ contentType: 'text/html', body: html.replace('<div id="health-results">', '<p>Demonstration data · browser fixture</p><div id="health-results">') });
  });
  await page.goto(origin + '/workspace/health/' + repository);
  await expect(page.getByRole('button', { name: 'Read practice history', exact: true })).toBeEnabled();
  return state;
}
test('history uses sparse captured states, exact source counts and execution links with no background reads', async ({ page }) => {
  const state = await fixture(page); expect(state.reads).toBe(0);
  await page.getByRole('button', { name: 'Read practice history', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Practice history', exact: true });
  await expect(panel).toContainText('3 distinct assessments'); await expect(panel).toContainText('Scale: 0–11 tests');
  await expect(panel.locator('.practice-test-row')).toHaveCount(3);
  await expect(panel.locator('.practice-test-row').nth(1)).toContainText('0 / 0 / 0');
  await expect(panel.locator('[data-state="absent"]').first()).toContainText('No capture');
  const day = panel.getByRole('button', { name: '2026-12-04: met', exact: true }); await day.focus(); await page.keyboard.press('Enter');
  await expect(day).toBeFocused(); await expect(panel.getByRole('link', { name: 'Run 9 · attempt 2' })).toHaveAttribute('href', 'https://github.com/' + repository + '/actions/runs/9/attempts/2#job-9');
  await panel.getByLabel('Practice', { exact: true }).selectOption('coverage');
  await expect(panel).toContainText('No compatible numeric test measurement'); await expect(panel.locator('.practice-test-row')).toHaveCount(0);
  expect(state.methods.every(method => method === 'GET')).toBe(true); expect(state.reads).toBe(1);
});
test('unavailable storage clears prior evidence; changed source authority and late responses cannot restore it', async ({ page }) => {
  const state = await fixture(page), read = () => page.getByRole('button', { name: 'Read practice history', exact: true });
  await read().click(); await expect(page.locator('.practice-test-row')).toHaveCount(3);
  state.unavailable = true; await read().click(); await expect(page.locator('.practice-history')).toContainText('No valid private practice history'); await expect(page.locator('.practice-test-row')).toHaveCount(0);
  state.unavailable = false; state.responseScope = 'other-user'; await read().click(); await expect(page.locator('#health-status')).toContainText('source account changed'); await expect(page.locator('.practice-history')).toHaveCount(0);
  await page.reload(); state.responseScope = state.scope; state.delay = 500; await read().click();
  state.scope = 'new-account'; await page.getByRole('button', { name: 'Refresh health evidence' }).click(); await page.waitForTimeout(650);
  await expect(page.locator('.practice-test-row')).toHaveCount(0);
  state.denied = true; await read().click(); await expect(page.locator('#health-status')).toContainText('authority changed');
});
test('definition boundaries split graphs and real touch can select retained evidence', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage(), state = await fixture(page);
    const original = state.facts.assessments[0], retry = structuredClone(original), o = retry.practices.find(p => p.observation).observation;
    o.source.attempt = 3; o.source.url = o.source.url.replace('attempts/2', 'attempts/3');
    state.facts = appendPracticeAssessment(state.facts, retry, state.facts.collectedAt).value;
    const changed = structuredClone(original); changed.catalogVersion = '2.0.0';
    state.facts = appendPracticeAssessment(state.facts, changed, state.facts.collectedAt).value;
    await page.getByRole('button', { name: 'Read practice history', exact: true }).tap();
    await expect(page.locator('.practice-test-row')).toHaveCount(3);
    const groups = page.getByLabel('Compatible scope / definitions', { exact: true });
    await expect(groups.locator('option')).toHaveCount(2); await groups.selectOption({ index: 1 });
    await expect(page.locator('.practice-test-row')).toHaveCount(0);
    await expect(page.locator('.practice-history')).toContainText('No compatible numeric test measurement');
    await groups.selectOption({ index: 0 });
    await page.getByRole('button', { name: '2026-12-04: met', exact: true }).tap();
    await expect(page.getByRole('link', { name: 'Run 9 · attempt 2' })).toBeVisible();
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
  } finally { await context.close(); }
});
test('history completion reaches the current Engineering view after another assessment redraws it', async ({ page }) => {
  const state = await fixture(page); state.delay = 500;
  await page.getByRole('button', { name: 'Read practice history', exact: true }).click();
  await page.getByRole('button', { name: 'Read engineering practices', exact: true }).click();
  await expect(page.locator('.practice-test-row')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Read practice history', exact: true })).toBeEnabled();
});
test('absent practices exclude superseded receipt days and keep genuinely source-less assessments', async ({ page }) => {
  const state = await fixture(page), original = state.facts.assessments[0], retry = structuredClone(original);
  retry.assessedAt = '2026-12-04T12:00:00Z';
  const observation = retry.practices.find(p => p.observation).observation;
  observation.source.attempt = 3; observation.source.url = observation.source.url.replace('attempts/2', 'attempts/3'); observation.source.observedAt = '2026-12-04T11:00:00Z';
  state.facts = appendPracticeAssessment(null, original, original.assessedAt).value;
  state.facts = appendPracticeAssessment(state.facts, retry, retry.assessedAt).value;
  const adapter = practiceSource({ repository }), now = '2026-12-05T12:00:00Z';
  const missing = await readPracticeAssessment({ repository, repositoryId: 42, now }, { ...adapter,
    request: path => path.includes('/actions/runs?') ? { total_count: 0, workflow_runs: [] } : adapter.request(path) });
  state.facts = appendPracticeAssessment(state.facts, missing.assessment, now).value;
  await page.getByRole('button', { name: 'Read practice history', exact: true }).click();
  await page.getByLabel('Practice', { exact: true }).selectOption('coverage');
  await expect(page.getByRole('button', { name: '2026-12-01: missing', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '2026-12-04: missing', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '2026-12-05: missing', exact: true })).toBeVisible();
});
for (const width of [1440, 390]) for (const theme of ['light', 'dark']) test(`practice history visual contract ${width} ${theme}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 }); await fixture(page);
  await page.getByRole('button', { name: theme[0].toUpperCase() + theme.slice(1) + ' appearance' }).click();
  await page.getByRole('button', { name: 'Read practice history', exact: true }).click();
  const panel = page.locator('.practice-history'); await expect(panel.locator('.practice-test-row')).toHaveCount(3);
  await panel.getByRole('button', { name: '2026-12-04: met', exact: true }).click();
  await expect(panel.getByRole('table')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
  expect(await panel.getByRole('button', { name: '2026-12-04: met', exact: true }).evaluate(n => n.getBoundingClientRect().height >= 44 && n.getBoundingClientRect().width >= 44)).toBe(true);
  await mkdir(screenshots, { recursive: true }); await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${screenshots}/practice-history-${width}-${theme}.png`, fullPage: true });
});
