import { readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';

export async function readText(file) {
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await readFile(file));
}

export async function replaceFile(file, original, content) {
  if (!content.isWellFormed()) throw new Error('Invalid Unicode in ' + file);
  const temp = file + '.' + randomUUID() + '.tmp';
  const { mode } = await stat(file);
  try {
    await writeFile(temp, content, { flag: 'wx', mode });
    if (await readText(temp) !== content) throw new Error('Write verification failed: ' + file);
    if (await readText(file) !== original) throw new Error('Stale source: ' + file);
    await rename(temp, file);
  } finally {
    await rm(temp, { force: true });
  }
}

export async function replaceLiteral(file, before, after, original = undefined) {
  original ??= await readText(file);
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const normalize = value => value.replace(/\r?\n/g, newline);
  const needle = normalize(before);
  const offset = original.indexOf(needle);
  if (!needle || offset < 0 || original.lastIndexOf(needle) !== offset) {
    throw new Error(file + ': expected exactly one match for ' + JSON.stringify(needle.slice(0, 100)));
  }
  const result = original.slice(0, offset) + normalize(after) + original.slice(offset + needle.length);
  await replaceFile(file, original, result);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({ options: { file: { type: 'string' }, before: { type: 'string' }, after: { type: 'string' } } });
  await replaceLiteral(values.file, await readText(values.before), await readText(values.after));
}
