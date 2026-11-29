/**
 * Eigener Astro-Image-Service: verarbeitet alle über astro:assets laufenden
 * Bilder (also auch alle relativ eingebundenen Markdown-Bilder) mit `sharp`
 * und wendet den Retro-Filter aus `src/config.ts` an.
 */
import type { ImageTransform, LocalImageService } from 'astro';
import sharpService from 'astro/assets/services/sharp';
import sharp from 'sharp';
import { IMAGE_FILTER } from '../config';

/** Signatur der Filter-Einstellungen – fließt in den Dateinamen-Hash ein. */
const FILTER_SIGNATURE = JSON.stringify(IMAGE_FILTER);

const outputFormat = () => (IMAGE_FILTER.mode === 'dither' ? 'png' : 'jpg');

const retroImageService: LocalImageService = {
  ...sharpService,

  propertiesToHash: [...(sharpService.propertiesToHash ?? []), 'retroFilter'],

  async validateOptions(options, imageConfig, logger) {
    const validated: ImageTransform = await sharpService.validateOptions!(options, imageConfig, logger);
    validated.format = outputFormat();
    validated.quality = IMAGE_FILTER.mode === 'jpeg' ? IMAGE_FILTER.jpeg.quality : undefined;
    validated.retroFilter = FILTER_SIGNATURE;

    // Zielbreite auf maxWidth begrenzen (nie vergrößern)
    const src = validated.src;
    const sourceWidth = typeof src === 'object' ? src.width : undefined;
    const requested = validated.width ?? sourceWidth ?? IMAGE_FILTER.maxWidth;
    const target = Math.min(requested, IMAGE_FILTER.maxWidth, sourceWidth ?? Infinity);
    if (typeof src === 'object' && validated.height && validated.width) {
      validated.height = Math.round((validated.height * target) / validated.width);
    } else {
      delete validated.height;
    }
    validated.width = Math.round(target);
    return validated;
  },

  getHTMLAttributes(options, imageConfig, logger) {
    // Interne Hilfs-Eigenschaft nicht als HTML-Attribut ausgeben
    const { retroFilter: _ignored, ...rest } = options;
    // Der Bildtitel wird als <figcaption> genutzt – leere Reste nicht ausgeben
    if (rest.title == null || rest.title === '') delete rest.title;
    return sharpService.getHTMLAttributes!(rest as ImageTransform, imageConfig, logger);
  },

  async transform(inputBuffer, transform) {
    const width = Math.min(transform.width ?? IMAGE_FILTER.maxWidth, IMAGE_FILTER.maxWidth);
    const pipeline = sharp(inputBuffer, { failOn: 'none' })
      .rotate() // EXIF-Ausrichtung übernehmen
      .resize({ width, withoutEnlargement: true });

    if (IMAGE_FILTER.mode === 'dither') {
      const data = await pipeline
        .png({
          palette: true,
          colours: IMAGE_FILTER.dither.colours,
          dither: IMAGE_FILTER.dither.dither,
          compressionLevel: 9,
        })
        .toBuffer();
      return { data, format: 'png' };
    }

    const data = await pipeline
      .flatten({ background: IMAGE_FILTER.jpeg.background })
      .sharpen({ sigma: IMAGE_FILTER.jpeg.sharpenSigma })
      .jpeg({
        quality: IMAGE_FILTER.jpeg.quality,
        progressive: false,
        mozjpeg: false,
        chromaSubsampling: '4:2:0',
      })
      .toBuffer();
    return { data, format: 'jpg' };
  },
};

export default retroImageService;
