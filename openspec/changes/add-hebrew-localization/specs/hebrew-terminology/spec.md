## Purpose

Keeps Hebrew terminology consistent, modern, and separate from Spinoza's English source text so later copy changes do not reintroduce archaic translation language.

## ADDED Requirements

### Requirement: Modern Hebrew glossary, forbidden lexicon, and English source policy

A versioned glossary in `hebrew-copy.md` SHALL define normative Hebrew copy using טענה, הגדרה, אקסיומה, פוסטולט, למה, הוכחה, מסקנה, סקוליום, הערה, הסבר, and רגש. Archaic forms such as גדר, משפט as proposition, באור, עיון, הפעליות, משיג, and מקרה as mode MUST NOT appear in runtime Hebrew. Tests MUST enforce both dictionaries, scan rendered Hebrew UI, and prove corpus text and citation spans stay unchanged, visibly disclosed as Elwes English with no machine translation.

#### Scenario: Core labels use glossary terms
- **WHEN** Hebrew mode renders node types, section headings, connection lists, or trail copy
- **THEN** every label uses the exact term from the glossary rather than a synonym or archaic form

#### Scenario: Glossary and copy decks are documented
- **WHEN** a contributor opens `hebrew-copy.md` or `docs/hebrew-glossary.md`
- **THEN** both list the normative terminology, forbidden archaic terms, interface copy, references, and translated trails

#### Scenario: Every copy key has both locales
- **WHEN** a localization test compares the English and Hebrew dictionaries
- **THEN** every key exists in both, no Hebrew value is empty, and no Hebrew chrome value is an untranslated English sentence

#### Scenario: Copy dictionaries and rendered Hebrew UI are clean
- **WHEN** tests scan every Hebrew copy string and Playwright renders Hebrew explorer, trails, menus, connection lists, and error states
- **THEN** none contains a forbidden archaic term as a whole word

#### Scenario: Regression is caught
- **WHEN** a contributor adds `גדר` as the Hebrew label for definition
- **THEN** the terminology test fails and identifies the key and forbidden term

#### Scenario: Corpus and source fields are unchanged
- **WHEN** the localization work is built and tested
- **THEN** `corpus/ethics-elwes.txt`, generated English statements, sections, and citation spans match the pre-change baseline, and no Hebrew source-text field is rendered

#### Scenario: Source language is disclosed in both modes
- **WHEN** the reading panel renders in Hebrew or English mode
- **THEN** it shows a notice that the source text is the English Elwes 1883 translation, with attribution retained in `THIRD_PARTY_NOTICES.md` and the README

#### Scenario: No automated translation at runtime
- **WHEN** the production bundle and network requests are inspected
- **THEN** there is no translation API, third-party translation script, or runtime request, and joined source segments equal the corpus English text exactly
