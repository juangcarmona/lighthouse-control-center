import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { loadBindings, bindingsFor, root } from './bindings.mjs';

const require = createRequire(import.meta.url);
const lighthouseTokens = readFileSync(require.resolve('@juangcarmona/lighthouse-ui/tokens.css'), 'utf8');

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

export default class ProductBehaviourReporter {
  constructor(options = {}) { this.kind = options.kind ?? 'fixture'; this.output = options.output ?? 'test-results/product-behaviours'; this.results = []; this.testResults = []; }
  onBegin(config, suite) {
    this.ledger = loadBindings();
    this.selectedTestIds = suite.allTests().map(test => test.titlePath().join(' / '));
    this.selectedTitles = suite.allTests().map(test => test.title);
    this.selectedCaseCount = this.selectedTitles.length;
    this.revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
    this.runId = new Date().toISOString();
  }
  onTestEnd(test, result) {
    const outcome = testOutcome(result.status);
    this.testResults.push({ title: test.titlePath().join(' / '), outcome, durationMs: result.duration });
    const bindings = bindingsFor(this.ledger, test.title, this.kind);
    if (!bindings.length) return;
    const citations = [...new Map(bindings.map(binding => [binding.requirement.id, { id: binding.requirement.id, digest: binding.requirement.digest }])).values()];
    const sourceEvidence = (result.attachments ?? []).flatMap(attachment => {
      if (!['source-authority', 'confirmed-source-comment', 'recovered-source-comment', 'prepared-comment-recovery', 'uncertain-comment-recovery'].includes(attachment.name)
          || attachment.contentType !== 'application/json' || !attachment.body) return [];
      try {
        const data = JSON.parse(attachment.body.toString('utf8'));
        const fields = ['availability', 'reason', 'missingReadScopes', 'commentId', 'source', 'actingUserId',
          'questionResolved', 'sourceWritePerformed', 'prepareOrSubmitRequests', 'actionId', 'journalState', 'receiptState',
          'prepareRequests', 'submitRequests', 'receiptRequests', 'reconcileRequests'];
        return [{ name: attachment.name, ...Object.fromEntries(fields.filter(field => Object.hasOwn(data, field)).map(field => [field, data[field]])) }];
      } catch { return []; }
    });
    this.results.push({ testId: test.titlePath().join(' / '), outcome: outcome === 'skipped' ? 'inconclusive' : outcome, durationMs: result.duration, sourceEvidence,
      citations, examples: bindings.map(binding => ({ id: binding.id, hash: binding.example.hash,
        acceptance: binding.example.acceptance, given: binding.example.given, when: binding.example.when,
        then: binding.example.then, limitations: binding.limitations })) });
  }
  onEnd(result) {
    if (!this.ledger || !this.runId) return;
    const directory = resolve(root, this.output, this.runId.replaceAll(':', '-')); mkdirSync(directory, { recursive: true });
    if (this.results.length) writeFileSync(resolve(directory, 'verification-evidence.json'), JSON.stringify({
      format: 'pdac-verification-evidence/v1alpha1', provider: 'playwright-' + this.kind,
      'run-id': this.runId, revision: this.revision,
      results: this.results.map(item => ({ 'test-id': item.testId, level: this.kind === 'live' ? 'end-to-end' : 'integration', outcome: item.outcome, citations: item.citations })),
    }, null, 2) + '\n');
    writeFileSync(resolve(directory, 'structured-behaviours.json'), JSON.stringify({
      revision: this.revision, runId: this.runId, suiteStatus: result.status, evidenceKind: this.kind,
      productChange: this.ledger.productChange, productAcceptance: 'Draft examples; execution does not approve the Product Change.',
      runProvenance: 'The revision identifies HEAD; uncommitted harness changes, if present, are not attested by this field.',
      results: this.results, uncoveredExamples: this.ledger.bindings.filter(binding => !this.results.some(item => item.examples.some(example => example.id === binding.id))).map(binding => binding.id),
    }, null, 2) + '\n');
    writeFileSync(resolve(directory, 'index.html'), this.renderPortal(result.status));
  }

