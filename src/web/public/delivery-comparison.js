import { validDeliveryReport } from './delivery-history.js';
import { validateWorkspaceSourceIdentity, workspaceSourceIdentityGeneration, formatDate } from './workspace-ui.js';

const el = (tag, text, cls) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (cls) node.className = cls; return node; };
const number = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const count = value => Number.isSafeInteger(value) && value >= 0;
const monthPattern = /^20\d{2}-(0[1-9]|1[0-2])$/;
const seconds = value => number(value) ? (value / 3600).toFixed(1) + ' h' : 'Unavailable';
const monthName = month => new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(month + '-01T00:00:00Z'));
const states = [['human-reserved', 'Human reservation'], ['agent-reserved', 'Agent reservation'], ['review', 'Review / information'], ['pr-wait', 'PR waiting'], ['unknown', 'Unattributed']];
let epoch = 0, current;
export function resetDeliveryComparison() { epoch++; current?.root?.replaceChildren(); current = undefined; }
const href = (repository, month, day) => '/workspace/health/' + repository.split('/').map(encodeURIComponent).join('/') + '?deliveryMonth=' + month + (day ? '&deliveryDay=' + day : '') + '#delivery';

// Reduce immediately: fleet state never retains issue payloads or frozen collector inputs.
export function summarizeDelivery(report) {
  const start = Date.parse(report.window.start), end = Date.parse(report.window.end), next = new Date(start); next.setUTCMonth(next.getUTCMonth() + 1);
  const expected = Math.ceil((end - start) / 86400000), seen = new Map();
  for (const day of report.days) {
    const at = Date.parse(day.date + 'T00:00:00Z');
    if (!/^20\d{2}-\d{2}-\d{2}$/.test(day.date) || !Number.isFinite(at) || new Date(at).toISOString().slice(0, 10) !== day.date || at < start || at >= end || seen.has(day.date)) throw Error('Invalid activity day');
    seen.set(day.date, day);
  }
  const days = [];
  for (let index = 0; index < expected; index++) {
    const date = new Date(start + index * 86400000).toISOString().slice(0, 10), day = seen.get(date);
    days.push({ date, events: count(day?.events) && Array.isArray(day?.sources) ? day.events + day.sources.length : null,
      known: report.coverage === 'complete' && count(day?.opened) && count(day?.closed), opened: count(day?.opened) ? day.opened : null, closed: count(day?.closed) ? day.closed : null });
  }
  const sum = field => days.every(day => count(day[field])) ? days.reduce((total, day) => total + day[field], 0) : null;
  const prMerges = new Set(report.days.flatMap(day => (day.sources ?? []).filter(source => source.kind === 'PR merged' && Number.isSafeInteger(source.number) && source.number > 0).map(source => source.number))).size;
  const metrics = ['delivery.issue-to-pr.v1', 'delivery.issue-to-integration.v1'].map(id => {
    const metric = report.measurements?.metrics?.find(item => item.id === id), definition = report.measurementDefinitions?.find(item => item.id === id);
    return { id, mean: ['complete', 'incomplete'].includes(metric?.status) && count(metric?.denominator) && metric.denominator > 0 && number(metric.meanSeconds) ? metric.meanSeconds : null,
      status: metric?.status || 'unavailable', measured: metric?.denominator ?? null, censored: metric?.censored ?? null, eligible: metric?.coverage?.eligible ?? null,
      definition: definition ? JSON.stringify(definition) : null };
  });
  const totals = states.map(([state, label]) => {
    const total = report.issues.every(issue => number(issue.totals?.[state])) ? report.issues.reduce((sum, issue) => sum + issue.totals[state], 0) : null;
    return { label, value: total === 0 && report.coverage !== 'complete' ? null : total };
  });
  return { window: report.window, observedAt: report.observedAt, version: report.definitionVersion, packageVersion: report.packageVersion,
    workflows: JSON.stringify(report.workflowScope ?? []), coverage: report.coverage, gaps: report.gaps ?? [], sample: report.issues.length,
    incomplete: report.issues.filter(issue => issue.coverage !== 'complete').length, days, opened: sum('opened'), closed: sum('closed'), prMerges, metrics, totals,
    exposure: (end - start) / 86400000, partialMonth: end !== next.getTime(), ongoing: end !== next.getTime() && Date.now() < next.getTime() };
}

