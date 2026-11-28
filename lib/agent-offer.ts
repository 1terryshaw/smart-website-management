// Business Management Team offer on the pricing page: approved card copy (do not reword) + the monthly/annual figures. annual-v1 (CEO ruling 2026-10-03): $1,990/yr (= 10x monthly), founding $1,490/yr locked for life.
// The founding line ("first 10 owners" — no counts, countdowns or timers) is shown ONLY while Stripe's own shared redemption counter (read via swm-agent /api/pricing) says fewer than 10 are taken, per interval. Fail closed: endpoint unreachable => no founding line; list prices never depend on it.
export const START_URL = 'https://aafp-customer-app.vercel.app/?start=1'  // AAFP signup; 7-day trial with card is started in-app
const PRICING_URL = 'https://app.smartwebsitemanagement.ca/api/pricing'
export type AgentPricing = { founding?: { available?: boolean; available_year?: boolean; price_usd?: number; price_year_usd?: number; cap?: number | null; remaining?: number | null } } | null
export async function getAgentPricing(): Promise<AgentPricing> {
  try {
    const r = await fetch(PRICING_URL, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) })
    return r.ok ? ((await r.json()) as AgentPricing) : null
  } catch { return null }
}
export const AGENT = {
  name: 'Business Management Team',
  tagline: 'A full team working on your business, for less than one part-time hire.',
  monthlyUSD: 199, annualUSD: 1990, foundingMonthlyUSD: 149, foundingAnnualUSD: 1490,
  features: [
    'Your inbox, handled. Replies are drafted for you, and you just approve.',
    'Your calendar, managed. Connect Google Calendar and your team works around your schedule.',
    'An engineer on call. New pages and landing pages, built and ready to review.',
    'A researcher and marketer. Market research and social posts done for you.',
    'Always on your plan. Your team follows the goals you set.',
    'Your business stays yours. It\'s private and isolated, and nothing goes out without your OK.',
  ],
  priceNote: '$199/mo after a 7-day free trial, card required.',
  cta: 'Start 7-Day Free Trial',
  ctaNote: 'Card required',
  starts: ['Free listing', 'Leads Plus', 'Website + Funnel + AI Receptionist'],
} as const
