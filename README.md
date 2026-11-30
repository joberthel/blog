# Retro-Projektblog

Statischer Projektblog mit [Astro](https://astro.build) im Stil persönlicher Homepages
um das Jahr 2000: System-Fonts, blaue unterstrichene Links, `<hr>`-Linien – und
**0 KB JavaScript** im Output. Bilder werden beim Build automatisch auf Retro-Look
gefiltert, Videos per Skript verkleinert.

## Schnellstart

Voraussetzungen: Node.js ≥ 22 (LTS), [pnpm](https://pnpm.io), optional `ffmpeg` für Videos.

```sh
pnpm install     # Abhängigkeiten installieren
pnpm dev         # Dev-Server auf http://localhost:4321
pnpm build       # statische Seite nach dist/ bauen
pnpm preview     # gebaute Seite lokal ansehen
pnpm astro check # TypeScript- & Content-Prüfung
```

## Struktur

```text
src/
├── config.ts                  # Seitentitel, Autor, Bildfilter-Modus
├── content.config.ts          # Zod-Schemas der Collections
├── content/
│   ├── projects/*.md          # Projekte
│   ├── stories/*.md           # Logbuch-Einträge (+ stories/bilder/)
│   └── downloads/*.md         # Programm-Downloads mit GitHub-Quellcode-Link
├── layouts/BaseLayout.astro   # 2-Spalten-Grundgerüst
├── pages/                     # /, /projekte/[slug], /stories/[slug], /downloads/[slug], /rss.xml
├── lib/
│   ├── retro-image-service.ts # sharp-Bildfilter (eigener Astro Image Service)
│   ├── markdown/plugins.ts    # <figure>, Link aufs Original, base-Pfade
│   └── content.ts             # Sortierung, Auszüge, URL-Helfer
├── integrations/original-images.ts  # stellt Originalbilder unter /originals/ bereit
└── styles/retro.css           # das komplette CSS
scripts/
├── process-video.mjs          # pnpm media:video
└── generate-test-image.mjs    # erzeugt das Testbild
```

## Neues Projekt anlegen

Datei `src/content/projects/<slug>.md` anlegen – der Dateiname wird zur URL
(`/projekte/<slug>/`):

```markdown
---
title: Mein neues Projekt
summary: Ein bis zwei Sätze, worum es geht.
status: aktiv # aktiv | pausiert | abgeschlossen
startedAt: 2026-12-01
draft: true # optional – nur in `pnpm dev` sichtbar, nicht im Build (samt Stories & Downloads)
---

Optionale, ausführlichere Einleitung in Markdown.
```

## Neue Story schreiben

Datei `src/content/stories/<slug>.md` anlegen (URL: `/stories/<slug>/`).
`project` ist der Dateiname des Projekts ohne `.md`. Ohne `project` steht die Story für
sich allein (ohne Kapitelnummer und Vor/Zurück-Links):

```markdown
---
title: "Teil 3: ESP32 auf dem Steckbrett"
date: 2026-12-10
project: highscreen-organizer # optional – weglassen für eine alleinstehende Story
draft: true # optional – Entwürfe erscheinen nur in `pnpm dev`, nicht im Build
excerpt: Optionaler Auszug für Startseite und RSS (sonst automatisch).
---

Text in Markdown …

![Alternativtext](./bilder/gehaeuse.jpg "Optionale Bildunterschrift")
```

- Bilder **relativ** einbinden (z. B. in `src/content/stories/bilder/`), nur dann
  werden sie gefiltert. Der Titel in Anführungszeichen wird zur `<figcaption>`.
- Ein Klick auf das gefilterte Bild öffnet das Original (`/originals/…`).
- Die Kapitelnummer („Eintrag 2 von 4“) und Vor/Zurück-Links ergeben sich aus dem Datum.

## Neuen Download eintragen

Datei `src/content/downloads/<slug>.md` anlegen (erzeugt `/downloads/<slug>/`, erscheint in der Übersicht `/downloads/` sowie direkt links im Menü unter „Downloads“):

```markdown
---
title: Mein Werkzeug
subtitle: Kurzer Untertitel zum Programm # optional: kursiv unter dem Link (nicht mitverlinkt)
version: "1.2.0"
date: 2026-12-15
summary: Kurze Beschreibung in ein bis zwei Sätzen.
sourceUrl: https://github.com/joberthel/mein-werkzeug
license: MIT # optional
draft: true # optional – nur in `pnpm dev` sichtbar, nicht im Build
project: highscreen-organizer # optional – verlinkt das zugehörige Projekt-Logbuch
files:
  - platform: Windows (64-Bit)
    url: https://github.com/joberthel/mein-werkzeug/releases/download/v1.2.0/tool-win64.zip
    size: 1,4 MB # optional (bei lokalen Dateien in public/ automatisch ermittelt)
    sha256: e3b0c442... # optional
  - platform: Linux (x86_64)
    url: /dateien/mein-werkzeug-1.2.0-linux-x64.zip
---

Optionale Hinweise zu Systemvoraussetzungen, Aufruf oder Changelog.
```

- Unter `files` können beliebig viele Plattformen/Varianten eingetragen werden (auch nur ein einzelner Eintrag für plattformunabhängige Pakete).
- Kleinere Archive können direkt in `public/dateien/` abgelegt werden (die Dateigröße wird beim Build automatisch bestimmt).
- Größere Binaries legt man am besten als **GitHub Release Asset** im jeweiligen Programm-Repository ab und trägt die direkte Release-URL unter `url` ein.

## Bildfilter wechseln

In [`src/config.ts`](src/config.ts):

```ts
export const IMAGE_FILTER = {
  mode: 'jpeg', // 'jpeg' = frühe-2000er-Digicam-Look, 'dither' = 90er-64-Farben-PNG
  maxWidth: 640,
  jpeg: { quality: 50, sharpenSigma: 0.6, background: '#ffffff' },
  dither: { colours: 64, dither: 1.0 },
};
```

Danach `pnpm build` (bzw. Dev-Server neu starten). Geänderte Einstellungen erzeugen
neue Dateinamen, der Bild-Cache muss nicht manuell geleert werden.

## Videos konvertieren

```sh
pnpm media:video ~/Videos/IMG_1234.MOV                 # → public/media/IMG_1234.mp4
pnpm media:video ~/Videos/IMG_1234.MOV public/media/radio-test.mp4
```

Das Skript prüft, ob `ffmpeg` installiert ist (`brew install ffmpeg` /
`sudo apt install ffmpeg`), und erzeugt ein MP4 mit 480 px Breite, 15 fps,
H.264 (CRF 32) und AAC 64 kbit/s. Eingebunden wird es im Markdown als HTML:

```html
<video controls preload="metadata" width="480" src="/media/radio-test.mp4">
  <a href="/media/radio-test.mp4">Video herunterladen (MP4)</a>
</video>
```

Pfade, die mit `/` beginnen, werden beim Build automatisch um den `base`-Pfad
(z. B. `/repo-name/`) ergänzt.

## Deployment auf GitHub Pages

1. Repository auf GitHub pushen.
2. **Settings → Pages → Build and deployment → Source: „GitHub Actions“** wählen.
3. Jeder Push auf `main` baut und veröffentlicht die Seite
   ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

`site` und `base` werden im Workflow automatisch über `actions/configure-pages`
gesetzt (`SITE_URL`, `BASE_PATH`). Für lokale Builds oder andere Hoster können
die Variablen manuell gesetzt werden:

```sh
SITE_URL=https://beispiel.github.io BASE_PATH=/mein-blog pnpm build
```

Die Platzhalter in [`astro.config.mjs`](astro.config.mjs) (`BENUTZERNAME`) und
[`src/config.ts`](src/config.ts) (Titel, Autor, E-Mail, GitHub-URL und Anschrift für Kontakt & Impressum) sollten angepasst werden.
