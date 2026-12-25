## Context

The approved Reader preview is a calm Field Journal. The first Garden preview (`design/ui-previews/garden.html`) showed organic cards on a pale SVG hill backdrop. It did not feel like a different place; it felt like the same paper graph with scenery. The user rejected that look for the game and asked for a preview that looks like a world — a 3D board-game world — built through Kata with Claude. The first world slice built a floating green island with text-box tiles. The user liked the craft but rejected the composition: it was still text-box driven, and the landscape should be **realistic, mountainous, and like climbing**. That feedback is the controlling direction for this change.

This change is a **design preview only**. It adds a new standalone page under `design/ui-previews/` and proves it with tests. It does not touch `src/`, the corpus, the live deployment, or the production specs. `add-garden-learning-game` stays as previously written until this preview is approved; then that production change will be rewritten to match the agreed direction.

## Goals / Non-Goals

**Goals:**

- A `garden-world.html` that opens directly from disk with real Ethica data and no build step.
- A realistic alpine climbing world: photographic mountain plate at dawn/golden light, drifting mist, light shafts and weather, compact cairn waypoints instead of text boxes, a switchback climbing route from lower prerequisites to higher dependents, climbing-rope proofs and stepping-stone sequences, and Climb view / Ridge map cameras.
- Real explorer behavior: focus selection, depth, Part filters, camera tilt/pan/zoom/Fit/Reset, reading folio with Elwes source and connections, Back / Level up / Forward, recent path, all four guided trails, You are here token, Trailhead entrance, stepping-stone trail guide, and How to move.
- English and modern Hebrew with a live state-preserving switch, RTL mirroring, localized references, and isolated English source blocks.
- Gentle ambient life with phone-light density, pause on hidden tabs and phone Text, and a static world under `prefers-reduced-motion`.
- Fast offline Playwright and Node verification; no production regressions.

**Non-Goals:**

- Changing the production app, corpus, live deployment, or the Reader preview.
- Three.js, WebGL, a game engine, or any network request at runtime.
- Text-box tiles with truncated statements on the board; the board is terrain and waypoints, the folio carries the text.
- Search, sound, scores, quizzes, accounts, timers, leaderboards, or multiplayer.
- A full Hebrew translation of the Elwes source text.

## Art direction: "the Ascent of Reason" — a realistic alpine climb

The preview must look **different from both earlier Garden previews**. It is a storybook-real expedition up a snow-dusted alpine mountainside, viewed from a trail on the ridge. The player is climbing from a lower camp through waypoints toward the high peaks. Think of a hiking board game laid onto a real mountain photograph, not paper cards on a floating lawn.

### The mountain plate

- The base backdrop is a local photograph in the repository: `design/ui-previews/assets/alpine-ascent.jpg` (1600×1068, JPEG). It shows the Iceline Trail in Yoho National Park: snow-covered peaks and stratified rock above a deep pine forest, with a rocky ridge and a small hiker raising their arms in the foreground-left. It is CC0 (public domain dedication) by Alex Shutin via Wikimedia Commons; credit it in `THIRD_PARTY_NOTICES.md`.
- Render it inside `[data-world-backdrop]` (an `<img>` is preferable for natural-size checks; a CSS background is acceptable if `data-world-backdrop` is visible and the asset is local). Apply a warm golden-hour grade over the plate with layered CSS gradients and blend modes (apricot/rose light on the snow, warm haze in the forest, deep teal shadows) so it does not look like plain midday stock photography. The grade must not wash out the mountains' detail.
- Make the plate cover the full world stage (`object-fit: cover`), slightly oversized for camera parallax/zoom. At desktop crop, keep the snowy ridge line and the hiker/foreground ridge visible; at phone portrait crop, anchor on the central snowy peak and forest (about `50% 42%` to `44% 46%`), not on empty sky.
- Add readable overlays: `[data-world-mountain]` holds atmosphere layers — top and bottom dark scrims for HUD contrast, a soft sun/alpenglow glow near the peaks, 2–3 drifting translucent mist bands crossing the forest, light shafts, and tiny snow/pine-needle motes. The waypoints and route must be clearly visible over the photo: give markers solid stone bodies, dark outlines, and warm glowing rings/lantern light so they separate from both snow and forest.

### Palette

