import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { loadBindings, bindingsFor, root } from './bindings.mjs';

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

export default class ProductBehaviourReporter {
  constructor(options = {}) { this.kind = options.kind ?? 'fixture'; this.output = options.output ?? 'test-results/product-behaviours'; this.results = []; this.testResults = []; }
  onBegin(config, suite) {
    this.ledger = loadBindings();
    this.discoveredTitles = suite.allTests().map(test => test.title);
    this.revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
    this.runId = new Date().toISOString();
  }
  onTestEnd(test, result) {
    const outcome = result.status === 'passed' ? 'passed' : result.status === 'skipped' ? 'inconclusive' : 'failed';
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
    this.results.push({ testId: test.titlePath().join(' / '), outcome, durationMs: result.duration, sourceEvidence,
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
      const outcomes = this.results.filter(item => item.examples.some(example => example.id === binding.id));
      const outcome = outcomes.length ? outcomes.some(item => item.outcome === 'failed') ? 'failed'
        : outcomes.some(item => item.outcome === 'inconclusive') ? 'inconclusive' : 'passed' : 'not-run';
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
    const testIndex = this.testResults.map(item => `<li><span class="badge ${item.outcome}">${outcomeLabel(item.outcome)}</span> ${escapeHtml(item.title)} <span class="muted">(${item.durationMs} ms)</span></li>`).join('\n');
    const lane = this.kind === 'fixture' ? 'Disposable browser fixtures' : this.kind === 'live' ? 'Connected-source E2E' : 'Identity provider';
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Lighthouse Control Center E2E scenario portal</title><style>
      :root{color-scheme:light dark;font:16px/1.5 system-ui,sans-serif;--bg:#f4f6fb;--card:#fff;--fg:#152339;--muted:#506176;--line:#cbd5e1;--link:#0759a5}
      @media(prefers-color-scheme:dark){:root{--bg:#101923;--card:#192635;--fg:#edf4fc;--muted:#bdc9d6;--line:#43566b;--link:#8bc5ff}}
      *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg)}main{max-width:1100px;margin:0 auto;padding:2rem 1rem 4rem}h1{font-size:clamp(1.7rem,4vw,2.4rem);line-height:1.15}h2{font-size:1.25rem;overflow-wrap:anywhere}h3{font-size:1rem;margin-bottom:.3rem}.summary,.scenario{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:1rem 1.25rem;margin:1rem 0}.summary{display:flex;gap:.6rem 1.3rem;flex-wrap:wrap}.scenario header{display:flex;align-items:center;justify-content:space-between;gap:1rem}.columns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}.columns section{border-top:1px solid var(--line)}.badge{border:1px solid var(--line);border-radius:999px;padding:.15rem .65rem;font-size:.85rem;white-space:nowrap}.passed{color:#087443}.failed{color:#bd2525}.inconclusive,.not-run{color:#93610b}.limit,.muted{color:var(--muted)}a{color:var(--link)}code{overflow-wrap:anywhere}@media(max-width:700px){main{padding:1rem .75rem 3rem}.columns{grid-template-columns:1fr}.scenario header{align-items:flex-start;flex-direction:column}}
      </style></head><body><main><h1>Lighthouse Control Center E2E scenario portal</h1>
      <p>Catalogue for ${this.ledger.bindings.length} declared draft ProductShape behaviours. This is a traceability slice of the browser suite, not a complete list of product scenarios.</p>
      <section class="summary"><span><strong>Lane:</strong> ${escapeHtml(lane)}</span><span><strong>Suite:</strong> ${escapeHtml(suiteStatus)}</span>
      <span><strong>Run:</strong> ${escapeHtml(this.runId)}</span><span><strong>Revision:</strong> <code>${escapeHtml(this.revision)}</code></span>
      <span><strong>Behaviours:</strong> ${this.ledger.bindings.length}</span><span><strong>Executed checks:</strong> ${this.testResults.length}</span>
      <span><strong>Other checks without these bindings:</strong> ${otherCases.length}</span></section>
      <p class="muted">A passing fixture test is integration evidence. Skipped cases are inconclusive; unmapped scenarios are shown as not run. This report does not accept draft ProductShape examples or establish connected-source acceptance.</p>
      ${cards}
      <details class="scenario"><summary>Other executed checks without a ProductShape behaviour binding (${otherCases.length})</summary>
      <p>These checks ran in the same Playwright suite. Their titles and outcomes are retained here without assigning them a ProductShape behaviour.</p>
      <ul>${otherCases.map(item => `<li><span class="badge ${item.outcome}">${outcomeLabel(item.outcome)}</span> ${escapeHtml(item.title)} <span class="muted">(${item.durationMs} ms)</span></li>`).join('\n')}</ul></details>
      <details class="scenario"><summary>Complete Playwright case index (${this.testResults.length})</summary><ul>${testIndex}</ul></details>
      </main></body></html>`;
  }
}

function outcomeLabel(outcome) {
  return ({ passed: 'Passed', failed: 'Failed', inconclusive: 'Inconclusive', 'not-run': 'Not run' })[outcome];
}
function list(values) { return `<ul>${values.map(value => `<li>${escapeHtml(value)}</li>`).join('')}</ul>`; }
