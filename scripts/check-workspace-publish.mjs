import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// Publishing outside the checkout prevents an ancestor node_modules directory from hiding missing runtime files.
const directory = await mkdtemp(join(tmpdir(), 'sofa-published-workspace-'));
try {
  const publish = spawnSync('dotnet', ['publish', 'src/SoFa.Web/SoFa.Web.csproj', '-c', 'Release', '--no-build', '--no-restore', '--disable-build-servers', '-o', directory], { encoding: 'utf8' });
  if (publish.status !== 0) {
    process.stderr.write(publish.stdout ?? '');
    process.stderr.write(publish.stderr ?? '');
    if (publish.error) console.error(publish.error);
  }
  assert.equal(publish.status, 0, 'The exact Release application must publish.');
  const tools = join(directory, 'workspace-tools');
  const expected = JSON.parse(await readFile('node_modules/@juangcarmona/lighthouse-sdlc/package.json', 'utf8')).version;
  const bundled = JSON.parse(await readFile(join(tools, 'node_modules/@juangcarmona/lighthouse-sdlc/package.json'), 'utf8')).version;
  assert.equal(bundled, expected, 'Bundle the selected installed SDK, without resolving another version at runtime.');
  const check = spawnSync(process.execPath, [join(tools, 'validate-stage-result.mjs')], {
    cwd: directory, input: '{}', encoding: 'utf8', env: { PATH: process.env.PATH, NODE_NO_WARNINGS: '1' }, timeout: 10000,
  });
  assert.equal(check.status, 0, 'The published offline validator must resolve its complete installed SDK.');
  assert.deepEqual(JSON.parse(check.stdout), { valid: false });
  assert.equal(check.stderr, '');
  assert.deepEqual(await readFile(join(tools, 'issue-control-read.mjs')), await readFile('src/workspace-tools/issue-control-read.mjs'));
  for (const file of ['practice-read.mjs', 'practice-assessment.mjs', 'practice-history-read.mjs'])
    assert.deepEqual(await readFile(join(tools, file)), await readFile('src/workspace-tools/' + file));
  const practices = spawnSync(process.execPath, [join(tools, 'practice-read.mjs')], {
    cwd: directory, input: '{}\n', encoding: 'utf8', env: { PATH: process.env.PATH, NODE_NO_WARNINGS: '1' }, timeout: 10000,
  });
  assert.equal(practices.status, 0); assert.equal(JSON.parse(practices.stdout).result.availability, 'unavailable');
  assert.equal(practices.stderr, '');
  const history = spawnSync(process.execPath, [join(tools, 'practice-history-read.mjs')], { cwd: directory, input: '{}\n', encoding: 'utf8', env: { PATH: process.env.PATH }, timeout: 10000 });
  assert.equal(history.status, 0); assert.equal(JSON.parse(history.stdout).result.availability, 'unavailable'); assert.equal(history.stderr, '');
  assert.equal(JSON.parse(await readFile(join(tools, 'node_modules/yaml/package.json'), 'utf8')).version,
    JSON.parse(await readFile('node_modules/yaml/package.json', 'utf8')).version);
  await writeFile(join(directory, 'practice-source.mjs'), await readFile('tests/fixtures/practice-source.mjs'));
  const assessed = spawnSync(process.execPath, ['--input-type=module', '--eval', `
    import { readPracticeAssessment } from './workspace-tools/practice-assessment.mjs';
    import { input, fixture } from './practice-source.mjs';
    const result = await readPracticeAssessment(input, fixture());
    console.log(JSON.stringify(result.assessment.practices.find(value => value.practice === 'tests').state));
  `], { cwd: directory, encoding: 'utf8', env: { PATH: process.env.PATH, NODE_NO_WARNINGS: '1' }, timeout: 10000 });
  assert.equal(assessed.status, 0, 'Published practice reads must parse workflows outside the checkout.');
  assert.equal(JSON.parse(assessed.stdout), 'met'); assert.equal(assessed.stderr, '');
  console.log('Published workspace resolves its pinned SDK outside the checkout; no credentials or source calls used.');
} finally { await rm(directory, { recursive: true, force: true }); }
