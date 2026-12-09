import { validateWorkspaceSourceIdentity, workspaceSourceIdentityGeneration, formatDate } from './workspace-ui.js';

const views = new Map(); let epoch = 0;
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
const groupKey = (report, practice) => JSON.stringify([report.context.ref, report.context.profile, report.context.scope.id, report.context.scope.modules, report.catalogVersion, report.levelVersion, practice.definitionVersion, practice.observation?.catalogVersion ?? null, practice.observation?.definitionVersion ?? null]);
const number = value => Number.isSafeInteger(value) && value >= 0;
export function resetPracticeHistory() { epoch++; views.clear(); }
export function practiceHistoryPanel(repository, { scope, actor, authorityLost, enabled }) {
  const key = scope + ':' + actor + ':' + repository;
  if (!views.has(key)) views.set(key, { month: new Date().toISOString().slice(0, 7), busy: false, value: null, reason: 'No retained practice history has been read. Choose a month and read its private collection.', practice: 'tests', group: null, day: null });
  const state = views.get(key), root = el('section', undefined, 'practice-history'); root.setAttribute('aria-label', 'Practice history'); state.draw = draw; state.root = root;
  async function load() {
    if (state.busy || !enabled) return;
    const requestEpoch = epoch, generation = workspaceSourceIdentityGeneration(), month = state.month;
    state.busy = true; state.value = null; state.reason = 'Verifying retained assessments…'; draw();
    try {
      const response = await fetch('/api/health/' + repository.split('/').map(encodeURIComponent).join('/') + '/practice-history?month=' + encodeURIComponent(month), { cache: 'no-store', signal: AbortSignal.timeout(35000) });
      if (requestEpoch !== epoch) return;
      if ([401, 403, 409].includes(response.status)) { authorityLost('Practice history authority changed. Verify Account and refresh.'); return; }
      const result = await response.json();
      if (requestEpoch !== epoch) return;
      if (!validateWorkspaceSourceIdentity(result, scope, actor, generation) || result.repository !== repository) { authorityLost('Practice history source account changed. Verify Account and refresh.'); return; }
      if (!response.ok || result.availability !== 'available') { state.reason = result.reason || 'No retained practice history is available. Run the practice collector and retry.'; return; }
      const report = result.facts;
      if (report?.kind !== 'lcc-practice-history' || report.schemaVersion !== 1 || report.repository?.fullName !== repository || report.month !== month
          || !Array.isArray(report.assessments) || report.assessments.length < 1 || report.assessments.length > 64
          || report.summary?.kind !== 'historical-practice-summary' || report.summary.currentCertification !== false || !Array.isArray(report.summary.groups)) throw Error();
      state.value = report; state.reason = ''; state.group = null; state.day = null;
    } catch { if (requestEpoch === epoch) state.reason = 'Practice history could not be verified. Check source access and the private collector, then retry.'; }
    finally { if (requestEpoch === epoch) { state.busy = false; state.draw(); state.root.querySelector('[data-read-history]')?.focus(); } }
  }
  function draw() {
    const focused = document.activeElement?.dataset.historyFocus;
    root.replaceChildren(el('h3', 'Practice history'));
    const toolbar = el('div', undefined, 'delivery-toolbar');
    const label = el('label', 'Month '), month = el('input'); month.type = 'month'; month.value = state.month; month.max = new Date().toISOString().slice(0, 7); month.disabled = state.busy; month.dataset.historyFocus = 'month';
    month.addEventListener('change', () => { if (/^20\d{2}-(0[1-9]|1[0-2])$/.test(month.value)) { state.month = month.value; state.value = null; state.reason = 'Read the selected month to view retained evidence.'; draw(); } }); label.append(month);
    const read = el('button', state.busy ? 'Reading practice history…' : 'Read practice history'); read.type = 'button'; read.disabled = state.busy || !enabled; read.dataset.readHistory = ''; read.dataset.historyFocus = 'read'; read.addEventListener('click', load);
    toolbar.append(label, read); root.append(toolbar);
    const status = el('p', state.reason); status.setAttribute('role', 'status'); root.append(status);
    const report = state.value; if (!report) return;
    const observed = report.summary.groups.reduce((n, g) => n + g.coverage.observedSamples, 0);
    root.append(el('p', `${observed} distinct assessment${observed === 1 ? '' : 's'} · ${report.assessments.length} retained receipts · collected ${formatDate(report.collectedAt)}`, 'practice-history-caption'),
      el('p', 'Historical evidence, never current certification. Sampling coverage is unknown; days without a capture are not zero. Retries remain in the evidence table; graphs use the SDK-selected attempts.', 'notice'));
    const controls = el('div', undefined, 'delivery-toolbar'), practiceLabel = el('label', 'Practice '), select = el('select'); select.dataset.historyFocus = 'practice'; select.setAttribute('aria-label', 'Practice');
    for (const p of report.assessments[0].practices) { const option = el('option', p.practice); option.value = p.practice; select.append(option); }
    select.value = state.practice; select.addEventListener('change', () => { state.practice = select.value; state.group = null; state.day = null; draw(); }); practiceLabel.append(select); controls.append(practiceLabel);
    const groups = new Map();
    for (const receipt of report.assessments) {
      const p = receipt.practices.find(p => p.practice === state.practice); if (!p) continue;
      const key = groupKey(receipt, p); if (!groups.has(key)) groups.set(key, []); groups.get(key).push({ receipt, p });
    }
    if (!groups.has(state.group)) state.group = groups.keys().next().value;
    const groupLabel = el('label', 'Compatible scope / definitions '), groupSelect = el('select'); groupSelect.dataset.historyFocus = 'group'; groupSelect.setAttribute('aria-label', 'Compatible scope / definitions');
    for (const [key, rows] of groups) {
      const r = rows[0].receipt, p = rows[0].p;
      const option = el('option', `${r.context.scope.id} · ${r.context.profile} · ${r.context.ref} · catalog ${r.catalogVersion} / level ${r.levelVersion} / practice ${p.definitionVersion} · observation ${p.observation ? p.observation.catalogVersion + '/' + p.observation.definitionVersion : 'absent'}`); option.value = key; groupSelect.append(option);
    }
    groupSelect.value = state.group; groupSelect.addEventListener('change', () => { state.group = groupSelect.value; state.day = null; draw(); }); groupLabel.append(groupSelect); controls.append(groupLabel); root.append(controls);
    const rows = groups.get(state.group) ?? [], first = rows[0]?.receipt;
    const matching = report.summary.groups.find(g => first && g.catalogVersion === first.catalogVersion && g.levelVersion === first.levelVersion
      && g.context.ref === first.context.ref && g.context.profile === first.context.profile && g.context.scope.id === first.context.scope.id
      && JSON.stringify(g.context.scope.modules) === JSON.stringify(first.context.scope.modules));
    const sources = new Set(matching?.sources ?? []);
    const active = rows.filter(({ receipt }) => {
      const observations = receipt.practices.filter(p => p.observation).map(p => p.observation);
      // Retry selection belongs to the whole receipt, including when the selected practice has no producer.
      return observations.every(o => sources.has(o.source.url));
    }).sort((a, b) => Date.parse(a.receipt.assessedAt) - Date.parse(b.receipt.assessedAt));
    const days = new Map(); for (const row of active) days.set(row.receipt.assessedAt.slice(0, 10), row);
    root.append(el('h4', 'Daily assessment states'), el('p', 'UTC collection dates · latest retained assessment per day in this scope. Select a captured day to inspect every receipt for it. No interpolation between captures.'));
    const calendar = el('div', undefined, 'practice-days'); calendar.setAttribute('role', 'group'); calendar.setAttribute('aria-label', 'Daily assessment states');
    const [year, monthNumber] = state.month.split('-').map(Number), count = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    for (let day = 1; day <= count; day++) {
      const date = state.month + '-' + String(day).padStart(2, '0'), row = days.get(date);
      if (date > new Date().toISOString().slice(0, 10)) break;
      const cell = el(row ? 'button' : 'span', undefined, 'practice-day');
      cell.dataset.state = row?.p.state ?? 'absent'; cell.append(el('span', String(day).padStart(2, '0')), el('small', row?.p.state ?? 'No capture'));
      if (row) { cell.type = 'button'; cell.dataset.historyFocus = date; cell.setAttribute('aria-label', date + ': ' + row.p.state); cell.setAttribute('aria-pressed', String(state.day === date)); cell.addEventListener('click', () => { state.day = state.day === date ? null : date; draw(); }); }
      calendar.append(cell);
    } root.append(calendar);
    const measured = active.filter(({ p }) => p.observation && p.observation.catalogVersion === rows[0].receipt.catalogVersion && p.observation.definitionVersion === p.definitionVersion && ['executed', 'passed', 'failed'].every(k => number(p.observation.measurements[k])));
    if (state.practice === 'tests' && measured.length) {
      root.append(el('h4', 'Executed tests by source execution'), el('p', 'Bars start at zero on one shared scale. Labels show exact executed / passed / failed counts; unmeasured captures are omitted.'));
      const chart = el('div', undefined, 'practice-test-chart'); chart.setAttribute('role', 'group'); chart.setAttribute('aria-label', 'Executed tests by source execution');
      const max = Math.max(1, ...measured.map(({ p }) => p.observation.measurements.executed));
      root.append(el('p', `Scale: 0–${max} tests`, 'practice-history-caption'));
      for (const { p } of measured) {
        const o = p.observation, line = el('div', undefined, 'practice-test-row');
        line.append(el('span', `${o.source.observedAt.slice(0, 10)} · ${o.source.runId}/${o.source.attempt}`));
        const track = el('span', undefined, 'practice-test-track'), bar = el('span', undefined, 'practice-test-bar'); bar.style.width = o.measurements.executed / max * 100 + '%'; track.setAttribute('aria-hidden', 'true'); track.append(bar);
        line.append(track, el('strong', `${o.measurements.executed} / ${o.measurements.passed} / ${o.measurements.failed}`)); chart.append(line);
      } root.append(chart);
    } else root.append(el('p', 'No compatible numeric test measurement in this selection. Unsupported or absent measurements remain unavailable.'));
    const evidence = el('details'); evidence.open = Boolean(state.day); const summary = el('summary', state.day ? 'Retained evidence · ' + state.day : 'Inspect retained evidence and source executions'); evidence.append(summary);
    if (state.day) { const reset = el('button', 'Show all captured days'); reset.type = 'button'; reset.addEventListener('click', () => { state.day = null; draw(); }); evidence.append(reset); }
    const scroll = el('div', undefined, 'practice-table-scroll'); scroll.tabIndex = 0; scroll.setAttribute('role', 'region'); scroll.setAttribute('aria-label', 'Retained assessment evidence');
    const table = el('table'); table.append(el('caption', 'Retained receipts for the selected scope and definitions'));
    const head = el('thead'), headings = el('tr'); for (const name of ['Assessed (UTC)', 'Practice / level', 'Measurements', 'Commit / source']) { const th = el('th', name); th.scope = 'col'; headings.append(th); } head.append(headings); table.append(head);
    const body = el('tbody');
    for (const { receipt, p } of rows.filter(r => !state.day || r.receipt.assessedAt.startsWith(state.day))) {
      const tr = el('tr'), o = p.observation;
      tr.append(el('td', receipt.assessedAt), el('td', `${p.state} · ${receipt.level} · ${p.certified ? 'certified at assessment' : 'not certified'}${o && !sources.has(o.source.url) ? ' · superseded attempt' : ''}`), el('td', o ? Object.entries(o.measurements).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' · ') : 'Unavailable'));
      const source = el('td'); source.append(el('code', receipt.context.commit));
      if (o) {
        source.append(el('p', `Source ${o.source.observedAt} · ${o.source.workflow} · job ${o.source.jobId} · ${o.source.result} · ${o.source.producer.name} ${o.source.producer.version}`));
        const a = el('a', `Run ${o.source.runId} · attempt ${o.source.attempt}`); a.href = 'https://github.com/' + repository + '/actions/runs/' + encodeURIComponent(o.source.runId) + '/attempts/' + encodeURIComponent(o.source.attempt) + '#job-' + encodeURIComponent(o.source.jobId); a.rel = 'noopener noreferrer'; source.append(a);
      } else source.append(el('p', 'No source execution observed'));
      source.append(el('p', `Scope: ${receipt.context.scope.modules.join(', ')} · definition ${p.definitionVersion} · catalog ${receipt.catalogVersion} · level ${receipt.levelVersion}`));
      tr.append(source); body.append(tr);
    }
    table.append(body); scroll.append(table); evidence.append(scroll); root.append(evidence);
    if (focused) [...root.querySelectorAll('[data-history-focus]')].find(n => n.dataset.historyFocus === focused)?.focus();
  }
  draw(); return root;
}
