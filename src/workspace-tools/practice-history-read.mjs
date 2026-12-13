// Tokenless, GET-free reaggregation of a bounded retained projection.
import { validatePracticeHistory, maximumHistoryBytes } from './reporting/practice-history.mjs';
import { TextDecoder } from 'node:util';
let bytes = Buffer.alloc(0);
const emit = result => process.stdout.write(JSON.stringify({ type: 'result', result }) + '\n');
globalThis.fetch = async () => { throw Error('No source transport in historical reader'); };
try {
  for await (const chunk of process.stdin) {
    bytes = Buffer.concat([bytes, chunk]);
    if (bytes.length > maximumHistoryBytes + 4096) throw Error();
    if (bytes.includes(10)) break;
  }
  if (bytes.at(-1) !== 10 || bytes.subarray(0, -1).includes(10)) throw Error();
  const input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  if (Object.keys(input).sort().join(',') !== 'month,repository,snapshot') throw Error();
  emit({ availability: 'available', history: validatePracticeHistory(input.snapshot, input.repository, input.month) });
} catch { emit({ availability: 'unavailable', reason: 'Retained practice history is invalid, incompatible or outside its bounds.' }); }
