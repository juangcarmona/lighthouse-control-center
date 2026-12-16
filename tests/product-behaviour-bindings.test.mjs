import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { loadBindings, validateBindings, validateCaseCoverage, bindingsFor, root } from './product-behaviours/bindings.mjs';
import ProductBehaviourReporter from './product-behaviours/reporter.mjs';

test('structured example bindings retain exact product sources and canonical requirement digests', () => {
  const ledger = loadBindings();
  assert.equal(ledger.bindings.length, 9);
  for (const requirement of new Map(ledger.bindings.map(binding => [binding.requirement.id, binding.requirement])).values()) {
    const inspected = JSON.parse(execFileSync(process.execPath, ['node_modules/@prodshape/cli/dist/bin.js', 'inspect', requirement.id, '--format', 'json'], { cwd: root, encoding: 'utf8' }));
    assert.equal(inspected.digest, requirement.digest);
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
  const listing = JSON.parse(execFileSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--list', '--reporter=json'], { cwd: root, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 }));
  const titles = [];
  const collect = suite => { for (const spec of suite.specs ?? []) titles.push(spec.title); for (const child of suite.suites ?? []) collect(child); };
  for (const suite of listing.suites) collect(suite);
  validateCaseCoverage(loadBindings(), titles, 'fixture');
});
test('scenario portal renders mapped outcomes, clauses, source links and evidence boundaries', () => {
  const reporter = new ProductBehaviourReporter({ kind: 'fixture' });
  reporter.ledger = loadBindings();
  reporter.revision = 'abcdef123456';
  reporter.runId = '2026-12-16T03:17:00.000Z';
  const binding = reporter.ledger.bindings.find(value => value.cases.fixture.length > 0);
  reporter.results = [{ outcome: 'passed', examples: [{ id: binding.id }] }];
  reporter.testResults = [
    { title: binding.cases.fixture[0] + 'test instance', outcome: 'passed', durationMs: 42 },
    { title: 'unmapped browser check', outcome: 'inconclusive', durationMs: 0 },
  ];
  const html = reporter.renderPortal('passed');
  assert.match(html, /Lighthouse Control Center E2E scenario portal/);
  assert.match(html, /Disposable browser fixtures/);
  assert.match(html, /<h3>Given<\/h3>/);
  assert.match(html, /Mapped Playwright test-title prefixes/);
  assert.match(html, /data-outcome="passed"/);
  assert.match(html, /data-outcome="not-run"/);
  assert.match(html, /Catalogue for 9 declared draft ProductShape behaviours/);
  assert.match(html, /Complete Playwright case index \(2\)/);
  assert.match(html, /Other executed checks without a ProductShape behaviour binding \(1\)/);
  assert.match(html, /unmapped browser check/);
  assert.match(html, /draft ProductShape examples/);
  assert.match(html, new RegExp(`blob/abcdef123456/${binding.example.path}`));
});
