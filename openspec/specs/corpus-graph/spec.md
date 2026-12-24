# corpus-graph Specification

## Purpose

Converts the public-domain Elwes translation of Spinoza's *Ethics* into a complete, deterministic, citable graph of every labelled item and explicit reference.

## Requirements

### Requirement: Complete labelled corpus

The builder SHALL read only committed repository files and emit one versioned JSON dataset with a node for every labelled item in all five Parts: definitions, axioms, postulates, lemmas, all 259 propositions, and definitions of the emotions. Each node MUST include a unique stable ID, Part, type, source label, statement, ordered sections, and searchable text. Repeated labels MUST be disambiguated, and unchanged inputs MUST yield byte-identical output.

#### Scenario: All propositions are present
- **WHEN** the builder runs over the committed source text
- **THEN** the output contains 259 proposition nodes with Part totals of 36, 49, 59, 73, and 42 and every ID is unique

#### Scenario: Labelled non-proposition items are present
- **WHEN** the builder finishes
- **THEN** definitions, axioms, postulates, lemmas, and definitions of the emotions are nodes, including the additional Part II groups after Proposition XIII and the General Definition of the Emotions

#### Scenario: Repeated printed labels are disambiguated
- **WHEN** Part II contains more than one item printed as Axiom I
- **THEN** each has a distinct ID and a human-readable group name such as "motion and rest" or "modes of one body"

#### Scenario: Every node has readable source content
- **WHEN** any node is inspected
- **THEN** it has non-empty searchable text and its statement and sections appear in source order

#### Scenario: Rebuilding offline produces identical output
- **WHEN** the data build runs twice with no network available
- **THEN** both generated files are byte-identical and the data tests pass

### Requirement: Proof graph, mentions, and inline citations

Citations in proof, demonstration, or corollary sections SHALL create proof edges from cited item to citing item; consecutive propositions SHALL create sequence edges; citations only in notes, scholia, or explanations MUST be mentions, not edges. Every recognised citation MUST be a resolved inline span, directly or by committed override. An unresolved recognised citation MUST fail the build and name its node and token.

#### Scenario: Proof citations create edges
- **WHEN** the Part I Proposition XI proof cites Part I Proposition VII and the Part II Proposition VII proof cites Part I Axiom IV
- **THEN** the graph contains proof edges `I-P7` → `I-P11` and `I-A4` → `II-P7`

#### Scenario: Sequence links follow each Part
- **WHEN** the graph is built
- **THEN** every proposition after the first in its Part has exactly one incoming sequence edge from the preceding proposition, and the first proposition has none

#### Scenario: Note-only citations stay out of the proof graph
- **WHEN** a citation occurs only inside a scholium, note, or explanation
- **THEN** it appears in that node's mentions and not in the graph edges

#### Scenario: Repeated citations are deduplicated
- **WHEN** one section cites the same target more than once
- **THEN** the result has one link for that target with an occurrence count greater than one

#### Scenario: Citation spans preserve the source text
- **WHEN** a node section contains a resolved citation such as "Prop. vii."
- **THEN** the stored spans rebuild the exact original section text and mark that span with its target node ID

#### Scenario: Overrides resolve shorthand citations
- **WHEN** a recognised citation cannot be inferred safely from its local context
- **THEN** a committed override supplies the target and the build audit lists the source node, token, target, and reason

#### Scenario: Unresolved citations fail the audit
- **WHEN** a recognised citation has no resolved target and no override
- **THEN** the build exits non-zero and reports the source node and citation token

#### Scenario: Clean audit output
- **WHEN** the committed overrides and parser resolve every recognised citation
- **THEN** the audit reports zero unresolved citations, the node and link counts, and every override that was applied
