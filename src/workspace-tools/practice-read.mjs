// Tokenless child: all source requests are initiated and authorized by the .NET host.
import { readPracticeAssessment } from './practice-assessment.mjs';
import { TextDecoder } from 'node:util';

const iterator = process.stdin[Symbol.asyncIterator](), decoder = new TextDecoder('utf-8', { fatal: true });
let buffered = Buffer.alloc(0), sequence = 0, tail = Promise.resolve();
const emit = value => process.stdout.write(JSON.stringify(value) + '\n');
async function frame() {
  while (true) {
    const end = buffered.indexOf(10);
    if (end >= 0) {
      const bytes = buffered.subarray(0, end); buffered = buffered.subarray(end + 1);
      if (!bytes.length || bytes.length > 4 * 1024 * 1024 || bytes.includes(13)) throw Error();
      return JSON.parse(decoder.decode(bytes));
    }
    const next = await iterator.next();
    if (next.done || buffered.length + next.value.length > 4 * 1024 * 1024 + 1) throw Error();
    buffered = Buffer.concat([buffered, next.value]);
  }
}
function read(kind, path) {
  const pending = tail.then(async () => {
    if (++sequence > 64) throw Error();
    emit({ type: 'request', id: sequence, kind, path });
    const reply = await frame();
    if (reply?.type !== 'response' || reply.id !== sequence || reply.ok !== true
        || Object.keys(reply).some(key => !['type', 'id', 'ok', 'value', 'status'].includes(key))) throw Error();
    return reply.value;
  });
  tail = pending.catch(() => {}); return pending;
}
globalThis.fetch = async () => { throw Error('Host transport required'); };
try {
  const input = await frame();
  if (Object.keys(input).sort().join(',') !== 'now,repository,repositoryId') throw Error();
  const result = await readPracticeAssessment(input, { request: path => read('transport', path), readLog: path => read('log', path) });
  emit({ type: 'result', result });
} catch { emit({ type: 'result', result: { availability: 'unavailable', reason: 'Practice source read failed or exceeded its bounds. Verify source access and refresh.' } }); }
