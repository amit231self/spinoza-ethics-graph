## Purpose

Gives each kind of item a consistent color and visible label so readers can tell propositions, definitions, axioms, postulates, lemmas, and emotion definitions at a glance in English and Hebrew.

## ADDED Requirements

### Requirement: Node type colors and bilingual labels across the explorer

The interface SHALL define six type colors — steel-blue Proposition, forest-green Definition, violet Axiom, burnt-orange Postulate, ochre-brown Lemma, mulberry Emotion definition — with localized labels Proposition/טענה, Definition/הגדרה, Axiom/אקסיומה, Postulate/פוסטולט, Lemma/למה, Emotion definition/הגדרת רגש. Type dots and labels MUST appear on graph cards, type legend, reading chip, search results, path chips, Level up items, and connection entries; Part colors remain card stripes and filters.

#### Scenario: Six distinct type tokens exist
- **WHEN** styles and the legend are inspected in English and Hebrew
- **THEN** six type tokens exist with distinct values, each legend entry shows a colored dot and localized label, and no two types share a color

#### Scenario: Type labels are localized
- **WHEN** each locale renders the type legend and a reading panel
- **THEN** labels read Proposition, Definition, Axiom, Postulate, Lemma, Emotion definition and טענה, הגדרה, אקסיומה, פוסטולט, למה, הגדרת רגש respectively

#### Scenario: Color is never the only type cue
- **WHEN** a type cue appears on a graph card, legend, reading panel, search result, path chip, Level up item, or connection entry
- **THEN** the type's visible label or accessible name names the type in addition to the color dot

#### Scenario: Graph cards use type dots beside Part stripes
- **WHEN** either locale shows the direct neighborhood of `I-P11`
- **THEN** proposition cards `I-P11`, `I-P7`, and `I-P12` use the steel-blue Proposition dot, and each card keeps its Part edge stripe

#### Scenario: Part and type are independent
- **WHEN** Part I Definition VI and Part I Proposition VII appear together
- **THEN** both keep the Part I ochre edge stripe while Definition VI has a forest-green dot and Proposition VII has a steel-blue dot

#### Scenario: Type cue appears in reading and search surfaces
- **WHEN** `I-D3` is focused or returned in search
- **THEN** the reading type chip and search result show the forest-green dot and localized Definition/הגדרה label

#### Scenario: Secondary surfaces repeat the type marker
- **WHEN** a path chip, Level up menu entry, or connection entry renders an item
- **THEN** it shows that item's type dot or localized type label, and its accessible name includes the type

#### Scenario: Type colors meet text contrast
- **WHEN** a type label renders in its type color on the paper surface
- **THEN** every type token has at least 4.5:1 contrast against the paper surface in both locales
