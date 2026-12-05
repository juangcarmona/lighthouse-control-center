import test from 'node:test';
import assert from 'node:assert/strict';
import { readPracticeAssessment } from '../src/workspace-tools/practice-assessment.mjs';
import { evaluatePractices } from '@juangcarmona/lighthouse-sdlc/practice-evaluator';
import { observationPayload, practiceDigest } from '@juangcarmona/lighthouse-sdlc/practice-observation';

import { input, fixture } from './fixtures/practice-source.mjs';
const { repository, now } = input, sha = 'a'.repeat(40);
test('real SDK preserves passing measurements, missing practices and unverified enforcement at the exact retry', async () => {
  const source = fixture(), result = await readPracticeAssessment(input, source);
  assert.equal(result.assessment.level, 'unverified');
  assert.equal(result.assessment.practices.filter(value => value.state === 'missing').length, 13);
  const tests = result.assessment.practices.find(value => value.practice === 'tests');
  assert.equal(tests.state, 'met'); assert.equal(tests.certified, false);
  assert.equal(tests.observation.source.attempt, 2);
  assert.equal(tests.observation.commit, sha);
  assert.ok(tests.enforcementGaps.length);
  assert.ok(source.state.paths.every(path => path.startsWith('repos/example/repository')));
});
for (const condition of ['expired', 'mismatch', 'incomplete']) test(`${condition} evidence is unavailable rather than an absent producer`, async () => {
  const source = fixture(); source.state[condition] = true;
  const result = await readPracticeAssessment(input, source);
  assert.equal(result.availability, 'unavailable');
  assert.equal(result.assessment, undefined);
  assert.ok(result.reason.length);
});
test('a command inside a YAML literal cannot authenticate the actual printf-only step', async () => {
  const source = fixture(); source.state.required = true;
  source.state.workflow = `name: Verify
on: push
jobs:
  verify:
    runs-on: ubuntu-latest
    env:
      DOCUMENTATION: |
        - name: Run checks
          run: npm run verify
    steps:
      - name: Run checks
        run: printf '%s\\n' '# tests 3' '# pass 3' '# fail 0' '# skipped 0' '# todo 0' '# cancelled 0'
`;
  const result = await readPracticeAssessment(input, source);
  assert.notEqual(result.assessment?.practices.find(value => value.practice === 'tests')?.certified, true);
  assert.ok(!source.state.paths.some(path => path.endsWith('/actions/jobs/9')));
});
test('a genuine executed test step can still certify a required control', async () => {
  const source = fixture(); source.state.required = true;
  const result = await readPracticeAssessment(input, source);
  assert.equal(result.assessment.practices.find(value => value.practice === 'tests').certified, true);
  assert.equal(result.assessment.level, 'unverified');
});
test('the supported step must belong to its declared job, not just share a step name', async () => {
  const source = fixture(); source.state.jobName = 'Unrelated job';
  assert.equal((await readPracticeAssessment(input, source)).availability, 'unavailable');
  source.state.workflow = source.state.workflow.replace('  verify:\n', '  verify:\n    name: Unrelated job\n');
  assert.equal((await readPracticeAssessment(input, source)).assessment.practices.find(value => value.practice === 'tests').state, 'met');
});
test('an absent executable producer stays missing rather than unavailable', async () => {
  const source = fixture(); source.state.workflow = 'jobs: {verify: {steps: []}}';
  const result = await readPracticeAssessment(input, source);
  assert.equal(result.availability, 'available');
  assert.equal(result.assessment.practices.find(value => value.practice === 'tests').state, 'missing');
});
for (const name of ['verify', '${{ vars.CHECK_NAME }}']) test(`job names must identify the producer unambiguously: ${name}`, async () => {
  const source = fixture(); source.state.required = true;
  source.state.workflow = `name: Verify
on: push
jobs:
  verify:
    if: false
    runs-on: ubuntu-latest
    steps:
      - name: Run checks
        run: npm run verify
  other:
    name: ${name}
    runs-on: ubuntu-latest
    steps:
      - name: Run checks
        run: printf '%s\\n' '# tests 3' '# pass 3' '# fail 0' '# skipped 0' '# todo 0' '# cancelled 0'
`;
  const request = async path => {
    const result = await source.request(path);
    return path.endsWith('/jobs?per_page=100') ? { total_count: 2,
      jobs: [...result.jobs, { id: 8, name: 'verify', status: 'completed', conclusion: 'skipped', steps: [] }] } : result;
  };
  assert.equal((await readPracticeAssessment(input, { ...source, request })).availability, 'unavailable');
});
for (const workflow of [
  'jobs: {verify: {steps: []}}\njobs: {verify: {steps: []}}',
  'jobs:\n  verify:\n    steps: &steps\n      - name: Run checks\n        run: npm run verify\n  other:\n    steps: *steps\n',
  'jobs:\n  verify: [',
]) test('ambiguous or invalid workflow structure is unavailable: ' + JSON.stringify(workflow), async () => {
  const source = fixture(); source.state.workflow = workflow;
  const result = await readPracticeAssessment(input, source);
  assert.equal(result.availability, 'unavailable');
  assert.equal(result.assessment, undefined);
});
test('stale real-source measurements and unsupported profile remain explicit', async () => {
  const source = fixture(); source.state.date = '2026-11-01T11:00:00Z';
  const result = await readPracticeAssessment(input, source);
  assert.equal(result.assessment.practices.find(value => value.practice === 'tests').state, 'stale');
  assert.equal(result.assessment.level, 'unverified');
  source.state.shape = 'unknown';
  assert.equal((await readPracticeAssessment(input, source)).availability, 'unsupported');
});
test('SDK rejects wrong refs and changed definitions; duplicate observations do not inflate an assessment', async () => {
  const result = await readPracticeAssessment(input, fixture());
  const original = result.assessment.practices.find(value => value.practice === 'tests').observation;
  const assess = observations => evaluatePractices({ context: result.assessment.context, observations, now,
    resolveSource: observation => ({ verified: true, observationDigest: practiceDigest(observation), enforcement: { status: 'unavailable' } }) });
  assert.equal((await assess([original, original])).practices.filter(value => value.state === 'met').length, 1);
  for (const [field, value, expected] of [['ref', 'refs/heads/other', 'missing'], ['definitionVersion', '9.0.0', 'unavailable']]) {
    const changed = structuredClone(original); changed[field] = value;
    changed.source.reportDigest = practiceDigest(observationPayload(changed));
    assert.equal((await assess([changed])).practices.find(value => value.practice === 'tests').state, expected);
  }
});
test('repository identity mismatch fails before collecting any test evidence', async () => {
  await assert.rejects(readPracticeAssessment({ ...input, repositoryId: 999 }, fixture()), /identity-mismatch/);
});
test('incomplete collection and unjustified exemptions cannot certify an applicable control', async () => {
  const result = await readPracticeAssessment(input, fixture());
  const original = result.assessment.practices.find(value => value.practice === 'tests').observation;
  const assess = async (observation, context = result.assessment.context) => {
    observation.source.reportDigest = practiceDigest(observationPayload(observation));
    return evaluatePractices({ context, observations: [observation], now, resolveSource: value => ({ verified: true,
      observationDigest: practiceDigest(value), enforcement: { status: 'verified', ci: true, merge: true, sources: ['https://api.github.com/repos/' + repository + '/rulesets/1'] } }) });
  };
  const partial = structuredClone(original); partial.collection.expected = 2;
  assert.equal((await assess(partial)).practices.find(value => value.practice === 'tests').state, 'partial');
  const exempt = structuredClone(original); exempt.practice = 'dast'; exempt.measurements = { critical: 0, high: 0 };
  exempt.applicability.status = 'not-applicable';
  assert.equal((await assess(exempt)).practices.find(value => value.practice === 'dast').state, 'partial');
  exempt.applicability.profile = 'library';
  assert.equal((await assess(exempt, { ...result.assessment.context, profile: 'library' })).practices.find(value => value.practice === 'dast').state, 'not-applicable');
});
