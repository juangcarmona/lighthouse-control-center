import { readProjectionCache, writeProjectionCache, clearProjectionCache } from './read-projection-cache.js';
import { practiceHistoryPanel, resetPracticeHistory } from './practice-history.js';
import { deliveryHistoryPanel, resetDeliveryHistory } from './delivery-history.js';
import { deliveryComparisonPanel, resetDeliveryComparison } from './delivery-comparison.js';
import { displayContext, formatDate, relativeDate, updateWorkspaceAccount, workspaceSourceIdentityGeneration, validateWorkspaceSourceIdentity } from './workspace-ui.js';
const byId = id => document.getElementById(id);
const node = (tag, text, className) => { const value = document.createElement(tag); if (text !== undefined) value.textContent = text; if (className) value.className = className; return value; };
const validRepository = name => typeof name === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}\/[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(name);
const time = formatDate;
const path = location.pathname.match(/^\/workspace\/health\/([^/]+)\/([^/]+)(?:\/runs\/([1-9][0-9]*))?$/);
const selected = path ? path.slice(1, 3).map(decodeURIComponent).join('/') : null;
const runId = path?.[3];
let repositories = new Map(), scope, busy = false, practiceBusy = false, actingUserId, epoch = 0, deadline, sourceVerified = false;
let deliveryRepositories = [];
let usage, usageBusy = false, usageAllowed = false, usageController, usageEpoch = 0;
let fleetFilter = new URL(location.href).searchParams.get('filter') || 'all', fleetQuery = new URL(location.href).searchParams.get('q') || '';
function rememberFilter() { const url = new URL(location.href); fleetFilter === 'all' ? url.searchParams.delete('filter') : url.searchParams.set('filter', fleetFilter); fleetQuery ? url.searchParams.set('q', fleetQuery) : url.searchParams.delete('q'); history.replaceState(history.state, '', url); }
let tokenReadKey, tokenReadController, tokenReadResult;
function cancelUsageRead() { usageEpoch++; usageController?.abort(); usageController = undefined; usageBusy = false; }
function resetActionsUsage() { cancelUsageRead(); usage = undefined; usageAllowed = false; }
function usageView() {
  const section = family('Actions usage', 'Read-only source observations, not a billing report. Host, CPU and model-provider costs remain unknown.');
  section.id = 'actions-usage';
  const run = repositories.get(selected)?.runs?.find(value => String(value.id) === runId);
  const attempt = Number.isSafeInteger(run?.runAttempt) && run.runAttempt > 0 ? run.runAttempt : null;
  const button = node('button', usageBusy ? 'Reading Actions usage…' : 'Read Actions usage'); button.type = 'button';
  button.dataset.healthKey = 'usage'; button.disabled = usageBusy || busy || !sourceVerified || !usageAllowed || !!runId && !attempt;
  button.addEventListener('click', () => readActionsUsage(attempt)); section.append(button);
  if (runId && !attempt) section.append(node('p', 'Exact source attempt unknown; job intervals cannot be collected.'));
  if (!usageAllowed) section.append(node('p', 'Current repository Actions-read authority is required.'));
  if (!usage) { section.append(node('p', 'Usage unknown. Inspect this repository explicitly; collection is bounded.')); return section; }
  section.append(node('p', usage.stale ? 'Stale usage sample · original observation times retained; current values unknown.' : 'Source snapshot · ' + time(usage.observedAt), 'notice'));
  if (usage.reason) section.append(node('p', usage.reason));
  section.append(node('p', 'Repository visibility: ' + (usage.visibility || 'unknown') + '. Public, private and self-hosted billing rules differ; no rate is inferred.'));
  for (const [label, measure] of runId ? [['Attempt elapsed span', usage.duration], ['Billed Actions minutes', usage.billing]]
    : [['Current cache', usage.cache], ['Active listed artifacts', usage.artifacts], ['Billed Actions minutes', usage.billing]]) {
    if (!measure) continue;
    const item = node('section'); item.append(node('h3', label));
    item.append(node('p', (Number.isFinite(measure.value) ? measure.value + ' ' + measure.unit : 'Unknown') + ' · ' + measure.availability + (measure.stale || usage.stale ? ' · stale sample' : '')));
    const provenance = node('details'); provenance.append(node('summary', label + ' source and coverage'), facts([
      ['Source', measure.source], ['Observed', time(measure.observedAt)], ['Unit', measure.unit], ['Definition', measure.definition],
      ['Scope', measure.scope], ['Coverage', measure.complete ? 'Complete selected snapshot' : 'Incomplete / unsupported; omitted values unknown'], ['Limitations', measure.reason]
    ])); item.append(provenance); section.append(item);
  }
  if (!runId) section.append(node('p', `Expired listed artifacts: ${usage.expiredArtifacts ?? 'unknown'} · source artifact count: ${usage.sourceArtifacts ?? 'unknown'}. Listed bytes are not a repository billing total.`));
  else {
    section.append(node('p', `Collected ${usage.jobs?.length ?? 0} / ${usage.sourceJobs ?? 'unknown'} jobs for run ${runId}, attempt ${usage.attempt ?? 'unknown'}.`));
    for (const job of usage.jobs ?? []) {
      const item = node('details'); item.append(node('summary', (job.name || 'Job ' + job.id) + ' · ' + (Number.isFinite(job.seconds) ? job.seconds + ' seconds' : 'Unknown duration')),
        facts([['Source job ID', String(job.id)], ['Runner kind', job.runnerKind], ['Source start', time(job.startedAt)], ['Source completion', time(job.completedAt)]])); section.append(item);
    }
  }
  const source = link('Open Actions source', 'https://github.com/' + selected + (runId ? '/actions/runs/' + runId + '/attempts/' + usage.attempt : '/actions'));
  source.rel = 'noreferrer noopener'; section.append(source);
  return section;
}
async function readActionsUsage(attempt) {
  if (usageBusy || busy || !sourceVerified || !usageAllowed || !selected) return;
  cancelUsageRead(); usageBusy = true; const requestEpoch = epoch, requestId = usageEpoch, requestScope = scope;
  const generation = workspaceSourceIdentityGeneration(), controller = new AbortController(); usageController = controller; render();
  try {
    const endpoint = '/api/actions/' + selected.split('/').map(encodeURIComponent).join('/') + (runId ? '?run=' + runId + '&attempt=' + attempt : '');
    const response = await fetch(endpoint, { cache: 'no-store', signal: controller.signal });
    if (requestEpoch !== epoch || requestId !== usageEpoch || controller.signal.aborted) return;
    if ([401, 403, 409].includes(response.status)) { resetActionsUsage(); render(); return; }
    if (!response.ok) throw new Error('Temporary source read failure');
    const value = await response.json();
    if (requestEpoch !== epoch || requestId !== usageEpoch || controller.signal.aborted) return;
    if (!validateWorkspaceSourceIdentity(value, requestScope, undefined, generation) || value.dataScope !== requestScope || value.repository !== selected
      || (runId && (String(value.run) !== runId || value.attempt !== attempt))
      || ['authority-unverified', 'denied', 'disconnected', 'invalid'].includes(value.availability)) { resetActionsUsage(); render(); return; }
    if (value.availability !== 'available') throw new Error('Usage source read was unavailable');
    for (const key of ['cache', 'artifacts', 'duration']) {
      if (value[key]?.availability === 'unavailable' && Number.isFinite(usage?.[key]?.value)) {
        value[key] = { ...usage[key], stale: true, reason: 'Refresh unavailable; retained original sample. ' + (usage[key].reason || '') };
        value.stale = true;
        if (key === 'artifacts') { value.expiredArtifacts = usage.expiredArtifacts; value.sourceArtifacts = usage.sourceArtifacts; }
        if (key === 'duration') { value.jobs = usage.jobs; value.sourceJobs = usage.sourceJobs; }
      }
    }
    usage = value;
  } catch {
    if (requestEpoch === epoch && requestId === usageEpoch && usage) usage = { ...usage, stale: true };
  } finally {
    if (requestEpoch === epoch && requestId === usageEpoch) { usageBusy = false; usageController = undefined; render(); }
  }
}
function link(text, href) { const value = node('a', text); value.href = href; value.dataset.healthKey = href; return value; }
function healthHref(repository) { return '/workspace/health/' + repository.split('/').map(encodeURIComponent).join('/'); }
const age = relativeDate;

function facts(rows) {
  const value = node('dl'); for (const [key, text] of rows) value.append(node('dt', key), node('dd', text ?? 'Unknown')); return value;
}
function coverage(row) {
  return row.scope || 'Latest 20 workflow runs and first 100 open issue records; not a complete delivery audit';
}
function state(row) {
  return row.availability === 'denied' ? 'Access denied' : row.availability === 'stale' ? 'Stale · partial coverage'
    : row.availability === 'available' ? 'Observed · partial coverage' : 'Evidence unavailable';
}
function provenance(row) {
  const value = node('details'); value.append(node('summary', 'Collection scope and freshness'),
    facts([['Scope', coverage(row)], ['Observed', time(row.observedAt)], ['Age', age(row.observedAt)], ['Coverage', 'Bounded collection; total and omitted records unknown']]));
  if (row.reason) value.append(node('p', row.reason)); return value;
}
function family(title, explanation) { const section = node('section', undefined, 'health-family'); section.append(node('h2', title), node('p', explanation)); return section; }
function observed(row) { return ['available', 'stale'].includes(row.availability) && Array.isArray(row.runs); }
function failedRuns(row) { return observed(row) ? row.runs.filter(run => run.conclusion === 'failure').length : null; }
function metric(label, value, explanation) {
  const item = node('div', undefined, 'health-metric');
  item.append(node('span', label, 'health-metric-label'), node('strong', value), node('small', explanation));
  return item;
}
function practiceLevel(row) {
  return row.practices?.facts?.assessment?.level === 'unverified' ? 'Unverified' : row.practices?.facts?.assessment?.level || 'Unavailable';
}
function practiceSource(label, href, repository) {
  try {
    const url = new URL(href);
    if (url.protocol !== 'https:' || url.username || url.password
        || !(url.origin === 'https://github.com' && url.pathname.startsWith('/' + repository + '/')
          || url.origin === 'https://api.github.com' && url.pathname.startsWith('/repos/' + repository + '/'))) return null;
    const source = link(label, url.href); source.rel = 'noreferrer noopener'; return source;
  } catch { return null; }
}
function coveragePanel(repository, row) {
  const section = node('div', undefined, 'health-coverage');
  section.append(node('h3', 'Test coverage'));
  const evidence = row.coverageEvidence;
  const expected = evidence && Number.isSafeInteger(evidence.linesCovered) && Number.isSafeInteger(evidence.linesValid)
    && evidence.linesValid > 0 ? Math.round(evidence.linesCovered / evidence.linesValid * 10000) / 100 : NaN;
  const matched = evidence?.availability === 'available' && evidence.dataScope === scope
    && Number.isSafeInteger(evidence.linesCovered) && evidence.linesCovered >= 0
    && Number.isSafeInteger(evidence.linesValid) && evidence.linesValid > 0 && evidence.linesCovered <= evidence.linesValid
    && Number.isSafeInteger(evidence.runId) && evidence.runId > 0
    && Number.isSafeInteger(evidence.attempt) && evidence.attempt > 0
    && /^[a-f0-9]{40}$/.test(evidence.sourceCommit || '') && /^[a-f0-9]{40}$/.test(evidence.testedCommit || '')
    && Number.isFinite(evidence.percentage) && evidence.percentage === expected;
  if (!matched) {
    section.append(node('p', evidence?.reason || 'Coverage is unknown until the repository, tested commit, CI run and attempt match.', 'health-empty-signal'));
    return section;
  }
  section.append(node('p', `${evidence.percentage}% line coverage · ${evidence.linesCovered} of ${evidence.linesValid} lines`, 'health-sample-label'),
    facts([['Definition', 'coverage-lines-v1'], ['Tested revision', evidence.testedCommit], ['Source revision', evidence.sourceCommit],
      ['CI run / attempt', `${evidence.runId} / ${evidence.attempt}`], ['Scope', evidence.scope], ['Observed', time(evidence.observedAt)]]));
  try {
    const url = new URL(evidence.runUrl);
    if (url.origin === 'https://github.com' && !url.username && !url.password && !url.search && !url.hash
        && url.pathname === '/' + repository + '/actions/runs/' + evidence.runId) {
      const source = link('Open exact CI run', url.href); source.rel = 'noreferrer noopener'; section.append(source);
    }
  } catch { /* Invalid source links are omitted. */ }
  section.append(node('p', 'The producing repository Actions run and exact artifact identity were verified through the connected account’s Actions:read access. This measurement is informational and does not gate CI; this bounded sample does not certify engineering quality.', 'health-empty-signal'));
  return section;
}
function engineeringPractices(repository, row) {
  const section = family('Engineering quality', 'Inspect source assessments and the controls needed to verify an engineering level.'); section.id = 'engineering';
  const read = node('button', practiceBusy ? 'Reading engineering practices…' : 'Read engineering practices');
  read.type = 'button'; read.id = 'read-practices'; read.disabled = practiceBusy || busy; read.dataset.healthKey = 'read-practices';
  read.addEventListener('click', () => readPractices(repository)); section.append(read);
  const value = row.practices, report = value?.facts?.assessment, catalog = value?.facts?.catalog;
  const message = node('p', practiceBusy ? 'Verifying the source commit, executed tests and enforcement…'
    : value?.reason || value?.facts?.reason || 'No practice assessment has been read. A workflow conclusion does not establish a passing gate.');
  message.setAttribute('role', 'status'); section.append(message);
  section.append(practiceHistoryPanel(repository, { scope, actor: actingUserId, authorityLost: clear, enabled: sourceVerified && row.availability !== 'denied' }));
  section.append(coveragePanel(repository, row));
  if (!report || !catalog) return section;
  section.append(node('h3', 'Engineering level · ' + practiceLevel(row)));
  const missing = report.practices.filter(item => !item.certified && item.requiredFrom !== null);
  section.append(node('p', missing.length ? 'Required controls not certified: ' + missing.map(item => item.practice).join(', ') + '.' : 'All applicable level controls are source-certified.'));
  if (row.practicesSaved) section.append(node('p', 'Saved assessment · read again to check the current source commit and freshness.', 'notice'));
  const context = report.context;
  const identity = node('details'); identity.append(node('summary', 'Assessment scope and definitions'), facts([
    ['Decision', 'Identify missing or failing engineering controls and inspect their evidence.'],
    ['Catalog / level version', report.catalogVersion + ' / ' + report.levelVersion],
    ['Assessed', time(report.assessedAt)], ['Source observed', time(value.observedAt)],
    ['Repository ID', String(context.repository.id)], ['Ref / commit', context.ref + '\n' + context.commit],
    ['Scope', context.scope.id + ' · ' + context.scope.modules.join(', ')], ['Applicability profile', context.profile],
    ['Current evidence limit', catalog.maximumAgeDays + ' days; source compatibility and exact revision are also required'],
    ['Coverage', 'One bounded Node test-suite producer. Other practice producers are not supplied. Retained history is read separately.']
  ])); section.append(identity);
  const list = node('div', undefined, 'health-practices');
  for (const practice of report.practices) {
    const definition = catalog.practices.find(item => item.id === practice.practice), observation = practice.observation;
    const item = node('details', undefined, 'health-practice');
    item.append(node('summary', practice.practice + ' · ' + practice.state));
    item.append(node('p', definition?.quality || 'Definition unavailable'));
    item.append(facts([
      ['Definition version', practice.definitionVersion], ['Required from', practice.requiredFrom === null ? 'Complementary; no level threshold' : 'L' + practice.requiredFrom],
      ['State', practice.state], ['Certified control', practice.certified ? 'Yes' : 'No'],
      ['Gaps', [...practice.gaps, ...practice.enforcementGaps].join('; ') || 'None reported'],
      ['Source mode', observation?.mode || 'Unavailable'],
      ['Applicability', observation ? observation.applicability.status + ' · ' + observation.applicability.reason : 'No source observation'],
      ['Measurements', observation ? JSON.stringify(observation.measurements, null, 2) : 'Unavailable'],
      ['Collection', observation ? `${observation.collection.collected} / ${observation.collection.expected}; exclusions: ${JSON.stringify(observation.collection.exclusions)}` : 'Unavailable'],
      ['Source run / attempt / job', observation ? `${observation.source.runId} / ${observation.source.attempt} / ${observation.source.jobId}` : 'Unavailable'],
      ['Source time', observation ? time(observation.source.observedAt) : 'Unavailable'],
      ['CI / merge enforcement', practice.enforcement ? JSON.stringify(practice.enforcement) : 'Unavailable']
    ]));
    for (const [label, url] of [['Open exact practice execution', observation?.source.url], ['Open applicability source', observation?.applicability.source],
      ...(practice.enforcement?.sources || []).map(url => ['Open enforcement source', url])]) {
      const source = practiceSource(label, url, repository); if (source) item.append(source);
    }
    list.append(item);
  }
  section.append(list); return section;
}
async function readPractices(repository) {
  if (practiceBusy || busy || !scope) return;
  const requestEpoch = epoch, expectedScope = scope, generation = workspaceSourceIdentityGeneration();
  practiceBusy = true; render();
  try {
    const response = await fetch('/api/health/' + repository.split('/').map(encodeURIComponent).join('/') + '/practices', { cache: 'no-store', signal: AbortSignal.timeout(35000) });
    if (requestEpoch !== epoch || expectedScope !== scope) return;
    if ([401, 403, 409].includes(response.status)) { clear('Practice source authority changed. Verify Account and refresh.'); return; }
    const result = await response.json();
    if (requestEpoch !== epoch || expectedScope !== scope) return;
    const row = repositories.get(repository); if (!row) return;
    if (!response.ok) throw Error();
    if (!validateWorkspaceSourceIdentity(result, scope, actingUserId, generation) || result.dataScope !== scope || result.actingUserId !== actingUserId || result.repository !== repository) { clear('Practice source account changed. Verify Account and refresh.'); return; }
    row.practices = result; row.practicesSaved = false;
    writeProjectionCache(scope, { repositories: [...repositories] }, 'health');
  } catch {
    if (requestEpoch === epoch && repositories.has(repository)) {
      const row = repositories.get(repository);
      row.practices = { availability: 'unavailable', reason: 'Practice evidence could not be read. Verify source access and use Read engineering practices to try again.' };
      row.practicesSaved = false;
      writeProjectionCache(scope, { repositories: [...repositories] }, 'health');
    }
  } finally {
    practiceBusy = false;
    const returnFocus = requestEpoch === epoch && (document.activeElement === document.body || document.activeElement?.id === 'read-practices');
    render(); if (returnFocus) byId('read-practices')?.focus();
  }
}
function runStrip(row, repository) {
  const strip = node('div', undefined, 'health-run-strip');
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', 'Latest collected Actions runs, source order');
  for (const run of row.runs ?? []) {
    if (!Number.isSafeInteger(run.id) || run.id <= 0) continue;
    const item = link('', healthHref(repository) + '/runs/' + run.id);
    item.className = 'health-run-mark ' + (run.conclusion === 'failure' ? 'is-failed' : run.conclusion === 'success' ? 'is-success' : 'is-unknown');
    item.setAttribute('aria-label', `${run.name || 'Workflow run ' + run.id}: ${run.status || 'unknown status'}, ${run.conclusion || 'conclusion unknown'}`);
    item.title = `${run.name || 'Workflow run ' + run.id} · ${run.conclusion || run.status || 'unknown'}`;
    strip.append(item);
  }
  return strip;
}
function applyFleetFilter() {
  rememberFilter();
  const rows = [...byId('health-results').querySelectorAll('.health-row')];
  for (const row of rows) row.hidden = (fleetFilter === 'attention' && row.dataset.attention !== 'true')
    || (fleetFilter === 'unknown' && row.dataset.unknown !== 'true')
    || !row.dataset.repository.toLowerCase().includes(fleetQuery.toLowerCase());
  for (const button of byId('health-results').querySelectorAll('[data-health-filter]'))
    button.setAttribute('aria-pressed', String(button.dataset.healthFilter === fleetFilter));
  const count = rows.filter(row => !row.hidden).length;
  const result = byId('health-results').querySelector('.health-filter-result');
  if (result) result.textContent = `${count} of ${rows.length} configured projects shown`;
}
function fleetView() {
  const fragment = document.createDocumentFragment();
  const rows = [...repositories], known = rows.filter(([, row]) => observed(row));
  const failures = known.filter(([, row]) => failedRuns(row) > 0);
  const unknown = rows.filter(([, row]) => !observed(row));
  const intro = node('div', undefined, 'health-intro');
  intro.append(node('h2', 'Projects'), node('p', 'Engineering evidence across configured repositories. Source coverage is bounded; no overall score is calculated.'));
  if (!rows.length) {
    fragment.append(intro, node('p', 'No authorized repository observation is available. This does not establish an empty or healthy fleet.'));
    return fragment;
  }
  const summary = node('div', undefined, 'health-metrics');
  summary.append(metric('Configured projects', String(rows.length), 'Authorized repository catalog'),
    metric('Actions observed', String(known.length) + ' / ' + rows.length, 'Latest 20 runs per readable project'),
    metric('Needs investigation', String(failures.length), 'A failure in the collected Actions runs'),
    metric('Evidence unknown', String(unknown.length), 'Denied or unavailable source read'));
  fragment.append(intro, summary);
  fragment.append(deliveryComparisonPanel(rows.map(([repository]) => repository), { scope, actor: actingUserId, authorityLost: clear, enabled: sourceVerified, readable: deliveryRepositories }));
  if (failures.length) {
    const attention = node('section', undefined, 'health-attention');
    const header = node('div', undefined, 'health-section-head');
    const filter = node('button', 'Show only these'); filter.type = 'button'; filter.className = 'health-quiet-button';
    filter.addEventListener('click', () => { fleetFilter = 'attention'; applyFleetFilter(); byId('health-project-search')?.focus(); });
    header.append(node('h2', `Needs investigation (${failures.length})`), filter); attention.append(header);
    const list = node('div', undefined, 'health-attention-list');
    for (const [repository, row] of failures) {
      const item = link(repository, healthHref(repository)); item.className = 'health-attention-item';
      item.append(node('small', `${failedRuns(row)} failed of ${row.runs.length} collected Actions runs · ${state(row)}`)); list.append(item);
    }
    attention.append(list); fragment.append(attention);
  }
  const toolbar = node('div', undefined, 'health-toolbar');
  const tabs = node('div', undefined, 'health-filters'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Filter projects');
  for (const [key, label, count] of [['all', 'All', rows.length], ['attention', 'Needs investigation', failures.length], ['unknown', 'Evidence unknown', unknown.length]]) {
    const button = node('button', `${label} ${count}`); button.type = 'button'; button.dataset.healthFilter = key;
    button.dataset.healthKey = 'filter:' + key;
    button.addEventListener('click', () => { fleetFilter = key; applyFleetFilter(); }); tabs.append(button);
  }
  const search = node('input'); search.id = 'health-project-search'; search.type = 'search'; search.placeholder = 'Filter projects';
  search.setAttribute('aria-label', 'Filter projects by repository'); search.value = fleetQuery;
  search.addEventListener('input', () => { fleetQuery = search.value; applyFleetFilter(); });
  toolbar.append(tabs, search); fragment.append(toolbar, node('p', '', 'health-filter-result'));
  const heading = node('div', undefined, 'health-list-head');
  heading.append(node('span', 'Project'), node('span', 'Actions evidence'), node('span', 'Engineering practices'), node('span', 'Details'));
  const list = node('section', undefined, 'health-list'); list.setAttribute('aria-label', 'Configured projects'); list.append(heading);
  for (const [repository, row] of rows) {
    const item = node('article', undefined, 'health-row'); item.dataset.repository = repository;
    item.dataset.attention = String(failedRuns(row) > 0); item.dataset.unknown = String(!observed(row));
    const project = node('div', undefined, 'health-project-cell');
    const title = node('h3'); title.append(link(repository, healthHref(repository)));
    project.append(title, node('small', state(row) + ' · ' + age(row.observedAt)));
    const engineering = node('div', undefined, 'health-evidence-cell');
    engineering.append(node('strong', practiceLevel(row)), node('small', row.practices?.facts?.assessment ? 'Saved assessment · inspect scope and gaps' : 'No practice assessment read'), link('Inspect practices', healthHref(repository) + '#engineering'));
    const actions = node('div', undefined, 'health-evidence-cell');
    if (observed(row)) {
      actions.append(node('strong', `${failedRuns(row)} failed / ${row.runs.length} collected`), runStrip(row, repository));
    } else actions.append(node('strong', state(row)), node('small', 'Workflow results unknown'));
    const environment = node('div', undefined, 'health-evidence-cell');
    environment.append(node('strong', 'Unknown'), node('small', 'PRE / PRO / production not verified'));
    const details = provenance(row); details.append(node('p', 'Engineering assessment and deployment environment are not reported by these Actions observations.'));
    item.append(project, actions, engineering, details); list.append(item);
  }
  fragment.append(list);
  return fragment;
}
function detail(repository, row, run) {
  const section = node('section', undefined, 'health-detail'); section.dataset.observedAt = row.observedAt || ''; section.append(node('h2', run.name || 'Workflow run ' + run.id));
  section.append(node('p', 'GitHub Actions · exact contributing run', 'health-kicker'));
  const summary = facts([
    ['Source result', (run.status || 'Unknown status') + ' · ' + (run.conclusion || 'Conclusion unknown')],
    ['Observed', time(row.observedAt) + ' · ' + age(row.observedAt)],
    ['Purpose', 'Investigate this workflow execution. Delivery acceptance and deployment require separate evidence.']
  ]); summary.className = 'health-summary'; section.append(summary);
  try {
    const url = new URL(run.url);
    if (url.origin !== 'https://github.com' || url.username || url.password || url.pathname !== '/' + repository + '/actions/runs/' + run.id) throw Error();
    const source = link('Open exact contributing GitHub run', url.href); source.rel = 'noreferrer noopener'; source.className = 'health-source'; section.append(source);
  } catch { section.append(node('p', 'Exact source link unavailable.')); }
  const provenance = node('details', undefined, 'health-provenance'); provenance.append(node('summary', 'Source fields and limitations'), facts([
    ['Decision purpose', 'Inspect this workflow execution and decide whether its source evidence needs investigation.'],
    ['Source', 'GitHub Actions workflow run'], ['Definition', 'Source-reported status and conclusion; no calculated score'],
    ['Definition version', 'Not supplied by this source observation'], ['Unit', 'Categorical source verdict; numeric unit not applicable'],
    ['Window', 'One workflow run in the latest-20 collection; not a fixed historical interval'],
    ['Coverage', 'One contributing run; repository collection is bounded and may omit runs'],
    ['Freshness', state(row) + ' · observed ' + time(row.observedAt) + ' · ' + age(row.observedAt)],
    ['Applicability', 'Workflow execution only; deployment and delivery acceptance are not assessed'],
    ['Status', run.status || 'Unknown'], ['Conclusion', run.conclusion || 'Unknown / not reported'],
    ['Source run ID', String(run.id)], ['Source attempt', Number.isSafeInteger(run.runAttempt) && run.runAttempt > 0 ? String(run.runAttempt) : 'Unknown'],
    ['Triggering event', run.event || 'Unknown'], ['Revision', run.sourceRevision || 'Unknown'],
    ['Source start', time(run.startedAt)], ['Source update', time(run.updatedAt)],
    ['Limitations', 'A green run is not a deployment, accepted delivery, quality score or evidence of available capacity. Missing fields remain unknown.']
  ])); section.append(provenance);
  section.append(outputTokenSignal(repository, run));
  return section;
}
function outputTokenKey(repository, run) {
  return Number.isSafeInteger(run.runAttempt) && run.runAttempt > 0
    ? `${scope}|${repository}|${run.id}|${run.runAttempt}` : null;
}
function outputTokenSignal(repository, run) {
  const section = node('section', undefined, 'health-output-tokens');
  section.append(node('h3', 'OpenCode output tokens'), node('p', 'Tokens reported by the native telemetry source for this exact run and attempt. This is not a cost or billing measure.'));
  const key = outputTokenKey(repository, run), result = sourceVerified && key && tokenReadKey === key ? tokenReadResult : null;
  if (!key) section.append(facts([['Output tokens', 'Unknown'], ['Reason', 'This run does not report an exact attempt number.']]));
  else if (!sourceVerified) section.append(facts([['Output tokens', 'Unknown'], ['Reason', 'Current source authority is not confirmed.']]));
  else if (!result || result.availability === 'loading') section.append(node('p', 'Checking the exact attempt artifact…', 'health-empty-signal'));
  else if (result.availability === 'available' && Number.isSafeInteger(result.outputTokens) && result.outputTokens >= 0) {
    section.append(facts([['Output tokens', result.outputTokens.toLocaleString()], ['Source run / attempt', `${result.runId} / ${result.attempt}`],
      ['Observed', time(result.observedAt)], ['Source updated', time(result.sourceUpdatedAt)], ['Definition', 'opencode-native · schema 1 · observed coverage'],
      ['Revision', result.revision || 'Unknown']]));
    if (typeof result.sourceUrl === 'string') { const source = link('Open this exact run attempt', result.sourceUrl); source.rel = 'noreferrer noopener'; section.append(source); }
    section.append(node('p', 'Only this retained run attempt is shown. No history, provider cost or billed amount is inferred.', 'health-empty-signal'));
  } else section.append(facts([['Output tokens', 'Unknown'], ['Reason', result.reason || 'Matching telemetry evidence is unavailable.']]));
  return section;
}
function resetOutputTokens() {
  tokenReadController?.abort(); tokenReadController = undefined; tokenReadKey = undefined; tokenReadResult = undefined;
}
async function loadOutputTokens(repository, run) {
  const key = outputTokenKey(repository, run);
  if (!key || !scope || key === tokenReadKey) return;
  tokenReadController?.abort(); tokenReadKey = key; tokenReadResult = { availability: 'loading' };
  const controller = new AbortController(); tokenReadController = controller;
  try {
    const response = await fetch('/api/health/' + repository.split('/').map(encodeURIComponent).join('/')
      + '/runs/' + run.id + '/output-tokens/' + run.runAttempt, { cache: 'no-store', signal: controller.signal });
    const result = await response.json();
    if (tokenReadKey !== key || controller.signal.aborted) return;
    tokenReadResult = response.ok && result.availability === 'available' ? result
      : { availability: 'unavailable', reason: result.reason || 'The current source authority or matching evidence is unavailable.' };
  } catch {
    if (tokenReadKey !== key || controller.signal.aborted) return;
    tokenReadResult = { availability: 'unavailable', reason: 'The exact source read failed; no token value is inferred.' };
  }
  if (selected === repository && runId === String(run.id)) render();
}
function projectView(repository, row) {
  const fragment = document.createDocumentFragment();
  const header = node('div', undefined, 'health-project-header');
  header.append(node('h2', repository), node('p', `${state(row)} · ${coverage(row)}`), provenance(row)); fragment.append(header);
  const summary = node('div', undefined, 'health-metrics');
  summary.append(metric('Actions runs', observed(row) ? String(row.runs.length) : 'Unavailable', 'Latest collected source records'),
    metric('Failed runs', observed(row) ? String(failedRuns(row)) : 'Unavailable', 'Source conclusions in this collection'),
    metric('Engineering level', practiceLevel(row), 'Source assessment; inspect scope and gaps'),
    metric('Environment', 'Unknown', 'PRE / PRO / production not verified'));
  fragment.append(summary);
  const nav = node('nav', undefined, 'health-section-nav'); nav.setAttribute('aria-label', 'Project health sections');
  for (const [id, label] of [['delivery', 'Delivery'], ['engineering', 'Engineering quality'], ['adoption', 'Lighthouse adoption/autonomy'], ['resources', 'Resources']]) {
    const anchor = link(label, '#' + id); nav.append(anchor);
  }
  fragment.append(nav);
  const delivery = family('Delivery', 'Retained activity and issue journeys, with source-defined delivery measurements. Latest workflow observations are shown separately below.');
  delivery.id = 'delivery';
  delivery.append(deliveryHistoryPanel(repository, { scope, actor: actingUserId, authorityLost: clear }));
  if (observed(row) && row.runs.length) {
    const sampled = node('div', undefined, 'health-sample');
    sampled.append(node('div', `${row.runs.length} latest collected runs · ${failedRuns(row)} failed`, 'health-sample-label'), runStrip(row, repository));
    delivery.append(sampled);
  }
  for (const run of row.runs ?? []) {
    if (!Number.isSafeInteger(run.id) || run.id <= 0) continue;
    const item = node('article', undefined, 'health-run');
    item.append(link(run.name || 'Workflow run ' + run.id, healthHref(repository) + '/runs/' + run.id),
      node('span', (run.status || 'Unknown status') + ' · ' + (run.conclusion || 'Conclusion unknown'), 'badge'));
    delivery.append(item);
  }
  if (!row.runs?.length) delivery.append(node('p', row.availability === 'available' ? 'No workflow runs in the successfully collected scope; this is not a health verdict.' : 'Workflow evidence unavailable; Actions and Issues read permission and a successful source observation are required.'));
  fragment.append(delivery);
  const engineering = engineeringPractices(repository, row);
  const adoption = family('Lighthouse adoption/autonomy', 'Agentic and code measurements are unavailable until telemetry is collected and correlated with source runs. Committed version inventory is separate from installed adoption.');
  adoption.id = 'adoption'; adoption.append(node('p', 'No agent success, autonomy, AI usage or code quality value is inferred from this Actions collection.', 'health-empty-signal'));
  const dashboardUrl = displayContext()?.telemetryDashboardUrl;
  if (typeof dashboardUrl === 'string') {
    try {
      const dashboard = new URL(dashboardUrl);
      if (dashboard.protocol === 'https:' || dashboard.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(dashboard.hostname)) {
        dashboard.pathname = dashboard.pathname.replace(/\/$/, '') + '/d/lighthouse-agent-usage/lighthouse-agent-usage';
        const report = link('Open agent usage and runner telemetry in Grafana', dashboard.href);
        report.target = '_blank'; report.rel = 'noreferrer noopener'; adoption.append(report);
      }
    } catch { /* invalid configured URLs are omitted */ }
  }
  const resources = family('Resources', 'An exact run detail may show matching OpenCode output tokens. Provider cost, billing, CPU, memory and storage measurements are unavailable. Runner registration does not establish free capacity.');
  resources.id = 'resources'; resources.append(node('p', 'Environment deployment is unknown: no verified PRE, PRO or production target result is in this collection.', 'health-empty-signal'));
  fragment.append(engineering, adoption, resources, link('Inspect runtime and version inventory', '/workspace/runtime'));
  return fragment;
}
function render() {
  const active = document.activeElement, key = active?.dataset.healthKey, searchFocused = active?.id === 'health-project-search';
  const root = byId('health-results'), fragment = document.createDocumentFragment();
  root.className = !selected ? 'health-fleet' : runId ? 'health-detail-view' : 'health-project';
  byId('health-title').textContent = selected ? 'Project health' : 'Health';
  document.title = (selected ? selected + ' · Health' : 'Health') + ' · Lighthouse Control Center';
  const breadcrumb = byId('health-breadcrumb'); breadcrumb.replaceChildren();
  if (selected) breadcrumb.append(link('Health', '/workspace/health'), document.createTextNode(' / '), link(selected, healthHref(selected)));
  if (!selected) fragment.append(fleetView());
  else {
    const row = repositories.get(selected);
    if (!row) fragment.append(node('p', 'This repository is not in the current authorized collection.'));
    else {
      if (runId) {
        fragment.append(node('p', state(row), 'notice'), provenance(row));
        const run = row.runs?.find(value => String(value.id) === runId);
        fragment.append(link('Back to project health', healthHref(selected)));
        fragment.append(run ? detail(selected, row, run) : node('p', 'This run is unavailable in the current bounded collection. No result is inferred.'));
      } else fragment.append(projectView(selected, row));
      fragment.append(usageView());
      fragment.append(node('p', 'Engineering and delivery history use separate private collections. Historical assessments do not certify the current revision.', 'notice'));
    }
  }
  root.replaceChildren(fragment);
  if (sourceVerified && selected && runId) {
    const row = repositories.get(selected), run = row?.runs?.find(value => String(value.id) === runId);
    if (run) loadOutputTokens(selected, run);
  }
  if (!selected) applyFleetFilter();
  if (searchFocused) byId('health-project-search')?.focus();
  if (key && !active.isConnected) ([...root.querySelectorAll('[data-health-key]')].find(value => value.dataset.healthKey === key) || byId('health-title')).focus();
}
function clear(message, expired = false) {
  sourceVerified = false; deliveryRepositories = []; resetOutputTokens(); resetDeliveryComparison();
  resetDeliveryHistory(); resetPracticeHistory();
  clearProjectionCache(scope);
  epoch++; scope = undefined; resetOutputTokens(); resetActionsUsage(); repositories.clear(); clearTimeout(deadline); updateWorkspaceAccount({ state: expired ? 'expired' : 'unavailable' });
  render(); byId('health-status').textContent = message;
}
async function refresh() {
  if (busy) return; busy = true; const requestEpoch = ++epoch;
  sourceVerified = false; resetOutputTokens(); resetDeliveryComparison();
  cancelUsageRead(); if (usage) usage = { ...usage, stale: true };
  resetDeliveryHistory(); resetPracticeHistory();
  byId('refresh').disabled = true; byId('health-status').textContent = repositories.size ? 'Showing saved observations while verifying current source authority…' : 'Verifying current source authority…';
  try {
    const sessionResponse = await fetch('/api/session', { cache: 'no-store', signal: AbortSignal.timeout(35000) });
    if ([401, 403].includes(sessionResponse.status)) { clear('Sign in again to read Health.', true); return; }
    if (!sessionResponse.ok) throw Error();
    const session = await sessionResponse.json();
    if (requestEpoch !== epoch) return;
    const expires = Math.min(Date.parse(session.idleDeadline), Date.parse(session.absoluteDeadline));
    if (!session.authenticated || !Number.isFinite(expires) || expires <= Date.now()) { clear('Owner session ended. Sign in again.', true); return; }
    clearTimeout(deadline); deadline = setTimeout(() => clear('Owner session ended. Sign in again.', true), expires - Date.now());
    const accountResponse = await fetch('/api/connections/github', { cache: 'no-store', signal: AbortSignal.timeout(35000) });
    if (requestEpoch !== epoch) return;
    if ([401, 403, 409].includes(accountResponse.status)) { clear('Account authority ended. Verify Account again.'); return; }
    if (!accountResponse.ok) throw Error();
    const account = await accountResponse.json(); if (requestEpoch !== epoch) return;
    updateWorkspaceAccount(account);
    if (account.state === 'unavailable') {
      resetOutputTokens();
      resetActionsUsage();
      for (const row of repositories.values()) if (row.availability === 'available' && Array.isArray(row.runs)) { row.availability = 'stale'; row.practicesSaved = true; row.coverageEvidence = undefined; }
      render();
      byId('health-status').textContent = repositories.size
        ? 'Account verification unavailable. Previously shown observations may be stale; current authority is unknown.'
        : 'Account verification unavailable. No stored observations were opened. Refresh to try again.';
      return;
    }
    if (account.state !== 'linked' || typeof account.dataScope !== 'string' || !Array.isArray(account.repositories)) { clear('Connect and verify GitHub in Account to read Health.'); return; }
    if (scope !== account.dataScope) { repositories.clear(); resetOutputTokens(); resetActionsUsage(); }
    scope = account.dataScope; actingUserId = account.userId;
    const catalog = account.repositories.filter(row => validRepository(row.repository));
    const usagePermission = catalog.find(row => row.repository.toLowerCase() === selected?.toLowerCase());
    usageAllowed = usagePermission?.availability === 'available' && usagePermission.actionsRead === true;
    if (!usageAllowed) resetActionsUsage(); else if (usage) usage = { ...usage, stale: true };
    deliveryRepositories = catalog.filter(row => row.availability === 'available' && row.actionsRead === true && row.issuesRead === true).map(row => row.repository);
    const previous = repositories; repositories = new Map();
    for (const row of catalog) {
      const allowed = row.availability === 'available' && row.actionsRead === true && row.issuesRead === true;
      repositories.set(row.repository, allowed ? { ...previous.get(row.repository), coverageEvidence: undefined, availability: previous.get(row.repository)?.runs ? 'stale' : 'unavailable' }
        : { availability: row.availability === 'denied' || row.availability === 'available' ? 'denied' : 'unavailable', reason: 'Actions and Issues read authority is not confirmed.' });
    }
    render(); const generation = workspaceSourceIdentityGeneration();
    const response = await fetch('/api/observations', { cache: 'no-store', signal: AbortSignal.timeout(35000) });
    if (requestEpoch !== epoch) return;
    if ([401, 403, 409].includes(response.status)) { clear('Source authority changed. Verify Account and refresh.'); return; }
    if (!response.ok) throw Error();
    const data = await response.json(); if (requestEpoch !== epoch) return;
    if (!validateWorkspaceSourceIdentity(data, scope, account.userId, generation) || data.dataScope !== scope) { clear('Source account changed. Refresh after verification.'); return; }
    if (!Array.isArray(data.repositories)) throw Error();
    for (const row of data.repositories) {
      const permission = catalog.find(value => value.repository === row.repository);
      if (!permission || permission.availability !== 'available' || !permission.actionsRead || !permission.issuesRead) continue;
      repositories.set(row.repository, ['available', 'stale'].includes(row.availability) && Array.isArray(row.runs) ? { ...row, coverageEvidence: undefined, practices: repositories.get(row.repository)?.practices, practicesSaved: true }
        : { ...row, runs: undefined, availability: 'unavailable' });
    }
    const selectedRow = selected && !runId ? repositories.get(selected) : null;
    if (selectedRow && observed(selectedRow)) {
      try {
        const coverageResponse = await fetch('/api/health/coverage/' + selected.split('/').map(encodeURIComponent).join('/'),
          { cache: 'no-store', signal: AbortSignal.timeout(35000) });
        if (requestEpoch !== epoch) return;
        if ([401, 403, 409].includes(coverageResponse.status)) { clear('Coverage source authority changed. Verify Account and refresh.'); return; }
        const evidence = coverageResponse.ok ? await coverageResponse.json() : null;
        if (evidence && (!validateWorkspaceSourceIdentity(evidence, scope, account.userId, generation) || evidence.dataScope !== scope)) {
          clear('Source account changed. Refresh after verification.'); return;
        }
        selectedRow.coverageEvidence = evidence ?? { availability: 'unknown', reason: 'Coverage source is unavailable; the current measurement is unknown.' };
      } catch {
        selectedRow.coverageEvidence = { availability: 'unknown', reason: 'Coverage source could not be checked; the current measurement is unknown.' };
      }
    }
    writeProjectionCache(scope, { repositories: [...repositories] }, 'health');
    sourceVerified = true;
    render(); byId('health-status').textContent = 'Configured repositories only · read-only observations · no overall health score.';
  } catch {
    if (requestEpoch !== epoch) return;
    for (const row of repositories.values()) if (row.runs) row.availability = 'stale';
    render(); byId('health-status').textContent = 'Source check unavailable. Retained evidence is stale with original timestamps; current health is unknown.';
  } finally { busy = false; byId('refresh').disabled = false; if (byId('read-practices')) byId('read-practices').disabled = practiceBusy; render(); }
}
byId('refresh').addEventListener('click', refresh);
const display = displayContext();
if (display) {
  const saved = readProjectionCache(display.dataScope, 'health');
  if (Array.isArray(saved?.repositories)) {
    const readable = new Set(display.repositories.filter(row => row.issuesRead && row.actionsRead).map(row => row.repository.toLowerCase()));
    repositories = new Map(saved.repositories.filter(([repository]) => readable.has(repository.toLowerCase())).map(([repository, row]) => [repository, { ...row, coverageEvidence: undefined, practicesSaved: true, availability: row.runs ? 'stale' : row.availability }]));
    scope = display.dataScope; render(); byId('health-status').textContent = 'Saved project evidence · refreshing source authority…';
  }
}
refresh();
