import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildDataset } from "../scripts/corpus-parser.mjs";
import { countHiddenConnections, edgePath, getConnections, indexGraph, layoutNeighborhood, relationBetween } from "../src/lib/graph.ts";
import { fitView, resetView, revealBounds } from "../src/lib/viewport.ts";

const item = (id, part = "I", sortOrder = 0) => ({ id, part, sortOrder });
const edge = (source, target, kind = "proof") => ({ source, target, kind });
const keys = (layout) => layout.nodes.map((node) => node.key);

const fixture = {
  nodes: [item("F"), item("A", "II", 1), item("B"), item("C"), item("D"), item("E", "I", 2), item("M")],
  edges: [
    edge("A", "F"), edge("A", "F", "sequence"), edge("A", "F"),
    edge("B", "A"), edge("E", "F"), edge("E", "A"),
    edge("F", "C", "sequence"), edge("C", "A"), edge("C", "D"),
    edge("F", "F"), edge("unknown", "F"), edge("F", "M", "mention"),
  ],
  mentions: [{ from: "M", to: "F" }],
};

test("I-P11 has the expected direct proof prerequisite and sequence dependent", () => {
  const source = readFileSync(new URL("../corpus/ethics-elwes.txt", import.meta.url), "utf8");
  const graph = indexGraph(buildDataset(source));
  const layout = layoutNeighborhood(graph, "I-P11", 1);
  assert.ok(layout.edges.some(({ key }) => key === "up:I-P7>focus:I-P11:proof"));
  assert.ok(layout.edges.some(({ key }) => key === "focus:I-P11>down:I-P12:sequence"));
  assert.ok(layout.nodes.every(({ column }) => Math.abs(column) <= 1));
  assert.ok(layoutNeighborhood(graph, "I-P11", 2).nodes.some(({ column }) => Math.abs(column) === 2));
});

test("indexes directed edges, excluding mentions, duplicate edges and invalid endpoints", () => {
  const { incoming, outgoing } = indexGraph(fixture);
  assert.deepEqual(incoming.get("F"), [edge("A", "F"), edge("A", "F", "sequence"), edge("E", "F")]);
  assert.deepEqual(outgoing.get("F"), [edge("F", "C", "sequence")]);
  assert.equal(incoming.has("M"), false);
  assert.equal(outgoing.has("M"), false);
});

test("bounded BFS keeps shortest paths and deterministic columns sorted by Part and source order", () => {
  const graph = indexGraph(fixture);
  const direct = layoutNeighborhood(graph, "F", 1);
  const extended = layoutNeighborhood(graph, "F", 2);
  assert.deepEqual(keys(direct), ["up:E", "up:A", "focus:F", "down:C"]);
  assert.deepEqual(keys(extended), ["up:B", "up:C", "up:E", "up:A", "focus:F", "down:C", "down:D", "down:A"]);
  const shuffled = indexGraph({ nodes: fixture.nodes.toReversed(), edges: fixture.edges.toReversed() });
  assert.deepEqual(layoutNeighborhood(shuffled, "F", 2).nodes, extended.nodes);
  assert.deepEqual(keys(layoutNeighborhood(graph, "F", 1)), keys(direct));
  for (const column of [-2, -1, 0, 1, 2]) {
    const rows = extended.nodes.filter((node) => node.column === column);
    const first = rows[0];
    const last = rows.at(-1);
    assert.equal(first.y + last.y + first.height, 0);
    assert.ok(rows.every(({ x }) => x === first.x));
  }
  const focus = direct.nodes.find(({ role }) => role === "focus");
  const up = direct.nodes.find(({ role }) => role === "up");
  const down = direct.nodes.find(({ role }) => role === "down");
  assert.ok(focus.x - (up.x + up.width) >= 120, "upstream gap should give edges room");
  assert.ok(down.x - (focus.x + focus.width) >= 120, "downstream gap should give edges room");
});

