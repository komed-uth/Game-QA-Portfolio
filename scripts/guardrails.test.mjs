import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { command } from './command.mjs';
import { replaceFile, readText } from './safe-text.mjs';

async function fixture(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "owner's content "));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}
const node = args => command(process.execPath, args);

test('canonical CLI rejects independent editorial drift and permits an explicit expectation update', async t => {
  const dir = await fixture(t);
  const file = path.join(dir, 'data.ts');
  const source = await readText('src/data.ts');
  const check = () => node(['scripts/check-canonical.mjs', '--definitions', dir]);
  await writeFile(file, source);
  assert.equal(check().status, 0);
  for (const [before, after, field] of [
    ['Professional introduction', 'New introduction', 'title'],
    ['Contact me on LinkedIn', 'New contact link', 'linkLabel'],
    ['opensInNewTab: "↗"', 'opensInNewTab: "external"', 'opensInNewTab'],
    ['"name": "The Collectors"', '"name": "Edited game"', 'name'],
    ['"id": "regulus"', '"id": "unexpected"', 'sections'],
    ['id1599452727', 'id00000', 'destination'],
    ['#55DEDB', '#123456', 'accent'],
    ['Champion QA Engineer', 'Engineer', 'role'],
    ['Unity | PC (Steam)', 'Mac', 'platforms-tools'],
    ['Experience testing games across mobile', 'Testing games across mobile', 'description'],
  ]) {
    assert(source.includes(before), before);
    await writeFile(file, source.replace(before, after));
    const result = check();
    assert.equal(result.status, 1, result.output);
    assert(result.stderr.includes(field), result.stderr);
    assert.match(result.stderr, /expected .*actual/);
  }
  await writeFile(file, source.replace('Professional introduction', 'Updated introduction'));
  await mkdir('.scratch', { recursive: true });
  const local = await mkdtemp(path.resolve('.scratch/approved-'));
  t.after(() => rm(local, { recursive: true, force: true }));
  const cli = path.join(local, 'check.mjs');
  await writeFile(cli, (await readText('scripts/check-canonical.mjs')).replace('./content-validation.mjs', '../../scripts/content-validation.mjs'));
  await writeFile(path.join(local, 'approved-content.mjs'), (await readText('scripts/approved-content.mjs')).replace('Professional introduction', 'Updated introduction'));
  assert.equal(node([cli, '--definitions', dir]).status, 0);
});

test('structured arguments and outcomes survive a real process boundary', async t => {
  const dir = await fixture(t);
  const args = ['--definitions', dir, '--', '"quoted"', 'a & %PATH% | $1', '', '→ ไทย 😀\n\n```md\ntext\n```'];
  assert.deepEqual(JSON.parse(node(['-e', 'console.log(JSON.stringify(process.argv.slice(1)))', '--', ...args]).stdout), args);
  assert.equal(node(['-e', 'process.exit(17)']).status, 17);
  assert.throws(() => command(path.join(dir, 'missing'), []), /ENOENT/);
});

test('literal UTF-8 edits preserve bytes and reject missing, ambiguous, stale or malformed input', async t => {
  const dir = await fixture(t);
  const [file, before, after] = ['source', 'before', 'after'].map(name => path.join(dir, name));
  const edit = () => node(['scripts/safe-text.mjs', '--file', file, '--before', before, '--after', after]);
  const payload = "→ ไทย 😀 $& $1 $` $' {}\n\n```md\ntext\n```";
  await writeFile(after, payload);
  for (const nl of ['\n', '\r\n']) {
    const original = 'prefix' + nl + 'one' + nl + 'two' + nl + 'suffix';
    await writeFile(file, original);
    await writeFile(before, 'one\ntwo');
    assert.equal(edit().status, 0);
    const expected = ['prefix', payload.replaceAll('\n', nl), 'suffix'].join(nl);
    assert.equal(await readText(file), expected);
    assert.equal(edit().status, 1);
    await writeFile(before, 'f');
    assert.equal(edit().status, 1);
    await assert.rejects(replaceFile(file, original, 'bad'), /Stale/);
    await assert.rejects(replaceFile(file, expected, '\ud800'), /Unicode/);
    assert.equal(await readText(file), expected);
  }
  await writeFile(file, Buffer.from([255]));
  assert.equal(edit().status, 1);
  assert.deepEqual(await readFile(file), Buffer.from([255]));
  assert.deepEqual((await readdir(dir)).sort(), ['after', 'before', 'source']);
});

test('public recording keeps complete large logs, statuses and bounded TAP output', async () => {
  for (const [source, status] of [
    ['console.log("TAP version 13"); console.log("# tests 1\\n# pass 1\\n# fail 0")', 'passed'],
    ['console.log("TAP version 13")', 'incomplete'],
    ['process.exit(23)', 'failed'],
  ]) {
    const result = node(['scripts/record-command.mjs', 'example', process.execPath, '-e',
      'console.error("x".repeat(50000));console.log("y".repeat(50000));' + source]);
    const dir = result.stdout.match(/^START example (.*)$/m)[1].trim();
    assert(result.output.length < 2500);
    assert.equal(result.status, status === 'passed' ? 0 : status === 'failed' ? 23 : 1);
    assert.equal(JSON.parse(await readText(path.join(dir, 'summary.json'))).status, status);
    assert((await readText(path.join(dir, 'output.log'))).length >= 100000);
  }
});

