import { readFile } from 'node:fs/promises';
import { parseEvents } from './index.js';
import { compareWindows } from './window.js';

const [file, minutesText] = process.argv.slice(2);
if (!file || !minutesText) { console.error('Usage: node trend-cli.js events.jsonl window-minutes'); process.exitCode = 2; }
else {
  try {
    const minutes = Number(minutesText);
    const result = compareWindows(parseEvents(await readFile(file, 'utf8')), { windowMs: minutes * 60_000 });
    console.log(JSON.stringify(result, null, 2));
    if (!result.passed) process.exitCode = 1;
  } catch (error) { console.error(error.message); process.exitCode = 2; }
}
