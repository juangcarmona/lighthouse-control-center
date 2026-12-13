import { constants } from 'node:fs';
import { open, mkdir, lstat, realpath, rename, unlink } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { appendPracticeAssessment, maximumHistoryBytes } from './practice-history.mjs';

// A single private projection writer. Stale lock recovery is an explicit operator action.
export async function retainPracticeAssessment(directory, assessment, collectedAt, { beforePublish = async () => {} } = {}) {
  if (resolve(directory) !== directory) throw Error('Use an absolute reporting directory');
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const stat = await lstat(directory);
  if (await realpath(directory) !== directory || !stat.isDirectory() || stat.uid !== process.getuid() || (stat.mode & 0o777) !== 0o700) throw Error('Reporting directory must be owned, private (0700) and have no symlinks');
  for (let parent = dirname(directory); ; parent = dirname(parent)) {
    const entry = await lstat(parent);
    if (!entry.isDirectory() || ![0, process.getuid()].includes(entry.uid) || (entry.mode & 0o022) !== 0 && !(entry.uid === 0 && (entry.mode & 0o1000) !== 0)) throw Error('Unsafe reporting parent');
    if (parent === dirname(parent)) break;
  }
  const handle = await open(directory, constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW);
  let lock, temporary;
  const base = '/proc/self/fd/' + handle.fd;
  const month = collectedAt.slice(0, 7), id = assessment?.context?.repository?.id;
  if (!Number.isSafeInteger(id) || id <= 0 || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) { await handle.close(); throw Error('Invalid history identity'); }
  const file = `${id}-practices-${month}.json`, lockName = join(base, `${file}.lock`);
  try {
    const pinned = await handle.stat();
    if (pinned.ino !== stat.ino || pinned.dev !== stat.dev) throw Error('Reporting directory changed');
    lock = await open(lockName, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o600);
    let previous;
    try {
      const input = await open(join(base, file), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
      try {
        const info = await input.stat();
        if (!info.isFile() || info.nlink !== 1 || info.uid !== process.getuid() || (info.mode & 0o777) !== 0o600 || info.size <= 0 || info.size > maximumHistoryBytes) throw Error('Unsafe or oversized retained history');
        const bytes = Buffer.alloc(info.size + 1), { bytesRead } = await input.read(bytes, 0, bytes.length, 0);
        if (bytesRead !== info.size) throw Error('Retained history changed');
        previous = JSON.parse(bytes.subarray(0, bytesRead).toString('utf8'));
      } finally { await input.close(); }
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
    const result = appendPracticeAssessment(previous, assessment, collectedAt);
    if (!result.changed) return { ...result, file };
    const body = JSON.stringify(result.value);
    const write = async path => {
      const output = await open(path, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o600);
      try { await output.writeFile(body); await output.sync(); } finally { await output.close(); }
    };
    await write(join(base, `${id}-practices-${month}-${randomUUID()}.json`));
    temporary = join(base, randomUUID() + '.tmp'); await write(temporary);
    await beforePublish();
    const current = await lstat(directory);
    if (current.ino !== pinned.ino || current.dev !== pinned.dev || (current.mode & 0o777) !== 0o700) throw Error('Reporting directory changed');
    await rename(temporary, join(base, file)); temporary = null; await handle.sync();
    return { ...result, file };
  } finally {
    if (temporary) await unlink(temporary).catch(() => {});
    if (lock) { await lock.close(); await unlink(lockName); }
    await handle.close();
  }
}
