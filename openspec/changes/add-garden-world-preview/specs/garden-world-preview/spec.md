## Purpose

Defines the design-preview-only 3D board-game world for the Garden of Reasons: the floating-island world board, reading folio and game movement, bilingual RTL presentation, and living-motion guardrails. It is a review artifact built on real Ethica data; production changes follow approval.

## ADDED Requirements

### Requirement: Immersive 3D garden world board

The promoted `design/ui-previews/garden-world.html` preview SHALL render the Garden of Reasons as a full-viewport cinematic 3D board-game world built from the real corpus. It MUST place the focused neighborhood on a living landscape with sky, atmosphere, terrain, and environmental layers, linked by traceable proof and sequence routes, with working selection, depth, Part filters, and tilt, pan, zoom, Fit, and Reset camera controls.

#### Scenario: Gallery promotes the world preview
- **WHEN** the preview gallery at `design/ui-previews/index.html` loads
- **THEN** its Garden cards, gallery notes, and live preview frame promote `garden-world.html` (including a `?lang=he` link), and the Reader cards still point to `reader.html`

#### Scenario: Full-viewport world loads from real data
- **WHEN** a reviewer opens `garden-world.html` directly from disk at 1440×950
- **THEN** the page loads with no console or page errors, requests no `http` or `https` asset, shows the focused `I-P2` neighborhood from `window.PREVIEW_DATA`, and the `[data-world-stage]` is at least 700px tall and 850px wide with backdrop, atmosphere, paths, tiles, ambient, and HUD layers present

#### Scenario: Focused neighborhood stands on the terrain
- **WHEN** the English world preview loads at 1440×950 with default focus `I-P2`
- **THEN** `I-P2` is the focused waypoint and prerequisites `I-D3` and `I-P1` sit on the left root side while dependents `I-P3`, `I-P6`, `I-P11`, and `I-P12` sit on the right canopy side; every waypoint is a `button.world-tile` with a type dot, visible localized reference, visible type label, Part stripe, and accessible name; no two waypoints overlap and all sit inside the stage

#### Scenario: Proof routes and sequence stones trace one path at a time
- **WHEN** the world preview renders links for the `I-P2` neighborhood
- **THEN** `.world-edge` groups carry `data-edge-from`, `data-edge-to`, and `data-edge-kind`; proof links use a solid rope or stem from prerequisite to dependent with an arrow at the dependent end, sequence links include stepping-stone elements and an arrow at the dependent end, and hovering or focusing a waypoint marks its incident edges `data-trace="active"` while unrelated edges become `data-trace="dim"`

#### Scenario: Camera controls change the view
- **WHEN** the reader uses the camera controls and drags the stage background
- **THEN** `[data-action="toggle-tilt"]` switches the root between `data-camera="tilted"` and `data-camera="overhead"` while keeping `I-P2` focused and all waypoints clickable; dragging pans the world; Zoom in, Zoom out, Fit world, and Reset view update the view so Fit keeps every waypoint inside the stage and Reset centers the focus waypoint at default zoom

#### Scenario: Selection, depth, and Part filters rebuild the board
- **WHEN** the reader selects another waypoint, switches depth from one to two, hides a Part, and chooses Show all Parts
- **THEN** the selected waypoint becomes the focused camp with its own neighborhood and edges; depth two shows at least as many waypoints as depth one without overlap; hiding Part I removes Part I waypoints from the board, and Show all Parts restores them without losing focus or camera tilt

#### Scenario: Phone opens a readable world
- **WHEN** the world preview loads at 390×844
- **THEN** the page has no horizontal overflow, the World pane fills the viewport below the header and tabs, the focused waypoint is visible and readable at a focus-centered zoom rather than a tiny whole-board fit, neighboring waypoints peek in at the sides, and tapping a waypoint selects it

#### Scenario: World assets stay local and self-contained
- **WHEN** the world preview, stylesheet, script, and local assets are inspected
- **THEN** fonts load only from `./fonts/`, data loads only from `./data/preview-data.js`, the mountain plate loads only from `./assets/`, no third-party script, stylesheet, image, or font URL is requested, and the world does not modify production `src/` or corpus data

### Requirement: World reading folio and game-board movement

The world preview SHALL pair the board with a paper reading folio and game-like movement: real Elwes source with clickable citations and connection groups, Back, Level up, and Forward history, a recent path strip, a Garden entrance card with Other trails and How to move, a You are here token, and guided trails shown as numbered stepping stones with prompt, Previous, Next, and Explore freely.

#### Scenario: Reading folio shows the selected source
- **WHEN** the world preview loads on `I-P2` at desktop width
- **THEN** the reading folio shows the Part I Proposition II heading, the visible English-source notice naming Elwes 1883, Statement and Proof headings with Elwes text in `lang="en" dir="ltr"` blocks, and connection groups Depends on (2), Leads to (4), and Mentioned in notes (0) with working `.conn-entry` buttons and `.cite` citations

