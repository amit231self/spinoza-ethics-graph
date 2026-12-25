## Context

The earlier Garden previews were scenic proof maps, not games. The user asked for a real game and supplied a modern browser board-game UI sketch ("Hex Realms"): a hex-terrain board in the middle, players and a move log on the left, a dice tray, market/exchange, and objective deck on the right, a turn/resource/score bar on top, and a hand of illustrated cards plus Roll Dice / Build / Trade / End Turn buttons below. This change turns that sketch into a playable Spinoza game preview called **Garden of Reasons**.

## Goals

- A real browser game, not a scrolling reader: hex terrain board, turns, dice, action points, movement, claims, trail objectives, cards, exchanges, scores, win state, and restart.
- Strong board-game visual identity: warm parchment surface, ink borders, hand-drawn illustrated terrain hexes, cards, dice, tokens, and an objective deck.
- Real Ethics content: 19 hexes chosen from the real corpus around the real trail stops; four real trails; Elwes source in a slide-in drawer; modern Hebrew RTL.
- Playable on desktop and phone; local assets only; fast offline Playwright tests.

## Layout

- Desktop: top bar; then a three-column grid: left `240px` (Players, Activity log, How to play), center flexible (board panel with trail header, hex board, inspection strip, then bottom dock with action bar and hand of cards), right `270px` (Dice tray, Study & exchange, Objective deck). No page scroll at 1440×950; panels scroll internally if needed.
- Board panel: header strip with trail title and progress; SVG hex board with 19 terrain hexes; inspection strip with selected hex info and `Open source`.
- Bottom dock: four action buttons (`Roll dice`, `Claim`, `Trace proof`, `End turn`) and three to five hand cards with Play buttons.
- Phone (<1024px): top bar wraps/compacts, board panel first, action bar and hand follow; left and right panels become stacked cards below or before the hand; no horizontal page overflow, hand scrolls horizontally if needed.

## Visual style

- Background: warm paper `#efe5d0` with subtle grain. Top bar deep pine `#173a32` with cream/gold text. Panels `#fbf5e6` with 2px ink borders `#263a33`, 14–16px radius, offset board-game shadow. Accent gold `#e2aa3c`, terracotta `#c65d3b`, teal `#2f7d7b`, leaf `#5c8a4a`.
- Hexes: pointy-top hexes drawn as inline SVG with 2.4px ink outline, subtle drop shadow, and flat illustrated terrain by Part:
  - I summit: pale sky, snowy peaks, pines/rocks, sun.
  - II river: green banks, winding teal river, bridge/pebbles.
  - III meadow: warm grass, flowers, small tree/bush, butterflies.
  - IV forest: layered dark/light pines and path.
  - V observatory: twilight hill, small tower with dome, stars/moon.
  - Each hex has a small label plaque at the bottom with type dot + localized ref, a numbered gold stop badge when it is a trail stop, a claim seal when claimed, a target pennant/ring when it is the current trail target, and a small flag/start marker on stop 1.
  - Hover: lifts/tilts slightly with gold outline, routes light up; focus-visible outline; selected inspection ring.
- Tokens: colored pawn/lantern tokens for Inquirer (gold) and Friend (teal) positioned on their hex, offset when both share a hex.
- Cards: 140–150px wide cream cards with ink border, colored type band, cost coin, small icon illustration, name, effect text, and a Play button; disabled look when unaffordable or inactive.
- Dice: two rounded ivory dice with dark pips and soft shadows; show `?` before rolling; roll animation (shake) disabled under reduced motion.
- Typography: bundled Manrope/Heebo UI, Iowan/Palatino or Frank Ruhl Libre serif headings, JetBrains Mono for refs/numbers. All local `./fonts/`.

## Hex board data and geometry

