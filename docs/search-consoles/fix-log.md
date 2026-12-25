# Search-console fix log — linux-cleanup-docs

Newest first. One section per issue. Never published (excluded in `docusaurus.config.ts`).

## Lighter first load · 2026-12-23

Status: live, gh-pages 96b1a816 (main ed70cd0b); 16 files on the live site equal the build.

SEO-34, blocking time on the home page, second pass. The blocks that wait for their turn were guessed so short that several counted as close to the screen and were laid out at once anyway. The first four are now guessed tall, which keeps the rest out of the first layout: 211 objects in its second pass became 69.

## Lighter first load · 2026-12-23

Status: live, gh-pages a978fb03 (main 2e251c9f); 16 files on the live site equal the build.

SEO-34, blocking time on the home page. Most of the first layout went on waiting for the font of each text size on a very long page. The lower blocks now wait: they are laid out in turns, in idle moments after the page has loaded, and a press on a section link lays out the rest first, so it lands on its heading.

## Lighter first load · 2026-12-23

Status: live, gh-pages b16f9a44 (main 1698a1e0); 16 files on the live site equal the build.

SEO-34, the blocking time. Code samples stay as served while a page starts; their buttons come alive one by one after the first touch, key or wheel turn, or after 8 seconds, and at once under the mouse (`src/theme/CodeBlock/`). Google Analytics and the release channel wait for the same moment (`src/clientModules/pageCount.ts`, `siteChrome.ts`). Local mobile Lighthouse on the home page: performance 85-96 to 99-100, blocking time 243-512 ms to 54-126 ms.

## Lighter first load · 2026-12-23

Status: live, gh-pages e1ed0f84 (main bf68d2a5); 16 files on the live site equal the build.

SEO-33 and SEO-34, the speed checks. The home page's start-up script goes from 662,634 to 569,683 bytes: React sits in its own file, the code highlighter loads with the first code block, and links on screen are fetched one at a time. Long pages lay out their lower blocks as they come near, and a section link lays out the whole page first so it lands on its heading. Text links are underlined and the light code colours reach 4.5:1.

## 2026-12-19 — the product band was unreadable in light mode

In light mode the "More from Zaions" band took the theme's pale footer colour, so its cream heading, text and buttons could not be read. It is now dark in both themes with the dark theme's yellow (`src/css/custom.css`, `.eco-band`). The active view tab on `/ecosystem` also got a readable text colour. Looked at in light and dark at 1440 and in light at 390.

## 2026-12-19 — "More from Zaions" follows the owner's order; aoneahsan.com and SlackVault added

**What changed.** The band before the footer shows the 19 main products in the owner's order (was all 22, by id); `/ecosystem/` lists all 24, main products first. Two new detail pages in ten locales, `/ecosystem/aoneahsan-portfolio/` (a `WebSite` about a `Person` in its JSON-LD, never an app) and `/ecosystem/slackvault/`: 20 new URLs in the sitemaps. Roster re-vendored from record commit `18807c9f5a7b28f8b6c7b84b58fdb7d8580b6363`, public fields only. The one sort is in `src/plugins/ecosystem.ts`.

**Contract.** `src/test/seo-contract.test.ts` now requires the exact band order on every page, all rows in order on `/ecosystem/`, and the person record on the portfolio page. A swapped pair in `build/changelog/index.html`, a missing card on `build/ja/ecosystem/` and an app type on the `ur` portfolio page each fail it; restored, 45/45 pass.

**Live proof.** live 2026-12-19 (gh-pages); send IndexNow for the 20 new URLs.

## 2026-12-19 — aoneahsan/linux-cleanup-docs#1 (raise indexing odds, part 3): link to the aoneahsan.com project page

**Why.** The search audit's "raise indexing odds" box asks that product, docs and the aoneahsan.com project page link each other both ways with descriptive anchors. The docs had no link to `https://aoneahsan.com/projects/com.aoneahsan.linuxcleanup`.

**Fix.** Footer column "Built by Ahsan Mahmood": "The linux-cleanup project page" (`docusaurus.config.ts:419`), on every page, do-follow. Translated in the nine other locales (`i18n/<locale>/docusaurus-theme-classic/footer.json`).

**Contract.** `src/test/seo-contract.test.ts:28`, `:161-164` (`yarn test:seo`, chained after the build) requires the footer link on every page in every locale and refuses nofollow/ugc/sponsored. Replacing it in `build/ur/index.html` fails ("ur/index.html: no footer link to the project page", exit 1); restored, 43/43 pass.

**Live proof.** live 2026-12-19 (gh-pages).

