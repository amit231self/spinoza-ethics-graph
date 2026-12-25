## Purpose

Gives first-time readers one obvious starting action and a short explanation of how to move through the proof graph, in English and Hebrew.

## ADDED Requirements

### Requirement: Start here card and How to move guide

With no active trail, the graph pane SHALL show a compact Start here card featuring The Geometrical Method, its purpose, Start the trail, an Other trails disclosure for the remaining three, and a click-a-card hint; starting a trail replaces it and completing, leaving, or choosing Explore freely restores it. A persistent keyboard-operable How to move disclosure MUST explain starting, clicking, tracing, Back/Level up/Forward, the recent path, and phone Text behavior; all copy MUST be localized.

#### Scenario: First load shows one clear starting action
- **WHEN** `?lang=en` loads at 1280×800
- **THEN** Start here shows The Geometrical Method, its purpose, Start the trail, Other trails, and the hint, and at least one graph card is visible without scrolling

#### Scenario: All four trails remain available
- **WHEN** the reader opens Other trails
- **THEN** the remaining three trails appear with localized titles and purposes, and choosing one starts it at step one

#### Scenario: Active trail replaces and later restores the card
- **WHEN** the reader starts a trail, completes it, and chooses Explore freely
- **THEN** the trail bar replaces Start here while active and the Start here card returns after Explore freely

#### Scenario: Leaving a trail restores the card
- **WHEN** the reader leaves an active trail by choosing a passage from the graph, search, citation, or path
- **THEN** the trail bar disappears and the Start here card returns

#### Scenario: Hebrew Start here card is localized
- **WHEN** `?lang=he` loads
- **THEN** the kicker, buttons, hint, featured trail title, and purpose are Hebrew and right-to-left

#### Scenario: Phone first view fits card and graph entry
- **WHEN** the viewport is 390×844 in either language
- **THEN** Start here and the tabs fit without horizontal overflow, and the graph viewport begins within the first viewport height

#### Scenario: Opening and closing the guide
- **WHEN** the reader activates How to move
- **THEN** a numbered five-step guide expands and the trigger reports `aria-expanded="true"`; Escape closes it and returns focus to the trigger, and activating the trigger again also closes it

#### Scenario: Keyboard operation
- **WHEN** a keyboard user tabs to How to move and presses Enter or Space
- **THEN** the guide opens or closes with a visible focus indicator and its numbered steps are readable in document order

#### Scenario: Guide is localized and right-to-left in Hebrew
- **WHEN** Hebrew mode renders the guide
- **THEN** the trigger, heading, and five steps match the approved Hebrew copy in `hebrew-copy.md` and render right-to-left

#### Scenario: Collapsed guide stays out of the way
- **WHEN** the guide is closed
- **THEN** only its trigger shows, and Start here, graph controls, and the graph viewport remain visible without overlay or extra layout shift
