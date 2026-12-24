# Tasks

## 1. OpenSpec and base setup (maintainer)

- [ ] 1.1 Scaffold the Vite + React + TypeScript project, base styles, data-loading shell, Playwright configuration, and baseline smoke tests; verify `npm test`, `npm run build`, and `npm run test:e2e` pass.
- [ ] 1.2 Add the MIT LICENSE, third-party attribution, README skeleton, GitHub Actions CI workflow, `wrangler.jsonc`, and `.kata/project.json`; verify `openspec validate build-ethics-explorer --strict` passes and every listed file exists.
- [ ] 1.3 Register `spinoza-ethics-graph` in the local Kata registry with the `kata-check:laravel-dashboard` image and offline check; verify `GET /api/feature-projects` lists it and the project contract validates.
- [ ] 1.4 Commit the reviewed OpenSpec change and base setup to `jj`, create the public GitHub repository, and push the `main` bookmark; verify `jj st` is clean and the repository is public.
- [ ] 1.5 Leave a clean, undescribed `jj` working copy whose parent is the base commit, ready for Kata run 1.

## 2. Complete labelled corpus (Kata run 1: `claude`)

- [x] 2.1 Implement `scripts/build-corpus.mjs` with Part, group, node, and section parsing for all definitions, axioms, postulates, lemmas, propositions, and definitions of the emotions; verify `npm run data` and the new corpus tests covering 259 propositions, Part counts, non-proposition groups, repeated-label disambiguation, non-empty text, and byte-identical offline rebuild. The generated `public/data/ethics.json` is gitignored and must not be committed or required to exist before `npm run data` runs. [requirement:1]
- [x] 2.2 Document the dataset schema, IDs, and data command in the README's data section; verify the documented command regenerates `public/data/ethics.json` from a clean checkout state. [requirement:1]

## 3. Proof graph, mentions, and inline citations (Kata run 2: `claude`)

- [x] 3.1 Implement proof-edge, sequence-edge, and note-mention extraction with evidence and occurrence counting, including cross-Part and shorthand citations; verify tests for `I-P7` → `I-P11`, `I-A4` → `II-P7`, per-Part sequence edges, deduplication, and note-only mentions. [requirement:2]
- [x] 3.2 Implement citation spans, the overrides file, and the build audit; verify tests that spans rebuild source text exactly, overrides are reported and applied, and an unresolved recognised citation makes the build fail with node and token named. [requirement:2]
- [x] 3.3 Document how to add a citation override and read the audit; verify the audit reports zero unresolved citations and prints node, edge, mention, and override counts. [requirement:2]

## 4. Focus neighborhood graph (Kata run 3: `pi` + OpenAI)

- [x] 4.1 Load the corpus dataset with loading, error, and retry states; implement upstream/downstream BFS, cycle-safe role keys, column layout, directed solid proof edges, dashed sequence edges, node cards, legend, and empty-side messages; verify Playwright tests for the `I-P11` neighborhood, depth change, edge styles, cycle handling, and empty states. [requirement:9]
- [x] 4.2 Implement node activation, pan, zoom, Fit graph, Reset view, keyboard focus, and graph/reading-panel/URL synchronization; verify Playwright tests for click and keyboard refocusing, viewport fit/reset, zoom buttons, and visible focus indicators. [requirement:9]

## 5. Reading panel with inline citations and connections (Kata run 4: `pi` + OpenAI)

- [x] 5.1 Implement the node header, ordered source sections, proposition and definition rendering, and independent desktop scrolling; verify Playwright tests for `I-P11` sections, `I-D3` and `I-D6` definitions/explanations, and panel scroll behavior. [requirement:11]
- [x] 5.2 Render resolved citations as accessible, underlined controls and wire pointer and keyboard activation to focus navigation while leaving unresolved text plain; verify tests for pointer and keyboard citation clicks, URL updates, and note citations not creating proof edges. [requirement:11]
- [x] 5.3 Implement "Depends on", "Leads to", and "Mentioned in notes" lists with kind labels, counts, direction labels, empty messages, and filtered-entry indicators; verify tests for `I-P11` lists, note-only mentions, empty lists, and activating a filtered Part I entry from `II-P7`. [requirement:11]

