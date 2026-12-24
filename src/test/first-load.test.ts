/**
 * First-load gate: what a visitor's phone must fetch before a page works, read from the built HTML of each locale's home.
 * Each limit sits just above the size measured on 2026-12-24 (3 scripts, 582 to 625 KB of script, the largest 392 KB), so ordinary growth passes and one careless
 * import does not. Raise one only after every cut has been tried, and write the reason in `PERFORMANCE.md`.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const OUT = path.resolve(__dirname, '../..', 'build');
const LOCALES = ['', 'ar', 'es', 'fr', 'hi', 'ja', 'pt-BR', 'ru', 'ur', 'zh-Hans'];
/** Japanese and Chinese list a hundred font slices in their stylesheet; the browser fetches only the slices a page needs. */
const SLICED = new Set(['ja', 'zh-Hans']);
const KB = 1000;
const LIMIT = { scripts: 4, scriptBytes: 655 * KB, oneScript: 425 * KB, css: 100 * KB, cssSliced: 210 * KB, fonts: 200 * KB };

function firstLoad(html: string) {
  const tags = html.match(/<(?:link|script)\b[^>]*>/g) ?? [];
  const files = (wanted: (tag: string) => boolean): number[] => {
    const urls = tags.filter(wanted).flatMap((tag) => /(?:href|src)="(\/[^"?]+)/.exec(tag)?.[1] ?? []);
    return [...new Set(urls)].map((url) => path.join(OUT, url)).filter((file) => existsSync(file)).map((file) => statSync(file).size);
  };
  return {
    scripts: files((tag) => tag.startsWith('<script') || tag.includes('modulepreload')),
    css: files((tag) => tag.includes('rel="stylesheet"')),
    fonts: files((tag) => tag.includes('as="font"')),
  };
}
const sum = (sizes: number[]): number => sizes.reduce((total, size) => total + size, 0);

describe.each(LOCALES)('first load of /%s', (locale) => {
  const load = firstLoad(readFileSync(path.join(OUT, locale, 'index.html'), 'utf8'));

  it('finds the page’s scripts and styles', () => {
    expect(load.scripts.length).toBeGreaterThan(0);
    expect(load.css.length).toBeGreaterThan(0);
  });

  it('stays inside the script budget', () => {
    expect(load.scripts.length).toBeLessThanOrEqual(LIMIT.scripts);
    expect(sum(load.scripts)).toBeLessThanOrEqual(LIMIT.scriptBytes);
    expect(Math.max(...load.scripts)).toBeLessThanOrEqual(LIMIT.oneScript);
  });

  it('stays inside the style and font budget', () => {
    expect(sum(load.css)).toBeLessThanOrEqual(SLICED.has(locale) ? LIMIT.cssSliced : LIMIT.css);
    expect(sum(load.fonts)).toBeLessThanOrEqual(LIMIT.fonts);
  });
});
