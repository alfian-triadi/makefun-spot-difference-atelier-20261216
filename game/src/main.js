// main.js — Twin Pictures game logic: state, input, timer, scoring, overlays.
// The two panels render the same SVG scene; the right one carries every
// difference. A click on either panel is tested against the difference
// circles in the shared 640x480 viewBox, so markers land on both pictures.

import { SCENES, VIEW_W, VIEW_H, sceneSVG } from "./scenes.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
const wraps = { left: $("wrap-left"), right: $("wrap-right") };

const params = new URLSearchParams(location.search);
const DEMO = params.has("demo"); // screenshot mode: frozen clock, pre-found marks

const state = {
  sceneIndex: clampInt(params.get("scene"), 1, SCENES.length, 1) - 1,
  found: new Set(),
  score: 0,
  combo: 0,
  lastFindAt: 0,
  hintsLeft: 3,
  timeLeft: 0,
  playing: false,
  paused: false,
  finished: false,
  lens: { panel: "left", x: VIEW_W / 2, y: VIEW_H / 2, visible: false },
  completed: new Set(JSON.parse(localStorage.getItem("twin-completed") || "[]")),
  best: JSON.parse(localStorage.getItem("twin-best") || "{}"),
};

function clampInt(v, lo, hi, dflt) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
}
const scene = () => SCENES[state.sceneIndex];
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s % 60))).padStart(2, "0")}`;

// ------------------------------------------------------------------ setup
function buildTabs() {
  const nav = $("scene-tabs");
  nav.innerHTML = "";
  SCENES.forEach((sc, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "scene-tab" + (i === state.sceneIndex ? " active" : "");
    const done = state.completed.has(sc.id) ? ' <span class="done-star">★</span>' : "";
    b.innerHTML = `${i + 1}. ${sc.name}${done}<small>${sc.diffs.length} differences · ${fmtTime(sc.seconds)}</small>`;
    b.addEventListener("click", () => { sfx.click(); startScene(i); });
    nav.appendChild(b);
  });
}

function renderPanels() {
  const sc = scene();
  wraps.left.innerHTML = sceneSVG(sc, []);
  wraps.right.innerHTML = sceneSVG(sc, sc.diffs.map((d) => d.id));
  document.querySelectorAll(".panel-name").forEach((el) => (el.textContent = sc.name));
  for (const side of ["left", "right"]) {
    const lens = document.createElement("div");
    lens.className = "lens";
    lens.id = `lens-${side}`;
    wraps[side].appendChild(lens);
  }
  drawMarkers(false);
  drawLens();
}

function markerEl(diff, num, revealed = false) {
  const m = document.createElement("div");
  m.className = "marker" + (revealed ? " revealed" : "");
  const size = (diff.r * 2 * 100) / VIEW_W;
  m.style.left = `${(diff.x / VIEW_W) * 100}%`;
  m.style.top = `${(diff.y / VIEW_H) * 100}%`;
  m.style.width = `${size}%`;
  m.style.aspectRatio = "1";
  if (num) m.innerHTML = `<span class="marker-num">${num}</span>`;
  return m;
}

function drawMarkers(popLast) {
  document.querySelectorAll(".marker").forEach((m) => m.remove());
  const order = [...state.found];
  order.forEach((id, i) => {
    const diff = scene().diffs.find((d) => d.id === id);
    for (const side of ["left", "right"]) {
      const m = markerEl(diff, i + 1);
      if (popLast && i === order.length - 1) m.classList.add("pop");
      wraps[side].appendChild(m);
    }
  });
}

function drawLens() {
  for (const side of ["left", "right"]) {
    const lens = $(`lens-${side}`);
    if (!lens) continue;
    const on = state.lens.visible && state.lens.panel === side && state.playing && !state.paused;
    lens.style.display = on ? "block" : "none";
    lens.style.left = `${(state.lens.x / VIEW_W) * 100}%`;
    lens.style.top = `${(state.lens.y / VIEW_H) * 100}%`;
  }
}

// ------------------------------------------------------------------- HUD
function updateHud() {
  const sc = scene();
  const found = state.found.size;
  const remain = sc.diffs.length - found;
  $("found-count").textContent = found;
  $("counter-of").textContent = ` / ${sc.diffs.length} found`;
  $("remain-count").textContent = remain;
  $("pips").innerHTML = sc.diffs.map((_, i) => `<span class="pip${i < found ? " on" : ""}"></span>`).join("");
  $("timer-big").textContent = fmtTime(state.timeLeft);
  $("timer-fill").style.width = `${Math.max(0, (state.timeLeft / sc.seconds) * 100)}%`;
  $("timer-card").classList.toggle("danger", state.playing && state.timeLeft <= 30);
  $("score-big").textContent = state.score.toLocaleString("en-US");
  const badge = $("combo-badge");
  badge.hidden = state.combo < 2;
  badge.textContent = `combo ×${Math.min(state.combo, 5)}`;
  const best = state.best[sc.id];
  $("best-sub").textContent = best ? `best here: ${best.toLocaleString("en-US")}` : "no best score yet";
  $("hint-count").textContent = `(${state.hintsLeft})`;
  $("btn-hint").disabled = !state.playing || state.paused || state.hintsLeft <= 0;
  $("btn-pause").innerHTML = state.paused ? "Resume <kbd>P</kbd>" : "Pause <kbd>P</kbd>";
}

let toastTimer = null;
function toast(html, ms = 3400) {
  $("toast").innerHTML = html;
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => ($("toast").innerHTML = ""), ms);
}

// ------------------------------------------------------------------ flow
function startScene(index) {
  state.sceneIndex = index;
  state.found = new Set();
  state.score = 0;
  state.combo = 0;
  state.hintsLeft = 3;
  state.timeLeft = scene().seconds;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.lens = { panel: "left", x: VIEW_W / 2, y: VIEW_H / 2, visible: false };
  $("overlay").hidden = true;
  buildTabs();
  renderPanels();
  updateHud();
  toast(`<b>${scene().name}</b> — ${scene().tagline}`);
}

function endScene(won) {
  state.playing = false;
  state.finished = true;
  const sc = scene();
  const found = state.found.size;
  if (won) {
    const timeBonus = Math.round(state.timeLeft) * 5;
    state.score += timeBonus;
    state.completed.add(sc.id);
    localStorage.setItem("twin-completed", JSON.stringify([...state.completed]));
    if (!state.best[sc.id] || state.score > state.best[sc.id]) {
      state.best[sc.id] = state.score;
      localStorage.setItem("twin-best", JSON.stringify(state.best));
    }
    const stars = state.hintsLeft >= 2 && state.timeLeft > sc.seconds * 0.35 ? 3
      : state.hintsLeft >= 1 ? 2 : 1;
    $("overlay-stars").innerHTML = "★".repeat(stars) + `<span class="dim">${"★".repeat(3 - stars)}</span>`;
    $("overlay-title").textContent = "Scene complete!";
    $("overlay-text").innerHTML =
      `All <b>${sc.diffs.length} differences</b> found with <b>${fmtTime(state.timeLeft)}</b> to spare.<br>` +
      `Time bonus +${timeBonus} · Final score <b>${state.score.toLocaleString("en-US")}</b>`;
    sfx.win();
  } else {
    $("overlay-stars").innerHTML = `<span class="dim">☆☆☆</span>`;
    $("overlay-title").textContent = "Time's up!";
    $("overlay-text").innerHTML =
      `You found <b>${found} of ${sc.diffs.length}</b>. The dashed rings show what was still hiding — ` +
      `study them, then hunt again.`;
    for (const diff of sc.diffs) {
      if (state.found.has(diff.id)) continue;
      for (const side of ["left", "right"]) wraps[side].appendChild(markerEl(diff, 0, true));
    }
    sfx.lose();
  }
  $("btn-next").style.display = state.sceneIndex < SCENES.length - 1 ? "" : "none";
  $("overlay").hidden = false;
  buildTabs();
  updateHud();
}

// ----------------------------------------------------------------- input
function panelPoint(wrap, clientX, clientY) {
  const r = wrap.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * VIEW_W,
    y: ((clientY - r.top) / r.height) * VIEW_H,
  };
}

function floatText(side, x, y, text, bad = false) {
  const el = document.createElement("div");
  el.className = "float-score" + (bad ? " bad" : "");
  el.textContent = text;
  el.style.left = `${(x / VIEW_W) * 100}%`;
  el.style.top = `${(y / VIEW_H) * 100}%`;
  wraps[side].appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function sparkleBurst(side, x, y) {
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("div");
    s.className = "sparkle";
    const a = (2 * Math.PI * i) / 10 + Math.random() * 0.4;
    const d = 34 + Math.random() * 30;
    s.style.left = `${(x / VIEW_W) * 100}%`;
    s.style.top = `${(y / VIEW_H) * 100}%`;
    s.style.setProperty("--dx", `${Math.cos(a) * d}px`);
    s.style.setProperty("--dy", `${Math.sin(a) * d}px`);
    wraps[side].appendChild(s);
    setTimeout(() => s.remove(), 750);
  }
}

function guess(side, x, y) {
  if (!state.playing || state.paused || state.finished) return;
  const diff = scene().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r
  );
  if (diff) {
    const now = performance.now();
    state.combo = now - state.lastFindAt < 9000 ? state.combo + 1 : 1;
    state.lastFindAt = now;
    state.found.add(diff.id);
    const points = 100 * Math.min(state.combo, 5);
    state.score += points;
    sfx.found(state.combo - 1);
    drawMarkers(true);
    sparkleBurst(side, diff.x, diff.y);
    floatText(side, diff.x, diff.y - diff.r - 8, `+${points}`);
    const remain = scene().diffs.length - state.found.size;
    toast(remain
      ? `Found: <b>${diff.label}</b> — ${remain} still hiding.`
      : `Found: <b>${diff.label}</b> — that was the last one!`);
    updateHud();
    if (remain === 0) setTimeout(() => endScene(true), 650);
  } else {
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    sfx.miss();
    const wrap = wraps[side];
    wrap.classList.remove("shake");
    void wrap.offsetWidth;
    wrap.classList.add("shake");
    const rip = document.createElement("div");
    rip.className = "ripple";
    rip.style.left = `${(x / VIEW_W) * 100}%`;
    rip.style.top = `${(y / VIEW_H) * 100}%`;
    wrap.appendChild(rip);
    setTimeout(() => rip.remove(), 600);
    floatText(side, x, y - 16, "−5s", true);
    toast("No difference there — <b>−5 seconds</b>.");
    updateHud();
    if (state.timeLeft <= 0) endScene(false);
  }
}

for (const side of ["left", "right"]) {
  wraps[side].addEventListener("pointerdown", (e) => {
    const p = panelPoint(wraps[side], e.clientX, e.clientY);
    state.lens = { panel: side, x: p.x, y: p.y, visible: false };
    guess(side, p.x, p.y);
  });
  wraps[side].addEventListener("focus", () => {
    state.lens.panel = side;
    state.lens.visible = true;
    drawLens();
  });
}

function useHint(sticky = false) {
  if (!state.playing || state.paused || state.finished) return;
  const missing = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!missing.length) return;
  if (!sticky) {
    if (state.hintsLeft <= 0) { toast("No hints left in this scene."); return; }
    state.hintsLeft--;
    state.score = Math.max(0, state.score - 150);
    state.combo = 0;
  }
  const diff = missing[Math.floor(Math.random() * missing.length)];
  sfx.hint();
  document.querySelectorAll(".hint-ring").forEach((r) => r.remove());
  for (const side of ["left", "right"]) {
    const ring = document.createElement("div");
    ring.className = "hint-ring";
    ring.style.left = `${(diff.x / VIEW_W) * 100}%`;
    ring.style.top = `${(diff.y / VIEW_H) * 100}%`;
    ring.style.width = `${((diff.r * 2.6) / VIEW_W) * 100}%`;
    ring.style.aspectRatio = "1";
    wraps[side].appendChild(ring);
    if (!sticky) setTimeout(() => ring.remove(), 2200);
  }
  toast("A hint shimmers over one hiding place… <b>−150</b>");
  updateHud();
}

function togglePause() {
  if (!state.playing || state.finished) return;
  state.paused = !state.paused;
  toast(state.paused ? "Paused — the pictures wait for you." : "Back to the hunt!");
  drawLens();
  updateHud();
}

$("btn-hint").addEventListener("click", () => useHint());
$("btn-pause").addEventListener("click", togglePause);
$("btn-restart").addEventListener("click", () => { sfx.click(); startScene(state.sceneIndex); });
$("btn-sound").addEventListener("click", (e) => {
  const muted = sfx.toggleMute();
  e.currentTarget.textContent = muted ? "Sound off" : "Sound on";
  e.currentTarget.setAttribute("aria-pressed", String(!muted));
});
$("btn-next").addEventListener("click", () => startScene(Math.min(state.sceneIndex + 1, SCENES.length - 1)));
$("btn-again").addEventListener("click", () => startScene(state.sceneIndex));

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (key === "h") return useHint();
  if (key === "p") return togglePause();
  if (key === "r") return startScene(state.sceneIndex);
  if (["1", "2", "3"].includes(key)) return startScene(Number(key) - 1);
  const step = e.shiftKey ? 42 : 16;
  const moves = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
  if (moves[key]) {
    e.preventDefault();
    state.lens.visible = true;
    state.lens.x = Math.min(VIEW_W - 8, Math.max(8, state.lens.x + moves[key][0]));
    state.lens.y = Math.min(VIEW_H - 8, Math.max(8, state.lens.y + moves[key][1]));
    drawLens();
  } else if (key === "enter" || key === " ") {
    if (document.activeElement?.tagName === "BUTTON") return;
    e.preventDefault();
    state.lens.visible = true;
    guess(state.lens.panel, state.lens.x, state.lens.y);
    drawLens();
  } else if (key === "tab") {
    // let focus move; lens follows the focused panel via its focus handler
  }
});

// ------------------------------------------------------------------ clock
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  if (DEMO || !state.playing || state.paused || state.finished) return;
  const before = Math.ceil(state.timeLeft);
  state.timeLeft -= dt;
  if (state.timeLeft <= 10 && Math.ceil(state.timeLeft) !== before && state.timeLeft > 0) sfx.tick();
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    updateHud();
    endScene(false);
    return;
  }
  updateHud();
}, 200);

// ------------------------------------------------------------- demo mode
// ?demo=N pre-finds N differences (frozen clock) so screenshots show real
// markers, a live counter and several differences still hiding.
// ?demo=win shows the completion overlay; ?hint=1 keeps a hint ring up.
function applyDemo() {
  const raw = params.get("demo");
  const sc = scene();
  if (raw === "win") {
    sc.diffs.forEach((d) => state.found.add(d.id));
    state.score = 2650;
    state.timeLeft = Math.round(sc.seconds * 0.42);
    drawMarkers(false);
    updateHud();
    endScene(true);
    return;
  }
  const n = clampInt(raw, 0, sc.diffs.length - 1, 3);
  // spread the pre-found marks around the picture, not clustered in a corner
  const order = [3, 0, 8, 5, 1, 9, 6, 2, 7, 4].filter((i) => i < sc.diffs.length);
  order.slice(0, n).forEach((i) => state.found.add(sc.diffs[i].id));
  state.score = n * 230;
  state.combo = Math.min(n, 4);
  state.timeLeft = Math.round(sc.seconds * (params.get("time") ? Number(params.get("time")) : 0.68));
  drawMarkers(false);
  updateHud();
  toast(`Found <b>${n} of ${sc.diffs.length}</b> — <b>${sc.diffs.length - n} differences</b> still hiding. Click either picture!`, 0);
  if (params.has("hint")) useHint(true);
}

startScene(state.sceneIndex);
if (DEMO) applyDemo();
