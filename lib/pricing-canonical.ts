// pricing-version: 2026-05-17-reviews-plus-canonical
// CANONICAL PRICING — single source of truth
// All directory pricing pages, UpgradeModal, and Stripe checkout flows import from here.
// DO NOT hardcode prices, tier names, or feature lists elsewhere.

export type TierId = 'verified' | 'reviews_plus' | 'website_basic' | 'funnel' | 'website';

export interface CTA {
  label: string;
  /**
   * - 'trial' → Leads Plus 30-day trial
   * - 'intake' → brand Website intake, then signed path=trial monthly / direct annual (monthly 14 days; annual no trial)
   * - 'direct' → Stripe Checkout with no trial
   * - 'free' → no Stripe; activates free tier on claim
   * - 'preview' → no Stripe; requests a free website preview (owner login required)
   */
  mode: 'trial' | 'direct' | 'free' | 'preview' | 'intake';
}

export interface Tier {
  id: TierId;
  name: string;
  subtitle: string;
  priceMonthlyUSD: number;
  priceAnnualUSD: number;
  stripeProductId: string | null;
  stripePriceMonthlyId: string | null;
  stripePriceAnnualId: string | null;
  /** 5-6 bullets shown on the pricing card */
  visibleFeatures: string[];
  /** Additional features behind a "See all features" expand */
  expandedFeatures: string[];
  /** Primary CTA */
  cta: CTA;
  /** Secondary CTA (optional, for trial + direct purchase pattern) */
  secondaryCta?: CTA;
  /** Cycle-specific Website copy; annual is one payment without a trial. */
  annualCta?: CTA;
  annualFootnote?: string;
  /** Visually anchored on the card grid */
  anchored: boolean;
  /** Price is monthly only — no annual price; the annual toggle does not apply. */
  monthlyOnly?: boolean;
  /** Small print under the CTA. */
  footnote?: string;
  /** Service tier: Website $49 vs Website + Funnel + AI Receptionist $99. */
  billingTier?: 'website' | 'website_receptionist' | 'funnel';
}

export const WEBSITE_TRIAL_FOOTNOTE =
  'Free preview first — 14-day free trial, card required, no charge until day 14. Approve your preview and it goes live the same day. No contract. Cancel anytime.';

export const WEBSITE_ANNUAL_FOOTNOTE =
  'One payment — no trial. Free preview first: approve it and it goes live the same day. No contract. Cancel anytime.';

export const FUNNEL_STAGED_COPY =
  'Already have a website you like? We build the funnel that feeds it. Join the start list today — no card taken and nothing charged until we confirm your start; when checkout opens it runs on the same terms: 14-day free trial, card required, live on approval.';

