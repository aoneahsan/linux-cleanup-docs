import path from 'node:path';

import type {Plugin} from '@docusaurus/types';

/** Puts `src/start/inTurns.ts` in front of Docusaurus' own entry in the browser build. The reason stands in that file. */
export default function startInTurns(): Plugin {
  return {
    name: 'start-in-turns',
    configureWebpack: (_config, isServer) =>
      isServer ? {} : {mergeStrategy: {entry: 'replace'}, entry: path.resolve(__dirname, '../start/inTurns.ts')},
  };
}
