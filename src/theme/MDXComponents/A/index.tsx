import type { ComponentProps, ReactNode } from 'react';
import A from '@theme-original/MDXComponents/A';
import { NewTab } from '@site/src/components/NewTab';

/** An article link: a web address on another site says that it opens a new tab; a mail link opens the mail app in place. */
export default function MDXA({ children, ...props }: ComponentProps<typeof A>): ReactNode {
  const href = props.href ?? '';
  if (href.startsWith('mailto:')) return <A {...props} target={undefined} rel={undefined}>{children}</A>;
  return <A {...props}>{children}{/^https?:/.test(href) ? <NewTab /> : null}</A>;
}
