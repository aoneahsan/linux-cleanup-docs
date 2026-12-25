import { createHash } from 'node:crypto';
/**
 * Build-output SEO contract (search audit 2026-11-27, linux-cleanup-docs#1). Runs over `build/` after `yarn build`,
 * so it checks what GitHub Pages will serve, in every locale:
 *
 * - no public page is `noindex`; each has one title, one description and one self-canonical in the slashed form;
 * - every sitemap URL is a canonical page that exists in the output, and every canonical page is in a sitemap;
 * - every JSON-LD block parses, and the FAQ page carries FAQPage data;
 * - every removed path (the old tag pages) is a redirect page in every locale;
 * - the config keeps `trailingSlash: true` and throws on broken links;
 * - (2026-12-18, aoneahsan/projects-finalization-record#2) every page names the owner and Zaions in its JSON-LD and
 *   carries the "More from Zaions" band (the main products, in the owner's order, followed) and footer links to /ecosystem/ and the
 *   website's /pricing, except /ecosystem/ itself, which lists every row; external links follow the link law; no client script holds the
 *   site's local path; and each locale's home passes the docs-home rules, counted only from what a reader sees.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { load, type CheerioAPI } from 'cheerio';
import { describe, expect, it } from 'vitest';

import REMOVED from '../data/seo-removed-paths.json';
import roster from '../data/ecosystem.json';
import { isOwnedLink } from '../data/linkLaw';

const ROOT = path.resolve(__dirname, '../..');
const BUILD = path.join(ROOT, 'build');
/** The docs home's last_update date, from its front matter, so a real edit and this test move together. */
const HOME_UPDATED = /\n\s+date:\s*(\d{4}-\d{2}-\d{2})/.exec(readFileSync(path.join(ROOT, 'docs/intro.md'), 'utf8'))?.[1] ?? 'missing';
const ORIGIN = 'https://linux-cleanup-docs.aoneahsan.com';
/** linux-cleanup on the builder's portfolio. */
const PROJECT_PAGE_URL = 'https://aoneahsan.com/projects/com.aoneahsan.linuxcleanup';
/** The owner's order (2026-12-19): main products by `mainOrder`, then, on /ecosystem only, the rest by id. */
const MAIN = roster.products.flatMap((p) => (typeof p.mainOrder === 'number' ? [{ id: p.id, at: p.mainOrder }] : [])).sort((a, b) => a.at - b.at).map((p) => p.id);
const ALL = [...MAIN, ...roster.products.map((p) => p.id).filter((id) => !MAIN.includes(id)).sort()];
/** Pages that are not content: the 404 page and the local search results page. */
const NOT_CONTENT = new Set(['404.html', 'search/index.html']);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : name.endsWith('.html') ? [full] : [];
  });
}

const LOCALES = readdirSync(BUILD).filter((d) => existsSync(path.join(BUILD, d, 'sitemap.xml')));
const html = walk(BUILD).map((file) => ({ rel: path.relative(BUILD, file), text: readFileSync(file, 'utf8') }));
const isRedirect = (text: string): boolean => /http-equiv="refresh"/i.test(text);
const pages = html.filter((p) => !isRedirect(p.text) && !NOT_CONTENT.has(p.rel.replace(/^[a-zA-Z-]+\/(?=(404\.html|search\/))/, '')));

/** The page as a reader sees it: hidden wrappers (and a closed `<details>` apart from its summary) cut out. */
function visible(text: string): CheerioAPI {
  const $ = load(text);
  $('script, style, noscript, template, [hidden], [inert], [aria-hidden="true"]').remove();
  $('[style]').filter((_, el) => /display\s*:\s*none|visibility\s*:\s*hidden/i.test($(el).attr('style') ?? '')).remove();
  $('details:not([open])').children(':not(summary)').remove();
  return $;
}

/** Parsing every built page (1,000+ across the locales) takes several seconds; the default 5 s is too tight. */
const PARSE_ALL_MS = 60_000;

const words = (s: string): number => s.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length;

/** The URL a built file is served at, in the slashed form. */
function urlOf(rel: string): string {
  return `${ORIGIN}/${rel.replace(/index\.html$/, '').replace(/\.html$/, '/')}`;
}

