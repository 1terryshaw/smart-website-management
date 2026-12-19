// Brand pricing uses canonical tiers; Website intake lives on /get-website.
// Business Management Team (BMT) card REMOVED Dec 7, 2026 (Terry ruling): the offer is retired for
// new buyers. Longboard Living's existing trialing subscription is untouched; only the public card
// and its checkout entry points were removed. lib/agent-offer.ts deleted with this change.
"use client";

import { useState } from "react";
import Link from "next/link";
import { TIERS, TIER_ORDER, ctaForCycle, footnoteForCycle } from "@/lib/pricing-canonical";

// leads-plus-checkout-funnel-fix-v1 (TDL #1359): Leads Plus is self-serve - empire-billing (the one seller) hosts the start page,
// which sends the owner to their directory's claim/login flow and from there to Stripe Checkout. mode = which card button was used.
const LEADS_PLUS_START = "https://billing.marketingteaminabox.com/leads-plus";

// SWM brand accent (smw-accent in tailwind.config.ts) - replaces verticalConfig.primaryColor
const primary = "#2563EB";


const fmt = (n: number) => "$" + n.toLocaleString("en-US");

export default function PricingTableMarketing() {
  const [annual, setAnnual] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <div>
      {/* Monthly / Annual toggle */}
      <div className="flex justify-center mb-10">
        <div className="inline-flex items-center gap-3 bg-gray-100 rounded-full p-1">
          <button
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !annual ? "bg-white shadow text-gray-900" : "text-gray-500"
            }`}
            aria-pressed={!annual}
            onClick={() => setAnnual(false)}
          >
            Monthly
          </button>
          <button
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              annual ? "bg-white shadow text-gray-900" : "text-gray-500"
            }`}
            aria-pressed={annual}
            onClick={() => setAnnual(true)}
          >
            Annual <span className="text-green-600 text-xs font-semibold">save 2 months</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 max-w-7xl mx-auto items-start">
        {TIER_ORDER.map((id) => {
          const tier = TIERS[id];
          const anchored = tier.anchored;
          const isFree = tier.priceMonthlyUSD === 0;
          const yearly = annual && tier.priceAnnualUSD > 0;
          const cta = ctaForCycle(tier, yearly);
          const footnote = footnoteForCycle(tier, yearly);
          const price = yearly ? tier.priceAnnualUSD : tier.priceMonthlyUSD;
          const unit = yearly ? "year" : "month";
          const isExpanded = !!expanded[tier.id];
          // Website and Funnel cards carry their billing tier and cycle to the dedicated intake.
          const cycle = annual ? "annual" : "monthly";
          // Website and Funnel plans retain the selected billing cycle.
          const isLeadsPlus = tier.id === "reviews_plus";
          const ctaHref = isFree ? "/contact" : isLeadsPlus ? `${LEADS_PLUS_START}?mode=trial&cycle=${cycle}` : `/get-website?tier=${tier.billingTier}&cycle=${cycle}`;
          const secondaryHref = isLeadsPlus ? `${LEADS_PLUS_START}?mode=direct&cycle=${cycle}` : ctaHref;

          return (
            <div
              key={tier.id}
              className="rounded-xl p-8 flex flex-col bg-white relative"
              style={{
                border: anchored
                  ? `1.5px solid ${primary}`
                  : `0.5px solid #e5e7eb`,
                boxShadow: anchored ? "0 10px 25px -5px rgba(0,0,0,0.1)" : undefined,
              }}
            >
              <h3 className="text-xl font-bold">{tier.name}</h3>

              {/* Anchored tier: "Most pros start here" tag above price.
                  No "Most Popular" / "Recommended" badge anywhere. */}
              {anchored ? (
                <span
                  className="self-start text-xs font-semibold px-3 py-1 rounded-full text-white mt-2 mb-1"
                  style={{ backgroundColor: primary }}
                >
                  {tier.subtitle}
                </span>
              ) : tier.subtitle ? (
                <p className="text-sm text-gray-500 mt-2">{tier.subtitle}</p>
              ) : (
                <div className="mt-2 h-5" />
              )}

              <div className="mt-3">
                {isFree ? (
                  <span className="text-4xl font-bold">Free</span>
                ) : (
                  <>
                    <span className="text-4xl font-bold">{fmt(price)}</span>
                    <span className="text-gray-500">/{unit}</span>
                  </>
                )}
              </div>

              <ul className="mt-6 space-y-3 flex-1">
                {tier.visibleFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <span className="text-green-500 mt-0.5">&#10003;</span>
                    <span>{feature}</span>
                  </li>
                ))}
                {isExpanded &&
                  tier.expandedFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <span className="text-green-500 mt-0.5">&#10003;</span>
                      <span>{feature}</span>
                    </li>
                  ))}
              </ul>

              {tier.expandedFeatures.length > 0 && (
                <button
                  className="mt-3 text-sm font-semibold text-left"
                  style={{ color: primary }}
                  onClick={() => setExpanded((e) => ({ ...e, [tier.id]: !e[tier.id] }))}
                >
                  {isExpanded ? "Hide features" : "See all features"}
                </button>
              )}

              {/* CTA block */}
              {isFree ? (
                <Link prefetch={false}
                  href={ctaHref}
                  className="mt-8 w-full py-3 rounded-lg text-center font-medium border-2 hover:bg-gray-50 transition-colors"
                  style={{ borderColor: primary, color: primary }}
                >
                  {cta.label}
                </Link>
              ) : (
                <div className="mt-8 flex flex-col gap-2">
                  <Link prefetch={false}
                    href={ctaHref}
                    className="w-full py-3 rounded-lg text-white font-medium hover:opacity-90 transition-opacity text-center"
                    style={{ backgroundColor: anchored ? primary : "#374151" }}
                  >
                    {cta.mode === "direct"
                      ? `${cta.label} - $${price}/${yearly ? "yr" : "mo"}`
                      : cta.label}
                  </Link>
                  {tier.secondaryCta && (
                    <Link prefetch={false}
                      href={secondaryHref}
                      className="w-full text-center text-xs font-medium text-gray-500 underline hover:text-gray-700"
                    >
                      {tier.secondaryCta.label.replace(/\$\d+\/mo$/, `$${price}/${yearly ? "yr" : "mo"}`)}
                    </Link>
                  )}
                </div>
              )}

              {footnote && (
                <p className="mt-2 text-xs text-center text-gray-500">{footnote}</p>
              )}
            </div>
          );
        })}
        <MtiabCard />
      </div>

    </div>
  );
}

