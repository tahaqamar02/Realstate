import { readFile } from "node:fs/promises";

const CACHE_EVENT_TYPES = new Set([
  "redis_cache_circuit_open",
  "redis_cache_circuit_trip",
  "redis_cache_hit",
  "redis_cache_lock_acquired",
  "redis_cache_wait_hit",
  "redis_cache_fallback_loader",
]);

function parseArgs(argv) {
  const args = {
    file: "",
    type: "",
    top: 10,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--file") {
      args.file = argv[index + 1] ?? "";
      index += 1;
      continue;
    }

    if (token === "--type") {
      args.type = argv[index + 1] ?? "";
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

function parseCacheEvents(content) {
  const events = [];

  for (const line of content.split(/\r?\n/)) {
    if (!line.trim()) {
      continue;
    }

    try {
      const parsed = JSON.parse(line);

      if (parsed && typeof parsed === "object" && CACHE_EVENT_TYPES.has(String(parsed.type))) {
        events.push(parsed);
      }
    } catch {
      continue;
    }
  }

  return events;
}

function printCounts(events) {
  const byType = new Map();

  for (const event of events) {
    const type = String(event.type ?? "unknown");
    byType.set(type, (byType.get(type) ?? 0) + 1);
  }

  console.log("by_type:");
  for (const [type, count] of [...byType.entries()].sort((left, right) => left[0].localeCompare(right[0]))) {
    console.log(`  ${type}: ${count}`);
  }
}

function printTopCacheKeys(events, top) {
  const byCacheKey = new Map();

  for (const event of events) {
    const cacheKey = typeof event.cacheKey === "string" ? event.cacheKey : "";
    if (!cacheKey) {
      continue;
    }

    byCacheKey.set(cacheKey, (byCacheKey.get(cacheKey) ?? 0) + 1);
  }

  const topKeys = [...byCacheKey.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, top);

  console.log("top_cache_keys:");
  for (const [cacheKey, count] of topKeys) {
    console.log(`  ${cacheKey}: ${count}`);
  }
}

function printContentionSummary(events) {
  const lockAcquired = events.filter((event) => event.type === "redis_cache_lock_acquired").length;
  const waitHit = events.filter((event) => event.type === "redis_cache_wait_hit").length;
  const fallbackLoader = events.filter((event) => event.type === "redis_cache_fallback_loader").length;
  const circuitTrip = events.filter((event) => event.type === "redis_cache_circuit_trip").length;
  const circuitOpen = events.filter((event) => event.type === "redis_cache_circuit_open").length;

  const totalContentionPaths = lockAcquired + waitHit + fallbackLoader;
  const waitHitRate = totalContentionPaths > 0 ? (waitHit / totalContentionPaths) * 100 : 0;
  const fallbackRate = totalContentionPaths > 0 ? (fallbackLoader / totalContentionPaths) * 100 : 0;

  console.log("contention_summary:");
  console.log(`  lock_acquired: ${lockAcquired}`);
  console.log(`  wait_hit: ${waitHit}`);
  console.log(`  fallback_loader: ${fallbackLoader}`);
  console.log(`  wait_hit_rate_percent: ${waitHitRate.toFixed(2)}`);
  console.log(`  fallback_rate_percent: ${fallbackRate.toFixed(2)}`);
  console.log(`  circuit_trip: ${circuitTrip}`);
  console.log(`  circuit_open: ${circuitOpen}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.file) {
    console.error("Usage: node scripts/cache-events.mjs --file <log-file> [--type <event-type>] [--top <n>]");
    process.exit(1);
  }

  if (args.type && !CACHE_EVENT_TYPES.has(args.type)) {
    console.error(`Unknown --type: ${args.type}`);
    process.exit(1);
  }

  const content = await readFile(args.file, "utf8");
  let events = parseCacheEvents(content);

  if (args.type) {
    events = events.filter((event) => String(event.type) === args.type);
  }

  console.log(`events: ${events.length}`);

  if (events.length === 0) {
    console.log("No cache events matched.");
    process.exit(0);
  }

  printCounts(events);
  printTopCacheKeys(events, args.top);
  printContentionSummary(events);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unexpected error");
  process.exit(1);
});
