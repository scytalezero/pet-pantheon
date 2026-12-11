import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { groups } from './groups';

const tierIds = groups.map((group) => group.id) as [
  (typeof groups)[number]['id'],
  ...(typeof groups)[number]['id'][],
];

const portraitsRoot = path.resolve('portraits');

const gods = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/gods',
    // Id is the file path, not the slug. Two files can then both load with the
    // same slug, and getGods() fails the build naming each of them.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z
    .object({
      name: z.string().min(1),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use a lowercase slug'),
      alias: z.string().min(1).optional(),
      tier: z.enum(tierIds),
      portrait: z.string().refine((portrait) => {
        const file = path.resolve(portrait);
        return file.startsWith(portraitsRoot + path.sep) && existsSync(file);
      }, 'Portrait must be an existing file under portraits/'),
      order: z.number().int(),
      divine_title: z.string().min(1),
      domain: z.string().min(1),
      voice: z
        .string()
        .min(1)
        .refine((voice) => !/[\r\n]/.test(voice), 'Voice must be a single line'),
      prophecies: z.array(z.string().min(1)).min(3).max(5),
      alt: z.string().min(1),
      video: z
        .string()
        .regex(/^[A-Za-z0-9._/-]+$/, 'Video must be a path relative to mediaBaseUrl')
        .refine((video) => !video.startsWith('/') && !video.includes('://'), 'Video must be a relative path')
        .optional(),
    })
    .superRefine((data, ctx) => {
      const filename = path.basename(data.portrait, path.extname(data.portrait));
      if (filename !== data.slug) {
        ctx.addIssue({
          code: 'custom',
          message: `slug "${data.slug}" must match the portrait filename "${filename}"`,
          path: ['slug'],
        });
      }
    }),
});

export const collections = { gods };
