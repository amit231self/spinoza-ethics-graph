/* Garden of Reasons — original illustration library for the premium English art draft.
   Hand-built SVG: painterly terrain tiles, card emblems, board ornaments and sculpted pieces.
   No remote assets, no embedded bitmap artwork. */
(() => {
  "use strict";

  // ---------- Small helpers ----------
  const R = (seed) => {
    let s = Math.abs(Math.round(seed * 7919) + 13) % 2147483646;
    if (s <= 0) s += 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };
  const n1 = (v) => Math.round(v * 10) / 10;
  const spark = (x, y, s, fill = "#fff3c8", op = 0.9) => `<path d="M${x} ${y - s} Q${x + s * 0.16} ${y - s * 0.16} ${x + s} ${y} Q${x + s * 0.16} ${y + s * 0.16} ${x} ${y + s} Q${x - s * 0.16} ${y + s * 0.16} ${x - s} ${y} Q${x - s * 0.16} ${y - s * 0.16} ${x} ${y - s}Z" fill="${fill}" opacity="${op}"/>`;

  /* Natural fir: overlapping boughs with drooping tips and uneven sides. */
  function fir(x, baseY, h, w, seed, fill, light = "", opacity = 1) {
    const r = R(seed);
    const tiers = Math.max(5, Math.round(h / 13));
    let out = `<g opacity="${n1(opacity)}">`;
    out += `<path d="M${n1(x - w * 0.05)} ${n1(baseY)} L${n1(x - w * 0.026)} ${n1(baseY - h * 0.2)} L${n1(x + w * 0.026)} ${n1(baseY - h * 0.2)} L${n1(x + w * 0.05)} ${n1(baseY)}Z" fill="#221810"/>`;
    for (let i = tiers - 1; i >= 0; i--) {
      const t = i / (tiers - 1);
      const apexY = baseY - h + t * h * 0.72;
      const tierH = (h * 0.72 / (tiers - 1)) * 2.4;
      const half = w * 0.5 * (0.15 + 0.85 * Math.pow(t, 0.95));
      const lx = x - half * (0.84 + r() * 0.34);
      const rx = x + half * (0.84 + r() * 0.34);
      const drop = tierH * (0.56 + r() * 0.16);
      const ty = apexY + drop;
      const uy = ty + drop * 0.24;
      out += `<path d="M${n1(lx)} ${n1(ty)} Q ${n1(lx + half * 0.34)} ${n1(apexY + drop * 0.38)}, ${n1(x)} ${n1(apexY)} Q ${n1(rx - half * 0.34)} ${n1(apexY + drop * 0.38)}, ${n1(rx)} ${n1(ty)} Q ${n1(rx - half * 0.24)} ${n1(uy)}, ${n1(x + half * 0.22)} ${n1(ty + drop * 0.16)} Q ${n1(x + half * 0.1)} ${n1(uy - drop * 0.04)}, ${n1(x)} ${n1(apexY + drop * 0.8)} Q ${n1(x - half * 0.1)} ${n1(uy - drop * 0.04)}, ${n1(x - half * 0.22)} ${n1(ty + drop * 0.16)} Q ${n1(lx + half * 0.24)} ${n1(uy)}, ${n1(lx)} ${n1(ty)} Z" fill="${fill}"/>`;
      if (light) out += `<path d="M${n1(x + half * 0.1)} ${n1(apexY + drop * 0.14)} Q ${n1(x + half * 0.4)} ${n1(apexY + drop * 0.3)}, ${n1(rx - half * 0.18)} ${n1(ty - drop * 0.02)}" fill="none" stroke="${light}" stroke-width="${n1(Math.max(0.5, w * 0.022))}" stroke-linecap="round" opacity="${n1(0.26 + r() * 0.3)}"/>`;
    }
    out += `</g>`;
    return out;
  }

  function cypress(x, baseY, h, w, fill, light = "") {
    return `<path d="M${n1(x)} ${n1(baseY - h)} C ${n1(x + w * 0.34)} ${n1(baseY - h * 0.76)}, ${n1(x + w * 0.5)} ${n1(baseY - h * 0.32)}, ${n1(x + w * 0.2)} ${n1(baseY)} L ${n1(x - w * 0.2)} ${n1(baseY)} C ${n1(x - w * 0.5)} ${n1(baseY - h * 0.32)}, ${n1(x - w * 0.34)} ${n1(baseY - h * 0.76)}, ${n1(x)} ${n1(baseY - h)}Z" fill="${fill}"/>${light ? `<path d="M${n1(x + w * 0.04)} ${n1(baseY - h * 0.94)} C ${n1(x + w * 0.26)} ${n1(baseY - h * 0.7)}, ${n1(x + w * 0.34)} ${n1(baseY - h * 0.34)}, ${n1(x + w * 0.14)} ${n1(baseY - h * 0.06)}" fill="none" stroke="${light}" stroke-width="${n1(Math.max(0.6, w * 0.07))}" stroke-linecap="round" opacity=".4"/>` : ""}`;
  }

  /* Leafy olive/oak tree: twisted trunk, branching limbs and a canopy built from
     displaced, overlapping clumps in four tonal passes. */
  function leafyTree(cx, baseY, size, seed, pal) {
    const r = R(seed);
    const cy = baseY - size * 0.98;
    const sx = size * 0.6, sy = size * 0.4;
    let out = `<ellipse cx="${n1(cx + size * 0.08)}" cy="${n1(baseY + 1)}" rx="${n1(size * 0.5)}" ry="${n1(size * 0.09)}" fill="#0e2a1f" opacity=".34"/>`;
    out += `<path d="M${n1(cx - size * 0.075)} ${n1(baseY)} C ${n1(cx - size * 0.02)} ${n1(baseY - size * 0.22)}, ${n1(cx - size * 0.09)} ${n1(baseY - size * 0.34)}, ${n1(cx - size * 0.035)} ${n1(baseY - size * 0.52)} L ${n1(cx + size * 0.04)} ${n1(baseY - size * 0.52)} C ${n1(cx + size * 0.02)} ${n1(baseY - size * 0.36)}, ${n1(cx + size * 0.08)} ${n1(baseY - size * 0.2)}, ${n1(cx + size * 0.075)} ${n1(baseY)} Z" fill="${pal.trunk}"/>`;
    out += `<path d="M${n1(cx - size * 0.012)} ${n1(baseY - size * 0.02)} C ${n1(cx + size * 0.012)} ${n1(baseY - size * 0.2)}, ${n1(cx - size * 0.02)} ${n1(baseY - size * 0.38)}, ${n1(cx + size * 0.012)} ${n1(baseY - size * 0.5)}" fill="none" stroke="${pal.trunkLit}" stroke-width="${n1(Math.max(0.7, size * 0.026))}" stroke-linecap="round" opacity=".7"/>`;
    for (let i = 0; i < 5; i++) {
      const dir = (i - 2) / 2;
      const ex = cx + dir * sx * 0.8 + (r() - 0.5) * size * 0.14;
      const ey = cy + sy * (0.1 + r() * 0.5);
      const mx = cx + dir * sx * 0.3 + (r() - 0.5) * size * 0.08;
      const my = baseY - size * 0.56 - r() * size * 0.14;
      out += `<path d="M${n1(cx + dir * size * 0.016)} ${n1(baseY - size * 0.46)} Q ${n1(mx)} ${n1(my)} ${n1(ex)} ${n1(ey)}" fill="none" stroke="${pal.trunk}" stroke-width="${n1(Math.max(0.8, size * 0.034))}" stroke-linecap="round"/>`;
    }
    const layers = [
      { c: pal.dark, n: 12, dx: 0, dy: size * 0.03, sc: 1.0, op: 1 },
      { c: pal.mid, n: 11, dx: size * 0.02, dy: size * 0.02, sc: 0.86, op: 0.97 },
      { c: pal.light, n: 8, dx: size * 0.08, dy: -size * 0.04, sc: 0.66, op: 0.95 },
      { c: pal.hi, n: 5, dx: size * 0.16, dy: -size * 0.1, sc: 0.4, op: 0.88 },
    ];
    for (const L of layers) {
      out += `<g filter="url(#foliage)" opacity="${L.op}">`;
      for (let i = 0; i < L.n; i++) {
        const ang = r() * Math.PI * 2; const rad = Math.sqrt(r());
        const px = cx + L.dx + Math.cos(ang) * rad * sx * L.sc;
        const py = cy + L.dy + Math.sin(ang) * rad * sy * (L.sc + 0.1);
        const rx = size * (0.15 + r() * 0.1) * (0.72 + L.sc * 0.34);
        const ry = rx * (0.58 + r() * 0.24);
        out += `<ellipse cx="${n1(px)}" cy="${n1(py)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${L.c}" transform="rotate(${n1((r() - 0.5) * 50)} ${n1(px)} ${n1(py)})"/>`;
      }
      out += `</g>`;
    }
    for (let i = 0; i < 16; i++) {
      const px = cx + size * 0.06 + (r() - 0.25) * sx * 1.05;
      const py = cy - size * 0.05 + (r() - 0.5) * sy * 0.95;
      out += `<ellipse cx="${n1(px)}" cy="${n1(py)}" rx="${n1(size * 0.024 + r() * size * 0.024)}" ry="${n1(size * 0.009)}" fill="${pal.hi}" transform="rotate(${n1(r() * 90 - 45)} ${n1(px)} ${n1(py)})" opacity="${n1(0.28 + r() * 0.42)}"/>`;
    }
    return out;
  }

  /* Low bush drawn with the same leafy clumps as the trees. */
  function bush(cx, baseY, size, seed, pal) {
    return leafyTree(cx, baseY + size * 0.24, size, seed, { ...pal, trunk: "transparent", trunkLit: "transparent" }).replace(/<ellipse cx="[^"]*" cy="[^"]*" rx="[^"]*" ry="[^"]*" fill="#0e2a1f" opacity="\.34"\/>/, "");
  }

  function fern(x, y, len, seed, color, op = 0.9) {
    const r = R(seed);
    let out = `<g fill="none" stroke="${color}" stroke-linecap="round" opacity="${op}">`;
    for (let i = 0; i < 5; i++) {
      const ang = (-72 + i * 36 + (r() - 0.5) * 12) * Math.PI / 180;
      const ex = x + Math.sin(ang) * len, ey = y - Math.cos(ang) * len * 0.9;
      const mx = x + Math.sin(ang) * len * 0.55, my = y - Math.cos(ang) * len * 0.72;
      out += `<path d="M${x} ${y} Q ${n1(mx)} ${n1(my)} ${n1(ex)} ${n1(ey)}" stroke-width="${n1(Math.max(0.6, len * 0.055))}"/>`;
      for (let k = 1; k <= 4; k++) {
        const t = k / 5; const px = x + (ex - x) * t, py = y + (ey - y) * t; const side = k % 2 ? 1 : -1;
        out += `<path d="M${n1(px)} ${n1(py)} q ${n1(side * len * 0.14)} ${n1(-len * 0.06)} ${n1(side * len * 0.2)} ${n1(-len * 0.17)}" stroke-width="${n1(Math.max(0.5, len * 0.032))}" opacity=".78"/>`;
      }
    }
    return out + `</g>`;
  }

  function grass(x, y, h, seed, color, op = 0.8, blades = 6) {
    const r = R(seed);
    let d = "";
    for (let i = 0; i < blades; i++) {
      const bx = x + (i - (blades - 1) / 2) * h * 0.1;
      const tipX = bx + (r() - 0.5) * h * 0.7;
      const tipY = y - h * (0.5 + r() * 0.5);
      const cx = bx + (tipX - bx) * 0.2;
      d += `M${n1(bx)} ${n1(y)} Q ${n1(cx + h * 0.08)} ${n1((y + tipY) / 2)} ${n1(tipX)} ${n1(tipY)} `;
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n1(Math.max(0.6, h * 0.065))}" stroke-linecap="round" opacity="${op}"/>`;
  }

  function flowerDrift(x, y, rx, ry, count, seed, colors, size = 1) {
    const r = R(seed);
    let out = "";
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r());
      const px = x + Math.cos(a) * rad * rx, py = y + Math.sin(a) * rad * ry;
      const s = (0.75 + r() * 1.05) * size;
      const c = colors[Math.floor(r() * colors.length)];
      if (r() > 0.5) out += `<path d="M${n1(px)} ${n1(py + s * 0.4)} q ${n1((r() - 0.5) * 2)} ${n1(s * 2)} ${n1((r() - 0.5) * 2.4)} ${n1(s * 3.4)}" fill="none" stroke="#2f5c40" stroke-width=".55" opacity=".55"/>`;
      out += `<circle cx="${n1(px)}" cy="${n1(py)}" r="${n1(s)}" fill="${c}" opacity="${n1(0.68 + r() * 0.32)}"/>`;
    }
    return out;
  }

  function poppy(x, y, r, petal, core = "#3a2a12", rot = 0) {
    let out = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
    for (let i = 0; i < 4; i++) {
      const a = i * 90 * Math.PI / 180;
      out += `<ellipse cx="${n1(Math.cos(a) * r * 0.56)}" cy="${n1(Math.sin(a) * r * 0.56)}" rx="${n1(r * 0.62)}" ry="${n1(r * 0.48)}" fill="${petal}" transform="rotate(${i * 90} ${n1(Math.cos(a) * r * 0.56)} ${n1(Math.sin(a) * r * 0.56)})" opacity=".92"/>`;
    }
    out += `<circle r="${n1(r * 0.24)}" fill="${core}"/></g>`;
    return out;
  }

  const butterfly = (x, y, s, c1, c2, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 C ${n1(-s * 1.5)} ${n1(-s * 1.25)} ${n1(-s * 1.9)} ${n1(s * 0.15)} ${n1(-s * 0.3)} ${n1(s * 0.2)}Z" fill="${c1}"/><path d="M0 0 C ${n1(s * 1.5)} ${n1(-s * 1.25)} ${n1(s * 1.9)} ${n1(s * 0.15)} ${n1(s * 0.3)} ${n1(s * 0.2)}Z" fill="${c2}"/><path d="M0 ${n1(-s * 0.5)} v ${n1(s * 1.1)}" stroke="#20180f" stroke-width=".5" stroke-linecap="round"/></g>`;

  function cloud(x, y, w, h, fill, op = 0.6) {
    return `<g fill="${fill}" opacity="${op}" filter="url(#b5)"><ellipse cx="${x}" cy="${y}" rx="${w * 0.5}" ry="${h * 0.5}"/><ellipse cx="${x + w * 0.18}" cy="${y - h * 0.14}" rx="${w * 0.32}" ry="${h * 0.42}"/><ellipse cx="${x - w * 0.2}" cy="${y + h * 0.06}" rx="${w * 0.3}" ry="${h * 0.36}"/></g>`;
  }

  const SUMMIT_FIRS = () => [
    fir(26, 194, 44, 26, 201, "#0c1f3a", "", 0.95), fir(44, 198, 34, 21, 202, "#102644", "", 0.95), fir(60, 194, 28, 17, 203, "#122a48", "", 0.9),
    fir(136, 196, 40, 24, 204, "#0c1f3a", "", 0.95), fir(154, 192, 30, 19, 205, "#102644", "", 0.92), fir(118, 198, 26, 16, 206, "#122a48", "", 0.9),
  ].join("");

  // ---------- Terrain symbols ----------
  function terrainSprite() {
    const obsStars = [[22, 22, 1.1], [42, 15, 0.8], [58, 29, 1.2], [78, 13, 0.7], [97, 25, 1], [112, 17, 0.8], [150, 22, 1.2], [160, 44, 0.8], [34, 48, 0.7], [14, 72, 0.9], [120, 58, 0.7], [54, 54, 0.8], [86, 46, 0.6], [146, 66, 0.8], [28, 98, 0.6], [160, 86, 0.7], [70, 38, 0.5], [104, 40, 0.6], [10, 36, 0.6], [170, 34, 0.6]];
    const obsStarMarkup = obsStars.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d8" opacity="${0.5 + r * 0.32}"/>`).join("");
    const meadowPal = { trunk: "#4b3a28", trunkLit: "#a38458", dark: "#264f42", mid: "#3f7459", light: "#6f9d6a", hi: "#c9da8f" };
    const meadowPalFar = { trunk: "#3d4c3e", trunkLit: "#84936e", dark: "#47735e", mid: "#5d8c6d", light: "#84ab7c", hi: "#c8d597" };
    const riverPal = { trunk: "#46351f", trunkLit: "#9a7b4e", dark: "#1e4c40", mid: "#336c54", light: "#5a9468", hi: "#b5d182" };
    const riverPal2 = { trunk: "#3e2f1c", trunkLit: "#8e7047", dark: "#1b463d", mid: "#2d6350", light: "#4f8a62", hi: "#a8c77c" };
    const forestFirs = [
      // far, misty
      [14, 112, 40, 20, 301, "#4d8677", 0.5], [34, 110, 34, 18, 302, "#4a8273", 0.52], [52, 114, 42, 21, 303, "#548d7c", 0.48],
      [118, 110, 36, 19, 304, "#4a8273", 0.52], [140, 112, 42, 21, 305, "#4d8677", 0.5], [162, 108, 34, 18, 306, "#548d7c", 0.45],
      [74, 112, 30, 16, 307, "#548d7c", 0.42], [98, 110, 32, 17, 308, "#4a8273", 0.45],
    ].map(([x, b, h, w, s, c, o]) => fir(x, b, h, w, s, c, "", o)).join("");
    const forestMidFirs = [
      [26, 154, 72, 34, 311, "url(#for-tree)", "#d8ac62", 1], [58, 150, 56, 28, 312, "#235c4d", "#c79c5b", 0.96],
      [84, 146, 48, 24, 313, "#2a6655", "", 0.92], [150, 156, 76, 36, 314, "url(#for-tree)", "#d8ac62", 1],
      [122, 150, 58, 28, 315, "#1f5648", "#c79c5b", 0.96], [172, 158, 62, 30, 316, "#1a4c42", "", 0.95],
    ].map(([x, b, h, w, s, c, l, o]) => fir(x, b, h, w, s, c, l || "", o)).join("");
    const meadowTreeline = [[22, 104, 15, 8, 401], [30, 102, 12, 7, 402], [38, 104, 17, 8, 403], [48, 101, 13, 7, 404], [57, 103, 16, 8, 405], [146, 100, 14, 7, 406], [154, 99, 17, 8, 407], [163, 101, 13, 7, 408], [171, 102, 15, 8, 409]]
      .map(([x, b, h, w, s]) => fir(x, b, h, w, s, "#3d6d55", "", 0.8)).join("");
    const riverTreeline = [[30, 102, 16, 8, 501], [40, 100, 12, 7, 502], [50, 103, 18, 8, 503], [126, 102, 14, 7, 504], [135, 100, 18, 8, 505], [146, 102, 13, 7, 506], [156, 103, 16, 8, 507]]
      .map(([x, b, h, w, s]) => fir(x, b, h, w, s, "#326658", "", 0.75)).join("");
    const obsFirs = [
      [20, 198, 46, 26, 601, "#0b1434", "#4c5f9e", 1], [38, 192, 32, 19, 602, "#0d183c", "#465a96", 0.95],
      [150, 200, 54, 30, 603, "#0a1332", "#4c5f9e", 1], [168, 194, 40, 22, 604, "#0d183c", "#465a96", 0.95],
      [120, 202, 34, 20, 605, "#0b1434", "", 0.95],
    ].map(([x, b, h, w, s, c, l, o]) => fir(x, b, h, w, s, c, l || "", o)).join("");

    return `<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">
<defs>
  <clipPath id="hexclip"><polygon points="90,9 169,54 169,154 90,199 11,154 11,54"/></clipPath>
  <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset=".28" stop-color="#d7ad62"/><stop offset=".55" stop-color="#94682e"/><stop offset=".78" stop-color="#e8c684"/><stop offset="1" stop-color="#6f4b20"/></linearGradient>
  <radialGradient id="vig" cx=".5" cy=".46" r=".68"><stop offset=".66" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#020a09" stop-opacity=".38"/></radialGradient>
  <radialGradient id="glowGold"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc86b" stop-opacity=".38"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowWhite"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowWarm"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
  <filter id="b2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="b5" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="b9" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="foliage" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".085" numOctaves="3" seed="11" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="5.5" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="rough" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="5" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
  <g id="tile-overlay">
    <rect width="180" height="208" fill="url(#vig)"/>
    <path d="M14 54 L90 11 L166 54" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5" stroke-linecap="round"/>
    <polygon points="89,11.5 167,55.5 167,152.5 90,197 13,152.5 13,55.5" fill="none" stroke="#06110f" stroke-opacity=".5" stroke-width="1.2"/>
    <polygon points="90,5.8 172.2,53 172.2,155 90,202.2 7.8,155 7.8,53" fill="none" stroke="#06110f" stroke-width="4.8"/>
    <polygon points="90,5.9 172.1,53 172.1,155 90,202.1 7.9,155 7.9,53" fill="none" stroke="url(#rim)" stroke-width="2.1"/>
  </g>

  <!-- shared card emblem paint servers -->
  <radialGradient id="ca-bg-sufficient-reason" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#3d2c69"/><stop offset="1" stop-color="#120b2c"/></radialGradient>
  <radialGradient id="ca-bg-clear-distinction" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#124647"/><stop offset="1" stop-color="#051a20"/></radialGradient>
  <radialGradient id="ca-bg-common-notion" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#3a2f70"/><stop offset="1" stop-color="#100b2a"/></radialGradient>
  <radialGradient id="ca-bg-intuitive-glance" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#223673"/><stop offset="1" stop-color="#08122e"/></radialGradient>
  <radialGradient id="ca-bg-joyful-step" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#6b2a4c"/><stop offset="1" stop-color="#250f2b"/></radialGradient>
  <linearGradient id="ca-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".45" stop-color="#d9ad5e"/><stop offset="1" stop-color="#8a5f26"/></linearGradient>
  <radialGradient id="ca-sun"><stop offset="0" stop-color="#fff8dc"/><stop offset=".45" stop-color="#ffd274"/><stop offset="1" stop-color="#e98a3a" stop-opacity="0"/></radialGradient>
  <filter id="ca-blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>

  <!-- sculpted player pieces, gold (0) and verdigris (1) -->
  <linearGradient id="pawn0-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7b511c"/><stop offset=".3" stop-color="#c98e36"/><stop offset=".58" stop-color="#f2c56f"/><stop offset=".82" stop-color="#c98e36"/><stop offset="1" stop-color="#7b511c"/></linearGradient>
  <radialGradient id="pawn0-head" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff0c4"/><stop offset=".55" stop-color="#f2c56f"/><stop offset="1" stop-color="#7b511c"/></radialGradient>
  <linearGradient id="pawn0-base" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7b511c"/><stop offset=".5" stop-color="#f2c56f"/><stop offset="1" stop-color="#7b511c"/></linearGradient>
  <linearGradient id="pawn1-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#124f52"/><stop offset=".3" stop-color="#2f958f"/><stop offset=".58" stop-color="#7fd6c7"/><stop offset=".82" stop-color="#2f958f"/><stop offset="1" stop-color="#124f52"/></linearGradient>
  <radialGradient id="pawn1-head" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#d7fff4"/><stop offset=".55" stop-color="#7fd6c7"/><stop offset="1" stop-color="#124f52"/></radialGradient>
  <linearGradient id="pawn1-base" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#124f52"/><stop offset=".5" stop-color="#7fd6c7"/><stop offset="1" stop-color="#124f52"/></linearGradient>

  <!-- ===================== SUMMIT ===================== -->
  <linearGradient id="sum-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07143a"/><stop offset=".3" stop-color="#252e67"/><stop offset=".56" stop-color="#7a4e84"/><stop offset=".8" stop-color="#e18e6c"/><stop offset="1" stop-color="#ffd59a"/></linearGradient>
  <linearGradient id="sum-lit" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0d2"/><stop offset=".36" stop-color="#efb086"/><stop offset=".74" stop-color="#a5678a"/><stop offset="1" stop-color="#654e86"/></linearGradient>
  <linearGradient id="sum-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#30396f"/><stop offset="1" stop-color="#11183f"/></linearGradient>
  <linearGradient id="sum-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#655d97"/><stop offset="1" stop-color="#34386c"/></linearGradient>
  <linearGradient id="sum-snow" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbf0"/><stop offset=".6" stop-color="#f0d4d0"/><stop offset="1" stop-color="#a98db6"/></linearGradient>
  <linearGradient id="sum-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffead0"/><stop offset="1" stop-color="#d28c84"/></linearGradient>
  <symbol id="t-summit" viewBox="0 0 180 208">
    <g clip-path="url(#hexclip)">
      <rect x="-8" y="-8" width="196" height="224" fill="url(#sum-sky)"/>
      <g fill="#fff6e0"><circle cx="28" cy="22" r=".9" opacity=".8"/><circle cx="52" cy="14" r=".7" opacity=".7"/><circle cx="74" cy="30" r=".8" opacity=".6"/><circle cx="104" cy="18" r=".7" opacity=".7"/><circle cx="150" cy="30" r=".9" opacity=".7"/><circle cx="164" cy="16" r=".6" opacity=".6"/><circle cx="42" cy="42" r=".6" opacity=".5"/><circle cx="18" cy="54" r=".7" opacity=".5"/></g>
      <circle cx="126" cy="72" r="58" fill="url(#glowGold)"/>
      <circle cx="126" cy="72" r="11.5" fill="#fff3cb"/>
      <circle cx="126" cy="72" r="16" fill="url(#glowWhite)" opacity=".75"/>
      <g filter="url(#b2)" opacity=".7"><ellipse cx="38" cy="64" rx="36" ry="5" fill="#c78a9b"/><ellipse cx="104" cy="46" rx="32" ry="4" fill="#a679a3"/><ellipse cx="152" cy="94" rx="30" ry="4.5" fill="#ffcf9e" opacity=".8"/></g>
      <!-- far ranges -->
      <g filter="url(#rough)"><path d="M-14 134 L14 108 L30 122 L54 94 L74 118 L96 102 L118 124 L140 106 L162 124 L194 110 L194 208 L-14 208Z" fill="url(#sum-far)" opacity=".92"/></g>
      <path d="M54 94 L64 107 L58 105 L54 112 L48 106 L42 109Z M140 106 L148 117 L143 116 L140 120 L135 116 L130 118Z M14 108 L22 118 L18 117 L14 122 L10 118 L6 120Z" fill="#e6d6e8" opacity=".85"/>
      <!-- cloud sea -->
      <g filter="url(#b5)" opacity=".88"><ellipse cx="48" cy="140" rx="56" ry="12" fill="url(#sum-cloud)"/><ellipse cx="138" cy="142" rx="58" ry="11" fill="url(#sum-cloud)"/><ellipse cx="94" cy="148" rx="60" ry="8" fill="#ffe2c2"/></g>
      <!-- secondary peak -->
      <path d="M142 76 L158 108 L153 112 L168 140 L176 164 L104 166 L126 128 L121 123 L135 100 Z" fill="url(#sum-lit)"/>
      <path d="M142 76 L144 104 L137 126 L147 148 L150 166 L104 166 L126 128 L121 123 L135 100 Z" fill="#4a4079" opacity=".72"/>
      <path d="M142 76 L158 108 L150 104 L146 114 L141 102 L134 112 L128 106 L136 90Z" fill="url(#sum-snow)"/>
      <!-- main peak -->
      <path d="M92 20 L111 56 L105 61 L129 92 L122 97 L154 148 L166 174 L16 176 L50 116 L44 110 L65 78 L60 70 Z" fill="url(#sum-lit)"/>
      <path d="M92 20 L95 62 L88 100 L99 134 L104 176 L16 176 L50 116 L44 110 L65 78 L60 70 Z" fill="url(#sum-shade)"/>
      <path d="M92 20 L111 56 L103 52 L98 64 L92 53 L86 67 L78 56 L68 60 L79 41 Z" fill="url(#sum-snow)"/>
      <path d="M88 74 L80 98 L84 113 M99 70 L108 96 L104 116 M104 128 L114 148 M76 124 L66 148 M116 140 L124 158 M58 112 L52 130" fill="none" stroke="#fff3df" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>
      <path d="M50 120 L62 116 M64 128 L80 122 M100 122 L114 128 M82 142 L100 138 M40 146 L56 142 M118 152 L140 156" fill="none" stroke="#2a2a5c" stroke-width="1" opacity=".35"/>
      <path d="M92 20 L111 56 L105 61 L129 92 L122 97 L154 148 L166 174" fill="none" stroke="#ffe7c6" stroke-width="1.2" opacity=".55"/>
      <!-- ridge marker, lit by the low sun -->
      <g transform="translate(116 86)"><path d="M0 0 L3.4 -22 L6.8 0Z" fill="#2b2148"/><path d="M3.4 -22 L6.8 0 L4.8 0 L3.4 -15Z" fill="#ffd59a" opacity=".8"/><ellipse cx="3.4" cy="1" rx="8" ry="2" fill="#1a1c46" opacity=".5"/></g>
      <!-- birds -->
      <g fill="none" stroke="#2b2b58" stroke-width=".9" stroke-linecap="round" opacity=".75"><path d="M62 56 q2.2 -2.2 4.4 0 q2.2 -2.2 4.4 0"/><path d="M76 48 q1.8 -1.8 3.6 0 q1.8 -1.8 3.6 0"/><path d="M48 68 q1.6 -1.6 3.2 0 q1.6 -1.6 3.2 0"/></g>
      <!-- foothills -->
      <path d="M-10 168 C24 150 50 164 80 152 C110 140 138 158 192 144 L192 216 L-10 216Z" fill="#172647"/>
      <path d="M-10 168 C24 150 50 164 80 152 C110 140 138 158 192 144" fill="none" stroke="#8b75a3" stroke-width="1.3" opacity=".5"/>
      ${SUMMIT_FIRS()}
      <g filter="url(#b5)" opacity=".55"><ellipse cx="90" cy="174" rx="74" ry="9" fill="#ffe0bd"/></g>
      <path d="M-10 192 C18 182 40 190 62 198 L62 216 L-10 216Z" fill="#101d3c"/>
      <path d="M-10 192 C18 182 40 190 62 198" fill="none" stroke="#8c7fa8" stroke-width="1.2" opacity=".4"/>
      <path d="M192 194 C164 184 144 192 122 200 L122 216 L192 216Z" fill="#0e1936"/>
      ${spark(72, 106, 2.2, "#fff1d0", 0.75)}${spark(138, 58, 1.9, "#fff1d0", 0.6)}
    </g>
    <use href="#tile-overlay"/>
  </symbol>

  <!-- ===================== RIVER ===================== -->
  <linearGradient id="riv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#98d8d2"/><stop offset=".55" stop-color="#efe3bb"/><stop offset="1" stop-color="#f9d6a4"/></linearGradient>
  <linearGradient id="riv-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b9d8b"/><stop offset="1" stop-color="#356764"/></linearGradient>
  <linearGradient id="riv-hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a7e70"/><stop offset="1" stop-color="#295755"/></linearGradient>
  <linearGradient id="riv-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aecb88"/><stop offset=".48" stop-color="#6fa266"/><stop offset="1" stop-color="#2b5846"/></linearGradient>
  <linearGradient id="riv-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2fcf4"/><stop offset=".28" stop-color="#86dcd9"/><stop offset=".7" stop-color="#2b9aae"/><stop offset="1" stop-color="#0b5872"/></linearGradient>
  <linearGradient id="riv-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0dcb4"/><stop offset=".55" stop-color="#c3a374"/><stop offset="1" stop-color="#7f6544"/></linearGradient>
  <symbol id="t-river" viewBox="0 0 180 208">
    <g clip-path="url(#hexclip)">
      <rect x="-8" y="-8" width="196" height="224" fill="url(#riv-sky)"/>
      <circle cx="46" cy="34" r="36" fill="url(#glowWarm)"/><circle cx="46" cy="34" r="9.5" fill="#fff5cc"/>
      ${cloud(122, 32, 42, 10, "#fffaf0", 0.75)}${cloud(84, 44, 30, 8, "#fffaf0", 0.5)}
      <g filter="url(#rough)"><path d="M-12 94 L20 70 L44 84 L68 62 L96 82 L122 64 L148 82 L194 66 L194 208 L-12 208Z" fill="url(#riv-hill)" opacity=".86"/></g>
      <g filter="url(#rough)"><path d="M-12 106 C26 88 52 100 80 92 C108 84 140 98 194 84 L194 208 L-12 208Z" fill="url(#riv-hill2)"/></g>
      <path d="M68 62 L78 74 L72 73 L68 79 L62 73 L56 75Z M122 64 L130 74 L125 73 L122 77 L117 73 L112 75Z" fill="#d4e7e0" opacity=".55"/>
      ${riverTreeline}
      <path d="M-8 112 C26 92 52 104 80 96 C108 88 138 100 192 86 L192 216 L-8 216Z" fill="url(#riv-land)"/>
      <path d="M-8 112 C26 92 52 104 80 96 C108 88 138 100 192 86" fill="none" stroke="#e7efb4" stroke-width="1.4" opacity=".4"/>
      <!-- river -->
      <path d="M94 42 C82 64 106 80 96 100 C86 120 118 134 104 158 C94 176 118 192 108 210 L140 210 C134 190 112 178 124 156 C138 134 108 120 124 100 C134 82 112 66 108 42 Z" fill="url(#riv-water)"/>
      <path d="M94 42 C82 64 106 80 96 100 C86 120 118 134 104 158 C94 176 118 192 108 210" fill="none" stroke="#effcf7" stroke-width="1.6" opacity=".7"/>
      <path d="M106 44 C124 68 110 84 122 102 C136 122 110 136 124 156 C136 172 136 190 138 206" fill="none" stroke="#0a4b63" stroke-width="1.8" opacity=".55"/>
      <g fill="#e7fcf7" opacity=".8"><ellipse cx="102" cy="64" rx="6" ry="1.2"/><ellipse cx="108" cy="86" rx="4.6" ry="1.1"/><ellipse cx="100" cy="126" rx="7.5" ry="1.4"/><ellipse cx="115" cy="146" rx="5.4" ry="1.2"/><ellipse cx="113" cy="182" rx="8" ry="1.6"/><ellipse cx="105" cy="198" rx="6.4" ry="1.3"/></g>
      <g fill="#d7f6f2" opacity=".55" filter="url(#b2)"><ellipse cx="104" cy="152" rx="16" ry="6"/><ellipse cx="112" cy="196" rx="12" ry="4"/></g>
      <!-- stone bridge -->
      <g>
        <path d="M52 122 Q92 96 132 122 L132 130 Q92 106 52 130Z" fill="#0a4a63" opacity=".45"/>
        <path d="M54 114 Q92 88 130 114 L130 122 Q92 98 54 122Z" fill="url(#riv-stone)"/>
        <path d="M54 114 Q92 88 130 114" fill="none" stroke="#f7e3b9" stroke-width="2"/>
        <path d="M58 121 Q92 98 126 121" fill="none" stroke="#6f5638" stroke-width="1.8" opacity=".75"/>
        <g stroke="#8e6f47" stroke-width="1.1" opacity=".75"><path d="M64 109 v9 M74 104 v9 M84 100 v9 M96 100 v9 M106 103 v9 M116 108 v9 M124 113 v8"/></g>
        <path d="M60 107 Q92 86 124 107" fill="none" stroke="#f8e7c4" stroke-width="1.5" opacity=".85"/>
        <g stroke="#e8d2a8" stroke-width="2"><path d="M64 108 v-7 M80 102 v-7 M96 99 v-7 M112 103 v-7 M124 108 v-7"/></g>
        <path d="M62 101 Q92 82 126 101" fill="none" stroke="#e2c89a" stroke-width="1.6" opacity=".9"/>
      </g>
      <!-- bank boulders -->
      <g filter="url(#rough)"><ellipse cx="146" cy="148" rx="12" ry="7" fill="#82837b"/><ellipse cx="142" cy="144" rx="8" ry="4.4" fill="#bdb89f"/><ellipse cx="58" cy="168" rx="13" ry="8" fill="#76766e"/><ellipse cx="54" cy="164" rx="8" ry="4" fill="#b3ae95"/><ellipse cx="150" cy="188" rx="10" ry="6" fill="#6a6c67"/><ellipse cx="147" cy="185" rx="6" ry="3" fill="#9fa08c"/></g>
      <!-- trees on left bank -->
      ${leafyTree(28, 172, 42, 71, riverPal)}
      ${fir(54, 182, 50, 28, 72, "#153f38", "#b7c983", 1)}
      ${fir(44, 176, 34, 20, 73, "#1c4c42", "#a9c07a", 0.95)}
      <!-- trees on right bank -->
      ${leafyTree(160, 178, 36, 74, riverPal2)}
      ${fir(136, 172, 44, 26, 75, "#143c37", "#b7c983", 1)}
      ${fir(170, 190, 40, 24, 76, "#0f3734", "#a6bd78", 0.95)}
      <!-- reeds & flowers -->
      <g fill="none" stroke="#265443" stroke-width="1.3" stroke-linecap="round" opacity=".9"><path d="M72 190 q-3 -12 -1 -21 M78 194 q2 -12 -1 -23 M68 197 q-4 -10 -1 -18 M126 196 q3 -12 0 -21 M132 192 q1 -10 3 -16 M120 199 q-2 -10 1 -18"/></g>
      <g fill="#8b6a3e"><ellipse cx="71" cy="168" rx="1.6" ry="4"/><ellipse cx="77" cy="170" rx="1.6" ry="4"/><ellipse cx="129" cy="174" rx="1.5" ry="3.6"/></g>
      ${flowerDrift(44, 198, 16, 6, 12, 77, ["#f09ab2", "#ffd274", "#fff2df"], 0.9)}
      ${flowerDrift(146, 200, 16, 6, 12, 78, ["#ffd274", "#fff2df", "#f09ab2"], 0.9)}
      ${grass(30, 204, 14, 79, "#214c3b")}${grass(158, 206, 14, 80, "#1e4738")}
      <g filter="url(#b5)" opacity=".25"><ellipse cx="104" cy="132" rx="48" ry="10" fill="#fff4cf"/></g>
    </g>
    <use href="#tile-overlay"/>
  </symbol>

  <!-- ===================== FOREST ===================== -->
  <linearGradient id="for-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07222a"/><stop offset=".45" stop-color="#18423a"/><stop offset="1" stop-color="#061b1c"/></linearGradient>
  <linearGradient id="for-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".62"/><stop offset=".55" stop-color="#ffd98c" stop-opacity=".2"/><stop offset="1" stop-color="#ffd98c" stop-opacity="0"/></linearGradient>
  <linearGradient id="for-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f4b3b"/><stop offset="1" stop-color="#06201f"/></linearGradient>
  <linearGradient id="for-tree" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a6858"/><stop offset=".5" stop-color="#123d38"/><stop offset="1" stop-color="#051a1c"/></linearGradient>
  <linearGradient id="for-path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6ad" stop-opacity=".65"/><stop offset="1" stop-color="#c59c64" stop-opacity=".3"/></linearGradient>
  <symbol id="t-forest" viewBox="0 0 180 208">
    <g clip-path="url(#hexclip)">
      <rect x="-8" y="-8" width="196" height="224" fill="url(#for-bg)"/>
      <circle cx="96" cy="28" r="76" fill="url(#glowWarm)" opacity=".72"/>
      ${forestFirs}
      <g filter="url(#b2)" opacity=".8"><rect x="70" y="-4" width="36" height="212" fill="url(#for-beam)"/></g>
      <g filter="url(#b2)"><polygon points="86,-4 106,-4 152,212 36,212" fill="url(#for-beam)"/><polygon points="58,-4 70,-4 80,212 44,212" fill="url(#for-beam)" opacity=".5"/></g>
      ${forestMidFirs}
      <!-- near hero firs -->
      ${fir(20, 208, 128, 58, 321, "url(#for-tree)", "#f0c27a", 1)}
      ${fir(162, 210, 134, 60, 322, "url(#for-tree)", "#f0c27a", 1)}
      ${fir(48, 200, 78, 38, 323, "#0a2a2c", "#d3a660", 0.98)}
      <!-- forest floor -->
      <path d="M-10 160 C26 148 52 164 82 154 C112 144 140 160 194 150 L194 216 L-10 216Z" fill="url(#for-ground)"/>
      <path d="M-10 160 C26 148 52 164 82 154 C112 144 140 160 194 150" fill="none" stroke="#8fbd8c" stroke-width="1.3" opacity=".4"/>
      <!-- winding path into the light -->
      <path d="M90 216 C98 196 94 178 96 164 C98 150 102 140 102 130" fill="none" stroke="#d3ac74" stroke-width="11" stroke-linecap="round" opacity=".28"/>
      <path d="M92 216 C100 196 96 178 98 164 C100 150 104 140 104 130" fill="none" stroke="#f6d89e" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="1 7" opacity=".7"/>
      <!-- mossy boulders -->
      <g filter="url(#rough)">
        <ellipse cx="44" cy="184" rx="20" ry="12" fill="#3d5148"/><ellipse cx="39" cy="178" rx="13" ry="7" fill="#7a8770"/><path d="M29 175 C35 168 47 170 52 177 C45 173 36 174 31 180Z" fill="#93b170" opacity=".85"/>
        <ellipse cx="138" cy="190" rx="18" ry="10" fill="#31433d"/><ellipse cx="134" cy="185" rx="11" ry="5.6" fill="#67796a"/><path d="M126 183 C131 178 141 180 145 185 C139 181 132 182 129 187Z" fill="#83a66f" opacity=".8"/>
        <ellipse cx="74" cy="198" rx="12" ry="7" fill="#2c4039"/><ellipse cx="71" cy="195" rx="7" ry="3.6" fill="#5d7263"/>
      </g>
      ${fern(118, 202, 26, 331, "#4b8f68")}${fern(66, 204, 22, 332, "#3f7f5c")}${fern(150, 206, 20, 333, "#3d7a5a")}
      ${grass(28, 204, 15, 334, "#2f5f47")}${grass(96, 204, 12, 335, "#2c5a44")}${grass(128, 190, 11, 336, "#2c5a44")}
      <!-- golden motes -->
      <g>${[[60, 148], [74, 126], [112, 138], [126, 118], [90, 162], [46, 124], [138, 158], [104, 108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="url(#glowGold)" opacity=".8"/><circle cx="${x}" cy="${y}" r="1" fill="#ffe6a3"/>`).join("")}</g>
      <g filter="url(#b5)" opacity=".22"><ellipse cx="92" cy="138" rx="26" ry="5" fill="#ffe6b0"/><ellipse cx="90" cy="200" rx="60" ry="9" fill="#9dd0b8"/></g>
    </g>
    <use href="#tile-overlay"/>
  </symbol>

  <!-- ===================== MEADOW ===================== -->
  <linearGradient id="mea-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55a2c2"/><stop offset=".5" stop-color="#a9d8d6"/><stop offset="1" stop-color="#f8e9b8"/></linearGradient>
  <linearGradient id="mea-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8db1a4"/><stop offset="1" stop-color="#6a987f"/></linearGradient>
  <linearGradient id="mea-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b2d082"/><stop offset=".5" stop-color="#84b063"/><stop offset="1" stop-color="#4f824e"/></linearGradient>
  <linearGradient id="mea-fore" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a2c76b"/><stop offset="1" stop-color="#497a4b"/></linearGradient>
  <symbol id="t-meadow" viewBox="0 0 180 208">
    <g clip-path="url(#hexclip)">
      <rect x="-8" y="-8" width="196" height="224" fill="url(#mea-sky)"/>
      <circle cx="134" cy="30" r="44" fill="url(#glowGold)" opacity=".9"/><circle cx="134" cy="30" r="10.5" fill="#fff7d8"/>
      ${cloud(48, 32, 46, 11, "#fffaf0", 0.8)}${cloud(98, 24, 32, 8, "#fffaf0", 0.6)}${cloud(160, 44, 30, 7, "#fffaf0", 0.45)}
      <g filter="url(#rough)"><path d="M-12 98 C22 76 50 88 78 74 C108 60 140 80 194 64 L194 216 L-12 216Z" fill="url(#mea-far)"/></g>
      <path d="M-12 98 C22 76 50 88 78 74 C108 60 140 80 194 64" fill="none" stroke="#e4ecc9" stroke-width="1.4" opacity=".45"/>
      <g filter="url(#b5)" opacity=".35"><ellipse cx="90" cy="84" rx="70" ry="9" fill="#fbf3d8"/></g>
      <g filter="url(#rough)"><path d="M-12 124 C28 102 60 114 96 96 C128 82 156 100 194 90 L194 216 L-12 216Z" fill="url(#mea-mid)"/></g>
      <path d="M-12 124 C28 102 60 114 96 96 C128 82 156 100 194 90" fill="none" stroke="#eef4b9" stroke-width="1.5" opacity=".5"/>
      ${meadowTreeline}
      ${bush(134, 112, 20, 411, meadowPalFar)}${bush(18, 114, 16, 412, meadowPalFar)}
      <g filter="url(#rough)"><path d="M-12 158 C30 138 64 152 100 136 C132 122 160 136 194 124 L194 216 L-12 216Z" fill="url(#mea-fore)"/></g>
      <path d="M-12 158 C30 138 64 152 100 136 C132 122 160 136 194 124" fill="none" stroke="#f2f6c0" stroke-width="1.5" opacity=".45"/>
      <!-- lone olive tree on the rise -->
      ${leafyTree(122, 138, 44, 421, meadowPal)}
      ${leafyTree(38, 122, 17, 422, meadowPalFar)}
      <!-- path through the flowers -->
      <path d="M72 216 C86 196 110 184 102 168 C96 154 80 152 74 144" fill="none" stroke="#ecd6a0" stroke-width="11" stroke-linecap="round" opacity=".5"/>
      <path d="M73 214 C87 195 110 184 102 168 C96 154 80 152 74 144" fill="none" stroke="#fff1c8" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 7" opacity=".65"/>
      <!-- flowers: soft drifts, not clip-art blooms -->
      ${flowerDrift(26, 188, 20, 9, 22, 431, ["#f6a9be", "#ffd67a", "#fff3e0"], 1.12)}
      ${flowerDrift(86, 194, 30, 10, 30, 432, ["#f6a9be", "#ffd67a", "#fff3e0", "#c7a6ec", "#ef8a74"], 1.05)}
      ${flowerDrift(148, 190, 22, 10, 22, 433, ["#ffd67a", "#fff3e0", "#f6a9be"], 1.1)}
      ${flowerDrift(162, 158, 14, 7, 12, 434, ["#f6a9be", "#fff3e0", "#ffd67a"], 0.9)}
      ${flowerDrift(30, 146, 12, 6, 8, 435, ["#ffd67a", "#f6a9be"], 0.82)}
      ${poppy(60, 178, 3.4, "#ee7f86", "#3d2a14", 12)}${poppy(138, 170, 3, "#f6a9be", "#3d2a14", -20)}${poppy(100, 182, 2.8, "#fff3e0", "#8a6a2c", 30)}
      ${grass(32, 204, 17, 441, "#2d5c40")}${grass(118, 208, 14, 442, "#2d5c40")}${grass(160, 204, 18, 443, "#2a563d")}${grass(54, 150, 10, 444, "#3f7350", 0.7)}${grass(140, 148, 9, 445, "#3f7350", 0.65)}
      ${butterfly(64, 104, 2.6, "#ffe08a", "#f7b267", -18)}${butterfly(96, 122, 2.2, "#f6a9be", "#ee8aa6", 16)}${butterfly(150, 112, 1.9, "#fff0c2", "#ffd67a", -8)}
      <ellipse cx="92" cy="34" rx="22" ry="3.4" fill="#fff" opacity=".45" filter="url(#b2)"/>
    </g>
    <use href="#tile-overlay"/>
  </symbol>

  <!-- ===================== OBSERVATORY ===================== -->
  <linearGradient id="obs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050b27"/><stop offset=".42" stop-color="#15225b"/><stop offset=".76" stop-color="#363a7c"/><stop offset="1" stop-color="#7c5690"/></linearGradient>
  <linearGradient id="obs-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3a78"/><stop offset="1" stop-color="#080e2b"/></linearGradient>
  <linearGradient id="obs-tower" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fbf0d8"/><stop offset=".5" stop-color="#d2c09c"/><stop offset="1" stop-color="#6d6058"/></linearGradient>
  <linearGradient id="obs-dome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd698"/><stop offset=".42" stop-color="#c67a48"/><stop offset="1" stop-color="#5e3129"/></linearGradient>
  <linearGradient id="obs-aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5fe0b6" stop-opacity="0"/><stop offset=".5" stop-color="#5fe0b6" stop-opacity=".42"/><stop offset="1" stop-color="#7b8cf0" stop-opacity="0"/></linearGradient>
  <linearGradient id="obs-path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8c6ac" stop-opacity=".4"/><stop offset="1" stop-color="#a99bbd" stop-opacity=".1"/></linearGradient>
  <symbol id="t-observatory" viewBox="0 0 180 208">
    <g clip-path="url(#hexclip)">
      <rect x="-8" y="-8" width="196" height="224" fill="url(#obs-sky)"/>
      <g filter="url(#b9)" opacity=".4"><ellipse cx="70" cy="70" rx="90" ry="18" fill="#9fb4ff" transform="rotate(-28 70 70)"/><ellipse cx="108" cy="56" rx="60" ry="10" fill="#c9b5ff" transform="rotate(-28 108 56)"/></g>
      <g filter="url(#b5)" opacity=".55"><path d="M-12 78 C30 54 54 84 84 60 C114 38 140 62 192 44" fill="none" stroke="url(#obs-aur)" stroke-width="13"/><path d="M-12 102 C36 80 62 100 96 84 C130 68 152 84 192 72" fill="none" stroke="url(#obs-aur)" stroke-width="7" opacity=".7"/></g>
      ${obsStarMarkup}
      <g fill="none" stroke="#ecd9a6" stroke-width=".65" opacity=".5"><path d="M42 15 L58 29 L78 13 L97 25 L112 17"/><path d="M34 48 L54 54 L58 29"/></g>
      <circle cx="58" cy="29" r="10" fill="url(#glowGold)" opacity=".75"/><circle cx="58" cy="29" r="1.7" fill="#fff6d8"/>
      <circle cx="78" cy="13" r="7" fill="url(#glowGold)" opacity=".5"/><circle cx="78" cy="13" r="1.3" fill="#fff6d8"/>
      <!-- crescent moon -->
      <circle cx="136" cy="40" r="32" fill="url(#glowGold)" opacity=".75"/>
      <path d="M140 25 A14 14 0 1 0 148 48 A11.4 11.4 0 1 1 140 25Z" fill="#fff3ca"/>
      <!-- distant ridges -->
      <g filter="url(#rough)"><path d="M-12 132 C26 114 54 124 82 110 C110 96 140 112 194 98 L194 216 L-12 216Z" fill="#1d2758"/></g>
      <path d="M-12 132 C26 114 54 124 82 110 C110 96 140 112 194 98" fill="none" stroke="#8c87ca" stroke-width="1.3" opacity=".45"/>
      <g opacity=".85">${[[16, 130, 13, 7, 611], [26, 128, 10, 6, 612], [36, 130, 13, 7, 613], [146, 122, 12, 7, 614], [156, 120, 14, 7, 615], [168, 124, 11, 6, 616]].map(([x, b, h, w, s]) => fir(x, b, h, w, s, "#0f1840", "", 0.9)).join("")}</g>
      <!-- hill -->
      <g filter="url(#rough)"><path d="M-12 172 C24 142 58 138 90 148 C124 158 152 148 194 162 L194 216 L-12 216Z" fill="url(#obs-hill)"/></g>
      <path d="M-12 172 C24 142 58 138 90 148 C124 158 152 148 194 162" fill="none" stroke="#7384cc" stroke-width="1.5" opacity=".55"/>
      <path d="M28 166 C40 160 52 162 62 168 M106 168 C120 164 136 164 148 170 M64 176 C74 172 84 174 94 178" fill="none" stroke="#5670b8" stroke-width="1" opacity=".35"/>
      <!-- observatory -->
      <g>
        <ellipse cx="78" cy="152" rx="36" ry="9" fill="#050a20" opacity=".62"/>
        <path d="M66 150 L65 106 Q65 102 68 102 L89 102 Q92 102 92 106 L91 150Z" fill="url(#obs-tower)"/>
        <path d="M66 150 L65 106 Q65 102 68 102 L72 102 L71 150Z" fill="#fff6e2" opacity=".3"/>
        <g stroke="#8a7557" stroke-width=".6" opacity=".5"><path d="M65 121 H92 M65 136 H92 M73 103 V150 M83 103 V150"/></g>
        <path d="M63 102 L63 98 A15.5 15.5 0 0 1 94 98 L94 102Z" fill="url(#obs-dome)"/>
        <g fill="none" stroke="#ffe0ad" stroke-width=".9" opacity=".55"><path d="M67 96 A11 11 0 0 1 90 96"/><path d="M78 83 V101"/></g>
        <path d="M78.5 83 V77" stroke="#e7b873" stroke-width="1.6"/><circle cx="78.5" cy="76" r="2.4" fill="#ffdc92"/>
        <!-- brass telescope -->
        <g transform="rotate(-30 92 96)"><rect x="90" y="78" width="5.5" height="30" rx="2.2" fill="#e7b66c"/><rect x="88.4" y="73.5" width="8.7" height="7" rx="2.4" fill="#ffe4ae"/><rect x="90" y="96" width="5.5" height="2" fill="#9c6a30"/></g>
        <circle cx="107" cy="79" r="6" fill="url(#glowWhite)" opacity=".7"/>
        <!-- lit windows -->
        <circle cx="78.5" cy="116" r="14" fill="url(#glowWarm)" opacity=".85"/>
        <path d="M73.8 124 v-10.5 a4.7 4.7 0 0 1 9.4 0 v10.5Z" fill="#ffd572"/>
        <path d="M73.8 124 v-10.5 a4.7 4.7 0 0 1 9.4 0 v10.5" fill="none" stroke="#7a4c2a" stroke-width="1.2"/>
        <path d="M78.5 109 v15 M73.8 118.6 h9.4" stroke="#8a5a2e" stroke-width=".8" opacity=".8"/>
        <rect x="60" y="142" width="38" height="7" rx="2" fill="#394076"/><rect x="60" y="142" width="38" height="2.4" fill="#8d92d4" opacity=".5"/>
        <rect x="64" y="149" width="30" height="5" rx="1.5" fill="#252c5a"/>
        <!-- annex -->
        <rect x="92" y="127" width="21" height="22" fill="#8f837a"/><rect x="92" y="127" width="7" height="22" fill="#c9bdaa" opacity=".45"/>
        <path d="M89 129 L102.5 114 L116 129Z" fill="#5b4857"/><path d="M89 129 L102.5 114 L116 129" fill="none" stroke="#d7a98c" stroke-width="1" opacity=".6"/>
        <rect x="99" y="135" width="6" height="8" rx="1" fill="#ffd572"/>
      </g>
      <!-- path and lanterns -->
      <path d="M74 164 C76 178 60 188 52 206 L72 208 C76 192 90 180 88 166Z" fill="url(#obs-path)"/>
      <circle cx="73" cy="172" r="6" fill="url(#glowWarm)"/><circle cx="73" cy="172" r="1.4" fill="#ffe6a3"/>
      <circle cx="64" cy="188" r="6" fill="url(#glowWarm)"/><circle cx="64" cy="188" r="1.4" fill="#ffe6a3"/>
      <circle cx="58" cy="200" r="5" fill="url(#glowWarm)"/><circle cx="58" cy="200" r="1.2" fill="#ffe6a3"/>
      ${cypress(50, 174, 52, 10, "#0c1638")}${cypress(45, 172, 40, 8.5, "#0e1a40")}${cypress(112, 176, 46, 9, "#0c1638")}
      ${obsFirs}
      ${spark(152, 96, 2.2, "#cfe0ff", 0.8)}${spark(28, 110, 2, "#cfe0ff", 0.7)}${spark(120, 22, 2, "#fff3cf", 0.7)}
    </g>
    <use href="#tile-overlay"/>
  </symbol>
