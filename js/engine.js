// A Última Coroa — utilidades, entrada, áudio, geração de mapas e desenho
'use strict';

// ---------- Utilidades ----------
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const lerp = (a, b, t) => a + (b - a) * t;
function angDiff(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function shade(hex, amt) {
  let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const n = parseInt(c, 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = clamp(Math.round(r + amt), 0, 255); g = clamp(Math.round(g + amt), 0, 255); b = clamp(Math.round(b + amt), 0, 255);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function fmt(n) { return Math.round(n).toLocaleString('pt-BR'); }
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// Ruído de valor simples (para campos)
function makeNoise(seedW, seedH, scale) {
  const gw = Math.ceil(seedW / scale) + 2, gh = Math.ceil(seedH / scale) + 2;
  const g = []; for (let i = 0; i < gw * gh; i++) g.push(Math.random());
  return (x, y) => {
    const fx = x / scale, fy = y / scale, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
    return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
  };
}

// ---------- Entrada ----------
const Input = {
  down: {}, pressed: {}, released: {}, mouse: { x: 0, y: 0, down: false, right: false, moved: 0 },
  init(canvas) {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if ([' ', 'tab', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      if (!this.down[k]) this.pressed[k] = true;
      this.down[k] = true;
    });
    window.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); this.down[k] = false; this.released[k] = true; });
    window.addEventListener('blur', () => { this.down = {}; });
    canvas.addEventListener('mousemove', (e) => { const r = canvas.getBoundingClientRect(); this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top; this.mouse.moved = performance.now(); });
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) { this.pressed['mouse0'] = true; this.down['mouse0'] = true; }
      if (e.button === 2) { this.pressed['mouse2'] = true; this.down['mouse2'] = true; }
      Audio2.unlock();
    });
    window.addEventListener('mouseup', (e) => { if (e.button === 0) this.down['mouse0'] = false; if (e.button === 2) this.down['mouse2'] = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', () => Audio2.unlock(), { once: true });
  },
  endFrame() { this.pressed = {}; this.released = {}; },
  any(...keys) { return keys.some((k) => this.down[k]); },
  hit(...keys) { return keys.some((k) => this.pressed[k]); },
};

// ---------- Áudio (WebAudio sintetizado) ----------
const Audio2 = {
  ctx: null, vol: 0.35, muted: false,
  unlock() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } },
  tone(freq, dur, type, vol, slide) {
    if (!this.ctx || this.muted) return;
    try {
      const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
      g.gain.setValueAtTime((vol || 0.2) * this.vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* ignora */ }
  },
  noise(dur, vol, hp) {
    if (!this.ctx || this.muted) return;
    try {
      const t = this.ctx.currentTime, n = Math.floor(this.ctx.sampleRate * dur), buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
      f.type = 'highpass'; f.frequency.value = hp || 800; s.buffer = buf; g.gain.value = (vol || 0.2) * this.vol;
      s.connect(f); f.connect(g); g.connect(this.ctx.destination); s.start(t);
    } catch (e) { /* ignora */ }
  },
  sfx(name) {
    switch (name) {
      case 'swing': this.noise(0.08, 0.12, 2500); break;
      case 'hit': this.tone(180, 0.08, 'square', 0.18, 0.5); this.noise(0.05, 0.15, 1200); break;
      case 'crit': this.tone(520, 0.12, 'sawtooth', 0.15, 0.4); this.noise(0.08, 0.2, 900); break;
      case 'charge': this.tone(300, 0.25, 'sine', 0.12, 2.4); break;
      case 'art': this.tone(700, 0.15, 'triangle', 0.18, 1.6); this.noise(0.12, 0.15, 3000); break;
      case 'parry': this.tone(1200, 0.18, 'triangle', 0.25, 0.7); this.tone(1800, 0.12, 'sine', 0.15); break;
      case 'block': this.tone(400, 0.1, 'square', 0.15, 0.6); break;
      case 'hurt': this.tone(140, 0.18, 'sawtooth', 0.2, 0.5); break;
      case 'shatter': for (let i = 0; i < 5; i++) setTimeout(() => this.tone(rand(900, 2000), 0.12, 'triangle', 0.08, 0.5), i * 35); break;
      case 'level': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'triangle', 0.18), i * 90)); break;
      case 'coin': this.tone(990, 0.06, 'square', 0.1); setTimeout(() => this.tone(1320, 0.1, 'square', 0.1), 60); break;
      case 'ui': this.tone(660, 0.05, 'sine', 0.12); break;
      case 'switch': this.tone(440, 0.1, 'square', 0.15, 2); setTimeout(() => this.tone(880, 0.12, 'square', 0.12), 80); break;
      case 'roll': this.noise(0.12, 0.08, 400); break;
      case 'boss': this.tone(80, 0.8, 'sawtooth', 0.25, 0.6); break;
      case 'fail': this.tone(220, 0.25, 'sawtooth', 0.15, 0.5); break;
      case 'warn': this.tone(300, 0.12, 'square', 0.1); break;
      case 'gate': [392, 523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, 'sine', 0.14), i * 110)); break;
    }
  },
};