- 19 axial cells at radius 2 (pointy-top): all `(q, r)` with `|q| <= 2, |r| <= 2, |q + r| <= 2`.
- Trail stop path cells in order: 5 stops use `[(-2,1), (-1,0), (0,0), (1,-1), (2,-2)]`; 6 stops use `[(-2,1), (-1,0), (0,0), (1,-1), (2,-2), (2,-1)]` (all adjacent steps inside radius 2).
- Assign real nodes:
  1. Trail stops occupy the stop path cells in order (use the selected trail's stops from `PREVIEW_DATA.trails`).
  2. Fill remaining cells breadth-first from the trail stops with real incoming/outgoing proof+sequence neighbors not already used, sorted by canonical order, then any remaining corpus nodes in canonical order until 19 nodes.
  3. Assign filled nodes to remaining cells sorted by distance from the board center; any deterministic assignment is fine. `PREVIEW_DATA.heTrails` has the same stop IDs and Hebrew prompts/titles.
- Board coordinate: `x = sqrt(3) * S * (q + r / 2)`, `y = 1.5 * S * r`, with `S ≈ 86` in a `760×700` viewBox centered. In RTL mirror x around viewBox center for hexes, SVG routes, tokens, markers, labels, and info order. Draw proof edges as thick tan/gold roads with ink casing and arrowheads (prerequisite → dependent); sequence edges as dotted dark trails with small stone ellipses. Only edges whose two endpoints are both rendered are drawn. Add `.hex` groups/buttons with `data-node-id`, `data-part`, `data-type`, `data-stop` (if stop), `data-terrain`, `data-claimed`, `data-target`; use real `<button>` elements or SVG `<g role="button" tabindex="0">` with keyboard activation; prefer HTML buttons over an SVG overlay for simpler accessibility and focus rings: an absolutely positioned board container with SVG roads behind and 19 positioned hex buttons (SVG hex art inside each button) is recommended.
- Each hex button accessible name includes localized ref, type, terrain, and state (target/stop/claimed/token).
- Board also has `[data-hex-links]` SVG and `[data-hex-layer]` layer, `[data-player-token="0|1"]` tokens.

## Game rules (exact)

- Players: `0` Inquirer (gold), `1` Friend (teal). Each starts with Insight 2, Clarity 0, Joy 0, Blessedness 0, a hand of 3 cards, token on trail stop 1. Player 0 starts. Round starts at 1.
- Deck (12 cards, fixed order for deterministic tests): deal alternating or sequential:
  - Card definitions: `sufficient-reason` (Axiom, cost 1 Insight, gain 2 actions), `clear-distinction` (Definition, cost 1, draw 1 card), `common-notion` (Axiom, cost 1, gain 2 insight), `intuitive-glance` (Proposition, cost 2, gain 2 blessedness), `joyful-step` (Emotion, cost 0, gain 1 joy).
  - Initial deck order: `[clear-distinction, sufficient-reason, common-notion, sufficient-reason, clear-distinction, joyful-step, intuitive-glance, sufficient-reason, common-notion, clear-distinction, intuitive-glance, joyful-step]`. Deal first 3 sequential to Player 0, next 3 to Player 1, rest is draw pile. Draw pops from front; when empty, shuffle discard back using a deterministic order (or reverse) and continue. Hand limit 5; draws at 5 do nothing (log hand full).
- Turn state: `active` player index, `round`, `rolled` boolean, `dice` `[d1,d2]` (0 when unrolled), `ap` integer, `over` boolean, `winner` null|0|1|'tie'.
- Roll dice: only when `!rolled && !over`; values = `Math.floor(Math.random()*6)+1` each; set rolled, dice, `ap = d1 + d2`; log. Disable after rolling.
- Move: clicking a hex with link to the active token's current hex: if `rolled && ap >= 1`, spend 1 AP, move token, log; otherwise if not rolled log "Roll the dice first." (or no actions) and only inspect. Clicking non-linked hex only inspects and does not log a failure (or logs hint? Keep log clean; inspection strip guides). After moving, update selection to that hex.
- Claim: action button; enabled only when `rolled && ap >= 1 && !hex.claimed && !hex.traced && currentHex !== targetStopHex`? Simpler: claim allowed on any unclaimed, untraced hex where active token stands, except when it is the current trail target (trace there instead); cost 1 AP, +1 Insight, +1 Blessedness, mark `claimedBy = active`, log. Disable button otherwise (title explains).
- Trace proof: enabled when `rolled && ap >= 2 && active token's hex === targetStopHex && !targetTraced`; cost 2 AP, mark target `tracedBy = active`, +3 Blessedness, +1 Clarity, +1 Joy, draw 1 card, log; increment trail progress; if all stops traced → game over, compute winner by blessedness (tie → `'tie'`), show overlay; else target becomes next stop.
- Play card: hand card Play button; needs `insight >= cost` and `!over`; if not affordable disabled; deduct cost, remove from hand to discard, apply effect:
  - sufficient-reason: `ap += 2`
  - clear-distinction: draw 1
  - common-notion: `insight += 2`
  - intuitive-glance: `blessedness += 2`
  - joyful-step: `joy += 1`
  Log effect. Can play multiple cards per turn.
- Exchanges (right panel; no AP cost):
  - Study: if insight >= 2 and hand < 5 → insight −2, draw 1, log. Else disabled.
  - Meditate: if clarity >= 2 → clarity −2, ap += 2, log. Else disabled.
  - Reflect: if joy >= 2 → joy −2, blessedness += 1, log. Else disabled.
- End turn: if `!over`: log, switch active = 1−active, reset rolled=false, dice=[0,0], ap=0; if active becomes 0, round += 1; log next turn; update hand shown.
- New game / Change trail: reset all state with selected trail; log new climb; overlay hidden. Trail selector is a `<select>` with four trail names; changing triggers new game on that trail.
- Inspect: clicking a hex sets `inspectedId` and updates info strip; all hexes remain clickable for inspection even if move illegal. `Open source` button opens reading drawer for `inspectedId`. Citation/connection buttons inside drawer set inspectedId + update drawer content. Close returns focus to Open source trigger.
- Win overlay: dialog-ish overlay inside center panel with heading, winner text, score rows for both players, Play again button. Escape? keep overlay until Play again (no accidental close). Game controls disabled while over.
- Log: newest entry first or last? Show newest at top (unshift) so visible without scrolling; cap 30 entries. Initial entry start message.

## State, language, and URL

- State initialized to default English, I-P2 not relevant; trail default `geometrical-method`; selected trail selector; inspected node default first trail stop (`I-D3`).
- `?lang=he` loads Hebrew; `?trail=<id>` loads a trail; preserve with `history.replaceState` for lang/trail. Language switch maps all copy, re-renders shell + board + drawer, keeps entire state and inspectedId, mirrors board.
- Hebrew copy in `GAME_COPY` / `COPY` must match game-copy deck, use modern terms (טענה, הגדרה, אקסיומה, פוסטולט, למה, הגדרת רגש, תובנה, צלילות, שמחה, אושר, כרטיס, קוביות, פעולות, משושה, מסלול, ראש השביל, סימון הוכחה, כיבוש). Forbidden archaic terms scan applies to `garden-game.*`.
- Reading drawer reuses real section/connection helpers from `garden-world.js`; copy keys for reading/source/type/section/connection/evidence can be copied from the existing world copy deck. Source bodies always `lang="en" dir="ltr"` and computed LTR; Hebrew headings RTL; mixed snippets isolated.
- Fonts: copy `@font-face` declarations from `garden-world.css`/`preview.css` for Manrope, JetBrains Mono, Heebo, Frank Ruhl Libre, local `./fonts/`.
- Reduced motion: root `data-motion="static"` when `prefers-reduced-motion: reduce` else `running`; CSS removes transitions/animations (dice shake, hex lift, token bounce) in static. Listen for change.

## Required hooks and testability

- Root `#gg-app[data-game="garden-of-reasons"]` with `data-lang`, `data-trail`, `data-active-player`, `data-round`, `data-over`, `data-motion`, maybe `data-mobile`.
- Top bar: `[data-topbar]`; `[data-round]`, `[data-turn-label]`, `[data-ap]`, `[data-resource="insight|clarity|joy"]` for active player, `[data-score="0|1"]`, language buttons `[data-action="set-lang"][data-lang="en|he"]`, `[data-action="new-game"]`.
- Left: `[data-players]` with `.player-card[data-player="0|1"][data-active="true|false"]`, `.player-card [data-player-score]`; `[data-log]` with `.log-entry` list; `[data-action="toggle-rules"]`, `[data-rules]` overlay/dialog with close.
- Center: `[data-board-panel]`, `[data-trail-title]`, `[data-trail-progress]`, `[data-trail-target]`; `[data-hex-board]` with `[data-hex-links]` SVG and 19 `button.hex[data-node-id][data-part][data-type][data-terrain][data-stop?][data-target="true|false"][data-claimed-by]`; tokens `.player-token[data-player="0|1"]`; `[data-inspect]` strip with `[data-inspect-ref]`, `[data-inspect-type]`, `[data-inspect-text]`; `[data-action="open-source"]`.
- Right: `[data-dice-tray]` with `[data-die="0|1"][data-value]`, dice pips; `[data-action="roll"]` maybe button in action bar (single Roll button; right dice tray can display hint + result); `[data-exchange]` buttons `[data-action="exchange-study"]`, `exchange-meditate`, `exchange-reflect`; `[data-objective]` with `[data-trail-select]` (select with 4 trails), progress, reward text, target ref.
- Bottom: `[data-actions]` with `[data-action="roll"]`, `[data-action="claim"]`, `[data-action="trace"]`, `[data-action="end-turn"]`; `[data-hand]` with `.game-card[data-card-id][data-instance]` and `.game-card [data-action="play-card"]` buttons (accessible name `Play {card}` / `שחק את {card}`); hand panel heading.
- Reading drawer: `#reading-panel` / `[data-reading-panel]` with `hidden` when closed or `data-open="true|false"`, close `[data-action="close-source"]`, `.source-notice`, `.source-body` (lang=en dir=ltr), `.source-section h3`, `.conn-group`, `.conn-entry[data-node-id]`, `.cite[data-cite-target]`.
- Win overlay: `[data-end-overlay]` with `[data-action="play-again"]`, `[data-end-title]`, `[data-end-winner]`, score lines.
- Tests: Playwright over `file://` at 1440×950, 390×844, 360×800; override `Math.random` for deterministic dice (e.g., sequence returning 2/6 and 5/6 repeatedly or constant values). Node static checks: local assets, gallery promotion, copy key parity, forbidden terms, 19-hex data possible etc.

## File plan

- `design/ui-previews/garden-game.html`, `garden-game.css`, `garden-game.js` (new, standalone, reuses data/fonts).
- `design/ui-previews/index.html` gallery update.
- `README.md` previews section update; no new third-party assets required.
- `e2e/garden-game.spec.ts`, `tests/garden-game.test.mjs`.
- Legacy `garden.html` and `garden-world.html` stay in folder as history, unlinked from gallery cards/live frame (they may remain in footnote as earlier sketches).
