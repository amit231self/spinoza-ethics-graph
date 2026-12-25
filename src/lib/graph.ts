import type { Corpus, CorpusEdge, CorpusNode, Depth, EdgeKind, PartId, PathVia } from "./types.ts";
import type { Bounds } from "./viewport.ts";

const PART_ORDER = ["I", "II", "III", "IV", "V"];
const NODE_WIDTH = 192;
const NODE_HEIGHT = 76;
// Cards are 192px wide, leaving a 128px channel between columns for edges.
const COLUMN_STEP = 320;
const ROW_STEP = 98;

type Side = "up" | "down";
export type NodeRole = Side | "focus";

type Box = { x: number; y: number; width: number; height: number };

export interface GraphNodeInstance extends Box {
  key: string;
  item: CorpusNode;
  role: NodeRole;
  column: number;
}

export interface GraphEdge {
  key: string;
  from: GraphNodeInstance;
  to: GraphNodeInstance;
  kind: EdgeKind;
}

export interface Neighborhood {
  nodes: GraphNodeInstance[];
  edges: GraphEdge[];
  emptySides: (Box & { role: Side })[];
  bounds: Bounds;
}

type Mention = Corpus["mentions"][number];
type GraphData = Pick<Corpus, "nodes" | "edges"> & Partial<Pick<Corpus, "mentions">>;

function append<T>(index: Map<string, T[]>, id: string, entry: T) {
  if (!index.has(id)) index.set(id, []);
  index.get(id)!.push(entry);
}

function compareItems(a: CorpusNode, b: CorpusNode) {
  return PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part) ||
    a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);
}

export function indexGraph({ nodes, edges, mentions = [] }: GraphData) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const incoming = new Map<string, CorpusEdge[]>();
  const outgoing = new Map<string, CorpusEdge[]>();
  const seen = new Set<string>();

  for (const edge of edges) {
    const { source, target, kind } = edge;
    if (
      (kind !== "proof" && kind !== "sequence") || source === target ||
      !byId.has(source) || !byId.has(target)
    ) continue;
    const key = `${source}:${target}:${kind}`;
    if (seen.has(key)) continue;
    seen.add(key);

    append(incoming, target, edge);
    append(outgoing, source, edge);
  }

  const incomingMentions = new Map<string, Mention[]>();
  const outgoingMentions = new Map<string, Mention[]>();
  const uniqueMentions = new Map<string, Mention>();
  for (const { from, to, evidence = [], occurrences = 1 } of mentions) {
    if (from === to || !byId.has(from) || !byId.has(to)) continue;
    const key = `${from}:${to}`;
    const previous = uniqueMentions.get(key);
    if (previous) {
      previous.evidence = [...new Set([...previous.evidence, ...evidence])];
      previous.occurrences += occurrences;
    } else {
      const entry = { from, to, evidence: [...new Set(evidence)], occurrences };
      uniqueMentions.set(key, entry);
      append(incomingMentions, to, entry);
      append(outgoingMentions, from, entry);
    }
  }

  return { byId, incoming, outgoing, incomingMentions, outgoingMentions };
}

type GraphIndex = ReturnType<typeof indexGraph>;

export type Connection = { item: CorpusNode; filtered: boolean } & (
  { kind: EdgeKind } |
  { kind: "mention"; direction: "incoming" | "outgoing"; evidence: string[] }
);

export function getConnections(graph: GraphIndex, focusId: string, hiddenParts?: ReadonlySet<PartId>) {
  const destination = (id: string) => {
    const item = graph.byId.get(id)!;
    return { item, filtered: hiddenParts?.has(item.part) ?? false };
  };
  const relation = (id: string, kind: EdgeKind): Connection => ({ ...destination(id), kind });
  const mention = (id: string, direction: "incoming" | "outgoing", evidence: string[]): Connection =>
    ({ ...destination(id), kind: "mention", direction, evidence: [...evidence].sort() });
  const order = (a: Connection, b: Connection) => compareItems(a.item, b.item) ||
    a.kind.localeCompare(b.kind) ||
    (a.kind === "mention" && b.kind === "mention" ? a.direction.localeCompare(b.direction) : 0);

  return {
    dependsOn: (graph.incoming.get(focusId) ?? []).map(({ source, kind }) => relation(source, kind)).sort(order),
    leadsTo: (graph.outgoing.get(focusId) ?? []).map(({ target, kind }) => relation(target, kind)).sort(order),
    mentionedInNotes: [
      ...(graph.incomingMentions.get(focusId) ?? []).map(({ from, evidence }) => mention(from, "incoming", evidence)),
      ...(graph.outgoingMentions.get(focusId) ?? []).map(({ to, evidence }) => mention(to, "outgoing", evidence)),
    ].sort(order),
  };
}

