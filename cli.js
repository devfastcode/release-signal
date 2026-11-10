import { readFile, writeFile } from 'node:fs/promises';
import { parseEvents, summarize, releaseDecision } from './index.js';
import { compareBaseline, renderReport } from './report.js';

const path = process.argv[2];
if (!path) {
  console.error('Usage: node cli.js events.jsonl');
  process.exitCode = 2;
} else {
  try {
    const events = parseEvents(await readFile(path, 'utf8'));
    const baselineIndex = process.argv.indexOf('--baseline');
    const htmlIndex = process.argv.indexOf('--html');
    const baselineEvents = baselineIndex >= 0 ? parseEvents(await readFile(process.argv[baselineIndex + 1], 'utf8')) : [];
    const decision = releaseDecision(summarize(events));
    const comparison = baselineEvents.length ? compareBaseline(decision.summary, summarize(baselineEvents)) : null;
    if (htmlIndex >= 0) await writeFile(process.argv[htmlIndex + 1], renderReport(events, { baselineEvents }), 'utf8');
    console.log(JSON.stringify({ ...decision, baseline: comparison }, null, 2));
    if (!decision.passed || (comparison && !comparison.passed)) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
