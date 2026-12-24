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
| `npm run data` | Generate `public/data/ethics.json` from the committed text |
| `npm run dev` | Generate the data, then start the Vite development server |
| `npm run build` | Generate the data, type-check, and build the static site into `dist/` |
| `npm run preview` | Serve the built site on `http://127.0.0.1:4173` |
| `npm test` | Run Node tests |
| `npm run test:e2e` | Run Playwright browser tests against the built site |
| `npm run deploy` | Build and deploy to Cloudflare with Wrangler |

For browser tests locally, the config uses the installed Google Chrome channel. In the offline Kata check container, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium`. In GitHub Actions, Playwright's installed Chromium is used.

## Corpus data

`npm run data` reads only `corpus/ethics-elwes.txt`, works offline, and writes `public/data/ethics.json`. The file is generated, gitignored, and byte-identical for unchanged inputs. Pass `-- --out <path>` to write elsewhere. The build fails if numbering or item counts do not match the expected inventory.

The top level is `{ meta, parts, nodes }`:

- `meta`: `schemaVersion` (currently 1), title, author, translator, source, and `counts` (`nodes`, `byType`, `byPart`)
- `parts`: `id`, `roman`, `title`, `propositionCount`, `colorToken`
- `nodes`: `id`, `part`, `type`, `printedLabel`, `group`, `ref`, `sortOrder`, `statement`, `sections` (`{ kind, label, segments }`), `text` (searchable), and `footnotes` (`{ marker, text }`) where present

Node types and ID patterns:

| Type | ID example |
| --- | --- |
| `definition` | `I-D3` |
| `axiom` | `I-A4` |
| `postulate` | `II-Post1` |
| `lemma` | `II-L1` |
| `proposition` | `I-P7` |
| `emotion` | `III-E12`, `III-E-GENERAL` |

IDs are numbered in source order within each Part and type, so repeated printed labels stay distinct. Part II also names its groups: opening definitions, opening axioms, motion and rest, modes of one body, and compound bodies.

Prefaces and appendices are not labelled items, so they are not nodes. Citation links are not yet part of the dataset; they arrive with the next requirement.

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
