## Context

The approved Reader preview is a calm Field Journal. The first Garden preview (`design/ui-previews/garden.html`) showed organic cards on a pale SVG hill backdrop. It did not feel like a different place; it felt like the same paper graph with scenery. The user rejected that look for the game and asked for a preview that looks like a world — a 3D board-game world — built through Kata with Claude.

This change is a **design preview only**. It adds a new standalone page under `design/ui-previews/` and proves it with tests. It does not touch `src/`, the corpus, the live deployment, or the production specs. `add-garden-learning-game` stays as previously written until this preview is approved; then that production change will be rewritten to match the chosen world direction.

## Goals / Non-Goals

**Goals:**

- A promoted `garden-world.html` that opens directly from disk with real Ethica data and no build step.
- A full-viewport, golden-hour floating-island diorama viewed at a tilt, with standing-stone tiles and world paths instead of paper cards on a flat background.
- Real explorer behavior: focus selection, depth, Part filters, camera tilt/pan/zoom/Fit/Reset, reading folio with Elwes source and connections, Back / Level up / Forward, recent path, all four guided trails, You are here token, Garden entrance, stepping-stone trail guide, and How to move.
- English and modern Hebrew with a live state-preserving switch, RTL mirroring, localized references, and isolated English source blocks.
- Gentle ambient life with phone-light density, pause on hidden tabs and phone Text, and a static world under `prefers-reduced-motion`.
- Fast offline Playwright and Node verification; no production regressions.

**Non-Goals:**

- Changing the production app, corpus, live deployment, or the Reader preview.
- Three.js, WebGL, a game engine, external images, or any network request at runtime.
- Search, sound, scores, quizzes, accounts, timers, leaderboards, or multiplayer.
- A full Hebrew translation of the Elwes source text.

## Art direction: "a floating garden at golden hour"

The preview must look **different from the flat Garden preview**, not a reskin of it. Think of a storybook board game laid out on a floating island at sunset, viewed from above and to one side.

### Palette

- Sky: deep teal at the top (`#0f2f3b` → `#28556a`) fading to dusk blue and apricot (`#f3b268`) to a warm cream horizon (`#ffe1a2`), with a low honey sun (`#ffd77a`) and a soft halo.
- Distant peaks: layered plum/indigo and muted teal silhouettes, lower contrast than the island.
- Island: warm grass greens (`#7fa05a`, `#587a4a`, `#385f45`), sunlit highlights (`#c8cf86`), earth strata in umber and ochre (`#8a5f3f`, `#5c3d2c`, `#c59252`), water in teal and pale gold reflections (`#3f8b93`, `#8fd0c8`, `#fff0b8`).
- Paths: proof stems glow pale gold-green (`#ffe19a` core over `#4a754f` under-stroke); sequence stones are warm limestone (`#f2e3bd`) with a darker edge and soft shadow.
- HUD: dark moss glass (`rgba(8, 32, 34, .72)` with backdrop blur, thin champagne border `rgba(255, 226, 160, .28)`, cream text `#fff6df`, gold accents `#ffd77a`).
- Reading folio: warm parchment (`#faf4e6` / `#f3ead6`) with ink text; it stays paper for readability, with a small botanical/gold ornament. It should read as the field journal you carry through the world.
- Type colors and Part colors stay the existing tokens: steel-blue Proposition, forest-green Definition, violet Axiom, burnt-orange Postulate, ochre-brown Lemma, mulberry Emotion definition; Part I–V ochre/teal/red/indigo/olive.

### Composition (desktop 1440×950)

```
┌──────────────────────────────────────────────────────────────────────┐
│ header (brand · badge · motto)                     English / עברית   │
├───────────────────────────────────────────────┬──────────────────────┤
│                                               │  READING FOLIO       │
│   WORLD STAGE (full-bleed, ~70% width)         │  ref + type chip     │
│   sky · sun · clouds · peaks · island           │  heading · part      │
│   floating island + waterfall + pond + trees    │  source notice       │
│   standing-stone tiles + proof stems + stones   │  Elwes source        │
│   entrance card (top-inline-start glass)        │  sections            │
│   legend (compact glass)                        │  connections         │
│   nav bar (bottom-inline-start)                 │                      │
│   camera bar (bottom-inline-end)                │                      │
├───────────────────────────────────────────────┴──────────────────────┤
```

