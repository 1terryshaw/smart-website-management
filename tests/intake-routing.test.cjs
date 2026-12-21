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

function checkOffer(html) {
  const cards = [...html.matchAll(/<article[^>]+data-pricing-card="[^"]+"[^>]*>(.*?)<\/article>/gs)];
  assert.equal(cards.length, expectedCards.length);
  cards.forEach(([, card], i) => {
    const [name, price] = expectedCards[i];
    assert.equal(card.match(/<h3[^>]*>(.*?)<\/h3>/)[1], name);
    assert.ok(card.includes(`${price}</span>/month`));
    assert.equal(card.includes('7-day free trial included.'), i > 0);
    assert.match(card, /href="\/contact"[^>]*>Claim Your Free Listing<\/a>/);
  });
  for (const text of [
    'Start free. Claim your listing, then upgrade from your dashboard when you are ready.',
    'CA$49 or CA$199 plus HST', 'US$49 or US$199 with no HST', '£49 or £199 plus VAT',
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
