/**
 * Marks a Markdown link that is all its list item, table cell or paragraph holds, so CSS can give it a full touch target. CSS
 * alone cannot: `:only-child` ignores text, so it also matches a link in the middle of a sentence.
 */
interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const solid = (node: HastNode): HastNode[] => (node.children ?? []).filter((c) => c.type !== 'text' || (c.value ?? '').trim() !== '');

function walk(node: HastNode): void {
  if (node.tagName === 'li' || node.tagName === 'td' || node.tagName === 'p') {
    let kids = solid(node);
    if (kids.length === 1 && kids[0]?.tagName === 'p') kids = solid(kids[0]);
    const link = kids.length === 1 ? kids[0] : undefined;
    if (link?.tagName === 'a') link.properties = { ...link.properties, className: ['lc-lone-link'] };
  }
  node.children?.forEach(walk);
}

/** Rehype plugin: adds `lc-lone-link` to every link that stands alone in its list item, table cell or paragraph. */
export default function rehypeLoneLinks(): (tree: HastNode) => void {
  return (tree) => walk(tree);
}
