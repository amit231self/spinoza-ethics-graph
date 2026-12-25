# Tasks

## 1. Immersive 3D garden world board

- [ ] 1.1 Create `design/ui-previews/garden-world.html`, `garden-world.css`, and `garden-world.js` as a full-viewport golden-hour floating-island world using `data/preview-data.js` and local fonts; build the sky, sun, clouds, peaks, island cliff, waterfall/pond, flora, stone terraces, paths, tiles, ambient, and HUD layers; verify Playwright load at 1440×950 with real `I-P2` data, stage size, layer presence, no console errors, and no external requests.
- [ ] 1.2 Promote `garden-world.html` in `design/ui-previews/index.html` cards, notes, and live frame (with the Hebrew link), keeping Reader links and the old flat sketch as history only.
- [ ] 1.3 Implement deterministic standing-stone tiles and SVG proof stems/sequence stones for the real neighborhood with RTL-ready roles, type dots/labels, Part stripes, trace-on-hover/focus, selection, depth one/two, and Part filters; verify geometry, edge attributes, tracing, selection, depth, and filters in Playwright.
- [ ] 1.4 Implement camera behavior: garden tilt/overhead toggle, pointer-drag pan, wheel/button zoom, Fit world, Reset view, and focus-centered readable phone startup at 390×844; verify with Playwright at desktop and phone, including no tile overlap and all stones inside the stage after Fit.

## 2. World reading folio and game-board movement

- [ ] 2.1 Implement the paper reading folio with localized header, source notice, Elwes sections in `lang="en" dir="ltr"` blocks, clickable citations, and connection groups with entries, filtered markers, and evidence labels; verify `I-P2` source and connection counts plus citation/connection navigation.
- [ ] 2.2 Implement Back / Level up / Forward history, the recent path strip, and the Level up prerequisite menu with keyboard/Escape focus behavior; verify navigation, disabled states, menu choice, and path updates.
- [ ] 2.3 Implement the Garden entrance card, Other trails disclosure, six-step How to move guide, You are here token, active trail card, numbered stepping-stone trail path, and Next/Previous/Explore freely completion; verify all four trails' data, token focus, and desktop behavior.
- [ ] 2.4 Add the phone World/Text tablist with `data-mobile-pane`, automatic Text on stone selection, and state-preserving return to World; verify at 390×844.

## 3. Bilingual RTL world and living-motion guardrails

- [ ] 3.1 Implement the English/Hebrew dictionaries from `world-copy.md`, live header switch, `?lang=he` and `?node=` loading with `replaceState`, and full state preservation across language changes and node focus; verify scenario with focus, depth, hidden Part, camera, trail, and path kept, plus Hebrew URL RTL load.
- [ ] 3.2 Implement Hebrew RTL shell and mirrored board geometry, localized references/types/controls, isolated English snippets, and bundled Hebrew fonts via local `@font-face`; verify board right/left order for `I-P11`, arrows, tab/menu/path mirroring, exact Hebrew labels, LTR source blocks, local fonts, and forbidden-term absence.
- [ ] 3.3 Implement ambient world life (desktop and lighter phone counts) with `data-motion` running/paused/static, hidden-tab and Text-pane pause, reduced-motion static state with the motion note, and no animation dependence; verify paused/static/running states, font/particle density, and 360/390 overflow in English and Hebrew.
- [ ] 3.4 Add `tests/garden-world.test.mjs` static checks (files, local assets, gallery promotion, forbidden Hebrew terms) and keep `e2e/garden-world.spec.ts` covering every scenario; run `npm test` and `npm run test:e2e` against the check container to confirm existing suites stay green.

## 4. Preview review follow-up

- [ ] 4.1 Review desktop and phone screenshots in English and Hebrew, confirm the preview genuinely reads as a 3D board-game world, and present it for approval before rewriting the production `add-garden-learning-game` specification.
