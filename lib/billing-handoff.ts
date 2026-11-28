import { randomUUID, createHmac } from 'node:crypto';

export type WebsiteIntake = {
  name: string;
  businessName: string;
  email: string;
  website: string;
  tier: 'website' | 'website_receptionist' | 'funnel';
  cycle: 'monthly' | 'annual';
};

/** Same five-minute HS256/base64-secret contract as the directory billing handoff. */
export function signBillingHandoff(intake: WebsiteIntake, vertical: string, secret: string, now = Date.now()): string {
  if (intake.tier === 'funnel') throw new Error('Funnel checkout is held');
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const iat = Math.floor(now / 1000);
  const body = encode({
    vertical,
    // Compatibility field for empire-billing. This is a brand lead ID, NOT a directory row.
    // Always fresh: knowing an email/business cannot authorize a change to an existing purchase.
    // The billing service needs brand-intake support before this can accept live payments.
    listing_slug: `brand-${randomUUID()}`,
    owner_email: intake.email,
    owner_name: intake.name,
    business_name: intake.businessName,
    website_url: intake.website,
    source: 'brand_intake',
    tier: intake.tier,
    cycle: intake.cycle,
    path: intake.cycle === 'monthly' ? 'trial' : 'direct',
    mode: intake.cycle === 'monthly' ? 'trial' : 'direct',
    iss: vertical,
    aud: 'empire-billing',
    iat,
    exp: iat + 300,
  });
  const unsigned = `${encode({ alg: 'HS256' })}.${body}`;
  const signature = createHmac('sha256', Buffer.from(secret, 'base64')).update(unsigned).digest('base64url');
  return `${unsigned}.${signature}`;
}

/** Capture only: no checkout identity, trial, or payment claims. */
export function signStartListHandoff(intake: WebsiteIntake, vertical: string, secret: string, now = Date.now()): string {
  if (intake.tier !== 'funnel') throw new Error('Start list requires Funnel');
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const iat = Math.floor(now / 1000);
  const body = encode({
    iss: vertical,
    aud: 'empire-billing',
    iat,
    exp: iat + 300,
    vertical,
    tier: intake.tier,
    cycle: intake.cycle,
    owner_name: intake.name,
    owner_email: intake.email,
    business_name: intake.businessName,
    ...(intake.website ? { website_url: intake.website } : {}),
  });
  const unsigned = `${encode({ alg: 'HS256' })}.${body}`;
  const signature = createHmac('sha256', Buffer.from(secret, 'base64')).update(unsigned).digest('base64url');
  return `${unsigned}.${signature}`;
}

export function parseWebsiteIntake(body: unknown): WebsiteIntake | null {
  if (!body || typeof body !== 'object') return null;
  const input = body as Record<string, unknown>;
  const field = (key: string, max: number) => typeof input[key] === 'string'
    ? (input[key] as string).trim().slice(0, max + 1) : '';
  const name = field('name', 120);
  const businessName = field('businessName', 200);
  const email = field('email', 254).toLowerCase();
  const website = field('website', 2048);
  if (!name || name.length > 120 || !businessName || businessName.length > 200 ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (website) {
    try {
      const url = new URL(website);
      if (!['http:', 'https:'].includes(url.protocol) || website.length > 2048) return null;
    } catch { return null; }
  }
  if (input.tier !== 'website' && input.tier !== 'website_receptionist' && input.tier !== 'funnel') return null;
  if (input.cycle !== 'monthly' && input.cycle !== 'annual') return null;
  return { name, businessName, email, website, tier: input.tier, cycle: input.cycle };
}
