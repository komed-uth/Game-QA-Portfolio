import path from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';
import { recordEditing } from './browser/run-browser-check.mjs';
import { repositoryRoot } from './content-validation.mjs';

import { findMissingProjectDependencies, dependencyReadinessMessage } from './project-dependencies.mjs';

const missing = await findMissingProjectDependencies(repositoryRoot);
if (missing.length) throw new Error(dependencyReadinessMessage(repositoryRoot, missing));
const record = process.env.CONTENT_RECORD;
const entry = process.argv[2];
const owner = JSON.parse(await readFile(path.join(record, 'summary.json'), 'utf8'));
if (owner.workspace !== repositoryRoot || owner.entry !== entry || owner.status !== 'running' ||
    path.dirname(repositoryRoot) !== path.join(owner.root, '.scratch')) throw new Error('Invalid fixture ownership');
const lock = path.join(repositoryRoot, '.writer');
await writeFile(lock, JSON.stringify({ pid: process.pid, record }), { flag: 'wx' }).catch(async error => {
  throw new Error('Cannot claim ' + lock + '. Inspect owner before recovery: ' + await readFile(lock, 'utf8'), { cause: error });
});
await recordEditing(entry, record, () => import('./' + entry + '.stage.mjs'));
