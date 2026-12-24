import Link from '@docusaurus/Link';
import Translate from '@docusaurus/Translate';
import type { ReactNode } from 'react';

/** The unknown-address page, in the same words as the website's own (`notFound.json` there). */
export default function NotFoundContent({ className }: { className?: string }): ReactNode {
  return (
    <main className={['container margin-vert--xl lc-lost', className].filter(Boolean).join(' ')}>
      <p className="lc-lost-code"><Translate id="lc.lost.eyebrow">404 / NOT FOUND</Translate></p>
      <h1><Translate id="lc.lost.title">No such path.</Translate></h1>
      <code><Translate id="lc.lost.code">$ ls: cannot access this page</Translate></code>
      <p><Translate id="lc.lost.body">The page may have moved, or the address has a typo. Nothing was removed.</Translate></p>
      <p className="lc-lost-links">
        <Link className="button button--primary" to="/"><Translate id="lc.lost.home">Back to the home page</Translate></Link>
        <Link to="/sitemap"><Translate id="lc.lost.all">See every page</Translate></Link>
      </p>
    </main>
  );
}
