import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { command } from './command.mjs';
import { readText } from './safe-text.mjs';

// Caller supplies an authorized PR and an independently reviewed edit.
export async function updateBody(pr, transform, run = args => command('gh', args)) {
  const invoke = args => {
    const result = run(args);
    if (result.status !== 0) throw new Error('GitHub command failed: ' + result.stderr);
    return result.stdout;
  };
  const read = () => {
    const { body } = JSON.parse(invoke(['pr', 'view', String(pr), '--json', 'body']));
    if (typeof body !== 'string') throw new TypeError('Expected a string PR body');
    return body;
  };
  const original = read();
  const body = transform(original);
  if (typeof body !== 'string' || !body.isWellFormed()) throw new TypeError('Invalid PR text');
  const dir = await mkdtemp(path.join(os.tmpdir(), 'portfolio-body-'));
  try {
    const file = path.join(dir, 'body.md');
    await writeFile(file, body, { flag: 'wx', mode: 0o600 });
    if (await readText(file) !== body || read() !== original) throw new Error('Stale PR body');
    invoke(['pr', 'edit', String(pr), '--body-file', file]);
    if (read() !== body) throw new Error('Published PR body differs from submitted text');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
