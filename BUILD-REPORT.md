# Wave 12 | Smart Website Management

GitHub repository [1terryshaw/smart-website-management](https://github.com/1terryshaw/smart-website-management)

Branch `feat/wave12-brand-dec21` from `origin/master` at `004b7e0837c3`

Existing clone `/home/terry/empire/nav-fix/smart-website-management`

## Files and pages

| File | Change |
| --- | --- |
| `app/pricing/page.tsx` | Removed the $19 metadata and old annual pitch. Added the specified claim-first subheading and current prices. |
| `components/PricingTableMarketing.tsx` | Replaced the legacy grid, billing toggle and separate agency card with Free, Sales Team and Sales Team + Agentic Growth Engine. Both paid cards state "7-day free trial included." The fine print covers Canada, US, UK, taxes, dashboard upgrades and the card requirement. |
| `app/page.tsx` | Updated the homepage pricing preview and replaced the historical Growth Plan badge with the work performed. |
| `app/get-website/page.tsx` | Old website, bundle and funnel links now show the same offer as /pricing, retaining noindex. Old query parameters cannot preselect a retired checkout. |
| `app/get-website/done/page.tsx` | Preserved the held request confirmation. Replaced the obsolete 14-day and first-charge promise with the current claim and trial terms. |
| `app/case-studies/page.tsx` | Removed the $97 Growth label and described the actual Casa Can work. Kept the K59 platform cost and savings because they describe the client's prior costs. |
| `tests/intake-routing.test.cjs` | Rendered the current pages, checked exact plans, prices, trial status, links, country terms and old query variants, and checked held confirmations. |
| `tests/wave2.test.cjs` | Removed the stale import and assertion for the retired agent module. Matched existing punctuation in the legacy billing fixtures. Retained handoff, validation, cycle and form tests. |
| `BUILD-REPORT.md` | Recorded scope and checks. |

The scan also covered services, about, contact, the guide, layout and shared navigation. They presented no additional retired plan prices. The existing free card used `/contact`, so all three cards use that path. It opens the existing contact form. No direct claim route was added.

## Verification

- Baseline `npm test` failed on stale punctuation and the missing `lib/agent-offer.ts` module, retired in `bfaba4b`. Final `npm test` passed all 11 tests with none skipped.
- `node_modules/.bin/tsc --noEmit --incremental false` passed before and after `npm run build`. The local production build passed with 15/15 static pages generated.
- Playwright Chromium loaded the local production build at 1440 and 390 pixels. On `/pricing`, `/` and legacy `/get-website` links it found exactly the following cards, no horizontal overflow and no retired prices, bundle name, Leads Plus, Reviews Plus, 14-day or 30-day trial, USD-only or request-only wording. The scan included the rendered HTML and metadata. The required subheading and all three country rules passed.

| Card | Monthly | Trial | Link |
| --- | --- | --- | --- |
| Free | $0 | None | `/contact` |
| Sales Team | $49 | 7 days | `/contact` |
| Sales Team + Agentic Growth Engine | $199 | 7 days | `/contact` |

- Chromium also checked `/case-studies` and `/get-website/done?state=held`. No forms were submitted.
- Diff whitespace and changed-file punctuation checks passed. No em or en dashes in the changed files.

## Scope decisions

Existing links to the old intake now show plans because the old form submits retired billing tiers. The underlying form module, billing configuration, API and Stripe behavior remain unchanged. No new plan was attributed to an existing customer. No tenant, registry or database edits. No push, merge or deployment.
