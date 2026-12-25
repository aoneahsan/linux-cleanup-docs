/**
 * The fleet link law for every Markdown link on this site (rules/seo-aeo-ranking.md): our own products, profiles and
 * listings stay followed; every other external link gets `rel="nofollow noopener"`. Applied at build time as a rehype
 * step, so a new page can never ship a followed third-party link.
 */

import roster from './ecosystem.json';

/** Hosts and path prefixes we own (ecosystem/owner-profile.json `ownedHosts`). */
const OWNED: readonly RegExp[] = [
  /^(?:[a-z0-9-]+\.)*aoneahsan\.com$/,
  /^(?:[a-z0-9-]+\.)*zaions\.com$/,
  /^(?:www\.)?trizlink\.com$/,
  /^(?:[a-z0-9-]+\.)*lifewellapp\.com$/,
  /^(?:[a-z0-9-]+\.)*playrentparty\.com$/,
  /^(?:[a-z0-9-]+\.)*nativeupdate\.com$/,
  /^(?:[a-z0-9-]+\.)*emporacommerce\.com$/,
];
const OWNED_PREFIXES: readonly string[] = [
  'github.com/aoneahsan',
  'www.linkedin.com/in/aoneahsan',
  'linkedin.com/in/aoneahsan',
  'www.npmjs.com/~aoneahsan',
  'www.npmjs.com/package/linux-cleanup',
  'play.google.com/store/apps/details?id=com.aoneahsan.',
  // Our other products' own addresses (their npm packages and repositories), from the vendored roster.
  ...roster.products.flatMap((p) => [p.liveUrl, p.docsUrl]).filter((u): u is string => typeof u === 'string' && u !== '').map((u) => u.replace(/^https?:\/\//, '')),
];

/** True when `href` points at a site we own. Relative and non-http links are internal. */
export function isOwnedLink(href: string): boolean {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return true;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;
  const host = url.hostname.toLowerCase();
  if (OWNED.some((re) => re.test(host))) return true;
  const hostPath = `${host}${url.pathname}${url.search}`;
  return OWNED_PREFIXES.some((p) => hostPath.startsWith(p));
}

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  /** A tag typed as HTML inside an MDX page arrives as JSX, with its own name and attribute list. */
  name?: string | null;
  attributes?: { type: string; name?: string; value?: unknown }[];
  data?: unknown;
}

/**
 * Turns an `<a>` typed as HTML into an ordinary link, so it follows this law and is drawn by the same link component as
 * a Markdown link, with the same "opens in a new tab" for screen readers.
 */
function plainLink(node: HastNode): void {
  if (!node.type.startsWith('mdxJsx') || node.name !== 'a') return;
  const attributes = node.attributes ?? [];
  if (attributes.some((a) => a.type !== 'mdxJsxAttribute' || typeof a.value !== 'string')) return;
  node.type = 'element';
  node.tagName = 'a';
  node.properties = Object.fromEntries(attributes.map((a) => [a.name ?? '', a.value]));
  delete node.name;
  delete node.attributes;
  // MDX marks typed tags here so its component map skips them; an ordinary link must not carry the mark.
  delete node.data;
}

function walk(node: HastNode): void {
  plainLink(node);
  if (node.type === 'element' && node.tagName === 'a') {
    const href = node.properties?.['href'];
    if (typeof href === 'string' && !isOwnedLink(href)) {
      node.properties = { ...node.properties, rel: ['nofollow', 'noopener'] };
    }
  }
  node.children?.forEach(walk);
}

/** Rehype plugin: adds `nofollow noopener` to every external link outside the owned list. */
export default function rehypeLinkLaw(): (tree: HastNode) => void {
  return (tree) => walk(tree);
}