- Sky/photo grade: cool blue shadows (`#16323f`, `#274a5a`), snow highlights warmed with apricot (`#ffd9a6`, `#ffb87a`), deep pine forest (`#0d2220`, `#18382f`), warm rock (`#b48a62`).
- HUD: dark alpine glass (`rgba(7, 24, 28, .78)` with backdrop blur, thin champagne border `rgba(255, 224, 160, .3)`, cream text `#fff6df`, gold accent `#ffd37a`). Primary buttons gold or deep pine with cream text.
- Waypoint stones: layered charcoal/slate cairns (`#2d3438`, `#4b555b`, `#6c767b`) with warm rim light from the sun side; labels as small parchment/metal trail plaques (`#f8ecd2` with dark ink) or engraved dark plaques with cream text — small, not cards. The camp waypoint gets a gold ring, a tiny lantern/flag, and deep green-gold emphasis.
- Reading folio: warm parchment (`#faf4e6` / `#f3ead6`) with ink text; it stays paper for readability, with a small alpine/botanical ornament. The folio is where full statements and proofs live.
- Type colors and Part colors stay the existing tokens: steel-blue Proposition, forest-green Definition, violet Axiom, burnt-orange Postulate, ochre-brown Lemma, mulberry Emotion definition; Part I–V ochre/teal/red/indigo/olive. Type colors appear on gems/dots and type text; Part colors appear as a ribbon/paint band on each cairn or its plaque, still visible in both modes and RTL.

### Composition (desktop 1440×950)

```
┌──────────────────────────────────────────────────────────────────────┐
│ header (brand · badge · motto)                     English / עברית   │
├───────────────────────────────────────────────┬──────────────────────┤
│                                               │  READING FOLIO       │
│   WORLD STAGE (full-bleed, ~70% width)         │  ref + type chip     │
│   realistic alpine photo plate + warm grade    │  heading · part      │
│   mist, alpenglow, light shafts, weather       │  source notice       │
│   switchback route: climbing ropes + stones    │  Elwes source        │
│   compact cairn waypoints (ref + type only)    │  sections            │
│   camp waypoint at center with gold ring/token │  connections         │
│   trailhead card / trail guide (glass overlay) │                      │
│   nav bar (bottom-inline-start)                │                      │
│   camera bar (bottom-inline-end)               │                      │
├───────────────────────────────────────────────┴──────────────────────┤
```

- The page is the mountain: no outer paper margin, no graph card inside a paper page. The stage fills the viewport below a slim header and beside the reading folio (about 400–430px wide on desktop, logical inline-end, so it moves to the left in Hebrew).
- On screens narrower than 1024px, use tabs `World` and `Text` (localized) and let the active pane fill the viewport under the header. The World pane keeps the stage, overlays, and controls; Text shows the reading folio.
- The HUD is light-touch: a trailhead/trail card (top-inline-start), a small compact legend (top-inline-end or beneath the trailhead card), nav bar (bottom-inline-start), camera bar (bottom-inline-end). They float as glass over the photo; do not add a tall stack of paper panels. At 1440×950 the stage must be at least 700px tall and 850px wide, and the photo/mountain must dominate the first screen.
- Keep the central climbing line of waypoints clear of the HUD overlays. Move the legend to a collapsible/short strip if it competes with the peaks or waypoints.

### Climbing geometry: lower prerequisites, higher dependents

The board should read as a mountain route, not a left-to-right flow chart. The logical neighborhood is the same as the real corpus BFS (incoming proof+sequence prerequisites, outgoing dependents, focus hub), but the screen mapping adds elevation and mirroring:

- Default focus `I-P2` at the stage center. In English (LTR):
  - prerequisite columns are to the **left** of the focus (`x < focus.x`), and they sit **lower** on the screen (`y > focus.y`);
  - dependent columns are to the **right** of the focus (`x > focus.x`), and they sit **higher** on the screen (`y < focus.y`);
  - with the default `I-P2` focus, both `I-D3` and `I-P1` must be at least 18px lower than the camp and `I-P3`, `I-P6`, `I-P11`, `I-P12` must each be at least 18px higher than the camp.