- The page is the world: no outer paper margin, no graph card inside a paper page. The stage fills the viewport below a slim header and beside the reading folio (about 400–430px wide on desktop, logical inline-end, so it moves to the left in Hebrew).
- On screens narrower than 1024px, use tabs `World` and `Text` (localized) and let the active pane fill the viewport under the header. The World pane keeps the stage, overlays, and controls; Text shows the reading folio.
- Use fewer, calmer overlays than the old preview: the entrance/trail card and compact control bars float on the world; do not build a tall stack of paper chrome that pushes the world to the bottom of the screen. At 1440×950 the world stage must be at least 700px tall and at least 850px wide; at 1440×950 the visible diorama must dominate the first screen.

### World layers

Build the scene as stacked, named layers inside the world stage, back to front:

1. **Sky layer** (`[data-world-sky]`, aria-hidden): CSS gradient + sun disc with halo + thin clouds + layered distant peaks, fixed to the stage and using subtle parallax when the camera tilts or pans if cheap.
2. **Island layer** (`[data-world-island]`, aria-hidden): a large hand-authored SVG floating island (or layered SVGs) containing:
   - top lawn in perspective, with terraces/contour bands and stone pads where tiles stand;
   - cliff and underside with earth strata, hanging roots, and a tapered floating base with mist below;
   - a pond or stream with shimmer and a small waterfall pouring off the island edge into cloud/mist;
   - trees (cypress/pine silhouettes and round canopies), reeds, bushes, rocks, and small flowers placed around the edges so the center board stays readable;
   - a stepped stone terrace or clearing that visually holds the focused neighborhood.
3. **Path layer** (`[data-world-paths]`, SVG, aria-hidden): proof stems and sequence stones drawn under the tiles in the same coordinate space.
4. **Tile layer** (`[data-world-tiles]`): the standing-stone buttons.
5. **Ambient layer** (`[data-world-ambient]`, aria-hidden, pointer-events none): fireflies, drifting pollen/leaves, cloud wisps, or water glints with CSS keyframes; no canvas or external library is required.
6. **HUD overlays** (`[data-world-hud]`): entrance/trail card, legend, navigation bar, camera bar, menu, guide panel. These are above the world and interactive.

All decorative world layers are `aria-hidden="true"` and `pointer-events: none`. The stage itself is `[data-world-stage]`. Tiles, HUD, and reading folio remain real HTML controls with accessible names.

### 3D feel, camera, and geometry

- The default camera is `data-camera="tilted"` on the root: the island reads as a receding plane with perspective, tiles sit on pads with length/depth shadows, and nearer rows feel larger/lower while farther rows sit higher and closer together. A CSS 3D transform on the board plane (for example `perspective` + `rotateX` + `rotateZ`) with upright counter-rotated tiles, or a deterministic JS perspective projection that maps board coordinates into tilted screen coordinates, are both acceptable. Keep tile text crisp; if CSS transforms blur text, project positions in JS instead.
- `data-camera="overhead"` switches to a near top-down, more map-like view. The `[data-world-camera-toggle]` control (localized label `Garden tilt` / `Overhead`, `aria-pressed` or pressed state as appropriate, with `aria-label` from `world.camera.toggle.aria`) changes the camera; the focused stone stays focused, tiles stay non-overlapping, and the world visibly changes. Under reduced motion this switch is instant.
- Geometry is deterministic and derived from the existing BFS neighborhood of the real corpus (the same incoming/outgoing proof+sequence logic as `preview.js`): prerequisites form the root side, dependents the canopy side, focus is the hub. In LTR English the root/prerequisite side is screen-left and the dependent side screen-right; in RTL Hebrew they mirror (prerequisites right, dependents left). Column order and Part/source sort order stay stable.
- Default focus is `I-P2` (2 prerequisites, 4 dependents at depth 1). At depth 2 the neighborhood grows; Fit world must fit all tiles.
- Tile placement must avoid overlaps at depths 1 and 2 for any focus reachable from the trails (for example `I-P11`, `II-P7`, `V-P27`). Use spacing generous enough for standing-stone cards (~190–210px wide, ~78–86px tall) even if Fit scales down. Bounds include all tiles plus padding; the island SVG should sit behind them and scale with the same camera.
- Fit world fits every tile inside the stage with padding for HUD overlays (at least 24px sides, and enough top/bottom room that overlays do not hide the focus stone). Reset view centers the focus stone at the default zoom and keeps the current camera tilt; both keep logical x-order and RTL mirroring.
- Pan: pointer drag on the stage background (not on a tile/button), pointer capture, works with mouse and touch; wheel or pinch zooms around the pointer/stage center; `+`/`−` camera buttons zoom around stage center with clamps (about 0.35–2.6).
- On phones, open centered on the focus stone at a readable zoom (like 0.8–0.9, not a whole-board tiny fit) so the focus stone and edges to neighboring stones are legible; Fit world still fits everything.

