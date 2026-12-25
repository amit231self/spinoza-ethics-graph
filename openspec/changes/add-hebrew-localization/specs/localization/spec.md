## Purpose

Lets readers switch the entire explorer between English and Hebrew, share the active language in a link, and keep their place while the interface changes language.

## ADDED Requirements

### Requirement: Language switch and locale resolution

A visible two-option language switch SHALL offer English and עברית in the header at every viewport width. Locale resolution MUST prefer a valid `lang=en|he` query parameter, then the saved `ethica.lang` preference, then a Hebrew browser language (`he` or `iw`), otherwise English. The canonical URL MUST always include `lang`, and switching language MUST replace the current history entry and save the preference.

#### Scenario: Switching from English to Hebrew
- **WHEN** an English reader chooses עברית
- **THEN** the interface switches to Hebrew without a reload, the URL contains `lang=he`, the document language is `he`, the direction is `rtl`, and `ethica.lang` stores `he`

#### Scenario: URL overrides the saved preference
- **WHEN** the saved preference is English and the reader opens a link with `lang=he`
- **THEN** Hebrew is shown, the preference is updated to Hebrew, and the canonical URL keeps `lang=he`

#### Scenario: Invalid language falls through
- **WHEN** the URL contains `lang=fr` and no valid preference is saved
- **THEN** the invalid value is ignored, browser language decides, and the canonical URL replaces it with `lang=en` or `lang=he`

#### Scenario: Hebrew browser fallback
- **WHEN** no language parameter or saved preference exists and the browser reports `he-IL` or legacy `iw`
- **THEN** the explorer opens in Hebrew; when the browser reports any other language it opens in English

#### Scenario: Shared link and reload restore Hebrew
- **WHEN** the reader opens and reloads `?lang=he&node=II-P7&depth=2`
- **THEN** Hebrew, `II-P7`, and depth two are restored and the canonical URL keeps every parameter

#### Scenario: Switching back to English
- **WHEN** the Hebrew reader chooses English
- **THEN** the direction becomes `ltr`, English copy and metadata return, `lang=en` replaces `lang=he` in the URL, and the saved preference becomes English

#### Scenario: Storage is unavailable
- **WHEN** `localStorage` throws on read or write
- **THEN** language switching still works for the current page and the URL still carries the chosen language

### Requirement: In-place switching preserves reading state

Changing language SHALL update the interface without reloading or losing the focused node, depth, active trail and step or completion, hidden Parts, search query, recent path entries, mobile pane, or graph viewport. Language switching MUST replace the current history entry; browser Back and Forward MUST restore the locale and state recorded in each entry. Switching language MUST NOT add a history entry or change the focused passage.

#### Scenario: Study state survives a language switch
- **WHEN** a reader has focus `II-P7`, depth two, trail `mind-and-body` at step two, Part IV hidden, several path stops, and a search query, then chooses עברית
- **THEN** the focus, depth, trail step, hidden Parts, path stops, search query, and current tab stay unchanged and the history length does not grow

#### Scenario: Search query and results survive switching
- **WHEN** the reader types `God` in English mode and switches to Hebrew
- **THEN** the query remains `God`, results remain open with Hebrew reference and type labels, and their English snippets stay left-to-right; switching back restores English labels

#### Scenario: Back and Forward restore the language of each entry
- **WHEN** the reader visits `I-P11` and then `I-P7` in English, switches to Hebrew on `I-P7`, visits `I-P6`, and presses Back twice
- **THEN** `I-P6` to `I-P7` stays Hebrew, and going Back to `I-P11` restores English and left-to-right layout

#### Scenario: Mobile pane survives switching
- **WHEN** a phone reader is on the Text tab or Graph tab and switches language
- **THEN** the same tab stays selected and the passage remains focused

### Requirement: Complete localized interface and study aids

English and Hebrew SHALL each provide complete copy for all application chrome and study aids: header, skip link, tabs, filters, search, graph controls, legend, hints, node badges, empty states, navigation controls and menus, path chips, trail titles, purposes, prompts and step controls, reading-panel labels, section headings, connection lists, loading, error, retry, notices, title, and description. Hebrew mode MUST NOT show untranslated English chrome.

#### Scenario: Hebrew chrome is complete
- **WHEN** Hebrew mode loads at `I-P11`
- **THEN** controls and labels such as tabs, filters, search, depth, zoom, legend, in-focus badge, recent path, Back, Level up, and Forward show Hebrew copy, and no English chrome labels remain visible

#### Scenario: Study aids are Hebrew
- **WHEN** a Hebrew reader starts the first guided trail, advances, goes back, and completes it
- **THEN** the trail title, purpose, prompts, step counter, Previous, Next, completion message, and Explore freely are Hebrew

#### Scenario: Document metadata changes with locale
- **WHEN** the reader switches language
- **THEN** the document title and meta description switch to that locale's copy and the document language and direction update

#### Scenario: Language switch fits on a phone
- **WHEN** the viewport is 360 pixels wide
- **THEN** both language options are visible, operable by keyboard, and cause no horizontal page overflow

#### Scenario: Loading and error copy are Hebrew
- **WHEN** Hebrew mode is loading or the dataset request fails
- **THEN** the loading status, error message, and Retry button are shown in Hebrew
