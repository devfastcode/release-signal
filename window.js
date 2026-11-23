import { summarize, releaseDecision } from './index.js';
import { compareBaseline } from './report.js';

export function compareWindows(events, { now = Date.now(), windowMs = 3_600_000, thresholds = {} } = {}) {
  if (!Number.isFinite(windowMs) || windowMs < 1) throw new RangeError('windowMs must be positive');
  const recent = events.filter(event => {
    const time = Date.parse(event.at);
    return Number.isFinite(time) && time > now - windowMs && time <= now;
  });
  const previous = events.filter(event => {
    const time = Date.parse(event.at);
    return Number.isFinite(time) && time > now - 2 * windowMs && time <= now - windowMs;
  });
  const current = summarize(recent);
  const baseline = summarize(previous);
  const gate = releaseDecision(current, thresholds);
  const comparison = previous.length ? compareBaseline(current, baseline) : { passed: false, reasons: ['no baseline traffic'] };
  return { passed: gate.passed && comparison.passed, current, baseline, reasons: [...gate.reasons, ...comparison.reasons], windowMs };
}
