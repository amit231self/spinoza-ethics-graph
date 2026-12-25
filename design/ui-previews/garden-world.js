/* Garden of Reasons world preview. Design prototype only; production is separate. */
(() => {
  "use strict";
  const CORPUS = window.PREVIEW_DATA.corpus;
  const BY_ID = new Map(CORPUS.nodes.map((n) => [n.id, n]));
  const PART_ORDER = ["I", "II", "III", "IV", "V"];
  const TYPE_ORDER = ["proposition", "definition", "axiom", "postulate", "lemma", "emotion"];
  const PART_LETTER = { I: "א", II: "ב", III: "ג", IV: "ד", V: "ה" };
  const PART_EN = {
    I: "Concerning God",
    II: "On the Nature and Origin of the Mind",
    III: "On the Origin and Nature of the Emotions",
    IV: "Of Human Bondage, or the Strength of the Emotions",
    V: "Of the Power of the Understanding, or of Human Freedom",
  };
  const PART_HE = {
    I: "על אלוהים",
    II: "על טבע הנפש ומקורה",
    III: "על מקור הרגשות וטבעם",
    IV: "על שעבוד האדם, או על כוחם של הרגשות",
    V: "על עוצמת השכל, או על חירות האדם",
  };
  const GROUP_HE = {
    "opening definitions": "הגדרות פתיחה",
    "opening axioms": "אקסיומות פתיחה",
    "motion and rest": "תנועה ומנוחה",
    "modes of one body": "אופנים של גוף אחד",
    "compound bodies": "גופים מורכבים",
    definitions: "הגדרות",
    axioms: "אקסיומות",
    propositions: "טענות",
    postulates: "פוסטולטים",
    "definitions of the emotions": "הגדרות הרגשות",
  };
  const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };

  const COPY = {
    en: {
      "doc.title": "The Garden of Reasons — a world of proofs",
      "brand.kicker": "Spinoza · 1677",
      "brand.title": "Ethica",
      "world.badge": "The Spinoza Ethica learning game",
      "world.title": "Garden of Reasons",
      "world.motto": "Follow a proof. Walk the garden.",
      "world.readerLink": "Reader preview ↗",
      "skip.reading": "Skip to reading panel",
      "tabs.list": "Explorer panes",
      "tabs.world": "World",
      "tabs.text": "Text",
      "world.stage.aria": "Garden game board",
      "world.legend.types": "Item types",
      "world.legend.links": "Path types",
      "world.legend.proof": "Proof stem",
      "world.legend.sequence": "Sequence stones",
      "world.inFocus": "In focus",
      "world.previous": "Previous",
      "world.role.focus": "focused stone",
      "world.role.up": "prerequisite stone",
      "world.role.down": "dependent stone",
      "world.role.previous": "previous stone",
      "world.empty.up": "No prerequisites on this side",
      "world.empty.down": "No dependents on this side yet",
      "world.camera.group": "Camera",
      "world.camera.tilted": "Garden tilt",
      "world.camera.overhead": "Overhead",
      "world.camera.toggle.aria": "Switch camera tilt",
      "world.camera.zoomIn": "Zoom in",
      "world.camera.zoomOut": "Zoom out",
      "world.camera.fit": "Fit world",
      "world.camera.reset": "Reset view",
      "world.camera.hint": "Drag the world to pan. Hover a stone to trace its paths. Use the controls to tilt or zoom.",
      "filters.aria": "Part filters",
      "filters.label": "Show Parts",
      "filters.part": "Part {p}",
      "filters.all": "Show all Parts",
      "graph.depth": "Depth",
      "graph.depthN": "Depth {n}",
      "type.proposition": "Proposition",
      "type.definition": "Definition",
      "type.axiom": "Axiom",
      "type.postulate": "Postulate",
      "type.lemma": "Lemma",
      "type.emotion": "Emotion definition",
      "reading.aria": "Reading folio",
      "reading.source.notice": "Source text is shown in English (Elwes translation, 1883).",
      "section.statement": "Statement",
      "section.proof": "Proof",
      "section.another-proof": "Another proof",
      "section.corollary": "Corollary",
      "section.note": "Note",
      "section.explanation": "Explanation",
      "section.scholium": "Scholium",
      "section.footnotes": "Footnotes",
      "connections.dependsOn": "Depends on",
      "connections.leadsTo": "Leads to",
      "connections.mentioned": "Mentioned in notes",
      "connections.dependsOn.empty": "No proof dependencies.",
      "connections.leadsTo.empty": "No dependents yet.",
      "connections.mentioned.empty": "No note mentions.",
      "connection.kind.proof": "Proof reference",
      "connection.kind.sequence": "Sequence reference",
      "connection.kind.mention": "Note mention",
      "connection.filtered": "Filtered",
      "connection.mention.incoming": "Cites this item",
      "connection.mention.outgoing": "Cited by this item",
      "evidence.proof": "Proof",
      "evidence.sequence": "Sequence",
      "evidence.note": "Note",
      "evidence.explanation": "Explanation",
      "evidence.scholium": "Scholium",
      "evidence.footnote": "Footnote",
      "evidence.statement": "Statement",
      "evidence.another-proof": "Another proof",
      "evidence.corollary": "Corollary",
      "world.youAreHere": "You are here",
      "start.kicker": "Garden entrance",
      "start.cta": "Start the trail",
      "start.cta.aria": "Start {title}",
      "start.other": "Other trails",
      "start.other.hide": "Hide other trails",
      "start.hint": "Pick a trail to begin, or choose any standing stone.",
      "guide.trigger": "How to move",
      "guide.title": "How to move",
      "guide.step1": "Start at the Garden entrance: pick a guided trail, or choose any standing stone in the world.",
      "guide.step2": "Choose a stone to make it the hub. Its prerequisites stand on the root side and its dependents on the canopy side, and the reading folio opens the source.",
      "guide.step3": "Hover or focus a stone to light its paths. A glowing stem is a proof; stepping stones are a sequence.",
      "guide.step4": "Drag the world to pan, use the camera controls to zoom or tilt it, and choose Fit world to bring every stone back into view.",
      "guide.step5": "Move with Back, Level up, and Forward. Level up goes to a prerequisite the current stone rests on, and Recent path shows where you have been.",
      "guide.step6": "On a phone, choosing a stone opens the Text tab; choose World to return to the garden.",
      "trail.progress": "Step {n} of {total}",
      "trail.complete": "Trail complete.",
      "trail.previous": "Previous",
      "trail.next": "Next",
      "trail.explore": "Explore freely",
      "garden.path.aria": "Trail stepping stones",
      "garden.stone.current": "Current stop",
      "garden.stone.done": "Visited",
      "garden.stone.upcoming": "Upcoming",
      "nav.group": "Passage navigation",
      "nav.back": "Back",
      "nav.back.aria": "Go back in history",
      "nav.forward": "Forward",
      "nav.forward.aria": "Go forward in history",
      "nav.levelUp": "Level up",
      "nav.levelUp.empty": "No direct prerequisites",
      "nav.levelUp.single": "Go up to {ref}",
      "nav.levelUp.many": "Choose a prerequisite",
      "nav.levelUp.close": "Close prerequisite list",
      "nav.levelUp.menu": "Choose a prerequisite",
      "nav.levelUp.menuTitle": "Go up to a prerequisite",
      "nav.kind.proof": "Proof",
      "nav.kind.sequence": "Sequence",
      "path.label": "Recent path",
      "path.via.start": "Start",
      "path.via.proof": "via proof",
      "path.via.sequence": "via sequence",
      "path.via.note": "via note",
      "path.via.step": "via step",
      "path.via.jump": "via jump",
    },
    he: {
      "doc.title": "גן הסיבות — עולם של הוכחות",
      "brand.kicker": "שפינוזה · 1677",
      "brand.title": "אתיקה",
      "world.badge": "משחק הלימוד של אתיקת שפינוזה",
      "world.title": "גן הסיבות",
      "world.motto": "עקבו אחר ההוכחה. צעדו בגן.",
      "world.readerLink": "תצוגת קורא ↗",
      "skip.reading": "דלג לחלונית הקריאה",
      "tabs.list": "חלוניות התצוגה",
      "tabs.world": "עולם",
      "tabs.text": "טקסט",
      "world.stage.aria": "לוח המשחק בגן",
      "world.legend.types": "סוגי פריטים",
      "world.legend.links": "סוגי שבילים",
      "world.legend.proof": "גבעול הוכחה",
      "world.legend.sequence": "אבני רצף",
      "world.inFocus": "במוקד",
      "world.previous": "הקודם",
      "world.role.focus": "האבן במוקד",
      "world.role.up": "אבן מוקדמת",
      "world.role.down": "אבן שתלויה בה",
      "world.role.previous": "האבן הקודמת",
      "world.empty.up": "אין פריטים מוקדמים בצד הזה",
      "world.empty.down": "אין עדיין פריטים שתלויים בצד הזה",
      "world.camera.group": "מצלמה",
      "world.camera.tilted": "זווית גן",
      "world.camera.overhead": "מלמעלה",
      "world.camera.toggle.aria": "החלפת זווית המצלמה",
      "world.camera.zoomIn": "זום פנימה",
      "world.camera.zoomOut": "זום החוצה",
      "world.camera.fit": "התאם עולם",
      "world.camera.reset": "אפס תצוגה",
      "world.camera.hint": "גררו את העולם להזזה. רחפו מעל אבן כדי לעקוב אחר השבילים שלה. השתמשו בפקדים להטיה או לזום.",
      "filters.aria": "סינון לפי חלקים",
      "filters.label": "הצג חלקים",
      "filters.part": "חלק {p}",
      "filters.all": "הצג את כל החלקים",
      "graph.depth": "עומק",
      "graph.depthN": "עומק {n}",
      "type.proposition": "טענה",
      "type.definition": "הגדרה",
      "type.axiom": "אקסיומה",
      "type.postulate": "פוסטולט",
      "type.lemma": "למה",
      "type.emotion": "הגדרת רגש",
      "reading.aria": "חלונית הקריאה",
      "reading.source.notice": "נוסח המקור מוצג באנגלית (תרגום אלווס, 1883).",
      "section.statement": "ניסוח",
      "section.proof": "הוכחה",
      "section.another-proof": "הוכחה נוספת",
      "section.corollary": "מסקנה",
      "section.note": "הערה",
      "section.explanation": "הסבר",
      "section.scholium": "סקוליום",
      "section.footnotes": "הערות שוליים",
      "connections.dependsOn": "נשענת על",
      "connections.leadsTo": "מובילה אל",
      "connections.mentioned": "מוזכרת בהערות",
      "connections.dependsOn.empty": "אין תלויות הוכחה.",
      "connections.leadsTo.empty": "אין עדיין פריטים שתלויים בזה.",
      "connections.mentioned.empty": "אין אזכורים בהערות.",
      "connection.kind.proof": "הפניה בהוכחה",
      "connection.kind.sequence": "הפניה ברצף",
      "connection.kind.mention": "אזכור בהערה",
      "connection.filtered": "מסונן",
      "connection.mention.incoming": "מפנה לפריט הזה",
      "connection.mention.outgoing": "הפריט הזה מפנה אליו",
      "evidence.proof": "הוכחה",
      "evidence.sequence": "רצף",
      "evidence.note": "הערה",
      "evidence.explanation": "הסבר",
      "evidence.scholium": "סקוליום",
      "evidence.footnote": "הערת שוליים",
      "evidence.statement": "ניסוח",
      "evidence.another-proof": "הוכחה נוספת",
      "evidence.corollary": "מסקנה",
      "world.youAreHere": "אתם כאן",
      "start.kicker": "כניסה לגן",
      "start.cta": "התחל במסלול",
      "start.cta.aria": "התחל את {title}",
      "start.other": "מסלולים אחרים",
      "start.other.hide": "הסתר מסלולים אחרים",
      "start.hint": "בחרו מסלול כדי להתחיל, או בחרו אבן עומדת כלשהי.",
      "guide.trigger": "איך זזים כאן?",
      "guide.title": "איך זזים כאן?",
      "guide.step1": "מתחילים בכניסה לגן: בחרו מסלול מודרך, או בחרו אבן עומדת כלשהי בעולם.",
      "guide.step2": "בחרו אבן כדי להפוך אותה למוקד. הפריטים המוקדמים שלה עומדים בצד השורש והפריטים שתלויים בה בצד הצמרת, וחלונית הקריאה פותחת את הנוסח.",
      "guide.step3": "רחפו מעל אבן או קדמו אליה כדי להאיר את השבילים שלה. גבעול זוהר הוא הוכחה; אבני דרך הן רצף.",
      "guide.step4": "גררו את העולם להזזה, השתמשו בפקדי המצלמה לזום או להטיה, ובחרו התאם עולם כדי להחזיר את כל האבנים לתצוגה.",
      "guide.step5": "ניווטו עם חזרה, עלה רמה וקדימה. עלה רמה עולה לפריט מוקדם שהאבן הנוכחית נשענת עליו, והנתיב האחרון מציג את המסלול שעברתם.",
      "guide.step6": "בטלפון, בחירת אבן פותחת את לשונית הטקסט; בחרו עולם כדי לחזור לגן.",
      "trail.progress": "שלב {n} מתוך {total}",
      "trail.complete": "המסלול הושלם.",
      "trail.previous": "הקודם",
      "trail.next": "הבא",
      "trail.explore": "חקור בחופשיות",
      "garden.path.aria": "אבני הדרך של המסלול",
      "garden.stone.current": "התחנה הנוכחית",
      "garden.stone.done": "ביקרתם כאן",
      "garden.stone.upcoming": "בהמשך",
      "nav.group": "ניווט בין פריטים",
      "nav.back": "חזרה",
      "nav.back.aria": "חזרה בהיסטוריית הניווט",
      "nav.forward": "קדימה",
      "nav.forward.aria": "קדימה בהיסטוריית הניווט",
      "nav.levelUp": "עלה רמה",
      "nav.levelUp.empty": "אין פריטים מוקדמים ישירים",
      "nav.levelUp.single": "עלה אל {ref}",
      "nav.levelUp.many": "בחר פריט מוקדם",
      "nav.levelUp.close": "סגור את רשימת הפריטים המוקדמים",
      "nav.levelUp.menu": "בחר פריט מוקדם",
      "nav.levelUp.menuTitle": "עלה לפריט מוקדם",
      "nav.kind.proof": "הוכחה",
      "nav.kind.sequence": "רצף",
      "path.label": "הנתיב האחרון",
      "path.via.start": "התחלה",
      "path.via.proof": "דרך הוכחה",
      "path.via.sequence": "דרך רצף",
      "path.via.note": "דרך הערה",
      "path.via.step": "דרך שלב במסלול",
      "path.via.jump": "דרך דילוג",
    },
  };

  const ICONS = {
    leaf: `<svg class="gw-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    back: `<svg class="gw-svg icon-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
    forward: `<svg class="gw-svg icon-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    up: `<svg class="gw-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
  };

  // ---------- Data indexes ----------
  const INCOMING = new Map();
  const OUTGOING = new Map();
  const seenEdges = new Set();
  for (const edge of CORPUS.edges) {
    if ((edge.kind !== "proof" && edge.kind !== "sequence") || edge.source === edge.target) continue;
    if (!BY_ID.has(edge.source) || !BY_ID.has(edge.target)) continue;
    const key = `${edge.source}>${edge.target}:${edge.kind}`;
    if (seenEdges.has(key)) continue;
    seenEdges.add(key);
    if (!OUTGOING.has(edge.source)) OUTGOING.set(edge.source, []);
    if (!INCOMING.has(edge.target)) INCOMING.set(edge.target, []);
    OUTGOING.get(edge.source).push(edge);
    INCOMING.get(edge.target).push(edge);
  }

  const MENTIONS_IN = new Map();
  const MENTIONS_OUT = new Map();
  for (const mention of CORPUS.mentions || []) {
    if (!BY_ID.has(mention.from) || !BY_ID.has(mention.to) || mention.from === mention.to) continue;
    if (!MENTIONS_OUT.has(mention.from)) MENTIONS_OUT.set(mention.from, []);
    if (!MENTIONS_IN.has(mention.to)) MENTIONS_IN.set(mention.to, []);
    MENTIONS_OUT.get(mention.from).push(mention);
    MENTIONS_IN.get(mention.to).push(mention);
  }

  // ---------- State ----------
  const params = new URLSearchParams(window.location.search);
  const initialFocus = BY_ID.has(params.get("node")) ? params.get("node") : "I-P2";
  const state = {
    lang: params.get("lang") === "he" ? "he" : "en",
    focusId: initialFocus,
    previousId: null,
    history: [{ focusId: initialFocus, trail: null }],
    historyIndex: 0,
    path: [{ nodeId: initialFocus, via: "start" }],
    activeTrail: null, // { id, step, completed }
    otherTrailsOpen: false,
    guideOpen: false,
    menuOpen: false,
    depth: 1,
    hiddenParts: new Set(),
    camera: "tilted",
    view: { k: 1, x: 0, y: 0 },
    hoverKey: null,
    focusKey: null,
    mobilePane: "world",
    layout: null,
    needsView: false,
    silentFocus: false,
  };

  // ---------- Helpers ----------
  const app = document.getElementById("gw-app");
  const $ = (selector) => app.querySelector(selector);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const t = (key, vars = {}) => (COPY[state.lang][key] ?? COPY.en[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const isPhone = () => window.innerWidth < 700;
  const isNarrow = () => window.innerWidth < 1024; // one pane at a time, as in the CSS
  const sizeClass = () => (isPhone() ? "phone" : isNarrow() ? "compact" : "desktop");
  const dirSign = () => (state.lang === "he" ? -1 : 1);
  const textDir = () => (state.lang === "he" ? "rtl" : "ltr");
  const fixed = (n) => Number(n).toFixed(1);

  function romanToInt(text) {
    let total = 0;
    const s = String(text).toUpperCase();
    for (let i = 0; i < s.length; i++) {
      const v = ROMAN[s[i]] || 0;
      total += v < (ROMAN[s[i + 1]] || 0) ? -v : v;
    }
    return total;
  }
  function printedNumber(node) {
    const m = /([IVXLCDM]+|\d+)\s*$/.exec(node.printedLabel || "");
    if (!m) return null;
    return /^\d+$/.test(m[1]) ? Number(m[1]) : romanToInt(m[1]);
  }
  function qualifier(node) {
    const needed = (node.type === "axiom" && node.part === "II" && node.group && node.group !== "opening axioms")
      || (node.type === "definition" && node.printedLabel === "Definition" && node.group);
    if (!needed) return "";
    return ` (${state.lang === "he" ? GROUP_HE[node.group] || node.group : node.group})`;
  }
  function printedLabel(node) {
    if (node.id === "III-E-GENERAL") return state.lang === "he" ? "הגדרה כללית של הרגשות" : "General Definition of the Emotions";
    if (state.lang === "en") return `${node.printedLabel}${qualifier(node)}`;
    const num = printedNumber(node);
    return `${t("type." + node.type)}${num !== null ? ` ${num}` : ""}${qualifier(node)}`;
  }
  const formatRef = (node) => (state.lang === "en" ? node.ref : `${PART_LETTER[node.part]}׳ · ${printedLabel(node)}`);
  const formatHeading = (node) => (state.lang === "en" ? `Part ${node.part} ${printedLabel(node)}` : `חלק ${PART_LETTER[node.part]}׳ · ${printedLabel(node)}`);
  const compareNodes = (a, b) => PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part) || a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let v = Math.imul(a ^ (a >>> 15), 1 | a);
      v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
      return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash = (text) => [...text].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) | 0, 7);

  function shortText(text, limit = 58) {
    const flat = String(text || "").replace(/\s+/g, " ").trim();
    if (flat.length <= limit) return flat;
    const cut = flat.slice(0, limit - 1);
    const boundary = cut.lastIndexOf(" ");
    return `${(boundary >= 28 ? cut.slice(0, boundary) : cut).trimEnd()}…`;
  }
  const evidenceLabel = (kind) => COPY[state.lang]["evidence." + String(kind).toLowerCase()] || kind;
  const trails = () => (state.lang === "he" ? window.PREVIEW_DATA.heTrails : window.PREVIEW_DATA.trails);
  function relationBetween(fromId, toId) {
    if (fromId === toId) return "jump";
    const touching = [...(INCOMING.get(fromId) || []), ...(OUTGOING.get(fromId) || [])]
      .filter((edge) => edge.source === toId || edge.target === toId);
    if (touching.some((edge) => edge.kind === "proof")) return "proof";
    if (touching.some((edge) => edge.kind === "sequence")) return "sequence";
    const mentioned = [...(MENTIONS_IN.get(fromId) || []), ...(MENTIONS_OUT.get(fromId) || [])]
      .some((m) => m.from === toId || m.to === toId);
    return mentioned ? "note" : "jump";
  }
  function levelChoices(focusId) {
    const map = new Map();
    for (const edge of INCOMING.get(focusId) || []) {
      const item = BY_ID.get(edge.source);
      const existing = map.get(item.id);
      if (!existing || (existing.kind !== "proof" && edge.kind === "proof")) map.set(item.id, { item, kind: edge.kind });
    }
    return [...map.values()].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "proof" ? -1 : 1) || compareNodes(a.item, b.item));
  }
  function mentionsFor(focusId) {
    const list = [];
    const seen = new Set();
    for (const [index, pick, direction] of [[MENTIONS_OUT, "to", "outgoing"], [MENTIONS_IN, "from", "incoming"]]) {
      for (const mention of index.get(focusId) || []) {
        const key = `${mention[pick]}:${direction}`;
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({ item: BY_ID.get(mention[pick]), kind: "mention", direction, evidence: [...new Set(mention.evidence || [])] });
      }
    }
    return list.sort((a, b) => compareNodes(a.item, b.item));
  }

  // ---------- Neighbourhood and layout ----------
  function neighbourhood() {
    const columns = new Map();
    const walk = (adjacency, pick, sign) => {
      const seen = new Set([state.focusId]);
      let frontier = [state.focusId];
      for (let d = 1; d <= state.depth; d++) {
        const next = [];
        for (const id of frontier) {
          for (const edge of adjacency.get(id) || []) {
            const nb = edge[pick];
            if (seen.has(nb) || state.hiddenParts.has(BY_ID.get(nb).part)) continue;
            seen.add(nb);
            next.push(nb);
          }
        }
        columns.set(sign * d, next.map((id) => BY_ID.get(id)).sort(compareNodes));
        frontier = next;
      }
    };
    walk(INCOMING, "source", -1);
    walk(OUTGOING, "target", 1);
    return columns;
  }

  // Rows per lane that give the best fit inside a fixed reference shape.
  function bestRows(columns) {
    const lists = [...columns.values()];
    const max = Math.max(1, ...lists.map((list) => list.length));
    let best = max;
    let bestScale = 0;
    for (let rows = max; rows >= 1; rows--) {
      const lanes = 1 + lists.reduce((sum, list) => sum + Math.ceil(list.length / rows), 0);
      const scale = Math.min(1, 1000 / (lanes * 320), 760 / (rows * 124));
      if (scale > bestScale + 0.001) { best = rows; bestScale = scale; }
    }
    return best;
  }

  function buildLayout() {
    const columns = neighbourhood();
    const rows = bestRows(columns);
    const dir = dirSign();
    const tilted = state.camera === "tilted";
    const W = 196;
    const H = 84;
    const focus = BY_ID.get(state.focusId);
    const slots = [{ key: `focus:${focus.id}`, item: focus, role: "focus", lane: 0, row: 0, count: 1 }];
    for (const sign of [-1, 1]) {
      const role = sign < 0 ? "up" : "down";
      let lane = 0;
      for (let d = 1; d <= state.depth; d++) {
        const list = columns.get(sign * d) || [];
        for (let start = 0; start < list.length; start += rows) {
          const chunk = list.slice(start, start + rows);
          lane++;
          chunk.forEach((item, row) => slots.push({ key: `${role}:${item.id}`, item, role, lane: sign * lane, row, count: chunk.length }));
        }
      }
      if (!lane) slots.push({ key: `empty:${role}`, item: null, role, lane: sign, row: 0, count: 1 });
    }

    let colPitch = isPhone() ? 276 : 320;
    let rowPitch = tilted ? 124 : 118;
    const angle = (34 * Math.PI) / 180;
    for (let attempt = 0; attempt < 30; attempt++) {
      for (const slot of slots) {
        const offset = slot.row - (slot.count - 1) / 2;
        const fan = Math.min(isPhone() ? 10 : 30, Math.abs(offset) * 10);
        slot.bx = slot.lane * colPitch * dir - Math.sign(slot.lane) * dir * fan;
        slot.by = offset * rowPitch;
        // Dependents sit slightly nearer the viewer than prerequisites in the tilted camera.
        slot.depthY = tilted ? slot.by + 0.1 * slot.bx * dir : slot.by;
      }
      const reach = Math.max(1, ...slots.map((s) => Math.abs(s.depthY)));
      const focal = Math.max(2400, 5 * reach * Math.sin(angle));
      for (const slot of slots) {
        slot.s = tilted ? focal / (focal - slot.depthY * Math.sin(angle)) : 1;
        slot.cx = slot.bx * slot.s;
        slot.cy = tilted ? slot.depthY * Math.cos(angle) * slot.s : slot.by;
        slot.w = W * slot.s;
        slot.h = H * slot.s;
      }
      let clash = null;
      for (let i = 0; i < slots.length && !clash; i++) {
        for (let j = i + 1; j < slots.length; j++) {
          const a = slots[i];
          const b = slots[j];
          if (Math.abs(a.cx - b.cx) < (a.w + b.w) / 2 + 8 && Math.abs(a.cy - b.cy) < (a.h + b.h) / 2 + 8) { clash = [a, b]; break; }
        }
      }
      if (!clash) break;
      if (clash[0].lane === clash[1].lane) rowPitch *= 1.08; else colPitch *= 1.08;
    }

    const stones = slots.filter((s) => s.item);
    const byKey = new Map(stones.map((s) => [s.key, s]));
    const edges = [];
    const edgeKeys = new Set();
    for (const from of stones) {
      for (const edge of OUTGOING.get(from.item.id) || []) {
        let targetKey = null;
        if (edge.target === state.focusId) {
          if (from.role === "up") targetKey = `focus:${state.focusId}`;
        } else if (from.role === "focus") {
          targetKey = `down:${edge.target}`;
        } else {
          targetKey = `${from.role}:${edge.target}`;
        }
        const to = byKey.get(targetKey);
        const key = to && `${from.key}>${to.key}:${edge.kind}`;
        if (to && !edgeKeys.has(key)) {
          edgeKeys.add(key);
          edges.push({ from, to, kind: edge.kind });
        }
      }
    }

    const left = Math.min(...slots.map((s) => s.cx - s.w / 2));
    const right = Math.max(...slots.map((s) => s.cx + s.w / 2));
    const top = Math.min(...slots.map((s) => s.cy - s.h / 2));
    const bottom = Math.max(...slots.map((s) => s.cy + s.h / 2));
    const lawn = {
      mx: (left + right) / 2,
      my: (top + bottom) / 2,
      rx: ((right - left) / 2) * (tilted ? 1.1 : 1.14) + 70,
      ry: ((bottom - top) / 2) * (tilted ? 1.1 : 1.16) + 60,
    };
    lawn.depth = tilted ? Math.max(170, lawn.rx * 0.36) : 30;
    const fit = { left: lawn.mx - lawn.rx, right: lawn.mx + lawn.rx, top: lawn.my - lawn.ry - 40, bottom: lawn.my + lawn.ry + lawn.depth * 0.6 };
    const art = { left: lawn.mx - lawn.rx - 80, right: lawn.mx + lawn.rx + 80, top: lawn.my - lawn.ry - 190, bottom: lawn.my + lawn.ry + lawn.depth + 150 };
    return { slots, stones, edges, lawn, fit, art, dir };
  }

  // ---------- Island ----------
  function outline(lawn, scale, seed, wobble) {
    const r = rng(seed);
    const points = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const jitter = 1 + (r() - 0.5) * wobble;
      points.push({
        x: lawn.mx + lawn.rx * scale * jitter * Math.sign(c) * Math.abs(c) ** 0.6,
        y: lawn.my + lawn.ry * scale * jitter * Math.sign(s) * Math.abs(s) ** 0.6,
      });
    }
    return points;
  }
  const polygon = (points) => `M ${points.map((p) => `${fixed(p.x)} ${fixed(p.y)}`).join(" L ")} Z`;

  function cliffPath(rim, lawn, depth, pinch, seed) {
    const r = rng(seed);
    const front = rim.slice(0, 25);
    const under = front.map((p, i) => {
      const bulge = Math.sin((i / 24) * Math.PI);
      return { x: lawn.mx + (p.x - lawn.mx) * (1 - pinch * bulge), y: p.y + depth * bulge * (0.82 + r() * 0.36) };
    }).reverse();
    return polygon([...front, ...under]);
  }

  function tree(x, y, size, kind) {
    const trunk = `<path d="M ${fixed(x)} ${fixed(y)} v ${fixed(-34 * size)}" stroke="#5c3d2c" stroke-width="${fixed(7 * size)}" stroke-linecap="round" fill="none"/>`;
    const shadow = `<ellipse cx="${fixed(x + 12 * size)}" cy="${fixed(y + 2)}" rx="${fixed(30 * size)}" ry="${fixed(8 * size)}" fill="#1d3527" opacity=".35"/>`;
    if (kind === "cypress") {
      return `${shadow}${trunk}<path d="M ${fixed(x)} ${fixed(y - 136 * size)} C ${fixed(x + 30 * size)} ${fixed(y - 84 * size)} ${fixed(x + 24 * size)} ${fixed(y - 20 * size)} ${fixed(x)} ${fixed(y - 18 * size)} C ${fixed(x - 24 * size)} ${fixed(y - 20 * size)} ${fixed(x - 30 * size)} ${fixed(y - 84 * size)} ${fixed(x)} ${fixed(y - 136 * size)} Z" fill="#2f5a45"/><path d="M ${fixed(x)} ${fixed(y - 130 * size)} C ${fixed(x + 14 * size)} ${fixed(y - 90 * size)} ${fixed(x + 16 * size)} ${fixed(y - 50 * size)} ${fixed(x + 6 * size)} ${fixed(y - 24 * size)}" stroke="#c8cf86" stroke-width="${fixed(5 * size)}" opacity=".35" fill="none"/>`;
    }
    const blob = (dx, dy, radius, fill) => `<circle cx="${fixed(x + dx * size)}" cy="${fixed(y + dy * size)}" r="${fixed(radius * size)}" fill="${fill}"/>`;
    return `${shadow}${trunk}${blob(-20, -52, 26, "#3f6b45")}${blob(20, -56, 28, "#587a4a")}${blob(0, -78, 32, "#6b8f4e")}${blob(10, -90, 16, "#c8cf86")}`;
  }

  function islandSVG(layout) {
    const { lawn, stones, dir } = layout;
    const seed = hash(state.focusId);
    const r = rng(seed + 11);
    const rim = outline(lawn, 1, seed, 0.05);
    const at = (fx, fy) => ({ x: lawn.mx + lawn.rx * fx * dir, y: lawn.my + lawn.ry * fy });
    const strata = [[1, 0.34, "#3b2a24"], [0.72, 0.22, "#5c3d2c"], [0.46, 0.11, "#8a5f3f"], [0.2, 0.03, "#c59252"]]
      .map(([share, pinch, fill], i) => `<path d="${cliffPath(rim, lawn, lawn.depth * share, pinch, seed + i)}" fill="${fill}"/>`).join("");
    const roots = [4, 8, 13, 17, 21].map((i) => {
      const p = rim[i];
      const len = lawn.depth * (0.35 + r() * 0.5);
      return `<path d="M ${fixed(p.x)} ${fixed(p.y)} q ${fixed((r() - 0.5) * 46)} ${fixed(len * 0.55)} ${fixed((r() - 0.5) * 30)} ${fixed(len)}" stroke="#4a3122" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>`;
    }).join("");
    const mist = [-0.55, 0, 0.5].map((f) => `<ellipse cx="${fixed(lawn.mx + lawn.rx * f)}" cy="${fixed(lawn.my + lawn.ry + lawn.depth * 0.92)}" rx="${fixed(lawn.rx * 0.42)}" ry="34" fill="url(#gw-mist)"/>`).join("");
    const pond = at(-0.56, 0.78);
    const fallFrom = at(-0.78, 0.72);
    const fall = lawn.depth + 70;
    const water = `<g data-world-water>
      <path d="M ${fixed(pond.x)} ${fixed(pond.y)} Q ${fixed(pond.x - 50 * dir)} ${fixed(pond.y + 14)} ${fixed(fallFrom.x)} ${fixed(fallFrom.y)}" stroke="#3f8b93" stroke-width="14" stroke-linecap="round" fill="none"/>
      <ellipse cx="${fixed(pond.x)}" cy="${fixed(pond.y)}" rx="${fixed(Math.min(100, lawn.rx * 0.18))}" ry="24" fill="#3f8b93" stroke="#c8cf86" stroke-width="4"/>
      <ellipse class="gw-shimmer" cx="${fixed(pond.x + 14)}" cy="${fixed(pond.y - 6)}" rx="34" ry="6" fill="#fff0b8" opacity=".6"/>
      <path d="M ${fixed(fallFrom.x - 9)} ${fixed(fallFrom.y)} h 18 l 8 ${fixed(fall)} h -34 Z" fill="url(#gw-fall)"/>
      <path class="gw-falling" d="M ${fixed(fallFrom.x)} ${fixed(fallFrom.y + 4)} v ${fixed(fall - 12)}" stroke="#eafaf4" stroke-width="3" stroke-dasharray="14 18" fill="none"/>
      <ellipse cx="${fixed(fallFrom.x)}" cy="${fixed(fallFrom.y + fall)}" rx="62" ry="20" fill="url(#gw-mist)"/>
    </g>`;
    const groves = [[-0.9, -0.62, 1.05, "cypress"], [-0.74, -0.86, 0.8, "round"], [-0.3, -0.97, 0.75, "cypress"], [0.34, -0.97, 0.9, "round"], [0.76, -0.84, 1.1, "cypress"], [0.92, -0.56, 0.85, "round"], [0.93, 0.5, 0.8, "cypress"], [-0.95, 0.12, 0.7, "round"]];
    const trees = groves.map(([fx, fy, size, kind]) => { const p = at(fx, fy); return tree(p.x, p.y, size, kind); }).join("");
    const small = [];
    for (let i = 0; i < 26; i++) {
      const p = rim[Math.floor(r() * 48)];
      const x = lawn.mx + (p.x - lawn.mx) * (0.9 + r() * 0.06);
      const y = lawn.my + (p.y - lawn.my) * (0.9 + r() * 0.06);
      if (i % 3 === 0) small.push(`<ellipse cx="${fixed(x)}" cy="${fixed(y)}" rx="${fixed(8 + r() * 12)}" ry="${fixed(5 + r() * 6)}" fill="#8f8a7a" stroke="#5c5a50"/>`);
      else if (i % 3 === 1) small.push(`<path d="M ${fixed(x)} ${fixed(y)} q -4 -16 -10 -24 M ${fixed(x)} ${fixed(y)} q 1 -18 2 -30 M ${fixed(x)} ${fixed(y)} q 6 -14 12 -20" stroke="#385f45" stroke-width="2.4" stroke-linecap="round" fill="none"/>`);
      else small.push(`<circle cx="${fixed(x)}" cy="${fixed(y)}" r="4" fill="${r() > 0.5 ? "#f3b268" : "#fff0b8"}"/><circle cx="${fixed(x + 9)}" cy="${fixed(y + 4)}" r="3" fill="#e79a9a"/>`);
    }
    const pads = stones.map((s) => `<ellipse cx="${fixed(s.cx)}" cy="${fixed(s.cy + s.h * 0.42)}" rx="${fixed(s.w * 0.6)}" ry="${fixed(s.h * 0.3)}" fill="#2c4a34" opacity=".38"/><ellipse cx="${fixed(s.cx)}" cy="${fixed(s.cy + s.h * 0.32)}" rx="${fixed(s.w * 0.56)}" ry="${fixed(s.h * 0.3)}" fill="#c8b98a" opacity=".55"/>`).join("");
    return `<defs>
        <radialGradient id="gw-lawn" cx="${dir > 0 ? "68%" : "32%"}" cy="28%" r="80%"><stop offset="0" stop-color="#c8cf86"/><stop offset=".45" stop-color="#7fa05a"/><stop offset="1" stop-color="#385f45"/></radialGradient>
        <radialGradient id="gw-mist"><stop offset="0" stop-color="#fff6df" stop-opacity=".75"/><stop offset="1" stop-color="#fff6df" stop-opacity="0"/></radialGradient>
        <linearGradient id="gw-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0c8"/><stop offset="1" stop-color="#fff6df" stop-opacity="0"/></linearGradient>
      </defs>
      ${mist}<g class="gw-cliff" data-world-cliff>${strata}${roots}</g>
      <path d="${polygon(rim)}" fill="url(#gw-lawn)" stroke="#c8cf86" stroke-width="5"/>
      <path d="${polygon(outline(lawn, 0.9, seed + 5, 0.06))}" fill="none" stroke="#c8cf86" stroke-width="3" opacity=".4"/>
      <path d="${polygon(outline(lawn, 0.72, seed + 6, 0.08))}" fill="#d9d59a" fill-opacity=".14" stroke="#385f45" stroke-width="2" opacity=".6"/>
      ${pads}${water}<g data-world-flora>${trees}${small.join("")}</g>`;
  }

  // ---------- Paths ----------
  function geometry(edge, dir) {
    const { from, to, kind } = edge;
    const off = kind === "proof" ? -7 : 7;
    const y1 = from.cy + off * from.s;
    const y2 = to.cy + off * to.s;
    if (from.lane === to.lane) {
      const outer = Math.sign(from.lane || 1) * dir;
      const x1 = from.cx + (outer * from.w) / 2;
      const x2 = to.cx + (outer * to.w) / 2;
      const bend = (outer > 0 ? Math.max(x1, x2) : Math.min(x1, x2)) + outer * (kind === "proof" ? 34 : 50);
      return { x1, y1, c1x: bend, c1y: y1, c2x: bend, c2y: y2, x2, y2 };
    }
    const forward = from.cx < to.cx ? 1 : -1;
    const x1 = from.cx + (forward * from.w) / 2;
    const x2 = to.cx - (forward * to.w) / 2;
    const middle = (x1 + x2) / 2;
    return { x1, y1, c1x: middle, c1y: y1, c2x: middle, c2y: y2, x2, y2 };
  }
  function bezierPoint(g, p) {
    const u = 1 - p;
    return {
      x: u * u * u * g.x1 + 3 * u * u * p * g.c1x + 3 * u * p * p * g.c2x + p * p * p * g.x2,
      y: u * u * u * g.y1 + 3 * u * u * p * g.c1y + 3 * u * p * p * g.c2y + p * p * p * g.y2,
    };
  }
  function pathsSVG(layout) {
    const edges = layout.edges.map((edge) => {
      const g = geometry(edge, layout.dir);
      const d = `M ${fixed(g.x1)} ${fixed(g.y1)} C ${fixed(g.c1x)} ${fixed(g.c1y)}, ${fixed(g.c2x)} ${fixed(g.c2y)}, ${fixed(g.x2)} ${fixed(g.y2)}`;
      const body = edge.kind === "proof"
        ? `<path class="world-edge__under" d="${d}"/><path class="world-edge__stem" d="${d}" marker-end="url(#gw-leaf)"/>`
        : `<path class="world-edge__trail" d="${d}" marker-end="url(#gw-tip)"/>${[0.2, 0.4, 0.6, 0.8].map((p) => {
            const point = bezierPoint(g, p);
            return `<ellipse class="world-edge__stone" cx="${fixed(point.x)}" cy="${fixed(point.y)}" rx="7" ry="4.6"/>`;
          }).join("")}`;
      return `<g class="world-edge" data-edge-from="${esc(edge.from.item.id)}" data-edge-to="${esc(edge.to.item.id)}" data-edge-kind="${edge.kind}" data-instance-from="${esc(edge.from.key)}" data-instance-to="${esc(edge.to.key)}" data-trace="idle">${body}</g>`;
    }).join("");
    return `<defs>
        <marker id="gw-leaf" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M 0 1 C 4 1 8 4 11 6 C 8 8 4 11 0 11 C 2 8 2 4 0 1 Z" fill="#ffe19a" stroke="#2f5a45"/></marker>
        <marker id="gw-tip" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto"><path d="M 1 1 L 11 6 L 1 11 Z" fill="#f2e3bd" stroke="#5c3d2c"/></marker>
      </defs>${edges}`;
  }

  // ---------- Tiles and folio ----------
  function tileHTML(slot, origin) {
    const style = `left:${fixed(slot.cx - 98 - origin.left)}px;top:${fixed(slot.cy - 42 - origin.top)}px;transform:scale(${slot.s.toFixed(4)})`;
    if (!slot.item) return `<p class="world-empty" dir="${textDir()}" style="${style}">${esc(t("world.empty." + slot.role))}</p>`;
    const { item, role } = slot;
    const selected = role === "focus";
    const previous = !selected && state.previousId === item.id;
    const chip = selected ? t("world.inFocus") : previous ? t("world.previous") : "";
    const roleLabel = t(`world.role.${previous ? "previous" : role}`);
    const type = t("type." + item.type);
    const here = selected ? t("world.youAreHere") : "";
    return `<button type="button" class="world-tile" dir="${textDir()}" style="${style}" data-node-id="${esc(item.id)}" data-instance-key="${esc(slot.key)}" data-role="${role}" data-type="${item.type}" data-part="${item.part}" data-selected="${selected}"${previous ? ' data-previous="true"' : ""} aria-current="${selected}" aria-label="${esc(`${formatHeading(item)}, ${type}, ${roleLabel}${here ? `, ${here}` : ""}`)}">
      ${here ? `<span class="you-are-here">${ICONS.leaf}<span>${esc(here)}</span></span>` : ""}
      <span class="world-tile__face">
        ${chip ? `<span class="world-tile__chip">${esc(chip)}</span>` : ""}
        <span class="world-tile__top"><span class="world-tile__ref"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span><span class="world-tile__type">${esc(type)}</span></span>
        <span class="world-tile__statement" lang="en" dir="ltr">${esc(item.statement)}</span>
      </span>
    </button>`;
  }

  function segmentsHTML(segments) {
    return (segments || []).map((seg) => {
      if (typeof seg === "string") return esc(seg);
      const target = BY_ID.get(seg.target);
      if (!target) return esc(seg.text);
      return `<button type="button" class="cite" data-cite-target="${esc(target.id)}" aria-label="${esc(`${seg.text} — ${formatHeading(target)}`)}">${esc(seg.text)}</button>`;
    }).join("");
  }
  function sourceHTML(item) {
    const sections = [...(item.sections || [])];
    if (!sections.some((section) => section.kind === "statement")) sections.unshift({ kind: "statement", segments: [item.statement] });
    const html = sections.map((section) => {
      const label = COPY[state.lang]["section." + section.kind] || section.label || section.kind;
      return `<section class="source-section" data-section-kind="${esc(section.kind)}"><h3>${esc(label)}</h3><p class="source-body" lang="en" dir="ltr">${segmentsHTML(section.segments)}</p></section>`;
    });
    if (item.footnotes && item.footnotes.length) {
      const notes = item.footnotes.map((note) => `<p class="source-body footnote" lang="en" dir="ltr"><sup>[${esc(note.marker)}]</sup> ${segmentsHTML(note.segments)}</p>`).join("");
      html.push(`<section class="source-section" data-section-kind="footnotes"><h3>${esc(t("section.footnotes"))}</h3>${notes}</section>`);
    }
    return html.join("");
  }
  function connectionEntryHTML({ item, kind, direction, evidence }) {
    const kindLabel = kind === "mention"
      ? `${t("connection.kind.mention")} · ${t("connection.mention." + direction)}`
      : t("connection.kind." + kind);
    return `<li><button type="button" class="conn-entry" data-node-id="${esc(item.id)}">
      <span class="conn-ref"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span>
      <span class="conn-label">${esc(printedLabel(item))}</span>
      ${state.hiddenParts.has(item.part) ? `<span class="conn-filtered">${esc(t("connection.filtered"))}</span>` : ""}
      <span class="conn-kind">${esc(kindLabel)}</span>
      ${evidence.length ? `<span class="conn-evidence">${esc(evidence.map(evidenceLabel).join(", "))}</span>` : ""}
    </button></li>`;
  }
  function connectionsHTML(id) {
    const linked = (adjacency, pick) => (adjacency.get(id) || [])
      .map((edge) => ({ item: BY_ID.get(edge[pick]), kind: edge.kind, evidence: edge.evidence || [] }))
      .sort((a, b) => compareNodes(a.item, b.item) || a.kind.localeCompare(b.kind));
    return [["dependsOn", linked(INCOMING, "source")], ["leadsTo", linked(OUTGOING, "target")], ["mentioned", mentionsFor(id)]].map(([key, entries]) => {
      const title = t("connections." + key);
      const body = entries.length ? `<ul class="conn-list">${entries.map(connectionEntryHTML).join("")}</ul>` : `<p class="conn-empty">${esc(t(`connections.${key}.empty`))}</p>`;
      return `<section class="conn-group" data-group="${key}" aria-label="${esc(title)}"><h3>${esc(title)} <span class="conn-count">(${entries.length})</span></h3>${body}</section>`;
    }).join("");
  }

  function folioHTML() {
    const item = BY_ID.get(state.focusId);
    return `<header class="gw-folio__head">
        <p class="gw-folio__meta"><span class="gw-folio__ref" data-part="${item.part}"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span><span class="gw-folio__type"><i class="type-dot" data-type="${item.type}"></i>${esc(t("type." + item.type))}</span></p>
        <h2 tabindex="-1">${esc(formatHeading(item))}</h2>
        <p class="gw-folio__part">${esc((state.lang === "he" ? PART_HE : PART_EN)[item.part])}</p>
      </header>
      <p class="source-notice">${esc(t("reading.source.notice"))}</p>
      ${sourceHTML(item)}
      <div class="reading-connections">${connectionsHTML(item.id)}</div>`;
  }

  // ---------- Orientation, history controls and recent path ----------
  function guideTriggerHTML() {
    return `<button type="button" class="gw-btn" data-action="toggle-guide" data-popover-trigger aria-expanded="${state.guideOpen}">${esc(t("guide.trigger"))}</button>`;
  }
  function popoverHTML() {
    if (state.guideOpen) {
      return `<section class="gw-popover gw-guide" data-popover aria-label="${esc(t("guide.title"))}"><h2>${esc(t("guide.title"))}</h2><ol>${[1, 2, 3, 4, 5, 6].map((n) => `<li>${esc(t("guide.step" + n))}</li>`).join("")}</ol></section>`;
    }
    if (state.otherTrailsOpen && !state.activeTrail) {
      return `<ul class="gw-popover gw-others" data-popover aria-label="${esc(t("start.other"))}">${trails().slice(1).map((trail) => `<li><button type="button" data-action="start-trail" data-trail-id="${esc(trail.id)}" aria-label="${esc(t("start.cta.aria", { title: trail.title }))}"><strong>${esc(trail.title)}</strong><span>${esc(trail.purpose)}</span></button></li>`).join("")}</ul>`;
    }
    return "";
  }
  function entranceHTML() {
    const featured = trails()[0];
    return `<div class="gw-card gw-entrance" title="${esc(t("start.hint"))}">
      <p class="gw-card__head"><span class="gw-card__kicker">${ICONS.leaf}<span>${esc(t("start.kicker"))}</span></span><strong>${esc(featured.title)}</strong></p>
      <p class="gw-card__purpose">${esc(featured.purpose)}</p>
      <div class="gw-card__actions">
        <button type="button" class="gw-btn gw-btn--primary" data-action="start-trail" data-trail-id="${esc(featured.id)}">${esc(t("start.cta"))}</button>
        <button type="button" class="gw-btn" data-action="toggle-other-trails" data-popover-trigger aria-expanded="${state.otherTrailsOpen}">${esc(t(state.otherTrailsOpen ? "start.other.hide" : "start.other"))}</button>
        ${guideTriggerHTML()}
      </div>
    </div>`;
  }
  function trailHTML() {
    const { id, step, completed } = state.activeTrail;
    const trail = trails().find((entry) => entry.id === id);
    const index = step - 1;
    const stones = trail.stops.map((stop, i) => {
      const stoneState = completed || i < index ? "done" : i === index ? "current" : "upcoming";
      return `<li class="gw-stone" data-state="${stoneState}"${stoneState === "current" ? ' aria-current="step"' : ""}><span>${i + 1}</span><span class="gw-sr">${esc(t("garden.stone." + stoneState))}</span></li>`;
    }).join("");
    return `<div class="gw-card gw-trail">
      <p class="gw-card__head"><strong>${esc(trail.title)}</strong><span class="gw-trail__progress">${esc(t("trail.progress", { n: step, total: trail.stops.length }))}</span></p>
      <p class="gw-trail__prompt" aria-live="polite">${esc(completed ? t("trail.complete") : trail.stops[index].prompt)}</p>
      <ol class="gw-stones" aria-label="${esc(t("garden.path.aria"))}">${stones}</ol>
      <div class="gw-card__actions">
        <button type="button" class="gw-btn" data-action="trail-prev" ${index === 0 ? "disabled" : ""}>${esc(t("trail.previous"))}</button>
        ${completed
          ? `<button type="button" class="gw-btn gw-btn--primary" data-action="explore-free">${esc(t("trail.explore"))}</button>`
          : `<button type="button" class="gw-btn gw-btn--primary" data-action="trail-next">${esc(t("trail.next"))}</button>`}
        ${guideTriggerHTML()}
      </div>
    </div>`;
  }
  function navHTML() {
    const choices = levelChoices(state.focusId);
    const many = choices.length > 1;
    const title = !choices.length ? t("nav.levelUp.empty")
      : !many ? t("nav.levelUp.single", { ref: formatRef(choices[0].item) })
      : t(state.menuOpen ? "nav.levelUp.close" : "nav.levelUp.many");
    const menu = state.menuOpen && many
      ? `<div class="node-nav__menu" data-popover role="menu" aria-label="${esc(t("nav.levelUp.menu"))}">
          <p class="node-nav__menu-title" role="presentation">${esc(t("nav.levelUp.menuTitle"))}</p>
          ${choices.map(({ item, kind }) => `<button type="button" role="menuitem" class="node-nav__item" data-action="level-choice" data-node-id="${esc(item.id)}"><span class="node-nav__item-ref"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span><span class="node-nav__item-title" lang="en" dir="ltr">${esc(shortText(item.statement, 72))}</span><span class="node-nav__item-kind">${esc(t("nav.kind." + kind))}</span></button>`).join("")}
        </div>`
      : "";
    return `<div class="gw-nav" role="group" aria-label="${esc(t("nav.group"))}">
      <button type="button" data-action="back" aria-label="${esc(t("nav.back.aria"))}" ${state.historyIndex > 0 ? "" : "disabled"}>${ICONS.back}<span>${esc(t("nav.back"))}</span></button>
      <button type="button" data-action="level-up" data-popover-trigger ${choices.length ? "" : "disabled"} ${many ? `aria-haspopup="menu" aria-expanded="${state.menuOpen}"` : ""} title="${esc(title)}">${ICONS.up}<span>${esc(t("nav.levelUp"))}</span></button>
      <button type="button" data-action="forward" aria-label="${esc(t("nav.forward.aria"))}" ${state.historyIndex < state.history.length - 1 ? "" : "disabled"}><span>${esc(t("nav.forward"))}</span>${ICONS.forward}</button>
      ${menu}
    </div>`;
  }
  function pathHTML() {
    const current = state.path.map((stop) => stop.nodeId).lastIndexOf(state.focusId);
    return `<nav class="gw-path" aria-label="${esc(t("path.label"))}">
      <span class="gw-path__label" aria-hidden="true">${esc(t("path.label"))}</span>
      <ol>${state.path.map((stop, index) => {
        const item = BY_ID.get(stop.nodeId);
        const via = t("path.via." + stop.via);
        return `<li><button type="button" class="path-chip" data-node-id="${esc(item.id)}" data-via="${stop.via}" aria-current="${index === current}" aria-label="${esc(`${formatRef(item)}, ${via}`)}" title="${esc(item.statement)}">
          <span class="path-chip__via">${esc(via)}</span>
          <span class="path-chip__ref"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span>
          <span class="path-chip__title" lang="en" dir="ltr">${esc(shortText(item.statement, 34))}</span>
        </button></li>`;
      }).join("")}</ol>
    </nav>`;
  }
  function renderHud() {
    $("[data-orientation]").innerHTML = (state.activeTrail ? trailHTML() : entranceHTML()) + popoverHTML();
    $("[data-nav]").innerHTML = navHTML();
    $("[data-path]").innerHTML = pathHTML();
    // Newest stop is last; keep it in view.
    const list = $(".gw-path ol");
    list.scrollLeft = dirSign() * list.scrollWidth;
  }

  // ---------- Shell ----------
  function control(action, icon, label, extra = "") {
    return `<button type="button" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}" ${extra}><span class="gw-ico" aria-hidden="true">${icon}</span><span class="gw-lbl">${esc(label)}</span></button>`;
  }
  function skyHTML() {
    return `<div class="gw-sky" data-world-sky aria-hidden="true">
      <div class="gw-sun" data-world-sun></div>
      <div class="gw-clouds" data-world-clouds><i></i><i></i><i></i><i></i></div>
      <svg class="gw-peaks" data-world-peaks viewBox="0 0 1000 300" preserveAspectRatio="none" focusable="false">
        <path d="M0 190 L90 112 L150 160 L260 62 L360 170 L450 120 L560 186 L690 70 L790 158 L880 104 L1000 178 V300 H0 Z" fill="#6d5b86" opacity=".55"/>
        <path d="M0 232 L130 166 L230 214 L340 142 L470 236 L610 168 L720 224 L850 150 L1000 228 V300 H0 Z" fill="#43687a" opacity=".62"/>
        <path d="M0 272 C160 226 280 284 440 252 S760 230 1000 262 V300 H0 Z" fill="#2f5560" opacity=".55"/>
      </svg>
    </div>`;
  }
  function ambientHTML() {
    const r = rng(2718);
    const count = isPhone() ? 8 : 20;
    let html = "";
    for (let i = 0; i < count; i++) {
      const kind = i % 4 === 0 ? "leaf" : i % 2 === 0 ? "pollen" : "firefly";
      const duration = 9 + r() * 12;
      html += `<span class="gw-mote gw-mote--${kind}" style="left:${fixed(4 + r() * 92)}%;top:${fixed(10 + r() * 76)}%;animation-duration:${fixed(duration)}s;animation-delay:${fixed(-r() * duration)}s"></span>`;
    }
    return html;
  }
  function shellHTML() {
    const partLabel = (p) => (state.lang === "he" ? `${PART_LETTER[p]}׳` : p);
    return `<a class="gw-skip" href="#reading-panel" data-action="skip">${esc(t("skip.reading"))}</a>
    <header class="gw-header">
      <div class="gw-brand"><span class="gw-kicker">${esc(t("brand.kicker"))}</span><span class="gw-name">${esc(t("brand.title"))}</span></div>
      <div class="gw-title"><h1>${esc(t("world.title"))}</h1><span class="gw-badge">${esc(t("world.badge"))}</span><span class="gw-motto">${esc(t("world.motto"))}</span></div>
      <a class="gw-reader" href="./reader.html${state.lang === "he" ? "?lang=he" : ""}">${esc(t("world.readerLink"))}</a>
    </header>
    <nav class="gw-tabs" role="tablist" aria-label="${esc(t("tabs.list"))}">
      <button type="button" role="tab" data-pane="world" aria-selected="true">${esc(t("tabs.world"))}</button>
      <button type="button" role="tab" data-pane="text" aria-selected="false" aria-controls="reading-panel">${esc(t("tabs.text"))}</button>
    </nav>
    <main class="gw-main">
      <section class="gw-stage" data-world-stage aria-label="${esc(t("world.stage.aria"))}">
        ${skyHTML()}
        <div class="gw-camera" data-world-camera>
          <svg class="gw-island" data-world-island aria-hidden="true" focusable="false"></svg>
          <svg class="gw-paths" data-world-paths aria-hidden="true" focusable="false"></svg>
          <div class="gw-tiles" data-world-tiles></div>
        </div>
        <div class="gw-ambient" data-world-ambient aria-hidden="true">${ambientHTML()}</div>
        <div class="gw-hud" data-world-hud>
          <div class="gw-top" data-hud-top>
          <div class="gw-legend" data-world-legend>
            <div role="group" aria-label="${esc(t("world.legend.types"))}">${TYPE_ORDER.map((type) => `<span><i class="type-dot" data-type="${type}"></i>${esc(t("type." + type))}</span>`).join("")}</div>
            <div role="group" aria-label="${esc(t("world.legend.links"))}"><span><i class="gw-sample-stem" aria-hidden="true"></i>${esc(t("world.legend.proof"))}</span><span><i class="gw-sample-stones" aria-hidden="true"></i>${esc(t("world.legend.sequence"))}</span></div>
          </div>
          <div class="gw-orient" data-orientation></div>
          </div>
          <div class="gw-bottom" data-hud-bottom>
          <div class="gw-navrow"><div data-nav></div><div data-path></div></div>
          <div class="gw-bar" data-camera-bar title="${esc(t("world.camera.hint"))}">
            <div class="gw-group" role="group" aria-label="${esc(t("filters.aria"))}">
              <span class="gw-group__label">${esc(t("filters.label"))}</span>
              ${PART_ORDER.map((p) => `<button type="button" class="gw-part" data-action="toggle-part" data-part="${p}" aria-label="${esc(t("filters.part", { p: partLabel(p) }))}" aria-pressed="true">${esc(partLabel(p))}</button>`).join("")}
              ${control("show-all-parts", "✦", t("filters.all"))}
            </div>
            <div class="gw-group" role="group" aria-label="${esc(t("graph.depth"))}">
              <span class="gw-group__label">${esc(t("graph.depth"))}</span>
              ${[1, 2].map((n) => `<button type="button" data-action="set-depth" data-depth="${n}" aria-label="${esc(t("graph.depthN", { n }))}" aria-pressed="${state.depth === n}">${n}</button>`).join("")}
            </div>
            <div class="gw-group" role="group" aria-label="${esc(t("world.camera.group"))}">
              <button type="button" data-action="toggle-tilt" data-world-camera-toggle aria-label="${esc(t("world.camera.toggle.aria"))}" aria-pressed="false" title="${esc(t("world.camera.toggle.aria"))}"><span class="gw-ico" aria-hidden="true">◭</span><span class="gw-lbl" data-camera-label>${esc(t("world.camera.tilted"))}</span></button>
              ${control("zoom-in", "+", t("world.camera.zoomIn"), 'class="gw-iconic"')}
              ${control("zoom-out", "−", t("world.camera.zoomOut"), 'class="gw-iconic"')}
              ${control("fit", "⛶", t("world.camera.fit"))}
              ${control("reset", "◎", t("world.camera.reset"))}
            </div>
          </div>
          </div>
        </div>
      </section>
      <aside class="gw-folio" id="reading-panel" data-reading-panel tabindex="-1" aria-label="${esc(t("reading.aria"))}"></aside>
    </main>`;
  }

  // ---------- View ----------
  const stageEl = () => $("[data-world-stage]");
  function applyView() {
    const { k, x, y } = state.view;
    $("[data-world-camera]").style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  }
  function fitView() {
    const stage = stageEl();
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    // Popovers are absolutely positioned, so they never change these heights.
    const hudTop = $("[data-hud-top]");
    const top = hudTop.offsetTop + hudTop.offsetHeight + 8;
    const bottom = h - $("[data-hud-bottom]").offsetTop + 8;
    const box = state.layout.fit;
    const bw = box.right - box.left;
    const bh = box.bottom - box.top;
    const k = Math.min(1.1, (w - 32) / bw, Math.max(80, h - top - bottom) / bh);
    state.view = { k, x: w / 2 - (box.left + bw / 2) * k, y: top + (h - top - bottom) / 2 - (box.top + bh / 2) * k };
    applyView();
  }
  function resetView() {
    const stage = stageEl();
    if (!stage.clientWidth) return;
    // The focus stone is the origin of the board.
    state.view = { k: isPhone() ? 0.85 : 1, x: stage.clientWidth / 2, y: stage.clientHeight / 2 };
    applyView();
  }
  function defaultView() {
    state.needsView = !stageEl().clientWidth;
    if (isPhone()) resetView(); else fitView();
  }
  function zoomAt(px, py, factor) {
    const { k, x, y } = state.view;
    const next = clamp(k * factor, Math.min(0.35, k), 2.6);
    const ratio = next / k;
    state.view = { k: next, x: px - (px - x) * ratio, y: py - (py - y) * ratio };
    applyView();
  }
  const zoomCentre = (factor) => zoomAt(stageEl().clientWidth / 2, stageEl().clientHeight / 2, factor);

  // ---------- Rendering ----------
  function updateTrace() {
    const key = state.hoverKey || state.focusKey;
    const hub = `focus:${state.focusId}`;
    app.querySelectorAll(".world-edge").forEach((group) => {
      const { instanceFrom, instanceTo } = group.dataset;
      group.dataset.trace = !key ? "idle" : instanceFrom === key || instanceTo === key ? "active" : "dim";
      group.classList.toggle("world-edge--hub", instanceFrom === hub || instanceTo === hub);
    });
  }
  function renderWorld() {
    state.hoverKey = null;
    state.focusKey = null;
    const layout = buildLayout();
    state.layout = layout;
    const { art } = layout;
    const width = art.right - art.left;
    const height = art.bottom - art.top;
    const place = `left:${fixed(art.left)}px;top:${fixed(art.top)}px;width:${fixed(width)}px;height:${fixed(height)}px`;
    for (const [selector, html] of [["[data-world-island]", islandSVG(layout)], ["[data-world-paths]", pathsSVG(layout)]]) {
      const svg = $(selector);
      svg.setAttribute("viewBox", `${fixed(art.left)} ${fixed(art.top)} ${fixed(width)} ${fixed(height)}`);
      svg.setAttribute("style", place);
      svg.innerHTML = html;
    }
    const tiles = $("[data-world-tiles]");
    tiles.setAttribute("style", place);
    tiles.innerHTML = layout.slots.map((slot) => tileHTML(slot, art)).join("");
    $("#reading-panel").innerHTML = folioHTML();
    // Before the view is set: Fit world depends on the HUD height.
    renderHud();
    updateTrace();
  }
  function syncControls() {
    app.dataset.camera = state.camera;
    app.dataset.mobilePane = state.mobilePane;
    app.querySelectorAll('[data-action="toggle-part"]').forEach((b) => b.setAttribute("aria-pressed", String(!state.hiddenParts.has(b.dataset.part))));
    app.querySelectorAll('[data-action="set-depth"]').forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.depth) === state.depth)));
    app.querySelectorAll("[data-pane]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.pane === state.mobilePane)));
    $('[data-action="toggle-tilt"]').setAttribute("aria-pressed", String(state.camera === "overhead"));
    $("[data-camera-label]").textContent = t("world.camera." + state.camera);
  }
  function rebuild() {
    syncControls();
    renderWorld();
    defaultView();
  }

  // ---------- Navigation ----------
  const sameTrail = (a, b) => (!a && !b) || (!!a && !!b && a.id === b.id && a.step === b.step && a.completed === b.completed);
  const panelOpen = () => state.menuOpen || state.guideOpen || state.otherTrailsOpen;
  function closePanels() {
    state.menuOpen = false;
    state.guideOpen = false;
    state.otherTrailsOpen = false;
  }
  function focusHub(byPointer) {
    state.silentFocus = byPointer;
    $('.world-tile[data-role="focus"]').focus({ preventScroll: true });
    state.silentFocus = false;
  }
  const focusHeading = () => $("#reading-panel h2").focus({ preventScroll: true });
  function showText() {
    state.mobilePane = "text";
    syncControls();
    $("#reading-panel").scrollTop = 0;
    focusHeading();
  }
  // `origin` says where the move was made, so focus can stay close to it.
  function finishMove({ openText, origin, control, byPointer }) {
    // The board is already rebuilt, so a stage that is about to hide keeps a measured view.
    if (openText && isNarrow()) { showText(); return; }
    $("#reading-panel").scrollTop = 0;
    if (isNarrow() && state.mobilePane === "text") { focusHeading(); return; }
    if (origin === "folio") { focusHeading(); return; }
    const target = origin === "hud" && control ? $(control) : null;
    if (target && !target.disabled) target.focus({ preventScroll: true });
    else focusHub(byPointer);
  }
  function showFocus(id, trail) {
    if (id !== state.focusId) state.previousId = state.focusId;
    state.focusId = id;
    state.activeTrail = trail ? { ...trail } : null;
    closePanels();
    rebuild();
  }
  function navigate(id, { via, trail = null, origin = "tile", control = null, keepPane = false, byPointer = false } = {}) {
    if (!BY_ID.has(id)) return;
    if (id === state.focusId && (!trail || sameTrail(trail, state.activeTrail))) {
      if (panelOpen()) { closePanels(); renderHud(); }
      if (!keepPane && isNarrow()) showText();
      return;
    }
    const arrivedBy = via || relationBetween(state.focusId, id);
    // Unlike browser history, a new move keeps the later stops: it is inserted after the
    // current one, so Forward still reaches the stop visited before going Back.
    const next = state.history[state.historyIndex + 1];
    if (!next || next.focusId !== id || !sameTrail(next.trail, trail)) {
      state.history.splice(state.historyIndex + 1, 0, { focusId: id, trail: trail ? { ...trail } : null });
    }
    state.historyIndex += 1;
    if (state.path[state.path.length - 1].nodeId !== id) state.path = [...state.path, { nodeId: id, via: arrivedBy }].slice(-8);
    showFocus(id, trail);
    finishMove({ openText: !keepPane, origin, control, byPointer });
  }
  function goHistory(delta, byPointer) {
    const entry = state.history[state.historyIndex + delta];
    if (!entry) return;
    state.historyIndex += delta;
    showFocus(entry.focusId, entry.trail);
    finishMove({ openText: true, origin: "hud", control: `[data-action="${delta < 0 ? "back" : "forward"}"]`, byPointer });
  }

  // ---------- Trails and panels ----------
  function goToStop(id, step, control, byPointer) {
    const trail = trails().find((entry) => entry.id === id);
    if (!trail || !trail.stops[step - 1]) return;
    navigate(trail.stops[step - 1].nodeId, { via: "step", trail: { id, step, completed: false }, origin: "hud", control, keepPane: true, byPointer });
  }
  // Completing or leaving a trail changes the current stop rather than adding one.
  function setTrail(trail, control) {
    state.activeTrail = trail;
    state.history[state.historyIndex] = { focusId: state.focusId, trail: trail ? { ...trail } : null };
    closePanels();
    renderHud();
    $(control).focus({ preventScroll: true });
  }
  function nextStop(byPointer) {
    const { id, step } = state.activeTrail;
    if (step >= trails().find((entry) => entry.id === id).stops.length) setTrail({ id, step, completed: true }, '[data-action="explore-free"]');
    else goToStop(id, step + 1, '[data-action="trail-next"]', byPointer);
  }
  function togglePanel(name, trigger) {
    const open = !state[name];
    closePanels();
    state[name] = open;
    renderHud();
    $(open && name === "menuOpen" ? '[data-action="level-choice"]' : trigger).focus({ preventScroll: true });
  }
  function levelUp(byPointer) {
    const choices = levelChoices(state.focusId);
    if (choices.length === 1) navigate(choices[0].item.id, { origin: "hud", control: '[data-action="level-up"]', byPointer });
    else if (choices.length) togglePanel("menuOpen", '[data-action="level-up"]');
  }

  // ---------- Events ----------
  app.addEventListener("click", (event) => {
    const byPointer = event.detail > 0;
    if (panelOpen() && !event.target.closest("[data-popover], [data-popover-trigger]")) {
      closePanels();
      renderHud();
    }
    const tile = event.target.closest(".world-tile");
    if (tile) { navigate(tile.dataset.nodeId, { byPointer }); return; }
    const cite = event.target.closest(".cite");
    if (cite) { navigate(cite.dataset.citeTarget, { origin: "folio" }); return; }
    const entry = event.target.closest(".conn-entry");
    if (entry) { navigate(entry.dataset.nodeId, { origin: "folio" }); return; }
    const chip = event.target.closest(".path-chip");
    if (chip) { navigate(chip.dataset.nodeId, { origin: "hud", control: '.path-chip[aria-current="true"]', byPointer }); return; }
    const tab = event.target.closest("[data-pane]");
    if (tab) {
      state.mobilePane = tab.dataset.pane;
      syncControls();
      if (state.mobilePane === "world" && state.needsView) defaultView();
      return;
    }
    const control = event.target.closest("[data-action]");
    if (!control) return;
    const { action, part, depth, trailId, nodeId } = control.dataset;
    if (action === "back") goHistory(-1, byPointer);
    else if (action === "forward") goHistory(1, byPointer);
    else if (action === "level-up") levelUp(byPointer);
    else if (action === "level-choice") navigate(nodeId, { origin: "hud", control: '[data-action="level-up"]', byPointer });
    else if (action === "start-trail") goToStop(trailId, 1, '[data-action="trail-next"]', byPointer);
    else if (action === "trail-next") nextStop(byPointer);
    else if (action === "trail-prev") goToStop(state.activeTrail.id, state.activeTrail.step - 1, '[data-action="trail-prev"]', byPointer);
    else if (action === "explore-free") setTrail(null, '[data-action="start-trail"]');
    else if (action === "toggle-guide") togglePanel("guideOpen", '[data-action="toggle-guide"]');
    else if (action === "toggle-other-trails") togglePanel("otherTrailsOpen", '[data-action="toggle-other-trails"]');
    else if (action === "skip") {
      event.preventDefault();
      state.mobilePane = "text";
      syncControls();
      $("#reading-panel").focus();
    } else if (action === "toggle-part") {
      if (state.hiddenParts.has(part)) state.hiddenParts.delete(part); else state.hiddenParts.add(part);
      rebuild();
    } else if (action === "show-all-parts") {
      state.hiddenParts.clear();
      rebuild();
    } else if (action === "set-depth") {
      state.depth = Number(depth);
      rebuild();
    } else if (action === "toggle-tilt") {
      state.camera = state.camera === "tilted" ? "overhead" : "tilted";
      rebuild();
    } else if (action === "zoom-in") zoomCentre(1.22);
    else if (action === "zoom-out") zoomCentre(1 / 1.22);
    else if (action === "fit") fitView();
    else if (action === "reset") resetView();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panelOpen()) {
      event.preventDefault();
      const action = state.menuOpen ? "level-up" : state.guideOpen ? "toggle-guide" : "toggle-other-trails";
      closePanels();
      renderHud();
      $(`[data-action="${action}"]`).focus({ preventScroll: true });
      return;
    }
    if (!state.menuOpen || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const items = [...app.querySelectorAll('[data-action="level-choice"]')];
    const index = items.indexOf(document.activeElement);
    if (index === -1) return;
    event.preventDefault();
    const to = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[to].focus();
  });

  const tileOf = (node) => (node && node.closest ? node.closest(".world-tile") : null);
  app.addEventListener("pointerover", (event) => {
    const tile = tileOf(event.target);
    if (!tile) return;
    state.hoverKey = tile.dataset.instanceKey;
    updateTrace();
  });
  app.addEventListener("pointerout", (event) => {
    const tile = tileOf(event.target);
    if (!tile || tileOf(event.relatedTarget) === tile) return;
    state.hoverKey = null;
    updateTrace();
  });
  app.addEventListener("focusin", (event) => {
    const tile = tileOf(event.target);
    if (!tile || state.silentFocus) return;
    state.focusKey = tile.dataset.instanceKey;
    updateTrace();
    if (!tile.matches(":focus-visible")) return;
    // Bring a keyboard-focused stone that is off stage into view.
    const stage = stageEl().getBoundingClientRect();
    const box = tile.getBoundingClientRect();
    if (box.left < stage.left || box.right > stage.right || box.top < stage.top || box.bottom > stage.bottom) {
      state.view.x += stage.left + stage.width / 2 - (box.left + box.width / 2);
      state.view.y += stage.top + stage.height / 2 - (box.top + box.height / 2);
      applyView();
    }
  });
  app.addEventListener("focusout", (event) => {
    if (!tileOf(event.target)) return;
    state.focusKey = null;
    updateTrace();
  });

  function wireStage() {
    const stage = stageEl();
    const pointers = new Map();
    const pinch = () => {
      const [a, b] = [...pointers.values()];
      return { distance: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    };
    stage.addEventListener("pointerdown", (event) => {
      // HUD containers ignore the pointer, so anything inside the HUD is a panel.
      if (event.button !== 0 || event.target.closest("button, a, [data-world-hud]")) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("gw-stage--dragging");
    });
    stage.addEventListener("pointermove", (event) => {
      const last = pointers.get(event.pointerId);
      if (!last) return;
      const before = pointers.size === 2 ? pinch() : null;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (before) {
        const after = pinch();
        const rect = stage.getBoundingClientRect();
        state.view.x += after.x - before.x;
        state.view.y += after.y - before.y;
        zoomAt(after.x - rect.left, after.y - rect.top, before.distance ? after.distance / before.distance : 1);
      } else if (pointers.size === 1) {
        state.view.x += event.clientX - last.x;
        state.view.y += event.clientY - last.y;
        applyView();
      }
    });
    const end = (event) => {
      pointers.delete(event.pointerId);
      if (!pointers.size) stage.classList.remove("gw-stage--dragging");
    };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    stage.addEventListener("wheel", (event) => {
      if (event.target.closest("[data-world-hud]")) return; // let panels scroll
      event.preventDefault();
      const rect = stage.getBoundingClientRect();
      zoomAt(event.clientX - rect.left, event.clientY - rect.top, Math.exp(-event.deltaY * 0.0015));
    }, { passive: false });
  }

  let lastSize = sizeClass();
  window.addEventListener("resize", () => {
    const size = sizeClass();
    if (size === lastSize) return;
    lastSize = size;
    $("[data-world-ambient]").innerHTML = ambientHTML();
    rebuild();
  });

  // ---------- Start ----------
  document.documentElement.lang = state.lang;
  document.documentElement.dir = textDir();
  document.title = t("doc.title");
  app.innerHTML = shellHTML();
  wireStage();
  rebuild();
})();
