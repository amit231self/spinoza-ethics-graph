// Pure citation scanner, resolver, and link builder. No I/O.

export function romanToInteger(numeral) {
  const values = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  const upper = numeral.toUpperCase();
  let total = 0;
  for (let i = 0; i < upper.length; i += 1) {
    const value = values[upper[i]];
    total += value < (values[upper[i + 1]] ?? 0) ? -value : value;
  }
  return total;
}

const toNumber = (text) => (/^\d+$/.test(text) ? Number(text) : romanToInteger(text));

const LABEL_TYPES = [
  [/^Prop/, "proposition"],
  [/^Def/, "definition"],
  [/^Ax/, "axiom"],
  [/^Post/, "postulate"],
  [/^Lemma/, "lemma"],
];

// Suffixes that belong to the item just cited.
const SEPARATOR = String.raw`[,;]? (?:and )?`;
const SUFFIXES = [
  String.raw`${SEPARATOR}(?:Corolls\. [ivxl]+\.(?: and [ivxl]+\.)*|(?:Coroll\.|Corollary)(?: [ivxl]+(?![A-Za-z0-9])\.?)?(?! Prop))`,
  // "note 2, Prop. viii." gives the note to the proposition that follows it.
  String.raw`${SEPARATOR}(?!notes?\.?(?: [ivxl0-9]+\.?)?,? Prop)(?:notes\.?(?: [ivxl]+\.(?: and [ivxl]+\.)*)?|[Nn]ote(?![a-z])\.?(?: (?:[ivxl]+(?![A-Za-z0-9])|\d)\.?)?)`,
  String.raw`${SEPARATOR}explanation(?![a-z])`,
].map((pattern) => new RegExp(pattern, "y"));
const PART_SUFFIX = /,? (?:of )?(?:[Pp]art|Pt\.) ([ivxIVX]+)(?![A-Za-z])\.?/y;
const THIS_PART_SUFFIX = /,? of this (?:[Pp]art|book)/y;
const NEXT_IN_LIST = /(,? and |, | )([ivxl]+)(?:\.(?![a-z])|(?=[,;:)]| and ))/y;
const CARRIES_PART = /,? and (?=Deff?\.|Ax\.|Axiom|Post\.|Prop|Lemma)/y;

function matchAt(pattern, text, index) {
  pattern.lastIndex = index;
  return pattern.exec(text);
}

// One citation per listed item: "Deff. iii. and v." is two.
function readList(text, match, first) {
  const items = [{ start: match.index, end: match.index + match[0].length, number: first }];
  let suffixPart = null;
  for (;;) {
    const item = items.at(-1);
    for (let grew = true; grew; ) {
      grew = false;
      for (const pattern of SUFFIXES) {
        const suffix = matchAt(pattern, text, item.end);
        if (suffix) {
          item.end += suffix[0].length;
          grew = true;
        }
      }
      const named = matchAt(PART_SUFFIX, text, item.end);
      const current = named ? null : matchAt(THIS_PART_SUFFIX, text, item.end);
      if (named || current) {
        item.end += (named ?? current)[0].length;
        suffixPart = named ? named[1].toUpperCase() : "this";
        grew = true;
      }
    }
    const next = matchAt(NEXT_IN_LIST, text, item.end);
    if (!next) break;
    const [whole, separator, numeral] = next;
    items.push({
      start: item.end + separator.length,
      end: item.end + whole.length,
      number: toNumber(numeral),
    });
  }
  return { items, suffixPart, end: items.at(-1).end };
}

function listResult(text, match, numeral, type, part, currentPart) {
  const { items, suffixPart, end } = readList(text, match, toNumber(numeral));
  const named = suffixPart === "this" ? currentPart : (suffixPart ?? part);
  return {
    end,
    part: named,
    citations: items.map((item) => ({
      start: item.start,
      end: item.end,
      candidate: { type, part: named, number: item.number },
    })),
  };
}

const single = (match, candidate) => ({
  end: match.index + match[0].length,
  citations: [{ start: match.index, end: match.index + match[0].length, candidate }],
});
const skip = (match) => ({ end: match.index + match[0].length, citations: [] });
const fixed = (id) => (text, match) => single(match, { id });
const relative = (direction, type) => (text, match) => single(match, { relative: direction, type });
// Wording that names no target by itself; only a committed override resolves it.
const positional = (text, match) => single(match, null);

