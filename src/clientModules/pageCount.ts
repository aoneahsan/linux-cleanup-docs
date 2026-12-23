/**
 * Counts page views with Google Analytics, without its script competing with the page.
 *
 * Docusaurus' own plugin puts the script in the page's head, where it held a slowed phone for about 200 ms while the
 * manual was opening. Views are queued here from the first moment, and the script that sends them loads at the reader's
 * first touch or once the page has gone quiet.
 */
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import siteConfig from '@generated/docusaurus.config';
import type { ClientModule } from '@docusaurus/types';

import { afterQuietStart } from './quietStart';

const ID = String(siteConfig.customFields?.gaMeasurementId ?? '');
const host = (ExecutionEnvironment.canUseDOM ? window : {}) as { dataLayer?: IArguments[]; gtag?: (...args: unknown[]) => void };

if (ExecutionEnvironment.canUseDOM && ID !== '') {
  const layer = (host.dataLayer ??= []);
  // gtag.js reads `arguments` objects and passes over a plain array in silence.
  host.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  host.gtag('js', new Date());
  host.gtag('config', ID, { anonymize_ip: true });
  void afterQuietStart().then(() => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
    document.head.append(script);
  });
}

/** `config` counts the first page; every page after it is counted here, once its title is in place. */
export const onRouteDidUpdate: ClientModule['onRouteDidUpdate'] = ({ location, previousLocation }) => {
  if (previousLocation === null || previousLocation.pathname === location.pathname) return;
  window.setTimeout(() => {
    host.gtag?.('set', 'page_path', location.pathname);
    host.gtag?.('event', 'page_view');
  });
};
