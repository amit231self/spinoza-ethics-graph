// Pure parser for the committed Elwes text. No I/O, no clock, no environment.
import committedOverrides from "./citation-overrides.json" with { type: "json" };
import { linkCorpus, romanToInteger } from "./citations.mjs";

const PARTS = [
  { id: "I", heading: "PART I. CONCERNING GOD.", title: "Concerning God" },
  { id: "II", heading: "Part II.", title: "On the Nature and Origin of the Mind" },
  { id: "III", heading: "PART III.", title: "On the Origin and Nature of the Emotions" },
  { id: "IV", heading: "PART IV:", title: "Of Human Bondage, or the Strength of the Emotions" },
  { id: "V", heading: "PART V:", title: "Of the Power of the Understanding, or of Human Freedom" },
];

const TYPES = {
  definition: { code: "D", label: "Definition", group: "definitions" },
  axiom: { code: "A", label: "Axiom", group: "axioms" },
  postulate: { code: "Post", label: "Postulate", group: "postulates" },
  lemma: { code: "L", label: "Lemma", group: "lemmas" },
  proposition: { code: "P", label: "Proposition", group: "propositions" },
  emotion: { code: "E", label: "Definition", group: "definitions of the emotions" },
};

const EXPECTED_COUNTS = {
  I: { definition: 8, axiom: 7, proposition: 36 },
  II: { definition: 8, axiom: 10, lemma: 7, postulate: 6, proposition: 49 },
  III: { definition: 3, postulate: 2, proposition: 59, emotion: 49 },
  IV: { definition: 8, axiom: 1, proposition: 73 },
  V: { axiom: 2, proposition: 42 },
};

// Part II reuses printed labels, so each cluster gets a readable name.
const GROUPS = new Map();
function nameGroup(group, code, first, last = first) {
  for (let n = first; n <= last; n += 1) GROUPS.set(`II-${code}${n}`, group);
}
nameGroup("opening definitions", "D", 1, 7);
nameGroup("opening axioms", "A", 1, 5);
nameGroup("motion and rest", "A", 6, 7);
nameGroup("motion and rest", "L", 1, 3);
nameGroup("modes of one body", "A", 8, 9);
nameGroup("compound bodies", "D", 8);
nameGroup("compound bodies", "A", 10);
nameGroup("compound bodies", "L", 4, 7);

const LIST_HEADINGS = [
  [/^DEFINITIONS\.?$/, "definition"],
  [/^AXIOMS\.?$/, "axiom"],
  [/^POSTULATES\.?$/, "postulate"],
  [/^DEFINITIONS OF THE EMOTIONS$/, "emotion"],
];

const SECTION_LABEL =
  /^(Another [Pp]roof|Proof|Corollary|Coroll\.|Note|Explanation)(?: ([IVX]+))?\.?--\s*/;

const SECTION_NAMES = {
  "Another proof": ["another-proof", "Another proof"],
  "Another Proof": ["another-proof", "Another proof"],
  Proof: ["proof", "Proof"],
  Corollary: ["corollary", "Corollary"],
  "Coroll.": ["corollary", "Corollary"],
  Note: ["note", "Note"],
  Explanation: ["explanation", "Explanation"],
};

// Footnote 9 quotes two lines of verse, each set as its own paragraph.
const FOOTNOTE_CONTINUATIONS = { 9: ['"Speremus', "Ferreus"] };
const EXPECTED_FOOTNOTES = 17;

