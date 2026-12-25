## Purpose

Lets readers switch the entire explorer between English and Hebrew, share the active language in a link, keep their place while the interface changes language, and read every control and study aid in modern Hebrew.

## ADDED Requirements

### Requirement: Language switch, locale state, and preserved view

A visible header switch SHALL offer English and עברית at every width. Resolution MUST prefer valid `lang=en|he`, then saved `ethica.lang`, then a Hebrew browser locale (`he`/`iw`), otherwise English; canonical URLs MUST always include `lang`. Switching SHALL replace the current entry, save the preference, update `html lang`/`dir`, title, and description, and preserve focus, depth, trail, filters, path, query, tab, and viewport. Back/Forward MUST restore each entry's locale and view.

#### Scenario: Switching from English to Hebrew
- **WHEN** an English reader chooses עברית
- **THEN** the interface switches to Hebrew without a reload, the URL contains `lang=he`, `html lang` is `he`, `dir` is `rtl`, and `ethica.lang` stores `he`

#### Scenario: URL overrides the saved preference
- **WHEN** the saved preference is English and the reader opens `?lang=he`
- **THEN** Hebrew is shown, the preference becomes Hebrew, and the canonical URL keeps `lang=he`

#### Scenario: Invalid language falls through
- **WHEN** the URL contains `lang=fr` and no valid preference is saved
- **THEN** the invalid value is ignored, browser language decides, and the canonical URL replaces it with `lang=en` or `lang=he`

#### Scenario: Hebrew browser fallback
- **WHEN** no language parameter or saved preference exists and the browser reports `he-IL` or legacy `iw`
- **THEN** the explorer opens in Hebrew; for other browser languages it opens in English

#### Scenario: Shared link and reload restore Hebrew
- **WHEN** the reader opens and reloads `?lang=he&node=II-P7&depth=2`
- **THEN** Hebrew, right-to-left direction, `II-P7`, and depth two are restored and every parameter stays in the canonical URL

#### Scenario: Switching back to English
- **WHEN** the Hebrew reader chooses English
- **THEN** direction becomes `ltr`, English copy and metadata return, `lang=en` replaces `lang=he`, and the preference becomes English

#### Scenario: Storage is unavailable
- **WHEN** `localStorage` throws on read or write
- **THEN** switching still works for the current page and the URL still carries the chosen language

#### Scenario: Study state survives a language switch
- **WHEN** a reader at `II-P7` has depth two, an active trail step, hidden Part IV, path stops, and a search query, then switches language
- **THEN** focus, depth, trail step, hidden Parts, path, query, and current mobile tab stay unchanged and the history length does not grow

#### Scenario: Search query and results survive switching
- **WHEN** the reader types `God` in English mode and switches to Hebrew
- **THEN** the query stays `God`, results stay open with Hebrew reference and type labels, English snippets stay left-to-right, and switching back restores English labels

#### Scenario: Back and Forward restore the language of each entry
- **WHEN** the reader visits `I-P11` and `I-P7` in English, switches to Hebrew on `I-P7`, visits `I-P6`, and presses Back twice
- **THEN** the first Back returns to a Hebrew `I-P7` and the second Back returns to the English `I-P11` entry

### Requirement: Complete localized interface and study aids

English and Hebrew SHALL each provide complete copy for all chrome and study aids: header, switch, tabs, filters, search, graph controls, legends, badges, empty states, navigation, path chips, connection lists, loading/error, notices, title, and description. The four trails MUST use the approved Hebrew titles, purposes, prompts, progress, controls, and path labels in `hebrew-copy.md`. Hebrew mode MUST NOT show English chrome beyond source text, snippet titles, and native language names.

#### Scenario: Hebrew chrome is complete
- **WHEN** Hebrew mode loads at `I-P11`
- **THEN** tabs, filters, search, depth, zoom, legend, in-focus badge, recent path, Back, Level up, Forward, and reading-panel labels show Hebrew copy with no English chrome labels left visible

#### Scenario: Hebrew trails match the copy deck
- **WHEN** a Hebrew reader starts each of the four trails and visits every stop
- **THEN** each title, purpose, and prompt matches `hebrew-copy.md`, prompts render right-to-left, progress reads `שלב N מתוך M`, and completion reads `המסלול הושלם.`

#### Scenario: Hebrew trail controls and path relations
- **WHEN** the Hebrew reader uses Next, Previous, completes the trail, and chooses Explore freely
- **THEN** the controls read `הבא`, `הקודם`, and `חקור בחופשיות`, and path chips show `התחלה`, `דרך הוכחה`, `דרך רצף`, `דרך הערה`, `דרך שלב במסלול`, or `דרך דילוג` with Hebrew references

#### Scenario: Empty, plural, and notice copy are Hebrew
- **WHEN** items have no proof prerequisites, dependents, note mentions, or hidden filtered connections, or the URL names an unknown item
- **THEN** the corresponding Hebrew empty, singular/plural, or notice copy appears with a localized fallback reference

#### Scenario: Document metadata changes with locale
- **WHEN** the reader switches language
- **THEN** the document title and meta description switch to that locale's copy and the document language and direction update

#### Scenario: Language switch fits on a phone
- **WHEN** the viewport is 360 pixels wide
- **THEN** both language options are visible, keyboard operable, and cause no horizontal page overflow

#### Scenario: Loading and error copy are Hebrew
- **WHEN** Hebrew mode is loading or the dataset request fails
- **THEN** the loading status, error message, and Retry button are shown in Hebrew
