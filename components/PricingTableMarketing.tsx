import Link from 'next/link'

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    features: [
      'Claim your directory listing and get found by local buyers',
      'Show your contact details, services and up to 3 photos',
      'Display your star rating and review count',
      'Let customers contact you directly',
    ],
  },
  {
    id: 'sales-team',
    name: 'Sales Team',
    price: 49,
    features: [
      'Speed-optimized website upgrade (or single-offer funnel)',
      'One researched local prospect a day, and an outreach email that names their problem and offers the fix',
      'Up to 5 active follow-ups',
      'You see, edit and approve every message before it goes out',
      'Review requests and replies, lead capture and follow-up, run for you',
    ],
  },
  {
    id: 'agentic-growth-engine',
    name: 'Sales Team + Agentic Growth Engine',
    price: 199,
    features: [
      'Everything in Sales Team, built for high-speed scale',
      'Three researched prospects a day, and agents who handle outreach and replies with your approval',
      'Up to 100 active follow-ups',
      'You see, edit and approve every message before it goes out',
      'Review requests and replies, lead capture and follow-up, run for you',
    ],
  },
]

export default function PricingTableMarketing() {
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
            <ul className="my-6 flex-1 space-y-3 border-t border-gray-100 pt-6">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2 text-sm text-smw-dark">
                  <span aria-hidden="true" className="text-green-600">&#10003;</span>
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              prefetch={false}
              href="/contact"
              className="rounded-lg bg-smw-accent px-4 py-3 text-center font-semibold text-white hover:bg-smw-accent-light"
            >
              Claim Your Free Listing
            </Link>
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