// ---------- Mapas ----------
// Códigos de tile
const T = { G: 0, G2: 1, PATH: 2, TREE: 3, WATER: 4, COBBLE: 5, BWALL: 6, DFLOOR: 7, DWALL: 8, AFLOOR: 9, FLOWER: 10, ROCK: 11, LAVA: 12 };
const BLOCKING = new Set([T.TREE, T.WATER, T.BWALL, T.DWALL, T.ROCK, T.LAVA]);

function newMap(w, h, fill) { return { w, h, t: new Uint8Array(w * h).fill(fill), feats: [], spawns: [], npcs: [], buildings: [] }; }
function mget(m, x, y) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return T.DWALL; return m.t[y * m.w + x]; }
function mset(m, x, y, v) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return; m.t[y * m.w + x] = v; }
function blockedAt(m, px, py) { return BLOCKING.has(mget(m, Math.floor(px / TILE), Math.floor(py / TILE))); }
function rectFill(m, x0, y0, w, h, v) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) mset(m, x, y, v); }

// Cidade: praça com portal, construções e saída leste
function genTown(floor) {
  const W = 46, H = 32, m = newMap(W, H, T.COBBLE);
  m.kind = 'town'; m.floor = floor; m.safe = true;
  for (let x = 0; x < W; x++) { mset(m, x, 0, T.BWALL); mset(m, x, H - 1, T.BWALL); }
  for (let y = 0; y < H; y++) { mset(m, 0, y, T.BWALL); mset(m, W - 1, y, T.BWALL); }
  // saída leste
  for (let y = 14; y <= 17; y++) mset(m, W - 1, y, T.PATH);
  for (let x = 30; x < W; x++) for (let y = 14; y <= 17; y++) mset(m, x, y, T.PATH);
  const B = (name, x, y, w, h, npc) => { rectFill(m, x, y, w, h, T.BWALL); m.buildings.push({ name, x, y, w, h }); if (npc) m.npcs.push(Object.assign({ x: (x + w / 2) * TILE, y: (y + h) * TILE + 18 }, npc)); };
  B('Estalagem', 3, 3, 8, 6, { id: 'inn', name: 'Dona Ilse', role: 'Estalajadeira', color: '#d08a6a' });
  B('Ferraria', 35, 3, 8, 6, { id: 'smith', name: 'Nina', role: 'Ferreira', color: '#e06a4a' });
  B('Loja', 3, 22, 8, 6, { id: 'shop', name: floor === 1 ? 'Hans' : 'Bóris', role: 'Mercador', color: '#8a6a3a' });
  B('Corretor', 14, 3, 5, 4, floor >= 2 ? { id: 'info', name: 'Pardal', role: 'Corretor de Informações', color: '#6a6a7a' } : null);
  // quadro de missões e Iara perto da praça
  m.npcs.push({ id: 'board', name: 'Quadro do Arbítrio', role: 'Missões', color: '#7ad0ff', x: 17 * TILE, y: 13 * TILE, object: 'board' });
  m.npcs.push({ id: 'iara', name: 'Iara', role: 'Ordem da Aurora', color: '#f0f0ff', x: 26 * TILE, y: 19 * TILE, weapon: 'florete' });
  if (floor === 1) m.npcs.push({ id: 'monument', name: 'Monumento dos Caídos', role: 'Memorial', color: '#a0a0b0', x: 23 * TILE, y: 4 * TILE, object: 'monument' });
  if (floor >= 2) { B('Arena', 34, 22, 9, 3, null); m.npcs.push({ id: 'duel', name: 'Rurik', role: 'Duelista', color: '#c04a4a', x: 38.5 * TILE, y: 26.6 * TILE, weapon: 'katana' }); }
  if (FLOORS[floor].hermit) m.npcs.push({ id: 'hermit', name: 'Kael', role: 'Ermitão', color: '#8aa07a', x: 8 * TILE, y: 15 * TILE });
  // portal no centro
  m.gate = { x: 23 * TILE, y: 15 * TILE };
  m.feats.push({ type: 'gate', x: m.gate.x, y: m.gate.y });
  // canteiros
  for (const [x, y] of [[20, 11], [27, 11], [20, 19], [27, 19]]) { mset(m, x, y, T.FLOWER); mset(m, x + 1, y, T.FLOWER); }
  m.exits = [{ x: (W - 1) * TILE, y: 14 * TILE, w: TILE, h: 4 * TILE, to: 'field', label: 'Campos' }];
  m.start = { x: 23 * TILE, y: 18 * TILE };
  m.fromField = { x: (W - 3) * TILE, y: 15.5 * TILE };
  return m;
}