### Standing-stone tiles

Each tile is a real `<button>` with class `world-tile` and:

- `data-node-id` (canonical ID), `data-role="focus|up|down"`, `data-type`, `data-part`, `data-instance-key` (unique per rendered copy);
- a top row with a type dot (`class="type-dot"`, `data-type`), localized reference label (+ qualifier for repeated Part II axiom labels and `III-E-GENERAL`), and a visible status/type label: `You are here` chip is separate; top-right shows `In focus` / `Previous` / localized type;
- an English statement preview in `lang="en" dir="ltr"` clamped to two lines;
- a visible Part stripe in the Part color (custom property `--part-accent` by `data-part`), and a type-colored dot plus visible localized type text (never color alone);
- the focus tile carries a visible `.you-are-here` token with a leaf icon and localized `You are here`; Previous tiles carry a dashed/sunlit marker; selected state uses a deep forest/gold-rimmed stone look with readable cream text; normal tiles use an ivory/limestone tablet face with ink text;
- a stone pad/shadow beneath (can be pseudo-element) and a subtle hover lift; hover/focus must not make text unreadable;
- accessible name combining localized heading/printed label, localized type, localization role (`focused stone`, `prerequisite stone`, `dependent stone`, `previous stone`), and focus state where useful.

Tiles must remain above the scenery and paths; the world background never shows through text.

### Paths

