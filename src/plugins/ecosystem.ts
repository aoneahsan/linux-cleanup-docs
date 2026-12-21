/**
 * "More from Zaions" and "About the developer" on the docs site (aoneahsan-cccs-ecosystem-showcase,
 * aoneahsan-cccs-about-developer). For the locale being built it reads that locale's copy (vendored from the website's
 * catalogues), publishes the carousel's small data as global data, and adds /ecosystem, one page per product and
 * /about-developer as real routes, so each is prerendered, in the sitemap and in every locale. This product never
 * lists itself: the vendored roster leaves it out, and the filter below drops it again.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { aliasedSitePath } from '@docusaurus/utils';

export const CURRENT_PRODUCT_ID = 'linux-cleanup';

export interface RosterProduct {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  /** The owner's own order (projects-finalization-record/ecosystem/README.md, "Two lists, two places"). */
  readonly mainOrder?: number;
  /** The name after "Visit" when it is not `name` (the portfolio's button names its address). */
  readonly visitName?: string;
  readonly liveUrl: string;
  readonly facts: readonly { readonly id: string; readonly checked: string }[];
}

/** The one place this site orders the roster: main products by `mainOrder`, then the rest by id; never this one. */
function ordered(rows: readonly RosterProduct[]): RosterProduct[] {
  const order = (p: RosterProduct) => p.mainOrder ?? Infinity;
  return rows.filter((p) => p.id !== CURRENT_PRODUCT_ID).sort((a, b) => (order(a) === order(b) ? a.id.localeCompare(b.id, 'en') : order(a) - order(b)));
}

/** The copy's `kind` key: the roster category, except the two rows whose category is not a reader's word. */
function kindOf(p: RosterProduct): string {
  if (p.id === 'aoneahsan-portfolio') return 'person';
  return p.id === 'slackvault' ? 'slack-app' : p.category;
}

/** The time (ms) of the newest commit touching any of `files`; undefined when Git has none, so no date is invented. */
function lastChanged(siteDir: string, files: readonly string[]): number | undefined {
  const out = execFileSync('git', ['log', '-1', '--format=%ct', '--', ...files], { cwd: siteDir, encoding: 'utf8' }).trim();
  return out ? Number(out) * 1000 : undefined;
}

export default function ecosystemPages(context: LoadContext): Plugin {
  return {
    name: 'ecosystem-pages',
    async contentLoaded({ actions }) {
      const read = (p: string) => JSON.parse(readFileSync(path.join(context.siteDir, p), 'utf8')) as Record<string, unknown>;
      const roster = ordered(read('src/data/ecosystem.json').products as RosterProduct[]).map((p) => ({ ...p, kind: kindOf(p), visitName: p.visitName ?? p.name }));
      const copy = read(`src/data/ecosystem/${context.i18n.currentLocale}.json`) as {
        ecosystem: { band: Record<string, string>; footer: Record<string, string>; kind: Record<string, string>; products: Record<string, { card: string }> };
      };
      const e = copy.ecosystem;
      actions.setGlobalData({
        band: e.band,
        footer: e.footer,
        kind: e.kind,
        // `main` rows fill the band before the footer; /ecosystem lists them all.
        products: roster.map((p) => ({ id: p.id, name: p.name, visitName: p.visitName, kind: p.kind, main: p.mainOrder !== undefined, liveUrl: p.liveUrl, card: e.products[p.id]?.card ?? '' })),
      });
      // Generated data is referenced as @site/… (never an absolute path, which would ship this machine's folders).
      const data = async (name: string, value: unknown) => aliasedSitePath(await actions.createData(name, JSON.stringify(value)), context.siteDir);
      const copyModule = await data('ecosystem-copy.json', copy);
      const rosterModule = await data('ecosystem-roster.json', roster);
      const modules = { copy: copyModule, roster: rosterModule };
      // The pages' date for the sitemap: the newest commit of this locale's copy or the vendored roster.
      const metadata = { lastUpdatedAt: lastChanged(context.siteDir, [`src/data/ecosystem/${context.i18n.currentLocale}.json`, 'src/data/ecosystem.json']) };
      actions.addRoute({ path: `${context.baseUrl}ecosystem`, component: '@site/src/components/ecosystem/EcosystemPage', exact: true, modules, metadata });
      for (const p of roster) {
        const product = await data(`ecosystem-${p.id}.json`, p);
        actions.addRoute({ path: `${context.baseUrl}ecosystem/${p.id}`, component: '@site/src/components/ecosystem/EcosystemProductPage', exact: true, modules: { ...modules, product }, metadata });
      }
      actions.addRoute({ path: `${context.baseUrl}about-developer`, component: '@site/src/components/ecosystem/AboutDeveloperPage', exact: true, modules, metadata });
    },
  };
}
