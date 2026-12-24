import type { Corpus, CorpusNode, PartId } from "./types.ts";

const PARTS = ["I", "II", "III", "IV", "V"] as const;
const TYPES = {
  definition: { code: "D", aliases: ["d", "def", "definition", "definitions"] },
  axiom: { code: "A", aliases: ["a", "ax", "axiom", "axioms"] },
  postulate: { code: "Post", aliases: ["post", "postulate", "postulates"] },
  lemma: { code: "L", aliases: ["l", "lem", "lemma", "lemmas"] },
  proposition: { code: "P", aliases: ["p", "prop", "proposition", "propositions"] },
  emotion: { code: "E", aliases: ["e", "emotion", "emotions"] },
};
const typesByAlias = new Map(Object.entries(TYPES).flatMap(([type, { aliases }]) =>
  aliases.map((alias) => [alias, type as CorpusNode["type"]] as const),
));
const separator = "[\\s.\\-–—_:]*";
const partPattern = `(?:part${separator})?(iii|iv|ii|i|v|[1-5])`;
const typePattern = `(${[...typesByAlias.keys()].join("|")})`;
const referencePattern = new RegExp(
  `^${partPattern}${separator}${typePattern}${separator}(\\d+|[ivxlc]+|general)\\.?$`,
);
const partFilterPattern = new RegExp(`^${partPattern}(?:${separator}${typePattern})?\\.?$`);

const flatten = (text: string) => text.replace(/\s+/g, " ").trim();

function partId(token: string): PartId {
  return PARTS[Number(token) - 1] ?? token.toUpperCase() as PartId;
}

function referenceNumber(token: string) {
  if (/^\d+$/.test(token)) return Number(token);
  const values: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100 };
  return [...token].reduce((total, letter, index) => {
    const value = values[letter];
    return total + (value < values[token[index + 1]] ? -value : value);
  }, 0);
}

export function normalizeReference(query: string): string | undefined {
  const match = referencePattern.exec(flatten(query).toLowerCase());
  if (!match) return undefined;
  const [, part, alias, number] = match;
  const type = typesByAlias.get(alias);
  if (!type) return undefined;
  if (number === "general") return type === "emotion" ? `${partId(part)}-E-GENERAL` : undefined;
  return `${partId(part)}-${TYPES[type].code}${referenceNumber(number)}`;
}

export function indexSearch({ nodes, parts }: Pick<Corpus, "nodes" | "parts">) {
  const titles = new Map(parts.map(({ id, title }) => [id, title]));
  const entries = nodes.map((item) => {
    const statement = flatten(item.statement);
    // Corpus text includes the original proof sections as well as the statement.
    const text = flatten(item.text);
    const metadata = [titles.get(item.part) ?? "", item.group, item.printedLabel].map((field) => field.toLowerCase());
    return {
      item, statement, text, metadata,
      statementKey: statement.toLowerCase(),
      textKey: text.toLowerCase(),
    };
  }).sort((a, b) => a.item.sortOrder - b.item.sortOrder || a.item.id.localeCompare(b.item.id));
  return { entries, byId: new Map(entries.map((entry) => [entry.item.id, entry])) };
}

export interface SearchResult {
  item: CorpusNode;
  snippet: string;
}

export type SearchIndex = ReturnType<typeof indexSearch>;

function snippet(text: string, match = 0, length = 0) {
  let start = Math.max(0, match - 44);
  if (start && text[start - 1] !== " ") {
    const boundary = text.indexOf(" ", start);
    if (boundary >= 0 && boundary < match) start = boundary + 1;
  }
  let end = Math.min(text.length, Math.max(start + 140, match + length + 24));
  if (end < text.length && text[end] !== " ") {
    const boundary = text.lastIndexOf(" ", end);
    if (boundary >= Math.max(match + length, end - 20)) end = boundary;
  }
  return `${start ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

export function searchItems(
  index: SearchIndex, query: string, hiddenParts?: ReadonlySet<PartId>, focusId?: string,
): SearchResult[] {
  const key = flatten(query).toLowerCase();
  if (!key) return [];
  const visible = (item: CorpusNode) => item.id === focusId || !hiddenParts?.has(item.part);
  const reference = normalizeReference(key);
  if (reference) {
    const entry = index.byId.get(reference);
    return entry && visible(entry.item) ? [{ item: entry.item, snippet: snippet(entry.statement) }] : [];
  }

  const partFilter = partFilterPattern.exec(key);
  const part = partFilter ? partId(partFilter[1]) : undefined;
  // A lone single-letter type code is also ordinary prose; use it only in a reference or Part query.
  const type = partFilter ? typesByAlias.get(partFilter[2]) : key.length > 1 ? typesByAlias.get(key) : undefined;
  if (part || type) {
    return index.entries
      .filter(({ item }) => visible(item) && (!part || item.part === part) && (!type || item.type === type))
      .map(({ item, statement }) => ({ item, snippet: snippet(statement) }));
  }

  const ranked: (SearchResult & { rank: number })[] = [];
  for (const entry of index.entries) {
    const { item, statement, text } = entry;
    if (!visible(item)) continue;

    const inStatement = entry.statementKey.indexOf(key);
    const inText = entry.textKey.indexOf(key);
    if (inStatement >= 0) ranked.push({ item, snippet: snippet(statement, inStatement, key.length), rank: 1 });
    else if (inText >= 0) ranked.push({ item, snippet: snippet(text, inText, key.length), rank: 2 });
    else if (entry.metadata.some((field) => field.includes(key))) ranked.push({ item, snippet: snippet(statement), rank: 3 });
  }
  // Stable sort preserves corpus order for equally ranked results.
  return ranked.sort((a, b) => a.rank - b.rank).map(({ item, snippet }) => ({ item, snippet }));
}
