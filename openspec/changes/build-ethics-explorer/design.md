## Context

`spinoza-ethics-graph` is a greenfield public project. The requirements in `specs/` define the observable behavior; see `proposal.md` for motivation. The work is constrained and shaped by the local delivery setup:

- Kata runs at `http://127.0.0.1:8080` with `claude` and `pi` runners available. Runs 1-2 use `claude` with its default model map. Runs 3-9 use `pi` with its configured OpenAI Codex default map (`plan`/reviews: `openai-codex/gpt-6.3-astra`; `implement`: `openai-codex/gpt-6.2-sol`, high effort) and no per-node overrides.
- The existing Docker check image `kata-check:laravel-dashboard` contains Node 26, npm, Chromium at `/usr/bin/chromium`, and `/opt/frontend-deps/node_modules` with React 19.3.1, Vite 8.4.2, TypeScript 7.0.2, Playwright 1.65.2, `d3-zoom` 3.0.1, `@fontsource-variable/manrope`, `@fontsource-variable/jetbrains-mono`, and `lucide-react`. Feature checks must run offline and copy that dependency tree into the candidate checkout.
- Version control is Jujutsu (`jj`), colocated with Git. GitHub hosts the public repository and Cloudflare Workers Static Assets serves the site.

## Goals / Non-Goals

**Goals:**

- A faithful, reproducible corpus graph for every labelled item and explicit reference in all five Parts.
- A legible focus-first explorer that works with pointer, keyboard, and phone-width screens.
- Small, reviewable feature slices delivered one OpenSpec requirement per Kata run, with browser tests and human approval at every handoff.
- A public, MIT-licensed repository with CI and a live Cloudflare URL.

**Non-Goals:**

- No backend, accounts, database, analytics, or runtime third-party services.
- No editorialising of Spinoza's text, modern translation, or Latin parallel text.
- No automatic Cloudflare deployment from CI in this change; deployment is via the authenticated local Wrangler CLI.
- No graph editing by users and no inferred thematic edges beyond committed overrides and curated trail metadata.

## Decisions

| Area | Decision | Alternative considered and why not |
| --- | --- | --- |
| Frontend | Vite + React 19 + TypeScript, hand-written CSS, `d3-zoom` for canvas navigation | React Flow adds a heavy abstraction for a custom column layout; D3-only DOM is less accessible than HTML buttons |
| Corpus build | Node ESM script in `scripts/`, source text and overrides committed, generated JSON built on demand, overrides in JSON | Runtime fetching is fragile and adds third-party requests; parsing in the browser makes tests harder; generated JSON is not committed so feature runs without shell access never have to synthesize it |
| Graph layout | Layered columns by signed BFS distance from the focused node | Force layout is less deterministic and harder to read for proof direction |
| Tests | Node's built-in test runner for corpus and data tests; Playwright for browser behavior | Vitest is not in the check image; Playwright is already available and tests the real built site |
| VCS | `jj` colocated with Git, `main` bookmark, one commit per accepted slice | Git-only would conflict with the requested `jj` workflow |
| Delivery | Kata on this machine, default models, one requirement per run; `claude` for runs 1-2 and `pi` with OpenAI Codex defaults for runs 3-9 | Implementing directly or batching requirements would bypass the requested gradual workflow; no OpenCode runner exists in this Kata install |
| Hosting | Cloudflare Workers Static Assets via `wrangler.jsonc` | Pages adds a separate project model for a single static asset directory |

### Corpus pipeline

- Committed source: `corpus/ethics-elwes.txt`, the unmodified Project Gutenberg eBook #3800 text of R. H. M. Elwes's 1883 translation. The parser strips the Gutenberg preamble and license before structural parsing. The text is public domain in the United States; the Gutenberg terms and source URL go in `THIRD_PARTY_NOTICES.md` and the README.
- Builder: `scripts/build-corpus.mjs` (no dependencies), overrides in `scripts/citation-overrides.json`, output in `public/data/ethics.json`. Package scripts: `"data": "node scripts/build-corpus.mjs"`, with `predev` and `prebuild` running it. The generated JSON is gitignored and never committed: `npm run data` produces it, the build ships it in `dist/data/`, and tests compare a fresh build against the builder output. No test may depend on a committed copy of the generated JSON.
- Dataset shape, version 1:
  - `meta`: schema version, source and translator, counts, audit (`unresolved: []`, applied overrides, link counts).
  - `parts`: five entries with `id`, `roman`, `title`, `propositionCount`, and `colorToken`.
  - `nodes`: each with `id`, `part`, `type`, `printedLabel`, `group`, `ref`, `sortOrder`, `statement`, ordered `sections`, and flat `text`.
  - `edges`: `{ source, target, kind: "proof" | "sequence", evidence: string[], occurrences }`, always pointing from prerequisite to dependent.
  - `mentions`: `{ from, to, evidence: string[], occurrences }`, where `from` cites `to` only in notes, scholia, explanations, or non-proof text.