#### Scenario: Selecting a stone or citation updates both world and folio
- **WHEN** the reader chooses the `I-P6` stone and then activates the first proof citation from `I-P2`
- **THEN** the chosen item becomes the focused hub, the folio title and source update to that item, the recent path records the move with its via label, and the world paths and reading folio stay in sync

#### Scenario: Back, Level up, and Forward behave as history controls
- **WHEN** the reader moves from `I-P2` to `I-P6`, presses Back, opens Level up, chooses a prerequisite, and presses Forward
- **THEN** Back is disabled on the first stop, Back returns to `I-P2`, Level up opens a menu of the two direct prerequisites `I-D3` and `I-P1` with type markers, choosing one focuses it, the menu closes, Escape closes the menu and returns focus to its trigger, and Forward returns to the previously visited stop

#### Scenario: Garden entrance and How to move
- **WHEN** the world preview loads with no active trail
- **THEN** the orientation card shows Garden entrance, the featured trail The Geometrical Method, Start the trail, Other trails, and How to move; Other trails reveals the three other real trails; How to move opens the six-step guide, and Escape closes it and returns focus to the trigger

#### Scenario: Guided trail moves through stepping stones
- **WHEN** the reader starts The Geometrical Method in the world preview and advances with Next
- **THEN** the trail shows five numbered stepping stones with one current, visited, and upcoming states, the focus moves from `I-D3` to `I-P2` to `I-P6` and onward, progress reads Step n of 5, the prompt changes with the stop, Previous returns to the prior stop, and completing the last stop shows Trail complete and Explore freely

#### Scenario: Focus stone wears the You are here token
- **WHEN** any stone is focused in the world, on a free walk or during a trail
- **THEN** only the focus stone renders a visible `.you-are-here` token with the localized You are here label, while the token stays attached to the focused hub as the reader navigates

#### Scenario: Phone stone tap opens Text and returns to World
- **WHEN** a reader at 390×844 taps a stone in the World pane
- **THEN** that stone becomes focused, the pane switches to Text and shows its reading folio, and choosing the World tab returns to the garden with the same focus and world state

### Requirement: Bilingual RTL world and living-motion guardrails

The world preview SHALL be bilingual in English and modern Hebrew with a live switch that keeps state, mirrors the shell and board for RTL, localizes copy and references, isolates English source blocks, and uses bundled local fonts. Ambient life MUST pause on hidden tabs and the phone Text pane, run lighter on phones, and become static under reduced motion.

#### Scenario: Live language switch preserves world state
- **WHEN** an English reader has focused `I-P6`, chosen depth two, hidden Part II, tilted the camera, started a trail, and then chooses עברית
- **THEN** the page switches without reload to `lang="he" dir="rtl"` with Hebrew HUD, tabs, folio headings, references, and trail copy while focus, depth, hidden Part, camera, view, trail step, and recent path are unchanged; switching back to English restores English copy with the same state

#### Scenario: Shared Hebrew URL mirrors the board
- **WHEN** `garden-world.html?lang=he&node=I-P11` loads at desktop width
- **THEN** `I-P11` is focused, its prerequisite `I-P7` sits to the right of the focus stone, its dependent `I-P12` sits to the left, every arrow still flows prerequisite → dependent, and tabs, trail stones, path chips, icons, and Level up anchoring mirror for RTL

#### Scenario: Hebrew copy and references are modern
- **WHEN** the preview renders in Hebrew
- **THEN** type labels are טענה, הגדרה, אקסיומה, פוסטולט, למה, הגדרת רגש; references use forms such as `א׳ · טענה 11` and `א׳ · הגדרה 3`; camera, entrance, guide, trail, token, and folio copy match `world-copy.md` and `garden-copy.md`; and no forbidden archaic term appears in rendered copy or the preview source files

#### Scenario: English source stays left-to-right in Hebrew
- **WHEN** the Hebrew reading folio renders Elwes source and mixed English snippets in stones, path chips, menu entries, and connection entries
- **THEN** every `.source-body` keeps `lang="en" dir="ltr"` with computed direction `ltr` and unchanged Elwes text, each Hebrew section heading stays RTL, and every English snippet is isolated in `lang="en" dir="ltr"` elements

#### Scenario: Bundled Hebrew fonts are used locally
- **WHEN** the Hebrew world preview renders
- **THEN** Hebrew controls resolve to the bundled Heebo family, Hebrew headings and serif prompts resolve to the bundled Frank Ruhl Libre family, and both font families load only from `./fonts/`

