import { isDeepStrictEqual } from 'node:util';
import assert from 'node:assert/strict';
import { selectSuite } from './browser/check-suites.mjs';

export function latestEvidence(candidates, timestamp = item => item.startedAt) {
  const entries = candidates.map(item => {
    const value = timestamp(item);
    const time = typeof value === 'string' ? Date.parse(value) : NaN;
    assert.ok(Number.isFinite(time), 'Evidence timestamp is missing or malformed');
    return { item, time };
  });
  entries.sort((a, b) => b.time - a.time);
  assert.ok(entries.length && entries[0].time !== entries[1]?.time, 'Latest evidence must be unambiguous');
  return entries[0].item;
}

// Shared evidence contract; callers retain commit, PR/run and current-input guards.
export function validateCompleteBrowserSummary(summary) {
  const suite = selectSuite([]);
  const checks = suite.checks.map(check => check.name);
  if (summary.suite !== suite.label || !isDeepStrictEqual(summary.selectedChecks, checks)) {
    throw Object.assign(new Error('Evidence must select the complete suite'), { code: 'ERR_BROWSER_SUITE' });
  }
  if (summary.preview !== 'local') {
    throw Object.assign(new Error('Evidence must use the owned production preview'), { code: 'ERR_BROWSER_PREVIEW' });
  }
  assert.equal(summary.status, 'passed', 'Latest complete suite must have passed');
  assert.equal(summary.exitCode, 0, 'Browser process must exit successfully');
  assert.equal(summary.trackedChanges, false, 'Evidence must identify a clean checkout');
  assert.ok(Date.parse(summary.endedAt) >= Date.parse(summary.startedAt), 'Evidence must be terminal');
  const results = Array.isArray(summary.checks) ? summary.checks.map(check => [check?.name, check?.status]) : null;
  assert.deepEqual(results, checks.map(name => [name, 'passed']), 'Every selected check must pass');
  assert.match(summary.inputFingerprint ?? '', /^[a-f0-9]{64}$/, 'Evidence fingerprint is required');
}
