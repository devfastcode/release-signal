import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEvents, percentile, summarize, releaseDecision } from './index.js';

test('reads JSONL and reports line errors', () => {
  assert.equal(parseEvents('{"status":200,"durationMs":10}\n').length, 1);
  assert.throws(() => parseEvents('not json'), /line 1/);
});

test('calculates request metrics and gates a release', () => {
  const events = Array.from({ length: 20 }, (_, i) => ({ status: i === 0 ? 500 : 200, durationMs: i * 10 }));
  const summary = summarize(events);
  assert.equal(summary.errorRate, 0.05);
  assert.equal(summary.p95Ms, 180);
  assert.equal(releaseDecision(summary).passed, false);
  assert.equal(releaseDecision(summary, { maxErrorRate: 0.1 }).passed, true);
  assert.equal(percentile([], 0.95), null);
});
