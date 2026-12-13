import { createHash } from 'node:crypto';
import { collectGithubMeasurements } from '@juangcarmona/lighthouse-sdlc/measurement-github';
import { deriveMeasurements, metricDefinitions, measurementRecord } from '@juangcarmona/lighthouse-sdlc/measurement';
import capabilities from '@juangcarmona/lighthouse-sdlc/capabilities.json' with { type: 'json' };

export const historyVersion = 'lcc-label-history.v1';
const labels = new Set(capabilities.capabilities.find(item => item.id === 'labels').configuration.labels.filter(item => item.role !== 'classification').map(item => item.name));
const positive = value => Number.isSafeInteger(value) && value > 0;
const stamp = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? Date.parse(value) : NaN;
const states = ['agent-reserved', 'human-reserved', 'review', 'pr-wait', 'paused', 'execution-failed', 'in-progress', 'ready', 'triaged', 'queued', 'unknown'];

// GitHub timeline references use the PR's issue ID; the pulls endpoint has a different numeric ID.
// Normalize only through the retained same-repository reference and authenticated PR detail.
export function normalizePrRelations(bundle, responses) {
  const issues = new Map(bundle.records.filter(r => r.kind === 'issue').map(r => [r.data.id, r.data.number]));
  bundle.records = bundle.records.map(record => {
    if (record.kind !== 'issue-pr-relation') return record;
    const number = issues.get(record.data.issueId); if (!number) return record;
    const events = [...responses].filter(([path, value]) => path.startsWith(`issues/${number}/timeline?`) && Array.isArray(value)).flatMap(([, value]) => value);
    const event = events.find(event => event.event === 'cross-referenced' && event.source?.issue?.id === record.data.prId && event.created_at === record.time
      && (positive(event.id) ? record.id === `timeline:${event.id}` : record.id === `timeline:issue:${record.data.issueId}:pr:${record.data.prId}:${record.time}`));
    const prefix = 'https://api.github.com/repos/' + bundle.repository.fullName + '/pulls/';
    const url = event?.source?.issue?.pull_request?.url;
    if (typeof url !== 'string' || !url.startsWith(prefix) || !/^[1-9][0-9]*$/.test(url.slice(prefix.length))) return record;
    const prNumber = Number(url.slice(prefix.length)), pr = responses.get('pulls/' + prNumber);
    if (!positive(pr?.id) || pr.number !== prNumber || pr.base?.repo?.id !== bundle.repository.id
      || pr.issue_url !== `https://api.github.com/repos/${bundle.repository.fullName}/issues/${prNumber}`) return record;
    return measurementRecord(bundle.repository, record.kind, record.id, record.time, { ...record.data, providerIssueId: record.data.prId, prId: pr.id }, record.source);
  });
  const relations = bundle.records.filter(r => r.kind === 'issue-pr-relation' && positive(r.data.providerIssueId));
  if (bundle.records.some(r => r.kind === 'issue-pr-relation' && !positive(r.data.providerIssueId))) {
    const collection = bundle.collections.find(item => item.kind === 'issue-pr-relation');
    if (collection) {
      if (collection.status !== 'unavailable') collection.status = 'incomplete';
      collection.reasons = [...new Set([...(collection.reasons ?? []), 'PR issue identity could not be resolved through exact source detail'])];
    }
  }
  bundle.records = bundle.records.map(record => {
    if (record.kind !== 'pull-request') return record;
    const linked = relations.filter(r => r.data.prId === record.data.id);
    return measurementRecord(bundle.repository, record.kind, record.id, record.time, { ...record.data,
      linkedIssueIds: [...new Set(linked.map(r => r.data.issueId))], linkProof: linked.map(r => ({ issueId: r.data.issueId, sourceId: r.id, sha256: r.source.sha256 })) }, record.source);
  });
  bundle.collector.prIdentityAdapter = 'lcc-github-pr-identity.v1';
  return bundle;
}