test('PR body-file submission preserves blank lines, Markdown fences and Unicode', async () => {
  const { updateBody } = await import('./pr-body.mjs');
  const { readFileSync } = await import('node:fs');
  const original = "Owner's summary → ไทย 😀\n\n```md\ntext\n```";
  let body = original;
  await updateBody(1, value => value + '\n\nUpdated', args => {
    if (args[1] === 'edit') {
      assert.equal(args[3], '--body-file');
      body = readFileSync(args[4], 'utf8');
    }
    return { status: 0, stdout: JSON.stringify({ body }) };
  });
  assert.equal(body, original + '\n\nUpdated');
});

test('focused recovery failure retains browser evidence and preserves an edited source checkout', async t => {
  const { cp, stat } = await import('node:fs/promises');
  const { inputs } = await import('./browser/stable-inputs.mjs');
  const root = await fixture(t);
  for (const name of [...inputs, 'node_modules']) {
    if (name !== 'dist') await cp(name, path.join(root, name), { recursive: true, verbatimSymlinks: true });
  }
  const source = path.join(root, 'src/data.ts');
  const original = await readText(source) + '\n// owner edit\n';
  await writeFile(source, original);
  const stage = path.join(root, 'scripts/check-content-recovery.stage.mjs');
  const scenario = await readText(stage);
  await writeFile(stage, scenario.replace('assert.match(invalidMessage, diagnostic);',
    'await correction.saved; throw new Error("controlled recovery failure");'));
  const result = command(process.execPath, ['scripts/check-content-recovery.mjs'], { cwd: root });
  assert.notEqual(result.status, 0);
  assert.equal(await readText(source), original);
  const records = path.join(root, '.scratch/content-runs');
  const record = path.join(records, (await readdir(records))[0]);
  const summary = JSON.parse(await readText(path.join(record, 'summary.json')));
  assert.equal(summary.status, 'failed', result.output);
  assert.equal(summary.restored, true, result.output);
  const log = await readText(path.join(record, 'output.log'));
  assert.match(log, /Content validation failed/);
  assert.match(log, /controlled recovery failure/);
  const capture = path.join(record, (await readdir(record)).find(name => name.startsWith('check-content-recovery-')));
  assert.match(await readText(path.join(capture, 'failure.json')), /controlled recovery failure/);
  for (const name of ['trace.zip', 'screenshot.png']) assert((await stat(path.join(capture, name))).size > 100);
});

test('independent workspaces reject a second writer and invalidate concurrent owner edits', async t => {
  const { cp, access } = await import('node:fs/promises');
  const { once } = await import('node:events');
  const { setTimeout: delay } = await import('node:timers/promises');
  const { startCommand } = await import('./command.mjs');
  const { inputs } = await import('./browser/stable-inputs.mjs');
  const root = await fixture(t);
  for (const name of [...inputs, 'node_modules']) {
    if (name !== 'dist') await cp(name, path.join(root, name), { recursive: true, verbatimSymlinks: true });
  }
  const entry = 'check-content-recovery';
  await writeFile(path.join(root, 'scripts', entry + '.stage.mjs'), [
    "import { writeFile, access } from 'node:fs/promises';",
    "import { setTimeout as delay } from 'node:timers/promises';",
    "await writeFile('ready', 'yes');",
    "for (let i = 0; i < 600; i++) {",
    "  if (await access('resume').then(() => true, () => false)) break;",
    "  await delay(50);",
    "}",
  ].join('\n'));
  const children = [1, 2].map(() => startCommand(process.execPath, ['scripts/' + entry + '.mjs'], { cwd: root }));
  const outcomes = children.map(child => once(child, 'close'));
  const records = path.join(root, '.scratch/content-runs');
  const deadline = Date.now() + 60000;
  let runs;
  while (Date.now() < deadline) {
    try {
      runs = await Promise.all((await readdir(records)).map(async id => {
        const record = path.join(records, id);
        const { workspace } = JSON.parse(await readText(path.join(record, 'summary.json')));
        await access(path.join(workspace, 'ready'));
        return { workspace, record };
      }));
      if (runs.length === 2) break;
    } catch { /* Wait for both workers to reach the barrier. */ }
    await delay(100);
  }
  assert.equal(runs?.length, 2);
  const [first, second] = runs;
  assert.notEqual(first.workspace, second.workspace);
  const conflict = command(process.execPath, ['scripts/fixture-worker.mjs', entry], {
    cwd: first.workspace, env: { ...process.env, CONTENT_RECORD: first.record },
  });
  assert.notEqual(conflict.status, 0);
  assert.match(conflict.stderr, /Cannot claim.*writer/);
  await writeFile(path.join(first.workspace, 'resume'), '');
  await Promise.race(outcomes);
  const file = path.join(root, 'src/data.ts');
  const edited = await readText(file) + '\n// simultaneous owner change\n';
  await writeFile(file, edited);
  await writeFile(path.join(second.workspace, 'resume'), '');
  await Promise.all(outcomes);
  assert.equal(await readText(file), edited);
  const statuses = await Promise.all(runs.map(async run => JSON.parse(await readText(path.join(run.record, 'summary.json'))).status));
  assert.deepEqual(statuses, ['passed', 'obsolete']);
});
