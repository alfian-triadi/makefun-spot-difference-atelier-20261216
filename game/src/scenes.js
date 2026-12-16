// scenes.js — the three hand-drawn SVG scenes and their hidden differences.
// Each scene is a function of the set of "altered" difference ids: the left
// panel renders with an empty set, the right panel with every id present, so
// the two pictures are identical except exactly where a difference lives.
// Coordinates are in a 640x480 viewBox shared by art, markers and hit tests.

export const VIEW_W = 640;
export const VIEW_H = 480;

// Tiny SVG string helpers -------------------------------------------------
const esc = (s) => s;
function el(tag, attrs, inner = "") {
  const a = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");
  return inner ? `<${tag} ${a}>${inner}</${tag}>` : `<${tag} ${a}/>`;
}
const rect = (x, y, w, h, fill, extra = {}) => el("rect", { x, y, width: w, height: h, fill, ...extra });
const circ = (cx, cy, r, fill, extra = {}) => el("circle", { cx, cy, r, fill, ...extra });
const ell = (cx, cy, rx, ry, fill, extra = {}) => el("ellipse", { cx, cy, rx, ry, fill, ...extra });
const line = (x1, y1, x2, y2, stroke, w = 3, extra = {}) =>
  el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", ...extra });
const path = (d, fill, extra = {}) => el("path", { d, fill, ...extra });
const text = (x, y, str, size, fill, extra = {}) =>
  el("text", { x, y, "font-size": size, fill, "font-family": "Georgia, 'Times New Roman', serif", "text-anchor": "middle", ...extra }, esc(str));
const grp = (inner, extra = {}) => el("g", extra, inner);
const star = (cx, cy, r, fill) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const ang = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 ? r * 0.45 : r;
    d += `${i ? "L" : "M"}${(cx + rad * Math.cos(ang)).toFixed(1)} ${(cy + rad * Math.sin(ang)).toFixed(1)}`;
  }
  return path(d + "Z", fill);
};
const gear = (cx, cy, r, teeth, fill, hole) => {
  let s = "";
  for (let i = 0; i < teeth; i++) {
    const a = (2 * Math.PI * i) / teeth;
    s += rect(cx - r * 0.16, cy - r * 1.18, r * 0.32, r * 0.42, fill, {
      transform: `rotate(${(a * 180) / Math.PI} ${cx} ${cy})`,
      rx: 2,
    });
  }
  return s + circ(cx, cy, r, fill) + circ(cx, cy, r * 0.42, hole);
};
const bookRow = (x, y, widths, colors, h = 44) => {
  let s = "", cx = x;
  widths.forEach((w, i) => {
    s += rect(cx, y - h, w, h, colors[i % colors.length], { rx: 2 });
    s += rect(cx + 2, y - h + 6, w - 4, 3, "rgba(255,255,255,.35)");
    cx += w + 3;
  });
  return s;
};
const jar = (x, y, w, h, body, lid) =>
  rect(x, y - h, w, h, body, { rx: 5 }) +
  rect(x + 3, y - h + 8, w - 6, h - 16, "rgba(255,255,255,.18)", { rx: 4 }) +
  rect(x - 2, y - h - 7, w + 4, 8, lid, { rx: 3 });

