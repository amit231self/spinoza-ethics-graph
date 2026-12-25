## Purpose

Defines the preview-only browser hex board game, "Garden of Reasons": a playable two-player proof-climb game on the real Ethics corpus, presented as a modern strategy board-game interface with bilingual Hebrew RTL support and an in-game source drawer.

## ADDED Requirements

### Requirement: Hex board game interface and layout

The promoted `design/ui-previews/garden-game.html` preview SHALL present a modern browser board-game screen: a top turn, resource, and score bar; a left players and activity-log column; a central 19-hex illustrated terrain board with proof roads, tokens, and a trail target; a right dice, exchange, and objective column; and a bottom reason-card hand with Roll dice, Claim, Trace proof, and End turn actions.

#### Scenario: Gallery promotes the hex game
- **WHEN** the preview gallery at `design/ui-previews/index.html` loads
- **THEN** its Garden cards, notes, and live frame promote `garden-game.html` (including a `?lang=he` link), the Reader cards still point to `reader.html`, and the earlier `garden.html` and `garden-world.html` sketches are no longer promoted

#### Scenario: Full board-game screen loads offline
- **WHEN** a reviewer opens `garden-game.html` at 1440×950
- **THEN** the page loads with real corpus data and no console or page errors, requests no `http` or `https` asset, and shows the header bar, players panel, activity log, hex board, dice tray, Study and exchange panel, objective deck, reason-card hand, and action bar

#### Scenario: Hex board shows real terrain, roads, tokens, and target
- **WHEN** a new game starts on The Geometrical Method
- **THEN** the board contains 19 hexes, each a real corpus node with a localized reference, type dot, terrain art by Part, and accessible name; the five trail stops appear in order with numbered markers and the first stop is the current target with a visible pennant; proof and sequence links between rendered hexes are drawn as roads and stepping-stone paths; and each player has a colored token on the starting hex

#### Scenario: Side panels show live game state
- **WHEN** the game loads
- **THEN** the players panel lists Inquirer and Friend with blessedness scores and marks the active player, the activity log explains the start, the top bar shows Round 1, the active turn, resources and both blessedness scores, the dice tray shows two unrolled dice, the objective deck shows the trail, progress, next proof, and reward, and the hand shows three playable reason cards with cost, type, effect, and Play buttons

### Requirement: Playable two-player proof-climb game loop

The game SHALL be playable as two-player hot-seat on the real trails: rolling two dice grants actions, moving to a linked hex costs one action, claiming a waypoint grants insight and blessedness, tracing the current trail target costs two actions and grants blessedness, clarity, joy, and a card, playing cards and exchange actions spend resources for their stated effects, and ending a turn passes play to the other player.

#### Scenario: Roll dice and move along a proof link
- **WHEN** the Inquirer rolls the dice and clicks a linked hex adjacent to their token
- **THEN** the two dice show values, the top bar shows their summed actions, clicking a non-linked hex only inspects it, clicking the linked hex moves the Inquirer token there and spends one action, and the activity log records the roll and move

#### Scenario: Claim and trace the trail proof
- **WHEN** a player with actions stands on an unclaimed non-target hex and chooses Claim, then stands on the current trail target with at least two actions and chooses Trace proof
- **THEN** Claim spends one action and adds one insight and one blessedness with a claim seal on that hex; Trace proof spends two actions, adds three blessedness, one clarity, one joy, and one card, marks the stop traced, and advances the target pennant to the next stop

#### Scenario: Reason cards and exchange actions work
- **WHEN** the active player plays each reason card they can afford and uses Study, Meditate, and Reflect when they have the required resources
- **THEN** costs are deducted, effects match the card and exchange copy (actions, insight, clarity, joy, blessedness, or a drawn card), the hand and discard or draw pile update, the log records each action, and unaffordable actions stay disabled without changing state

#### Scenario: End turn passes play and starts a new round
- **WHEN** the Inquirer ends the turn and then the Friend ends theirs
- **THEN** the active player, hand, token highlight, and turn label switch to the Friend and back to the Inquirer, unspent actions reset, the dice return to unrolled, the round advances from 1 to 2, and the log records both turns

#### Scenario: Completing the trail ends the game
- **WHEN** the last trail stop is traced
- **THEN** the end overlay names the player with the most blessedness as the winner (or a shared victory on a tie), shows both scores, blocks further game actions, and Play again starts a fresh Round 1 game on the same trail

#### Scenario: Choose another real trail or start a new game
- **WHEN** the player chooses another trail from the objective selector or presses New game
- **THEN** the board, target path, tokens, hands, resources, round, log, and scores reset for that trail, and every one of the four real trails can be selected and played

### Requirement: Bilingual source inspection, accessibility, and responsive play

Every hex SHALL be inspectable, and a reading drawer SHALL show the real Elwes statement, proof, footnotes, citations, and connections. The full game UI SHALL switch live between English and modern Hebrew while preserving game state, mirror the layout and board for RTL, use bundled local fonts, respect reduced motion, and stay playable without horizontal overflow on phones.

#### Scenario: Inspect a hex and open the source drawer
- **WHEN** a player clicks a hex on the board and chooses Open source
- **THEN** the inspection strip shows that hex's localized reference, type, and short statement, the reading drawer opens with its localized heading, visible English-source notice, Elwes sections in `lang="en" dir="ltr"` bodies, source notice naming Elwes 1883, and connection groups; clicking a citation or connection updates the drawer to that item, and Back to game closes the drawer and returns focus to the trigger

#### Scenario: Live Hebrew switch preserves the game
- **WHEN** a game has dice rolled, actions spent, resources, claims, cards, log entries, an inspected hex, and a chosen trail, and the player switches to עברית
- **THEN** the page switches without reload to `lang="he" dir="rtl"` with Hebrew header, panels, cards, buttons, log, terrain and trail copy, while round, active player, tokens, resources, scores, dice, hands, trail progress, claims, and inspection stay unchanged; switching back to English restores English copy with the same state

#### Scenario: Hebrew RTL board and bundled fonts
- **WHEN** `garden-game.html?lang=he` loads
- **THEN** the shell mirrors right-to-left, the hex board mirrors horizontally with trail stops ordered right-to-left, English source bodies remain left-to-right, Hebrew UI uses the bundled Heebo family and headings use the bundled Frank Ruhl Libre family from `./fonts/`, references use modern Hebrew forms, and forbidden archaic terms are absent from rendered copy and game source

#### Scenario: Keyboard, focus, and accessible names
- **WHEN** a keyboard user tabs through the game
- **THEN** every button, hex, trail selector, language switch, card Play button, and drawer close control has an accessible name, shows visible focus, and can be activated by keyboard; the reading drawer has a labeled dialog or complementary landmark and Escape closes the rules or drawer where safe

#### Scenario: Phone keeps the game playable
- **WHEN** the game loads at 390×844 and 360×800 in English and Hebrew
- **THEN** the page has no horizontal overflow, the top bar, hex board, action bar, and hand are visible in a usable order, panels stack or collapse cleanly, hexes stay tappable, cards scroll horizontally without clipping controls, and rolling, moving, tracing, and opening source still work

#### Scenario: Reduced motion and local assets
- **WHEN** the browser emulates `prefers-reduced-motion: reduce`
- **THEN** dice, token, hex, and card transitions or animations are removed while the game remains fully usable; and the preview requests only local data, fonts, scripts, styles, and images with no `http` or `https` request
