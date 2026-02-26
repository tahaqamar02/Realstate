import { readFile } from "node:fs/promises";

function parseArgs(argv) {
  const args = {
    file: "",
    route: "",
    requestId: "",
    status: 0,
    top: 10,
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

    if (token === "--request-id") {
      args.requestId = argv[index + 1] ?? "";
      index += 1;
      continue;
    }

    if (token === "--status") {
      args.status = Number(argv[index + 1] ?? 0);
      index += 1;
      continue;
    }

    if (token === "--top") {
      const parsedTop = Number(argv[index + 1] ?? 10);
      args.top = Number.isFinite(parsedTop) && parsedTop > 0 ? Math.floor(parsedTop) : 10;
      index += 1;
      continue;
    }
  }

  return args;
}

function parseLogEvents(content) {
  const lines = content.split(/\r?\n/).filter(Boolean);
  const events = [];

  for (const line of lines) {
    try {
      const parsed = JSON.parse(line);

      if (parsed && typeof parsed === "object" && parsed.type === "api_request") {
        events.push(parsed);
      }
    } catch {
      continue;
    }
  }

  return events;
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

function printSummary(events, top) {
  const durations = events
    .map((event) => Number(event.durationMs))
    .filter((duration) => Number.isFinite(duration) && duration >= 0);

  const status5xx = events.filter((event) => Number(event.status) >= 500).length;

  console.log(`events: ${events.length}`);
  console.log(`p50_ms: ${percentile(durations, 50)}`);
  console.log(`p95_ms: ${percentile(durations, 95)}`);
  console.log(`p99_ms: ${percentile(durations, 99)}`);
  console.log(`status_5xx: ${status5xx}`);

  const byRoute = new Map();
  for (const event of events) {
    const route = String(event.route ?? "unknown");
    byRoute.set(route, (byRoute.get(route) ?? 0) + 1);
  }

  const topRoutes = [...byRoute.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, top);

  console.log("top_routes:");
  for (const [route, count] of topRoutes) {
    console.log(`  ${route}: ${count}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.file) {
    console.error("Usage: node scripts/log-sample.mjs --file <log-file> [--route <route>] [--request-id <id>] [--status <code>] [--top <n>]");
    process.exit(1);
  }

  const content = await readFile(args.file, "utf8");
  let events = parseLogEvents(content);

  if (args.route) {
    events = events.filter((event) => String(event.route) === args.route);
  }

  if (args.requestId) {
    events = events.filter((event) => String(event.requestId) === args.requestId);
  }

  if (args.status > 0) {
    events = events.filter((event) => Number(event.status) === args.status);
  }

  printSummary(events, args.top);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unexpected error");
  process.exit(1);
});