test("path relations prefer proof, then sequence, then mentions, else jump", () => {
  const graph = indexGraph(fixture);
  assert.equal(relationBetween(graph, "A", "F"), "proof");
  assert.equal(relationBetween(graph, "F", "A"), "proof");
  assert.equal(relationBetween(graph, "F", "C"), "sequence");
  assert.equal(relationBetween(graph, "M", "F"), "note");
  assert.equal(relationBetween(graph, "B", "F"), "jump");
});

test("cycles preserve role-qualified copies and distinct directed and parallel edges", () => {
  const { nodes, edges } = layoutNeighborhood(indexGraph(fixture), "F", 2);
  assert.deepEqual(nodes.filter(({ item }) => item.id === "A").map(({ role }) => role), ["up", "down"]);
  assert.equal(nodes.filter(({ item }) => item.id === "F").length, 1);
  assert.equal(new Set(nodes.map(({ key }) => key)).size, nodes.length);
  assert.equal(new Set(edges.map(({ key }) => key)).size, edges.length);
  const parallel = edges.filter(({ from, to }) => from.key === "up:A" && to.key === "focus:F");
  assert.deepEqual(parallel.map(({ kind }) => kind).sort(), ["proof", "sequence"]);
  assert.notEqual(edgePath(parallel[0]), edgePath(parallel[1]));
  const [fromX, , , , , , toX] = edgePath(parallel[0]).match(/-?\d+(?:\.\d+)?/g).map(Number);
  assert.equal(fromX, parallel[0].from.x + parallel[0].from.width);
  assert.equal(toX, parallel[0].to.x);
  for (const { from, to, kind } of edges) {
    assert.ok(fixture.edges.some(({ source, target, kind: originalKind }) =>
      source === from.item.id && target === to.item.id && originalKind === kind,
    ));
  }
});

test("missing sides reserve space in the layout and fit bounds", () => {
  const { nodes, edges, emptySides, bounds } = layoutNeighborhood(indexGraph(fixture), "M", 2);
  assert.deepEqual(nodes.map(({ key }) => key), ["focus:M"]);
  assert.deepEqual(edges, []);
  assert.deepEqual(emptySides.map(({ role }) => role), ["up", "down"]);
  assert.equal(bounds.left, emptySides[0].x);
  assert.equal(bounds.right, emptySides[1].x + emptySides[1].width);
});

test("hidden connections count distinct direct neighbors and keep a disabled focus visible", () => {
  const graph = indexGraph({ ...fixture, edges: [...fixture.edges, edge("F", "A")] });
  const hidden = new Set(["I", "II"]);
  const connections = getConnections(graph, "F", hidden);
  assert.equal(connections.mentionedInNotes[0].filtered, true);
  // A is both a prerequisite and a dependent, while B is two steps away and M is note-only.
  assert.equal(countHiddenConnections(connections), 3); // A, C, E
  const filtered = layoutNeighborhood(graph, "F", 2, hidden);
  assert.deepEqual(keys(filtered), ["focus:F"]);
  assert.equal(filtered.nodes[0].item.part, "I");
  assert.equal(countHiddenConnections(getConnections(graph, "F", new Set())), 0);
  const restored = layoutNeighborhood(graph, "F", 2, new Set());
  assert.deepEqual(restored, layoutNeighborhood(graph, "F", 2));
  assert.ok(keys(restored).includes("up:A"));
});

test("fit uses padded content bounds, reset centers the focus, and keyboard reveal moves only as needed", () => {
  const bounds = { left: -200, top: -100, right: 600, bottom: 300 };
  const size = { width: 456, height: 256 };
  assert.deepEqual(fitView(bounds, size), { x: 128, y: 78, k: 0.5 });
  assert.deepEqual(resetView(size), { x: 228, y: 128, k: 1 });
  const start = { x: 150, y: 100, k: 1 };
  const viewport = { width: 300, height: 200 };
  const offscreen = { left: 500, top: -100, right: 600, bottom: 0 };
  const revealed = revealBounds(offscreen, viewport, start);
  assert.deepEqual(revealed, { x: -310, y: 110, k: 1 });
  assert.deepEqual(revealBounds(offscreen, viewport, revealed), revealed);
});
