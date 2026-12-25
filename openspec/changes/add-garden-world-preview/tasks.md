# Tasks

## 1. Immersive 3D garden world board

- [x] 1.1 Create `design/ui-previews/garden-world.html`, `garden-world.css`, and `garden-world.js` as a full-viewport world using `data/preview-data.js` and local fonts; verify Playwright load at 1440×950 with real `I-P2` data, stage size, layer presence, no console errors, and no external requests.
- [x] 1.2 Promote `garden-world.html` in `design/ui-previews/index.html` cards, notes, and live frame (with the Hebrew link), keeping Reader links and the old flat sketch as history only.
- [x] 1.3 Implement deterministic waypoints and SVG proof and sequence routes for the real neighborhood with RTL-ready roles, type dots/labels, Part ribbons, trace-on-hover/focus, selection, depth one/two, and Part filters; verify geometry, edge attributes, tracing, selection, depth, and filters in Playwright.
- [x] 1.4 Implement camera behavior: Climb view / Ridge map toggle, pointer-drag pan, wheel/button zoom, Fit world, Reset view, and focus-centered readable phone startup at 390×844; verify with Playwright at desktop and phone, including no waypoint overlap and all waypoints inside the stage after Fit.

## 2. World reading folio and game-board movement

- [x] 2.1 Implement the paper reading folio with localized header, source notice, Elwes sections in `lang="en" dir="ltr"` blocks, clickable citations, and connection groups with entries, filtered markers, and evidence labels; verify `I-P2` source and connection counts plus citation/connection navigation.
- [x] 2.2 Implement Back / Level up / Forward history, the recent path strip, and the Level up prerequisite menu with keyboard/Escape focus behavior; verify navigation, disabled states, menu choice, and path updates.
- [x] 2.3 Implement the Trailhead card, Other trails disclosure, six-step How to move guide, You are here token, active trail card, numbered stepping-stone trail path, and Next/Previous/Explore freely completion; verify all four trails' data, token focus, and desktop behavior.
- [x] 2.4 Add the phone World/Text tablist with `data-mobile-pane`, automatic Text on waypoint selection, and state-preserving return to World; verify at 390×844.

## 3. Bilingual RTL world and living-motion guardrails

- [x] 3.1 Implement the English/Hebrew dictionaries from `world-copy.md`, live header switch, `?lang=he` and `?node=` loading with `replaceState`, and full state preservation across language changes and node focus; verify focus, depth, hidden Part, camera, trail, and path kept across switches, plus Hebrew URL RTL load.
- [x] 3.2 Implement Hebrew RTL shell and mirrored climbing geometry, localized references/types/controls, isolated English snippets, and bundled Hebrew fonts via local `@font-face`; verify `I-P11` lower-right/higher-left order, arrows, menu/path/trail mirroring, exact Hebrew labels, LTR source blocks, local fonts, and forbidden-term absence.
- [x] 3.3 Implement ambient world life (desktop and lighter phone counts) with `data-motion` running/paused/static, hidden-tab and Text-pane pause, reduced-motion static state with the motion note, and no animation dependence; verify paused/static/running states, particle density, and 360/390 overflow in English and Hebrew.
- [x] 3.4 Keep `tests/garden-world.test.mjs` static checks (files, local assets, gallery promotion, copy-deck parity, forbidden Hebrew terms) and `e2e/garden-world.spec.ts` covering every scenario; run `npm test` and `npm run test:e2e` green (55 Node tests, 103 Playwright tests).

## 4. Realistic alpine climbing world

- [x] 4.1 Replace the floating-island scenery with the local CC0 alpine plate `./assets/alpine-ascent.jpg` inside `[data-world-backdrop]`, add `[data-world-mountain]` atmosphere layers, and remove the floating lawn/cliff elements; update the gallery hero, Garden cards, notes, README preview paragraph, and third-party credit to the alpine climbing direction.
- [x] 4.2 Replace statement text-box tiles with compact cairn/standing-stone waypoints carrying a type gem, Part ribbon, ref plaque, type label, and You are here token, with no statement paragraph or card face on the board; keep rich accessible names and update the English and Hebrew copy from `world-copy.md` (Trailhead, Climb view, Ridge map, Proof rope, waypoint roles, guide steps).
- [x] 4.3 Implement the climbing geometry (lower prerequisites, higher dependents, RTL horizontal mirror) and climbing-rope proof routes with stepping-stone sequences over the mountain; keep edge direction/tracing, focus, selection, depth, Part filters, pan, zoom, Fit, and Reset working.
- [x] 4.4 Implement Climb view and Ridge map camera projection over the photo plus phone portrait cropping and focus-centered startup; update `e2e/garden-world.spec.ts` and `tests/garden-world.test.mjs` to the mountain hooks, compact waypoints, vertical climb order, rope routes, local plate, and preserved reading/trail/language/motion coverage; run the full suite green.

## 5. Preview review follow-up

- [ ] 5.1 Review desktop and phone screenshots in English and Hebrew, confirm the preview genuinely reads as a realistic alpine climbing world with compact waypoints rather than text boxes, get user approval, then rewrite the production `add-garden-learning-game` specification to match.
