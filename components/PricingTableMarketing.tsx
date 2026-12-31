'use client'

import { useState } from 'react'

type Cta = { label: string; href: string; newTab?: boolean }
type Plan = { id: string; name: string; price: number; cta: Cta; features: string[]; expandedFeatures?: string[] }

const CLAIM_CTA: Cta = { label: 'Claim Your Free Listing', href: 'https://marketingteaminabox.com/directories' }
const TRIAL_CTA: Cta = {
  label: 'Start Your Seven Day Free Trial',
  href: 'https://go.smartwebsitemanagement.ca/',
  newTab: true,
}

// Canonical directory plan cards (empire-owner lib/pricing-canonical.ts), not the SWM funnel cards.
const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    cta: CLAIM_CTA,
    features: [
      '"Claimed" badge - becomes "Reviews verified" once your Google rating loads',
      'Contact info, hours, services displayed',
      'Up to 3 photos',
      'Star rating + Google review count',
      'Customers call, email or visit you directly (no inquiry form)',
      'Custom description and service area',
    ],
  },
  {
    id: 'sales-team',
    name: 'Sales Team',
    price: 49,
    cta: TRIAL_CTA,
    features: [
      "5 researched prospects per week, delivered every Monday with 5 personalized outreach emails",
      "Review, edit and approve each message before it goes out",
      "A custom website or landing pages for your existing site",
      "Up to 5 active follow-ups at a time",
      "Lead capture, review requests and replies",
    ],
    expandedFeatures: [
      "Outreach every Monday with research on 5 potential customers and a draft for each one",
      "Customer inquiries sent straight to your inbox",
      "AI-powered outreach: auto-follow-ups to new inquiries",
      "Customizable email sequences for your prospects",
      "Monthly performance report delivered to your inbox",
      "Priority listing placement in search results",
      "Dedicated onboarding call to get you set up",
      "Review highlights, a featured badge and a shareable listing link",
      "Team inbox: assign and track leads across your team",
      "A funnel with landing pages, built for you - keep your current website",
    ],
  },
  {
    id: 'agentic-growth-engine',
    name: 'Sales Team + Agentic Workforce',
    price: 199,
    cta: TRIAL_CTA,
    features: [
      "3 researched prospects per day, each with a personalized outreach email",
      "AI agents handle outreach and replies with your approval",
      "Everything in Sales Team, including a website or landing pages",
      "Up to 100 active follow-ups at a time",
      "Lead capture, review requests and replies",
    ],
    expandedFeatures: [
      "Outreach to 3 researched prospects per day, with your approval",
      "Agentic Growth Engine: AI nurtures every lead automatically",
      "Smart re-engagement for cold prospects",
      "Review request automation after job completion",
      "Monthly growth analysis + recommendations call",
      "First listing in category search - guaranteed top placement",
      "All Sales Team features",
      "Custom AI persona trained on your business",
      "Direct integrations: Google Calendar, email, SMS",
    ],
  },
]

export default function PricingTableMarketing() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  return (
    <>
      <section aria-label="Pricing tiers" className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.id}
            data-pricing-card={plan.id}
            className={`flex flex-col rounded-xl bg-white p-7 shadow-sm ${
              plan.id === 'agentic-growth-engine' ? 'border-2 border-smw-accent' : 'border border-gray-200'
            }`}
          >
            <h3 className="text-xl font-bold text-smw-navy lg:min-h-14">{plan.name}</h3>
            <p className="mt-3 text-smw-slate">
              <span className="text-4xl font-bold text-smw-navy">${plan.price}</span>/month
            </p>
            <p className="mt-2 text-sm font-semibold text-smw-dark">
              {plan.price ? '7-day free trial included.' : 'No monthly commitment.'}
            </p>
            <ul id={`${plan.id}-features`} className="mt-6 flex-1 space-y-3 border-t border-gray-100 pt-6">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2 text-sm text-smw-dark">
                  <span aria-hidden="true" className="text-green-600">&#10003;</span>
                  {feature}
                </li>
              ))}
              {/* Always in the served HTML; hidden until the toggle opens them. */}
              {plan.expandedFeatures?.map((feature) => (
                <li
                  key={feature}
                  data-expanded-feature=""
                  className={`${expanded[plan.id] ? 'flex' : 'hidden'} gap-2 text-sm text-smw-dark`}
                >
                  <span aria-hidden="true" className="text-green-600">&#10003;</span>
                  {feature}
                </li>
              ))}
            </ul>
            {plan.expandedFeatures && (
              <button
                type="button"
                aria-expanded={!!expanded[plan.id]}
                aria-controls={`${plan.id}-features`}
                className="mt-3 text-left text-sm font-semibold text-smw-accent"
                onClick={() => setExpanded((e) => ({ ...e, [plan.id]: !e[plan.id] }))}
              >
                {expanded[plan.id] ? 'Hide features' : 'See all features'}
              </button>
            )}
            <a
              href={plan.cta.href}
              target={plan.cta.newTab ? '_blank' : undefined}
              rel={plan.cta.newTab ? 'noopener noreferrer' : undefined}
              className="mt-6 rounded-lg bg-smw-accent px-4 py-3 text-center font-semibold text-white hover:bg-smw-accent-light"
            >
              {plan.cta.label}
            </a>
          </article>
        ))}
      </section>
      <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-gray-600">
        Monthly prices depend on your country. In Canada, pay CA$49 or CA$199 plus HST.
        In the US, pay US$49 or US$199 with no HST. In the UK, pay US$49 or US$199.
        Claim your free listing first, then upgrade from your dashboard. Paid plans start
        with a 7-day free trial. A card is required up front. Outreach starts only with your approval.
      </p>
    </>
  )
}