// Scene 1 — The Clockmaker's Atelier --------------------------------------
function atelier(alt) {
  const has = (id) => alt.has(id);
  let s = "";
  s += `<defs>
    <linearGradient id="at-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3350"/><stop offset="1" stop-color="#33223c"/>
    </linearGradient>
    <linearGradient id="at-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#141c3f"/><stop offset="1" stop-color="#2c3a6e"/>
    </linearGradient>
    <radialGradient id="at-lamp" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/>
      <stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
    </radialGradient>
    <pattern id="at-dots" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="6" cy="6" r="2.2" fill="rgba(255,214,150,.13)"/>
      <circle cx="23" cy="23" r="2.2" fill="rgba(255,214,150,.09)"/>
    </pattern>
  </defs>`;
  s += rect(0, 0, 640, 480, "url(#at-wall)");
  s += rect(0, 0, 640, 392, "url(#at-dots)");
  // floor + rug
  s += rect(0, 392, 640, 88, "#5a3a28");
  for (let i = 0; i < 8; i++) s += line(0, 404 + i * 11, 640, 404 + i * 11, "rgba(0,0,0,.18)", 2);
  s += ell(320, 442, 215, 34, "#7c2d3e") + ell(320, 442, 185, 26, "#93405a") + ell(320, 442, 140, 18, "#7c2d3e");
  for (let i = -4; i <= 4; i++) s += star(320 + i * 38, 442, 6, "#e8b34b");

  // arched window with night sky (diff: one star, moon craters)
  s += path("M58 300 L58 118 Q58 44 132 44 Q206 44 206 118 L206 300 Z", "#241631");
  s += path("M68 292 L68 120 Q68 54 132 54 Q196 54 196 120 L196 292 Z", "url(#at-sky)");
  const stars = [[92, 96], [118, 74], [158, 88], [178, 128], [96, 150], [150, 160], [84, 196], [182, 196], [120, 210]];
  stars.forEach(([x, y], i) => {
    if (has("star") && i === 2) return; // difference: a star is gone
    s += star(x, y, i % 3 ? 4 : 6, "#ffe9a8");
  });
  s += circ(158, 116, 21, "#f6e7bd") + circ(150, 108, 4, "#e2cf9c") + circ(166, 124, 3, "#e2cf9c");
  if (!has("crater")) s += circ(146, 126, 2.6, "#e2cf9c"); // difference: extra crater
  s += path("M68 292 Q110 246 150 268 Q182 284 196 262 L196 292 Z", "#1b2447");
  s += line(132, 54, 132, 292, "#241631", 7) + line(68, 178, 196, 178, "#241631", 7);
  s += rect(48, 296, 168, 12, "#3a2340", { rx: 4 });
  // plant on the sill (diff: flower colour)
  s += path("M96 296 L104 268 L128 268 L136 296 Z", "#b4552d") + rect(102, 262, 28, 8, "#93401f", { rx: 2 });
  s += path("M116 262 Q100 238 86 244 Q98 262 116 262 Q116 236 132 230 Q136 254 116 262 Q140 246 150 256 Q134 270 116 262Z", "#3f7d4e");
  const flowerCol = has("flower") ? "#e86a92" : "#f2c14e";
  [[100, 240], [130, 232], [146, 252]].forEach(([x, y]) => {
    for (let i = 0; i < 5; i++) {
      const a = (2 * Math.PI * i) / 5;
      s += circ(x + 6 * Math.cos(a), y + 6 * Math.sin(a), 4.6, flowerCol);
    }
    s += circ(x, y, 3.4, "#fff3d6");
  });

  // big wall clock (diff: the time)
  s += circ(330, 118, 66, "#2a1a33") + circ(330, 118, 58, "#f3e5c3") + circ(330, 118, 58, "none", { stroke: "#c9973f", "stroke-width": 4 });
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12;
    s += line(330 + 48 * Math.sin(a), 118 - 48 * Math.cos(a), 330 + 54 * Math.sin(a), 118 - 54 * Math.cos(a), "#5a4020", i % 3 ? 2 : 4);
  }
  const hourA = has("clock") ? (9.15 / 12) * 2 * Math.PI : (4.35 / 12) * 2 * Math.PI;
  const minA = has("clock") ? (9 / 60) * 2 * Math.PI : (21 / 60) * 2 * Math.PI;
  s += line(330, 118, 330 + 30 * Math.sin(hourA), 118 - 30 * Math.cos(hourA), "#33241a", 6);
  s += line(330, 118, 330 + 44 * Math.sin(minA), 118 - 44 * Math.cos(minA), "#33241a", 4);
  s += circ(330, 118, 5, "#c9973f");
  s += gear(258, 196, 17, 8, "#c9973f", "#33223c") + gear(402, 196, 13, 8, "#a87c34", "#33223c");
  if (!has("gear")) s += gear(330, 208, 11, 7, "#8a6528", "#33223c"); // difference: small gear missing

  // shelves with jars and books (diffs: jar count, book colour)
  s += rect(448, 128, 164, 10, "#3a2340", { rx: 3 }) + rect(448, 214, 164, 10, "#3a2340", { rx: 3 });
  s += jar(458, 128, 26, 40, "#7fb3b0", "#c9973f");
  s += jar(492, 128, 22, 32, "#d98a68", "#7c2d3e");
  if (!has("jar")) s += jar(522, 128, 24, 46, "#9db86a", "#3a2340"); // difference: a jar is gone
  s += jar(556, 128, 20, 30, "#b48ac2", "#c9973f");
  s += jar(582, 128, 24, 38, "#e0b45c", "#7c2d3e");
  const bookCols = has("book")
    ? ["#7c2d3e", "#2e5e6e", "#3f7d4e", "#e86a92", "#5a3a7d", "#b4552d"]
    : ["#7c2d3e", "#2e5e6e", "#3f7d4e", "#c9973f", "#5a3a7d", "#b4552d"];
  s += bookRow(456, 214, [16, 13, 18, 14, 16, 13], bookCols, 52);
  s += circ(566, 188, 17, "#e8dcc0") + circ(566, 188, 13, "#b4552d") + star(566, 188, 7, "#f6e7bd"); // plate
  s += path("M592 214 L596 190 L612 190 L616 214Z", "#2e5e6e") + circ(604, 182, 9, "#7fb3b0"); // vase

  // framed picture (diff: boat vs balloon)
  s += rect(240, 252, 92, 70, "#c9973f", { rx: 4 }) + rect(248, 260, 76, 54, "#a8c8d8");
  s += circ(306, 274, 8, "#f2c14e");
  if (has("picture")) {
    s += ell(282, 282, 13, 16, "#c23b4e") + path("M274 294 L290 294 L286 304 L278 304Z", "#7a4a21");
    s += path("M248 314 Q268 302 288 314 Q308 326 324 314 L324 314 L248 314Z", "#5a8a5e");
  } else {
    s += path("M262 300 L302 300 L294 310 L270 310Z", "#7a4a21") + path("M282 268 L282 298 L300 298Z", "#f6e7bd") + path("M280 274 L280 298 L266 298Z", "#e8dcc0");
    s += path("M248 310 Q262 304 276 310 Q290 316 304 310 Q316 305 324 310 L324 314 L248 314Z", "#2e6e8e");
  }

  // workbench, lamp, mug, tools, cat
  s += rect(228, 348, 384, 16, "#6e4526", { rx: 3 });
  s += rect(244, 364, 14, 66, "#54331c") + rect(584, 364, 14, 66, "#54331c");
  s += rect(228, 404, 384, 8, "#54331c");
  // lamp (diff: shade colour)
  s += ell(560, 300, 86, 86, "url(#at-lamp)");
  s += line(560, 348, 560, 292, "#2a1a33", 6) + ell(560, 350, 26, 6, "#2a1a33");
  s += path("M532 292 L546 252 L574 252 L588 292Z", has("lamp") ? "#2e7d6e" : "#c23b4e");
  s += circ(560, 290, 8, "#ffe9a8");
  // open book + mug (diff: steam curls)
  s += path("M356 348 Q386 334 416 348 L416 330 Q386 318 356 330Z", "#f6e7bd");
  s += path("M416 348 Q446 334 476 348 L476 330 Q446 318 416 330Z", "#efe0ba");
  s += line(386, 332, 386, 344, "#c9b183", 2) + line(446, 332, 446, 344, "#c9b183", 2);
  s += rect(492, 322, 26, 26, "#2e5e6e", { rx: 4 }) + path("M518 328 Q532 335 518 342", "none", { stroke: "#2e5e6e", "stroke-width": 4 });
  if (!has("steam")) {
    s += path("M500 314 Q494 304 500 296 Q506 288 500 280", "none", { stroke: "rgba(255,255,255,.75)", "stroke-width": 3, "stroke-linecap": "round" });
    s += path("M512 314 Q506 304 512 296 Q518 288 512 280", "none", { stroke: "rgba(255,255,255,.55)", "stroke-width": 3, "stroke-linecap": "round" });
  }
  // scattered gears + screwdriver on bench
  s += gear(262, 336, 12, 8, "#c9973f", "#6e4526") + gear(292, 340, 9, 7, "#a87c34", "#6e4526");
  s += line(306, 344, 340, 336, "#b8c4cc", 4) + rect(338, 330, 18, 9, "#c23b4e", { rx: 4, transform: "rotate(-13 347 334)" });
  // sleeping cat on the rug (diff: bow on collar)
  s += ell(150, 430, 52, 22, "#e08a3c");
  s += circ(104, 420, 20, "#e08a3c");
  s += path("M90 406 L86 388 L102 398Z", "#e08a3c") + path("M112 402 L118 386 L126 402Z", "#e08a3c");
  s += path("M92 402 L90 392 L100 398Z", "#f2b8a0") + path("M114 398 L118 390 L122 400Z", "#f2b8a0");
  s += path("M94 422 Q100 426 106 422", "none", { stroke: "#7a4a21", "stroke-width": 2.4, "stroke-linecap": "round" });
  s += path("M196 428 Q228 420 224 398", "none", { stroke: "#e08a3c", "stroke-width": 11, "stroke-linecap": "round" });
  [132, 152, 172].forEach((x) => { s += path(`M${x} 412 Q${x + 4} 428 ${x} 446`, "none", { stroke: "#b96a28", "stroke-width": 5 }); });
  if (!has("bow")) {
    s += path("M116 436 L100 428 L100 444Z", "#c23b4e") + path("M116 436 L132 428 L132 444Z", "#c23b4e") + circ(116, 436, 4.5, "#8e2436");
  }
  s += text(320, 34, "· the clockmaker's atelier ·", 17, "#e8c98a", { "letter-spacing": "3" });
  return s;
}