- A simple deterministic mapping that satisfies this: for logical column `col` (negative incoming, positive outgoing) and row index in that column:
  `x = col * COL * dir` and `y = (row - (count-1)/2) * ROW - col * RISE`, where `dir = 1` for LTR and `-1` for RTL. Choose `COL` ≈ 200–235px, `ROW` ≈ 64–78px, `RISE` ≈ 80–105px, and adjust per focus so rows remain inside bounds. In Hebrew (`dir = -1`) the x positions mirror (prerequisites right, dependents left) while dependencies still climb upward. Tune so the focused `I-P2` neighborhood (2 lower prerequisites, 4 higher dependents) clears the 18px vertical rule comfortably and depth-2 neighborhoods at `I-D3`, `I-P11`, `II-P7`, `V-P27` never overlap when fitted.
- At depth 2 the extra columns extend further down-left and up-right; Fit must fit all waypoints with camera padding. When a different focus is chosen, rebuild with that node at center.
- "Climb view" (`data-camera="tilted"`) is the default scenic vista: waypoints use the climbing mapping above with some perspective (farther higher columns slightly smaller or dimmer, subtle parallax on the plate when panning). "Ridge map" (`data-camera="overhead"`) flattens the projection toward a top-down trail map (for example compress `RISE`, tighten `ROW`, reduce plate parallax, draw faint contour rings or a ridge-map grid overlay) while keeping the same relative order and focus. The focus waypoint's screen position or the waypoint positions must visibly change between views, all waypoints must remain clickable and non-overlapping, and Fit/Reset must work in both.
- Camera: pan by dragging the stage background (not a waypoint/control), wheel or pinch zoom around the pointer/stage center, +/− buttons zoom around center with clamps (about 0.35–2.6). Fit fits all waypoints with padding for HUD overlays; Reset centers the camp at default zoom and keeps the current camera view. On phones, open centered on the camp at a readable zoom (so the camp and neighboring waypoints/route edges are legible, not a tiny whole-mountain fit); Fit still fits everything.

### Waypoints: cairns and standing stones, not text boxes

Each item is a compact, clickable terrain marker — a `button.world-tile` (keep this class for compatibility) — containing a cairn/standing-stone visual, a type gem/dot, a Part ribbon, a short reference plaque, a type label, and state markers. **No statement paragraph, no truncated Elwes snippet, and no large paper card face on the board.** The full text lives in the reading folio.

- Geometry: non-focus waypoints should be compact (roughly 120–160px wide and 64–86px tall including label; definitely no wider than 170px). The camp/focus waypoint may be larger and more elaborate (roughly 160–220px wide, up to ~120px tall) with a gold ring, lantern/flag, and the You are here token. Buttons must keep generous hit areas (at least 44px) and never overlap.
- Structure suggestion:
  - `.world-tile__cairn` / `.waypoint__stone`: an inline SVG or CSS stack of 3–4 rounded stones (or a standing stone slab) with warm rim-light gradient and soft ground shadow. The focus cairn is tallest and has a glowing gold ring/halo and a tiny flag or lantern.
  - `.waypoint__gem` or `.type-dot` in the item's type color at the top/center of the cairn, with a small type label (`.world-tile__type` / `.waypoint__type`, localized Proposition/Definition/…) on or under the marker.
  - `.waypoint__plaque` / `.world-tile__ref`: a compact trail-plaque label with the localized reference (`I P2`, `א׳ · טענה 2`; qualifiers for repeated axioms). This is a small tag, not a paragraph card.
  - A Part-colored ribbon/band or outline (`--part-accent` from `data-part`) integrated into the cairn or plaque; visible in both languages and modes.
  - `.you-are-here` token on the focus waypoint (leaf/lantern pin with localized text); Previous marker on the last stop (small flag/ring), `data-previous="true"`, `data-selected="true"` on the focus.
- Accessible name: include the localized reference/heading, localized type, role (camp waypoint / lower waypoint / higher waypoint / previous waypoint), focus state, and the statement title via `aria-label` or `aria-describedby`/`title` so screen reader users know the item even though the statement is not visually printed on the board. Hovering may show a small tooltip with the statement (optional, not a card); do not rely on it for core access.
- Keep data hooks: `data-node-id`, `data-role="focus|up|down"`, `data-type`, `data-part`, `data-instance-key`.
- The reading folio already shows the statement; the camp waypoint's label repeats only the ref/type/token.

### Routes: climbing ropes and stepping-stone trails

