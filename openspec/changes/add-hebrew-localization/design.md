## Context

See `proposal.md` for why this change exists and `specs/` for the behavioral contract. Ethica is a static React + TypeScript app with a committed English corpus built from the Elwes 1883 translation. All interface copy is currently embedded in English in components. The graph lays out prerequisites on the left and dependents on the right, and most styles use physical left/right properties. This change adds a Hebrew locale without altering Spinoza's English source text or canonical node IDs.

## Goals / Non-Goals

**Goals:**

- One complete, reviewed modern Hebrew copy set for all application chrome and study aids, governed by `hebrew-copy.md`.
- Deterministic locale selection, canonical `lang` URL state, persistence, and language-aware history.
- Proper RTL layout, mirrored proof graph, bundled Hebrew fonts, and bidi-safe mixed English/Hebrew content.
- Hebrew references, Part letters, type terms, and search queries while preserving English references and source search.
- No regression in English mode, mobile behavior, accessibility, or automatic Cloudflare deployment.

**Non-Goals:**

- Translating Spinoza's statements, proofs, corollaries, notes, or footnotes into Hebrew. That requires a separate translation and licensing change.
- Using or reproducing Yirmiyahu Yovel's 2003 Hebrew translation or any other copyrighted translation.
- Adding a server, an i18n framework, or runtime translation services.
- Localizing URL path prefixes such as `/he/`; the site keeps query-parameter routing (`?lang=he`).

## Decisions

| Area | Decision | Alternative considered and why not |
| --- | --- | --- |
| i18n mechanism | Small typed dictionary modules in `src/i18n/` with `en.ts`, `he.ts`, and typed message keys; no external library | `react-i18next` adds runtime and configuration for two locales and a handful of interpolations |
| Locale type | `Locale = "en" | "he"`; English is `ltr`, Hebrew is `rtl` | Reading direction from CSS alone would not update document semantics or metadata |
| URL contract | Canonical query includes `lang=en` or `lang=he` alongside existing `node`, `depth`, `trail`, `step`, `trailComplete`, and `hide` | Path prefixes add Cloudflare routing and deep-link complexity; omitting `lang` for English makes shared links ambiguous |
| Resolution | `lang` query → saved `ethica.lang` → browser language (`he`/`iw`) → `en`; save the resolved language when chosen or set by a shared link | Always forcing English ignores browser preference; always trusting browser preference breaks shared English links |
| State on switch | Switch language in place with `replaceState`; preserve focus, depth, trail, filters, path, query, tab, and viewport; popstate restores the entry's locale | Reloading loses in-memory path/viewport; pushing history makes Back unexpectedly undo language |
| Copy source | `hebrew-copy.md` is normative during the change; runtime copy lives in typed dictionaries and `src/data/trails.he.json`; implementation copies the glossary to `docs/hebrew-glossary.md` for permanent reference | Keeping copy only in JSX makes terminology review and forbidden-word tests impossible |
| RTL graph | Mirror the graph horizontally in Hebrew: prerequisites on the right, dependents on the left; arrow geometry still flows prerequisite → dependent | Keeping LTR graph geometry in RTL UI fights reading direction and arrow flow |
| Source text | Keep Elwes English unchanged; English body blocks get `lang="en" dir="ltr"`; Hebrew section headings and a visible Hebrew source notice surround them | Machine-translating the corpus would alter the scholarly source and raise accuracy/licensing problems |
| Fonts | Bundle Hebrew sans (`Heebo`) for UI and Hebrew serif (`Frank Ruhl Libre`) for headings and prompts as local woff2 files with OFL notices; keep Manrope/JetBrains Mono and the English serif stack | Relying on system Hebrew fonts renders inconsistently across macOS, Linux, and mobile; remote Google Fonts would add third-party requests |
| Search | Extend reference parsing and type aliases with Hebrew terms, Part letters, and Arabic numerals; keep English normalization and full-text English source search | A separate Hebrew search index would duplicate logic and still need to search English source text |
| Node types | Six new `--type-*` tokens, separate from the five Part colors; dots and localized labels everywhere | Recoloring the whole card or replacing the Part stripe would lose the Part cue; color alone would hurt accessibility |
| Orientation | Compact Start here card with a featured trail plus Other trails disclosure, and an inline How to move disclosure | Keeping the four-card trail grid pushes the graph down; a modal tour adds focus traps and hides the page |
| Natural board | Out of scope for this change; follow-up OpenSpec change for the Garden of Reasons mode | A full illustrated animated board would delay localization and risk readability and phone performance |

## Architecture

### Locale state and copy

