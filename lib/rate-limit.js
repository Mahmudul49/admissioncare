// In-memory rate limiter (per server instance) — the documented dev fallback.
// For production/serverless, swap for Upstash Redis (@upstash/ratelimit) so the
// limit is shared across instances.
const hits = new Map();

/**
 * @param {string} key
 * @param {number} max     max requests per window
 * @param {number} windowSec
 * @returns {Promise<boolean>} true if allowed
 */
export async function rateLimit(key, max, windowSec) {
  const now = Date.now();
  const rec = hits.get(key);
  if (!rec || now > rec.reset) {
    hits.set(key, { count: 1, reset: now + windowSec * 1000 });
    return true;
  }
  if (rec.count >= max) return false;
  rec.count++;
  return true;
}
