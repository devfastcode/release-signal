# Release Signal

A command-line release gate that turns JSONL request events into an error rate and p95 latency check. It exits nonzero when there is too little traffic or either threshold is exceeded, so it can be used in a deployment pipeline.

```sh
node cli.js events.jsonl
npm test
```

Each line needs an HTTP `status` and `durationMs`. The default gate requires at least 20 requests, a server error rate no greater than 2%, and p95 latency no greater than 500 ms. Import `releaseDecision` to set different thresholds for a service.

## Baseline and report

Compare a candidate release with a baseline and write an HTML report.

```sh
node cli.js events.jsonl --baseline previous-release.jsonl --html release-report.html
```

The comparison catches an error-rate increase beyond one percentage point or p95 latency more than 1.5 times the baseline. Add a `route` field to events to see per-route metrics. The HTML renderer escapes route names before displaying them.

For continuous event streams, `node trend-cli.js events.jsonl 60` compares the latest 60-minute window with the preceding 60 minutes. The command reports both periods and holds the release when baseline traffic is missing or performance regresses.

Historical commit dates in this repository were reconstructed in 2026 for a portfolio timeline. The repository and implementation were created in 2026.
