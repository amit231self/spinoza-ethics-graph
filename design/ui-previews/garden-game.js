/* Garden of Reasons — board game preview. Design prototype only; production is separate. */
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
  const TERRAIN_BY_PART = { I: "summit", II: "river", III: "meadow", IV: "forest", V: "observatory" };
  const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };

  const COPY = {
    en: {
      "doc.title": "Garden of Reasons — A game of Spinoza's Ethics",
      "brand.title": "Garden of Reasons",
      "brand.kicker": "A game of Spinoza's Ethics",
      "header.newGame": "New game",
      "header.readerLink": "Reader preview ↗",
      "language.group": "Language",
      "language.english": "English",
      "language.hebrew": "עברית",
      "round.label": "Round {n}",
      "turn.active": "{name}'s turn",
      "ap.label": "Actions {n}",
      "resources.aria": "Resources",
      "resource.insight": "Insight",
      "resource.clarity": "Clarity",
      "resource.joy": "Joy",
      "score.label": "Blessedness",
      "players.title": "Players",
      "players.inquirer": "Inquirer",
      "players.friend": "Friend",
      "players.active": "Active",
      "players.waiting": "Waiting",
      "players.order": "Turn order",
      "players.score": "{n} blessedness",
      "players.aria": "Players and turn order",
      "log.title": "Activity log",
      "log.empty": "Roll the dice to begin.",
      "log.roll": "{name} rolled {a} and {b} — {ap} actions.",
      "log.move": "{name} moved to {ref} (−1 action).",
      "log.claim": "{name} claimed {ref}: +1 insight, +1 blessedness.",
      "log.trace": "{name} traced {ref}: +3 blessedness, +1 clarity, +1 joy, and a card.",
      "log.cardPlayed": "{name} played {card}.",
      "log.cardGainAP": "+2 actions.",
      "log.cardDraw": "Drew a card.",
      "log.cardGainInsight": "+2 insight.",
      "log.cardGainBlessedness": "+2 blessedness.",
      "log.cardGainJoy": "+1 joy.",
      "log.cardNoInsight": "Not enough insight for that card.",
      "log.exchangeStudy": "{name} studied: traded 2 insight for a card.",
      "log.exchangeMeditate": "{name} meditated: traded 2 clarity for 2 actions.",
      "log.exchangeReflect": "{name} reflected: traded 2 joy for 1 blessedness.",
      "log.exchangeBlocked": "Not enough resources for that exchange.",
      "log.endTurn": "{name} ended the turn.",
      "log.turn": "{name}'s turn.",
      "log.trailComplete": "{name} completed the trail!",
      "log.newGame": "A new climb begins on {trail}.",
      "log.handFull": "Hand is full.",
      "log.noActions": "No actions left this turn.",
      "log.rollFirst": "Roll the dice first.",
      "log.claimBlocked": "Nothing to claim here. Trace the trail target instead.",
      "log.traceBlocked": "Stand on the next proof with at least 2 actions, then trace it.",
      "rules.trigger": "How to play",
      "rules.title": "How to play",
      "rules.step1": "Roll two dice to gain actions for the turn.",
      "rules.step2": "Spend 1 action to move your token to a linked hex. Click a linked hex to move.",
      "rules.step3": "Stand on the next proof with 2 actions and choose Trace proof to earn blessedness and advance the trail.",
      "rules.step4": "Claim other hexes for insight, play reason cards, exchange resources, then end your turn. When the trail is complete, the player with the most blessedness wins.",
      "rules.close": "Got it",
      "board.aria": "Hex board of the Garden of Reasons",
      "board.title": "Proof map",
      "trail.label": "Trail",
      "trail.next": "Next proof",
      "trail.progress": "Stop {n} of {total}",
      "trail.target": "Trail target",
      "trail.reward": "Reward: +3 blessedness, +1 clarity, +1 joy, 1 card",
      "trail.complete": "Trail complete",
      "trail.choose": "Choose trail",
      "terrain.summit": "Snow peak",
      "terrain.river": "River valley",
      "terrain.meadow": "Flowering meadow",
      "terrain.forest": "Pine forest",
      "terrain.observatory": "Star observatory",
      "hex.start": "Trailhead",
      "hex.target": "Next proof",
      "hex.claimedBy": "Claimed by {name}",
      "hex.tracedBy": "Traced by {name}",
      "hex.stop": "Trail stop {n}",
      "inspect.default": "Choose a hex to inspect it. Roll the dice, then click a linked hex to move your token.",
      "read.open": "Open source",
      "read.close": "Back to game",
      "dice.title": "Dice tray",
      "dice.prompt": "Roll to gain actions",
      "dice.rolled": "{ap} actions this turn",
      "dice.die.aria": "Die {n}: {value}",
      "dice.die.unknown": "Die {n}: not rolled",
      "exchange.title": "Study & exchange",
      "exchange.aria": "Exchange resources",
      "exchange.study": "Study",
      "exchange.study.cost": "2 insight",
      "exchange.study.gain": "Draw a card",
      "exchange.meditate": "Meditate",
      "exchange.meditate.cost": "2 clarity",
      "exchange.meditate.gain": "+2 actions",
      "exchange.reflect": "Reflect",
      "exchange.reflect.cost": "2 joy",
      "exchange.reflect.gain": "+1 blessedness",
      "objective.title": "Objective",
      "objective.trail": "Trail",
      "objective.next": "Next proof",
      "objective.deck": "Trail objective deck",
      "actions.aria": "Turn actions",
      "action.roll": "Roll dice",
      "action.claim": "Claim",
      "action.trace": "Trace proof",
      "action.end": "End turn",
      "action.roll.title": "Roll two dice to gain actions for this turn.",
      "action.claim.title": "Spend 1 action: gain 1 insight and 1 blessedness.",
      "action.trace.title": "Stand on the next proof with 2 actions: gain 3 blessedness, 1 clarity, 1 joy, and 1 card.",
      "action.end.title": "Pass the turn to the other player. Unused actions are lost.",
      "hand.title": "Reason cards",
      "hand.aria": "Hand of reason cards",
      "hand.empty": "No cards in hand.",
      "hand.play": "Play",
      "hand.play.aria": "Play {card}",
      "hand.cost": "Cost: {n} insight",
      "hand.free": "Free",
      "hand.costAria": "Costs {n} insight",
      "hand.type.axiom": "Axiom",
      "hand.type.definition": "Definition",
      "hand.type.proposition": "Proposition",
      "hand.type.emotion": "Joy",
      "card.sufficient-reason.name": "Sufficient Reason",
      "card.sufficient-reason.desc": "Gain 2 actions.",
      "card.clear-distinction.name": "Clear Distinction",
      "card.clear-distinction.desc": "Draw 1 card.",
      "card.common-notion.name": "Common Notion",
      "card.common-notion.desc": "Gain 2 insight.",
      "card.intuitive-glance.name": "Intuitive Glance",
      "card.intuitive-glance.desc": "Gain 2 blessedness.",
      "card.joyful-step.name": "Joyful Step",
      "card.joyful-step.desc": "Gain 1 joy.",
      "end.title": "Trail complete!",
      "end.subtitle": "The proof has been traced from the first stone to the last.",
      "end.winner": "{name} wins with {score} blessedness.",
      "end.tie": "A shared victory with {score} blessedness each.",
      "end.again": "Play again",
      "end.scores": "Blessedness",
      "end.resources": "Resources",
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
    },
    he: {
      "doc.title": "גן הסיבות — משחק על האתיקה של שפינוזה",
      "brand.title": "גן הסיבות",
      "brand.kicker": "משחק על האתיקה של שפינוזה",
      "header.newGame": "משחק חדש",
      "header.readerLink": "תצוגת קורא ↗",
      "language.group": "שפה",
      "language.english": "English",
      "language.hebrew": "עברית",
      "round.label": "סבב {n}",
      "turn.active": "התור של {name}",
      "ap.label": "פעולות {n}",
      "resources.aria": "משאבים",
      "resource.insight": "תובנה",
      "resource.clarity": "צלילות",
      "resource.joy": "שמחה",
      "score.label": "אושר",
      "players.title": "שחקנים",
      "players.inquirer": "החוקר",
      "players.friend": "חבר",
      "players.active": "בתור",
      "players.waiting": "ממתין",
      "players.order": "סדר התורות",
      "players.score": "{n} אושר",
      "players.aria": "שחקנים וסדר התורות",
      "log.title": "יומן המהלך",
      "log.empty": "הטילו את הקוביות כדי להתחיל.",
      "log.roll": "{name} הטיל {a} ו־{b} — {ap} פעולות.",
      "log.move": "{name} עבר אל {ref} (פעולה אחת פחות).",
      "log.claim": "{name} כבש את {ref}: תובנה אחת ואושר אחד נוספים.",
      "log.trace": "{name} סימן את {ref}: 3 אושר, צלילות אחת, שמחה אחת וכרטיס נוספו.",
      "log.cardPlayed": "{name} שיחק את הכרטיס {card}.",
      "log.cardGainAP": "קבלתם 2 פעולות.",
      "log.cardDraw": "שלפתם כרטיס.",
      "log.cardGainInsight": "קבלתם 2 תובנות.",
      "log.cardGainBlessedness": "הוספתם 2 לאושר.",
      "log.cardGainJoy": "הוספתם 1 לשמחה.",
      "log.cardNoInsight": "אין מספיק תובנה לכרטיס הזה.",
      "log.exchangeStudy": "{name} למד: החליף 2 תובנות בכרטיס.",
      "log.exchangeMeditate": "{name} התבונן: החליף 2 צלילויות ב־2 פעולות.",
      "log.exchangeReflect": "{name} הרהר: החליף 2 שמחות באושר אחד.",
      "log.exchangeBlocked": "אין מספיק משאבים להחלפה הזאת.",
      "log.endTurn": "{name} סיים את התור.",
      "log.turn": "התור של {name}.",
      "log.trailComplete": "{name} השלים את המסלול!",
      "log.newGame": "טיפוס חדש מתחיל במסלול {trail}.",
      "log.handFull": "היד מלאה.",
      "log.noActions": "אין פעולות נוספות בתור.",
      "log.rollFirst": "הטילו קודם את הקוביות.",
      "log.claimBlocked": "אין כאן מה לכבוש. סמנו את יעד המסלול במקום.",
      "log.traceBlocked": "צריך לעמוד על ההוכחה הבאה עם לפחות 2 פעולות כדי לסמן אותה.",
      "rules.trigger": "איך משחקים",
      "rules.title": "איך משחקים",
      "rules.step1": "הטילו שתי קוביות כדי לקבל פעולות לתור.",
      "rules.step2": "הוציאו פעולה אחת כדי להעביר את האסימון למשושה מחובר. לחצו על משושה מחובר כדי לזוז.",
      "rules.step3": "עמדו על ההוכחה הבאה עם 2 פעולות ובחרו סימון הוכחה כדי לקבל אושר ולקדם את המסלול.",
      "rules.step4": "כבשו משושים אחרים לתובנה, שחקו כרטיסי תבונה, החליפו משאבים וסיימו את התור. כשהמסלול הושלם, השחקן עם הכי הרבה אושר מנצח.",
      "rules.close": "הבנתי",
      "board.aria": "לוח המשושים של גן הסיבות",
      "board.title": "מפת ההוכחות",
      "trail.label": "מסלול",
      "trail.next": "ההוכחה הבאה",
      "trail.progress": "תחנה {n} מתוך {total}",
      "trail.target": "יעד המסלול",
      "trail.reward": "פרס: 3 אושר, צלילות אחת, שמחה אחת וכרטיס",
      "trail.complete": "המסלול הושלם",
      "trail.choose": "בחירת מסלול",
      "terrain.summit": "פסגת שלג",
      "terrain.river": "עמק נהר",
      "terrain.meadow": "אחו פורח",
      "terrain.forest": "יער אורנים",
      "terrain.observatory": "מצפה כוכבים",
      "hex.start": "ראש השביל",
      "hex.target": "ההוכחה הבאה",
      "hex.claimedBy": "נכבש על ידי {name}",
      "hex.tracedBy": "סומן על ידי {name}",
      "hex.stop": "תחנה {n} במסלול",
      "inspect.default": "בחרו משושה כדי לבדוק אותו. הטילו את הקוביות ואז לחצו על משושה מחובר כדי להזיז את האסימון.",
      "read.open": "פתח נוסח",
      "read.close": "חזרה למשחק",
      "dice.title": "מגש הקוביות",
      "dice.prompt": "הטילו כדי לקבל פעולות",
      "dice.rolled": "{ap} פעולות בתור",
      "dice.die.aria": "קובייה {n}: {value}",
      "dice.die.unknown": "קובייה {n}: טרם הוטלה",
      "exchange.title": "לימוד והחלפה",
      "exchange.aria": "החלפת משאבים",
      "exchange.study": "לימוד",
      "exchange.study.cost": "2 תובנות",
      "exchange.study.gain": "שליפת כרטיס",
      "exchange.meditate": "התבוננות",
      "exchange.meditate.cost": "2 צלילויות",
      "exchange.meditate.gain": "2 פעולות נוספות",
      "exchange.reflect": "הרהור",
      "exchange.reflect.cost": "2 שמחות",
      "exchange.reflect.gain": "אושר נוסף",
      "objective.title": "משימה",
      "objective.trail": "מסלול",
      "objective.next": "ההוכחה הבאה",
      "objective.deck": "חפיסת יעדי המסלול",
      "actions.aria": "פעולות התור",
      "action.roll": "הטל קוביות",
      "action.claim": "כיבוש",
      "action.trace": "סימון הוכחה",
      "action.end": "סיום התור",
      "action.roll.title": "הטילו שתי קוביות כדי לקבל פעולות לתור.",
      "action.claim.title": "הוציאו פעולה אחת: קבלו תובנה ואושר.",
      "action.trace.title": "עמדו על ההוכחה הבאה עם 2 פעולות: קבלו 3 אושר, צלילות, שמחה וכרטיס.",
      "action.end.title": "העבירו את התור לשחקן האחר. פעולות שלא נוצלו הולכות לאיבוד.",
      "hand.title": "כרטיסי תבונה",
      "hand.aria": "כרטיסי התבונה ביד",
      "hand.empty": "אין כרטיסים ביד.",
      "hand.play": "שחק",
      "hand.play.aria": "שחק את {card}",
      "hand.cost": "עלות: {n} תובנה",
      "hand.free": "חינם",
      "hand.costAria": "עולה {n} תובנה",
      "hand.type.axiom": "אקסיומה",
      "hand.type.definition": "הגדרה",
      "hand.type.proposition": "טענה",
      "hand.type.emotion": "שמחה",
      "card.sufficient-reason.name": "סיבה מספקת",
      "card.sufficient-reason.desc": "קבלו 2 פעולות.",
      "card.clear-distinction.name": "הבחנה בהירה",
      "card.clear-distinction.desc": "שלפו כרטיס אחד.",
      "card.common-notion.name": "מושג משותף",
      "card.common-notion.desc": "קבלו 2 תובנות.",
      "card.intuitive-glance.name": "מבט אינטואיטיבי",
      "card.intuitive-glance.desc": "הוסיפו 2 לאושר.",
      "card.joyful-step.name": "צעד משמח",
      "card.joyful-step.desc": "הוסיפו 1 לשמחה.",
      "end.title": "המסלול הושלם!",
      "end.subtitle": "ההוכחה סומנה מהאבן הראשונה ועד האחרונה.",
      "end.winner": "{name} מנצח עם {score} אושר.",
      "end.tie": "ניצחון משותף: {score} אושר לכל אחד.",
      "end.again": "שחקו שוב",
      "end.scores": "אושר",
      "end.resources": "משאבים",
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
    },
  };

  const CARD_DEFS = {
    "sufficient-reason": { type: "axiom", cost: 1, effect: "ap", log: "log.cardGainAP" },
    "clear-distinction": { type: "definition", cost: 1, effect: "draw", log: "log.cardDraw" },
    "common-notion": { type: "axiom", cost: 1, effect: "insight", log: "log.cardGainInsight" },
    "intuitive-glance": { type: "proposition", cost: 2, effect: "blessedness", log: "log.cardGainBlessedness" },
    "joyful-step": { type: "emotion", cost: 0, effect: "joy", log: "log.cardGainJoy" },
  };
  const START_DECK = [
    "clear-distinction", "sufficient-reason", "common-notion",
    "sufficient-reason", "clear-distinction", "joyful-step",
    "intuitive-glance", "sufficient-reason", "common-notion", "clear-distinction", "intuitive-glance", "joyful-step",
  ];
  const START_HAND_SIZE = 3;
  const HAND_LIMIT = 5;
  const PLAYER_KEYS = ["players.inquirer", "players.friend"];
  const PLAYER_COLORS = ["#d99a2b", "#2f8a83"];

  // ---------- Corpus indexes ----------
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

  // ---------- Helpers ----------
  const app = document.getElementById("gg-app");
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const t = (key, vars = {}) => (COPY[state.lang][key] ?? COPY.en[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  const isPhone = () => window.innerWidth < 700;
  const isNarrow = () => window.innerWidth < 1024;
  const dirSign = () => (state.lang === "he" ? -1 : 1);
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
  const partTitle = (part) => (state.lang === "he" ? PART_HE : PART_EN)[part] || "";
  const compareNodes = (a, b) => PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part) || a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);
  const playerName = (index) => t(PLAYER_KEYS[index]);
  const cardName = (id) => t(`card.${id}.name`);
  const cardDesc = (id) => t(`card.${id}.desc`);
  const trails = () => (state.lang === "he" ? window.PREVIEW_DATA.heTrails : window.PREVIEW_DATA.trails);
  function trailById(id) {
    return (state.lang === "he" ? window.PREVIEW_DATA.heTrails : window.PREVIEW_DATA.trails).find((x) => x.id === id);
  }
  function evidenceLabel(kind) {
    return COPY[state.lang]["evidence." + String(kind).toLowerCase()] || kind;
  }

  // ---------- Initial state & game state ----------
  const params = new URLSearchParams(window.location.search);
  const initialLang = params.get("lang") === "he" ? "he" : "en";
  const requestedTrail = params.get("trail");
  const knownTrailIds = window.PREVIEW_DATA.trails.map((x) => x.id);
  const initialTrail = knownTrailIds.includes(requestedTrail) ? requestedTrail : "geometrical-method";

  const state = {
    lang: initialLang,
    trailId: initialTrail,
    active: 0,
    round: 1,
    rolled: false,
    dice: [0, 0],
    ap: 0,
    insight: [2, 2],
    clarity: [0, 0],
    joy: [0, 0],
    blessedness: [0, 0],
    tokens: ["", ""],
    hands: [[], []],
    deck: [],
    discard: [],
    claimed: {},
    traced: {},
    targetIndex: 0,
    over: false,
    winner: null,
    inspectedId: "",
    readingOpen: false,
    rulesOpen: false,
    hint: "",
    log: [],
    uid: 0,
    board: null,
    focusAfter: null,
    motion: "running",
  };

  // ---------- Hex board ----------
  const HEX_S = 86;
  const HEX_W = Math.sqrt(3) * HEX_S;
  const HEX_H = 2 * HEX_S;
  const VIEW_W = 760;
  const VIEW_H = 700;
  const STOP_PATH = [[-2, 1], [-1, 0], [0, 0], [1, -1], [2, -2], [2, -1]];
  const ALL_CELLS = [];
  for (let q = -2; q <= 2; q++) {
    for (let r = -2; r <= 2; r++) {
      if (Math.abs(q + r) <= 2) ALL_CELLS.push({ q, r });
    }
  }
  const cellKey = (q, r) => `${q},${r}`;
  function axialXY(q, r) {
    return { x: VIEW_W / 2 + Math.sqrt(3) * HEX_S * (q + r / 2), y: VIEW_H / 2 + 1.5 * HEX_S * r };
  }

  function buildBoard(trailId) {
    const trail = window.PREVIEW_DATA.trails.find((x) => x.id === trailId) || window.PREVIEW_DATA.trails[0];
    const stops = trail.stops.map((s) => s.nodeId);
    const stopCells = STOP_PATH.slice(0, stops.length);
    const cellMap = new Map();
    const used = new Set();
    stops.forEach((id, index) => {
      const [q, r] = stopCells[index];
      cellMap.set(cellKey(q, r), { q, r, nodeId: id, stopIndex: index });
      used.add(id);
    });
    // Fill remaining cells with real neighbours by BFS.
    const order = [];
    const queue = [...stops];
    const neighbourList = (id) => {
      const list = [...(INCOMING.get(id) || []).map((e) => e.source), ...(OUTGOING.get(id) || []).map((e) => e.target)];
      return [...new Set(list)].filter((nb) => BY_ID.has(nb) && !used.has(nb)).sort((a, b) => compareNodes(BY_ID.get(a), BY_ID.get(b)));
    };
    while (queue.length && used.size < 19) {
      const id = queue.shift();
      for (const nb of neighbourList(id)) {
        if (used.has(nb)) continue;
        used.add(nb);
        order.push(nb);
        queue.push(nb);
        if (used.size >= 19) break;
      }
    }
    if (used.size < 19) {
      for (const node of [...CORPUS.nodes].sort(compareNodes)) {
        if (used.size >= 19) break;
        if (!used.has(node.id)) { used.add(node.id); order.push(node.id); }
      }
    }
    const emptyCells = ALL_CELLS
      .filter((c) => !cellMap.has(cellKey(c.q, c.r)))
      .sort((a, b) => (Math.abs(a.q) + Math.abs(a.r) + Math.abs(a.q + a.r)) - (Math.abs(b.q) + Math.abs(b.r) + Math.abs(b.q + b.r)) || a.r - b.r || a.q - b.q);
    emptyCells.forEach((cell, index) => {
      if (!order[index]) return;
      cellMap.set(cellKey(cell.q, cell.r), { q: cell.q, r: cell.r, nodeId: order[index], stopIndex: null });
    });
    const terrainCycle = ["summit", "forest", "meadow", "river", "observatory"];
    const hexes = [...cellMap.values()].map((cell, index) => {
      const xy = axialXY(cell.q, cell.r);
      const node = BY_ID.get(cell.nodeId);
      const partIndex = Math.max(0, PART_ORDER.indexOf(node.part));
      const terrain = cell.stopIndex !== null ? (TERRAIN_BY_PART[node.part] || "meadow") : terrainCycle[(partIndex + index) % terrainCycle.length];
      return { ...cell, ...xy, node, terrain };
    });
    const byId = new Map(hexes.map((h) => [h.nodeId, h]));
    const edges = [];
    const edgeSeen = new Set();
    const hexNeighbour = (a, b) => Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs((a.q + a.r) - (b.q + b.r)) === 2;
    for (const edge of CORPUS.edges) {
      if ((edge.kind !== "proof" && edge.kind !== "sequence") || edge.source === edge.target) continue;
      if (!byId.has(edge.source) || !byId.has(edge.target)) continue;
      if (!hexNeighbour(byId.get(edge.source), byId.get(edge.target))) continue;
      const key = `${edge.source}>${edge.target}:${edge.kind}`;
      if (edgeSeen.has(key)) continue;
      edgeSeen.add(key);
      edges.push({ from: edge.source, to: edge.target, kind: edge.kind });
    }
    return { trail, stops, hexes, byId, edges };
  }
  function adjacent(a, b) {
    if (!a || !b || a === b) return false;
    return state.board.edges.some((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a));
  }
  function trail() {
    return trailById(state.trailId) || trails()[0];
  }
  function targetId() {
    const board = state.board;
    if (!board) return "";
    return board.stops[state.targetIndex] || board.stops[board.stops.length - 1];
  }

  // ---------- Game setup ----------
  function addLog(key, vars = {}) {
    state.log.unshift({ key, vars });
    if (state.log.length > 30) state.log.length = 30;
  }
  function logText(entry) {
    const vars = {};
    for (const [k, v] of Object.entries(entry.vars || {})) {
      if (v && typeof v === "object") {
        if ("player" in v) vars[k] = playerName(v.player);
        else if ("node" in v) vars[k] = formatRef(BY_ID.get(v.node));
        else if ("trail" in v) vars[k] = trailById(v.trail)?.title || v.trail;
        else if ("card" in v) vars[k] = cardName(v.card);
      } else vars[k] = v;
    }
    return t(entry.key, vars);
  }
  function shuffleDiscardIntoDeck() {
    if (state.deck.length || !state.discard.length) return;
    state.deck = state.discard.splice(0).reverse();
  }
  function drawCard(player, logKey, logVars) {
    if (state.hands[player].length >= HAND_LIMIT) {
      addLog("log.handFull");
      if (logKey) addLog(logKey, logVars || { player: { player } });
      return false;
    }
    shuffleDiscardIntoDeck();
    if (!state.deck.length) return false;
    const cardId = state.deck.shift();
    state.hands[player].push({ uid: ++state.uid, cardId });
    if (logKey) addLog(logKey, logVars || { player: { player } });
    return true;
  }
  function newGame(trailId = state.trailId, options = {}) {
    const nextTrail = knownTrailIds.includes(trailId) ? trailId : "geometrical-method";
    state.trailId = nextTrail;
    state.board = buildBoard(nextTrail);
    state.active = 0;
    state.round = 1;
    state.rolled = false;
    state.dice = [0, 0];
    state.ap = 0;
    state.insight = [2, 2];
    state.clarity = [0, 0];
    state.joy = [0, 0];
    state.blessedness = [0, 0];
    state.tokens = [state.board.stops[0], state.board.stops[0]];
    state.deck = [...START_DECK];
    state.hands = [[], []];
    state.discard = [];
    state.claimed = {};
    state.traced = {};
    state.targetIndex = 0;
    state.over = false;
    state.winner = null;
    state.rulesOpen = false;
    state.readingOpen = false;
    state.uid = 0;
    state.hint = "";
    state.log = [];
    for (let i = 0; i < START_HAND_SIZE; i++) state.hands[0].push({ uid: ++state.uid, cardId: state.deck.shift() });
    for (let i = 0; i < START_HAND_SIZE; i++) state.hands[1].push({ uid: ++state.uid, cardId: state.deck.shift() });
    state.inspectedId = state.tokens[0];
    addLog("log.newGame", { trail: { trail: nextTrail } });
    addLog("log.turn", { name: { player: 0 } });
    if (!options.keepFocus) state.focusAfter = null;
  }
  function syncURL() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", state.lang);
      url.searchParams.set("trail", state.trailId);
      window.history.replaceState(null, "", url);
    } catch {
      /* file URLs may reject history updates in some browsers */
    }
  }

  // ---------- Terrain art ----------
  function terrainBody(terrain) {
    switch (terrain) {
      case "summit":
        return `<rect width="149" height="172" fill="#cfe4ec"/>
          <circle cx="116" cy="34" r="14" fill="#ffe6a6"/>
          <path d="M0 120 L36 66 L58 92 L86 42 L112 84 L132 62 L149 100 L149 172 L0 172Z" fill="#7d98a6"/>
          <path d="M86 42 L99 64 L92 66 L87 62 L82 69 L72 63 Z M36 66 L48 84 L42 86 L36 82 L30 88 L23 82 Z M132 62 L141 78 L135 80 L130 76 L125 81 L119 75 Z" fill="#f9f6eb"/>
          <path d="M0 124 C28 110 48 128 72 116 C98 104 122 124 149 108 L149 172 L0 172Z" fill="#e9eee6"/>
          <path d="M10 132 L22 112 L34 132Z M32 136 L47 110 L62 136Z M100 138 L114 114 L128 138Z" fill="#3d664c"/>
          <path d="M0 150 C30 138 58 156 90 142 C116 132 132 142 149 136 L149 172 L0 172Z" fill="#f7f5ec"/>
          <path d="M18 128 C30 140 42 146 58 150 M92 132 C108 138 122 140 138 136" fill="none" stroke="#263a33" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>`;
      case "river":
        return `<rect width="149" height="172" fill="#a9c47a"/>
          <path d="M0 36 C24 26 40 40 64 32 C92 22 118 36 149 24 L149 0 L0 0Z" fill="#c6d68c"/>
          <path d="M70 0 C58 28 86 42 68 68 C52 92 82 104 70 126 C60 146 84 158 76 172 L116 172 C122 150 96 140 108 116 C120 92 92 84 106 58 C118 34 94 20 104 0Z" fill="#56aebd"/>
          <path d="M82 8 C74 28 96 42 82 62 C68 84 94 100 82 122 C72 140 94 154 88 168" fill="none" stroke="#d9f2ef" stroke-width="2.2" stroke-dasharray="7 8" stroke-linecap="round" opacity=".85"/>
          <ellipse cx="94" cy="72" rx="10" ry="5" fill="#8a7a5a"/><ellipse cx="87" cy="102" rx="7" ry="4" fill="#b3a27a"/><ellipse cx="104" cy="136" rx="9" ry="4.5" fill="#8a7a5a"/>
          <path d="M30 128 L40 110 L50 128Z M38 140 L50 118 L62 140Z" fill="#3c6a4d"/>
          <circle cx="34" cy="58" r="4" fill="#f3c8c2"/><circle cx="118" cy="146" r="4" fill="#f5dc8a"/>`;
      case "forest":
        return `<rect width="149" height="172" fill="#a9c47c"/>
          <path d="M0 132 C34 112 60 132 90 116 C118 102 136 112 149 104 L149 172 L0 172Z" fill="#8aad65"/>
          <g fill="#2f5a40"><path d="M20 112 L34 66 L48 112Z"/><path d="M14 126 L34 92 L54 126Z"/><path d="M46 122 L62 58 L78 122Z"/><path d="M40 140 L62 100 L84 140Z"/><path d="M80 116 L96 66 L112 116Z"/><path d="M74 132 L96 92 L118 132Z"/><path d="M104 134 L122 86 L140 134Z"/></g>
          <g fill="#4d7c54"><path d="M26 118 L34 88 L42 118Z"/><path d="M54 128 L62 96 L70 128Z"/><path d="M88 122 L96 94 L104 122Z"/><path d="M112 140 L122 108 L132 140Z"/></g>
          <rect x="32" y="126" width="4" height="16" rx="1" fill="#6f5236"/><rect x="60" y="136" width="4" height="18" rx="1" fill="#6f5236"/><rect x="94" y="128" width="4" height="16" rx="1" fill="#6f5236"/>
          <path d="M0 150 C28 144 52 158 84 146 C112 136 134 148 149 142 L149 172 L0 172Z" fill="#c8b27c"/>`;
      case "observatory":
        return `<rect width="149" height="172" fill="#b9b7d9"/>
          <circle cx="36" cy="34" r="12" fill="#fff3c9"/>
          <g fill="#fff7dc"><circle cx="94" cy="28" r="2"/><circle cx="118" cy="46" r="2.4"/><circle cx="128" cy="24" r="1.8"/><circle cx="76" cy="46" r="1.8"/></g>
          <path d="M0 118 C28 94 54 106 82 86 C108 68 128 84 149 72 L149 172 L0 172Z" fill="#7e7fa8"/>
          <path d="M0 144 C34 122 66 140 98 122 C120 110 136 118 149 112 L149 172 L0 172Z" fill="#5d6a7e"/>
          <path d="M68 98 L68 48 L86 48 L86 98Z" fill="#efe3c4"/>
          <path d="M63 48 C63 32 91 32 91 48Z" fill="#4f6a92"/>
          <rect x="74" y="58" width="7" height="10" rx="3" fill="#2c4560"/>
          <path d="M77 36 L77 26 L89 30 L77 34" fill="none" stroke="#263a33" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      default:
        return `<rect width="149" height="172" fill="#cbd486"/>
          <path d="M0 74 C30 56 56 74 84 62 C110 52 130 66 149 56 L149 172 L0 172Z" fill="#b4c574"/>
          <path d="M0 122 C34 104 62 126 92 110 C118 98 136 108 149 102 L149 172 L0 172Z" fill="#9db867"/>
          <circle cx="112" cy="34" r="13" fill="#ffe3a0"/>
          <path d="M24 118 C24 96 30 82 36 68 C42 82 48 96 48 118Z" fill="#6f9a5a"/><path d="M36 118 L36 142" stroke="#6d5436" stroke-width="4" stroke-linecap="round"/>
          <g fill="#f6bfc4"><circle cx="64" cy="104" r="4"/><circle cx="80" cy="92" r="3.4"/><circle cx="96" cy="118" r="4"/></g>
          <g fill="#f8e08f"><circle cx="58" cy="132" r="3.4"/><circle cx="88" cy="140" r="3.8"/><circle cx="118" cy="98" r="3.4"/><circle cx="30" cy="86" r="3"/></g>
          <g fill="#fff7e3"><circle cx="72" cy="72" r="3"/><circle cx="128" cy="128" r="3.4"/><circle cx="44" cy="148" r="3"/></g>`;
    }
  }
  function hexArt(terrain, index) {
    const clipId = `gg-hexclip-${index}`;
    return `<svg class="hex-art" viewBox="0 0 149 172" aria-hidden="true" focusable="false">
      <defs><clipPath id="${clipId}"><polygon points="74.5,2 144,41 144,131 74.5,170 5,131 5,41"/></clipPath></defs>
      <g clip-path="url(#${clipId})">${terrainBody(terrain)}</g>
      <polygon points="74.5,2 144,41 144,131 74.5,170 5,131 5,41" fill="none" stroke="#263a33" stroke-width="2.6" stroke-linejoin="round"/>
    </svg>`;
  }

  // ---------- Icons ----------
  const ICONS = {
    hex: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6 20.2 7.3v9.4L12 21.4 3.8 16.7V7.3Z" fill="currentColor"/><path d="M12 6.5 16.5 9v6L12 17.5 7.5 15V9Z" fill="#f5e8c9"/></svg>`,
    insight: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.8 12S6.2 6.2 12 6.2 21.2 12 21.2 12 17.8 17.8 12 17.8 2.8 12 2.8 12Z" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
    clarity: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5 19 12l-7 9.5L5 12Z" fill="currentColor"/><path d="M12 2.5 15 12l-3 9.5L9 12Z" fill="#fff" opacity=".28"/></svg>`,
    joy: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.5 4.5c-8 0-13 3.6-13 9.6 0 2.2 1.3 4 3.4 4.6C15 17 18.6 12 19.5 4.5Z" fill="currentColor"/><path d="M5 20c2.4-4.2 5.6-7.2 10-9.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.4v2.6M12 19v2.6M2.4 12H5M19 12h2.6M5.2 5.2 7 7M17 17l1.8 1.8M18.8 5.2 17 7M7 17l-1.8 1.8"/></g></svg>`,
    die: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>`,
    scroll: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.5h10a2 2 0 0 1 2 2V17a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 17V6.5A2 2 0 0 1 7 4.5Z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M9 9h6M9 12.5h6M9 16h4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    flag: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 21V3.5M6 4.5h11l-2.4 4 2.4 4H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    book: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5c2.8-.8 5.4-.4 8 1.2 2.6-1.6 5.2-2 8-1.2v13c-2.8-.8-5.4-.4-8 1.2-2.6-1.6-5.2-2-8-1.2Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M12 6.7v13" stroke="currentColor" stroke-width="1.9"/></svg>`,
  };

  // ---------- Rendering: top bar ----------
  function topbarHTML() {
    const active = state.active;
    const scoreChips = [0, 1].map((p) => `<span class="score-chip${p === active ? " is-active" : ""}" data-score="${p}"><i style="background:${PLAYER_COLORS[p]}"></i>${esc(playerName(p))} <b>${state.blessedness[p]}</b></span>`).join("");
    return `<header class="gg-top" data-topbar>
      <div class="gg-brand">
        <span class="gg-brand__mark">${ICONS.hex}</span>
        <div><h1>${esc(t("brand.title"))}</h1><p>${esc(t("brand.kicker"))}</p></div>
      </div>
      <div class="gg-pills">
        <span class="gg-pill gg-pill--round" data-round>${esc(t("round.label", { n: state.round }))}</span>
        <span class="gg-pill gg-pill--turn" data-turn-label>${esc(t("turn.active", { name: playerName(active) }))}</span>
        <span class="gg-pill gg-pill--ap" data-ap>${esc(t("ap.label", { n: state.ap }))}</span>
      </div>
      <div class="gg-resources" role="group" aria-label="${esc(t("resources.aria"))}">
        <span class="gg-res gg-res--insight" title="${esc(t("resource.insight"))}">${ICONS.insight}<span class="gg-sr">${esc(t("resource.insight"))}</span><b data-resource="insight">${state.insight[active]}</b></span>
        <span class="gg-res gg-res--clarity" title="${esc(t("resource.clarity"))}">${ICONS.clarity}<span class="gg-sr">${esc(t("resource.clarity"))}</span><b data-resource="clarity">${state.clarity[active]}</b></span>
        <span class="gg-res gg-res--joy" title="${esc(t("resource.joy"))}">${ICONS.joy}<span class="gg-sr">${esc(t("resource.joy"))}</span><b data-resource="joy">${state.joy[active]}</b></span>
      </div>
      <div class="gg-scores" aria-label="${esc(t("score.label"))}"><span class="gg-scores__label">${ICONS.sun}${esc(t("score.label"))}</span>${scoreChips}</div>
      <div class="gg-lang" role="group" aria-label="${esc(t("language.group"))}">${[["en", "language.english"], ["he", "language.hebrew"]].map(([code, key]) => `<button type="button" data-action="set-lang" data-lang="${code}" lang="${code}" aria-pressed="${state.lang === code}">${esc(t(key))}</button>`).join("")}</div>
      <button type="button" class="gg-btn gg-btn--ghost" data-action="new-game" title="${esc(t("header.newGame"))}">${esc(t("header.newGame"))}</button>
    </header>`;
  }

  // ---------- Rendering: left column ----------
  function playersHTML() {
    const cards = [0, 1].map((p) => `<div class="player-card${p === state.active ? " is-active" : ""}" data-player="${p}" data-active="${p === state.active}">
      <span class="player-avatar" style="--pc:${PLAYER_COLORS[p]}" aria-hidden="true">${p === 0 ? "I" : "F"}</span>
      <div class="player-main"><strong>${esc(playerName(p))}</strong><span>${esc(t("players.score", { n: state.blessedness[p] }))}</span></div>
      <span class="player-status">${esc(t(p === state.active ? "players.active" : "players.waiting"))}</span>
    </div>`).join("");
    return `<section class="gg-panel gg-players" data-players aria-label="${esc(t("players.aria"))}">
      <div class="gg-panel__head"><h2>${esc(t("players.title"))}</h2><span class="gg-panel__badge">${esc(t("players.order"))}</span></div>
      ${cards}
    </section>`;
  }
  function logHTML() {
    const entries = state.log.length
      ? state.log.map((entry) => `<li class="log-entry">${esc(logText(entry))}</li>`).join("")
      : `<li class="log-entry log-entry--empty">${esc(t("log.empty"))}</li>`;
    return `<section class="gg-panel gg-log" data-log-panel>
      <div class="gg-panel__head"><h2>${esc(t("log.title"))}</h2><button type="button" class="gg-linkbtn" data-action="toggle-rules" aria-haspopup="dialog" aria-expanded="${state.rulesOpen}">${esc(t("rules.trigger"))}</button></div>
      <ul class="gg-log__list" data-log>${entries}</ul>
      <div class="gg-log__foot">${ICONS.flag}<span>${esc(t("trail.progress", { n: Math.min(state.targetIndex + 1, state.board ? state.board.stops.length : 1), total: state.board ? state.board.stops.length : 5 }))}</span></div>
    </section>`;
  }

  // ---------- Rendering: hex board ----------
  function linkGeometry(edge) {
    const a = state.board.byId.get(edge.from);
    const b = state.board.byId.get(edge.to);
    const mirror = (x) => (state.lang === "he" ? VIEW_W - x : x);
    const ax = mirror(a.x), ay = a.y, bx = mirror(b.x), by = b.y;
    const dx = bx - ax, dy = by - ay;
    const dist = Math.hypot(dx, dy) || 1;
    const trim = Math.min(38, dist * 0.26);
    const bxOffset = edge.kind === "sequence" ? 4 : -4;
    const nx = -dy / dist * bxOffset, ny = dx / dist * bxOffset;
    const sx = ax + (dx / dist) * trim + nx, sy = ay + (dy / dist) * trim + ny;
    const ex = bx - (dx / dist) * (trim + 8) + nx, ey = by - (dy / dist) * (trim + 8) + ny;
    const mx = (sx + ex) / 2 - (dy / dist) * (edge.kind === "sequence" ? 10 : 6), my = (sy + ey) / 2 + (dx / dist) * 6;
    return { d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, sx, sy, ex, ey };
  }
  function linksHTML() {
    const markers = `<defs>
      <marker id="gg-arrow" viewBox="0 0 10 10" refX="8.2" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 9 5 0 10Z" fill="#263a33"/></marker>
    </defs>`;
    const paths = state.board.edges.map((edge) => {
      const g = linkGeometry(edge);
      if (edge.kind === "sequence") {
        return `<g class="hex-link hex-link--sequence" data-edge-from="${esc(edge.from)}" data-edge-to="${esc(edge.to)}" data-edge-kind="sequence">
          <path d="${g.d}" fill="none" stroke="#33483e" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.5 8" marker-end="url(#gg-arrow)"/>
        </g>`;
      }
      return `<g class="hex-link hex-link--proof" data-edge-from="${esc(edge.from)}" data-edge-to="${esc(edge.to)}" data-edge-kind="proof">
        <path d="${g.d}" fill="none" stroke="#263a33" stroke-width="10" stroke-linecap="round"/>
        <path d="${g.d}" fill="none" stroke="#f0c166" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 4" marker-end="url(#gg-arrow)"/>
      </g>`;
    }).join("");
    return `<svg class="gg-links" data-hex-links viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${markers}${paths}</svg>`;
  }
  function hexPosition(hex) {
    const mirror = (x) => (state.lang === "he" ? VIEW_W - x : x);
    return { cx: mirror(hex.x), cy: hex.y };
  }
  function tokenSlot(index, hex, otherHex) {
    const pos = hexPosition(BY_ID.get(hex) ? state.board.byId.get(hex) : state.board.hexes[0]);
    const same = otherHex && otherHex === hex;
    const offset = same ? (index === 0 ? -15 : 15) : 0;
    const label = `${playerName(index)} — ${formatRef(BY_ID.get(hex))}`;
    return `<span class="player-token" data-player-token="${index}" data-player="${index}" data-node-id="${esc(hex)}" style="left:${((pos.cx + offset) / VIEW_W * 100).toFixed(2)}%;top:${((pos.cy - 4) / VIEW_H * 100).toFixed(2)}%;--pc:${PLAYER_COLORS[index]}" aria-label="${esc(label)}" title="${esc(label)}"><i>${index === 0 ? "I" : "F"}</i></span>`;
  }
  function hexBoardHTML() {
    const board = state.board;
    const tgt = targetId();
    const btnHtml = board.hexes.map((hex, idx) => {
      const pos = hexPosition(hex);
      const selected = state.inspectedId === hex.nodeId;
      const isTarget = hex.nodeId === tgt && !state.over ? "true" : "false";
      const claimedBy = state.claimed[hex.nodeId];
      const tracedBy = state.traced[hex.nodeId];
      const hasToken = state.tokens.includes(hex.nodeId);
      const classes = ["hex", `hex--${hex.terrain}`, selected ? "is-inspected" : "", isTarget === "true" ? "is-target" : "", tracedBy !== undefined ? "is-traced" : ""].filter(Boolean).join(" ");
      const aria = [
        formatRef(hex.node),
        t("type." + hex.node.type),
        t("terrain." + hex.terrain),
        hex.stopIndex !== null ? t("hex.stop", { n: hex.stopIndex + 1 }) : "",
        isTarget === "true" ? t("hex.target") : "",
        tracedBy !== undefined ? t("hex.tracedBy", { name: playerName(tracedBy) }) : claimedBy !== undefined ? t("hex.claimedBy", { name: playerName(claimedBy) }) : "",
        hasToken ? t("players.active") : "",
      ].filter(Boolean).join(", ");
      return `<button type="button" class="${classes}" data-hex data-node-id="${esc(hex.nodeId)}" data-part="${hex.node.part}" data-type="${hex.node.type}" data-terrain="${hex.terrain}"${hex.stopIndex !== null ? ` data-stop="${hex.stopIndex + 1}"` : ""} data-target="${isTarget}"${claimedBy !== undefined ? ` data-claimed-by="${claimedBy}"` : ""}${tracedBy !== undefined ? ` data-traced-by="${tracedBy}"` : ""} data-selected="${selected}" aria-label="${esc(aria)}" aria-pressed="${selected}" style="left:${((pos.cx - HEX_W / 2) / VIEW_W * 100).toFixed(2)}%;top:${((pos.cy - HEX_H / 2) / VIEW_H * 100).toFixed(2)}%;width:${(HEX_W / VIEW_W * 100).toFixed(2)}%;height:${(HEX_H / VIEW_H * 100).toFixed(2)}%">
        ${hexArt(hex.terrain, idx)}
      </button>`;
    }).join("");
    const labels = board.hexes.map((hex) => {
      const pos = hexPosition(hex);
      const isTarget = hex.nodeId === tgt && !state.over;
      const claimedBy = state.claimed[hex.nodeId];
      const tracedBy = state.traced[hex.nodeId];
      const badge = hex.stopIndex !== null ? `<span class="hex-badge${isTarget ? " is-target" : ""}${tracedBy !== undefined ? " is-done" : ""}" data-stop-badge="${hex.stopIndex + 1}">${tracedBy !== undefined ? "✓" : hex.stopIndex + 1}</span>` : "";
      const seal = tracedBy !== undefined
        ? `<span class="hex-seal" style="--pc:${PLAYER_COLORS[tracedBy]}">${ICONS.flag}</span>`
        : claimedBy !== undefined ? `<span class="hex-seal" style="--pc:${PLAYER_COLORS[claimedBy]}">✦</span>` : "";
      const pennant = isTarget ? `<span class="hex-pennant"><i></i>${esc(t("hex.target"))}</span>` : "";
      return `<div class="hex-label-wrap" data-node-id="${esc(hex.nodeId)}" style="left:${(pos.cx / VIEW_W * 100).toFixed(2)}%;top:${((pos.cy + 42) / VIEW_H * 100).toFixed(2)}%">
        <span class="hex-plaque"><i class="type-dot" data-type="${hex.node.type}"></i><span>${esc(formatRef(hex.node))}</span></span>
        ${badge}${seal}${pennant}
      </div>`;
    }).join("");
    const tokens = tokenSlot(0, state.tokens[0], state.tokens[1]) + tokenSlot(1, state.tokens[1], state.tokens[0]);
    return `<div class="gg-board" data-hex-board data-trail="${esc(state.trailId)}">
      <div class="gg-hexes" data-hex-layer>${btnHtml}</div>
      ${linksHTML()}
      <div class="gg-hex-labels" aria-hidden="true">${labels}${tokens}</div>
    </div>`;
  }
  function inspectHTML() {
    const node = BY_ID.get(state.inspectedId);
    if (!node) return "";
    const hint = state.hint ? `<p class="gg-inspect__hint" role="status">${esc(t(state.hint))}</p>` : "";
    return `<div class="gg-inspect" data-inspect>
      <div class="gg-inspect__main">
        <span class="gg-inspect__ref"><i class="type-dot" data-type="${node.type}"></i><span data-inspect-ref>${esc(formatRef(node))}</span><em data-inspect-type>${esc(t("type." + node.type))}</em></span>
        <p class="gg-inspect__text" data-inspect-text><span lang="en" dir="ltr">${esc(node.statement)}</span></p>
        ${hint}
      </div>
      <button type="button" class="gg-btn gg-btn--book" data-action="open-source">${ICONS.book}<span>${esc(t("read.open"))}</span></button>
    </div>`;
  }
  function trailPathHTML() {
    const board = state.board;
    return `<ol class="gg-trail-steps" aria-label="${esc(t("trail.label"))}">${board.stops.map((id, index) => {
      const node = BY_ID.get(id);
      const done = state.traced[id] !== undefined;
      const current = index === state.targetIndex && !state.over;
      return `<li class="gg-trail-step${done ? " is-done" : ""}${current ? " is-current" : ""}" data-trail-stop="${index + 1}" data-state="${done ? "done" : current ? "current" : "upcoming"}"><span>${done ? "✓" : index + 1}</span><small>${esc(formatRef(node))}</small></li>`;
    }).join("")}</ol>`;
  }
  function boardPanelHTML() {
    const tr = trail();
    const tgt = BY_ID.get(targetId());
    return `<section class="gg-panel gg-board-panel" data-board-panel aria-label="${esc(t("board.aria"))}">
      <div class="gg-board-head">
        <div class="gg-board-head__title"><span class="gg-kicker">${esc(t("trail.label"))}</span><h2 data-trail-title>${esc(tr.title)}</h2></div>
        ${trailPathHTML()}
      </div>
      <div class="gg-board-wrap">
        ${hexBoardHTML()}
        ${state.over ? endOverlayHTML() : ""}
      </div>
      ${inspectHTML()}
    </section>`;
  }

  // ---------- Rendering: right column ----------
  function dieHTML(index) {
    const value = state.dice[index];
    const pipsByValue = {
      1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]],
      4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
      6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
    };
    const pips = value ? (pipsByValue[value] || []).map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join("") : `<b>?</b>`;
    const aria = value ? t("dice.die.aria", { n: index + 1, value }) : t("dice.die.unknown", { n: index + 1 });
    return `<div class="gg-die${value ? " is-rolled" : ""}" data-die="${index}" data-value="${value || 0}" role="img" aria-label="${esc(aria)}">${pips}</div>`;
  }
  function diceHTML() {
    return `<section class="gg-panel gg-dice" data-dice-tray aria-label="${esc(t("dice.title"))}">
      <div class="gg-panel__head"><h2>${esc(t("dice.title"))}</h2></div>
      <div class="gg-dice__tray">${dieHTML(0)}${dieHTML(1)}</div>
      <p class="gg-dice__status" data-dice-status>${esc(state.rolled ? t("dice.rolled", { ap: state.dice[0] + state.dice[1] }) : t("dice.prompt"))}</p>
    </section>`;
  }
  function exchangeHTML() {
    const a = state.active;
    const canStudy = !state.over && state.insight[a] >= 2 && state.hands[a].length < HAND_LIMIT;
    const canMeditate = !state.over && state.clarity[a] >= 2;
    const canReflect = !state.over && state.joy[a] >= 2;
    const item = (action, key, costKey, gainKey, enabled) => `<button type="button" class="gg-exchange__btn" data-action="${action}" ${enabled ? "" : "disabled"}>
      <span class="gg-exchange__name">${esc(t(key))}</span>
      <span class="gg-exchange__flow"><span class="gg-cost">${esc(t(costKey))}</span><span class="gg-arrow">→</span><span class="gg-gain">${esc(t(gainKey))}</span></span>
    </button>`;
    return `<section class="gg-panel gg-exchange" data-exchange aria-label="${esc(t("exchange.aria"))}">
      <div class="gg-panel__head"><h2>${esc(t("exchange.title"))}</h2></div>
      <div class="gg-exchange__list">
        ${item("exchange-study", "exchange.study", "exchange.study.cost", "exchange.study.gain", canStudy)}
        ${item("exchange-meditate", "exchange.meditate", "exchange.meditate.cost", "exchange.meditate.gain", canMeditate)}
        ${item("exchange-reflect", "exchange.reflect", "exchange.reflect.cost", "exchange.reflect.gain", canReflect)}
      </div>
    </section>`;
  }
  function objectiveHTML() {
    const tr = trail();
    const tgt = BY_ID.get(targetId());
    const done = state.targetIndex;
    const total = state.board.stops.length;
    const options = [window.PREVIEW_DATA.trails, window.PREVIEW_DATA.heTrails][state.lang === "he" ? 1 : 0];
    return `<section class="gg-panel gg-objective" data-objective aria-label="${esc(t("objective.deck"))}">
      <div class="gg-panel__head"><h2>${esc(t("objective.title"))}</h2><span class="gg-panel__badge">${ICONS.scroll}</span></div>
      <div class="gg-objective__card">
        <span class="gg-objective__kicker">${esc(t("objective.trail"))}</span>
        <strong>${esc(tr.title)}</strong>
        <span class="gg-objective__progress" data-trail-progress>${esc(t("trail.progress", { n: Math.min(done + 1, total), total }))}</span>
        <div class="gg-objective__next"><span>${esc(t("objective.next"))}</span><b data-trail-target>${esc(formatRef(tgt))}</b><small>${esc(t("type." + tgt.type))}</small></div>
        <p class="gg-objective__reward">${esc(t("trail.reward"))}</p>
        <div class="gg-objective__bar" aria-hidden="true">${state.board.stops.map((id, i) => `<i class="${i < done ? "is-done" : i === done && !state.over ? "is-current" : ""}"></i>`).join("")}</div>
      </div>
      <label class="gg-trail-select"><span>${esc(t("trail.choose"))}</span>
        <select data-trail-select aria-label="${esc(t("trail.choose"))}">${options.map((item) => `<option value="${esc(item.id)}"${item.id === state.trailId ? " selected" : ""}>${esc(item.title)}</option>`).join("")}</select>
      </label>
    </section>`;
  }

  // ---------- Rendering: bottom dock ----------
  function actionsHTML() {
    const o = state.over;
    const hexId = state.tokens[state.active];
    const tgt = targetId();
    const canClaim = !o && state.rolled && state.ap >= 1 && state.claimed[hexId] === undefined && state.traced[hexId] === undefined && hexId !== tgt;
    const canTrace = !o && state.rolled && state.ap >= 2 && hexId === tgt && state.traced[hexId] === undefined;
    return `<div class="gg-actions" data-actions role="group" aria-label="${esc(t("actions.aria"))}">
      <button type="button" class="gg-btn gg-btn--roll" data-action="roll" ${!o && !state.rolled ? "" : "disabled"} title="${esc(t("action.roll.title"))}">${ICONS.die}<span>${esc(t("action.roll"))}</span></button>
      <button type="button" class="gg-btn" data-action="claim" ${canClaim ? "" : "disabled"} title="${esc(t("action.claim.title"))}">${esc(t("action.claim"))}</button>
      <button type="button" class="gg-btn gg-btn--primary" data-action="trace" ${canTrace ? "" : "disabled"} title="${esc(t("action.trace.title"))}">${esc(t("action.trace"))}</button>
      <button type="button" class="gg-btn gg-btn--end" data-action="end-turn" ${o ? "disabled" : ""} title="${esc(t("action.end.title"))}">${esc(t("action.end"))}</button>
    </div>`;
  }
  function handHTML() {
    const cards = state.hands[state.active];
    const active = state.active;
    const list = cards.length ? cards.map((card) => {
      const def = CARD_DEFS[card.cardId];
      const name = cardName(card.cardId);
      const affordable = !state.over && state.insight[active] >= def.cost;
      const costText = def.cost ? t("hand.cost", { n: def.cost }) : t("hand.free");
      const playAria = t("hand.play.aria", { card: name });
      return `<article class="game-card game-card--${def.type}" data-card-id="${esc(card.cardId)}" data-instance="${card.uid}">
        <div class="game-card__ribbon"><span>${esc(t("hand.type." + def.type))}</span><i class="type-dot" data-type="${def.type}"></i></div>
        <div class="game-card__art game-card__art--${def.type}" aria-hidden="true">${ICONS.scroll}</div>
        <span class="game-card__cost${def.cost ? "" : " is-free"}" aria-label="${esc(def.cost ? t("hand.costAria", { n: def.cost }) : t("hand.free"))}">${def.cost ? def.cost : "0"}</span>
        <h3>${esc(name)}</h3>
        <p>${esc(cardDesc(card.cardId))}</p>
        <div class="game-card__foot"><small>${esc(costText)}</small><button type="button" class="gg-btn gg-btn--play" data-action="play-card" data-card-uid="${card.uid}" aria-label="${esc(playAria)}" ${affordable ? "" : "disabled"}>${esc(t("hand.play"))}</button></div>
      </article>`;
    }).join("") : `<p class="gg-hand__empty">${esc(t("hand.empty"))}</p>`;
    return `<section class="gg-hand" data-hand aria-label="${esc(t("hand.aria"))}">
      <div class="gg-hand__head"><h2>${esc(t("hand.title"))}</h2><span>${esc(playerName(active))}</span></div>
      <div class="gg-hand__cards">${list}</div>
    </section>`;
  }

  // ---------- Rendering: overrides & drawer ----------
  function sourceHTML(item) {
    const sections = item.sections || [];
    const parts = [];
    for (let index = 0; index < sections.length; index++) {
      const section = sections[index];
      const label = COPY[state.lang]["section." + section.kind] || section.label || section.kind;
      const body = (section.segments || []).map((seg) => {
        if (typeof seg === "string") return esc(seg);
        const target = BY_ID.get(seg.target);
        if (!target) return esc(seg.text);
        return `<button type="button" class="cite" data-cite-target="${esc(target.id)}" aria-label="${esc(`${seg.text} — ${formatHeading(target)}`)}">${esc(seg.text)}</button>`;
      }).join("");
      parts.push(`<section class="source-section" data-section-kind="${esc(section.kind)}">${label ? `<h3>${esc(label)}</h3>` : ""}<p class="source-body${index === 0 && section.kind === "statement" ? " source-body--statement" : ""}" lang="en" dir="ltr">${body}</p></section>`);
    }
    if (item.footnotes && item.footnotes.length) {
      const notes = item.footnotes.map((note) => `<p class="source-body footnote" lang="en" dir="ltr"><sup>[${esc(note.marker)}]</sup> ${(note.segments || []).map((seg) => (typeof seg === "string" ? esc(seg) : esc(seg.text))).join("")}</p>`).join("");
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
    return `<li><button type="button" class="conn-entry" data-node-id="${esc(item.id)}">
      <span class="conn-ref"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span>
      <span class="conn-label">${esc(printedLabel(item))}</span>
      <span class="conn-kind">${esc(kindLabel)}</span>
      ${evidence && evidence.length ? `<span class="conn-evidence">${esc(evidence.map(evidenceLabel).join(", "))}</span>` : ""}
    </button></li>`;
  }
  function connectionsHTML(focusId) {
    const depends = (INCOMING.get(focusId) || []).map((e) => ({ item: BY_ID.get(e.source), kind: e.kind, evidence: e.evidence || [] })).filter((x) => x.item).sort((a, b) => compareNodes(a.item, b.item) || a.kind.localeCompare(b.kind));
    const leads = (OUTGOING.get(focusId) || []).map((e) => ({ item: BY_ID.get(e.target), kind: e.kind, evidence: e.evidence || [] })).filter((x) => x.item).sort((a, b) => compareNodes(a.item, b.item) || a.kind.localeCompare(b.kind));
    const mentions = mentionsFor(focusId).map((m) => ({ ...m, kind: "mention" }));
    const groups = [
      { key: "dependsOn", title: t("connections.dependsOn"), empty: t("connections.dependsOn.empty"), entries: depends },
      { key: "leadsTo", title: t("connections.leadsTo"), empty: t("connections.leadsTo.empty"), entries: leads },
      { key: "mentioned", title: t("connections.mentioned"), empty: t("connections.mentioned.empty"), entries: mentions },
    ];
    return groups.map((group) => `<section class="conn-group" data-group="${group.key}" aria-label="${esc(group.title)}"><h3>${esc(group.title)} <span class="conn-count">(${group.entries.length})</span></h3>${group.entries.length ? `<ul class="conn-list">${group.entries.map(connectionEntryHTML).join("")}</ul>` : `<p class="conn-empty">${esc(group.empty)}</p>`}</section>`).join("");
  }
  function drawerHTML() {
    if (!state.readingOpen) return "";
    const item = BY_ID.get(state.inspectedId);
    if (!item) return "";
    return `<div class="gg-drawer-scrim" data-action="close-source"></div>
      <aside class="gg-drawer" id="reading-panel" data-reading-panel data-open="true" role="complementary" aria-label="${esc(t("reading.aria"))}">
        <header class="gg-drawer__head">
          <div><span class="gg-drawer__kicker">${esc(t("reading.aria"))}</span><p class="gg-drawer__refs"><span class="reading-ref" data-part="${item.part}"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span><span class="reading-type" data-type="${item.type}"><i class="type-dot" data-type="${item.type}"></i>${esc(t("type." + item.type))}</span></p></div>
          <button type="button" class="gg-btn gg-btn--close" data-action="close-source" aria-label="${esc(t("read.close"))}">${ICONS.close}<span>${esc(t("read.close"))}</span></button>
        </header>
        <div class="gg-drawer__scroll">
          <h2 tabindex="-1">${esc(formatHeading(item))}</h2>
          <p class="gg-drawer__part">${esc(partTitle(item.part))}</p>
          <p class="source-notice">${esc(t("reading.source.notice"))}</p>
          ${sourceHTML(item)}
          <div class="gg-drawer__connections">${connectionsHTML(item.id)}</div>
        </div>
      </aside>`;
  }
  function rulesHTML() {
    if (!state.rulesOpen) return "";
    return `<div class="gg-modal-scrim" data-action="close-rules"></div>
      <section class="gg-modal" data-rules role="dialog" aria-modal="true" aria-labelledby="gg-rules-title">
        <div class="gg-modal__head"><h2 id="gg-rules-title">${esc(t("rules.title"))}</h2><button type="button" class="gg-btn gg-btn--close" data-action="close-rules" aria-label="${esc(t("rules.close"))}">${ICONS.close}</button></div>
        <ol class="gg-rules">${["rules.step1", "rules.step2", "rules.step3", "rules.step4"].map((k) => `<li>${esc(t(k))}</li>`).join("")}</ol>
        <button type="button" class="gg-btn gg-btn--primary" data-action="close-rules">${esc(t("rules.close"))}</button>
      </section>`;
  }
  function endOverlayHTML() {
    const w = state.winner;
    const lead = w === "tie" ? t("end.tie", { score: state.blessedness[0] }) : t("end.winner", { name: playerName(w), score: state.blessedness[w] });
    const rows = [0, 1].map((p) => `<div class="gg-end__row" data-end-score="${p}"><span class="player-avatar" style="--pc:${PLAYER_COLORS[p]}" aria-hidden="true">${p === 0 ? "I" : "F"}</span><strong>${esc(playerName(p))}</strong><span>${ICONS.sun}${state.blessedness[p]}</span><small>${esc(t("resource.insight"))} ${state.insight[p]} · ${esc(t("resource.clarity"))} ${state.clarity[p]} · ${esc(t("resource.joy"))} ${state.joy[p]}</small></div>`).join("");
    return `<div class="gg-end" data-end-overlay role="dialog" aria-modal="true" aria-labelledby="gg-end-title">
      <div class="gg-end__card">
        <span class="gg-end__burst" aria-hidden="true">${ICONS.sun}</span>
        <p class="gg-kicker">${esc(t("trail.complete"))}</p>
        <h2 id="gg-end-title" data-end-title>${esc(t("end.title"))}</h2>
        <p class="gg-end__sub">${esc(t("end.subtitle"))}</p>
        <p class="gg-end__winner" data-end-winner>${esc(lead)}</p>
        <div class="gg-end__scores">${rows}</div>
        <button type="button" class="gg-btn gg-btn--primary gg-btn--again" data-action="play-again">${esc(t("end.again"))}</button>
      </div>
    </div>`;
  }

  // ---------- Full render ----------
  function render() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "he" ? "rtl" : "ltr";
    document.title = t("doc.title");
    app.dataset.lang = state.lang;
    app.dataset.trail = state.trailId;
    app.dataset.activePlayer = String(state.active);
    app.dataset.over = String(state.over);
    app.dataset.motion = state.motion;
    app.innerHTML = `<div class="gg-shell">
      ${topbarHTML()}
      <div class="gg-grid">
        <aside class="gg-col gg-col--left">${playersHTML()}${logHTML()}</aside>
        <main class="gg-col gg-col--center">
          ${boardPanelHTML()}
          <section class="gg-dock">${actionsHTML()}${handHTML()}</section>
        </main>
        <aside class="gg-col gg-col--right">${diceHTML()}${exchangeHTML()}${objectiveHTML()}</aside>
      </div>
      ${rulesHTML()}${drawerHTML()}
    </div>`;
    if (state.focusAfter) {
      const selector = state.focusAfter;
      state.focusAfter = null;
      requestAnimationFrame(() => { const el = app.querySelector(selector); if (el && !el.disabled) el.focus({ preventScroll: true }); });
    }
  }

  // ---------- Game actions ----------
  function rollDice() {
    if (state.over || state.rolled) return;
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    state.dice = [d1, d2];
    state.rolled = true;
    state.ap = d1 + d2;
    state.hint = "";
    addLog("log.roll", { name: { player: state.active }, a: d1, b: d2, ap: state.ap });
  }
  function clickHex(id) {
    if (!BY_ID.has(id)) return;
    state.inspectedId = id;
    state.hint = "";
    if (state.over) return;
    const active = state.active;
    const current = state.tokens[active];
    if (id !== current && adjacent(current, id)) {
      if (!state.rolled) { state.hint = "log.rollFirst"; return; }
      if (state.ap < 1) { state.hint = "log.noActions"; return; }
      state.ap -= 1;
      state.tokens[active] = id;
      addLog("log.move", { name: { player: active }, ref: { node: id } });
    }
  }
  function claimHex() {
    if (state.over) return;
    const active = state.active;
    const hexId = state.tokens[active];
    if (!state.rolled || state.ap < 1 || state.claimed[hexId] !== undefined || state.traced[hexId] !== undefined || hexId === targetId()) {
      state.hint = "log.claimBlocked";
      return;
    }
    state.ap -= 1;
    state.insight[active] += 1;
    state.blessedness[active] += 1;
    state.claimed[hexId] = active;
    addLog("log.claim", { name: { player: active }, ref: { node: hexId } });
  }
  function traceProof() {
    if (state.over) return;
    const active = state.active;
    const tgt = targetId();
    if (!state.rolled || state.ap < 2 || state.tokens[active] !== tgt || state.traced[tgt] !== undefined) {
      state.hint = "log.traceBlocked";
      return;
    }
    state.ap -= 2;
    state.traced[tgt] = active;
    state.blessedness[active] += 3;
    state.clarity[active] += 1;
    state.joy[active] += 1;
    drawCard(active);
    addLog("log.trace", { name: { player: active }, ref: { node: tgt } });
    const total = state.board.stops.length;
    if (state.targetIndex >= total - 1) {
      state.over = true;
      if (state.blessedness[0] > state.blessedness[1]) state.winner = 0;
      else if (state.blessedness[1] > state.blessedness[0]) state.winner = 1;
      else state.winner = "tie";
      state.hint = "";
      addLog("log.trailComplete", { name: { player: active } });
      state.focusAfter = '[data-action="play-again"]';
    } else {
      state.targetIndex += 1;
      state.hint = "";
    }
  }
  function playCard(uid) {
    if (state.over) return;
    const active = state.active;
    const index = state.hands[active].findIndex((c) => c.uid === Number(uid));
    if (index < 0) return;
    const card = state.hands[active][index];
    const def = CARD_DEFS[card.cardId];
    if (state.insight[active] < def.cost) {
      addLog("log.cardNoInsight");
      return;
    }
    state.insight[active] -= def.cost;
    state.hands[active].splice(index, 1);
    state.discard.push(card.cardId);
    addLog("log.cardPlayed", { name: { player: active }, card: card.cardId });
    if (def.effect === "ap") state.ap += 2;
    else if (def.effect === "draw") drawCard(active);
    else if (def.effect === "insight") state.insight[active] += 2;
    else if (def.effect === "blessedness") state.blessedness[active] += 2;
    else if (def.effect === "joy") state.joy[active] += 1;
    addLog(def.log);
  }
  function endTurn() {
    if (state.over) return;
    const active = state.active;
    addLog("log.endTurn", { name: { player: active } });
    state.active = 1 - active;
    if (state.active === 0) state.round += 1;
    state.rolled = false;
    state.dice = [0, 0];
    state.ap = 0;
    state.hint = "";
    addLog("log.turn", { name: { player: state.active } });
  }
  function exchange(kind) {
    if (state.over) return;
    const a = state.active;
    if (kind === "study") {
      if (state.insight[a] < 2 || state.hands[a].length >= HAND_LIMIT) { addLog("log.exchangeBlocked"); return; }
      state.insight[a] -= 2;
      drawCard(a);
      addLog("log.exchangeStudy", { name: { player: a } });
    } else if (kind === "meditate") {
      if (state.clarity[a] < 2) { addLog("log.exchangeBlocked"); return; }
      state.clarity[a] -= 2;
      state.ap += 2;
      addLog("log.exchangeMeditate", { name: { player: a } });
    } else if (kind === "reflect") {
      if (state.joy[a] < 2) { addLog("log.exchangeBlocked"); return; }
      state.joy[a] -= 2;
      state.blessedness[a] += 1;
      addLog("log.exchangeReflect", { name: { player: a } });
    }
  }
  function setLang(lang) {
    if (lang !== "en" && lang !== "he") return;
    state.lang = lang;
    syncURL();
    render();
    const btn = app.querySelector(`[data-action="set-lang"][data-lang="${lang}"]`);
    if (btn) btn.focus({ preventScroll: true });
  }
  function openSource() {
    state.readingOpen = true;
    state.focusAfter = '[data-reading-panel] [data-action="close-source"]';
  }
  function closeSource() {
    state.readingOpen = false;
    state.focusAfter = '[data-action="open-source"]';
  }
  function inspectNode(id) {
    if (!BY_ID.has(id)) return;
    state.inspectedId = id;
    if (state.readingOpen) state.focusAfter = '[data-reading-panel] h2';
  }

  // ---------- Events ----------
  app.addEventListener("click", (event) => {
    const target = event.target;
    const actionEl = target.closest("[data-action]");
    if (actionEl && !actionEl.disabled) {
      const action = actionEl.dataset.action;
      if (action === "set-lang") { setLang(actionEl.dataset.lang); return; }
      if (action === "new-game") { newGame(state.trailId); state.focusAfter = '[data-action="roll"]'; render(); return; }
      if (action === "roll") { rollDice(); render(); return; }
      if (action === "claim") { claimHex(); render(); return; }
      if (action === "trace") { traceProof(); render(); return; }
      if (action === "end-turn") { endTurn(); render(); return; }
      if (action === "play-card") { playCard(actionEl.dataset.cardUid); render(); return; }
      if (action === "exchange-study") { exchange("study"); render(); return; }
      if (action === "exchange-meditate") { exchange("meditate"); render(); return; }
      if (action === "exchange-reflect") { exchange("reflect"); render(); return; }
      if (action === "open-source") { openSource(); render(); return; }
      if (action === "close-source") { closeSource(); render(); return; }
      if (action === "toggle-rules") { state.rulesOpen = true; state.focusAfter = '[data-rules] [data-action="close-rules"]'; render(); return; }
      if (action === "close-rules") { state.rulesOpen = false; state.focusAfter = '[data-action="toggle-rules"]'; render(); return; }
      if (action === "play-again") { newGame(state.trailId); state.focusAfter = '[data-action="roll"]'; render(); return; }
    }
    const cite = target.closest(".cite");
    if (cite) { inspectNode(cite.dataset.citeTarget); render(); return; }
    const conn = target.closest(".conn-entry");
    if (conn) { inspectNode(conn.dataset.nodeId); render(); return; }
    const hexBtn = target.closest(".hex");
    if (hexBtn) { clickHex(hexBtn.dataset.nodeId); render(); return; }
    const trailSelect = target.closest("[data-trail-select]");
    if (trailSelect) return;
  });
  app.addEventListener("change", (event) => {
    const select = event.target.closest("[data-trail-select]");
    if (!select) return;
    newGame(select.value);
    state.focusAfter = '[data-action="roll"]';
    syncURL();
    render();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (state.rulesOpen) { state.rulesOpen = false; state.focusAfter = '[data-action="toggle-rules"]'; render(); return; }
    if (state.readingOpen) { closeSource(); render(); }
  });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function updateMotion() {
    state.motion = reducedMotion.matches ? "static" : "running";
    app.dataset.motion = state.motion;
  }
  reducedMotion.addEventListener("change", updateMotion);

  // ---------- Start ----------
  updateMotion();
  newGame(initialTrail);
  syncURL();
  render();
})();
