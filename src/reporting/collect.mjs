import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { constants } from 'node:fs';
import { open, mkdir, lstat, realpath, rename, unlink } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { collectDeliveryHistory } from './delivery-history.mjs';

const run = promisify(execFile);
const args = process.argv.slice(2), values = {};
for (let index = 0; index < args.length; index += 2) {
  if (!['--repo', '--directory', '--months', '--workflows'].includes(args[index]) || !args[index + 1] || values[args[index]]) throw Error('Use --repo owner/repo --directory /private/path [--months 3] [--workflows all|file.yml,other.yml]');
  values[args[index]] = args[index + 1];
}
const repository = values['--repo'], directory = values['--directory'], months = Number(values['--months'] ?? 3);
if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(repository ?? '') || !directory || resolve(directory) !== directory || !Number.isInteger(months) || months < 1 || months > 12) throw Error('Configure one repository, an absolute private directory and 1–12 months');
await mkdir(directory, { recursive: true, mode: 0o700 });
const stat = await lstat(directory);
if (await realpath(directory) !== directory || !stat.isDirectory() || stat.uid !== process.getuid() || (stat.mode & 0o777) !== 0o700) throw Error('Reporting directory must be owned, private (0700) and have no symlink components');
for (let parent = dirname(directory); ; parent = dirname(parent)) {
  const entry = await lstat(parent);
  if (!entry.isDirectory() || ![0, process.getuid()].includes(entry.uid)
      || (entry.mode & 0o022) !== 0 && !(entry.uid === 0 && (entry.mode & 0o1000) !== 0))
    throw Error('Reporting directory has an unsafe writable parent');
  if (parent === dirname(parent)) break;
}
const directoryHandle = await open(directory, constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW);
const pinned = await directoryHandle.stat();
if (pinned.ino !== stat.ino || pinned.dev !== stat.dev) throw Error('Reporting directory changed before collection');
const privatePath = '/proc/self/fd/' + directoryHandle.fd;
const now = new Date();
for (let offset = months - 1; offset >= 0; offset--) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
  const end = new Date(Math.min(now.getTime(), Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1)));
  const snapshot = await collectDeliveryHistory(repository, { start: start.toISOString(), end: end.toISOString() }, {
    workflows: !values['--workflows'] || values['--workflows'] === 'all' ? [] : values['--workflows'].split(','),
    api: async path => {
      const { stdout } = await run('gh', ['api', '--method', 'GET', 'repos/' + repository + (path ? '/' + path : '')], { timeout: 30000, maxBuffer: 8 * 1024 * 1024 });
      return JSON.parse(stdout);
    }
  });
  const body = JSON.stringify(snapshot); if (Buffer.byteLength(body) > 4 * 1024 * 1024) throw Error('Snapshot exceeds 4 MiB; retain a smaller bounded population');
  // Keep the original collection as well as the latest monthly projection: expired artifacts cannot recreate it.
  const archive = await open(join(privatePath, `${snapshot.repository.id}-${start.toISOString().slice(0, 7)}-${randomUUID()}.json`), constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o600);
  try { await archive.writeFile(body); await archive.sync(); } finally { await archive.close(); }
  const file = `${snapshot.repository.id}-${start.toISOString().slice(0, 7)}.json`, temporary = join(privatePath, randomUUID() + '.tmp');
  const handle = await open(temporary, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o600);
  try { await handle.writeFile(body); await handle.sync(); } finally { await handle.close(); }
  try { await rename(temporary, join(privatePath, file)); await directoryHandle.sync(); } catch (error) { await unlink(temporary).catch(() => {}); throw error; }
  console.log(JSON.stringify({ repository: snapshot.repository, month: start.toISOString().slice(0, 7), coverage: snapshot.coverage, issues: snapshot.issues.length, requests: snapshot.requests, file }));
}
await directoryHandle.close();
