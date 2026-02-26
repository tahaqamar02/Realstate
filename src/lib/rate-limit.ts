import { type NextResponse } from "next/server";

import { errorResponse } from "@/lib/api-response";

type Bucket = {
  count: number;
  resetAt: number;
};

type RateLimitStore = Map<string, Bucket>;

type GlobalRateLimit = {
  __rateLimitStore?: RateLimitStore;
};

const globalRateLimit = globalThis as typeof globalThis & GlobalRateLimit;
const rateLimitStore = globalRateLimit.__rateLimitStore ?? new Map<string, Bucket>();
const redisRestUrl = process.env.RATE_LIMIT_REDIS_REST_URL;
const redisRestToken = process.env.RATE_LIMIT_REDIS_REST_TOKEN;

if (!globalRateLimit.__rateLimitStore) {
  globalRateLimit.__rateLimitStore = rateLimitStore;
}

export type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
};

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  return "unknown";
}

function attachRateHeaders(
  response: NextResponse,
  options: RateLimitOptions,
  remaining: number,
  resetAt: number,
  retryAfterSeconds?: number,
) {
  response.headers.set("X-RateLimit-Limit", String(options.limit));
  response.headers.set("X-RateLimit-Remaining", String(Math.max(remaining, 0)));
  response.headers.set("X-RateLimit-Reset", String(Math.floor(resetAt / 1000)));

  if (retryAfterSeconds !== undefined) {
    response.headers.set("Retry-After", String(Math.max(retryAfterSeconds, 1)));
  }

  return response;
}

function pruneExpiredBuckets(now: number) {
  for (const [key, bucket] of rateLimitStore) {
    if (bucket.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }
}

function hasRedisRateLimitConfig() {
  return Boolean(redisRestUrl && redisRestToken);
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

async function incrementRedisWindow(bucketKey: string, windowMs: number) {
  if (!redisRestUrl || !redisRestToken) {
    throw new Error("Missing Redis configuration.");
  }

  const endpoint = `${redisRestUrl.replace(/\/$/, "")}/pipeline`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${redisRestToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", bucketKey],
      ["PEXPIRE", bucketKey, windowMs, "NX"],
      ["PTTL", bucketKey],
    ]),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Redis rate limit failed with status ${response.status}`);
  }

  const payload = (await response.json()) as {
    result?: Array<{ result?: unknown; error?: unknown }>;
  };

  const count = parseRedisNumber(payload.result?.[0]?.result);
  const ttlMs = parseRedisNumber(payload.result?.[2]?.result, windowMs);

  return {
    count,
    ttlMs: ttlMs > 0 ? ttlMs : windowMs,
  };
}

async function enforceRateLimitWithRedis(now: number, options: RateLimitOptions, ip: string) {
  const windowId = Math.floor(now / options.windowMs);
  const bucketKey = `${options.key}:${ip}:${windowId}`;
  const { count, ttlMs } = await incrementRedisWindow(bucketKey, options.windowMs);
  const remaining = options.limit - count;
  const resetAt = now + ttlMs;

  if (count > options.limit) {
    const retryAfterSeconds = Math.ceil(ttlMs / 1000);
    const response = errorResponse("Too many requests. Please try again shortly.", 429, {
      retryAfterSeconds,
    });

    return attachRateHeaders(response, options, remaining, resetAt, retryAfterSeconds);
  }

  return null;
}

function enforceRateLimitInMemory(now: number, options: RateLimitOptions, ip: string) {
  if (rateLimitStore.size > 5000) {
    pruneExpiredBuckets(now);
  }

  const bucketKey = `${options.key}:${ip}`;
  const currentBucket = rateLimitStore.get(bucketKey);

  if (!currentBucket || currentBucket.resetAt <= now) {
    const resetAt = now + options.windowMs;
    rateLimitStore.set(bucketKey, { count: 1, resetAt });
    return null;
  }

  currentBucket.count += 1;
  rateLimitStore.set(bucketKey, currentBucket);

  const remaining = options.limit - currentBucket.count;

  if (currentBucket.count > options.limit) {
    const retryAfterSeconds = Math.ceil((currentBucket.resetAt - now) / 1000);
    const response = errorResponse("Too many requests. Please try again shortly.", 429, {
      retryAfterSeconds,
    });

    return attachRateHeaders(
      response,
      options,
      remaining,
      currentBucket.resetAt,
      retryAfterSeconds,
    );
  }

  return null;
}

export async function enforceRateLimit(request: Request, options: RateLimitOptions) {
  const now = Date.now();
  const ip = getClientIp(request);

  if (hasRedisRateLimitConfig()) {
    try {
      return await enforceRateLimitWithRedis(now, options, ip);
    } catch {
      return enforceRateLimitInMemory(now, options, ip);
    }
  }

  return enforceRateLimitInMemory(now, options, ip);
}
