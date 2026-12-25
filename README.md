# Ethica — Spinoza's Ethics, connected

A guided, connected reader of Benedict de Spinoza's *Ethics*. Read each item in full alongside the proof graph and follow citations through the text.

**Live reader:** [ethics-spinoza.231self.com](https://ethics-spinoza.231self.com) — also available at [spinoza-ethics-graph.amit-c21.workers.dev](https://spinoza-ethics-graph.amit-c21.workers.dev)

**The board game has its own site and release train:** [ethics-game.231self.com](https://ethics-game.231self.com) (Garden of Reasons, English, v0.1). See [The released game](#the-released-game).

Both are static sites on Cloudflare Workers Static Assets. They have no backend, database, analytics, or runtime third-party requests. The corpus is built offline from the public-domain R. H. M. Elwes translation (Project Gutenberg eBook #3800) and is shared by both apps.

## Status

The explorer covers all five Parts: 370 labelled items, including all 259 propositions, 1,146 proof and sequence edges, 253 note mentions, and 1,312 resolved inline citations with zero unresolved. It passed 47 Node tests and 77 Playwright browser tests, and is deployed on Cloudflare Workers Static Assets. Each feature slice was delivered through Kata and recorded in the OpenSpec archive.

The work was delivered in nine reviewed Kata feature slices through the OpenSpec change [`build-ethics-explorer`](openspec/changes/archive/2026-12-24-build-ethics-explorer). The approved specification and design now live under [`openspec/specs`](openspec/specs).

## The released game

[**Garden of Reasons — The Pop-up Quest**](https://ethics-game.231self.com) is a free, English-only two-player board game built from the same corpus and trails as the reader. It is a separate product with its own app folder, Worker, workflow and releases.

- **Source:** [`game/`](game/) holds the production HTML, CSS, game logic, paper-cut art, English copy deck, fonts, favicon and social card.
- **Build:** `npm run build:game` runs [`scripts/build-game.mjs`](scripts/build-game.mjs). It regenerates the real corpus from `corpus/ethics-elwes.txt`, reads the four trails from `src/data/trails.json`, copies `game/` and writes the static site into `dist-game/` (gitignored). `dist-game/data.js` is generated, so corpus changes can never drift between the reader and the game.
- **Worker:** `wrangler.game.jsonc` deploys `dist-game/` as the Cloudflare Worker `ethics-game` with the custom domain `ethics-game.231self.com`.
- **Releases:** [`.github/workflows/game.yml`](.github/workflows/game.yml) builds, tests and deploys the game when game files change on `main`. Pushing a `game-v*` tag also publishes a GitHub release. The reader workflow ignores game-only changes, so the two deploy independently.
- **Version:** `game/version.json` (`0.1.0` for the first release) is injected as `window.GARDEN_VERSION` and shown on the cover.
- **What v0.1 contains:** the hardcover cover and opening animation, 19 pop-up hex tiles placed by the order of reasons, the four real trails as a solid ribbon, every real proof/sequence link (neighbour stitches and lifted threads for distant pairs), the clickable reasons row, five effect-depicted reason cards, two-player rules, the reading folio, keyboard support, reduced-motion mode and phone panning. Hebrew is planned for a later game release.
- **Tests:** `tests/game-app.test.mjs` checks the production build, release wiring and metadata, and `e2e/game-app.spec.ts` plays the built `dist-game/` app in Chromium. `npm run test:e2e` builds the game first; `PLAYWRIGHT_SKIP_WEBSERVER=1 npx playwright test e2e/game-app.spec.ts` runs the game suite alone.

## Local development

Requirements: Node 24 or newer and npm.

```sh
npm install
npm run dev
```

Open the URL Vite prints to explore the proof graph.

## Graph and Text views

At widths of 1024px and above, the proof graph and reading panel sit side by side, and the reading panel scrolls independently. On narrower screens, use the **Graph** and **Text** tabs to show one pane at a time. Use Left and Right Arrow to switch when a tab has keyboard focus. Both panes share the focused passage; switching tabs does not change the URL or add a browser history entry.

On a phone, choosing a passage from the graph, search, recent path, **Level up**, or **Back/Forward** opens the **Text** tab automatically and moves focus to the passage heading. Choose **Graph** to see the updated neighborhood again. Guided-trail Next, Previous, and Explore controls stay on the Graph tab so the trail controls remain in view while stepping.

## Keyboard access and loading

- The first Tab reveals **Skip to reading panel**. Press Enter to focus the reading panel (and open **Text** on narrow screens) without changing the passage or graph view. Otherwise, Tab through the explorer in order and use Shift+Tab to go back. The focus outline shows where you are; Enter or Space activates buttons, including graph nodes, trail controls, and citations.
- The explorer respects the system's reduced-motion preference: animations and transitions are disabled, and programmatic scrolling is instant.
- **Preparing the corpus…** is shown and exposed as a status while the local dataset loads. If loading fails or the dataset is unusable, choose **Retry**. Focus returns to the main area so you can continue tabbing when the explorer is ready. While the corpus is unavailable, the skip link goes to the load status instead.

## Using the graph

- The graph opens on Part I Proposition XI (`I-P11`) at **Depth 1**, showing direct prerequisites on the left and direct dependents on the right. Choose **Depth 2** to include items reached in two steps.
- Arrows point from prerequisite to dependent. **Proof** edges are solid; **Sequence** edges are dashed and link consecutive propositions in a Part. Note and footnote mentions do not add neighbors.
- Columns are spaced to give edges room. Edges connected to the focused node stay strong; unrelated edges rest lighter. Hover or keyboard-focus any card to brighten only its links and dim the rest.
- Click or tap a node, or tab to it and press Enter or Space. The graph recenters on that item, and the reading panel opens its source text. The current node has a dark fill and an **In focus** label. The stop you came from is marked **Previous** with a dashed border when it is still in view.
- **Level up** moves to a direct prerequisite. If there is one prerequisite, it goes there immediately; if there are several, a menu lists proof prerequisites first, then sequence prerequisites. Choose an entry to focus it. **Level up** is disabled when the current item has no direct prerequisites.
- Part accents are ochre (I), teal (II), vermilion (III), indigo (IV), and olive (V). Graph cards show reference codes, and Part filters show Roman numerals, so neither relies on color alone.
- Drag the background to pan. Scroll or pinch over the graph, or use **Zoom in** and **Zoom out**. **Fit graph** brings all nodes into view; **Reset view** centers the focused item at the default zoom.

## Shareable views and navigation

- Copy the current URL to share your focused passage, depth, Part filters, and any active trail step. For example, `?node=II-P7&depth=2` opens Part II Proposition VII with two-step neighbors. Reloading restores the same view. Canonical links always include the node and omit default settings such as Depth 1.
- If no node is supplied, the explorer opens on `I-P11` by default. An unknown node shows a non-blocking notice and corrects the URL to `I-P11`.
- Choosing a different passage adds one browser history entry. Back and Forward restore the full view for each stop, including trail progress. Depth and Part filter changes update the current entry rather than adding one.
- Use the **Back**, **Level up**, and **Forward** buttons beside Recent path, or the browser's own Back and Forward, to move around. Back and Forward replay history stops and disable when there is nowhere to go in that direction.
- **Recent path** shows up to eight stops in visit order, newest last. Each chip shows the reference, a short title, and how you arrived (`Start`, `via proof`, `via sequence`, `via note`, `via step`, or `via jump`). Activate an older stop to open it as a new visit. Back and Forward do not add path stops, and the strip starts fresh from the restored focus on reload.

## Search and Part filters

- In the graph pane, click **Search the Ethics** or press `/` to focus search. Try `I P11`, `1p11`, `IP11`, or `Part I Proposition 11` to find `I-P11`. You can also search by Part (such as `Part II`), type (such as `axiom`), or a phrase from the statement or proof.
- Each result shows its reference, type, and a snippet. Click a result, or use ↑ and ↓ to highlight one and Enter to open it. This updates the graph and reading panel without changing depth or Part settings. Escape closes the results and leaves focus in the search field.
- All five **Show Parts** toggles start enabled unless the URL specifies hidden Parts. A disabled Part is excluded from the graph and search results, except for the focused item. Its graph card keeps its Part color. The graph reports how many distinct direct prerequisites or dependents are hidden; note mentions are not included.
- Choose **Show all Parts** to clear the filters and restore the full neighborhood and search results. Shared URLs keep the filters in `hide`, for example `?node=II-P7&hide=I`.

## Guided trails

- Choose **The Geometrical Method**, **Mind and Body**, **The Life of the Emotions**, or **Freedom and Blessedness** above the graph. Each trail focuses its first passage and shows a reading prompt and step count.
- Use **Next** and **Previous** to move between passages without changing your depth or Part filters. Browser Back and Forward restore earlier trail steps. The current passage stays visible even if its Part is hidden.
- Choose **Next** on the final step to complete the trail. **Explore freely** returns to the chooser without moving away from the final passage. Selecting a passage directly in the graph, search, reading panel, or recent path also leaves the trail.
- Share a trail step using the current URL. It stores the trail ID in `trail`, the one-based step in `step`, and completion (when applicable) in `trailComplete=1`.

The curated metadata lives in [`src/data/trails.json`](src/data/trails.json) as `{ id, title, purpose, stops }`. Each trail has at least five ordered `{ nodeId, prompt }` stops. Each move follows a directed proof or sequence edge (`source` → `target`) or an outgoing mention (`from` → `to`) in the existing corpus. Offline Node tests validate the definitions against the graph built from the Elwes text.

## Using the reading panel

- The panel shows the focused item's Part, reference, type, and printed label, followed by its statement, all stored sections in source order, and any footnotes. On desktop, the panel scrolls independently of the graph.
- Underlined citations are buttons. Click or tap one, or use Tab and Enter or Space, to open the cited item and update the URL without changing the selected depth. Text with no resolved destination is not interactive.
- **Depends on** and **Leads to** list incoming and outgoing proof and sequence references. **Mentioned in notes** lists non-proof mentions in both directions, with their source section kinds. These mentions do not add graph edges. Each list shows its entry count, including when it is empty.
- Connections to items from disabled Parts remain in the reading panel, marked **Filtered**. Activating one focuses it without re-enabling its Part.

## Design previews

[`design/ui-previews/index.html`](design/ui-previews/index.html) is a gallery of design prototypes that open directly from disk, with no build step. They are not part of the production site.

`garden-game-popup.html` is the **design preview** of the pop-up game that was released at [ethics-game.231self.com](https://ethics-game.231self.com); the production copy lives in [`game/`](game/). It is the current **English-only** game direction. It starts as a hardcover quest book on a dark wooden desk; choose **Open the book** and the cover lifts, the spread unfolds into a 3D paper board, and 19 hex tiles pop up into standing cardstock landscapes (snow peaks, pine forests, river bridges, olive meadows, star observatories). The page also lays out the argument: non-trail tiles are placed by the order of reasons (definitions and axioms at the roots, later propositions rising toward the crown), the quest trail is a solid ribbon of real proof and sequence links, and every other real link between two tiles on the page is kept — neighbours as stitches, distant pairs as threads that arc over the pop-ups when either tile is selected. A reasons row under the board names the selected tile's direct proof and sequence neighbours as clickable chips (off-page ones are dimmed), and **How to play** explains this geometry. Paper player standees, gold proof stitches, a target ring, reason cards, a felt dice tray, quest trails and the Elwes reading folio all follow the same rules as the bilingual game. The 3D stage tilts gently with the pointer, pans sideways on phones while keeping the trail target in view, and disables motion when reduced motion is preferred. Add `?open=1` to skip the cover, or `?trail=emotions` to pick a trail. Hebrew is intentionally not part of this draft.

`garden-game-premium.html` is the earlier **English-only visual art draft**, styled as an **Illuminated Tabletop**: deep emerald and antique gold surfaces, hand-built SVG terrain tiles with raised gold rims, original card emblems, sculpted player pieces, a recessed dice tray, a parchment objective card and local Cinzel and Cormorant Garamond display fonts. It reuses the same rules, trails, English copy deck and Elwes reading folio and is kept as a reference; Hebrew is intentionally not part of this draft.

`garden-game.html` is **Garden of Reasons**, the bilingual playable two-player hex board game built on the real Ethics corpus:

- **Board-game screen:** top turn, action, resource and score bar; Players and Activity log on the left; a 19-hex illustrated terrain board in the center with proof roads, player tokens and a target pennant; Dice tray, Study & exchange, and an Objective deck on the right; and a hand of reason cards with **Roll dice**, **Claim**, **Trace proof** and **End turn** actions below.
- **How a turn works:** roll two dice to gain actions; click a linked hex to move your token (1 action); stand on the next trail proof and choose **Trace proof** (2 actions) to earn 3 blessedness, 1 clarity, 1 joy and a card; or **Claim** another hex for 1 insight and 1 blessedness (1 action). Play reason cards, use Study / Meditate / Reflect exchanges, then **End turn** to pass to the other player. Completing the trail ends the game; the higher blessedness wins.
- **Real content:** all four curated trails can be chosen in the Objective panel. Every hex is a real item with its reference, type and Elwes text; choose **Open source** to slide in a reading drawer with statement, proof, footnotes, clickable citations, and connections.
- **Hebrew and phone:** the **English** / **עברית** switch changes language in place, mirrors the board and panels, and keeps the full game state. `?lang=he` and `?trail=emotions` set the starting view. Below 1024px the board, action bar, hand, and panels stack without horizontal overflow.
- The earlier flat `garden.html` and alpine `garden-world.html` previews remain in the folder as history only.

## Commands

| Command | What it does |
| --- | --- |
| `npm run data` | Generate `public/data/ethics.json` from the committed text |
| `npm run dev` | Generate the data, then start the Vite development server |
| `npm run build` | Generate the data, type-check, and build the static site into `dist/` |
| `npm run preview` | Serve the built site on `http://127.0.0.1:4173` |
| `npm test` | Run Node tests |
| `npm run test:e2e` | Run Playwright browser tests against the built site |
| `npm run deploy` | Build and deploy the reader to Cloudflare with Wrangler |
| `npm run build:game` | Build the released game into `dist-game/` |
| `npm run deploy:game` | Build the game and deploy the `ethics-game` Worker with Wrangler |

For browser tests locally, the config uses the installed Google Chrome channel. In the offline Kata check container, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium`. In GitHub Actions, Playwright's installed Chromium is used.

## Testing

```sh
npm test
npm run build
npm run test:e2e
```

`npm test` covers corpus counts and determinism, graph extraction and citation audit, trail connectivity, search, connection grouping, and URL state. `npm run test:e2e` starts the production preview and exercises the real graph, reading panel, trails, navigation, responsive layout, reduced motion, loading, error, and retry states in Chromium.

The reader workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs the explorer checks and deploys the reader. The game workflow in [`.github/workflows/game.yml`](.github/workflows/game.yml) runs the game build, tests and deployment on its own schedule of paths and `game-v*` tags.

## Corpus data

`npm run data` reads only `corpus/ethics-elwes.txt`, works offline, and writes `public/data/ethics.json`. The file is generated, gitignored, and byte-identical for unchanged inputs. Pass `-- --out <path>` to write elsewhere. The build fails if numbering or item counts do not match the expected inventory.

The top level is `{ meta, parts, nodes, edges, mentions }`:

- `meta`: `schemaVersion` (currently 1), title, author, translator, source, `counts` (`nodes`, `byType`, `byPart`), and `audit`
- `parts`: `id`, `roman`, `title`, `propositionCount`, `colorToken`
- `nodes`: `id`, `part`, `type`, `printedLabel`, `group`, `ref`, `sortOrder`, `statement`, `sections` (`{ kind, label, segments }`), `text` (searchable), and `footnotes` (`{ marker, text, segments }`) where present
- `edges`: `{ source, target, kind, evidence, occurrences }`, pointing from prerequisite to dependent
- `mentions`: `{ from, to, evidence, occurrences }`, where `from` cites `to`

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

Prefaces and appendices are not labelled items, so they are not nodes, and their citations are not read.

### Citations and links

Each entry in `segments` is either a plain string or `{ text, target }` for a citation. Joining the strings and `text` values gives back the source text exactly.

- **Proof edges** (`kind: "proof"`) come from citations in proof and corollary sections, including those of Lemmas.
- **Sequence edges** (`kind: "sequence"`) join consecutive propositions within a Part. Their `evidence` is empty.
- **Mentions** come from citations in statements, notes, explanations, remarks, and footnotes. A pair already joined by a proof edge is not repeated as a mention.
- Links are deduplicated, with every evidence section kind and an `occurrences` count. A proof edge counts only proof and corollary citations.
- A node citing itself gets a span but no link; the audit counts these.

Printed references are followed literally, even where the print may have slipped (IV. xii. cites "IV. iv.").

Vague wording such as "the preceding one", "from the last", "that of the last", "the foregoing corollary", or "the following proposition" is not recognised and stays plain text, so it creates no link. Citations of other works are also left plain.

### Citation audit and overrides

`npm run data` prints the audit: the unresolved count (always 0 for a successful build), node, citation, edge, mention, self-reference, and override counts, then one line per applied override. The same data is in `meta.audit`.

A recognised citation with no safe target makes the build exit non-zero without writing a file, naming each one:

```
II-L3: unresolved citation "Ax. i."
```

Read the passage, then add an entry to `scripts/citation-overrides.json`:

```json
{ "source": "II-L3", "token": "Ax. i.", "occurrence": 1, "target": "II-A6", "reason": "Refers to Axiom I of the motion-and-rest group." }
```

`token` is the exact citation text from the error, and `occurrence` counts identical tokens within that node from 1. The build also fails on unused, duplicate, or incomplete overrides and on unknown targets. To try a different override file, run `npm run data -- --overrides <path>`.

## Deployment

The live site is served by Cloudflare Workers Static Assets at <https://ethics-spinoza.231self.com>. The canonical domain is a Cloudflare Worker Custom Domain on `231self.com`, managed in the Cloudflare dashboard; `wrangler.jsonc` points at `./dist`. The `workers.dev` URL remains available as an alternate address.

Every push to `main` deploys automatically after all local and browser tests pass. The workflow step uses:

- Repository variable `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.
- Repository secret `CLOUDFLARE_API_TOKEN`: an account API token named `github-actions-ethica-deploy` with **Workers Editor** and **Account Settings Read**, scoped to this account and expiring on **2027-12-25**.

Rotate the token before it expires with `gh secret set CLOUDFLARE_API_TOKEN -R amit231self/spinoza-ethics-graph`. Pull requests run the checks but never deploy.

To deploy manually, authenticate Wrangler and run:

```sh
npm run deploy
```

For a non-interactive manual deploy with the same CI token, export `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in your shell first. No credentials belong in this repository. Rollback is `npx wrangler rollback` or redeploying the previous accepted revision.

The CI token deploys code and assets but does not manage DNS or custom-domain routes. Attach or change the custom domain in Cloudflare under **Workers & Pages → spinoza-ethics-graph → Domains** (or grant the token zone route permissions and declare the route in `wrangler.jsonc`).

## Project structure

- `openspec/` — approved OpenSpec change, specs, and design
- `src/` — application code, curated trail data, and styles
- `design/` — standalone UI design previews
- `scripts/` — offline corpus builder, citation resolver, and overrides
- `corpus/` — unmodified Elwes source text from Project Gutenberg
- `public/data/` — generated dataset location (the JSON is built, not committed)
- `tests/` — Node tests
- `e2e/` — Playwright browser tests
- `.kata/project.json` — project contract for Kata feature runs
- `.github/workflows/ci.yml` — continuous integration

## Data and attribution

See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for the Elwes translation, Project Gutenberg source, public-domain status, and third-party licenses. Code is MIT licensed; see [`LICENSE`](LICENSE).