// Campo aberto com ruído, caminho até o Labirinto
function genField(floor) {
  const W = 100, H = 66, m = newMap(W, H, T.G);
  m.kind = 'field'; m.floor = floor;
  const n1 = makeNoise(W, H, 7), n2 = makeNoise(W, H, 11), n3 = makeNoise(W, H, 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = n1(x, y), b = n2(x, y), c = n3(x, y);
    let v = c > 0.6 ? T.G2 : T.G;
    if (a > 0.66) v = T.TREE; else if (b < 0.2) v = floor === 8 ? T.LAVA : T.WATER; else if (c > 0.93) v = T.ROCK; else if (c < 0.07) v = T.FLOWER;
    if (x === 0 || y === 0 || x === W - 1 || y === H - 1) v = T.TREE;
    mset(m, x, y, v);
  }
  // caminho do oeste ao leste
  let y = Math.floor(H / 2), endY = randi(10, H - 10);
  const path = [];
  for (let x = 1; x < W - 2; x++) {
    if (Math.random() < 0.35) y += Math.sign(endY - y + rand(-12, 12));
    y = clamp(y, 4, H - 5); path.push([x, y]);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) { const tt = mget(m, x + dx, y + dy); if (BLOCKING.has(tt) || Math.abs(dy) < 2) mset(m, x + dx, y + dy, Math.abs(dy) <= 1 ? T.PATH : T.G); }
  }
  // clareiras para monstros
  const clearings = [];
  for (let i = 0; i < 14; i++) {
    const cx = randi(12, W - 12), cy = randi(6, H - 7), r = randi(3, 5);
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) { const tt = mget(m, cx + xx, cy + yy); if (tt !== T.PATH && cx + xx > 0 && cy + yy > 0 && cx + xx < W - 1 && cy + yy < H - 1) mset(m, cx + xx, cy + yy, T.G); }
    clearings.push({ x: cx, y: cy });
  }
  // conectar clareiras ao caminho (picadas)
  for (const c of clearings) {
    const p = path.reduce((best, q) => (Math.abs(q[0] - c.x) < Math.abs(best[0] - c.x) ? q : best), path[0]);
    let x = c.x, yy = c.y;
    while (yy !== p[1]) { yy += Math.sign(p[1] - yy); if (BLOCKING.has(mget(m, x, yy))) mset(m, x, yy, T.G); if (BLOCKING.has(mget(m, x + 1, yy))) mset(m, x + 1, yy, T.G); }
  }
  m.spawns = clearings.map((c) => ({ x: c.x * TILE + 16, y: c.y * TILE + 16 }));
  // pontos de coleta
  for (let i = 0; i < 16; i++) {
    for (let tries = 0; tries < 30; tries++) {
      const x = randi(8, W - 8), yy = randi(3, H - 4);
      if (!BLOCKING.has(mget(m, x, yy)) && mget(m, x, yy) !== T.PATH) { m.feats.push({ type: 'node', kind: Math.random() < 0.55 ? 'ore' : 'herb', x: x * TILE + 16, y: yy * TILE + 16, cd: 0 }); break; }
    }
  }
  const sy = path[0][1], ey = path[path.length - 1][1];
  m.start = { x: 2.5 * TILE, y: sy * TILE + 16 };
  m.exits = [
    { x: 0, y: (sy - 2) * TILE, w: TILE, h: 5 * TILE, to: 'town', label: FLOORS[floor].town },
    { x: (W - 3) * TILE, y: (ey - 1) * TILE, w: 2 * TILE, h: 3 * TILE, to: 'dungeon', label: 'Labirinto' },
  ];
  rectFill(m, W - 3, ey - 1, 2, 3, T.PATH);
  m.feats.push({ type: 'cave', x: (W - 2) * TILE, y: ey * TILE + 16 });
  m.fromDungeon = { x: (W - 5) * TILE, y: ey * TILE + 16 };
  return m;
}

