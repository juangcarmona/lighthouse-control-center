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
const svg = (tag, attributes = {}) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  return node;
};

function activityPlot(report, repository, month, maximum, compact = false) {
  const width = compact ? 720 : matchMedia('(pointer:coarse)').matches ? 1518 : 480;
  const baseline = compact ? 30 : 130, height = compact ? 34 : 158, left = compact ? 0 : 30;
  const plot = svg('svg', { viewBox: `0 0 ${width} ${height}`, class: compact ? 'delivery-sparkline' : 'delivery-activity-plot', role: compact ? 'img' : 'group',
    'aria-label': compact ? `${repository}: daily observed events in ${month}; shared scale 0–${maximum}` : `${repository} daily activity ${month}` });
  const step = (width - left) / report.days.length;
  if (!compact) {
    for (const [y, label] of [[baseline, '0'], [12, String(maximum)]]) {
      plot.append(svg('line', { x1: left, x2: width, y1: y, y2: y, class: 'delivery-chart-axis' }));
      const text = svg('text', { x: 0, y: y + 3 }); text.textContent = label; plot.append(text);
    }
  }
  for (const [index, day] of report.days.entries()) {
    const unknown = !day.known || day.events === null, barHeight = day.events === null ? baseline - 12 : Math.max(2, day.events / maximum * (baseline - 12));
    const description = `${day.date}: ${day.events === null ? 'activity unavailable' : day.events + ' observed events'}${day.known ? '; collected issue scope complete' : '; incomplete or missing activity data'}`;
    const bar = svg('rect', { x: left + index * step + 1, y: baseline - barHeight, width: Math.max(1, step - 3), height: barHeight,
      class: 'delivery-event-bar' + (unknown ? ' is-unknown' : day.events === 0 ? ' is-zero' : '') });
    const title = svg('title'); title.textContent = description; bar.append(title);
    if (compact) plot.append(bar);
    else {
      const link = svg('a', { href: href(repository, month, day.date), 'aria-label': description, class: 'delivery-day-link' + (unknown ? ' is-unknown' : day.events === 0 ? ' is-zero' : '') });
      link.append(svg('rect', { x: left + index * step, y: 0, width: step, height, class: 'delivery-chart-target' }), bar);
      if (index % 5 === 0 || index === report.days.length - 1) {
        const last = index === report.days.length - 1;
        const label = svg('text', { x: last ? width - 2 : left + (index + .5) * step, y: 149, 'text-anchor': last ? 'end' : 'middle' }); label.textContent = day.date.slice(8); link.append(label);
      }
      plot.append(link);
    }
  }
  return plot;
}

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
    current = { key, months: [previous.toISOString().slice(0, 7), now.toISOString().slice(0, 7)], rows: new Map(), busy: false, selected: repositories[0], portfolioOpen: matchMedia('(min-width:1101px)').matches, reason: 'Compare retained delivery observations across projects.' };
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
    const reports = state.months.map(period => state.rows.get(repository + ':' + period)?.summary).filter(Boolean);
    const maximum = Math.max(1, ...reports.flatMap(item => item.days.map(day => day.events ?? 0)));
    const chart = el('div', undefined, 'delivery-calendar');
    chart.append(activityPlot(report, repository, month, maximum));
    const measures = el('dl', undefined, 'delivery-comparison-values');
    for (const [label, value] of [['Issues created', report.opened ?? 'Unknown'], ['Closure events', report.closed ?? 'Unknown'], ['PRs merged · observed', report.prMerges]]) {
      const pair = el('div'); pair.append(el('dt', label), el('dd', String(value))); measures.append(pair);
    }
    for (const metric of report.metrics) {
      const pair = el('div'), label = metric.id === 'delivery.issue-to-pr.v1' ? 'Issue → PR mean' : 'Issue → merge mean', value = el('dd', seconds(metric.mean));
      value.append(el('small', `${metric.status} · ${metric.measured ?? '?'} measured / ${metric.eligible ?? '?'} eligible · ${metric.censored ?? '?'} censored`)); pair.append(el('dt', label), value); measures.append(pair);
    }
    card.append(el('h5', 'Observed events per day'), chart);
    card.append(el('p', 'Solid: collected scope · outline: no observed events · dashed: incomplete or missing. Select a day for sources.', 'delivery-chart-legend'));
    card.append(measures);
    const waits = el('ul', undefined, 'delivery-comparison-waits');
    const waitMaximum = Math.max(1, ...reports.flatMap(item => item.totals.map(total => total.value ?? 0)));
    for (const total of report.totals) {
      const row = el('li'), label = el('span', total.label + ' · ' + seconds(total.value) + (number(total.value) ? ' observed' : ''));
      row.append(label);
      if (number(total.value)) {
        const bar = svg('svg', { viewBox: '0 0 400 12', 'aria-hidden': 'true', class: 'delivery-wait-plot' });
        bar.append(svg('rect', { width: 400, height: 12, class: 'delivery-wait-track' }), svg('rect', { width: total.value / waitMaximum * 400, height: 12, class: 'delivery-wait-bar' })); row.append(bar);
      }
      waits.append(row);
    }
    card.append(el('h5', 'Where issues waited'), waits, el('p', 'Elapsed issue-hours · reservations do not measure active effort or implementation authorship.', 'delivery-chart-legend'));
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
    root.replaceChildren();
    const header = el('div', undefined, 'delivery-comparison-header'); header.append(el('h2', 'Delivery comparison'));
    const toolbar = el('div', undefined, 'delivery-toolbar');
    for (const [index, title] of ['Baseline month', 'Comparison month'].entries()) {
      const label = el('label', title), input = el('input'); input.type = 'month'; input.value = state.months[index]; input.max = new Date().toISOString().slice(0, 7); input.disabled = state.busy;
      input.addEventListener('change', () => { if (monthPattern.test(input.value) && input.value <= input.max) { state.months[index] = input.value; state.rows.clear(); state.reason = 'Read the selected periods to compare observations.'; draw(); } }); label.append(input); toolbar.append(label);
    }
    const read = el('button', state.busy ? 'Reading comparison…' : 'Read delivery comparison'); read.type = 'button'; read.disabled = state.busy || !enabled || !selected.length;
    read.addEventListener('click', load); toolbar.append(read);
    if (state.rows.size) {
      const label = el('label', 'Inspect project'), select = el('select');
      select.setAttribute('aria-label', 'Inspect project');
      for (const repository of selected) { const option = el('option', repository); option.value = repository; option.selected = repository === state.selected; select.append(option); }
      select.disabled = state.busy;
      select.addEventListener('change', () => [...root.querySelectorAll('.delivery-project-select')].find(button => button.dataset.repository === select.value)?.click());
      label.append(select); toolbar.append(label);
    }
    header.append(toolbar); root.append(header);
    const status = el('p', enabled ? state.reason : 'Verify current source authority before reading delivery comparison.'); status.setAttribute('role', 'status'); root.append(status);
    if (repositories.length > selected.length) root.append(el('p', `Showing the first ${selected.length} of ${repositories.length} configured projects. Open other projects individually.`, 'notice'));
    if (!state.rows.size) return;
    const layout = el('div', undefined, 'delivery-dashboard-layout'); root.append(layout);
    const portfolio = el('details', undefined, 'delivery-projects'); portfolio.open = state.portfolioOpen;
    portfolio.addEventListener('toggle', () => { state.portfolioOpen = portfolio.open; });
    portfolio.append(el('summary', `Compare ${selected.length} projects`)); layout.append(portfolio);
    const table = el('table', undefined, 'delivery-project-table');
    table.append(el('caption', `${monthName(state.months[0])} (left) / ${monthName(state.months[1])} (right) · period totals, not improvement rates`));
    const head = el('thead'), headings = el('tr');
    for (const text of ['Project', 'Daily activity · comparison', 'Issues created', 'Closure events', 'PRs merged · observed']) { const cell = el('th', text); cell.scope = 'col'; headings.append(cell); }
    head.append(headings); table.append(head); const body = el('tbody');
    const fleetMaximum = Math.max(1, ...selected.flatMap(repository => state.rows.get(repository + ':' + state.months[1])?.summary?.days.map(day => day.events ?? 0) ?? []));
    for (const repository of selected) {
      const row = el('tr'); row.dataset.selected = String(repository === state.selected);
      const project = el('th'), choose = el('button', repository.split('/').slice(1).join('/')); project.scope = 'row';
      choose.dataset.repository = repository;
      choose.type = 'button'; choose.className = 'delivery-project-select'; choose.setAttribute('aria-label', 'Inspect delivery for ' + repository); choose.setAttribute('aria-pressed', String(repository === state.selected));
      choose.addEventListener('click', () => {
        state.selected = repository;
        for (const item of root.querySelectorAll('.delivery-comparison-project')) item.hidden = item.dataset.repository !== repository;
        for (const button of root.querySelectorAll('.delivery-project-select')) button.setAttribute('aria-pressed', String(button === choose));
        root.querySelector('select').value = repository;
        for (const item of body.children) item.dataset.selected = String(item === row);
        root.querySelector('.delivery-comparison-project:not([hidden]) h3')?.focus();
      });
      const [a, b] = state.months.map(month => state.rows.get(repository + ':' + month)?.summary);
      project.append(choose, el('small', repository.split('/')[0])); row.append(project);
      const activity = el('td'); activity.dataset.label = 'Daily activity';
      if (b) { activity.append(activityPlot(b, repository, state.months[1], fleetMaximum, true), el('small', `${b.coverage === 'complete' ? 'Collected' : 'Partial'} · ${b.exposure.toFixed(1)} days${b.partialMonth ? ' · partial month' : ''}`)); }
      else activity.append(el('small', state.rows.get(repository + ':' + state.months[1])?.reason || 'Unavailable'));
      row.append(activity);
      for (const [field, label] of [['opened', 'Issues created'], ['closed', 'Closure events'], ['prMerges', 'PRs merged · observed']]) {
        const cell = el('td'); cell.dataset.label = label;
        cell.setAttribute('aria-label', `${label}: ${monthName(state.months[0])} ${a?.[field] ?? 'Unknown'}; ${monthName(state.months[1])} ${b?.[field] ?? 'Unknown'}`);
        cell.append(el('span', a?.[field] ?? 'Unknown', 'delivery-baseline-value'), el('span', ' / ', 'delivery-period-divider'), el('strong', b?.[field] ?? 'Unknown'));
        row.append(cell);
      }
      body.append(row);
    }
    table.append(body); portfolio.append(table);
    const detail = el('div', undefined, 'delivery-dashboard-detail'); layout.append(detail);
    for (const repository of selected) {
      const project = el('article', undefined, 'delivery-comparison-project'), heading = el('h3', repository);
      project.dataset.repository = repository; project.hidden = repository !== state.selected; heading.tabIndex = -1; project.append(heading);
      const [a, b] = state.months.map(month => state.rows.get(repository + ':' + month)?.summary), limitations = [];
      if (!a || !b) limitations.push('A period is unavailable.');
      else {
        if (a.partialMonth || b.partialMonth || a.exposure !== b.exposure) limitations.push('Different or partial exposure; period totals are not a like-for-like trend.');
        if (a.version !== b.version || a.packageVersion !== b.packageVersion || a.workflows !== b.workflows || a.metrics.some((metric, i) => !metric.definition || metric.definition !== b.metrics[i].definition)) limitations.push('Definitions or collection selection differ or are missing; no compatible trend is established.');
        if (a.coverage !== 'complete' || b.coverage !== 'complete' || [...a.days, ...b.days].some(day => !day.known)) limitations.push('Incomplete activity populations; missing values are not zero.');
        if ([a, b].some(report => report.metrics.some(metric => metric.status !== 'complete'))) limitations.push('Lead-time samples are incomplete, censored or unavailable; inspect their denominators.');
      }
      project.append(el('p', limitations.join(' ') || 'Same exposure and retained definitions; compare the source populations before drawing conclusions.', 'delivery-comparison-limit'));
      const periods = el('div', undefined, 'delivery-periods'); for (const month of state.months) periods.append(period(repository, month)); project.append(periods); detail.append(project);
    }
  }
  draw(); return root;
}
