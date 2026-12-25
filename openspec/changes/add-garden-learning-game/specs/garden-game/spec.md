## Purpose

Turns the proof graph into an optional natural, animated learning-game board — the Garden of Reasons — while preserving proof accuracy, reading, accessibility, and the calm reader view.

## ADDED Requirements

### Requirement: Garden mode switch and preserved state

The explorer SHALL offer a visible Reader/Garden mode switch for the graph area on desktop and phone. Garden mode MUST be reproducible with `mode=garden` in the URL, remembered in browser storage, and restored on reload and history traversal. Switching modes MUST replace the current history entry, preserve language, focus, depth, trail step, Part filters, path, search query, and current tab, and keep Reader as the default. All mode copy MUST be localized in English and Hebrew.

#### Scenario: Switching to Garden preserves study state
- **WHEN** an English reader at `II-P7` with depth two, an active trail step, hidden Part IV, search text, and path stops chooses Garden
- **THEN** the garden board appears without a reload, the URL adds `mode=garden`, the preference is saved, and every other view setting and the history length stay unchanged

#### Scenario: Shared Garden link restores Hebrew RTL
- **WHEN** a reader opens `?lang=he&node=II-P7&depth=2&mode=garden` and reloads
- **THEN** Hebrew, right-to-left Garden mode, `II-P7`, and depth two are restored with every parameter kept

#### Scenario: Returning to Reader restores the calm view
- **WHEN** the reader switches from Garden back to Reader in either language
- **THEN** the editorial reader view returns, `mode=garden` is removed from the canonical URL, the preference is saved, and focus, depth, trail, filters, path, query, and tab are unchanged

#### Scenario: History restores the mode of each entry
- **WHEN** the reader has Reader and Garden entries in history and presses Back and Forward
- **THEN** each entry restores its recorded mode along with its language and view state

#### Scenario: Phone mode switch fits the Graph tab
- **WHEN** the viewport is 390×844
- **THEN** the Reader/Garden switch is visible and operable in the Graph pane without horizontal overflow, and switching modes keeps Graph selected

### Requirement: Natural garden proof board

In Garden mode the focused neighborhood SHALL become a deterministic natural board: the focus is a central stone or seed hub, prerequisites grow on a root or trunk side, dependents on a canopy side, mirrored for Hebrew RTL. Tiles MUST keep localized references, Part stripes, type markers, statuses, and accessible names; proof and sequence links MUST stay distinguishable, traceable, and directed. Depth, pan, zoom, Fit, Reset, cycles, filters, and keyboard use MUST keep working.

#### Scenario: I-P11 becomes a natural board
- **WHEN** `?mode=garden&node=I-P11` loads at desktop width in English
- **THEN** `I-P11` is the central hub, `I-P7` and other prerequisites sit on the trunk or root side, `I-P12` and other dependents sit on the canopy side, and all tiles fit without overlapping

#### Scenario: Hebrew garden mirrors direction
- **WHEN** `?lang=he&mode=garden&node=I-P11` loads
- **THEN** prerequisite tiles sit to the right of the central hub, dependent tiles sit to the left, and every proof stem and sequence stone path still flows from prerequisite to dependent

#### Scenario: Links stay readable and traceable
- **WHEN** Garden renders proof and sequence links and the reader hovers or focuses a tile
- **THEN** proof links are solid stems, sequence links are dotted or stepped stones, a visible bilingual legend names both, and only the hovered tile's links are highlighted while the rest dim

#### Scenario: Tiles preserve reader semantics
- **WHEN** a tile renders in Garden mode
- **THEN** it is a button with the localized reference, type marker, Part stripe, localized accessible name, and previous/in-focus statuses; depth switching, cycle copies, pan, zoom, Fit, Reset, and keyboard activation behave as in Reader

#### Scenario: Phone tiles remain usable
- **WHEN** the garden board renders at 390×844
- **THEN** the board stays within the Graph pane horizontally, tiles remain tappable buttons, and selecting a tile still opens Text

