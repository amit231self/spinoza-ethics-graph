import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const dir = new URL("../design/ui-previews/", import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), "utf8");
const game = ["garden-game.html", "garden-game.css", "garden-game.js"];

test("game preview loads only local, existing assets", () => {
  for (const name of game) {
    const source = read(name);
    assert.doesNotMatch(source, /https?:|["'(]\/\/[\w-]+\./, `${name} references a remote asset`);
    assert.doesNotMatch(source, /\.\.\/|\bsrc\//, `${name} reaches outside the preview folder`);
  }
  const refs = [...read("garden-game.html").matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(refs, ["./garden-game.css", "./data/preview-data.js", "./garden-game.js"]);
  const fonts = [...read("garden-game.css").matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(fonts.length > 0);
  for (const font of fonts) assert.ok(font.startsWith("./fonts/"), font);
  for (const ref of [...refs, ...fonts]) assert.ok(existsSync(new URL(ref, dir)), ref);
});

test("gallery promotes the hex board game and keeps the Reader", () => {
  const gallery = read("index.html");
  for (const link of ['href="./garden-game.html"', 'href="./garden-game.html?lang=he"', 'src="./garden-game.html"', 'title="Ethica Garden game preview"', 'href="./reader.html"', 'href="./reader.html?lang=he"', 'src="./reader.html"']) {
    assert.ok(gallery.includes(link), link);
  }
  assert.doesNotMatch(gallery, /(?:src|href)="\.\/(?:garden|garden-world)\.html/);
  assert.match(gallery, /Hex/i);
  assert.match(read("garden-game.html"), /Garden of Reasons/);
});

test("README describes the Garden board game", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const pattern of [/garden-game\.html/, /two-player/i, /hex board game/i, /Trace proof/i, /Open source/i, /עברית/]) {
    assert.match(readme, pattern);
  }
});

test("game copy has matching English and Hebrew keys and avoids forbidden terms", () => {
  const source = read("garden-game.js");
  const start = source.indexOf("const COPY = {");
  const end = source.indexOf("const CARD_DEFS = {");
  const block = source.slice(start, end).trim();
  const copy = runInNewContext(`(${block.replace(/^const COPY = /, "").replace(/;$/, "")})`);
  const en = Object.keys(copy.en).sort();
  const he = Object.keys(copy.he).sort();
  assert.ok(en.length >= 140, `expected at least 140 copy keys, got ${en.length}`);
  assert.deepEqual(he, en);
  for (const key of en) {
    assert.ok(copy.en[key].trim().length > 0, `empty English copy: ${key}`);
    assert.ok(copy.he[key].trim().length > 0, `empty Hebrew copy: ${key}`);
  }
  const forbidden = new Set(["גדר", "משפט", "באור", "עיון", "הפעליות", "הפעלות", "משיג", "למוד", "מופת", "מקרה"]);
  for (const name of game) {
    const words = read(name).split(/[^\u0590-\u05FF]+/).filter(Boolean);
    assert.deepEqual(words.filter((word) => forbidden.has(word)), [], name);
  }
  for (const text of Object.values(copy.he)) {
    const words = text.split(/[^\u0590-\u05FF]+/).filter(Boolean);
    assert.deepEqual(words.filter((word) => forbidden.has(word)), [], text);
  }
});

test("game copy matches the English and Hebrew copy deck", () => {
  const source = read("garden-game.js");
  const start = source.indexOf("const COPY = {");
  const end = source.indexOf("const CARD_DEFS = {");
  const block = source.slice(start, end).trim().replace(/^const COPY = /, "").replace(/;$/, "");
  const copy = runInNewContext(`(${block})`);
  const deck = readFileSync(new URL("../openspec/changes/add-garden-board-game-preview/game-copy.md", import.meta.url), "utf8");
  const rows = new Map();
  for (const line of deck.split("\n")) {
    const match = /^\|\s*`([^`]+)`\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|$/.exec(line.trim());
    if (match) rows.set(match[1], { en: match[2], he: match[3] });
  }
  const keys = Object.keys(copy.en);
  assert.deepEqual([...rows.keys()].sort(), keys.slice().sort());
  for (const key of keys) {
    assert.equal(copy.en[key], rows.get(key).en, `English copy: ${key}`);
    assert.equal(copy.he[key], rows.get(key).he, `Hebrew copy: ${key}`);
  }
});

test("game script defines the real trails and card deck", () => {
  const source = read("garden-game.js");
  for (const card of ["sufficient-reason", "clear-distinction", "common-notion", "intuitive-glance", "joyful-step"]) {
    assert.ok(source.includes(`"${card}"`), card);
  }
  for (const key of ["players.inquirer", "players.friend", "action.roll", "action.claim", "action.trace", "action.end", "rules.step1"]) {
    assert.ok(source.includes(`"${key}"`), key);
  }
});
