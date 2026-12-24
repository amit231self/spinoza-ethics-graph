import type { Corpus } from "./types";

export type ExplorerCorpus = Pick<Corpus, "parts" | "nodes" | "edges" | "mentions">;

const partIds = new Set(["I", "II", "III", "IV", "V"]);
const nodeTypes = new Set(["definition", "axiom", "postulate", "lemma", "proposition", "emotion"]);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const hasText = (value: unknown): value is string => isString(value) && value.trim().length > 0;

function isSegmentList(value: unknown) {
  return Array.isArray(value) && value.every((segment: unknown) =>
    isString(segment) || (isRecord(segment) && isString(segment.text) && hasText(segment.target)));
}

function hasEvidence(link: Record<string, unknown>) {
  return Array.isArray(link.evidence) && link.evidence.every(isString) && isNumber(link.occurrences);
}

export function isExplorerCorpus(value: unknown): value is ExplorerCorpus {
  if (!isRecord(value)) return false;
  const { parts, nodes, edges, mentions } = value;
  if (!Array.isArray(parts) || !parts.length || !Array.isArray(nodes) || !nodes.length ||
    !Array.isArray(edges) || !Array.isArray(mentions)) return false;

  const partsSeen = new Set<string>();
  for (const part of parts) {
    if (!isRecord(part) || !isString(part.id) || !partIds.has(part.id) || partsSeen.has(part.id) ||
      part.roman !== part.id || !hasText(part.title) || !isNumber(part.propositionCount) ||
      !isString(part.colorToken)) return false;
    partsSeen.add(part.id);
  }

  const nodesSeen = new Set<string>();
  for (const node of nodes) {
    if (!isRecord(node) || !hasText(node.id) || nodesSeen.has(node.id) ||
      !isString(node.part) || !partsSeen.has(node.part) || !isString(node.type) || !nodeTypes.has(node.type) ||
      !hasText(node.ref) || !hasText(node.printedLabel) || !isString(node.group) ||
      !isNumber(node.sortOrder) || !hasText(node.statement) || !isString(node.text) ||
      !Array.isArray(node.sections) || !node.sections.every((section: unknown) =>
        isRecord(section) && isString(section.kind) && isString(section.label) && isSegmentList(section.segments)) ||
      (node.footnotes !== undefined && (!Array.isArray(node.footnotes) || !node.footnotes.every((note: unknown) =>
        isRecord(note) && hasText(note.marker) && isString(note.text) && isSegmentList(note.segments))))) return false;
    nodesSeen.add(node.id);
  }

  // Empty edge and mention lists are legitimate for a corpus with no connections.
  return edges.every((edge: unknown) => isRecord(edge) && hasText(edge.source) && hasText(edge.target) &&
    (edge.kind === "proof" || edge.kind === "sequence") && hasEvidence(edge)) &&
    mentions.every((mention: unknown) => isRecord(mention) && hasText(mention.from) && hasText(mention.to) &&
      hasEvidence(mention));
}