</defs>
</svg>`;
  }

  // ---------- Card emblems (140 x 92) ----------
  const cardFrame = `<rect x=".6" y=".6" width="138.8" height="90.8" rx="7" fill="none" stroke="#d8b16a" stroke-opacity=".5" stroke-width="1.1"/><rect x="3.4" y="3.4" width="133.2" height="85.2" rx="5" fill="none" stroke="#f1d597" stroke-opacity=".2" stroke-width=".7"/><g fill="none" stroke="#f1d597" stroke-width="1" stroke-opacity=".75" stroke-linecap="round"><path d="M7 18 C7 11 11 7 18 7 M9 15 C9 12 12 9 15 9"/><path d="M133 18 C133 11 129 7 122 7 M131 15 C131 12 128 9 125 9"/><path d="M7 74 C7 81 11 85 18 85 M9 77 C9 80 12 83 15 83"/><path d="M133 74 C133 81 129 85 122 85 M131 77 C131 80 128 83 125 83"/></g><g fill="#f1d597" opacity=".7"><circle cx="13" cy="77" r=".9"/><circle cx="127" cy="77" r=".9"/><circle cx="70" cy="84" r=".9"/><circle cx="70" cy="8" r=".9"/></g>`;
  const cardHatch = `<g stroke="#f1d597" stroke-width=".5" opacity=".07"><path d="M10 14 H130 M10 20 H130 M10 26 H130 M10 32 H130 M10 38 H130 M10 44 H130 M10 50 H130 M10 56 H130 M10 62 H130 M10 68 H130 M10 74 H130 M10 80 H130"/></g>`;

  function cardArt(id) {
    // Shared gradients live once in the terrain sprite; each emblem only references them.
    const wrap = (inner, key) => `<svg class="card-art-svg" viewBox="0 0 140 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="140" height="92" fill="url(#ca-bg-${key})"/>
      ${cardHatch}
      ${inner}
      ${cardFrame}
    </svg>`;
    if (id === "sufficient-reason") {
      return wrap(`
        <circle cx="70" cy="46" r="40" fill="url(#ca-sun)" opacity=".35"/>
        <g fill="none" stroke="url(#ca-gold)">
          <circle cx="70" cy="46" r="33" stroke-width="1.3"/>
          <circle cx="70" cy="46" r="27" stroke-width=".8" opacity=".7"/>
          <circle cx="70" cy="46" r="19" stroke-width="1.1"/>
          <circle cx="70" cy="46" r="34" stroke-width="4" stroke-dasharray="0.6 4.4" opacity=".75"/>
          <circle cx="70" cy="46" r="14.5" stroke-width=".6" opacity=".6"/>
        </g>
        <g stroke="url(#ca-gold)" stroke-width="1.5" stroke-linecap="round"><path d="M37 46 H103"/><path d="M70 14 V78" opacity=".65"/><path d="M46 22 L94 70" opacity=".4"/><path d="M94 22 L46 70" opacity=".4"/></g>
        <circle cx="70" cy="46" r="12" fill="url(#ca-sun)"/><circle cx="70" cy="46" r="6.5" fill="#ffe9b3" stroke="#a06c2c" stroke-width=".8"/>
        ${spark(70, 46, 6, "#c98c34")}
        <circle cx="100" cy="46" r="3" fill="none" stroke="#f1d597" stroke-width="1.1"/><circle cx="40" cy="46" r="3" fill="none" stroke="#f1d597" stroke-width="1.1"/>
        <path d="M100 46 v-5 M100 46 v5 M40 46 v-5 M40 46 v5 M70 16 h-5 M70 16 h5 M70 76 h-5 M70 76 h5" stroke="#f1d597" stroke-width=".7" opacity=".7"/>
        <circle cx="70" cy="16" r="2.4" fill="url(#ca-gold)"/><circle cx="70" cy="76" r="2.4" fill="url(#ca-gold)"/>
        <g fill="#fff3cf"><circle cx="24" cy="22" r="1"/><circle cx="116" cy="24" r="1.2"/><circle cx="22" cy="66" r="1"/><circle cx="118" cy="68" r=".9"/><circle cx="59" cy="70" r=".7"/></g>
        ${spark(108, 32, 2.6, "#fff3cf", 0.9)}${spark(30, 36, 2, "#fff3cf", 0.7)}
      `, "sufficient-reason");
    }
    if (id === "clear-distinction") {
      return wrap(`
        <g opacity=".32" filter="url(#ca-blur)"><polygon points="0,0 44,0 18,92 0,92" fill="#dff8ff"/><polygon points="100,0 140,0 140,60 116,92" fill="#ffe7b8"/></g>
        <!-- left crystal -->
        <g>
          <polygon points="48,10 66,40 48,82 30,40" fill="#6fc6de"/>
          <polygon points="48,10 48,82 30,40" fill="#b9eef8"/>
          <polygon points="48,10 66,40 48,82" fill="#2f8aa6"/>
          <polygon points="48,10 57,40 48,82 48,10" fill="#e9fbff" opacity=".6"/>
          <g stroke="#f3fdff" stroke-width=".7" opacity=".8" fill="none"><path d="M48 10 L48 82 M30 40 L66 40 M48 10 L39 40 L48 82 M48 10 L57 40 L48 82"/></g>
          <g stroke="#0f4a60" stroke-width=".5" opacity=".45"><path d="M55 22 L60 36 M58 28 L62 40 M52 50 L62 48 M52 58 L60 56 M52 66 L58 64"/></g>
        </g>
        <!-- right crystal -->
        <g>
          <polygon points="98,26 112,50 98,82 84,50" fill="#f0b25e"/>
          <polygon points="98,26 98,82 84,50" fill="#ffe7b8"/>
          <polygon points="98,26 112,50 98,82" fill="#a46232"/>
          <polygon points="98,26 105,50 98,82 98,26" fill="#fff5da" opacity=".6"/>
          <g stroke="#fff7e6" stroke-width=".7" opacity=".8" fill="none"><path d="M98 26 L98 82 M84 50 L112 50 M98 26 L91 50 L98 82 M98 26 L105 50 L98 82"/></g>
          <g stroke="#7a3f1f" stroke-width=".5" opacity=".45"><path d="M104 40 L109 48 M103 58 L108 56 M102 66 L106 64"/></g>
        </g>
        <path d="M70 6 V86" stroke="#fff1c9" stroke-width=".8" stroke-dasharray="1 4" opacity=".5"/>
        <ellipse cx="48" cy="84" rx="16" ry="3" fill="#0a2a33" opacity=".55"/><ellipse cx="98" cy="84" rx="13" ry="2.6" fill="#2a1420" opacity=".5"/>
        ${spark(48, 26, 3.4, "#fff", 0.95)}${spark(98, 40, 2.6, "#fff8dc", 0.9)}${spark(70, 24, 2.2, "#fff3cf", 0.8)}${spark(120, 22, 1.8, "#fff3cf", 0.6)}
      `, "clear-distinction");
    }
    if (id === "common-notion") {
      return wrap(`
        <circle cx="70" cy="34" r="30" fill="url(#ca-sun)" opacity=".85"/>
        <circle cx="70" cy="34" r="11" fill="#ffe9b0" stroke="#a06c2c" stroke-width="8" stroke-opacity=".2"/>
        <g stroke="url(#ca-gold)" stroke-width="1" stroke-linecap="round" opacity=".85"><path d="M70 13 V6 M70 55 V62 M49 34 H42 M91 34 H98 M55 19 L50 14 M85 19 L90 14 M55 49 L50 54 M85 49 L90 54"/></g>
        <circle cx="70" cy="34" r="15" fill="none" stroke="#f1d597" stroke-width=".6" stroke-dasharray="1 3" opacity=".8"/>
        <!-- golden threads -->
        <g fill="none" stroke="url(#ca-gold)" stroke-width="1.4"><path d="M32 58 Q40 34 68 36"/><path d="M108 58 Q100 34 72 36"/><path d="M32 58 Q70 16 108 58" opacity=".5"/></g>
        <g fill="none" stroke="#fff0c0" stroke-width=".7" stroke-dasharray="1 5" opacity=".9"><path d="M34 56 Q42 36 67 37"/><path d="M106 56 Q98 36 73 37"/></g>
        <!-- lanterns -->
        ${[[32, 58], [108, 58]].map(([x, y]) => `<g transform="translate(${x} ${y})">
          <circle cx="0" cy="14" r="18" fill="url(#ca-sun)" opacity=".8"/>
          <path d="M0 -9 V-2" stroke="#e9c57f" stroke-width="1.2"/><circle cx="0" cy="-10" r="2.1" fill="none" stroke="#e9c57f" stroke-width="1.1"/>
          <path d="M-7 -1 L7 -1 L9 4 L-9 4Z" fill="#c8964a"/>
          <path d="M-8 5 H8 L6 22 H-6Z" fill="#ffcf78" opacity=".92"/>
          <path d="M-8 5 H8 L6 22 H-6Z" fill="none" stroke="#e9c57f" stroke-width="1.3"/>
          <path d="M-4 8 Q0 14 0 20 M4 8 Q0 14 0 20 M0 7 V21" fill="none" stroke="#a06c2c" stroke-width=".7"/>
          <rect x="-9" y="22" width="18" height="3.4" rx="1.5" fill="#c8964a"/>
          <ellipse cx="0" cy="26" rx="9" ry="2" fill="#050b1c" opacity=".5"/>
        </g>`).join("")}
        <g fill="#fff3cf"><circle cx="22" cy="18" r="1"/><circle cx="48" cy="12" r=".8"/><circle cx="92" cy="12" r=".9"/><circle cx="118" cy="20" r="1.1"/><circle cx="70" cy="58" r=".8"/></g>
        ${spark(24, 34, 2.2, "#fff3cf", 0.8)}${spark(118, 38, 2.2, "#fff3cf", 0.8)}
      `, "common-notion");
    }
    if (id === "intuitive-glance") {
      return wrap(`
        <circle cx="70" cy="46" r="38" fill="url(#ca-sun)" opacity=".4"/>
        <g stroke="url(#ca-gold)" stroke-width=".8" opacity=".7">${Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180; const r1 = i % 2 ? 34 : 38; return `<path d="M${(70 + Math.cos(a) * r1).toFixed(1)} ${(46 + Math.sin(a) * r1).toFixed(1)} L${(70 + Math.cos(a) * 43).toFixed(1)} ${(46 + Math.sin(a) * 43).toFixed(1)}"/>`; }).join("")}</g>
        <circle cx="70" cy="46" r="31" fill="none" stroke="url(#ca-gold)" stroke-width="1" opacity=".7"/>
        <circle cx="70" cy="46" r="27" fill="none" stroke="#f1d597" stroke-width="1.6" stroke-dasharray="1 5" opacity=".6"/>
        <!-- eye -->
        <path d="M24 46 Q70 12 116 46 Q70 80 24 46Z" fill="#f5ead2"/>
        <path d="M24 46 Q70 12 116 46" fill="none" stroke="url(#ca-gold)" stroke-width="2.2"/>
        <path d="M24 46 Q70 80 116 46" fill="none" stroke="#9c6c32" stroke-width="1.6"/>
        <path d="M30 45 Q70 18 110 45" fill="none" stroke="#c9a25c" stroke-width=".6" opacity=".8"/>
        <circle cx="70" cy="46" r="18" fill="#e9a23c"/><circle cx="70" cy="46" r="18" fill="none" stroke="#7c4e1e" stroke-width="1.2"/>
        <g stroke="#7c4e1e" stroke-width=".55" opacity=".5">${Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 * Math.PI / 180; return `<path d="M${(70 + Math.cos(a) * 12.5).toFixed(1)} ${(46 + Math.sin(a) * 12.5).toFixed(1)} L${(70 + Math.cos(a) * 17.6).toFixed(1)} ${(46 + Math.sin(a) * 17.6).toFixed(1)}"/>`; }).join("")}</g>
        <circle cx="70" cy="46" r="12.5" fill="#3d6ca8"/><circle cx="70" cy="46" r="9" fill="#0b1630"/>
        <circle cx="65" cy="41" r="3" fill="#fff8e0" opacity=".9"/><circle cx="75" cy="51" r="1.4" fill="#ffe6a0"/>
        ${spark(70, 46, 4.5, "#ffe9b0", 0.9)}
        <g stroke="#7c4e1e" stroke-width="1.1" stroke-linecap="round" opacity=".8"><path d="M44 34 l-3 -5 M56 26 l-1.5 -5 M70 22 v-5 M84 26 l1.5 -5 M96 34 l3 -5"/></g>
        <g transform="translate(18 70)"><circle r="7" fill="#7d3b58" opacity=".5"/><circle r="4.4" fill="#e58aa5"/><circle r="2.2" fill="#ffd98c"/></g>
        <g transform="translate(122 70)"><circle r="7" fill="#7d3b58" opacity=".5"/><circle r="4.4" fill="#e58aa5"/><circle r="2.2" fill="#ffd98c"/></g>
        <g fill="#fff3cf"><circle cx="18" cy="18" r="1"/><circle cx="122" cy="20" r="1.2"/><circle cx="34" cy="16" r=".8"/></g>
        ${spark(104, 22, 2.4, "#fff3cf", 0.9)}
      `, "intuitive-glance");
    }
    // joyful-step
    return wrap(`
      <circle cx="66" cy="46" r="24" fill="#ffe8ae"/><circle cx="66" cy="46" r="34" fill="url(#ca-sun)" opacity=".7"/>
      <g opacity=".35" stroke="#ffe3a6" stroke-width="1.2"><path d="M66 8 V2 M20 46 H8 M32 20 L24 12 M100 20 L108 12 M100 72 L108 80 M32 72 L24 80"/></g>
      <g fill="#2a1234">
        <path d="M14 92 V40 C14 20 40 8 66 8 C92 8 118 20 118 40 V92 H110 V42 C110 26 90 16 66 16 C42 16 22 26 22 42 V92Z"/>
        <path d="M12 92 V38 H20 V92Z" opacity=".9"/>
      </g>
      <path d="M18 40 C18 21 42 10 66 10 C90 10 114 21 114 40" fill="none" stroke="#f1c778" stroke-width="1.3" opacity=".8"/>
      <g>${flowerDrift(64, 20, 44, 7, 16, 701, ["#f08ca8", "#ffd36a", "#f7e6d0"], 2.6)}</g>
      <ellipse cx="66" cy="82" rx="34" ry="5" fill="#ffd98c" opacity=".35"/>
      <g fill="none" stroke="#2a1234" stroke-linecap="round" stroke-linejoin="round">
        <path d="M78 36 Q72 48 78 58" stroke-width="6"/>
        <path d="M78 57 Q90 62 98 48" stroke-width="5.4"/>
        <path d="M78 57 Q66 70 48 64" stroke-width="5.4"/>
        <path d="M76 42 Q62 38 54 26" stroke-width="4.2"/>
        <path d="M76 41 Q90 34 98 24" stroke-width="4.2"/>
      </g>
      <circle cx="80" cy="29" r="5.4" fill="#2a1234"/>
      <g fill="none" stroke="#ffe1a0" stroke-linecap="round" opacity=".85">
        <path d="M80 33 Q75 48 80 57" stroke-width="1.1"/>
        <path d="M81 57 Q92 61 99 47" stroke-width="1.1"/>
        <path d="M77 42 Q65 38 56 26" stroke-width="1"/>
        <circle cx="81" cy="27" r="4.6" stroke-width="1"/>
      </g>
      <path d="M78 54 C62 50 48 58 34 48" fill="none" stroke="#ffd98c" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>
      <path d="M78 58 C64 58 52 66 38 60" fill="none" stroke="#f08ca8" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
      <g>${poppy(22, 68, 4, "#f08ca8", "#5a2238", 10)}${poppy(112, 72, 3.6, "#ffd36a", "#6a4a1c", -16)}${poppy(36, 82, 3, "#f7e6d0", "#6a4a1c", 22)}</g>
      ${spark(104, 56, 2.6, "#fff3cf", 0.9)}${spark(28, 18, 2.2, "#fff3cf", 0.8)}${spark(120, 30, 2, "#fff3cf", 0.7)}
    `, "joyful-step");
  }

  // ---------- Board ornaments ----------
  function boardSigil() {
    const ticks = Array.from({ length: 72 }, (_, i) => {
      const a = (i * 5) * Math.PI / 180; const r1 = i % 6 === 0 ? 236 : 246; const r2 = 256;
      return `<path d="M${(300 + Math.cos(a) * r1).toFixed(1)} ${(300 + Math.sin(a) * r1).toFixed(1)} L${(300 + Math.cos(a) * r2).toFixed(1)} ${(300 + Math.sin(a) * r2).toFixed(1)}"/>`;
    }).join("");
    const rays = Array.from({ length: 16 }, (_, i) => {
      const a = (i * 22.5) * Math.PI / 180; const long = i % 2 === 0 ? 212 : 168;
      return `<path d="M${(300 + Math.cos(a) * 58).toFixed(1)} ${(300 + Math.sin(a) * 58).toFixed(1)} L${(300 + Math.cos(a) * long).toFixed(1)} ${(300 + Math.sin(a) * long).toFixed(1)}"/>`;
    }).join("");
    return `<svg class="board-sigil" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      <defs><path id="sigil-ring" d="M300 300 m-228 0 a228 228 0 1 1 456 0 a228 228 0 1 1 -456 0"/></defs>
      <g fill="none" stroke="#e2c27f" stroke-width="1">
        <circle cx="300" cy="300" r="268" opacity=".28"/>
        <circle cx="300" cy="300" r="256" opacity=".42"/>
        <circle cx="300" cy="300" r="222" opacity=".3"/>
        <circle cx="300" cy="300" r="152" opacity=".22"/>
        <circle cx="300" cy="300" r="98" opacity=".28" stroke-dasharray="2 7"/>
        <g opacity=".4">${ticks}${rays}</g>
        <g opacity=".32" stroke-width="1.1">
          <polygon points="300,112 405,140 433,245 433,355 405,460 300,488 195,460 167,355 167,245 195,140"/>
          <polygon points="300,138 386,161 409,247 409,353 386,439 300,462 214,439 191,353 191,247 214,161" opacity=".6"/>
        </g>
        <text font-family="Cinzel, serif" font-size="11.5" letter-spacing="5.5" fill="#e2c27f" opacity=".5"><textPath href="#sigil-ring" startOffset="2%">ORDO ET CONNEXIO IDEARUM AC ORDO ET CONNEXIO RERUM</textPath></text>
      </g>
      <g fill="none" stroke="#e2c27f" stroke-width="1" opacity=".3">
        <path d="M300 32 L308 292 L568 300 L308 308 L300 568 L292 308 L32 300 L292 292Z"/>
        <path d="M300 150 L318 282 L450 300 L318 318 L300 450 L282 318 L150 300 L282 282Z" opacity=".7"/>
      </g>
      <g fill="#f1d597" opacity=".5"><circle cx="300" cy="44" r="2.4"/><circle cx="556" cy="300" r="2.4"/><circle cx="300" cy="556" r="2.4"/><circle cx="44" cy="300" r="2.4"/></g>
    </svg>`;
  }

  const brandMark = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="bm-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset=".45" stop-color="#d9ad5e"/><stop offset="1" stop-color="#8a5f26"/></linearGradient>
      <linearGradient id="bm-g2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9a6a2c"/><stop offset="1" stop-color="#f6dea2"/></linearGradient>
    </defs>
    <polygon points="24,2.5 42.6,13.25 42.6,34.75 24,45.5 5.4,34.75 5.4,13.25" fill="none" stroke="url(#bm-g)" stroke-width="1.8"/>
    <polygon points="24,6.6 39.1,15.3 39.1,32.7 24,41.4 8.9,32.7 8.9,15.3" fill="none" stroke="url(#bm-g2)" stroke-width="1" opacity=".8"/>
    <g fill="none" stroke="url(#bm-g)" stroke-width="1.5" stroke-linecap="round">
      <path d="M24 36 V19"/><path d="M24 27 L16.5 19.5 M24 27 L31.5 19.5 M24 22 L19 15 M24 22 L29 15"/>
    </g>
    <circle cx="24" cy="13.2" r="3.6" fill="url(#bm-g)"/>
    <g stroke="#f6dea2" stroke-width="1" stroke-linecap="round" opacity=".85"><path d="M15.4 35.2 H32.6"/><path d="M17.8 38.2 H30.2"/></g>
    <circle cx="24" cy="29.2" r="2.2" fill="#1a3a32" stroke="url(#bm-g)" stroke-width="1.2"/>
  </svg>`;

  function pawn(player) {
    const id = `pawn${player}`;
    return `<svg viewBox="0 0 40 50" aria-hidden="true" focusable="false">
      <ellipse cx="20" cy="46.5" rx="13" ry="3.2" fill="#02100d" opacity=".55"/>
      <ellipse cx="20" cy="43.5" rx="12.5" ry="4.3" fill="url(#${id}-base)" stroke="#241a0c" stroke-opacity=".55" stroke-width=".7"/>
      <path d="M20 7 C15.8 7 13.2 10.4 13.2 14 C13.2 17.4 14.8 20.2 16.6 22.2 C13.6 25 10.4 29 9.8 36.4 C9.5 40 11.6 42.2 20 42.2 C28.4 42.2 30.5 40 30.2 36.4 C29.6 29 26.4 25 23.4 22.2 C25.2 20.2 26.8 17.4 26.8 14 C26.8 10.4 24.2 7 20 7Z" fill="url(#${id}-body)" stroke="#1d1408" stroke-opacity=".6" stroke-width=".8"/>
      <ellipse cx="20" cy="14" rx="7.3" ry="7.4" fill="url(#${id}-head)" stroke="#1d1408" stroke-opacity=".5" stroke-width=".7"/>
      <path d="M15.4 11.2 C16.4 9.2 18.4 8.4 19.8 8.2" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".65"/>
      <path d="M13.6 31 C14.2 28 15.6 26 17 24.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".38"/>
      <ellipse cx="20" cy="36.6" rx="7.2" ry="2.2" fill="#fff" opacity=".16"/>
    </svg>`;
  }

  const icons = {
    insight: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.2 12C5.4 7.4 8.5 5.5 12 5.5S18.6 7.4 21.8 12C18.6 16.6 15.5 18.5 12 18.5S5.4 16.6 2.2 12Z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4.6 11.2C7.2 8.2 9.5 6.8 12 6.8S16.8 8.2 19.4 11.2" fill="none" stroke="currentColor" stroke-width=".7" opacity=".55"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="10.9" cy="10.9" r=".6" fill="#fff" opacity=".85"/></svg>`,
    clarity: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.4 19.4 12 12 21.6 4.6 12Z" fill="currentColor"/><path d="M12 2.4 15.4 12 12 21.6 8.6 12Z" fill="#fff" opacity=".28"/><path d="M12 2.4 15.4 12 12 21.6 8.6 12Z M4.6 12 H19.4" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".6"/></svg>`,
    joy: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.4C8.2 16.8 8.2 11.6 12 6.2C15.8 11.6 15.8 16.8 12 20.4Z" fill="currentColor"/><path d="M12 20.4C6.4 18.6 3.4 14.6 3.2 9.2C8 10 10.2 13.2 12 20.4Z" fill="currentColor" opacity=".72"/><path d="M12 20.4C17.6 18.6 20.6 14.6 20.8 9.2C16 10 13.8 13.2 12 20.4Z" fill="currentColor" opacity=".72"/><path d="M12 19.8V12.4" stroke="#0b221e" stroke-width=".7" opacity=".45"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3.5" fill="currentColor"/><g stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M12 2.4v2.7M12 18.9v2.7M2.4 12h2.7M18.9 12h2.7M5.2 5.2 7.2 7.2M16.8 16.8l2 2M18.8 5.2 16.8 7.2M7.2 16.8l-2 2"/></g><g fill="currentColor" opacity=".85"><path d="M12 5 12.8 8.4 11.2 8.4Z"/><path d="M12 19 12.8 15.6 11.2 15.6Z"/><path d="M5 12 8.4 11.2 8.4 12.8Z"/><path d="M19 12 15.6 11.2 15.6 12.8Z"/></g></svg>`,
    die: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.6" y="3.6" width="16.8" height="16.8" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.7"/><g fill="currentColor"><circle cx="8.4" cy="8.4" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="15.6" cy="15.6" r="1.3"/><circle cx="15.6" cy="8.4" r="1.3"/><circle cx="8.4" cy="15.6" r="1.3"/></g></svg>`,
    scroll: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 4.8h10.2a2 2 0 0 1 2 2V17a2.6 2.6 0 0 1-2.6 2.6H8a2.6 2.6 0 0 1-2.6-2.6V6.8a2 2 0 0 1 1.1-2Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.8 9.2h6.4M8.8 12.4h6.4M8.8 15.6h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`,
    flag: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 21V3.5M6 4.5h11l-2.4 4 2.4 4H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    book: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.6c2.8-.8 5.4-.4 8 1.2 2.6-1.6 5.2-2 8-1.2v13c-2.8-.8-5.4-.4-8 1.2-2.6-1.6-5.2-2-8-1.2Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 6.8v13" stroke="currentColor" stroke-width="1.7"/></svg>`,
    star: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.8 14.5 9.5 21.2 12 14.5 14.5 12 21.2 9.5 14.5 2.8 12 9.5 9.5Z" fill="currentColor"/></svg>`,
    check: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.6 4.4 4.4L19 7.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  window.GARDEN_ART = { terrainSprite, cardArt, boardSigil, brandMark, pawn, icons };
})();
