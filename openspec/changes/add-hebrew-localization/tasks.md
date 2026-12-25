# Tasks

## 1. Locale foundation and switching

- [ ] 1.1 Add `Locale` types, `src/lib/locale.ts` resolution helpers, and typed English/Hebrew message dictionaries covering every key in `hebrew-copy.md`; verify Node tests for query > saved preference > browser (`he`/`iw`) > English precedence, invalid values, and dictionary completeness.
- [ ] 1.2 Extend URL and history state with canonical `lang=en|he`, save `ethica.lang`, and make language switching replace the current entry without changing focus, depth, trail, filters, path, search query, tab, or graph viewport; verify Node URL/popstate tests and Playwright tests for preserved state, unchanged history length, and Back/Forward restoring each entry's locale.
- [ ] 1.3 Add the accessible `English / עברית` header switch, document `lang`/`dir`/title/meta updates, and storage-failure handling; verify Playwright tests at desktop, 390px, and 360px widths for keyboard use, visible state, no overflow, and preference persistence.

## 2. Modern Hebrew copy and terminology

- [ ] 2.1 Replace all English chrome and study-aid strings with dictionary lookups and add `src/data/trails.he.json` from the approved copy deck, including all four trail titles, purposes, and prompts; verify no untranslated English chrome remains in Hebrew mode and all trail copy matches the committed Hebrew copy fixture.
- [ ] 2.2 Add the forbidden-archaic-lexicon tests and copy-coverage tests over runtime Hebrew strings and rendered Hebrew views, and add `docs/hebrew-glossary.md` plus a README link; verify tests fail on a deliberately injected `גדר` label and pass on the committed copy.

## 3. RTL shell, typography, and bidi isolation

- [ ] 3.1 Bundle local Heebo and Frank Ruhl Libre font files with OFL notices, add Hebrew font stacks, and update `THIRD_PARTY_NOTICES.md`; verify computed font families and that all font requests use the site origin with no third-party request.
- [ ] 3.2 Convert shell, reading panel, graph cards, path strip, NodeNav, search, trail bar, and mobile-tab styles to logical properties with RTL overrides for horizontal icons and menus; verify Hebrew layouts at 1440px, 390px, and 360px with no horizontal overflow and mirrored tab/menu behavior.
- [ ] 3.3 Isolate English source blocks and snippets with `lang="en" dir="ltr"`/`bdi`, keep English section bodies left-to-right under Hebrew headings, add the English-source notice in both modes, and keep English source/corpus fields unchanged; verify Playwright computed direction and source-text equality tests.

## 4. Mirrored proof graph

- [ ] 4.1 Make `layoutNeighborhood` and `edgePath` direction-aware so Hebrew mode places prerequisites to the right and dependents to the left while arrows still flow prerequisite → dependent; verify Node tests for mirrored geometry, cycle copies, edge keys, and fit bounds.
- [ ] 4.2 Verify Hebrew graph behavior in Playwright for direct neighborhood, depth switching, edge tracing, Previous marker, pan, zoom, Fit graph, Reset view, and keyboard activation; verify `I-P7` sits right of `I-P11`, `I-P12` sits left, and every arrow keeps its direction.

## 5. Hebrew references, search, and study aids

- [ ] 5.1 Add localized reference, printed-label, type, group, and section-heading formatters, including Arabic numerals and group qualifiers for repeated Part II axioms; verify Node tests for `א׳ · טענה 11`, `א׳ · הגדרה 3`, `א׳ · אקסיומה 4`, `ב׳ · למה 1`, `ג׳ · הגדרת רגש 12`, `ג׳ · הגדרה כללית`, and `II-A6`/`II-A8` group labels.
- [ ] 5.2 Extend search normalization and ranking with Hebrew Part letters/names, item types, and reference forms while preserving English reference and source-text search; verify Node and Playwright tests for Hebrew references, type queries, English queries in Hebrew mode, localized result metadata, and LTR English snippets.
- [ ] 5.3 Apply localized copy to NodeNav, Level up menus, path chips, connection lists, trail progress/controls/completion, empty states, plural hidden-connection messages, and notices; verify Playwright scenarios for all four Hebrew trails, path relations, and empty/unknown-item copy.
- [ ] 5.4 Add the six `--type-*` tokens, localized type labels, and a shared type dot/chip; apply them to graph cards, the grouped item-type and link-type legend, reading-panel type chip, search results, path chips, Level up menu items, and connection entries while keeping Part stripes intact; verify distinct computed colors, at least 4.5:1 text contrast, visible labels, and accessible names in both locales.
- [ ] 5.5 Replace the four-card trails grid with the compact Start here card (featured trail, Start the trail, Other trails disclosure, hint) and add the five-step How to move disclosure; verify first-viewport visibility at 1280×800 and 390×844, all four trails reachable, active trail replaces and restores the card, Escape closes the guide and returns focus, and both locales match the copy deck.

## 6. Verification, documentation, and release

- [ ] 6.1 Run the full Node and Playwright suites in English and Hebrew modes, update existing URL expectations for `lang=en`, and review desktop and phone screenshots for both locales; verify all tests pass and no visual overlap, bidi reordering, or overflow remains.
- [ ] 6.2 Update the README for language selection, the Hebrew glossary, the English-source policy, locale URL behavior, and font attribution; verify the documented links and commands work.
- [ ] 6.3 Run the production build and Cloudflare deployment workflow and verify both `ethics-spinoza.231self.com/?lang=he` and `?lang=en` serve the new behavior with no runtime third-party requests.

## Workflow follow-up

- Archive this OpenSpec change after implementation and live verification.
- Open a separate change for a full Hebrew translation of Spinoza's source text only after a reviewed translation source and license are chosen.
- Open a separate change for the natural “Garden of Reasons” game-board visual mode after the EN/HE localization, node type colors, and orientation work ships.
