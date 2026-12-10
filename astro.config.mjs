import { cpSync, createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

const portraitsDir = path.resolve('portraits');

const imageTypes = {
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const godsDir = path.resolve('src/content/gods');

function assertUniqueSlugs() {
  const bySlug = new Map();
  const files = readdirSync(godsDir).filter((name) => name.endsWith('.md'));

  for (const file of files) {
    const text = readFileSync(path.join(godsDir, file), 'utf8');
    const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const slug = frontmatter?.[1].match(/^slug:\s*["']?([A-Za-z0-9-]+)["']?\s*$/m)?.[1];
    if (!slug) continue;

    const owners = bySlug.get(slug) ?? [];
    owners.push(file);
    bySlug.set(slug, owners);
  }

  const duplicates = [...bySlug.entries()].filter(([, owners]) => owners.length > 1);
  if (duplicates.length === 0) return;

  const details = duplicates
    .map(([slug, owners]) => `"${slug}" in ${owners.join(', ')}`)
    .join('; ');
  throw new Error(`Duplicate god slug${duplicates.length === 1 ? '' : 's'}: ${details}. Each slug must be unique.`);
}

function isInsidePortraits(file) {
  const resolved = path.resolve(file);
  return resolved === portraitsDir || resolved.startsWith(portraitsDir + path.sep);
}

/**
 * Originals stay in portraits/ and are never rewritten.
 * Dev serves that folder; the static build copies the files into dist/portraits.
 */
function uniqueSlugs() {
  return {
    name: 'unique-slugs',
    hooks: {
      'astro:config:setup'() {
        assertUniqueSlugs();
      },
    },
  };
}

function copyPortraits() {
  return {
    name: 'copy-portraits',
    hooks: {
      'astro:server:setup'({ server }) {
        server.middlewares.use((req, res, next) => {
          const pathname = decodeURIComponent((req.url ?? '').split('?')[0]);
          if (!pathname.startsWith('/portraits/')) {
            next();
            return;
          }

          const rel = pathname.slice('/portraits/'.length);
          if (!rel || rel.includes('\0')) {
            next();
            return;
          }

          const file = path.resolve(portraitsDir, rel);
          if (!isInsidePortraits(file) || !existsSync(file) || !statSync(file).isFile()) {
            next();
            return;
          }

          const type = imageTypes[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
          res.setHeader('Content-Type', type);
          createReadStream(file).pipe(res);
        });
      },
      'astro:build:done'({ dir }) {
        cpSync(portraitsDir, path.join(fileURLToPath(dir), 'portraits'), { recursive: true });
      },
    },
  };
}

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  integrations: [uniqueSlugs(), copyPortraits()],
});
