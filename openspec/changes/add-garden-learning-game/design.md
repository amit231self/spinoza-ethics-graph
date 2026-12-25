## Context

See `proposal.md` for motivation and `specs/garden-game/spec.md` for the behavior contract. This change lands after `add-hebrew-localization`, so the base already has a locale-aware, RTL-capable explorer with type color tokens, Start here, How to move, and canonical `lang` URLs. The agreed direction is **Draft 3 + Garden mode**: Reader is a calm Field Journal — the editorial two-pane layout with soft natural geometry and a quiet living layer behind the board — while Garden expands the same explorer into the full natural learning-game board. Reading panel, corpus, proof graph, and navigation semantics stay unchanged.

## Goals / Non-Goals

**Goals:**

- A switchable, shareable Garden of Reasons game-board mode in English and Hebrew.
- Deterministic natural geometry that stays readable, keyboard-operable, and faithful to proof direction and layer roles.
- A subtle, performant, decorative animated natural world with strict pause and reduced-motion behavior.
- Game-like guidance (garden entrance, You are here token, stepping-stone trail path, board movement tokens) without changing the names or logic of existing controls.
- No reader-mode regressions, no corpus changes, no third-party runtime requests.

**Non-Goals:**

- Scores, points, badges, quests, timers, competitions, quizzes, sounds, accounts, leaderboards, or multiplayer.
- Replacing Reader mode or changing proof edges, node content, search ranking, or the Elwes source text.
- Photorealistic art, external images, or third-party animation/game engines.
- Full Hebrew source-text translation.
- A free-form physics or random layout that changes between visits.

## Decisions

| Area | Decision | Alternative considered and why not |
| --- | --- | --- |
| Mode state | `GameMode = "reader" | "garden"`; `mode=garden` in URL, omitted for Reader; `ethica.mode` preference; switch uses `replaceState` | A separate route or subdomain duplicates the app; keeping mode local breaks shared links |
| Default | Reader (Field Journal) remains default with a quiet natural layer; Garden is one click away via a segmented Reader/Garden switch | Defaulting to Garden would surprise returning readers and make first load heavier; keeping Reader completely plain would miss the agreed shared visual language |
| Shared natural language | Both modes use curved proof stems, faint contour/branch geometry, and an ambient layer; Reader keeps it quiet and sparse, Garden adds fuller plants, water, richer ambient life, stones/leaves, and game tokens | Separate unrelated skins would make the mode switch feel like a different site |
| Geometry | New deterministic garden layout function built on the same signed-distance columns, then mapped to curved trunk/canopy arcs in the graph layer | A random/force layout would make tests and orientation unstable; pure rigid columns feel less natural |
| Tiles | Keep HTML `<button>` tiles with organic border-radius, leaf/stone accent shapes, Part stripe, type dot/label, and You-are-here/Previous/In-focus badges | Canvas-rendered tiles would lose keyboard and screen-reader accessibility |
| Edges | Reuse `edgePath` direction logic with garden-specific curves: proof edges become tapered/leaf-ended solid stems, sequence edges become dotted lines with small stepping-stone markers at intervals | Replacing lines with icon-only decorations would hurt proof/sequence recognition and distance |
| Natural world | A dedicated `NaturalWorld` component inside `.graph-viewport` behind the graph layer: static SVG for hills/plants/water + a small DPR-capped Canvas for particles, or an all-SVG/CSS variant when reduced motion is on | Large raster images add weight and do not scale cleanly; third-party animation libraries add runtime and network risk |
| Animation lifecycle | `requestAnimationFrame` runs only when the graph pane intersects the viewport, the Graph tab is active, `document.hidden` is false, and reduced motion is not requested; counts scale with viewport width; pointer-events none | Animating continuously wastes battery on phones and hidden tabs |
| Reading panel | Keep the existing paper reading panel, optionally with a small static botanical rule; never place the animated world behind reading text | Animated text backgrounds reduce readability and can trigger motion sensitivity |
| Game copy | Add `garden-copy.md` as the normative EN/HE copy deck and extend locale dictionaries; Hebrew follows the modern glossary and forbidden-lexicon tests from `add-hebrew-localization` | Inline strings would make bilingual consistency and terminology tests harder |
| Trail visualization | In Garden mode, represent an active trail as a horizontal/wrapping row of numbered stepping stones above or beside the board, alongside the existing prompt/progress controls | Replacing the current prompt bar would break keyboard and screen-reader flows; keeping both preserves parity |

## Architecture

### Mode state and URL

- Extend `ExplorerView` (or the view state beside it) with `mode: GameMode`; `parseView` resolves `mode=garden` from the URL and reports invalid values for canonicalization; `serializeView` writes `mode=garden` only when Garden is active. Reader URLs stay unchanged except for existing `lang`.
- Mode resolution mirrors locale handling: URL `mode=garden` wins for that entry; saved `ethica.mode` is used when no mode parameter exists (Reader if absent or invalid); switching mode saves the preference and uses `replaceState`. Back/Forward restore the mode stored in each history entry.
- `ModeSwitch` in the graph pane: two-button segmented control `Reader` / `Garden` (aria group localized as `View mode`), with `aria-pressed`, title/aria `Garden learning game` on the Garden option, visible focus, and no overflow at 360px. The header/Garden badge shows `The Spinoza Ethica learning game` only in Garden mode.
- Switching mode never changes focus, depth, trail, filters, path, query, mobile pane, or scroll position of the reading panel. Document/state attributes (`data-mode="garden"` on the app or graph pane) allow CSS scoping and tests.

