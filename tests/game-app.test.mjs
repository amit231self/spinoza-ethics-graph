import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const rendered = ["game/index.html", "game/game.css", "game/game.js", "game/game-art.js"];

function buildGame() {
  execFileSync(process.execPath, [fileURLToPath(new URL("scripts/build-game.mjs", root))], { cwd: fileURLToPath(root), stdio: "pipe" });
}

test("build:game assembles a self-contained static site from game/ and the shared corpus", () => {
  buildGame();
  const version = JSON.parse(read("game/version.json")).version;
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.equal(version, "0.1.0", "first game release");
  for (const file of ["index.html", "game.css", "game.js", "game-art.js", "copy-en.js", "data.js", "version.js", "favicon.svg", "og-cover.png", "robots.txt", "sitemap.xml", "_headers"]) {
    const target = new URL(`dist-game/${file}`, root);
    assert.ok(existsSync(target), file);
    assert.ok(statSync(target).size > (file === "version.js" ? 10 : 50), `${file} is suspiciously small`);
  }
  for (const font of readdirSync(new URL("game/fonts/", root))) {
    assert.ok(statSync(new URL(`dist-game/fonts/${font}`, root)).size > 1000, font);
  }
  assert.equal(read("dist-game/version.js").trim(), `window.GARDEN_VERSION = ${JSON.stringify(version)};`);
  for (const file of ["index.html", "game.css", "game.js", "game-art.js", "copy-en.js", "favicon.svg", "og-cover.png", "_headers"]) {
    assert.equal(read(`dist-game/${file}`), read(`game/${file}`), `${file} is copied unchanged`);
  }

  // data.js is regenerated from the real corpus and trails, never hand-edited.
  const dataSource = read("dist-game/data.js");
  assert.match(dataSource, /^window\.GARDEN_DATA = \{/);
  const sandbox = {};
  new Function("window", dataSource)(sandbox);
  const data = sandbox.GARDEN_DATA;
  assert.equal(data.corpus.nodes.length, 370);
  assert.equal(data.corpus.edges.length, 1146);
  assert.equal(data.corpus.mentions.length, 253);
  assert.deepEqual(data.corpus.meta.counts.byType, { definition: 27, axiom: 20, proposition: 259, lemma: 7, postulate: 8, emotion: 49 });
  assert.deepEqual(data.trails.map((trail) => trail.id), ["geometrical-method", "mind-and-body", "emotions", "freedom"]);
  assert.deepEqual(data.trails[0].stops.map((stop) => stop.nodeId), ["I-D3", "I-P2", "I-P6", "I-P7", "I-P11"]);
  const p2 = data.corpus.nodes.find((node) => node.id === "I-P2");
  assert.match(p2.statement, /^Two substances, whose attributes are different/);
  assert.deepEqual(p2.sections.map((section) => section.kind), ["statement", "proof"]);
});

test("production game is English-only and loads only local assets", () => {
  for (const file of [...rendered, "game/copy-en.js", "game/version.json", "game/robots.txt", "game/sitemap.xml"]) {
    assert.doesNotMatch(read(file), /[\u0590-\u05FF]/, `${file} should contain no Hebrew`);
  }
  for (const file of ["game/game.css", "game/game-art.js", "game/copy-en.js"]) {
    assert.doesNotMatch(read(file), /https?:\/\//, `${file} must not reference remote resources`);
  }
  // game.js only links out from the cover (source code and study reader); it loads nothing remote.
  const jsWithoutLinks = read("game/game.js")
    .replaceAll("https://github.com/amit231self/spinoza-ethics-graph", "")
    .replaceAll("https://ethics-spinoza.231self.com", "");
  assert.doesNotMatch(jsWithoutLinks, /https?:\/\//, "game.js must not reference remote resources beyond the two cover links");
  const html = read("game/index.html");
  const loaded = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of loaded) {
    if (ref.startsWith("./")) {
      const target = ref.slice(2);
      const built = ["version.js", "data.js"].includes(target);
      assert.ok(existsSync(built ? new URL(`dist-game/${target}`, root) : new URL(`game/${target}`, root)), ref);
    } else {
      assert.ok(/^https:\/\/(ethics-game\.231self\.com|ethics-spinoza\.231self\.com|github\.com)\//.test(ref), `unexpected external URL: ${ref}`);
    }
  }
  for (const needle of [
    "<title>Garden of Reasons — The Pop-up Quest through Spinoza's Ethics</title>",
    'name="description"',
    'rel="canonical" href="https://ethics-game.231self.com/"',
    'property="og:url" content="https://ethics-game.231self.com/"',
    'property="og:image" content="https://ethics-game.231self.com/og-cover.png"',
    'rel="icon" type="image/svg+xml" href="./favicon.svg"',
    'src="./version.js"', 'src="./data.js"', 'src="./copy-en.js"', 'src="./game-art.js"', 'src="./game.js"',
    'href="./game.css"',
  ]) {
    assert.ok(html.includes(needle), needle);
  }
  // Local fonts only; the unused JetBrains face was dropped for the release.
  const css = read("game/game.css");
  const fonts = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1].trim().replace(/^['"]|['"]$/g, "")).filter((ref) => !ref.startsWith("data:"));
  assert.deepEqual(fonts.sort(), ["./fonts/cinzel-latin.woff2", "./fonts/cormorant-garamond-italic-latin.woff2", "./fonts/cormorant-garamond-latin.woff2", "./fonts/manrope-latin-wght-normal.woff2"]);
  for (const font of fonts) assert.ok(existsSync(new URL(`game/${font.slice(2)}`, root)), font);
  assert.equal(/JetBrains/.test(css), false);
  for (const type of ["proposition", "definition", "axiom", "postulate", "lemma", "emotion"]) {
    assert.match(css, new RegExp(`\\[data-type="${type}"\\]`), type);
  }
  // Release identity: version and links shown on the cover.
  const js = read("game/game.js");
  assert.match(js, /window\.GARDEN_DATA/);
  assert.match(js, /window\.GARDEN_VERSION \|\| "0\.1\.0"/);
  assert.doesNotMatch(js, /PREVIEW_DATA/);
  assert.match(js, /class="gg-cover-version"/);
  assert.ok(js.includes("https://github.com/amit231self/spinoza-ethics-graph"));
  assert.ok(js.includes("https://ethics-spinoza.231self.com"));
});

test("the production copy deck is the shared English deck without the language switch", () => {
  const preview = {};
  new Function("window", read("design/ui-previews/garden-game-copy-en.js"))(preview);
  const shared = preview.GARDEN_COPY_EN;
  const prod = {};
  new Function("window", read("game/copy-en.js"))(prod);
  const en = prod.GARDEN_COPY_EN;
  for (const [key, value] of Object.entries(en)) {
    assert.equal(shared[key], value, `copy drift: ${key}`);
    assert.equal(key.startsWith("language."), false, `language switch key leaked into release: ${key}`);
  }
  for (const key of ["board.aria", "trail.choose", "hand.play", "rules.step4", "reading.source.notice", "end.again", "card.joyful-step.desc"]) {
    assert.equal(typeof en[key], "string", key);
  }
  assert.ok(Object.keys(en).length >= 168, `expected the full game copy, got ${Object.keys(en).length}`);
  const js = read("game/game.js");
  for (const key of ["cover.open", "cover.subtitle", "rules.geometry", "doc.title", "brand.kicker"]) {
    assert.ok(js.includes(`"${key}"`), key);
  }
});

test("production card emblems show each card's effect with the table's own symbols", () => {
  const art = read("game/game-art.js");
  for (const needle of [
    "function dieFace(x, y, size, value, rot)", "dieFace(44, 39, 28, 5, -14)", "dieFace(78, 41, 28, 3, 12)",
    "// Two cards stay in the deck while one is pulled up and out: Draw 1 card.",
    "// Two eyes that share one centre: what is common to all minds, and the gain of two insight.",
    "function sunBurst(x, y, r, rays, fill = \"#f0cf85\")", "sunBurst(76, 24, 8.5, 10)", "sunBurst(99, 16.5, 5.2, 8, \"#f6d98f\")",
    "function joyPetal(x, y, scale, fill = \"#f0cf85\")", "joyPetal(90, 46, 1.45, \"url(#pp-gold)\")",
    "// One footprint with one petal springing from it: Gain 1 joy.",
    "// sufficient-reason: two tumbling dice give the card's two actions.",
  ]) {
    assert.ok(art.includes(needle), needle);
  }
  assert.equal(art, read("design/ui-previews/garden-game-popup-art.js"), "release art and pop-up design preview share one illustration library");
});

test("the game has its own Worker, domain, workflow and release commands", () => {
  const wrangler = JSON.parse(read("wrangler.game.jsonc"));
  assert.equal(wrangler.name, "ethics-game");
  assert.equal(wrangler.assets.directory, "./dist-game");
  assert.deepEqual(wrangler.routes, [{ pattern: "ethics-game.231self.com", custom_domain: true }]);
  const explorer = JSON.parse(read("wrangler.jsonc"));
  assert.equal(explorer.name, "spinoza-ethics-graph");
  assert.equal(explorer.assets.directory, "./dist");
  assert.equal("routes" in explorer, false, "the reader Worker stays unchanged");

  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.scripts["build:game"], "node scripts/build-game.mjs");
  assert.equal(pkg.scripts["pretest:e2e"], "npm run build:game");
  assert.match(pkg.scripts["deploy:game"], /wrangler@4\.129\.0 deploy --config wrangler\.game\.jsonc/);
  assert.match(read(".gitignore"), /^dist-game\/$/m);

  const workflow = read(".github/workflows/game.yml");
  for (const needle of [
    'tags: ["game-v*"]',
    "npm run build:game",
    "PLAYWRIGHT_SKIP_WEBSERVER=1 npx playwright test e2e/game-app.spec.ts",
    "wrangler@4.129.0 deploy --config wrangler.game.jsonc",
    "CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}",
    "CLOUDFLARE_ACCOUNT_ID: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}",
    "gh release create",
    "Garden of Reasons $GITHUB_REF_NAME",
    'paths:',
  ]) {
    assert.ok(workflow.includes(needle), needle);
  }
  const ci = read(".github/workflows/ci.yml");
  assert.match(ci, /paths-ignore:/);
  assert.match(ci, /"game\/\*\*"/);
  assert.match(ci, /wrangler@4\.129\.0 deploy\n/);
  const playwright = read("playwright.config.ts");
  assert.match(playwright, /PLAYWRIGHT_SKIP_WEBSERVER/);

  const headers = read("game/_headers");
  for (const needle of ["Content-Security-Policy:", "default-src 'self'", "X-Content-Type-Options: nosniff", "X-Frame-Options: SAMEORIGIN", "frame-ancestors 'self'"]) {
    assert.ok(headers.includes(needle), needle);
  }
  assert.match(read("game/robots.txt"), /Sitemap: https:\/\/ethics-game\.231self\.com\/sitemap\.xml/);
  assert.match(read("game/sitemap.xml"), /<loc>https:\/\/ethics-game\.231self\.com\/<\/loc>/);

  const readme = read("README.md");
  for (const pattern of [/https:\/\/ethics-game\.231self\.com/, /npm run build:game/, /wrangler\.game\.jsonc/, /game-v\*/, /The released game/]) {
    assert.match(readme, pattern);
  }
  const notices = read("THIRD_PARTY_NOTICES.md");
  for (const pattern of [/Cinzel/, /Cormorant Garamond/, /Open Font License/]) assert.match(notices, pattern);
});
