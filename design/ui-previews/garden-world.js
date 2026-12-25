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
      "world.motto": "Follow a proof. Climb the mountain.",
      "language.group": "Language",
      "language.english": "English",
      "language.hebrew": "עברית",
      "world.readerLink": "Reader preview ↗",
      "skip.reading": "Skip to reading panel",
      "tabs.list": "Explorer panes",
      "tabs.world": "World",
      "tabs.text": "Text",
      "world.stage.aria": "Mountain climbing board",
      "world.legend.types": "Item types",
      "world.legend.links": "Route types",
      "world.legend.proof": "Proof rope",
      "world.legend.sequence": "Sequence stones",
      "world.inFocus": "In focus",
      "world.previous": "Previous",
      "world.role.focus": "camp waypoint",
      "world.role.up": "lower waypoint",
      "world.role.down": "higher waypoint",
      "world.role.previous": "previous waypoint",
      "world.empty.up": "No lower waypoints on this side",
      "world.empty.down": "No higher waypoints on this side yet",
      "world.camera.group": "Camera",
      "world.camera.tilted": "Climb view",
      "world.camera.overhead": "Ridge map",
      "world.camera.toggle.aria": "Switch camera view",
      "world.camera.zoomIn": "Zoom in",
      "world.camera.zoomOut": "Zoom out",
      "world.camera.fit": "Fit world",
      "world.camera.reset": "Reset view",
      "world.camera.hint": "Drag the mountain to pan. Hover a cairn to trace its route. Use the controls to switch views or zoom.",
      "world.motion.note": "The garden rests when reduced motion is on.",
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
      "start.kicker": "Trailhead",
      "start.cta": "Start the trail",
      "start.cta.aria": "Start {title}",
      "start.other": "Other trails",
      "start.other.hide": "Hide other trails",
      "start.hint": "Pick a trail to begin, or choose any waypoint on the mountain.",
      "guide.trigger": "How to move",
      "guide.title": "How to move",
      "guide.step1": "Start at the trailhead: pick a guided trail, or choose any waypoint on the mountain.",
      "guide.step2": "Choose a waypoint to make it your camp. Lower waypoints rest below it and higher waypoints climb above it, while the reading folio opens the source.",
      "guide.step3": "Hover or focus a waypoint to light its route. A glowing rope is a proof; stepping stones mark a sequence.",
      "guide.step4": "Drag the mountain to pan, use the camera controls to switch views or zoom, and choose Fit world to bring every waypoint back into view.",
      "guide.step5": "Move with Back, Level up, and Forward. Level up jumps to a waypoint the current one rests on, and Recent path shows where you have been.",
      "guide.step6": "On a phone, choosing a waypoint opens the Text tab; choose World to return to the mountain.",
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
      "world.motto": "עקבו אחר ההוכחה. טפסו על ההר.",
      "language.group": "שפה",
      "language.english": "English",
      "language.hebrew": "עברית",
      "world.readerLink": "תצוגת קורא ↗",
      "skip.reading": "דלג לחלונית הקריאה",
      "tabs.list": "חלוניות התצוגה",
      "tabs.world": "עולם",
      "tabs.text": "טקסט",
      "world.stage.aria": "לוח הטיפוס בהר",
      "world.legend.types": "סוגי פריטים",
      "world.legend.links": "סוגי מסלולים",
      "world.legend.proof": "חבל הוכחה",
      "world.legend.sequence": "אבני רצף",
      "world.inFocus": "במוקד",
      "world.previous": "הקודם",
      "world.role.focus": "נקודת הציון במוקד",
      "world.role.up": "נקודת ציון נמוכה",
      "world.role.down": "נקודת ציון גבוהה",
      "world.role.previous": "נקודת הציון הקודמת",
      "world.empty.up": "אין נקודות ציון נמוכות בצד הזה",
      "world.empty.down": "אין עדיין נקודות ציון גבוהות בצד הזה",
      "world.camera.group": "מצלמה",
      "world.camera.tilted": "תצוגת טיפוס",
      "world.camera.overhead": "מפת הרכס",
      "world.camera.toggle.aria": "החלפת תצוגת המצלמה",
      "world.camera.zoomIn": "זום פנימה",
      "world.camera.zoomOut": "זום החוצה",
      "world.camera.fit": "התאם עולם",
      "world.camera.reset": "אפס תצוגה",
      "world.camera.hint": "גררו את ההר להזזה. רחפו מעל אבן סימון כדי לעקוב אחר המסלול שלה. השתמשו בפקדים להחלפת תצוגה או לזום.",
      "world.motion.note": "הגן נח כשהתנועה מופחתת.",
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
      "start.kicker": "ראש השביל",
      "start.cta": "התחל במסלול",
      "start.cta.aria": "התחל את {title}",
      "start.other": "מסלולים אחרים",
      "start.other.hide": "הסתר מסלולים אחרים",
      "start.hint": "בחרו מסלול כדי להתחיל, או בחרו נקודת ציון כלשהי על ההר.",
      "guide.trigger": "איך זזים כאן?",
      "guide.title": "איך זזים כאן?",
      "guide.step1": "מתחילים בראש השביל: בחרו מסלול מודרך, או בחרו נקודת ציון כלשהי על ההר.",
      "guide.step2": "בחרו נקודת ציון כדי להפוך אותה למחנה שלכם. נקודות ציון נמוכות נחות מתחתיה וגבוהות מטפסות מעליה, וחלונית הקריאה פותחת את הנוסח.",
      "guide.step3": "רחפו מעל נקודת ציון או קדמו אליה כדי להאיר את המסלול שלה. חבל זוהר הוא הוכחה; אבני דרך מסמנות רצף.",
      "guide.step4": "גררו את ההר להזזה, השתמשו בפקדי המצלמה להחלפת תצוגה או לזום, ובחרו התאם עולם כדי להחזיר את כל נקודות הציון לתצוגה.",
      "guide.step5": "ניווטו עם חזרה, עלה רמה וקדימה. עלה רמה עובר לנקודת ציון שהנוכחית נשענת עליה, והנתיב האחרון מציג את המסלול שעברתם.",
      "guide.step6": "בטלפון, בחירת נקודת ציון פותחת את לשונית הטקסט; בחרו עולם כדי לחזור להר.",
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
    viewWidth: 0,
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

  // Waypoint boxes; the CSS uses the same sizes.
  const SIZE = { w: 150, h: 76 };
  const CAMP = { w: 196, h: 112 };

  // Route spacing: column pitch, row pitch, first step off the camp and extra rise per lane.
  function spacing() {
    const tilted = state.camera === "tilted";
    return { col: isPhone() ? 236 : tilted ? 264 : 284, row: tilted ? 90 : 80, base: tilted ? 66 : 44, rise: tilted ? 44 : 20 };
  }
  function lanesFor(columns, sign, rows) {
    const lanes = [];
    for (let d = 1; d <= state.depth; d++) {
      const list = columns.get(sign * d) || [];
      for (let start = 0; start < list.length; start += rows) lanes.push(list.slice(start, start + rows));
    }
    return lanes;
  }

  // Rows per lane that give the best fit inside a fixed reference shape.
  function bestRows(columns) {
    const { col, row, base, rise } = spacing();
    const max = Math.max(1, ...[...columns.values()].map((list) => list.length));
    let best = max;
    let bestScale = 0;
    for (let rows = max; rows >= 1; rows--) {
      let width = SIZE.w;
      let height = 0;
      for (const sign of [-1, 1]) {
        const lanes = lanesFor(columns, sign, rows);
        width += Math.max(1, lanes.length) * col;
        height += SIZE.h / 2 + Math.max(base, ...lanes.map((chunk, i) => base + i * rise + (chunk.length - 1) * row));
      }
      const scale = Math.min(1, 1000 / width, 600 / height);
      if (scale > bestScale + 0.001) { best = rows; bestScale = scale; }
    }
    return best;
  }

  // The camp is the origin. Prerequisites climb up to it from below, dependents climb on above it.
  function buildLayout() {
    const columns = neighbourhood();
    const rows = bestRows(columns);
    const dir = dirSign();
    const tilted = state.camera === "tilted";
    const { col, row, base, rise } = spacing();
    const focus = BY_ID.get(state.focusId);
    const slots = [{ key: `focus:${focus.id}`, item: focus, role: "focus", lane: 0, cx: 0, cy: 0, s: 1, w: CAMP.w, h: CAMP.h }];
    const place = (key, item, role, sign, lane, step) => {
      const cx = (sign * lane * col + (step % 2 ? 12 : -12)) * dir;
      const cy = -sign * (base + (lane - 1) * rise + step * row);
      // Higher waypoints sit a little farther away in the climbing vista.
      const s = tilted ? clamp(1 + cy * 0.0004, 0.8, 1) : 1;
      slots.push({ key, item, role, lane: sign * lane, cx, cy, s, w: SIZE.w * s, h: SIZE.h * s });
    };
    for (const sign of [-1, 1]) {
      const role = sign < 0 ? "up" : "down";
      const lanes = lanesFor(columns, sign, rows);
      // Corpus order always reads upward, so lower lanes fill from the bottom.
      lanes.forEach((chunk, i) => chunk.forEach((item, index) => place(`${role}:${item.id}`, item, role, sign, i + 1, sign < 0 ? chunk.length - 1 - index : index)));
      if (!lanes.length) place(`empty:${role}`, null, role, sign, 1, 0);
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
    const fit = { left, right, top, bottom };
    const art = { left: left - 80, right: right + 80, top: top - 80, bottom: bottom + 80 };
    return { slots, stones, edges, fit, art, dir };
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
        ? `<path class="world-edge__under" d="${d}"/><path class="world-edge__rope" d="${d}" marker-end="url(#gw-carabiner)"/>`
        : `<path class="world-edge__trail" d="${d}" marker-end="url(#gw-tip)"/>${[0.2, 0.4, 0.6, 0.8].map((p) => {
            const point = bezierPoint(g, p);
            return `<ellipse class="world-edge__stone" cx="${fixed(point.x)}" cy="${fixed(point.y)}" rx="7" ry="4.6"/>`;
          }).join("")}`;
      return `<g class="world-edge" data-edge-from="${esc(edge.from.item.id)}" data-edge-to="${esc(edge.to.item.id)}" data-edge-kind="${edge.kind}" data-instance-from="${esc(edge.from.key)}" data-instance-to="${esc(edge.to.key)}" data-trace="idle">${body}</g>`;
    }).join("");
    return `<defs>
        <marker id="gw-carabiner" viewBox="0 0 18 14" refX="16" refY="7" markerWidth="20" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M 1 2 L 9 1 C 14 1 17 4 17 7 C 17 10 14 13 9 13 L 1 12 L 6 7 Z" fill="#ffd37a" stroke="#14211f" stroke-width="1.6"/><ellipse cx="11" cy="7" rx="3" ry="2.6" fill="#14211f"/></marker>
        <marker id="gw-tip" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto"><path d="M 1 1 L 11 6 L 1 11 Z" fill="#f2e3bd" stroke="#5c3d2c"/></marker>
      </defs>${edges}`;
  }

  // ---------- Waypoints and folio ----------
  // A small stack of stones, varied per item, with a Part-coloured band.
  function cairnSVG(item, camp) {
    const r = rng(hash(item.id));
    const stone = (y, rx, ry, fill) => {
      const x = 50 + (r() - 0.5) * 7;
      const width = rx + (r() - 0.5) * 5;
      return `<ellipse cx="${fixed(x)}" cy="${y}" rx="${fixed(width)}" ry="${ry}" fill="${fill}" stroke="#10181b" stroke-width="2"/><path d="M ${fixed(x - width * 0.7)} ${fixed(y - ry * 0.45)} Q ${fixed(x)} ${fixed(y - ry * 1.15)} ${fixed(x + width * 0.7)} ${fixed(y - ry * 0.45)}" fill="none" stroke="#ffc98a" stroke-width="1.6" stroke-linecap="round"/>`;
    };
    const lantern = camp ? `<path d="M 82 52 V 24" stroke="#f8ecd2" stroke-width="2.4"/><circle cx="82" cy="24" r="9" fill="#ffd37a" opacity=".4"/><rect x="78" y="19" width="8" height="10" rx="2" fill="#ffd37a" stroke="#10181b"/>` : "";
    return `<svg class="world-tile__cairn" viewBox="0 0 100 56" aria-hidden="true" focusable="false"><ellipse cx="50" cy="51" rx="40" ry="5" fill="#07181c" opacity=".55"/>${stone(43, 31, 10, "#2d3438")}${stone(29, 23, 8, "#4b555b")}<path class="cairn-band" d="M 30 29 Q 50 37 70 29 L 69 34 Q 50 42 31 34 Z"/>${stone(17, 15, 7, "#6c767b")}${lantern}</svg>`;
  }
  function tileHTML(slot, origin) {
    const box = slot.role === "focus" ? CAMP : SIZE;
    const style = `left:${fixed(slot.cx - box.w / 2 - origin.left)}px;top:${fixed(slot.cy - box.h / 2 - origin.top)}px;transform:scale(${slot.s.toFixed(4)})`;
    if (!slot.item) return `<p class="world-empty" dir="${textDir()}" style="${style}">${esc(t("world.empty." + slot.role))}</p>`;
    const { item, role } = slot;
    const selected = role === "focus";
    const previous = !selected && state.previousId === item.id;
    const roleLabel = t(`world.role.${previous ? "previous" : role}`);
    const type = t("type." + item.type);
    const here = selected ? t("world.youAreHere") : "";
    const label = [formatHeading(item), type, roleLabel, ...(selected ? [t("world.inFocus"), here] : [])].join(", ");
    const marker = previous ? `⚑ ${t("world.previous")}` : selected ? "✦" : role === "up" ? "▼" : "▲";
    return `<button type="button" class="world-tile" dir="${textDir()}" style="${style}" data-node-id="${esc(item.id)}" data-instance-key="${esc(slot.key)}" data-role="${role}" data-type="${item.type}" data-part="${item.part}" data-selected="${selected}"${previous ? ' data-previous="true"' : ""} aria-current="${selected}" aria-label="${esc(label)}" title="${esc(shortText(item.statement, 120))}">
      ${here ? `<span class="you-are-here">${ICONS.leaf}<span>${esc(here)}</span></span>` : ""}
      ${cairnSVG(item, selected)}
      <i class="type-dot" data-type="${item.type}"></i>
      <span class="world-tile__ref">${esc(formatRef(item))}</span>
      <span class="world-tile__type">${esc(type)}</span>
      <span class="waypoint__state" aria-hidden="true">${esc(marker)}</span>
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
  // The photograph and its atmosphere. It is never mirrored.
  function sceneHTML() {
    return `<div class="gw-backdrop" data-world-backdrop aria-hidden="true"><img src="./assets/alpine-ascent.jpg" alt="" draggable="false"></div>
    <div class="gw-mountain" data-world-mountain aria-hidden="true"><i class="gw-grade"></i><i class="gw-alpenglow"></i><i class="gw-shafts"></i><i class="gw-mist gw-mist--high"></i><i class="gw-mist gw-mist--mid"></i><i class="gw-mist gw-mist--low"></i><i class="gw-contours"></i><i class="gw-scrim"></i></div>`;
  }
  function ambientHTML() {
    const r = rng(2718);
    const count = isPhone() ? 8 : 20;
    let html = "";
    for (let i = 0; i < count; i++) {
      const kind = i % 4 === 0 ? "needle" : i % 2 === 0 ? "light" : "snow";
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
      <div class="gw-lang" role="group" aria-label="${esc(t("language.group"))}">${[["en", "language.english"], ["he", "language.hebrew"]].map(([code, key]) => `<button type="button" data-action="set-lang" data-lang="${code}" lang="${code}" aria-pressed="${state.lang === code}">${esc(t(key))}</button>`).join("")}</div>
    </header>
    <nav class="gw-tabs" role="tablist" aria-label="${esc(t("tabs.list"))}">
      <button type="button" role="tab" data-pane="world" aria-selected="true">${esc(t("tabs.world"))}</button>
      <button type="button" role="tab" data-pane="text" aria-selected="false" aria-controls="reading-panel">${esc(t("tabs.text"))}</button>
    </nav>
    <main class="gw-main">
      <section class="gw-stage" data-world-stage aria-label="${esc(t("world.stage.aria"))}">
        ${sceneHTML()}
        <div class="gw-camera" data-world-camera>
          <svg class="gw-paths" data-world-paths aria-hidden="true" focusable="false"></svg>
          <div class="gw-tiles" data-world-tiles></div>
        </div>
        <div class="gw-ambient" data-world-ambient aria-hidden="true">${ambientHTML()}</div>
        <div class="gw-hud" data-world-hud>
          <div class="gw-top" data-hud-top>
          <div class="gw-legend" data-world-legend>
            <div role="group" aria-label="${esc(t("world.legend.types"))}">${TYPE_ORDER.map((type) => `<span><i class="type-dot" data-type="${type}"></i>${esc(t("type." + type))}</span>`).join("")}</div>
            <div role="group" aria-label="${esc(t("world.legend.links"))}"><span><i class="gw-sample-rope" aria-hidden="true"></i>${esc(t("world.legend.proof"))}</span><span><i class="gw-sample-stones" aria-hidden="true"></i>${esc(t("world.legend.sequence"))}</span></div>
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
            <span class="gw-motion-note" data-motion-note hidden>${esc(t("world.motion.note"))}</span>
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
    const stage = stageEl();
    if (!stage.clientWidth) return;
    state.viewWidth = stage.clientWidth;
    // Slight parallax, clamped inside the oversized plate.
    const depth = state.camera === "tilted" ? 0.03 : 0.01;
    const shift = (offset) => fixed(clamp(offset * depth, -18, 18));
    $("[data-world-backdrop] img").style.transform = `translate(${shift(x - stage.clientWidth / 2)}px, ${shift(y - stage.clientHeight / 2)}px)`;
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
    const k = Math.min(1, (w - 32) / bw, Math.max(80, h - top - bottom) / bh);
    // Keep the camp as near its mark as the whole route allows; the climb view looks up from a lower camp.
    const place = (target, min, max) => (min > max ? (min + max) / 2 : clamp(target, min, max));
    state.view = {
      k,
      x: place(w / 2, 16 - box.left * k, w - 16 - box.right * k),
      y: place(h / 2 + (state.camera === "tilted" ? 48 : 0), top - box.top * k, h - bottom - box.bottom * k),
    };
    applyView();
  }
  function resetView() {
    const stage = stageEl();
    if (!stage.clientWidth) return;
    // The camp is the origin of the board.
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
    const svg = $("[data-world-paths]");
    svg.setAttribute("viewBox", `${fixed(art.left)} ${fixed(art.top)} ${fixed(width)} ${fixed(height)}`);
    svg.setAttribute("style", place);
    svg.innerHTML = pathsSVG(layout);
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
    updateMotion();
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function updateMotion() {
    const resting = document.hidden || (isNarrow() && state.mobilePane === "text");
    app.dataset.motion = reducedMotion.matches ? "static" : resting ? "paused" : "running";
    $("[data-motion-note]").hidden = !reducedMotion.matches;
  }
  // Keeps the address shareable without reloading.
  function syncURL() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", state.lang);
      url.searchParams.set("node", state.focusId);
      window.history.replaceState(null, "", url);
    } catch {
      // Some browsers refuse history changes for file:// pages; the preview works without them.
    }
  }
  function mount() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = textDir();
    document.title = t("doc.title");
    app.innerHTML = shellHTML();
    wireStage();
  }
  function setLang(lang) {
    if (lang !== state.lang) {
      state.lang = lang;
      mount();
      syncControls();
      renderWorld();
      if (state.needsView || !state.viewWidth) defaultView();
      else {
        // Same zoom and height; the pan mirrors with the board.
        state.view.x = state.viewWidth - state.view.x;
        applyView();
      }
      syncURL();
    }
    $(`[data-action="set-lang"][data-lang="${lang}"]`).focus({ preventScroll: true });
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
    syncURL();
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
    const { action, part, depth, trailId, nodeId, lang } = control.dataset;
    if (action === "set-lang") setLang(lang);
    else if (action === "back") goHistory(-1, byPointer);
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
    // Bring a keyboard-focused waypoint that is off stage into view.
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
  document.addEventListener("visibilitychange", updateMotion);
  reducedMotion.addEventListener("change", updateMotion);
  window.addEventListener("resize", () => {
    updateMotion();
    const size = sizeClass();
    if (size === lastSize) return;
    lastSize = size;
    $("[data-world-ambient]").innerHTML = ambientHTML();
    rebuild();
  });

  // ---------- Start ----------
  mount();
  rebuild();
})();
