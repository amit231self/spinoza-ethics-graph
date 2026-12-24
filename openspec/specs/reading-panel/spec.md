# reading-panel Specification

## Purpose

Presents the selected item's full source text, proof apparatus, inline references, and connection lists beside the graph.

## Requirements

### Requirement: Reading panel with inline citations and connections

The reading panel SHALL show the focused item's reference, Part title, type, source label, statement, and all stored sections in source order. Resolved citations MUST be keyboard-operable controls that focus the cited node; unresolved text stays plain. The panel SHALL list "Depends on", "Leads to", and "Mentioned in notes" with kind labels, counts, empty messages, and Part-filtered entries still reachable. Long content scrolls inside the panel.

#### Scenario: Proposition reading view
- **WHEN** `I-P11` is focused
- **THEN** the panel shows `I P11`, the Part I title, its full statement, a Proof section, an Another proof section, and every other stored section in source order

#### Scenario: Definition reading view
- **WHEN** `I-D3` or `I-D6` is focused
- **THEN** the panel shows the definition label and statement, shows an Explanation only when one exists, and renders no empty proof heading

#### Scenario: Long text scrolls inside the panel
- **WHEN** the reading panel content is taller than the available space on desktop
- **THEN** the panel or its source area scrolls independently while the graph remains in place

#### Scenario: Pointer and keyboard activation of an inline citation
- **WHEN** the reader activates "Prop. vii." inside the `I-P11` proof by pointer or by pressing Enter on the focused citation
- **THEN** the explorer focuses `I-P7`, the reading panel shows that proposition, the URL records the move, and the citation has a visible non-color cue such as an underline

#### Scenario: Notes can link without adding graph edges
- **WHEN** a resolved citation occurs inside a note or scholium and is activated
- **THEN** the explorer focuses the cited node while the proof graph still contains only proof and sequence edges

#### Scenario: Connection lists for a proposition
- **WHEN** `I-P11` is focused
- **THEN** "Depends on" includes `I-P7` marked as a proof reference, "Leads to" includes `I-P12` marked as a sequence reference, and counts match the entries

#### Scenario: Note-only mentions are listed separately
- **WHEN** a target is cited only in a note or explanation of the focused item
- **THEN** it appears under "Mentioned in notes" and not as a proof dependency

#### Scenario: Empty lists explain themselves
- **WHEN** a list has no entries
- **THEN** it shows a short empty message instead of disappearing silently

#### Scenario: Filtered connections remain reachable
- **WHEN** Part I is disabled while `II-P7` is focused
- **THEN** `I-A4` still appears in "Depends on" with a filtered indicator and activating it focuses `I-A4`
