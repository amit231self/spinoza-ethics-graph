import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildDataset, parseCorpus } from "../scripts/corpus-parser.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const source = read("corpus/ethics-elwes.txt");
const committed = JSON.parse(read("scripts/citation-overrides.json"));
const cli = fileURLToPath(new URL("../scripts/build-corpus.mjs", import.meta.url));

let cached;
const dataset = () => (cached ??= buildDataset(source));
const node = (id) => {
  const found = dataset().nodes.find((item) => item.id === id);
  assert.ok(found, `missing node ${id}`);
  return found;
};
const allSegments = (item) => [
  ...item.sections.flatMap((section) => section.segments),
  ...(item.footnotes ?? []).flatMap((footnote) => footnote.segments),
];
const spans = (id) => allSegments(node(id)).filter((segment) => typeof segment !== "string");
const plain = (segments) => segments.map((segment) => segment.text ?? segment).join("");
const edges = (from, to, kind) =>
  dataset().edges.filter((edge) => edge.source === from && edge.target === to && edge.kind === kind);
const mentions = (from, to) =>
  dataset().mentions.filter((mention) => mention.from === from && mention.to === to);

function withDirectory(run) {
  const directory = mkdtempSync(join(tmpdir(), "ethics-citations-"));
  try {
    run(directory);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("Proof citations create edges", () => {
  assert.equal(edges("I-P7", "I-P11", "proof").length, 1);
  assert.equal(edges("I-A4", "II-P7", "proof").length, 1);
  assert.equal(edges("II-A6", "II-L3", "proof").length, 1, "Lemma proofs create edges too");
  assert.ok(edges("I-P7", "I-P11", "proof")[0].evidence.includes("proof"));
});

test("Sequence links follow each Part", () => {
  const sequence = dataset().edges.filter((edge) => edge.kind === "sequence");
  assert.equal(sequence.length, 254);
  for (const item of dataset().nodes.filter((entry) => entry.type === "proposition")) {
    const number = Number(item.id.split("-P")[1]);
    assert.deepEqual(
      sequence.filter((edge) => edge.target === item.id).map((edge) => edge.source),
      number === 1 ? [] : [`${item.part}-P${number - 1}`],
      item.id,
    );
  }
});

test("Note-only citations stay out of the proof graph", () => {
  assert.equal(mentions("II-P10", "I-P5").length, 1);
  assert.deepEqual(mentions("II-P10", "I-P5")[0].evidence, ["note"]);
  assert.equal(edges("I-P5", "II-P10", "proof").length, 0);

  const proofPairs = new Set(
    dataset()
      .edges.filter((edge) => edge.kind === "proof")
      .map((edge) => `${edge.source} ${edge.target}`),
  );
  for (const { from, to } of dataset().mentions) {
    assert.ok(!proofPairs.has(`${to} ${from}`), `${from} -> ${to} is both edge and mention`);
    assert.notEqual(from, to);
  }
});

test("Repeated citations are deduplicated", () => {
  const found = edges("I-P7", "I-P8", "proof");
  assert.equal(found.length, 1);
  assert.equal(found[0].occurrences, 2);
  const keys = dataset().edges.map((edge) => `${edge.source} ${edge.target} ${edge.kind}`);
  assert.equal(new Set(keys).size, keys.length);
});

test("Citation spans preserve the source text", () => {
  const originals = new Map(parseCorpus(source).map((item) => [item.id, item]));
  for (const item of dataset().nodes) {
    const original = originals.get(item.id);
    assert.deepEqual(
      item.sections.map((section) => plain(section.segments)),
      original.sections.map((section) => section.segments.join("")),
      item.id,
    );
    for (const footnote of item.footnotes ?? []) {
      assert.equal(plain(footnote.segments), footnote.text, item.id);
    }
  }
  const proof = node("I-P11").sections.find((section) => section.kind === "proof");
  assert.ok(proof.segments.some((part) => part.text === "Prop. vii." && part.target === "I-P7"));
});

test("Citation forms resolve to the cited node", () => {
  const table = [
    ["I-P1", "Deff. iii.", "I-D3"],
    ["I-P1", "v.", "I-D5"],
    ["I-P6", "the last Prop.", "I-P6"],
    ["I-P13", "Prop. viii", "I-P8"],
    ["I-P15", "Prop. vi", "I-P6"],
    ["I-P15", "Prop. viii.", "I-P8"],
    ["II-P1", "Pt. i., Deff. iv.", "I-D4"],
    ["II-P1", "vi.", "I-D6"],
    ["II-P3", "the first Prop. of this Part", "II-P1"],
    ["II-L5", "the last Lemma", "II-L4"],
    ["II-P10", "I.v.", "I-P5"],
    ["II-P10", "i. 15", "I-P15"],
    ["II-P10", "i. 25. Coroll.", "I-P25"],
    ["II-P40", "xviii.", "II-P18"],
    ["III-P15", "the next Prop.", "III-P16"],
    ["III-P34", "III. 30", "III-P30"],
    ["IV-P3", "the axiom of this part", "IV-A1"],
    ["IV-P7", "IV. Ax.", "IV-A1"],
    ["IV-P7", "general Definition of the Emotions", "III-E-GENERAL"],
    ["IV-P37", "IV. xxxiii.", "IV-P33"],
    ["IV-P37", "xxxiv.", "IV-P34"],
    ["IV-P47", "Def. of the Emotions, Explanation xii.", "III-E12"],
    ["IV-P47", "xiii.", "III-E13"],
    ["IV-P59", "Def. ii.", "III-D2"],
    ["V-P4", "Lemma ii. after II. xiii.", "II-L2"],
    ["V-P20", "Propositions i.", "III-P1"],
    ["V-P20", "iii. of Part III.", "III-P3"],
  ];
  for (const [id, token, target] of table) {
    assert.ok(
      spans(id).some((span) => span.text === token && span.target === target),
      `${id}: "${token}" should resolve to ${target}`,
    );
  }
});

test("Citations of other works are not links", () => {
  assert.ok(!spans("I-P19").some((span) => span.text.startsWith("Prop. xix.")));
  const ovid = node("III-P31").footnotes[0];
  assert.match(ovid.text, /"Amores," II\. xix\./);
  assert.ok(ovid.segments.every((segment) => typeof segment === "string"));
});

test("No citation-like text is left unmarked", () => {
  const loose =
    /(?<![A-Za-z])(?:(?:Prop|Props|Def|Deff|Ax|Axiom|Post|Postulate|Lemma|Lemmas)\.? ?[ivxl]+|(?:I|II|III|IV|V)\.,? ?[ivxl]+)(?![A-Za-z])/g;
  const leftovers = [];
  for (const item of dataset().nodes) {
    const texts = [...item.sections, ...(item.footnotes ?? [])];
    for (const { segments } of texts) {
      // A null byte stands in for each span so neighbours cannot join up.
      const rest = segments.map((part) => (typeof part === "string" ? part : "\0")).join("");
      for (const [match] of rest.matchAll(loose)) leftovers.push(`${item.id}: ${match}`);
    }
  }
  assert.deepEqual(leftovers.sort(), ["I-P19: Prop. xix", "III-P31: II. xix"]);
});

test("Overrides resolve shorthand citations", () => {
  const byEntry = (a, b) =>
    `${a.source} ${a.token}`.localeCompare(`${b.source} ${b.token}`, "en");
  assert.deepEqual(
    [...dataset().meta.audit.overrides].sort(byEntry),
    [...committed].sort(byEntry),
  );
  const stale = { source: "I-P1", token: "nothing", occurrence: 1, target: "I-P1", reason: "x" };
  assert.throws(() => buildDataset(source, [...committed, stale]), /unused override I-P1/);
  const unknown = { ...stale, target: "I-P99" };
  assert.throws(() => buildDataset(source, [...committed, unknown]), /unknown target I-P99/);
});

test("Unresolved citations fail the audit", () => {
  withDirectory((directory) => {
    const overrides = join(directory, "overrides.json");
    const out = join(directory, "ethics.json");
    writeFileSync(overrides, "[]");
    const run = spawnSync(process.execPath, [cli, "--overrides", overrides, "--out", out], {
      encoding: "utf8",
    });
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /II-L3: unresolved citation "Ax\. i\."/);
    assert.ok(!existsSync(out));
  });
});

test("Clean audit output", () => {
  withDirectory((directory) => {
    const out = join(directory, "ethics.json");
    const run = spawnSync(process.execPath, [cli, "--out", out], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    const built = JSON.parse(readFileSync(out, "utf8"));
    const { counts, unresolved } = built.meta.audit;
    assert.deepEqual(unresolved, []);
    assert.equal(counts.nodes, built.nodes.length);
    assert.equal(counts.proofEdges + counts.sequenceEdges, built.edges.length);
    assert.equal(counts.mentions, built.mentions.length);
    for (const expected of [
      "0 unresolved citations",
      `${counts.nodes} nodes`,
      `${counts.proofEdges} proof edges`,
      `${counts.sequenceEdges} sequence edges`,
      `${counts.mentions} mentions`,
      `${committed.length} overrides applied`,
    ]) {
      assert.ok(run.stdout.includes(expected), `missing "${expected}"`);
    }
    for (const entry of committed) {
      assert.ok(run.stdout.includes(`override ${entry.source} "${entry.token}"`));
    }
  });
});
