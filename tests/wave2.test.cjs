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

test('Funnel offers both cycles without a Stripe product or trial checkout CTA', () => {
  const tier = pricing.TIERS.funnel;
  assert.equal(tier.name, 'Funnel');
  assert.equal(tier.priceMonthlyUSD, 49);
  assert.equal(tier.priceAnnualUSD, 490);
  assert.equal(tier.billingTier, 'funnel');
  assert.equal(tier.stripeProductId, null);
  assert.equal(tier.stripePriceMonthlyId, null);
  assert.equal(tier.stripePriceAnnualId, null);
  assert.equal(pricing.ctaForCycle(tier, false).label, 'Join the Funnel Start List');
  assert.equal(pricing.ctaForCycle(tier, true).label, 'Get the Funnel — $490/yr');
  assert.equal(tier.subtitle, pricing.FUNNEL_STAGED_COPY);
  assert.match(tier.subtitle, /no card taken and nothing charged until we confirm your start/);
  assert.deepEqual(pricing.TIER_ORDER, ['verified', 'reviews_plus', 'website_basic', 'funnel', 'website']);
  assert.equal(pricing.TIERS.website.name, 'Website + Funnel + AI Receptionist');
  assert.ok(pricing.TIERS.website.visibleFeatures.includes('Funnel landing pages + lead capture included'));
  assert.equal(pricing.TIERS.website.annualCta.label, 'Get Website + Funnel + AI Receptionist — $990/yr');
});

test('Funnel captures validated signed claims before returning held and fails closed', async () => {
  const { NextRequest } = require('next/server');
  const { POST } = loadTS('app/api/billing-redirect/route.ts');
  const savedFetch = global.fetch;
  const envKeys = ['BILLING_VERTICAL_SLUG', 'BILLING_HMAC_SECRET', 'BILLING_SERVICE_URL'];
  const savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  const secret = Buffer.from('test-start-list-secret').toString('base64');
  const request = (body, origin = 'https://brand.example') => new NextRequest('https://brand.example/api/billing-redirect', {
    method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const funnel = { ...intake, tier: 'funnel' };
  let fetched = 0;
  try {
    process.env.BILLING_VERTICAL_SLUG = 'brand-test';
    process.env.BILLING_HMAC_SECRET = secret;
    process.env.BILLING_SERVICE_URL = 'https://billing.example';
    for (const cycle of ['monthly', 'annual']) {
      for (const website of [intake.website, '']) {
        global.fetch = async (url, options) => {
          fetched++;
          assert.equal(url.toString(), 'https://billing.example/api/start-list');
          assert.equal(options.method, 'POST');
          assert.equal(options.headers['Content-Type'], 'application/json');
          assert.equal(options.cache, 'no-store');
          assert.equal(options.redirect, 'error');
          assert.ok(options.signal instanceof AbortSignal);
          const { vertical, token } = JSON.parse(options.body);
          assert.equal(vertical, 'brand-test');
          const [header, body, signature] = token.split('.');
          assert.deepEqual(JSON.parse(Buffer.from(header, 'base64url')), { alg: 'HS256' });
          assert.equal(signature, createHmac('sha256', Buffer.from(secret, 'base64')).update(`${header}.${body}`).digest('base64url'));
          const p = payload(token);
          assert.ok(Math.abs(p.iat - Math.floor(Date.now() / 1000)) <= 1);
          assert.deepEqual(p, {
            iss: vertical, aud: 'empire-billing', iat: p.iat, exp: p.iat + 300,
            vertical, tier: 'funnel', cycle,
            owner_name: intake.name, owner_email: intake.email, business_name: intake.businessName,
            ...(website ? { website_url: website } : {}),
          });
          return Response.json({ ok: true }); // Includes suppressed duplicates.
        };
        const response = await POST(request({ ...funnel, name: ` ${intake.name} `, email: ' JANE@example.com ', cycle, website }));
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { state: 'held' });
        assert.equal(response.headers.get('cache-control'), 'no-store');
      }
    }
    assert.equal(fetched, 4);
    for (const upstream of [
      () => Response.json({ error: 'private upstream details' }, { status: 500 }),
      () => Response.json({ ok: true }, { status: 201 }),
      () => Response.json({ ok: true }, { status: 202 }),
      () => { throw new Error('private network details'); },
    ]) {
      global.fetch = async () => upstream();
      const response = await POST(request(funnel));
      assert.equal(response.status, 502);
      const data = await response.json();
      assert.equal(typeof data.error, 'string');
      assert.equal(data.state, undefined);
      assert.doesNotMatch(JSON.stringify(data), /held|saved|private|secret|token/);
    }
    global.fetch = async () => { throw new Error('Must not fetch invalid requests'); };
    assert.equal((await POST(request(funnel, 'https://attacker.example'))).status, 403);
    assert.equal((await POST(request({ ...funnel, email: 'invalid' }))).status, 400);
    assert.equal((await POST(request({ ...funnel, cycle: 'week' }))).status, 400);
    for (const key of envKeys) {
      const value = process.env[key];
      delete process.env[key];
      const response = await POST(request(funnel));
      assert.equal(response.status, 502);
      assert.equal((await response.json()).state, undefined);
      process.env[key] = value;
    }
    process.env.BILLING_SERVICE_URL = 'http://billing.example';
    assert.equal((await POST(request(funnel))).status, 502);
    assert.throws(() => billing.signBillingHandoff(funnel, 'test', secret), /Funnel checkout is held/);
  } finally {
    global.fetch = savedFetch;
    for (const key of envKeys) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  }
});

test('Funnel form submits the selected cycle and follows held response to the local done page', async () => {
  const file = resolve(__dirname, '..', 'components/WebsiteIntakeForm.tsx');
  const module = { exports: {} };
  const compiled = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const localRequire = (id) => id === 'react' ? { useState: (initial) => [initial, () => {}] }
    : id === '@/lib/pricing-canonical' ? pricing : require(id);
  new Function('require', 'module', 'exports', compiled)(localRequire, module, module.exports);
  const savedFetch = global.fetch;
  const savedFormData = global.FormData;
  const savedWindow = global.window;
  try {
    global.FormData = class { get(key) { return intake[key]; } };
    for (const annual of [false, true]) {
      let destination;
      let calls = 0;
      global.window = { location: { assign: (url) => { destination = url; } } };
      global.fetch = async (url, options) => {
        calls++;
        assert.equal(url, '/api/billing-redirect');
        assert.equal(options.method, 'POST');
        assert.deepEqual(JSON.parse(options.body), { ...intake, tier: 'funnel', cycle: annual ? 'annual' : 'monthly' });
        return Response.json({ state: 'held' });
      };
      const tree = module.exports.default({ plan: 'funnel', annual });
      const form = tree.props.children.find((child) => child.type === 'form');
      await form.props.onSubmit({ preventDefault() {}, currentTarget: {} });
      assert.equal(calls, 1);
      assert.equal(destination, '/get-website/done?state=held');
    }
  } finally {
    global.fetch = savedFetch;
    global.FormData = savedFormData;
    if (savedWindow === undefined) delete global.window;
    else global.window = savedWindow;
  }
});