Render SVG under the waypoints in the same coordinate space, on top of the photo and mountain overlays, above the plate. Reuse the logical edge construction from the existing code (same-column cycles, de-duplication, edge direction prerequisite → dependent). Each edge group keeps `class="world-edge"`, `data-edge-from`, `data-edge-to`, `data-edge-kind="proof|sequence"`, `data-instance-from`, `data-instance-to`, `data-trace="idle|active|dim"`.

- **Proof rope**: a solid double-stroked cubic rope: a dark green/charcoal underlay stroke (wide, ~7–9px, semi-opaque) and a bright gold/cream core (about 3–4px, dashed or twisted short-dash pattern to suggest rope texture) with a small drop shadow/glow. Put an anchor/carabiner/arrowhead marker at the dependent end so direction is unambiguous. Use class `world-edge__rope` (a.k.a. proof path) with `marker-end`. No proof edge should look like a plain thin chart line; it must read as a rope across the mountain.
- **Sequence trail**: a dashed/dotted narrow path plus 3–5 flat stepping-stone ellipses (`world-edge__stone`) spaced along the curve, with a small arrowhead at the dependent end. Stones sit on the trail like cairn steps.
- **Tracing**: hovering or focusing a waypoint marks incident edges `data-trace="active"` (brighter core, thicker rope, stones lit) and all others `data-trace="dim"`. With no hover/focus, edges stay `data-trace="idle"` and readable; focus-incident edges may be stronger. No animation is required for comprehension; under reduced motion there is no pulsing. Routes stay above the photo but below the waypoint buttons; `pointer-events: none` on the path SVG.
- The path layer must be scaled/translated with the same world camera transform as the waypoints so ropes connect marker centers in both camera views and after pan/zoom/fit/reset.

### HUD overlays

- **Header**: brand (`Ethica` / `אתיקה` + kicker), `Garden of Reasons` title/badge (`The Spinoza Ethica learning game`), motto, language switch `English | עברית` (`aria-pressed`, native `lang`), optional `Reader preview ↗` link to `reader.html`. On phones compress to a clean single row (brand/title + language; badge may move into the trailhead card or hide if space is tight) without overflow.
- **Trailhead / trail card** (`[data-orientation]`): with no active trail, a glass card with kicker `Trailhead` (`ראש השביל`), featured trail title and purpose, `Start the trail`, and `Other trails` disclosure listing the other three trails. With an active trail: title, `Step {n} of {total}`, prompt, stepping-stone path, `Previous`, `Next` (or `Explore freely` after completion), and the `How to move` guide row. Style it as an alpine trail plaque/base-camp sign, compact enough not to cover the central climb.
- **Stepping-stone trail path**: ordered `<ol>` with localized `aria-label`, one `<li>` per stop with `data-state="done|current|upcoming"`, numbered stone, current label/visible marker, status accessible labels. Status markers only; Next/Previous drive it. RTL order flows right-to-left. On phones it scrolls horizontally inside the card without page overflow.
- **How to move** (`[data-action="toggle-guide"]`): toggles a glass panel with the six localized steps from `world-copy.md`; `aria-expanded`, `aria-controls`; Escape closes and returns focus to the trigger. If a guide panel already exists, update its copy to the alpine wording in `world-copy.md`.
- **Navigation bar** (`[data-nav]`): `Back`, `Level up`, `Forward` buttons with the existing labels/aria/icons (icons mirror in RTL), Level up opens a prerequisite menu when more than one (single choice jumps directly), menu items show type dot + localized ref + isolated English title + kind; Escape closes and returns focus; arrow keys move through items. Include the recent path strip (`aria-label` localized) of up to eight chips with via text and localized ref; active chip `aria-current="true"`; chips clickable. Compact alpine glass/dark styles keep these readable over the photo.
- **Camera bar** (`[data-camera-bar]`): Part filters (`I`–`V` / `א׳`–`ה׳`, `aria-pressed`, `Show all Parts`), depth 1/2 (`aria-pressed`), camera view toggle (`Climb view` / `Ridge map`, `data-action="toggle-tilt"`, `data-world-camera-toggle`, `aria-pressed` when overhead, aria-label `Switch camera view` / localized), zoom in/out, `Fit world`, `Reset view`. Use compact dark glass and wrapping so it fits at 360px; the hint can be `title`/tooltip/small text; hide visual hint on phones.
- **Legend** (`[data-world-legend]`): type dots + localized type labels, proof rope sample + `Proof rope`, sequence stone sample + `Sequence stones`. Keep compact and collapsible on phones; no overlap.
- **Reading folio** (`#reading-panel` / `[data-reading-panel]`): the paper reading panel (already built in slice 2) keeps its header with Part-colored ref chip (type dot + localized ref), type mark + localized label, localized heading (`Part I Proposition II` / `חלק א׳ · טענה 2`), Part title, visible source notice (Elwes 1883), source sections with localized headings and `lang="en" dir="ltr"` bodies, clickable citations, footnotes, and connection groups (Depends on / Leads to / Mentioned in notes) with counts, entries, filtered markers, and evidence labels. Style the folio with a subtle alpine edge/botanical detail; no animated background.