### Requirement: Living natural world and motion controls

Reader mode SHALL add a subtle living layer behind its board: faint contour hills, soft curved branches, and slow drifting pollen or leaves. Garden mode SHALL expand it into a fuller natural world with plants, water, and ambient life. The layer MUST be aria-hidden, pointer-transparent, behind the graph, free of third-party requests, lighter on phones, paused off-screen or in hidden tabs, and static under `prefers-reduced-motion`.

#### Scenario: Reader carries a quiet natural layer
- **WHEN** the default Reader view loads in either language
- **THEN** faint contour hills, softly curved branches, and a small number of slow particles sit behind the tiles and links, while Garden tokens, stepping stones, and entrance styling are absent

#### Scenario: Garden expands the natural world
- **WHEN** the reader switches from Reader to Garden
- **THEN** the landscape gains fuller plants, water, and ambient life behind the board, remains `aria-hidden` with pointer events disabled, stays inside the graph viewport, and makes no third-party request

#### Scenario: Reduced motion makes the world still
- **WHEN** the browser emulates `prefers-reduced-motion: reduce` in Reader or Garden
- **THEN** the natural layer renders as a static illustration, no ambient animation loop or tile-hop transition runs, and proof/sequence meaning and all controls remain unchanged

#### Scenario: Ambient motion pauses when unseen
- **WHEN** the graph pane is off-screen, the phone reader is on the Text tab, or the document becomes hidden
- **THEN** ambient animation pauses in both modes and resumes only when the graph is visible again

#### Scenario: Phone density stays light
- **WHEN** Reader or Garden renders at 390×844
- **THEN** ambient element density is lower than desktop, Garden stays within its phone cap, and interactions remain responsive without horizontal overflow or layout shift

#### Scenario: Text and tile contrast survive the scenery
- **WHEN** Reader or Garden renders tiles, legends, and controls in English or Hebrew
- **THEN** all text and interactive labels keep accessible contrast against their surfaces, and the natural scenery never sits between text and its background

### Requirement: Garden guidance, movement tokens, and modern Hebrew copy

Garden mode SHALL express guidance and movement as game-board elements while keeping each action's existing localized name and behavior: a You are here token on the focused tile, Start here presented as a garden entrance tile, trails shown as numbered stepping stones with current and visited states, and Back, Level up, and Forward shown as board tokens. How to move SHALL explain the Garden controls, and all Garden copy MUST follow `garden-copy.md` in English and modern Hebrew, mirrored for RTL.

#### Scenario: Start here becomes the garden entrance
- **WHEN** Garden mode loads with no active trail
- **THEN** the Start here card is presented as the garden entrance with the same Start the trail, Other trails, and How to move actions, and the focused tile carries a visible, localized You are here token

#### Scenario: Guided trails become stepping stones
- **WHEN** a reader starts a trail, advances, goes back, and completes it in Garden mode
- **THEN** a garden path shows one numbered stone per stop, with current and visited states, the prompt and progress remain readable, and Next, Previous, and Explore freely keep their labels and behavior

#### Scenario: Movement controls remain familiar board tokens
- **WHEN** the reader tabs to or activates Back, Level up, Forward, or a Level up menu item in Garden mode
- **THEN** their localized labels, icons, disabled states, prerequisite choice, focus behavior, and history behavior are unchanged; any hop motion respects reduced motion

#### Scenario: Garden copy is localized and modern
- **WHEN** Garden mode renders in English and Hebrew
- **THEN** the mode switch, badge, legend, hint, You are here token, garden entrance, stepping-stone labels, and How to move Garden step match `garden-copy.md`, render right-to-left in Hebrew, and contain none of the forbidden archaic Hebrew terms

#### Scenario: How to move explains Garden movement
- **WHEN** the reader opens How to move in Garden mode
- **THEN** the five existing steps plus the Garden-specific step explain stems, stepping stones, the token, and the trail path in the active language, and Escape still closes the guide and returns focus to its trigger