export function deliveryComparisonPanel(repositories, { scope, actor, authorityLost, enabled, readable }) {
  const key = scope + ':' + actor + ':' + repositories.join(',');
  if (!current || current.key !== key) {
    const now = new Date(), previous = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
    current = { key, months: [previous.toISOString().slice(0, 7), now.toISOString().slice(0, 7)], rows: new Map(), busy: false, reason: 'Compare retained delivery observations across projects.' };
  }
  const state = current, root = el('section', undefined, 'delivery-comparison'); root.setAttribute('aria-label', 'Fleet delivery comparison');
  state.root = root;
  const selected = repositories.slice(0, 20);
  async function load() {
    if (state.busy || !enabled) return;
    const requestEpoch = epoch, generation = workspaceSourceIdentityGeneration();
    state.busy = true; state.rows.clear(); state.reason = 'Reading retained periods…'; draw();
    const denied = new Set();
    try {
      for (const repository of selected) for (const month of [...new Set(state.months)]) {
        if (requestEpoch !== epoch || current !== state) return;
        if (denied.has(repository)) continue;
        if (!readable.includes(repository)) { state.rows.set(repository + ':' + month, { reason: 'Current Issues and Actions read authority is not confirmed for this project.' }); continue; }
        let value;
        try {
          const response = await fetch('/api/health/' + repository.split('/').map(encodeURIComponent).join('/') + '/delivery?month=' + month, { cache: 'no-store', signal: AbortSignal.timeout(35000) });
          if (requestEpoch !== epoch || current !== state) return;
          if ([401, 409].includes(response.status)) { authorityLost('Delivery comparison authority changed. Verify Account and refresh.'); return; }
          let result;
          try { result = await response.json(); }
          catch (error) { if (response.status === 403) { authorityLost('Delivery comparison authority changed. Verify Account and refresh.'); return; } throw error; }
          if (requestEpoch !== epoch || current !== state) return;
          if (!result || !validateWorkspaceSourceIdentity(result, scope, actor, generation) || result.repository !== repository) {
            authorityLost('Delivery comparison source authority changed. Verify Account and refresh.'); return;
          }
          if (response.status === 403 || result.availability === 'denied') {
            if (result.availability !== 'denied' || !scope || !Number.isSafeInteger(actor) || actor <= 0 || result.dataScope !== scope || result.actingUserId !== actor) {
              authorityLost('Delivery comparison authority changed. Verify Account and refresh.'); return;
            }
            denied.add(repository);
            for (const period of state.months) state.rows.set(repository + ':' + period, { reason: result.reason || 'Current delivery history read authority was denied for this project.' });
            continue;
          }
          value = response.ok && result.availability === 'available' ? { report: result.facts } : { reason: result.reason || 'No retained snapshot is available.' };
          if (value.report) {
            if (!validDeliveryReport(value.report, repository, month)) throw Error('Unsupported snapshot');
            value = { summary: summarizeDelivery(value.report) };
          }
        } catch { value = { reason: 'Snapshot could not be read or its definition is unsupported. Retry after checking collection and source access.' }; }
        if (requestEpoch !== epoch || current !== state) return;
        state.rows.set(repository + ':' + month, value);
      }
      state.reason = `Read ${state.rows.size} project periods. Counts describe retained populations; no overall delivery score is calculated.`;
    } finally {
      if (requestEpoch === epoch && current === state) {
        const returnFocus = document.activeElement === document.body;
        state.busy = false; draw(); if (returnFocus) root.querySelector('button')?.focus();
      }
    }
  }
  function period(repository, month) {
    const card = el('section', undefined, 'delivery-period'); card.setAttribute('aria-label', repository + ' ' + month);
    const heading = el('h4'), open = el('a', monthName(month)); open.href = href(repository, month); heading.append(open); card.append(heading);
    const value = state.rows.get(repository + ':' + month), report = value?.summary;
    if (!report) { card.append(el('p', value?.reason || 'Not read.', 'delivery-period-status')); return card; }
    const stale = Date.now() - Date.parse(report.observedAt) > 48 * 3600000;
    card.append(el('p', `${report.coverage === 'complete' ? 'Collected issue scope' : 'Partial issue scope'} · ${report.exposure.toFixed(1)} days${report.partialMonth ? report.ongoing ? ' · Month in progress' : ' · Partial month collected' : ' · Closed month'}${stale ? ' · Stale snapshot' : ''}`, 'delivery-period-status'));
    const chart = el('div', undefined, 'delivery-calendar'); chart.setAttribute('role', 'group'); chart.setAttribute('aria-label', repository + ' daily activity ' + month);
    for (const day of report.days) {
      const item = el('a', day.date.slice(8), 'delivery-calendar-day' + (!day.known || day.events === null ? ' is-unknown' : day.events === 0 ? ' is-zero' : ''));
      const description = `${day.date}: ${day.events === null ? 'activity unavailable' : day.events + ' observed events'}${day.known ? '; collected issue scope complete' : '; incomplete or missing activity data'}`;
      item.href = href(repository, month, day.date); item.setAttribute('aria-label', description); item.title = description;
      chart.append(item);
    }
    card.append(chart);
    const measures = el('dl', undefined, 'delivery-comparison-values');
    for (const [label, value] of [['Issues created', report.opened ?? 'Unknown'], ['Closure events', report.closed ?? 'Unknown'], ['PRs merged · observed', report.prMerges]]) {
      const pair = el('div'); pair.append(el('dt', label), el('dd', String(value))); measures.append(pair);
    }
    for (const metric of report.metrics) {
      const pair = el('div'), label = metric.id === 'delivery.issue-to-pr.v1' ? 'Issue → PR mean' : 'Issue → merge mean', value = el('dd', seconds(metric.mean));
      value.append(el('small', `${metric.status} · ${metric.measured ?? '?'} measured / ${metric.eligible ?? '?'} eligible · ${metric.censored ?? '?'} censored`)); pair.append(el('dt', label), value); measures.append(pair);
    }
    card.append(measures);
    const waits = el('ul', undefined, 'delivery-comparison-waits');
    for (const total of report.totals) waits.append(el('li', total.label + ' · ' + seconds(total.value) + (number(total.value) ? ' observed' : '')));
    card.append(waits);
    const detail = el('details'); detail.append(el('summary', 'Sources, scope and calculation'), el('p', `Collected ${formatDate(report.observedAt)}. UTC window: ${report.window.start} ≤ time < ${report.window.end}. ${report.sample} issue journeys; ${report.incomplete} incomplete.`),
      el('p', `Definition ${report.version}; Lighthouse ${report.packageVersion}. Daily counts sum issue creations, retained timeline events, PR observations and selected workflow attempts; they do not enumerate commits or all work. Zero means no observed events within the collected scope.`),
      el('p', 'Created and closure totals sum the daily counts; a repeat close is another closure event. PR merges count unique observed PR numbers; PR and workflow inventories may be incomplete independently of issue coverage. Lead times use the retained SDK means and their own measured/eligible/censored populations.'),
      el('p', 'State totals sum elapsed issue-hours within this period. Human and agent reservations describe labels, not active effort or who implemented the work. Overlapping issue time is added; totals may exceed calendar hours. Unshown states remain available in project history.'),
      el('p', 'Workflow selection: ' + report.workflows));
    for (const gap of report.gaps) detail.append(el('p', gap));
    for (const metric of report.metrics) if (metric.definition) detail.append(el('p', metric.definition));
    const sources = el('a', 'Inspect period journeys and exact sources'); sources.href = href(repository, month); detail.append(sources); card.append(detail);
    return card;
  }
  function draw() {
    root.replaceChildren(el('h2', 'Delivery comparison'));
    root.append(el('p', 'Compare activity and waiting in retained periods. Shaded days have observed events; outlined days have none in the collected scope; striped days have incomplete or missing data. Select a day to inspect its sources.'));
    const toolbar = el('div', undefined, 'delivery-toolbar');
    for (const [index, title] of ['Baseline month', 'Comparison month'].entries()) {
      const label = el('label', title), input = el('input'); input.type = 'month'; input.value = state.months[index]; input.max = new Date().toISOString().slice(0, 7); input.disabled = state.busy;
      input.addEventListener('change', () => { if (monthPattern.test(input.value) && input.value <= input.max) { state.months[index] = input.value; state.rows.clear(); state.reason = 'Read the selected periods to compare observations.'; draw(); } }); label.append(input); toolbar.append(label);
    }
    const read = el('button', state.busy ? 'Reading comparison…' : 'Read delivery comparison'); read.type = 'button'; read.disabled = state.busy || !enabled || !selected.length;
    read.addEventListener('click', load); toolbar.append(read); root.append(toolbar);
    const status = el('p', enabled ? state.reason : 'Verify current source authority before reading delivery comparison.'); status.setAttribute('role', 'status'); root.append(status);
    if (repositories.length > selected.length) root.append(el('p', `Showing the first ${selected.length} of ${repositories.length} configured projects. Open other projects individually.`, 'notice'));
    if (!state.rows.size) return;
    for (const repository of selected) {
      const project = el('article', undefined, 'delivery-comparison-project'), heading = el('h3', repository); project.append(heading);
      const [a, b] = state.months.map(month => state.rows.get(repository + ':' + month)?.summary), limitations = [];
      if (!a || !b) limitations.push('A period is unavailable.');
      else {
        if (a.partialMonth || b.partialMonth || a.exposure !== b.exposure) limitations.push('Different or partial exposure; period totals are not a like-for-like trend.');
        if (a.version !== b.version || a.packageVersion !== b.packageVersion || a.workflows !== b.workflows || a.metrics.some((metric, i) => !metric.definition || metric.definition !== b.metrics[i].definition)) limitations.push('Definitions or collection selection differ or are missing; no compatible trend is established.');
        if (a.coverage !== 'complete' || b.coverage !== 'complete' || [...a.days, ...b.days].some(day => !day.known)) limitations.push('Incomplete activity populations; missing values are not zero.');
        if ([a, b].some(report => report.metrics.some(metric => metric.status !== 'complete'))) limitations.push('Lead-time samples are incomplete, censored or unavailable; inspect their denominators.');
      }
      project.append(el('p', limitations.join(' ') || 'Same exposure and retained definitions; compare the source populations before drawing conclusions.', 'delivery-comparison-limit'));
      const periods = el('div', undefined, 'delivery-periods'); for (const month of state.months) periods.append(period(repository, month)); project.append(periods); root.append(project);
    }
  }
  draw(); return root;
}
