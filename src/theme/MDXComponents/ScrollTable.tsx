import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';

/**
 * A table in a box of its own that scrolls sideways when the table is wider than the page. While it scrolls it is a
 * keyboard stop, named by the heading above it, so the arrow keys reach the columns that are out of sight.
 */
export default function ScrollTable(props: ComponentPropsWithoutRef<'table'>): ReactNode {
  const box = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  const [heading, setHeading] = useState<string>();
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const above = [...document.querySelectorAll<HTMLElement>('article :is(h1, h2, h3, h4)[id]')]
      .filter((h) => h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    setHeading(above.at(-1)?.id);
    const sizes = new ResizeObserver(() => setScrolls(el.scrollWidth > el.clientWidth + 1));
    sizes.observe(el);
    return () => sizes.disconnect();
  }, []);
  return (
    <div ref={box} className="lc-table" {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-labelledby': heading } : {})}>
      <table {...props} />
    </div>
  );
}
