import crypto from 'node:crypto';

interface Bucket {
  timestamps: number[];
}

/**
 * Privacy-preserving in-memory sliding-window rate limiter.
 * Stores only a SHA-256 hash of the caller IP (never raw IPs or resume text).
 * Suitable for single-instance servers; swap for Upstash/Redis on large multi-region deployments.
 */
export class MemoryRateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private lastCleanup = Date.now();

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  private hashKey(identifier: string): string {
    return crypto.createHash('sha256').update(identifier).digest('hex').slice(0, 24);
  }

  private cleanup(now: number): void {
    if (now - this.lastCleanup < this.windowMs) return;
    this.lastCleanup = now;
    const cutoff = now - this.windowMs;
    for (const [key, bucket] of this.buckets.entries()) {
      const kept = bucket.timestamps.filter((t) => t > cutoff);
      if (kept.length === 0) {
        this.buckets.delete(key);
      } else {
        bucket.timestamps = kept;
      }
    }
  }

  check(rawIdentifier: string): { allowed: boolean; retryAfterSec: number } {
    const now = Date.now();
    this.cleanup(now);
    const key = this.hashKey(rawIdentifier || 'anonymous');
    const cutoff = now - this.windowMs;

    const existing = this.buckets.get(key);
    const timestamps = existing ? existing.timestamps.filter((t) => t > cutoff) : [];

    if (timestamps.length >= this.maxRequests) {
      const oldest = timestamps[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      return { allowed: false, retryAfterSec };
    }

    timestamps.push(now);
    this.buckets.set(key, { timestamps });
    return { allowed: true, retryAfterSec: 0 };
  }
}