export const TIERS: Record<TierId, Tier> = {
  // leads-plus-fleet-fan-v1 (card spec, CEO R9): the Free card carries NO inquiry form — customers contact
  // the business directly. Free and unclaimed listings never get a form.
  verified: {
    id: 'verified',
    name: 'Free',
    subtitle: 'Free forever — no credit card',
    priceMonthlyUSD: 0,
    priceAnnualUSD: 0,
    stripeProductId: null,
    stripePriceMonthlyId: null,
    stripePriceAnnualId: null,
    visibleFeatures: [
      'Reviews Verified badge once claimed and Google profile linked',
      'Contact info, hours, services displayed',
      'Up to 3 photos',
      'Star rating + Google review count',
      'Customers call, email or visit you directly (no inquiry form)',
      'Custom description and service area',
    ],
    expandedFeatures: [],
    cta: { label: 'Claim Your Free Listing', mode: 'free' },
    anchored: false,
  },
  // R11 GO (leads-plus-canary-v1, CEO 2026-10-09): every surface that started a NEW $9 Reviews Plus checkout now
  // offers Leads Plus $19 USD/mo instead (id stays 'reviews_plus' — the listing tier slug Leads Plus is stored as;
  // /api/billing-redirect turns a new reviews_plus checkout into the leads_plus handoff). Same 30-day trial and
  // "Skip trial, pay now" as Reviews Plus. Annual is $190 (10x monthly). Existing $9 subs are untouched.
  reviews_plus: {
    id: 'reviews_plus',
    name: 'Leads Plus',
    subtitle: 'Most pros start here. Leads Plus included.',
    priceMonthlyUSD: 19,
    priceAnnualUSD: 190,
    stripeProductId: 'prod_VPQ7Uzaq6ShYBv',
    stripePriceMonthlyId: 'price_1UObHCB4nhVx1nmU7yb9XJkY',
    stripePriceAnnualId: null,
    visibleFeatures: [
      'Customers send you inquiries straight from your listing page',
      'Every inquiry emailed to you instantly — reply from your inbox',
      'Your page content drafted from your listing — you approve every word',
      'Leads Plus included: top Google reviews + "Featured" badge',
      'Up to 10 photos + hero cover image',
      'Leads inbox + button-tap counts in your dashboard',
    ],
    expandedFeatures: [
      'All Free features',
      'Share link, QR code and ready-made bio / email-signature snippets',
      'Free guides to route inquiries to your phone, staff or a spreadsheet',
    ],
    // S176 / t1540u: restore the pre-S169 Leads Plus CTA (30-day trial + skip-trial direct).
    // Stripe product and price IDs unchanged. $199 7-day trial / fair-use are unchanged.
    cta: { label: 'Start 30-Day Free Trial', mode: 'trial' },
    secondaryCta: { label: 'Skip trial, pay now — $19/mo', mode: 'direct' },
    anchored: true,
  },
  // Website intake precedes the billing trial path on both Website cards.
  website_basic: {
    id: 'website_basic',
    name: 'Website',
    subtitle: 'Free preview first',
    priceMonthlyUSD: 49,
    priceAnnualUSD: 490,
    stripeProductId: 'prod_UVCwbO2cUAURCF',
    stripePriceMonthlyId: 'price_1TjfMNB4nhVx1nmUtSlsXNFW',
    stripePriceAnnualId: null,
    visibleFeatures: [
      'Everything in Leads Plus, plus:',
      'Your own website, built for your business',
      'Mobile-friendly, fast, click-to-call',
      'Approve your preview and it goes live the same day',
    ],
    expandedFeatures: [],
    cta: { label: 'Start 14-Day Free Trial', mode: 'intake' },
    annualCta: { label: 'Get Website — $490/yr', mode: 'intake' },
    billingTier: 'website',
    footnote: WEBSITE_TRIAL_FOOTNOTE,
    annualFootnote: WEBSITE_ANNUAL_FOOTNOTE,
    anchored: false,
  },
  funnel: {
    id: 'funnel',
    name: 'Funnel',
    subtitle: FUNNEL_STAGED_COPY,
    priceMonthlyUSD: 49,
    priceAnnualUSD: 490,
    stripeProductId: null,
    stripePriceMonthlyId: null,
    stripePriceAnnualId: null,
    visibleFeatures: [
      'Landing pages built to convert your best offer',
      'Lead capture with instant email notification to you',
      'Plugs into the website you already have',
      'Leads inbox with tap counts',
    ],
    expandedFeatures: [],
    cta: { label: 'Join the Funnel Start List', mode: 'intake' },
    annualCta: { label: 'Get the Funnel — $490/yr', mode: 'intake' },
    billingTier: 'funnel',
    anchored: false,
  },
  website: {
    id: 'website',
    name: 'Website + Funnel + AI Receptionist',
    subtitle: 'The upgrade — your website, funnel and AI receptionist',
    priceMonthlyUSD: 99,
    priceAnnualUSD: 990,
    stripeProductId: 'prod_VMZoJGkrEewful',
    stripePriceMonthlyId: 'price_1ULqfAB4nhVx1nmU1g2yvHjs',
    stripePriceAnnualId: 'price_1UMVBvB4nhVx1nmUr3yDlPtU',
    visibleFeatures: [
      'Everything in Website, plus:',
      'Funnel landing pages + lead capture included',
      'Custom website built for your business, on your domain',
      'AI chat receptionist that answers visitors and emails you leads',
      'Mobile-friendly, fast, click-to-call',
      'Set up for Google in your city + service',
      'Small edits included every month',
    ],
    expandedFeatures: [],
    cta: { label: 'Start 14-Day Free Trial', mode: 'intake' },
    annualCta: { label: 'Get Website + Funnel + AI Receptionist — $990/yr', mode: 'intake' },
    billingTier: 'website_receptionist',
    footnote: WEBSITE_TRIAL_FOOTNOTE,
    annualFootnote: WEBSITE_ANNUAL_FOOTNOTE,
    anchored: false,
  },
};

/** Select the reference directory's cycle-aware card copy. */
export function ctaForCycle(tier: Tier, yearly: boolean): CTA {
  return yearly && tier.annualCta ? tier.annualCta : tier.cta;
}

export function footnoteForCycle(tier: Tier, yearly: boolean): string | undefined {
  return yearly && tier.annualFootnote ? tier.annualFootnote : tier.footnote;
}

/** Trial config — single source of truth */
export const TRIAL = {
  days: 30,
  /** Single notification day relative to trial end (one day before billing) */
  notifyDaysBeforeEnd: 1,
} as const;

/** Ordered tier list for rendering the card grid (left → right). */
export const TIER_ORDER: TierId[] = ['verified', 'reviews_plus', 'website_basic', 'funnel', 'website'];

/**
 * Legacy Growth price IDs — the Growth tier was removed per #596 (2026-06-18).
 * Resolve them explicitly to undefined so any stale handoff token degrades
 * gracefully. empire-billing's reverse map is the primary handler; this is a
 * layered defense.
 */
const LEGACY_GROWTH_PRICE_IDS: ReadonlySet<string> = new Set([
  'price_1TWCWiB4nhVx1nmUcfLKGTtR',
  'price_1TWCWjB4nhVx1nmUyZB92HW8',
]);

/** Look up a tier by a Stripe price ID (monthly or annual). */
export function getTierByPriceId(priceId: string): Tier | undefined {
  if (LEGACY_GROWTH_PRICE_IDS.has(priceId)) return undefined;
  return Object.values(TIERS).find(
    (t) => t.stripePriceMonthlyId === priceId || t.stripePriceAnnualId === priceId,
  );
}
