import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, lstatSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

test('Impeccable resolves existing sources without writing through to managed documents', () => {
  for (const file of ['.agents/context/PRODUCT.md', '.agents/context/DESIGN.md']) {
    assert.equal(lstatSync(file).isSymbolicLink(), false, `${file} must not write through to a managed source`);
    const links = [...readFileSync(file, 'utf8').matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]);
    assert.ok(links.length > 0);
    for (const link of links) assert.ok(existsSync(resolve(dirname(file), link)), `${file}: missing ${link}`);
  }
  assert.match(readFileSync('.agents/context/PRODUCT.md', 'utf8'), /impeccable:product-schema 1/);
  assert.equal(JSON.parse(readFileSync('.impeccable/config.json', 'utf8')).hook.enabled, false);
});
