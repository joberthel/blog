import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.strictObject({
    title: z.string().min(1),
    summary: z.string().min(1),
    status: z.enum(['aktiv', 'pausiert', 'abgeschlossen']),
    startedAt: z.coerce.date(),
    /** Entwurf: nur in `pnpm dev` sichtbar, nicht im Build (gilt auch für Stories & Downloads des Projekts) */
    draft: z.boolean().default(false),
  }),
});

const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: z.strictObject({
    title: z.string().min(1),
    date: z.coerce.date(),
    /** Optional – ohne Angabe steht die Story für sich allein */
    project: reference('projects').optional(),
    /** Entwurf: nur in `pnpm dev` sichtbar, nicht im Build */
    draft: z.boolean().default(false),
    /** Optionaler Auszug für Startseite & RSS (sonst automatisch aus dem Text) */
    excerpt: z.string().optional(),
  }),
});

const downloadFile = z.strictObject({
  /** Plattform oder Variante, z. B. "Windows (64-Bit)", "Linux (x86_64)", "DOSBox" */
  platform: z.string().min(1),
  /** Pfad unter `public/` (z. B. `/dateien/tool-win64.zip`) oder externe GitHub-Release-URL */
  url: z.string().min(1),
  /** Optionale Größenangabe (wird bei lokalen Dateien in `public/` sonst automatisch ermittelt) */
  size: z.string().min(1).optional(),
  /** Optionale Prüfsumme (SHA-256) */
  sha256: z.string().min(1).optional(),
});

const downloads = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/downloads' }),
  schema: z.strictObject({
    title: z.string().min(1),
    /** Optionale kurze Erklärung/Unterzeile (wird kursiv unter dem Namen angezeigt, nicht verlinkt) */
    subtitle: z.string().min(1).optional(),
    /** Optionaler kürzerer Name für das linke Seitenmenü (sonst `title`) */
    navTitle: z.string().min(1).optional(),
    version: z.string().min(1),
    date: z.coerce.date(),
    summary: z.string().min(1),
    /** Ein oder mehrere Downloads (z. B. getrennt nach Plattform/Architektur) */
    files: z.array(downloadFile).min(1),
    /** Link zum Quellcode-Repository (z. B. auf GitHub) */
    sourceUrl: z.url(),
    /** Optionale Lizenzangabe, z. B. "MIT" oder "GPL-3.0" */
    license: z.string().min(1).optional(),
    /** Entwurf: nur in `pnpm dev` sichtbar, nicht im Build */
    draft: z.boolean().default(false),
    /** Optionale Verknüpfung zu einem Projekt-Logbuch */
    project: reference('projects').optional(),
  }),
});

export const collections = { projects, stories, downloads };