- `src/lib/locale.ts`: pure helpers `resolveLocale(url, stored, browserLanguages)`, `isLocale`, `directionFor`, and `htmlLangFor`. `he` and legacy `iw` browser codes resolve to Hebrew; invalid stored or URL values are ignored.
- `ExplorerView` in `src/lib/types.ts` gains `locale: Locale` (or equivalent state kept alongside the view). `serializeView` always writes `lang`; `parseView` resolves locale and reports any invalid-request state needed for canonicalization.
- `src/i18n/en.ts` and `src/i18n/he.ts`: typed `Messages` object covering every key in `hebrew-copy.md`. `src/i18n/index.ts` exposes `getMessages(locale)`, `format(template, values)`, and reference/label helpers. Interpolation uses simple `{name}` placeholders; no HTML injection.
- `src/components/LanguageSwitch.tsx`: two-button segmented control in the masthead. Buttons show `English` and `עברית`, each with its own `lang` and accessible pressed state; the group label is localized (`Language` / `שפה`). At narrow widths the masthead wraps without horizontal overflow.
- On locale change or initial resolution: update `document.documentElement.lang` and `dir`, `document.title`, and meta description; store `locale` in `localStorage` under `ethica.lang` inside try/catch; keep focus on the language control; do not move the focused passage or open a new history entry.
- `App.tsx` owns locale alongside the existing view/navigation state. `writeView` continues to carry the history index/max state; language switches call `replaceState` with the new `lang`. `popstate` parses the restored URL including `lang`, updates the locale and document attributes so Back/Forward restore the entry's language, and otherwise preserves current in-memory path behavior.
- Existing copy strings are replaced with dictionary lookups. Templates cover counts and plural forms (`one`/`many` for hidden connections and trail progress), and all `aria-label`, `title`, placeholder, live-region, and document metadata strings use the same dictionaries.

### Hebrew copy and terminology

- `hebrew-copy.md` defines Parts, type names, groups, section headings, reference notation, interface copy, connection copy, and all four trail translations. The implementation copies the normative tables into `docs/hebrew-glossary.md` and links it from the README.
- `src/data/trails.he.json` mirrors `trails.json` by trail `id`, `title`, `purpose`, and stop `nodeId` with Hebrew `prompt` text. A Node test validates identical ids/stop order and asserts that each Hebrew value equals a committed copy fixture derived from the normative copy deck.
- `scripts`/`tests` add `tests/localization.test.mjs` (pure `.mjs` imports of the i18n data if exported as JSON/JS, or Playwright for rendered strings) covering: all message keys exist in both locales, no empty Hebrew value, reference formatter outputs, locale resolution, Hebrew query normalization, forbidden lexicon scan over every Hebrew string, and trail copy parity.
- Forbidden lexicon: `גדר`, `משפט` as a proposition label, `באור`, `עיון`, `הפעליות`, `הפעלות`, `משיג`, and `מקרה` as a mode label. The test scans whole-word Hebrew terms in runtime Hebrew copy and rendered Hebrew UI; the doc's „Avoid” column is not runtime copy.

### References, labels, and search