/** The product ids a list of cards shows, in order, read from each card's Details link. */
const cardIds = ($: CheerioAPI, scope: string): string[] =>
  $(`${scope} a`).toArray().flatMap((a) => /\/ecosystem\/([a-z0-9-]+)\/$/.exec($(a).attr('href') ?? '')?.[1] ?? []);

describe('docs build output', () => {
  it('is a full build', () => {
    expect(pages.length).toBeGreaterThan(200);
  });

  it('keeps every public page indexable, with one title, description and self-canonical', () => {
    const bad: string[] = [];
    for (const p of pages) {
      const robots = p.text.match(/<meta[^>]+name="robots"[^>]*>/gi) ?? [];
      const canon = [...p.text.matchAll(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/gi)].map((m) => m[1]);
      const titles = p.text.match(/<title[^>]*>/gi) ?? [];
      const descs = p.text.match(/<meta[^>]+name="description"[^>]*>/gi) ?? [];
      if (robots.some((r) => /noindex/i.test(r))) bad.push(`${p.rel}: noindex`);
      if (titles.length !== 1) bad.push(`${p.rel}: ${titles.length} titles`);
      if (descs.length !== 1) bad.push(`${p.rel}: ${descs.length} descriptions`);
      if (canon.length !== 1 || canon[0] !== urlOf(p.rel)) bad.push(`${p.rel}: canonical ${canon.join(' ')}`);
    }
    expect(bad).toEqual([]);
  });

  it('names no address on the unknown-address pages, and keeps the search pages out of the index', () => {
    const lost = html.filter((p) => path.basename(p.rel) === '404.html');
    const search = html.filter((p) => /(^|\/)search\/index\.html$/.test(p.rel) && !isRedirect(p.text));
    expect(lost.length).toBeGreaterThan(0);
    expect(search.length).toBeGreaterThan(0);
    expect(lost.filter((p) => /rel="canonical"|hreflang=|property="og:url"/i.test(p.text)).map((p) => p.rel)).toEqual([]);
    const robots = (text: string): string[] => [...text.matchAll(/<meta[^>]+name="robots"[^>]*>/gi)].map((m) => m[0]);
    expect(search.filter((p) => robots(p.text).length !== 1 || !/noindex/i.test(robots(p.text)[0] ?? '')).map((p) => p.rel)).toEqual([]);
  });

  it('lets each page run only the inline scripts it was built with', () => {
    // A redirect stub is written after every plugin and holds one fixed line, so it carries no rules.
    const bad = html.filter((p) => !isRedirect(p.text)).flatMap((p) => {
      const policy = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/i.exec(p.text)?.[1];
      if (!policy) return [`${p.rel}: no script rules`];
      return load(p.text)('script:not([src])').toArray().flatMap((el) => {
        if (/json/.test(el.attribs.type ?? '')) return [];
        const code = el.children.map((c) => ('data' in c ? c.data : '')).join('');
        return policy.includes(createHash('sha256').update(code).digest('base64')) ? [] : [`${p.rel}: an inline script is not allowed`];
      });
    });
    expect(bad).toEqual([]);
  }, PARSE_ALL_MS);

  it('lists exactly the canonical pages in the sitemaps', () => {
    const listed = new Set(
      ['', ...LOCALES.filter((l) => l !== 'sitemap.xml')].flatMap((l) => {
        const file = path.join(BUILD, l, 'sitemap.xml');
        return existsSync(file) ? [...readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? '') : [];
      }),
    );
    const canonical = new Set(pages.map((p) => urlOf(p.rel)));
    expect([...listed].filter((u) => !canonical.has(u))).toEqual([]);
    expect([...canonical].filter((u) => !listed.has(u))).toEqual([]);
  });

  it('ships JSON-LD that parses, and FAQPage data on every FAQ page', () => {
    const broken: string[] = [];
    for (const p of pages) {
      for (const m of p.text.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
        try {
          JSON.parse(m[1] ?? '');
        } catch {
          broken.push(p.rel);
        }
      }
      if (/SearchAction/.test(p.text)) broken.push(`${p.rel}: SearchAction with no search route contract`);
    }
    expect(broken).toEqual([]);
    const faqs = pages.filter((p) => /(^|\/)faq\/index\.html$/.test(p.rel));
    expect(faqs.length).toBeGreaterThanOrEqual(10);
    for (const f of faqs) expect(f.text, f.rel).toContain('"FAQPage"');
  });

  it('redirects every removed path in every locale', () => {
    const prefixes = ['', ...LOCALES.map((l) => `${l}/`)];
    const missing: string[] = [];
    for (const { from, to } of REMOVED) {
      for (const prefix of prefixes) {
        const file = path.join(BUILD, prefix, from.replace(/^\//, ''), 'index.html');
        if (!existsSync(file) || !readFileSync(file, 'utf8').includes(`/${prefix}${to.replace(/^\//, '')}`)) missing.push(`/${prefix}${from.replace(/^\//, '')}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('speaks each locale on the React pages too (/apps), with its ItemList', () => {
    const english = /Download the app|Read the docs|You're reading it/;
    const apps = pages.filter((p) => /(^|\/)apps\/index\.html$/.test(p.rel));
    expect(apps.length).toBe(LOCALES.length + 1);
    for (const a of apps) {
      expect(a.text, a.rel).toContain('"ItemList"');
      if (a.rel !== 'apps/index.html') expect(english.test(a.text.replace(/<script[\s\S]*?<\/script>/g, '')), a.rel).toBe(false);
    }
  });

  it('ships the human site map (/sitemap/) in every locale, linked to every page', () => {
    const maps = pages.filter((p) => /(^|\/)sitemap\/index\.html$/.test(p.rel));
    expect(maps.length).toBe(LOCALES.length + 1);
    const en = maps.find((m) => m.rel === 'sitemap/index.html')?.text ?? '';
    expect((en.match(/href="\/[^"]*\/"/g) ?? []).length).toBeGreaterThan(80);
  });

  it('keeps the slashed URL form and the link checker in the config', () => {
    const config = readFileSync(path.join(ROOT, 'docusaurus.config.ts'), 'utf8');
    expect(config).toMatch(/^\s*trailingSlash: true,/m);
    expect(config).toMatch(/onBrokenLinks: 'throw'/);
  });

  it('names the owner and Zaions in the JSON-LD of every page', () => {
    const missing = pages.filter((p) => !p.text.includes('"@id":"https://aoneahsan.com/#person"') || !p.text.includes('"@id":"https://zaions.com/#organization"'));
    expect(missing.map((p) => p.rel)).toEqual([]);
  });

  it('shows the "More from Zaions" band and footer links to /ecosystem/ and pricing on every page but /ecosystem/', () => {
    const productUrls = new Set(roster.products.map((p) => p.liveUrl));
    const bad: string[] = [];
    for (const p of pages) {
      const $ = visible(p.text);
      const footer = $('footer.footer');
      if (!footer.find('a').toArray().some((a) => /^(\/[a-zA-Z-]+)?\/ecosystem\/$/.test($(a).attr('href') ?? ''))) bad.push(`${p.rel}: no footer link to /ecosystem/`);
      if (!footer.find('a[href="https://linux-cleanup.aoneahsan.com/pricing"]').length) bad.push(`${p.rel}: no footer link to pricing`);
      // Search-audit "raise indexing odds", part 3: the aoneahsan.com project page, followed, on every page.
      const projectLinks = footer.find(`a[href="${PROJECT_PAGE_URL}"]`).toArray();
      if (!projectLinks.length) bad.push(`${p.rel}: no footer link to the project page`);
      else if (projectLinks.some((a) => /nofollow|ugc|sponsored/.test($(a).attr('rel') ?? ''))) bad.push(`${p.rel}: the project page link is not followed`);
      if (/(^|\/)ecosystem\/index\.html$/.test(p.rel)) continue;
      const followed = $('section.eco-band a')
        .toArray()
        .filter((a) => productUrls.has($(a).attr('href') ?? '') && !/nofollow/.test($(a).attr('rel') ?? ''));
      if (followed.length !== MAIN.length) bad.push(`${p.rel}: band has ${String(followed.length)} followed product links, not ${String(MAIN.length)}`);
      const order = cardIds($, 'section.eco-band');
      if (order.join() !== MAIN.join()) bad.push(`${p.rel}: band order ${order.join(' ')}`);
    }
    expect(bad).toEqual([]);
  }, PARSE_ALL_MS);

  it('lists every roster row on /ecosystem/, main products first, and never linux-cleanup itself', () => {
    expect(ALL).not.toContain('linux-cleanup');
    const lists = pages.filter((p) => /(^|\/)ecosystem\/index\.html$/.test(p.rel));
    expect(lists.length).toBe(LOCALES.length + 1);
    for (const p of lists) expect(cardIds(visible(p.text), 'ul.eco-grid'), p.rel).toEqual(ALL);
  });

  it('describes the builder as a person, not an app, with a button that names his address', () => {
    const own = pages.filter((p) => /(^|\/)ecosystem\/aoneahsan-portfolio\/index\.html$/.test(p.rel));
    expect(own.length).toBe(LOCALES.length + 1);
    for (const p of own) {
      expect(p.text, p.rel).toMatch(/"@type":"WebSite","about":\{"@type":"Person","@id":"https:\/\/aoneahsan\.com\/#person"/);
      // The site-wide graph names linux-cleanup as the app on every page; only a record of his own address counts here.
      const types = [...p.text.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)]
        .map((m) => JSON.parse(m[1] ?? '{}') as { '@type'?: string; url?: string })
        .filter((d) => d.url === 'https://aoneahsan.com')
        .map((d) => d['@type']);
      expect(types, p.rel).toEqual(['WebSite']);
      expect(visible(p.text)('main a.button--primary[href="https://aoneahsan.com"]').first().text(), p.rel).toContain('aoneahsan.com');
    }
  });

  it('follows our own links and nofollows everyone else, and says so when a link opens a new tab', () => {
    const bad = new Set<string>();
    const hints = new Map<string, string>();
    for (const p of pages) {
      const $ = load(p.text);
      const locale = $('html').attr('lang') ?? 'en-GB';
      if (!hints.has(locale)) hints.set(locale, (JSON.parse(readFileSync(path.join(__dirname, '../../i18n', locale, 'code.json'), 'utf8')) as Record<string, { message: string }>)['lc.newTab'].message);
      $('a[target="_blank"]').each((_, a) => {
        if (!$(a).text().includes(hints.get(locale) ?? '') && !$(a).find('svg[class*="iconExternalLink"][aria-label]').length) bad.add(`silent new tab: ${$(a).text()} (${p.rel})`);
      });
      $('a[href^="http"]').each((_, a) => {
        const href = $(a).attr('href') ?? '';
        const nofollow = /nofollow/.test($(a).attr('rel') ?? '');
        if (isOwnedLink(href) === nofollow) bad.add(`${nofollow ? 'nofollow on ours' : 'followed third party'}: ${href}`);
      });
    }
    expect([...bad].slice(0, 20)).toEqual([]);
  }, PARSE_ALL_MS);

  it('links each script locale\'s font in its static head, so the text never re-flows when a script adds it', () => {
    const fonts: Record<string, string> = { ar: 'noto-sans-arabic', ur: 'noto-nastaliq-urdu', hi: 'noto-sans-devanagari', ja: 'noto-sans-jp', 'zh-Hans': 'noto-sans-sc' };
    for (const [locale, font] of Object.entries(fonts).filter(([l]) => LOCALES.includes(l))) {
      const $ = load(readFileSync(path.join(BUILD, locale, 'index.html'), 'utf8'));
      expect($(`head link[rel="stylesheet"][href="/fonts/${font}/font.css"]`).length, locale).toBe(1);
      if (!['ja', 'zh-Hans'].includes(locale)) expect($(`head link[rel="preload"][as="font"][href^="/fonts/${font}/"]`).length, `${locale}: its script and its Latin`).toBe(2);
    }
    const en = load(readFileSync(path.join(BUILD, 'index.html'), 'utf8'));
    expect(en('head link[href^="/fonts/"]').length).toBe(0);
  });

  it('keeps the local site path and private record folders out of the client scripts', () => {
    const js = path.join(BUILD, 'assets', 'js');
    const leaks = readdirSync(js).filter((f) => f.endsWith('.js') && (/production-projects\/|all-projects-brand-kits/.test(readFileSync(path.join(js, f), 'utf8')) || readFileSync(path.join(js, f), 'utf8').includes(ROOT)));
    expect(leaks).toEqual([]);
  });

  describe('home pages', () => {
    const homes = pages.filter((p) => p.rel === 'index.html' || LOCALES.some((l) => p.rel === `${l}/index.html`));

    it('exist in every built locale', () => {
      expect(homes.length).toBe(LOCALES.length + 1);
    });

    for (const home of homes) {
      const $ = visible(home.text);
      const article = $('article .theme-doc-markdown');

      it(`${home.rel}: an intro, Start here (3-5 steps) and Popular guides (8-12), and in English 500+ visible words`, () => {
        expect(article.find('h1').length).toBe(1);
        const intro = article.children('h1, header').first().nextUntil('h2').filter('p').slice(0, 3).text();
        if (home.rel === 'index.html') {
          expect(words(intro)).toBeGreaterThanOrEqual(150);
          expect(words(intro)).toBeLessThanOrEqual(250);
          expect(words(article.text())).toBeGreaterThanOrEqual(500);
        }
        expect(article.find('h2#start-here').nextUntil('h2').find('tbody tr').length).toBeGreaterThanOrEqual(3);
        expect(article.find('h2#start-here').nextUntil('h2').find('tbody tr').length).toBeLessThanOrEqual(5);
        const guides = article.find('h2#popular-guides').nextUntil('h2').filter('ul').children('li');
        expect(guides.length).toBeGreaterThanOrEqual(8);
        expect(guides.length).toBeLessThanOrEqual(12);
      });

      it(`${home.rel}: 4-6 visible questions, word for word in its FAQPage JSON-LD`, () => {
        const visibleQs = article.find('h2#faq').nextUntil('h2').filter('h3').toArray().map((h) => $(h).text().replace(/\u200b/g, '').replace(/\s+/g, ' ').trim());
        expect(visibleQs.length).toBeGreaterThanOrEqual(4);
        expect(visibleQs.length).toBeLessThanOrEqual(6);
        const faq = [...home.text.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)]
          .map((m) => JSON.parse(m[1] ?? '{}') as { '@type'?: string; mainEntity?: { name: string }[] })
          .find((d) => d['@type'] === 'FAQPage');
        expect(faq?.mainEntity?.map((q) => q.name)).toEqual(visibleQs);
      });

      it(`${home.rel}: links to the website's pricing and download pages and shows its last-updated date`, () => {
        expect(article.find('a[href*="linux-cleanup.aoneahsan.com/"][href$="/pricing"]').length).toBeGreaterThan(0);
        expect(article.find('a[href*="linux-cleanup.aoneahsan.com/"][href$="/download"]').length).toBeGreaterThan(0);
        expect($(`time[datetime^="${HOME_UPDATED}"]`).length).toBeGreaterThan(0);
      });
    }
  });
});

describe('llms.txt', () => {
  /** Not listed: the release notes, which the feed carries, and the site map, which is the same list for people. */
  const LEFT_OUT = /^\/(?:feed|sitemap)\//;

  for (const dir of ['', ...LOCALES]) {
    it(`${dir || 'en'}: names every page of its sitemap, and only pages that exist`, () => {
      const base = dir ? `/${dir}` : '';
      const text = readFileSync(path.join(BUILD, dir, 'llms.txt'), 'utf8');
      expect(text).not.toContain('{{');
      const listed = [...text.matchAll(/\]\((https:\/\/linux-cleanup-docs\.aoneahsan\.com[^)]*)\)/g)].map((m) => (m[1] ?? '').slice(ORIGIN.length));
      const wanted = [...readFileSync(path.join(BUILD, dir, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
        .map((m) => (m[1] ?? '').slice(ORIGIN.length))
        .filter((url) => !LEFT_OUT.test(url.slice(base.length)) && (dir || !LOCALES.includes(url.split('/')[1] ?? '')));
      expect(wanted.filter((url) => !listed.includes(url))).toEqual([]);
      expect(listed.filter((url) => !existsSync(path.join(BUILD, url, 'index.html')))).toEqual([]);
    });
  }
});
