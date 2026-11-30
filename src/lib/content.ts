import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Story = CollectionEntry<'stories'>;
export type Download = CollectionEntry<'downloads'>;

/** Pfad inklusive `base` (z. B. `/repo/projekte/`). */
export function url(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return `${base}/${path.replace(/^\/+/, '')}`;
}

/** Löst lokale Download-Pfade (`/dateien/…`) mit `base` auf und lässt externe URLs unverändert. */
export function downloadHref(target: string): string {
  return /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target) ? target : url(target);
}

/** Dateiname aus einem Pfad oder einer URL extrahieren. */
export function fileNameOf(target: string): string {
  const clean = target.split('?')[0]?.split('#')[0] ?? target;
  return clean.slice(clean.lastIndexOf('/') + 1) || 'Download';
}

/** Ermittelt die Dateigröße für lokale Dateien unter `public/`, falls keine angegeben ist. */
export function resolveFileSize(target: string, explicitSize?: string): string | undefined {
  if (explicitSize) return explicitSize;
  if (!target.startsWith('/') || target.startsWith('//')) return undefined;
  const filePath = path.join(process.cwd(), 'public', target);
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return undefined;
  const bytes = fs.statSync(filePath).size;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

export const projectUrl = (id: string) => url(`/projekte/${id}/`);
export const storyUrl = (id: string) => url(`/stories/${id}/`);
export const downloadPageUrl = (id: string) => url(`/downloads/${id}/`);

/** Datum im Format YYYY-MM-DD (UTC, wie im Frontmatter angegeben). */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Datum ausgeschrieben, z. B. „28. November 2026“. */
export function longDate(date: Date): string {
  return new Intl.DateTimeFormat('de-DE', { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}

/** Entwürfe sind nur im Dev-Server sichtbar. */
const isVisible = ({ data }: { data: { draft: boolean } }) => !import.meta.env.PROD || !data.draft;

/** Filter für Stories/Downloads: weder selbst Entwurf noch Teil eines Entwurfsprojekts. */
async function visibleWithProject() {
  const hidden = new Set((await getCollection('projects', (p) => !isVisible(p))).map((p) => p.id));
  return (entry: Story | Download) => isVisible(entry) && !(entry.data.project && hidden.has(entry.data.project.id));
}

/** Veröffentlichte Stories (Entwürfe nur im Dev-Server), neueste zuerst. */
export async function getPublishedStories(): Promise<Story[]> {
  const stories = await getCollection('stories', await visibleWithProject());
  return stories.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

/** Alle Projekte (Entwürfe nur im Dev-Server), neuestes Startdatum zuerst. */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects', isVisible);
  return projects.sort((a, b) => b.data.startedAt.getTime() - a.data.startedAt.getTime());
}

/** Alle Downloads (Entwürfe nur im Dev-Server), neuestes Release-Datum zuerst. */
export async function getDownloads(): Promise<Download[]> {
  const downloads = await getCollection('downloads', await visibleWithProject());
  return downloads.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

/** Stories eines Projekts in aufsteigender Reihenfolge (Logbuch). */
export function storiesOfProject(stories: Story[], projectId: string): Story[] {
  return stories
    .filter((story) => story.data.project?.id === projectId)
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime() || a.id.localeCompare(b.id));
}

/** Kurzer Auszug: Frontmatter-Feld `excerpt` oder automatisch aus dem Markdown-Text. */
export function excerptOf(story: Story, maxLength = 160): string {
  if (story.data.excerpt) return story.data.excerpt;
  const text = (story.body ?? '')
    .replace(/```[\s\S]*?```/g, ' ') // Codeblöcke
    .replace(/<[^>]+>/g, ' ') // HTML (z. B. <video>)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // Bilder
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // Links -> Linktext
    .replace(/^#{1,6}\s+.*$/gm, ' ') // Überschriften
    .replace(/^\s*(?:[-*+]|\d+\.|>)\s+/gm, '') // Listen & Zitate
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : maxLength)} …`;
}

export const STATUS_LABEL: Record<Project['data']['status'], string> = {
  aktiv: 'aktiv',
  pausiert: 'pausiert',
  abgeschlossen: 'abgeschlossen',
};
