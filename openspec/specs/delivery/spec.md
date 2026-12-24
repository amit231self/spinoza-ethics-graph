# delivery Specification

## Purpose

Ships the explorer as a reproducible static open-source project with automated quality gates, clear attribution, and Cloudflare hosting.

## Requirements

### Requirement: Static production delivery

The build SHALL produce a static site in `dist/` containing `index.html`, hashed assets, and the generated corpus dataset, with no backend, database, analytics, or runtime third-party requests. Committed Wrangler configuration SHALL serve `dist/` through Cloudflare Workers Static Assets, and `npm run deploy` SHALL publish that build.

#### Scenario: Production build is self-contained
- **WHEN** `npm run build` completes
- **THEN** `dist/index.html`, built assets, and `dist/data/ethics.json` exist, and the built site makes no runtime request to a third-party origin

#### Scenario: Cloudflare configuration matches the build
- **WHEN** the Wrangler configuration and package scripts are inspected
- **THEN** the static asset directory is `./dist` and `npm run deploy` invokes `wrangler deploy` without storing credentials in the repository

#### Scenario: Live deployment loads
- **WHEN** the Cloudflare deployment succeeds
- **THEN** the public HTTPS URL returns the app, renders the default focus `I-P11`, and its dataset request succeeds

### Requirement: Public quality gates and attribution

The repository SHALL include an MIT `LICENSE`, a README with the live URL and local commands, source attribution for the R. H. M. Elwes translation from Project Gutenberg eBook #3800, and a GitHub Actions workflow that installs locked dependencies, runs local tests, builds the app, and runs browser tests. No credential MUST be committed.

#### Scenario: Continuous integration runs the quality gates
- **WHEN** a commit is pushed or a pull request is opened
- **THEN** the workflow installs locked dependencies, runs data and logic tests, builds the production site, installs Chromium, and runs the browser tests

#### Scenario: Attribution and license are present
- **WHEN** `LICENSE`, `README.md`, and `THIRD_PARTY_NOTICES.md` are inspected
- **THEN** they identify the MIT code license, the Elwes translation, the Project Gutenberg source URL and terms, and the public-domain status of the source text

#### Scenario: Repository is public and documented
- **WHEN** the GitHub repository and README are viewed
- **THEN** the repository is public, its default branch is `main`, and the README states the live Cloudflare URL, local setup, data regeneration, and deployment commands