- Node types and IDs: `I-D3`, `I-A4`, `I-P7`, `II-P4`, `II-L1`, `II-Post1`, `III-P2`, `III-E12`, `IV-D1`, `V-P42`. Proposition refs display as `I P7`. Group numbering continues sequentially within a Part and type so that repeated printed numbers stay unique: Part II's later axioms become `II-A6` onward with group labels such as "motion and rest" and "modes of one body"; the unnumbered definition after Lemma III becomes `II-D8`; the General Definition of the Emotions becomes `III-E-GENERAL`. Printed labels remain in `printedLabel` and group names in `group`.
- Sections: `statement` first, then source sections such as `proof`, `another-proof`, `corollary`, `scholium`, `note`, `explanation`, and `demonstration`, each with a display label. Every section has `segments`: either a plain string or `{ text, target }` for a resolved citation. Concatenating segments reproduces the cleaned source section exactly.
- Edge rules: citations in `proof`, `demonstration`, `another-proof`, and `corollary` sections of a proposition create proof edges to that proposition. Citations in `note`, `scholium`, or `explanation` sections create outgoing mentions from that node. Citations in non-proposition nodes create mentions. Consecutive propositions within each Part create one sequence edge. Links are deduplicated by endpoint and kind, with evidence kinds and occurrence counts retained.
- Citation parsing resolves Roman numerals and local context: references without a Part name use the current Part; forms such as `Pt. i., Prop. xxv., Coroll. 2`, `II. xi. Coroll.`, `I. v.`, `Ax. iv.`, `Def. iii.`, `Lemma vi.`, and `Post. i.` are recognised. Shorthand that cannot be inferred safely is listed in the overrides file with `source`, `token`, `occurrence`, `target`, and `reason`. Any recognised citation still lacking a target makes the build exit non-zero with source node and token. A clean build prints the audit and writes zero `unresolved`.
- Graph-traversal helpers live in `src/lib/` and treat proof, sequence, and mention links as separate relation kinds. `src/data/trails.json` holds the four curated trails; a Node test validates stop IDs, at least five stops per trail, and that each consecutive pair has a forward graph edge or outgoing mention from the earlier stop to the later stop.

### Frontend architecture

- `src/lib/types.ts`: dataset, node, edge, mention, trail, and URL-state types.
- `src/lib/graph.ts`: adjacency indexes, upstream/downstream BFS by depth, role copies for cycles, column layout, hidden-connection counts, and connection lists.
- `src/lib/search.ts`: reference normalisation (`I P11`, `1p11`, `IP11`, `Part I Proposition 11`), scoring, snippets, and filtering.
- `src/lib/trails.ts`: trail validation and step lookup.
- `src/lib/urlState.ts`: parse and serialise the canonical query string.
- Components: `App`, `GraphCanvas`, `GraphNode`, `DetailPanel`, `SourceText`, `ConnectionLists`, `SearchBox`, `PartFilters`, `TrailBar`, `PathStrip`, `Notice`, and small presentational helpers. `App` owns navigation and data loading; components receive data and callbacks.
- Data load: `fetch(new URL("data/ethics.json", document.baseURI))` so relative Vite builds work. Loading shows a `role="status"` message; failure shows an error region with a `Retry` button; success renders the default focus `I-P11`.

### Graph and interaction details

- Focus layout: upstream nodes occupy columns at distances `-depth..-1`, downstream nodes at `1..depth`, focus at `0`. Columns are sorted by Part then source order. A node reachable on both sides is rendered once per role with a role-qualified key (`up:I-X`, `down:I-X`) and `data-role`; each rendered instance is a separate accessible button. Column spacing is about 220px, row spacing about 92px, with vertical centering around the focus.
- Rendering: nodes are HTML `<button>` elements inside a transformed layer; edges are an SVG layer behind them using cubic curves and arrow markers. `d3-zoom` handles wheel zoom, drag pan, and touch; buttons call zoom in, zoom out, fit, and reset. Fit computes the scale and translation that keep all rendered node boxes within the canvas with padding. `prefers-reduced-motion` disables animated transitions. Data attributes `data-node-id`, `data-role`, `data-selected`, `data-edge-kind`, and `data-edge-from`/`data-edge-to` support tests.
- Focused node state: stronger ink border/fill and a "current" accessible label; unselected nodes retain Part color bar, reference code, type, and a two-or-three-line clamped label. Part color is always paired with a reference code and Part label.
- Empty sides show "No prerequisites" on the left and "No dependents yet" on the right. When Part filters hide direct neighbors, the canvas shows the count and a "Show all Parts" button; hidden neighbors remain in the reading panel lists with a "filtered" marker.

