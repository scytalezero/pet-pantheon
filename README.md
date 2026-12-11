# pet-pantheon

A solemn, entirely serious pantheon of our past and present pets.

Static site built with [Astro](https://astro.build) in static output mode (no server, no adapter). Each god is one Markdown file. Portraits stay in `portraits/` as the original PNGs and are never rewritten. Pages request resized AVIF, WebP, and PNG derivatives from Astro's image pipeline. The build still copies the untouched originals into `dist/portraits/`.

## Run locally

Node.js `22.24.0` (see `.nvmrc`). Astro 7 needs Node `>=22.23.4`.

```bash
npm install
npm run dev
```

Open http://localhost:4321

Production build, then a local preview of the output in `dist/`:

```bash
npm run build
npm run preview
npx astro check
```

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | `22.24.0` (`.nvmrc`) |

## Adding or editing a god

Add or edit a Markdown file in `src/content/gods/`. One file per god. The index and the god pages are generated from that collection, so you do not need to change a template.

```markdown
---
name: Cthylla
slug: cthylla
alias: CC
tier: living
portrait: portraits/cthylla.png
order: 2
divine_title: the Contrary Birthright
domain: 'The word "no," uncaught squirrels, and birthrights claimed retroactively.'
voice: Cutting, exasperated side-eye delivered as scripture. A critic disguised as an oracle.
alt: Byzantine gold-leaf icon of Cthylla, a brindle dog in a crimson hood.
prophecies:
  - No. Ask again later. The answer will still be no.
  - I am a great huntress. The squirrel still lives. This is not a contradiction. It is your failure of perception.
  - Beseech me, and I shall ask my father to look elsewhere.
video: gods/cthylla.mp4
---
```

- `tier` is `living`, `elder`, or `titan` (shown as Living Gods, Elder Gods, and Titans). Section ids on the index match these, so `/#living`, `/#elder`, and `/#titan` land on the right section.
- `order` sorts gods within a tier.
- `slug` is the URL: `/gods/<slug>/`. It must match the portrait filename without `.png`, and it must be unique across every file Astro loads (including subfolders). A duplicate slug fails the build and names each file.
- `alias` is optional. It is shown small on the god page and is not part of the URL.
- `divine_title`, `domain`, and `voice` are required. `voice` is one line. `prophecies` is an array of 3 to 5 strings, written in frontmatter.
- `alt` is required portrait alt text.
- `portrait` is a path under `portraits/`. Put the file there; do not recompress the originals.
- `video` is an optional path on the separate media host. It is not rendered yet.

The three tiers and their headings live in `src/groups.ts`.

Divine titles, domains, voice lines, and prophecies currently in the repo are Bragi's first draft and still need Bryan's approval.

## Media

Videos will be served later from a separate static host. The base URL is `mediaBaseUrl` in `src/config.ts` (currently `https://media.ligature.me`). `mediaUrl()` joins a relative `video` path onto that base. No environment variable overrides it.

## Deploying to Cloudflare Pages

The site is a static export. Pages installs dependencies, runs the build, and uploads `dist/`. No environment variables are required. Node.js is pinned by `.nvmrc` to `22.24.0`; the current Pages v3 build image also reads that file (its default Node is already new enough for Astro 7).

1. In the Cloudflare dashboard, go to **Workers & Pages**.
2. Select **Create application**. If the page offers Workers first, use the link at the bottom to continue to Cloudflare Pages (**Get started** or **Continue to Pages**), then select **Import an existing Git repository**.
3. Choose **GitHub**. Authorize Cloudflare if asked, then select the `scytalezero/pet-pantheon` repository and **Begin setup**.
4. On **Set up builds and deployments**:
   - **Project name:** `pet-pantheon` (or another name; it becomes the `*.pages.dev` hostname).
   - **Production branch:** `main`.
   - **Framework preset:** **Astro**.
   - **Build command:** `npm run build`.
   - **Build output directory:** `dist`.
   - **Root directory (advanced):** leave empty. The site is at the repository root.
   - **Environment variables:** none. Do not add any. To pin Node in the dashboard as well, you can add `NODE_VERSION` = `22.24.0` under **Settings > Variables and Secrets** after the project exists; `.nvmrc` already does this.
5. Select **Save and Deploy**. Pages installs packages, builds, and publishes the site. Open the `*.pages.dev` URL when the deployment finishes.
6. **Custom domain (optional).** After the first deploy, open the project, go to **Custom domains**, select **Set up a custom domain**, enter the domain, and follow the DNS instructions Cloudflare shows. Skip this if the `*.pages.dev` hostname is enough.