// Labirinto: salas conectadas, baús, armadilhas e a porta do chefe
function genDungeon(floor) {
  const W = 70, H = 56, m = newMap(W, H, T.DWALL);
  m.kind = 'dungeon'; m.floor = floor;
  const rooms = [];
  for (let tries = 0; tries < 400 && rooms.length < 14; tries++) {
    const w = randi(6, 11), h = randi(5, 9), x = randi(2, W - w - 3), y = randi(2, H - h - 3);
    if (rooms.some((r) => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
    rooms.push({ x, y, w, h, cx: Math.floor(x + w / 2), cy: Math.floor(y + h / 2) });
  }
  rooms.sort((a, b) => a.cx - b.cx);
  for (const r of rooms) rectFill(m, r.x, r.y, r.w, r.h, T.DFLOOR);
  const corridor = (a, b) => {
    let x = a.cx, y = a.cy;
    const horizFirst = Math.random() < 0.5;
    const stepX = () => { while (x !== b.cx) { x += Math.sign(b.cx - x); mset(m, x, y, T.DFLOOR); mset(m, x, y + 1, T.DFLOOR); } };
    const stepY = () => { while (y !== b.cy) { y += Math.sign(b.cy - y); mset(m, x, y, T.DFLOOR); mset(m, x + 1, y, T.DFLOOR); } };
    if (horizFirst) { stepX(); stepY(); } else { stepY(); stepX(); }
  };
  for (let i = 1; i < rooms.length; i++) corridor(rooms[i - 1], rooms[i]);
  for (let i = 0; i < 3; i++) { const a = pick(rooms), b = pick(rooms); if (a !== b) corridor(a, b); }
  const start = rooms[0], boss = rooms[rooms.length - 1];
  m.rooms = rooms;
  m.start = { x: start.cx * TILE + 16, y: start.cy * TILE + 16 };
  m.exits = [{ x: (start.cx - 1) * TILE, y: (start.cy - 1) * TILE, w: 2 * TILE, h: 2 * TILE, to: 'field', label: 'Saída' }];
  m.feats.push({ type: 'stairsUp', x: start.cx * TILE, y: start.cy * TILE });
  m.start = { x: (start.cx + 2) * TILE + 16, y: start.cy * TILE + 16 };
  m.bossDoor = { x: boss.cx * TILE + 16, y: boss.y * TILE + 20 };
  m.feats.push({ type: 'bossdoor', x: m.bossDoor.x, y: m.bossDoor.y });
  // baús
  const mid = rooms.slice(1, -1);
  for (let i = 0; i < 7 && mid.length; i++) {
    const r = pick(mid), x = randi(r.x + 1, r.x + r.w - 2), y = randi(r.y + 1, r.y + r.h - 2);
    m.feats.push({ type: 'chest', x: x * TILE + 16, y: y * TILE + 16, locked: Math.random() < 0.35, hidden: Math.random() < 0.25, open: false });
  }
  // armadilhas (escondidas)
  for (let i = 0; i < 14; i++) {
    for (let tries = 0; tries < 40; tries++) {
      const x = randi(2, W - 3), y = randi(2, H - 3);
      if (mget(m, x, y) === T.DFLOOR && Math.abs(x - start.cx) + Math.abs(y - start.cy) > 6) { m.feats.push({ type: 'trap', x: x * TILE + 16, y: y * TILE + 16, revealed: false, armed: true }); break; }
    }
  }
  m.spawns = mid.map((r) => ({ x: r.cx * TILE + 16, y: r.cy * TILE + 16, w: r.w, h: r.h }));
  m.fromBoss = { x: m.bossDoor.x, y: m.bossDoor.y + 50 };
  return m;
}

// Arena do chefe
function genArena(floor) {
  const W = 32, H = 26, m = newMap(W, H, T.DWALL);
  m.kind = 'arena'; m.floor = floor;
  const cx = W / 2, cy = H / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - cx) / (W / 2 - 1.5), dy = (y + 0.5 - cy) / (H / 2 - 1.5);
    if (dx * dx + dy * dy < 1) mset(m, x, y, T.AFLOOR);
  }
  m.start = { x: cx * TILE, y: (H - 5) * TILE };
  m.bossStart = { x: cx * TILE, y: 7 * TILE };
  m.center = { x: cx * TILE, y: cy * TILE };
  m.radius = (Math.min(W, H) / 2 - 2) * TILE;
  m.exits = [];
  return m;
}

