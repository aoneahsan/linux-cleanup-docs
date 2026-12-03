# Manual dependency currency — 2026-12-03

Scope: this public Docusaurus manual only. Keep the existing ten locales, GitHub Pages domain, release gate, search, and documented CLI claims. The published CLI and desktop version do not change in this pass.

1. Update `.nvmrc` and `package.json` to the current Node 26 LTS and Yarn 4; use npm-check-updates for stable direct packages, including Strata Storage 4. Resolve with Yarn and keep `yarn.lock` as the only local lockfile. TypeScript 7 stays because this repo has no typescript-eslint and its current typecheck supports it.
2. Compare Strata 4's release notes with `src/clientModules/siteChrome.ts`: preserve its `keyPrefix: false`, namespace and synchronous web storage format. Check the Supabase Realtime import/API. Update `docs/PACKAGES.md` and the root guide mirror; no content, database or schema migration is planned.
3. Run immutable install, `yarn typecheck`, `yarn build`, and `yarn test:seo`. Confirm the output has no `MANUAL-TASKS.md`, task plans, source maps, or local path leakage. Serve the built manual on its registered port and render home plus a reference page in Agent360 Chrome at desktop and 390 CSS px, with no console errors or horizontal overflow.
4. Commit and push `main`, publish the exact verified build to `gh-pages` with an ordinary fast-forward push and confirm the live pages and asset hash. Never use GitHub Actions, Firebase, force-push or `docusaurus deploy`. Do not create an OTA release.

Success: all direct dependencies are current stable, existing storage values remain reachable, required build/browser gates pass, and the live manual serves the new artifact. If the new artifact regresses, deploy the prior verified Pages artifact with a new normal commit; do not rewrite history. No owner decision is needed for these dependency changes.
