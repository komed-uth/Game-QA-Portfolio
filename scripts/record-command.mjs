import { mkdir, mkdtemp, readFile } from 'node:fs/promises';
import { closeSync, openSync } from 'node:fs';
import { once } from 'node:events';
import path from 'node:path';
import { startCommand } from './command.mjs';
import { saveSummary } from './browser/recorded-run.mjs';

const [name, file, ...args] = process.argv.slice(2);
if (!name || !file) throw new Error('Usage: record-command.mjs <label> <executable> [args...]');
const root = path.resolve('.scratch/commands');
await mkdir(root, { recursive: true });
const directory = await mkdtemp(path.join(root, 'run-'));
const log = path.join(directory, 'output.log');
const fd = openSync(log, 'a');
const started = Date.now();
const summary = { name, startedAt: new Date(started).toISOString(), status: 'running' };
const save = () => saveSummary(path.join(directory, 'summary.json'), summary);
save();
console.log('START', name, directory);
let child, interrupted;
function stop() {
  interrupted = true;
  child?.kill();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
try {
  child = startCommand(file, args, { stdio: ['ignore', fd, fd] });
  [summary.exitCode, summary.signal] = await once(child, 'close');
  summary.status = interrupted || summary.signal ? 'interrupted' : summary.exitCode === 0 ? 'passed' : 'failed';
} catch (error) {
  summary.status = 'failed';
  summary.error = error.message;
} finally {
  closeSync(fd);
  process.off('SIGINT', stop);
  process.off('SIGTERM', stop);
}
const output = await readFile(log, 'utf8');
const totals = Object.fromEntries([...output.matchAll(/^# (tests|pass|fail|skipped|cancelled|todo) (\d+)\r?$/gm)]
  .map(([, key, count]) => [key, Number(count)]));
if (/^TAP version /m.test(output)) {
  summary.totals = totals;
  if (summary.status === 'passed') {
    if (totals.fail || totals.cancelled) summary.status = 'failed';
    else if (totals.tests === undefined || totals.pass === undefined || totals.fail === undefined ||
      totals.tests !== totals.pass + (totals.skipped ?? 0) + (totals.todo ?? 0)) summary.status = 'incomplete';
  }
}
summary.durationMs = Date.now() - started;
save();
if (summary.status !== 'passed') {
  const failure = output.search(/^not ok /m);
  console.error(summary.error ?? (failure < 0 ? output.slice(-1500) : output.slice(failure, failure + 1500)));
  process.exitCode = interrupted ? 130 : summary.exitCode || 1;
}
console.log(summary.status, name, summary.durationMs + 'ms', totals, directory);