### Reading panel

- Header: reference (`I P11`), Part roman numeral and title, type and printed label, and the statement. Sections follow in source order with serif typography.
- Citations: resolved segments render as `<button>` elements with underline/citation marker and accessible names such as "Go to Part I Proposition VII". Activating one calls the same focus navigation used by graph nodes. Unresolved segments remain plain text.
- Lists: "Depends on" (incoming proof and sequence edges, with kind labels), "Leads to" (outgoing proof and sequence edges), and "Mentioned in notes" (outgoing and incoming mentions, with direction and evidence labels). Each entry is a button that focuses its target. Empty messages: "No proof dependencies", "No dependents yet", "No note mentions". Counts are shown in each heading.

### Navigation, URL, and state

- Canonical query: `?node=II-P7&depth=2&trail=mind-and-body&step=2&hide=I,III`. `node` is always written once the app has loaded; `depth` is omitted at 1; `step` is omitted at 1; `hide` is a sorted comma-separated list of disabled Part roman numerals. Trail IDs: `geometrical-method`, `mind-and-body`, `emotions`, `freedom`.
- State: `focusId`, `depth`, `hiddenParts`, `activeTrailId`, `trailStep`, `path`, `notice`, and `mobilePane` (not in URL). A single navigation function accepts the next state and a mode (`push` or `replace`). User focus changes push exactly one entry; unknown-node fallback and default canonicalisation use replace. `popstate` rehydrates all URL-backed state.
- Trail integration: Starting a trail focuses stop 1. Next/Previous update focus and step as push navigations; advancing past the last stop enters a completion state with "Explore freely", which clears the trail while keeping the last focus. Manual navigation from graph, citations, lists, search, or path strip clears an active trail; filters and depth do not clear it.
- Path strip: in-memory recent visit log, newest last, capped at eight entries, no consecutive duplicates, each entry a button. It records pushes, not Back/Forward replays. Activating an entry performs a new push navigation.

### Visual system and responsive behavior

- Tokens in `src/styles/tokens.css`: paper `#f3ede0`, raised paper `#faf6ec`, ink `#1f1b16`, muted ink `#645b4f`, rule `#d6cab5`, Part I ochre `#a86b12`, Part II teal `#1e7774`, Part III vermilion `#bf432d`, Part IV indigo `#4d4b8c`, Part V olive `#5f7834`. Text on colored fills uses ink or cream chosen for contrast; Part colors are accents/rings/bars, not the sole cue.
- Typography: bundled `@fontsource-variable/manrope` for controls and `@fontsource-variable/jetbrains-mono` for reference badges; serif source stack `"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif`. No external font or stylesheet requests.
- Desktop (`>= 1024px`): fixed-height app shell, graph pane flexible on the left, reading panel about 420-480px on the right with its own vertical scroll. Narrower: Graph and Text tabs with one pane visible; header controls wrap; no horizontal page overflow at 360px. Graphs use container-relative sizing so phone width stays within the viewport.
- Accessibility: skip link to the reading panel, `header`, `nav`, `main`, unique IDs, native buttons for controls, `role="tablist"`/`tab`/`tabpanel` with keyboard arrows for mobile tabs, visible `:focus-visible` outlines, `aria-live` for notices/loading, `prefers-reduced-motion` media query zeroing transitions and animations. All icons are decorative or have text labels.

### Kata slicing and project contract

- The nine feature requirements are delivered one per Kata run, in dependency order:
  1. `corpus-graph` — Complete labelled corpus
  2. `corpus-graph` — Proof graph, mentions, and inline citations
  3. `graph-exploration` — Focus neighborhood graph
  4. `reading-panel` — Reading panel with inline citations and connections
  5. `discovery` — Search and Part filters
  6. `discovery` — Guided trails
  7. `navigation` — URL-backed state, history, and path strip
  8. `experience` — Editorial visual system and responsive shell
  9. `experience` — Accessible interaction and resilient states
- `delivery` requirements are handled by the maintainer as base setup and release work (repository scaffold, CI, attribution, docs, Cloudflare deploy), not as Kata feature runs.
- Base setup commits the OpenSpec change, scaffold, tests, CI, licensing, and `.kata/project.json`. The contract declares one requirement per run, a changed-file limit of 14, stop rules, architecture roots (`src`, `scripts`, `tests`, `e2e`), and a definition of done requiring behavior tests, the configured offline check, and documentation updates in the same run.
- Local Kata registry entry (host file, not committed) uses checkout `/Volumes/ExternalSSD/external-ssd-projects/spinoza-ethics-graph`, base `jj:@-`, `check_image: "kata-check:laravel-dashboard"`, and one check:
  `sh -ec 'cp -R /opt/frontend-deps/node_modules . && npm run build && npm test && PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium npm run test:e2e'`.
