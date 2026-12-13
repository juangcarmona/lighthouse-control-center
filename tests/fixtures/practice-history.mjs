import { readPracticeAssessment } from '../../src/workspace-tools/practice-assessment.mjs';
import { appendPracticeAssessment } from '../../src/reporting/practice-history.mjs';
import { fixture, input } from './practice-source.mjs';

// Synthetic GET-only source adapter: every displayed sample remains an SDK-produced receipt.
export async function practiceHistoryFixture(repository = input.repository, repositoryId = 42) {
  let value;
  for (const [index, day, count] of [[0, 1, 3], [1, 3, 0], [2, 4, 11]]) {
    const source = fixture({ repository }), date = `2026-12-0${day}T11:00:00Z`, now = `2026-12-0${day}T12:00:00Z`;
    source.state.date = date;
    const request = async path => {
      const data = await source.request(path);
      if (data.id === 42 && data.full_name) data.id = repositoryId;
      if (data.id === 7) data.id = 7 + index;
      if (data.workflow_runs) data.workflow_runs[0].id = 7 + index;
      for (const run of [data, ...(data.workflow_runs ?? [])]) {
        if (run.repository?.id === 42) run.repository.id = repositoryId;
        if (run.head_repository?.id === 42) run.head_repository.id = repositoryId;
      }
      if (data.run_id) data.run_id = 7 + index;
      for (const job of data.jobs ?? []) job.run_id = 7 + index;
      return data;
    };
    const readLog = async () => ['tests ' + (count || 3), 'pass ' + count, 'fail 0', 'skipped ' + (count === 0 ? 3 : 0), 'todo 0', 'cancelled 0'].map(line => `${date} # ${line}`).join('\n');
    const result = await readPracticeAssessment({ repository, repositoryId, now }, { request, readLog });
    if (!result.assessment) throw Error('Synthetic history receipt failed: ' + result.reason);
    value = appendPracticeAssessment(value, result.assessment, now).value;
  }
  return value;
}
