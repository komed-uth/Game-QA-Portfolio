import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

export function startCommand(file, args, options = {}) {
  return spawn(file, args, { ...options, shell: false, windowsHide: true });
}

export function command(file, args, options = {}) {
  const result = spawnSync(file, args, {
    maxBuffer: 64 * 1024 * 1024, ...options, encoding: 'utf8', shell: false, windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.signal) throw new Error(file + ' stopped by ' + result.signal);
  result.output = result.stdout + result.stderr;
  return result;
}

// Only fixed package commands use npm. Forward user arguments directly to Node.
export function projectCommand(name, args = []) {
  let result;
  if (name === 'validate:content') {
    result = command(process.execPath, ['scripts/validate-content.mjs', ...args]);
  } else {
    if (!['build', 'dev', 'start'].includes(name)) throw new Error('Unsupported command: ' + name);
    const steps = [['scripts/check-project-dependencies.mjs'], ['scripts/sync-reports.mjs'], ['scripts/validate-content.mjs']];
    if (name === 'build') steps.push(['node_modules/typescript/bin/tsc', '--noEmit']);
    steps.push(['node_modules/vite/bin/vite.js', ...(name === 'build' ? ['build'] : []), ...args]);
    let output = '';
    for (const step of steps) {
      result = command(process.execPath, step);
      output += result.output;
      if (result.status !== 0) break;
    }
    result.output = output;
  }
  if (process.env.CONTENT_LOG) appendFileSync(process.env.CONTENT_LOG, name + ' exit ' + result.status + '\n' + result.output);
  return result;
}