export function declaredNativeExecutions(frozen, responses, observedAt) {
  const jobs = [...responses.values()].flatMap(value => Array.isArray(value?.jobs) ? value.jobs : []);
  return frozen.records.filter(record => record.kind === 'agent-step').flatMap(record => {
    const data = record.data, raw = responses.get(`actions/runs/${data.runId}/attempts/${data.attempt}`);
    const attempt = frozen.records.find(r => r.kind === 'workflow-attempt' && r.data.runId === data.runId && r.data.attempt === data.attempt);
    if (raw?.id !== data.runId || raw.run_attempt !== data.attempt || raw.repository?.id !== frozen.repository.id || raw.head_sha !== attempt?.data.head) return [];
    const declared = raw.display_title?.match(/^(triage|refine|propose|implement|integrate|review|apply-review) #([1-9][0-9]*) · request ([1-9][0-9]*)$/);
    if (!declared || !positive(Number(declared[2])) || !positive(Number(declared[3]))) return [];
    const declaration = { repositoryId: frozen.repository.id, runId: raw.id, attempt: raw.run_attempt, head: raw.head_sha, displayTitle: raw.display_title, observedAt };
    return [{ ...data, source: record.source, issueNumber: Number(declared[2]), requestCommentId: Number(declared[3]), stage: declared[1], assessment: 'unavailable',
      runnerId: jobs.find(job => job.id === data.jobId)?.runner_id ?? null, runnerName: jobs.find(job => job.id === data.jobId)?.runner_name ?? null,
      association: 'GitHub run title declares the issue and request; result payload and delivery acceptance are unverified',
      declaration: { ...declaration, sha256: createHash('sha256').update(JSON.stringify(declaration)).digest('hex') } }];
  });
}
export function labelState(active) {
  if (active.has('human-working')) return 'human-reserved';
  if (active.has('agent-working')) return 'agent-reserved';
  if (active.has('needs-info') || active.has('waiting-review') || active.has('review')) return 'review';
  if (active.has('pr-ready') || active.has('pr-draft')) return 'pr-wait';
  if (active.has('execution-failed')) return 'execution-failed';
  if (active.has('future')) return 'paused';
  if (active.has('wip')) return 'in-progress';
  if (active.has('ready')) return 'ready';
  if (active.has('triaged')) return 'triaged';
  return [...active].some(label => labels.has(label)) ? 'queued' : 'unknown';
}

export function issueJourney(issue, events, window, complete) {
  const start = Math.max(stamp(issue.created_at), stamp(window.start)), end = stamp(window.end);
  if (!positive(issue.id) || !positive(issue.number) || !Number.isFinite(start) || start >= end) return null;
  const seen = new Map(), safe = [];
  for (const event of events) {
    if (!['labeled', 'unlabeled', 'closed', 'reopened'].includes(event.event)) continue;
    if (!positive(event.id) || !Number.isFinite(stamp(event.created_at))) { complete = false; continue; }
    const row = { id: event.id, time: event.created_at, event: event.event,
      label: typeof event.label?.name === 'string' ? event.label.name.slice(0, 100) : null,
      actorId: positive(event.actor?.id) ? event.actor.id : null, actorType: event.actor?.type === 'User' ? 'User' : event.actor?.type === 'Bot' ? 'Bot' : 'unknown' };
    if (seen.has(row.id)) { if (JSON.stringify(seen.get(row.id)) !== JSON.stringify(row)) complete = false; continue; }
    seen.set(row.id, row); safe.push(row);
  }
  safe.sort((a, b) => stamp(a.time) - stamp(b.time) || a.id - b.id);
  const segments = [], active = new Set(); let open = true, cursor = stamp(issue.created_at);
  const add = to => {
    const from = Math.max(cursor, start), clipped = Math.min(to, end);
    if (!open || clipped <= from) return;
    const state = complete ? labelState(active) : 'unknown';
    const last = segments.at(-1);
    if (last?.state === state && last.end === new Date(from).toISOString()) last.end = new Date(clipped).toISOString();
    else segments.push({ state, start: new Date(from).toISOString(), end: new Date(clipped).toISOString() });
  };
  for (const event of safe) {
    const at = stamp(event.time); if (at < stamp(issue.created_at)) { complete = false; continue; } if (at >= end) break;
    add(at); cursor = at;
    if (event.event === 'labeled' && event.label) active.add(event.label);
    if (event.event === 'unlabeled' && event.label) active.delete(event.label);
    if (event.event === 'closed') open = false;
    if (event.event === 'reopened') open = true;
  }
  add(end);
  // An incomplete timeline cannot establish the opening state or closed stretches.
  if (!complete) segments.splice(0, segments.length, { state: 'unknown', start: new Date(start).toISOString(), end: new Date(end).toISOString() });
  const totals = Object.fromEntries(states.map(state => [state, segments.filter(s => s.state === state).reduce((sum, s) => sum + (stamp(s.end) - stamp(s.start)) / 1000, 0)]));
  return { id: issue.id, number: issue.number, title: String(issue.title ?? '').slice(0, 500),
    createdAt: issue.created_at, closedAt: issue.closed_at ?? null, state: issue.state,
    origin: issue.user?.type === 'User' ? 'person-opened' : issue.user?.type === 'Bot' ? 'automation-opened' : 'unknown',
    lineage: safe.some(event => stamp(event.time) < end && event.event === 'labeled' && labels.has(event.label)) ? 'Lighthouse labels observed' : 'No Lighthouse attribution established',
    coverage: complete ? 'complete' : 'incomplete', segments, totals, events: safe.filter(e => stamp(e.time) < end) };
}

export async function collectDeliveryHistory(repository, window, { api, now = () => new Date().toISOString(), maxIssues = 200, maxPages = 10, maxRequests = 1000, workflows = [], readArtifact } = {}) {
  let requests = 0;
  const cached = new Map();
  async function read(path, method = 'GET') {
    if (method !== 'GET' || typeof path !== 'string' || path.startsWith('/') || path.includes('://')
      || path.split('?')[0].split('/').some(part => part === '..' || part === '.') || /[\\\r\n]/.test(path)) throw Error('Unsupported reporting read');
    if (cached.has(path)) return cached.get(path);
    if (++requests > maxRequests) throw Error('Reporting request limit reached');
    const result = await api(path, method); cached.set(path, result); return result;
  }
  const frozen = await collectGithubMeasurements(repository, window, { api: read, now, readArtifact, workflows,
    bounds: { maxPages, maxIssues, maxPullRequests: maxIssues, maxRuns: 50, maxAttempts: 3, maxRequests } });
  normalizePrRelations(frozen, cached);
  let complete = true; const gaps = [], issues = [], ids = new Map();
  for (const inventory of [`issues?state=all&since=${encodeURIComponent(window.start)}&sort=updated&direction=desc`, 'issues?state=open&sort=created&direction=asc']) {
  const inventoryIds = new Set();
  for (let page = 1; page <= maxPages; page++) {
    let rows;
    try { rows = await read(`${inventory}&per_page=100&page=${page}`); }
    catch { complete = false; gaps.push('Issue inventory unreadable or request bound reached'); break; }
    if (!Array.isArray(rows)) { complete = false; gaps.push('Invalid issue inventory'); break; }
    for (const issue of rows) {
      if (issue.pull_request) continue;
      if (!positive(issue.id) || !positive(issue.number) || !Number.isFinite(stamp(issue.created_at)) || inventoryIds.has(issue.id)) { complete = false; gaps.push('Invalid or duplicate issue identity'); continue; }
      inventoryIds.add(issue.id);
      if (ids.has(issue.id)) { if (ids.get(issue.id) !== issue.number) { complete = false; gaps.push('Conflicting issue identity'); } continue; }
      ids.set(issue.id, issue.number);
      if (stamp(issue.created_at) < stamp(window.end) && (issue.state === 'open' || stamp(issue.closed_at) >= stamp(window.start))) issues.push(issue);
    }
    if (rows.length < 100) break;
    if (page === maxPages) { complete = false; gaps.push('Issue pagination bound reached'); }
  }
  }
  if (issues.length > maxIssues) { complete = false; gaps.push('Issue selection bound reached'); }
  const journeys = [];
  for (const issue of issues.slice(0, maxIssues)) {
    const events = []; let timelineComplete = true;
    for (let page = 1; page <= maxPages; page++) {
      let rows;
      try { rows = await read(`issues/${issue.number}/timeline?per_page=100&page=${page}`); }
      catch { timelineComplete = false; break; }
      if (!Array.isArray(rows)) { timelineComplete = false; break; }
      events.push(...rows);
      if (rows.length < 100) break;
      if (page === maxPages) timelineComplete = false;
    }
    const journey = issueJourney(issue, events, window, timelineComplete);
    if (journey) journeys.push(journey);
  }
  const artifacts = [...cached.values()].flatMap(value => Array.isArray(value?.artifacts) ? value.artifacts : []);
  const jobs = [...cached.values()].flatMap(value => Array.isArray(value?.jobs) ? value.jobs : []);
  const declaredExecutions = declaredNativeExecutions(frozen, cached, now());
  for (const journey of journeys) {
    journey.pullRequests = frozen.records.filter(record => record.kind === 'pull-request' && record.data.linkedIssueIds.includes(journey.id)).map(record => {
      const raw = cached.get('pulls/' + record.data.number);
      return { ...record.data, url: record.source.url, authorType: raw?.user?.type ?? 'unknown', mergedByType: raw?.merged_by?.type ?? 'unknown' };
    });
    journey.executions = frozen.records.filter(record => record.kind === 'stage-result').flatMap(result => {
      const artifact = artifacts.find(item => item.id === result.data.artifactId);
      const number = artifact?.name?.match(/^lighthouse-(?:(?:triage|refine|propose|implement|integrate|review|apply-review)-)?result-([1-9][0-9]*)-[1-9][0-9]*$/)?.[1];
      if (Number(number) !== journey.number) return [];
      return frozen.records.filter(record => record.kind === 'agent-step' && record.data.runId === result.data.runId && record.data.attempt === result.data.attempt).map(record => ({
        ...record.data, source: record.source, stage: result.data.stage, assessment: result.data.status,
        runnerId: jobs.find(job => job.id === record.data.jobId)?.runner_id ?? null,
        runnerName: jobs.find(job => job.id === record.data.jobId)?.runner_name ?? null,
        association: 'Issue number declared by the retained result artifact name; not delivery acceptance', artifactId: artifact.id, artifactName: artifact.name
      }));
    });
    const executionKey = record => `${record.runId}:${record.attempt}:${record.jobId}:${record.stepNumber}`;
    const associated = new Map(journey.executions.map(record => [executionKey(record), record]));
    for (const record of declaredExecutions.filter(record => record.issueNumber === journey.number))
      if (!associated.has(executionKey(record))) associated.set(executionKey(record), record);
    journey.executions = [...associated.values()];
  }
  const days = [];
  for (let at = stamp(window.start); at < stamp(window.end); at += 86_400_000) {
    const end = Math.min(at + 86_400_000, stamp(window.end));
    const inDay = value => stamp(value) >= at && stamp(value) < end;
    days.push({ date: new Date(at).toISOString().slice(0, 10),
      opened: complete ? journeys.filter(issue => inDay(issue.createdAt)).length : null,
      closed: complete && journeys.every(issue => issue.coverage === 'complete') ? journeys.reduce((n, issue) => n + issue.events.filter(e => e.event === 'closed' && inDay(e.time)).length, 0) : null,
      // This is retained event activity, not an assertion that work occurred on every open day.
      events: journeys.reduce((n, issue) => n + issue.events.filter(e => inDay(e.time)).length + Number(inDay(issue.createdAt)), 0),
      sources: frozen.records.flatMap(record => {
        if (record.kind === 'pull-request') return [
          ...(inDay(record.data.createdAt) ? [{ kind: 'PR opened', number: record.data.number, url: record.source.url }] : []),
          ...(record.data.merged === true && inDay(record.data.mergedAt) ? [{ kind: 'PR merged', number: record.data.number, url: record.source.url }] : [])
        ];
        return record.kind === 'workflow-attempt' && inDay(record.time) ? [{ kind: 'Workflow attempt', runId: record.data.runId, attempt: record.data.attempt, url: record.source.url }] : [];
      }) });
  }
  return { schemaVersion: 1, definitionVersion: historyVersion, packageVersion: frozen.collector.packageVersion,
    repository: frozen.repository, window, observedAt: now(), coverage: complete && journeys.every(i => i.coverage === 'complete') ? 'complete' : 'incomplete',
    gaps: [...new Set(gaps)], bounds: { maxIssues, maxPages, maxRequests }, requests, workflowScope: frozen.collector.workflows,
    definitions: { states: 'SDK 0.29.0 label indications; elapsed UTC time, excluding closed stretches; no active effort or acceptance inference',
      attribution: 'Issue author type describes origin only; labels describe requests/reservations, not proven execution. Native agent steps are reported separately by the shared SDK.',
      activity: 'Daily issue creations and timeline events; missing inventories have null counts. This does not enumerate commits or all repository work.' },
    days, issues: journeys, measurementDefinitions: metricDefinitions, measurements: deriveMeasurements(frozen),
    frozenSha256: createHash('sha256').update(JSON.stringify(frozen)).digest('hex'), frozen };
}
