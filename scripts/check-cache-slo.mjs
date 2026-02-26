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
    maxFallbackRatePercent: Number(process.env.CACHE_SLO_MAX_FALLBACK_RATE_PERCENT ?? 25),
    maxCircuitTrips: Number(process.env.CACHE_SLO_MAX_CIRCUIT_TRIPS ?? 0),
    minEvents: Number(process.env.CACHE_SLO_MIN_EVENTS ?? 20),
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--file") {
      args.file = argv[index + 1] ?? "";
      index += 1;
      continue;
    }

    if (token === "--max-fallback-rate-percent") {
      args.maxFallbackRatePercent = Number(argv[index + 1] ?? args.maxFallbackRatePercent);
      index += 1;
      continue;
    }

    if (token === "--max-circuit-trips") {
      args.maxCircuitTrips = Number(argv[index + 1] ?? args.maxCircuitTrips);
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

function isFiniteNumber(value) {
  return Number.isFinite(value);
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

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.file) {
    console.error("Usage: node scripts/check-cache-slo.mjs --file <log-file> [--max-fallback-rate-percent <number>] [--max-circuit-trips <number>] [--min-events <number>]");
    process.exit(1);
  }

  if (!isFiniteNumber(args.maxFallbackRatePercent) || args.maxFallbackRatePercent < 0) {
    console.error("Invalid --max-fallback-rate-percent value.");
    process.exit(1);
  }

  if (!isFiniteNumber(args.maxCircuitTrips) || args.maxCircuitTrips < 0) {
    console.error("Invalid --max-circuit-trips value.");
    process.exit(1);
  }

  if (!isFiniteNumber(args.minEvents) || args.minEvents < 0) {
    console.error("Invalid --min-events value.");
    process.exit(1);
  }

  const content = await readFile(args.file, "utf8");
  const events = parseCacheEvents(content);

  if (events.length < args.minEvents) {
    console.log(`Cache SLO check skipped: only ${events.length} cache events (min ${args.minEvents}).`);
    process.exit(0);
  }

  const lockAcquired = events.filter((event) => event.type === "redis_cache_lock_acquired").length;
  const waitHit = events.filter((event) => event.type === "redis_cache_wait_hit").length;
  const fallbackLoader = events.filter((event) => event.type === "redis_cache_fallback_loader").length;
  const circuitTrips = events.filter((event) => event.type === "redis_cache_circuit_trip").length;

  const contentionEvents = lockAcquired + waitHit + fallbackLoader;
  const fallbackRatePercent = contentionEvents > 0
    ? (fallbackLoader / contentionEvents) * 100
    : 0;

  console.log(`cache_events: ${events.length}`);
  console.log(`contention_events: ${contentionEvents}`);
  console.log(`fallback_loader_events: ${fallbackLoader}`);
  console.log(`fallback_rate_percent: ${fallbackRatePercent.toFixed(2)}`);
  console.log(`circuit_trip_events: ${circuitTrips}`);
  console.log(`threshold_fallback_rate_percent: ${args.maxFallbackRatePercent}`);
  console.log(`threshold_circuit_trips: ${args.maxCircuitTrips}`);

  const breaches = [];

  if (fallbackRatePercent > args.maxFallbackRatePercent) {
    breaches.push(`fallback rate ${fallbackRatePercent.toFixed(2)}% exceeds ${args.maxFallbackRatePercent}%`);
  }

  if (circuitTrips > args.maxCircuitTrips) {
    breaches.push(`circuit trips ${circuitTrips} exceed ${args.maxCircuitTrips}`);
  }

  if (breaches.length > 0) {
    console.error(`Cache SLO check failed: ${breaches.join("; ")}`);
    process.exit(1);
  }

  console.log("Cache SLO check passed.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unexpected error");
  process.exit(1);
});