- `src/lib/references.ts` (or `src/i18n/references.ts`) provides `formatItemRef(item, locale)`, `formatPrintedLabel(item, locale)`, `formatType(item, locale)`, `formatSectionHeading(kind, locale)`, and `formatGroup(group, locale)`.
- English mode keeps the current refs (`I P11`, `II-A6` display behavior) and labels. Hebrew mode builds `א׳ · טענה 11` from Part letter, type term, and printed Roman number converted to Arabic numerals. For repeated Part II printed labels, the localized group is appended in parentheses, for example `ב׳ · אקסיומה 1 (תנועה ומנוחה)`; canonical IDs and URLs stay `II-A6`.
- Canonical data IDs, edge keys, current search ranking, and data indexes are unchanged. English labels for search aliases remain accepted.
- `src/lib/search.ts` adds Hebrew type and Part aliases (`טענה`, `הגדרה`, `אקסיומה`, `פוסטולט`, `למה`, `הגדרת רגש`, `חלק א`…`חלק ה`, `א׳`…`ה׳`) and natural-language reference patterns (`חלק א טענה 11`, `א׳ טענה 11`, `א טענה 11`, `טענה 11`). Hebrew type queries filter results to that type, matching current type-query behavior. Search snippets remain English source text; result metadata uses localized reference and type labels.
- Search normalization should ignore niqqud and common quote/geresh variants (׳/'), normalize final letters only where needed for matching while preserving original query text in the input.

### RTL layout, graph mirroring, and typography

- `layoutNeighborhood` accepts a direction (default `ltr`) or a mirror flag. Logical columns are computed as today; output screen `x` coordinates are mirrored for RTL so prerequisites (negative logical columns) have larger `x` than the focus and dependents have smaller `x`.
- `edgePath` uses actual screen geometry: choose the card edge facing the target and bend same-column arcs toward the outside of the mirrored column. Arrow markers remain oriented from source to target. Fit/reset/keyboard reveal operate on mirrored bounds unchanged.
- CSS audit: replace physical `left`/`right` spacing, borders, and alignment where possible with logical properties (`inset-inline-*`, `margin-inline-*`, `padding-inline-*`, `border-inline-*`, `text-align: start/end`). Add `:lang(he)` / `html[lang="he"]` stacks for Hebrew UI and headings. Node cards keep the Part accent on the inline-start edge (right in Hebrew), ref labels align to inline-start, and English previews are LTR blocks inside the card.
- Horizontal icons: `.node-nav` Back/Forward arrows mirror with CSS in RTL (`transform: scaleX(-1)`); Level up's upward arrow does not mirror. Mobile tabs and search dropdown positions use logical order; `.node-nav__menu` anchors at `inset-inline-start: 0`. The `.path-strip ol` scroll direction follows document direction.
- Fonts: commit Heebo (variable or static woff2) and Frank Ruhl Libre (static weights needed, e.g. 600/700) under `src/assets/fonts/` or `public/fonts/`, with `@font-face` declarations in `src/styles/fonts.css`. Record OFL licenses in `THIRD_PARTY_NOTICES.md`. English source blocks explicitly use the existing English serif stack so Hebrew font rules do not apply to them.

### Bidi-safe content

- Add a `SourceText` wrapper: the Hebrew/English notice sits outside the English flow. Each source body paragraph (statement, proof, corollary, note, explanation, footnote) is a block with `lang="en" dir="ltr"` and `text-align: left`; section headings (`h3`) use the active locale and inherit the reading panel's direction. Citation buttons keep their source token text plus a localized accessible name for the target.
- Node cards: ref and badges inherit locale direction; the English statement preview gets `lang="en" dir="ltr"`. Path chips, Level up prerequisite items, search result snippets, and unknown-reference quotes wrap any corpus-provided English text in `lang="en" dir="ltr"` or `<bdi>` so punctuation and references do not reorder.
- Trail prompts and purposes are Hebrew and RTL; they reference localized item labels such as `טענה 7`, not English `Proposition VII`.
- Document `html[lang="he"]` sets `dir="rtl"`; English sets `lang="en" dir="ltr"`. Component tests verify `lang` and `dir` on source blocks and snippets.

### Node typology

- Tokens in `src/styles/tokens.css` (or the existing token sheet): `--type-proposition: #2f5f8a`, `--type-definition: #2f6e55`, `--type-axiom: #674b93`, `--type-postulate: #9c4b18`, `--type-lemma: #76621f`, `--type-emotion: #9e3e61`. All six pass at least 4.5:1 contrast on the paper surface and pair with text labels; Part colors remain unchanged.
- `src/i18n/` exposes `typeLabel(type, locale)` with English `Proposition`, `Definition`, `Axiom`, `Postulate`, `Lemma`, `Emotion definition` and Hebrew `טענה`, `הגדרה`, `אקסיומה`, `פוסטולט`, `למה`, `הגדרת רגש`. A shared `TypeDot`/`TypeChip` presentational helper renders a colored dot plus localized label (or just a dot where the adjacent visible ref already contains the type term in Hebrew, with the label still in the accessible name).
- Surfaces:
  - `GraphNode`: a small type-colored dot before the reference on every card; ordinary cards show the localized type label on the top row in place of a status badge, while the focused card keeps `In focus` and the previous card keeps `Previous`. The card keeps the Part-colored inline-start border. Accessible labels include the localized type.
  - Legend: split into `Item types` (six dots + labels) and `Link types` (Proof solid, Sequence dashed). On narrow widths it wraps without overflow.
  - `DetailPanel` header type chip, search-result metadata, `PathStrip` chips, `NodeNav` prerequisite items, and `ConnectionLists` entries show the type dot or type label for their item. All accessible names include the localized type.
- CSS: `.type-dot` is a 7px inline-block circle using `--type-color`; `.graph-node__type`, `.reading-pane__type`, `.search-box__type`, and menu/connection labels use `--type-color` text on paper or a dot beside ink text. A node's DOM `data-type` attribute lets Playwright compare computed dot colors across locales. A Node test checks the six token hex values against the paper color for 4.5:1 contrast.

### Orientation: Start here and How to move

- Replace the four-card `TrailBar` chooser state with an orientation header component (e.g. `StartHere` + `HowToMove`) while keeping the active-trail session state in `TrailBar` (or a refactored `TrailSession`).
  - No active trail: render the Start here card. Kicker `Start here`/`מתחילים כאן`, the featured trail (first valid trail, The Geometrical Method) title and purpose from the active locale, a primary `Start the trail` button (aria-label `Start {title}` / `התחל את {title}`), a secondary `Other trails` disclosure with the other three trail buttons (title + purpose), and the hint `Pick a trail to begin, or click any card in the graph.` A compact `How to move` disclosure sits in the same orientation region.
  - Active trail: the existing session bar renders title, progress, prompt/status, Previous/Next or Explore freely, without the Start here card. On completion/Explore freely or leaving the trail, the Start here card returns because `activeTrail` is null or completed handling resets naturally. The `Other trails` expansion resets when a trail starts.
  - The orientation region is compact: one featured trail row instead of a four-card grid, so the graph viewport is visible in the first 1280×800 and 390×844 viewport. Keep paddings small and allow wrapping; no fixed height.
- `How to move` is a native button with `aria-expanded` and `aria-controls` toggling an inline region (`role="region"`, labelled by the trigger/heading) containing an ordered list of the five localized steps from `hebrew-copy.md`. It starts collapsed; Enter/Space toggles; Escape closes and returns focus to the trigger; no outside-click JS is needed because it is an inline disclosure. The trigger stays visible in both collapsed and expanded states. When a trail is active, the How to move trigger and region remain available above the trail session or immediately after it.
- Keyboard focus behavior: starting a trail continues to focus the trail heading/Next as today; opening/closing Other trails or How to move keeps focus on the triggering button. Trails are still all reachable: the featured trail via Start the trail, the other three via Other trails. Update trail tests to open the disclosure when selecting a non-featured trail and to select the featured one through Start the trail.

### Testing and delivery

- Node tests (`tests/localization.test.mjs`, `tests/search.test.mjs`, `tests/graph.test.mjs`, `tests/url-state.test.mjs`): locale resolution precedence, URL round-trip with `lang`, locale-preserving popstate, reference formatting (including Part II repeated axioms), Hebrew reference and type queries, forbidden lexicon scan, dictionary completeness, trail copy parity, mirrored graph geometry and arrow direction, six type-token contrast values, and type-label localization.
- Playwright (`e2e/localization.spec.ts`, `e2e/orientation.spec.ts`, plus updates to existing specs for `lang=en` URLs): visible switch at desktop and 360/390 widths; first-load URL and storage precedence; browser fallback; persistence; in-place switch preserving node/depth/trail/filters/path/search/tab and history length; Back/Forward restoring locale; complete Hebrew chrome across panels and error/loading states; Hebrew trail flow; Hebrew search; RTL graph geometry; LTR English source blocks and notice; mixed snippet bidi attributes; no horizontal overflow; reduced-motion and focus behavior.
- Orientation and typology Playwright tests: Start here card at 1280×800 and 390×844, first graph card or viewport visible in first view, Other trails disclosure, featured/other trail start and restore after Explore freely or manual navigation, five-step How to move disclosure with Escape/focus return in both languages, six type dots with distinct computed colors, legend labels, focused-card type chip, search/path/menu/connection type markers, Part stripe unchanged, and all Hebrew copy matching the deck.
- Update existing tests that assert exact canonical URLs to include `lang=en` where applicable, and adapt helpers that assume English labels. Keep English behavior verified by the full existing suite.
- Review screenshots at 1440px desktop and 390px phone in both locales, including Hebrew graph, Level up menu, path chips, trail session, and reading panel.
- No data migration. Build remains `npm run build` with prebuild corpus generation; Cloudflare workflow deploys after CI passes. README, `docs/hebrew-glossary.md`, and `THIRD_PARTY_NOTICES.md` are updated in the same change.

## Risks / Trade-offs

- **Hebrew terminology can drift or feel translated** → `hebrew-copy.md` is normative, tests forbid the archaic lexicon and missing keys, and trail/UI copy is reviewed as a single deck before merge.
- **Bidi bugs in mixed Hebrew/English content** → isolate every English source block and snippet with `lang="en" dir="ltr"`/`bdi`, verify with Playwright computed direction and screenshots, and avoid raw interpolation of user/source text inside RTL sentences.
- **Adding `lang=en` to canonical URLs touches many tests and links** → existing unparameterized links still resolve; update helpers centrally and add explicit resolution/canonicalization tests. Shared links become deterministic.
- **RTL graph mirroring may break fit/keyboard reveal** → mirror only x coordinates in layout, compute edge paths from screen geometry, and test fit/reset/cycle/tracing in both directions.
- **Fonts add bundle weight** → bundle only the Hebrew weights used (sans variable if compact, serif 600/700) and verify no third-party runtime requests; keep existing Latin fonts.
- **Source-text licensing/accuracy** → keep Elwes unchanged and visibly labelled; defer any Hebrew source translation to a separate change with its own reviewed source and license.
- **Mobile and keyboard focus regressions** → language switch uses `replaceState` and does not disturb focus; Playwright covers mobile tabs, keyboard activation, and reduced-motion after locale changes.
