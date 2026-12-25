import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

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

test("world preview avoids forbidden Hebrew terms", () => {
  const forbidden = new Set(["גדר", "משפט", "באור", "עיון", "הפעליות", "הפעלות", "משיג", "למוד", "מופת", "מקרה"]);
  for (const name of world) {
    const found = read(name).split(/[^\u0590-\u05FF]+/).filter((word) => forbidden.has(word));
    assert.deepEqual(found, [], name);
  }
});
