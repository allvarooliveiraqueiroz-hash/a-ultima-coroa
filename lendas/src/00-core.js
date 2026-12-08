// PROTOTYPE - NOT FOR PRODUCTION
// ---------- utilidades, entrada, som ----------
const tune = new Proxy({}, { get: (_, k) => { const v = CONFIG[k]; return v && typeof v === 'object' && 'value' in v ? v.value : v; } });
const TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const easeOut = t => 1 - (1 - t) * (1 - t);
// sorteio com semente (jogabilidade); Math.random só para enfeites visuais
let rngS = 1;
function seedRng(s) { rngS = (s >>> 0) || 1; }
function rng() { rngS = (rngS + 0x6D2B79F5) | 0; let t = rngS; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const rand = (a, b) => a + rng() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(rng() * arr.length)];
const chance = p => rng() < p;
const vr = (a, b) => a + Math.random() * (b - a); // só visual
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const f = v => clamp(Math.round(v + amt), 0, 255); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function mixHex(a, b, t) { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); const c = (s) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t); return '#' + [c(16), c(8), c(0)].map(v => v.toString(16).padStart(2, '0')).join(''); }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }

// ---------- tela ----------
const cv = $('c'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() { DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); }
addEventListener('resize', resize); resize();
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d')]; }

// ---------- entrada ----------
const keys = new Set(), hit = new Set();
const mouse = { x: 0, y: 0, down: false, rdown: false, moved: false };
let lastInput = 'kb';
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
addEventListener('keydown', e => { if (e.target && e.target.tagName === 'INPUT') return; audioInit(); if (!e.repeat) { keys.add(e.code); hit.add(e.code); } lastInput = 'kb'; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); mouse.down = mouse.rdown = false; });
cv.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = true; lastInput = 'mouse'; });
cv.addEventListener('mousedown', e => { audioInit(); mouse.x = e.clientX; mouse.y = e.clientY; if (e.button === 0) { mouse.down = true; hit.add('M0'); } if (e.button === 2) { mouse.rdown = true; hit.add('M2'); } lastInput = 'mouse'; });
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; if (e.button === 2) mouse.rdown = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
const held = c => keys.has(c), pressed = c => hit.has(c);
// toque: joystick + botões
const touch = { on: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0, atk: false, btn: {} };
function initTouch() {
  if (!isTouch) return;
  const st = $('stick'), base = $('stickBase'), knob = $('stickKnob');
  st.addEventListener('touchstart', e => { audioInit(); lastInput = 'touch'; const t = e.changedTouches[0]; touch.id = t.identifier; touch.on = true; touch.ox = t.clientX; touch.oy = t.clientY; base.style.display = 'block'; base.style.left = (t.clientX - 60) + 'px'; base.style.top = (t.clientY - 60 - (innerHeight * 0.4)) + 'px'; e.preventDefault(); }, { passive: false });
  st.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === touch.id) { let dx = t.clientX - touch.ox, dy = t.clientY - touch.oy; const m = Math.hypot(dx, dy), mx = 50; if (m > mx) { dx *= mx / m; dy *= mx / m; } touch.dx = dx / mx; touch.dy = dy / mx; knob.style.left = (33 + dx) + 'px'; knob.style.top = (33 + dy) + 'px'; } e.preventDefault(); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) if (t.identifier === touch.id) { touch.on = false; touch.dx = touch.dy = 0; base.style.display = 'none'; knob.style.left = knob.style.top = '33px'; } };
  st.addEventListener('touchend', end); st.addEventListener('touchcancel', end);
  const bind = (id, k) => { const b = $(id); b.addEventListener('touchstart', e => { audioInit(); lastInput = 'touch'; touch.btn[k] = 1; if (k === 'atk') touch.atk = true; e.preventDefault(); }, { passive: false }); const up = e => { if (k === 'atk') touch.atk = false; e.preventDefault(); }; b.addEventListener('touchend', up); b.addEventListener('touchcancel', up); };
  bind('tAtk', 'atk'); bind('tSk', 'sk'); bind('tDash', 'dash'); bind('tUlt', 'ult'); bind('tPot', 'pot');
}
initTouch();

