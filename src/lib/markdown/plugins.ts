/**
 * Sätteri-Hast-Plugins (Astros Markdown-Pipeline, Nachfolger von rehype):
 *
 * - `baseUrlPlugin`:   Präfixt wurzel-relative Links (`/media/…`) im Markdown mit
 *                      dem konfigurierten `base` (wichtig für GitHub Pages).
 * - `retroFigurePlugin`: Macht aus einem allein stehenden Markdown-Bild eine
 *                      `<figure>` mit Link zum Originalbild und optionaler
 *                      `<figcaption>` (aus dem Bild-Titel `![Alt](./bild.jpg "Text")`).
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { HastPluginDefinition } from 'satteri';

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

/** Normalisiert `base` auf die Form `/` bzw. `/repo/`. */
export function normalizeBase(base: string | undefined): string {
  const trimmed = (base ?? '/').trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

export function baseUrlPlugin(rawBase: string): HastPluginDefinition {
  const base = normalizeBase(rawBase);
  const prefix = (value: string) =>
    value.startsWith('/') && !value.startsWith('//') && !value.startsWith(base)
      ? base + value.slice(1)
      : value;

  return {
    name: 'retro-base-url',
    element: {
      filter: ['a', 'img', 'video', 'audio', 'source'],
      visit(node, ctx) {
        if (base === '/') return;
        for (const key of ['href', 'src', 'poster'] as const) {
          const value = node.properties?.[key];
          if (typeof value === 'string' && prefix(value) !== value) {
            ctx.setProperty(node, key, prefix(value));
          }
        }
      },
    },
    raw(node, ctx) {
      if (base === '/') return;
      const value = node.value.replace(
        /\b(src|href|poster)=(["'])(\/[^"']*)\2/g,
        (_m, attr: string, quote: string, url: string) => `${attr}=${quote}${prefix(url)}${quote}`,
      );
      if (value !== node.value) ctx.replaceNode(node, { type: 'raw', value });
    },
  };
}

export function retroFigurePlugin(options: { contentDir: string; base: string }): HastPluginDefinition {
  const base = normalizeBase(options.base);
  const contentDir = path.resolve(options.contentDir);

  return {
    name: 'retro-figure',
    element: {
      filter: ['img'],
      visit(node, ctx) {
        const src = node.properties?.src;
        if (typeof src !== 'string' || EXTERNAL.test(src) || src.startsWith('/') || !ctx.fileURL) return;

        const absolute = path.resolve(path.dirname(fileURLToPath(ctx.fileURL)), decodeURI(src));
        const relative = path.relative(contentDir, absolute);
        if (relative.startsWith('..') || path.isAbsolute(relative)) return;

        const href = `${base}originals/${relative.split(path.sep).map(encodeURIComponent).join('/')}`;
        const title = typeof node.properties?.title === 'string' ? node.properties.title : undefined;
        const parent = ctx.parent(node);

        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'a',
          properties: { href, className: ['bild-link'], title: 'Originalbild in voller Auflösung öffnen' },
          children: [],
        });

        if (title) ctx.setProperty(node, 'title', undefined);

        const isAlone =
          parent?.type === 'element' &&
          parent.tagName === 'p' &&
          parent.children.filter((child) => !(child.type === 'text' && child.value.trim() === '')).length === 1;

        if (isAlone) {
          ctx.setField(parent, 'tagName', 'figure');
          ctx.setProperty(parent, 'className', ['bild']);
          if (title) {
            ctx.appendChild(parent, {
              type: 'element',
              tagName: 'figcaption',
              properties: {},
              children: [{ type: 'text', value: title }],
            });
          }
        }
      },
    },
  };
}
