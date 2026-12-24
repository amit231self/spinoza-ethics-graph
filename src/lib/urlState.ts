import { resolveTrail } from "./trails.ts";
import type { Corpus, ExplorerView, Trail } from "./types.ts";

const DEFAULT_NODE = "I-P11";

type ViewCorpus = Pick<Corpus, "nodes" | "parts">;

export function parseView(url: URL, { nodes, parts }: ViewCorpus, trails: readonly Trail[]) {
  const params = url.searchParams;
  const requested = params.get("node");
  const requestedNode = nodes.find(({ id }) => id === requested);
  const unknownReference = requestedNode ? null : requested;
  const fallback = nodes.find(({ id }) => id === DEFAULT_NODE) ?? nodes[0];
  const disabled = params.get("hide")?.split(",") ?? [];
  const trailId = params.get("trail");
  const step = params.get("step");
  // An explicit unknown node takes precedence over a trail, but trail-only links still work.
  const candidate = unknownReference === null && trailId && step && /^[1-9]\d*$/.test(step)
    ? { trailId, step: Number(step), completed: params.get("trailComplete") === "1" }
    : null;
  const active = resolveTrail(trails, candidate);
  const view: ExplorerView = {
    focusId: active?.stop.nodeId ?? requestedNode?.id ?? fallback.id,
    depth: params.get("depth") === "2" ? 2 : 1,
    hiddenParts: new Set(parts.map(({ id }) => id).filter((id) => disabled.includes(id))),
    activeTrail: active ? candidate : null,
  };
  return { view, unknownReference };
}

export function serializeView(url: URL, { focusId, depth, hiddenParts, activeTrail }: ExplorerView): URL {
  const next = new URL(url);
  const set = (key: string, value: string | null) => {
    if (value === null) next.searchParams.delete(key);
    else next.searchParams.set(key, value);
  };
  set("node", focusId);
  set("depth", depth === 2 ? "2" : null);
  set("hide", hiddenParts.size ? [...hiddenParts].sort().join(",") : null);
  set("trail", activeTrail?.trailId ?? null);
  set("step", activeTrail ? String(activeTrail.step) : null);
  set("trailComplete", activeTrail?.completed ? "1" : null);
  return next;
}