// Scene 2 — Lantern Night Market ------------------------------------------
function market(alt) {
  const has = (id) => alt.has(id);
  let s = "";
  s += `<defs>
    <linearGradient id="mk-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#101a3d"/><stop offset=".7" stop-color="#27356b"/><stop offset="1" stop-color="#3c3a6e"/>
    </linearGradient>
    <radialGradient id="mk-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd98a" stop-opacity=".8"/>
      <stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
  s += rect(0, 0, 640, 480, "url(#mk-sky)");
  const stars = [[40, 40], [110, 66], [196, 34], [268, 58], [352, 30], [430, 52], [512, 36], [596, 64], [150, 104], [470, 96]];
  stars.forEach(([x, y], i) => { s += star(x, y, i % 3 ? 3.4 : 5, "#ffe9a8"); });
  // moon (diff: crescent shadow appears)
  s += circ(566, 74, 30, "#f6e7bd") + circ(556, 64, 5, "#e2cf9c") + circ(578, 86, 4, "#e2cf9c");
  if (has("moon")) s += circ(584, 64, 26, "#141f47");
  // firework (diff: burst present/absent)
  if (!has("firework")) {
    for (let i = 0; i < 12; i++) {
      const a = (2 * Math.PI * i) / 12;
      s += line(120 + 12 * Math.cos(a), 84 + 12 * Math.sin(a), 120 + 34 * Math.cos(a), 84 + 34 * Math.sin(a), i % 2 ? "#e86a92" : "#f2c14e", 3);
      s += circ(120 + 40 * Math.cos(a), 84 + 40 * Math.sin(a), 3, "#ffe9a8");
    }
    s += circ(120, 84, 5, "#fff3d6");
  }
  // rooftops silhouette
  s += path("M0 252 L70 214 L150 252 L150 480 L0 480Z", "#1c2447");
  s += path("M490 252 L566 208 L640 252 L640 480 L490 480Z", "#1c2447");
  s += rect(196, 226, 248, 254, "#232c54");
  s += path("M186 230 L320 186 L454 230Z", "#171f3d");
  // roof cat (diff: scarf)
  s += ell(120, 222, 26, 13, "#0f1530") + circ(96, 214, 11, "#0f1530");
  s += path("M88 206 L85 194 L96 202Z", "#0f1530") + path("M102 203 L106 192 L111 204Z", "#0f1530");
  s += path("M144 220 Q164 212 160 196", "none", { stroke: "#0f1530", "stroke-width": 7, "stroke-linecap": "round" });
  s += circ(92, 213, 1.8, "#f2c14e") + circ(100, 213, 1.8, "#f2c14e");
  if (!has("scarf")) s += rect(88, 222, 18, 6, "#c23b4e", { rx: 3 }) + rect(100, 226, 6, 14, "#c23b4e", { rx: 3 });
  // windows
  [[36, 286], [88, 286], [36, 348], [524, 286], [578, 286], [578, 348]].forEach(([x, y]) => {
    s += rect(x, y, 30, 40, "#f2c14e", { rx: 3 }) + line(x + 15, y, x + 15, y + 40, "#8a6528", 3) + line(x, y + 20, x + 30, y + 20, "#8a6528", 3);
  });
  // strings of lanterns (diff: one lantern changes colour)
  const lantern = (x, y, col, r = 15) =>
    ell(x, y, r * 2.1, r * 2.1, "url(#mk-glow)") +
    ell(x, y, r, r * 1.18, col) +
    path(`M${x - r} ${y} Q${x} ${y + r * 0.5} ${x + r} ${y}`, "none", { stroke: "rgba(0,0,0,.25)", "stroke-width": 2 }) +
    path(`M${x - r} ${y} Q${x} ${y - r * 0.5} ${x + r} ${y}`, "none", { stroke: "rgba(0,0,0,.25)", "stroke-width": 2 }) +
    rect(x - 6, y - r * 1.18 - 5, 12, 6, "#8a6528", { rx: 2 }) +
    line(x, y + r * 1.18, x, y + r * 1.18 + 12, "#c9973f", 3);
  const wire = (x1, y1, x2, y2, sag) => path(`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + sag} ${x2} ${y2}`, "none", { stroke: "rgba(10,14,34,.8)", "stroke-width": 2.4 });
  s += wire(6, 128, 320, 104, 44) + wire(320, 104, 634, 132, 44);
  const colsA = ["#e8546a", "#f2a541", "#e8546a", "#7fb069", "#f2a541"];
  colsA.forEach((c, i) => {
    const t = 0.12 + i * 0.19;
    const x = 6 + (320 - 6) * t, y = 128 + (104 - 128) * t + 44 * 2 * t * (1 - t) + 16;
    s += lantern(x, y, has("lantern") && i === 3 ? "#4e9ec4" : c);
  });
  const colsB = ["#f2a541", "#e8546a", "#7fb069", "#e8546a", "#f2a541"];
  colsB.forEach((c, i) => {
    const t = 0.12 + i * 0.19;
    const x = 320 + (634 - 320) * t, y = 104 + (132 - 104) * t + 44 * 2 * t * (1 - t) + 16;
    s += lantern(x, y, c);
  });
  // ground
  s += rect(0, 428, 640, 52, "#141b38");
  for (let i = 0; i < 10; i++) s += ell(36 + i * 64, 452 + (i % 2) * 14, 26, 6, "rgba(255,217,138,.10)");
  // left stall: fruit (diff: apple count)
  s += rect(28, 330, 8, 100, "#4a2f1d") + rect(196, 330, 8, 100, "#4a2f1d");
  const awnA = has("awning") ? "#2e7d6e" : "#c23b4e";
  for (let i = 0; i < 6; i++) s += path(`M${16 + i * 33} 332 L${32 + i * 33} 292 L${49 + i * 33} 332Z`, i % 2 ? "#f6e7bd" : awnA);
  s += rect(22, 388, 188, 14, "#6e4526", { rx: 3 }) + rect(30, 402, 12, 30, "#54331c") + rect(190, 402, 12, 30, "#54331c");
  const crate = (x, y, fruit, n) => {
    let c = rect(x, y, 76, 30, "#8a5a33", { rx: 3 }) + line(x, y + 10, x + 76, y + 10, "#6e4526", 3) + line(x, y + 20, x + 76, y + 20, "#6e4526", 3);
    for (let i = 0; i < n; i++) {
      const fx = x + 13 + (i % 4) * 17, fy = y - 6 - Math.floor(i / 4) * 13;
      c += circ(fx, fy, 9, fruit) + path(`M${fx} ${fy - 8} Q${fx + 5} ${fy - 14} ${fx + 9} ${fy - 12} Q${fx + 4} ${fy - 6} ${fx} ${fy - 8}Z`, "#3f7d4e");
    }
    return c;
  };
  s += crate(34, 358, "#d64550", has("apples") ? 5 : 7);
  s += crate(122, 358, "#f2a541", 6);
  // hanging sign (diff: symbol)
  s += line(320, 230, 320, 248, "#0f1530", 4);
  s += rect(272, 248, 96, 44, "#6e4526", { rx: 6 }) + rect(278, 254, 84, 32, "#f6e7bd", { rx: 4 });
  if (has("sign")) s += star(320, 270, 13, "#c23b4e");
  else s += circ(320, 270, 12, "#e8b34b") + circ(314, 264, 3, "#c9973f") + circ(326, 276, 2.4, "#c9973f");
  // centre stall: drums + kite (diff: drum stripe, kite present)
  s += rect(238, 372, 164, 12, "#6e4526", { rx: 3 }) + rect(248, 384, 12, 46, "#54331c") + rect(380, 384, 12, 46, "#54331c");
  const drum = (x, y, body, stripe) =>
    path(`M${x} ${y} L${x + 44} ${y} L${x + 40} ${y + 34} L${x + 4} ${y + 34}Z`, body) +
    ell(x + 22, y, 22, 6, "#f6e7bd") + rect(x + 3, y + 14, 38, 7, stripe);
  s += drum(252, 338, "#c23b4e", has("drum") ? "#2e7d6e" : "#f2c14e");
  s += drum(312, 338, "#2e5e6e", "#f6e7bd");
  if (!has("kite")) {
    s += path("M382 300 L404 326 L382 362 L360 326Z", "#e86a92") + path("M382 300 L382 362 L360 326Z", "#c23b4e");
    s += path("M382 362 Q374 380 384 394 Q392 406 384 418", "none", { stroke: "#f6e7bd", "stroke-width": 2.4 });
    s += star(380, 382, 5, "#f2c14e") + star(388, 404, 5, "#7fb069");
  }
  // right stall: toys, balloon (diff: balloon)
  s += rect(438, 330, 8, 100, "#4a2f1d") + rect(606, 330, 8, 100, "#4a2f1d");
  for (let i = 0; i < 6; i++) s += path(`M${426 + i * 33} 332 L${442 + i * 33} 292 L${459 + i * 33} 332Z`, i % 2 ? "#f6e7bd" : "#2e5e6e");
  s += rect(432, 388, 188, 14, "#6e4526", { rx: 3 }) + rect(440, 402, 12, 30, "#54331c") + rect(600, 402, 12, 30, "#54331c");
  // pinwheels + jars of sweets
  [[470, 356], [516, 356]].forEach(([x, y], k) => {
    for (let i = 0; i < 6; i++) {
      const a = (2 * Math.PI * i) / 6 + k;
      s += path(`M${x} ${y} L${x + 20 * Math.cos(a)} ${y + 20 * Math.sin(a)} L${x + 20 * Math.cos(a + 0.7)} ${y + 20 * Math.sin(a + 0.7)}Z`, ["#e8546a", "#f2c14e", "#7fb069"][i % 3]);
    }
    s += circ(x, y, 4, "#f6e7bd") + line(x, y, x, y + 32, "#8a5a33", 3);
  });
  s += jar(548, 388, 26, 40, "#e86a92", "#c9973f") + jar(584, 388, 26, 34, "#7fb3b0", "#c23b4e");
  if (!has("balloon")) {
    s += ell(610, 238, 17, 21, "#e8546a") + path("M604 222 Q610 216 616 222", "none", { stroke: "rgba(255,255,255,.6)", "stroke-width": 3 });
    s += path("M610 259 L606 266 L614 266Z", "#c23b4e");
    s += path("M610 266 Q600 292 612 316 Q620 334 612 352", "none", { stroke: "#f6e7bd", "stroke-width": 2 });
  }
  s += text(320, 34, "· lantern night market ·", 17, "#ffd98a", { "letter-spacing": "3" });
  return s;
}

// Scene 3 — The Glass Greenhouse ------------------------------------------
function greenhouse(alt) {
  const has = (id) => alt.has(id);
  let s = "";
  s += `<defs>
    <linearGradient id="gh-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bfe3ee"/><stop offset="1" stop-color="#e8f3d8"/>
    </linearGradient>
    <linearGradient id="gh-floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c9a877"/><stop offset="1" stop-color="#a9825a"/>
    </linearGradient>
  </defs>`;
  s += rect(0, 0, 640, 480, "url(#gh-sky)");
  // sun (diff: one ray missing)
  for (let i = 0; i < 12; i++) {
    if (has("sunray") && i === 4) continue;
    const a = (2 * Math.PI * i) / 12;
    s += line(86 + 40 * Math.cos(a), 82 + 40 * Math.sin(a), 86 + 54 * Math.cos(a), 82 + 54 * Math.sin(a), "#f2b83c", 5);
  }
  s += circ(86, 82, 34, "#ffd968") + circ(86, 82, 34, "none", { stroke: "#f2b83c", "stroke-width": 3 });
  s += circ(74, 76, 3.4, "#8a6528") + circ(98, 76, 3.4, "#8a6528");
  s += path("M72 92 Q86 102 100 92", "none", { stroke: "#8a6528", "stroke-width": 3, "stroke-linecap": "round" });
  // clouds + bird (diff: bird)
  const cloud = (x, y, k) => ell(x, y, 34 * k, 15 * k, "rgba(255,255,255,.92)") + ell(x - 24 * k, y + 5 * k, 22 * k, 11 * k, "rgba(255,255,255,.92)") + ell(x + 26 * k, y + 5 * k, 24 * k, 12 * k, "rgba(255,255,255,.92)");
  s += cloud(268, 66, 1) + cloud(470, 48, 0.8) + cloud(580, 104, 0.65);
  if (!has("bird")) {
    s += ell(392, 96, 17, 11, "#4e9ec4") + circ(406, 88, 8.5, "#4e9ec4");
    s += path("M414 88 L426 91 L414 95Z", "#f2a541") + circ(408, 86, 1.9, "#17303f");
    s += path("M384 92 Q396 78 408 88 Q396 98 384 92Z", "#2e7da8");
    s += path("M376 98 L360 106 L378 108Z", "#2e7da8");
  }
  // distant hills through the glass
  s += path("M0 300 Q120 238 250 282 Q380 326 500 276 Q580 244 640 272 L640 480 L0 480Z", "#9db86a");
  s += path("M0 340 Q160 292 330 330 Q500 368 640 322 L640 480 L0 480Z", "#7fa653");
  // glasshouse frame
  s += path("M40 452 L40 210 Q40 84 320 60 Q600 84 600 210 L600 452", "none", { stroke: "#3f6e5e", "stroke-width": 9 });
  [130, 220, 320, 420, 510].forEach((x) => {
    const top = 60 + Math.pow(Math.abs(x - 320) / 280, 2) * 130;
    s += line(x, top, x, 452, "rgba(63,110,94,.55)", 4);
  });
  s += path("M40 210 Q320 150 600 210", "none", { stroke: "rgba(63,110,94,.55)", "stroke-width": 4 });
  s += path("M40 330 L600 330", "none", { stroke: "rgba(63,110,94,.4)", "stroke-width": 4 });
  s += circ(320, 52, 10, "#c9973f") + star(320, 52, 6, "#f6e7bd");
  // floor tiles
  s += rect(0, 430, 640, 50, "url(#gh-floor)");
  for (let i = 0; i < 9; i++) s += line(i * 80, 430, i * 80 - 22, 480, "rgba(90,58,32,.35)", 3);
  s += line(0, 455, 640, 455, "rgba(90,58,32,.35)", 3);
  // hanging planters (diff: one pot missing)
  const hanger = (x, y, col) =>
    line(x, y - 58, x - 16, y, "#3f6e5e", 2.4) + line(x, y - 58, x + 16, y, "#3f6e5e", 2.4) + line(x, y - 58, x, y, "#3f6e5e", 2.4) +
    path(`M${x - 24} ${y} L${x + 24} ${y} L${x + 16} ${y + 26} L${x - 16} ${y + 26}Z`, col) +
    path(`M${x} ${y} Q${x - 26} ${y - 16} ${x - 34} ${y + 8} Q${x - 14} ${y + 6} ${x} ${y} Q${x + 4} ${y - 22} ${x + 18} ${y - 18} Q${x + 16} ${y + 2} ${x} ${y} Q${x + 26} ${y - 8} ${x + 34} ${y + 10} Q${x + 14} ${y + 8} ${x} ${y}Z`, "#4e8a4a");
  s += hanger(150, 168, "#b4552d");
  if (!has("hanger")) s += hanger(320, 150, "#2e7d6e");
  s += hanger(490, 168, "#c9973f");
  // big monstera left (diff: a leaf hole)
  s += path("M58 430 L70 372 L128 372 L140 430Z", "#a34a28") + rect(64, 362, 70, 14, "#8a3c1f", { rx: 4 });
  const leaf = (x, y, r, rot, hole) =>
    grp(
      path(`M0 ${-r} Q${r} ${-r * 0.4} ${r * 0.72} ${r * 0.6} Q${r * 0.3} ${r} 0 ${r} Q${-r * 0.3} ${r} ${-r * 0.72} ${r * 0.6} Q${-r} ${-r * 0.4} 0 ${-r}Z`, "#2f7d46") +
      line(0, -r + 4, 0, r - 4, "#1f5c32", 3) +
      (hole ? ell(r * 0.34, -r * 0.1, r * 0.16, r * 0.3, "#bfe3ee") + ell(-r * 0.36, r * 0.22, r * 0.14, r * 0.26, "#bfe3ee") : ""),
      { transform: `translate(${x} ${y}) rotate(${rot})` }
    );
  s += line(99, 366, 70, 292, "#2f7d46", 5) + line(99, 366, 128, 278, "#2f7d46", 5) + line(99, 366, 99, 252, "#2f7d46", 5);
  s += leaf(64, 262, 42, -24, true);
  s += leaf(136, 250, 46, 22, !has("leafhole"));
  s += leaf(99, 216, 40, 0, true);
  // shelf of seedlings centre (diff: sprout count)
  s += rect(216, 356, 208, 10, "#6e4526", { rx: 3 }) + rect(230, 366, 10, 64, "#54331c") + rect(400, 366, 10, 64, "#54331c");
  s += rect(216, 300, 208, 9, "#6e4526", { rx: 3 });
  const sprout = (x, y, col) =>
    path(`M${x - 13} ${y} L${x + 13} ${y} L${x + 9} ${y + 20} L${x - 9} ${y + 20}Z`, col) +
    line(x, y, x, y - 14, "#2f7d46", 3) +
    ell(x - 8, y - 16, 8, 4.6, "#4e8a4a", { transform: `rotate(-28 ${x - 8} ${y - 16})` }) +
    ell(x + 8, y - 18, 8, 4.6, "#5da355", { transform: `rotate(28 ${x + 8} ${y - 18})` });
  s += sprout(248, 280, "#b4552d") + sprout(292, 280, "#2e7d6e");
  if (!has("sprout")) s += sprout(336, 280, "#c9973f");
  s += sprout(380, 280, "#7c4a8e");
  // flower pots on lower shelf (diff: petal colour)
  const flowerPot = (x, y, petal) => {
    let f = path(`M${x - 16} ${y} L${x + 16} ${y} L${x + 11} ${y + 28} L${x - 11} ${y + 28}Z`, "#a34a28");
    f += line(x, y, x, y - 30, "#2f7d46", 3.4);
    f += ell(x - 10, y - 14, 9, 4.6, "#4e8a4a", { transform: `rotate(-30 ${x - 10} ${y - 14})` });
    for (let i = 0; i < 6; i++) {
      const a = (2 * Math.PI * i) / 6;
      f += ell(x + 11 * Math.cos(a), y - 40 + 11 * Math.sin(a), 8, 5.4, petal, { transform: `rotate(${(a * 180) / Math.PI} ${x + 11 * Math.cos(a)} ${y - 40 + 11 * Math.sin(a)})` });
    }
    return f + circ(x, y - 40, 6, "#f2c14e");
  };
  s += flowerPot(258, 328, "#e86a92");
  s += flowerPot(320, 328, has("petals") ? "#8e6cc8" : "#e8546a");
  s += flowerPot(382, 328, "#f2a541");
  // watering can (diff: colour) + snail (diff: present)
  const canCol = has("can") ? "#c23b4e" : "#2e7d6e";
  s += path("M452 430 L458 396 L502 396 L508 430Z", canCol);
  s += path("M458 404 L424 382 L430 372 L462 392Z", canCol) + circ(426, 376, 8, "#8a6528");
  s += path("M502 400 Q528 404 524 422 Q520 434 506 430", "none", { stroke: canCol, "stroke-width": 6 });
  s += ell(480, 394, 15, 5, "#17303f");
  if (!has("snail")) {
    s += ell(556, 440, 20, 8, "#a8c686") + circ(574, 434, 6, "#a8c686");
    s += line(576, 430, 580, 418, "#a8c686", 2.6) + line(570, 430, 568, 418, "#a8c686", 2.6);
    s += circ(581, 417, 2.6, "#17303f") + circ(567, 417, 2.6, "#17303f");
    s += circ(548, 428, 15, "#e08a3c") + circ(548, 428, 9.5, "#c96f28") + circ(548, 428, 4.6, "#a8541c");
  }
  // mushrooms right (diff: spots)
  const mushroom = (x, y, k, spots) => {
    let m = path(`M${x - 7 * k} ${y} L${x - 5 * k} ${y - 20 * k} L${x + 5 * k} ${y - 20 * k} L${x + 7 * k} ${y}Z`, "#f6e7bd");
    m += path(`M${x - 24 * k} ${y - 18 * k} Q${x} ${y - 52 * k} ${x + 24 * k} ${y - 18 * k} Q${x} ${y - 10 * k} ${x - 24 * k} ${y - 18 * k}Z`, "#c23b4e");
    if (spots) m += circ(x - 11 * k, y - 30 * k, 3.6 * k, "#fff3d6") + circ(x + 8 * k, y - 38 * k, 3 * k, "#fff3d6") + circ(x + 13 * k, y - 24 * k, 2.6 * k, "#fff3d6");
    return m;
  };
  s += mushroom(566, 432, 1.15, !has("spots"));
  s += mushroom(516, 434, 0.75, true);
  // butterfly (diff: wing colour)
  const wing = has("butterfly") ? "#4e9ec4" : "#e86a92";
  s += grp(
    ell(-13, -8, 14, 9, wing, { transform: "rotate(-32 -13 -8)" }) +
    ell(13, -8, 14, 9, wing, { transform: "rotate(32 13 -8)" }) +
    ell(-10, 8, 10, 7, wing, { transform: "rotate(26 -10 8)" }) +
    ell(10, 8, 10, 7, wing, { transform: "rotate(-26 10 8)" }) +
    ell(0, 0, 3.4, 13, "#33241a") + circ(0, -14, 4.4, "#33241a") +
    path("M-2 -17 Q-10 -26 -15 -27 M2 -17 Q10 -26 15 -27", "none", { stroke: "#33241a", "stroke-width": 2 }),
    { transform: "translate(196 150) rotate(-10)" }
  );
  // bee near flowers
  s += ell(430, 262, 11, 8, "#f2c14e") + rect(426, 255, 4, 14, "#33241a") + rect(434, 255, 4, 14, "#33241a");
  s += ell(428, 250, 8, 4.6, "rgba(255,255,255,.8)", { transform: "rotate(-24 428 250)" });
  s += path("M414 282 Q424 272 420 262", "none", { stroke: "rgba(90,90,90,.5)", "stroke-width": 2, "stroke-dasharray": "3 4" });
  s += text(320, 34, "· the glass greenhouse ·", 17, "#2f5c46", { "letter-spacing": "3" });
  return s;
}

// Scene registry: art + the ten differences with hit circles and labels. --
export const SCENES = [
  {
    id: "atelier",
    name: "The Clockmaker's Atelier",
    tagline: "Ten things changed while the clockmaker slept.",
    seconds: 240,
    art: atelier,
    diffs: [
      { id: "star", x: 158, y: 88, r: 30, label: "A star vanished from the window" },
      { id: "flower", x: 116, y: 240, r: 42, label: "The sill flowers changed colour" },
      { id: "clock", x: 330, y: 118, r: 62, label: "The clock tells a different time" },
      { id: "gear", x: 330, y: 208, r: 28, label: "A small brass gear is missing" },
      { id: "jar", x: 534, y: 106, r: 34, label: "A jar left the top shelf" },
      { id: "book", x: 514, y: 188, r: 36, label: "One book changed its cover" },
      { id: "picture", x: 286, y: 287, r: 44, label: "The painting shows something else" },
      { id: "lamp", x: 560, y: 272, r: 40, label: "The lamp shade changed colour" },
      { id: "steam", x: 505, y: 298, r: 34, label: "The tea stopped steaming" },
      { id: "bow", x: 116, y: 436, r: 34, label: "The cat lost its bow" },
    ],
  },
  {
    id: "market",
    name: "Lantern Night Market",
    tagline: "The festival copyist made ten quiet mistakes.",
    seconds: 210,
    art: market,
    diffs: [
      { id: "firework", x: 120, y: 84, r: 46, label: "The firework never burst" },
      { id: "moon", x: 566, y: 74, r: 40, label: "The moon is half in shadow" },
      { id: "lantern", x: 216, y: 150, r: 36, label: "One lantern glows blue" },
      { id: "scarf", x: 100, y: 222, r: 34, label: "The roof cat lost its scarf" },
      { id: "sign", x: 320, y: 270, r: 40, label: "The shop sign changed its emblem" },
      { id: "awning", x: 116, y: 312, r: 52, label: "The fruit stall awning changed colour" },
      { id: "apples", x: 72, y: 348, r: 42, label: "Two apples are missing" },
      { id: "drum", x: 274, y: 356, r: 38, label: "The drum stripe changed colour" },
      { id: "kite", x: 382, y: 330, r: 44, label: "The kite is gone" },
      { id: "balloon", x: 610, y: 240, r: 38, label: "A balloon drifted away" },
    ],
  },
  {
    id: "greenhouse",
    name: "The Glass Greenhouse",
    tagline: "Subtle changes hide among the leaves.",
    seconds: 180,
    art: greenhouse,
    diffs: [
      { id: "sunray", x: 62, y: 120, r: 34, label: "The sun lost a ray" },
      { id: "bird", x: 392, y: 94, r: 40, label: "The bluebird flew off" },
      { id: "butterfly", x: 196, y: 150, r: 38, label: "The butterfly changed its wings" },
      { id: "hanger", x: 320, y: 158, r: 44, label: "A hanging planter is missing" },
      { id: "leafhole", x: 136, y: 250, r: 46, label: "A monstera leaf lost its holes" },
      { id: "sprout", x: 336, y: 272, r: 36, label: "One seedling is gone" },
      { id: "petals", x: 320, y: 288, r: 38, label: "The middle flower changed colour" },
      { id: "can", x: 480, y: 412, r: 44, label: "The watering can changed colour" },
      { id: "snail", x: 556, y: 430, r: 40, label: "The snail moved on" },
      { id: "spots", x: 566, y: 404, r: 42, label: "The toadstool lost its spots" },
    ],
  },
];

export function sceneSVG(scene, alteredIds) {
  return `<svg viewBox="0 0 ${VIEW_W} ${VIEW_H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${scene.name}">${scene.art(new Set(alteredIds))}</svg>`;
}