- The protected candidate-only check in `.kata/project.json` runs `npm run data --if-present` before `node --test tests/*.test.mjs`, so the generated JSON exists in every check sandbox. Claude's file-only tool set means generated artifacts must be produced by those commands, never hand-written into a patch.
- Every run uses the `build-ethics-explorer` OpenSpec change, no `node_models` override, and the runner selected for that slice (`claude` for runs 1-2, `pi` with its OpenAI Codex defaults for runs 3-9). After each run: inspect evidence and changed files, accept/apply the verified candidate into the clean `jj` working copy, run the check locally, describe the commit, `jj new`, and advance `main` to the accepted commit. The next run starts from a clean, undescribed working copy whose parent (`@-`) is the registered base.

### Testing and quality gates

- `npm test` runs `node --test tests/*.test.mjs`: corpus coverage and invariants, byte-identical rebuild, edge/sequence/mention behavior, citation audit, overrides, trail connectivity, and any pure helper tests written in `.mjs`.
- Playwright in `e2e/` runs against `vite preview` after a production build. It covers every spec scenario tagged in test titles with the requirement name. `playwright.config.ts` uses `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when set (Docker check image), Chromium channel `chrome` for local macOS when unset, and the Playwright-installed browser in CI (`CI=true`).
- Screenshot snapshots or saved screenshots are reviewed at desktop and phone widths during the experience runs. Automated sanity checks cover unnamed controls, duplicate IDs, document title, main landmark, focus indicators, and reduced-motion behavior.
- GitHub Actions `.github/workflows/ci.yml`: Node 24, `npm ci`, `npm test`, `npm run build`, `npx playwright install --with-deps chromium`, `npm run test:e2e`.

### Repository, GitHub, and Cloudflare release

- `jj git init --colocate`, bookmark `main`, remote `origin` to public GitHub repository `amit231self/spinoza-ethics-graph` (created with `gh repo create` and pushed with `jj git push -b main`; Git mutations stay in `jj`). Commits: spec, foundation, one per accepted feature, release docs.
- Files at base: `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `playwright.config.ts`, `wrangler.jsonc`, `.gitignore`, `LICENSE` (MIT), `THIRD_PARTY_NOTICES.md`, `README.md`, `.github/workflows/ci.yml`, `.kata/project.json`, `src/` minimal shell and base styles, `tests/` baseline smoke test, `e2e/` baseline smoke test, OpenSpec artifacts.
- Cloudflare: `wrangler.jsonc` with `name: "spinoza-ethics-graph"`, `compatibility_date`, `assets.directory: "./dist"`, and `assets.not_found_handling: "single-page-application"`; `"deploy": "npm run build && npx --yes wrangler deploy"`. Deploy with the existing Wrangler login on the `amit@231self.com` account and record the resulting `workers.dev` URL in the README and final report. Rollback is `npx wrangler rollback` or redeploying the previous accepted revision; no secrets or account IDs are committed.

## Risks / Trade-offs

- **Citation coverage can be incomplete** → keep an explicit audit with zero unresolved, use committed overrides with reasons, and test known proof, cross-Part, note-only, and shorthand cases. Ambiguous forms that are not recognised as citations remain plain text; the audit and test fixtures bound what is claimed.
- **Corpus parsing is sensitive to print layout** → normalise line wraps and Gutenberg boilerplate first, split by Part and group headings, test exact counts and sample sections, and keep the source unmodified so parsing can be revisited.
- **Large or cyclic neighborhoods hurt readability** → depth 1 by default, role-based duplicates on cycles, column ordering by Part and source order, fit-to-view, and hidden-connection handling.
- **Kata runs can drift or exceed scope** → one requirement per run, a 14-file limit, explicit architecture roots, the offline check on every candidate, and human acceptance before handoff. If a run stops or needs input, inspect its evidence before retrying.
- **Offline check image lacks Vitest and some fonts** → Node built-in tests plus Playwright, and only dependency versions already present in `/opt/frontend-deps` for runtime packages; serif text uses a system stack.
- **Cloudflare credentials are local** → no deployment secrets in the repo; CI checks only. Automatic deploy can be added later with a Cloudflare API token in GitHub secrets.

## Migration Plan

Greenfield, so there is no data or user migration. Order: write and review this OpenSpec change; scaffold the base and register the local Kata project; deliver features 1-9 one at a time through Kata (runs 1-2 with `claude`, runs 3-9 with `pi` on OpenAI Codex defaults) and hand off each accepted candidate into `jj`; then run full checks, deploy to Cloudflare, push `main` to the public GitHub repository, and verify the live URL. Rollback before release is `jj abandon`/`jj undo` on unaccepted commits; rollback after release is a Cloudflare rollback or redeploy of the previous accepted revision.
