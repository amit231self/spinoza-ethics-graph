/* Garden of Reasons — pop-up paper-cut art library (English-only quest draft).
   Every illustration is hand-built SVG drawn like layered cardstock:
   flat printed tiles, clean-cut shapes, die-cut cream edges and thin depth layers.
   No remote assets and no embedded bitmaps. */
(() => {
  "use strict";

  // ---------- helpers ----------
  const n = (v) => Math.round(v * 10) / 10;
  const R = (seed) => {
    let s = Math.abs(Math.round(seed * 7919) + 17) % 2147483646;
    if (s <= 0) s += 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };
  const star4 = (x, y, s, fill = "#e6bd63", rim = "#fff2cc") =>
    `<path d="M${x} ${y - s} l${n(s * 0.3)} ${n(s * 0.7)} ${n(s * 0.7)} ${n(s * 0.3)} ${n(-s * 0.7)} ${n(s * 0.3)} ${n(-s * 0.3)} ${n(s * 0.7)} ${n(-s * 0.3)} ${n(-s * 0.7)} ${n(-s * 0.7)} ${n(-s * 0.3)} ${n(s * 0.7)} ${n(-s * 0.3)}Z" fill="${fill}" stroke="${rim}" stroke-width=".6" stroke-linejoin="round"/>`;

  const TERRAIN = {
    summit: { accent: "#587088", ink: "#2f4558", far: "#c9d4db", mid: "#8ea5ba", near: "#5c7890", rim: "#fff7e6" },
    forest: { accent: "#44634c", ink: "#28422f", far: "#86a08a", mid: "#5a7e66", near: "#365a49", rim: "#f8f1e1" },
    river: { accent: "#3d6c75", ink: "#234850", far: "#b7d4d5", mid: "#6fa4ad", near: "#dccdb0", rim: "#fdf6e6" },
    meadow: { accent: "#75863c", ink: "#47521f", far: "#d3d9ac", mid: "#b2bf8b", near: "#7f966b", rim: "#fbf5e2" },
    observatory: { accent: "#5a4f8c", ink: "#352c5e", far: "#8d84b8", mid: "#6f6698", near: "#e4d9c3", rim: "#fbf3e2" },
  };

  // ---------- shared sprite: gradients and clip for the whole page ----------
  function sprite() {
    return `<svg class="pp-sprite" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pp-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fdeec2"/><stop offset=".42" stop-color="#e2b25e"/><stop offset=".72" stop-color="#c6923f"/><stop offset="1" stop-color="#8f6226"/>
        </linearGradient>
        <linearGradient id="pp-gold-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f9e5b0"/><stop offset=".5" stop-color="#d8a552"/><stop offset="1" stop-color="#9a6b2a"/>
        </linearGradient>
        <linearGradient id="pp-ground-summit" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#f1ebde"/><stop offset=".6" stop-color="#dbe0de"/><stop offset="1" stop-color="#c2d0d9"/></linearGradient>
        <linearGradient id="pp-ground-forest" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#e9ecd7"/><stop offset=".6" stop-color="#d3dcc2"/><stop offset="1" stop-color="#b3c4a4"/></linearGradient>
        <linearGradient id="pp-ground-river" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#e3ede8"/><stop offset=".6" stop-color="#c8dddc"/><stop offset="1" stop-color="#a4c4c7"/></linearGradient>
        <linearGradient id="pp-ground-meadow" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#f2ebcf"/><stop offset=".6" stop-color="#dee0bd"/><stop offset="1" stop-color="#c2cd9d"/></linearGradient>
        <linearGradient id="pp-ground-observatory" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#ebe5ee"/><stop offset=".6" stop-color="#d7d0e3"/><stop offset="1" stop-color="#b9b1d0"/></linearGradient>
        <linearGradient id="pp-sheen" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1c0c" stop-opacity=".12"/></linearGradient>
        <linearGradient id="pp-pawn-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8dfa2"/><stop offset=".45" stop-color="#dba650"/><stop offset="1" stop-color="#996527"/></linearGradient>
        <linearGradient id="pp-pawn-teal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fdcd6"/><stop offset=".45" stop-color="#49aaa2"/><stop offset="1" stop-color="#216d69"/></linearGradient>
        <linearGradient id="pp-card-axiom" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c433a"/><stop offset="1" stop-color="#0d2621"/></linearGradient>
        <linearGradient id="pp-card-definition" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17464a"/><stop offset="1" stop-color="#0c292d"/></linearGradient>
        <linearGradient id="pp-card-proposition" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b3a57"/><stop offset="1" stop-color="#0d2136"/></linearGradient>
        <linearGradient id="pp-card-emotion" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#52293a"/><stop offset="1" stop-color="#2b1522"/></linearGradient>
        <linearGradient id="pp-cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f4a3d"/><stop offset=".5" stop-color="#153a30"/><stop offset="1" stop-color="#0c2a23"/></linearGradient>
        <clipPath id="pp-hex-clip"><polygon points="90,8 157,47 157,125 90,164 23,125 23,47"/></clipPath>
      </defs>
    </svg>`;
  }

  // ---------- printed tile faces (flat, 180 x 172) ----------
  function tilePattern(terrain) {
    const p = TERRAIN[terrain];
    if (terrain === "summit") {
      return `<g fill="none" stroke="${p.accent}" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="128" cy="54" r="11" stroke-width="1.6" opacity=".34"/>
        <circle cx="128" cy="54" r="16" stroke-width=".8" opacity=".2" stroke-dasharray="1 4"/>
        <path d="M12 126 L50 84 L70 106 L94 74 L120 102 L144 82 L170 118" stroke-width="1.8" opacity=".32"/>
        <path d="M32 142 L62 110 L82 130 L104 108 L132 134" stroke-width="1.4" opacity=".22"/>
        <path d="M50 84 L42 94 M50 84 L58 93 M94 74 L86 86 M94 74 L103 85" stroke-width="1.2" opacity=".3"/>
      </g>`;
    }
    if (terrain === "forest") {
      const r = R(11);
      let out = `<g fill="${p.accent}" opacity=".24">`;
      for (let i = 0; i < 16; i++) {
        const x = 26 + r() * 128, y = 52 + r() * 86, s = 4 + r() * 3.4;
        out += `<path d="M${n(x)} ${n(y - s * 1.7)} L${n(x + s)} ${n(y)} L${n(x - s)} ${n(y)}Z"/><rect x="${n(x - 0.6)}" y="${n(y)}" width="1.2" height="${n(s * 0.7)}"/>`;
      }
      out += `</g><path d="M22 140 Q60 128 92 138 T160 130" fill="none" stroke="${p.accent}" stroke-width="1.4" opacity=".2"/>`;
      return out;
    }
    if (terrain === "river") {
      return `<g fill="none" stroke="${p.accent}" stroke-linecap="round">
        <path d="M18 102 Q34 92 50 102 T82 102 T114 102 T156 102" stroke-width="1.7" opacity=".3"/>
        <path d="M28 118 Q44 109 60 118 T92 118 T124 118 T152 118" stroke-width="1.4" opacity=".24"/>
        <path d="M20 134 Q38 125 56 134 T92 134 T128 134" stroke-width="1.6" opacity=".26"/>
        <path d="M112 70 Q120 62 128 70 M118 80 Q124 74 130 80" stroke-width="1.2" opacity=".26"/>
      </g>`;
    }
    if (terrain === "meadow") {
      const r = R(23);
      let out = `<g stroke="${p.accent}" stroke-linecap="round" fill="none" opacity=".3">`;
      for (let i = 0; i < 22; i++) {
        const x = 24 + r() * 132, y = 54 + r() * 86;
        out += `<path d="M${n(x)} ${n(y)} q${n((r() - 0.5) * 4)} -5 ${n((r() - 0.5) * 8)} -8" stroke-width="1.1"/>`;
      }
      out += `</g>`;
      for (let i = 0; i < 7; i++) {
        const x = 34 + r() * 112, y = 60 + r() * 70;
        out += `<circle cx="${n(x)}" cy="${n(y)}" r="2.1" fill="${i % 2 ? "#c47f4f" : "#cfa64c"}" opacity=".42"/>`;
      }
      out += `<path d="M20 146 Q62 136 96 144 T160 138" fill="none" stroke="${p.accent}" stroke-width="1.4" opacity=".2"/>`;
      return out;
    }
    let out = `<g fill="none" stroke="${p.accent}" opacity=".26">
      <circle cx="90" cy="44" r="24" stroke-width="1.5"/><circle cx="90" cy="44" r="36" stroke-width="1" stroke-dasharray="1 5"/><circle cx="90" cy="44" r="50" stroke-width="1" opacity=".7"/>
      <path d="M90 96 V152 M42 116 H138 M56 140 H124" stroke-width="1.2" opacity=".7"/>
    </g>${star4(40, 72, 4.2, p.accent, "none")}${star4(140, 86, 3.4, p.accent, "none")}`;
    return out;
  }

  function tileFace(terrain, flip) {
    const p = TERRAIN[terrain] || TERRAIN.meadow;
    return `<svg class="hex-face-svg" viewBox="0 0 180 172" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <polygon points="90,0 165.4,43.5 165.4,128.5 90,172 14.6,128.5 14.6,43.5" fill="#fbf4e2"/>
      <polygon points="90,4.5 161.6,45.5 161.6,126.5 90,167.5 18.4,126.5 18.4,45.5" fill="none" stroke="#c9b992" stroke-width=".9" opacity=".85"/>
      <polygon points="90,8 157,47 157,125 90,164 23,125 23,47" fill="url(#pp-ground-${terrain})"/>
      <g clip-path="url(#pp-hex-clip)">
        <g${flip ? ' transform="translate(180 0) scale(-1 1)"' : ""}>${tilePattern(terrain)}</g>
        <polygon points="90,8 157,47 157,125 90,164 23,125 23,47" fill="url(#pp-sheen)"/>
        <path d="M23 47 L23 125 L90 164" fill="none" stroke="#2a1c0c" stroke-width="2" opacity=".07"/>
      </g>
      <polygon points="90,8 157,47 157,125 90,164 23,125 23,47" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity=".5"/>
    </svg>`;
  }

  // ---------- standing cut-outs (124 x 96, fold at y = 92) ----------
  function snowCap(x, y, w, h) {
    return `<path d="M${x} ${y} L${x + w} ${y + h} L${x + w * 0.44} ${n(y + h * 0.72)} L${x + w * 0.2} ${n(y + h * 1.14)} L${x - w * 0.08} ${n(y + h * 0.76)} L${x - w * 0.46} ${n(y + h * 0.96)} L${x - w} ${y + h} Z" fill="#fcf7eb" stroke="#fff" stroke-width=".7" stroke-linejoin="round"/>`;
  }

  function summitCutout() {
    return `<g stroke-linejoin="round">
      <circle cx="99" cy="22" r="9" fill="#edc87c" stroke="#f9e7b8" stroke-width="1.1"/>
      <path d="M2 92 L27 52 L40 66 L57 30 L80 68 L97 50 L122 92 Z" fill="${TERRAIN.summit.far}" stroke="${TERRAIN.summit.rim}" stroke-width="1.1" stroke-opacity=".55"/>
      ${snowCap(57, 30, 13, 10)}${snowCap(97, 50, 9, 7)}
      <path d="M7 92 L34 46 L49 64 L70 22 L92 58 L105 46 L117 92 Z" fill="${TERRAIN.summit.mid}" stroke="${TERRAIN.summit.rim}" stroke-width="1" stroke-opacity=".45"/>
      <path d="M70 22 L92 58 L70 58 Z" fill="#fff" opacity=".12"/>
      ${snowCap(70, 22, 20, 17)}${snowCap(34, 46, 11, 9)}
      <path d="M20 92 L45 50 L58 66 L68 52 L88 92 Z" fill="${TERRAIN.summit.near}"/>
      <path d="M45 50 L58 66 L45 66 Z" fill="#fff" opacity=".1"/>
      ${snowCap(45, 50, 10, 8)}
      <path d="M0 92 H124 V96 H0 Z" fill="#4f6a82" opacity=".2"/>
    </g>`;
  }

  function pine(x, baseY, h, w, fill, shade, rim) {
    let out = `<rect x="${n(x - w * 0.06)}" y="${n(baseY - h * 0.2)}" width="${n(w * 0.12)}" height="${n(h * 0.2 + 2)}" rx="1" fill="#5a4431"/>`;
    const tiers = 4;
    for (let k = 0; k < tiers; k++) {
      const t = k / (tiers - 1);
      const apex = baseY - h + (1 - t) * h * 0.5;
      const bot = apex + h * 0.37;
      const half = w * 0.5 * (1 - 0.47 * t);
      const d = `M${n(x)} ${n(apex)} L${n(x + half)} ${n(bot)} L${n(x + half * 0.34)} ${n(bot - h * 0.035)} L${n(x)} ${n(bot + h * 0.05)} L${n(x - half * 0.34)} ${n(bot - h * 0.035)} L${n(x - half)} ${n(bot)} Z`;
      out += `<path d="${d}" fill="${fill}"/>`;
      out += `<path d="M${n(x)} ${n(apex)} L${n(x + half)} ${n(bot)} L${n(x + half * 0.34)} ${n(bot - h * 0.035)} L${n(x)} ${n(bot + h * 0.05)} Z" fill="${shade}" opacity=".5"/>`;
      if (rim) out += `<path d="M${n(x)} ${n(apex)} L${n(x - half)} ${n(bot)}" fill="none" stroke="${TERRAIN.forest.rim}" stroke-width=".8" opacity=".34"/>`;
    }
    return out;
  }

  function forestCutout() {
    return `<g>
      <path d="M0 92 Q14 85 30 91 Q46 84 62 91 Q80 85 98 91 Q112 86 124 92 L124 96 L0 96 Z" fill="#3f6450"/>
      ${pine(23, 90, 50, 25, "#86a08a", "#6f8b77", false)}
      ${pine(101, 90, 56, 27, "#7b9884", "#648270", false)}
      ${pine(42, 91, 64, 29, "#587d66", "#466a55", true)}
      ${pine(84, 91, 60, 27, "#5d846c", "#4a7059", true)}
      ${pine(62, 92, 80, 36, "#385d4b", "#2a4939", true)}
    </g>`;
  }

  function riverCutout() {
    const reeds = (x, baseY, flip) => {
      const dir = flip ? -1 : 1;
      return `<g fill="none" stroke="#5f7a58" stroke-width="1.6" stroke-linecap="round">
          <path d="M${x} ${baseY} C${x - 1 * dir} ${baseY - 9} ${x - 2 * dir} ${baseY - 15} ${x - 4 * dir} ${baseY - 23}"/>
          <path d="M${x + 4} ${baseY} C${x + 4} ${baseY - 12} ${x + 5 * dir} ${baseY - 20} ${x + 8 * dir} ${baseY - 32}"/>
          <path d="M${x + 8} ${baseY} C${x + 9 * dir} ${baseY - 8} ${x + 11 * dir} ${baseY - 14} ${x + 15 * dir} ${baseY - 20}"/>
        </g><g fill="#b99a5c">
          <rect x="${x + 7 * dir - 1.5}" y="${baseY - 35}" width="3" height="10" rx="1.5"/>
          <rect x="${x - 4 * dir - 1.5}" y="${baseY - 26}" width="3" height="8" rx="1.5"/>
        </g>`;
    };
    return `<g stroke-linejoin="round">
      <path d="M0 78 C18 72 34 82 54 76 C76 70 96 82 124 74 L124 94 L0 94 Z" fill="${TERRAIN.river.far}" stroke="${TERRAIN.river.rim}" stroke-width=".9" stroke-opacity=".5"/>
      <path d="M0 85 C22 79 42 89 64 83 C88 77 106 87 124 82 L124 94 L0 94 Z" fill="${TERRAIN.river.mid}"/>
      <path d="M8 89 C24 85 40 92 58 88 M74 89 C90 85 104 90 118 87" stroke="#d9eded" stroke-width="1" fill="none" opacity=".6" stroke-linecap="round"/>
      ${reeds(12, 92, false)}${reeds(106, 92, true)}
      <path d="M26 84 L26 62 Q62 28 98 62 L98 84 Z M42 84 L42 68 Q62 47 82 68 L82 84 Z" fill="${TERRAIN.river.near}" fill-rule="evenodd" stroke="${TERRAIN.river.rim}" stroke-width="1"/>
      <path d="M26 62 Q62 28 98 62" fill="none" stroke="#b3a184" stroke-width="2"/>
      <g fill="#cbb999" stroke="${TERRAIN.river.rim}" stroke-width=".7">
        <rect x="22" y="55" width="7" height="11" rx="1"/><rect x="95" y="55" width="7" height="11" rx="1"/>
        <rect x="36" y="42" width="5" height="10" rx="1"/><rect x="83" y="42" width="5" height="10" rx="1"/>
      </g>
      <path d="M59 55 L65 50 L65 58 Z" fill="#b9a98c"/>
      <path d="M42 84 L42 68 Q62 47 82 68" fill="none" stroke="#8f7f66" stroke-width="1" opacity=".6"/>
    </g>`;
  }

  function meadowCutout() {
    const flowers = [[16, 88, "#d97757"], [27, 90, "#f1dfae"], [37, 86, "#e3b24f"], [48, 90, "#d97757"], [60, 88, "#f1dfae"], [104, 90, "#d97757"], [114, 87, "#f1dfae"]];
    return `<g stroke-linejoin="round">
      <path d="M0 92 Q18 66 42 76 Q62 84 78 70 Q98 54 124 78 L124 94 L0 94 Z" fill="${TERRAIN.meadow.far}" stroke="${TERRAIN.meadow.rim}" stroke-width="1" stroke-opacity=".55"/>
      <path d="M0 93 Q28 76 56 85 Q86 70 124 87 L124 94 Z" fill="${TERRAIN.meadow.mid}"/>
      <ellipse cx="88" cy="78" rx="19" ry="4" fill="#7d8f62" opacity=".3"/>
      <path d="M85 88 C87 79 83 73 86 66 C88 62 92 62 94 64 C90 71 93 80 91 88 Z" fill="#6d5841"/>
      <g stroke="${TERRAIN.meadow.rim}" stroke-width=".8" stroke-opacity=".45">
        <ellipse cx="82" cy="58" rx="13" ry="9" fill="#8fa277"/>
        <ellipse cx="97" cy="54" rx="11" ry="8" fill="#7b9167"/>
        <ellipse cx="88" cy="46" rx="13" ry="8.5" fill="#9aad80"/>
        <ellipse cx="75" cy="64" rx="9" ry="6" fill="#70885e"/>
        <ellipse cx="99" cy="62" rx="9" ry="6" fill="#7f966b"/>
      </g>
      <path d="M88 47 C80 52 78 58 80 64 M94 49 C100 54 102 58 102 63" fill="none" stroke="#6c8458" stroke-width=".9" opacity=".55"/>
      ${flowers.map(([x, y, c]) => `<path d="M${x} ${y} v-9" stroke="#56704e" stroke-width="1.2" stroke-linecap="round"/><circle cx="${x}" cy="${y - 11}" r="2.8" fill="${c}" stroke="#fbf5e2" stroke-width=".6"/>`).join("")}
      <path d="M0 93 Q9 87 18 93 Q27 87 36 93 Q45 87 54 93 Q63 87 72 93 Q81 87 90 93 Q99 87 108 93 Q117 87 124 93 L124 96 L0 96 Z" fill="#93a673"/>
    </g>`;
  }

  function observatoryCutout() {
    const columns = [44, 56, 68, 80].map((x) => `<rect x="${x - 2.4}" y="52" width="4.8" height="22" fill="#f3ead6"/><rect x="${x + 0.2}" y="52" width="2.2" height="22" fill="#cdc0a6"/>`).join("");
    return `<g stroke-linejoin="round">
      ${star4(24, 32, 6.5)}${star4(101, 27, 5)}
      <path d="M26 92 L32 80 L92 80 L98 92 Z" fill="#c9bca3" stroke="${TERRAIN.observatory.rim}" stroke-width=".9"/>
      <path d="M34 80 L38 74 L86 74 L90 80 Z" fill="${TERRAIN.observatory.near}" stroke="${TERRAIN.observatory.rim}" stroke-width=".8"/>
      ${columns}
      <path d="M59 74 V64 Q62 61 65 64 V74 Z" fill="#6d5b47"/>
      <rect x="38" y="47" width="48" height="5.5" rx="1" fill="#e7dcc6" stroke="${TERRAIN.observatory.rim}" stroke-width=".8"/>
      <path d="M41 47 A21 23 0 0 1 83 47 Z" fill="${TERRAIN.observatory.mid}" stroke="${TERRAIN.observatory.rim}" stroke-width="1"/>
      <path d="M51 27.5 C48 34 47 40 47 47 M66 24.5 C68 32 69 39 70 47" fill="none" stroke="${TERRAIN.observatory.far}" stroke-width="1" opacity=".7"/>
      <rect x="60" y="27" width="4.4" height="13" rx="1" fill="#f3d286"/>
      <path d="M62 24 V17" stroke="#d9b05a" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="62" cy="16" r="2.6" fill="#e6bd63" stroke="#fff2cc" stroke-width=".6"/>
    </g>`;
  }

  const CUTOUTS = { summit: summitCutout, forest: forestCutout, river: riverCutout, meadow: meadowCutout, observatory: observatoryCutout };
  function cutout(terrain, flip) {
    const draw = CUTOUTS[terrain] || meadowCutout;
    return `<svg class="hex-pop-svg" viewBox="0 0 124 96" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${flip ? `<g transform="translate(124 0) scale(-1 1)">${draw()}</g>` : draw()}</svg>`;
  }

  // ---------- card emblems (120 x 76) ----------
  // Each emblem shows what the card does, using the same symbols as the table:
  // dice = actions, a drawn card = draw, eyes = insight, suns = blessedness, the petal = joy.
  function dieFace(x, y, size, value, rot) {
    const layouts = {
      3: [[-1, -1], [0, 0], [1, 1]],
      4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
      5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
      6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
    };
    const half = size / 2, off = half * 0.48, r = Math.max(1.3, size * 0.075);
    const pips = (layouts[value] || []).map(([px, py]) => `<circle cx="${n(px * off)}" cy="${n(py * off)}" r="${n(r)}" fill="#2c2a20"/>`).join("");
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="${-half}" y="${-half}" width="${size}" height="${size}" rx="${n(size * 0.2)}" fill="#fbf3e3" stroke="#f8e6b6" stroke-width="1.3"/>
      <rect x="${n(-half + 2.6)}" y="${n(-half + 2.6)}" width="${n(size - 5.2)}" height="${n(size - 5.2)}" rx="${n(size * 0.12)}" fill="none" stroke="#c9b48c" stroke-width=".7"/>
      ${pips}
    </g>`;
  }
  function sunBurst(x, y, r, rays, fill = "#f0cf85") {
    let out = `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff4d6" stroke-width=".9"/>`;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      out += `<path d="M${n(x + Math.cos(a) * (r + 2))} ${n(y + Math.sin(a) * (r + 2))} L${n(x + Math.cos(a) * (r + 4.6))} ${n(y + Math.sin(a) * (r + 4.6))}" stroke="${fill}" stroke-width="1.3" stroke-linecap="round"/>`;
    }
    return out;
  }
  function joyPetal(x, y, scale, fill = "#f0cf85") {
    // The joy resource icon: one three-lobed petal, base at (x, y).
    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(-12 -20.4)" fill="${fill}">
      <path d="M12 20.4C7.8 16.6 7.8 11.4 12 5.6C16.2 11.4 16.2 16.6 12 20.4Z"/>
      <path d="M12 20.4C6.4 18.8 3.4 14.8 3.2 9.2C8 10 10.2 13.4 12 20.4Z" opacity=".78"/>
      <path d="M12 20.4C17.6 18.8 20.6 14.8 20.8 9.2C16 10 13.8 13.4 12 20.4Z" opacity=".78"/>
    </g>`;
  }
  function cardArt(id) {
    const open = `<svg class="card-art-svg" viewBox="0 0 120 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`;
    if (id === "clear-distinction") {
      // Two cards stay in the deck while one is pulled up and out: Draw 1 card.
      return `${open}
        <rect width="120" height="76" fill="url(#pp-card-definition)"/>
        <circle cx="60" cy="38" r="31" fill="none" stroke="#e8cf9a" stroke-width=".7" opacity=".3" stroke-dasharray="1 4"/>
        <g transform="rotate(-14 34 56)">
          <rect x="20" y="42" width="26" height="34" rx="3" fill="#0f3436" stroke="#e8cf9a" stroke-width="1"/>
          <rect x="24" y="46" width="18" height="26" rx="1.5" fill="none" stroke="#e8cf9a" stroke-width=".6" opacity=".65"/>
          <path d="M33 54 l4 5 -4 5 -4 -5Z" fill="none" stroke="#e8cf9a" stroke-width=".9"/>
        </g>
        <g transform="rotate(10 45 47)">
          <rect x="32" y="30" width="26" height="34" rx="3" fill="#123c40" stroke="#e8cf9a" stroke-width="1"/>
          <rect x="36" y="34" width="18" height="26" rx="1.5" fill="none" stroke="#e8cf9a" stroke-width=".6" opacity=".65"/>
          <path d="M45 42 l4 5 -4 5 -4 -5Z" fill="none" stroke="#e8cf9a" stroke-width=".9"/>
        </g>
        <path d="M53 42 Q66 20 82 27" fill="none" stroke="#f1d596" stroke-width="1.3" stroke-dasharray="1.5 4" stroke-linecap="round"/>
        <path d="M77 21.5 L85 26.5 L78 32.5" fill="none" stroke="#f1d596" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="rotate(7 84 42)">
          <rect x="69" y="20" width="30" height="42" rx="3.5" fill="#f8efdc" stroke="#fdf7e8" stroke-width="1.2"/>
          <rect x="73" y="24" width="22" height="34" rx="2" fill="none" stroke="#b78d44" stroke-width=".8"/>
          <path d="M84 31 L91 41 L84 51 L77 41Z" fill="#d5a556" stroke="#7c5622" stroke-width=".7"/>
          <path d="M84 34.5 L87.8 41 L84 47.5 L80.2 41Z" fill="#fbf2dd"/>
          <path d="M77 57.5 H91" stroke="#b78d44" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
        </g>
        ${star4(104, 17, 4.2, "#f1d596", "#fff6de")}${star4(103, 59, 3, "#f1d596", "#fff6de")}
      </svg>`;
    }
    if (id === "common-notion") {
      // Two eyes that share one centre: what is common to all minds, and the gain of two insight.
      return `${open}
        <rect width="120" height="76" fill="url(#pp-card-axiom)"/>
        <g style="mix-blend-mode:screen">
          <path d="M22 38 Q45 19 68 38 Q45 57 22 38Z" fill="#f0cf85" opacity=".62"/>
          <path d="M52 38 Q75 19 98 38 Q75 57 52 38Z" fill="#7fc3bb" opacity=".62"/>
        </g>
        <path d="M22 38 Q45 19 68 38 Q45 57 22 38Z" fill="none" stroke="#fbf2dd" stroke-width="1.2"/>
        <path d="M52 38 Q75 19 98 38 Q75 57 52 38Z" fill="none" stroke="#fbf2dd" stroke-width="1.2"/>
        <circle cx="60" cy="38" r="8" fill="#fff8e7" opacity=".22"/>
        <circle cx="45" cy="38" r="5.8" fill="#0e2823" stroke="#fbf2dd" stroke-width="1"/>
        <circle cx="75" cy="38" r="5.8" fill="#0e2823" stroke="#fbf2dd" stroke-width="1"/>
        <circle cx="43.6" cy="36.4" r="1.7" fill="#fff" opacity=".85"/><circle cx="73.6" cy="36.4" r="1.7" fill="#fff" opacity=".85"/>
        ${star4(60, 38, 4.6, "#fff3cf", "#fffaf0")}
        <g fill="#f1d596" opacity=".8"><circle cx="18" cy="58" r="1.3"/><circle cx="103" cy="18" r="1.2"/><circle cx="104" cy="58" r="1.3"/><circle cx="17" cy="17" r="1.1"/></g>
      </svg>`;
    }
    if (id === "intuitive-glance") {
      // One glance that takes in two suns: the gain of two blessedness.
      return `${open}
        <rect width="120" height="76" fill="url(#pp-card-proposition)"/>
        ${sunBurst(76, 24, 8.5, 10)}${sunBurst(99, 16.5, 5.2, 8, "#f6d98f")}
        <g fill="none" stroke="#f1d596" stroke-width=".9" opacity=".5" stroke-linecap="round">
          <path d="M66 34 L71 29"/><path d="M72 39 L80 32"/>
        </g>
        <path d="M12 52 Q44 29 76 52 Q44 68 12 52Z" fill="#f7eedb" stroke="#fffaf0" stroke-width="1.2"/>
        <circle cx="47" cy="50" r="9.6" fill="url(#pp-gold)" stroke="#7c5622" stroke-width=".8"/>
        <circle cx="51.5" cy="47" r="4.1" fill="#10233a"/>
        <circle cx="50" cy="45.5" r="1.5" fill="#fff" opacity=".9"/>
        <g fill="#f4dca2"><circle cx="22" cy="18" r="1.4"/><circle cx="106" cy="42" r="1.2"/><circle cx="23" cy="64" r="1.1"/><circle cx="105" cy="63" r="1.2"/></g>
      </svg>`;
    }
    if (id === "joyful-step") {
      // One footprint with one petal springing from it: Gain 1 joy.
      return `${open}
        <rect width="120" height="76" fill="url(#pp-card-emotion)"/>
        <path d="M14 72 A54 54 0 0 1 106 72 Z" fill="#e2a066" opacity=".28"/>
        <path d="M26 62 C38 36 60 20 84 21" fill="none" stroke="#f6d98f" stroke-width="1.3" stroke-dasharray="1.5 4.5" stroke-linecap="round"/>
        <path d="M79 15.5 L86 20.5 L79.5 26.5" fill="none" stroke="#f6d98f" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(40 47) rotate(-24)">
          <g fill="#fbf2de" stroke="#fffaf0" stroke-width=".6">
            <ellipse cx="-4.6" cy="-18.4" rx="1.9" ry="2.4" transform="rotate(-14 -4.6 -18.4)"/>
            <ellipse cx="-0.3" cy="-19.6" rx="2" ry="2.5"/>
            <ellipse cx="4.2" cy="-18.9" rx="1.9" ry="2.3" transform="rotate(10 4.2 -18.9)"/>
            <ellipse cx="7.7" cy="-16.2" rx="1.6" ry="2" transform="rotate(24 7.7 -16.2)"/>
          </g>
          <path d="M0 -15 C7.5 -15 9.5 -7 8.5 -1 C7.5 5 4.5 9 1.5 11 C-2.5 11 -5 7 -5.5 1 C-6 -5 -6.5 -15 0 -15Z" fill="#fbf2de" stroke="#fffaf0" stroke-width=".9"/>
          <ellipse cx="-1.2" cy="18.5" rx="5.6" ry="6.2" fill="#fbf2de" stroke="#fffaf0" stroke-width=".9"/>
          <path d="M2.5 -9 C4.5 -5 4.6 -1 3.6 3" fill="none" stroke="#b98f8c" stroke-width="1" opacity=".45" stroke-linecap="round"/>
        </g>
        ${joyPetal(90, 46, 1.45, "url(#pp-gold)")}
        ${star4(107, 28, 3.6, "#f6d98f", "#fff4d6")}${star4(67, 13, 2.8, "#f6d98f", "#fff4d6")}
      </svg>`;
    }
    // sufficient-reason: two tumbling dice give the card's two actions.
    return `${open}
      <rect width="120" height="76" fill="url(#pp-card-axiom)"/>
      <circle cx="60" cy="39" r="29" fill="none" stroke="#f1d596" stroke-width=".7" opacity=".3"/>
      <circle cx="60" cy="39" r="21" fill="none" stroke="#f1d596" stroke-width="16" opacity=".14"/>
      ${dieFace(44, 39, 28, 5, -14)}${dieFace(78, 41, 28, 3, 12)}
      <path d="M28 63 Q60 71 92 63" fill="none" stroke="#e8cf9a" stroke-width="1" opacity=".35" stroke-dasharray="1 4" stroke-linecap="round"/>
      <g fill="#f4dca2"><circle cx="22" cy="18" r="1.5"/><circle cx="100" cy="18" r="1.2"/><circle cx="104" cy="30" r="1"/></g>
      ${star4(26, 30, 3.4, "#f1d596", "#fff6de")}${star4(99, 58, 3, "#f1d596", "#fff6de")}
    </svg>`;
  }

  // ---------- player pawn standees (40 x 56, fold tab at bottom) ----------
  function pawn(player) {
    const id = player === 0 ? "pp-pawn-gold" : "pp-pawn-teal";
    const gem = player === 0 ? "#23443b" : "#0f3d3b";
    const silhouette = "M20 4 C14.6 4 10.6 8.2 10.6 13.6 C10.6 16.6 11.6 19.2 13.4 21.2 C8.8 24.6 6.4 30.6 6.2 39.6 C6.1 45 7.8 49.6 20 49.6 C32.2 49.6 33.9 45 33.8 39.6 C33.6 30.6 31.2 24.6 26.6 21.2 C28.4 19.2 29.4 16.6 29.4 13.6 C29.4 8.2 25.4 4 20 4 Z";
    return `<svg class="token-svg" viewBox="0 0 40 56" aria-hidden="true" focusable="false">
      <path d="M9 50 H31 V55.5 H9 Z" fill="#c9b48c" stroke="#a18a62" stroke-width=".6"/>
      <path d="${silhouette}" fill="#fbf3df" stroke="#b7a27b" stroke-width=".7"/>
      <path d="${silhouette}" fill="url(#${id})" transform="translate(20 48) scale(.8) translate(-20 -48)" stroke="#2a1c0c" stroke-opacity=".4" stroke-width=".5"/>
      <ellipse cx="16.4" cy="11.8" rx="2.2" ry="3.4" fill="#fff" opacity=".42" transform="rotate(-24 16.4 11.8)"/>
      <path d="M12.6 32.4 C13.4 29 14.6 26.6 16.2 25" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".32"/>
      <circle cx="20" cy="34.6" r="3.3" fill="${gem}" stroke="#f9e8be" stroke-width="1"/>
      <path d="M20 32.4 L20.8 34 L22.4 34.6 L20.8 35.4 L20 37 L19.2 35.4 L17.6 34.6 L19.2 34 Z" fill="#f3d58e"/>
    </svg>`;
  }

  // ---------- icons ----------
  const icons = {
    insight: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.4 12C5.6 7.6 8.6 5.7 12 5.7S18.4 7.6 21.6 12C18.4 16.4 15.4 18.3 12 18.3S5.6 16.4 2.4 12Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>`,
    clarity: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6 20 12 12 21.4 4 12Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 2.6 16 12 12 21.4 8 12Z" fill="currentColor" opacity=".85"/></svg>`,
    joy: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.4C7.8 16.6 7.8 11.4 12 5.6C16.2 11.4 16.2 16.6 12 20.4Z" fill="currentColor"/><path d="M12 20.4C6.4 18.8 3.4 14.8 3.2 9.2C8 10 10.2 13.4 12 20.4Z M12 20.4C17.6 18.8 20.6 14.8 20.8 9.2C16 10 13.8 13.4 12 20.4Z" fill="currentColor" opacity=".72"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3.6" fill="currentColor"/><g stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 2.4v2.8M12 18.8v2.8M2.4 12h2.8M18.8 12h2.8M5.2 5.2 7.2 7.2M16.8 16.8l2 2M18.8 5.2 16.8 7.2M7.2 16.8l-2 2"/></g></svg>`,
    die: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.6" y="3.6" width="16.8" height="16.8" rx="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/><g fill="currentColor"><circle cx="8.4" cy="8.4" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="15.6" cy="15.6" r="1.3"/><circle cx="15.6" cy="8.4" r="1.3"/><circle cx="8.4" cy="15.6" r="1.3"/></g></svg>`,
    scroll: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 4.8h10.2a2 2 0 0 1 2 2V17a2.6 2.6 0 0 1-2.6 2.6H8a2.6 2.6 0 0 1-2.6-2.6V6.8a2 2 0 0 1 1.1-2Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.8 9.2h6.4M8.8 12.4h6.4M8.8 15.6h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`,
    flag: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 21V3.5M6 4.5h11l-2.4 4 2.4 4H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    book: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.6c2.8-.8 5.4-.4 8 1.2 2.6-1.6 5.2-2 8-1.2v13c-2.8-.8-5.4-.4-8 1.2-2.6-1.6-5.2-2-8-1.2Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 6.8v13" stroke="currentColor" stroke-width="1.7"/></svg>`,
    star: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.8 14.5 9.5 21.2 12 14.5 14.5 12 21.2 9.5 14.5 2.8 12 9.5 9.5Z" fill="currentColor"/></svg>`,
    check: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.6 4.4 4.4L19 7.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  // ---------- brand mark: a small open-book hexagon ----------
  const brandMark = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <polygon points="24,2.5 42.6,13.25 42.6,34.75 24,45.5 5.4,34.75 5.4,13.25" fill="none" stroke="url(#pp-gold)" stroke-width="1.8"/>
    <polygon points="24,6.4 39,15.2 39,32.8 24,41.6 9,32.8 9,15.2" fill="#12342b" stroke="url(#pp-gold)" stroke-width=".9" opacity=".9"/>
    <g fill="none" stroke="url(#pp-gold)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M24 35.5 V19"/><path d="M24 27 L16.5 19.5 M24 27 L31.5 19.5 M24 22.5 L19.2 15.4 M24 22.5 L28.8 15.4"/>
    </g>
    <circle cx="24" cy="13.6" r="3.2" fill="url(#pp-gold)"/>
  </svg>`;

  // ---------- cover ornament (viewBox 0 0 400 520) ----------
  function coverCorner() {
    return `<g fill="none" stroke="url(#pp-gold)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 76 V38 Q14 14 38 14 H76" stroke-width="2.4"/>
      <path d="M26 64 V40 Q26 26 40 26 H64" stroke-width="1" opacity=".8"/>
      <path d="M14 98 Q14 66 40 62 Q66 58 62 38 Q58 24 44 28 Q34 32 40 42" stroke-width="1.2" opacity=".85"/>
      <path d="M70 30 Q84 24 92 34 Q96 44 86 48 Q78 50 76 42" stroke-width="1" opacity=".75"/>
      <path d="M38 38 l5 6 -5 6 -5 -6Z" fill="url(#pp-gold)" stroke="none"/>
    </g>`;
  }
  function coverOrnament() {
    // emblem centred at (200, 350): a hexagon holding a small tree of reason
    const cx = 200, cy = 350, r = 76;
    const hex = (rad) => Array.from({ length: 6 }, (_, i) => {
      const a = Math.PI / 180 * (60 * i - 90);
      return `${n(cx + rad * Math.cos(a))},${n(cy + rad * Math.sin(a))}`;
    }).join(" ");
    const branch = (dir) => {
      const tiers = [[348, 12], [362, 21], [376, 30]];
      return tiers.map(([y, reach]) =>
        `<path d="M${cx} ${y + 13} Q${n(cx + dir * reach * 0.45)} ${y + 3} ${cx + dir * reach} ${y - 5}" stroke-width="2"/>` +
        `<path d="M${cx + dir * reach} ${y - 5} q${dir * 6} -3 ${dir * 8} -9" stroke-width="1.5"/>` +
        `<circle cx="${cx + dir * reach}" cy="${y - 5}" r="2.4" fill="url(#pp-gold)" stroke="none"/>`
      ).join("");
    };
    const leaf = (x, y, a) => `<path d="M0 0 Q5 -4 10 0 Q5 3.5 0 0Z" fill="url(#pp-gold)" transform="translate(${x} ${y}) rotate(${a})"/>`;
    return `<svg class="pp-cover-ornament" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <g transform="translate(0 0)">${coverCorner()}</g>
      <g transform="translate(400 0) scale(-1 1)">${coverCorner()}</g>
      <g transform="translate(0 520) scale(1 -1)">${coverCorner()}</g>
      <g transform="translate(400 520) scale(-1 -1)">${coverCorner()}</g>
      <rect x="14" y="14" width="372" height="492" fill="none" stroke="url(#pp-gold)" stroke-width="1.4" opacity=".8"/>
      <rect x="25" y="25" width="350" height="470" fill="none" stroke="url(#pp-gold)" stroke-width=".8" opacity=".55"/>
      <g fill="none" stroke="url(#pp-gold)">
        <polygon points="${hex(r)}" stroke-width="2.4"/>
        <polygon points="${hex(r - 9)}" stroke-width="1" opacity=".7"/>
        <circle cx="${cx}" cy="${cy}" r="56" stroke-width=".8" opacity=".45" stroke-dasharray="1 5"/>
      </g>
      <g fill="url(#pp-gold)">
        ${Array.from({ length: 6 }, (_, i) => {
          const a = Math.PI / 180 * (60 * i - 90);
          return `<circle cx="${n(cx + (r + 9) * Math.cos(a))}" cy="${n(cy + (r + 9) * Math.sin(a))}" r="2.6"/>`;
        }).join("")}
      </g>
      <g fill="none" stroke="url(#pp-gold)" stroke-linecap="round" stroke-linejoin="round">
        <path d="M${cx} 334 C${cx - 2.5} 352 ${cx + 2.5} 374 ${cx} 398" stroke-width="4.4"/>
        <path d="M${cx} 394 Q${cx - 10} 404 ${cx - 22} 406" stroke-width="2.2"/>
        <path d="M${cx} 394 Q${cx + 10} 404 ${cx + 22} 406" stroke-width="2.2"/>
        ${branch(-1)}${branch(1)}
      </g>
      <circle cx="${cx}" cy="322" r="6" fill="url(#pp-gold)"/>
      <circle cx="${cx}" cy="322" r="11.5" fill="none" stroke="url(#pp-gold)" stroke-width=".9" opacity=".75"/>
      ${leaf(cx - 36, 356, -160)}${leaf(cx + 26, 356, -20)}${leaf(cx - 26, 380, -155)}${leaf(cx + 16, 380, -25)}
      <g fill="url(#pp-gold)" opacity=".9">
        <circle cx="143" cy="330" r="1.8"/><circle cx="257" cy="330" r="1.8"/><circle cx="152" cy="396" r="1.6"/><circle cx="248" cy="396" r="1.6"/>
      </g>
      <g fill="none" stroke="url(#pp-gold)" stroke-width="1.2" opacity=".85">
        <path d="M200 442 q-15 0 -15 -8 q0 -6.5 6.5 -6.5 q7.5 0 8.5 14.5 q1 -14.5 8.5 -14.5 q6.5 0 6.5 6.5 q0 8 -15 8Z"/>
        <path d="M152 448 H248"/>
      </g>
      ${star4(200, 54, 6.5, "#e2b25e", "#fdeec2")}
      <path d="M170 72 Q200 86 230 72" fill="none" stroke="url(#pp-gold)" stroke-width="1" opacity=".6"/>
    </svg>`;
  }

  // ---------- page emblem (faint compass-rose printed in the spread) ----------
  function pageEmblem() {
    const ticks = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      const r1 = i % 4 === 0 ? 170 : 182, r2 = 196;
      return `<path d="M${n(430 + Math.cos(a) * r1)} ${n(372 + Math.sin(a) * r1)} L${n(430 + Math.cos(a) * r2)} ${n(372 + Math.sin(a) * r2)}"/>`;
    }).join("");
    return `<svg class="pp-page-emblem" viewBox="0 0 860 740" aria-hidden="true" focusable="false">
      <g transform="translate(0 0)">
        <g fill="none" stroke="#8b6c3d" stroke-width="1">
          <circle cx="430" cy="372" r="212" opacity=".35"/><circle cx="430" cy="372" r="200" opacity=".3" stroke-dasharray="2 6"/>
          <g opacity=".3">${ticks}</g>
          <g opacity=".3" stroke-width="1.1">
            <polygon points="430,262 522,319 522,425 430,482 338,425 338,319"/>
            <polygon points="430,288 506,332 506,412 430,456 354,412 354,332" opacity=".7"/>
          </g>
          <path d="M430 130 V614 M188 372 H672" opacity=".22"/>
          <path d="M430 180 L448 354 L622 372 L448 390 L430 564 L412 390 L238 372 L412 354Z" opacity=".32"/>
        </g>
        <g fill="#8b6c3d" opacity=".35"><circle cx="430" cy="152" r="2.6"/><circle cx="652" cy="372" r="2.6"/><circle cx="430" cy="592" r="2.6"/><circle cx="208" cy="372" r="2.6"/></g>
      </g>
    </svg>`;
  }

  window.POPUP_ART = { sprite, tileFace, cutout, cardArt, pawn, coverOrnament, pageEmblem, brandMark, icons, TERRAIN };
})();
