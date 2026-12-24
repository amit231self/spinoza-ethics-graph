import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildDataset } from "../scripts/corpus-parser.mjs";
import { indexSearch, normalizeReference, searchItems } from "../src/lib/search.ts";

const corpus = buildDataset(readFileSync(new URL("../corpus/ethics-elwes.txt", import.meta.url), "utf8"));
const index = indexSearch(corpus);
const ids = (results) => results.map(({ item }) => item.id);

test("normalizes compact, numeric, and expanded references before text matching", () => {
  for (const variant of ["I P11", "1p11", "IP11", "Part I Proposition 11", "  Part 1: Prop. XI  ", "I-P11"]) {
    assert.equal(normalizeReference(variant), "I-P11");
    const first = searchItems(index, variant)[0];
    assert.equal(first.item.id, "I-P11", variant);
    assert.ok(first.snippet.startsWith("God, or substance"));
  }
  assert.equal(normalizeReference("2 postulate 1"), "II-Post1");
  assert.equal(normalizeReference("III-E-GENERAL"), "III-E-GENERAL");
});

test("finds proof text and returns that passage rather than the statement", () => {
  const results = searchItems(index, "  NON--EXISTENCE\n  of a square circle ");
  const hit = results.find(({ item }) => item.id === "I-P11");
  assert.ok(hit);
  assert.equal(hit.item.type, "proposition");
  assert.match(hit.snippet, /non--existence of a square circle/);
  assert.ok(!hit.item.statement.includes("square circle"));
});

test("finds statement text, Parts, Part titles, and types", () => {
  const [statement] = searchItems(index, "Existence belongs to the nature of substances");
  assert.equal(statement.item.id, "I-P7");
  assert.match(statement.snippet, /Existence belongs to the nature of substances/);
  assert.deepEqual(ids(searchItems(index, "Part 2")), corpus.nodes.filter(({ part }) => part === "II").map(({ id }) => id));
  assert.ok(ids(searchItems(index, "On the Nature and Origin of the Mind")).includes("II-P7"));
  assert.deepEqual(ids(searchItems(index, "axioms")), corpus.nodes.filter(({ type }) => type === "axiom").map(({ id }) => id));
  assert.deepEqual(ids(searchItems(index, "part I propositions")), corpus.nodes
    .filter(({ part, type }) => part === "I" && type === "proposition").map(({ id }) => id));
});

test("respects hidden Parts without suppressing the focused item", () => {
  const hidden = new Set(["I"]);
  assert.deepEqual(searchItems(index, "1p11", hidden, "II-P7"), []);
  assert.deepEqual(ids(searchItems(index, "1p11", hidden, "I-P11")), ["I-P11"]);
  assert.deepEqual(ids(searchItems(index, "Part I", hidden, "I-P11")), ["I-P11"]);
  const visibleAxioms = searchItems(index, "axioms", hidden, "II-P7");
  assert.ok(visibleAxioms.length > 0 && visibleAxioms.every(({ item }) => item.part !== "I"));
  assert.deepEqual(ids(searchItems(index, "1p11", new Set(), "II-P7")), ["I-P11"]);
});

test("returns no stale matches for blank or unmatched queries", () => {
  for (const query of ["", " \n  ", "magenta penguins on Mars", "Part V Proposition 999"]) {
    assert.deepEqual(searchItems(index, query), []);
  }
});

test("ranks statement matches above proof matches and resolves ties by corpus order", () => {
  function passage(sortOrder, statement, proof = "") {
    const id = `I-P${sortOrder}`;
    const node = corpus.nodes.find((item) => item.id === id);
    assert.ok(node, `Missing corpus fixture ${id}`);
    return { ...node, sortOrder, statement, text: statement + proof };
  }
  const nodes = [
    passage(3, "Third passage", " contains a rare phrase"),
    passage(2, "A rare phrase"),
    passage(1, "First passage", " contains a rare phrase"),
  ];
  for (const ordered of [nodes, nodes.toReversed()]) {
    const fixture = indexSearch({ nodes: ordered, parts: corpus.parts });
    assert.deepEqual(ids(searchItems(fixture, "rare phrase")), ["I-P2", "I-P1", "I-P3"]);
  }
});
