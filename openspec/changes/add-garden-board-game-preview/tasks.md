# Tasks

## 1. Hex board game interface and layout

- [x] 1.1 Create `design/ui-previews/garden-game.html`, `garden-game.css`, and `garden-game.js` as a full-height browser board-game screen using the real corpus and local fonts: deep-pine top bar with round, turn, actions, resources and score chips; Players and Activity log column; 19-hex illustrated terrain board with proof roads, tokens, target pennant and inspection strip; Dice tray, Study & exchange and Objective deck column; and a centered reason-card hand with Roll dice, Claim, Trace proof and End turn actions.
- [x] 1.2 Promote `garden-game.html` in `design/ui-previews/index.html` cards, shortcuts, notes, and live frame (including `?lang=he`), keeping Reader cards and moving the flat and alpine sketches to history only; update the README Design previews section to describe the game.
- [x] 1.3 Render deterministic 19-hex boards from real trail stops and BFS corpus neighbours with five illustrated terrain types, five real trails, numbered stop badges, claim seals, traced flags, target ring/pennant, proof-road and stepping-stone links, two player tokens, and compact inspection strip; verify with Playwright.

## 2. Playable two-player proof-climb game loop

- [x] 2.1 Implement fixed-deck deal, roll two dice for actions, linked-hex movement, non-linked inspection, Claim, Trace proof, reward and draw handling, target advancement, End turn / round switching, and log entries; verify roll, non-linked hint, move, claim, trace, and turn/round changes in Playwright.
- [x] 2.2 Implement five reason cards with costs and effects, hand limit and discard reshuffle, Study / Meditate / Reflect exchanges, disabled states, and log copy; verify all card effects, exchanges, and unaffordable guards in Playwright.
- [x] 2.3 Implement trail completion, blessedness winner or shared victory, end overlay, Play again reset, New game, and a four-trail selector that rebuilds the board and resets the game; verify the full Geometrical Method playthrough, overlay, reset, and all four trails.
- [x] 2.4 Add `tests/garden-game.test.mjs` static checks (local assets, gallery/README promotion, copy key parity and deck match, forbidden Hebrew terms) and keep `e2e/garden-game.spec.ts` covering every game scenario.

## 3. Bilingual source inspection, accessibility, and responsive play

- [x] 3.1 Implement the slide-in reading drawer with real Elwes sections in `lang="en" dir="ltr"`, English-source notice, clickable citations, connection groups, Escape/close focus return, and a four-step How to play dialog; verify inspection, citations, connections, and dialogs in Playwright.
- [x] 3.2 Implement the English/Hebrew dictionary from `game-copy.md`, live switch preserving all game state, `?lang=he` and `?trail=` loading, RTL shell and mirrored board, local Hebrew fonts, modern references, and isolated English source; verify live switch, Hebrew URL, fonts, RTL stop order, and source direction.
- [x] 3.3 Implement keyboard focus and accessible names across buttons, hexes, selectors, cards, and dialogs; make reduced motion remove transitions; make phone layouts stack cleanly at 390 and 360 in both languages with horizontal hand scroll and full-width source drawer; verify keyboard, reduced motion, phone play, and no overflow in Playwright.

## 4. Verification and review

- [x] 4.1 Run the full Node and Playwright suites against the built site (`npm run build`, `npm test`, `npm run test:e2e`), review English and Hebrew desktop/phone screenshots, and confirm no remote requests.
- [ ] 4.2 Present the game preview for approval; after approval, rewrite the production `add-garden-learning-game` and `add-hebrew-localization` scope to match the agreed game direction.
