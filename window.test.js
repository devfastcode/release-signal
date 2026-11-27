import test from 'node:test';
import assert from 'node:assert/strict';
import { compareWindows } from './window.js';

test('compares adjacent windows and flags regression', () => {
  const now = Date.parse('2026-12-01T12:00:00Z');
  const events = [];
  for (let i = 0; i < 20; i++) {
    events.push({ at: new Date(now - 90_000).toISOString(), status: 200, durationMs: 100 });
    events.push({ at: new Date(now - 3_690_000).toISOString(), status: 200, durationMs: 30 });
  }
  const result = compareWindows(events, { now, thresholds: { minRequests: 20, maxP95Ms: 500 } });
  assert.equal(result.current.requests, 20);
  assert.equal(result.baseline.requests, 20);
  assert.equal(result.passed, false);
  assert.match(result.reasons[0], /p95/);
});

test('requires a valid time window', () => {
  assert.throws(() => compareWindows([], { windowMs: 0 }), /windowMs/);
});
