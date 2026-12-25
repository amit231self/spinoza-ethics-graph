## Purpose

Gives first-time readers one obvious starting action and a short explanation of how to move through the proof graph, in English and Hebrew.

## ADDED Requirements

### Requirement: Start here card

When no guided trail is active, the graph pane SHALL show a compact Start here card featuring The Geometrical Method with its purpose, a primary Start the trail button, an Other trails disclosure with the remaining three trails, and a hint that the reader can also click any graph card. Starting a trail SHALL replace the card with the active trail bar; completing or leaving the trail MUST restore it. All copy MUST be localized.

#### Scenario: First load shows one clear starting action
- **WHEN** `?lang=en` loads at 1280×800
- **THEN** the graph pane shows the Start here card with The Geometrical Method, its purpose, Start the trail, Other trails, and the click-a-card hint, and at least one graph card is visible without scrolling

#### Scenario: All four trails remain available
- **WHEN** the reader opens Other trails
- **THEN** the remaining three trails appear with their titles and purposes, and choosing one starts it at step one

#### Scenario: Active trail replaces and later restores the card
- **WHEN** the reader starts a trail, completes it, and chooses Explore freely
- **THEN** the Start here card is replaced by the active trail bar while the trail runs and returns after Explore freely

#### Scenario: Leaving a trail restores the card
- **WHEN** the reader leaves an active trail by choosing a passage from the graph, search, citation, or path
- **THEN** the trail bar disappears and the Start here card returns

#### Scenario: Hebrew Start here card is localized
- **WHEN** `?lang=he` loads
- **THEN** the kicker, buttons, hint, featured trail title, and purpose are Hebrew and rendered right-to-left

#### Scenario: Phone first view fits the card and graph entry
- **WHEN** the viewport is 390×844 in either language
- **THEN** the Start here card and Graph/Text tabs fit without horizontal overflow, and the graph viewport begins within the first viewport height

### Requirement: How to move guide

The graph pane SHALL provide a persistent How to move disclosure with five concise steps covering starting with a trail or search, clicking cards, tracing proof and sequence links, using Back, Level up, and Forward with the recent path, and the phone Text-tab behavior. It MUST be keyboard operable, close with Escape or its trigger, use localized English and Hebrew copy, and not hide the Start here card or graph when collapsed.

#### Scenario: Opening and closing the guide
- **WHEN** the reader activates How to move
- **THEN** a numbered guide region expands with five steps and the trigger reports `aria-expanded="true"`; pressing Escape closes it and returns focus to the trigger, and activating the trigger again also closes it

#### Scenario: Keyboard operation
- **WHEN** a keyboard user tabs to the How to move trigger and presses Enter or Space
- **THEN** the guide opens or closes with a visible focus indicator and its numbered steps are readable in document order

#### Scenario: Guide is localized and right-to-left in Hebrew
- **WHEN** Hebrew mode renders the guide
- **THEN** the trigger, heading, and five steps match the approved Hebrew copy in `hebrew-copy.md` and render right-to-left

#### Scenario: Collapsed guide stays out of the way
- **WHEN** the guide is closed
- **THEN** it shows only its trigger, and the Start here card, graph controls, and graph viewport remain visible without overlay or layout shift beyond the trigger row
