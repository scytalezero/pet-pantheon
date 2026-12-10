import type { ImageMetadata } from 'astro';

/**
 * Originals live in portraits/ and are imported here so Astro can resize them.
 * The pipeline writes derivatives; it does not rewrite the source PNGs.
 */
const modules = import.meta.glob<ImageMetadata>('../portraits/*.png', {
  eager: true,
  import: 'default',
});

/**
 * Index cards render at about 170–300 CSS px (the grid is minmax(9.5rem, 1fr)).
 * 200 and 400 cover 1x and 2x of the usual card. 600 covers 2x of a ~300px card
 * and a 3x phone. The 864px source stays on the god-page hero.
 */
export const thumbWidths = [200, 400, 600] as const;

/** God-page hero, up to 22rem wide and full-bleed on a phone. Source is 864px. */
export const heroWidths = [432, 648, 864] as const;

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
