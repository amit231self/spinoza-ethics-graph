# discovery Specification

## Purpose

Helps a reader find items across all five Parts and follow curated routes through the argument.

## Requirements

### Requirement: Search and Part filters

Search SHALL match normalised references such as `I P11`, `1p11`, `IP11`, and `Part I Proposition 11`, plus Part, type, and statement or proof text, showing reference, type, and snippet. `/` SHALL open it, Arrow keys and Enter SHALL operate it, and empty or no-result states MUST be clear. Five Part toggles SHALL start enabled, hide that Part's graph nodes and search results except the focused node, show hidden-connection counts, and offer "Show all Parts".

#### Scenario: Reference variants find the same item
- **WHEN** the reader searches for `I P11`, `1p11`, `IP11`, or `Part I Proposition 11`
- **THEN** `I-P11` appears as the first result in each case

#### Scenario: Full-text search reaches proof text
- **WHEN** the reader searches for a distinctive phrase from the `I-P11` proof
- **THEN** `I-P11` appears in the results with its reference, type, and a matching snippet

#### Scenario: Keyboard operation
- **WHEN** the reader presses `/`, types a query, moves with Arrow Down or Arrow Up, and presses Enter
- **THEN** focus moves to the search field, the highlighted result opens, the result list closes, and Escape dismisses the list without changing focus

#### Scenario: Empty and no-result states
- **WHEN** the search query is empty or matches nothing
- **THEN** the list shows a clear prompt or "No matching items" message and never shows stale results

#### Scenario: Search and filters respect each other
- **WHEN** Part I is disabled and the reader searches for `1p11`
- **THEN** `I-P11` is not offered as a result

#### Scenario: Hiding a Part hides unrelated neighbors
- **WHEN** Part I is disabled while `II-P7` is focused
- **THEN** the Part I prerequisite `I-A4` disappears from the graph, the hidden-connection count is at least one, and the graph still shows `II-P7`

#### Scenario: The focused node always stays visible
- **WHEN** the focused node belongs to a disabled Part
- **THEN** the node remains rendered in the graph with its Part styling intact

#### Scenario: Show all Parts restores everything
- **WHEN** the reader activates "Show all Parts"
- **THEN** all five toggles are enabled, the hidden-connection notice disappears, and the full neighborhood returns

### Requirement: Guided trails

The explorer SHALL offer four curated trails: "The Geometrical Method", "Mind and Body", "The Life of the Emotions", and "Freedom and Blessedness". Each trail MUST contain a title, purpose, and ordered stops with a node ID and prompt. Consecutive stops MUST be connected by a proof edge, sequence edge, or mention. Starting, Next, Previous, progress, and completion SHALL work.

#### Scenario: Trail data is connected and complete
- **WHEN** the trail definitions are validated against the corpus graph
- **THEN** each of the four trails has a title, purpose, and at least five stops, and every consecutive pair is joined by an edge or mention in the right direction

#### Scenario: Starting a trail
- **WHEN** the reader chooses "The Geometrical Method"
- **THEN** the first stop is focused, its prompt is shown, and the trail bar reads "Step 1 of N"

#### Scenario: Moving forward and back
- **WHEN** the reader activates Next, then Previous
- **THEN** Next focuses the next stop with its prompt and an incremented step count, each move adds a history entry, and Previous returns to the prior stop

#### Scenario: Completing a trail
- **WHEN** the reader activates Next on the final stop
- **THEN** a completion state offers "Explore freely", and activating it clears the active trail while keeping the final stop focused
