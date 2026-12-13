import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readPracticeAssessment } from '../workspace-tools/practice-assessment.mjs';
import { retainPracticeAssessment } from './practice-store.mjs';

const run = promisify(execFile), values = {}, args = process.argv.slice(2);
for (let index = 0; index < args.length; index += 2) {
  if (!['--repo', '--directory'].includes(args[index]) || !args[index + 1] || values[args[index]]) throw Error('Use --repo owner/repo --directory /private/path');
  values[args[index]] = args[index + 1];
}
const repository = values['--repo'], directory = values['--directory'];
if (!/^[\w.-]+\/[\w.-]+$/.test(repository ?? '') || !directory) throw Error('Use --repo owner/repo --directory /private/path');
let requests = 0;
const signal = AbortSignal.timeout(60000);
async function read(path, log = false) {
  if (++requests > 64 || !(path === 'repos/' + repository || path.startsWith('repos/' + repository + '/')) || /[\r\n]/.test(path)) throw Error('Source request outside collection bounds');
  try {
    const { stdout } = await run('gh', ['api', '--method', 'GET', path], { timeout: 30000, maxBuffer: 1024 * 1024, signal });
    return log ? stdout : JSON.parse(stdout);
  } catch { throw Error('GitHub read unavailable or exceeded its bounds'); }
}
try {
  const identity = await read('repos/' + repository), now = new Date().toISOString();
  if (identity.full_name !== repository || !Number.isSafeInteger(identity.id) || identity.id <= 0) throw Error('Repository identity unavailable');
  const result = await readPracticeAssessment({ repository, repositoryId: identity.id, now }, { request: read, readLog: path => read(path, true) });
  if (result.availability !== 'available' || !result.assessment) throw Error('Current practice assessment unavailable; previous history preserved');
  const retained = await retainPracticeAssessment(directory, result.assessment, new Date().toISOString());
  console.log(JSON.stringify({ repository: identity.full_name, repositoryId: identity.id, file: retained.file, changed: retained.changed, retainedAssessments: retained.value.assessments.length, requests }));
} catch (error) { console.error(error.message); process.exitCode = 1; }
