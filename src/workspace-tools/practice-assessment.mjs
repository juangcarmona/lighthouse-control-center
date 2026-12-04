import { practiceCatalog } from '@juangcarmona/lighthouse-sdlc/practice-catalog';
import { evaluatePractices } from '@juangcarmona/lighthouse-sdlc/practice-evaluator';
import { collectGithubTests, commandBlocksTestFailure } from '@juangcarmona/lighthouse-sdlc/practice-github';

const positive = value => Number.isSafeInteger(value) && value > 0;
function jsonFile(value) {
  if (value?.encoding !== 'base64' || typeof value.content !== 'string' || !Number.isSafeInteger(value.size)
      || value.size < 0 || value.size > 1048576 || value.content.length > 1500000) throw Error('source-file-unavailable');
  return Buffer.from(value.content, 'base64').toString('utf8');
}

// Only an explicitly declared application shape selects a shared applicability profile.
const profiles = { 'full-stack': 'web-application', frontend: 'web-application', library: 'library', cli: 'cli' };
export async function readPracticeAssessment({ repository, repositoryId, now }, { request, readLog }) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository) || !positive(repositoryId) || !Number.isFinite(Date.parse(now))) throw Error('invalid-practice-request');
  const base = `repos/${repository}`;
  const repo = await request(base);
  if (repo.id !== repositoryId || repo.full_name !== repository || typeof repo.default_branch !== 'string' || !repo.default_branch.length) throw Error('repository-identity-mismatch');
  const head = await request(`${base}/commits/${encodeURIComponent(repo.default_branch)}`);
  if (!/^[a-f0-9]{40}$/.test(head?.sha)) throw Error('default-branch-revision-unavailable');
  const pinned = file => request(`${base}/contents/${file}?ref=${head.sha}`);
  const declaration = JSON.parse(jsonFile(await pinned('lighthouse.json')));
  const profile = profiles[declaration.application?.shape];
  if (!profile) return { availability: 'unsupported', catalog: practiceCatalog, reason: 'Declared application shape has no supported practice profile.' };
  const context = { repository: { id: repositoryId, fullName: repository }, ref: `refs/heads/${repo.default_branch}`, commit: head.sha,
    scope: { id: 'repository-node-tests', modules: ['node-test-suite'] }, profile };
  const missing = async reason => ({ availability: 'available', catalog: practiceCatalog, reason,
    assessment: await evaluatePractices({ context, now }) });
  const manifest = JSON.parse(jsonFile(await pinned('package.json')));
  if (typeof manifest.scripts?.test !== 'string' || !/^node --test(?: [\w./* -]+)?$/.test(manifest.scripts.test))
    return missing('No supported direct Node test-suite producer is declared. Other test formats require a producer-owned adapter.');
  const inventory = await request(`${base}/actions/runs?branch=${encodeURIComponent(repo.default_branch)}&head_sha=${head.sha}&event=push&per_page=10`);
  if (!Array.isArray(inventory.workflow_runs) || inventory.workflow_runs.length > 10) throw Error('run-inventory-unavailable');
  // Inspect one conventional Lighthouse verification producer, never silently select an older commit or attempt.
  const run = inventory.workflow_runs.find(value => value.path === '.github/workflows/verify.yml'
    && value.head_sha === head.sha && value.head_branch === repo.default_branch && value.event === 'push'
    && value.status === 'completed' && positive(value.id) && positive(value.run_attempt));
  if (!run) return missing('No completed verification push run at the current default-branch commit was found in the latest ten records.');
  const workflow = jsonFile(await pinned(run.path));
  const lines = workflow.split('\n'), candidates = [];
  for (let index = 0; index < lines.length; index++) {
    const match = /^\s*(?:- )?run: (npm (?:test|run [\w:-]+))\s*$/.exec(lines[index]);
    if (!match || !commandBlocksTestFailure(match[1], manifest.scripts)) continue;
    const named = /^\s*- name: (.+)$/.exec(lines[index - 1] ?? '');
    const name = named?.[1] ?? (lines[index].trim().startsWith('- run: ') ? `Run ${match[1]}` : null);
    if (name) candidates.push({ command: match[1], stepName: name });
  }
  if (candidates.length !== 1) return missing('The pinned workflow does not identify one unambiguous supported test step.');
  const jobs = await request(`${base}/actions/runs/${run.id}/attempts/${run.run_attempt}/jobs?per_page=100`);
  if (!Array.isArray(jobs.jobs) || jobs.jobs.length > 100 || jobs.total_count !== jobs.jobs.length)
    return missing('The exact-attempt job collection is incomplete.');
  const selected = jobs.jobs.filter(job => positive(job.id) && job.steps?.some(step => step.name === candidates[0].stepName));
  if (selected.length !== 1) return missing('The executed test job is missing or ambiguous.');
  try {
    const collected = await collectGithubTests({ context, runId: run.id, attempt: run.run_attempt, jobId: selected[0].id,
      workflow: run.path, ...candidates[0] }, { request, readLog });
    return { availability: 'available', catalog: practiceCatalog,
      reason: 'Node test-suite scope only. Other practices need their own source producers; a passing measurement does not establish mandatory enforcement.',
      assessment: await evaluatePractices({ context, now, observations: collected.observations, resolveSource: collected.resolveSource }) };
  } catch {
    return missing('The exact test execution could not be verified. Its log may be expired, inaccessible, malformed or inconsistent with the source run, revision or attempt.');
  }
}