export function relationBetween(
  graph: GraphIndex, fromId: string, toId: string,
): Exclude<PathVia, "start" | "step"> {
  if (fromId === toId) return "jump";
  const touching = [
    ...(graph.outgoing.get(fromId) ?? []),
    ...(graph.incoming.get(fromId) ?? []),
  ].filter(({ source, target }) => source === toId || target === toId);
  if (touching.some(({ kind }) => kind === "proof")) return "proof";
  if (touching.some(({ kind }) => kind === "sequence")) return "sequence";
  const mention = [
    ...(graph.outgoingMentions.get(fromId) ?? []),
    ...(graph.incomingMentions.get(fromId) ?? []),
  ].some(({ from, to }) =>
    (from === fromId && to === toId) || (from === toId && to === fromId),
  );
  return mention ? "note" : "jump";
}

export function countHiddenConnections({ dependsOn, leadsTo }: ReturnType<typeof getConnections>) {
  const hidden = new Set<string>();
  for (const { item, filtered } of [...dependsOn, ...leadsTo]) {
    if (filtered) hidden.add(item.id);
  }
  return hidden.size;
}

function distances(focusId: string, depth: Depth, side: Side, graph: GraphIndex, hiddenParts?: ReadonlySet<PartId>) {
  const adjacent = side === "up" ? graph.incoming : graph.outgoing;
  const visited = new Map([[focusId, 0]]);
  let frontier = [focusId];
  for (let distance = 1; distance <= depth && frontier.length; distance += 1) {
    const next: string[] = [];
    for (const id of frontier) {
      for (const edge of adjacent.get(id) ?? []) {
        const neighbor = side === "up" ? edge.source : edge.target;
        if (visited.has(neighbor) || hiddenParts?.has(graph.byId.get(neighbor)!.part)) continue;
        visited.set(neighbor, distance);
        next.push(neighbor);
      }
    }
    frontier = next;
  }
  visited.delete(focusId);
  return visited;
}

function nodeBox(column: number, centerY: number): Box {
  return {
    x: column * COLUMN_STEP - NODE_WIDTH / 2,
    y: centerY - NODE_HEIGHT / 2,
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
  };
}

export function layoutNeighborhood(
  graph: GraphIndex, focusId: string, depth: Depth, hiddenParts?: ReadonlySet<PartId>,
): Neighborhood {
  const focus = graph.byId.get(focusId);
  if (!focus) throw new Error(`Unknown focus node: ${focusId}`);

  const columns = new Map<number, CorpusNode[]>([[0, [focus]]]);
  const emptySides: Neighborhood["emptySides"] = [];
  for (const side of ["up", "down"] as const) {
    const sign = side === "up" ? -1 : 1;
    const neighbors = distances(focusId, depth, side, graph, hiddenParts);
    if (neighbors.size === 0) emptySides.push({ role: side, ...nodeBox(sign, 0) });
    for (const [id, distance] of neighbors) {
      const column = sign * distance;
      if (!columns.has(column)) columns.set(column, []);
      columns.get(column)!.push(graph.byId.get(id)!);
    }
  }

  const nodes: GraphNodeInstance[] = [];
  const instances = new Map<string, GraphNodeInstance>();
  for (let column = -depth; column <= depth; column += 1) {
    const items = columns.get(column) ?? [];
    items.sort(compareItems);
    const role = column < 0 ? "up" : column > 0 ? "down" : "focus";
    items.forEach((item, row) => {
      const instance: GraphNodeInstance = {
        key: `${role}:${item.id}`,
        item,
        role,
        column,
        ...nodeBox(column, (row - (items.length - 1) / 2) * ROW_STEP),
      };
      nodes.push(instance);
      instances.set(instance.key, instance);
    });
  }

  const edges: GraphEdge[] = [];
  // Project edges onto each side independently. At the focus, upstream connections
  // arrive from the left and downstream connections leave to the right.
  for (const from of nodes) {
    for (const { target, kind } of graph.outgoing.get(from.item.id) ?? []) {
      const targetRole = target === focusId
        ? (from.role === "up" ? "focus" : null)
        : (from.role === "focus" ? "down" : from.role);
      if (!targetRole) continue;
      const to = instances.get(`${targetRole}:${target}`);
      if (to) edges.push({ key: `${from.key}>${to.key}:${kind}`, from, to, kind });
    }
  }

  const boxes = [...nodes, ...emptySides];
  const bounds = {
    left: Math.min(...boxes.map((box) => box.x)),
    top: Math.min(...boxes.map((box) => box.y)),
    right: Math.max(...boxes.map((box) => box.x + box.width)),
    bottom: Math.max(...boxes.map((box) => box.y + box.height)),
  };
  return { nodes, edges, emptySides, bounds };
}

export function edgePath({ from, to, kind }: GraphEdge) {
  const offset = kind === "proof" ? -5 : 5;
  const y1 = from.y + from.height / 2 + offset;
  const y2 = to.y + to.height / 2 + offset;
  if (from.column === to.column) {
    // Connect nodes sharing a column via the gap beside their cards.
    const x = from.x + from.width;
    const bend = x + (kind === "proof" ? 18 : 30);
    return `M ${x} ${y1} C ${bend} ${y1}, ${bend} ${y2}, ${x} ${y2}`;
  }
  const forward = from.column < to.column;
  const x1 = forward ? from.x + from.width : from.x;
  const x2 = forward ? to.x : to.x + to.width;
  const middle = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`;
}
