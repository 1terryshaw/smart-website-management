import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Website checkout - Smart Website Management', robots: { index: false, follow: false } };

export default function WebsiteCheckoutReturn({ searchParams }: { searchParams: { state?: string } }) {
  const held = searchParams.state === 'held';
  return (
    <section className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold">{held ? 'You are on the Funnel start list.' : 'Your website checkout'}</h1>
      {held ? (
        <>
          <p className="mt-4">We will email you when we can start your funnel.</p>
          <p className="mt-4">No card was taken and nothing is charged today.</p>
          <p className="mt-4">For current plans, claim your free listing first. You can upgrade from your dashboard with a 7-day free trial. A card is required up front.</p>
        </>
      ) : (
        <>
          <p className="mt-4">If you completed checkout, check your email for confirmation and next steps for your preview. Your website goes live after you approve it.</p>
          <p className="mt-4">If you cancelled checkout, you can return to pricing and choose your plan again.</p>
        </>
      )}
      <Link prefetch={false} href="/pricing" className="mt-6 inline-block text-smw-accent underline">Return to pricing</Link>
    </section>
  );
}
