## Purpose

Defines the right-to-left layout, mirrored proof graph, Hebrew typography, bidirectional text handling, and localized references and study aids for Hebrew mode.

## ADDED Requirements

### Requirement: Right-to-left shell and mirrored proof graph

When Hebrew is active, the document MUST use `dir="rtl"` and the shell SHALL lay out header, tabs, filters, search, trail bar, path strip, menus, and reading panel in right-to-left order. The graph SHALL mirror horizontally so prerequisites sit to the right of the focus and dependents to the left, with arrows still flowing from prerequisite to dependent. Horizontal icons MUST mirror, and Hebrew mode MUST NOT overflow horizontally at 360 pixels.

#### Scenario: Hebrew graph mirrors proof flow
- **WHEN** `?lang=he&node=I-P11` loads at desktop width
- **THEN** the `I-P7` prerequisite card is to the right of the focused `I-P11` card, the `I-P12` dependent card is to the left, and every arrow still points from prerequisite to dependent

#### Scenario: Fit and reset still work in Hebrew
- **WHEN** the Hebrew graph is panned or zoomed and the reader chooses Fit graph or Reset view
- **THEN** all nodes fit or the focused node centers at the default zoom, with the mirrored layout preserved

#### Scenario: RTL controls and menus mirror
- **WHEN** a Hebrew reader opens the Level up prerequisite menu or uses the mobile panes
- **THEN** the menu opens at the inline-start side, horizontal Back and Forward icons point right and left respectively, and tab order and arrow-key tab behavior follow right-to-left direction

#### Scenario: No overflow at 360 pixels
- **WHEN** the page is 360 pixels wide in Hebrew mode
- **THEN** the header, language switch, tabs, filters, navigation controls, path chips, and reading panel do not cause horizontal page overflow

### Requirement: Hebrew typography and bidirectional source text

Hebrew interface text SHALL use a bundled Hebrew sans-serif family and Hebrew headings and prompts a bundled Hebrew serif family, while English source text keeps the English serif stack. All fonts MUST load locally. Spinoza's Elwes source text MUST remain English and left-to-right with `lang="en"` and `dir="ltr"` inside the RTL reading panel, with a visible Hebrew notice that the source is English (Elwes 1883).

#### Scenario: Bundled Hebrew fonts are used
- **WHEN** Hebrew mode renders interface controls and headings
- **THEN** controls use the bundled Hebrew sans-serif family, headings and trail prompts use the bundled Hebrew serif family, and font files load from the site's own origin with no third-party request

#### Scenario: Source text stays English and left-to-right
- **WHEN** a Hebrew reader opens `I-P11`
- **THEN** the source article has `lang="en"` and `dir="ltr"`, its computed direction is `ltr`, its statements, proofs, and notes are the unchanged Elwes English, and its citation buttons still navigate

#### Scenario: Hebrew section headings surround English source blocks
- **WHEN** the Hebrew reading panel lists Statement, Proof, and Another proof
- **THEN** section headings are Hebrew and right-to-left, while each English section body is an isolated left-to-right block

#### Scenario: Mixed English snippets stay isolated
- **WHEN** Hebrew mode shows an English statement in a graph card, path chip, Level up menu item, or search snippet
- **THEN** the English snippet is wrapped with `lang="en"` and `dir="ltr"`, remains left-aligned inside its slot, and does not reorder neighboring Hebrew text or punctuation

#### Scenario: English source notice is visible in Hebrew
- **WHEN** the Hebrew reading panel renders
- **THEN** a visible Hebrew notice states that the source is shown in English and names the Elwes 1883 translation; the English panel shows the equivalent notice

### Requirement: Localized references and search

In Hebrew mode, reference labels, Part filters, and type labels SHALL use modern Hebrew terms and Arabic numerals, for example `א׳ · טענה 11`, `א׳ · הגדרה 3`, `א׳ · אקסיומה 4`, and `ג׳ · הגדרת רגש 12`, while canonical IDs stay unchanged. Search SHALL accept Hebrew references, Parts, and types alongside existing English reference forms and English source text. Results SHALL show localized reference and type with English snippets isolated left-to-right.

#### Scenario: Hebrew references format correctly
- **WHEN** Hebrew mode renders Part I Proposition XI, Definition III, Axiom IV, Part II Lemma I, and the General Definition of the Emotions
- **THEN** their references are `א׳ · טענה 11`, `א׳ · הגדרה 3`, `א׳ · אקסיומה 4`, `ב׳ · למה 1`, and `ג׳ · הגדרה כללית`, and Part filters display `א׳` through `ה׳`

#### Scenario: Repeated Part II axiom labels include their group
- **WHEN** Hebrew mode renders `II-A6` and `II-A8`
- **THEN** their labels use the printed number with the localized group, `אקסיומה 1 (תנועה ומנוחה)` and `אקסיומה 1 (אופנים של גוף אחד)`, while their canonical IDs remain `II-A6` and `II-A8`

#### Scenario: Hebrew reference queries work
- **WHEN** the reader searches `חלק א טענה 11`, `א׳ טענה 11`, `טענה 11`, or `אקסיומה 4` in Hebrew mode
- **THEN** the matching `I-P11` or `I-A4` item is the first result

#### Scenario: Hebrew type searches filter by type
- **WHEN** the reader searches `טענה`, `הגדרה`, `אקסיומה`, `פוסטולט`, or `למה` in Hebrew mode
- **THEN** results are limited to that type and are ordered by canonical corpus order

#### Scenario: English queries still work in Hebrew mode
- **WHEN** the reader searches `1p11`, `IP11`, `Part I Proposition 11`, or an English phrase from a proof while the interface is Hebrew
- **THEN** matching English source items are returned with Hebrew reference and type labels and English snippets marked `lang="en"` and `dir="ltr"`

### Requirement: Hebrew study-aid copy

The four guided trails SHALL use the approved modern Hebrew titles, purposes, and prompts in `hebrew-copy.md` verbatim: `השיטה הגאומטרית`, `נפש וגוף`, `חיי הרגשות`, and `חירות ואושר`. Step progress MUST read `שלב N מתוך M`; controls MUST read `הבא`, `הקודם`, and `חקור בחופשיות`; path relations MUST use the approved Hebrew labels.

#### Scenario: Hebrew trails match the copy deck
- **WHEN** a Hebrew reader starts each of the four trails and visits every stop
- **THEN** each title, purpose, and prompt matches `hebrew-copy.md`, each prompt renders right-to-left, and progress reads `שלב 1 מתוך N` through completion

#### Scenario: Hebrew trail controls and completion
- **WHEN** the reader uses Next, Previous, completes the trail, and chooses Explore freely
- **THEN** the controls are labeled `הבא`, `הקודם`, and `חקור בחופשיות`, and the completion message is `המסלול הושלם.`

#### Scenario: Hebrew path relations
- **WHEN** the Hebrew reader follows `I-P11` to `I-P7` by proof, advances a trail, and jumps by search to an unrelated passage
- **THEN** the path chips show `דרך הוכחה`, `דרך שלב במסלול`, and `דרך דילוג`, each with the Hebrew item reference and the English title isolated left-to-right

#### Scenario: Hebrew empty and notice copy
- **WHEN** the focused item has no proof prerequisites, no dependents, no note mentions, or hidden filtered connections, or the URL names an unknown item
- **THEN** the corresponding Hebrew empty, plural, or notice copy is shown with a localized fallback reference and correct singular or plural form
