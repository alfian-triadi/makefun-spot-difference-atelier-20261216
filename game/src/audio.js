// audio.js — tiny WebAudio chimes, no audio files needed.
// Every sound is a few oscillators; the context is created lazily on the
// first user gesture so browsers never block it.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

export const sfx = {
  // A find rings higher the longer your combo streak runs.
  found(combo = 0) {
    const base = SCALE[Math.min(combo, SCALE.length - 1)];
    tone(base, 0, 0.34, "sine", 0.18);
    tone(base * 1.5, 0.07, 0.4, "sine", 0.12);
    tone(base * 2, 0.14, 0.5, "triangle", 0.08);
  },
  miss() {
    tone(196, 0, 0.22, "triangle", 0.12);
    tone(164.81, 0.09, 0.3, "triangle", 0.1);
  },
  hint() {
    tone(987.77, 0, 0.25, "sine", 0.1);
    tone(1318.51, 0.12, 0.35, "sine", 0.1);
  },
  tick() {
    tone(1174.66, 0, 0.08, "square", 0.035);
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.13, 0.55, "sine", 0.16));
    tone(1567.98, 0.68, 0.9, "triangle", 0.12);
  },
  lose() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.18, 0.5, "triangle", 0.13));
  },
  click() {
    tone(739.99, 0, 0.07, "triangle", 0.06);
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  get muted() {
    return muted;
  },
};