// ---------- som (sintetizado) ----------
let AC = null, master = null, sfxBus = null, musBus = null, muted = lsGet('ucl_mute') === '1';
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = muted ? 0 : 1; master.connect(AC.destination);
  sfxBus = AC.createGain(); sfxBus.gain.value = tune.volume; sfxBus.connect(master);
  musBus = AC.createGain(); musBus.gain.value = tune.music; musBus.connect(master);
  const len = AC.sampleRate * 1, nb = AC.createBuffer(1, len, AC.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; noiseBuf = nb;
}
let noiseBuf = null;
function setMute(m) { muted = m; lsSet('ucl_mute', m ? '1' : '0'); if (master) master.gain.value = m ? 0 : 1; }
function tone(f, t0, dur, type, vol, f2, bus) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(bus || sfxBus); o.start(t0); o.stop(t0 + dur + 0.05); }
function noise(t0, dur, vol, fType, f, f2, bus) { const s = AC.createBufferSource(); s.buffer = noiseBuf; const fl = AC.createBiquadFilter(); fl.type = fType; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur); const g = AC.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(fl); fl.connect(g); g.connect(bus || sfxBus); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05); }
const sfxLast = {};
function sfx(n) {
  if (!AC || muted) return; const t = AC.currentTime; if (sfxLast[n] && t - sfxLast[n] < 0.035) return; sfxLast[n] = t;
  switch (n) {
    case 'slash': noise(t, 0.16, 0.35, 'bandpass', 2400, 900); tone(520, t, 0.08, 'triangle', 0.05, 260); break;
    case 'heavy': noise(t, 0.25, 0.45, 'lowpass', 1800, 300); tone(160, t, 0.2, 'sine', 0.25, 60); break;
    case 'shoot': tone(880, t, 0.09, 'triangle', 0.08, 440); noise(t, 0.06, 0.12, 'highpass', 3000); break;
    case 'magic': tone(660, t, 0.18, 'sine', 0.1, 1320); tone(990, t + 0.03, 0.15, 'sine', 0.06, 1980); break;
    case 'hit': noise(t, 0.08, 0.3, 'lowpass', 1400, 400); tone(220, t, 0.07, 'square', 0.04, 110); break;
    case 'crit': noise(t, 0.12, 0.35, 'bandpass', 3200, 1200); tone(1200, t, 0.12, 'triangle', 0.08, 600); break;
    case 'die': noise(t, 0.3, 0.25, 'lowpass', 900, 120); tone(180, t, 0.25, 'sawtooth', 0.04, 70); break;
    case 'hurt': tone(300, t, 0.22, 'sawtooth', 0.12, 90); noise(t, 0.15, 0.3, 'lowpass', 1000); break;
    case 'dash': noise(t, 0.18, 0.25, 'bandpass', 900, 3000); break;
    case 'boom': noise(t, 0.6, 0.6, 'lowpass', 1200, 60); tone(90, t, 0.5, 'sine', 0.4, 30); break;
    case 'orb': tone(1300 + Math.random() * 300, t, 0.06, 'sine', 0.05); break;
    case 'coin': tone(1500, t, 0.07, 'square', 0.04); tone(2000, t + 0.06, 0.1, 'square', 0.04); break;
    case 'level': [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.3, 'triangle', 0.12)); break;
    case 'pick': tone(700, t, 0.1, 'triangle', 0.1, 1100); break;
    case 'potion': tone(400, t, 0.25, 'sine', 0.12, 900); tone(600, t + 0.1, 0.2, 'sine', 0.08, 1200); break;
    case 'ult': noise(t, 0.8, 0.5, 'bandpass', 400, 4000); [262, 330, 392, 523].forEach((f, i) => tone(f, t + i * 0.05, 0.6, 'sawtooth', 0.06)); break;
    case 'warn': tone(440, t, 0.15, 'square', 0.06); tone(440, t + 0.2, 0.15, 'square', 0.06); break;
    case 'boss': tone(110, t, 1.2, 'sawtooth', 0.15, 55); noise(t, 1, 0.3, 'lowpass', 400, 80); break;
    case 'win': [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, 0.5, 'triangle', 0.12)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.2, 0.5, 'sine', 0.12)); break;
    case 'click': tone(900, t, 0.04, 'square', 0.04); break;
    case 'block': tone(1800, t, 0.1, 'square', 0.05, 900); break;
  }
}
// música procedural: bordão + arpejo em tom menor, mais rápida no chefe
let musMode = null, musNext = 0, musStep = 0;
const SCALE = [0, 2, 3, 5, 7, 8, 10];
function setMusic(m) { musMode = m; }
function musicTick() {
  if (!AC || muted || !musMode) return; musBus.gain.value = tune.music; sfxBus.gain.value = tune.volume;
  const now = AC.currentTime; if (musNext < now) musNext = now + 0.05;
  const boss = musMode === 'boss', calm = musMode === 'title' || musMode === 'map', bpm = boss ? 150 : calm ? 84 : 118, st = 60 / bpm / 2;
  const root = musMode === 'map' ? 50 : boss ? 45 : 48; // MIDI
  const prog = [0, 5, 3, 4];
  while (musNext < now + 0.25) {
    const s = musStep, bar = Math.floor(s / 16) % 4, ch = prog[bar], f = m => 440 * Math.pow(2, (m - 69) / 12);
    if (s % 16 === 0) { tone(f(root - 12 + SCALE[ch % 7]), musNext, st * 15, 'sawtooth', 0.035, null, musBus); tone(f(root + SCALE[ch % 7]), musNext, st * 15, 'triangle', 0.03, null, musBus); }
    const arp = [0, 2, 4, 7, 4, 2, 0, 4][s % 8], deg = ch + (arp % 7), oct = Math.floor(deg / 7) * 12 + (arp >= 7 ? 12 : 0);
    if (!calm || s % 2 === 0) tone(f(root + 12 + SCALE[deg % 7] + oct), musNext, st * 1.6, calm ? 'sine' : 'triangle', calm ? 0.03 : 0.025, null, musBus);
    if (!calm) { if (s % 4 === 0) { tone(120, musNext, 0.12, 'sine', boss ? 0.22 : 0.15, 45, musBus); } if (s % 8 === 4) noise(musNext, 0.1, boss ? 0.16 : 0.1, 'highpass', 1800, null, musBus); if (boss && s % 2 === 1) noise(musNext, 0.03, 0.05, 'highpass', 6000, null, musBus); }
    musStep++; musNext += st;
  }
}
