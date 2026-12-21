/**
 * Locale alternates for search engines (aoneahsan-cccs-seo-aeo-standard, contract line 5). Docusaurus writes one
 * sitemap per locale with no hreflang alternates, and robots.txt names only the English one.
 *
 * - `withAlternates` is the preset's `sitemap.createSitemapItems`: each item gets a `links` entry per shipped locale
 *   plus `x-default` (English), which the `sitemap` library writes as `xhtml:link` alternates.
 * - `robotsSitemaps` is a plugin: the English build lists every locale sitemap in robots.txt.
 *
 * Every locale ships the same routes (the build refuses an incomplete locale, src/data/localeReady.ts), so an
 * alternate is the same path under the other locale's prefix. The root sitemap.xml also lists every locale's copy of
 * each page, dated by the newest commit of its translated source, so one file names every page (as robots.txt does).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';
import type { PluginOptions } from '@docusaurus/plugin-sitemap';

type CreateItems = NonNullable<PluginOptions['createSitemapItems']>;
type Route = Parameters<CreateItems>[0]['routes'][number];

/** The day (YYYY-MM-DD) of the newest commit touching any of `files`, or null when Git has none. */
function gitDay(files: readonly string[]): string | null {
  const present = files.filter((f) => existsSync(f));
  if (!present.length) return null;
  return execFileSync('git', ['log', '-1', '--format=%cs', '--', ...present], { encoding: 'utf8' }).trim() || null;
}

/** The newest release post's day, from the dated blog file names (the /feed pages list exactly these). */
function newestPost(): string | null {
  return readdirSync('blog').map((f) => f.slice(0, 10)).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).sort().at(-1) ?? null;
}

/** Each route's source file, by path; nested routes included. */
function sources(routes: readonly Route[], out = new Map<string, string>()): Map<string, string> {
  for (const r of routes) {
    if (r.metadata?.sourceFilePath) out.set(r.path, r.metadata.sourceFilePath);
    if (r.routes) sources(r.routes, out);
  }
  return out;
}

/** The file a locale serves in place of an English source file (the same file when nothing is translated per file). */
function translated(source: string, code: string): string[] {
  if (source.startsWith('docs/')) return [`i18n/${code}/docusaurus-plugin-content-docs/current/${source.slice(5)}`];
  if (source.startsWith('blog/')) return [`i18n/${code}/docusaurus-plugin-content-blog/${source.slice(5)}`];
  if (source.startsWith('src/data/ecosystem/')) return [`src/data/ecosystem/${code}.json`, 'src/data/ecosystem.json'];
  return [source, `i18n/${code}/code.json`];
}

/** `ready`: shipped locale codes, the default (root URL) first. `lang`: a code's hreflang value. */
export function withAlternates(ready: readonly string[], lang: (code: string) => string): CreateItems {
  const [root, ...others] = ready;
  return async (params) => {
    // The local search results page is a tool, not content; it stays out of every sitemap (SA, docs skill).
    const items = (await params.defaultCreateSitemapItems(params)).filter((item) => !/\/search\/?$/.test(new URL(item.url).pathname));
    const prefixed = (pathname: string) => others.includes(pathname.split('/')[1] ?? '');
    const rootBuild = !items.some((item) => prefixed(new URL(item.url).pathname));
    const source = sources(params.routes);
    const post = newestPost();
    const withLinks = items.flatMap((item) => {
      const url = new URL(item.url);
      const first = url.pathname.split('/')[1] ?? '';
      const rest = others.includes(first) ? url.pathname.slice(first.length + 1) || '/' : url.pathname;
      const at = (code: string): string =>
        url.origin + (code === root ? rest : rest === '/' ? `/${code}/` : `/${code}${rest}`);
      const links = ready.map((code) => ({ lang: lang(code), url: at(code) }));
      links.push({ lang: 'x-default', url: at(root) });
      // Release-post lists have no source file of their own: they change when a post is added.
      const own = item.lastmod ?? (/^\/feed\//.test(rest) ? post : null);
      const entry = { ...item, lastmod: own, links };
      if (!rootBuild) return [entry];
      const file = source.get(url.pathname) ?? source.get(url.pathname.replace(/\/$/, ''));
      return [entry, ...others.map((code) => ({ ...item, url: at(code), lastmod: (file ? gitDay(translated(file, code)) : null) ?? own, links }))];
    });
    // The human site map lists every page: it changes when any of them does.
    const newest = withLinks.map((i) => i.lastmod ?? '').sort().at(-1) || null;
    return withLinks.map((i) => (i.lastmod || !/\/sitemap\/$/.test(new URL(i.url).pathname) ? i : { ...i, lastmod: newest }));
  };
}

/** Lists every non-default locale's sitemap in the root robots.txt, after the English build. */
export function robotsSitemaps(ready: readonly string[]) {
  return function plugin(context: LoadContext): Plugin {
    return {
      name: 'robots-sitemaps',
      postBuild({ outDir }) {
        const { siteConfig, i18n } = context;
        if (i18n.currentLocale !== i18n.defaultLocale) return;
        const robots = path.join(outDir, 'robots.txt');
        if (!existsSync(robots)) return;
        const origin = siteConfig.url.replace(/\/$/, '');
        const text = readFileSync(robots, 'utf8').trimEnd();
        const lines = ready
          .filter((c) => c !== i18n.defaultLocale)
          .map((c) => `Sitemap: ${origin}/${c}/sitemap.xml`)
          .filter((l) => !text.includes(l));
        if (lines.length) writeFileSync(robots, `${text}\n${lines.join('\n')}\n`);
      },
    };
  };
}
