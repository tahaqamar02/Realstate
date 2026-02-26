type RedisPipelineResult = {
  result?: unknown;
  error?: unknown;
};

type RedisPipelineResponse = {
  result?: RedisPipelineResult[];
};

type RedisCircuitState = {
  consecutiveFailures: number;
  openUntilMs: number;
};

type RedisCacheEventType =
  | "redis_cache_circuit_open"
  | "redis_cache_circuit_trip"
  | "redis_cache_hit"
  | "redis_cache_lock_acquired"
  | "redis_cache_wait_hit"
  | "redis_cache_fallback_loader";

type RedisCacheGlobals = {
  __redisCacheCircuitState?: RedisCircuitState;
};

const globalRedisCache = globalThis as typeof globalThis & RedisCacheGlobals;
const redisCircuitState = globalRedisCache.__redisCacheCircuitState ?? {
  consecutiveFailures: 0,
  openUntilMs: 0,
};

if (!globalRedisCache.__redisCacheCircuitState) {
  globalRedisCache.__redisCacheCircuitState = redisCircuitState;
}

type LockingOptions<T> = {
  cacheKey: string;
  lockKey: string;
  cacheTtlMs: number;
  lockTtlMs?: number;
  waitMs?: number;
  maxWaitAttempts?: number;
  loader: () => Promise<T>;
};

function redisConfig() {
  const redisRestUrl = process.env.CACHE_REDIS_REST_URL || process.env.RATE_LIMIT_REDIS_REST_URL;
  const redisRestToken = process.env.CACHE_REDIS_REST_TOKEN || process.env.RATE_LIMIT_REDIS_REST_TOKEN;

  if (!redisRestUrl || !redisRestToken) {
    return null;
  }

  return {
    url: `${redisRestUrl.replace(/\/$/, "")}/pipeline`,
    token: redisRestToken,
  };
}

