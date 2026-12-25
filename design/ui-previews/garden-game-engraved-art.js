/* Garden of Reasons — engraved edition art library (design preview, English).
   A seventeenth-century collector's edition direction: copperplate line work, fine hatching,
   hand-tinted washes on aged ivory, classical ruins and botanical specimens. Every illustration
   is hand-built SVG; no remote assets and no embedded bitmaps. */
(() => {
  "use strict";

  // ---------- helpers ----------
  const n = (v) => Math.round(v * 10) / 10;
  const INK = "#241c13";
  const PAPER_HI = "#f0e6cf";
  const PALE_INK = "#6b5636";
  const R = (seed) => {
    let s = Math.abs(Math.round(seed * 7919) + 17) % 2147483646;
    if (s <= 0) s += 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };
  const star4 = (x, y, s, fill = "#c9a45a", rim = INK) =>
    `<path d="M${x} ${y - s} l${n(s * 0.3)} ${n(s * 0.7)} ${n(s * 0.7)} ${n(s * 0.3)} ${n(-s * 0.7)} ${n(s * 0.3)} ${n(-s * 0.3)} ${n(s * 0.7)} ${n(-s * 0.3)} ${n(-s * 0.7)} ${n(-s * 0.7)} ${n(-s * 0.3)} ${n(s * 0.7)} ${n(-s * 0.3)}Z" fill="${fill}" stroke="${rim}" stroke-width=".5" stroke-linejoin="round"/>`;

  const TERRAIN = {
    summit: { ink: "#252f34", wash: "#8c9ea5", wash2: "#c6d0cf", deep: "#566c75", rim: "#f3ecd9" },
    forest: { ink: "#1f2a1f", wash: "#5e765d", wash2: "#a6b399", deep: "#3b5140", rim: "#f1ead7" },
    river: { ink: "#20302e", wash: "#5d807d", wash2: "#b5c8c2", deep: "#385959", rim: "#f1ead7" },
    meadow: { ink: "#2b2c1b", wash: "#878c57", wash2: "#c3c293", deep: "#5e6240", rim: "#f3edd8" },
    observatory: { ink: "#282338", wash: "#706882", wash2: "#bfb8c2", deep: "#494262", rim: "#f1ead7" },
  };

  // ---------- shared sprite: patterns, gradients and clip for the whole page ----------
  function sprite() {
    return `<svg class="pp-sprite" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="pp-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="${INK}" stroke-width=".55" opacity=".62"/>
        </pattern>
        <pattern id="pp-hatch-dense" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="2.4" stroke="${INK}" stroke-width=".5" opacity=".7"/>
        </pattern>
        <pattern id="pp-hatch-x" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 V5 M0 0 H5" fill="none" stroke="${INK}" stroke-width=".45" opacity=".58"/>
        </pattern>
        <pattern id="pp-hatch-h" width="4" height="2.3" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="4" y2="0" stroke="${INK}" stroke-width=".5" opacity=".58"/>
        </pattern>
        <pattern id="pp-hatch-v" width="2.3" height="4" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="4" stroke="${INK}" stroke-width=".5" opacity=".55"/>
        </pattern>
        <pattern id="pp-stipple" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".5" fill="${INK}" opacity=".65"/><circle cx="3.5" cy="3.4" r=".38" fill="${INK}" opacity=".5"/>
        </pattern>
        <linearGradient id="pp-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f0e0b6"/><stop offset=".42" stop-color="#c9a45a"/><stop offset=".72" stop-color="#a67c33"/><stop offset="1" stop-color="#6e5228"/>
        </linearGradient>
        <linearGradient id="pp-gold-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#eddbb0"/><stop offset=".5" stop-color="#c09a52"/><stop offset="1" stop-color="#7d5d2c"/>
        </linearGradient>
        <linearGradient id="pp-ground-summit" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#eae6da"/><stop offset=".6" stop-color="#d9ddda"/><stop offset="1" stop-color="#c4cfd2"/></linearGradient>
        <linearGradient id="pp-ground-forest" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#e9e6d4"/><stop offset=".6" stop-color="#d8dbc6"/><stop offset="1" stop-color="#c0c9b4"/></linearGradient>
        <linearGradient id="pp-ground-river" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#e6e6da"/><stop offset=".6" stop-color="#d3dcd7"/><stop offset="1" stop-color="#b9c9c5"/></linearGradient>
        <linearGradient id="pp-ground-meadow" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#ece6d0"/><stop offset=".6" stop-color="#dedcc0"/><stop offset="1" stop-color="#c9c7a3"/></linearGradient>
        <linearGradient id="pp-ground-observatory" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#e7e2d8"/><stop offset=".6" stop-color="#d8d2d2"/><stop offset="1" stop-color="#c2bcbe"/></linearGradient>
        <linearGradient id="pp-sheen" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff8e8" stop-opacity=".32"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2812" stop-opacity=".16"/></linearGradient>
        <linearGradient id="pp-pawn-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecd7a4"/><stop offset=".45" stop-color="#b89657"/><stop offset="1" stop-color="#7a5d2e"/></linearGradient>
        <linearGradient id="pp-pawn-teal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9d6c8"/><stop offset=".45" stop-color="#5a9384"/><stop offset="1" stop-color="#2f584f"/></linearGradient>
        <linearGradient id="pp-card-axiom" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#c0cfbf"/><stop offset="1" stop-color="#99ae9f"/></linearGradient>
        <linearGradient id="pp-card-definition" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#c2d2d3"/><stop offset="1" stop-color="#9bb2b5"/></linearGradient>
        <linearGradient id="pp-card-proposition" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#bacad8"/><stop offset="1" stop-color="#8fa7bb"/></linearGradient>
        <linearGradient id="pp-card-emotion" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#d6c0b7"/><stop offset="1" stop-color="#b3948b"/></linearGradient>
        <linearGradient id="pp-cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5e2a24"/><stop offset=".5" stop-color="#421c18"/><stop offset="1" stop-color="#24100e"/></linearGradient>
        <clipPath id="pp-hex-clip"><polygon points="90,8 157,47 157,125 90,164 23,125 23,47"/></clipPath>
      </defs>
    </svg>`;
  }

  // ---------- printed tile faces (flat, 180 x 172) ----------
  function sunRays(cx, cy, r1, r2, count, rot = 0) {
    let out = "";
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rot;
      out += `<path d="M${n(cx + Math.cos(a) * r1)} ${n(cy + Math.sin(a) * r1)} L${n(cx + Math.cos(a) * r2)} ${n(cy + Math.sin(a) * r2)}"/>`;
    }
    return out;
  }

  function tilePattern(terrain) {
    const p = TERRAIN[terrain];
    if (terrain === "summit") {
      return `<g fill="none" stroke="${p.ink}" stroke-linecap="round" stroke-linejoin="round">
        <g opacity=".42" stroke-width=".8">
          <circle cx="140" cy="34" r="8" fill="#e7d3a2"/>
          <circle cx="140" cy="34" r="4.6" stroke-width=".5"/>
          <circle cx="140" cy="34" r="13" stroke-width=".5" stroke-dasharray="1 3"/>
          ${sunRays(140, 34, 14.5, 17.5, 16, 0.1)}
          <path d="M10 124 L30 98 L42 110 L60 84 L80 108 L100 88 L126 114 L144 100 L170 122" stroke-width=".8"/>
          <path d="M20 136 L42 114 L56 126 L74 106 L96 128 L116 112 L142 134" stroke-width=".6" opacity=".7"/>
          <path d="M30 98 L26 106 M30 98 L35 105 M60 84 L55 94 M60 84 L66 92 M100 88 L95 97 M100 88 L106 96" stroke-width=".6"/>
          <path d="M12 64 Q24 54 38 60 T62 56" stroke-width=".6"/>
          <path d="M14 74 Q28 64 42 70 T66 66" stroke-width=".5" opacity=".7"/>
        </g>
        <path d="M8 148 Q34 140 62 146 T116 142 T172 148" stroke-width=".7" opacity=".35"/>
      </g>`;
    }
    if (terrain === "forest") {
      const r = R(11);
      let out = `<g fill="none" stroke="${p.ink}" stroke-linecap="round" stroke-linejoin="round" opacity=".42">`;
      for (let i = 0; i < 6; i++) {
        const x = 18 + i * 28 + (i % 2) * 6, y = 60 + (i % 3) * 8, h = 30 + (i % 2) * 8;
        out += `<path d="M${x} ${y} v${-h}" stroke-width=".9"/><path d="M${x} ${y - 8} l-7 -9 M${x} ${y - 8} l7 -9 M${x} ${y - 17} l-5 -8 M${x} ${y - 17} l5 -8 M${x} ${y - 25} l-4 -7 M${x} ${y - 25} l4 -7" stroke-width=".7"/>`;
      }
      for (let i = 0; i < 14; i++) {
        const x = 16 + r() * 148, y = 140 + r() * 22;
        out += `<path d="M${n(x)} ${n(y)} q${n((r() - 0.5) * 4)} -6 ${n((r() - 0.5) * 8)} -10" stroke-width=".62"/>`;
      }
      out += `<path d="M10 138 Q46 128 82 136 T154 132 Q166 130 172 138" stroke-width=".7"/></g>`;
      return out;
    }
    if (terrain === "river") {
      return `<g fill="none" stroke="${p.ink}" stroke-linecap="round" opacity=".4">
        <path d="M8 100 Q26 90 44 100 T80 100 T116 100 T152 100 T174 100" stroke-width=".8"/>
        <path d="M14 116 Q30 108 46 116 T78 116 T110 116 T142 116 T170 116" stroke-width=".65"/>
        <path d="M10 132 Q28 124 46 132 T82 132 T118 132 T154 132" stroke-width=".8"/>
        <path d="M20 148 Q36 141 52 148 T84 148 T116 148 T148 148" stroke-width=".6"/>
        <g stroke-width=".7"><path d="M18 138 q-2 -16 -4 -26 M22 138 q1 -18 5 -30 M26 138 q4 -12 9 -18"/><ellipse cx="15" cy="108" rx="1.5" ry="4" transform="rotate(-8 15 108)"/><ellipse cx="27" cy="104" rx="1.5" ry="4" transform="rotate(12 27 104)"/></g>
        <path d="M122 46 Q138 38 154 46 T174 44" stroke-width=".6" opacity=".7"/>
      </g>`;
    }
    if (terrain === "meadow") {
      const r = R(23);
      let out = `<g fill="none" stroke="${p.ink}" stroke-linecap="round" opacity=".42">`;
      for (let i = 0; i < 30; i++) {
        const x = 14 + r() * 152, y = 132 + r() * 28;
        out += `<path d="M${n(x)} ${n(y)} q${n((r() - 0.5) * 4)} -6 ${n((r() - 0.5) * 9)} -11" stroke-width=".62"/>`;
      }
      for (let i = 0; i < 7; i++) {
        const x = 20 + r() * 140, y = 34 + r() * 40;
        out += `<g transform="translate(${n(x)} ${n(y)})" stroke-width=".55"><circle r="2.2"/><path d="M0 -2.6 V-4.4 M2.4 0.4 H4.2 M-1.6 2 L-2.8 3.4 M1.6 2 L2.8 3.4 M-2.4 0.4 H-4.2"/></g><path d="M${n(x)} ${n(y + 4.5)} v14" stroke-width=".55"/>`;
      }
      out += `<path d="M8 150 Q40 142 74 148 T138 145 Q158 143 172 150" stroke-width=".7"/></g>`;
      return out;
    }
    return `<g fill="none" stroke="${p.ink}" stroke-linecap="round" opacity=".4">
      <g stroke-width=".7">
        <circle cx="138" cy="38" r="14"/><circle cx="138" cy="38" r="22" stroke-dasharray="1 4"/><circle cx="138" cy="38" r="30"/>
        ${sunRays(138, 38, 31, 35, 24, 0.05)}
        <path d="M14 44 Q24 38 34 44 T54 42" stroke-width=".6"/>
      </g>
      <g fill="${p.ink}" stroke="none" opacity=".7"><circle cx="18" cy="42" r="1"/><circle cx="29" cy="38" r=".9"/><circle cx="24" cy="58" r=".8"/><circle cx="42" cy="54" r=".9"/><circle cx="50" cy="40" r=".8"/></g>
      <path d="M18 42 L29 38 L24 58 L42 54 L50 40 M58 36 L50 40" stroke-width=".5"/>
      <path d="M12 146 Q40 138 72 144 T132 140 T172 146" stroke-width=".7"/>
    </g>`;
  }

  function tileFace(terrain, flip) {
    const p = TERRAIN[terrain] || TERRAIN.meadow;
    return `<svg class="hex-face-svg" viewBox="0 0 180 172" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <polygon points="90,0 165.4,43.5 165.4,128.5 90,172 14.6,128.5 14.6,43.5" fill="#e7ddc4"/>
      <polygon points="90,3.6 163.2,44.8 163.2,127.2 90,168.4 16.8,127.2 16.8,44.8" fill="none" stroke="${PALE_INK}" stroke-width=".9" opacity=".8"/>
      <polygon points="90,8 157,47 157,125 90,164 23,125 23,47" fill="url(#pp-ground-${terrain})"/>
      <g clip-path="url(#pp-hex-clip)">
        <g${flip ? ' transform="translate(180 0) scale(-1 1)"' : ""}>${tilePattern(terrain)}</g>
        <polygon points="90,8 157,47 157,125 90,164 23,125 23,47" fill="url(#pp-sheen)"/>
        <path d="M23 47 L23 125 L90 164" fill="none" stroke="#3a2812" stroke-width="2" opacity=".09"/>
        <path d="M157 47 L157 125 L90 164" fill="none" stroke="#fff6e2" stroke-width="1" opacity=".25"/>
      </g>
      <polygon points="90,8 157,47 157,125 90,164 23,125 23,47" fill="none" stroke="${p.ink}" stroke-width="1" opacity=".7"/>
    </svg>`;
  }

  // ---------- standing cut-outs (124 x 96, fold at y = 92) ----------
  function summitCutout() {
    const p = TERRAIN.summit;
    return `<g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
      <g fill="none" stroke-width=".75" opacity=".8">
        <circle cx="99" cy="20" r="7.4" fill="#e7d3a2"/>
        <circle cx="99" cy="20" r="4.4" stroke-width=".5"/>
        ${sunRays(99, 20, 10.2, 13.4, 12, 0.1)}
      </g>
      <path d="M0 92 L17 68 L29 76 L45 52 L58 65 L70 47 L86 68 L100 58 L124 92 Z" fill="${p.wash2}" fill-opacity=".8" stroke-width=".85"/>
      <path d="M45 52 L51 59 L45 63 L40 58 Z M70 47 L76 55 L70 59 L65 54 Z" fill="${PAPER_HI}" stroke-width=".5"/>
      <path d="M10 92 L31 64 L41 72 L60 24 L82 62 L94 51 L115 92 Z" fill="${p.wash}" fill-opacity=".66" stroke-width="1.15"/>
      <path d="M60 24 L78 56 L67 67 L61 48 Z" fill="url(#pp-hatch)" stroke-width=".55"/>
      <path d="M60 24 L67 39 L59 44 L52 38 Z" fill="${PAPER_HI}" stroke-width=".55"/>
      <path d="M60 24 L59 44 L67 67 M60 24 L52 38" fill="none" stroke-width=".65"/>
      <path d="M94 51 L100 66 L94 74 L88 63 Z" fill="${PAPER_HI}" stroke-width=".5"/>
      <path d="M94 51 L94 74" fill="none" stroke-width=".5" opacity=".6"/>
      <path d="M0 92 L19 72 L32 82 L46 65 L60 80 L74 70 L88 82 L104 74 L124 92 Z" fill="${p.deep}" fill-opacity=".52" stroke-width="1.1"/>
      <path d="M46 65 L55 77 L46 80 Z" fill="${PAPER_HI}" stroke-width=".5"/>
      <path d="M0 88 Q30 84 62 88 T124 87 L124 92 L0 92 Z" fill="url(#pp-hatch)" stroke="none"/>
      <path d="M0 92 H124" fill="none" stroke-width=".7" opacity=".55"/>
      <g fill="none" stroke-width=".7" opacity=".75">
        <path d="M27 20 q2 -3 4 0 q2 -3 4 0"/><path d="M11 30 q1.7 -2.3 3.4 0 q1.7 -2.3 3.4 0"/><path d="M40 13 q1.5 -2.2 3 0 q1.5 -2.2 3 0"/>
      </g>
    </g>`;
  }

  function folBlob(cx, cy, r, fill) {
    const lobes = [[-0.62, 0.16, 0.56], [0, 0.0, 0.64], [0.6, 0.18, 0.54], [-0.3, -0.36, 0.5], [0.32, -0.32, 0.48], [0, 0.34, 0.5]];
    const circles = lobes.map(([dx, dy, k]) => `<circle cx="${n(cx + dx * r)}" cy="${n(cy + dy * r)}" r="${n(r * k)}"/>`).join("");
    const rand = R(cx * 7 + cy * 3 + r);
    let tex = "";
    for (let i = 0; i < 18; i++) {
      const a = rand() * Math.PI * 2, d = rand() * r * 0.74;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.82;
      const dx = 1.5 + rand() * 1.4, dy = 0.5 + rand() * 1.1;
      tex += `<path d="M${n(x)} ${n(y)} q${n(dx * 0.5)} ${n(-dy)} ${n(dx)} 0 q${n(-dx * 0.5)} ${n(dy)} ${n(-dx)} 0"/>`;
    }
    // a darker lower-right mass, clipped visually by hatching only inside the lobe cluster
    let shade = "";
    for (let i = 0; i < 6; i++) {
      const a = 0.3 + (i / 5) * 1.5, d = r * 0.38;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      shade += `<path d="M${n(x - r * 0.2)} ${n(y)} h${n(r * 0.4)}"/>`;
    }
    return `<g fill="${fill}" stroke="none">${circles}</g>
      <g fill="none" stroke="${INK}" stroke-width=".85" opacity=".92">${circles}</g>
      <g fill="none" stroke="${INK}" stroke-width=".45" opacity=".55">${tex}</g>
      <g fill="none" stroke="${INK}" stroke-width=".5" opacity=".4">${shade}</g>`;
  }

  function engravedTree(x, baseY, topY, r, fill, trunkHalf, barkFill = "#b9a886") {
    const cy = topY + r * 0.52;
    const tw = trunkHalf;
    const trunk = `M${n(x - tw)} ${baseY} C${n(x - tw * 0.6)} ${n(baseY - 10)} ${n(x - tw * 0.52)} ${n(cy + 8)} ${n(x - tw * 0.36)} ${n(cy)} L${n(x + tw * 0.36)} ${n(cy)} C${n(x + tw * 0.52)} ${n(cy + 8)} ${n(x + tw * 0.6)} ${n(baseY - 10)} ${n(x + tw)} ${baseY} Z`;
    return `<path d="${trunk}" fill="${barkFill}" stroke="none"/>
      <path d="${trunk}" fill="url(#pp-hatch)" stroke="none"/>
      <path d="${trunk}" fill="none" stroke="${INK}" stroke-width="1"/>
      <path d="M${n(x + tw * 0.34)} ${n(baseY - 3)} C${n(x + tw * 0.2)} ${n(baseY - 14)} ${n(x + tw * 0.26)} ${n(cy + 10)} ${n(x + tw * 0.16)} ${n(cy + 2)}" fill="none" stroke="${INK}" stroke-width=".5" opacity=".6"/>
      ${folBlob(x, cy - r * 0.16, r, fill)}`;
  }

  function fern(x, baseY, h, dir) {
    let out = `<path d="M${x} ${baseY} Q${n(x + dir * h * 0.3)} ${n(baseY - h * 0.7)} ${n(x + dir * h * 0.95)} ${n(baseY - h * 0.82)}" fill="none" stroke="${INK}" stroke-width=".9"/>`;
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      const px = x + dir * h * (0.3 * t + 0.65 * t * t), py = baseY - h * (0.7 * t + 0.12 * t) - h * 0.04;
      out += `<path d="M${n(px)} ${n(py)} l${n(dir * 3)} -${n(5 - i * 0.5)} M${n(px)} ${n(py)} l${n(-dir * 2.4)} -${n(4.4 - i * 0.4)}" stroke="${INK}" stroke-width=".7" stroke-linecap="round"/>`;
    }
    return out;
  }

  function forestCutout() {
    return `<g stroke-linejoin="round">
      <path d="M0 88 Q14 81 28 87 Q42 83 56 87 Q70 83 84 87 Q100 82 124 87 L124 92 L0 92 Z" fill="${TERRAIN.forest.wash2}" stroke="${INK}" stroke-width=".95"/>
      <path d="M0 89.4 Q24 86 48 89 T96 88.6 T124 88.8 L124 92 L0 92 Z" fill="url(#pp-hatch-h)" stroke="none" opacity=".7"/>
      ${engravedTree(22, 88, 48, 15, "#a9b39b", 2.6)}
      ${engravedTree(103, 88, 44, 16, "#a1af94", 2.8)}
      ${engravedTree(42, 89, 35, 18.5, "#849581", 3.1)}
      ${engravedTree(86, 89, 34, 18, "#7c8d79", 3.2)}
      ${engravedTree(64, 90, 21, 22.5, "#657769", 3.8, "#a3916f")}
      <g fill="none" stroke="${INK}" stroke-linecap="round">
        ${fern(12, 90, 15, -1)}${fern(30, 91, 12, 1)}${fern(96, 91, 13, -1)}${fern(112, 90, 16, 1)}
        <path d="M44 90 q-2 -6 -5 -9 M48 90 q1 -7 4 -10 M78 90 q-1 -6 -3 -9 M82 90 q2 -6 5 -9" stroke-width=".8" opacity=".8"/>
      </g>
      <g fill="${INK}" opacity=".5"><circle cx="38" cy="89" r=".8"/><circle cx="72" cy="90" r=".7"/><circle cx="106" cy="89.4" r=".8"/></g>
    </g>`;
  }

  function poplar(x, baseY, topY, w, fill) {
    const mid = baseY - (baseY - topY) * 0.45;
    const d = `M${x} ${topY} C${n(x + w * 0.55)} ${n(topY + (baseY - topY) * 0.28)} ${n(x + w * 0.62)} ${n(mid)} ${n(x + w * 0.3)} ${n(baseY)} L${n(x - w * 0.3)} ${n(baseY)} C${n(x - w * 0.62)} ${n(mid)} ${n(x - w * 0.55)} ${n(topY + (baseY - topY) * 0.28)} ${x} ${topY} Z`;
    return `<path d="${d}" fill="${fill}" fill-opacity=".8" stroke="${INK}" stroke-width=".9"/>
      <path d="M${x} ${topY + 4} V${baseY - 1}" fill="none" stroke="${INK}" stroke-width=".5" opacity=".5"/>
      <path d="M${n(x + w * 0.2)} ${n(topY + 12)} q4 8 2 18 M${n(x + w * 0.28)} ${n(mid - 4)} q3 9 1 17" fill="none" stroke="${INK}" stroke-width=".45" opacity=".45"/>`;
  }

  function riverCutout() {
    const p = TERRAIN.river;
    const reeds = (x, baseY, flip) => {
      const dir = flip ? -1 : 1;
      return `<g fill="none" stroke="${INK}" stroke-linecap="round">
          <path d="M${x} ${baseY} C${x - 1 * dir} ${baseY - 9} ${x - 2 * dir} ${baseY - 15} ${x - 4 * dir} ${baseY - 23}" stroke-width="1"/>
          <path d="M${x + 4} ${baseY} C${x + 4} ${baseY - 12} ${x + 5 * dir} ${baseY - 20} ${x + 8 * dir} ${baseY - 32}" stroke-width="1"/>
          <path d="M${x + 8} ${baseY} C${x + 9 * dir} ${baseY - 8} ${x + 11 * dir} ${baseY - 14} ${x + 15 * dir} ${baseY - 20}" stroke-width=".9"/>
        </g><g fill="#c9b689" stroke="${INK}" stroke-width=".6">
          <ellipse cx="${x + 8 * dir}" cy="${baseY - 34}" rx="1.9" ry="5.2"/>
          <ellipse cx="${x - 4 * dir}" cy="${baseY - 25}" rx="1.7" ry="4.6"/>
        </g>`;
    };
    return `<g stroke-linejoin="round" stroke-linecap="round">
      <path d="M0 62 Q16 54 32 60 Q50 50 70 58 Q94 48 124 60 L124 70 L0 70 Z" fill="${p.wash2}" fill-opacity=".85" stroke="${INK}" stroke-width=".8"/>
      <path d="M8 62 Q20 58 32 61 M46 56 Q58 52 70 57 M92 53 Q106 53 118 59" fill="none" stroke="${INK}" stroke-width=".5" opacity=".45"/>
      ${poplar(104, 70, 22, 12, p.wash)}${poplar(114, 70, 32, 10, p.deep)}
      <path d="M0 70 Q30 67 62 70 T124 69 L124 92 L0 92 Z" fill="${p.wash2}" fill-opacity=".6" stroke="none"/>
      <g fill="none" stroke="${INK}" stroke-width=".55" opacity=".55">
        <path d="M4 75 Q14 72 24 75 M70 74 Q82 71 94 74 M100 80 Q110 77 120 80 M6 84 Q16 81 26 84 M84 87 Q96 84 108 87 M44 88 Q54 85 64 88"/>
      </g>
      <path d="M8 84 L8 62 L82 62 L82 84 L64 84 A20 19 0 0 0 24 84 Z" fill="#d3c4a4" stroke="${INK}" stroke-width="1.15"/>
      <path d="M8 84 L8 62 L82 62 L82 84 L64 84 A20 19 0 0 0 24 84 Z" fill="url(#pp-hatch)" opacity=".35" stroke="none"/>
      <g fill="none" stroke="${INK}" stroke-width=".5" opacity=".65">
        <path d="M8 68.5 H26 M62 68.5 H82 M8 73 H21 M67 73 H82 M8 78.5 H14 M76 78.5 H82"/>
        <path d="M34 68.5 V66.6 M46 68.5 V66.6 M58 68.5 V66.6 M28 73 V71 M40 73 V71 M52 73 V71 M64 73 V71 M74 73 V71 M78 78.5 V77 M12 78.5 V77"/>
      </g>
      <path d="M61 84 A17 16.4 0 0 0 27 84" fill="none" stroke="${INK}" stroke-width=".65" opacity=".7"/>
      <g fill="none" stroke="${INK}" stroke-width=".5" opacity=".6">
        <path d="M62 82.6 L24 82.6" stroke-dasharray="2 2.6"/>
        <path d="M30 82.4 L33 78.4 M38 80.2 L39.2 75.8 M46 79.2 V74.6 M54 79.2 V74.8 M60 80.8 L59 76.4"/>
      </g>
      <rect x="5" y="56.6" width="80" height="5.4" fill="#d3c4a4" stroke="${INK}" stroke-width="1"/>
      <g fill="none" stroke="${INK}" stroke-width=".55" opacity=".65">
        <path d="M5 59.2 H85"/>
        <path d="M13 57.4 V62 M23 57.4 V62 M33 57.4 V62 M43 57.4 V62 M53 57.4 V62 M63 57.4 V62 M73 57.4 V62 M81 57.4 V62"/>
      </g>
      <g fill="none" stroke="${INK}" stroke-width=".5" opacity=".55">
        <path d="M33 80 Q44 76 55 80 M35 83.4 Q44 79.6 53 83.4"/>
      </g>
      ${reeds(106, 91, false)}
      <g fill="none" stroke="${INK}" stroke-width=".75" stroke-linecap="round">
        <path d="M2 91 q3 -8 6 -12 M7 91 q1 -7 3 -11 M92 91 q-2 -6 -4 -9 M97 91 q1 -7 3 -10"/>
      </g>
      <path d="M0 90.4 Q30 87 62 89.4 T124 89" fill="none" stroke="${INK}" stroke-width=".55" opacity=".5"/>
    </g>`;
  }

  function stemLeaf(x, y, dx, dy, fill) {
    return `<path d="M${x} ${y} Q${n(x + dx * 0.45 - dy * 0.3)} ${n(y + dy * 0.45 + dx * 0.3)} ${n(x + dx)} ${n(y + dy)} Q${n(x + dx * 0.55 + dy * 0.3)} ${n(y + dy * 0.55 - dx * 0.3)} ${x} ${y} Z" fill="${fill}" stroke="${INK}" stroke-width=".7"/>
      <path d="M${x} ${y} L${n(x + dx * 0.88)} ${n(y + dy * 0.88)}" fill="none" stroke="${INK}" stroke-width=".4" opacity=".6"/>`;
  }

  function meadowCutout() {
    const p = TERRAIN.meadow;
    const poppy = (x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">
      <path d="M-${r} 0 Q-${r * 0.9} -${r} 0 -${r * 0.7} Q${r * 0.9} -${r} ${r} 0 Q${r * 0.6} ${r * 0.75} 0 ${r * 0.55} Q-${r * 0.6} ${r * 0.75} -${r} 0 Z" fill="#b06a55" stroke="${INK}" stroke-width=".8"/>
      <path d="M-${r * 0.5} -${r * 0.35} Q0 -${r * 0.85} ${r * 0.5} -${r * 0.35} M-${r * 0.4} ${r * 0.3} Q0 ${r * 0.55} ${r * 0.4} ${r * 0.3}" fill="none" stroke="${INK}" stroke-width=".5" opacity=".65"/>
      <circle cx="0" cy="0" r="${n(r * 0.28)}" fill="#3a3420" stroke="${INK}" stroke-width=".6"/>
    </g>`;
    const daisy = (x, y, r) => {
      let petals = "";
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        petals += `<ellipse cx="${n(x + Math.cos(a) * r * 0.62)}" cy="${n(y + Math.sin(a) * r * 0.62)}" rx="${n(r * 0.42)}" ry="${n(r * 0.24)}" transform="rotate(${n((a * 180) / Math.PI)} ${n(x + Math.cos(a) * r * 0.62)} ${n(y + Math.sin(a) * r * 0.62)})" fill="${PAPER_HI}" stroke="${INK}" stroke-width=".6"/>`;
      }
      return `${petals}<circle cx="${x}" cy="${y}" r="${n(r * 0.34)}" fill="#c9a45a" stroke="${INK}" stroke-width=".6"/>`;
    };
    const cornflower = (x, y, r) => {
      let petals = "";
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - 0.5;
        petals += `<path d="M${x} ${y} Q${n(x + Math.cos(a - 0.5) * r)} ${n(y + Math.sin(a - 0.5) * r)} ${n(x + Math.cos(a) * r)} ${n(y + Math.sin(a) * r)} Q${n(x + Math.cos(a + 0.45) * r)} ${n(y + Math.sin(a + 0.45) * r)} ${x} ${y} Z" fill="#7d8ea6" stroke="${INK}" stroke-width=".65"/>`;
      }
      return `${petals}<circle cx="${x}" cy="${y}" r="${n(r * 0.22)}" fill="#4a3a52" stroke="${INK}" stroke-width=".5"/>`;
    };
    return `<g stroke-linejoin="round" stroke-linecap="round">
      <path d="M0 66 Q20 56 42 62 Q64 68 84 58 Q104 50 124 64 L124 92 L0 92 Z" fill="${p.wash2}" fill-opacity=".85" stroke="${INK}" stroke-width=".85"/>
      <path d="M0 78 Q26 68 52 76 Q82 64 124 80 L124 92 L0 92 Z" fill="${p.wash}" fill-opacity=".42" stroke="none"/>
      <g fill="none" stroke="${INK}" stroke-width=".5" opacity=".5">
        <path d="M6 68 Q16 65 26 68 M40 66 Q52 69 62 66 M82 60 Q94 56 106 60"/>
        <path d="M10 82 l-1 -6 M16 83 l1 -7 M22 82 l0 -6 M96 84 l1 -7 M102 84 l0 -6 M108 84 l2 -6"/>
      </g>
      <path d="M23 91 C23 81 25 73 21 64" fill="none" stroke="${INK}" stroke-width="1.1"/>
      ${stemLeaf(24, 82, 9, -7, p.wash)}${stemLeaf(24, 76, -8, -7, p.deep)}
      ${poppy(21, 62, 8, -12)}
      <path d="M52 89 C52 78 55 68 51 57" fill="none" stroke="${INK}" stroke-width="1"/>
      ${stemLeaf(53, 78, 8, -6, p.wash)}${stemLeaf(53, 70, -7, -6, p.deep)}
      ${daisy(51, 51, 7)}
      <path d="M78 89 C79 80 82 72 79 62" fill="none" stroke="${INK}" stroke-width="1"/>
      ${stemLeaf(80, 79, 8, -7, p.wash)}${stemLeaf(80, 71, -7, -7, p.deep)}
      ${cornflower(79, 56, 6.6)}
      <g fill="none" stroke="${INK}" stroke-width=".8">
        <path d="M96 90 C95 76 94 62 97 44"/><path d="M103 90 C105 78 104 66 102 52"/><path d="M110 90 C111 80 113 72 112 62"/>
      </g>
      <g fill="#c9b689" stroke="${INK}" stroke-width=".55">
        <ellipse cx="97.4" cy="43" rx="1.8" ry="5" transform="rotate(8 97.4 43)"/>
        <ellipse cx="102" cy="51" rx="1.6" ry="4.4" transform="rotate(-6 102 51)"/>
        <ellipse cx="112" cy="61" rx="1.5" ry="4" transform="rotate(4 112 61)"/>
      </g>
      <g fill="none" stroke="${INK}" stroke-width=".7" opacity=".75">
        <path d="M4 91 q4 -10 7 -14 M9 91 q2 -8 4 -12 M118 91 q-3 -9 -6 -13 M113 91 q-1 -7 -3 -10 M36 91 q2 -5 4 -8 M66 91 q-1 -5 -3 -8"/>
      </g>
      <path d="M0 90.6 Q30 88 62 90.2 T124 90" fill="none" stroke="${INK}" stroke-width=".5" opacity=".5"/>
      <path d="M0 89.4 Q30 87.4 62 89.6 T124 89.4 L124 92 L0 92 Z" fill="url(#pp-hatch-h)" opacity=".6"/>
    </g>`;
  }

  function observatoryCutout() {
    const p = TERRAIN.observatory;
    let flutes = "";
    for (const x of [36, 48, 60, 72]) {
      flutes += `<rect x="${x}" y="52" width="5.2" height="13.6" fill="#e0d5bd" stroke="${INK}" stroke-width=".8"/>
        <path d="M${x + 1.7} 53.4 V65 M${x + 3.5} 53.4 V65" fill="none" stroke="${INK}" stroke-width=".4" opacity=".6"/>
        <rect x="${x - 0.8}" y="50.4" width="6.8" height="1.8" fill="#d2c5aa" stroke="${INK}" stroke-width=".6"/>
        <rect x="${x - 0.8}" y="65" width="6.8" height="1.6" fill="#d2c5aa" stroke="${INK}" stroke-width=".6"/>`;
    }
    return `<g stroke-linejoin="round" stroke-linecap="round">
      <g fill="${INK}" stroke="none">
        <circle cx="14" cy="24" r=".8"/><circle cx="30" cy="11" r=".7"/><circle cx="104" cy="13" r=".8"/><circle cx="117" cy="29" r=".7"/><circle cx="23" cy="43" r=".6"/><circle cx="88" cy="10" r=".6"/>
      </g>
      <g fill="none" stroke="${INK}" stroke-width=".6" opacity=".8">
        <path d="M9 36 L20 27 L31 33"/><circle cx="20" cy="27" r="1.2" fill="${PAPER_HI}"/>
        <path d="M98 24 v5 M95.5 26.5 h5 M11 18 v4 M9 20 h4 M112 42 v4 M110 44 h4"/>
      </g>
      <path d="M0 92 L0 86 Q30 82 62 85 Q94 82 124 86 L124 92 Z" fill="${p.wash2}" fill-opacity=".8" stroke="${INK}" stroke-width=".9"/>
      <path d="M0 89.4 Q30 86.6 62 88.6 T124 88.4" fill="none" stroke="${INK}" stroke-width=".5" opacity=".5"/>
      <path d="M20 88.6 L27 80 L85 80 L92 88.6 Z" fill="#d9cdb4" stroke="${INK}" stroke-width="1"/>
      <path d="M20 88.6 L27 80 L27 84.4 L24 88.6 Z M92 88.6 L85 80 L85 84.4 L88 88.6 Z" fill="url(#pp-hatch)" stroke="none"/>
      <rect x="30" y="66" width="52" height="14" fill="#d2c5aa" stroke="${INK}" stroke-width="1.05"/>
      <g fill="none" stroke="${INK}" stroke-width=".5" opacity=".6">
        <path d="M30 71 H82 M30 76 H82"/>
        <path d="M39 66 V71 M53 66 V71 M68 66 V71 M38 71 V76 M60 71 V76 M74 71 V76 M46 76 V80 M66 76 V80"/>
      </g>
      <rect x="30" y="66" width="52" height="14" fill="url(#pp-hatch)" opacity=".22" stroke="none"/>
      ${flutes}
      <rect x="27" y="44" width="58" height="6.6" fill="#cfc2a8" stroke="${INK}" stroke-width="1"/>
      <g fill="none" stroke="${INK}" stroke-width=".5" opacity=".65"><path d="M27 46.6 H85 M27 48.4 H85"/><path d="M32 46.6 V50.6 M36 46.6 V50.6 M40 46.6 V50.6 M44 46.6 V50.6 M48 46.6 V50.6 M52 46.6 V50.6 M56 46.6 V50.6 M60 46.6 V50.6 M64 46.6 V50.6 M68 46.6 V50.6 M72 46.6 V50.6 M76 46.6 V50.6 M80 46.6 V50.6"/></g>
      <path d="M37 44 A19 19 0 0 1 75 44 Z" fill="${p.wash}" fill-opacity=".82" stroke="${INK}" stroke-width="1.1"/>
      <g fill="none" stroke="${INK}" stroke-width=".55" opacity=".55">
        <path d="M56 25 V44 M46 28 Q42 36 42 44 M66 28 Q70 36 70 44 M52 25.6 Q47 33 46.6 44 M60 25.6 Q65 33 65.4 44"/>
      </g>
      <path d="M47 44 Q52 37 56 35 Q60 37 65 44" fill="none" stroke="${INK}" stroke-width=".6" opacity=".55"/>
      <rect x="52" y="19" width="8" height="6.6" fill="#d2c5aa" stroke="${INK}" stroke-width=".85"/>
      <path d="M56 19 V11" fill="none" stroke="${INK}" stroke-width="1"/>
      <circle cx="56" cy="9.6" r="2.2" fill="url(#pp-gold)" stroke="${INK}" stroke-width=".6"/>
      <g transform="translate(66 38) rotate(-32)">
        <rect x="0" y="-4.2" width="42" height="7.6" rx="2" fill="url(#pp-gold)" stroke="${INK}" stroke-width=".9"/>
        <rect x="27" y="-4.8" width="3" height="8.8" fill="#9c7c44" stroke="${INK}" stroke-width=".55"/>
        <rect x="36" y="-4.8" width="3" height="8.8" fill="#9c7c44" stroke="${INK}" stroke-width=".55"/>
        <ellipse cx="42" cy="-0.4" rx="2.4" ry="4.4" fill="#d9c8a2" stroke="${INK}" stroke-width=".7"/>
        <path d="M4 -1.6 H26" fill="none" stroke="${INK}" stroke-width=".45" opacity=".5"/>
      </g>
      <g fill="none" stroke="${INK}" stroke-width=".8">
        <path d="M12 90 Q10 82 14 78 Q20 80 21 86 M18 88 Q18 82 21 78 M110 89 Q112 82 108 78 Q102 80 101 86 M104 88 Q104 82 101 78"/>
      </g>
      <g fill="${INK}" opacity=".55"><circle cx="15" cy="79" r=".8"/><circle cx="107" cy="79" r=".8"/><circle cx="20" cy="83" r=".6"/></g>
    </g>`;
  }

  const CUTOUTS = { summit: summitCutout, forest: forestCutout, river: riverCutout, meadow: meadowCutout, observatory: observatoryCutout };
  function cutout(terrain, flip) {
    const draw = CUTOUTS[terrain] || meadowCutout;
    return `<svg class="hex-pop-svg" viewBox="0 0 124 96" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${flip ? `<g transform="translate(124 0) scale(-1 1)">${draw()}</g>` : draw()}</svg>`;
  }

  // ---------- card emblems (120 x 76): engraved plates, hand-tinted ----------
  function cardPlate(wash, inner) {
    return `<svg class="card-art-svg" viewBox="0 0 120 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="120" height="76" fill="#e5d8bd"/>
      <rect x="2.2" y="2.2" width="115.6" height="71.6" fill="none" stroke="${INK}" stroke-width=".7" opacity=".6"/>
      <rect x="4.6" y="4.6" width="110.8" height="66.8" fill="url(#${wash})"/>
      <rect x="4.6" y="4.6" width="110.8" height="66.8" fill="url(#pp-hatch-h)" opacity=".22"/>
      <rect x="4.6" y="4.6" width="110.8" height="66.8" fill="none" stroke="${INK}" stroke-width=".7"/>
      <rect x="6.2" y="6.2" width="107.6" height="63.6" fill="none" stroke="#f4ead4" stroke-width=".5" opacity=".55"/>
      ${inner}
    </svg>`;
  }

  function engravedDie(x, y, size, value, rot) {
    const layouts = {
      3: [[-1, -1], [0, 0], [1, 1]],
      4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
      5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
      6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
    };
    const half = size / 2, off = half * 0.46, r = Math.max(1.35, size * 0.078);
    const pips = (layouts[value] || []).map(([px, py]) => `<circle cx="${n(px * off)}" cy="${n(py * off)}" r="${n(r)}" fill="${INK}"/><circle cx="${n(px * off - r * 0.3)}" cy="${n(py * off - r * 0.3)}" r="${n(r * 0.28)}" fill="#f4ead4" opacity=".55"/>`).join("");
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="${-half}" y="${-half}" width="${size}" height="${size}" rx="${n(size * 0.16)}" fill="#efe5cc" stroke="${INK}" stroke-width="1.1"/>
      <rect x="${-half}" y="${-half}" width="${size}" height="${size}" rx="${n(size * 0.16)}" fill="url(#pp-hatch)" opacity=".2"/>
      <rect x="${n(-half + 2.4)}" y="${n(-half + 2.4)}" width="${n(size - 4.8)}" height="${n(size - 4.8)}" rx="${n(size * 0.09)}" fill="none" stroke="${INK}" stroke-width=".5" opacity=".5"/>
      <rect x="${n(half - 3)}" y="${n(-half + 2)}" width="2.6" height="${n(size - 4)}" rx="1" fill="url(#pp-hatch-dense)" opacity=".75"/>
      <rect x="${n(-half + 2)}" y="${n(half - 2.9)}" width="${n(size - 4)}" height="2.4" rx="1" fill="url(#pp-hatch-dense)" opacity=".75"/>
      ${pips}
    </g>`;
  }

  function engravedSun(x, y, r, rot = 0) {
    let rays = "";
    const count = 16;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rot;
      const inner = r + 2, outer = r + (i % 2 ? 4.4 : 6.8);
      rays += `<path d="M${n(x + Math.cos(a) * inner)} ${n(y + Math.sin(a) * inner)} L${n(x + Math.cos(a) * outer)} ${n(y + Math.sin(a) * outer)}" stroke="${INK}" stroke-width="${i % 2 ? .55 : .85}"/>`;
    }
    return `<g fill="none" stroke-linecap="round">
      <circle cx="${x}" cy="${y}" r="${r}" fill="#e4d0a0" stroke="${INK}" stroke-width=".95"/>
      <circle cx="${x}" cy="${y}" r="${n(r * 0.62)}" stroke="${INK}" stroke-width=".5" opacity=".7"/>
      <circle cx="${x}" cy="${y}" r="${n(r * 0.26)}" fill="#c9a45a" stroke="${INK}" stroke-width=".5"/>
      ${rays}
    </g>`;
  }

  function joyPetal(x, y, scale, fill = "#c9a45a") {
    // One three-lobed petal, base at (x, y): the joy symbol used on the table.
    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(-12 -20.4)" fill="${fill}" stroke="${INK}" stroke-width="${n(0.9 / scale)}" stroke-linejoin="round">
      <path d="M12 20.4C7.8 16.6 7.8 11.4 12 5.6C16.2 11.4 16.2 16.6 12 20.4Z"/>
      <path d="M12 20.4C6.4 18.8 3.4 14.8 3.2 9.2C8 10 10.2 13.4 12 20.4Z"/>
      <path d="M12 20.4C17.6 18.8 20.6 14.8 20.8 9.2C16 10 13.8 13.4 12 20.4Z"/>
      <path d="M12 19.4 V8 M12 19.4 L5.8 11 M12 19.4 L18.2 11" fill="none" stroke-width="${n(0.5 / scale)}" opacity=".65"/>
    </g>`;
  }

  function cardArt(id) {
    if (id === "clear-distinction") {
      // Two cards stay in the deck while one is pulled up and out: Draw 1 card.
      const back = (rot, fill) => `<g transform="translate(38 71) rotate(${rot})">
        <rect x="-13" y="-37" width="26" height="37" rx="2" fill="${fill}" stroke="${INK}" stroke-width=".95"/>
        <rect x="-10.4" y="-34.4" width="20.8" height="31.8" rx="1" fill="none" stroke="${INK}" stroke-width=".45" opacity=".7"/>
        <path d="M0 -28 L7 -18.5 L0 -9 L-7 -18.5Z" fill="none" stroke="${INK}" stroke-width=".6"/>
        <path d="M0 -24.4 L4 -18.5 L0 -12.6 L-4 -18.5Z" fill="#c9a45a" stroke="${INK}" stroke-width=".45"/>
        <g fill="${INK}" opacity=".65"><circle cx="-8" cy="-30" r=".8"/><circle cx="8" cy="-30" r=".8"/><circle cx="-8" cy="-7" r=".8"/><circle cx="8" cy="-7" r=".8"/></g>
      </g>`;
      return cardPlate("pp-card-definition", `
        <circle cx="60" cy="38" r="29" fill="none" stroke="${INK}" stroke-width=".5" opacity=".35" stroke-dasharray="1 3.4"/>
        ${back(-30, "#d8c9ab")}${back(-13, "#ded0b3")}${back(4, "#e7dabe")}
        <ellipse cx="62" cy="66.5" rx="27" ry="4" fill="url(#pp-hatch-h)" opacity=".65"/>
        <path d="M53 37 Q65 12 82 18" fill="none" stroke="${INK}" stroke-width=".8" stroke-dasharray="1.2 3.2" stroke-linecap="round"/>
        <path d="M78 12.6 L86.5 18 L79.4 24.4" fill="none" stroke="${INK}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(89 39) rotate(9)">
          <rect x="-16" y="-22" width="32" height="44" rx="2.2" fill="url(#pp-hatch-h)" opacity=".55" transform="translate(1.6 1.8)"/>
          <rect x="-16" y="-22" width="32" height="44" rx="2.2" fill="#efe5cc" stroke="${INK}" stroke-width="1.1"/>
          <rect x="-12.6" y="-18.6" width="25.2" height="37.2" rx="1" fill="none" stroke="#9c7c44" stroke-width=".7"/>
          <path d="M0 -11 L8.4 0 L0 11 L-8.4 0Z" fill="#c9a45a" stroke="${INK}" stroke-width=".65"/>
          <path d="M0 -7 L5.2 0 L0 7 L-5.2 0Z" fill="#efe5cc" stroke="${INK}" stroke-width=".5"/>
          <path d="M0 -3.2 L2.2 0 L0 3.2 L-2.2 0Z" fill="${INK}"/>
          <g fill="${INK}"><circle cx="-12.6" cy="-18.6" r=".9"/><circle cx="12.6" cy="-18.6" r=".9"/><circle cx="-12.6" cy="18.6" r=".9"/><circle cx="12.6" cy="18.6" r=".9"/></g>
        </g>
        ${star4(104, 16, 3.6, "#c9a45a", INK)}${star4(105, 60, 2.6, "#c9a45a", INK)}
      `);
    }
    if (id === "common-notion") {
      // Two eyes that share one centre: what is common to all minds, and the gain of two insight.
      const eye = (cx) => `<g>
        <path d="M${cx - 22} 38 Q${cx} 21 ${cx + 22} 38 Q${cx} 55 ${cx - 22} 38 Z" fill="${PAPER_HI}" fill-opacity=".62" stroke="${INK}" stroke-width="1.05"/>
        <path d="M${cx - 18} 35 Q${cx} 22.4 ${cx + 18} 35" fill="none" stroke="${INK}" stroke-width=".55" opacity=".6"/>
        <g transform="translate(${cx} 38)">
          <circle r="8.2" fill="#d6c7a4" stroke="${INK}" stroke-width=".75"/>
          <g fill="none" stroke="${INK}" stroke-width=".42" opacity=".7">${sunRays(0, 0, 4.4, 7.6, 12, 0.1)}</g>
          <circle r="4.3" fill="${INK}"/>
          <circle cx="-1.5" cy="-1.7" r="1.05" fill="${PAPER_HI}"/>
        </g>
      </g>`;
      return cardPlate("pp-card-axiom", `
        <g fill="none" stroke="${INK}" stroke-width=".5" opacity=".5">
          <circle cx="60" cy="38" r="27"/><circle cx="60" cy="38" r="23" stroke-dasharray="1 3.4"/>
          <path d="M60 8 V68 M30 38 H90" stroke-dasharray="1 3"/>
          ${sunRays(60, 38, 24.4, 28, 24)}
        </g>
        ${eye(37)}${eye(83)}
        <path d="M51.6 38 Q60 28.4 68.4 38 Q60 47.6 51.6 38 Z" fill="#d9bd7e" fill-opacity=".85" stroke="${INK}" stroke-width=".75"/>
        <g fill="none" stroke="${INK}" stroke-width=".55" opacity=".8">${sunRays(60, 38, 6, 9, 8, 0.2)}</g>
        <path d="M60 33.4 L61.6 36.6 L64.8 38 L61.6 39.4 L60 42.6 L58.4 39.4 L55.2 38 L58.4 36.6 Z" fill="#efe5cc" stroke="${INK}" stroke-width=".45"/>
      `);
    }
    if (id === "intuitive-glance") {
      // One glance that takes in two suns: the gain of two blessedness.
      return cardPlate("pp-card-proposition", `
        <g fill="none" stroke="${INK}" stroke-width=".55" opacity=".45" stroke-dasharray="1 3.2" stroke-linecap="round">
          <path d="M58 43 Q72 30 82 26"/><path d="M58 46 Q78 38 102 18"/>
        </g>
        ${engravedSun(82, 22, 7.8, 0.1)}${engravedSun(101, 15.5, 4.4, 0.25)}
        ${star4(24, 17, 2.8, "#c9a45a", INK)}${star4(106, 44, 2.6, "#c9a45a", INK)}${star4(21, 65, 2.2, "#c9a45a", INK)}
        <g fill="${INK}"><circle cx="14" cy="34" r=".8"/><circle cx="32" cy="20" r=".7"/><circle cx="110" cy="60" r=".7"/><circle cx="64" cy="13" r=".6"/></g>
        <path d="M9 51 Q44 27 79 51 Q44 71 9 51 Z" fill="${PAPER_HI}" fill-opacity=".92" stroke="${INK}" stroke-width="1.15"/>
        <path d="M14 48 Q44 29 74 48" fill="none" stroke="${INK}" stroke-width=".55" opacity=".6"/>
        <path d="M13 54 Q44 67 75 54" fill="none" stroke="${INK}" stroke-width=".5" opacity=".45"/>
        <g transform="translate(46 50.4)">
          <circle r="9.4" fill="#d9c8a0" stroke="${INK}" stroke-width=".85"/>
          <g fill="none" stroke="${INK}" stroke-width=".42" opacity=".65">${sunRays(0, 0, 5, 8.8, 18, 0.05)}</g>
          <circle r="4.6" fill="${INK}"/>
          <circle cx="-1.7" cy="-1.8" r="1.25" fill="${PAPER_HI}"/>
          <circle cx="1.9" cy="1.8" r=".6" fill="#c9a45a"/>
        </g>
      `);
    }
    if (id === "joyful-step") {
      // One footprint with one petal springing from it: Gain 1 joy.
      return cardPlate("pp-card-emotion", `
        <path d="M10 66 Q30 58 52 61 Q80 64 100 54 Q110 50 116 54" fill="none" stroke="${INK}" stroke-width=".5" opacity=".4"/>
        <path d="M16 64 Q34 38 58 23 Q74 13 88 14" fill="none" stroke="${INK}" stroke-width=".8" stroke-dasharray="1.2 3.4" stroke-linecap="round"/>
        <path d="M84.4 9.6 L92.6 13.6 L86.6 20.8" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
        <g fill="${PAPER_HI}" stroke="${INK}" stroke-width=".65">
          <path d="M24 58 q3 -4 6 0 q-3 3 -6 0Z"/><path d="M34 46 q3 -4 6 0 q-3 3 -6 0Z"/><path d="M74 19 q3 -4 6 0 q-3 3 -6 0Z"/>
        </g>
        <g transform="translate(42 49) rotate(-24)">
          <g fill="#efe5cc" stroke="${INK}" stroke-width=".6">
            <ellipse cx="-4.8" cy="-19" rx="1.9" ry="2.4" transform="rotate(-14 -4.8 -19)"/>
            <ellipse cx="-0.2" cy="-20.2" rx="2" ry="2.5"/>
            <ellipse cx="4.4" cy="-19.5" rx="1.9" ry="2.3" transform="rotate(10 4.4 -19.5)"/>
            <ellipse cx="8" cy="-16.6" rx="1.6" ry="2" transform="rotate(24 8 -16.6)"/>
          </g>
          <path d="M0 -15.4 C7.8 -15.4 9.8 -7 8.8 -1 C7.8 5 4.6 9.2 1.6 11.2 C-2.4 11.2 -5 7.2 -5.6 1 C-6.2 -5 -6.6 -15.4 0 -15.4Z" fill="#e7d9bd" stroke="${INK}" stroke-width="1"/>
          <path d="M-5.6 1 C-3 3 2 3 8.2 0.4 C8 5 4.6 9.2 1.6 11.2 C-2.4 11.2 -5 7.2 -5.6 1Z" fill="url(#pp-hatch)" opacity=".7"/>
          <ellipse cx="-1.2" cy="18.8" rx="5.6" ry="6.2" fill="#e7d9bd" stroke="${INK}" stroke-width="1"/>
          <path d="M-6 19 Q-1 22 4.2 19.4 Q3 24 0 24.6 Q-4 24 -6 19Z" fill="url(#pp-hatch)" opacity=".6"/>
          <path d="M2.6 -9.6 C4.6 -5.4 4.8 -1.2 3.8 2.8" fill="none" stroke="${INK}" stroke-width=".55" opacity=".65" stroke-linecap="round"/>
        </g>
        <path d="M84 58 C82 50 84 42 88 36" fill="none" stroke="${INK}" stroke-width="1.05"/>
        <path d="M84 53 Q78 50 76 44 Q82 45 84 50 Z" fill="#a7b393" stroke="${INK}" stroke-width=".65"/>
        <path d="M86 47 Q92 44 94 38 Q88 39 86 44 Z" fill="#a7b393" stroke="${INK}" stroke-width=".65"/>
        ${joyPetal(88, 39, 1.5, "#c9a45a")}
        ${star4(108, 28, 2.6, "#c9a45a", INK)}${star4(66, 11, 2.2, "#c9a45a", INK)}
      `);
    }
    // sufficient-reason: two tumbling dice give the card's two actions.
    return cardPlate("pp-card-axiom", `
      <g fill="none" stroke="${INK}" opacity=".55">
        <circle cx="60" cy="38" r="27" stroke-width=".55"/>
        <circle cx="60" cy="38" r="22" stroke-width=".45" stroke-dasharray="1 3.4"/>
        ${sunRays(60, 38, 24, 27.4, 36)}
      </g>
      <ellipse cx="61" cy="61" rx="28" ry="5" fill="url(#pp-hatch-h)" opacity=".75"/>
      <ellipse cx="61" cy="61" rx="28" ry="5" fill="none" stroke="${INK}" stroke-width=".4" opacity=".45"/>
      ${engravedDie(44, 39, 27, 5, -14)}
      ${engravedDie(77, 41, 27, 3, 12)}
      <g fill="none" stroke="${INK}" stroke-width=".55" opacity=".65" stroke-linecap="round">
        <path d="M24 68 Q60 74 96 68" stroke-dasharray="1 3.4"/>
      </g>
      ${star4(23, 20, 2.8, "#c9a45a", INK)}${star4(99, 20, 2.6, "#c9a45a", INK)}${star4(104, 58, 2.2, "#c9a45a", INK)}
    `);
  }

  // ---------- player pawns: turned chess-piece standees (40 x 56, fold tab at bottom) ----------
  function pawn(player) {
    const id = player === 0 ? "pp-pawn-gold" : "pp-pawn-teal";
    const shade = player === 0 ? "#5a4220" : "#23423a";
    const body = "M11 51.6 Q11 47 15.2 45.8 L18 45.8 Q15.2 40.4 15.2 33.8 L24.8 33.8 Q24.8 40.4 22 45.8 L24.8 45.8 Q29 47 29 51.6 Z";
    const top = "M17.4 33.8 L17.4 29.4 H22.6 V33.8 Z";
    return `<svg class="token-svg" viewBox="0 0 40 56" aria-hidden="true" focusable="false">
      <path d="M10.4 50.4 H29.6 V55.4 H10.4 Z" fill="#cdbb99" stroke="${PALE_INK}" stroke-width=".6"/>
      <g stroke="${INK}" stroke-width=".85" stroke-linejoin="round">
        <path d="M8.6 51.6 Q8.6 46.6 13.4 45.6 H26.6 Q31.4 46.6 31.4 51.6 Z" fill="url(#${id})"/>
        <path d="${body}" fill="url(#${id})"/>
        <path d="${top}" fill="url(#${id})"/>
        <ellipse cx="20" cy="29.6" rx="5.8" ry="2.1" fill="url(#${id})"/>
        <circle cx="20" cy="17.6" r="6.2" fill="url(#${id})"/>
        <path d="M20 9.4 V12" fill="none" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="20" cy="8.4" r="2.4" fill="url(#${id})"/>
      </g>
      <g fill="none" stroke="${shade}" stroke-width=".55" opacity=".6" stroke-linecap="round">
        <path d="M23.6 14.2 Q25.8 17.4 24.2 21 M24.4 35.4 Q25.2 39.6 24.4 43 M25 48.4 Q27.4 49.2 27.6 51.2"/>
      </g>
      <path d="M16.6 15.4 Q17.4 13.2 19.2 12.6" fill="none" stroke="#f4e8cd" stroke-width="1" stroke-linecap="round" opacity=".55"/>
      <path d="M19.8 29.6 H20.2" stroke="${INK}" stroke-width=".8"/>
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

  // ---------- brand mark: a compass hexagon with a six-petal rose ----------
  const brandMark = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <polygon points="24,2.5 42.6,13.25 42.6,34.75 24,45.5 5.4,34.75 5.4,13.25" fill="none" stroke="url(#pp-gold)" stroke-width="1.7"/>
    <polygon points="24,6.4 39,15.2 39,32.8 24,41.6 9,32.8 9,15.2" fill="none" stroke="url(#pp-gold)" stroke-width=".7" opacity=".65"/>
    <g fill="none" stroke="url(#pp-gold)" stroke-width=".9" opacity=".9">
      <circle cx="24" cy="24" r="9"/>
      <circle cx="24" cy="19.5" r="4.5"/><circle cx="27.9" cy="21.75" r="4.5"/><circle cx="27.9" cy="26.25" r="4.5"/><circle cx="24" cy="28.5" r="4.5"/><circle cx="20.1" cy="26.25" r="4.5"/><circle cx="20.1" cy="21.75" r="4.5"/>
    </g>
    <circle cx="24" cy="24" r="2.8" fill="url(#pp-gold)"/>
  </svg>`;

  // ---------- cover ornament (viewBox 0 0 400 520): tooled frame and rosette of reason ----------
  function coverCorner() {
    return `<g fill="none" stroke="url(#pp-gold)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 90 V38 Q14 14 38 14 H90" stroke-width="2.2"/>
      <path d="M26 72 V42 Q26 26 42 26 H72" stroke-width=".9" opacity=".8"/>
      <path d="M14 112 Q14 84 30 76" stroke-width="1" opacity=".65"/>
      <path d="M14 126 Q14 98 36 90" stroke-width=".8" opacity=".45"/>
      <path d="M50 50 l8 10 -8 10 -8 -10Z" fill="url(#pp-gold)" stroke="none"/>
      <circle cx="28" cy="28" r="2.2" fill="url(#pp-gold)" stroke="none"/>
    </g>`;
  }

  function coverOrnament() {
    const cx = 200, cy = 350, r = 80;
    const pt = (rad, deg) => [n(cx + rad * Math.cos((deg * Math.PI) / 180)), n(cy + rad * Math.sin((deg * Math.PI) / 180))];
    const hex = (rad) => Array.from({ length: 6 }, (_, i) => pt(rad, 60 * i - 90).join(",")).join(" ");
    // Six overlapping circles of radius r/2, centred at r/2: a six-petal rose inside the hexagon.
    const petals = Array.from({ length: 6 }, (_, i) => {
      const [x, y] = pt(r / 2, 60 * i);
      return `<circle cx="${x}" cy="${y}" r="${r / 2}"/>`;
    }).join("");
    return `<svg class="pp-cover-ornament" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <g transform="translate(0 0)">${coverCorner()}</g>
      <g transform="translate(400 0) scale(-1 1)">${coverCorner()}</g>
      <g transform="translate(0 520) scale(1 -1)">${coverCorner()}</g>
      <g transform="translate(400 520) scale(-1 -1)">${coverCorner()}</g>
      <rect x="14" y="14" width="372" height="492" fill="none" stroke="url(#pp-gold)" stroke-width="1.5" opacity=".82"/>
      <rect x="25" y="25" width="350" height="470" fill="none" stroke="url(#pp-gold)" stroke-width=".8" opacity=".55"/>
      <g fill="none" stroke="url(#pp-gold)">
        <polygon points="${hex(r)}" stroke-width="2.2"/>
        <polygon points="${hex(r - 9)}" stroke-width=".9" opacity=".7"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" stroke-width="1.1" opacity=".85"/>
        <g stroke-width="1.05" opacity=".86">${petals}</g>
        <circle cx="${cx}" cy="${cy}" r="17" stroke-width="1.2"/>
        <circle cx="${cx}" cy="${cy}" r="55" stroke-width=".7" opacity=".5" stroke-dasharray="1 5"/>
        <path d="M${cx - r - 14} ${cy} H${cx + r + 14} M${cx} ${cy - r - 14} V${cy + r + 14}" stroke-width=".7" opacity=".55"/>
      </g>
      <g fill="url(#pp-gold)">
        ${Array.from({ length: 6 }, (_, i) => {
          const [x, y] = pt(r + 9, 60 * i - 90);
          return `<circle cx="${x}" cy="${y}" r="2.3"/>`;
        }).join("")}
        <circle cx="${cx}" cy="${cy}" r="8"/>
      </g>
      <circle cx="${cx}" cy="${cy}" r="3.4" fill="#3a1712"/>
      <g fill="none" stroke="url(#pp-gold)" stroke-width="1.2" opacity=".8">
        <path d="M160 450 H240"/><path d="M200 444 l6 6 -6 6 -6 -6Z" fill="url(#pp-gold)" stroke="none"/>
      </g>
      <path d="M196 50 l4 5 -4 5 -4 -5Z" fill="url(#pp-gold)"/>
    </svg>`;
  }

  // ---------- page emblem: faint intaglio construction printed in the spread ----------
  function pageEmblem() {
    const cx = 430, cy = 372;
    const pt = (rad, deg) => [n(cx + rad * Math.cos((deg * Math.PI) / 180)), n(cy + rad * Math.sin((deg * Math.PI) / 180))];
    const poly = (rad, offset) => Array.from({ length: 3 }, (_, i) => pt(rad, 120 * i + offset).join(",")).join(" ");
    const ticks = Array.from({ length: 72 }, (_, i) => {
      const a = (i / 72) * Math.PI * 2;
      const r1 = i % 6 === 0 ? 184 : i % 2 === 0 ? 190 : 194, r2 = 200;
      return `<path d="M${n(cx + Math.cos(a) * r1)} ${n(cy + Math.sin(a) * r1)} L${n(cx + Math.cos(a) * r2)} ${n(cy + Math.sin(a) * r2)}"/>`;
    }).join("");
    const spokes = Array.from({ length: 24 }, (_, i) => {
      const [x1, y1] = pt(64, i * 15), [x2, y2] = pt(196, i * 15);
      return `<path d="M${x1} ${y1} L${x2} ${y2}" opacity="${i % 2 ? ".35" : ".6"}"/>`;
    }).join("");
    return `<svg class="pp-page-emblem" viewBox="0 0 860 740" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#6b5333" stroke-width="1">
        <circle cx="${cx}" cy="${cy}" r="214" opacity=".42"/>
        <circle cx="${cx}" cy="${cy}" r="200" opacity=".38"/>
        <g opacity=".42">${ticks}</g>
        <g opacity=".3">${spokes}</g>
        <g opacity=".38" stroke-width="1.1">
          <polygon points="${Array.from({ length: 6 }, (_, i) => pt(196, 60 * i - 90).join(",")).join(" ")}"/>
          <polygon points="${poly(178, 30)}"/>
          <polygon points="${poly(178, 90)}" opacity=".7"/>
          <circle cx="${cx}" cy="${cy}" r="152" opacity=".8"/>
        </g>
        <g opacity=".3" stroke-dasharray="2 6">
          <circle cx="${cx}" cy="${cy}" r="120"/>
          <path d="M${cx - 196} ${cy} H${cx + 196} M${cx} ${cy - 196} V${cy + 196}"/>
        </g>
        <circle cx="${cx}" cy="${cy}" r="46" opacity=".5"/>
        <path d="M${cx} ${cy - 38} L${cx + 33} ${cy + 19} L${cx - 33} ${cy + 19} Z" opacity=".4"/>
      </g>
      <g fill="#6b5333" opacity=".5"><circle cx="${cx}" cy="${cy}" r="3"/><circle cx="${cx}" cy="${cy - 200}" r="2.4"/><circle cx="${cx}" cy="${cy + 200}" r="2.4"/><circle cx="${cx - 200}" cy="${cy}" r="2.4"/><circle cx="${cx + 200}" cy="${cy}" r="2.4"/></g>
    </svg>`;
  }

  window.POPUP_ART = { sprite, tileFace, cutout, cardArt, pawn, coverOrnament, pageEmblem, brandMark, icons, TERRAIN };
})();
