import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { groups } from './groups';

const groupIds = groups.map((group) => group.id) as [
  (typeof groups)[number]['id'],
  ...(typeof groups)[number]['id'][],
];

const portraitsRoot = path.resolve('portraits');

const gods = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/gods',
    generateId: ({ entry, data }) => {
      if (typeof data.slug === 'string' && data.slug.length > 0) return data.slug;
      return entry.replace(/\.md$/, '');
    },
  }),
  schema: z.object({
    name: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use a lowercase slug'),
    group: z.enum(groupIds),
    portrait: z.string().refine((portrait) => {
      const file = path.resolve(portrait);
      return file.startsWith(portraitsRoot + path.sep) && existsSync(file);
    }, 'Portrait must be an existing file under portraits/'),
    order: z.number().int(),
    epithet: z.string().min(1).optional(),
    video: z
      .string()
      .regex(/^[A-Za-z0-9._/-]+$/, 'Video must be a path relative to mediaBaseUrl')
      .refine((video) => !video.startsWith('/') && !video.includes('://'), 'Video must be a relative path')
      .optional(),
  }),
});

export const collections = { gods };