Render SVG paths under the tiles for every proof/sequence edge in the neighborhood (reuse the old preview's logical edge construction, including same-column cycles and de-duplication). Each edge group has class `world-edge`, `data-edge-from`, `data-edge-to`, `data-edge-kind="proof|sequence"`, `data-instance-from`, `data-instance-to`.

- **Proof stem**: a solid cubic curve with a dark green under-stroke and a gold-green glowing core, ending in a leaf/bud arrowhead via `<marker>` or an SVG shape placed at the target end; a soft glow filter/opacity is welcome, but direction must be unambiguous. `data-trace` reflects tracing state.
- **Sequence stones**: a dotted/dashed faint path with 3–5 ellipse stepping stones spaced along the curve (class `world-edge__stone`), plus a small arrow at the target end; stones get a highlight on trace.
- **Tracing**: hovering or focusing a tile marks incident edges `data-trace="active"` and all others `data-trace="dim"`; when nothing is hovered/focused, edges stay readable with focus-incident edges stronger. Hover/focus must not rely on animation.
- Paths and stones must be `aria-hidden="true"`/decorative, but edge groups remain inspectable for tests.

### HUD overlays

- **Header**: brand (`Ethica` / `אתיקה` + kicker) and Garden badge/title + motto; language switch `English | עברית` with `aria-pressed` and `lang` attributes; a subtle `Reader preview ↗` link to `reader.html` is optional. On phones, the header compresses to one row without overflow.
- **Entrance / trail card** (`[data-orientation]`): with no active trail, a glass card with kicker `Garden entrance`, featured trail title and purpose, `Start the trail`, and `Other trails` disclosure listing the other three trails. With an active trail: title, `Step {n} of {total}`, prompt, stepping-stone path, `Previous`, `Next` (or `Explore freely` after completion), and the same `How to move` guide row. In Garden world style, the entrance card should feel like a gate/plaque, not a paper list.
- **Stepping-stone trail path**: ordered list `<ol>` with `aria-label` localized, one `<li>` per stop with `data-state="done|current|upcoming"`, numbered stone, current label/visible marker, status accessible labels. It is a status marker, not a second navigation control; Next/Previous drive it. RTL order flows right-to-left by document direction. On phones it scrolls horizontally inside the HUD without page overflow.
- **How to move** (`[data-action="toggle-guide"]`): toggles a panel with the six localized steps from `world-copy.md`; `aria-expanded`, `aria-controls`; Escape closes and returns focus to trigger.
- **Navigation bar** (`[data-nav]`): `Back`, `Level up`, `Forward` buttons with existing labels/aria/icons (icons mirror in RTL), Level up opens a menu of prerequisite choices when more than one (single choice jumps directly), menu items show type dot + localized ref + isolated English title + kind; Escape closes and returns focus; arrow keys move through menu items. Include the recent path strip (`aria-label` localized) of up to eight chips with via text and localized ref, active chip `aria-current="true"`, chips clickable.
- **Camera bar** (`[data-camera-bar]`): Part filter buttons (`I`–`V` / `א׳`–`ה׳`, `aria-pressed`, `Show all Parts`), depth 1/2 (`aria-pressed`), camera tilt toggle, zoom in/out, Fit world, Reset view. Use compact glass styling and logical layout so it fits at 360px with wrapping into two rows if needed. The hint can live as small text in the bar or a tooltip/`title`; on phones hide visual hint text but keep controls.
- **Legend** (`[data-world-legend]`): type dots + localized type labels, proof stem sample and label, sequence stones sample and label. Collapsible/compact on phones; no text overlap.
- **Reading folio** (`#reading-panel` / `[data-reading-panel]`): header with Part-colored reference chip (type dot + localized ref), type mark + localized label, localized heading (`Part I Proposition II` / `חלק א׳ · טענה 2`), Part title, visible source notice (English source; Elwes 1883), source sections with headings localized and bodies `lang="en" dir="ltr"` (statements, proofs, notes, footnotes; citations clickable), then connection groups (Depends on / Leads to / Mentioned in notes) with counts, entries showing type dot + localized ref + localized label/type + kind + evidence labels; clicking an entry navigates; filtered entries show `Filtered`; empty groups show localized empty text. Use real data and keep DOM semantics readable (`aside` with aria-label, headings in order).

### Phone behavior

- Under 1024px, use a tablist with `World` and `Text` (localized) directly under the header; sticky at top. `data-mobile-pane="world|text"` on root/app for tests. Tapping a tile navigates and switches to Text automatically; switching back to World restores focus and world. Pressing World while already on World does not reset anything.
- World pane at 390×844: header ~52px, tabs ~44px, stage fills the rest, HUD overlays stay compact; focused tile is readable around mid-screen and not hidden by overlays. The bottom overlays (nav + camera) can sit over the lower world; ensure focus tile stays visible above them in default view. At 360px width, no horizontal page overflow (`document.documentElement.scrollWidth === innerWidth`), no clipped controls, and all buttons still at least ~36–40px touch size.
- Text pane scrolls normally; reading folio fills the width.
- On desktop, both world and reading folio are visible; tablist is hidden.

### Bilingual and RTL behavior

- Language resolution: `?lang=he` (or `en`) on load wins; otherwise English. Update `<html lang dir>`, `document.title`, and all copy live. Persist using `history.replaceState` for `lang` and `node` (so `?lang=he&node=I-P11` is stable and shareable); do not reload. Switching language preserves focus, depth, hidden Parts, camera tilt, view transform (or re-fit in the new direction while keeping focus and logical zoom), active trail and step, recent path, history, guide/menu state where sensible, and mobile pane.
- `?node=<id>` on load selects that canonical node when valid; otherwise `I-P2`.
- In Hebrew, root `dir="rtl"`; the shell, header, HUD, tabs, menus, icons, path chips, trail stones, and board all mirror with logical properties. Prerequisites sit to the **right** of the focus stone; dependents to the left; every arrow still points prerequisite → dependent. Level-up menu anchors to inline-start. Horizontal arrows flip.
- Hebrew font families: UI controls use `"Heebo Variable"` (bundled `fonts/heebo-*.woff2`), headings/serif copy use `"Frank Ruhl Libre Variable"` (bundled `fonts/frank-ruhl-libre-*.woff2`), refs use JetBrains Mono/Latin as needed with Heebo for Hebrew. English keeps Manrope/Iowan/Palatino/JetBrains Mono. Declare `@font-face` locally in `garden-world.css` (copy from `preview.css`); never fetch fonts or other assets from a third party.
- Source bodies stay `lang="en" dir="ltr"` and computed `direction: ltr` in both languages; mixed English snippets in tiles, path chips, connection entries, guide/menu items, and search-free lists get `lang="en" dir="ltr"` and stay left-aligned in their slots.
- Hebrew strings must match `world-copy.md` and the existing Hebrew copy deck. Type labels: טענה, הגדרה, אקסיומה, פוסטולט, למה, הגדרת רגש. No forbidden archaic terms in source or rendered copy.

### Living motion

- Add ambient life inside `[data-world-ambient]`: at least fireflies (glowing dots near reeds/trees), drifting pollen/leaves, and slow cloud drift; water shimmer may use CSS gradients. Use CSS animations (`@keyframes`) with slow durations (≥7s, no flashing/strobing) and negative delays for natural phase. No canvas/JS loop is required; if a JS loop is used it must pause/cancel cleanly.
- Ambient element counts: desktop (≥1024px) about 16–24 particles total; tablet/phone (≤700px) 6–10 total. Testably fewer on phones. Do not put particles behind reading text.
- Root `data-motion` reflects state: `"running"` when visible and allowed, `"paused"` when `document.hidden` is true or the mobile Text pane is active, `"static"` when `prefers-reduced-motion: reduce`. CSS pauses ambient animation (`animation-play-state: paused`) and stops it under static/reduced motion (no running animations; camera/hover transitions minimal or none). A visible small motion note from `world-copy.md` appears when static (reduced motion); e.g. in the camera bar or guide.
- Listen to `matchMedia('(prefers-reduced-motion: reduce)')` changes, `visibilitychange`, and pane/tab changes; update `data-motion`. Hidden-tab tests may override `document.hidden` and dispatch `visibilitychange` or inspect the logic via state; ensure actual code path exists.
- No continuous layout shift: particles are absolutely positioned and transforms/opacity only; reduced motion shows a static, complete illustration.

### Files and implementation architecture

- `design/ui-previews/garden-world.html`: standalone document shell; `<link rel="stylesheet" href="./garden-world.css">`; `<div id="gw-root">` (or similar); scripts `./data/preview-data.js` then `./garden-world.js`; no module imports that fail on `file://`; local favicon optional; no external URLs.
- `design/ui-previews/garden-world.css`: all world preview styles, local `@font-face` declarations pointing at `./fonts/...`, tokens, layout, scenery styling, animations, responsive and reduced-motion rules. Do not import `preview.css`; keep the world visually independent.
- `design/ui-previews/garden-world.js`: an IIFE reading `window.PREVIEW_DATA` (`{ corpus, trails, heTrails }`), rendering and updating the app, copy dictionaries, state, layout, camera, reading panel, trails, menus, and motion state. It can borrow helper logic from `preview.js` (BFS neighborhood, formatting, search-free reading and connections, trail handling), but must render the new world layout and not depend on old page DOM.
- `design/ui-previews/data/preview-data.js`: already generated from real corpus/trails; do not regenerate or edit data in this change. Read `preview.js` for its shape or inspect the first lines; do not paste the data into JS/CSS.
- `design/ui-previews/index.html`: update hero, Garden cards, notes, and live frame to promote `garden-world.html` (including `?lang=he` link); keep Reader cards and links working; old `garden.html` may stay linked only as an earlier sketch or be left unlinked.
- Tests: `e2e/garden-world.spec.ts` uses Playwright against `pathToFileURL(resolve('design/ui-previews/garden-world.html'))` (queries optional) so no dev server is needed; add `tests/garden-world.test.mjs` for static copy/asset checks that Node can assert (file presence, gallery promotion, forbidden-term absence, no external asset references). Do not edit `tests/project.test.mjs` (it is integrity-protected in Kata checks) or existing tests.

### Required semantic hooks (tests depend on these)

Use these exact attributes/classes/accessible names so tests stay stable:

- Root: `[data-world="garden"]` with `data-camera="tilted|overhead"`, `data-motion="running|paused|static"`, `data-mobile-pane="world|text"`. Put it on the top app element (e.g., `<div id="gw-app" data-world="garden" ...>`); it may also carry `data-lang`.
- Stage: `[data-world-stage]`; layers `[data-world-sky]`, `[data-world-island]`, `[data-world-water]`, `[data-world-flora]`, `[data-world-paths]` (the SVG), `[data-world-tiles]`, `[data-world-ambient]`, `[data-world-hud]`. They only need to exist and be visible/positioned as described; water/flora may live inside island SVG wrappers.
- Tiles: `button.world-tile` with `data-node-id`, `data-role`, `data-type`, `data-part`, `data-instance-key`; type dot `.type-dot[data-type]`; token `.you-are-here`; selected class or `data-selected="true"`; previous `data-previous="true"`.
- Edges: `.world-edge[data-edge-from][data-edge-to][data-edge-kind]` with `data-trace="active|dim|idle"`; `.world-edge__stone` for sequence stones; proof has a stem path `.world-edge__stem` (or `path.edge`).
- Controls (use `data-action` values): `toggle-tilt`, `zoom-in`, `zoom-out`, `fit`, `reset`, `set-depth` (`data-depth="1|2"`), `toggle-part` (`data-part="I"…"V"`), `show-all-parts`, `set-lang` (`data-lang="en|he"`), `set-pane` or `data-pane="world|text"`, `toggle-guide`, `toggle-other-trails`, `start-trail` (`data-trail-id`), `trail-prev`, `trail-next`, `explore-free`, `back`, `forward`, `level-up`, `level-choice` (`data-node-id`). Tiles use `.world-tile[data-node-id]`; path chips `.path-chip[data-node-id]`; connections `.conn-entry[data-node-id]`; citations `.cite[data-cite-target]`.
- Reading: `#reading-panel` / `[data-reading-panel]`; source bodies `.source-body` with `lang="en" dir="ltr"`; section headings `.source-section h3`; notice `.source-notice`; connections groups `.conn-group`.
- Tabs on phones: buttons with `role="tab"` and `data-pane="world"` / `data-pane="text"` (or `data-action="set-pane"`), `aria-selected`.
- Accessible names: English `Zoom in`, `Zoom out`, `Fit world`, `Reset view`, `Garden tilt`/`Overhead`, `Start the trail`, `Other trails`, `How to move`, `Previous`, `Next`, `Explore freely`, `Back`, `Level up`, `Forward`; Hebrew as in `world-copy.md`. Where the visual label changes (`Garden tilt`/`Overhead`), keep the aria-label `Switch camera tilt` / `החלפת זווית המצלמה` or include the action name so tests can locate `[data-action="toggle-tilt"]` primarily.

### Verification approach (Kata slices)

Each requirement is verified with its own scenarios while keeping existing suites green:

1. `e2e/garden-world.spec.ts` (or split files) opens the preview via `file://` and tests the world at 1440×950 and 390×844 with Playwright, collecting console errors/page errors and network requests. Assert no request starts with `http://` or `https://` (data: and file: are fine).
2. Node test asserts static invariants that do not need a browser (files exist, scripts/styles/links are local, gallery points at the new page, forbidden Hebrew strings are absent from world JS/HTML/CSS). The full e2e suite (`npm run test:e2e`) stays green in the check container (`PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium`).
3. Reviewers should also inspect the preview in a browser at desktop and phone sizes, in English and Hebrew, with a view toward whether it genuinely reads as a 3D board-game world (not a flat paper graph). The acceptance reviewer should check each scenario against the running page, not just static file names.

## Risks / Trade-offs

- **World scenery hurts legibility** → tiles and HUD are opaque dark/ivory surfaces over the scene; scenery stays behind; contrast checked in both locales; no text directly over bright water/sun.
- **3D transforms blur text or break hit targets** → prefer stable 2D-projected screen positions for tiles with the island/layers providing depth; keep buttons axis-aligned and 40px+ tall. Camera change must keep tiles clickable.
- **Too much scope for one preview** → three Kata slices: world board first, reading + traversal second, bilingual/motion third; each slice leaves the preview working and tested.
- **Tests flaky at phone/tilt** → assert semantic attributes, relative positions (root side vs focus vs canopy side), non-overlap with a small tolerance, and bounding boxes inside the stage with tolerance; avoid exact pixel snapshots.
- **Data file size** → reuse existing `preview-data.js` as-is; do not duplicate or shrink the corpus for the preview.
- **Copy drift in Hebrew** → `world-copy.md` is normative; Node tests scan for forbidden terms; Playwright checks key Hebrew labels and direction.
