import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const dir = new URL("../design/ui-previews/", import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), "utf8");
const world = ["garden-world.html", "garden-world.css", "garden-world.js"];

test("world preview loads only local, existing assets", () => {
  for (const name of world) {
    const source = read(name);
    assert.doesNotMatch(source, /https?:|["'(]\/\/[\w-]+\./, `${name} references a remote asset`);
    assert.doesNotMatch(source, /\.\.\/|\bsrc\//, `${name} reaches outside the preview folder`);
  }
  const refs = [...read("garden-world.html").matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(refs, ["./garden-world.css", "./data/preview-data.js", "./garden-world.js"]);
  const fonts = [...read("garden-world.css").matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(fonts.length > 0);
  for (const font of fonts) assert.ok(font.startsWith("./fonts/"), font);
  for (const ref of [...refs, ...fonts]) assert.ok(existsSync(new URL(ref, dir)), ref);
});

test("gallery promotes the world preview and keeps the Reader", () => {
  const gallery = read("index.html");
  for (const link of ['href="./garden-world.html"', 'href="./garden-world.html?lang=he"', 'src="./garden-world.html"', 'href="./reader.html"', 'href="./reader.html?lang=he"', 'src="./reader.html"']) {
    assert.ok(gallery.includes(link), link);
  }
  assert.doesNotMatch(gallery, /(?:src|href)="\.\/garden\.html\?lang=he"/);
});

test("world preview uses the credited local mountain plate", () => {
  const assets = world.flatMap((name) => read(name).match(/\.\/assets\/[\w.-]+/g) || []);
  assert.deepEqual([...new Set(assets)], ["./assets/alpine-ascent.jpg"]);
  assert.ok(existsSync(new URL(assets[0], dir)));
  const notices = readFileSync(new URL("../THIRD_PARTY_NOTICES.md", import.meta.url), "utf8");
  assert.match(notices, /Alex Shutin/);
  assert.match(notices, /CC0/);
});

test("gallery and README describe the alpine world", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const [name, source] of [["gallery", read("index.html")], ["README", readme]]) {
    assert.match(source, /alpine/i, name);
    assert.match(source, /cairn/i, name);
    assert.match(source, /climbing[ -]rope/i, name);
    assert.doesNotMatch(source, /floating|island/i, name);
  }
});

test("world preview has matching English and Hebrew copy keys", () => {
  const source = read("garden-world.js");
  const copy = source.slice(source.indexOf("const COPY = {"), source.indexOf("const ICONS = {"));
  const [en, he] = copy.split("\n    he: {").map((block) => [...block.matchAll(/^ {6}"([^"]+)":/gm)].map((m) => m[1]).sort());
  assert.ok(en.length > 100);
  assert.deepEqual(he, en);
});

test("world preview ships four trails with matching stops from the corpus", () => {
  const context = { window: {} };
  runInNewContext(read("data/preview-data.js"), context);
  const { corpus, trails, heTrails } = context.window.PREVIEW_DATA;
  const ids = new Set(corpus.nodes.map((node) => node.id));
  const outline = (list) => Array.from(list, (trail) => `${trail.id}:${Array.from(trail.stops, (stop) => stop.nodeId).join(",")}`);
  assert.equal(trails.length, 4);
  assert.deepEqual(outline(heTrails), outline(trails));
  for (const trail of trails) for (const stop of trail.stops) assert.ok(ids.has(stop.nodeId), stop.nodeId);
});

test("world preview copy matches the English and Hebrew copy deck", () => {
  const source = read("garden-world.js");
  const start = source.indexOf("const COPY = {") + "const COPY = ".length;
  const end = source.indexOf("const ICONS = {");
  const copy = runInNewContext(`(${source.slice(start, end).trim().replace(/;$/, "")})`);
  const deck = readFileSync(new URL("../openspec/changes/add-garden-world-preview/world-copy.md", import.meta.url), "utf8");
  const rows = new Map();
  for (const line of deck.split("\n")) {
    const match = /^\|\s*`([^`]+)`\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|$/.exec(line.trim());
    if (match) rows.set(match[1], { en: match[2], he: match[3] });
  }
  const keys = Object.keys(copy.en);
  assert.ok(keys.length >= 125);
  assert.deepEqual(Object.keys(copy.he).sort(), keys.slice().sort());
  assert.deepEqual([...rows.keys()].sort(), keys.slice().sort());
  for (const key of keys) {
    assert.equal(copy.en[key], rows.get(key).en, `English copy: ${key}`);
    assert.equal(copy.he[key], rows.get(key).he, `Hebrew copy: ${key}`);
  }
});

test("world preview avoids forbidden Hebrew terms", () => {
  const forbidden = new Set(["גדר", "משפט", "באור", "עיון", "הפעליות", "הפעלות", "משיג", "למוד", "מופת", "מקרה"]);
  for (const name of world) {
    const found = read(name).split(/[^\u0590-\u05FF]+/).filter((word) => forbidden.has(word));
    assert.deepEqual(found, [], name);
  }
  const rendered = [
    copyStringsForTest().en, copyStringsForTest().he,
  ].flat();
  for (const text of rendered) {
    const found = text.split(/[^\u0590-\u05FF]+/).filter((word) => forbidden.has(word));
    assert.deepEqual(found, [], text);
  }
});

function copyStringsForTest() {
  const source = read("garden-world.js");
  const start = source.indexOf("const COPY = {") + "const COPY = ".length;
  const end = source.indexOf("const ICONS = {");
  const copy = runInNewContext(`(${source.slice(start, end).trim().replace(/;$/, "")})`);
  return { en: Object.values(copy.en), he: Object.values(copy.he) };
}
