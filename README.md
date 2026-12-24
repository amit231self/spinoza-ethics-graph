# Ethica — Spinoza's Ethics, connected

A guided, connected reader of Benedict de Spinoza's *Ethics*. It lays out each definition, axiom, lemma, or proposition beside the items it depends on and the items that depend on it, while keeping the full source text and clickable citations in view.

**Live site:** added after the first Cloudflare release.

The project is a static Vite + React + TypeScript site. It has no backend, database, analytics, or runtime third-party requests. The corpus is built offline from the public-domain R. H. M. Elwes translation (Project Gutenberg eBook #3800).

## Status

The project is being delivered in small feature slices through the OpenSpec change in [`openspec/changes/build-ethics-explorer`](openspec/changes/build-ethics-explorer). The approved specification, technical design, and task list live there.

## Local development

Requirements: Node 24 or newer and npm.

```sh
npm install
npm run dev
```

Open the URL Vite prints. The base shell currently shows placeholder panes until the corpus and graph features land.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the built site on `http://127.0.0.1:4173` |
| `npm test` | Run Node tests |
| `npm run test:e2e` | Run Playwright browser tests against the built site |
| `npm run deploy` | Build and deploy to Cloudflare with Wrangler |

For browser tests locally, the config uses the installed Google Chrome channel. In the offline Kata check container, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium`. In GitHub Actions, Playwright's installed Chromium is used.

## Deployment

The site is served by Cloudflare Workers Static Assets. `wrangler.jsonc` points at `./dist`. After `npx wrangler login` (or an existing authenticated session), run:

```sh
npm run deploy
```

No credentials belong in this repository.

## Project structure

- `openspec/` — approved OpenSpec change, specs, and design
- `src/` — application code and styles
- `tests/` — Node tests
- `e2e/` — Playwright browser tests
- `scripts/`, `corpus/`, `public/data/` — added with the corpus pipeline
- `.kata/project.json` — project contract for Kata feature runs
- `.github/workflows/ci.yml` — continuous integration

## Data and attribution

See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for the Elwes translation, Project Gutenberg source, public-domain status, and third-party licenses. Code is MIT licensed; see [`LICENSE`](LICENSE).
