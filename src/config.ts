/**
 * Zentrale Konfiguration des Projektblogs.
 *
 * Hinweis: Diese Datei wird sowohl von den Seiten als auch vom Bild-Service
 * (Build-Zeit) gelesen. Nach Änderungen am Bildfilter einmal neu bauen –
 * geänderte Filter-Einstellungen erzeugen automatisch neue Dateinamen.
 */

export const SITE = {
  /** Name der Seite (Kopfzeile, <title>, RSS) */
  title: 'Mein Projektblog',
  /** Untertitel unter dem Seitennamen */
  tagline: 'Notizen aus Werkstatt und Hobbykeller',
  /** Beschreibung für Meta-Tags und RSS */
  description: 'Logbücher zu Bastel-, Elektronik- und Programmierprojekten.',
  /** Name im Footer & Impressum */
  author: 'Johannes Berthel',
  /** Kontaktdaten für /kontakt und /impressum */
  email: 'blog@johannesberthel.de',
  githubUrl: 'https://github.com/joberthel',
  address: {
    street: 'Dörrgasse 8',
    city: '97488 Stadtlauringen',
    country: 'Deutschland',
  },
} as const;

export type ImageFilterMode = 'jpeg' | 'dither';

export const IMAGE_FILTER = {
  /**
   * `jpeg`   – komprimiertes JPEG im Look früher Digicams (Standard)
   * `dither` – PNG mit 64-Farben-Palette und Dithering (90er-Look)
   */
  mode: 'jpeg' as ImageFilterMode,
  /** Maximale Breite der Artikelbilder in Pixeln (es wird nie vergrößert) */
  maxWidth: 640,
  jpeg: {
    quality: 50,
    /** Leichte Nachschärfung nach dem Verkleinern (sharp `sigma`) */
    sharpenSigma: 0.6,
    /** Hintergrundfarbe für transparente Quellbilder */
    background: '#ffffff',
  },
  dither: {
    colours: 64,
    dither: 1.0,
  },
};
