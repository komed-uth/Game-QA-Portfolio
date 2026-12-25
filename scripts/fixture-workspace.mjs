import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { openSync, closeSync } from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { saveSummary } from './browser/recorded-run.mjs';
import { once } from 'node:events';
import { withStableInputs, inputs, snapshot } from './browser/stable-inputs.mjs';
import { startCommand } from './command.mjs';

export async function runFixture(entry) {
  const root = path.resolve(import.meta.dirname, '..');
  const scratch = path.join(root, '.scratch');
  const records = path.join(scratch, 'content-runs');
  await mkdir(records, { recursive: true });
  const record = await mkdtemp(path.join(records, 'run-'));
  const workspace = await mkdtemp(path.join(scratch, 'fixture-'));
  const log = path.join(record, 'output.log');
  const summary = { entry, workspace, root, status: 'running', started: Date.now() };
  const save = () => saveSummary(path.join(record, 'summary.json'), summary);
  console.log('START fixture', entry, record);
  await save();
  let child, interrupted;
  const stop = () => {
    interrupted = true;
    if (!child?.pid || child.exitCode !== null) return;
    if (process.platform === 'win32') {
      startCommand('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
        .on('error', () => child.kill());
    } else {
      try { process.kill(-child.pid, 'SIGTERM'); } catch { child.kill(); }
    }
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  try {
    await withStableInputs(async (validate, { fingerprint }) => {
      summary.fingerprint = fingerprint;
      for (const name of [...inputs, 'node_modules']) {
        if (name === 'dist') continue;
        if (interrupted) throw new Error('Interrupted capture');
        await cp(path.join(root, name), path.join(workspace, name), { recursive: true, verbatimSymlinks: true });
      }
      const sources = inputs.filter(name => name !== 'dist');
      if (!isDeepStrictEqual(await snapshot(root, sources), await snapshot(workspace, sources))) {
        throw new Error('OBSOLETE: fixture differs from source');
      }
      await validate();
      const original = await readFile(path.join(root, 'src/data.ts'));
      const target = path.join(workspace, 'src/data.ts');
      if (!original.equals(await readFile(target))) throw new Error('OBSOLETE: inconsistent content capture');
      await writeFile(path.join(workspace, 'original.ts'), original);
      save();
      const fd = openSync(log, 'a');
      try {
        if (interrupted) throw new Error('Interrupted startup');
        child = startCommand(process.execPath, ['scripts/fixture-worker.mjs', entry], {
          cwd: workspace, detached: process.platform !== 'win32', stdio: ['ignore', fd, fd],
          env: { ...process.env, CONTENT_RECORD: record, CONTENT_LOG: log },
        });
        const [code, signal] = await once(child, 'close');
        summary.code = code;
        summary.signal = signal;
        summary.restored = original.equals(await readFile(target));
        if (code !== 0 || interrupted || !summary.restored) {
          throw new Error('Fixture failed: ' + (signal ?? code) + ', restored=' + summary.restored);
        }
      } finally {
        closeSync(fd);
      }
    }, root);
    await rm(workspace, { recursive: true, maxRetries: 3 });
    if (interrupted) throw new Error('Interrupted cleanup');
    summary.status = 'passed';
  } catch (error) {
    summary.status = interrupted ? 'interrupted' : error.message.includes('OBSOLETE') ? 'obsolete' : 'failed';
    summary.error = error.message;
    console.error(error.message, (await readFile(log, 'utf8').catch(() => '')).slice(-1800));
    console.error('Inspect retained fixture after confirming its worker has stopped:', workspace);
    process.exitCode = summary.code || 1;
  } finally {
    process.off('SIGINT', stop);
    process.off('SIGTERM', stop);
    summary.durationMs = Date.now() - summary.started;
    await save();
    console.log(summary.status, entry, summary.durationMs + 'ms', record);
  }
}
