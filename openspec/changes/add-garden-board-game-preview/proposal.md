## Why

The first Garden previews were scenic proof maps, not games. A reader could look at a mountain and step through proofs, but could not play: there were no turns, dice, actions, cards, objectives, scores, or a board. The user asked for a real game and supplied a modern browser board-game UI reference: a hex-terrain board between a player/log sidebar and a dice/exchange/objective sidebar, with a turn and resource bar above, and a hand of cards plus core action buttons below. This change builds that game preview with real Spinoza material.

## What Changes

- Add a new promoted preview page `design/ui-previews/garden-game.html` (with its own CSS and JavaScript) and point the gallery at it. The earlier flat and alpine previews stay as history and are no longer promoted.
- Build a modern browser board-game screen: top round/turn/resource/score bar; left players and activity-log column; center 19-hex illustrated terrain board with proof roads, sequence paths, tokens, target pennant, and inspection strip; right dice tray, Study & exchange panel, and objective deck; bottom hand of illustrated reason cards and action buttons.
- Make it a real two-player hot-seat game on the real corpus: roll two dice for actions, move along rendered proof links, claim waypoints, trace the next trail proof for blessedness and resources, play reason cards with costs and effects, exchange resources, end turns, and race to complete the four real Ethica trails. A win overlay shows the result and allows another climb.
- Make hexes, cards, dice, tokens, and terrain real interface controls with accessible names and keyboard focus; keep reduced motion respected.
- Let any hex open a source drawer with the real Elwes statement, proof, footnotes, citations, and connections, so the game teaches the Ethics without turning the screen into a reader.
- Localize the entire game into English and modern Hebrew with a live switch that keeps the full game state, mirrors the layout and hex board for RTL, uses the bundled Hebrew fonts, and isolates English source.
- Add Playwright file-URL tests for the game loop, cards, exchanges, trail completion, inspection drawer, Hebrew/RTL, phone layout, and no remote requests, plus Node static and copy checks.

## Capabilities

### New Capabilities

- `garden-board-game-preview`: preview-only hex board game interface, playable two-player proof-climb loop, source inspection drawer, and bilingual RTL responsive presentation.

### Modified Capabilities

None. Production `src/` and the existing changes stay untouched until the game preview is approved.

## Impact

- New preview files `design/ui-previews/garden-game.html`, `garden-game.css`, `garden-game.js`, and preview gallery updates; tests `e2e/garden-game.spec.ts` and `tests/garden-game.test.mjs`.
- Reuses `design/ui-previews/data/preview-data.js`, `design/ui-previews/fonts/`, and the local CC0 plate if needed; no new runtime dependencies or network requests.
- Not part of the production build or live site. The production Garden change will be rewritten after game-direction approval.
