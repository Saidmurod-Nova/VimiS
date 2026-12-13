import { checkMailbox } from './reoon';
import { Resolver } from 'node:dns/promises';
import { checkPhone } from './veriphone';
import domains from 'disposable-email-domains/index.json';
import { z } from 'zod';

const disposable = new Set(domains);
const emailSchema = z.string().max(254).email();
const resolver = new Resolver({ timeout: 1500, tries: 2 });

async function acceptsMail(domain: string) {
  try {
    const records = await resolver.resolveMx(domain);
    return records.some(({ exchange }) => exchange && exchange !== '.');
  } catch (error) {
    // A DNS timeout is inconclusive. Supabase still requires email confirmation.
    return !['ENOTFOUND', 'ENODATA'].includes((error as NodeJS.ErrnoException).code ?? '');
  }
}

export async function registrationError(email: unknown, phone: unknown, client: string) {
  const result = emailSchema.safeParse(email);
  if (!result.success) return 'email_address_invalid';
  const [local, domain] = result.data.toLowerCase().split('@');
  if (Buffer.byteLength(local) > 64) return 'email_address_invalid';
  if (domain === 'gmail.com' && local.split('+')[0].replaceAll('.', '').length > 30) {
    return 'email_address_invalid';
  }
  const parts = domain.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    if (disposable.has(parts.slice(i).join('.'))) return 'temporary_email';
  }
  if (await checkPhone(phone, client) === 'invalid') return 'invalid_uz_phone';
  if (!(await acceptsMail(domain))) return 'missing_mail_domain';
  return checkMailbox(result.data);
}
