import { validateWorkspaceSourceIdentity, workspaceSourceIdentityGeneration, formatDate } from './workspace-ui.js';

const views = new Map(); let epoch = 0;
const el = (tag, text, cls) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (cls) node.className = cls; return node; };
const names = { 'agent-reserved': 'Agent reservation', 'human-reserved': 'Human reservation', review: 'Review / information', 'pr-wait': 'PR waiting', paused: 'Paused', 'execution-failed': 'Execution failed', 'in-progress': 'In progress · actor unknown', ready: 'Ready', triaged: 'Triaged', queued: 'Requested / queued', unknown: 'Unattributed' };
const duration = seconds => seconds >= 86400 ? (seconds / 86400).toFixed(1) + ' d' : seconds >= 3600 ? (seconds / 3600).toFixed(1) + ' h' : Math.round(seconds / 60) + ' min';
const safeNumber = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
export function resetDeliveryHistory() { epoch++; views.clear(); }

export function validDeliveryReport(report, repository, month) {
  const start = Date.parse(month + '-01T00:00:00.000Z'), end = Date.parse(report?.window?.end);
  const next = new Date(start); next.setUTCMonth(next.getUTCMonth() + 1);
  return report?.schemaVersion === 1 && report.definitionVersion === 'lcc-label-history.v1'
    && report.repository?.fullName === repository && report.window?.start === month + '-01T00:00:00.000Z'
    && end > start && end <= next.getTime() && Date.parse(report.observedAt) >= end
    && ['complete', 'incomplete'].includes(report.coverage)
    && Array.isArray(report.days) && report.days.length <= 31
    && Array.isArray(report.issues) && report.issues.length <= 200;
}