  renderPortal(suiteStatus) {
    const sourceLink = path => `https://github.com/juangcarmona/lighthouse-control-center/blob/${encodeURIComponent(this.revision)}/${path}`;
    const cards = this.ledger.bindings.map(binding => {
      const outcome = scenarioOutcome(binding, this.testResults, this.kind, this.selectedTitles);
      const cases = binding.cases[this.kind];
      const caseList = cases.length ? `<ul>${cases.map(testCase => `<li><code>${escapeHtml(testCase)}</code></li>`).join('')}</ul>`
        : '<p>No mapped executable case in this lane.</p>';
      const example = binding.example;
      return `<article class="scenario" data-outcome="${outcome}">
        <header><h2>${escapeHtml(binding.id)}</h2><span class="badge ${outcome}">${outcomeLabel(outcome)}</span></header>
        <p class="purpose">${escapeHtml(example.when)}</p>
        <div class="columns"><section><h3>Given</h3>${list(example.given)}</section>
        <section><h3>When</h3><p>${escapeHtml(example.when)}</p></section>
        <section><h3>Then</h3>${list(example.then)}</section></div>
        <h3>Mapped Playwright test-title prefixes (${this.kind})</h3>${caseList}
        <p class="sources"><a href="${escapeHtml(sourceLink(example.path))}">Structured behaviour source</a> ·
          <a href="${escapeHtml(sourceLink(binding.requirement.path))}">${escapeHtml(binding.requirement.id)}</a></p>
        <p class="limit">Evidence limit: ${escapeHtml(binding.limitations)}</p>
      </article>`;
    }).join('\n');
    const otherCases = this.testResults.filter(item => !bindingsFor(this.ledger, item.title.split(' / ').at(-1), this.kind).length);
    const remainingReports = new Map();
    for (const result of this.testResults) remainingReports.set(result.title, (remainingReports.get(result.title) ?? 0) + 1);
    const unreportedTests = this.selectedTestIds.flatMap(title => {
      const count = remainingReports.get(title) ?? 0;
      if (count > 0) { remainingReports.set(title, count - 1); return []; }
      return [{ title, outcome: 'unreported' }];
    });
    const testIndex = [...this.testResults, ...unreportedTests].map(item => `<li><span class="badge ${item.outcome}">${outcomeLabel(item.outcome)}</span> ${escapeHtml(item.title)}${Number.isFinite(item.durationMs) ? ` <span class="muted">(${item.durationMs} ms)</span>` : ''}</li>`).join('\n');
    const counts = Object.fromEntries(['passed', 'failed', 'skipped', 'incomplete'].map(outcome => [outcome, this.testResults.filter(item => item.outcome === outcome).length]));
    const missingCaseCount = unreportedTests.length;
    const completion = missingCaseCount > 0 || ['interrupted', 'timedout'].includes(suiteStatus) ? 'incomplete' : 'reported';
    const lane = this.kind === 'fixture' ? 'Disposable browser fixtures' : this.kind === 'live' ? 'Connected-source E2E' : 'Identity provider';
    const portalCss = `${lighthouseTokens}
      :root { --lh-radius-control:2px; --lh-radius-panel:2px; }
      * { box-sizing:border-box; }
      body { margin:0; background:var(--lh-canvas); color:var(--lh-text); font:var(--lh-text-base)/var(--lh-leading) var(--lh-font-sans); }
      main { max-width:1100px; margin:0 auto; padding:var(--lh-space-8) var(--lh-space-4) var(--lh-space-12); }
      h1 { font-size:clamp(1.5rem,4vw,2rem); line-height:1.2; margin:0 0 var(--lh-space-4); }
      h2 { font-size:var(--lh-text-large); overflow-wrap:anywhere; margin:0; }
      h3 { font-size:var(--lh-text-base); margin:var(--lh-space-4) 0 var(--lh-space-2); }
      p { max-width:72ch; }
      .summary,.scenario { background:var(--lh-surface); border:1px solid var(--lh-border); border-radius:2px; padding:var(--lh-space-4); margin:var(--lh-space-4) 0; }
      .summary { display:flex; gap:var(--lh-space-2) var(--lh-space-4); flex-wrap:wrap; }
      .scenario header { display:flex; align-items:center; justify-content:space-between; gap:var(--lh-space-4); }
      .columns { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:var(--lh-space-4); }
      .columns section { border-top:1px solid var(--lh-border); }
      .badge { display:inline-block; border:1px solid var(--lh-border-strong); border-radius:2px; padding:0 var(--lh-space-2); font-size:var(--lh-text-small); white-space:nowrap; }
      .badge.passed { background:var(--lh-positive-surface); color:var(--lh-positive); }
      .badge.failed { background:var(--lh-negative-surface); color:var(--lh-negative); }
      .badge.skipped,.badge.inconclusive,.badge.not-run { background:var(--lh-caution-surface); color:var(--lh-caution); }
      .badge.incomplete { background:var(--lh-surface-muted); color:var(--lh-text); }
      .badge.unreported { background:var(--lh-surface-muted); color:var(--lh-text); }
      .limit,.muted { color:var(--lh-text-muted); }
      a { color:var(--lh-action); text-underline-offset:.15em; }
      a:focus-visible,summary:focus-visible { outline:2px solid var(--lh-focus); outline-offset:2px; }
      code { font-family:var(--lh-font-mono); overflow-wrap:anywhere; }
      details>summary { cursor:pointer; }
      @media(max-width:700px) { main { padding:var(--lh-space-4) var(--lh-space-3) var(--lh-space-8); } .columns { grid-template-columns:1fr; } .scenario header { align-items:flex-start; flex-direction:column; } }
      @media(prefers-reduced-motion:reduce) { *,*::before,*::after { scroll-behavior:auto !important; } }`;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Lighthouse Control Center E2E scenario portal</title><style>${portalCss}</style></head><body><main><h1>Lighthouse Control Center E2E scenario portal</h1>
      <p>Catalogue for ${this.ledger.bindings.length} declared draft ProductShape behaviours. This is a traceability slice of the browser suite, not a complete list of product scenarios.</p>
      <section class="summary"><span><strong>Lane:</strong> ${escapeHtml(lane)}</span><span><strong>Suite:</strong> ${escapeHtml(suiteStatusLabel(suiteStatus))}</span><span><strong>Completion:</strong> ${completion}</span>
      <span><strong>Run:</strong> ${escapeHtml(this.runId)}</span><span><strong>Revision:</strong> <code>${escapeHtml(this.revision)}</code></span>
      <span><strong>Behaviours:</strong> ${this.ledger.bindings.length}</span><span><strong>Reported / selected cases:</strong> ${this.testResults.length} / ${this.selectedCaseCount}</span>
      <span><strong>Passed:</strong> ${counts.passed}</span><span><strong>Failed:</strong> ${counts.failed}</span><span><strong>Skipped:</strong> ${counts.skipped}</span><span><strong>Other outcomes:</strong> ${counts.incomplete}</span>
      <span><strong>Unreported cases:</strong> ${missingCaseCount}</span><span><strong>Other reported checks without these bindings:</strong> ${otherCases.length}</span></section>
      <p class="muted">A passing fixture test is integration evidence. Skipped cases are inconclusive; unmapped scenarios are shown as not run. This report does not accept draft ProductShape examples or establish connected-source acceptance.</p>
      ${cards}
      <details class="scenario"><summary>Other reported checks without a ProductShape behaviour binding (${otherCases.length})</summary>
      <p>These selected checks reported a result in the same Playwright suite. Skips are shown as skipped. Unreported selected cases are called out separately and are never treated as passed.</p>
      <ul>${otherCases.map(item => `<li><span class="badge ${item.outcome}">${outcomeLabel(item.outcome)}</span> ${escapeHtml(item.title)} <span class="muted">(${item.durationMs} ms)</span></li>`).join('\n')}</ul></details>
      <details class="scenario"><summary>Selected Playwright case index (${this.testResults.length + missingCaseCount})</summary><ul>${testIndex}</ul></details>
      </main></body></html>`;
  }
}

function outcomeLabel(outcome) {
  return ({ passed: 'Passed', failed: 'Failed', skipped: 'Skipped', incomplete: 'Incomplete', unreported: 'Not reported', inconclusive: 'Inconclusive', 'not-run': 'Not run' })[outcome];
}
function list(values) { return `<ul>${values.map(value => `<li>${escapeHtml(value)}</li>`).join('')}</ul>`; }
function testOutcome(status) {
  if (status === 'passed') return 'passed';
  if (status === 'skipped') return 'skipped';
  if (status === 'failed' || status === 'timedOut') return status === 'failed' ? 'failed' : 'incomplete';
  return 'incomplete';
}
function suiteStatusLabel(status) {
  return ({ passed: 'Passed', failed: 'Failed', timedout: 'Timed out', interrupted: 'Cancelled' })[String(status).toLowerCase()] ?? String(status);
}
export function scenarioOutcome(binding, results, kind, selectedTitles) {
  const prefixes = binding.cases[kind];
  if (!prefixes.length) return 'not-run';
  const coverage = prefixes.map(prefix => {
    const expected = selectedTitles.filter(title => title.startsWith(prefix));
    const reported = results.filter(result => result.title.split(' / ').at(-1).startsWith(prefix));
    return { expected, reported };
  });
  const anyReported = coverage.some(item => item.reported.length > 0);
  const allExpectedReported = coverage.every(item => item.expected.length > 0 && item.reported.length >= item.expected.length);
  const outcomes = coverage.flatMap(item => item.reported.map(result => result.outcome));
  if (outcomes.includes('failed')) return 'failed';
  if (outcomes.includes('incomplete')) return 'incomplete';
  if (outcomes.includes('skipped')) return 'inconclusive';
  if (!anyReported) return 'not-run';
  if (!allExpectedReported) return 'inconclusive';
  return 'passed';
}
