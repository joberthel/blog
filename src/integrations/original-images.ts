/**
 * Stellt die ungefilterten Originalbilder aus `src/content/` unter
 * `<base>originals/…` bereit:
 * - im Dev-Server per Middleware,
 * - im Build durch Kopieren nach `dist/originals/`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { normalizeBase } from '../lib/markdown/plugins';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
};

function listImages(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listImages(full);
    return MIME[path.extname(entry.name).toLowerCase()] ? [full] : [];
  });
}

export function originalImages(options: { contentDir: string; base: string }): AstroIntegration {
  const contentDir = path.resolve(options.contentDir);
  const base = normalizeBase(options.base);

  return {
    name: 'retro-original-images',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use((req, res, next) => {
          const pathname = decodeURIComponent((req.url ?? '').split('?')[0] ?? '');
          const prefix = [`${base}originals/`, '/originals/'].find((p) => pathname.startsWith(p));
          if (!prefix) return next();

          const file = path.resolve(contentDir, pathname.slice(prefix.length));
          const mime = MIME[path.extname(file).toLowerCase()];
          if (!file.startsWith(contentDir + path.sep) || !mime || !fs.existsSync(file)) return next();

          res.setHeader('Content-Type', mime);
          fs.createReadStream(file).pipe(res);
        });
      },
      'astro:build:done': ({ dir, logger }) => {
        const outDir = path.join(fileURLToPath(dir), 'originals');
        const images = listImages(contentDir);
        for (const file of images) {
          const target = path.join(outDir, path.relative(contentDir, file));
          fs.mkdirSync(path.dirname(target), { recursive: true });
          fs.copyFileSync(file, target);
        }
        logger.info(`${images.length} Originalbild(er) nach originals/ kopiert.`);
      },
    },
  };
}
