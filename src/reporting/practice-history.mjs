import { aggregatePracticeHistory } from '@juangcarmona/lighthouse-sdlc/practice-history';
import { canonical, record } from '@juangcarmona/lighthouse-sdlc/practice-observation';

export const maximumHistoryBytes = 2 * 1024 * 1024;
export function monthPeriod(month) {
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month ?? '')) throw Error('Choose a YYYY-MM month');
  const start = new Date(month + '-01T00:00:00.000Z'), end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}
const identity = report => canonical([report.context, report.catalogVersion, report.levelVersion,
  report.practices.map(p => [p.practice, p.definitionVersion, p.observation ? [p.observation.source.workflow, p.observation.source.runId, p.observation.source.attempt, p.observation.source.jobId] : null])]);
const content = ({ assessedAt, ...report }) => canonical(report);

export function validatePracticeHistory(value, repository, month) {
  const period = monthPeriod(month);
  if (!record(value) || value.schemaVersion !== 1 || value.kind !== 'lcc-practice-history'
      || !Number.isSafeInteger(repository.id) || repository.id <= 0
      || value.repository?.id !== repository.id || value.repository?.fullName !== repository.fullName || value.month !== month
      || !Number.isFinite(Date.parse(value.collectedAt)) || !Array.isArray(value.assessments)
      || value.assessments.length < 1 || value.assessments.length > 64
      || Buffer.byteLength(JSON.stringify(value)) > maximumHistoryBytes) throw Error('Invalid practice history binding or bounds');
  const seen = new Set();
  for (const report of value.assessments) {
    if (report?.context?.repository?.id !== repository.id || report.context.repository.fullName !== repository.fullName
        || Date.parse(report.assessedAt) > Date.parse(value.collectedAt)) throw Error('Assessment repository or collection time mismatch');
    // SDK validates every receipt, including observations, digest, scope and level consistency.
    aggregatePracticeHistory({ assessments: [report], period });
    const key = identity(report);
    if (seen.has(key)) throw Error('Duplicate retained source identity');
    seen.add(key);
  }
  const summary = aggregatePracticeHistory({ assessments: value.assessments, period });
  // Rebuild the envelope; no supplied aggregate or arbitrary top-level fields reach the reader.
  return { schemaVersion: 1, kind: 'lcc-practice-history', repository: { ...repository }, month,
    collectedAt: value.collectedAt, assessments: value.assessments, summary };
}
export function appendPracticeAssessment(previous, assessment, collectedAt) {
  const repository = assessment?.context?.repository, month = collectedAt.slice(0, 7);
  const existing = previous ? validatePracticeHistory(previous, repository, month) : null;
  const assessments = existing?.assessments ?? [];
  const matching = assessments.find(item => identity(item) === identity(assessment));
  if (matching && content(matching) !== content(assessment)) throw Error('Conflicting receipt for retained source identity; previous history preserved');
  if (matching) return { changed: false, value: existing };
  const value = validatePracticeHistory({ schemaVersion: 1, kind: 'lcc-practice-history', repository, month, collectedAt,
    assessments: [...assessments, assessment] }, repository, month);
  if (Buffer.byteLength(JSON.stringify(value)) > maximumHistoryBytes) throw Error('Monthly history exceeds 2 MiB');
  return { changed: true, value };
}
