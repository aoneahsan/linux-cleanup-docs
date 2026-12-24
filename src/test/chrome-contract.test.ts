/**
 * What the page frame owes a reader in all ten languages (product audit 2026-12-24, E-10 and E-14): the notice, the update
 * screen, the skip link and the new-tab hint speak the page's language, an unknown address lands on that language's
 * own 404, and every script font a page asks for early is a file that exists. Runs over `build/` and `i18n/`.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '../..');
const BUILD = path.join(ROOT, 'build');
const LOCALES = ['zh-Hans', 'hi', 'es', 'ar', 'fr', 'pt-BR', 'ru', 'ja', 'ur'];
const read = (rel: string): string => readFileSync(path.join(BUILD, rel), 'utf8');

/** The English of every sentence the frame's own script draws, as `translate({ id, message })` declares it. */
const FRAME = [...readFileSync(path.join(ROOT, 'src/clientModules/siteChrome.ts'), 'utf8').matchAll(/id: '(lc\.[^']+)',\s*message: (['"`])((?:(?!\2).)*)\2/g)].map((m) => ({ id: m[1], message: m[3] }));

describe('the page frame', () => {
  it('has its sentences in every language', () => {
    expect(FRAME.length, 'sentences found in siteChrome.ts').toBeGreaterThan(5);
    for (const locale of LOCALES) {
      const code = JSON.parse(readFileSync(path.join(ROOT, 'i18n', locale, 'code.json'), 'utf8')) as Record<string, { message: string }>;
      for (const { id, message } of FRAME) {
        expect(code[id]?.message, `${locale} ${id}`).toBeTruthy();
        expect(code[id].message, `${locale} ${id} is still English`).not.toBe(message);
      }
      for (const id of ['lc.newTab', 'theme.common.skipToMainContent']) expect(code[id]?.message, `${locale} ${id}`).toBeTruthy();
    }
  });

  it('hands an unknown address to the reader’s own language', () => {
    expect(read('404.html')).toContain("/404.html?from=");
    for (const locale of LOCALES) {
      const page = read(`${locale}/404.html`);
      expect(page, `${locale}/404.html puts the address back`).toContain('history.replaceState(null');
      expect(load(page)('meta[name="robots"]').attr('content'), `${locale}/404.html`).toContain('noindex');
      expect(load(page)('html').attr('lang'), `${locale}/404.html`).toBe(locale);
    }
    expect(read('index.html')).not.toContain('/404.html?from=');
  });

  it('asks early only for fonts that exist', () => {
    for (const locale of ['hi', 'ar', 'ur']) {
      const fonts = load(read(`${locale}/index.html`))('link[rel="preload"][as="font"]').map((_, el) => el.attribs.href).get();
      expect(fonts.length, `${locale} fonts`).toBeGreaterThan(0);
      for (const href of fonts) expect(existsSync(path.join(BUILD, decodeURI(href))), href).toBe(true);
    }
  });
});
