/* Interactive UI preview for Ethica — Draft 3: Field Journal Reader + Garden mode.
   Design prototype only; production implementation is separate. */
(() => {
  "use strict";
  const DATA = window.PREVIEW_DATA;
  const CORPUS = DATA.corpus;
  const NODES = CORPUS.nodes;
  const BY_ID = new Map(NODES.map((n) => [n.id, n]));
  const PART_ORDER = ["I", "II", "III", "IV", "V"];
  const PART_LETTER = { I: "א", II: "ב", III: "ג", IV: "ד", V: "ה" };
  const TYPE_ORDER = ["proposition", "definition", "axiom", "postulate", "lemma", "emotion"];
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

  const ICONS = {
    leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/></svg>`,
    arrowLeft: `<svg class="icon-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
    arrowRight: `<svg class="icon-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    arrowUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>`,
  };

  const EN = {
    "doc.title": "Ethica — Spinoza’s Ethics, connected",
    "brand.title": "Ethica",
    "brand.kicker": "Spinoza · 1677",
    "brand.subtitle": "Spinoza’s Ethics, connected",
    "language.group": "Language",
    "tabs.list": "Explorer panes",
    "tabs.graph": "Graph",
    "tabs.text": "Text",
    "filters.aria": "Part filters",
    "filters.label": "Show Parts",
    "filters.part": "Part {p}",
    "filters.all": "Show all Parts",
    "search.label": "Search the Ethics",
    "search.placeholder": "Search the Ethics",
    "search.prompt": "Search by reference, Part, type, or text.",
    "search.noResults": "No matching items",
    "search.results": "Search results",
    "mode.group": "View mode",
    "mode.reader": "Reader",
    "mode.garden": "Garden",
    "mode.garden.aria": "Garden learning game",
    "mode.switch.garden.aria": "Switch to Garden learning game",
    "mode.switch.reader.aria": "Switch to Reader view",
    "garden.badge": "The Spinoza Ethica learning game",
    "garden.entrance.kicker": "Garden entrance",
    "start.kicker": "Start here",
    "start.cta": "Start the trail",
    "start.cta.aria": "Start {title}",
    "start.other": "Other trails",
    "start.other.hide": "Hide other trails",
    "start.hint": "Pick a trail to begin, or click any card in the graph.",
    "guide.trigger": "How to move",
    "guide.title": "How to move",
    "guide.step1": "Start here: pick a guided trail, or search for a proposition or definition.",
    "guide.step2": "Click a card in the graph to move there. The graph recenters and the reading panel opens the text.",
    "guide.step3": "Hover a card to trace its links. A solid line is a proof; a dashed line is a sequence.",
    "guide.step4": "Move with Back, Level up, and Forward. Level up goes to a prerequisite the current item rests on, and Recent path shows where you have been.",
    "guide.step5": "On a phone, choosing an item opens the Text tab automatically; choose Graph to return to the graph.",
    "guide.garden.step": "In the Garden, follow the stems for proofs and the stepping stones for sequences. Your token shows where you are, and each trail becomes a path of stones.",
    "trail.progress": "Step {n} of {total}",
    "trail.complete": "Trail complete.",
    "trail.previous": "Previous",
    "trail.next": "Next",
    "trail.explore": "Explore freely",
    "garden.path.aria": "Trail stepping stones",
    "garden.stone.current": "Current stop",
    "garden.stone.done": "Visited",
    "garden.stone.upcoming": "Upcoming",
    "graph.depth": "Depth",
    "graph.depthN": "Depth {n}",
    "graph.zoomIn": "Zoom in",
    "graph.zoomOut": "Zoom out",
    "graph.fit": "Fit graph",
    "graph.reset": "Reset view",
    "graph.hint": "Drag the background to pan. Hover a card to trace its links. Pinch, use the wheel, or use the controls to zoom.",
    "garden.hint": "Follow the stems for proofs and the stepping stones for sequences. Hover a tile to light its path.",
    "graph.empty.up": "No prerequisites",
    "graph.empty.down": "No dependents yet",
    "graph.inFocus": "In focus",
    "graph.previous": "Previous",
    "garden.youAreHere": "You are here",
    "graph.role.up": "prerequisite",
    "graph.role.focus": "focused node",
    "graph.role.down": "dependent",
    "graph.role.previous": "previous stop",
    "legend.types": "Item types",
    "legend.edges": "Link types",
    "legend.proof": "Proof",
    "legend.sequence": "Sequence",
    "garden.legend.proof": "Proof stem",
    "garden.legend.sequence": "Sequence stones",
    "type.proposition": "Proposition",
    "type.definition": "Definition",
    "type.axiom": "Axiom",
    "type.postulate": "Postulate",
    "type.lemma": "Lemma",
    "type.emotion": "Emotion definition",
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
  };
  const HE = {
    "doc.title": "אתיקה — האתיקה של שפינוזה, מחוברת",
    "brand.title": "אתיקה",
    "brand.kicker": "שפינוזה · 1677",
    "brand.subtitle": "האתיקה של שפינוזה, מחוברת",
    "language.group": "שפה",
    "tabs.list": "חלוניות התצוגה",
    "tabs.graph": "גרף",
    "tabs.text": "טקסט",
    "filters.aria": "סינון לפי חלקים",
    "filters.label": "הצג חלקים",
    "filters.part": "חלק {p}",
    "filters.all": "הצג את כל החלקים",
    "search.label": "חיפוש באתיקה",
    "search.placeholder": "חפש באתיקה",
    "search.prompt": "חפש לפי הפניה, חלק, סוג או טקסט.",
    "search.noResults": "לא נמצאו פריטים מתאימים.",
    "search.results": "תוצאות החיפוש",
    "mode.group": "מצב תצוגה",
    "mode.reader": "קורא",
    "mode.garden": "גן",
    "mode.garden.aria": "משחק לימוד בגן",
    "mode.switch.garden.aria": "מעבר למשחק הלימוד בגן",
    "mode.switch.reader.aria": "מעבר לתצוגת הקורא",
    "garden.badge": "משחק הלימוד של אתיקת שפינוזה",
    "garden.entrance.kicker": "כניסה לגן",
    "start.kicker": "מתחילים כאן",
    "start.cta": "התחל במסלול",
    "start.cta.aria": "התחל את {title}",
    "start.other": "מסלולים אחרים",
    "start.other.hide": "הסתר מסלולים אחרים",
    "start.hint": "בחרו מסלול כדי להתחיל, או לחצו על כרטיס בגרף.",
    "guide.trigger": "איך זזים כאן?",
    "guide.title": "איך זזים כאן?",
    "guide.step1": "מתחילים כאן: בחרו מסלול מודרך, או חפשו טענה או הגדרה בחיפוש.",
    "guide.step2": "לחצו על כרטיס בגרף כדי לעבור אליו. הגרף מתמקד בו וחלונית הקריאה מציגה את הטקסט.",
    "guide.step3": "רחפו מעל כרטיס כדי לעקוב אחר הקישורים שלו. קו מלא הוא הוכחה, קו מקווקו הוא רצף.",
    "guide.step4": "ניווטו עם חזרה, עלה רמה וקדימה. עלה רמה עולה לפריט מוקדם שהפריט הנוכחי נשען עליו, והנתיב האחרון מציג את המסלול שעברתם.",
    "guide.step5": "בטלפון, בחירת פריט פותחת אוטומטית את לשונית הטקסט; בחרו גרף כדי לחזור אל הגרף.",
    "guide.garden.step": "בגן, עקבו אחר הגבעולים להוכחות ואחר אבני הדרך לרצף. האסימון מראה היכן אתם, וכל מסלול הופך לשביל של אבנים.",
    "trail.progress": "שלב {n} מתוך {total}",
    "trail.complete": "המסלול הושלם.",
    "trail.previous": "הקודם",
    "trail.next": "הבא",
    "trail.explore": "חקור בחופשיות",
    "garden.path.aria": "אבני הדרך של המסלול",
    "garden.stone.current": "התחנה הנוכחית",
    "garden.stone.done": "ביקרתם כאן",
    "garden.stone.upcoming": "בהמשך",
    "graph.depth": "עומק",
    "graph.depthN": "עומק {n}",
    "graph.zoomIn": "זום פנימה",
    "graph.zoomOut": "זום החוצה",
    "graph.fit": "התאם גרף",
    "graph.reset": "אפס תצוגה",
    "graph.hint": "גרור את הרקע להזזה. רחף מעל כרטיס כדי לעקוב אחר הקישורים שלו. צבוט, גלגל או השתמש בפקדים לזום.",
    "garden.hint": "עקבו אחר הגבעולים להוכחות ואחר אבני הדרך לרצף. רחפו מעל אריח כדי להאיר את השביל שלו.",
    "graph.empty.up": "אין פריטים מוקדמים",
    "graph.empty.down": "אין עדיין פריטים שתלויים בזה",
    "graph.inFocus": "במוקד",
    "graph.previous": "הקודם",
    "garden.youAreHere": "אתם כאן",
    "graph.role.up": "פריט מוקדם",
    "graph.role.focus": "הפריט במוקד",
    "graph.role.down": "פריט שתלוי בו",
    "graph.role.previous": "הפריט הקודם",
    "legend.types": "סוגי פריטים",
    "legend.edges": "סוגי קישורים",
    "legend.proof": "הוכחה",
    "legend.sequence": "רצף",
    "garden.legend.proof": "גבעול הוכחה",
    "garden.legend.sequence": "אבני רצף",
    "type.proposition": "טענה",
    "type.definition": "הגדרה",
    "type.axiom": "אקסיומה",
    "type.postulate": "פוסטולט",
    "type.lemma": "למה",
    "type.emotion": "הגדרת רגש",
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

  const params = new URLSearchParams(window.location.search);
  const initialLang = params.get("lang") === "he" ? "he" : "en";
  const defaultMode = document.body.dataset.defaultMode === "garden" ? "garden" : "reader";
  const initialMode = params.get("mode") === "garden" || params.get("mode") === "reader" ? params.get("mode") : defaultMode;
  const INITIAL_FOCUS = "I-P2"; // balanced, readable preview start

  const state = {
    lang: initialLang,
    mode: initialMode,
    focusId: INITIAL_FOCUS,
    depth: 1,
    hiddenParts: new Set(),
    activeTrail: null,
    trailCompleted: false,
    otherTrailsOpen: false,
    guideOpen: false,
    menuOpen: false,
    hoverKey: null,
    mobilePane: "graph",
    history: [{ focusId: INITIAL_FOCUS, activeTrail: null }],
    historyIndex: 0,
    path: [{ sequence: 0, nodeId: INITIAL_FOCUS, via: "start" }],
    query: "",
    searchOpen: false,
    searchIndex: 0,
    view: { k: 1, x: 0, y: 0 },
    layout: null,
    pendingFocus: null,
    drag: null,
    paused: false,
  };

  // ---------- Generic helpers ----------
  const app = document.getElementById("app");
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  function t(key, vars = {}) {
    const template = (COPY[state.lang] && COPY[state.lang][key]) ?? EN[key] ?? key;
    return template.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? ""));
  }
  const COPY = { en: EN, he: HE };
  const isMobile = () => window.innerWidth < 1024;
  const isRtl = () => state.lang === "he";
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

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
    if (node.id === "III-E-GENERAL") return null;
    const m = /([IVXLCDM]+|\d+)\s*$/.exec(node.printedLabel || "");
    if (!m) return null;
    return /^\d+$/.test(m[1]) ? Number(m[1]) : romanToInt(m[1]);
  }
  function typeLabel(type, lang = state.lang) {
    return t("type." + type);
  }
  function partTitle(part, lang = state.lang) {
    return (lang === "he" ? PART_HE : PART_EN)[part] || "";
  }
  function groupLabel(group, lang = state.lang) {
    if (!group) return "";
    return lang === "he" ? (GROUP_HE[group] || group) : group;
  }
  function needsGroupQualifier(node) {
    if (node.type === "axiom" && node.part === "II" && node.group && node.group !== "opening axioms") return true;
    return node.type === "definition" && node.printedLabel === "Definition" && !!node.group;
  }
  function formatPrintedLabel(node, lang = state.lang) {
    if (node.id === "III-E-GENERAL") return lang === "he" ? "הגדרה כללית של הרגשות" : "General Definition of the Emotions";
    const qualifier = needsGroupQualifier(node) ? ` (${groupLabel(node.group, lang)})` : "";
    if (lang === "en") return `${node.printedLabel}${qualifier}`;
    const num = printedNumber(node);
    return `${typeLabel(node.type, "he")}${num !== null ? ` ${num}` : ""}${qualifier}`;
  }
  function formatRef(node, lang = state.lang) {
    if (!node) return "";
    if (lang === "en") return node.ref;
    return `${PART_LETTER[node.part]}׳ · ${formatPrintedLabel(node, "he")}`;
  }
  function formatHeading(node, lang = state.lang) {
    if (!node) return "";
    if (lang === "en") return `Part ${node.part} ${formatPrintedLabel(node, "en")}`;
    return `חלק ${PART_LETTER[node.part]}׳ · ${formatPrintedLabel(node, "he")}`;
  }
  function formatSectionLabel(kind, fallback) {
    const key = "section." + kind;
    return (COPY[state.lang] && COPY[state.lang][key]) || fallback || kind;
  }
  function evidenceLabel(kind) {
    const key = "evidence." + String(kind).toLowerCase();
    return (COPY[state.lang] && COPY[state.lang][key]) || kind;
  }
  function shortText(text, limit = 58) {
    const flat = String(text || "").replace(/\s+/g, " ").trim();
    if (flat.length <= limit) return flat;
    const cut = flat.slice(0, limit - 1);
    const boundary = cut.lastIndexOf(" ");
    return `${(boundary >= 28 ? cut.slice(0, boundary) : cut).trimEnd()}…`;
  }
  function compareNodes(a, b) {
    return PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part) || a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);
  }
  function localizedTrails() {
    return state.lang === "he" ? DATA.heTrails : DATA.trails;
  }
  function trailById(id, lang = state.lang) {
    return (lang === "he" ? DATA.heTrails : DATA.trails).find((trail) => trail.id === id);
  }
  function relationBetween(fromId, toId) {
    if (fromId === toId) return "jump";
    const touching = [...(INCOMING.get(fromId) || []), ...(OUTGOING.get(fromId) || [])]
      .filter((edge) => edge.source === toId || edge.target === toId);
    if (touching.some((edge) => edge.kind === "proof")) return "proof";
    if (touching.some((edge) => edge.kind === "sequence")) return "sequence";
    const mention = [...(MENTIONS_IN.get(fromId) || []), ...(MENTIONS_OUT.get(fromId) || [])]
      .some((m) => (m.from === fromId && m.to === toId) || (m.from === toId && m.to === fromId));
    return mention ? "note" : "jump";
  }

  // ---------- Graph layout ----------
  function buildNeighborhood() {
    const focus = BY_ID.get(state.focusId);
    const depth = state.depth;
    const dir = isRtl() ? -1 : 1;
    const columns = new Map([[0, [{ item: focus, role: "focus", col: 0 }]]]);
    const bfs = (adj, pick) => {
      const dist = new Map([[state.focusId, 0]]);
      let frontier = [state.focusId];
      for (let d = 1; d <= depth; d++) {
        const next = [];
        for (const id of frontier) {
          for (const edge of adj.get(id) || []) {
            const nb = edge[pick];
            if (dist.has(nb)) continue;
            const n = BY_ID.get(nb);
            if (!n || (state.hiddenParts.has(n.part) && nb !== state.focusId)) continue;
            dist.set(nb, d);
            next.push(nb);
          }
        }
        frontier = next;
      }
      dist.delete(state.focusId);
      return dist;
    };
    for (const [id, d] of bfs(INCOMING, "source")) {
      const col = -d;
      if (!columns.has(col)) columns.set(col, []);
      columns.get(col).push({ item: BY_ID.get(id), role: "up", col });
    }
    for (const [id, d] of bfs(OUTGOING, "target")) {
      const col = d;
      if (!columns.has(col)) columns.set(col, []);
      columns.get(col).push({ item: BY_ID.get(id), role: "down", col });
    }
    const garden = state.mode === "garden";
    const W = garden ? 196 : 192;
    const H = garden ? 80 : 76;
    const COL = garden ? 300 : 320;
    const ROW = garden ? 92 : 98;
    const instances = [];
    const byKey = new Map();
    for (let col = -depth; col <= depth; col++) {
      const items = columns.get(col) || [];
      items.sort((a, b) => compareNodes(a.item, b.item));
      items.forEach((entry, row) => {
        const mid = (items.length - 1) / 2;
        let x = col * COL * dir;
        let y = (row - mid) * ROW;
        if (garden && col !== 0) {
          const fan = (row - mid) * 8;
          x += -Math.sign(col) * dir * fan;
          y += -Math.sign(col) * (Math.abs(col) - 1) * 28;
        }
        const key = `${entry.role}:${entry.item.id}`;
        const box = { key, item: entry.item, role: entry.role, col, column: col, x: x - W / 2, y: y - H / 2, width: W, height: H };
        instances.push(box);
        byKey.set(key, box);
      });
    }
    const focusKey = `focus:${state.focusId}`;
    const edges = [];
    const edgeKeys = new Set();
    for (const from of instances) {
      for (const edge of OUTGOING.get(from.item.id) || []) {
        let targetKey = null;
        if (edge.target === state.focusId) {
          if (from.role === "up") targetKey = focusKey;
        } else if (from.role === "focus") {
          targetKey = `down:${edge.target}`;
        } else {
          targetKey = `${from.role}:${edge.target}`;
        }
        const to = byKey.get(targetKey);
        if (to) {
          const key = `${from.key}>${to.key}:${edge.kind}`;
          if (!edgeKeys.has(key)) {
            edgeKeys.add(key);
            edges.push({ key, from, to, kind: edge.kind });
          }
        }
      }
    }
    const emptySides = [];
    const hasUp = instances.some((n) => n.col < 0);
    const hasDown = instances.some((n) => n.col > 0);
    if (!hasUp) emptySides.push({ role: "up", x: -COL * dir - W / 2, y: -H / 2, width: W, height: H });
    if (!hasDown) emptySides.push({ role: "down", x: COL * dir - W / 2, y: -H / 2, width: W, height: H });
    const boxes = [...instances, ...emptySides];
    const bounds = {
      left: Math.min(...boxes.map((b) => b.x)),
      top: Math.min(...boxes.map((b) => b.y)),
      right: Math.max(...boxes.map((b) => b.x + b.width)),
      bottom: Math.max(...boxes.map((b) => b.y + b.height)),
    };
    return { instances, edges, emptySides, bounds, focusKey, dir, W, H, COL, ROW, depth };
  }

  function edgeGeometry(edge, layout) {
    const { from, to, kind } = edge;
    const off = kind === "proof" ? -5 : 5;
    const y1 = from.y + from.height / 2 + off;
    const y2 = to.y + to.height / 2 + off;
    if (from.column === to.column) {
      const outerSign = Math.sign(from.column || 1) * layout.dir;
      const x = outerSign > 0 ? from.x + from.width : from.x;
      const bend = x + outerSign * (kind === "proof" ? 26 : 36);
      return { d: `M ${x} ${y1} C ${bend} ${y1}, ${bend} ${y2}, ${x} ${y2}`, x1: x, y1, c1x: bend, c1y: y1, c2x: bend, c2y: y2, x2: x, y2 };
    }
    const forward = from.x + from.width / 2 < to.x + to.width / 2;
    const x1 = forward ? from.x + from.width : from.x;
    const x2 = forward ? to.x : to.x + to.width;
    const middle = (x1 + x2) / 2;
    return { d: `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`, x1, y1, c1x: middle, c1y: y1, c2x: middle, c2y: y2, x2, y2 };
  }
  function bezierPoint(g, t) {
    const u = 1 - t;
    const x = u * u * u * g.x1 + 3 * u * u * t * g.c1x + 3 * u * t * t * g.c2x + t * t * t * g.x2;
    const y = u * u * u * g.y1 + 3 * u * u * t * g.c1y + 3 * u * t * t * g.c2y + t * t * t * g.y2;
    return { x, y };
  }

  // ---------- Natural world markup ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function motes(kind) {
    const r = rng(kind === "garden" ? 2718 : 1618);
    const counts = kind === "garden" ? { pollen: 10, leaf: 6, firefly: 5 } : { pollen: 7, leaf: 2, firefly: 0 };
    let html = "";
    const add = (cls, count, minDur, maxDur) => {
      for (let i = 0; i < count; i++) {
        const left = (r() * 92 + 3).toFixed(1);
        const top = (r() * (cls === "leaf" ? 20 : 72) + (cls === "leaf" ? -8 : 8)).toFixed(1);
        const dur = (minDur + r() * (maxDur - minDur)).toFixed(1);
        const delay = (-r() * dur).toFixed(1);
        const scale = (0.7 + r() * 0.8).toFixed(2);
        html += `<span class="mote mote--${cls}" style="left:${left}%;top:${top}%;animation-duration:${dur}s;animation-delay:${delay}s;transform:scale(${scale})"></span>`;
      }
    };
    add("pollen", counts.pollen, 14, 26);
    add("leaf", counts.leaf, 17, 29);
    add("firefly", counts.firefly, 7, 13);
    return html;
  }
  function worldHTML() {
    if (state.mode === "garden") {
      return `<div class="world world--garden" aria-hidden="true">
        <div class="world__glow" style="background:radial-gradient(circle at 83% 6%,rgba(255,241,194,.96) 0%,rgba(255,236,186,.42) 9%,transparent 25%),radial-gradient(ellipse at 12% 94%,rgba(133,169,108,.38),transparent 46%),linear-gradient(180deg,#d8e7f0 0%,#e6eddf 40%,#dce7cc 68%,#cbdbb6 100%)"></div>
        <svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" focusable="false">
          <circle cx="830" cy="54" r="34" fill="#fff3c7" opacity=".82"/><circle cx="830" cy="54" r="58" fill="#ffeab0" opacity=".25"/>
          <path d="M0 330 C 110 286 210 300 330 274 C 470 244 560 262 690 236 C 810 212 900 232 1000 198 L1000 560 L0 560Z" fill="#9fba97" opacity=".42"/>
          <path d="M0 384 C 130 344 250 362 390 334 C 540 304 660 326 800 294 C 900 272 960 284 1000 270 L1000 560 L0 560Z" fill="#83a47f" opacity=".46"/>
          <path d="M0 446 C 150 408 280 436 430 410 C 590 382 720 408 880 374 C 930 364 970 368 1000 356 L1000 560 L0 560Z" fill="#6c906d" opacity=".48"/>
          <g fill="none" stroke="#587b62" stroke-opacity=".3" stroke-width="1.2">
            <path d="M0 342 C 120 300 220 316 340 288 C 480 256 574 274 700 248 C 820 224 912 242 1000 210"/>
            <path d="M0 400 C 136 362 256 378 396 350 C 546 320 668 342 806 310 C 904 288 964 298 1000 284"/>
            <path d="M0 462 C 154 426 288 452 438 426 C 596 398 726 424 884 390 C 936 378 972 382 1000 370"/>
          </g>
          <path d="M 320 560 C 330 512 410 492 470 486 C 560 476 620 492 704 464 C 770 442 822 442 892 414 C 932 398 962 392 1000 382" fill="none" stroke="#c9e2df" stroke-opacity=".48" stroke-width="24" stroke-linecap="round"/>
          <path d="M 320 560 C 330 512 410 492 470 486 C 560 476 620 492 704 464 C 770 442 822 442 892 414 C 932 398 962 392 1000 382" fill="none" stroke="#7ba8ac" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="9 16"/>
          <g fill="#86a874" opacity=".7">
            <ellipse cx="48" cy="524" rx="70" ry="26"/><ellipse cx="130" cy="540" rx="55" ry="20"/><ellipse cx="930" cy="500" rx="88" ry="34"/><ellipse cx="840" cy="536" rx="64" ry="26"/><ellipse cx="340" cy="538" rx="56" ry="23"/>
          </g>
          <g stroke="#4e765a" fill="none" stroke-width="1.6" stroke-linecap="round" opacity=".5">
            <path d="M92 560 C 76 492 92 442 74 384"/><path d="M118 560 C 136 498 122 456 150 410"/><path d="M158 560 C 148 502 172 470 166 428"/><path d="M206 560 C 196 514 212 492 226 468"/><path d="M856 560 C 846 506 862 474 852 432"/><path d="M914 560 C 930 512 916 482 940 446"/>
          </g>
        </svg>
        <div class="garden-ground"></div><div class="garden-water"></div>
        <svg class="garden-tree" viewBox="0 0 220 430" aria-hidden="true" focusable="false">
          <path d="M132 430 C 128 356 136 290 128 224 C 123 178 130 132 122 82" fill="none" stroke="#5b4a33" stroke-width="11" stroke-linecap="round"/>
          <path d="M128 264 C 110 226 86 204 62 178 M129 222 C 148 190 174 172 196 142 M124 166 C 108 140 96 118 86 92 M128 128 C 142 106 154 88 164 64" fill="none" stroke="#5b4a33" stroke-width="5.5" stroke-linecap="round"/>
          <g fill="#5f8657" opacity=".78"><ellipse cx="68" cy="152" rx="46" ry="25" transform="rotate(-24 68 152)"/><ellipse cx="182" cy="110" rx="50" ry="27" transform="rotate(20 182 110)"/><ellipse cx="88" cy="78" rx="43" ry="24" transform="rotate(-30 88 78)"/><ellipse cx="142" cy="54" rx="44" ry="23" transform="rotate(10 142 54)"/><ellipse cx="122" cy="112" rx="52" ry="28"/></g>
          <g fill="#86a873" opacity=".6"><ellipse cx="52" cy="172" rx="30" ry="14" transform="rotate(-25 52 172)"/><ellipse cx="194" cy="132" rx="32" ry="15" transform="rotate(25 194 132)"/><ellipse cx="152" cy="68" rx="28" ry="13"/></g>
        </svg>
        <svg class="garden-reeds" viewBox="0 0 250 280" aria-hidden="true" focusable="false">
          <g fill="none" stroke-linecap="round">
            <path d="M30 280 C 35 226 24 178 42 124" stroke="#5e825b" stroke-width="3"/><path d="M56 280 C 66 226 52 188 72 142" stroke="#729067" stroke-width="2.4"/><path d="M84 280 C 78 236 96 198 88 156" stroke="#5e825b" stroke-width="2.6"/><path d="M124 280 C 116 238 132 206 128 172" stroke="#729067" stroke-width="2.2"/><path d="M166 280 C 176 242 162 214 188 180" stroke="#5e825b" stroke-width="2.4"/>
            <path d="M200 280 C 192 248 212 228 226 204" stroke="#729067" stroke-width="2"/>
            <path d="M40 176 C 64 164 76 150 92 132" stroke="#5e825b" stroke-width="2"/><path d="M70 206 C 48 192 42 178 32 158" stroke="#729067" stroke-width="2"/>
          </g>
          <g fill="#8b6c3b" opacity=".76"><ellipse cx="42" cy="122" rx="4.6" ry="11"/><ellipse cx="72" cy="140" rx="4" ry="9"/><ellipse cx="88" cy="154" rx="4.2" ry="10"/><ellipse cx="128" cy="170" rx="3.8" ry="9"/><ellipse cx="188" cy="178" rx="4.2" ry="10"/></g>
        </svg>
        ${motes("garden")}
      </div>`;
    }
    return `<div class="world world--reader" aria-hidden="true">
      <div class="world__glow" style="background:radial-gradient(ellipse at 82% 8%,rgba(255,247,222,.92),transparent 38%),radial-gradient(ellipse at 8% 94%,rgba(151,168,130,.26),transparent 42%),linear-gradient(180deg,#fbf8ef 0%,#f6efdf 56%,#ece3d1 100%)"></div>
      <svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" focusable="false">
        <path d="M0 424 C 110 388 210 404 330 378 C 450 352 524 368 644 346 C 764 324 864 340 1000 300 L1000 560 L0 560Z" fill="#c6d1b6" opacity=".32"/>
        <path d="M0 466 C 140 432 250 458 400 434 C 560 408 660 426 820 398 C 900 384 960 390 1000 378 L1000 560 L0 560Z" fill="#afc09f" opacity=".3"/>
        <g fill="none" stroke="#829777" stroke-opacity=".28" stroke-width="1.15">
          <path d="M0 430 C 112 394 214 410 334 384 C 454 358 526 374 646 352 C 766 330 866 346 1000 306"/>
          <path d="M0 472 C 142 438 252 464 402 440 C 562 414 662 432 822 404 C 902 390 962 396 1000 384"/>
        </g>
        <path d="M -20 512 C 180 472 330 500 500 476 C 680 452 820 472 1020 438" fill="none" stroke="#9dbec0" stroke-opacity=".3" stroke-width="10" stroke-linecap="round"/>
        <g fill="#9bb38c" opacity=".26"><ellipse cx="930" cy="116" rx="58" ry="18" transform="rotate(-10 930 116)"/><ellipse cx="874" cy="142" rx="42" ry="13" transform="rotate(-8 874 142)"/><ellipse cx="964" cy="164" rx="40" ry="12" transform="rotate(-6 964 164)"/><ellipse cx="890" cy="190" rx="34" ry="11"/></g>
        <path d="M930 230 C 928 204 936 184 930 162" fill="none" stroke="#8b7558" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>
        <g stroke="#8b9b7d" stroke-opacity=".34" fill="none" stroke-width="1.3" stroke-linecap="round">
          <path d="M46 560 C 52 504 44 466 62 426"/><path d="M56 510 C 74 490 84 478 96 462"/><path d="M50 484 C 36 470 28 456 22 438"/><path d="M76 560 C 82 520 76 496 92 470"/>
        </g>
        <g fill="#93a985" opacity=".28"><ellipse cx="36" cy="534" rx="58" ry="20"/><ellipse cx="946" cy="518" rx="72" ry="26"/></g>
      </svg>
      ${motes("reader")}
    </div>`;
  }

  // ---------- Graph rendering ----------
  const NODE_GEOMETRY_UNUSED = 0;
  function markerDefs() {
    return `<defs>
      <marker id="arrow-reader" viewBox="0 0 10 10" refX="8.2" refY="5" markerWidth="6.4" markerHeight="6.4" orient="auto-start-reverse"><path d="M 0 0 L 9 5 L 0 10 Z" fill="#7a6d5c"/></marker>
      <marker id="arrow-garden" viewBox="0 0 12 12" refX="9.6" refY="6" markerWidth="7.6" markerHeight="7.6" orient="auto-start-reverse"><path d="M 0.5 1.2 C 3.4 2 6.2 4.1 11 6 C 6.2 7.9 3.4 10 0.5 10.8 C 2.1 7.8 2.1 4.2 0.5 1.2 Z" fill="#62815d"/></marker>
    </defs>`;
  }
  function emptySideHTML(empty) {
    return `<p class="graph-empty" style="left:${empty.x}px;top:${empty.y}px;width:${empty.width}px;height:${empty.height}px">${esc(empty.role === "up" ? t("graph.empty.up") : t("graph.empty.down"))}</p>`;
  }
  function tileHTML(inst, previousId) {
    const { item, role, key } = inst;
    const selected = role === "focus";
    const previous = !selected && previousId === item.id;
    const type = item.type;
    const ref = formatRef(item, state.lang);
    const right = selected ? t("graph.inFocus") : previous ? t("graph.previous") : typeLabel(type);
    const roleKey = selected ? "graph.role.focus" : previous ? "graph.role.previous" : role === "up" ? "graph.role.up" : "graph.role.down";
    const aria = `${formatHeading(item, state.lang)}, ${t(roleKey)}`;
    return `<button type="button" class="tile${selected ? " tile--selected" : ""}${previous ? " tile--previous" : ""}" style="left:${inst.x}px;top:${inst.y}px;width:${inst.width}px;height:${inst.height}px" data-node-id="${esc(item.id)}" data-instance-key="${esc(key)}" data-role="${role}" data-type="${type}" data-part="${item.part}" data-selected="${selected}"${previous ? ' data-previous="true"' : ""} aria-label="${esc(aria)}" aria-current="${selected ? "true" : "false"}">
      <span class="tile__token">${ICONS.leaf}<span>${esc(t("garden.youAreHere"))}</span></span>
      <span class="tile__top"><span class="tile__ref"><i class="type-dot" data-type="${type}"></i>${esc(ref)}</span><span class="${selected || previous ? "tile__status" : "tile__type"}"${!selected && !previous ? ` data-type="${type}"` : ""}>${esc(right)}</span></span>
      <span class="tile__preview" lang="en" dir="ltr">${esc(item.statement)}</span>
    </button>`;
  }
  function edgesHTML(layout) {
    const garden = state.mode === "garden";
    const marker = garden ? "arrow-garden" : "arrow-reader";
    return layout.edges.map((edge) => {
      const g = edgeGeometry(edge, layout);
      const stones = garden && edge.kind === "sequence"
        ? [0.34, 0.5, 0.66].map((tt) => {
            const p = bezierPoint(g, tt);
            return `<circle class="edge-stone" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.3"/>`;
          }).join("")
        : "";
      return `<g class="edge-group" data-edge-key="${esc(edge.key)}" data-from-key="${esc(edge.from.key)}" data-to-key="${esc(edge.to.key)}" data-kind="${edge.kind}"><path class="edge edge--${edge.kind}" d="${g.d}" marker-end="url(#${marker})"/>${stones}</g>`;
    }).join("");
  }
  function legendHTML() {
    const garden = state.mode === "garden";
    return `<div class="board-legend" aria-label="${esc(t("legend.types"))} / ${esc(t("legend.edges"))}">
      <div class="legend-group"><span class="legend-title">${esc(t("legend.types"))}</span>${TYPE_ORDER.map((type) => `<span class="legend-item"><i class="type-dot" data-type="${type}"></i>${esc(t("type." + type))}</span>`).join("")}</div>
      <div class="legend-group"><span class="legend-title">${esc(t("legend.edges"))}</span>${garden
        ? `<span class="legend-item"><span class="legend-stem" aria-hidden="true"></span>${esc(t("garden.legend.proof"))}</span><span class="legend-item"><span class="legend-stones" aria-hidden="true"><i></i><i></i><i></i></span>${esc(t("garden.legend.sequence"))}</span>`
        : `<span class="legend-item"><span class="legend-line" aria-hidden="true"></span>${esc(t("legend.proof"))}</span><span class="legend-item"><span class="legend-line legend-line--sequence" aria-hidden="true"></span>${esc(t("legend.sequence"))}</span>`}</div>
    </div>`;
  }
  function graphViewportHTML(layout) {
    const previousId = state.path.length > 1 && state.path[state.path.length - 1].nodeId === state.focusId
      ? state.path[state.path.length - 2].nodeId
      : null;
    const tiles = layout.instances.map((inst) => tileHTML(inst, previousId)).join("");
    const empties = layout.emptySides.map(emptySideHTML).join("");
    return `<div class="graph-viewport" id="graph-viewport" data-focus="${esc(state.focusId)}">
      ${worldHTML()}
      ${legendHTML()}
      <div class="graph-layer" id="graph-layer">
        <svg class="graph-edges" width="1" height="1" aria-hidden="true" focusable="false">${markerDefs()}${edgesHTML(layout)}</svg>
        ${empties}
        ${tiles}
      </div>
    </div>`;
  }

  // ---------- Reading panel ----------
  function sourceHTML(item) {
    const sections = item.sections || [];
    const parts = [];
    for (let index = 0; index < sections.length; index++) {
      const section = sections[index];
      const label = formatSectionLabel(section.kind, section.label);
      const body = (section.segments || []).map((seg) => {
        if (typeof seg === "string") return esc(seg);
        const target = BY_ID.get(seg.target);
        if (!target) return esc(seg.text);
        return `<button type="button" class="cite" data-cite-target="${esc(target.id)}" aria-label="${esc(seg.text)} — ${esc(formatHeading(target, state.lang))}">${esc(seg.text)}</button>`;
      }).join("");
      parts.push(`<section class="source-section" data-section-kind="${esc(section.kind)}">${label ? `<h3>${esc(label)}</h3>` : ""}<p class="source-body${index === 0 && section.kind === "statement" ? " source-body--statement" : ""}" lang="en" dir="ltr">${body}</p></section>`);
    }
    if (item.footnotes && item.footnotes.length) {
      const notes = item.footnotes.map((note) => `<p class="source-body footnote" lang="en" dir="ltr"><sup>[${esc(note.marker)}]</sup> ${(note.segments || []).map((seg) => typeof seg === "string" ? esc(seg) : esc(seg.text)).join("")}</p>`).join("");
      parts.push(`<section class="source-section footnotes"><h3>${esc(t("section.footnotes"))}</h3>${notes}</section>`);
    }
    return parts.join("");
  }
  function mentionsFor(focusId) {
    const list = [];
    const seen = new Set();
    for (const mention of MENTIONS_OUT.get(focusId) || []) {
      const key = `${mention.to}:outgoing`;
      if (seen.has(key) || !BY_ID.has(mention.to)) continue;
      seen.add(key);
      list.push({ item: BY_ID.get(mention.to), direction: "outgoing", evidence: [...new Set(mention.evidence || [])] });
    }
    for (const mention of MENTIONS_IN.get(focusId) || []) {
      const key = `${mention.from}:incoming`;
      if (seen.has(key) || !BY_ID.has(mention.from)) continue;
      seen.add(key);
      list.push({ item: BY_ID.get(mention.from), direction: "incoming", evidence: [...new Set(mention.evidence || [])] });
    }
    return list.sort((a, b) => compareNodes(a.item, b.item));
  }
  function connectionEntryHTML({ item, kind, direction, evidence }) {
    const kindLabel = kind === "mention"
      ? `${t("connection.kind.mention")} · ${t(direction === "incoming" ? "connection.mention.incoming" : "connection.mention.outgoing")}`
      : t(kind === "proof" ? "connection.kind.proof" : "connection.kind.sequence");
    const hidden = state.hiddenParts.has(item.part);
    return `<li><button type="button" class="conn-entry" data-node-id="${esc(item.id)}">
      <span class="conn-ref"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item, state.lang))}</span>
      <span class="conn-label">${esc(formatPrintedLabel(item, state.lang))}</span>
      ${hidden ? `<span class="conn-filtered">${esc(t("connection.filtered"))}</span>` : ""}
      <span class="conn-kind">${esc(kindLabel)}</span>
      ${evidence && evidence.length ? `<span class="conn-evidence">${esc(evidence.map(evidenceLabel).join(", "))}</span>` : ""}
    </button></li>`;
  }
  function connectionGroupsHTML(focusId) {
    const depends = (INCOMING.get(focusId) || []).map((e) => ({ item: BY_ID.get(e.source), kind: e.kind, evidence: e.evidence || [] }))
      .filter((x) => x.item).sort((a, b) => compareNodes(a.item, b.item) || a.kind.localeCompare(b.kind));
    const leads = (OUTGOING.get(focusId) || []).map((e) => ({ item: BY_ID.get(e.target), kind: e.kind, evidence: e.evidence || [] }))
      .filter((x) => x.item).sort((a, b) => compareNodes(a.item, b.item) || a.kind.localeCompare(b.kind));
    const mentions = mentionsFor(focusId).map((m) => ({ ...m, kind: "mention" }));
    const groups = [
      { key: "dependsOn", title: t("connections.dependsOn"), empty: t("connections.dependsOn.empty"), entries: depends },
      { key: "leadsTo", title: t("connections.leadsTo"), empty: t("connections.leadsTo.empty"), entries: leads },
      { key: "mentioned", title: t("connections.mentioned"), empty: t("connections.mentioned.empty"), entries: mentions },
    ];
    return groups.map((group) => `<section class="conn-group" aria-label="${esc(group.title)}"><h3>${esc(group.title)} <span class="conn-count">(${group.entries.length})</span></h3>${group.entries.length ? `<ul class="conn-list">${group.entries.map(connectionEntryHTML).join("")}</ul>` : `<p class="conn-empty">${esc(group.empty)}</p>`}</section>`).join("");
  }
  function readingPanelHTML(item) {
    return `<aside class="reading-pane" id="reading-panel" aria-label="${esc(state.lang === "he" ? "חלונית הקריאה" : "Reading panel")}">
      <header class="reading-head">
        <p class="reading-meta"><span class="reading-ref" data-part="${item.part}"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item, state.lang))}</span><span class="reading-type" data-type="${item.type}"><i class="type-dot" data-type="${item.type}"></i>${esc(typeLabel(item.type))}</span></p>
        <h2>${esc(formatHeading(item, state.lang))}</h2>
        <p class="reading-part">${esc(partTitle(item.part, state.lang))}</p>
      </header>
      <p class="source-notice">${ICONS.info}<span>${esc(t("reading.source.notice"))}</span></p>
      ${sourceHTML(item)}
      <div class="reading-connections">${connectionGroupsHTML(item.id)}</div>
    </aside>`;
  }

  // ---------- Orientation (Start here, Trail, How to move) ----------
  function guideHTML() {
    const steps = ["guide.step1", "guide.step2", "guide.step3", "guide.step4", "guide.step5"];
    if (state.mode === "garden") steps.push("guide.garden.step");
    return `<div class="guide-row">
      <button type="button" class="guide-trigger" data-action="toggle-guide" aria-expanded="${state.guideOpen}" aria-controls="guide-region">${ICONS.compass}<span>${esc(t("guide.trigger"))}</span></button>
      ${state.guideOpen ? `<section class="guide-panel" id="guide-region" aria-label="${esc(t("guide.title"))}"><h3>${esc(t("guide.title"))}</h3><ol>${steps.map((key) => `<li>${esc(t(key))}</li>`).join("")}</ol></section>` : ""}
    </div>`;
  }
  function orientationHTML() {
    const trails = localizedTrails();
    if (!trails.length) return guideHTML();
    const featured = trails[0];
    const others = trails.slice(1);
    if (!state.activeTrail) {
      return `<div class="orientation">
        <div class="start-card">
          <div class="start-card__copy">
            <span class="start-card__kicker">${ICONS.leaf}<span>${esc(t(state.mode === "garden" ? "garden.entrance.kicker" : "start.kicker"))}</span></span>
            <span class="start-card__title"><strong>${esc(featured.title)}</strong><span class="start-card__purpose">${esc(featured.purpose)}</span></span>
            <p class="start-card__hint">${esc(t("start.hint"))}</p>
          </div>
          <div class="start-card__actions">
            <button type="button" class="btn btn--primary" data-action="start-trail" data-trail-id="${esc(featured.id)}" aria-label="${esc(t("start.cta.aria", { title: featured.title }))}">${ICONS.leaf}<span>${esc(t("start.cta"))}</span></button>
            ${others.length ? `<button type="button" class="btn btn--garden" data-action="toggle-other-trails" aria-expanded="${state.otherTrailsOpen}">${ICONS.compass}<span>${esc(t(state.otherTrailsOpen ? "start.other.hide" : "start.other"))}</span></button>` : ""}
          </div>
        </div>
        ${state.otherTrailsOpen && others.length ? `<ul class="other-trails">${others.map((trail) => `<li><button type="button" data-action="start-trail" data-trail-id="${esc(trail.id)}"><strong>${esc(trail.title)}</strong><span>${esc(trail.purpose)}</span></button></li>`).join("")}</ul>` : ""}
        ${guideHTML()}
      </div>`;
    }
    const trail = trailById(state.activeTrail.id) || trails[0];
    const lastIndex = trail.stops.length - 1;
    const index = clamp(state.activeTrail.step - 1, 0, lastIndex);
    const stop = trail.stops[index];
    const completed = !!state.activeTrail.completed;
    const stones = state.mode === "garden"
      ? `<ol class="trail-stones" aria-label="${esc(t("garden.path.aria"))}">${trail.stops.map((s, i) => {
          const stoneState = completed || i < index ? "done" : i === index ? "current" : "upcoming";
          return `<li class="trail-stone" data-state="${stoneState}" aria-label="${esc(t("garden.stone." + stoneState))}"><span class="trail-stone__dot">${i + 1}</span>${stoneState === "current" ? `<span class="trail-stone__label">${esc(t("garden.stone.current"))}</span>` : ""}</li>`;
        }).join("")}</ol>`
      : "";
    return `<div class="orientation">
      <div class="trail-card">
        <div class="trail-card__copy">
          <div class="trail-card__head"><strong>${esc(trail.title)}</strong><span class="trail-progress">${esc(t("trail.progress", { n: index + 1, total: trail.stops.length }))}</span></div>
          <p class="trail-prompt">${esc(completed ? t("trail.complete") : stop.prompt)}</p>
          ${stones}
        </div>
        <div class="trail-actions">
          ${completed
            ? `<button type="button" class="btn btn--primary" data-action="explore-free">${ICONS.leaf}<span>${esc(t("trail.explore"))}</span></button>`
            : `<button type="button" class="btn" data-action="trail-prev" ${index === 0 ? "disabled" : ""}>${esc(t("trail.previous"))}</button><button type="button" class="btn btn--primary" data-action="trail-next">${esc(t("trail.next"))}</button>`}
        </div>
      </div>
      ${guideHTML()}
    </div>`;
  }

  // ---------- Navigation controls ----------
  function levelChoices(focusId) {
    const map = new Map();
    for (const edge of INCOMING.get(focusId) || []) {
      if (edge.kind !== "proof" && edge.kind !== "sequence") continue;
      const item = BY_ID.get(edge.source);
      if (!item) continue;
      const existing = map.get(item.id);
      if (!existing || (existing.kind !== "proof" && edge.kind === "proof")) map.set(item.id, { item, kind: edge.kind });
    }
    return [...map.values()].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "proof" ? -1 : 1) || compareNodes(a.item, b.item));
  }
  function nodeNavHTML() {
    const choices = levelChoices(state.focusId);
    const many = choices.length > 1;
    const canBack = state.historyIndex > 0;
    const canForward = state.historyIndex < state.history.length - 1;
    const levelTitle = choices.length === 0 ? t("nav.levelUp.empty")
      : choices.length === 1 ? t("nav.levelUp.single", { ref: formatRef(choices[0].item) })
      : state.menuOpen ? t("nav.levelUp.close") : t("nav.levelUp.many");
    return `<div class="node-nav" role="group" aria-label="${esc(t("nav.group"))}">
      <button type="button" class="node-nav__button" data-action="back" aria-label="${esc(t("nav.back.aria"))}" ${canBack ? "" : "disabled"}>${ICONS.arrowLeft}<span>${esc(t("nav.back"))}</span></button>
      <button type="button" class="node-nav__button node-nav__button--level" data-action="level-up" ${choices.length === 0 ? "disabled" : ""} ${many ? `aria-haspopup="menu" aria-expanded="${state.menuOpen}"` : ""} title="${esc(levelTitle)}">${ICONS.arrowUp}<span>${esc(t("nav.levelUp"))}</span></button>
      <button type="button" class="node-nav__button" data-action="forward" aria-label="${esc(t("nav.forward.aria"))}" ${canForward ? "" : "disabled"}><span>${esc(t("nav.forward"))}</span>${ICONS.arrowRight}</button>
      ${state.menuOpen && many ? `<div class="node-nav__menu" role="menu" aria-label="${esc(t("nav.levelUp.menu"))}">
        <p class="node-nav__menu-title">${esc(t("nav.levelUp.menuTitle"))}</p>
        ${choices.map(({ item, kind }) => `<button type="button" role="menuitem" class="node-nav__item" data-action="level-choice" data-node-id="${esc(item.id)}"><span class="node-nav__item-ref"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span><span class="node-nav__item-title" lang="en" dir="ltr">${esc(shortText(item.statement, 72))}</span><span class="node-nav__item-kind">${esc(t(kind === "proof" ? "nav.kind.proof" : "nav.kind.sequence"))}</span></button>`).join("")}
      </div>` : ""}
    </div>`;
  }
  function pathStripHTML() {
    return `<nav class="path-strip" aria-label="${esc(t("path.label"))}">
      <span class="row-label path-strip__label" aria-hidden="true">${esc(t("path.label"))}</span>
      <ol role="list">${state.path.map((stop, index) => {
        const item = BY_ID.get(stop.nodeId);
        if (!item) return "";
        const current = index === state.path.map((s) => s.nodeId).lastIndexOf(state.focusId);
        return `<li><button type="button" class="path-chip" data-path-node-id="${esc(item.id)}" data-via="${stop.via}" aria-current="${current ? "true" : "false"}" aria-label="${esc(formatRef(item))}: ${esc(shortText(item.statement, 52))}, ${esc(t("path.via." + stop.via))}" title="${esc(item.statement)}">
          <span class="path-chip__via">${esc(t("path.via." + stop.via))}</span>
          <span class="path-chip__ref"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span>
          <span class="path-chip__title" lang="en" dir="ltr" aria-hidden="true">${esc(shortText(item.statement, 52))}</span>
        </button></li>`;
      }).join("")}</ol>
    </nav>`;
  }
  function graphToolbarHTML() {
    return `<div class="graph-toolbar">
      <div class="graph-controls" role="group" aria-label="${esc(t("graph.depth"))}">
        <span class="row-label">${esc(t("graph.depth"))}</span>
        ${[1, 2].map((n) => `<button type="button" data-action="set-depth" data-depth="${n}" aria-label="${esc(t("graph.depthN", { n }))}" aria-pressed="${state.depth === n}">${n}</button>`).join("")}
      </div>
      <div class="graph-controls" role="group" aria-label="${esc(t("legend.edges"))}">
        <button type="button" data-action="zoom-in" aria-label="${esc(t("graph.zoomIn"))}" title="${esc(t("graph.zoomIn"))}">+</button>
        <button type="button" data-action="zoom-out" aria-label="${esc(t("graph.zoomOut"))}" title="${esc(t("graph.zoomOut"))}">−</button>
        <button type="button" data-action="fit">${esc(t("graph.fit"))}</button>
        <button type="button" data-action="reset">${esc(t("graph.reset"))}</button>
      </div>
      <p class="graph-instruction">${esc(state.mode === "garden" ? t("garden.hint") : t("graph.hint"))}</p>
    </div>`;
  }

  // ---------- Search ----------
  function partFromToken(token) {
    const tkn = String(token || "").toLowerCase();
    const map = { "1": "I", "2": "II", "3": "III", "4": "IV", "5": "V", i: "I", ii: "II", iii: "III", iv: "IV", v: "V" };
    return map[tkn] || null;
  }
  function searchResults(query) {
    const raw = String(query || "").trim();
    if (!raw) return [];
    const lower = raw.toLowerCase();
    const compact = lower.replace(/[^a-z0-9]/g, "");
    const results = [];
    const seen = new Set();
    const push = (node, rank) => { if (node && !seen.has(node.id)) { seen.add(node.id); results.push({ node, rank }); } };

    const refMatch = compact.match(/^(?:part)?(iii|iv|ii|i|v|[1-5])?(p|prop|proposition|d|def|definition|a|ax|axiom|post|postulate|l|lem|lemma|e|emotion|de)(\d+)(?:general)?$/);
    if (refMatch) {
      const part = partFromToken(refMatch[1] || "1");
      const typeMap = { p: "P", prop: "P", proposition: "P", d: "D", def: "D", definition: "D", a: "A", ax: "A", axiom: "A", post: "Post", postulate: "Post", l: "L", lem: "L", lemma: "L", e: "E", emotion: "E", de: "DE" };
      const code = typeMap[refMatch[2]] || "P";
      const id = `${part}-${code}${Number(refMatch[3])}`;
      push(BY_ID.get(id), 0);
      if (results.length === 0 && code === "DE") push(BY_ID.get(`${part}-E${Number(refMatch[3])}`), 0);
    }
    const norm = (s) => String(s).replace(/[׳'’·.,\-]/g, "").replace(/\s+/g, "");
    const qNorm = norm(raw);
    if (/[\u0590-\u05FF]/.test(raw)) {
      const heMatches = NODES.filter((node) => {
        const hay = norm(`${formatRef(node, "he")} ${formatHeading(node, "he")} ${formatPrintedLabel(node, "he")} ${typeLabel(node.type, "he")}`);
        return hay.includes(qNorm);
      }).sort(compareNodes);
      for (const node of heMatches) { if (results.length >= 8) break; push(node, 1); }
    }
    const tokens = lower.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const node of NODES) {
      if (seen.has(node.id)) continue;
      const hayMeta = `${node.id} ${node.ref} ${node.printedLabel} ${node.type} ${node.statement}`.toLowerCase();
      const hayText = node.text ? node.text.toLowerCase() : "";
      let rank = null;
      if (raw.length > 1 && hayMeta.includes(lower)) rank = 2;
      else if (raw.length > 1 && hayText.includes(lower)) rank = 3;
      else if (tokens.length && tokens.every((tok) => hayMeta.includes(tok) || hayText.includes(tok))) rank = 4;
      if (rank !== null) scored.push({ node, rank });
    }
    scored.sort((a, b) => a.rank - b.rank || compareNodes(a.node, b.node));
    for (const { node, rank } of scored) { if (results.length >= 8) break; push(node, rank); }
    return results.slice(0, 8);
  }
  function searchPopInner() {
    const query = state.query.trim();
    if (!query) return `<p class="search-empty">${esc(t("search.prompt"))}</p>`;
    const results = searchResults(query);
    if (!results.length) return `<p class="search-empty">${esc(t("search.noResults"))}</p>`;
    return `<div role="listbox" aria-label="${esc(t("search.results"))}">${results.map(({ node }, index) => `<button type="button" role="option" class="search-item" data-search-id="${esc(node.id)}" aria-selected="${index === state.searchIndex}">
      <i class="type-dot" data-type="${node.type}" style="margin-top:.24rem"></i>
      <span class="search-item__main"><span class="search-item__meta"><span>${esc(formatRef(node, state.lang))}</span><span class="reading-type" data-type="${node.type}">${esc(typeLabel(node.type))}</span></span><span class="search-item__snippet" lang="en" dir="ltr">${esc(shortText(node.statement, 94))}</span></span>
    </button>`).join("")}</div>`;
  }
  function syncSearchInput() {
    const input = document.getElementById("search-input");
    const pop = document.getElementById("search-pop");
    if (input) {
      if (document.activeElement !== input) input.value = state.query;
      input.setAttribute("aria-expanded", String(state.searchOpen));
    }
    if (pop) {
      pop.hidden = !state.searchOpen;
      pop.innerHTML = searchPopInner();
    }
  }

  // ---------- App render ----------
  function mastheadHTML() {
    return `<header class="masthead">
      <div class="masthead__brand">
        <div style="display:flex;align-items:baseline;gap:.65rem;flex-wrap:wrap">
          <span class="masthead__kicker">${esc(t("brand.kicker"))}</span>
          <h1>${esc(t("brand.title"))}</h1>
        </div>
        <span class="masthead__sub">${esc(t("brand.subtitle"))}</span>
      </div>
      <div class="masthead__side">
        ${state.mode === "garden" ? `<span class="garden-badge">${ICONS.leaf}<span>${esc(t("garden.badge"))}</span></span>` : ""}
        <div class="seg lang-switch" role="group" aria-label="${esc(t("language.group"))}">
          <button type="button" data-action="set-lang" data-lang="en" lang="en" aria-pressed="${state.lang === "en"}">English</button>
          <button type="button" data-action="set-lang" data-lang="he" lang="he" aria-pressed="${state.lang === "he"}">עברית</button>
        </div>
      </div>
    </header>`;
  }
  function discoveryHTML() {
    const partLabel = (p) => state.lang === "he" ? `${PART_LETTER[p]}׳` : p;
    return `<div class="discovery-row">
      <div class="part-filters" role="group" aria-label="${esc(t("filters.aria"))}">
        <span class="row-label">${esc(t("filters.label"))}</span>
        ${PART_ORDER.map((p) => `<button type="button" data-action="toggle-part" data-part="${p}" aria-label="${esc(t("filters.part", { p: partLabel(p) }))}" aria-pressed="${!state.hiddenParts.has(p)}">${esc(partLabel(p))}</button>`).join("")}
        <button type="button" class="all-parts" data-action="show-all-parts">${esc(t("filters.all"))}</button>
      </div>
      <div class="search-wrap">
        <input id="search-input" type="text" role="combobox" aria-label="${esc(t("search.label"))}" aria-keyshortcuts="/" aria-autocomplete="list" aria-expanded="${state.searchOpen}" autocomplete="off" placeholder="${esc(t("search.placeholder"))}" value="${esc(state.query)}">
        <kbd aria-hidden="true">/</kbd>
        <div id="search-pop" class="search-pop"${state.searchOpen ? "" : " hidden"}>${searchPopInner()}</div>
      </div>
      <div class="seg seg--mode" role="group" aria-label="${esc(t("mode.group"))}">
        <button type="button" data-action="set-mode" data-mode="reader" aria-pressed="${state.mode === "reader"}" title="${esc(t("mode.switch.reader.aria"))}">${esc(t("mode.reader"))}</button>
        <button type="button" data-action="set-mode" data-mode="garden" aria-pressed="${state.mode === "garden"}" title="${esc(t("mode.switch.garden.aria"))}">${ICONS.leaf}<span>${esc(t("mode.garden"))}</span></button>
      </div>
    </div>`;
  }
  function appHTML() {
    const focus = BY_ID.get(state.focusId) || BY_ID.get(INITIAL_FOCUS);
    const layout = buildNeighborhood();
    state.layout = layout;
    // recompute previous marker after path state is settled
    return `<div class="app" data-mode="${state.mode}" data-mobile-pane="${state.mobilePane}" data-paused="false" id="app-root">
      ${mastheadHTML()}
      <nav class="pane-tabs" role="tablist" aria-label="${esc(t("tabs.list"))}">
        <button type="button" role="tab" data-pane="graph" aria-selected="${state.mobilePane === "graph"}" aria-controls="graph-panel">${esc(t("tabs.graph"))}</button>
        <button type="button" role="tab" data-pane="text" aria-selected="${state.mobilePane === "text"}" aria-controls="reading-panel">${esc(t("tabs.text"))}</button>
      </nav>
      <main class="workspace">
        <section class="graph-pane" id="graph-panel" aria-label="${state.lang === "he" ? "גרף ההוכחות" : "Proof graph"}">
          ${discoveryHTML()}
          ${orientationHTML()}
          <div class="path-navigation">${nodeNavHTML()}${pathStripHTML()}</div>
          ${graphToolbarHTML()}
          ${graphViewportHTML(layout)}
        </section>
        ${readingPanelHTML(focus)}
      </main>
    </div>`;
  }

  function updateDocument() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "he" ? "rtl" : "ltr";
    document.title = t("doc.title");
    let meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t("doc.subtitle") || t("brand.subtitle"));
  }
  function updatePaused() {
    const root = document.getElementById("app-root");
    if (!root) return;
    state.paused = document.hidden || (isMobile() && state.mobilePane === "text");
    root.dataset.paused = String(state.paused);
  }
  function applyTransform() {
    const layer = document.getElementById("graph-layer");
    if (layer) layer.style.transform = `translate(${state.view.x}px, ${state.view.y}px) scale(${state.view.k})`;
  }
  function fitGraph() {
    const layout = state.layout;
    const vp = document.getElementById("graph-viewport");
    if (!layout || !vp) return;
    const w = vp.clientWidth, h = vp.clientHeight;
    if (!w || !h) return;
    const pad = { top: state.mode === "garden" ? 88 : 80, right: 26, bottom: 24, left: 26 };
    const bw = Math.max(1, layout.bounds.right - layout.bounds.left);
    const bh = Math.max(1, layout.bounds.bottom - layout.bounds.top);
    let k = Math.min(1.04, (w - pad.left - pad.right) / bw, (h - pad.top - pad.bottom) / bh);
    k = clamp(Number.isFinite(k) ? k : 0.8, 0.26, 1.04);
    const x = pad.left + (w - pad.left - pad.right - bw * k) / 2 - layout.bounds.left * k;
    const y = pad.top + (h - pad.top - pad.bottom - bh * k) / 2 - layout.bounds.top * k;
    state.view = { k, x, y };
    applyTransform();
  }
  function resetView() {
    const layout = state.layout;
    const vp = document.getElementById("graph-viewport");
    if (!layout || !vp) return;
    const w = vp.clientWidth, h = vp.clientHeight;
    const focus = layout.instances.find((i) => i.role === "focus");
    if (!focus) return;
    const k = isMobile() ? (state.mode === "garden" ? 0.7 : 0.76) : 1;
    const x = w / 2 - (focus.x + focus.width / 2) * k;
    const y = h / 2 - (focus.y + focus.height / 2) * k;
    state.view = { k, x, y };
    applyTransform();
  }
  function zoomBy(factor) {
    const vp = document.getElementById("graph-viewport");
    if (!vp) return;
    const cx = vp.clientWidth / 2, cy = vp.clientHeight / 2;
    const nextK = clamp(state.view.k * factor, 0.26, 2.4);
    const ratio = nextK / state.view.k;
    state.view = { k: nextK, x: cx - (cx - state.view.x) * ratio, y: cy - (cy - state.view.y) * ratio };
    applyTransform();
  }
  function updateEdgeHighlight() {
    const layer = document.getElementById("graph-layer");
    if (!layer) return;
    const focusKey = `focus:${state.focusId}`;
    const hover = state.hoverKey;
    layer.querySelectorAll(".edge-group").forEach((group) => {
      const from = group.dataset.fromKey, to = group.dataset.toKey;
      const touchesFocus = from === focusKey || to === focusKey;
      const touchesHover = !!hover && (from === hover || to === hover);
      const path = group.querySelector("path.edge");
      if (path) {
        path.classList.toggle("edge--focus", !hover && touchesFocus);
        path.classList.toggle("edge--hover", !!hover && touchesHover);
        path.classList.toggle("edge--dim", !!hover && !touchesHover);
      }
      group.querySelectorAll(".edge-stone").forEach((stone) => {
        stone.classList.toggle("edge-stone--hover", !!hover && touchesHover);
        stone.classList.toggle("edge-stone--dim", !!hover && !touchesHover);
      });
    });
  }
  function renderApp() {
    updateDocument();
    const html = appHTML();
    app.innerHTML = html;
    updatePaused();
    // Phones open centered on the focused card at a readable zoom; Fit graph still fits all.
    if (isMobile()) resetView(); else fitGraph();
    updateEdgeHighlight();
    if (state.pendingFocus) {
      const selector = state.pendingFocus;
      state.pendingFocus = null;
      requestAnimationFrame(() => {
        const el = document.querySelector(selector);
        if (el) el.focus({ preventScroll: false });
      });
    }
  }

  // ---------- Navigation ----------
  function openTextOnMobile() {
    if (isMobile()) state.mobilePane = "text";
  }
  function navigateTo(id, options = {}) {
    const target = BY_ID.get(id);
    if (!target) return;
    const trail = options.trail !== undefined ? options.trail : null;
    if (id === state.focusId && !trail && !state.activeTrail && options.force !== true) {
      state.menuOpen = false;
      state.hoverKey = null;
      renderApp();
      return;
    }
    const prev = state.focusId;
    const via = options.via || relationBetween(prev, id);
    // truncate forward history
    if (state.historyIndex < state.history.length - 1) state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push({ focusId: id, activeTrail: trail ? { ...trail } : null });
    state.historyIndex = state.history.length - 1;
    if (state.path[state.path.length - 1].nodeId !== id) {
      state.path = [...state.path, { sequence: state.path[state.path.length - 1].sequence + 1, nodeId: id, via }].slice(-8);
    }
    state.focusId = id;
    state.activeTrail = trail ? { ...trail } : null;
    state.menuOpen = false;
    state.otherTrailsOpen = false;
    state.hoverKey = null;
    state.searchOpen = false;
    state.query = "";
    if (!options.keepPane) openTextOnMobile();
    renderApp();
  }
  function goHistory(delta) {
    const next = state.historyIndex + delta;
    if (next < 0 || next >= state.history.length) return;
    state.historyIndex = next;
    const entry = state.history[next];
    state.focusId = entry.focusId;
    state.activeTrail = entry.activeTrail ? { ...entry.activeTrail } : null;
    state.menuOpen = false;
    state.hoverKey = null;
    openTextOnMobile();
    renderApp();
  }
  function startTrail(id) {
    const trail = trailById(id);
    if (!trail) return;
    state.otherTrailsOpen = false;
    navigateTo(trail.stops[0].nodeId, { via: "step", trail: { id, step: 1, completed: false }, keepPane: true });
  }
  function trailNext() {
    if (!state.activeTrail) return;
    const trail = trailById(state.activeTrail.id);
    if (!trail) return;
    const index = state.activeTrail.step - 1;
    if (index >= trail.stops.length - 1) {
      state.activeTrail = { ...state.activeTrail, completed: true };
      state.pendingFocus = '[data-action="explore-free"]';
      renderApp();
      return;
    }
    const nextStep = state.activeTrail.step + 1;
    navigateTo(trail.stops[nextStep - 1].nodeId, { via: "step", trail: { id: trail.id, step: nextStep, completed: false }, keepPane: true });
  }
  function trailPrev() {
    if (!state.activeTrail) return;
    const trail = trailById(state.activeTrail.id);
    if (!trail || state.activeTrail.step <= 1) return;
    const prevStep = state.activeTrail.step - 1;
    navigateTo(trail.stops[prevStep - 1].nodeId, { via: "step", trail: { id: trail.id, step: prevStep, completed: false }, keepPane: true });
  }
  function exploreFree() {
    state.activeTrail = null;
    renderApp();
  }
  function levelUp() {
    const choices = levelChoices(state.focusId);
    if (!choices.length) return;
    if (choices.length === 1) {
      navigateTo(choices[0].item.id);
      return;
    }
    state.menuOpen = !state.menuOpen;
    if (state.menuOpen) state.pendingFocus = '[data-action="level-choice"]';
    else state.pendingFocus = '[data-action="level-up"]';
    renderApp();
  }
  function chooseSearch(id) {
    navigateTo(id);
  }
  function setLang(lang) {
    if (lang !== "en" && lang !== "he") return;
    state.lang = lang;
    state.searchOpen = false;
    state.query = "";
    renderApp();
  }
  function setMode(mode) {
    if (mode !== "reader" && mode !== "garden") return;
    state.mode = mode;
    state.menuOpen = false;
    state.hoverKey = null;
    renderApp();
  }
  function setPane(pane) {
    state.mobilePane = pane === "text" ? "text" : "graph";
    renderApp();
  }

  // ---------- Event wiring ----------
  app.addEventListener("click", (event) => {
    const target = event.target;
    const actionEl = target.closest("[data-action]");
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action === "set-lang") { setLang(actionEl.dataset.lang); return; }
      if (action === "set-mode") { setMode(actionEl.dataset.mode); return; }
      if (action === "toggle-part") {
        const p = actionEl.dataset.part;
        if (state.hiddenParts.has(p)) state.hiddenParts.delete(p); else state.hiddenParts.add(p);
        state.hoverKey = null;
        renderApp();
        return;
      }
      if (action === "show-all-parts") { state.hiddenParts.clear(); renderApp(); return; }
      if (action === "set-depth") { state.depth = Number(actionEl.dataset.depth) === 2 ? 2 : 1; state.hoverKey = null; renderApp(); return; }
      if (action === "zoom-in") { zoomBy(1.22); return; }
      if (action === "zoom-out") { zoomBy(0.82); return; }
      if (action === "fit") { fitGraph(); return; }
      if (action === "reset") { resetView(); return; }
      if (action === "toggle-guide") {
        state.guideOpen = !state.guideOpen;
        state.pendingFocus = '[data-action="toggle-guide"]';
        renderApp();
        return;
      }
      if (action === "toggle-other-trails") {
        state.otherTrailsOpen = !state.otherTrailsOpen;
        state.pendingFocus = '[data-action="toggle-other-trails"]';
        renderApp();
        return;
      }
      if (action === "start-trail") { startTrail(actionEl.dataset.trailId); return; }
      if (action === "trail-next") { trailNext(); return; }
      if (action === "trail-prev") { trailPrev(); return; }
      if (action === "explore-free") { exploreFree(); return; }
      if (action === "back") { goHistory(-1); return; }
      if (action === "forward") { goHistory(1); return; }
      if (action === "level-up") { levelUp(); return; }
      if (action === "level-choice") { navigateTo(actionEl.dataset.nodeId); return; }
    }
    const searchItem = target.closest(".search-item");
    if (searchItem) { chooseSearch(searchItem.dataset.searchId); return; }
    if (target.closest(".cite")) { navigateTo(target.closest(".cite").dataset.citeTarget); return; }
    if (target.closest(".conn-entry")) { navigateTo(target.closest(".conn-entry").dataset.nodeId); return; }
    if (target.closest(".path-chip")) { navigateTo(target.closest(".path-chip").dataset.pathNodeId); return; }
    const tile = target.closest(".tile");
    if (tile) { navigateTo(tile.dataset.nodeId); return; }
    const tab = target.closest(".pane-tabs [data-pane]");
    if (tab) { setPane(tab.dataset.pane); return; }
  });

  app.addEventListener("input", (event) => {
    const input = event.target.closest("#search-input");
    if (!input) return;
    state.query = input.value;
    state.searchOpen = true;
    state.searchIndex = 0;
    syncSearchInput();
  });

  app.addEventListener("focusin", (event) => {
    if (event.target.closest("#search-input")) {
      state.searchOpen = true;
      syncSearchInput();
    }
  });

  app.addEventListener("keydown", (event) => {
    const input = event.target.closest("#search-input");
    if (input) {
      if (event.key === "Escape" && state.searchOpen) {
        event.preventDefault(); event.stopPropagation();
        state.searchOpen = false; syncSearchInput();
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const results = searchResults(state.query);
        if (!results.length) return;
        event.preventDefault();
        state.searchOpen = true;
        state.searchIndex = event.key === "ArrowDown"
          ? (state.searchIndex + 1) % results.length
          : (state.searchIndex - 1 + results.length) % results.length;
        syncSearchInput();
        return;
      }
      if (event.key === "Enter" && state.searchOpen) {
        const results = searchResults(state.query);
        if (results.length) {
          event.preventDefault();
          chooseSearch(results[clamp(state.searchIndex, 0, results.length - 1)].node.id);
        }
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (state.menuOpen) {
        event.preventDefault();
        state.menuOpen = false;
        state.pendingFocus = '[data-action="level-up"]';
        renderApp();
        return;
      }
      if (state.guideOpen) {
        event.preventDefault();
        state.guideOpen = false;
        state.pendingFocus = '[data-action="toggle-guide"]';
        renderApp();
        return;
      }
    }
    if (state.menuOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      const items = [...document.querySelectorAll('[data-action="level-choice"]')];
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement);
      if (idx === -1) return;
      event.preventDefault();
      items[(idx + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
    }
    if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const active = document.activeElement;
      const typing = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
      const input = document.getElementById("search-input");
      if (!typing && input && input.getClientRects().length) {
        event.preventDefault();
        input.focus();
        state.searchOpen = true;
        syncSearchInput();
      }
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest(".search-wrap") && state.searchOpen) {
      state.searchOpen = false;
      syncSearchInput();
    }
  });

  // Hover tracing
  app.addEventListener("pointerover", (event) => {
    const tile = event.target.closest(".tile");
    if (!tile) return;
    const key = tile.dataset.instanceKey;
    if (state.hoverKey !== key) {
      state.hoverKey = key;
      updateEdgeHighlight();
    }
  });
  app.addEventListener("pointerout", (event) => {
    const from = event.target.closest(".tile");
    if (!from) return;
    const to = event.relatedTarget && event.relatedTarget.closest ? event.relatedTarget.closest(".tile") : null;
    if (from === to) return;
    const key = to ? to.dataset.instanceKey : null;
    if (state.hoverKey !== key) {
      state.hoverKey = key;
      updateEdgeHighlight();
    }
  });

  // Pan by dragging the background
  app.addEventListener("pointerdown", (event) => {
    const vp = event.target.closest("#graph-viewport");
    if (!vp || event.target.closest(".tile,.board-legend,button,a,input")) return;
    if (event.button !== undefined && event.button !== 0) return;
    state.drag = { startX: event.clientX, startY: event.clientY, viewX: state.view.x, viewY: state.view.y, pointerId: event.pointerId };
    try { vp.setPointerCapture(event.pointerId); } catch { /* noop */ }
  });
  app.addEventListener("pointermove", (event) => {
    if (!state.drag) return;
    const dx = event.clientX - state.drag.startX, dy = event.clientY - state.drag.startY;
    state.view = { ...state.view, x: state.drag.viewX + dx, y: state.drag.viewY + dy };
    applyTransform();
  });
  const endDrag = (event) => {
    if (!state.drag) return;
    try { document.getElementById("graph-viewport")?.releasePointerCapture(state.drag.pointerId); } catch { /* noop */ }
    state.drag = null;
  };
  app.addEventListener("pointerup", endDrag);
  app.addEventListener("pointercancel", endDrag);

  document.addEventListener("visibilitychange", updatePaused);
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Mobile breakpoint changes pane behavior; a full render keeps state and CSS coherent.
      renderApp();
    }, 140);
  });

  // Start
  renderApp();
})();