// ---------- Pré-renderização do mapa ----------
function renderMap(m, theme) {
  const c = document.createElement('canvas'); c.width = m.w * TILE; c.height = m.h * TILE;
  const g = c.getContext('2d');
  const th = theme;
  const tileColor = (t) => ({ [T.G]: th.ground, [T.G2]: th.ground2, [T.PATH]: th.path, [T.TREE]: th.ground, [T.WATER]: th.water, [T.COBBLE]: th.town, [T.BWALL]: th.wall, [T.DFLOOR]: th.dfloor, [T.DWALL]: th.dwall, [T.AFLOOR]: th.dfloor, [T.FLOWER]: th.ground, [T.ROCK]: th.ground, [T.LAVA]: '#d84a1a' }[t]);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const t = mget(m, x, y), px = x * TILE, py = y * TILE;
    g.fillStyle = tileColor(t); g.fillRect(px, py, TILE, TILE);
    const v = ((x * 73856093) ^ (y * 19349663)) & 255;
    if (t === T.G || t === T.G2 || t === T.FLOWER) {
      g.fillStyle = shade(th.ground, (v % 2 ? 8 : -8)); for (let i = 0; i < 3; i++) g.fillRect(px + ((v * (i + 3)) % 28), py + ((v * (i + 7)) % 28), 2, 4);
    }
    if (t === T.COBBLE) { g.strokeStyle = shade(th.town, -18); g.lineWidth = 1; g.strokeRect(px + 0.5 + (y % 2) * 8, py + 0.5, 16, 16); g.strokeRect(px + 16.5 - (y % 2) * 8, py + 16.5, 16, 15); }
    if (t === T.PATH) { g.fillStyle = shade(th.path, -12); g.fillRect(px + (v % 24), py + ((v >> 3) % 24), 4, 3); }
    if (t === T.DFLOOR || t === T.AFLOOR) { g.strokeStyle = shade(th.dfloor, -14); g.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1); if (v % 7 === 0) { g.fillStyle = shade(th.dfloor, 10); g.fillRect(px + 6, py + 8, 8, 3); } }
    if (t === T.WATER) { g.fillStyle = shade(th.water, 22); g.fillRect(px + (v % 20), py + ((v >> 2) % 26), 10, 2); }
    if (t === T.LAVA) { g.fillStyle = '#ffb040'; g.fillRect(px + (v % 20), py + ((v >> 2) % 26), 9, 3); }
    if (t === T.DWALL) {
      const below = mget(m, x, y + 1);
      if (below !== T.DWALL) { g.fillStyle = shade(th.dwall, 26); g.fillRect(px, py + 18, TILE, 14); g.fillStyle = shade(th.dwall, 40); g.fillRect(px, py + 18, TILE, 3); }
    }
  }
  // decoração por cima (árvores, pedras, flores)
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const t = mget(m, x, y), px = x * TILE + 16, py = y * TILE + 16, v = ((x * 92837111) ^ (y * 689287499)) & 255;
    if (t === T.TREE) {
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(px + 3, py + 10, 15, 7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = shade(th.block, -20); g.fillRect(px - 3, py, 6, 12);
      g.fillStyle = th.block; g.beginPath(); g.arc(px, py - 4, 15 + (v % 4), 0, Math.PI * 2); g.fill();
      g.fillStyle = th.block2; g.beginPath(); g.arc(px - 4, py - 9, 8 + (v % 3), 0, Math.PI * 2); g.fill();
    } else if (t === T.ROCK) {
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(px + 2, py + 9, 13, 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8a8a90'; g.beginPath(); g.ellipse(px, py + 2, 13, 11, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b0b0b8'; g.beginPath(); g.ellipse(px - 3, py - 2, 6, 4, 0, 0, Math.PI * 2); g.fill();
    } else if (t === T.FLOWER) {
      const cols = ['#ffe36a', '#ff8ab0', '#ffffff', '#b08aff'];
      for (let i = 0; i < 4; i++) { g.fillStyle = cols[(v + i) % 4]; g.beginPath(); g.arc(px - 10 + ((v * (i + 1)) % 20), py - 10 + ((v * (i + 5)) % 20), 2.5, 0, Math.PI * 2); g.fill(); }
    }
  }
  // telhados das construções
  for (const b of m.buildings) {
    const x = b.x * TILE, y = b.y * TILE, w = b.w * TILE, hh = b.h * TILE;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 6, y + 8, w, hh);
    g.fillStyle = shade(th.wall, 10); g.fillRect(x, y + hh * 0.45, w, hh * 0.55);
    g.fillStyle = shade(th.wall, -10); for (let i = 0; i < b.w; i++) g.fillRect(x + i * TILE + 10, y + hh * 0.62, 12, 14);
    const roof = b.name === 'Arena' ? '#7a3a3a' : b.name === 'Ferraria' ? '#5a4a4a' : b.name === 'Estalagem' ? '#a04a3a' : '#3a5a8a';
    g.fillStyle = roof; g.beginPath(); g.moveTo(x - 6, y + hh * 0.5); g.lineTo(x + w / 2, y - 4); g.lineTo(x + w + 6, y + hh * 0.5); g.closePath(); g.fill();
    g.fillStyle = shade(roof, 25); g.beginPath(); g.moveTo(x - 6, y + hh * 0.5); g.lineTo(x + w / 2, y - 4); g.lineTo(x + w / 2, y + hh * 0.5); g.closePath(); g.fill();
    g.fillStyle = '#3a2a1a'; g.fillRect(x + w / 2 - 10, y + hh - 22, 20, 22);
    g.fillStyle = '#f3e6c8'; g.font = 'bold 12px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.fillText(b.name, x + w / 2, y + hh * 0.5 + 16);
  }
  return c;
}

// ---------- Desenho de criaturas ----------
function drawShadow(g, x, y, r) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, y + r * 0.8, r * 1.1, r * 0.45, 0, 0, Math.PI * 2); g.fill(); }