function bodyParagraphs(source) {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const starts = [...text.matchAll(/^\*\*\* START OF THE PROJECT GUTENBERG EBOOK .*\*\*\*$/gm)];
  const ends = [...text.matchAll(/^\*\*\* END OF THE PROJECT GUTENBERG EBOOK .*\*\*\*$/gm)];
  if (starts.length !== 1 || ends.length !== 1) {
    throw new Error("Expected exactly one Project Gutenberg START marker and one END marker");
  }
  let body = text.slice(starts[0].index + starts[0][0].length, ends[0].index);
  // The endnotes repeated after this line would otherwise be absorbed into V P42.
  const close = body.indexOf("End of the Ethics by Benedict de Spinoza");
  if (close === -1) throw new Error("Missing the closing line of the Ethics");
  body = body.slice(0, close);
  return body
    .split(/\n[ \t]*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function parseCorpus(source) {
  const nodes = [];
  const ids = new Set();
  let part = null;
  let state = { mode: "omit" };
  let node = null;
  let printed = {};
  let assigned = {};
  let footnote = null;
  let continuations = [];

  const fail = (message, paragraph) => {
    throw new Error(`${message} (Part ${part ?? "none"}: "${paragraph.slice(0, 80)}")`);
  };

  const openNode = (type, statement, printedLabel, id) => {
    const info = TYPES[type];
    assigned[type] = (assigned[type] ?? 0) + 1;
    const nodeId = id ?? `${part}-${info.code}${assigned[type]}`;
    if (ids.has(nodeId)) fail(`Duplicate ID ${nodeId}`, statement);
    ids.add(nodeId);
    node = {
      id: nodeId,
      part,
      type,
      printedLabel,
      group: GROUPS.get(nodeId) ?? info.group,
      ref: id ? `${part} E General` : nodeId.replace("-", " "),
      sortOrder: nodes.length + 1,
      statement,
      sections: [{ kind: "statement", label: "Statement", segments: [statement] }],
    };
    nodes.push(node);
  };

  const openNumbered = (type, match, paragraph) => {
    const numeral = match[1];
    const number = romanToInteger(numeral);
    // An explicitly labelled "Axiom I" starts a new run within Part II.
    const restarts = type === "axiom" && number === 1;
    const expected = restarts ? 1 : (printed[type] ?? 0) + 1;
    if (number !== expected) fail(`Numeral ${numeral} is out of sequence`, paragraph);
    printed[type] = number;
    openNode(type, paragraph.slice(match[0].length), `${TYPES[type].label} ${numeral}`);
  };

  const addSection = (kind, label, text) => {
    node.sections.push({ kind, label, segments: [text] });
  };

  for (const paragraph of bodyParagraphs(source)) {
    if (continuations.length > 0) {
      if (!paragraph.startsWith(continuations.shift())) {
        fail("Unexpected footnote continuation", paragraph);
      }
      footnote.text += `\n\n${paragraph}`;
      continue;
    }

    const partHeading = PARTS.find((candidate) => candidate.heading === paragraph);
    if (partHeading) {
      part = partHeading.id;
      state = { mode: "omit" };
      node = null;
      printed = {};
      assigned = {};
      continue;
    }

    const list = LIST_HEADINGS.find(([pattern]) => pattern.test(paragraph));
    if (list) {
      state = { mode: "list", type: list[1] };
      printed[list[1]] = 0;
      node = null;
      continue;
    }
    if (paragraph === "AXIOM.") {
      state = { mode: "single", type: "axiom" };
      node = null;
      continue;
    }
    if (paragraph === "GENERAL DEFINITION OF THE EMOTIONS") {
      state = { mode: "single", type: "emotion" };
      node = null;
      continue;
    }
    if (/^PROPOSITIONS\.?$/.test(paragraph)) {
      state = { mode: "propositions" };
      node = null;
      continue;
    }
    if (/^(PREFACE|APPENDIX[:.])$/.test(paragraph)) {
      state = { mode: "omit" };
      node = null;
      continue;
    }
    if (state.mode === "omit") continue;

    let match = paragraph.match(/^\[(\d+)\]\s+/);
    if (match) {
      if (!node) fail("Footnote outside a node", paragraph);
      footnote = { marker: match[1], text: paragraph.slice(match[0].length) };
      (node.footnotes ??= []).push(footnote);
      continuations = [...(FOOTNOTE_CONTINUATIONS[match[1]] ?? [])];
      continue;
    }

    match = paragraph.match(/^PROP\. ([IVXLC]+)\.\s+/);
    if (match) {
      // Part III has no PROPOSITIONS heading, and II P14 follows the postulates.
      state = { mode: "propositions" };
      openNumbered("proposition", match, paragraph);
      continue;
    }
    match = paragraph.match(/^LEMMA ([IVX]+)\.\s+/);
    if (match) {
      openNumbered("lemma", match, paragraph);
      continue;
    }
    match = paragraph.match(/^(?:AXIOM|Axiom) ([IVX]+)\.(?:--|\s+)/);
    if (match) {
      openNumbered("axiom", match, paragraph);
      continue;
    }
    match = paragraph.match(/^Definition\.--/);
    if (match) {
      openNode("definition", paragraph.slice(match[0].length), "Definition");
      continue;
    }
    // Bare numerals also occur inside notes, so they only count inside a list.
    match = state.mode === "list" && paragraph.match(/^(?:DEFINITION )?([IVXLC]+)\.\s+/);
    if (match) {
      openNumbered(state.type, match, paragraph);
      continue;
    }

    if (!node) {
      if (state.mode !== "single") fail("Paragraph outside a node", paragraph);
      if (state.type === "axiom") openNode("axiom", paragraph, "Axiom");
      else openNode("emotion", paragraph, "General Definition of the Emotions", `${part}-E-GENERAL`);
      continue;
    }

    match = paragraph.match(SECTION_LABEL);
    if (match) {
      const [kind, name] = SECTION_NAMES[match[1]];
      addSection(kind, match[2] ? `${name} ${match[2]}` : name, paragraph.slice(match[0].length));
      continue;
    }
    match = paragraph.match(/^N\.B\.\s+/);
    if (match) {
      addSection("note", "N.B.", paragraph.slice(match[0].length));
      continue;
    }

    const open = node.sections.at(-1);
    if (open.kind !== "statement") {
      open.segments[0] += `\n\n${paragraph}`;
    } else if (node.type !== "proposition") {
      addSection("note", "Remark", paragraph);
    } else {
      fail("Unlabelled paragraph after a proposition statement", paragraph);
    }
  }

  for (const item of nodes) {
    item.text = [
      ...item.sections.map((section) => section.segments.join("")),
      ...(item.footnotes ?? []).map((entry) => entry.text),
    ].join("\n\n");
    if (!item.statement || !item.text) throw new Error(`Empty content in ${item.id}`);
  }

  checkInventory(nodes);
  return nodes;
}

function checkInventory(nodes) {
  for (const { id } of PARTS) {
    for (const type of Object.keys(TYPES)) {
      const actual = nodes.filter((node) => node.part === id && node.type === type).length;
      const expected = EXPECTED_COUNTS[id][type] ?? 0;
      if (actual !== expected) {
        throw new Error(`Part ${id} has ${actual} ${type} nodes; expected ${expected}`);
      }
    }
  }
  const footnotes = nodes.reduce((sum, node) => sum + (node.footnotes?.length ?? 0), 0);
  if (footnotes !== EXPECTED_FOOTNOTES) {
    throw new Error(`Found ${footnotes} footnotes; expected ${EXPECTED_FOOTNOTES}`);
  }
}

function countBy(nodes, key) {
  const counts = {};
  for (const node of nodes) counts[node[key]] = (counts[node[key]] ?? 0) + 1;
  return counts;
}

export function buildDataset(source, overrides = committedOverrides) {
  const nodes = parseCorpus(source);
  // Replaces each section's plain segments with citation spans.
  const { edges, mentions, audit } = linkCorpus(nodes, overrides);
  return {
    meta: {
      schemaVersion: 1,
      title: "Ethics",
      author: "Benedict de Spinoza",
      translator: "R. H. M. Elwes",
      source: {
        ebook: 3800,
        url: "https://www.gutenberg.org/ebooks/3800",
        file: "corpus/ethics-elwes.txt",
      },
      counts: {
        nodes: nodes.length,
        byType: countBy(nodes, "type"),
        byPart: countBy(nodes, "part"),
      },
      audit,
    },
    parts: PARTS.map(({ id, title }, index) => ({
      id,
      roman: id,
      title,
      propositionCount: nodes.filter((node) => node.part === id && node.type === "proposition").length,
      colorToken: `part-${index + 1}`,
    })),
    nodes,
    edges,
    mentions,
  };
}

export function serializeDataset(dataset) {
  return `${JSON.stringify(dataset)}\n`;
}
