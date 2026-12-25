/* Garden of Reasons — The Pop-up Quest (release build for ethics-game.231self.com, English).
   Same playable rules as the bilingual preview, staged as a pop-up book that opens into 3D paper hexes.
   Self-contained release: reads the bundled corpus and trails; no network requests at runtime. */
(() => {
  "use strict";
  const CORPUS = window.GARDEN_DATA.corpus;
  const BY_ID = new Map(CORPUS.nodes.map((n) => [n.id, n]));
  const ART = window.POPUP_ART;
  const ICONS = ART.icons;
  const COPY = window.GARDEN_COPY_EN;
  const VERSION = window.GARDEN_VERSION || "0.1.0";
  const PART_ORDER = ["I", "II", "III", "IV", "V"];
  const PART_EN = {
    I: "Concerning God",
    II: "On the Nature and Origin of the Mind",
    III: "On the Origin and Nature of the Emotions",
    IV: "Of Human Bondage, or the Strength of the Emotions",
    V: "Of the Power of the Understanding, or of Human Freedom",
  };
  const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  const ROMAN_NUM = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];

  // Copy that exists only in this pop-up draft. Shared game copy stays in GARDEN_COPY_EN.
  const EXTRA = {
    "doc.title": "Garden of Reasons — The Pop-up Quest through Spinoza's Ethics",
    "brand.kicker": "A pop-up quest through Spinoza's Ethics",
    "cover.kicker": "A pop-up quest",
    "cover.subtitle": "through Spinoza's Ethics",
    "cover.meta": "Two players · Nineteen folding hexes · Four trails",
    "cover.open": "Open the book",
    "cover.hint": "Click the cover or the ribbon to unfold the board",
    "fortune.kicker": "Fortune",
    "players.kicker": "Turn order",
    "rules.geometry": "Geometry of reasons: the page rises from definitions and axioms at the roots to later propositions above. Gold stitches and threads are proof references; teal ones are sequence references. Select any tile to light its direct reasons, or choose a reason chip to follow the argument.",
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
  const PLAYER_COLORS = ["#e2b25e", "#57bdb2"];
  const PLAYER_BG = ["#b8862f", "#237f7a"];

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
  const t = (key, vars = {}) => (EXTRA[key] ?? COPY[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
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
    return needed ? ` (${node.group})` : "";
  }
  function printedLabel(node) {
    if (node.id === "III-E-GENERAL") return "General Definition of the Emotions";
    return `${node.printedLabel}${qualifier(node)}`;
  }
  const formatRef = (node) => node.ref;
  const formatHeading = (node) => `Part ${node.part} ${printedLabel(node)}`;
  const compareNodes = (a, b) => PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part) || a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);
  const playerName = (index) => t(PLAYER_KEYS[index]);
  const cardName = (id) => t(`card.${id}.name`);
  const cardDesc = (id) => t(`card.${id}.desc`);
  const trailById = (id) => window.GARDEN_DATA.trails.find((x) => x.id === id);
  function evidenceLabel(kind) {
    return COPY["evidence." + String(kind).toLowerCase()] || kind;
  }

  // ---------- State ----------
  const params = new URLSearchParams(window.location.search);
  const requestedTrail = params.get("trail");
  const knownTrailIds = window.GARDEN_DATA.trails.map((x) => x.id);
  const initialTrail = knownTrailIds.includes(requestedTrail) ? requestedTrail : "geometrical-method";
  const startOpen = params.get("open") === "1" || params.has("trail");

  const state = {
    phase: startOpen ? "open" : "closed",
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

  // ---------- Hex board geometry, in book-spread pixels ----------
  const HEX_S = 86;
  const HEX_W = Math.sqrt(3) * HEX_S;
  const HEX_H = 2 * HEX_S;
  const VIEW_W = 760;
  const VIEW_H = 700;
  const SPREAD_W = 860;
  const SPREAD_H = 740;
  const PAGE_X = 50;
  const PAGE_Y = 20;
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

  // Order of reasons: a tile's Part comes first, then its layer (definitions and axioms at the roots,
  // derived propositions above), then its printed number.
  const TYPE_LAYER = { definition: 0, axiom: 1, postulate: 2, lemma: 3, proposition: 4, emotion: 5 };
  function logicalRank(node) {
    return [PART_ORDER.indexOf(node.part), TYPE_LAYER[node.type] ?? 4, printedNumber(node) ?? 0, node.sortOrder || 0];
  }
  function compareByRank(a, b) {
    const A = logicalRank(a), B = logicalRank(b);
    for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return A[i] - B[i];
    return a.id.localeCompare(b.id);
  }
  const rankAttr = (node) => logicalRank(node).slice(0, 3).join(".");

  function buildBoard(trailId) {
    const trail = window.GARDEN_DATA.trails.find((x) => x.id === trailId) || window.GARDEN_DATA.trails[0];
    const stops = trail.stops.map((s) => s.nodeId);
    const stopCells = STOP_PATH.slice(0, stops.length);
    const cellMap = new Map();
    const used = new Set();
    stops.forEach((id, index) => {
      const [q, r] = stopCells[index];
      cellMap.set(cellKey(q, r), { q, r, nodeId: id, stopIndex: index });
      used.add(id);
    });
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
    // Extra tiles are placed by the order of reasons: the lowest ranks settle in the bottom rows
    // (roots) and later propositions rise toward the top row (crown). Trail stops keep their fixed
    // ascending path, so the quest always climbs the page.
    const fillCells = ALL_CELLS
      .filter((c) => !cellMap.has(cellKey(c.q, c.r)))
      .sort((a, b) => b.r - a.r || a.q - b.q);
    const rankedFill = order.slice(0, fillCells.length).sort((a, b) => compareByRank(BY_ID.get(a), BY_ID.get(b)));
    fillCells.forEach((cell, index) => {
      if (!rankedFill[index]) return;
      cellMap.set(cellKey(cell.q, cell.r), { q: cell.q, r: cell.r, nodeId: rankedFill[index], stopIndex: null });
    });
    // Fixed 19-tile terrain rhythm: each landscape appears three or four times, balanced across the map.
    const terrainRhythm = ["summit", "forest", "river", "meadow", "observatory", "meadow", "summit", "river", "forest", "observatory", "forest", "meadow", "summit", "observatory", "river", "meadow", "forest", "observatory", "summit"];
    const terrainSeen = {};
    const hexes = [...cellMap.values()].map((cell, index) => {
      const xy = axialXY(cell.q, cell.r);
      const node = BY_ID.get(cell.nodeId);
      const terrain = terrainRhythm[index % terrainRhythm.length];
      terrainSeen[terrain] = (terrainSeen[terrain] || 0) + 1;
      const flip = terrainSeen[terrain] % 2 === 0;
      return { ...cell, x: xy.x, y: xy.y, sx: PAGE_X + xy.x, sy: PAGE_Y + xy.y, node, terrain, flip };
    });
    // Stagger the pop-up entrance from the gutter outward.
    const outward = [...hexes].sort((a, b) => Math.hypot(a.x - VIEW_W / 2, a.y - VIEW_H / 2) - Math.hypot(b.x - VIEW_W / 2, b.y - VIEW_H / 2) || a.y - b.y || a.x - b.x);
    const popOrder = new Map(outward.map((h, i) => [h.nodeId, i]));
    const byId = new Map(hexes.map((h) => [h.nodeId, h]));
    const edges = [];
    const edgeSeen = new Set();
    const hexNeighbour = (a, b) => Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs((a.q + a.r) - (b.q + b.r)) === 2;
    const trailLinks = new Set();
    for (let i = 0; i < stops.length - 1; i++) trailLinks.add(`${stops[i]}>${stops[i + 1]}`);
    for (const edge of CORPUS.edges) {
      if ((edge.kind !== "proof" && edge.kind !== "sequence") || edge.source === edge.target) continue;
      if (!byId.has(edge.source) || !byId.has(edge.target)) continue;
      const key = `${edge.source}>${edge.target}:${edge.kind}`;
      if (edgeSeen.has(key)) continue;
      edgeSeen.add(key);
      // Every real relation between two tiles on the page is kept. Neighbours become stitches on the
      // paper; distant pairs become threads that arc over the pop-up landscape.
      edges.push({
        from: edge.source,
        to: edge.target,
        kind: edge.kind,
        adjacent: hexNeighbour(byId.get(edge.source), byId.get(edge.target)),
        trail: trailLinks.has(`${edge.source}>${edge.target}`),
      });
    }
    return { trail, stops, hexes, byId, edges, popOrder };
  }
  function adjacent(a, b) {
    if (!a || !b || a === b) return false;
    // Movement follows paper neighbours only; distant links are shown as threads but cannot be walked.
    return state.board.edges.some((e) => e.adjacent && ((e.from === a && e.to === b) || (e.from === b && e.to === a)));
  }
  const trail = () => trailById(state.trailId) || window.GARDEN_DATA.trails[0];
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
      url.searchParams.set("trail", state.trailId);
      window.history.replaceState(null, "", url);
    } catch {
      /* file URLs may reject history updates in some browsers */
    }
  }

  // ---------- Rendering: cover scene ----------
  function coverCopyHTML() {
    return `<div class="gg-cover-copy">
      <p class="gg-cover-kicker">${esc(EXTRA["cover.kicker"])}</p>
      <h1><span>Garden</span><em>of</em><span>Reasons</span></h1>
      <div class="gg-cover-rule" aria-hidden="true"><i></i></div>
      <p class="gg-cover-sub">${esc(EXTRA["cover.subtitle"])}</p>
    </div>`;
  }
  function coverSceneHTML() {
    return `<div class="gg-cover-scene" data-cover-scene>
      <div class="gg-cover-glow" aria-hidden="true"></div>
      <div class="gg-cover-wrap">
        <div class="gg-cover-book" data-action="open-book">
          <div class="gg-cover-pages" aria-hidden="true"></div>
          <div class="gg-cover-spine" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="gg-cover-front">
            ${ART.coverOrnament()}
            ${coverCopyHTML()}
          </div>
        </div>
        <button type="button" class="gg-ribbon" data-action="open-book" aria-label="${esc(EXTRA["cover.open"])}"><i aria-hidden="true">${ICONS.star}</i><span aria-hidden="true">Open the<br>book</span></button>
      </div>
      <p class="gg-cover-meta">${esc(EXTRA["cover.meta"])}</p>
      <p class="gg-cover-hint">${esc(EXTRA["cover.hint"])}</p>
      <p class="gg-cover-version">Garden of Reasons <b>v${esc(VERSION)}</b> · <a href="https://github.com/amit231self/spinoza-ethics-graph" target="_blank" rel="noopener">Open source</a> · <a href="https://ethics-spinoza.231self.com" target="_blank" rel="noopener">Study reader</a></p>
    </div>`;
  }
  function liftHTML() {
    return `<div class="gg-lift" aria-hidden="true">
      <div class="gg-lift__cover">
        <div class="gg-lift__front">${ART.coverOrnament()}<span class="gg-lift__title">Garden of Reasons</span></div>
        <div class="gg-lift__back"></div>
      </div>
    </div>`;
  }

  // ---------- Rendering: top bar ----------
  function topbarHTML() {
    const active = state.active;
    const scoreChips = [0, 1].map((p) => `<span class="score-chip${p === active ? " is-active" : ""}" data-score="${p}" style="--pc:${PLAYER_COLORS[p]}"><i class="score-gem"></i><span>${esc(playerName(p))}</span><b>${state.blessedness[p]}</b></span>`).join("");
    const roundNum = ROMAN_NUM[state.round] || String(state.round);
    return `<header class="pp-top" data-topbar>
      <div class="pp-brand">
        <span class="pp-brand__mark">${ART.brandMark}</span>
        <div><h1>${esc(t("brand.title"))}</h1><p>${esc(EXTRA["brand.kicker"])}</p></div>
      </div>
      <div class="pp-hud" aria-label="Turn status">
        <span class="hud-round" data-round aria-label="${esc(t("round.label", { n: state.round }))}"><i>${esc(t("round.label", { n: "" }).trim())}</i><b>${roundNum}</b></span>
        <span class="hud-sep"></span>
        <span class="hud-turn" data-turn-label><span class="hud-turn__dot" style="--pc:${PLAYER_COLORS[active]}"></span>${esc(t("turn.active", { name: playerName(active) }))}</span>
        <span class="hud-sep"></span>
        <span class="hud-ap" data-ap aria-label="${esc(t("ap.label", { n: state.ap }))}"><b>${state.ap}</b><i>${esc(t("ap.label", { n: "" }).trim())}</i></span>
      </div>
      <div class="pp-top__right">
        <div class="pp-resources" role="group" aria-label="${esc(t("resources.aria"))}">
          <span class="res-chip res-chip--insight" title="${esc(t("resource.insight"))}">${ICONS.insight}<span class="pp-sr">${esc(t("resource.insight"))}</span><b data-resource="insight">${state.insight[active]}</b></span>
          <span class="res-chip res-chip--clarity" title="${esc(t("resource.clarity"))}">${ICONS.clarity}<span class="pp-sr">${esc(t("resource.clarity"))}</span><b data-resource="clarity">${state.clarity[active]}</b></span>
          <span class="res-chip res-chip--joy" title="${esc(t("resource.joy"))}">${ICONS.joy}<span class="pp-sr">${esc(t("resource.joy"))}</span><b data-resource="joy">${state.joy[active]}</b></span>
        </div>
        <div class="pp-scores" aria-label="${esc(t("score.label"))}">
          <span class="pp-scores__label">${ICONS.sun}<span>${esc(t("score.label"))}</span></span>
          ${scoreChips}
        </div>
        <button type="button" class="pp-btn pp-btn--ghost" data-action="new-game" title="${esc(t("header.newGame"))}">${esc(t("header.newGame"))}</button>
      </div>
    </header>`;
  }

  // ---------- Rendering: left column ----------
  function playersHTML() {
    const cards = [0, 1].map((p) => `<div class="player-card${p === state.active ? " is-active" : ""}" data-player="${p}" data-active="${p === state.active}">
      <span class="player-piece" style="--pc:${PLAYER_COLORS[p]}" aria-hidden="true">${ART.pawn(p)}</span>
      <div class="player-main"><strong>${esc(playerName(p))}</strong><span>${esc(t("players.score", { n: state.blessedness[p] }))}</span></div>
      <span class="player-status">${esc(t(p === state.active ? "players.active" : "players.waiting"))}</span>
    </div>`).join("");
    return `<section class="pp-paper pp-players" data-players aria-label="${esc(t("players.aria"))}">
      <div class="pp-paper__head"><h2>${esc(t("players.title"))}</h2><span class="pp-paper__kicker">${esc(EXTRA["players.kicker"])}</span></div>
      <div class="pp-players__list">${cards}</div>
    </section>`;
  }
  function logHTML() {
    const entries = state.log.length
      ? state.log.map((entry, index) => `<li class="log-entry${index === 0 ? " is-latest" : ""}"><i class="log-pip" aria-hidden="true"></i><span>${esc(logText(entry))}</span></li>`).join("")
      : `<li class="log-entry log-entry--empty"><span>${esc(t("log.empty"))}</span></li>`;
    const stops = state.board ? state.board.stops.length : 5;
    return `<section class="pp-paper pp-log" data-log-panel>
      <div class="pp-paper__head"><h2>${esc(t("log.title"))}</h2><button type="button" class="pp-linkbtn" data-action="toggle-rules" aria-haspopup="dialog" aria-expanded="${state.rulesOpen}">${esc(t("rules.trigger"))}</button></div>
      <ul class="pp-log__list" data-log>${entries}</ul>
      <div class="pp-log__foot">${ICONS.flag}<span>${esc(t("trail.progress", { n: Math.min(state.targetIndex + 1, stops), total: stops }))}</span><i class="pp-log__foot-line"></i></div>
    </section>`;
  }

  // ---------- Rendering: pop-up hex board ----------
  function linkGeometry(edge) {
    const a = state.board.byId.get(edge.from);
    const b = state.board.byId.get(edge.to);
    const dx = b.sx - a.sx, dy = b.sy - a.sy;
    const dist = Math.hypot(dx, dy) || 1;
    const start = Math.min(50, dist * 0.34);
    const end = Math.min(start + 10, dist * 0.46);
    const nx = -dy / dist, ny = dx / dist;
    const bend = edge.kind === "sequence" ? 5 : -4;
    const sx = a.sx + (dx / dist) * start, sy = a.sy + (dy / dist) * start;
    const ex = b.sx - (dx / dist) * end, ey = b.sy - (dy / dist) * end;
    const mx = (sx + ex) / 2 + nx * bend, my = (sy + ey) / 2 + ny * bend;
    return { d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}` };
  }
  function linksHTML() {
    const markers = `<defs>
      <marker id="pp-arrow-proof" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.4" markerHeight="5.4" orient="auto-start-reverse"><path d="M0 .8 9 5 0 9.2Z" fill="#fbe3aa"/></marker>
      <marker id="pp-arrow-seq" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse"><path d="M0 .8 9 5 0 9.2Z" fill="#c7f1ea"/></marker>
    </defs>`;
    const paths = state.board.edges.filter((edge) => edge.adjacent).map((edge) => {
      const g = linkGeometry(edge);
      const trail = edge.trail ? " is-trail" : "";
      if (edge.kind === "sequence") {
        return `<g class="hex-link hex-link--sequence${trail}" data-edge-from="${esc(edge.from)}" data-edge-to="${esc(edge.to)}" data-edge-kind="sequence"${edge.trail ? ' data-edge-trail="true"' : ""}>
          <path class="hex-link__under" d="${g.d}"/><path class="hex-link__line" d="${g.d}" marker-end="url(#pp-arrow-seq)"/>
        </g>`;
      }
      return `<g class="hex-link hex-link--proof${trail}" data-edge-from="${esc(edge.from)}" data-edge-to="${esc(edge.to)}" data-edge-kind="proof"${edge.trail ? ' data-edge-trail="true"' : ""}>
        <path class="hex-link__under" d="${g.d}"/><path class="hex-link__line" d="${g.d}" marker-end="url(#pp-arrow-proof)"/>
      </g>`;
    }).join("");
    return `<svg class="gg-links" data-hex-links viewBox="0 0 ${SPREAD_W} ${SPREAD_H}" aria-hidden="true" focusable="false">${markers}${paths}</svg>`;
  }
  // Real relations between non-neighbouring tiles rise off the page as threads over the pop-up scene.
  function threadGeometry(edge) {
    const a = state.board.byId.get(edge.from);
    const b = state.board.byId.get(edge.to);
    if (!a || !b) return null;
    const dx = b.sx - a.sx, dy = b.sy - a.sy;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist, uy = dy / dist;
    const trimS = Math.min(46, dist * 0.3), trimE = Math.min(50, dist * 0.34);
    const sx = a.sx + ux * trimS, sy = a.sy + uy * trimS;
    const ex = b.sx - ux * trimE, ey = b.sy - uy * trimE;
    let nx = -uy, ny = ux;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const bend = Math.min(54, 22 + dist * 0.045);
    let cx = (sx + ex) / 2 + nx * bend, cy = (sy + ey) / 2 + ny * bend;
    cx = Math.max(14, Math.min(SPREAD_W - 14, cx));
    cy = Math.max(8, cy);
    return { d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, sx, sy };
  }
  function threadsHTML() {
    const focus = state.inspectedId;
    if (!focus || !state.board.byId.has(focus)) return "";
    const list = state.board.edges.filter((edge) => !edge.adjacent && (edge.from === focus || edge.to === focus));
    if (!list.length) return "";
    const markers = `<defs>
      <marker id="pp-thread-proof" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 .8 9 5 0 9.2Z" fill="#ffe6ad"/></marker>
      <marker id="pp-thread-seq" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.6" markerHeight="5.6" orient="auto-start-reverse"><path d="M0 .8 9 5 0 9.2Z" fill="#b8efe7"/></marker>
    </defs>`;
    const paths = list.map((edge) => {
      const g = threadGeometry(edge);
      if (!g) return "";
      const incoming = edge.to === focus;
      return `<g class="reason-thread reason-thread--${edge.kind}" data-thread-from="${esc(edge.from)}" data-thread-to="${esc(edge.to)}" data-thread-kind="${edge.kind}" data-thread-direction="${incoming ? "in" : "out"}">
        <path class="thread-under" d="${g.d}"/><path class="thread-line thread-line--${edge.kind}" d="${g.d}" marker-end="url(#pp-thread-${edge.kind === "proof" ? "proof" : "seq"})"/>
        <circle class="thread-pin thread-pin--${edge.kind}" cx="${g.sx.toFixed(1)}" cy="${g.sy.toFixed(1)}" r="3"/>
      </g>`;
    }).join("");
    return `<svg class="gg-threads" data-reason-threads viewBox="0 0 ${SPREAD_W} ${SPREAD_H}" aria-hidden="true" focusable="false">${markers}${paths}</svg>`;
  }
  function targetRingHTML(hex) {
    return `<span class="hex__ring" data-target-ring="${esc(hex.nodeId)}" aria-hidden="true"><svg viewBox="0 0 180 172" preserveAspectRatio="none" focusable="false"><polygon points="90,3.5 163.4,45.5 163.4,126.5 90,168.5 16.6,126.5 16.6,45.5" fill="none" stroke="#f6c85f" stroke-width="5.4" stroke-linejoin="round"/><polygon points="90,11 157,48 157,124 90,161 23,124 23,48" fill="none" stroke="#fff0c4" stroke-width="1.5" stroke-dasharray="2 5" opacity=".9"/></svg></span>`;
  }
  function tokenSlot(index, hex, otherHex) {
    const pos = state.board.byId.get(hex) || state.board.hexes[0];
    const same = otherHex && otherHex === hex;
    const offset = same ? (index === 0 ? -15 : 15) : 0;
    const label = `${playerName(index)} — ${formatRef(BY_ID.get(hex))}`;
    return `<span class="player-token${same ? " is-shared" : ""}${index === state.active ? " is-active" : ""}" data-player-token="${index}" data-player="${index}" data-node-id="${esc(hex)}" style="left:${(pos.sx + offset).toFixed(1)}px;top:${(pos.sy + 12).toFixed(1)}px;--pc:${PLAYER_COLORS[index]}" aria-label="${esc(label)}" title="${esc(label)}"><span class="player-token__standee">${ART.pawn(index)}</span></span>`;
  }
  function hexBoardHTML() {
    const board = state.board;
    const tgt = targetId();
    const current = state.tokens[state.active];
    const btnHtml = board.hexes.map((hex) => {
      const selected = state.inspectedId === hex.nodeId;
      const isTarget = hex.nodeId === tgt && !state.over;
      const claimedBy = state.claimed[hex.nodeId];
      const tracedBy = state.traced[hex.nodeId];
      const hasToken = state.tokens.includes(hex.nodeId);
      const reachable = !state.over && state.rolled && state.ap >= 1 && hex.nodeId !== current && adjacent(current, hex.nodeId);
      const classes = ["hex", `hex--${hex.terrain}`, selected ? "is-inspected" : "", isTarget ? "is-target" : "", reachable ? "is-reachable" : "", tracedBy !== undefined ? "is-traced" : "", current === hex.nodeId ? "is-current" : ""].filter(Boolean).join(" ");
      const aria = [
        formatRef(hex.node),
        t("type." + hex.node.type),
        t("terrain." + hex.terrain),
        hex.stopIndex !== null ? t("hex.stop", { n: hex.stopIndex + 1 }) : "",
        isTarget ? t("hex.target") : "",
        tracedBy !== undefined ? t("hex.tracedBy", { name: playerName(tracedBy) }) : claimedBy !== undefined ? t("hex.claimedBy", { name: playerName(claimedBy) }) : "",
        hasToken ? t("players.active") : "",
      ].filter(Boolean).join(", ");
      const badge = hex.stopIndex !== null
        ? `<span class="hex__badge${isTarget ? " is-target" : ""}${tracedBy !== undefined ? " is-done" : ""}" data-stop-badge="${hex.stopIndex + 1}" aria-hidden="true">${tracedBy !== undefined ? ICONS.check : hex.stopIndex + 1}</span>`
        : "";
      const seal = tracedBy !== undefined
        ? `<span class="hex__seal hex__seal--flag" style="--pc:${PLAYER_BG[tracedBy]}" aria-hidden="true">${ICONS.flag}</span>`
        : claimedBy !== undefined ? `<span class="hex__seal" style="--pc:${PLAYER_BG[claimedBy]}" aria-hidden="true">${ICONS.star}</span>` : "";
      return `<button type="button" class="${classes}" data-hex data-node-id="${esc(hex.nodeId)}" data-part="${hex.node.part}" data-type="${hex.node.type}" data-rank="${rankAttr(hex.node)}" data-terrain="${hex.terrain}"${hex.stopIndex !== null ? ` data-stop="${hex.stopIndex + 1}"` : ""} data-target="${isTarget}" data-reachable="${reachable}"${claimedBy !== undefined ? ` data-claimed-by="${claimedBy}"` : ""}${tracedBy !== undefined ? ` data-traced-by="${tracedBy}"` : ""} data-selected="${selected}" aria-label="${esc(aria)}" aria-pressed="${selected}" style="left:${(hex.sx - HEX_W / 2).toFixed(1)}px;top:${(hex.sy - HEX_H / 2).toFixed(1)}px;--i:${board.popOrder.get(hex.nodeId) || 0}">
        <span class="hex__shadow" aria-hidden="true"></span>
        <span class="hex__edge hex__edge--low" aria-hidden="true"></span>
        <span class="hex__edge hex__edge--mid" aria-hidden="true"></span>
        <span class="hex__face" aria-hidden="true">${ART.tileFace(hex.terrain, hex.flip)}</span>
        <span class="hex__cast" aria-hidden="true"></span>
        <span class="hex__pop" aria-hidden="true">${ART.cutout(hex.terrain, hex.flip)}</span>
        ${isTarget ? targetRingHTML(hex) : ""}
        <span class="hex__plaque" aria-hidden="true"><i class="type-dot" data-type="${hex.node.type}"></i><span>${esc(formatRef(hex.node))}</span></span>
        ${badge}${seal}
      </button>`;
    }).join("");
    const tokens = tokenSlot(0, state.tokens[0], state.tokens[1]) + tokenSlot(1, state.tokens[1], state.tokens[0]);
    return `<div class="gg-spread" data-hex-board data-trail="${esc(state.trailId)}">
      <div class="gg-page" aria-hidden="true">${ART.pageEmblem()}<div class="gg-page-ascent"><span>Roots</span><i></i><b>Order of reasons</b><i></i><span>Crown</span></div></div>
      ${linksHTML()}
      ${btnHtml}
      ${threadsHTML()}
      ${tokens}
    </div>`;
  }
  const REASON_CHIP_LIMIT = 7;
  function reasonChips(entries) {
    const seen = new Set();
    const out = [];
    for (const entry of entries) {
      const key = `${entry.id}:${entry.kind}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const node = BY_ID.get(entry.id);
      if (!node) continue;
      out.push({ ...entry, node, onBoard: state.board ? state.board.byId.has(entry.id) : false });
    }
    return out.sort((a, b) => Number(b.onBoard) - Number(a.onBoard) || compareNodes(a.node, b.node) || a.kind.localeCompare(b.kind));
  }
  function reasonsHTML() {
    const focus = state.inspectedId;
    const depends = reasonChips((INCOMING.get(focus) || []).filter((e) => e.kind === "proof" || e.kind === "sequence").map((e) => ({ id: e.source, kind: e.kind })));
    const leads = reasonChips((OUTGOING.get(focus) || []).filter((e) => e.kind === "proof" || e.kind === "sequence").map((e) => ({ id: e.target, kind: e.kind })));
    const group = (key, label, items) => {
      const shown = items.slice(0, REASON_CHIP_LIMIT);
      const rest = items.length - shown.length;
      const chips = shown.map((item) => `<button type="button" class="reason-chip${item.onBoard ? "" : " is-off-page"}" data-inspect-node="${esc(item.id)}" data-kind="${esc(item.kind)}" title="${esc(`${formatRef(item.node)} — ${t("type." + item.node.type)} · ${t(item.kind === "proof" ? "connection.kind.proof" : "connection.kind.sequence")}${item.onBoard ? "" : " · not on this page"}`)}"><i class="type-dot" data-type="${item.node.type}"></i>${esc(formatRef(item.node))}</button>`).join("");
      return `<span class="reasons-group" data-reasons-group="${key}" data-total="${items.length}"><em>${esc(label)} ${items.length}</em>${chips || `<span class="reasons-none">—</span>`}${rest > 0 ? `<span class="reasons-more" title="${esc(`${rest} more in the reading folio`)}">+${rest}</span>` : ""}</span>`;
    };
    return `<div class="gg-inspect__reasons" data-reasons aria-label="Direct reasons">${group("depends", t("connections.dependsOn"), depends)}<i class="reasons-divider" aria-hidden="true"></i>${group("leads", t("connections.leadsTo"), leads)}</div>`;
  }
  function inspectHTML() {
    const node = BY_ID.get(state.inspectedId);
    if (!node) return "";
    const hint = state.hint ? `<p class="gg-inspect__hint" role="status">${esc(t(state.hint))}</p>` : "";
    return `<div class="gg-inspect pp-paper" data-inspect>
      <div class="gg-inspect__main">
        <div class="gg-inspect__row">
          <span class="gg-inspect__ref"><i class="type-dot" data-type="${node.type}"></i><span data-inspect-ref>${esc(formatRef(node))}</span><em data-inspect-type>${esc(t("type." + node.type))}</em></span>
          <p class="gg-inspect__text" data-inspect-text><span lang="en" dir="ltr">${esc(node.statement)}</span></p>
          ${hint}
        </div>
        ${reasonsHTML()}
      </div>
      <button type="button" class="pp-btn pp-btn--paper" data-action="open-source">${ICONS.book}<span>${esc(t("read.open"))}</span></button>
    </div>`;
  }
  function boardPanelHTML() {
    const unfolding = state.phase === "opening";
    return `<section class="pp-board-panel" data-board-panel aria-label="${esc(t("board.aria"))}">
      <div class="gg-stage${unfolding ? " is-unfolding" : ""}" data-book-stage>
        <div class="gg-track"><div class="gg-fit"><div class="gg-book" data-book>${hexBoardHTML()}</div></div></div>
        ${unfolding ? liftHTML() : ""}
      </div>
      ${inspectHTML()}
      ${state.over ? endOverlayHTML() : ""}
    </section>`;
  }

  // ---------- Rendering: right column ----------
  function dieHTML(index) {
    const value = state.dice[index];
    const pipsByValue = {
      1: [[50, 50]], 2: [[29, 29], [71, 71]], 3: [[26, 26], [50, 50], [74, 74]],
      4: [[29, 29], [71, 29], [29, 71], [71, 71]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
      6: [[29, 24], [71, 24], [29, 50], [71, 50], [29, 76], [71, 76]],
    };
    const pips = value ? (pipsByValue[value] || []).map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join("") : `<b>?</b>`;
    const aria = value ? t("dice.die.aria", { n: index + 1, value }) : t("dice.die.unknown", { n: index + 1 });
    return `<div class="gg-die${value ? " is-rolled" : ""}" data-die="${index}" data-value="${value || 0}" role="img" aria-label="${esc(aria)}">${pips}</div>`;
  }
  function diceHTML() {
    return `<section class="pp-panel pp-dice" data-dice-tray aria-label="${esc(t("dice.title"))}">
      <div class="pp-panel__head"><h2>${esc(t("dice.title"))}</h2><span>${esc(EXTRA["fortune.kicker"])}</span></div>
      <div class="pp-dice__tray">${dieHTML(0)}${dieHTML(1)}</div>
      <p class="pp-dice__status" data-dice-status>${esc(state.rolled ? t("dice.rolled", { ap: state.ap }) : t("dice.prompt"))}</p>
    </section>`;
  }
  function exchangeHTML() {
    const a = state.active;
    const canStudy = !state.over && state.insight[a] >= 2 && state.hands[a].length < HAND_LIMIT;
    const canMeditate = !state.over && state.clarity[a] >= 2;
    const canReflect = !state.over && state.joy[a] >= 2;
    const item = (action, key, costKey, gainKey, enabled, icon) => `<button type="button" class="pp-exchange__btn" data-action="${action}" ${enabled ? "" : "disabled"}>
      <span class="exchange-glyph" aria-hidden="true">${icon}</span>
      <span class="exchange-body"><span class="gg-exchange__name">${esc(t(key))}</span><span class="gg-exchange__flow"><span class="gg-cost">${esc(t(costKey))}</span><span class="gg-arrow">→</span><span class="gg-gain">${esc(t(gainKey))}</span></span></span>
    </button>`;
    return `<section class="pp-panel pp-exchange" data-exchange aria-label="${esc(t("exchange.aria"))}">
      <div class="pp-panel__head"><h2>${esc(t("exchange.title"))}</h2></div>
      <div class="pp-exchange__list">
        ${item("exchange-study", "exchange.study", "exchange.study.cost", "exchange.study.gain", canStudy, ICONS.scroll)}
        ${item("exchange-meditate", "exchange.meditate", "exchange.meditate.cost", "exchange.meditate.gain", canMeditate, ICONS.clarity)}
        ${item("exchange-reflect", "exchange.reflect", "exchange.reflect.cost", "exchange.reflect.gain", canReflect, ICONS.joy)}
      </div>
    </section>`;
  }
  function objectiveHTML() {
    const tr = trail();
    const tgt = BY_ID.get(targetId());
    const done = state.targetIndex;
    const total = state.board.stops.length;
    const options = window.GARDEN_DATA.trails;
    return `<section class="pp-paper pp-objective" data-objective aria-label="${esc(t("objective.deck"))}">
      <div class="pp-paper__head"><h2>${esc(t("objective.title"))}</h2><span class="pp-objective__badge" aria-hidden="true">${ICONS.scroll}</span></div>
      <div class="pp-objective__card">
        <span class="gg-objective__kicker">${esc(t("objective.trail"))}</span>
        <strong>${esc(tr.title)}</strong>
        <span class="gg-objective__progress" data-trail-progress>${esc(t("trail.progress", { n: Math.min(done + 1, total), total }))}</span>
        <span class="gg-objective__rule" aria-hidden="true"></span>
        <div class="gg-objective__next"><span>${esc(t("objective.next"))}</span><b data-trail-target data-type="${esc(tgt.type)}">${esc(formatRef(tgt))}</b><small data-type="${esc(tgt.type)}">${esc(t("type." + tgt.type))}</small></div>
        <p class="gg-objective__reward">${esc(t("trail.reward")).replace("1 card", "1\u00a0card")}</p>
        <div class="gg-objective__bar" aria-hidden="true">${state.board.stops.map((id, i) => `<i class="${i < done ? "is-done" : i === done && !state.over ? "is-current" : ""}"></i>`).join("")}</div>
      </div>
      <label class="gg-trail-select"><span>${esc(t("trail.choose"))}</span>
        <select data-trail-select aria-label="${esc(t("trail.choose"))}">${options.map((item) => `<option value="${esc(item.id)}"${item.id === state.trailId ? " selected" : ""}>${esc(item.title)}</option>`).join("")}</select>
      </label>
      <figure class="gg-objective__quote">
        <blockquote>“The order and connection of ideas is the same as the order and connection of things.”</blockquote>
        <figcaption>Ethics II, Proposition VII</figcaption>
      </figure>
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
      <button type="button" class="pp-btn pp-btn--roll pp-btn--gold" data-action="roll" ${!o && !state.rolled ? "" : "disabled"} title="${esc(t("action.roll.title"))}">${ICONS.die}<span>${esc(t("action.roll"))}</span></button>
      <button type="button" class="pp-btn pp-btn--claim pp-btn--dark" data-action="claim" ${canClaim ? "" : "disabled"} title="${esc(t("action.claim.title"))}">${esc(t("action.claim"))}</button>
      <button type="button" class="pp-btn pp-btn--trace pp-btn--dark" data-action="trace" ${canTrace ? "" : "disabled"} title="${esc(t("action.trace.title"))}">${ICONS.star}<span>${esc(t("action.trace"))}</span></button>
      <button type="button" class="pp-btn pp-btn--end pp-btn--dark" data-action="end-turn" ${o ? "disabled" : ""} title="${esc(t("action.end.title"))}">${esc(t("action.end"))}</button>
      <span class="gg-actions__hand" aria-hidden="true"><i></i><span data-hand-owner>${esc(playerName(state.active))}'s hand</span><i></i></span>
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
        <span class="game-card__ribbon"><i class="type-dot" data-type="${def.type}"></i><span>${esc(t("hand.type." + def.type))}</span></span>
        <span class="game-card__cost${def.cost ? "" : " is-free"}" aria-label="${esc(def.cost ? t("hand.costAria", { n: def.cost }) : t("hand.free"))}">${def.cost ? def.cost : "0"}</span>
        <div class="game-card__art">${ART.cardArt(card.cardId)}</div>
        <h3>${esc(name)}</h3>
        <p>${esc(cardDesc(card.cardId))}</p>
        <div class="game-card__foot"><small>${esc(costText)}</small><button type="button" class="pp-btn pp-btn--play" data-action="play-card" data-card-uid="${card.uid}" aria-label="${esc(playAria)}" ${affordable ? "" : "disabled"}>${esc(t("hand.play"))}</button></div>
      </article>`;
    }).join("") : `<p class="gg-hand__empty">${esc(t("hand.empty"))}</p>`;
    return `<section class="gg-hand" data-hand aria-label="${esc(t("hand.aria"))}">
      <h2 class="pp-sr">${esc(t("hand.title"))} — ${esc(playerName(active))}</h2>
      <div class="gg-hand__cards${cards.length === 1 ? " is-single" : ""}">${list}</div>
    </section>`;
  }

  // ---------- Rendering: source folio, dialogs, result ----------
  function sourceHTML(item) {
    const sections = item.sections || [];
    const parts = [];
    for (let index = 0; index < sections.length; index++) {
      const section = sections[index];
      const label = COPY["section." + section.kind] || section.label || section.kind;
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
    return groups.map((group) => `<section class="conn-group" data-group="${group.key}" aria-label="${esc(group.title)}"><h3>${esc(group.title)} <span class="conn-count">${group.entries.length}</span></h3>${group.entries.length ? `<ul class="conn-list">${group.entries.map(connectionEntryHTML).join("")}</ul>` : `<p class="conn-empty">${esc(group.empty)}</p>`}</section>`).join("");
  }
  function drawerHTML() {
    if (!state.readingOpen) return "";
    const item = BY_ID.get(state.inspectedId);
    if (!item) return "";
    return `<div class="gg-drawer-scrim" data-action="close-source"></div>
      <aside class="gg-drawer" id="reading-panel" data-reading-panel data-open="true" role="complementary" aria-label="${esc(t("reading.aria"))}">
        <header class="gg-drawer__head">
          <div><span class="gg-drawer__kicker">${esc(t("reading.aria"))}</span><p class="gg-drawer__refs"><span class="reading-ref" data-part="${item.part}"><i class="type-dot" data-type="${item.type}"></i>${esc(formatRef(item))}</span><span class="reading-type" data-type="${item.type}"><i class="type-dot" data-type="${item.type}"></i>${esc(t("type." + item.type))}</span></p></div>
          <button type="button" class="pp-btn pp-btn--close" data-action="close-source" aria-label="${esc(t("read.close"))}">${ICONS.close}<span>${esc(t("read.close"))}</span></button>
        </header>
        <div class="gg-drawer__scroll">
          <h2 tabindex="-1">${esc(formatHeading(item))}</h2>
          <p class="gg-drawer__part">${esc(PART_EN[item.part] || "")}</p>
          <p class="source-notice">${esc(t("reading.source.notice"))}</p>
          ${sourceHTML(item)}
          <div class="gg-drawer__connections">${connectionsHTML(item.id)}</div>
        </div>
      </aside>`;
  }
  function rulesHTML() {
    if (!state.rulesOpen) return "";
    return `<div class="gg-modal-scrim" data-action="close-rules"></div>
      <section class="pp-modal" data-rules role="dialog" aria-modal="true" aria-labelledby="pp-rules-title">
        <div class="pp-modal__head"><span class="pp-eyebrow">Garden of Reasons</span><button type="button" class="pp-btn pp-btn--close" data-action="close-rules" aria-label="${esc(t("rules.close"))}">${ICONS.close}</button></div>
        <h2 id="pp-rules-title">${esc(t("rules.title"))}</h2>
        <ol class="pp-rules">${["rules.step1", "rules.step2", "rules.step3", "rules.step4", "rules.geometry"].map((k) => `<li><span>${esc(t(k))}</span></li>`).join("")}</ol>
        <button type="button" class="pp-btn pp-btn--gold" data-action="close-rules">${esc(t("rules.close"))}</button>
      </section>`;
  }
  function endOverlayHTML() {
    const w = state.winner;
    const lead = w === "tie" ? t("end.tie", { score: state.blessedness[0] }) : t("end.winner", { name: playerName(w), score: state.blessedness[w] });
    const rows = [0, 1].map((p) => `<div class="pp-end__row${w === p ? " is-winner" : ""}" data-end-score="${p}"><span class="player-piece" aria-hidden="true">${ART.pawn(p)}</span><strong>${esc(playerName(p))}</strong><span class="pp-end__score">${ICONS.sun}${state.blessedness[p]}</span><small>${esc(t("resource.insight"))} ${state.insight[p]} · ${esc(t("resource.clarity"))} ${state.clarity[p]} · ${esc(t("resource.joy"))} ${state.joy[p]}</small></div>`).join("");
    return `<div class="gg-end" data-end-overlay role="dialog" aria-modal="true" aria-labelledby="pp-end-title">
      <div class="gg-end__card">
        <span class="gg-end__burst" aria-hidden="true">${ICONS.sun}</span>
        <p class="pp-eyebrow">The final proof</p>
        <h2 id="pp-end-title" data-end-title>${esc(t("end.title"))}</h2>
        <p class="gg-end__sub">${esc(t("end.subtitle"))}</p>
        <p class="gg-end__winner" data-end-winner>${esc(lead)}</p>
        <div class="gg-end__scores">${rows}</div>
        <button type="button" class="pp-btn pp-btn--gold pp-btn--again" data-action="play-again">${esc(t("end.again"))}</button>
      </div>
    </div>`;
  }

  // ---------- Stage fitting and tilt ----------
  let stageObserver = null;
  let openTimer = null;
  function teardownStage() {
    if (stageObserver) { stageObserver.disconnect(); stageObserver = null; }
  }
  function fitBook() {
    const stage = app.querySelector(".gg-stage");
    if (!stage) return;
    const track = stage.querySelector(".gg-track");
    if (!track) return;
    const w = Math.max(200, track.clientWidth - 8);
    const h = Math.max(160, stage.clientHeight - 4);
    const s = Math.max(0.3, Math.min(1.06, Math.min(w / 900, h / 548)));
    stage.style.setProperty("--book-scale", s.toFixed(3));
    if (state.phase === "open" && stage.scrollWidth > stage.clientWidth + 2) {
      // On narrow screens the book pans sideways: keep the current trail target in view.
      const key = `${state.trailId}:${state.targetIndex}`;
      if (stage.dataset.centered !== key) {
        const focus = stage.querySelector('.hex[data-target="true"]') || stage.querySelector(".hex.is-current");
        if (focus) {
          const sr = stage.getBoundingClientRect();
          const fr = focus.getBoundingClientRect();
          const delta = (fr.left + fr.width / 2) - (sr.left + sr.width / 2);
          stage.scrollLeft = Math.max(0, Math.min(stage.scrollWidth - stage.clientWidth, stage.scrollLeft + delta));
        }
        stage.dataset.centered = key;
      }
    }
  }
  function setupStage() {
    const stage = app.querySelector(".gg-stage");
    teardownStage();
    if (!stage) return;
    const narrow = window.innerWidth < 721;
    const baseTilt = narrow ? 36 : 50;
    const baseSpin = narrow ? 0 : -5;
    const setLift = (tilt) => {
      // Lifted 3D layers slide forward on the page so they still project onto their anchor points.
      const tan = Math.tan(tilt * Math.PI / 180);
      stage.style.setProperty("--token-y", ((120 - 11) * tan).toFixed(1) + "px");
      stage.style.setProperty("--thread-y", ((112 - 11) * tan).toFixed(1) + "px");
    };
    stage.style.setProperty("--rx", baseTilt + "deg");
    stage.style.setProperty("--rz", baseSpin + "deg");
    setLift(baseTilt);
    fitBook();
    if (window.ResizeObserver) {
      stageObserver = new ResizeObserver(() => fitBook());
      stageObserver.observe(stage);
      const track = stage.querySelector(".gg-track");
      if (track) stageObserver.observe(track);
    }
    stage.addEventListener("pointermove", (event) => {
      if (state.motion !== "running" || state.phase !== "open" || event.pointerType === "touch") return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      const tilt = baseTilt - ny * 3.2;
      stage.style.setProperty("--rx", tilt.toFixed(2) + "deg");
      stage.style.setProperty("--rz", (baseSpin + nx * 4.6).toFixed(2) + "deg");
      setLift(tilt);
    });
    stage.addEventListener("pointerleave", () => {
      stage.style.setProperty("--rx", baseTilt + "deg");
      stage.style.setProperty("--rz", baseSpin + "deg");
      setLift(baseTilt);
    });
  }

  // ---------- Full render ----------
  function render() {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
    document.title = t("doc.title");
    app.dataset.trail = state.trailId;
    app.dataset.phase = state.phase;
    app.dataset.activePlayer = String(state.active);
    app.dataset.over = String(state.over);
    app.dataset.motion = state.motion;
    if (state.phase === "closed") {
      teardownStage();
      app.innerHTML = `${ART.sprite()}${coverSceneHTML()}`;
      return;
    }
    const unfolding = state.phase === "opening";
    app.innerHTML = `${ART.sprite()}<div class="gg-shell${unfolding ? " is-unfolding" : ""}">
      ${topbarHTML()}
      <div class="gg-main">
        <aside class="pp-col pp-col--left">${playersHTML()}${logHTML()}</aside>
        <main class="pp-col pp-col--center">${boardPanelHTML()}<section class="pp-dock">${actionsHTML()}${handHTML()}</section></main>
        <aside class="pp-col pp-col--right">${diceHTML()}${exchangeHTML()}${objectiveHTML()}</aside>
      </div>
      ${rulesHTML()}${drawerHTML()}
    </div>`;
    setupStage();
    if (state.focusAfter) {
      const selector = state.focusAfter;
      state.focusAfter = null;
      requestAnimationFrame(() => { const el = app.querySelector(selector); if (el && !el.disabled) el.focus({ preventScroll: true }); });
    }
  }

  // ---------- Opening the book ----------
  function openBook() {
    if (state.phase !== "closed") return;
    state.phase = "opening";
    render();
    clearTimeout(openTimer);
    openTimer = setTimeout(finishOpening, state.motion === "static" ? 80 : 2300);
  }
  function finishOpening() {
    if (state.phase !== "opening") return;
    clearTimeout(openTimer);
    state.phase = "open";
    app.dataset.phase = "open";
    const lift = app.querySelector(".gg-lift");
    if (lift) lift.remove();
    app.querySelector(".gg-shell")?.classList.remove("is-unfolding");
    app.querySelector(".gg-stage")?.classList.remove("is-unfolding");
    const roll = app.querySelector('[data-action="roll"]');
    if (roll) roll.focus({ preventScroll: true });
  }

  // ---------- Game actions ----------
  function rollDice() {
    if (state.over || state.rolled) return;
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    state.dice = [d1, d2];
    state.rolled = true;
    state.ap += d1 + d2;
    state.hint = "";
    addLog("log.roll", { name: { player: state.active }, a: d1, b: d2, ap: d1 + d2 });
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
    addLog("log.trace", { name: { player: active }, ref: { node: tgt } });
    drawCard(active);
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
    addLog("log.cardPlayed", { name: { player: active }, card: { card: card.cardId } });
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
  function settleOpening() {
    if (state.phase === "opening") finishOpening();
  }

  // ---------- Events ----------
  app.addEventListener("click", (event) => {
    const target = event.target;
    const actionEl = target.closest("[data-action]");
    if (actionEl && !actionEl.disabled) {
      const action = actionEl.dataset.action;
      if (action === "open-book") { openBook(); return; }
      settleOpening();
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
    const reasonChip = target.closest(".reason-chip");
    if (reasonChip) { settleOpening(); inspectNode(reasonChip.dataset.inspectNode); render(); return; }
    const cite = target.closest(".cite");
    if (cite) { settleOpening(); inspectNode(cite.dataset.citeTarget); render(); return; }
    const conn = target.closest(".conn-entry");
    if (conn) { settleOpening(); inspectNode(conn.dataset.nodeId); render(); return; }
    const hexBtn = target.closest(".hex");
    if (hexBtn) { settleOpening(); clickHex(hexBtn.dataset.nodeId); render(); return; }
  });
  app.addEventListener("change", (event) => {
    const select = event.target.closest("[data-trail-select]");
    if (!select) return;
    settleOpening();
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
  window.addEventListener("resize", () => { if (state.phase !== "closed") fitBook(); });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function updateMotion() {
    state.motion = reducedMotion.matches ? "static" : "running";
    app.dataset.motion = state.motion;
  }
  reducedMotion.addEventListener("change", () => { updateMotion(); if (state.phase !== "closed") render(); });

  // ---------- Start ----------
  updateMotion();
  newGame(initialTrail);
  if (startOpen) syncURL();
  render();
})();