## 6. Search and Part filters (Kata run 5: `pi` + OpenAI)

- [ ] 6.1 Implement reference normalisation, full-text search, snippets, the `/` shortcut, arrow/Enter/Escape handling, and empty/no-result states; verify tests for `I P11`, `1p11`, `IP11`, `Part I Proposition 11`, proof-text search, keyboard operation, and no stale results. [requirement:5]
- [ ] 6.2 Implement five Part toggles, filtered graph and search behavior, focused-node retention, hidden-connection counts, and "Show all Parts"; verify tests for hiding Part I around `II-P7`, keeping a focused node visible in a disabled Part, restoring all Parts, and filtering search results. [requirement:5]

## 7. Guided trails (Kata run 6: `pi` + OpenAI)

- [ ] 7.1 Add `src/data/trails.json` with "The Geometrical Method", "Mind and Body", "The Life of the Emotions", and "Freedom and Blessedness", each with a purpose, prompts, and at least five connected stops; verify the Node test validates stop IDs and forward edge-or-mention connectivity. [requirement:6]
- [ ] 7.2 Implement trail selection, the trail bar with prompt and "Step N of M" progress, Next/Previous navigation, history entries, completion, and "Explore freely"; verify Playwright tests for starting, advancing, going back, completing, and clearing the trail while keeping focus. [requirement:6]

## 8. URL-backed state, history, and path strip (Kata run 7: `pi` + OpenAI)

- [ ] 8.1 Implement canonical URL parsing/serialisation for node, depth, trail, step, and hidden Parts, reload restoration, and missing/unknown-node fallback with a notice; verify tests for direct links, reloads, trail/filter restoration, unknown-node fallback, and default focus. [requirement:10]
- [ ] 8.2 Implement single-entry push navigation, popstate rehydration, Back/Forward replay, and the recent path strip with consecutive deduplication and newest-last ordering; verify Playwright tests for the `I-P11` → `I-P7` → `I-P6` history sequence, trail-step Back restoration, and path-strip recall. [requirement:10]

## 9. Editorial visual system and responsive shell (Kata run 8: `pi` + OpenAI)

- [ ] 9.1 Implement the paper/ink tokens, five Part color tokens with non-color cues, bundled sans-serif and mono fonts, serif source typography, and distinct selected-node styling; verify computed-style tests and review desktop screenshots. [requirement:7]
- [ ] 9.2 Implement the desktop split view and phone Graph/Text tabs, wrapping header controls, container-relative graph sizing, no horizontal overflow at 360px, and deep-link pane synchronization; verify Playwright tests at 1280×800, 390×844, and 360px widths and review phone screenshots. [requirement:7]

## 10. Accessible interaction and resilient states (Kata run 9: `pi` + OpenAI)

- [ ] 10.1 Add the skip link, logical keyboard order, mobile tab keyboard behavior, accessible names, `aria-live` notices, and reduced-motion handling; verify keyboard-only Playwright tests, computed reduced-motion styles, and the automated checks for unnamed controls, duplicate IDs, title, and main landmark. [requirement:8]
- [ ] 10.2 Verify and polish the loading status, retryable data-load error, and empty states; verify Playwright tests that fail the dataset request, show "Retry", then recover after a successful retry, and document the states in the README. [requirement:8]

## 11. Release and public verification (maintainer)

- [ ] 11.1 Run the full data build, `npm test`, `npm run build`, and browser tests locally and in CI; verify all tests pass and `openspec validate build-ethics-explorer --strict` succeeds.
- [ ] 11.2 Deploy the production build with Wrangler to Cloudflare, verify the live HTTPS URL loads `I-P11` and its dataset, and record the URL in the README; verify the Cloudflare deployment is reachable without authentication.
- [ ] 11.3 Update the README with setup, data, testing, deployment, attribution, and live URL, then push the final `main` bookmark to GitHub; verify the repository is public and the CI workflow passes on the final commit.

## Workflow follow-up

- Archive the OpenSpec change after all requirements are accepted and the release is verified.
- Record any deferred Cloudflare auto-deploy or custom-domain work as a separate change.
