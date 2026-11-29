#!/usr/bin/env node
/**
 * Konvertiert ein Video in ein kompaktes Retro-MP4 (480 px breit, 15 fps,
 * H.264 CRF 32, AAC 64 kbit/s).
 *
 *   pnpm media:video <eingabe> [ausgabe]
 *
 * Ohne Ausgabepfad landet die Datei unter public/media/<name>.mp4.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';

const [input, outputArg] = process.argv.slice(2);

function fail(message) {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

if (!input || input === '-h' || input === '--help') {
  console.log('Aufruf: pnpm media:video <eingabe> [ausgabe]\n');
  console.log('Beispiel: pnpm media:video ~/Videos/IMG_1234.MOV public/media/radio-test.mp4');
  process.exit(input ? 0 : 1);
}

// 1) ffmpeg vorhanden?
const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
if (probe.error || probe.status !== 0) {
  fail(
    [
      'ffmpeg wurde nicht gefunden. Bitte installieren und erneut versuchen:',
      '    macOS:          brew install ffmpeg',
      '    Debian/Ubuntu:  sudo apt install ffmpeg',
      '    Windows:        winget install ffmpeg',
    ].join('\n'),
  );
}

// 2) Ein- und Ausgabe prüfen
const inputPath = resolve(input);
if (!existsSync(inputPath) || !statSync(inputPath).isFile()) fail(`Eingabedatei nicht gefunden: ${inputPath}`);

const outputPath = resolve(outputArg ?? `public/media/${basename(input, extname(input))}.mp4`);
if (outputPath === inputPath) fail('Eingabe und Ausgabe dürfen nicht dieselbe Datei sein.');
if (extname(outputPath).toLowerCase() !== '.mp4') fail('Die Ausgabedatei muss auf .mp4 enden.');
mkdirSync(dirname(outputPath), { recursive: true });

// 3) Konvertieren
const args = [
  '-hide_banner',
  '-loglevel', 'error',
  '-stats',
  '-y',
  '-i', inputPath,
  '-vf', 'scale=480:-2:flags=bicubic,fps=15', // 480 px Breite, gerade Höhe, Seitenverhältnis bleibt
  '-c:v', 'libx264',
  '-preset', 'slow',
  '-crf', '32',
  '-pix_fmt', 'yuv420p', // maximale Browser-Kompatibilität
  '-c:a', 'aac',
  '-b:a', '64k',
  '-ac', '1',
  '-movflags', '+faststart', // Wiedergabe startet vor vollständigem Download
  outputPath,
];

console.log(`→ Konvertiere ${inputPath}\n  nach ${outputPath}`);
const child = spawn('ffmpeg', args, { stdio: 'inherit' });
child.on('close', (code) => {
  if (code !== 0) fail(`ffmpeg ist mit Code ${code} abgebrochen.`);
  const kb = (statSync(outputPath).size / 1024).toFixed(0);
  const publicDir = resolve('public');
  const webPath = outputPath.startsWith(publicDir + '/') ? outputPath.slice(publicDir.length) : null;
  console.log(`\n✓ Fertig: ${outputPath} (${kb} KB)`);
  if (webPath) {
    console.log('\nIm Markdown einbinden mit:\n');
    console.log(`<video controls preload="metadata" width="480" src="${webPath}">`);
    console.log(`  <a href="${webPath}">Video herunterladen (MP4)</a>`);
    console.log('</video>\n');
  }
});
