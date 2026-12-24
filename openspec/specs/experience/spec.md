# experience Specification

## Purpose

Defines the editorial visual language, responsive shell, accessibility, and failure states that make the explorer pleasant and usable for a wide audience.

## Requirements

### Requirement: Editorial visual system and responsive shell

The interface SHALL use warm paper surfaces, deep ink text, bundled sans-serif controls, serif source text, and distinct Part colors as design tokens: Part I ochre, II teal, III vermilion, IV indigo, V olive. Focused states MUST be distinct and color MUST NOT be the only Part cue. At 1024px and wider graph and reading panel sit side by side; at narrow widths Graph and Text tabs show one pane, with no horizontal overflow at 360px.

#### Scenario: Every Part has a token and a non-color cue
- **WHEN** the app renders all five Parts
- **THEN** each Part matches its distinct color token and appears with a text label or reference code, never a color swatch alone

#### Scenario: Focused state is visually distinct
- **WHEN** a node is focused in the graph
- **THEN** it has a selected or current state distinct from neighboring nodes, and unselected nodes still show their reference labels and Part cues

#### Scenario: Typography is bundled and role-based
- **WHEN** the rendered styles and network requests are inspected
- **THEN** source text uses the serif token, controls use the sans-serif token, and no font or stylesheet is fetched from a third-party origin

#### Scenario: Desktop split view
- **WHEN** the viewport is 1280 by 800 pixels
- **THEN** the graph and reading panel are both visible side by side, and the reading panel has its own scroll area

#### Scenario: Phone tabs switch panes
- **WHEN** the viewport is 390 by 844 pixels and the reader switches between the Graph and Text tabs
- **THEN** only the selected pane is visible, the graph is usable, and the reading panel can be read and scrolled

#### Scenario: Phone deep link stays in sync
- **WHEN** a URL focused on `I-P7` is opened at phone width and the reader switches to the Text tab
- **THEN** the graph pane reflects `I-P7` and the reading panel shows Part I Proposition VII

#### Scenario: No horizontal overflow at the narrowest supported width
- **WHEN** the viewport is 360 pixels wide
- **THEN** the page has no horizontal scroll and every header control remains reachable

### Requirement: Accessible interaction and resilient states

All interactive controls SHALL have accessible names and visible keyboard focus, and keyboard users MUST reach a skip link, header controls, tabs, filters, trail controls, graph nodes, and reading-panel citations in logical order. Non-essential motion SHALL respect `prefers-reduced-motion`. Loading status, retryable data-load failure with a Retry button, and empty states MUST replace blank screens.

#### Scenario: Keyboard-only tour
- **WHEN** a keyboard user tabs through the main explorer
- **THEN** the skip link is first, every interactive control has an accessible name, and graph nodes and reading-panel citations can be reached and activated without a pointer

#### Scenario: Reduced motion is honored
- **WHEN** the browser emulates `prefers-reduced-motion: reduce`
- **THEN** non-essential transitions and animations are removed or shortened to near-instant

#### Scenario: Data load failure can be retried
- **WHEN** loading the corpus dataset fails
- **THEN** the app shows an error message with a "Retry" button, and a subsequent successful retry loads the explorer

#### Scenario: Loading state is announced
- **WHEN** the corpus dataset is still loading
- **THEN** a visible status message is shown instead of a blank page, and it is replaced when loading completes

#### Scenario: Automated accessibility sanity check
- **WHEN** the main explorer is rendered at desktop and phone widths
- **THEN** checks find no unnamed interactive controls, no duplicate element IDs, and no missing document title or main landmark
