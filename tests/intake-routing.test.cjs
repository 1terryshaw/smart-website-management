const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { resolve } = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

// Render the actual components with the pricing toggle in either state.
function loadComponent(relative, annual = false) {
  const file = resolve(__dirname, '..', relative);
  const module = { exports: {} };
  const localRequire = (id) => {
    if (id === 'react') return {
      ...React,
      useState: (initial) => [typeof initial === 'boolean' ? annual : initial, () => {}],
      useEffect: () => {},
    };
    if (id === 'next/link') return ({ href, children, ...props }) => React.createElement('a', { href, ...props }, children);
    if (id.startsWith('@/')) {
      const path = id.slice(2);
      return loadComponent(existsSync(resolve(__dirname, '..', `${path}.tsx`)) ? `${path}.tsx` : `${path}.ts`, annual);
    }
    return require(id);
  };
  const compiled = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  new Function('require', 'module', 'exports', compiled)(localRequire, module, module.exports);
  return module.exports;
}

const tiers = [
  ['website', 'Website', 49],
  ['website_receptionist', 'Website + Funnel + AI Receptionist', 99],
  ['funnel', 'Funnel', 49],
];

test('dedicated intake preserves each plan heading, summary, and cycle', () => {
  for (const annual of [false, true]) {
    const Page = loadComponent('app/get-website/page.tsx', annual).default;
    for (const [tier, name, price] of tiers) {
      const html = renderToStaticMarkup(React.createElement(Page, { searchParams: { tier, cycle: annual ? 'annual' : 'monthly' } }));
      assert.ok(html.includes(`${name} — $${annual ? price * 10 : price}/${annual ? 'year' : 'month'}`));
      assert.equal((html.match(/<form\b/g) || []).length, 1);
      assert.match(html, /name="businessName"/);
      assert.ok(html.includes(tier === 'funnel' ? 'no card taken and nothing charged' : annual ? 'One payment — no trial' : '14-day free trial'));
    }
  }
  const Page = loadComponent('app/get-website/page.tsx').default;
  for (const searchParams of [{}, { tier: 'unknown', cycle: 'week' }, { tier: ['website', 'funnel'], cycle: ['monthly', 'annual'] }]) {
    assert.ok(renderToStaticMarkup(React.createElement(Page, { searchParams })).includes('Website — $49/month'));
  }
});

test('shared homepage and pricing grid sends every Website and Funnel CTA to dedicated intake for both cycles', () => {
  for (const annual of [false, true]) {
    const Table = loadComponent('components/PricingTableMarketing.tsx', annual).default;
    for (const showPaths of [false, true]) {
      const html = renderToStaticMarkup(React.createElement(Table, { showPaths }));
      assert.doesNotMatch(html, /\/contact\?plan/);
      for (const [tier] of tiers) {
        assert.ok(html.includes(`href="/get-website?tier=${tier}&amp;cycle=${annual ? 'annual' : 'monthly'}"`));
      }
      assert.match(html, /href="\/contact"/);
    }
  }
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
