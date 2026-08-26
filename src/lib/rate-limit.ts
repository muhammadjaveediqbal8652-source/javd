import "server-only";

/**
 * Simple in-memory sliding-window rate limiter.
 * For multi-instance production deployments, swap the store for Redis —
 * the interface stays the same.
 */

type Bucket = { timestamps: number[] };

const buckets = new Map<string, Bucket>();

const MAX_BUCKETS = 10_000;

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): { ok: boolean; remaining: number } {
  const now = Date.now();

  if (buckets.size > MAX_BUCKETS) buckets.clear();

  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { timestamps: [] };
    buckets.set(key, bucket);
  }

  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= limit) {
    return { ok: false, remaining: 0 };
  }

  bucket.timestamps.push(now);
  return { ok: true, remaining: limit - bucket.timestamps.length };
}

export const RATE_LIMITS = {
  auth: { limit: 10, windowMs: 60_000 },
  register: { limit: 5, windowMs: 60_000 },
  contact: { limit: 5, windowMs: 60_000 },
  checkout: { limit: 10, windowMs: 60_000 },
  upload: { limit: 20, windowMs: 60_000 },
  webhook: { limit: 120, windowMs: 60_000 },
} as const;
