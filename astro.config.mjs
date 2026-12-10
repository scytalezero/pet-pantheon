import { cpSync, createReadStream, existsSync, statSync } from 'node:fs';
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

function isInsidePortraits(file) {
  const resolved = path.resolve(file);
  return resolved === portraitsDir || resolved.startsWith(portraitsDir + path.sep);
}

/**
 * Originals stay in portraits/ and are never rewritten.
 * Dev serves that folder; the static build copies the files into dist/portraits.
 */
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
  integrations: [copyPortraits()],
});
