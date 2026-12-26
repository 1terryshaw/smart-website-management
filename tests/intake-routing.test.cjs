const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { resolve } = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

// Render the actual components with the installed compiler.
function loadComponent(relative) {
  const file = resolve(__dirname, '..', relative);
  const module = { exports: {} };
  const localRequire = (id) => {
    if (id === 'react') return {
      ...React,
      useState: (initial) => [initial, () => {}],
      useEffect: () => {},
    };
    if (id === 'next/link') return ({ href, children, prefetch, ...props }) => React.createElement('a', { href, ...props }, children);
    if (id.startsWith('@/')) {
      const path = id.slice(2);
      return loadComponent(existsSync(resolve(__dirname, '..', `${path}.tsx`)) ? `${path}.tsx` : `${path}.ts`);
    }
    return require(id);
  };
  const compiled = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  new Function('require', 'module', 'exports', compiled)(localRequire, module, module.exports);
  return module.exports;
}

const expectedCards = [
  ['Free', '$0'],
  ['Sales Team', '$49'],
  ['Sales Team + Agentic Growth Engine', '$199'],
];

// Canonical directory plan card lines (empire-owner lib/pricing-canonical.ts).
const expectedFeatures = [
  [
    '"Claimed" badge - becomes "Reviews verified" once your Google rating loads',
    'Contact info, hours, services displayed',
    'Up to 3 photos',
    'Star rating + Google review count',
    'Customers call, email or visit you directly (no inquiry form)',
    'Custom description and service area',
  ],
  [
    'AI outreach to commercial businesses and associations: 1 researched opportunity a day, drafted for your approval. Nothing is sent without your OK.',
    'Customer inquiries sent straight to your inbox',
    'AI-powered outreach: auto-follow-ups to new inquiries',
    'Customizable email sequences for your prospects',
    'Monthly performance report delivered to your inbox',
    'Priority listing placement in search results',
    'Dedicated onboarding call to get you set up',
  ],
  [
    'Everything in Sales Team, plus:',
    'Agentic Growth Engine: AI nurtures every lead automatically',
    'Smart re-engagement for cold prospects',
    'Review request automation after job completion',
    'Monthly growth analysis + recommendations call',
    'First listing in category search - guaranteed top placement',
  ],
];
const expectedExpanded = [
  [],
  [
    'Review highlights, a featured badge and a shareable listing link',
    'Team inbox: assign and track leads across your team',
    'A funnel with landing pages, built for you - keep your current website',
  ],
  [
    'All Sales Team features',
    'Custom AI persona trained on your business',
    'Direct integrations: Google Calendar, email, SMS',
  ],
];

const funnelUrl = 'https://empire-funnel-factory.vercel.app/f/webdesign-smart-website-management-toronto';
const expectedCtas = [
  '<a href="https://marketingteaminabox.com/directories" class="',
  `<a href="${funnelUrl}" target="_blank" rel="noopener noreferrer" class="`,
  `<a href="${funnelUrl}" target="_blank" rel="noopener noreferrer" class="`,
];
const expectedCtaLabels = ['Claim Your Free Listing', 'Start Your Seven Day Free Trial', 'Start Your Seven Day Free Trial'];