// Order matters only when two forms start at the same character.
const FORMS = [
  [/general [Dd]ef(?:\.|inition) of (?:the )?[Ee]motions/g, fixed("III-E-GENERAL")],
  [
    /Def\.? of (?:the )?Emotions,? (?:Explanation )?([ivxl]+)(?![A-Za-z0-9])\.?/g,
    (text, match, context) => listResult(text, match, match[1], "emotion", "III", context.part),
  ],
  [
    /(?:Ax|Def)\. ?(?:[ivxl]+\.,? )?(?:\(which see )?(?:after|before) (?:the Coroll\. of )?Lemma [ivxl]+\.(?: Prop\. [ivxl]+\., Part II\.\)| after II\. xiii\.)?/g,
    positional,
  ],
  [/the last Def\./g, positional],
  [/the definition of an individual prefixed to Lemma iv\./g, positional],
  [/the third axiom/g, positional],
  [/(?:the )?same (?:Axiom|Coroll\.|Post\.|Prop\.)(?! ?(?:[ivxl]+(?![a-z])|[IVX]+\.))/g, positional],
  [
    /(?<![A-Za-z])IV\. Ax\.(?! ?[ivxl]+(?![a-z]))|[Tt]he [Aa]xiom of (?:this [Pp]art|Part IV\.)/g,
    fixed("IV-A1"),
  ],
  [
    /(?<![A-Za-z])(?:(?:Pt\.|Part) ([ivxIVX]+)\.?,? (?:from )?|([IVX]+)\.,? ?)?(Propositions|Proposition|Props\.|Prop\.?|Deff\.|Def\.|Ax\.|Axiom\.?|Post\.|Postulate|Lemmas|Lemma) ?((?:[ivxl]+|(?<=Lemmas? )[IVX]+)(?![A-Za-z0-9]))\.?/g,
    (text, match, context) => {
      // A work by another title, not this one.
      if (text.startsWith(" of my", match.index + match[0].length)) return skip(match);
      const carried = context.carry?.at === match.index ? context.carry.part : null;
      const part = (match[1] ?? match[2])?.toUpperCase() ?? carried;
      const type = LABEL_TYPES.find(([pattern]) => pattern.test(match[3]))[1];
      const result = listResult(text, match, match[4], type, part, context.part);
      // "Lemma ii. after II. xiii." only says where the Lemma is printed.
      const locator = type === "lemma" && matchAt(/ after II\. xiii\./y, text, result.end);
      if (locator) {
        result.end += locator[0].length;
        result.citations.at(-1).end = result.end;
      }
      return result;
    },
  ],
  [
    /(?<![A-Za-z])(?:(III|II|IV|I|V)\.,? ?([ivxl]+(?![A-Za-z0-9])|\d+(?![\d,]))|(i)\. (\d+(?![\d,])))\.?/g,
    (text, match, context) => {
      // Ovid's poem in a footnote.
      if (text.slice(0, match.index).endsWith('"Amores," ')) return skip(match);
      const part = (match[1] ?? match[3]).toUpperCase();
      return listResult(text, match, match[2] ?? match[4], "proposition", part, context.part);
    },
  ],
  [
    /(?:[Tt]he )?(?<![A-Za-z])(?:last|foregoing|preceding) (?:Prop\.|[Pp]roposition(?![a-z]))/g,
    relative("previous", "proposition"),
  ],
  [/(?:[Tt]he )?(?<![A-Za-z])next Prop\./g, relative("next", "proposition")],
  [/the last Lemma(?![a-z]| ?[ivxlIVX]+\.)/g, relative("previous", "lemma")],
  [/the first Prop\. of this Part/g, relative("first", "proposition")],
];

/** Find every recognised citation in one piece of text, left to right. */
export function scanCitations(text, part) {
  const found = [];
  const context = { part, carry: null };
  let position = 0;
  while (position < text.length) {
    let best = null;
    for (const [pattern, read] of FORMS) {
      const match = matchAt(pattern, text, position);
      if (match && (!best || match.index < best.match.index)) best = { match, read };
    }
    if (!best) break;
    const result = best.read(text, best.match, context);
    for (const citation of result.citations) {
      found.push({ ...citation, token: text.slice(citation.start, citation.end) });
    }
    const joint = result.part && matchAt(CARRIES_PART, text, result.end);
    context.carry = joint ? { at: result.end + joint[0].length, part: result.part } : null;
    position = result.end;
  }
  return found;
}

const PROOF_KINDS = new Set(["proof", "another-proof", "demonstration", "corollary"]);

function createResolver(nodes) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const numberOf = (node) => {
    const numeral = node.printedLabel.match(/ ([IVXL]+)$/)?.[1];
    return numeral ? romanToInteger(numeral) : null;
  };
  const index = new Map();
  for (const node of nodes) {
    const key = `${node.part} ${node.type} ${numberOf(node)}`;
    index.set(key, [...(index.get(key) ?? []), node]);
  }
  const lookup = (part, type, number) => index.get(`${part} ${type} ${number}`) ?? [];
  const only = (matches) => (matches.length === 1 ? matches[0].id : null);

  // `later` is true once a corollary or note has started: "the last Prop." then
  // means the proposition the node itself has just proved.
  return function resolve(candidate, node, later) {
    if (!candidate) return null;
    if (candidate.id) return byId.has(candidate.id) ? candidate.id : null;
    const { type } = candidate;
    if (candidate.relative) {
      if (candidate.relative === "first") return only(lookup(node.part, type, 1));
      if (node.type !== type) return null;
      if (candidate.relative === "next") return only(lookup(node.part, type, numberOf(node) + 1));
      return later ? node.id : only(lookup(node.part, type, numberOf(node) - 1));
    }
    const part = type === "lemma" ? "II" : (candidate.part ?? node.part);
    let matches = lookup(part, type, candidate.number);
    // Part II restarts its axiom numbering; "II. Ax." means the opening ones.
    if (type === "axiom" && candidate.part === "II") {
      matches = matches.filter((match) => match.group === "opening axioms");
    }
    const id = only(matches);
    // A bare label pointing at its own node really means some other item.
    return !candidate.part && id === node.id ? null : id;
  };
}