## linux-cleanup-docs#1 (2026-12-18 boxes) + projects-finalization-record#2 (A, B) — docs home and cross-links · 2026-12-18

Status: live-verified 2026-12-19 (commit `520ccad2`, gh-pages `6fb1d2ef`). `/`, `/ar/`, `/ecosystem/` and `sitemap.xml` byte-identical to `build/`; rendered live at 1440 and 390, no overflow, no errors; IndexNow 200 (100 URLs). Added after review: roster facts vendored without `source`; the contract rejects private record folder names in client JS (a planted file fails it).

Status: fixed in source and in the built output; live proof live-verified 2026-12-19.

| Box | SA | Evidence (before) | Root fix (file) | Contract check | Live proof |
|---|---|---|---|---|---|
| (A) docs home distinct from the product home: intro, Start here, Popular guides | SA-P32 | 85-word lead, "Read this in order" table, no guide list | `docs/intro.md` + nine `i18n/*/docusaurus-plugin-content-docs/current/intro.md`: 192-word intro, `#start-here` (5 steps), `#popular-guides` (12, one line each) | `an intro, Start here (3-5 steps) and Popular guides (8-12), and in English 500+ visible words` | live-verified 2026-12-19 |
| (A) docs-home FAQ + FAQPage JSON-LD | AI-03 | no questions on the home page | `#faq` with five `###` questions in ten locales; `src/plugins/faqJsonLd.ts` `homeFaqFromHtml()` adds the FAQPage from the rendered headings | `4-6 visible questions, word for word in its FAQPage JSON-LD` | live-verified 2026-12-19 |
| (A) last-updated date | — | the date followed the file's git history | `last_update: { date: 2026-12-18 }` in all ten intro files (`showLastUpdateTime` renders `<time datetime>`) | `shows its last-updated date` | live-verified 2026-12-19 |
| (B) links to the product home, /pricing and download | — | no /pricing link anywhere on the docs | intro "Get linux-cleanup" line (website, pricing, download per locale); `docusaurus.config.ts` footer item "Pricing" + `i18n/*/docusaurus-theme-classic/footer.json` | `footer links to /ecosystem/ and pricing on every page`, `links to the website's pricing and download pages` | live-verified 2026-12-19 |
| (B) Person + Zaions on every page; "More from Zaions" band | — | present; band lines rewritten per the uniqueness check ("Worth knowing: …"); roster re-vendored (`sourceCommit` 155f8cf, `vendoredOn` 2026-12-18) | `src/data/ecosystem.json`, `src/data/ecosystem/*.json`, `src/data/owner-profile.json` | `names the owner and Zaions`, `shows the "More from Zaions" band` | live-verified 2026-12-19 |
| (B) link law | — | our npm packages in the band were outside the owned list | `src/data/linkLaw.ts` adds the roster's product and docs URLs | `follows our own links and nofollows everyone else` | live-verified 2026-12-19 |
| Prevention | — | contract ran only by hand | `package.json` `build` ends with `yarn test:seo`; local-path check over `build/assets/js` | 43 checks; 31 failed on the previous build, 43 pass on this one; a planted `hidden`/`noscript` wrapper (3 home checks) and a removed pricing link (2 checks) fail it | — |

### Pending

| Item | Reason | Who | Next |
|---|---|---|---|
| Live proof, IndexNow | gh-pages publish is run by the main session | main session | publish `build/` to `gh-pages`, probe `/`, `/ar/` (FAQPage, `<time>`, pricing link) and send IndexNow |
| `/ecosystem/<id>/` detail copy | 12 products changed in the roster since 2026-11-26; the detail pages still carry the old angle | next ecosystem pass | rewrite `src/data/ecosystem/*.json` detail copy from the new facts |
| Comparison hub refresh | competitors last checked 2026-11-22, past the 14-day refresh | comparison-hub pass | re-check the rivals |

## linux-cleanup-docs#1 — indexing issues found in Google/Bing/Yandex audit 2026-11-26 · 2026-11-27 · docs 1.2.1, source `be76542`, gh-pages `ef22da4`

Status: live-verified, google-pending.

