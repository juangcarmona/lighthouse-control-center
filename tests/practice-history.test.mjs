import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, chmod, symlink, unlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readPracticeAssessment } from '../src/workspace-tools/practice-assessment.mjs';
import { appendPracticeAssessment, validatePracticeHistory } from '../src/reporting/practice-history.mjs';
import { retainPracticeAssessment } from '../src/reporting/practice-store.mjs';
import { fixture, input } from './fixtures/practice-source.mjs';

export async function receipt() { return (await readPracticeAssessment(input, fixture())).assessment; }
const now = '2026-12-04T12:01:00Z';
test('retained history recomputes shared summary and rejects wrong identity, dates, duplicates and corruption', async () => {
  const report = await receipt(), { value } = appendPracticeAssessment(null, report, now);
  assert.equal(value.summary.currentCertification, false);
  assert.equal(value.summary.groups[0].coverage.unknownSamplingCoverage, true);
  assert.equal(value.summary.groups[0].measurementTrends['tests.executed'].last, 3);
  value.summary = { currentCertification: true };
  assert.equal(validatePracticeHistory(value, report.context.repository, '2026-12').summary.currentCertification, false);
  for (const [repo, month] of [[{ ...report.context.repository, id: 43 }, '2026-12'], [report.context.repository, '2026-11']])
    assert.throws(() => validatePracticeHistory(value, repo, month));
  assert.throws(() => appendPracticeAssessment(null, report, '2026-12-01T00:00:00Z'));
  assert.throws(() => validatePracticeHistory({ ...value, assessments: [report, report] }, report.context.repository, '2026-12'));
  const corrupt = structuredClone(value); corrupt.assessments[0].practices.find(p => p.observation).observation.measurements.executed = 900;
  assert.throws(() => validatePracticeHistory(corrupt, report.context.repository, '2026-12'));
});
test('identical source reread does not create execution; conflicts stop, retry keeps original but SDK counts once', async () => {
  const report = await receipt(), first = appendPracticeAssessment(null, report, now).value;
  assert.equal(appendPracticeAssessment(first, { ...report, assessedAt: now }, now).changed, false);
  const conflict = structuredClone(report); conflict.practices[0].gaps.push('changed authority');
  assert.throws(() => appendPracticeAssessment(first, conflict, now), /Conflicting/);
  const retry = structuredClone(report), o = retry.practices.find(p => p.observation).observation;
  o.source.attempt++; o.source.url = o.source.url.replace('attempts/2', 'attempts/3');
  retry.assessedAt = now;
  const second = appendPracticeAssessment(first, retry, now).value;
  assert.equal(second.assessments.length, 2);
  assert.equal(second.summary.groups[0].coverage.observedSamples, 1);
  assert.equal(second.summary.groups[0].supersededSources.length, 1);
});
test('private immutable receipts survive failed atomic publication, unsafe files and symlinks are refused', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'lcc-practice-')); await chmod(directory, 0o700);
  try {
    const report = await receipt(), first = await retainPracticeAssessment(directory, report, now);
    const file = join(directory, first.file), before = await readFile(file, 'utf8');
    assert.equal((await retainPracticeAssessment(directory, report, now)).changed, false);
    const next = structuredClone(report); next.practices.find(p => p.observation).observation.source.attempt++;
    await assert.rejects(retainPracticeAssessment(directory, next, now, { beforePublish: () => { throw Error('simulated publish failure'); } }), /simulated/);
    assert.equal(await readFile(file, 'utf8'), before);
    assert.equal((await readdir(directory)).filter(f => /practices.*\.json$/.test(f)).length, 3); // projection + two original receipts
    await chmod(file, 0o644); await assert.rejects(retainPracticeAssessment(directory, report, now), /Unsafe/);
    await unlink(file); await symlink('missing', file); await assert.rejects(retainPracticeAssessment(directory, report, now));
    await unlink(file); await chmod(directory, 0o755); await assert.rejects(retainPracticeAssessment(directory, report, now), /private/);
  } finally { await rm(directory, { recursive: true, force: true }); }
});
test('definition changes stay incompatible and monthly record bounds cannot silently truncate history', async () => {
  const report = await receipt(), first = appendPracticeAssessment(null, report, now).value;
  const incompatible = structuredClone(report); incompatible.practices.find(p => p.observation).definitionVersion = '2.0.0'; incompatible.practices.find(p => p.observation).observation.source.runId = 8;
  const next = appendPracticeAssessment(first, incompatible, now).value;
  assert.equal(next.summary.groups[0].incompatibleObservations, 1);
  assert.equal(next.summary.groups[0].measurementTrends['tests.executed'].count, 1);
  assert.throws(() => validatePracticeHistory({ ...first, assessments: Array(65).fill(report) }, report.context.repository, '2026-12'), /bounds/);
});
