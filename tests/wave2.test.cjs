const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve, dirname } = require('node:path');
const { createRequire } = require('node:module');
const { createHmac } = require('node:crypto');
const ts = require('typescript');

// Run the actual TypeScript modules with the installed compiler; no extra test dependency.
const cache = new Map();
function loadTS(relative) {
  const file = resolve(__dirname, '..', relative);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  const requireFromFile = createRequire(file);
  const localRequire = (id) => id.startsWith('@/') ? loadTS(`${id.slice(2)}.ts`) : requireFromFile(id);
  const compiled = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  new Function('require', 'module', 'exports', '__filename', '__dirname', compiled)(localRequire, module, module.exports, file, dirname(file));
  return module.exports;
}
const pricing = loadTS('lib/pricing-canonical.ts');
const billing = loadTS('lib/billing-handoff.ts');
const { AGENT } = loadTS('lib/agent-offer.ts');
const intake = { name: 'Jane Owner', businessName: 'Example Business', email: 'jane@example.com', website: 'https://example.com', tier: 'website', cycle: 'monthly' };

function payload(token) { return JSON.parse(Buffer.from(token.split('.')[1], 'base64url')); }

test('all paid cards cost ten monthly payments annually; Website copy follows cycle', () => {
  assert.equal(pricing.TIERS.verified.name, 'Free');
  for (const tier of Object.values(pricing.TIERS)) {
    assert.equal(tier.priceAnnualUSD, tier.priceMonthlyUSD * 10);
    assert.ok(!tier.monthlyOnly);
  }
  assert.equal(AGENT.annualUSD, AGENT.monthlyUSD * 10);
  for (const id of ['website_basic', 'website']) {
    const tier = pricing.TIERS[id];
    assert.equal(pricing.ctaForCycle(tier, false).label, 'Start 14-Day Free Trial');
    assert.match(pricing.ctaForCycle(tier, true).label, new RegExp(String(tier.priceAnnualUSD)));
    assert.equal(pricing.footnoteForCycle(tier, false), 'Free preview first — 14-day free trial, card required, no charge until day 14. Approve your preview and it goes live the same day. No contract. Cancel anytime.');
    assert.match(pricing.footnoteForCycle(tier, true), /One payment — no trial/);
    assert.doesNotMatch(pricing.footnoteForCycle(tier, true), /14-day/);
  }
  assert.equal(pricing.TIERS.website_basic.billingTier, 'website');
  assert.equal(pricing.TIERS.website.billingTier, 'website_receptionist');
});

test('signed handoff matches directory JWT contract and preserves Website plan/cycle', () => {
  const secret = Buffer.from('test-only-hmac-secret-with-at-least-32-bytes').toString('base64');
  for (const tier of ['website', 'website_receptionist']) {
    for (const cycle of ['monthly', 'annual']) {
      const token = billing.signBillingHandoff({ ...intake, tier, cycle }, 'brand-test', secret, 1700000000000);
      const [header, body, signature] = token.split('.');
      assert.deepEqual(JSON.parse(Buffer.from(header, 'base64url')), { alg: 'HS256' });
      assert.equal(signature, createHmac('sha256', Buffer.from(secret, 'base64')).update(`${header}.${body}`).digest('base64url'));
      const p = payload(token);
      assert.equal(p.iss, 'brand-test');
      assert.equal(p.aud, 'empire-billing');
      assert.equal(p.exp - p.iat, 300);
      assert.equal(p.path, cycle === 'annual' ? 'direct' : 'trial');
      assert.equal(p.mode, cycle === 'annual' ? 'direct' : 'trial');
      assert.equal(p.tier, tier);
      assert.equal(p.cycle, cycle);
      assert.equal(p.source, 'brand_intake');
      assert.equal(p.owner_email, intake.email);
      assert.match(p.listing_slug, /^brand-[a-f0-9-]{36}$/);
    }
  }
});

test('intake validation rejects unsafe input and cannot accept an existing listing identity', () => {
  for (const overrides of [{ email: 'invalid' }, { tier: 'growth' }, { cycle: 'week' }, { name: '' }, { website: 'javascript:alert(1)' }, { businessName: 'x'.repeat(201) }]) {
    assert.equal(billing.parseWebsiteIntake({ ...intake, ...overrides }), null);
  }
  const parsed = billing.parseWebsiteIntake({ ...intake, email: ' JANE@example.com ', listing_slug: 'someone-elses-listing', path: 'direct' });
  assert.equal(parsed.email, 'jane@example.com');
  assert.equal(parsed.listing_slug, undefined);
  assert.equal(parsed.path, undefined);
  const first = payload(billing.signBillingHandoff(parsed, 'brand-test', 'dGVzdA=='));
  const second = payload(billing.signBillingHandoff(parsed, 'brand-test', 'dGVzdA=='));
  assert.notEqual(first.listing_slug, second.listing_slug);
});

test('API signs and forwards intake, fails closed on configuration, upstream and redirect errors', async () => {
  const { NextRequest } = require('next/server');
  const { POST } = loadTS('app/api/billing-redirect/route.ts');
  const originalFetch = global.fetch;
  const envKeys = ['BILLING_VERTICAL_SLUG', 'BILLING_HMAC_SECRET', 'BILLING_SERVICE_URL'];
  const savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  const request = (body = intake, origin = 'https://brand.example') => new NextRequest('https://brand.example/api/billing-redirect', {
    method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  let called = 0;
  try {
    global.fetch = async () => { called++; throw new Error('unexpected fetch'); };
    for (const key of envKeys) delete process.env[key];
    assert.equal((await POST(request())).status, 503);
    assert.equal((await POST(request(intake, 'https://attacker.example'))).status, 403);
    assert.equal((await POST(request({ ...intake, tier: 'growth' }))).status, 400);
    assert.equal(called, 0);
    process.env.BILLING_VERTICAL_SLUG = 'brand-test';
    process.env.BILLING_HMAC_SECRET = Buffer.from('test-secret').toString('base64');
    process.env.BILLING_SERVICE_URL = 'https://billing.example';
    for (const tier of ['website', 'website_receptionist']) {
      for (const cycle of ['monthly', 'annual']) {
        global.fetch = async (url, options) => {
          assert.equal(url.origin, 'https://billing.example');
          assert.equal(url.pathname, '/api/checkout');
          const p = payload(url.searchParams.get('token'));
          assert.equal(p.path, cycle === 'annual' ? 'direct' : 'trial');
          assert.equal(p.tier, tier);
          assert.equal(p.cycle, cycle);
          assert.equal(options.redirect, 'error');
          return Response.json({ url: 'https://checkout.stripe.com/c/pay/test' });
        };
        const response = await POST(request({ ...intake, tier, cycle }));
        assert.equal(response.status, 200);
        assert.equal((await response.json()).url, 'https://checkout.stripe.com/c/pay/test');
        assert.equal(response.headers.get('cache-control'), 'no-store');
      }
    }
    for (const upstream of [
      () => Response.json({ error: 'private upstream details' }, { status: 422 }),
      () => Response.json({ url: 'https://attacker.example/phish' }),
      () => { throw new Error('private network details'); },
    ]) {
      global.fetch = async () => upstream();
      const response = await POST(request());
      assert.equal(response.status, 502);
      assert.doesNotMatch(JSON.stringify(await response.json()), /private|secret|token/);
    }
  } finally {
    global.fetch = originalFetch;
    for (const key of envKeys) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  }
});
