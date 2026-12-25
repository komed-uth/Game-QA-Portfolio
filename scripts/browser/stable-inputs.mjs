import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

export const inputs = ['src', 'scripts', 'public', 'dist', 'Performance-Testing-Mobile', 'index.html',
  'package.json', 'package-lock.json', 'tsconfig.json', 'vite.config.ts', '.gitattributes'];

export async function snapshot(root, paths = inputs) {
  const files = new Map();
  async function visit(relative) {
    const absolute = path.join(root, relative);
    try {
      const publication = relative === 'dist' || relative.startsWith('dist' + path.sep);
      if (relative === 'dist' && !(await lstat(absolute)).isDirectory()) {
        throw new Error('Unsupported publication entry: dist must be a real directory');
      }
      const entries = await readdir(absolute, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() || entry.isFile()) await visit(path.join(relative, entry.name));
        else if (publication) throw new Error('Unsupported publication entry: ' + path.join(relative, entry.name));
      }
    } catch (error) {
      if (error.code === 'ENOENT') return;
      if (error.code !== 'ENOTDIR') throw error;
      try {
        const content = await readFile(absolute);
        files.set(relative.split(path.sep).join('/'), createHash('sha256').update(content).digest('hex'));
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
  }
  for (const input of paths) await visit(input);
  return files;
}

export async function inputFingerprint(root = process.cwd()) {
  const files = await snapshot(root);
  return fingerprint(files);
}

function fingerprint(files) {
  return createHash('sha256').update(JSON.stringify([...files].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0))).digest('hex');
}

export async function withStableInputs(run, root = process.cwd()) {
  const before = await snapshot(root);
  const initialFingerprint = fingerprint(before);
  async function validateInputs(failure) {
    const after = await snapshot(root);
    const changed = [...new Set([...before.keys(), ...after.keys()])]
      .filter(file => before.get(file) !== after.get(file)).sort();
    if (changed.length) {
      const error = new Error('OBSOLETE: validation inputs changed during this run. Rebuild and rerun.\nChanged inputs:\n' +
        changed.map(file => `- ${file}`).join('\n'), { cause: failure });
      error.name = 'ObsoleteInputError';
      throw error;
    }
  }
  let failure;
  let failed = false;
  try { await run(validateInputs, { fingerprint: initialFingerprint }); } catch (error) { failed = true; failure = error; }
  if (failure?.name === 'ObsoleteInputError') throw failure;
  await validateInputs(failure);
  if (failed) throw failure;
}
