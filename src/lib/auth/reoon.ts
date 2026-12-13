import { get } from 'node:https';
import { createHash } from 'node:crypto';

type Verdict = 'invalid_mailbox' | 'temporary_email' | 'mailbox_full' | null;
const recent = new Map<string, { expires: number; result: Promise<Verdict> }>();

// Reoon requires the key in the query. Avoid Next fetch URL logging and caching.
function lookup(email: string, key: string): Promise<Verdict> {
  const url = new URL('https://emailverifier.reoon.com/api/v1/verify');
  url.search = new URLSearchParams({ email, key, mode: 'power' }).toString();
  return new Promise(resolve => {
    const request = get(url, { signal: AbortSignal.timeout(8000) }, response => {
      if (response.statusCode !== 200) {
        response.resume();
        return resolve(null);
      }
      let text = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { text += chunk; });
      response.on('error', () => resolve(null));
      response.on('end', () => {
        try {
          const data = JSON.parse(text);
          if (data.email?.toLowerCase() !== email) return resolve(null);
          if (data.status === 'disposable' || data.is_disposable) return resolve('temporary_email');
          if (data.status === 'inbox_full') return resolve('mailbox_full');
          if (['invalid', 'disabled', 'spamtrap'].includes(data.status)) return resolve('invalid_mailbox');
          // Unknown and catch-all results still require Supabase email confirmation.
          resolve(null);
        } catch {
          resolve(null);
        }
      });
    });
    request.on('error', () => resolve(null));
  });
}

export function checkMailbox(address: string): Promise<Verdict> {
  const key = process.env.REOON_API_KEY?.trim();
  if (!key) return Promise.resolve(null);
  const email = address.toLowerCase();
  const id = createHash('sha256').update(email).digest('hex');
  const now = Date.now();
  const cached = recent.get(id);
  if (cached && cached.expires > now) return cached.result;
  for (const [hash, entry] of recent) {
    if (entry.expires <= now) recent.delete(hash);
  }
  if (recent.size >= 256) recent.delete(recent.keys().next().value!);
  const result = lookup(email, key).catch(() => null);
  recent.set(id, { expires: now + 300_000, result });
  return result;
}