### Phone behavior

- Under 1024px, use a tablist with `World` and `Text` (localized) directly under the header; sticky. `data-mobile-pane="world|text"` on root for tests. Tapping a waypoint navigates and switches to Text automatically; choosing World returns with focus preserved.
- World pane at 390×844: header ~52px, tabs ~44px, stage fills the rest; the photo crops to the central peaks and forest. The camp waypoint is centered and readable; HUD overlays stay compact so the photo remains the hero. Bottom bars can overlay the lower mountain; keep the camp waypoint clear of them in default view. At 360px width, no horizontal page overflow, no clipped controls, touch targets ≥36–40px.
- Text pane scrolls normally; reading folio fills the width.
- On desktop, both world and reading folio are visible; tablist hidden.

### Bilingual and RTL behavior (verified in the later bilingual slice)

- Language resolution: `?lang=he` or `?lang=en` on load; otherwise English. Update `<html lang dir>`, document title, all copy live. Use `history.replaceState` for `lang` and `node` so `?lang=he&node=I-P11` is shareable; never reload. Switching language preserves focus, depth, hidden Parts, camera, view, active trail and step, recent path, history, guide/menu state where sensible, and mobile pane.
- `?node=<id>` on load selects that canonical node when valid; otherwise `I-P2`.
- Hebrew: `dir="rtl"`, logical properties, mirrored shell/HUD/icons/tabs/path chips/trail stones/menus; prerequisites sit on the **right** of the camp and dependents on the **left** (still climbing upward: lower prerequisites, higher dependents); every arrow points prerequisite → dependent; Level up menu anchors inline-start; horizontal arrows flip. In RTL, proof ropes and stepping stones follow the mirrored geometry.
- Fonts: declare local `@font-face` rules in `garden-world.css` copied from `preview.css` (Heebo Variable for Hebrew UI, Frank Ruhl Libre Variable for Hebrew headings/prompts, Manrope/Iowan/Palatino/JetBrains Mono for English). Only `./fonts/...` URLs; never a third-party origin.
- Source bodies stay `lang="en" dir="ltr"` with computed LTR in both languages; mixed English snippets in path chips, menu entries, connection entries, guide/trail content, and hover tooltips are isolated `lang="en" dir="ltr"` and left-aligned in their slots.
- Hebrew copy matches `world-copy.md` and the existing Hebrew copy deck. Type labels: טענה, הגדרה, אקסיומה, פוסטולט, למה, הגדרת רגש. No forbidden archaic terms in source or rendered copy.

### Living motion (verified in the later bilingual/motion slice)

- Ambient life inside `[data-world-ambient]`: drifting mist/cloud wisps, slow snow crystals or pine needles, tiny birds/soaring silhouettes, warm light-mote fireflies near the trail, and optional soft alpenglow shimmer. All CSS keyframes (≥7s, no flashing/strobing) with negative delays; no canvas or third-party library required. Counts: desktop about 16–24 particles/elements total; tablet/phone ≤700px about 6–10 total; testably fewer on phones. Keep particles out of the reading folio and away from HUD text.
- Root `data-motion` reflects `"running"`, `"paused"` (document hidden or mobile Text pane active), or `"static"` (`prefers-reduced-motion: reduce`). Pause CSS animations with `animation-play-state: paused`; static state removes ambient animations and camera/waypoint transitions. Show the localized motion note (`world.motion.note`) when static (e.g., in the camera bar or trailhead card). Listen to `matchMedia`, `visibilitychange`, and pane changes.
- No continuous layout shift: particles are absolute and animate only transform/opacity; reduced motion shows a still, complete mountain scene.

