import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";

const dir = new URL("../design/ui-previews/", import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), "utf8");
const files = ["garden-game-popup.html", "garden-game-popup.css", "garden-game-popup.js", "garden-game-popup-art.js"];

test("pop-up quest draft loads only local, existing assets", () => {
  for (const name of ["garden-game-popup.html", "garden-game-popup.css", "garden-game-popup.js", "garden-game-popup-art.js", "garden-game-copy-en.js"]) {
    const source = read(name);
    assert.doesNotMatch(source, /https?:\/\//, `${name} references a remote URL`);
    assert.doesNotMatch(source, /["'(]\/\/[\w-]+\./, `${name} references a protocol-relative asset`);
    assert.doesNotMatch(source, /\.\.\/|\bsrc\//, `${name} reaches outside the preview folder`);
  }
  const refs = [...read("garden-game-popup.html").matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(refs, ["./garden-game-popup.css", "./data/preview-data.js", "./garden-game-copy-en.js", "./garden-game-popup-art.js", "./garden-game-popup.js"]);
  const fonts = [...read("garden-game-popup.css").matchAll(/url\(([^)]+)\)/g)]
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
  const art = read("garden-game-popup-art.js");
  assert.doesNotMatch(art, /<image\b|href="https?:|url\(['"]?https?:/, "art library must stay self-contained SVG");
});

test("pop-up draft is English-only and keeps the six node-type colours", () => {
  // The generated English copy deck keeps the unused label for the bilingual language switch;
  // every rendered file of this draft must stay free of Hebrew.
  for (const name of files) {
    assert.doesNotMatch(read(name), /[\u0590-\u05FF]/, `${name} should contain no Hebrew`);
  }
  assert.doesNotMatch(read("garden-game-copy-en.js"), /[^\x00-\x7F][^"]*["']?\s*:\s*"[^"]*[\u0590-\u05FF]/, "copy deck must not use Hebrew labels in rendered copy");
  const js = read("garden-game-popup.js");
  assert.doesNotMatch(js, /set-lang|state\.lang|["']he["']\s*:/, "the pop-up draft must not ship a language switch");
  assert.match(js, /document\.documentElement\.lang = "en"/);
  assert.match(js, /document\.documentElement\.dir = "ltr"/);
  const css = read("garden-game-popup.css");
  for (const type of ["proposition", "definition", "axiom", "postulate", "lemma", "emotion"]) {
    assert.match(css, new RegExp(`\\[data-type="${type}"\\]`), type);
  }
  for (const font of ["Cinzel", "Cormorant Garamond", "cinzel-latin.woff2", "cormorant-garamond-latin.woff2", "cormorant-garamond-italic-latin.woff2"]) {
    assert.ok(css.includes(font), font);
  }
});

test("pop-up draft shares the English copy deck and adds only its own cover copy", () => {
  const js = read("garden-game-popup.js");
  assert.match(js, /window\.GARDEN_COPY_EN/);
  for (const key of ["trail.reward", "action.trace.title", "reading.source.notice", "log.trace", "rules.step3", "rules.geometry", "connections.dependsOn", "connections.leadsTo", "end.winner"]) {
    assert.ok(js.includes(`"${key}"`), key);
  }
  for (const key of ["cover.open", "cover.kicker", "cover.subtitle", "cover.meta", "cover.hint", "brand.kicker", "doc.title", "rules.geometry"]) {
    assert.ok(js.includes(`"${key}"`), key);
  }
  const en = read("garden-game-copy-en.js");
  for (const key of ["brand.title", "board.aria", "terrain.observatory", "card.intuitive-glance.desc", "connections.dependsOn"]) {
    assert.ok(en.includes(`"${key}"`), key);
  }
});

test("pop-up art provides five printed tiles, five standing cut-outs, five card emblems and pawn standees", () => {
  const art = read("garden-game-popup-art.js");
  for (const terrain of ["summit", "forest", "river", "meadow", "observatory"]) {
    assert.match(art, new RegExp(`(summit|forest|river|meadow|observatory): ${terrain}Cutout`), terrain);
    assert.match(art, new RegExp(`pp-ground-${terrain}`), terrain);
  }
  assert.match(art, /function tileFace\(terrain, flip\)/);
  assert.match(art, /function cutout\(terrain, flip\)/);
  assert.match(art, /function cardArt\(id\)/);
  assert.equal((art.match(/class="card-art-svg"/g) || []).length, 1, "one shared card art wrapper draws all emblems");
  for (const branch of [
    'if (id === "clear-distinction")', 'if (id === "common-notion")', 'if (id === "intuitive-glance")', 'if (id === "joyful-step")',
    "// sufficient-reason: two tumbling dice give the card's two actions.",
  ]) {
    assert.ok(art.includes(branch), branch);
  }
  // Card emblems depict what each card does, using the table's own symbols.
  for (const symbol of [
    "function dieFace(x, y, size, value, rot)", "function sunBurst(x, y, r, rays, fill = \"#f0cf85\")", "function joyPetal(x, y, scale, fill = \"#f0cf85\")",
    "Draw 1 card.", "gain of two insight.", "gain of two blessedness.", "Gain 1 joy.",
  ]) {
    assert.ok(art.includes(symbol), symbol);
  }
  assert.match(art, /function pawn\(player\)/);
  assert.match(art, /function coverOrnament\(\)/);
  assert.match(art, /function pageEmblem\(\)/);
  assert.match(art, /function sprite\(\)/);
  assert.match(art, /window\.POPUP_ART\s*=\s*\{/);
  for (const fn of ["sprite", "tileFace", "cutout", "cardArt", "pawn", "coverOrnament", "pageEmblem", "brandMark", "icons", "TERRAIN"]) {
    assert.ok(art.includes(fn), fn);
  }
});

test("pop-up draft stages the board as a 3D folding book and keeps the shared rules", () => {
  const css = read("garden-game-popup.css");
  const js = read("garden-game-popup.js");
  for (const needle of [
    "transform-style:preserve-3d",
    "perspective:1700px",
    "rotateX(-90deg)",
    "rotateX(var(--rx)) rotateZ(var(--rz))",
    "translateZ(120px)",
    "@keyframes hex-pop",
    "@keyframes lift-rotate",
  ]) {
    assert.ok(css.includes(needle), needle);
  }
  assert.ok((css.match(/translateZ\(8\.5px\)/g) || []).length >= 2, "tiles are raised above the page");
  for (const needle of [
    "class=\"hex__edge hex__edge--low\"",
    "class=\"hex__edge hex__edge--mid\"",
    "class=\"hex__pop\"",
    "class=\"hex__ring\"",
    "class=\"hex__plaque\"",
    "class=\"player-token",
    "class=\"gg-lift\"",
    "class=\"gg-cover-book\"",
    "data-target-ring",
    "data-reason-threads",
    "class=\"reason-chip",
    "class=\"gg-page-ascent\"",
    "data-rank=",
  ]) {
    assert.ok(js.includes(needle), needle);
  }
  for (const needle of [
    ".gg-threads",
    "translateZ(112px)",
    ".thread-line--proof",
    ".thread-line--sequence",
    ".reason-chip",
    ".hex-link.is-trail",
    ".gg-page-ascent",
  ]) {
    assert.ok(css.includes(needle), needle);
  }
  // The geometry of reasons: ranked placement, real distant links kept as threads, and movement kept to neighbours.
  assert.match(js, /function compareByRank\(a, b\)/);
  assert.match(js, /const rankedFill = order\.slice\(0, fillCells\.length\)\.sort/);
  assert.match(js, /adjacent: hexNeighbour\(byId\.get\(edge\.source\), byId\.get\(edge\.target\)\)/);
  assert.match(js, /state\.board\.edges\.some\(\(e\) => e\.adjacent &&/);
  assert.match(js, /function threadsHTML\(\)/);
  assert.match(js, /edge\.adjacent\)\.map\(\(edge\) =>/);
  assert.match(js, /function reasonsHTML\(\)/);
  assert.match(js, /\["rules\.step1", "rules\.step2", "rules\.step3", "rules\.step4", "rules\.geometry"\]/);
  assert.match(js, /phase: startOpen \? "open" : "closed"/);
  assert.match(js, /params\.get\("open"\) === "1"/);
  assert.match(js, /state\.phase = "opening"/);
  assert.match(js, /function finishOpening\(\)/);
  assert.match(js, /ResizeObserver/);

  const rhythm = /const terrainRhythm = \[([^\]]+)\]/.exec(js);
  assert.ok(rhythm, "terrain rhythm");
  const list = rhythm[1].split(",").map((s) => s.trim().replace(/"/g, ""));
  assert.equal(list.length, 19);
  assert.deepEqual([...new Set(list)].sort(), ["forest", "meadow", "observatory", "river", "summit"]);
  assert.deepEqual(list.slice(0, 5), ["summit", "forest", "river", "meadow", "observatory"], "each trail stop uses a different landscape");

  // Rule regressions fixed in this draft: the played card is logged by name, and a full hand cannot claim a card.
  assert.match(js, /addLog\("log\.cardPlayed", \{ name: \{ player: active \}, card: \{ card: card\.cardId \} \}\);/);
  const traceBody = js.slice(js.indexOf("function traceProof()"), js.indexOf("function playCard("));
  assert.match(traceBody, /addLog\("log\.trace"[^\n]*\n\s*drawCard\(active\);/, "trace draws its reward card through the guarded draw helper, which logs a full hand");
  const drawBody = js.slice(js.indexOf("function drawCard("), js.indexOf("function newGame("));
  assert.ok(drawBody.indexOf('addLog("log.handFull")') > 0, "a full hand logs why no card was drawn");
});

test("gallery promotes the pop-up quest first and keeps the earlier previews", () => {
  const gallery = read("index.html");
  assert.match(gallery, /<a class="g-feature" href="\.\/garden-game-popup\.html">/);
  assert.ok(gallery.includes("Garden of Reasons — The Pop-up Quest"));
  assert.ok(gallery.includes('src="./garden-game-popup.html"'));
  assert.ok(gallery.includes('title="Ethica Garden pop-up quest preview"'));
  assert.equal((gallery.match(/href="\.\/garden-game-popup\.html"/g) || []).length, 3, "top shortcut, feature and live frame link to the pop-up draft");
  for (const needle of [
    'href="./garden-game-premium.html"',
    'src="./garden-game-premium.html"',
    'title="Ethica Garden art draft preview"',
    "Garden of Reasons — Illuminated Tabletop",
    'href="./garden-game.html"',
    'href="./garden-game.html?lang=he"',
    'src="./garden-game.html"',
    'href="./reader.html"',
    'src="./reader.html"',
    "?open=1",
  ]) {
    assert.ok(gallery.includes(needle), needle);
  }
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const pattern of [/garden-game-popup\.html/, /Pop-up Quest/i, /garden-game-premium\.html/, /Illuminated Tabletop/i, /English-only/i, /garden-game\.html/, /עברית/]) {
    assert.match(readme, pattern);
  }
});
