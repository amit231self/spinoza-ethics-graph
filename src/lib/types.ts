export type PartId = "I" | "II" | "III" | "IV" | "V";
export type Depth = 1 | 2;
export type EdgeKind = "proof" | "sequence";
export type PathVia = "start" | "proof" | "sequence" | "note" | "step" | "jump";
export type Segment = string | { text: string; target: string };

export interface PathStop {
  sequence: number;
  nodeId: string;
  via: PathVia;
}

export interface TrailStop {
  nodeId: string;
  prompt: string;
}

export interface Trail {
  id: string;
  title: string;
  purpose: string;
  stops: TrailStop[];
}

export interface ActiveTrail {
  trailId: string;
  /** One-based step number, as displayed and shared in the URL. */
  step: number;
  completed: boolean;
}

export interface ExplorerView {
  focusId: string;
  depth: Depth;
  hiddenParts: ReadonlySet<PartId>;
  activeTrail: ActiveTrail | null;
}

export interface CorpusNode {
  id: string;
  part: PartId;
  type: "definition" | "axiom" | "postulate" | "lemma" | "proposition" | "emotion";
  printedLabel: string;
  group: string;
  ref: string;
  sortOrder: number;
  statement: string;
  sections: { kind: string; label: string; segments: Segment[] }[];
  text: string;
  footnotes?: { marker: string; text: string; segments: Segment[] }[];
}

interface LinkEvidence {
  evidence: string[];
  occurrences: number;
}

export interface CorpusEdge extends LinkEvidence {
  source: string;
  target: string;
  kind: EdgeKind;
}

export interface Corpus {
  meta: {
    schemaVersion: 1;
    title: string;
    author: string;
    translator: string;
    source: { ebook: number; url: string; file: string };
    counts: { nodes: number; byType: Record<string, number>; byPart: Record<string, number> };
    audit: {
      unresolved: unknown[];
      overrides: { source: string; token: string; occurrence: number; target: string; reason: string }[];
      counts: Record<string, number>;
    };
  };
  parts: { id: PartId; roman: PartId; title: string; propositionCount: number; colorToken: string }[];
  nodes: CorpusNode[];
  edges: CorpusEdge[];
  mentions: ({ from: string; to: string } & LinkEvidence)[];
}
