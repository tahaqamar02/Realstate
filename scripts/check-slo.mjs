import { readFile } from "node:fs/promises";

function parseArgs(argv) {
  const args = {
    file: "",
    route: "",
    p95Ms: Number(process.env.API_SLO_P95_MS ?? 800),
    max5xxPercent: Number(process.env.API_SLO_5XX_RATE_MAX_PERCENT ?? 1),
    minEvents: Number(process.env.API_SLO_MIN_EVENTS ?? 50),
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--file") {
      args.file = argv[index + 1] ?? "";
      index += 1;
      continue;
    }

    if (token === "--route") {
      args.route = argv[index + 1] ?? "";
      index += 1;
      continue;
    }

    if (token === "--p95-ms") {
      args.p95Ms = Number(argv[index + 1] ?? args.p95Ms);
      index += 1;
      continue;
    }

    if (token === "--max-5xx-percent") {
      args.max5xxPercent = Number(argv[index + 1] ?? args.max5xxPercent);
      index += 1;
      continue;
    }

    if (token === "--min-events") {
      args.minEvents = Number(argv[index + 1] ?? args.minEvents);
      index += 1;
      continue;
    }
  }

  return args;
}

function percentile(values, percentileValue) {
  if (values.length === 0) {
    return 0;
  }

  const sorted = [...values].sort((left, right) => left - right);
  const position = Math.ceil((percentileValue / 100) * sorted.length) - 1;
  const safeIndex = Math.min(Math.max(position, 0), sorted.length - 1);
  return sorted[safeIndex];
}

function parseApiEvents(content) {
  const events = [];

  for (const line of content.split(/\r?\n/)) {
    if (!line.trim()) {
      continue;
    }

    try {
      const parsed = JSON.parse(line);
      if (parsed?.type === "api_request") {
        events.push(parsed);
      }
    } catch {
      continue;
    }
  }

  return events;
}

function isFinitePositiveNumber(value) {
  return Number.isFinite(value) && value > 0;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.file) {
    console.error("Usage: node scripts/check-slo.mjs --file <log-file> [--route <route>] [--p95-ms <number>] [--max-5xx-percent <number>] [--min-events <number>]");
    process.exit(1);
  }

  if (!isFinitePositiveNumber(args.p95Ms) || !Number.isFinite(args.max5xxPercent) || args.max5xxPercent < 0) {
    console.error("Invalid threshold arguments.");
    process.exit(1);
  }

  const content = await readFile(args.file, "utf8");
  let events = parseApiEvents(content);

  if (args.route) {
    events = events.filter((event) => String(event.route) === args.route);
  }

  if (events.length < args.minEvents) {
    console.log(`SLO check skipped: only ${events.length} events (min ${args.minEvents}).`);
    process.exit(0);
  }

  const durations = events
    .map((event) => Number(event.durationMs))
    .filter((duration) => Number.isFinite(duration) && duration >= 0);

  const p95Ms = percentile(durations, 95);
  const count5xx = events.filter((event) => Number(event.status) >= 500).length;
  const rate5xxPercent = (count5xx / events.length) * 100;

  console.log(`events: ${events.length}`);
  console.log(`p95_ms: ${p95Ms}`);
  console.log(`status_5xx_percent: ${rate5xxPercent.toFixed(2)}`);
  console.log(`threshold_p95_ms: ${args.p95Ms}`);
  console.log(`threshold_5xx_percent: ${args.max5xxPercent}`);

  const breaches = [];

  if (p95Ms > args.p95Ms) {
    breaches.push(`p95 latency ${p95Ms}ms exceeds ${args.p95Ms}ms`);
  }

  if (rate5xxPercent > args.max5xxPercent) {
    breaches.push(`5xx rate ${rate5xxPercent.toFixed(2)}% exceeds ${args.max5xxPercent}%`);
  }

  if (breaches.length > 0) {
    console.error(`SLO check failed: ${breaches.join("; ")}`);
    process.exit(1);
  }

  console.log("SLO check passed.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unexpected error");
  process.exit(1);
});
