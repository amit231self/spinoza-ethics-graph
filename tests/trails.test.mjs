import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildDataset } from "../scripts/corpus-parser.mjs";
import trails from "../src/data/trails.json" with { type: "json" };
import { moveTrail, resolveTrail, validateTrail } from "../src/lib/trails.ts";

const source = readFileSync(new URL("../corpus/ethics-elwes.txt", import.meta.url), "utf8");

test("all four curated trails are complete and follow the directed Elwes graph", () => {
  assert.deepEqual(trails.map(({ id, title }) => [id, title]), [
    ["geometrical-method", "The Geometrical Method"],
    ["mind-and-body", "Mind and Body"],
    ["emotions", "The Life of the Emotions"],
    ["freedom", "Freedom and Blessedness"],
  ]);
  assert.equal(new Set(trails.map(({ id }) => id)).size, trails.length);
  const corpus = buildDataset(source);
  assert.equal(corpus.meta.audit.unresolved.length, 0);
  for (const trail of trails) assert.deepEqual(validateTrail(trail, corpus), [], trail.title);
});

const fixture = {
  id: "fixture", title: "Fixture", purpose: "Checks each connection kind.",
  stops: ["A", "B", "C", "D", "E"].map((nodeId) => ({ nodeId, prompt: `Read ${nodeId}.` })),
};
const graph = {
  nodes: fixture.stops.map(({ nodeId }) => ({ id: nodeId })),
  edges: [
    { source: "A", target: "B", kind: "proof" },
    { source: "B", target: "C", kind: "sequence" },
    { source: "D", target: "E", kind: "proof" },
  ],
  mentions: [{ from: "C", to: "D" }],
};

test("accepts proof, sequence and mention links only in their forward direction", () => {
  assert.deepEqual(validateTrail(fixture, graph), []);
  for (const edge of graph.edges) {
    const reversed = { ...edge, source: edge.target, target: edge.source };
    const edges = graph.edges.map((item) => item === edge ? reversed : item);
    assert.deepEqual(validateTrail(fixture, { ...graph, edges }), [
      `No directed connection from ${edge.source} to ${edge.target}.`,
    ]);
  }
  assert.deepEqual(validateTrail(fixture, { ...graph, mentions: [{ from: "D", to: "C" }] }), [
    "No directed connection from C to D.",
  ]);
});

test("rejects missing nodes, disconnected stops and incomplete definitions", () => {
  assert.deepEqual(validateTrail(fixture, { ...graph, nodes: graph.nodes.slice(0, -1) }), ["Unknown node: E."]);
  assert.deepEqual(validateTrail(fixture, { ...graph, mentions: [] }), ["No directed connection from C to D."]);
  assert.notEqual(validateTrail({ ...fixture, stops: fixture.stops.slice(0, 4) }, graph).length, 0);
  for (const field of ["id", "title", "purpose"]) {
    assert.notEqual(validateTrail({ ...fixture, [field]: " " }, graph).length, 0);
  }
  assert.deepEqual(validateTrail({ ...fixture, stops: [{ nodeId: "A", prompt: " " }, ...fixture.stops.slice(1)] }, graph), [
    "Step 1 needs a node ID and prompt.",
  ]);
});

test("resolves step numbers and completes without moving beyond the final stop", () => {
  const first = { trailId: fixture.id, step: 1, completed: false };
  assert.equal(resolveTrail([fixture], first).stop.nodeId, "A");
  assert.equal(moveTrail(fixture, first, -1), null);
  const second = moveTrail(fixture, first, 1);
  assert.equal(resolveTrail([fixture], second).stop.nodeId, "B");
  assert.deepEqual(moveTrail(fixture, second, -1), first);

  const last = { ...first, step: fixture.stops.length };
  const done = moveTrail(fixture, last, 1);
  assert.deepEqual(done, { ...last, completed: true });
  assert.equal(resolveTrail([fixture], done).stop.nodeId, "E");
  assert.equal(moveTrail(fixture, done, 1), null);
  assert.equal(resolveTrail([fixture], { ...first, completed: true }), null);
  assert.equal(resolveTrail([fixture], { ...first, trailId: "unknown" }), null);
  for (const step of [0, 1.5, fixture.stops.length + 1]) {
    assert.equal(resolveTrail([fixture], { ...first, step }), null);
  }
});
