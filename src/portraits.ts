import type { ImageMetadata } from 'astro';

/**
 * Originals live in portraits/ and are imported here so Astro can resize them.
 * The pipeline writes derivatives; it does not rewrite the source PNGs.
 */
const modules = import.meta.glob<ImageMetadata>('../portraits/*.png', {
  eager: true,
  import: 'default',
});

/** Widths up to the 864px source. The browser picks one via srcset and sizes. */
export const portraitWidths = [432, 648, 864] as const;

export function portraitImage(portraitPath: string): ImageMetadata {
  const filename = portraitPath.split('/').pop();
  if (!filename) {
    throw new Error(`Portrait path "${portraitPath}" has no filename.`);
  }

  const entry = Object.entries(modules).find(([key]) => key.endsWith(`/${filename}`));
  if (!entry) {
    throw new Error(
      `No imported portrait for "${portraitPath}". Expected portraits/${filename} so the image pipeline can resize it.`,
    );
  }

  return entry[1];
}
