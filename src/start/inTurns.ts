/**
 * Starts the page's script in turns. Docusaurus' own entry pulls in every part at once, one task of about 240 ms on a
 * phone slowed four times (2026-12-25), and a tap has to wait for all of it. Here each heavy part runs in a task of its
 * own, and Docusaurus' entry comes last and finds them ready.
 *
 * `eager` keeps every part in the same file: nothing extra is downloaded, only the running is spread out.
 */
const PARTS: readonly (() => Promise<unknown>)[] = [
  () => import(/* webpackMode: "eager" */ 'react-dom/client'),
  () => import(/* webpackMode: "eager", webpackExports: ["defineStorage"] */ 'strata-storage'),
  () => import(/* webpackMode: "eager" */ '@generated/routes'),
  () => import(/* webpackMode: "eager" */ '@generated/client-modules'),
  () => import(/* webpackMode: "eager" */ '@docusaurus/core/lib/client/App'),
  () => import(/* webpackMode: "eager" */ '@docusaurus/core/lib/client/clientEntry'),
];

/** Lets waiting taps and paints go first. A message, not a timer: a tab in the background slows timers down. */
function nextTurn(): Promise<void> {
  return new Promise((resolve) => {
    const {port1, port2} = new MessageChannel();
    port1.onmessage = (): void => {
      port1.close();
      resolve();
    };
    port2.postMessage(null);
  });
}

async function start(): Promise<void> {
  for (const part of PARTS) {
    await part();
    await nextTurn();
  }
}

void start();