### Files, artifacts, and implementation architecture

- `design/ui-previews/assets/alpine-ascent.jpg` — the local CC0 mountain plate (committed in the base for this slice; do not edit or regenerate it in code). Credit in `THIRD_PARTY_NOTICES.md`.
- `design/ui-previews/garden-world.html` — standalone shell; links `./garden-world.css`; root `#gw-app[data-world="garden"]` with `data-camera`, `data-motion`, `data-mobile-pane`; loads `./data/preview-data.js` then `./garden-world.js`. No module imports; must work from `file://`; no external URLs.
- `design/ui-previews/garden-world.css` — all world styles, local `@font-face` declarations, tokens, mountain plate/overlay styling, waypoint cairns/plaques, rope/trail styles, HUD glass, responsive and reduced-motion rules. Do not import `preview.css`.
- `design/ui-previews/garden-world.js` — IIFE reading `window.PREVIEW_DATA` (`{ corpus, trails, heTrails }`), driving copy dictionaries, state, climbing layout, camera, paths, waypoints, reading folio, trails, history, menus, and motion state. It can borrow helpers from the existing file (`preview.js`/earlier world slices), but must implement the alpine geometry, compact waypoints, and rope trails. Keep English and Hebrew dictionaries in sync with `world-copy.md` (Hebrew may arrive in the later slice; if already present, update both).
- `design/ui-previews/data/preview-data.js` — already generated from the real corpus/trails; do not regenerate or edit data. Do not paste data into JS/CSS.
- `design/ui-previews/index.html` — gallery: update hero (`A calm reader, and a mountain to climb.`), Garden cards (`Garden of Reasons — Alpine Climb`), notes, and live frame to promote the alpine `garden-world.html` (including `?lang=he`), keeping Reader links and the flat sketch as history only.
- `README.md` — update the Design previews paragraph to describe the alpine climb, plate credit, waypoints, rope routes, cameras, and which behaviors are present; do not leave stale floating-island text.
- `THIRD_PARTY_NOTICES.md` — add the CC0 Iceline Trail photograph credit (Alex Shutin / fiveamstories, Wikimedia Commons, resized and color-graded for the preview).
- Tests: `e2e/garden-world.spec.ts` (Playwright via `file://`) updated for mountain hooks/geometry/waypoints/rope while keeping all earlier scenario coverage; `tests/garden-world.test.mjs` updated to allow `./assets/alpine-ascent.jpg` as a local asset, assert the plate exists and is referenced, forbidden Hebrew terms stay absent, and gallery promotion holds. Do not edit `tests/project.test.mjs` or other existing tests.

### Required semantic hooks (tests depend on these)

