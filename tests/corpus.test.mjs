import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildDataset } from "../scripts/corpus-parser.mjs";

const source = readFileSync(new URL("../corpus/ethics-elwes.txt", import.meta.url), "utf8");
const cli = fileURLToPath(new URL("../scripts/build-corpus.mjs", import.meta.url));
const parts = ["I", "II", "III", "IV", "V"];

let cached;
const dataset = () => (cached ??= buildDataset(source));
const node = (id) => {
  const found = dataset().nodes.find((item) => item.id === id);
  assert.ok(found, `missing node ${id}`);
  return found;
};
const kinds = (id) => node(id).sections.map((section) => section.kind);
const plain = (segments) => segments.map((segment) => segment.text ?? segment).join("");

test("All propositions are present", () => {
  const { nodes } = dataset();
  const propositions = nodes.filter((item) => item.type === "proposition");
  assert.equal(propositions.length, 259);
  for (const [index, total] of [36, 49, 59, 73, 42].entries()) {
    const part = parts[index];
    assert.deepEqual(
      propositions.filter((item) => item.part === part).map((item) => item.id),
      Array.from({ length: total }, (_, i) => `${part}-P${i + 1}`),
    );
  }
  assert.equal(new Set(nodes.map((item) => item.id)).size, nodes.length);
});

test("Labelled non-proposition items are present", () => {
  const types = ["definition", "axiom", "postulate", "lemma", "emotion"];
  const table = parts.map((part) =>
    types.map((type) => dataset().nodes.filter((item) => item.part === part && item.type === type).length),
  );
  assert.deepEqual(table, [
    [8, 7, 0, 0, 0],
    [8, 10, 6, 7, 0],
    [3, 0, 2, 0, 49],
    [8, 1, 0, 0, 0],
    [0, 2, 0, 0, 0],
  ]);
  assert.equal(dataset().nodes.length, 370);
  for (const id of ["II-D8", "II-A10", "II-L7", "II-Post6", "III-E48", "III-E-GENERAL", "IV-A1"]) {
    node(id);
  }
});

test("Repeated printed labels are disambiguated", () => {
  const repeated = ["II-A1", "II-A6", "II-A8"].map(node);
  assert.deepEqual(repeated.map((item) => item.printedLabel), ["Axiom I", "Axiom I", "Axiom I"]);
  assert.deepEqual(
    repeated.map((item) => item.group),
    ["opening axioms", "motion and rest", "modes of one body"],
  );
});

test("Every node has readable source content", () => {
  for (const item of dataset().nodes) {
    assert.ok(item.text.trim(), `${item.id} has no text`);
    assert.equal(item.sections[0].kind, "statement");
    assert.equal(item.statement, plain(item.sections[0].segments));
    let cursor = 0;
    for (const section of item.sections) {
      const content = plain(section.segments);
      const at = item.text.indexOf(content, cursor);
      assert.ok(content && at >= cursor, `${item.id} sections are empty or out of order`);
      cursor = at + content.length;
    }
  }

  assert.deepEqual(kinds("I-P9"), ["statement"]);
  assert.deepEqual(kinds("I-P11"), ["statement", "proof", "another-proof", "another-proof", "note"]);
  assert.deepEqual(
    node("I-P20").sections.slice(2).map((section) => section.label),
    ["Corollary I", "Corollary II"],
  );
  assert.deepEqual(kinds("II-P9"), ["statement", "proof", "corollary", "proof"]);
  assert.deepEqual(kinds("V-P20"), ["statement", "proof", "note"]);
  assert.match(node("V-P20").text, /I\. In the actual knowledge[\s\S]*V\. Lastly, in the order/);
  assert.doesNotMatch(node("I-P36").text, /In the foregoing I have explained/);
  assert.doesNotMatch(node("IV-P73").text, /concerning the right way of life/);
  assert.doesNotMatch(node("III-P59").text, /Desire is the actual essence of man/);
  assert.ok(node("V-P42").text.endsWith("as they are rare."));
  const footnotes = dataset().nodes.flatMap((item) => item.footnotes ?? []);
  assert.equal(footnotes.length, 17);
  assert.match(node("III-P31").text, /Speremus pariter[\s\S]*Ferreus est/);
});

test("Rebuilding offline produces identical output", () => {
  const directory = mkdtempSync(join(tmpdir(), "ethics-corpus-"));
  try {
    const preload = join(directory, "offline.mjs");
    writeFileSync(
      preload,
      [
        'import net from "node:net";',
        'const refuse = () => { throw new Error("network disabled"); };',
        "globalThis.fetch = refuse;",
        "net.Socket.prototype.connect = refuse;",
      ].join("\n"),
    );
    const [first, second] = ["first", "second"].map((run) => {
      const out = join(directory, run, "ethics.json");
      execFileSync(process.execPath, ["--import", pathToFileURL(preload).href, cli, "--out", out], {
        stdio: "pipe",
      });
      return readFileSync(out);
    });
    assert.ok(first.equals(second));
    assert.equal(JSON.parse(first).meta.schemaVersion, 1);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("Malformed input fails loudly", () => {
  const noEnd = source.replace(/\*\*\* END OF THE PROJECT GUTENBERG EBOOK[^\r\n]*/, "");
  assert.throws(() => buildDataset(noEnd), /END marker/);
  const skipped = source.replace(/PROP\. V\.(\s+There cannot exist)/, "PROP. VII.$1");
  assert.throws(() => buildDataset(skipped), /out of sequence/);
});
