import assert from 'node:assert/strict';

const repository = 'example/repository', sha = 'a'.repeat(40), now = '2026-12-04T12:00:00Z';
export const input = { repository, repositoryId: 42, now };
const file = content => ({ encoding: 'base64', content: Buffer.from(content).toString('base64'), size: Buffer.byteLength(content) });
export function fixture({ repository: sourceRepository = repository } = {}) {
  const repository = sourceRepository;
  const state = { expired: false, mismatch: false, incomplete: false, required: false, jobName: 'verify', shape: 'full-stack', date: '2026-12-04T11:00:00Z', paths: [],
    workflow: 'jobs:\n  verify:\n    steps:\n      - name: Run checks\n        run: npm run verify\n' };
  const request = async path => {
    state.paths.push(path);
    const base = `repos/${repository}`;
    if (path === base) return { id: 42, full_name: repository, default_branch: 'main' };
    if (path === `${base}/commits/main`) return { sha };
    if (path.includes('/contents/lighthouse.json?')) return file(JSON.stringify({ application: { shape: state.shape } }));
    if (path.includes('/contents/package.json?')) return file(JSON.stringify({ scripts: { test: 'node --test', verify: 'npm test' } }));
    if (path.includes('/contents/.github/workflows/verify.yml?')) return file(state.workflow);
    const run = { id: 7, repository: { id: 42 }, head_repository: { id: 42 }, head_sha: sha, head_branch: 'main', event: 'push', path: '.github/workflows/verify.yml', status: 'completed', run_attempt: 2 };
    const step = { name: 'Run checks', status: 'completed', conclusion: 'success', started_at: state.date, completed_at: state.date };
    const job = { id: 9, run_id: 7, run_attempt: state.mismatch ? 1 : 2, head_sha: sha, status: 'completed', name: state.jobName, check_run_url: `https://api.github.com/${base}/check-runs/10`, steps: [step] };
    if (path.includes('/actions/runs?')) return { workflow_runs: [run], total_count: 1 };
    if (path.endsWith('/jobs?per_page=100')) return { total_count: state.incomplete ? 101 : 1, jobs: [job] };
    if (path.endsWith('/attempts/2')) return run;
    if (path.endsWith('/actions/jobs/9')) return job;
    if (path.endsWith('/check-runs/10')) return { head_sha: sha, app: { slug: 'github-actions', id: 15368 } };
    // Available rules without a mandatory check prove a measurement, not a blocking control.
    if (path.endsWith('/protection')) return { enforce_admins: { enabled: state.required },
      required_status_checks: { checks: state.required ? [{ context: 'verify', app_id: 15368 }] : [] } };
    if (path.includes('/rules/branches/')) return [];
    throw Error('Unexpected request: ' + path);
  };
  const readLog = async path => {
    assert.equal(path, `repos/${repository}/actions/jobs/9/logs`);
    if (state.expired) throw Error('expired');
    return ['tests 3', 'pass 3', 'fail 0', 'skipped 0', 'todo 0', 'cancelled 0'].map(line => `${state.date} # ${line}`).join('\n');
  };
  return { state, request, readLog };
}
