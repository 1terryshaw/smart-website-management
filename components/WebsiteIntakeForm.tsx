'use client';

import { useState, type FormEvent } from 'react';
import { TIERS, ctaForCycle, footnoteForCycle } from '@/lib/pricing-canonical';

/** Website-specific intake on the existing brand /contact route. No directory record is created. */
export default function WebsiteIntakeForm({ basic, annual }: { basic: boolean; annual: boolean }) {
  const tier = basic ? TIERS.website_basic : TIERS.website;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/billing-redirect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'), businessName: form.get('businessName'),
          email: form.get('email'), website: form.get('website'),
          tier: tier.billingTier, cycle: annual ? 'annual' : 'monthly',
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error || 'Checkout is unavailable. Please try again.');
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout is unavailable. Please try again.');
      setPending(false);
    }
  }
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-12">
      <h2 className="text-2xl font-bold">{tier.name} — ${annual ? tier.priceAnnualUSD.toLocaleString('en-US') : tier.priceMonthlyUSD}/{annual ? 'year' : 'month'}</h2>
      <p className="mt-3 text-smw-slate">{footnoteForCycle(tier, annual)}</p>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <label className="grid gap-1">Your name<input name="name" autoComplete="name" required maxLength={120} className="border rounded p-3" /></label>
        <label className="grid gap-1">Business name<input name="businessName" autoComplete="organization" required maxLength={200} className="border rounded p-3" /></label>
        <label className="grid gap-1">Email<input name="email" type="email" autoComplete="email" required maxLength={254} className="border rounded p-3" /></label>
        <label className="grid gap-1">Current website (optional)<input name="website" type="url" autoComplete="url" placeholder="https://" maxLength={2048} className="border rounded p-3" /></label>
        <p className="text-sm text-smw-slate">We use these details to prepare your website preview. Card details are collected securely at checkout.</p>
        <button disabled={pending} className="bg-smw-accent text-white rounded p-3 font-semibold disabled:opacity-60">{pending ? 'Opening checkout…' : ctaForCycle(tier, annual).label}</button>
        {error && <p role="alert" className="text-red-700">{error} <a href="/contact#contact-form" className="underline">Contact us for help</a>.</p>}
      </form>
    </section>
  );
}
