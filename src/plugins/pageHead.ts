/**
 * The last word on every built page's head. GitHub Pages cannot send response headers, so the script rules travel in a
 * meta tag: this site's own files, the inline scripts this build wrote (by hash) and Google's counting script, nothing
 * else. The unknown-address page also loses the tags that would name `/404.html/` as a real page.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from '@docusaurus/types';

const INLINE = /<script(?![^>]*\bsrc=)(?![^>]*\btype="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g;
const NAMES_A_PAGE = /<(?:link|meta)\b(?=[^>]*(?:rel="canonical"|\bhreflang=|property="og:url"|property="og:locale))[^>]*>/gi;

/** The page's script rules, with one hash per inline script it carries. */
export function scriptRules(html: string): string {
  const hashes = [...new Set([...html.matchAll(INLINE)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`))];
  return [
    `script-src 'self' ${hashes.join(' ')} https://www.googletagmanager.com`.replace(/ {2,}/g, ' '),
    "worker-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
  ].join('; ');
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : name.endsWith('.html') ? [full] : [];
  });
}

export default function pageHead(): Plugin {
  return {
    name: 'page-head',
    postBuild({ outDir }) {
      for (const file of walk(outDir)) {
        let html = readFileSync(file, 'utf8');
        if (html.includes('http-equiv="Content-Security-Policy"')) continue; // another locale's build already did it
        if (path.basename(file) === '404.html') html = html.replace(NAMES_A_PAGE, '');
        const meta = `<meta http-equiv="Content-Security-Policy" content="${scriptRules(html)}">`;
        writeFileSync(file, html.replace(/<meta charset="[^"]*">/i, (charset) => charset + meta));
      }
    },
  };
}
