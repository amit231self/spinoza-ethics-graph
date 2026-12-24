import type { ActiveTrail, Corpus, Trail } from "./types.ts";

const hasText = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

type TrailGraph = Pick<Corpus, "nodes" | "edges"> & Partial<Pick<Corpus, "mentions">>;

export function validateTrail(trail: Trail, { nodes, edges, mentions = [] }: TrailGraph): string[] {
  if (!hasText(trail?.id) || !hasText(trail.title) || !hasText(trail.purpose) ||
    !Array.isArray(trail.stops) || trail.stops.length < 5) {
    return ["A trail needs an ID, title, purpose, and at least five stops."];
  }

  const problems: string[] = [];
  const nodeIds = new Set(nodes.map(({ id }) => id));
  for (const [index, stop] of trail.stops.entries()) {
    if (!hasText(stop?.nodeId) || !hasText(stop.prompt)) {
      problems.push(`Step ${index + 1} needs a node ID and prompt.`);
    }
    if (!stop?.nodeId) continue;
    const to = stop.nodeId;
    if (!nodeIds.has(to)) problems.push(`Unknown node: ${to}.`);

    const from = trail.stops[index - 1]?.nodeId;
    if (from && !edges.some(({ source, target, kind }) =>
      source === from && target === to && (kind === "proof" || kind === "sequence"),
    ) && !mentions.some((mention) => mention.from === from && mention.to === to)) {
      problems.push(`No directed connection from ${from} to ${to}.`);
    }
  }
  return problems;
}

export function resolveTrail(trails: readonly Trail[], state: ActiveTrail | null) {
  if (!state || !Number.isInteger(state.step) || state.step < 1) return null;
  const trail = trails.find(({ id }) => id === state.trailId);
  const stop = trail?.stops[state.step - 1];
  if (!trail || !stop || (state.completed && state.step !== trail.stops.length)) return null;
  return { ...state, trail, stop };
}

export function moveTrail(trail: Trail, state: ActiveTrail, direction: -1 | 1): ActiveTrail | null {
  if (state.completed) return null;
  const step = state.step + direction;
  if (step < 1) return null;
  if (step > trail.stops.length) return { ...state, completed: true };
  return { ...state, step };
}