- Root: `[data-world="garden"]` with `data-camera="tilted|overhead"`, `data-motion="running|paused|static"`, `data-mobile-pane="world|text"`.
- Stage: `[data-world-stage]`; layers `[data-world-backdrop]` (visible `<img>`/plate for `./assets/alpine-ascent.jpg`), `[data-world-mountain]` (mist/glow/atmosphere wrappers), `[data-world-sky]` (optional CSS sky/weather wrapper), `[data-world-paths]` (the SVG), `[data-world-tiles]`, `[data-world-ambient]`, `[data-world-hud]`. Remove or repurpose the old `[data-world-island]`/`[data-world-cliff]` lawn/cliff elements; tests should no longer expect a floating island.
- Waypoints: `button.world-tile` with `data-node-id`, `data-role="focus|up|down"`, `data-type`, `data-part`, `data-instance-key`, `data-selected`, `data-previous`; visible `.type-dot[data-type]`; compact ref/plaque (`.world-tile__ref` or `.waypoint__ref`) and type label (`.world-tile__type` or `.waypoint__type`) are fine; `.you-are-here` token; no statement paragraph element on the board.
- Edges: `.world-edge[data-edge-from][data-edge-to][data-edge-kind]` with `data-trace="idle|active|dim"`; proof has `.world-edge__rope` with `marker-end`; sequence has `.world-edge__stone` elements and an arrow; `data-instance-from`/`data-instance-to`.
- Controls (`data-action`): `toggle-tilt`, `zoom-in`, `zoom-out`, `fit`, `reset`, `set-depth` (`data-depth="1|2"`), `toggle-part` (`data-part="I"…"V"`), `show-all-parts`, `set-lang` (`data-lang="en|he"`), `set-pane`/`data-pane="world|text"`, `toggle-guide`, `toggle-other-trails`, `start-trail` (`data-trail-id`), `trail-prev`, `trail-next`, `explore-free`, `back`, `forward`, `level-up`, `level-choice` (`data-node-id`). Waypoints are `.world-tile[data-node-id]`; path chips `.path-chip[data-node-id]`; connections `.conn-entry[data-node-id]`; citations `.cite[data-cite-target]`.
- Reading: `#reading-panel` / `[data-reading-panel]`; source bodies `.source-body` with `lang="en" dir="ltr"`; section headings `.source-section h3`; notice `.source-notice`; groups `.conn-group`.
- Phone tabs: buttons with `role="tab"`, `data-pane="world"`/`data-pane="text"` (or `data-action="set-pane"`), `aria-selected`.
- Accessible names: English `Zoom in`, `Zoom out`, `Fit world`, `Reset view`, camera view visual labels `Climb view`/`Ridge map` with aria-label `Switch camera view`; `Start the trail`, `Other trails`, `How to move`, `Previous`, `Next`, `Explore freely`, `Back`, `Level up`, `Forward`; Hebrew per `world-copy.md`.

### Verification approach (Kata slices)

Current slices:

1. World board (done as floating island) → reworked by the alpine requirement.
2. Reading folio and game-board movement.
3. Bilingual RTL and living-motion guardrails.
4. Alpine climbing world rework.

Each requirement is verified with its own scenarios while keeping existing suites green:

1. `e2e/garden-world.spec.ts` opens the preview via `file://` with Playwright at 1440×950 and 390×844, collects console errors/page errors/network requests, asserts no `http://` or `https://` request (data/file/local assets only), and tests every scenario semantically (attributes, relative positions, non-overlap with tolerance, bounding boxes with tolerance; avoid pixel snapshots).
2. Node test asserts static invariants: files exist, local assets only, gallery promotion, forbidden Hebrew terms absent. The full e2e suite (`npm run test:e2e`) stays green in the check container (`PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium`).
3. For the alpine rework, update earlier assertions that referenced the floating island, text statements on tiles, or old stems, but keep their behavioral coverage (selection, depth, filters, camera, trails, reading, language, RTL, motion). The full check command (`npm run build && npm test && npm run test:e2e`) must pass.
4. Acceptance reviewers should inspect the actually rendered preview at desktop and phone sizes (and ideally use Playwright screenshot tools or read the generated DOM/styles) to confirm it reads as a realistic alpine climbing world with compact waypoints, not text boxes on a floating lawn.

## Risks / Trade-offs

- **Realistic photo is busy behind UI** → warm/dark scrims, solid cairns/labels with outlines, HUD glass, and local contrast; test labels remain readable, and keep the central route free of overlays.
- **Photo is daylight rather than golden hour** → CSS grade with warm gradients/blend layers, soft alpenglow glow near peaks, darker top/bottom scrims. Do not wash out the mountain detail; keep the hiker/ridge visible on desktop.
- **Compact waypoints lose text clarity or accessibility** → short ref/type plaques with strong contrast, 44px hit areas, rich accessible names/tooltips, and full source in the folio. Do not cram statements onto the board.
- **Climbing geometry breaks direction/bounds/tests** → deterministic `x/y` mapping with `RISE` and column/row spacing; keep `data-role`, `data-edge-from/to`, RTL mirroring; test no overlaps at depths 1–2 for representative focuses and cameras.
- **Changes break slice 2/3 tests** → update only world-specific assertions in the preview test file to the mountain hooks; do not weaken behavioral coverage or touch protected tests; run the full suite.
- **Photo licensing** → plate is CC0 from Wikimedia Commons with credit in `THIRD_PARTY_NOTICES.md`; no other third-party images or remote assets.
- **Copy drift in Hebrew** → `world-copy.md` is normative; Node tests scan for forbidden terms; Playwright checks key Hebrew labels and direction.
