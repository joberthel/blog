// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { baseUrlPlugin, retroFigurePlugin } from './src/lib/markdown/plugins.ts';
import { originalImages } from './src/integrations/original-images.ts';

/**
 * SITE_URL und BASE_PATH werden im GitHub-Actions-Workflow automatisch aus
 * `actions/configure-pages` gesetzt. Lokal greifen die Platzhalter unten.
 *
 *   User-/Org-Seite:  SITE_URL=https://BENUTZERNAME.github.io   BASE_PATH=/
 *   Projekt-Seite:    SITE_URL=https://BENUTZERNAME.github.io   BASE_PATH=/REPO-NAME
 */
const site = process.env.SITE_URL || 'https://johannesberthel.de';
const base = process.env.BASE_PATH || '/';

const contentDir = fileURLToPath(new URL('./src/content/', import.meta.url));

export default defineConfig({
  site,
  base,
  image: {
    service: { entrypoint: './src/lib/retro-image-service.ts' },
  },
  markdown: {
    // Kein farbiges Syntax-Highlighting: schlichte <pre>-Blöcke passen zum Retro-Look
    syntaxHighlight: false,
    processor: satteri({
      hastPlugins: [baseUrlPlugin(base), retroFigurePlugin({ contentDir, base })],
      // Keine automatischen englischen „Smart Quotes“ – deutsche Anführungszeichen direkt schreiben
      features: { smartPunctuation: false },
    }),
  },
  integrations: [originalImages({ contentDir, base })],
  devToolbar: { enabled: false },
});