### Natural geometry

- Keep `layoutNeighborhood` as the source of logical columns/rows, cycle role copies, hidden-part filtering, and bounds. Add `layoutGardenNeighborhood(graph, focusId, depth, hiddenParts, direction)` (or a `mode` option) that starts from those columns and produces screen-space boxes.
- Hub and branches: the focus box stays at `(0, 0)`. Prerequisite columns lie on the trunk/root side; dependent columns lie on the canopy side. Each column is placed along a gentle arc: column centers receive a vertical bend proportional to `1 - 1/(1 + |column|/2)` or a similar deterministic function, and rows fan radially from the hub without overlapping. Layer order and role remain obvious: columns keep a consistent horizontal order (mirrored in RTL) and tiles stay sorted by Part/source order.
- Tile size increases slightly if needed (for example 200×82) to hold the type dot, ref, status/type label, and preview cleanly; spacing guarantees no overlaps at depths 1 and 2. Bounds include hubs, tiles, and decorative path extents so Fit graph includes everything important.
- Helper `gardenEdgePath(edge, direction)`: proofs use a smooth cubic stem with a small leaf or bud arrow marker; sequences use a dotted cubic path plus stepping-stone circles/ellipses evenly spaced along the curve (SVG `<circle>` or `<path>` elements). Both retain `data-edge-from`, `data-edge-to`, `data-edge-kind`, and hover/focus tracing classes. Direction is always derived from prerequisite → dependent.
- RTL mirrors all x coordinates and same-column arc bends exactly as Reader does; SVG stones and markers follow the mirrored path. Tests assert hub/prerequisite/dependent x-order and arrow direction.

### Natural world

- `NaturalWorld` renders as the first child of `.graph-viewport`, behind `.graph-layer`, inside an `aria-hidden="true"` container with `pointer-events: none`, clipped to the viewport, `contain: strict`, and low z-index. It takes a `mode` prop:
  - **Reader (Field Journal):** quiet contour hills, very soft curved branch lines, and a small ambient layer (for example up to 12 desktop / 6 phone particles). It warms the graph without reading as a game; no tokens, stepping-stone trail, or entrance styling are added in Reader.
  - **Garden:** the same world expanded with a stream/water shimmer, meadow plants, reeds/ferns, a tree/branch motif, and higher (still capped) ambient life, plus Garden-only tile hints and tokens.
- Static layers (SVG/CSS):
  - warm sky/paper wash with a soft sun glow or crescent, derived from existing paper/ink/Part tokens but kept light;
  - two or three distant hill bands drawn as smooth contour SVG paths;
  - a meadow strip with a stream curve, reeds/ferns, and a central tree/branch motif that echoes the proof board without covering tiles (low opacity at the center).
- Ambient layer (Canvas 2D preferred for particles): drifting pollen/leaves/fireflies with slow deterministic parametric motion. Count cap based on graph viewport width: desktop up to ~40 particles, ≤700px width up to ~16, phone ≤12; DPR capped at 2; velocity slow; no rapid flashing; remove the canvas/loop entirely under reduced motion or render one static frame.
- Lifecycle hook `useAmbientLife`: watches `prefers-reduced-motion`, `document.hidden`, an IntersectionObserver on the graph viewport, and a `paused` prop (true when the mobile Text tab is active). Only runs `requestAnimationFrame` when all conditions allow; cancels on cleanup. Sets `data-garden-motion="running|paused|static"` for tests.
- Styling uses tokens; when Garden is active, `.graph-viewport` gets a garden surface frame (rounded organic border, slight inner shadow), but text-bearing panels stay paper. No remote assets, images, fonts, or scripts are added for the natural world.

### Tiles, board tokens, and guidance

- `GraphNode` gains a `mode` prop or a variant class. In Garden mode the tile receives `.graph-node--garden`: organic border-radius (for example 42% 58% 48% 52% / 52% 44% 56% 48%) or a leaf-shaped clipped accent, a small Part-colored inner rim/stripe, a type dot + localized type label (existing typology), and a token slot. The focus tile carries a visually distinct **You are here** marker (small leaf/marker pin or badge with localized text) while retaining `In focus`. Previous marker and hover/focus edge tracing remain.
- `ModeSwitch` and optional `garden.badge` sit above the graph viewport. The legend switches labels to `Proof stem` / `Sequence stones` (still with type legend).
- **Start here** in Garden mode is wrapped in an entrance-styled card (botanical border, kicker `Garden entrance`, leaf/vine ornament icon), with the same actions and focus behavior. Reader keeps the field-journal Start here card from `add-hebrew-localization`. Existing trail session bar becomes a board guide in Garden; add a `GardenTrailPath` component (Garden only) rendering an ordered list of numbered stepping stones for the active trail's stops:
  - current stone highlighted with `aria-current="step"`;
  - visited stops marked done, future stops upcoming, using localized status labels and `data-state`;
  - buttons or markers? The stones may be buttons to jump to a stop if that preserves trail semantics; at minimum they are status markers and the existing Next/Previous controls remain the operable controls. Design choice: render stones as presentational status markers (`ol` with `aria-label="Trail stepping stones"`), keeping Next/Previous as the single path-movement controls to avoid duplicate semantics.
  - On phone, stones wrap or scroll horizontally inside the graph pane without page overflow; in RTL the path order visually flows right-to-left.
