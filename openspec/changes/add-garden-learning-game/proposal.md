## Why

The reader view explains the proof graph clearly, but a first-time learner still has to infer how the parts fit together. An optional learning-game mode can turn the same proof graph into a memorable “Garden of Reasons” board — natural geometry, gentle living scenery, and game-like movement — without changing the corpus, proof logic, or the calm reader view. The mode must work in both English and modern Hebrew once the localization change lands.

## What Changes

- Add a **Reader / Garden** mode switch. Reader stays the default; Garden is opened with `mode=garden`, remembered in the browser, and shareable.
- Keep **Reader as the calm Field Journal default** while adding soft natural geometry and a quiet living layer behind its proof board: gently curved branches, faint contour hills, and sparse slow pollen or leaves.
- Add the **Garden of Reasons** proof board as the optional fuller game mode: deterministic natural geometry with the focus as a central stone or seed hub, prerequisites growing as roots or trunk, and dependents as canopy branches, mirrored for Hebrew RTL.
- Turn proof and sequence links into natural, distinguishable paths (vines/stems vs stepping stones), keep edge tracing, and keep every tile an accessible button with its localized reference, Part stripe, and type marker.
- Expand the **living natural world** in Garden mode with plants, water, and slow ambient motion (pollen, leaves, fireflies). In both modes it is aria-hidden, pointer-transparent, capped on phones, pauses off-screen and in hidden tabs, and becomes a static illustration under `prefers-reduced-motion`.
- Express guidance and movement as game-board elements: a **You are here** token on the focus tile, **Start here** as a garden entrance tile, guided trails as numbered stepping stones, and Back / Level up / Forward as board tokens with unchanged labels and behavior.
- Add English and modern Hebrew game copy following the existing Hebrew glossary and forbidden-term policy; RTL mirrors the board and stepping-stone order.
- Keep the reader panel calm and free of ambient motion; switching back to Reader restores the current editorial view with all state intact.

## Capabilities

### New Capabilities

- `garden-game`: optional Garden learning-game mode covering mode switching and state, the natural proof board, the living natural world with motion guardrails, game-board guidance and movement, and localized game copy.

### Modified Capabilities

None. Existing reader-mode behavior and corpus data stay unchanged; Garden mode layers an additional presentation and localized game copy on top.

## Impact

- Affected code after `add-hebrew-localization` ships: `src/App.tsx`, graph layout/canvas/nodes, edge renderer, Start here / How to move / trail components, styles, locale dictionaries and trail/garden copy, plus a new decorative natural-world component.
- New assets: deterministic SVG/CSS/Canvas natural-world scenery and any small game-board decorations; no images downloaded at runtime and no third-party animation library required.
- Data: no corpus, citation, or proof-edge changes; canonical node IDs and the Elwes source text stay untouched.
- Mode state: a `mode=garden` URL parameter and `ethica.mode` preference are added; Reader remains the default and existing URLs still open Reader.
- Deployment: same static Vite build and Cloudflare Workers Static Assets pipeline.
