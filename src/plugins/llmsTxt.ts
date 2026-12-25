/**
 * `/llms.txt`: the hand-written facts in `src/data/llms.txt`, with every page of the site listed where `{{pages}}`
 * stands. `{{site}}` is this language's home address. The list used to be typed by hand and missed each new part of the site (comparisons, licensing, ecosystem).
 *
 * Manual pages come from the sidebar with their own titles and descriptions. The pages no sidebar holds (ecosystem,
 * about the developer) are read from the HTML this build has just written.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { LoadedContent as DocsContent } from '@docusaurus/plugin-content-docs';
import type { LoadContext, Plugin } from '@docusaurus/types';
import { load } from 'cheerio';

import { groupsOf, type MapGroup, type MapPage } from './sitemapPage';

/** Built pages outside the sidebar that belong in the list. */
const APART = /^(?:about-developer|ecosystem(?:\/[a-z0-9-]+)?)\/?$/;

export default function llmsTxt(context: LoadContext): Plugin {
  let groups: MapGroup[] = [];
  const line = (page: MapPage): string =>
    `- [${page.title}](${context.siteConfig.url}${page.permalink.replace(/\/?$/, '/')})${page.description ? `: ${page.description}` : ''}`;

  return {
    name: 'llms-txt',
    async allContentLoaded({ allContent }) {
      const docs = allContent['docusaurus-plugin-content-docs']?.default as DocsContent | undefined;
      const version = docs?.loadedVersions[0];
      if (!version) throw new Error('llmsTxt: the docs plugin must be on');
      groups = groupsOf(version);
    },
    async postBuild({ outDir, routesPaths, siteDir, baseUrl }) {
      const apart = [...new Set(routesPaths.map((route) => route.slice(baseUrl.length).replace(/\/$/, '')))]
        .filter((route) => APART.test(route))
        .sort()
        .map((route): MapPage => {
          const $ = load(readFileSync(path.join(outDir, route, 'index.html'), 'utf8'));
          return {
            permalink: `${baseUrl}${route}`,
            title: $('h1').first().text().trim(),
            description: $('meta[name="description"]').attr('content')?.trim() ?? '',
          };
        });
      const sections = [...groups.map((g) => ({ label: g.label ?? 'linux-cleanup docs', pages: g.pages })), { label: 'More from Zaions', pages: apart }];
      const pages = sections.map((s) => `## ${s.label}\n\n${s.pages.map(line).join('\n')}`).join('\n\n');
      const facts = readFileSync(path.join(siteDir, 'src/data/llms.txt'), 'utf8');
      writeFileSync(path.join(outDir, 'llms.txt'), facts.replace('{{pages}}', () => pages).replace('{{site}}', () => `${context.siteConfig.url}${baseUrl}`));
    },
  };
}
