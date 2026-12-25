## Why

Ethica currently serves only English readers. Hebrew readers should be able to use the whole explorer — navigation, controls, study aids, and guided trails — in modern Hebrew, without archaic translation language and without losing their place or sharing an ambiguous link. Spinoza's text is currently the public-domain Elwes English translation, so this change localizes the interface and study aids while keeping the source text intact and clearly labelled in English.

## What Changes

- Add a visible **English / עברית** switch in the header on desktop and phone.
- Add canonical `lang=en|he` URL state, saved preference, browser-language fallback, and language-aware Back/Forward history.
- Translate all application chrome and study aids into modern Hebrew: header, tabs, filters, search, graph controls and hints, node badges, empty states, Back / Level up / Forward controls, path chips, trails (titles, purposes, and all prompts), reading-panel labels, connection lists, loading, errors, notices, title, and description.
- Add right-to-left layout and mirror the proof graph in Hebrew: prerequisites on the right, dependents on the left, arrows still flowing prerequisite → dependent.
- Add bundled Hebrew sans and serif fonts, keep English source text isolated as `lang="en" dir="ltr"`, and show a Hebrew notice that the source is the English Elwes translation (1883).
- Localize references and search: Hebrew reference codes, Hebrew Part letters, Hebrew type searches, and Hebrew reference queries, while canonical IDs and English queries keep working.
- Establish a normative modern Hebrew glossary and copy deck in `hebrew-copy.md`, with automated checks against archaic terms.
- Do **not** translate Spinoza's source statements, proofs, corollaries, notes, or footnotes in this change. A full Hebrew source translation requires a separate reviewed translation and licensing change.

## Capabilities

### New Capabilities

- `localization`: language switching, preference and URL resolution, state-preserving locale changes, localized metadata, and complete interface and study-aid copy.
- `hebrew-presentation`: right-to-left shell, mirrored proof graph, Hebrew typography, bidirectional source-text isolation, and localized references and search.
- `hebrew-terminology`: normative modern Hebrew glossary, forbidden archaic vocabulary, and the English-source preservation policy.

### Modified Capabilities

- `graph-exploration`: Focus neighborhood graph — allow RTL mirroring of prerequisite and dependent columns while preserving proof direction.
- `navigation`: URL-backed state, history, and path strip — add locale to URL state and restore language across reloads and history traversal.

## Impact

- Affected code: `src/App.tsx`, graph layout and canvas, reading panel, source renderer, search, path strip, node navigation, trail bar, styles, and new localization/reference modules.
- New assets: bundled Hebrew font files and their OFL notices; localized trail copy and UI dictionaries.
- Data: the Elwes corpus and canonical node IDs remain unchanged; no backend, API, database, or runtime third-party service is added.
- Compatibility: existing English links continue to resolve; canonical URLs gain `lang=en|he`; existing tests and docs are updated for the locale parameter and the new Hebrew-switch behavior.
- Deployment: still a static Vite build on Cloudflare Workers Static Assets and the existing automatic deploy workflow.