const overrideKey = ({ source, token, occurrence }) => JSON.stringify([source, token, occurrence]);
const describe = (entry) => `${entry.source} "${entry.token}" (occurrence ${entry.occurrence})`;

function indexOverrides(overrides, ids, problems) {
  if (!Array.isArray(overrides)) throw new Error("Citation overrides must be a JSON array");
  const byKey = new Map();
  for (const entry of overrides) {
    const complete =
      ["source", "token", "target", "reason"].every(
        (field) => typeof entry?.[field] === "string" && entry[field].trim(),
      ) && Number.isInteger(entry.occurrence) && entry.occurrence > 0;
    if (!complete) problems.push(`incomplete override ${JSON.stringify(entry)}`);
    else if (byKey.has(overrideKey(entry))) problems.push(`duplicate override ${describe(entry)}`);
    else if (!ids.has(entry.target)) {
      problems.push(`override ${describe(entry)} has unknown target ${entry.target}`);
    } else byKey.set(overrideKey(entry), entry);
  }
  return byKey;
}

function segmentsFor(text, spans) {
  const segments = [];
  let cursor = 0;
  for (const { start, end, target } of spans) {
    if (start > cursor) segments.push(text.slice(cursor, start));
    segments.push({ text: text.slice(start, end), target });
    cursor = end;
  }
  if (cursor < text.length) segments.push(text.slice(cursor));
  return segments;
}

function addLink(links, key, fields, evidence) {
  const link = links.get(key) ?? { ...fields, evidence: [], occurrences: 0 };
  if (!link.evidence.includes(evidence)) link.evidence.push(evidence);
  link.occurrences += 1;
  links.set(key, link);
}

/**
 * Mark citation spans on the parsed nodes and derive edges, mentions, and the
 * audit. Throws one error listing every problem found.
 */
export function linkCorpus(nodes, overrides) {
  const problems = [];
  const resolve = createResolver(nodes);
  const pending = indexOverrides(overrides, new Set(nodes.map((node) => node.id)), problems);
  const applied = [];
  const proofs = new Map();
  const mentions = new Map();
  let citations = 0;
  let selfReferences = 0;

  for (const node of nodes) {
    const seen = new Map();
    const link = (text, kind, later) => {
      const spans = [];
      for (const citation of scanCitations(text, node.part)) {
        const { token } = citation;
        const occurrence = (seen.get(token) ?? 0) + 1;
        seen.set(token, occurrence);
        const key = overrideKey({ source: node.id, token, occurrence });
        const override = pending.get(key);
        if (override) {
          pending.delete(key);
          applied.push({ ...override });
        }
        const target = override?.target ?? resolve(citation.candidate, node, later);
        if (!target) {
          problems.push(`${node.id}: unresolved citation "${token}"`);
          continue;
        }
        citations += 1;
        spans.push({ start: citation.start, end: citation.end, target });
        if (target === node.id) {
          selfReferences += 1;
        } else if (PROOF_KINDS.has(kind)) {
          const fields = { source: target, target: node.id, kind: "proof" };
          addLink(proofs, `${target} ${node.id}`, fields, kind);
        } else {
          addLink(mentions, `${node.id} ${target}`, { from: node.id, to: target }, kind);
        }
      }
      return segmentsFor(text, spans);
    };

    let later = false;
    for (const section of node.sections) {
      later ||= section.kind === "corollary" || section.kind === "note";
      section.segments = link(section.segments.join(""), section.kind, later);
    }
    for (const footnote of node.footnotes ?? []) {
      footnote.segments = link(footnote.text, "footnote", true);
    }
  }

  for (const entry of pending.values()) problems.push(`unused override ${describe(entry)}`);
  if (problems.length > 0) {
    throw new Error(`Citation audit failed:\n${problems.join("\n")}`);
  }

  const sequence = [];
  const previous = new Map();
  for (const node of nodes) {
    if (node.type !== "proposition") continue;
    const source = previous.get(node.part);
    if (source) {
      sequence.push({ source, target: node.id, kind: "sequence", evidence: [], occurrences: 1 });
    }
    previous.set(node.part, node.id);
  }

  // A pair already joined by proof is not repeated as a mention.
  const mentionList = [...mentions.values()].filter(({ from, to }) => !proofs.has(`${to} ${from}`));
  return {
    edges: [...proofs.values(), ...sequence],
    mentions: mentionList,
    audit: {
      unresolved: [],
      overrides: applied,
      counts: {
        nodes: nodes.length,
        citations,
        proofEdges: proofs.size,
        sequenceEdges: sequence.length,
        mentions: mentionList.length,
        selfReferences,
      },
    },
  };
}