function drawHuman(g, x, y, r, color, facing, opts) {
  opts = opts || {};
  drawShadow(g, x, y, r);
  const bob = opts.bob || 0;
  // capa/corpo
  g.fillStyle = shade(color, -30); g.beginPath(); g.ellipse(x, y + 3 + bob, r * 0.95, r * 1.05, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = color; g.beginPath(); g.ellipse(x, y + 1 + bob, r * 0.8, r * 0.9, 0, 0, Math.PI * 2); g.fill();
  // cabeça
  g.fillStyle = opts.skin || '#f1c9a5'; g.beginPath(); g.arc(x + Math.cos(facing) * 2, y - r * 0.75 + bob, r * 0.55, 0, Math.PI * 2); g.fill();
  g.fillStyle = opts.hair || '#2a2228'; g.beginPath(); g.arc(x - Math.cos(facing) * 1.5, y - r * 0.9 + bob, r * 0.52, Math.PI, Math.PI * 2); g.fill();
}

function drawWeapon(g, x, y, ang, type, len, glow) {
  g.save(); g.translate(x, y); g.rotate(ang);
  if (glow) { g.shadowColor = glow; g.shadowBlur = 18; }
  const L = len;
  switch (type) {
    case 'machado': g.fillStyle = '#6a4a2a'; g.fillRect(4, -2, L, 4); g.fillStyle = glow || '#c8ccd4'; g.beginPath(); g.moveTo(L - 6, -2); g.quadraticCurveTo(L + 10, -16, L + 6, 0); g.quadraticCurveTo(L + 10, 16, L - 6, 2); g.fill(); break;
    case 'lanca': g.fillStyle = '#7a5a3a'; g.fillRect(-6, -1.5, L + 6, 3); g.fillStyle = glow || '#d8dce4'; g.beginPath(); g.moveTo(L, -5); g.lineTo(L + 14, 0); g.lineTo(L, 5); g.fill(); break;
    case 'maca': g.fillStyle = '#6a5a4a'; g.fillRect(4, -2, L - 6, 4); g.fillStyle = glow || '#a8acb4'; g.beginPath(); g.arc(L, 0, 7, 0, Math.PI * 2); g.fill(); break;
    case 'punhos': g.fillStyle = glow || '#c8a070'; g.beginPath(); g.arc(10, 0, 5, 0, Math.PI * 2); g.fill(); break;
    case 'adaga': g.fillStyle = '#4a3a2a'; g.fillRect(4, -2, 6, 4); g.fillStyle = glow || '#e0e4ec'; g.beginPath(); g.moveTo(10, -3); g.lineTo(L, 0); g.lineTo(10, 3); g.fill(); break;
    case 'florete': g.fillStyle = '#d0b060'; g.fillRect(6, -4, 3, 8); g.fillStyle = glow || '#e8ecf4'; g.fillRect(9, -1, L, 2); break;
    case 'katana': g.fillStyle = '#2a2a3a'; g.fillRect(4, -2, 9, 4); g.fillStyle = glow || '#eef0f6'; g.beginPath(); g.moveTo(13, -2); g.quadraticCurveTo(L * 0.7, -5, L + 4, -3); g.lineTo(13, 2); g.fill(); break;
    default: g.fillStyle = '#4a3a2a'; g.fillRect(4, -2, 8, 4); g.fillStyle = '#c0a050'; g.fillRect(11, -6, 3, 12); g.fillStyle = glow || '#e4e8f0'; g.beginPath(); g.moveTo(14, -3); g.lineTo(L, -2); g.lineTo(L + 5, 0); g.lineTo(L, 2); g.lineTo(14, 3); g.fill();
  }
  g.restore();
}

function drawCreature(g, e, t) {
  const x = e.x, y = e.y, r = e.r, c = e.color, f = e.facing || 0;
  const flash = e.hitFlash > 0;
  const body = flash ? '#ffffff' : c, dark = flash ? '#ffffff' : shade(c, -40), light = flash ? '#fff' : shade(c, 35);
  const wob = Math.sin(t * 8 + e.uid) * 1.5;
  if (e.shape !== 'wasp' && e.shape !== 'ghost') drawShadow(g, x, y, r);
  g.save();
  if (e.shape === 'ghost') g.globalAlpha = 0.65 + Math.sin(t * 3) * 0.15;
  switch (e.shape) {
    case 'boar': case 'frog': case 'crab': case 'beetle': {
      g.fillStyle = dark; g.beginPath(); g.ellipse(x, y + 2, r * 1.2, r * 0.9, f, 0, Math.PI * 2); g.fill();
      g.fillStyle = body; g.beginPath(); g.ellipse(x, y, r * 1.1, r * 0.8, f, 0, Math.PI * 2); g.fill();
      const hx = x + Math.cos(f) * r, hy = y + Math.sin(f) * r;
      g.fillStyle = light; g.beginPath(); g.arc(hx, hy, r * 0.55, 0, Math.PI * 2); g.fill();
      if (e.shape === 'boar') { g.strokeStyle = '#fff6e0'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx + Math.cos(f + 1) * 5, hy + Math.sin(f + 1) * 5); g.lineTo(hx + Math.cos(f + 0.4) * 14, hy + Math.sin(f + 0.4) * 14); g.moveTo(hx + Math.cos(f - 1) * 5, hy + Math.sin(f - 1) * 5); g.lineTo(hx + Math.cos(f - 0.4) * 14, hy + Math.sin(f - 0.4) * 14); g.stroke(); }
      if (e.shape === 'crab') { g.fillStyle = body; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + Math.cos(f + s * 0.9) * r * 1.4, y + Math.sin(f + s * 0.9) * r * 1.4, r * 0.45, 0, Math.PI * 2); g.fill(); } }
      if (e.shape === 'beetle') { g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.moveTo(x - Math.cos(f) * r, y - Math.sin(f) * r); g.lineTo(x + Math.cos(f) * r * 0.6, y + Math.sin(f) * r * 0.6); g.stroke(); }
      g.fillStyle = '#ff3030'; g.beginPath(); g.arc(hx + Math.cos(f + 0.6) * 4, hy + Math.sin(f + 0.6) * 4, 2, 0, Math.PI * 2); g.arc(hx + Math.cos(f - 0.6) * 4, hy + Math.sin(f - 0.6) * 4, 2, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'wolf': {
      g.fillStyle = dark; g.beginPath(); g.ellipse(x - Math.cos(f) * r * 0.9, y - Math.sin(f) * r * 0.9, r * 0.5, r * 0.25, f + wob * 0.1, 0, Math.PI * 2); g.fill();
      g.fillStyle = body; g.beginPath(); g.ellipse(x, y, r * 1.3, r * 0.7, f, 0, Math.PI * 2); g.fill();
      const hx = x + Math.cos(f) * r * 1.1, hy = y + Math.sin(f) * r * 1.1;
      g.fillStyle = light; g.beginPath(); g.arc(hx, hy, r * 0.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = dark; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + Math.cos(f + s * 1.2) * 6, hy + Math.sin(f + s * 1.2) * 6); g.lineTo(hx + Math.cos(f + s * 0.9) * 13, hy + Math.sin(f + s * 0.9) * 13); g.lineTo(hx + Math.cos(f + s * 0.4) * 5, hy + Math.sin(f + s * 0.4) * 5); g.fill(); }
      g.fillStyle = '#ffd040'; g.beginPath(); g.arc(hx + Math.cos(f + 0.5) * 5, hy + Math.sin(f + 0.5) * 5, 1.8, 0, Math.PI * 2); g.arc(hx + Math.cos(f - 0.5) * 5, hy + Math.sin(f - 0.5) * 5, 1.8, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'wasp': {
      const hy = y - 10 + wob * 2;
      drawShadow(g, x, y + 4, r * 0.7);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - 6, hy - 6, 8, 4, -0.6 + Math.sin(t * 40) * 0.4, 0, Math.PI * 2); g.ellipse(x + 6, hy - 6, 8, 4, 0.6 - Math.sin(t * 40) * 0.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = body; g.beginPath(); g.ellipse(x, hy, r * 0.9, r * 0.7, f, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#2a2020'; g.lineWidth = 2.5; for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(x - Math.cos(f) * i * 4, hy - Math.sin(f) * i * 4, r * 0.65, f + 1.2, f + 1.9); g.stroke(); }
      break;
    }
    case 'plant': {
      g.fillStyle = '#3a6a2a'; for (let i = 0; i < 5; i++) { const a = i * 1.256 + t * 0.3; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.6, r * 0.6, r * 0.25, a, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = body; g.beginPath(); g.arc(x, y - r * 0.3, r * 0.75, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2a0a0a'; g.beginPath(); g.ellipse(x + Math.cos(f) * r * 0.4, y - r * 0.3 + Math.sin(f) * r * 0.3, r * 0.35, r * 0.25, f, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'spider': {
      g.strokeStyle = dark; g.lineWidth = 2;
      for (let i = 0; i < 8; i++) { const a = f + (i < 4 ? -1 : 1) * (0.6 + (i % 4) * 0.45); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6 + Math.sin(t * 12 + i) * 2); g.stroke(); }
      g.fillStyle = body; g.beginPath(); g.arc(x - Math.cos(f) * r * 0.5, y - Math.sin(f) * r * 0.5, r * 0.85, 0, Math.PI * 2); g.fill();
      g.fillStyle = light; g.beginPath(); g.arc(x + Math.cos(f) * r * 0.4, y + Math.sin(f) * r * 0.4, r * 0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff4040'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + Math.cos(f) * r * 0.7 + Math.cos(f + 1.57) * (i - 1.5) * 3, y + Math.sin(f) * r * 0.7 + Math.sin(f + 1.57) * (i - 1.5) * 3, 1.3, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'treant': case 'golem': case 'mummy': case 'knight': case 'human': {
      const isG = e.shape === 'golem', isT = e.shape === 'treant';
      g.fillStyle = dark; g.beginPath(); g.ellipse(x, y + 2, r, r * 1.05, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = body; g.beginPath(); g.ellipse(x, y, r * 0.9, r, 0, 0, Math.PI * 2); g.fill();
      if (isT) { g.fillStyle = shade(c, 20); for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * 0.6; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.9, y - r * 0.6 + Math.sin(a) * r * 0.5, r * 0.45, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#3a8a3a'; g.beginPath(); g.arc(x, y - r * 1.1, r * 0.7, 0, Math.PI * 2); g.fill(); }
      if (isG) { g.fillStyle = light; g.fillRect(x - r * 0.5, y - r * 0.4, r, r * 0.3); g.fillStyle = dark; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 1.05, y + 2, r * 0.45, 0, Math.PI * 2); g.fill(); } }
      if (e.shape === 'mummy') { g.strokeStyle = shade(c, -25); g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x - r * 0.8, y + i * 4); g.lineTo(x + r * 0.8, y + i * 4 + 2); g.stroke(); } }
      if (e.shape === 'knight' || e.shape === 'human') { g.fillStyle = e.shape === 'human' ? '#e8c0a0' : light; g.beginPath(); g.arc(x, y - r * 0.8, r * 0.5, 0, Math.PI * 2); g.fill(); if (e.shape === 'knight') { g.fillStyle = '#1a1a1a'; g.fillRect(x - r * 0.35, y - r * 0.85, r * 0.7, 3); } }
      const eyeY = y - r * (e.shape === 'knight' || e.shape === 'human' ? 0.8 : 0.3);
      if (e.shape !== 'human') { g.fillStyle = isG ? '#ffcf40' : '#ff3a3a'; g.beginPath(); g.arc(x - 4 + Math.cos(f) * 3, eyeY, 2, 0, Math.PI * 2); g.arc(x + 4 + Math.cos(f) * 3, eyeY, 2, 0, Math.PI * 2); g.fill(); }
      if (e.shape === 'knight' || e.shape === 'human') drawWeapon(g, x + Math.cos(f) * r * 0.6, y + Math.sin(f) * r * 0.6, f + (e.swing || 0), e.weapon || 'espada', r * 1.6, e.glow);
      break;
    }
    case 'serpent': case 'dragon': {
      g.fillStyle = dark;
      for (let i = 4; i >= 1; i--) { const sx = x - Math.cos(f) * i * r * 0.55 + Math.sin(t * 5 + i) * 3, sy = y - Math.sin(f) * i * r * 0.55 + Math.cos(t * 5 + i) * 3; g.beginPath(); g.arc(sx, sy, r * (0.75 - i * 0.1), 0, Math.PI * 2); g.fill(); }
      if (e.shape === 'dragon') { g.fillStyle = 'rgba(220,240,255,.6)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(f + s * 1.9) * r * 2.2, y + Math.sin(f + s * 1.9) * r * 2.2 + Math.sin(t * 6) * 4); g.lineTo(x + Math.cos(f + s * 2.6) * r * 1.6, y + Math.sin(f + s * 2.6) * r * 1.6); g.fill(); } }
      g.fillStyle = body; g.beginPath(); g.arc(x, y, r * 0.85, 0, Math.PI * 2); g.fill();
      const hx = x + Math.cos(f) * r * 0.8, hy = y + Math.sin(f) * r * 0.8;
      g.fillStyle = light; g.beginPath(); g.ellipse(hx, hy, r * 0.6, r * 0.42, f, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffe04a'; g.beginPath(); g.arc(hx + Math.cos(f + 0.7) * 6, hy + Math.sin(f + 0.7) * 6, 2.5, 0, Math.PI * 2); g.arc(hx + Math.cos(f - 0.7) * 6, hy + Math.sin(f - 0.7) * 6, 2.5, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'ghost': {
      g.fillStyle = body; g.beginPath(); g.arc(x, y - 6, r, Math.PI, 0); g.lineTo(x + r, y + r * 0.8);
      for (let i = 0; i < 4; i++) g.lineTo(x + r - (i + 0.5) * r / 2, y + r * (0.5 + ((i % 2) ? 0.3 : 0)) + Math.sin(t * 6 + i) * 2);
      g.lineTo(x - r, y + r * 0.8); g.closePath(); g.fill();
      g.fillStyle = '#1a1a3a'; g.beginPath(); g.arc(x - 4, y - 7, 2.5, 0, Math.PI * 2); g.arc(x + 4, y - 7, 2.5, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'cube': {
      g.translate(x, y - 6 + Math.sin(t * 2) * 4); g.rotate(t * 0.8);
      const s = r * 1.1; g.fillStyle = dark; g.fillRect(-s, -s, s * 2, s * 2); g.fillStyle = body; g.fillRect(-s * 0.85, -s * 0.85, s * 1.7, s * 1.7);
      g.fillStyle = light; g.fillRect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8);
      g.fillStyle = `hsl(${(t * 90) % 360},80%,70%)`; g.fillRect(-s * 0.15, -s * 0.15, s * 0.3, s * 0.3);
      break;
    }
    case 'queen': case 'king': {
      g.fillStyle = dark; g.beginPath(); g.moveTo(x - r * 1.2, y + r); g.lineTo(x, y - r * 0.6); g.lineTo(x + r * 1.2, y + r); g.closePath(); g.fill();
      g.fillStyle = body; g.beginPath(); g.ellipse(x, y, r * 0.75, r * 0.95, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = e.shape === 'king' ? '#1a1828' : '#ffd8e8'; g.beginPath(); g.arc(x, y - r * 0.85, r * 0.45, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffd84a'; g.beginPath(); const cy = y - r * 1.25; g.moveTo(x - r * 0.45, cy + 6); for (let i = 0; i < 5; i++) { g.lineTo(x - r * 0.45 + i * r * 0.225, cy - (i % 2 ? 0 : 9)); } g.lineTo(x + r * 0.45, cy + 6); g.closePath(); g.fill();
      if (e.shape === 'king') { g.fillStyle = '#e8e0ff'; g.beginPath(); g.arc(x - 5, y - r * 0.85, 2.5, 0, Math.PI * 2); g.arc(x + 5, y - r * 0.85, 2.5, 0, Math.PI * 2); g.fill(); drawWeapon(g, x + Math.cos(f) * r * 0.7, y + Math.sin(f) * r * 0.7, f + (e.swing || 0), 'espada', r * 1.8, e.glow || '#ffe9a0'); }
      break;
    }
    default: { g.fillStyle = body; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
}
