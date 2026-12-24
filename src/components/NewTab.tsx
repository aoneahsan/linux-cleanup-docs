import Translate from '@docusaurus/Translate';
import type { ReactNode } from 'react';

/** Tells a screen reader that the link it closes opens a new tab. */
export function NewTab(): ReactNode {
  return <span className="sr-only"> <Translate id="lc.newTab">(opens in a new tab)</Translate></span>;
}
