# Tasks

## 1. Garden mode switch and state

- [ ] 1.1 Add `GameMode` and `mode=garden` URL/storage resolution plus mode-preserving history behavior alongside the existing locale state; verify Node tests for Reader default, invalid values, preference fallback, canonical URL round-trip, and mode restoration on popstate.
- [ ] 1.2 Add the localized Reader/Garden `ModeSwitch` in the graph pane and Garden mode badge, with `replaceState` mode changes that preserve language, focus, depth, trail, Part filters, path, search query, history length, and current mobile tab; verify Playwright tests at desktop, 390px, and 360px in English and Hebrew.

## 2. Natural garden proof board

- [ ] 2.1 Implement deterministic garden geometry from the signed-distance columns: central hub, trunk/root prerequisite side, canopy dependent side, curved fanned rows, RTL mirroring, no-overlap spacing, and fit bounds; verify Node tests for determinism, `I-P11`/`II-P7` layout, cycle copies, RTL order, and no tile overlap at depths one and two.
- [ ] 2.2 Render Garden tiles and links: organic tile styling with Part stripes, type dots/labels, statuses, and focus You-are-here hook; solid proof stems and dotted/stepping-stone sequence links with visible direction, hover/focus tracing, and flow animation fallback; verify Playwright tests for geometry, arrow direction, edge kinds, tracing, depth, filters, pan, zoom, Fit, Reset, keyboard activation, and phone tile activation opening Text.

## 3. Living natural world and motion guardrails

- [ ] 3.1 Build `NaturalWorld` behind the graph layer in two intensities: a quiet Reader Field Journal layer (faint contours, soft branches, few particles, no game tokens) and a fuller Garden layer (meadow, stream, plants, richer ambient life); keep both `aria-hidden`, pointer-transparent, confined to the graph pane, and free of third-party requests; verify Playwright checks for layer stacking, Reader-versus-Garden richness, pointer events, no external requests, and both locales.
- [ ] 3.2 Implement motion lifecycle controls for both modes: reduce particle density on small viewports, pause on offscreen/hidden/phone Text tab, run no animation loop under `prefers-reduced-motion`, and expose a testable motion state; verify Playwright tests for static reduced-motion rendering, pause/resume states, phone-versus-desktop density caps, no continuous layout shift, and readable contrast in both locales.

## 4. Garden guidance, tokens, and modern Hebrew copy

- [ ] 4.1 Add all Garden English/Hebrew copy keys and copy-deck parity tests, extend the forbidden-archaic-lexicon and dictionary-completeness tests to Garden strings, add `docs/garden-glossary.md` and README links; verify no missing keys, no forbidden terms, and exact copy matches in rendered Garden UI.
- [ ] 4.2 Style the existing Start here card as the Garden entrance, add the You-are-here token to the focus tile, style Back/Level up/Forward as board tokens with unchanged labels and behavior, and add the Garden-only How to move step; verify Playwright tests for Start here/Other trails, token visibility, How to move open/Escape/focus return, and unchanged keyboard/history behavior.
- [ ] 4.3 Add the Garden trail stepping-stone path with numbered stones, current/visited/upcoming states, localized labels, RTL order, and wrapping/scrolling that avoids page overflow; verify Playwright tests across all four trails in both locales, including Next/Previous/Explore freely and responsive widths.

## 5. Verification, documentation, and release

- [ ] 5.1 Run the full Node and Playwright suites (Reader and Garden, English and Hebrew), update README and Garden glossary docs, and review desktop and phone Garden screenshots for contrast, clipping, bidi, and visual noise; verify all tests pass and no Reader-mode regression remains.
- [ ] 5.2 Build, push, and verify the automatic Cloudflare deployment on both custom domains with `?mode=garden&lang=en` and `?mode=garden&lang=he`; verify no runtime third-party requests and Reader links remain unchanged.

## Workflow follow-up

- Archive this change after implementation and live verification.
- Consider a later, separate change for optional soundscapes, score-free progress keepsakes, or additional game-board natural themes; none are part of this change.
