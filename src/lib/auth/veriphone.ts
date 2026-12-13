import { createHash } from 'node:crypto';
import { isValidPhoneNumber } from 'libphonenumber-js/max';

type Result = 'valid' | 'invalid' | 'local';
const cache = new Map<string, { expires: number; result: Promise<Result> }>();
const attempts = new Map<string, number>();
let resetAt = 0;

async function lookup(phone: string, key: string): Promise<Result> {
  try {
    const url = new URL('https://api.veriphone.io/v3/verify');
    url.searchParams.set('phone', phone);
    const response = await fetch(url, {
      headers: { Authorization: 'Bearer ' + key },
      signal: AbortSignal.timeout(4000),
      cache: 'no-store',
      redirect: 'error',
    });
    if (!response.ok) return 'local';
    const data = await response.json();
    if (data.status !== 'success' || typeof data.phone_valid !== 'boolean') return 'local';
    return data.phone_valid ? 'valid' : 'invalid';
  } catch {
    return 'local';
  }
}

export function checkPhone(phone: unknown, client: string): Result | Promise<Result> {
  if (typeof phone !== 'string' || !/^\+998\d{9}$/.test(phone) || !isValidPhoneNumber(phone)) return 'invalid';
  const key = process.env.VERIPHONE_API_KEY?.trim();
  if (!key) return 'local';
  const id = createHash('sha256').update(phone).digest('hex');
  const now = Date.now();
  const entry = cache.get(id);
  if (entry && entry.expires > now) return entry.result;

  // Limit uncached lookups per server instance. Local validation always runs.
  if (now >= resetAt) {
    attempts.clear();
    resetAt = now + 60000;
  }
  const count = attempts.get(client) ?? 0;
  if (count >= 6 || attempts.size >= 256) return 'local';
  attempts.set(client, count + 1);
  if (cache.size >= 512) cache.delete(cache.keys().next().value!);
  const result = lookup(phone, key);
  cache.set(id, { expires: now + 300000, result });
  return result;
}