function parsePositiveIntEnv(name: string, fallback: number) {
  const rawValue = process.env[name];
  if (!rawValue) {
    return fallback;
  }

  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

const REDIS_CIRCUIT_FAILURE_THRESHOLD = parsePositiveIntEnv(
  "CACHE_REDIS_CIRCUIT_FAILURE_THRESHOLD",
  5,
);
const REDIS_CIRCUIT_OPEN_MS = parsePositiveIntEnv("CACHE_REDIS_CIRCUIT_OPEN_MS", 10_000);
const REDIS_CACHE_LOG_EVENTS = process.env.CACHE_REDIS_LOG_EVENTS === "true";

function logRedisCacheEvent(type: RedisCacheEventType, details: Record<string, unknown> = {}) {
  if (!REDIS_CACHE_LOG_EVENTS || process.env.NODE_ENV === "test") {
    return;
  }

  console.info(
    JSON.stringify({
      type,
      ...details,
    }),
  );
}

function isRedisCircuitOpen(nowMs: number) {
  return redisCircuitState.openUntilMs > nowMs;
}

function markRedisCircuitSuccess() {
  redisCircuitState.consecutiveFailures = 0;
  redisCircuitState.openUntilMs = 0;
}

function markRedisCircuitFailure(nowMs: number) {
  redisCircuitState.consecutiveFailures += 1;

  if (redisCircuitState.consecutiveFailures >= REDIS_CIRCUIT_FAILURE_THRESHOLD) {
    redisCircuitState.openUntilMs = nowMs + REDIS_CIRCUIT_OPEN_MS;
    redisCircuitState.consecutiveFailures = 0;
    logRedisCacheEvent("redis_cache_circuit_trip", {
      circuitOpenMs: REDIS_CIRCUIT_OPEN_MS,
      failureThreshold: REDIS_CIRCUIT_FAILURE_THRESHOLD,
    });
  }
}

async function executeRedisPipeline(commands: unknown[][]) {
  const config = redisConfig();
  if (!config) {
    return null;
  }

  const nowMs = Date.now();
  if (isRedisCircuitOpen(nowMs)) {
    logRedisCacheEvent("redis_cache_circuit_open", {
      openUntilMs: redisCircuitState.openUntilMs,
    });
    return null;
  }

  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      cache: "no-store",
    });

    if (!response.ok) {
      markRedisCircuitFailure(nowMs);
      return null;
    }

    const payload = (await response.json()) as RedisPipelineResponse;
    markRedisCircuitSuccess();
    return payload.result ?? null;
  } catch {
    markRedisCircuitFailure(nowMs);
    return null;
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function calculateWaitWithJitter(baseMs: number, attempt: number) {
  const exponentialMs = baseMs * 2 ** attempt;
  const cappedMs = Math.min(exponentialMs, 500);
  const jitterMs = Math.floor(Math.random() * Math.max(1, Math.floor(cappedMs * 0.35)));
  return cappedMs + jitterMs;
}

function parseRedisNumber(value: unknown, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

export async function getRedisCacheJson<T>(key: string): Promise<T | null> {
  try {
    const result = await executeRedisPipeline([["GET", key]]);
    const rawValue = result?.[0]?.result;

    if (typeof rawValue !== "string") {
      return null;
    }

    return JSON.parse(rawValue) as T;
  } catch {
    return null;
  }
}

export async function setRedisCacheJson<T>(key: string, value: T, ttlMs: number) {
  try {
    await executeRedisPipeline([["SET", key, JSON.stringify(value), "PX", ttlMs]]);
  } catch {
    return;
  }
}

export async function deleteRedisKey(key: string) {
  try {
    await executeRedisPipeline([["DEL", key]]);
  } catch {
    return;
  }
}

async function tryAcquireRedisLock(lockKey: string, lockTtlMs: number) {
  try {
    const result = await executeRedisPipeline([["SET", lockKey, "1", "NX", "PX", lockTtlMs]]);
    return result?.[0]?.result === "OK";
  } catch {
    return false;
  }
}

export async function getOrSetRedisCacheJsonWithLock<T>({
  cacheKey,
  lockKey,
  cacheTtlMs,
  lockTtlMs = 5_000,
  waitMs = 60,
  maxWaitAttempts = 5,
  loader,
}: LockingOptions<T>) {
  const cached = await getRedisCacheJson<T>(cacheKey);
  if (cached) {
    logRedisCacheEvent("redis_cache_hit", { cacheKey });
    return cached;
  }

  const lockAcquired = await tryAcquireRedisLock(lockKey, lockTtlMs);

  if (lockAcquired) {
    logRedisCacheEvent("redis_cache_lock_acquired", { cacheKey, lockKey });
    try {
      const fresh = await loader();
      await setRedisCacheJson(cacheKey, fresh, cacheTtlMs);
      return fresh;
    } finally {
      await deleteRedisKey(lockKey);
    }
  }

  for (let attempt = 0; attempt < maxWaitAttempts; attempt += 1) {
    await sleep(calculateWaitWithJitter(waitMs, attempt));
    const waitCached = await getRedisCacheJson<T>(cacheKey);
    if (waitCached) {
      logRedisCacheEvent("redis_cache_wait_hit", { cacheKey, attempt: attempt + 1 });
      return waitCached;
    }
  }

  logRedisCacheEvent("redis_cache_fallback_loader", { cacheKey, maxWaitAttempts });
  const fresh = await loader();
  await setRedisCacheJson(cacheKey, fresh, cacheTtlMs);
  return fresh;
}

export async function getRedisCacheVersion(key: string) {
  try {
    const result = await executeRedisPipeline([["GET", key]]);
    return parseRedisNumber(result?.[0]?.result, 0);
  } catch {
    return 0;
  }
}

export async function bumpRedisCacheVersion(key: string) {
  try {
    const result = await executeRedisPipeline([["INCR", key]]);
    return parseRedisNumber(result?.[0]?.result, 0);
  } catch {
    return 0;
  }
}
