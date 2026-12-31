# Package and build notes

The local site uses Yarn 4 and Docusaurus 3. The dependency roles are recorded in `package.json`: Docusaurus
builds the static site, React renders its pages, the local-search theme indexes published docs, and TypeScript
checks the config and source.

## 2026-12-31: every package at its latest

- **`package.json`:** 1 updated; no majors.
- Node 26.15.1; indirect packages refreshed inside their ranges.
- `rtlcss` stays at 4.5: 4.6 silently drops the right-to-left layout in Docusaurus 3.10.
- This section replaces older notes below that say otherwise.

## Direct packages (2026-12-25)

| Package | Version |
|---|---|
| `@docusaurus/core` | 3.10.2 |
| `@docusaurus/module-type-aliases` | 3.10.2 |
| `@docusaurus/plugin-client-redirects` | 3.10.2 |
| `@docusaurus/plugin-content-docs` | 3.10.2 |
| `@docusaurus/preset-classic` | 3.10.2 |
| `@docusaurus/theme-common` | 3.10.2 |
| `@docusaurus/theme-mermaid` | 3.10.2 |
| `@docusaurus/types` | 3.10.2 |
| `@docusaurus/utils` | 3.10.2 |
| `@easyops-cn/docusaurus-search-local` | 0.55.3 (patched) |
| `@mdx-js/react` | 3.1.1 |
| `@supabase/realtime-js` | 2.121.0 |
| `@types/react` | 19.3.4 |
| `@types/react-dom` | 19.3.0 |
| `cheerio` | 1.2.0 |
| `clsx` | 2.1.1 |
| `prism-react-renderer` | 2.4.1 |
| `react` | 19.3.1 |
| `react-dom` | 19.3.1 |
| `strata-storage` | 5.0.1 |
| `typescript` | 7.1.2 |
| `vite` | 8.4.6 |
| `vitest` | 5.1.2 |

**The search patch** (`.yarn/patches/`, `@easyops-cn/docusaurus-search-local` 0.55.3). Why: the box took the focus back from
a reader who had already moved on, and its label was English in every language. Recheck at every release of the package.
Remove it when a release does both; then `yarn typecheck`, a build, and tab past the search box on `/ur/`.

The two `tar` advisories `yarn npm audit -R` still lists (GHSA-343g-5v7x-x325, GHSA-9239-v992-p74f; fixed in tar 8) come
through `fsevents` → `node-gyp` 13.1.0, a macOS-only build tool that asks for `tar ^7`. Nothing of it is in a build or on a
visitor's machine. Recheck when node-gyp moves to tar 8; there is no pin or override to remove.

## 2026-12-03 — current toolchain and web storage

Node is pinned to 26.14.0 LTS and Yarn to 4.19.0. The current direct-package pass moves
`@supabase/realtime-js` to 2.120.0 (release broadcasts), `strata-storage` to 4.0.1 (the manual's local notice
and update state), React types to 19.3.3 and Vite to 8.4.1. Docusaurus remains on its latest stable 3.10.2.
Strata 4 changes its native Capacitor target; this docs site uses its unchanged web `defineStorage`,
`getSync` and `setSync` API. `src/clientModules/siteChrome.ts` retains `keyPrefix: false` and the existing
namespace, preserving physical keys already written by the site. This repo has no `typescript-eslint`, so
TypeScript 7.0.2 remains in use with the existing strict typecheck. No other direct dependency changed.

The `build` script disables Node's experimental Web Storage global during static rendering. On Node 26,
Docusaurus's `eval` dependency enumerates that global and Node prints an `ExperimentalWarning` when no
`--localstorage-file` is set. Static rendering does not need Web Storage. Recheck this setting when
Docusaurus stops enumerating the global or Node makes Web Storage non-experimental; then remove the flag.

## 2026-11-16 — Node 26.13.1 and latest stable

- Node 26.13.1 LTS: `.nvmrc` added, `engines.node` `>=18.0.0` → `>=26.13.1`.
- `npx -y npm-check-updates -u`: Docusaurus 3.10.1 → 3.10.2, React 19.2.7 → 19.3.1, local search 0.55.3, and
  TypeScript 6.0 → **7.0.2**. This site has no typescript-eslint and no Capacitor, so the fleet's 6.0 pin does not
  apply here.
- TypeScript 7 removed `baseUrl`, which `@docusaurus/tsconfig` still sets (TS5102). The package and the `extends`
  are gone; `tsconfig.json` carries the same options without `baseUrl` (relative `paths` still resolve), and the old
  `ignoreDeprecations` line went with it. A planted type error in `sidebars.ts` fails `yarn typecheck`.
