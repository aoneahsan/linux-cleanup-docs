/**
 * Each locale's script face (self-hosted Noto, SIL OFL) is linked in the `<head>` of that locale's static HTML, so
 * the text is set in it from the first paint instead of re-flowing when a script adds the stylesheet later (the
 * Arabic home moved by 0.46 CLS that way, 2026-12-22). Arabic, Urdu and Devanagari also preload their one script
 * subset; the CJK faces, split into a hundred subsets, are left to the stylesheet. Latin and Cyrillic pages load
 * nothing extra.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { LoadContext, Plugin } from '@docusaurus/types';

/** Locale → folder under `static/fonts/`. */
const FONTS: Readonly<Record<string, string>> = {
  'zh-Hans': 'noto-sans-sc',
  hi: 'noto-sans-devanagari',
  ar: 'noto-sans-arabic',
  ja: 'noto-sans-jp',
  ur: 'noto-nastaliq-urdu',
};

/** A font split into more faces than this is a CJK subset set; preloading one of them buys nothing. */
const MAX_PRELOAD_FACES = 5;

/** The head tags for one locale: an optional preload of its script subset, then its stylesheet. */
export function scriptFontTags(siteDir: string, locale: string): { tagName: string; attributes: Record<string, string> }[] {
  const font = FONTS[locale];
  if (!font) return [];
  const href = `/fonts/${font}/font.css`;
  const css = readFileSync(path.join(siteDir, 'static', href), 'utf8');
  const tags: { tagName: string; attributes: Record<string, string> }[] = [];
  if ((css.match(/@font-face/g) ?? []).length <= MAX_PRELOAD_FACES) {
    const file = /url\((\/fonts\/[^)]+\.woff2)\)/.exec(css)?.[1];
    if (!file) throw new Error(`scriptFont: no woff2 in ${href}`);
    tags.push({ tagName: 'link', attributes: { rel: 'preload', href: file, as: 'font', type: 'font/woff2', crossorigin: 'anonymous' } });
  }
  tags.push({ tagName: 'link', attributes: { rel: 'stylesheet', href } });
  return tags;
}

/** Docusaurus builds each locale on its own, so the current locale decides the tags. */
export default function scriptFont(context: LoadContext): Plugin {
  return {
    name: 'linux-cleanup-script-font',
    injectHtmlTags: () => ({ headTags: scriptFontTags(context.siteDir, context.i18n.currentLocale) }),
  };
}
