# graph-exploration Specification

## Purpose

Lets a reader inspect one item at a time together with the proof prerequisites it rests on and the items that depend on it.

## Requirements

### Requirement: Focus neighborhood graph

The graph SHALL center the focused node with prerequisites in left columns and dependents in right columns, arrows flowing from prerequisite to dependent, depth one by default and depth two selectable. Proof edges MUST be solid and sequence edges dashed. Cycles MUST NOT hang layout or duplicate keys. Nodes SHALL be pointer- and keyboard-activatable, with pan, zoom, Fit graph, Reset view, visible focus, and empty-side messages.

#### Scenario: Direct neighborhood of a proposition
- **WHEN** `I-P11` is focused at the default depth
- **THEN** `I-P7` appears upstream as a proof dependency, `I-P12` appears downstream as a sequence dependent, and no depth-two node is shown

#### Scenario: Changing depth
- **WHEN** the reader switches depth from one to two and back to one
- **THEN** two-step nodes appear only at depth two and disappear again at depth one

#### Scenario: Edge kinds are distinguishable
- **WHEN** the graph renders proof and sequence edges
- **THEN** proof edges are solid, sequence edges are dashed, and a visible legend names both kinds

#### Scenario: Cycles do not break layout
- **WHEN** a node is reachable through both upstream and downstream paths
- **THEN** neighborhood computation terminates, the node is rendered with an explicit upstream or downstream role, and every rendered item has a unique key

#### Scenario: One-sided neighborhoods show an empty state
- **WHEN** the focused node has no prerequisites or no dependents
- **THEN** the empty side shows "No prerequisites" or "No dependents yet" instead of collapsing the canvas

#### Scenario: Activating a neighbor refocuses the explorer
- **WHEN** the reader activates `I-P7` in the `I-P11` graph by pointer or keyboard
- **THEN** the graph recenters on `I-P7`, the reading panel shows Part I Proposition VII, the URL reflects `I-P7`, and the active control has a visible focus indicator

#### Scenario: Fit and reset change the viewport
- **WHEN** the reader zooms or pans and activates "Fit graph"
- **THEN** every rendered node lies inside the visible graph area, and "Reset view" centers the focused node at the default zoom

#### Scenario: Zoom controls are keyboard operable
- **WHEN** the graph controls receive keyboard focus
- **THEN** "Zoom in", "Zoom out", "Fit graph", and "Reset view" can be activated and update the viewport
