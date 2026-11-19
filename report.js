import { summarize, releaseDecision } from './index.js';

export function byRoute(events) {
  const groups = new Map();
  for (const event of events) {
    const route = event.route ?? '/';
    if (!groups.has(route)) groups.set(route, []);
    groups.get(route).push(event);
  }
  return Object.fromEntries([...groups].sort(([a], [b]) => a.localeCompare(b)).map(([route, rows]) => [route, summarize(rows)]));
}

export function compareBaseline(current, baseline, { maxErrorIncrease = 0.01, maxP95Multiplier = 1.5 } = {}) {
  const reasons = [];
  if (current.requests && baseline.requests) {
    if (current.errorRate - baseline.errorRate > maxErrorIncrease) reasons.push('error rate increased beyond baseline allowance');
    if (baseline.p95Ms > 0 && current.p95Ms > baseline.p95Ms * maxP95Multiplier) reasons.push('p95 latency regressed against baseline');
  }
  return { passed: reasons.length === 0, reasons };
}

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function renderReport(events, { baselineEvents = [], thresholds = {} } = {}) {
  const current = summarize(events);
  const decision = releaseDecision(current, thresholds);
  const comparison = baselineEvents.length ? compareBaseline(current, summarize(baselineEvents)) : null;
  const rows = Object.entries(byRoute(events)).map(([route, data]) =>
    `<tr><td>${escape(route)}</td><td>${data.requests}</td><td>${(data.errorRate * 100).toFixed(2)}%</td><td>${data.p95Ms} ms</td></tr>`).join('');
  const passed = decision.passed && (!comparison || comparison.passed);
  const reasons = [...decision.reasons, ...(comparison?.reasons ?? [])];
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Release Signal</title><style>body{font:16px system-ui;max-width:900px;margin:3rem auto;padding:0 1rem;color:#172033;background:#f8fafc}h1{font-size:2rem}.status{padding:1rem;border-radius:.7rem;background:${passed ? '#dcfce7' : '#fee2e2'};font-weight:700}table{width:100%;border-collapse:collapse;background:white}td,th{padding:.75rem;text-align:left;border-bottom:1px solid #e2e8f0}small{color:#64748b}</style><h1>Release Signal</h1><p class="status">${passed ? 'PASS' : 'HOLD'} · ${current.requests} requests · p95 ${current.p95Ms ?? 'n/a'} ms · ${current.errorRate === null ? 'n/a' : (current.errorRate * 100).toFixed(2) + '%'} server errors</p>${reasons.length ? `<p>${reasons.map(escape).join(' · ')}</p>` : ''}<h2>By route</h2><table><thead><tr><th>Route</th><th>Requests</th><th>Server errors</th><th>p95</th></tr></thead><tbody>${rows}</tbody></table><p><small>Generated from request events.</small></p></html>`;
}