#### Scenario: Reduced motion makes the world still
- **WHEN** the browser emulates `prefers-reduced-motion: reduce`
- **THEN** the root reports `data-motion="static"`, the ambient layers and camera transitions run no animations, the motion note is visible, and all world controls, tiles, trails, and the reading folio still work

#### Scenario: Ambient motion pauses when unseen
- **WHEN** the document becomes hidden or the phone reader switches to the Text pane
- **THEN** the root reports `data-motion="paused"` and ambient CSS animations are paused; returning to a visible World pane reports `data-motion="running"` and resumes them

#### Scenario: Phone density and Hebrew width stay light and contained
- **WHEN** the preview loads at 390×844 and 360×800 in English and Hebrew
- **THEN** the phone ambient particle count is lower than the desktop count, the motion note and controls remain reachable, and the page has no horizontal overflow or clipped controls at either width

### Requirement: Realistic alpine climbing world

The `garden-world.html` preview SHALL become a realistic alpine climbing world, replacing the floating island of text-box tiles. It MUST use the local mountain plate `assets/alpine-ascent.jpg` with mist, light, and weather layers; compact terrain waypoints showing reference, type, and state without statement paragraphs; lower prerequisites and higher dependents along a switchback route; climbing-rope proofs and stepping-stone sequences; and climb-view and ridge-map cameras.

#### Scenario: Alpine plate replaces the floating island
- **WHEN** the world preview loads at 1440×950 after the rework
- **THEN** a visible `[data-world-backdrop]` uses the local `./assets/alpine-ascent.jpg` plate (natural width at least 1600) behind the world, `[data-world-mountain]` atmosphere/weather layers sit above it, the old floating lawn and cliff elements are gone, the stage is still at least 700px tall and 850px wide, and no `http` or `https` request is made

#### Scenario: The neighborhood climbs the mountain
- **WHEN** the English preview loads on `I-P2` at 1440×950
- **THEN** the camp waypoint `I-P2` sits near the center of the stage, prerequisites `I-D3` and `I-P1` sit lower than the camp and on its left root side, dependents `I-P3`, `I-P6`, `I-P11`, and `I-P12` sit higher than the camp and on its right canopy side by at least 18px in the vertical direction, the focus stays inside the central area of the stage, and no waypoints overlap

#### Scenario: Waypoints replace statement text boxes
- **WHEN** the board renders `I-P2` and its neighborhood
- **THEN** every item is a compact terrain marker `button.world-tile` containing a cairn or standing-stone visual, a visible ref, a visible type label, a type dot, and a state/token marker, but no statement paragraph and no large paper card face; non-focus waypoints are at most 170px wide, no waypoint shows the Elwes statement text visually, and the accessible name still names the item, type, and role

#### Scenario: Climbing ropes and stepping-stone trails replace stems
- **WHEN** the board renders proof and sequence links over the mountain plate
- **THEN** proof edges use a double-stroked glowing rope path (`world-edge__rope`) with an anchor or carabiner arrow at the dependent end, sequence edges use stepping stones along a dashed trail with an arrow at the dependent end, direction still flows lower prerequisite to higher dependent, and hover/focus tracing marks incident edges `data-trace="active"` and the rest `data-trace="dim"`

#### Scenario: Climb view and ridge map work over the mountain
- **WHEN** the reader toggles the camera, drags the stage, zooms, fits, and resets
- **THEN** `data-camera="tilted"` is the climbing vista and `data-camera="overhead"` is a more top-down ridge map, the toggle keeps `I-P2` focused and every waypoint clickable, Fit keeps every waypoint inside the stage in both views, Reset centers the camp, and the focus waypoint's world position visibly changes between the two camera views

#### Scenario: Phone climb view stays readable
- **WHEN** the preview loads at 390×844
- **THEN** the mountain plate crops to the central peaks, the stage fills the viewport below the header and tabs without horizontal overflow, the compact camp waypoint is centered and readable, neighboring waypoints peek in at the sides, and tapping a waypoint still opens Text

#### Scenario: Reworked world keeps every previous scenario green
- **WHEN** the full Garden world preview suite runs after the rework
- **THEN** gallery promotion, camera pan/zoom/fit/reset, selection, depth, Part filters, reading folio, citations, connections, history, trails, You are here token, phone tabs, live language switch, Hebrew RTL mirroring, localized copy, local fonts, and reduced-motion/pause behavior all still pass, with tests updated to the mountain hooks and copy

#### Scenario: Gallery and credits reflect the alpine direction
- **WHEN** the preview gallery, README, and `THIRD_PARTY_NOTICES.md` are inspected
- **THEN** the Garden cards and live frame describe an alpine climbing world with cairn waypoints and climbing-rope proofs, `THIRD_PARTY_NOTICES.md` credits the CC0 Iceline Trail photograph by Alex Shutin, and the README describes the mountain preview rather than the former floating island
