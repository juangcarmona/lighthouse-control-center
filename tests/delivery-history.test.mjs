import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issueJourney, labelState, collectDeliveryHistory, normalizePrRelations, declaredNativeExecutions } from '../src/reporting/delivery-history.mjs';
import { measurementRecord, deriveMeasurements } from '@juangcarmona/lighthouse-sdlc/measurement';
import { mkdtemp, mkdir, chmod, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const window = { start: '2026-11-01T00:00:00.000Z', end: '2026-11-02T00:00:00.000Z' };
const issue = { id: 11, number: 7, title: '<script>source text</script>', state: 'open', created_at: window.start, closed_at: null, user: { type: 'User' } };
const event = (id, hour, kind, label) => ({ id, created_at: `2026-11-01T${String(hour).padStart(2, '0')}:00:00Z`, event: kind, label: { name: label }, actor: { id: 9, type: 'User' } });
test('work in progress, ready and triaged retain their source meaning rather than becoming queued work', () => {
  assert.equal(labelState(new Set(['wip'])), 'in-progress');
  assert.equal(labelState(new Set(['ready'])), 'ready');
  assert.equal(labelState(new Set(['triaged'])), 'triaged');
  assert.equal(labelState(new Set(['implement'])), 'queued');
});
test('operator collection refuses a writable parent before any authenticated read', async () => {
  const parent = await mkdtemp(join(tmpdir(), 'lcc-report-parent-')), directory = join(parent, 'reports');
  try {
    await chmod(parent, 0o770); await mkdir(directory, { mode: 0o700 });
    const result = spawnSync(process.execPath, ['scripts/collect-delivery-history.mjs', '--repo', 'example/repo', '--directory', directory], { encoding: 'utf8' });
    assert.notEqual(result.status, 0); assert.match(result.stderr, /unsafe writable parent/);
  } finally { await rm(parent, { recursive: true, force: true }); }
});
test('close and reopen leave a real gap and clipping excludes time outside the window', () => {
  const result = issueJourney(issue, [event(1, 1, 'labeled', 'agent-working'), event(2, 4, 'closed'), event(3, 10, 'reopened'), event(4, 12, 'unlabeled', 'agent-working'), event(5, 12, 'labeled', 'review')], window, true);
  assert.equal(result.totals['agent-reserved'], 5 * 3600);
  assert.equal(result.totals.review, 12 * 3600);
  assert.equal(Object.values(result.totals).reduce((a, b) => a + b), 18 * 3600);
  assert.equal(result.origin, 'person-opened');
  assert.equal(result.lineage, 'Lighthouse labels observed');
});
test('an issue without Lighthouse evidence stays unattributed, not human work', () => {
  const result = issueJourney(issue, [], window, true);
  assert.equal(result.totals.unknown, 86400); assert.equal(result.totals['human-reserved'], 0);
  assert.equal(result.lineage, 'No Lighthouse attribution established');
  const future = { ...event(1, 1, 'labeled', 'agent-working'), created_at: '2026-11-03T00:00:00Z' };
  assert.equal(issueJourney(issue, [future], window, true).lineage, 'No Lighthouse attribution established');
});
test('duplicate identical events collapse while changed identities invalidate the journey', () => {
  const original = event(1, 1, 'labeled', 'agent-working');
  assert.equal(issueJourney(issue, [original, original], window, true).events.length, 1);
  const conflict = issueJourney(issue, [original, { ...original, label: { name: 'review' } }], window, true);
  assert.equal(conflict.coverage, 'incomplete'); assert.equal(conflict.totals['agent-reserved'], 0);
});
test('incomplete timelines never establish zero work or a known reservation duration', () => {
  const result = issueJourney(issue, [event(1, 1, 'labeled', 'agent-working')], window, false);
  assert.equal(result.coverage, 'incomplete'); assert.equal(result.totals.unknown, 86400);
  assert.equal(result.totals['agent-reserved'], 0);
});
test('a human reservation takes precedence and an old issue retains events at period start', () => {
  const result = issueJourney({ ...issue, created_at: '2026-10-01T00:00:00Z' }, [{ ...event(1, 1, 'labeled', 'human-working'), created_at: '2026-10-30T00:00:00Z' }, event(2, 1, 'labeled', 'agent-working')], window, true);
  assert.equal(result.totals['human-reserved'], 86400);
});
test('collection retains old open issues and refuses zero activity from an incomplete inventory', async () => {
  const paths = [], old = { ...issue, created_at: '2026-10-01T00:00:00Z' };
  const result = await collectDeliveryHistory('example/repo', window, { maxPages: 1, now: () => '2026-11-03T00:00:00Z', api: async (path, method) => {
    paths.push(path); assert.equal(method, 'GET');
    if (path === '') return { id: 99, full_name: 'example/repo' };
    if (path.startsWith('issues?') && path.includes('sort=updated')) return Array.from({ length: 100 }, (_, i) => ({ ...old, id: i + 1, number: i + 1 }));
    if (path.startsWith('actions/runs?')) return { total_count: 0, workflow_runs: [] };
    return [];
  } });
  assert.equal(result.repository.id, 99); assert.equal(result.issues.length, 100);
  assert.equal(result.coverage, 'incomplete'); assert.equal(result.days[0].opened, null);
  assert.equal(result.days[0].closed, null); assert.equal(result.measurements.definitionVersion, 1);
  assert.ok(paths.some(path => path.includes('issues/100/timeline')));
  assert.ok(paths.some(path => path.startsWith('actions/runs?created=') && path.includes('..')));
});
test('quiet open issues are collected even when last updated before the period', async () => {
  const old = { ...issue, created_at: '2026-10-01T00:00:00Z' };
  const result = await collectDeliveryHistory('example/repo', window, { now: () => '2026-11-03T00:00:00Z', api: async path => {
    if (path === '') return { id: 99, full_name: 'example/repo' };
    if (path.startsWith('issues?state=open&')) return [old];
    if (path.startsWith('actions/runs?')) return { total_count: 0, workflow_runs: [] };
    return [];
  } });
  assert.equal(result.issues.length, 1); assert.equal(result.issues[0].number, 7);
  assert.equal(result.issues[0].totals.unknown, 86400);
  assert.equal(result.days[0].opened, 0); assert.equal(result.coverage, 'complete');
});
test('PR issue IDs are joined to PR IDs through exact retained API relations, without changing shared metrics', () => {
  const repository = { id: 99, fullName: 'example/repo' }, created = window.start, linkedAt = '2026-11-01T01:00:00Z';
  const record = (kind, id, time, data) => measurementRecord(repository, kind, id, time, data, { id, url: 'https://github.com/example/repo/issues/7', observedAt: window.end });
  const bundle = { schemaVersion: 1, repository, window, collector: {}, collections: ['issue', 'pull-request', 'issue-pr-relation'].map(kind => ({ kind, status: 'complete' })), records: [
    record('issue', 'issue:11', created, { id: 11, number: 7 }),
    record('issue-pr-relation', 'timeline:123', linkedAt, { issueId: 11, prId: 22 }),
    record('pull-request', 'pr:33', linkedAt, { id: 33, number: 9, createdAt: linkedAt, linkedIssueIds: [], linkProof: [] })
  ] };
  const responses = new Map([
    ['issues/7/timeline?per_page=100&page=1', [{ id: 123, event: 'cross-referenced', created_at: linkedAt, source: { issue: { id: 22, pull_request: { url: 'https://api.github.com/repos/example/repo/pulls/9' } } } }]],
    ['pulls/9', { id: 33, number: 9, base: { repo: { id: 99 } }, issue_url: 'https://api.github.com/repos/example/repo/issues/9' }]
  ]);
  assert.equal(deriveMeasurements(bundle).metrics.find(m => m.id === 'delivery.issue-to-pr.v1').meanSeconds, null);
  const normalized = normalizePrRelations(structuredClone(bundle), responses);
  assert.equal(deriveMeasurements(normalized).metrics.find(m => m.id === 'delivery.issue-to-pr.v1').meanSeconds, 3600);
  assert.equal(normalized.records[1].data.providerIssueId, 22);
  responses.get('pulls/9').base.repo.id = 100;
  assert.equal(deriveMeasurements(normalizePrRelations(structuredClone(bundle), responses)).metrics.find(m => m.id === 'delivery.issue-to-pr.v1').meanSeconds, null);
  // IDs from the two namespaces can collide; an unresolved issue ID must never become another PR's proof.
  const collision = structuredClone(bundle);
  collision.records[2] = record('pull-request', 'pr:22', linkedAt, { id: 22, number: 10, createdAt: linkedAt, linkedIssueIds: [], linkProof: [] });
  const unresolved = normalizePrRelations(collision, responses);
  assert.equal(deriveMeasurements(unresolved).metrics.find(m => m.id === 'delivery.issue-to-pr.v1').meanSeconds, null);
  assert.equal(unresolved.collections.find(item => item.kind === 'issue-pr-relation').status, 'incomplete');
});
test('declared issue/run attribution needs exact repository, attempt, revision and adopted title; it is not acceptance', () => {
  const frozen = { repository: { id: 99 }, records: [
    { kind: 'agent-step', data: { runId: 8, attempt: 2, jobId: 9, stepNumber: 4 }, source: { id: 'step:4' } },
    { kind: 'workflow-attempt', data: { runId: 8, attempt: 2, head: 'a'.repeat(40) } }
  ] };
  const raw = { id: 8, run_attempt: 2, repository: { id: 99 }, head_sha: 'a'.repeat(40), display_title: 'implement #7 · request 123' };
  const responses = new Map([['actions/runs/8/attempts/2', raw]]);
  const result = declaredNativeExecutions(frozen, responses, window.end);
  assert.equal(result.length, 1); assert.equal(result[0].issueNumber, 7); assert.equal(result[0].requestCommentId, 123);
  assert.match(result[0].association, /unverified/); assert.equal(result[0].assessment, 'unavailable');
  raw.repository.id = 100; assert.deepEqual(declaredNativeExecutions(frozen, responses, window.end), []);
  raw.repository.id = 99; raw.run_attempt = 1; assert.deepEqual(declaredNativeExecutions(frozen, responses, window.end), []);
});
