/**
 * Counts page views with Google Analytics, without its script competing with the page.
 *
 * Docusaurus' own plugin puts the script in the page's head, where it held a slowed phone for about 200 ms while the
 * manual was opening. Views are queued here from the first moment, and the script that sends them loads at the reader's
 * first touch or once the page has gone quiet. Search words stay here: addresses go without their query, and nothing is
 * sent while a search is on screen.
 */
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import siteConfig from '@generated/docusaurus.config';
import type { ClientModule } from '@docusaurus/types';

import { afterQuietStart } from './quietStart';

const ID = String(siteConfig.customFields?.gaMeasurementId ?? '');
const host = (ExecutionEnvironment.canUseDOM ? window : {}) as unknown as Record<string, unknown> & { dataLayer?: IArguments[]; gtag?: (...args: unknown[]) => void };

/** The search page (`?q=`), or a page opened from it with the word marked (`?_highlight=`). Its title repeats the word. */
function showsSearch(): boolean {
  const query = new URLSearchParams(window.location.search);
  return query.has('q') || query.has('_highlight');
}

if (ExecutionEnvironment.canUseDOM && ID !== '') {
  host[`ga-disable-${ID}`] = showsSearch();
  const layer = (host.dataLayer ??= []);
  // gtag.js reads `arguments` objects and passes over a plain array in silence.
  host.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  host.gtag('js', new Date());
  host.gtag('set', { page_location: window.location.origin + window.location.pathname, page_referrer: document.referrer.split('?')[0] });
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
  if (ID === '') return;
  host[`ga-disable-${ID}`] = showsSearch();
  if (previousLocation === null || previousLocation.pathname === location.pathname || showsSearch()) return;
  window.setTimeout(() => {
    host.gtag?.('set', { page_location: window.location.origin + location.pathname });
    host.gtag?.('event', 'page_view');
  });
};