export function deliveryHistoryPanel(repository, { scope, actor, authorityLost }) {
  const key = scope + ':' + actor + ':' + repository;
  let state = views.get(key);
  if (!state) {
    const params = new URL(location.href).searchParams, selectedMonth = params.get('deliveryMonth'), selectedDay = params.get('deliveryDay');
    const month = /^20\d{2}-(0[1-9]|1[0-2])$/.test(selectedMonth) ? selectedMonth : new Date().toISOString().slice(0, 7);
    state = { month, busy: false, value: null, reason: 'Choose a period and read its retained delivery history.', day: /^20\d{2}-\d{2}-\d{2}$/.test(selectedDay) && selectedDay.startsWith(month + '-') ? selectedDay : null };
    views.set(key, state);
  }
  const root = el('section', undefined, 'delivery-history'); root.setAttribute('aria-label', 'Delivery history');
  const sourceLink = (text, path) => { const link = el('a', text); link.href = 'https://github.com/' + repository + path; link.rel = 'noreferrer noopener'; return link; };
  async function load() {
    if (state.busy) return;
    const requestEpoch = epoch, generation = workspaceSourceIdentityGeneration();
    state.busy = true; state.value = null; state.reason = 'Reading the private collected snapshot…'; draw();
    try {
      const response = await fetch('/api/health/' + repository.split('/').map(encodeURIComponent).join('/') + '/delivery?month=' + encodeURIComponent(state.month), { cache: 'no-store', signal: AbortSignal.timeout(35000) });
      if (requestEpoch !== epoch) return;
      if ([401, 403, 409].includes(response.status)) { authorityLost('Delivery history authority changed. Verify Account and refresh.'); return; }
      const result = await response.json();
      if (requestEpoch !== epoch) return;
      if (!validateWorkspaceSourceIdentity(result, scope, actor, generation) || result.repository !== repository) { authorityLost('Delivery history source account changed. Verify Account and refresh.'); return; }
      if (!response.ok || result.availability !== 'available') { state.reason = result.reason || 'No collected snapshot is available. Run daily collection and retry.'; return; }
      const report = result.facts;
      if (!validDeliveryReport(report, repository, state.month)) throw Error('Unsupported report');
      state.value = report; state.reason = '';
    } catch { if (requestEpoch === epoch) state.reason = 'Delivery history could not be read. Verify source access and retry.'; }
    finally { if (requestEpoch === epoch) { state.busy = false; draw(); } }
  }
  function draw() {
    root.replaceChildren(el('h3', 'Delivery history'));
    const toolbar = el('div', undefined, 'delivery-toolbar');
    const label = el('label', 'Period '), month = el('input'); month.type = 'month'; month.value = state.month; month.max = new Date().toISOString().slice(0, 7); month.disabled = state.busy;
    month.addEventListener('change', () => { if (/^20\d{2}-(0[1-9]|1[0-2])$/.test(month.value)) { state.month = month.value; state.value = null; state.day = null; state.reason = 'Read the selected period to view its observations.'; draw(); } }); label.append(month);
    const read = el('button', state.busy ? 'Reading history…' : 'Read delivery history'); read.type = 'button'; read.disabled = state.busy; read.addEventListener('click', load);
    toolbar.append(label, read); root.append(toolbar);
    const status = el('p', state.reason); status.setAttribute('role', 'status'); root.append(status);
    const report = state.value; if (!report) return;
    const stale = Date.now() - Date.parse(report.observedAt) > 48 * 3600000;
    root.append(el('p', `${stale ? 'Stale snapshot · ' : ''}${report.coverage === 'complete' ? 'Collected population' : 'Partial collection'} · collected ${formatDate(report.observedAt)}. State durations include waiting.`, 'notice'));
    const summary = el('dl', undefined, 'delivery-summary');
    for (const [label, value] of [['Issues observed', report.issues.length], ['Person-opened', report.issues.filter(i => i.origin === 'person-opened').length], ['Automation-opened', report.issues.filter(i => i.origin === 'automation-opened').length], ['Incomplete journeys', report.issues.filter(i => i.coverage !== 'complete').length]]) {
      const item = el('div'); item.append(el('dt', label), el('dd', String(value))); summary.append(item);
    }
    for (const [id, label] of [['delivery.issue-to-pr.v1', 'Issue → PR mean'], ['delivery.issue-to-integration.v1', 'Issue → merge mean']]) {
      const metric = report.measurements?.metrics?.find(item => item.id === id), item = el('div');
      const value = el('dd', safeNumber(metric?.meanSeconds) ? duration(metric.meanSeconds) : 'Unavailable');
      value.append(el('small', metric ? `${metric.status} · ${metric.denominator ?? '?'} observed · ${metric.censored ?? '?'} censored` : 'No source measurement'));
      item.append(el('dt', label), value);
      summary.append(item);
    }
    root.append(summary, el('h4', 'Daily delivery activity'), el('p', 'Select a day to inspect issues, PRs and workflow attempts. Bars show observed events in the collected populations; missing activity is not zero.'));
    const chart = el('div', undefined, 'delivery-days'); chart.setAttribute('role', 'group'); chart.setAttribute('aria-label', 'Daily delivery activity');
    const activity = day => (safeNumber(day.events) ? day.events : 0) + (day.sources?.length ?? 0);
    const max = Math.max(1, ...report.days.map(activity));
    for (const day of report.days) {
      const count = activity(day), unknown = day.opened === null || day.closed === null;
      const button = el('button', undefined, 'delivery-day' + (unknown ? ' is-unknown' : '')); button.type = 'button';
      const description = `${day.date}: ${count} observed events; opened ${day.opened ?? 'unknown'}, closed ${day.closed ?? 'unknown'}`;
      button.setAttribute('aria-label', description); button.title = description; button.setAttribute('aria-pressed', String(state.day === day.date));
      const bar = el('span', undefined, 'delivery-day-bar'); bar.style.height = Math.max(2, count / max * 64) + 'px';
      button.append(bar, el('span', day.date.slice(8))); button.addEventListener('click', () => { state.day = state.day === day.date ? null : day.date; draw(); }); chart.append(button);
    } root.append(chart);
    if (state.day) {
      const reset = el('button', 'Show all days'); reset.type = 'button'; reset.addEventListener('click', () => { state.day = null; draw(); }); root.append(el('p', 'Selected day: ' + state.day), reset);
      const sources = el('ul');
      for (const source of report.days.find(day => day.date === state.day)?.sources ?? []) {
        const item = el('li');
        if (Number.isSafeInteger(source.number) && source.number > 0) item.append(sourceLink(`${source.kind} · #${source.number}`, '/pull/' + source.number));
        else if (Number.isSafeInteger(source.runId) && source.runId > 0 && Number.isSafeInteger(source.attempt) && source.attempt > 0)
          item.append(sourceLink(`Workflow ${source.runId} · attempt ${source.attempt}`, '/actions/runs/' + source.runId + '/attempts/' + source.attempt));
        sources.append(item);
      } root.append(sources);
    }
    root.append(el('h4', 'Where issue time went'));
    const legend = el('ul', undefined, 'delivery-legend');
    for (const [stateName, label] of Object.entries(names)) { const seconds = report.issues.reduce((n, issue) => n + (safeNumber(issue.totals?.[stateName]) ? issue.totals[stateName] : 0), 0);
      const item = el('li', label + ' · ' + duration(seconds)); item.dataset.state = stateName; legend.append(item); } root.append(legend);
    const issues = report.issues.filter(issue => !state.day || issue.createdAt?.startsWith(state.day) || issue.events?.some(event => event.time.startsWith(state.day)));
    if (!issues.length) root.append(el('p', 'No issue events in this collected selection; consult coverage before interpreting the absence.'));
    for (const issue of issues) {
      if (!Number.isSafeInteger(issue.number) || issue.number <= 0) continue;
      const detail = el('details', undefined, 'delivery-issue'), heading = el('summary', `#${issue.number} · ${issue.title}`);
      heading.append(el('small', issue.origin + ' · ' + issue.lineage + ' · ' + issue.coverage)); detail.append(heading);
      const timeline = el('div', undefined, 'delivery-timeline'); timeline.setAttribute('aria-label', 'Observed state timeline for issue ' + issue.number);
      const total = Date.parse(report.window.end) - Date.parse(report.window.start);
      for (const segment of issue.segments ?? []) {
        if (!(segment.state in names)) continue;
        const from = Date.parse(segment.start), end = Date.parse(segment.end); if (!Number.isFinite(from) || end <= from) continue;
        const bar = el('span', names[segment.state]); bar.dataset.state = segment.state;
        bar.style.left = Math.max(0, (from - Date.parse(report.window.start)) / total * 100) + '%'; bar.style.width = Math.min(100, (end - from) / total * 100) + '%';
        bar.title = `${names[segment.state]}: ${formatDate(segment.start)} to ${formatDate(segment.end)} (${duration((end - from) / 1000)})`; timeline.append(bar);
      }
      detail.append(timeline, sourceLink('Open source issue #' + issue.number, '/issues/' + issue.number));
      const times = el('ul'); for (const [name, seconds] of Object.entries(issue.totals ?? {})) if (seconds > 0) times.append(el('li', `${names[name] || name}: ${duration(seconds)}`)); detail.append(times);
      for (const pr of issue.pullRequests ?? []) {
        if (!Number.isSafeInteger(pr.number) || pr.number <= 0) continue;
        detail.append(sourceLink('Related PR #' + pr.number, '/pull/' + pr.number), el('p', `PR author: ${pr.authorType}. Merger: ${pr.mergedByType}. Merged: ${pr.mergedAt ? formatDate(pr.mergedAt) : 'not observed'}. Association: retained GitHub cross-reference.`));
      }
      if (!issue.executions?.length) detail.append(el('p', 'No native Lighthouse execution is linked in this collected sample. Human implementation is not inferred.'));
      for (const execution of issue.executions ?? []) {
        if (!Number.isSafeInteger(execution.runId) || execution.runId <= 0) continue;
        detail.append(sourceLink(`Lighthouse run ${execution.runId} · attempt ${execution.attempt}`, '/actions/runs/' + execution.runId + '/attempts/' + execution.attempt),
          el('p', `Agent step · runner ${execution.runnerName ?? execution.runnerId ?? 'unknown'} · ${formatDate(execution.startedAt)} to ${formatDate(execution.completedAt)}. Run-level assessment: ${execution.stage}, ${execution.assessment}; no stage-to-step binding. ${execution.association}.`));
        if (Number.isSafeInteger(execution.requestCommentId) && execution.requestCommentId > 0)
          detail.append(sourceLink('Open declared source request', '/issues/' + issue.number + '#issuecomment-' + execution.requestCommentId));
      }
      const log = el('ol'); for (const event of issue.events ?? []) log.append(el('li', `${formatDate(event.time)} · ${event.event}${event.label ? ' · ' + event.label : ''} · ${event.actorType} ${event.actorId ?? 'unknown'}`)); detail.append(log); root.append(detail);
    }
    const metrics = el('details'); metrics.append(el('summary', 'Lighthouse delivery and execution measurements'));
    for (const metric of report.measurements?.metrics ?? []) {
      if (!/^(delivery\.|execution\.|autonomy\.human-touches)/.test(metric.id)) continue;
      const item = el('details'); item.append(el('summary', metric.id + ' · ' + metric.status), el('p', `Numerator: ${metric.numerator ?? 'unavailable'} · denominator: ${metric.denominator ?? 'unavailable'} · measured ${metric.coverage?.measured ?? '?'} of ${metric.coverage?.eligible ?? '?'}`));
      if (metric.counts) item.append(el('p', Object.entries(metric.counts).map(([name, count]) => name + ': ' + count).join(' · ')));
      const definition = report.measurementDefinitions?.find(item => item.id === metric.id);
      if (definition) item.append(el('p', definition.useCase), el('p', 'Formula: ' + definition.formula + ' · unit: ' + definition.unit), el('p', definition.rules));
      if (metric.censored !== undefined) item.append(el('p', 'Censored observations: ' + metric.censored));
      if (metric.coverage?.missingCollections?.length) item.append(el('p', 'Collection gaps: ' + metric.coverage.missingCollections.join(', ')));
      for (const source of [...(metric.sources ?? []), ...(metric.relatedSources ?? [])]) {
        try { const url = new URL(source.url); if (url.protocol !== 'https:' || url.username || url.password || !(url.origin === 'https://github.com' && url.pathname.startsWith('/' + repository + '/') || url.origin === 'https://api.github.com' && url.pathname.startsWith('/repos/' + repository + '/'))) continue;
          const link = el('a', source.id); link.href = url.href; link.rel = 'noreferrer noopener'; item.append(link, document.createTextNode(' ')); } catch { /* malformed retained source links are omitted */ }
      } metrics.append(item);
    } root.append(metrics);
    const evidence = el('details'); evidence.append(el('summary', 'Collection scope, definitions and gaps'), el('p', `${report.window.start} ≤ time < ${report.window.end} · ${report.definitionVersion} · Lighthouse ${report.packageVersion}`));
    for (const value of Object.values(report.definitions ?? {})) evidence.append(el('p', value));
    for (const gap of report.gaps ?? []) evidence.append(el('p', gap));
    evidence.append(el('p', 'Workflow selection: ' + (report.workflowScope?.join(', ') || 'See retained input')));
    evidence.append(el('p', `Frozen input SHA-256: ${report.frozenSha256}`), el('p', 'Accepted delivery, production deployments and active human effort need separate sources.')); root.append(evidence);
  }
  draw(); return root;
}