// Marketing Team in a Box flagship card: sits in the grid slot the retired
// Business Management Team card held (Dec 7, 2026 revision). Copy is
// Terry-approved verbatim; the CTA routes to the Founding 5 offer page on
// marketingteaminabox.com (absolute URL, this is a different site).
function MtiabCard() {
  return (
    <div
      className="rounded-xl p-8 flex flex-col bg-white relative"
      style={{ border: `1.5px solid ${primary}`, boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)" }}
      data-testid="mtiab-card"
    >
      <h3 className="text-xl font-bold">Marketing Team in a Box</h3>
      <p className="text-sm text-gray-500 mt-2">Your entire sales &amp; marketing department, done for you, no salesperson to hire or babysit.</p>
      <div className="mt-3">
        <span className="text-4xl font-bold">$799</span>
        <span className="text-gray-500">/month</span>
      </div>
      <p className="mt-2 text-sm text-gray-600">30-day money-back guarantee. No free trial.</p>
      <ul className="mt-4 space-y-3 flex-1">
        <li className="flex items-start gap-2 text-sm"><span className="text-green-500 mt-0.5" aria-hidden="true">&#10003;</span><span>Everything in Leads Plus & Website + AI Receptionist, plus:</span></li>
        <li className="flex items-start gap-2 text-sm"><span className="text-green-500 mt-0.5" aria-hidden="true">&#10003;</span><span>3+ customized outreach emails sent every day (100/month), individually researched and written for local prospects</span></li>
        <li className="flex items-start gap-2 text-sm"><span className="text-green-500 mt-0.5" aria-hidden="true">&#10003;</span><span>Automated follow-ups sent to every prospect and enquiry on schedule, nothing dies in an inbox</span></li>
        <li className="flex items-start gap-2 text-sm"><span className="text-green-500 mt-0.5" aria-hidden="true">&#10003;</span><span>Tailored to your trade: measured property ballpark quotes (landscapers) or custom tax, deadline, and cleanup snapshots for new and growing local businesses (accountants and bookkeepers)</span></li>
        <li className="flex items-start gap-2 text-sm"><span className="text-green-500 mt-0.5" aria-hidden="true">&#10003;</span><span>Plain-English monthly report: who we contacted, who replied, and what booked, one page, no jargon</span></li>
        <li className="flex items-start gap-2 text-sm"><span className="text-green-500 mt-0.5" aria-hidden="true">&#10003;</span><span>Community playbooks & weekly office hours: winning non-competing campaigns from other cities + 1-business-day async support</span></li>
      </ul>
      <p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
        Founding 5 offer (5 spots only): $199/mo, locked for life + 30-day money-back guarantee. (Beastmode 300/mo upgrade available at $599/mo for Founding members; $1,199/mo standard.)
      </p>
      <a
        href="https://www.marketingteaminabox.com/founding-5"
        className="mt-6 w-full px-4 py-3 rounded-lg text-white font-medium leading-snug hover:opacity-90 transition-opacity text-center"
        style={{ backgroundColor: primary, minHeight: 48 }}
      >
        Lock in a Founding 5 Spot
      </a>
      <p className="mt-2 text-xs text-center text-gray-500">No contract. Cancel anytime.</p>
    </div>
  );
}
