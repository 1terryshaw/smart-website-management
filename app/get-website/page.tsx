import type { Metadata } from 'next';
import WebsiteIntakeForm from '@/components/WebsiteIntakeForm';

export const metadata: Metadata = {
  title: 'Get your website — Smart Website Management',
  description: 'Tell us about your business to get your website preview or join the Funnel start list.',
  robots: { index: false, follow: false },
};

export default function GetWebsitePage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const one = (key: string) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const requestedTier = one('tier');
  const plan = requestedTier === 'website_receptionist' ? 'website' : requestedTier === 'funnel' ? 'funnel' : 'website_basic';
  const annual = one('cycle') === 'annual';

  return (
    <div className="pb-16">
      <WebsiteIntakeForm plan={plan} annual={annual} />
    </div>
  );
}
