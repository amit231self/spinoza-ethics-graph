import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const dir = new URL("../design/ui-previews/", import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), "utf8");
const files = ["garden-game-premium.html", "garden-game-premium.css", "garden-game-premium.js", "garden-game-art.js", "garden-game-copy-en.js"];

test("premium art draft loads only local, existing assets", () => {
  for (const name of files) {
    const source = read(name);
    assert.doesNotMatch(source, /https?:\/\//, `${name} references a remote URL`);
    assert.doesNotMatch(source, /["'(]\/\/[\w-]+\./, `${name} references a protocol-relative asset`);
    assert.doesNotMatch(source, /\.\.\/|\bsrc\//, `${name} reaches outside the preview folder`);
  }
  const refs = [...read("garden-game-premium.html").matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(refs, ["./garden-game-premium.css", "./data/preview-data.js", "./garden-game-copy-en.js", "./garden-game-art.js", "./garden-game-premium.js"]);
  const fonts = [...read("garden-game-premium.css").matchAll(/url\(([^)]+)\)/g)]
    .map((m) => m[1].trim().replace(/^['"]|['"]$/g, ""))
    .filter((ref) => !ref.startsWith("data:"));
  assert.ok(fonts.length >= 5, `expected local font faces, got ${fonts.length}`);
  for (const font of fonts) assert.ok(font.startsWith("./fonts/"), font);
  for (const ref of [...refs, ...fonts]) {
    const target = new URL(ref, dir);
    assert.ok(existsSync(target), ref);
    assert.ok(statSync(target).size > 1000, `${ref} is suspiciously small`);
  }
  for (const font of ["cinzel-latin.woff2", "cormorant-garamond-latin.woff2", "cormorant-garamond-italic-latin.woff2"]) {
    assert.ok(existsSync(new URL(`./fonts/${font}`, dir)), font);
  }
  const art = read("garden-game-art.js");
  assert.doesNotMatch(art, /<image\b|href="https?:|url\(['"]?https?:/, "illustration library must stay self-contained SVG");
  assert.match(art, /window\.GARDEN_ART\s*=\s*\{/);
});

test("premium draft is English-only and keeps the six node-type colours", () => {
  // The generated English copy deck still carries the unused label for the bilingual language switch;
  // every rendered file of this draft must stay free of Hebrew.
  for (const name of files.filter((file) => file !== "garden-game-copy-en.js")) {
    assert.doesNotMatch(read(name), /[\u0590-\u05FF]/, `${name} should contain no Hebrew`);
  }
  assert.doesNotMatch(read("garden-game-premium.js"), /language\.hebrew|language\.group/);
  const js = read("garden-game-premium.js");
  assert.doesNotMatch(js, /set-lang|state\.lang|["']he["']\s*:/, "the art draft must not ship a language switch");
  assert.match(js, /document\.documentElement\.lang = "en"/);
  assert.match(js, /document\.documentElement\.dir = "ltr"/);
  const css = read("garden-game-premium.css");
  for (const type of ["proposition", "definition", "axiom", "postulate", "lemma", "emotion"]) {
    assert.match(css, new RegExp(`\\[data-type="${type}"\\]`), type);
  }
  for (const font of ["Cinzel", "Cormorant Garamond", "cinzel-latin.woff2", "cormorant-garamond-latin.woff2", "cormorant-garamond-italic-latin.woff2"]) {
    assert.ok(css.includes(font), font);
  }
});

test("premium draft shares the English copy deck of the bilingual game", () => {
  const source = read("garden-game.js");
  const start = source.indexOf("const COPY = {");
  const end = source.indexOf("const CARD_DEFS = {");
  const block = source.slice(start, end).trim().replace(/^const COPY = /, "").replace(/;$/, "");
  const bilingual = runInNewContext(`(${block})`);
  const sandbox = { window: {} };
  runInNewContext(read("garden-game-copy-en.js"), sandbox);
  const en = sandbox.window.GARDEN_COPY_EN;
  assert.deepEqual(Object.keys(en).sort(), Object.keys(bilingual.en).sort());
  for (const key of Object.keys(bilingual.en)) {
    assert.equal(typeof en[key], "string", key);
    assert.ok(en[key].trim().length > 0, `empty English copy: ${key}`);
    assert.equal(en[key], bilingual.en[key], `copy drift: ${key}`);
  }
  const js = read("garden-game-premium.js");
  assert.match(js, /window\.GARDEN_COPY_EN/);
  for (const key of ["trail.reward", "action.trace.title", "reading.source.notice", "log.trace"]) {
    assert.ok(js.includes(`"${key}"`) || js.includes(`\"${key}\"`), key);
  }
});

test("hand-built art provides five terrain symbols, five card emblems, and six original pieces", () => {
  const art = read("garden-game-art.js");
  const symbols = [...art.matchAll(/<symbol id="(t-[a-z]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(symbols, ["t-forest", "t-meadow", "t-observatory", "t-river", "t-summit"]);
  for (const id of ["sufficient-reason", "clear-distinction", "common-notion", "intuitive-glance", "joyful-step"]) {
    assert.ok(art.includes(`id === "${id}"`) || id === "joyful-step", `card emblem: ${id}`);
  }
  assert.equal((art.match(/class="card-art-svg"/g) || []).length, 1, "one shared card art wrapper draws all five emblems");
  for (const branch of ['if (id === "sufficient-reason")', 'if (id === "clear-distinction")', 'if (id === "common-notion")', 'if (id === "intuitive-glance")', "// joyful-step"]) {
    assert.ok(art.includes(branch), branch);
  }
  assert.match(art, /id="tile-overlay"/);
  assert.match(art, /function pawn\(player\)/);
  assert.match(art, /function boardSigil\(\)/);
  assert.match(art, /const brandMark = `<svg/);
  assert.match(art, /ORDO ET CONNEXIO IDEARUM/);
  const js = read("garden-game-premium.js");
  assert.match(js, /const terrainRhythm = \[([^\]]+)\];/);
  const rhythm = /const terrainRhythm = \[([^\]]+)\]/.exec(js)[1].split(",").map((s) => s.trim().replace(/"/g, ""));
  assert.equal(rhythm.length, 19);
  assert.deepEqual([...new Set(rhythm)].sort(), ["forest", "meadow", "observatory", "river", "summit"]);
  assert.deepEqual(rhythm.slice(0, 5), ["summit", "forest", "river", "meadow", "observatory"], "each trail stop uses a different landscape");
});

test("gallery and README keep the tabletop art draft alongside the newer previews without dropping the bilingual game", () => {
  const gallery = read("index.html");
  for (const needle of [
    'href="./garden-game-premium.html"',
    'src="./garden-game-premium.html"',
    'title="Ethica Garden art draft preview"',
    "Garden of Reasons — Illuminated Tabletop",
    'href="./garden-game-popup.html"',
    'src="./garden-game-popup.html"',
    'title="Ethica Garden pop-up quest preview"',
    "Garden of Reasons — The Pop-up Quest",
    'href="./garden-game.html"',
    'href="./garden-game.html?lang=he"',
    'src="./garden-game.html"',
    'href="./reader.html"',
    'src="./reader.html"',
  ]) {
    assert.ok(gallery.includes(needle), needle);
  }
  assert.equal((gallery.match(/href="\.\/garden-game-premium\.html"/g) || []).length, 3, "top shortcut, reference card and live frame link to the tabletop draft");
  assert.match(gallery, /English-only/i);
  assert.match(gallery, /Earlier draft/i);
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const pattern of [/garden-game-premium\.html/, /Illuminated Tabletop/i, /garden-game-popup\.html/, /Pop-up Quest/i, /English-only/i, /garden-game\.html/, /עברית/]) {
    assert.match(readme, pattern);
  }
});
