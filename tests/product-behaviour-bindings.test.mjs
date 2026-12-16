import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { loadBindings, validateBindings, validateCaseCoverage, bindingsFor, root } from './product-behaviours/bindings.mjs';
import ProductBehaviourReporter, { scenarioOutcome } from './product-behaviours/reporter.mjs';

test('draft-overlay behaviour bindings retain exact source and requirement digests', () => {
  const ledger = loadBindings();
  assert.equal(ledger.bindings.length, 16);
  const baselineIds = new Set([
    'SB-ANONYMOUS-WORKSPACE-DENIAL', 'SB-EXPLICIT-QUESTION-CONTINUATION',
    'SB-FIND-REPOSITORY-ISSUE', 'SB-ORDINARY-ISSUE-COMMENT',
    'SB-PARTIAL-REPOSITORY-COLLECTION', 'SB-READ-ISSUE-CONTEXT',
    'SB-UNAVAILABLE-ISSUE-ACTION', 'SB-UNCERTAIN-ISSUE-COMMENT', 'SB-UNRESOLVED-INTERVENTION',
  ]);
  assert.deepEqual(new Set(ledger.bindings.filter(binding => baselineIds.has(binding.id)).map(binding => binding.id)), baselineIds);
  for (const binding of ledger.bindings) {
    assert.match(binding.example.path, /changes\/active\/chg-lcc-structured-behaviours-001\/proposed\//);
    if (binding.requirement.id !== 'QR-EXECUTION-SECURITY') {
      assert.match(binding.requirement.path, /changes\/active\/chg-lcc-structured-behaviours-001\/proposed\//);
    } else {
      assert.equal(binding.requirement.path, 'docs/product/model/requirements/quality/qr-execution-security.md');
    }
    assert.equal(binding.requirement.digest, binding.requirement.hash);
  }
});
test('stale sources, duplicate identities and missing discovered cases are rejected', () => {
  const ledger = loadBindings();
  assert.throws(() => validateBindings(ledger, path => readFileSync(new URL('../' + path, import.meta.url), 'utf8') + '\n'), /Product source changed/);
  const duplicate = structuredClone(ledger); duplicate.bindings.push(duplicate.bindings[0]);
  assert.throws(() => validateBindings(duplicate), /duplicate/);
  assert.throws(() => validateCaseCoverage(ledger, ['unrelated test'], 'fixture'), /not discovered/);
  const titles = ledger.bindings.flatMap(binding => binding.cases.fixture.map(prefix => prefix + 'concrete case'));
  assert.doesNotThrow(() => validateCaseCoverage(ledger, titles, 'fixture'));
  assert.ok(bindingsFor(ledger, 'explicit source action 390: confirmation', 'fixture').some(binding => binding.id === 'SB-UNCERTAIN-ISSUE-COMMENT'));
  assert.deepEqual(bindingsFor(ledger, 'unrelated test', 'live'), []);
  const businessRule = structuredClone(ledger);
  businessRule.bindings[0].requirement = {
    id: 'BR-LAN-PRIVILEGE-BOUNDARY', path: 'docs/product/model/business-rules/br-lan-privilege-boundary.md',
    digest: 'sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c',
    hash: 'sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c',
  };
  assert.throws(() => validateBindings(businessRule), /Invalid requirement citation/);
});
test('every declared fixture case is discoverable by the actual Playwright runner', () => {
  const listing = JSON.parse(execFileSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--list', '--reporter=json'], { cwd: root, encoding: 'utf8', maxBuffer: 4194304 }));
  const titles = [];
  const collect = suite => { for (const spec of suite.specs ?? []) titles.push(spec.title); for (const child of suite.suites ?? []) collect(child); };
  for (const suite of listing.suites) collect(suite);
  validateCaseCoverage(loadBindings(), titles, 'fixture');
});
test('scheduled provider suite remains eligible after an independent fixture failure', () => {
  const workflow = parse(readFileSync(new URL('../.github/workflows/identity-e2e.yml', import.meta.url), 'utf8'));
  const steps = workflow.jobs['identity-e2e'].steps;
  const setup = steps.find(step => step.id === 'browser-tools');
  const provider = steps.find(step => step.name === 'Exercise real provider sessions, revocation and outage');
  assert.ok(setup);
  assert.equal(provider.if, "${{ !cancelled() && steps.browser-tools.outcome == 'success' }}");
});
test('scenario status requires every mapped selected case to report success', () => {
  const binding = loadBindings().bindings.find(value => value.id === 'SB-EXPLICIT-QUESTION-CONTINUATION');
  const selectedTitles = binding.cases.fixture.map((prefix, index) => prefix + 'case ' + index);
  const first = { title: selectedTitles[0], outcome: 'passed' };
  const second = { title: selectedTitles[1], outcome: 'passed' };
  assert.equal(scenarioOutcome(binding, [first], 'fixture', selectedTitles), 'inconclusive');
  assert.equal(scenarioOutcome(binding, [first, { ...second, outcome: 'skipped' }], 'fixture', selectedTitles), 'inconclusive');
  assert.equal(scenarioOutcome(binding, [{ ...first, outcome: 'failed' }, second], 'fixture', selectedTitles), 'failed');
  assert.equal(scenarioOutcome(binding, [first, second], 'fixture', selectedTitles), 'passed');
  assert.equal(scenarioOutcome(binding, [], 'fixture', selectedTitles), 'not-run');
});
test('scenario portal renders clauses, evidence boundaries, accurate counts, complete case index and escaped titles', () => {
  const reporter = new ProductBehaviourReporter({ kind: 'fixture' });
  reporter.ledger = loadBindings();
  reporter.revision = 'abcdef123456';
  reporter.runId = '2026-12-16T03:17:00.000Z';
  const binding = reporter.ledger.bindings.find(value => value.cases.fixture.length > 0);
  reporter.selectedTitles = [binding.cases.fixture[0] + 'test instance', binding.cases.fixture[1] + 'other test', 'unmapped browser check <img src=x>'];
  reporter.selectedTestIds = reporter.selectedTitles.map(title => 'suite / ' + title);
  reporter.selectedCaseCount = reporter.selectedTitles.length;
  reporter.results = [];
  reporter.testResults = [
    { title: 'suite / ' + binding.cases.fixture[0] + 'test instance', outcome: 'passed', durationMs: 42 },
    { title: 'suite / unmapped browser check <img src=x>', outcome: 'skipped', durationMs: 0 },
  ];
  const html = reporter.renderPortal('passed');
  assert.match(html, /Lighthouse Control Center E2E scenario portal/);
  assert.match(html, /Disposable browser fixtures/);
  assert.match(html, /<h3>Given<\/h3>/);
  assert.match(html, /Mapped Playwright test-title prefixes/);
  assert.match(html, /data-outcome="inconclusive"/);
  assert.match(html, /data-outcome="not-run"/);
  assert.ok(html.includes(`Catalogue for ${reporter.ledger.bindings.length} declared draft ProductShape behaviours`));
  assert.match(html, /Selected Playwright case index \(3\)/);
  assert.match(html, /Other reported checks without a ProductShape behaviour binding \(1\)/);
  assert.match(html, /<strong>Completion:<\/strong> incomplete/);
  assert.match(html, /Reported \/ selected cases:<\/strong> 2 \/ 3/);
  assert.match(html, /<strong>Passed:<\/strong> 1/);
  assert.match(html, /<strong>Skipped:<\/strong> 1/);
  assert.match(html, /Unreported cases:<\/strong> 1/);
  assert.match(html, /unmapped browser check &lt;img src=x&gt;/);
  assert.doesNotMatch(html, /<li><span class="badge skipped">Skipped<\/span> unmapped browser check <img/);
  assert.match(html, /draft ProductShape examples/);
  assert.match(html, new RegExp(`blob/abcdef123456/${binding.example.path}`));
  assert.match(html, /--lh-canvas/);
  assert.match(html, /--lh-radius-control:2px/);
  assert.match(html, /var\(--lh-text-base\)/);
  assert.ok(reporter.renderPortal('interrupted').includes('Cancelled'));
});
