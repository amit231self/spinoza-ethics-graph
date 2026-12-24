import assert from "node:assert/strict";
import { test } from "node:test";
import { parseView, serializeView } from "../src/lib/urlState.ts";

const trail = {
  id: "test-trail",
  title: "Test trail",
  purpose: "Test URL round trips.",
  stops: ["I-D3", "I-P7", "I-P11", "II-P7", "II-P9"].map((nodeId) => ({ nodeId, prompt: `Read ${nodeId}.` })),
};
const corpus = {
  nodes: trail.stops.map(({ nodeId }) => ({ id: nodeId })),
  parts: ["V", "II", "I", "IV", "III"].map((id) => ({ id })),
};
const link = (query) => new URL(`https://example.test/reader${query}`);
const parse = (url) => parseView(url, corpus, [trail]);

test("round-trips a focused view and canonicalizes only explorer settings", () => {
  const original = link("?node=II-P7&depth=2&hide=V,II,V,VI&note=one&note=two#proof");
  const { view, unknownReference } = parse(original);
  assert.equal(unknownReference, null);
  assert.deepEqual(view, { focusId: "II-P7", depth: 2, hiddenParts: new Set(["V", "II"]), activeTrail: null });

  const canonical = serializeView(original, view);
  assert.equal(canonical.pathname, "/reader");
  assert.equal(canonical.hash, "#proof");
  assert.deepEqual(canonical.searchParams.getAll("note"), ["one", "two"]);
  assert.equal(canonical.searchParams.get("hide"), "II,V");
  assert.equal(original.searchParams.get("hide"), "V,II,V,VI");
  assert.deepEqual(parse(canonical), { view, unknownReference });
  assert.equal(serializeView(canonical, parse(canonical).view).href, canonical.href);
});

test("defaults without a warning and removes invalid and default settings", () => {
  for (const query of ["", "?depth=1", "?depth=3&hide=unknown&step=1&trailComplete=1"]) {
    const url = link(query);
    const { view, unknownReference } = parse(url);
    assert.equal(unknownReference, null);
    assert.deepEqual(view, { focusId: "I-P11", depth: 1, hiddenParts: new Set(), activeTrail: null });
    assert.equal(serializeView(url, view).search, "?node=I-P11");
  }
});

test("an explicit unknown node falls back instead of activating a conflicting trail", () => {
  const url = link("?node=missing&depth=2&hide=I&trail=test-trail&step=1");
  const { view, unknownReference } = parse(url);
  assert.equal(unknownReference, "missing");
  assert.deepEqual(view, { focusId: "I-P11", depth: 2, hiddenParts: new Set(["I"]), activeTrail: null });
  assert.equal(serializeView(url, view).search, "?node=I-P11&depth=2&hide=I");
});

test("canonicalizes a trail-only link with an explicit first step and preserves completion", () => {
  for (const [step, completed, node] of [[1, false, "I-D3"], [5, true, "II-P9"]]) {
    const url = link(`?trail=test-trail&step=${step}${completed ? "&trailComplete=1" : ""}`);
    const parsed = parse(url);
    assert.equal(parsed.unknownReference, null);
    assert.equal(parsed.view.focusId, node);
    assert.deepEqual(parsed.view.activeTrail, { trailId: "test-trail", step, completed });
    const canonical = serializeView(url, parsed.view);
    assert.equal(canonical.searchParams.get("node"), node);
    assert.equal(canonical.searchParams.get("step"), String(step));
    assert.equal(canonical.searchParams.get("trailComplete"), completed ? "1" : null);
    assert.deepEqual(parse(canonical), parsed);
  }
});

test("invalid trails, steps, and premature completion do not override a valid node", () => {
  for (const params of [
    "trail=unknown&step=1", "trail=test-trail", "trail=test-trail&step=0", "trail=test-trail&step=01",
    "trail=test-trail&step=1.5", "trail=test-trail&step=99", "trail=test-trail&step=1&trailComplete=1",
  ]) {
    const url = link(`?node=I-P7&${params}`);
    const { view, unknownReference } = parse(url);
    assert.equal(unknownReference, null);
    assert.equal(view.activeTrail, null);
    assert.equal(view.focusId, "I-P7");
    assert.equal(serializeView(url, view).search, "?node=I-P7");
  }
});
