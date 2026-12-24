import Head from '@docusaurus/Head';
import SearchPage from '@theme-original/SearchPage';
import type { ComponentProps, ReactNode } from 'react';

/**
 * The search page holds no content of its own, so it asks engines not to index it. The search theme says so in a
 * `property="robots"` tag, which engines do not read, beside the site's own `index, follow`. This is the tag they do.
 */
export default function SearchPageWithRobots(props: ComponentProps<typeof SearchPage>): ReactNode {
  return (
    <>
      <SearchPage {...props} />
      <Head><meta name="robots" content="noindex, follow" /></Head>
    </>
  );
}
