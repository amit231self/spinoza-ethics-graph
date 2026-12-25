## MODIFIED Requirements

### Requirement: Focus neighborhood graph

The graph SHALL center the focus with prerequisites left and dependents right in LTR locales, mirroring that layout in RTL locales so prerequisites sit on the right and dependents on the left. Arrows flow prerequisite → dependent; depth one is default, depth two selectable. Proof edges MUST be solid and sequence edges dashed. Cycles MUST NOT hang layout or duplicate keys. Nodes SHALL be pointer- and keyboard-activatable, with pan, zoom, Fit, Reset, focus, and empty states.

#### Scenario: Direct neighborhood of a proposition
- **WHEN** `I-P11` is focused at the default depth in English mode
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
- **WHEN** the focused node has no prerequisites or no dependents in English mode
- **THEN** the empty side shows "No prerequisites" or "No dependents yet" instead of collapsing the canvas

#### Scenario: Activating a neighbor refocuses the explorer
- **WHEN** the reader activates `I-P7` in the `I-P11` graph by pointer or keyboard
- **THEN** the graph recenters on `I-P7`, the reading panel shows Part I Proposition VII, the URL reflects `I-P7`, and the active control has a visible focus indicator

#### Scenario: Fit and reset change the viewport
- **WHEN** the reader zooms or pans and activates "Fit graph" in English mode
- **THEN** every rendered node lies inside the visible graph area, and "Reset view" centers the focused node at the default zoom

#### Scenario: Zoom controls are keyboard operable
- **WHEN** the graph controls receive keyboard focus in English mode
- **THEN** "Zoom in", "Zoom out", "Fit graph", and "Reset view" can be activated and update the viewport

#### Scenario: Right-to-left graph mirrors proof flow
- **WHEN** Hebrew mode (`dir="rtl"`) loads `I-P11` at the default depth
- **THEN** the `I-P7` prerequisite sits to the right of the focused `I-P11` card, the `I-P12` dependent sits to the left, and every arrow still points from prerequisite to dependent
