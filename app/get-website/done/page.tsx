import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Website checkout — Smart Website Management', robots: { index: false, follow: false } };

export default function WebsiteCheckoutReturn() {
  return (
    <section className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold">Your website checkout</h1>
      <p className="mt-4">If you completed checkout, check your email for confirmation and next steps for your preview. Your website goes live after you approve it.</p>
      <p className="mt-4">If you cancelled checkout, you can return to pricing and choose your plan again.</p>
      <Link href="/pricing" className="mt-6 inline-block text-smw-accent underline">Return to pricing</Link>
    </section>
  );
}