function checkOffer(html) {
  const cards = [...html.matchAll(/<article[^>]+data-pricing-card="[^"]+"[^>]*>(.*?)<\/article>/gs)];
  assert.equal(cards.length, expectedCards.length);
  cards.forEach(([, card], i) => {
    const [name, price] = expectedCards[i];
    assert.equal(card.match(/<h3[^>]*>(.*?)<\/h3>/)[1], name);
    assert.ok(card.includes(`${price}</span>/month`));
    assert.equal(card.includes('7-day free trial included.'), i > 0);
    const items = [...card.matchAll(/<li([^>]*)>.*?<\/span>([^<]+)<\/li>/g)]
      .map(([, attrs, line]) => ({ attrs, line: line.replaceAll('&quot;', '"') }));
    const isExtra = ({ attrs }) => attrs.includes('data-expanded-feature');
    assert.deepEqual(items.filter((item) => !isExtra(item)).map(({ line }) => line), expectedFeatures[i]);
    // Expanded lines are served but hidden until the toggle opens them.
    const extra = items.filter(isExtra);
    assert.deepEqual(extra.map(({ line }) => line), expectedExpanded[i]);
    assert.ok(extra.every(({ attrs }) => attrs.includes('class="hidden ')));
    assert.equal((card.match(/<button[^>]+aria-expanded="false"[^>]*>See all features<\/button>/g) || []).length, i > 0 ? 1 : 0);
    // Each card has exactly one link: its own plan CTA.
    const links = [...card.matchAll(/<a [^>]*>([^<]+)<\/a>/g)];
    assert.equal(links.length, 1);
    assert.ok(links[0][0].startsWith(expectedCtas[i]), links[0][0]);
    assert.equal(links[0][1], expectedCtaLabels[i]);
  });
  assert.doesNotMatch(html, /Speed-optimized website upgrade|built for high-speed scale/);
  for (const text of [
    'Start free. Claim your listing, then upgrade from your dashboard when you are ready.',
    'CA$49 or CA$199 plus HST', 'US$49 or US$199 with no HST', 'In the UK, pay US$49 or US$199.',
    'A card is required up front.',
  ]) assert.ok(html.includes(text), text);
  assert.doesNotMatch(html, /Leads Plus|Reviews Plus|\$(?:19|99|97)\b|\$(?:190|490|990)\b|14-day|30-day|Prices are USD|Opening by request|AI Receptionist|[\u2013\u2014]/i);
}

test('pricing and homepage render only the current claim-first cards', () => {
  for (const path of ['app/pricing/page.tsx', 'app/page.tsx']) {
    const page = loadComponent(path);
    checkOffer(renderToStaticMarkup(React.createElement(page.default)));
    assert.doesNotMatch(JSON.stringify(page.metadata || {}), /\$19\b|\$99\b|Leads Plus|Reviews Plus/i);
  }
});

test('homepage hero and pricing section link to the live funnel', () => {
  // Plan card links are covered by checkOffer.
  const html = renderToStaticMarkup(React.createElement(loadComponent('app/page.tsx').default))
    .replace(/<article[^>]+data-pricing-card.*?<\/article>/gs, '');
  const links = [...html.matchAll(/<a href="https:\/\/empire-funnel-factory\.vercel\.app\/f\/webdesign-smart-website-management-toronto" target="_blank" rel="noopener noreferrer"[^>]*>([^<]+)</g)];
  assert.deepEqual(links.map(([, label]) => label), ['Start Your Seven Day Free Trial', 'See the Offer and Start Your Trial']);
});

test('old website and funnel links show current plans without starting checkout', () => {
  const Page = loadComponent('app/get-website/page.tsx').default;
  for (const tier of [undefined, 'website', 'website_receptionist', 'funnel', 'unknown']) {
    for (const cycle of ['monthly', 'annual']) {
      const html = renderToStaticMarkup(React.createElement(Page, { searchParams: { tier, cycle } }));
      checkOffer(html);
      assert.doesNotMatch(html, /<form\b|billing-redirect/);
    }
  }
});

test('held confirmations keep the start list status without quoting retired terms', () => {
  const Page = loadComponent('app/get-website/done/page.tsx').default;
  const html = renderToStaticMarkup(React.createElement(Page, { searchParams: { state: 'held' } }));
  assert.match(html, /You are on the Funnel start list/);
  assert.match(html, /7-day free trial/);
  assert.doesNotMatch(html, /14-day|\$49/);
});

test('contact retains its detailed form and ignores stale plan parameters', () => {
  const source = readFileSync(resolve(__dirname, '../app/contact/page.tsx'), 'utf8');
  assert.doesNotMatch(source, /WebsiteIntakeForm|websitePlan|window\.location\.search/);
  const Contact = loadComponent('app/contact/page.tsx').default;
  const html = renderToStaticMarkup(React.createElement(Contact));
  assert.equal((html.match(/<form\b/g) || []).length, 1);
  assert.match(html, /Contact us about your preview/);
  assert.match(html, /name="special_instructions"/);
  assert.doesNotMatch(html, /name="businessName"/);
});
