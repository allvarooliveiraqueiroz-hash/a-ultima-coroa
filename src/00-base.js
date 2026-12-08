// PROTOTYPE - NOT FOR PRODUCTION
// A Última Coroa: O Trono de Cinzas — base: utilidades, tela, entrada, áudio.
'use strict';
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value });
const STEP = 1 / 60;
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
const TAU = Math.PI * 2, TS = 16, OUT = '#120c18';
const $ = id => document.getElementById(id);
let seed = Number(params.get('seed')) || CONFIG.seed || (Date.now() & 0xffffff);
function rng() { // mulberry32
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function seeded(s) { s = s >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rand = (a, b) => a + rng() * (b - a), ri = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(rng() * a.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function shade(hex, a) { const [r, g, b] = hexRGB(hex); const f = v => clamp(Math.round(v + a), 0, 255); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
function mix(h1, h2, t) { const a = hexRGB(h1), b = hexRGB(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const events = [];

// ---------------- tela ----------------
const cv = $('c'), ctx = cv.getContext('2d');
const lo = document.createElement('canvas'), lc = lo.getContext('2d');
const dk = document.createElement('canvas'), dc = dk.getContext('2d');
let W = 0, H = 0, DPR = 1, PS = 3, LW = 100, LH = 100;
function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  PS = clamp(Math.round(Math.min(W, H * 1.15) / 270), 2, 6);
  LW = Math.ceil(W / PS); LH = Math.ceil(H / PS);
  lo.width = LW; lo.height = LH; dk.width = LW; dk.height = LH;
  lc.imageSmoothingEnabled = false;
}
addEventListener('resize', resize); resize();

// ---------------- entrada ----------------
const down = new Set(), hit = new Set();
const pressed = c => hit.has(c);
const held = c => down.has(c);
const mouse = { x: 0, y: 0, down: false, used: false, clicked: false };
let lastInput = 'key';
addEventListener('keydown', e => {
  initAudio();
  if (e.target && e.target.tagName === 'INPUT') return;
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  lastInput = 'key';
  if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
addEventListener('blur', () => { down.clear(); mouse.down = false; });
cv.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.used = true; lastInput = 'mouse'; });
cv.addEventListener('mousedown', e => { initAudio(); mouse.x = e.clientX; mouse.y = e.clientY; if (e.button === 0) { mouse.down = true; mouse.clicked = true; } if (e.button === 2) hit.add('Mouse2'); mouse.used = true; lastInput = 'mouse'; });
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());

// toque: joystick virtual + botões
const touch = { on: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0, btn: {} };
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
function touchStart(e) {
  initAudio(); lastInput = 'touch';
  for (const t of e.changedTouches) {
    if (t.clientX < W * 0.45 && touch.id === null) { touch.id = t.identifier; touch.ox = t.clientX; touch.oy = t.clientY; touch.dx = touch.dy = 0; touch.on = true; }
  }
  e.preventDefault();
}
function touchMove(e) {
  for (const t of e.changedTouches) if (t.identifier === touch.id) {
    let dx = t.clientX - touch.ox, dy = t.clientY - touch.oy; const m = Math.hypot(dx, dy), R = 46;
    if (m > R) { touch.ox += dx * (1 - R / m); touch.oy += dy * (1 - R / m); dx = t.clientX - touch.ox; dy = t.clientY - touch.oy; }
    touch.dx = dx / R; touch.dy = dy / R;
  }
  e.preventDefault();
}
function touchEnd(e) { for (const t of e.changedTouches) if (t.identifier === touch.id) { touch.id = null; touch.on = false; touch.dx = touch.dy = 0; } }
cv.addEventListener('touchstart', touchStart, { passive: false });
cv.addEventListener('touchmove', touchMove, { passive: false });
cv.addEventListener('touchend', touchEnd); cv.addEventListener('touchcancel', touchEnd);

// ---------------- save/prefs ----------------
const KEY = 'ultima_coroa_v2';
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }
let prefs = { mute: false, music: true };
try { prefs = Object.assign(prefs, JSON.parse(lsGet(KEY + '_p') || '{}')); } catch (e) { }
const savePrefs = () => lsSet(KEY + '_p', JSON.stringify(prefs));

// ---------------- áudio ----------------
let AC = null, MG = null, MUS = null, SFXG = null, nextNote = 0, mstep = 0, musMode = 'title';
function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => { }); return; }
  try {
    AC = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)();
    MG = AC.createGain(); MG.gain.value = prefs.mute ? 0 : tune.volume; MG.connect(AC.destination);
    MUS = AC.createGain(); MUS.gain.value = prefs.music ? 0.13 : 0; MUS.connect(MG);
    SFXG = AC.createGain(); SFXG.gain.value = 0.9; SFXG.connect(MG);
    nextNote = AC.currentTime + 0.1;
  } catch (e) { AC = null; }
}
function setMute(m) { prefs.mute = m; savePrefs(); if (MG) MG.gain.value = m ? 0 : tune.volume; }
function note(f, at, dur, type, vol, slide, dest) {
  if (!AC || prefs.mute) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, at);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), at + dur);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol || 0.2, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g); g.connect(dest || SFXG); o.start(at); o.stop(at + dur + 0.02);
}
let NBUF = null;
function noise(at, dur, vol, freq, type, dest) {
  if (!AC || prefs.mute) return;
  if (!NBUF) { NBUF = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NBUF.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(); s.buffer = NBUF; const f = AC.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.value = freq || 1200;
  const g = AC.createGain(); g.gain.setValueAtTime(vol || 0.2, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  s.connect(f); f.connect(g); g.connect(dest || SFXG); s.start(at, Math.random() * 0.5); s.stop(at + dur + 0.02);
}
const sfxLast = {};
function sfx(name) {
  if (!AC || prefs.mute) return;
  const t = AC.currentTime; if (sfxLast[name] && t - sfxLast[name] < 0.04) return; sfxLast[name] = t;
  switch (name) {
    case 'swing': noise(t, 0.09, 0.18, 2600, 'bandpass'); break;
    case 'hit': noise(t, 0.08, 0.3, 900); note(160, t, 0.08, 'square', 0.12, 70); break;
    case 'crit': noise(t, 0.12, 0.35, 1500); note(520, t, 0.12, 'square', 0.12, 180); break;
    case 'hurt': note(220, t, 0.18, 'sawtooth', 0.18, 90); noise(t, 0.1, 0.2, 600); break;
    case 'block': note(900, t, 0.06, 'square', 0.12, 700); noise(t, 0.05, 0.2, 3000, 'highpass'); break;
    case 'arrow': noise(t, 0.12, 0.12, 3500, 'bandpass'); note(800, t, 0.06, 'triangle', 0.06, 400); break;
    case 'fire': noise(t, 0.3, 0.25, 700); note(140, t, 0.25, 'sawtooth', 0.08, 60); break;
    case 'ice': note(1400, t, 0.25, 'triangle', 0.12, 2400); noise(t, 0.2, 0.12, 5000, 'highpass'); break;
    case 'zap': note(1200, t, 0.15, 'sawtooth', 0.12, 200); noise(t, 0.12, 0.15, 4000, 'highpass'); break;
    case 'magic': note(600, t, 0.2, 'triangle', 0.15, 1200); note(900, t + 0.05, 0.2, 'triangle', 0.1, 1800); break;
    case 'boom': noise(t, 0.5, 0.45, 400); note(80, t, 0.4, 'sine', 0.3, 30); break;
    case 'roll': noise(t, 0.12, 0.12, 700); break;
    case 'step': noise(t, 0.03, 0.04, 500); break;
    case 'coin': note(1320, t, 0.06, 'square', 0.08); note(1760, t + 0.06, 0.12, 'square', 0.08); break;
    case 'pick': note(660, t, 0.06, 'triangle', 0.12); note(990, t + 0.06, 0.1, 'triangle', 0.12); break;
    case 'click': note(700, t, 0.04, 'square', 0.06); break;
    case 'level': [523, 659, 784, 1046].forEach((f, i) => note(f, t + i * 0.09, 0.2, 'square', 0.1)); break;
    case 'rank': [392, 523, 659, 784, 1046, 1318].forEach((f, i) => note(f, t + i * 0.11, 0.3, 'square', 0.1)); break;
    case 'win': [523, 659, 784, 659, 784, 1046].forEach((f, i) => note(f, t + i * 0.15, 0.35, 'triangle', 0.15)); break;
    case 'lose': [392, 349, 311, 262].forEach((f, i) => note(f, t + i * 0.25, 0.4, 'triangle', 0.15)); break;
    case 'alarm': for (let i = 0; i < 4; i++) note(i % 2 ? 660 : 880, t + i * 0.15, 0.14, 'square', 0.1); break;
    case 'howl': note(380, t, 0.9, 'sine', 0.18, 620); note(560, t + 0.3, 0.8, 'sine', 0.1, 420); break;
    case 'bite': noise(t, 0.07, 0.25, 1400); note(300, t, 0.06, 'square', 0.08, 150); break;
    case 'door': note(110, t, 0.3, 'sawtooth', 0.1, 80); noise(t, 0.3, 0.15, 300); break;
    case 'roar': note(90, t, 0.8, 'sawtooth', 0.2, 50); noise(t, 0.8, 0.3, 500); break;
    case 'heal': [660, 880, 1100].forEach((f, i) => note(f, t + i * 0.06, 0.25, 'sine', 0.1)); break;
    case 'potion': note(400, t, 0.1, 'sine', 0.12, 800); note(600, t + 0.1, 0.15, 'sine', 0.12, 1200); break;
    case 'tele': note(300, t, 0.3, 'sine', 0.15, 1500); break;
  }
}
// música processual: modos title/map/night/battle/boss/arena
const SCALES = { title: [0, 2, 3, 5, 7, 8, 10], map: [0, 2, 4, 5, 7, 9, 11], night: [0, 2, 3, 5, 7, 8, 10], battle: [0, 1, 3, 5, 7, 8, 10], boss: [0, 1, 3, 4, 7, 8, 10], arena: [0, 2, 3, 5, 7, 8, 11] };
const MUS_DEF = {
  title: { bpm: 70, root: 50, prog: [0, 5, 3, 4], lead: 0.6, wave: 'triangle' },
  map: { bpm: 92, root: 55, prog: [0, 3, 4, 0, 5, 3, 1, 4], lead: 0.55, wave: 'triangle' },
  night: { bpm: 66, root: 50, prog: [0, 5, 3, 6], lead: 0.35, wave: 'sine' },
  battle: { bpm: 138, root: 52, prog: [0, 0, 5, 6, 3, 3, 4, 4], lead: 0.75, wave: 'square' },
  boss: { bpm: 150, root: 48, prog: [0, 1, 0, 5, 3, 1, 4, 4], lead: 0.8, wave: 'sawtooth' },
  arena: { bpm: 144, root: 53, prog: [0, 3, 5, 4], lead: 0.8, wave: 'square' },
};
const mrand = seeded(77);
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function musicTick() {
  if (!AC || prefs.mute || !prefs.music) return;
  const D = MUS_DEF[musMode] || MUS_DEF.map, sc = SCALES[musMode] || SCALES.map, sp = 60 / D.bpm / 2;
  if (nextNote < AC.currentTime - 0.5) nextNote = AC.currentTime + 0.05;
  while (nextNote < AC.currentTime + 0.25) {
    const bar = Math.floor(mstep / 8) % D.prog.length, deg = D.prog[bar], s8 = mstep % 8;
    const deg2 = (d) => { const o = Math.floor(d / 7); return sc[((d % 7) + 7) % 7] + o * 12; };
    const r = D.root + deg2(deg);
    if (s8 === 0) { note(mtof(r - 12), nextNote, sp * 7.5, 'triangle', 0.22, 0, MUS); note(mtof(r - 5), nextNote, sp * 7.5, 'sine', 0.08, 0, MUS); }
    if (musMode === 'battle' || musMode === 'boss' || musMode === 'arena') {
      if (s8 % 2 === 0) note(mtof(r - 12 + (s8 % 4 ? 7 : 0)), nextNote, sp * 0.9, 'square', 0.07, 0, MUS);
      if (s8 % 4 === 0) noise(nextNote, 0.12, 0.18, 200, 'lowpass', MUS);
      if (s8 % 4 === 2) noise(nextNote, 0.06, 0.1, 6000, 'highpass', MUS);
    } else if (s8 % 4 === 2) note(mtof(r + deg2(deg + 2) - deg2(deg)), nextNote, sp * 1.8, 'sine', 0.05, 0, MUS);
    if (mrand() < D.lead) { const d = deg + [0, 2, 4, 7, 4, 2, 1, 5][Math.floor(mrand() * 8)]; note(mtof(D.root + 12 + deg2(d)), nextNote, sp * (mrand() < 0.3 ? 1.9 : 0.95), D.wave, 0.06, 0, MUS); }
    nextNote += sp; mstep++;
  }
}
