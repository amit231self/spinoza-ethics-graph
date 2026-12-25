## Purpose

Keeps Hebrew terminology consistent, modern, and separate from Spinoza's English source text so later copy changes do not reintroduce archaic translation language.

## ADDED Requirements

### Requirement: Reviewed modern Hebrew glossary

A versioned glossary in `hebrew-copy.md` SHALL be the single normative source for Hebrew interface terms and trail copy. It SHALL map proposition to טענה, definition to הגדרה, axiom to אקסיומה, postulate to פוסטולט, lemma to למה, proof to הוכחה, corollary to מסקנה, scholium to סקוליום, note to הערה, explanation to הסבר, and emotion to רגש, with further terms defined in the glossary.

#### Scenario: Core labels use the glossary terms
- **WHEN** Hebrew mode renders node types, source section headings, connection lists, or trail copy
- **THEN** every label uses the exact term from the glossary rather than a synonym or archaic form

#### Scenario: Glossary is documented and versioned
- **WHEN** a contributor opens the change's `hebrew-copy.md`
- **THEN** it lists the normative terminology, forbidden archaic terms, interface copy deck, reference notation, and all four translated trails

#### Scenario: Every copy key has both locales
- **WHEN** a localization test compares the English and Hebrew copy dictionaries
- **THEN** every key exists in both, no Hebrew value is empty, and no Hebrew chrome value is an untranslated English sentence

### Requirement: No archaic terminology in Hebrew copy

Hebrew application copy MUST NOT use archaic Spinoza-translation terms. The forbidden lexicon SHALL include `גדר` for definition, `משפט` as a proposition label, `באור` as an explanation or scholium label, `עיון` as a scholium label, `הפעליות` or `הפעלות` for emotions, `משיג` for attribute, and `מקרה` for mode. Automated tests MUST scan every Hebrew copy string and rendered Hebrew view and fail on a forbidden term.

#### Scenario: Copy dictionaries are clean
- **WHEN** the localization tests scan every Hebrew UI, reference, message, and trail string
- **THEN** none contains a forbidden archaic term as a whole word

#### Scenario: Rendered Hebrew interface is clean
- **WHEN** Playwright renders the Hebrew explorer, trails, menus, connection lists, and error states
- **THEN** the visible Hebrew interface contains no forbidden archaic term

#### Scenario: Regression is caught
- **WHEN** a contributor adds `גדר` as the Hebrew label for definition
- **THEN** the terminology test fails and identifies the key and forbidden term

### Requirement: English source text remains unchanged

This localization change SHALL NOT translate, paraphrase, or machine-translate Spinoza's Elwes source text. Corpus nodes, statements, proofs, notes, footnotes, and citation spans MUST stay byte-for-byte unchanged, and no automatic translation service or dependency may be added. Hebrew mode MUST label the source as English (Elwes 1883); any future Hebrew source translation MUST be a separate reviewed change with its own translation source and license.

#### Scenario: Corpus and source fields are unchanged
- **WHEN** the localization work is built and tested
- **THEN** `corpus/ethics-elwes.txt`, the generated English statements, sections, and citation spans match the pre-change baseline, and no Hebrew source-text field is rendered

#### Scenario: Source language is disclosed in both modes
- **WHEN** the reading panel renders in Hebrew or English mode
- **THEN** it shows a notice that the source text is the English Elwes 1883 translation, with attribution retained in `THIRD_PARTY_NOTICES.md` and the README

#### Scenario: No automated translation at runtime
- **WHEN** the production bundle and network requests are inspected
- **THEN** there is no translation API, third-party translation script, or runtime request, and joined source segments equal the corpus English text exactly
