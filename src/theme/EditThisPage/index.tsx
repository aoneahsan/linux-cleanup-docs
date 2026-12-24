import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import Translate from '@docusaurus/Translate';
import { ThemeClassNames } from '@docusaurus/theme-common';
import type { Props } from '@theme/EditThisPage';
import IconEdit from '@theme/Icon/Edit';
import { NewTab } from '@site/src/components/NewTab';

/** The theme's edit link, which also says that GitHub opens in a new tab. */
export default function EditThisPage({ editUrl }: Props): ReactNode {
  return (
    <Link to={editUrl} className={ThemeClassNames.common.editThisPage}>
      <IconEdit />
      <Translate id="theme.common.editThisPage" description="The link label to edit the current page">Edit this page</Translate>
      <NewTab />
    </Link>
  );
}
