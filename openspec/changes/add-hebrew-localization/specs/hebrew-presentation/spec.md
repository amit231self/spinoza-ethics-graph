## Purpose

Defines the right-to-left shell, mirrored proof graph, Hebrew typography, bidirectional source handling, and localized Hebrew references and search.

## ADDED Requirements

### Requirement: Right-to-left shell, fonts, bidi source, and mirrored graph

Hebrew mode SHALL use `dir="rtl"` with logical RTL layout, mirrored tabs, menus, icons, and proof graph: prerequisites sit right of the focus, dependents left, and arrows still flow prerequisite → dependent. Hebrew UI MUST use bundled local Hebrew sans and serif fonts. Elwes source MUST stay English in `lang="en" dir="ltr"` source blocks under Hebrew headings, with mixed snippets isolated and a visible Hebrew English-source notice. Hebrew mode MUST NOT overflow horizontally at 360px.

#### Scenario: Hebrew graph mirrors proof flow
- **WHEN** `?lang=he&node=I-P11` loads at desktop width
- **THEN** the `I-P7` prerequisite is to the right of the focused `I-P11` tile, the `I-P12` dependent is to the left, and every arrow still points from prerequisite to dependent

#### Scenario: Fit and reset still work in Hebrew
- **WHEN** the Hebrew graph is panned or zoomed and the reader chooses Fit graph or Reset view
- **THEN** all nodes fit or the focus centers at the default zoom with the mirrored layout preserved

#### Scenario: RTL controls and menus mirror
- **WHEN** a Hebrew reader opens the Level up menu or uses the mobile tabs
- **THEN** horizontal icons and menu anchoring mirror, and tab order and arrow-key behavior follow right-to-left direction

#### Scenario: No overflow at 360 pixels
- **WHEN** the page is 360 pixels wide in Hebrew mode
- **THEN** header, switch, tabs, filters, navigation controls, path chips, and reading panel cause no horizontal page overflow

#### Scenario: Bundled Hebrew fonts are used
- **WHEN** Hebrew mode renders controls and headings
- **THEN** controls use the bundled Hebrew sans-serif family, headings and prompts use the bundled Hebrew serif family, and font files load from the site's own origin with no third-party request

#### Scenario: Source text stays English and left-to-right
- **WHEN** a Hebrew reader opens `I-P11`
- **THEN** each source body block has `lang="en"` and `dir="ltr"` with computed direction `ltr`, its statements, proofs, and notes are unchanged Elwes English, and citations still navigate

#### Scenario: Hebrew headings surround English source blocks
- **WHEN** the Hebrew reading panel lists source sections
- **THEN** section headings are Hebrew and right-to-left while each English block is isolated left-to-right

#### Scenario: Mixed English snippets stay isolated
- **WHEN** Hebrew mode shows an English statement in a tile, path chip, Level up item, or search snippet
- **THEN** the English text is wrapped in `lang="en"` and `dir="ltr"`, never reorders nearby Hebrew or punctuation, and remains left-aligned inside its slot

#### Scenario: English source notice is visible in Hebrew
- **WHEN** the Hebrew reading panel renders
- **THEN** a visible Hebrew notice says the source is shown in English and names the Elwes 1883 translation; English mode shows the equivalent notice

### Requirement: Localized references and search

In Hebrew mode, references, Part filters, and type labels SHALL use modern Hebrew terms and Arabic numerals, for example `א׳ · טענה 11`, `א׳ · הגדרה 3`, `א׳ · אקסיומה 4`, and `ג׳ · הגדרת רגש 12`, while canonical IDs stay unchanged. Search SHALL accept Hebrew references, Parts, and types alongside English forms and English source text; results MUST show localized reference and type with English snippets isolated left-to-right.

#### Scenario: Hebrew references format correctly
- **WHEN** Hebrew mode renders Part I Proposition XI, Definition III, Axiom IV, Part II Lemma I, and the General Definition of the Emotions
- **THEN** references read `א׳ · טענה 11`, `א׳ · הגדרה 3`, `א׳ · אקסיומה 4`, `ב׳ · למה 1`, and `ג׳ · הגדרה כללית`, and Part filters show `א׳` through `ה׳`

#### Scenario: Repeated Part II axiom labels include their group
- **WHEN** Hebrew mode renders `II-A6` and `II-A8`
- **THEN** labels use Arabic numbers with the localized group, `אקסיומה 1 (תנועה ומנוחה)` and `אקסיומה 1 (אופנים של גוף אחד)`, while canonical IDs remain `II-A6` and `II-A8`

#### Scenario: Hebrew reference queries work
- **WHEN** the reader searches `חלק א טענה 11`, `א׳ טענה 11`, `טענה 11`, or `אקסיומה 4` in Hebrew mode
- **THEN** the matching `I-P11` or `I-A4` item is the first result

#### Scenario: Hebrew type searches filter by type
- **WHEN** the reader searches `טענה`, `הגדרה`, `אקסיומה`, `פוסטולט`, or `למה` in Hebrew mode
- **THEN** results are limited to that type in canonical corpus order

#### Scenario: English queries still work in Hebrew mode
- **WHEN** the reader searches `1p11`, `IP11`, `Part I Proposition 11`, or an English proof phrase while the interface is Hebrew
- **THEN** matching items return with Hebrew reference and type labels and English snippets marked `lang="en"` and `dir="ltr"`
