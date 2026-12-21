import type { Metadata } from 'next'
import PricingPage from '@/app/pricing/page'

export const metadata: Metadata = {
  title: 'Website plans - Smart Website Management',
  description: 'Claim your listing for free, then upgrade from your dashboard for a custom website or landing page.',
  robots: { index: false, follow: false },
}

// Old plan links should show the current offer without preselecting a paid plan.
export default PricingPage