- `NodeNav` buttons keep their icons/labels/aria and acquire a board-token look in Garden mode (rounder stone-like shape, subtle leaf accent). The Level up hop is purely decorative CSS/transform on the focus/previous tile when reduced motion is off; reduced motion disables it.
- `HowToMove` gets one additional Garden-only step from `garden-copy.md` when mode is Garden; Reader still shows five steps. Start here / How to move components read the mode from context/props.
- Reading panel receives no animated background. A small static vine divider or border may mark Garden mode; reading behavior and DOM semantics stay unchanged.

### Copy and localization

- Extend `en.ts`/`he.ts` and the trail/garden copy with every key in `garden-copy.md`, including mode switch, Garden badge, board/entrance labels, legend, hint, You are here, stepping-stone states, and Garden How-to-move step.
- Hebrew copy uses the modern glossary from `add-hebrew-localization` (`טענה`, `הגדרה`, `אקסיומה`, `פוסטולט`, `למה`, `הוכחה`, `מסקנה`, `רצף`, `גן`, `אריח`, `אבן דרך`, `מטפס/גבעול`, `אסימון`, `אתם כאן`). Forbidden lexicon tests are extended to scan Garden strings and rendered Garden UI.
- `garden-copy.md` is copied to `docs/garden-glossary.md` at implementation and linked from the README; tests compare runtime Hebrew strings and trail copy against the copy fixture and verify no forbidden terms.
- Mode switch and HUD use native `lang` attributes for `English` / `עברית`; Garden copy in Hebrew is RTL and English snippets/statements remain isolated in `lang="en" dir="ltr"` elements.

### Testing and delivery

- Node tests:
  - `layoutGardenNeighborhood` deterministic output, no tile overlaps at depth 1/2 on representative nodes (for example `I-P11`, `II-P7`), mirrored RTL geometry, edge direction and path keys unchanged, fit bounds contain all boxes.
  - Mode URL parsing/serialization and preference resolution; state preservation logic; dual-locale dictionary completeness and Garden forbidden-term scan; copy-deck parity for Garden strings and stepping-stone states.
- Playwright (`e2e/garden.spec.ts` plus updates to existing suites):
  - mode switch on desktop and phone in both locales; URL/preference/share link/reload; mode preserved across Back/Forward; Reader ↔ Garden state retention; no history growth.
  - natural board screenshot-checked at desktop and phone; hub/prerequisite/dependent geometry in LTR and RTL; edge tracing; type markers/Part stripes/You are here; depth/pan/zoom/fit/reset/keyboard; cycle fixture and tile activation opens Text on phone.
  - natural-world layer in Reader (quiet, no tokens/stepping stones) and Garden (fuller): aria-hidden, pointer-transparent, confined to graph; no network requests to third parties; reduced-motion static state (no running ambient loop/hop); pause when Text tab active or document hidden/offscreen; phone density lower and layout stable.
  - Start here globe/entrance and Other trails; stepping-stone path states for every trail; How to move Garden step and Escape focus return; Hebrew/English copy checks; no overflow at 360/390; accessibility names and contrast checks; Reader mode unchanged via existing suites.
- Run full Node and Playwright suites in both locales, review desktop/phone Garden screenshots, then let the existing Cloudflare workflow deploy. README, `docs/garden-glossary.md`, and attribution notes are updated with the mode and any new assets.
- No migration; mode preference is a new optional storage key and `mode=garden` is additive to URLs.

## Risks / Trade-offs

- **Visual noise hides the proof** → keep tiles opaque and high-contrast, push scenery low in contrast and behind the graph, limit ambient particle counts, verify via screenshots and contrast checks in both locales.
- **Animation hurts performance or accessibility** → Canvas/DPR caps, pause on offscreen/hidden/Text-tab, static scene and no hop under reduced motion, no third-party animation runtime; tests assert `data-garden-motion` states.
- **Natural geometry breaks direction or bounds** → derive from existing signed-distance layout, mirror x in RTL, and unit/Playwright test direction, cycle copies, depth, fit/reset, and no-overlap constraints.
- **Game features alter semantics** → keep the same button roles, labels, keyboard behavior, Next/Previous logic, and reading panel; stepping stones are status markers, not a second navigation path.
- **Scope grows into a full game** → no scores, levels, quizzes, sound, or accounts; the mode is an exploratory visual layer over the proof graph.
- **Copy drift in two languages** → `garden-copy.md` is normative, dictionaries are typed, forbidden-lexicon tests cover Garden strings, and Readme/docs record the terms.
