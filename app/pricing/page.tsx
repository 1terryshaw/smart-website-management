import type { Metadata } from 'next'
import PricingTableMarketing from '@/components/PricingTableMarketing'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Pricing - Smart Website Management',
  description: 'Claim your free listing. Upgrade from your dashboard to Sales Team for $49/month or Sales Team + Agentic Growth Engine for $199/month.',
  alternates: { canonical: 'https://www.smartwebsitemanagement.ca/pricing' },
}

export default function PricingPage() {
  return (
    <>
      <section className="bg-smw-navy">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-smw-accent">Pricing</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2">Simple, transparent pricing.</h1>
          <p className="text-gray-400 mt-3 max-w-lg">
            Start free. Claim your listing, then upgrade from your dashboard when you are ready.
          </p>
        </div>
      </section>

      <section className="bg-smw-off-white bg-grid">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <PricingTableMarketing />
        </div>
      </section>
    </>
  )
}