| Box | SA | What was wrong (evidence) | Root fix (file) | Contract test | Live proof |
|---|---|---|---|---|---|
| Body 1: Yandex verification | SA-P19 | no `yandex-verification` meta in the head | `docusaurus.config.ts` themeConfig.metadata | — | live ✓ (below) |
| Body 3 / comment 2 item 1: 48 tag pages crawled, not indexed | SA-P32 | 150 generated tag pages (`/tags/*`, `/feed/tags/*`) in every locale, thin lists | `tags:` removed from all 520 front matters; `src/data/seo-removed-paths.json` (155 paths) through `@docusaurus/plugin-client-redirects` | `redirects every removed path in every locale` | live ✓ (below) |
| Comment 2 item 2: feeds, llms.txt, `.md` mirrors | SA-P29 | this host serves no `.md` mirror; feeds are expected in "crawled, not indexed" | no change needed on the docs host | — | `find build -name '*.md'` → none |
| Comment 1: FAQPage JSON-LD | AI-03 | FAQ page shows 17 questions with no FAQPage data | `src/plugins/faqJsonLd.ts` (postBuild, reads the rendered page, every locale) | `FAQPage data on every FAQ page` | live ✓ (below) |
| Owner decision: slash form | SA-P26/P27 | `trailingSlash: false` on GitHub Pages: canonicals without the slash, every URL a 301 hop | `trailingSlash: true`; absolute links slashed in `static/llms.txt`, the website, the CLI README, the dummy | `self-canonical in the slashed form` | live ✓ (below) |
| Found by the contract test | SA-P05 | `/search/` (local search results) listed in all ten sitemaps | `src/plugins/sitemapAlternates.ts` drops it | `lists exactly the canonical pages` | live ✓ (below) |

Overruled by owner law: comment 2 item 1 asked for `noindex,follow` on tag pages → the pages are switched off and
their URLs redirect to the page that carried the tag (owner, 2026-11-27: no `noindex` on public pages). GitHub Pages
cannot send an HTTP 301, so the plugin writes a canonical + `meta refresh` page, which Google treats as a permanent
redirect.

### Live proof (2026-11-27, cache bypassed)

- Served bundle `main.123a2624.js` = local build.
- `yandex-verification" content="bfb02722189028cf"` in the home page head.
- `/faq` → 301 → `/faq/`; `/faq/`, `/ar/faq/`, `/ur/faq/`: 200, self-canonical with the slash, robots `index, follow`, `FAQPage` in the initial HTML (17 questions per locale, in that locale's words).
- `/tags/bashrc/` → `/modes/doctor/`, `/es/tags/whiptail/` → `/es/getting-started/requirements/`, `/feed/tags/desktop/` → `/feed/`, `/tags/` → `/` (meta refresh + canonical); `/tags/bashrc` → 301 → `/tags/bashrc/`.
- `sitemap.xml`: 98 URLs, every one slashed, 0 tag or search URLs; robots.txt names all ten sitemaps.
- Automation browser, 1440 and 390, `/`, `/faq/`, `/ar/faq/`, `/ur/reference/modes-matrix/`, `/ja/compare/bleachbit/`: 10 loads, 0 problems.
- Release record docs 1.2.1 (previous 1.2.0); IndexNow 200 for 2,530 URLs (every locale's sitemap plus every redirected tag URL).
- Contract test `yarn test:seo` 6/6, seen failing on a deleted redirect and a slashless canonical.

### Pending

| Box | Why not done | Who | Next action |
|---|---|---|---|
| Body 2: project page on aoneahsan.com | lives in the portfolio repo (`aoneahsan-portfolio-ahsan-mahmood-portfolio-app#1`) | that repo's session | link it from the docs and the website once it exists |
| Body 3 (2): cut or noindex boilerplate | overruled: white-label and compare pages stay indexable | — | made specific instead (website: verify-license, compare pages) |
| Indexing itself | Google decides | daily audit | Validate fix in Search Console |

### Retest

```bash
curl -s https://linux-cleanup-docs.aoneahsan.com/ | grep -o '<meta name="yandex-verification"[^>]*>'
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://linux-cleanup-docs.aoneahsan.com/faq   # 301 → /faq/
curl -s https://linux-cleanup-docs.aoneahsan.com/faq/ | grep -o '<link rel="canonical"[^>]*>'
curl -s https://linux-cleanup-docs.aoneahsan.com/faq/ | grep -c '"FAQPage"'
curl -s https://linux-cleanup-docs.aoneahsan.com/tags/bashrc/ | grep -o 'http-equiv="refresh"[^>]*>'
curl -s https://linux-cleanup-docs.aoneahsan.com/sitemap.xml | grep -c '/tags/\|/search/'    # 0
```

### 2026-12-21 · seo-submit · docs

- IndexNow: 1020 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-22 · seo-submit · docs

- IndexNow: 1020 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-23 · seo-submit · docs

- IndexNow: 1020 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: 20 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: 369 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-25 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-25 · seo-submit · docs

- IndexNow: 30 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)
