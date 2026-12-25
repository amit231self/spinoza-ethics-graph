## Why

The first Garden preview put organic cards over a pale SVG hill backdrop. It reads as a paper proof graph with scenery, not as a world. The approved Reader preview can stay calm and editorial, but the optional game should feel unmistakably like a place: a three-dimensional board-game world you want to walk around and explore. Before rewriting the production Garden specification, we need a working, reviewable preview that proves this direction with real Ethica data.

## What Changes

- Add a new promoted Garden preview at `design/ui-previews/garden-world.html` (with its own CSS and JavaScript) and point the preview gallery at it. The earlier flat `garden.html` stays as history and is no longer promoted.
- Replace the paper-card-on-hills composition with a full-viewport golden-hour diorama: deep sky, low sun, layered clouds and distant peaks, a floating garden island with cliff, waterfall, pond, trees, reeds and terraces, and an upright standing-stone tile for every item in the focused neighborhood.
- Turn proof and sequence links into world paths: glowing vine-like stems with leaf arrowheads for proofs, and chains of stepping stones across the grass for sequences. Hover or focus lights one stone's paths and dims the rest.
- Add camera controls that make the world feel three-dimensional: garden tilt versus overhead view, drag to pan, zoom in/out, Fit world, and Reset view.
- Keep the real explorer behavior inside the world: focus selection, depth one and two, Part filters, reading folio with Elwes source and clickable connections, Back / Level up / Forward history, recent path, and the four real guided trails with a You are here token and stepping-stone trail guide.
- Make the world bilingual in English and modern Hebrew with a live switch that preserves state, mirrors the board and shell for RTL, keeps Elwes source blocks English and left-to-right, and uses the bundled local fonts.
- Add gentle ambient life (fireflies, pollen, drifting clouds, water shimmer) that pauses on hidden tabs and the phone Text tab, gets lighter on phones, and becomes a static illustration under reduced motion.
- Cover the preview with Playwright file-URL browser tests and Node static checks, without changing production `src/`, corpus data, or runtime dependencies.

## Capabilities

### New Capabilities

- `garden-world-preview`: design-preview-only capability for the 3D board-game Garden of Reasons world, its reading folio and game movement, bilingual RTL presentation, and living-motion guardrails.

### Modified Capabilities

None. The production changes `add-hebrew-localization` and `add-garden-learning-game` are not implemented here. After this preview is approved, `add-garden-learning-game` will be revised to match the agreed world direction.

## Impact

- Preview files only: `design/ui-previews/garden-world.html`, `garden-world.css`, `garden-world.js`, the preview gallery `index.html`, plus `e2e/garden-world.spec.ts` and `tests/garden-world.test.mjs`.
- Reuses the existing real preview data (`design/ui-previews/data/preview-data.js`) and local font files. No production app, corpus, deployment, or third-party request changes.
- This is a review artifact, not the live site. Once the direction is approved, the production Garden spec and implementation follow.
