export function parseEvents(jsonl) {
  return String(jsonl).split(/\r?\n/).filter(line => line.trim()).map((line, index) => {
    let event;
    try { event = JSON.parse(line); } catch { throw new Error(`invalid JSON on line ${index + 1}`); }
    if (!Number.isFinite(event.durationMs) || event.durationMs < 0 || !Number.isInteger(event.status) || event.status < 100 || event.status > 599) throw new Error(`invalid event on line ${index + 1}`);
    return event;
  });
}

export function percentile(values, p) {
  if (!values.length) return null;
  if (p < 0 || p > 1) throw new RangeError('percentile must be between 0 and 1');
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(p * sorted.length) - 1] ?? sorted[0];
}

export function summarize(events) {
  if (!events.length) return { requests: 0, errorRate: null, p95Ms: null };
  const errors = events.filter(event => event.status >= 500).length;
  return { requests: events.length, errorRate: errors / events.length, p95Ms: percentile(events.map(event => event.durationMs), 0.95) };
}

export function releaseDecision(summary, { maxErrorRate = 0.02, maxP95Ms = 500, minRequests = 20 } = {}) {
  const reasons = [];
  if (summary.requests < minRequests) reasons.push(`need at least ${minRequests} requests`);
  if (summary.errorRate !== null && summary.errorRate > maxErrorRate) reasons.push(`error rate ${summary.errorRate.toFixed(3)} exceeds ${maxErrorRate}`);
  if (summary.p95Ms !== null && summary.p95Ms > maxP95Ms) reasons.push(`p95 ${summary.p95Ms}ms exceeds ${maxP95Ms}ms`);
  return { passed: reasons.length === 0, reasons, summary };
}
