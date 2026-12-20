import { spawn, spawnSync } from 'node:child_process';
import { realpath } from 'node:fs/promises';
import { isAbsolute, resolve, sep } from 'node:path';

import { prepareAspire } from './prepare-aspire.mjs';

const root = resolve(import.meta.dirname, '..');
const configured = process.env.LHCC_CONFIG_FILE;
if (!configured || !isAbsolute(configured)) throw Error('Set LHCC_CONFIG_FILE to an absolute private configuration file.');
const file = await realpath(configured);
if (file === root || file.startsWith(root + sep)) throw Error('Keep workspace credentials outside the checkout.');
const environment = await prepareAspire({ ...process.env, LHCC_CONFIG_FILE: file });
for (const args of [
  ['restore', 'LighthouseControlCenter.slnx', '--locked-mode', '--disable-build-servers'],
  ['build', 'src/Lhcc.AppHost/Lhcc.AppHost.csproj', '--no-restore', '-c', 'Release', '--disable-build-servers'],
]) {
  const result = spawnSync('dotnet', args, { cwd: root, env: environment, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
// Aspire's dotnet-run hook can select another configuration and start its setup wizard.
// Execute the exact build above; the AppHost's pinned CLI bundle still owns DCP discovery.
const child = spawn('dotnet', ['src/Lhcc.AppHost/bin/Release/net10.0/Lhcc.AppHost.dll'], { cwd: root, env: environment, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
child.once('error', () => { process.exitCode = 1; });
child.once('exit', (code, signal) => { process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1); });
