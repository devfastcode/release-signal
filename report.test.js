import test from 'node:test';
import assert from 'node:assert/strict';
import { byRoute, compareBaseline, renderReport } from './report.js';

test('groups routes and detects a latency regression', () => {
  const events = [{ route: '/a', status: 200, durationMs: 200 }, { route: '/b', status: 500, durationMs: 400 }];
  assert.equal(byRoute(events)['/b'].errorRate, 1);
  assert.equal(compareBaseline({ requests: 2, errorRate: 0, p95Ms: 400 }, { requests: 2, errorRate: 0, p95Ms: 100 }).passed, false);
});

test('HTML report escapes route names', () => {
  const html = renderReport([{ route: '<script>', status: 200, durationMs: 10 }], { thresholds: { minRequests: 1 } });
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /PASS/);
});
