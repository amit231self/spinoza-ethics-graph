## Purpose

Gives each kind of item a consistent color and a visible label so readers can tell propositions, definitions, axioms, postulates, lemmas, and emotion definitions at a glance in English and Hebrew.

## ADDED Requirements

### Requirement: Type color tokens with visible bilingual labels

The interface SHALL define six distinct type color tokens: Proposition steel blue, Definition forest green, Axiom violet, Postulate burnt orange, Lemma ochre-brown, and Emotion definition mulberry. Every rendered type cue MUST pair its color with the type's visible label in the active locale: Proposition/טענה, Definition/הגדרה, Axiom/אקסיומה, Postulate/פוסטולט, Lemma/למה, and Emotion definition/הגדרת רגש.

#### Scenario: Six distinct type tokens exist
- **WHEN** the styles and legend are inspected in English and Hebrew
- **THEN** six type tokens exist with distinct values, each legend entry shows its colored dot and localized type label, and no two types share a color

#### Scenario: Type labels are localized
- **WHEN** English mode and Hebrew mode each render the type legend and a reading panel
- **THEN** labels read Proposition, Definition, Axiom, Postulate, Lemma, Emotion definition in English and טענה, הגדרה, אקסיומה, פוסטולט, למה, הגדרת רגש in Hebrew

#### Scenario: Color is never the only type cue
- **WHEN** a type cue appears on a graph card, in the legend, reading panel, search result, path chip, Level up item, or connection entry
- **THEN** the type's text label is visible or its accessible name names the type, in addition to the color dot

### Requirement: Type colors across the explorer

A node's type color SHALL drive a dot and/or type label on graph cards, the item-type legend, the reading-panel type chip, search results, path chips, Level up menu entries, and connection entries. Part color MUST remain the graph card's edge stripe and Part filter cue, so Part and type stay separate visual channels.

#### Scenario: Graph cards use type dots beside Part stripes
- **WHEN** English or Hebrew mode shows the direct neighborhood of `I-P11`
- **THEN** the proposition cards `I-P11`, `I-P7`, and `I-P12` use the Proposition steel-blue dot, and each card keeps its Part edge stripe

#### Scenario: Part and type are independent
- **WHEN** Part I Definition 6 and Part I Proposition 7 appear in the same view
- **THEN** both cards keep the Part I ochre edge stripe while Definition 6 uses the forest-green Definition dot and Proposition 7 uses the steel-blue Proposition dot

#### Scenario: Type cue appears in reading and search surfaces
- **WHEN** `I-D3` is focused or returned in search
- **THEN** the reading-panel type chip and the search result show the forest-green dot and the localized Definition/הגדרה label

#### Scenario: Secondary surfaces repeat the type marker
- **WHEN** a path chip, Level up menu entry, or connection entry renders any item
- **THEN** it shows that item's type dot or localized type label, and its accessible name includes the type

#### Scenario: Type colors meet text contrast
- **WHEN** a type label is rendered in its type color on the paper surface or as a colored dot against the card
- **THEN** each type token has at least 4.5:1 contrast against the paper surface, so the labels remain legible in both locales
