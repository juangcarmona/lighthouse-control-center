import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { loadBindings, validateBindings, validateCaseCoverage, bindingsFor, root } from './product-behaviours/bindings.mjs';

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
  const listing = JSON.parse(execFileSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--list', '--reporter=json'], { cwd: root, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 }));
  const titles = [];
  const collect = suite => { for (const spec of suite.specs ?? []) titles.push(spec.title); for (const child of suite.suites ?? []) collect(child); };
  for (const suite of listing.suites) collect(suite);
  validateCaseCoverage(loadBindings(), titles, 'fixture');
});
