import assert from "node:assert/strict";
import { test } from "node:test";
import { getConnections, indexGraph, layoutNeighborhood } from "../src/lib/graph.ts";

const item = (id, part = "I", sortOrder = 0) => ({ id, part, sortOrder });
const proof = (source, target) => ({ source, target, kind: "proof" });
const mention = (from, to, ...evidence) => ({ from, to, evidence, occurrences: 1 });
const fixture = {
  nodes: [item("F", "II"), item("A", "II", 3), item("Earlier", "I", 1), item("Later", "I", 2), item("Notes"), item("Empty"), item("Beyond", "II", 4)],
  edges: [
    proof("A", "F"), proof("Later", "F"), proof("A", "F"),
    { source: "A", target: "F", kind: "sequence" }, proof("Earlier", "F"),
    { source: "F", target: "A", kind: "sequence" }, proof("Beyond", "Later"),
  ],
  mentions: [
    mention("F", "Notes", "note"), mention("F", "Notes", "note", "explanation"),
    mention("Notes", "F", "footnote"), mention("F", "F", "note"), mention("F", "missing", "note"),
  ],
};

const relationKeys = (entries) => entries.map(({ item: { id }, kind }) => [id, kind]);

test("connection entries are sorted by Part and source order and retain parallel relation kinds", () => {
  const direct = getConnections(indexGraph(fixture), "F");
  assert.deepEqual(relationKeys(direct.dependsOn), [
    ["Earlier", "proof"], ["Later", "proof"], ["A", "proof"], ["A", "sequence"],
  ]);
  assert.deepEqual(relationKeys(direct.leadsTo), [["A", "sequence"]]);
  assert.deepEqual(getConnections(indexGraph({
    nodes: fixture.nodes.toReversed(), edges: fixture.edges.toReversed(), mentions: fixture.mentions.toReversed(),
  }), "F"), direct);
});

test("note mentions keep their direction and evidence but stay out of edge adjacency and layout", () => {
  const graph = indexGraph(fixture);
  const notes = fixture.nodes.find(({ id }) => id === "Notes");
  assert.deepEqual(getConnections(graph, "F").mentionedInNotes, [
    { item: notes, kind: "mention", direction: "incoming", evidence: ["footnote"], filtered: false },
    { item: notes, kind: "mention", direction: "outgoing", evidence: ["explanation", "note"], filtered: false },
  ]);
  assert.equal(graph.incoming.has("Notes"), false);
  assert.equal(graph.outgoing.has("Notes"), false);
  assert.ok(!layoutNeighborhood(graph, "F", 2).nodes.some(({ item }) => item.id === "Notes"));
});

test("hidden Parts flag connections, are not traversed, and can still be focused", () => {
  const graph = indexGraph(fixture);
  const hidden = new Set(["I"]);
  const { dependsOn, leadsTo, mentionedInNotes } = getConnections(graph, "F", hidden);
  assert.deepEqual(dependsOn.map(({ filtered }) => filtered), [true, true, false, false]);
  assert.equal(leadsTo[0].filtered, false);
  assert.ok(mentionedInNotes.every(({ filtered }) => filtered));
  const visible = layoutNeighborhood(graph, "F", 2, hidden);
  assert.ok(visible.nodes.every(({ item }) => item.part !== "I" && item.id !== "Beyond"));
  const filteredFocus = layoutNeighborhood(graph, "Earlier", 1, hidden);
  assert.ok(filteredFocus.nodes.some(({ item, role }) => item.id === "Earlier" && role === "focus"));
  assert.ok(hidden.has("I"));
});

test("connection groups are present even with no links or mention data", () => {
  const graph = indexGraph({ nodes: [item("Empty")], edges: [] });
  assert.deepEqual(getConnections(graph, "Empty"), { dependsOn: [], leadsTo: [], mentionedInNotes: [] });
});
