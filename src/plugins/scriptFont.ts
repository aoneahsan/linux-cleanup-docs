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

/** The head tags for one locale: an optional preload of its script subset, then its stylesheet. */
export function scriptFontTags(siteDir: string, locale: string): { tagName: string; attributes: Record<string, string> }[] {
  const font = FONTS[locale];
  if (!font) return [];
  const href = `/fonts/${font}/font.css`;
  const css = readFileSync(path.join(siteDir, 'static', href), 'utf8');
  const tags: { tagName: string; attributes: Record<string, string> }[] = [];
  // The files cut for these pages end in `-400-700`: the script's letters and the basic Latin beside them.
  for (const file of new Set([...css.matchAll(/url\((\/fonts\/[^)]+-400-700\.woff2)\)/g)].map((m) => m[1]))) {
    tags.push({ tagName: 'link', attributes: { rel: 'preload', href: file, as: 'font', type: 'font/woff2', crossorigin: 'anonymous', fetchpriority: 'high' } });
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
