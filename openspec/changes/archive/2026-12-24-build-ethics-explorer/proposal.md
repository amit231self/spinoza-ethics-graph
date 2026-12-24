## Why

Spinoza's *Ethics* is written as a chain of definitions, axioms, lemmas, and propositions, but a printed book forces readers to jump between references by hand. A connected, guided reader makes the proof structure visible and traversable while keeping the full source text beside the graph.

## What Changes

- Build **Ethica**, a static web app that places the focused item at the center of its prerequisites and dependents, with a source reading panel, clickable inline citations, search, Part filters, guided trails, shareable URL state, and browser history.
- Build a reproducible data pipeline from the public-domain R. H. M. Elwes translation (Project Gutenberg #3800) covering every labelled item in all five Parts, explicit proof references, sequence links, note mentions, and citation spans.
- Style the explorer as an editorial, book-like interface that is responsive, keyboard accessible, and resilient when data fails to load.
- Deliver the work in small feature slices through this OpenSpec change and the local Kata service. Each accepted requirement is handed off to the repository and verified.
- Publish the source as an MIT-licensed public GitHub repository, run quality gates in GitHub Actions, and serve the static build with Cloudflare Workers Static Assets.

## Capabilities

### New Capabilities

- `corpus-graph`: deterministic extraction of the *Ethics* into typed nodes, proof and sequence edges, note mentions, inline citation spans, and an audit of resolved references.
- `graph-exploration`: focus-first neighborhood layout, depth control, edge styling, pan and zoom, fit, and keyboard-operable node traversal.
- `reading-panel`: full source reading view, inline citation navigation, and connection lists.
- `discovery`: reference and text search, Part filters, and curated guided trails.
- `navigation`: URL-backed explorer state, browser history, and a visible path strip.
- `experience`: editorial visual system, responsive desktop and phone layouts, accessibility, and loading, error, and empty states.
- `delivery`: reproducible static build, Cloudflare hosting configuration, public repository quality gates, licensing, and source attribution.

### Modified Capabilities

None; greenfield project.

## Impact

- New repository at `spinoza-ethics-graph` with a Vite, React, and TypeScript frontend and no backend, database, or runtime third-party services.
- New corpus builder, committed source text, citation overrides, generated JSON data, Node tests, Playwright browser tests, GitHub Actions workflow, and Wrangler configuration.
- New public GitHub repository and Cloudflare Workers deployment. No existing project or service is modified.
