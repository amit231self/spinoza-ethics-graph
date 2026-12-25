import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const preview = "design/ui-previews/garden-game-engraved";
const html = read(`${preview}.html`);
const css = read(`${preview}.css`);
const js = read(`${preview}.js`);
const art = read(`${preview}-art.js`);
const files = [`${preview}.html`, `${preview}.css`, `${preview}.js`, `${preview}-art.js`];

function loadArt() {
  const window = {};
  new Function("window", art)(window);
  return window.POPUP_ART;
}

test("engraved edition is a self-contained English preview of the pop-up quest", () => {
  for (const file of files) assert.ok(existsSync(new URL(file, root)), file);
  assert.match(html, /<html lang="en" dir="ltr">/);
  assert.match(html, /<title>Garden of Reasons — A Pop-up Quest · Engraved Edition<\/title>/);
  assert.match(html, /data-art-draft="popup-quest-engraved"/);
  assert.match(html, /href="\.\/garden-game-engraved\.css"/);
  for (const script of ["data/preview-data.js", "garden-game-copy-en.js", "garden-game-engraved-art.js", "garden-game-engraved.js"]) {
    assert.ok(html.includes(`src="./${script}"`), script);
  }
  for (const file of files) {
    assert.doesNotMatch(read(file), /[\u0590-\u05FF]/, `${file} is English-only`);
    assert.doesNotMatch(read(file), /(?:src|href)="https?:\/\//, `${file} loads no remote asset`);
  }
  assert.match(js, /window\.PREVIEW_DATA/);
  assert.match(js, /window\.POPUP_ART/);
  assert.match(js, /"doc\.title": "Garden of Reasons — A Pop-up Quest · Engraved Edition"/);
  assert.match(js, /"cover\.kicker": "A collector's edition"/);
  assert.match(js, /const PLAYER_COLORS = \["#b89657", "#5a9384"\];/);
  assert.doesNotMatch(js, /set-lang/);
});

test("engraved art draws every scene with copperplate ink, hatching and muted washes", () => {
  const artLib = loadArt();
  for (const fn of ["sprite", "tileFace", "cutout", "cardArt", "pawn", "coverOrnament", "pageEmblem", "brandMark", "icons", "TERRAIN"]) {
    assert.ok(fn in artLib, `POPUP_ART.${fn}`);
  }
  const sprite = artLib.sprite();
  for (const id of ["pp-hatch", "pp-hatch-dense", "pp-hatch-x", "pp-hatch-h", "pp-hatch-v", "pp-stipple", "pp-gold", "pp-hex-clip", "pp-ground-summit", "pp-ground-forest", "pp-ground-river", "pp-ground-meadow", "pp-ground-observatory"]) {
    assert.ok(sprite.includes(`id="${id}"`), id);
  }
  // Ink and aged paper replace the pastel emerald-and-paper-cut palette.
  assert.match(art, /const INK = "#241c13";/);
  assert.match(art, /const PAPER_HI = "#f0e6cf";/);

  for (const terrain of ["summit", "forest", "river", "meadow", "observatory"]) {
    const face = artLib.tileFace(terrain, false);
    assert.ok(face.includes(`url(#pp-ground-${terrain})`), terrain);
    assert.match(face, /fill="#e7ddc4"/);
    const cut = artLib.cutout(terrain, false);
    assert.ok(cut.includes('stroke="#241c13"'), `${terrain} ink`);
    assert.ok(cut.includes("url(#pp-hatch"), `${terrain} hatching`);
    assert.ok((cut.match(/stroke-width="\.\d/g) || []).length >= 8, `${terrain} fine lines`);
    assert.notEqual(cut, artLib.cutout(terrain, true), `${terrain} can mirror`);
  }
  const scenes = ["summit", "forest", "river", "meadow", "observatory"].map((terrain) => artLib.cutout(terrain, false));
  assert.equal(new Set(scenes).size, 5, "five distinct terrain scenes");

  // Detailed engraved subjects, not simple shapes.
  const [summit, forest, river, meadow, observatory] = scenes;
  assert.ok(summit.includes("M60 24 L78 56 L67 67 L61 48 Z") && summit.includes("url(#pp-hatch)"), "hatched summit shadow facet");
  assert.ok((forest.match(/<circle cx=/g) || []).length > 30, "foliage built from clustered engraved lobes");
  assert.ok(forest.includes("url(#pp-hatch-h)"), "woodland bank hatching");
  assert.ok(river.includes("A20 19 0 0 0 24 84") && river.includes("M5 59.2 H85"), "stone bridge with arch and parapet");
  assert.ok(river.includes("ellipse cx="), "reed seed heads");
  assert.ok(meadow.includes("b06a55") && meadow.includes("7d8ea6") && meadow.includes("url(#pp-hatch-h)"), "botanical specimens");
  assert.ok(observatory.includes("rotate(-32)") && observatory.includes("A19 19 0 0 1 75 44 Z"), "observatory dome and brass telescope");
  assert.ok(observatory.includes('rx="5.2"') || observatory.includes('height="13.6"'), "fluted columns");
});

test("engraved cards remain legible plates of each card effect", () => {
  const artLib = loadArt();
  const ids = ["sufficient-reason", "clear-distinction", "common-notion", "intuitive-glance", "joyful-step"];
  const plates = ids.map((id) => artLib.cardArt(id));
  assert.equal(new Set(plates).size, 5);
  plates.forEach((plate) => {
    assert.ok(plate.includes('viewBox="0 0 120 76"'));
    assert.ok(plate.includes('stroke="#241c13"'));
    assert.ok(plate.includes("url(#pp-hatch"));
    assert.ok(plate.includes("url(#pp-card-"), "washed field");
  });
  const [dice, deck, eyes, glances, step] = plates;
  assert.ok(dice.includes("rotate(-14)") && dice.includes("rotate(12)"), "two tumbling dice");
  assert.ok(deck.includes("rotate(-30)") && deck.includes("rotate(9)"), "deck and drawn card");
  assert.equal((eyes.match(/r="8\.2"/g) || []).length, 2, "two irises");
  assert.ok(eyes.includes("M51.6 38 Q60 28.4 68.4 38"), "shared central lens");
  assert.equal((glances.match(/fill="#e4d0a0"/g) || []).length, 2, "two suns");
  assert.ok(step.includes("M0 -15.4 C7.8 -15.4") && step.includes("M12 20.4C7.8 16.6"), "footprint and joy petal");
  assert.ok(art.includes("// sufficient-reason: two tumbling dice give the card's two actions."));
});

test("engraved binding, typography and pawns replace the earlier toy-like look", () => {
  // Oxblood cloth, aged ivory paper, antique gold rules.
  assert.match(css, /--cloth-0:#5e2a24; --cloth-1:#421c18; --cloth-2:#24100e;/);
  assert.match(css, /--gold:#b89657; --gold-hi:#e6cf9b;/);
  assert.match(css, /--paper-0:#efe6d1; --paper-1:#e7dcc4;/);
  // The interface is set in serif and inscriptional faces, without the sans UI face.
  assert.match(css, /--font-ui:"Cormorant Garamond","Iowan Old Style",Georgia,serif;/);
  assert.match(css, /--font-display:"Cinzel","Cormorant Garamond",Georgia,serif;/);
  assert.doesNotMatch(css.slice(css.indexOf("ENGRAVED EDITION —")), /Manrope/);
  // Leather cover, bookbinder's tooling and a woven ribbon.
  assert.match(css, /linear-gradient\(140deg,#6a2e27 0%,#4e201b 46%,#2c110f 100%\)/);
  assert.match(css, /\.gg-ribbon\{[^}]*repeating-linear-gradient\(90deg, rgba\(255,246,224,\.12\)/s);
  // Rectangular letterpress buttons and square plate-number badges, not pills and dots.
  assert.match(css, /\.pp-btn\{height:30px;padding:0 13px;border-radius:2px;font:700 9\.5px\/1 var\(--font-display\)/);
  assert.match(css, /\.hex__badge\{border-radius:2px;/);
  // Pawns are turned chess pieces, not rounded figures with an embedded gem.
  assert.match(art, /function pawn\(player\)/);
  assert.match(css, /\.gg-cover-copy h1\{color:#ecd9ac;/);
});

test("the gallery links the engraved review while the pop-up feature and live game stay untouched", () => {
  const gallery = read("design/ui-previews/index.html");
  assert.ok(gallery.includes('class="g-banner" href="./garden-game-engraved.html"'));
  assert.ok(gallery.includes('<a href="./garden-game-engraved.html">Engraved edition · review</a>'));
  assert.ok(gallery.includes('title="Ethica Garden engraved edition preview"'));
  // The existing featured pop-up link and the published production game are unchanged by this review preview.
  assert.ok(gallery.includes('<a class="g-feature" href="./garden-game-popup.html">'));
  assert.ok(existsSync(new URL("game/index.html", root)));
  assert.equal(read("game/version.json").includes('"0.1.0"'), true);
});
