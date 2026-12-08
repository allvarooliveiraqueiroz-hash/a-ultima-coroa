// PROTOTYPE - NOT FOR PRODUCTION
// Missões: geradores de mapas (campo, cidade, castelo, caverna, arena) e objetivos.
function mapSpot(m) { for (let k = 0; k < 200; k++) { const x = 3 + Math.floor(rng() * (m.w - 6)), y = 3 + Math.floor(rng() * (m.h - 6)); if (!m.blk[y * m.w + x] && !SOLIDT[m.get(x, y)]) return { x: x * TS + 8, y: y * TS + 8 }; } return null; }
function themeOf(rgn) { return REGION_BIOME[rgn] || REGION_BIOME[1]; }
function scatter(m, R, types, n, avoid) { for (let k = 0; k < n; k++) { const x = 2 + Math.floor(R() * (m.w - 4)), y = 2 + Math.floor(R() * (m.h - 4)); if (m.blk[y * m.w + x] || SOLIDT[m.get(x, y)] || (avoid && avoid(x, y))) continue; const tp = pick2(R, types); addObj(m, tp, x, y, { solid: tp !== 'bush' && tp !== 'bones' && DECOR_T[tp] == null ? 1 : 0, v: Math.floor(R() * 3), decal: tp === 'bones' ? 1 : 0 }); } }
// decoração de chão por região: capim alto, flores, samambaias, cogumelos, troncos
function decorKinds(rgn) { return rgn === 5 ? ['fern', 'grass', 'mush', 'flowers', 'stump'] : rgn === 6 ? ['stump', 'log', 'grass'] : rgn === 4 ? ['fern', 'fern', 'grass', 'mush', 'flowers', 'log', 'stump'] : rgn === 1 ? ['grass', 'grass', 'flowers', 'flowers', 'mush', 'stump'] : rgn === 3 ? ['grass', 'grass', 'flowers', 'stump'] : rgn === 0 ? ['stump', 'log'] : rgn === 2 ? ['stump'] : []; }
function decorate(m, R, rgn, n, avoid) { const K = decorKinds(rgn); if (!K.length) return; for (let k = 0; k < n; k++) { const x = 2 + Math.floor(R() * (m.w - 4)), y = 2 + Math.floor(R() * (m.h - 4)), t = m.get(x, y); if (m.blk[y * m.w + x] || SOLIDT[t] || t === T.WATER || t === T.COBBLE || t === T.DIRT || (avoid && avoid(x, y))) continue; const tp = pick2(R, K); addObj(m, tp, x, y, { v: Math.floor(R() * 4), x: x * TS + 3 + R() * 10, y: y * TS + 8 + R() * 7 }); } }
function borderTrees(m, R, B) { for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (x < 2 || y < 2 || x >= m.w - 2 || y >= m.h - 2) { m.blk[y * m.w + x] = 1; if ((x + y) % 2 === 0 || R() < 0.4) { addObj(m, B.tree, x, y, { solid: 1, v: Math.floor(R() * 3) }); if (m.trunk) m.trunk[y * m.w + x] = 0; } } }
function genField(rgn) {
  const R = seeded(Math.floor(rng() * 1e9)), B = themeOf(rgn), w = 54, h = 36, m = mkMap(w, h, B.g); m.rgn = rgn;
  const nz = mkNoise(Math.floor(R() * 1e6));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = nz(x / 7, y / 7, 3); if (n > 0.62) m.set(x, y, B.g2 === B.g ? (rgn === 2 ? T.DIRT : rgn === 0 ? T.ICE : T.FGRASS) : B.g2); }
  let ry = h >> 1; m.road = []; for (let x = 0; x < w; x++) { if (R() < 0.25) ry = clamp(ry + ri(-1, 1), 8, h - 9); m.road[x] = ry; for (let dy = -1; dy <= 1; dy++) m.set(x, ry + dy, rgn === OC ? T.WASTE : T.DIRT); }
  borderTrees(m, R, B);
  scatter(m, R, [B.tree, B.tree, B.rock, 'bush'], 60, (x, y) => x < 10 || Math.abs(y - ry) < 3);
  decorate(m, R, rgn, rgn === 0 || rgn === 2 ? 20 : rgn === OC ? 0 : 160, (x, y) => Math.abs(y - ry) < 2); m.outdoor = 1;
  finalizeMap(m); m.spawn = { x: 5 * TS, y: ry * TS + 8 }; m.far = { x: (w - 8) * TS, y: ry * TS }; return m;
}
function genTown(rgn, night, k) {
  const R = seeded(Math.floor(rng() * 1e9)), B = themeOf(rgn), w = 52, h = 42, m = mkMap(w, h, rgn === 0 ? T.SNOW : rgn === OC ? T.WASTE : rgn === 6 ? T.DIRT : rgn === 5 ? T.DGRASS : T.GRASS); m.rgn = rgn;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (x < 2 || x >= w - 2 || y < 2 || y >= h - 2) m.set(x, y, T.WALL); }
  const gx = w >> 1; for (let x = gx - 1; x <= gx + 1; x++) { m.set(x, h - 2, T.COBBLE); m.set(x, h - 1, T.COBBLE); }
  // ruas
  for (let x = 2; x < w - 2; x++) for (const yy of [12, 24, 34]) { m.set(x, yy, T.COBBLE); m.set(x, yy + 1, T.COBBLE); }
  for (let y = 2; y < h; y++) for (const xx of [10, gx - 1, gx, gx + 1, w - 11]) m.set(xx, y, T.COBBLE);
  // fortaleza do lorde no topo
  for (let y = 3; y < 10; y++) for (let x = gx - 7; x <= gx + 7; x++) m.set(x, y, (y === 3 || x === gx - 7 || x === gx + 7) ? T.WALL : T.STONE);
  m.set(gx, 9, T.STONE); m.set(gx - 1, 9, T.STONE); m.set(gx + 1, 9, T.STONE); m.set(gx, 10, T.COBBLE); m.set(gx, 11, T.COBBLE);
  for (let x = gx - 7; x <= gx + 7; x++) if (Math.abs(x - gx) > 1) m.set(x, 9, T.WALL);
  // casas
  const occ = (x, y) => m.get(x, y) === T.COBBLE || m.get(x, y) === T.WALL || m.get(x, y) === T.STONE;
  for (let k2 = 0; k2 < 60; k2++) { const x = 3 + Math.floor(R() * (w - 6)), y = 4 + Math.floor(R() * (h - 7)); if (occ(x, y) || occ(x, y + 1) || m.blk[y * w + x] || m.objs.some(o => Math.abs(o.x / TS - x) < 2.5 && Math.abs(o.y / TS - y) < 2)) continue; addObj(m, 'house', x, y, { solid: 1, v: Math.floor(R() * 5) }); m.blk[y * w + x - 1] = 1; m.blk[y * w + x + 1] = 1; }
  scatter(m, R, ['crate', 'barrel', 'well'], 18, (x, y) => occ(x, y));
  // tochas
  for (let k2 = 0; k2 < 18; k2++) { const x = 3 + Math.floor(R() * (w - 6)), y = 3 + Math.floor(R() * (h - 6)); if (m.get(x, y) !== T.COBBLE || m.blk[y * w + x]) continue; addObj(m, 'torch', x, y, { light: { r: 40, c: '#ffa040' } }); }
  if (k !== undefined) { addObj(m, 'banner', gx - 3, 10, { v: k }); addObj(m, 'banner', gx + 3, 10, { v: k }); addObj(m, 'flag', gx - 6, h - 4, { v: k }); addObj(m, 'flag', gx + 6, h - 4, { v: k }); }
  decorate(m, R, rgn === 4 ? 1 : rgn, 40); m.outdoor = 1;
  finalizeMap(m); m.spawn = { x: gx * TS + 8, y: (h - 3) * TS }; m.keep = { x: gx * TS + 8, y: 6 * TS }; m.plaza = { x: gx * TS + 8, y: 24 * TS + 8 }; m.gate = { x: gx * TS + 8, y: (h - 1.5) * TS };
  return m;
}
function genCastle(k, ash) {
  const R = seeded(Math.floor(rng() * 1e9)), w = 32, h = 64, m = mkMap(w, h, T.WALL); m.rgn = ash ? OC : k;
  const room = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.set(x, y, t || T.STONE); };
  room(11, 52, 20, 61); room(14, 40, 17, 52); room(6, 28, 25, 40); room(14, 18, 17, 28); room(4, 3, 27, 18);
  room(2, 30, 6, 37); room(25, 30, 29, 37); // salas laterais
  for (let y = 5; y <= 17; y++) for (let x = 14; x <= 17; x++) m.set(x, y, T.CARPET);
  for (let y = 40; y < 61; y++) { m.set(15, y, T.CARPET); m.set(16, y, T.CARPET); }
  for (let y = 18; y < 29; y++) { m.set(15, y, T.CARPET); m.set(16, y, T.CARPET); }
  const pil = (x, y) => addObj(m, 'pillar', x, y, { solid: 1 });
  for (let y = 6; y <= 16; y += 3) { pil(7, y); pil(24, y); }
  for (let y = 30; y <= 38; y += 4) { pil(9, y); pil(22, y); }
  for (const [x, y] of [[12, 53], [19, 53], [12, 59], [19, 59], [5, 5], [26, 5], [5, 16], [26, 16], [7, 29], [24, 29], [7, 39], [24, 39]]) addObj(m, 'torch', x, y, { light: { r: 46, c: ash ? '#80f0ff' : '#ffa040' } });
  addObj(m, 'throne', 15, 5, { solid: 1, x: 16 * TS, y: 5 * TS + 14 });
  if (!ash) { addObj(m, 'banner', 11, 4, { v: k }); addObj(m, 'banner', 20, 4, { v: k }); addObj(m, 'banner', 13, 41, { v: k }); addObj(m, 'banner', 18, 41, { v: k }); }
  else for (let i = 0; i < 10; i++) addObj(m, 'crystal', 5 + Math.floor(R() * 22), 4 + Math.floor(R() * 13), { solid: 1 });
  scatter(m, R, ['crate', 'barrel'], 8, (x, y) => m.get(x, y) !== T.STONE);
  if (ash) for (let i = 0; i < m.w * m.h; i++) if (m.t[i] === T.STONE) m.t[i] = T.WASTE;
  finalizeMap(m); m.spawn = { x: 16 * TS, y: 59 * TS }; m.boss = { x: 16 * TS, y: 9 * TS }; m.dark = 0.45; return m;
}
function genCave(rgn) {
  const R = seeded(Math.floor(rng() * 1e9)), w = 60, h = 44, m = mkMap(w, h, T.CWALL); m.rgn = rgn;
  let a = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; a[i] = (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) ? 1 : R() < 0.45 ? 1 : 0; }
  for (let it = 0; it < 5; it++) { const b = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; n += (xx < 0 || yy < 0 || xx >= w || yy >= h) ? 1 : a[yy * w + xx]; } b[y * w + x] = (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) ? 1 : n >= 5 ? 1 : 0; } a = b; }
  // túnel garantido da entrada (esquerda) ao fundo (direita)
  let ty = h >> 1; const ty0 = ty; for (let x = 3; x < w - 3; x++) { if (R() < 0.3) ty = clamp(ty + ri(-1, 1), 5, h - 6); for (let dy = -1; dy <= 1; dy++) a[(ty + dy) * w + x] = 0; }
  for (let y = -3; y <= 3; y++) for (let x = -4; x <= 4; x++) a[(ty + y) * w + w - 8 + x] = 0;
  for (let i = 0; i < w * h; i++) m.t[i] = a[i] ? T.CWALL : T.CAVE;
  const floor = rgn === 0 ? T.ICE : rgn === 2 ? T.ASH : rgn === OC ? T.WASTE : T.CAVE; for (let i = 0; i < w * h; i++) if (!a[i] && R() < 0.15) m.t[i] = floor;
  if (rgn === 2) for (let i = 0; i < 6; i++) { const x = 6 + Math.floor(R() * (w - 12)), y = 4 + Math.floor(R() * (h - 8)); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 3; dx++) if (m.t[(y + dy) * w + x + dx] === T.CAVE || m.t[(y + dy) * w + x + dx] === T.ASH) m.t[(y + dy) * w + x + dx] = T.LAVA; }
  for (let k = 0; k < 30; k++) { const x = 2 + Math.floor(R() * (w - 4)), y = 2 + Math.floor(R() * (h - 4)); if (a[y * w + x] || !a[(y - 1) * w + x]) continue; addObj(m, R() < 0.5 ? 'crystal' : 'rock', x, y, { solid: 1, light: R() < 0.5 ? { r: 26, c: '#5ac8f0' } : null }); }
  for (let k = 0; k < 14; k++) { const x = 2 + Math.floor(R() * (w - 4)), y = 2 + Math.floor(R() * (h - 4)); if (a[y * w + x]) continue; addObj(m, rgn === 4 ? 'web' : 'bones', x, y, { decal: 1 }); }
  finalizeMap(m); m.spawn = { x: 4 * TS, y: ty0 * TS + 8 }; m.boss = { x: (w - 8) * TS, y: ty * TS + 8 }; m.dark = 0.72;
  // pontos abertos para inimigos
  m.open = []; for (let i = 0; i < 400; i++) { const x = 8 + Math.floor(R() * (w - 16)), y = 3 + Math.floor(R() * (h - 6)); if (!m.blk[y * w + x] && !m.blk[y * w + x + 1]) m.open.push({ x: x * TS + 8, y: y * TS + 8 }); }
  return m;
}
function genArena() {
  const w = 40, h = 30, m = mkMap(w, h, T.WALL); const R = seeded(99);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - w / 2 + 0.5) / 17, dy = (y - h / 2 + 0.5) / 12; const d = dx * dx + dy * dy; if (d < 1) m.set(x, y, d < 0.15 ? T.STONE : T.SAND); }
  for (const [x, y] of [[12, 9], [27, 9], [12, 20], [27, 20]]) addObj(m, 'pillar', x, y, { solid: 1 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = Math.round(w / 2 + Math.cos(a) * 16), y = Math.round(h / 2 + Math.sin(a) * 11); if (m.get(x, y) === T.SAND) addObj(m, 'torch', x, y, { light: { r: 44, c: '#ffa040' } }); }
  HK.forEach((k, i) => addObj(m, 'banner', 8 + i * 6, 2, { v: k }));
  finalizeMap(m); m.spawn = { x: w / 2 * TS, y: h / 2 * TS + 8 }; m.dark = 0.25; return m;
}

// ---------- missões ----------
function regionLevel(rgn) {
  const pc = CITIES.find(c => c.cap && c.k === S.kingdom), rc = rgn === OC ? CITADEL : CITIES.find(c => c.cap && c.k === rgn);
  const base = rgn === OC ? 12 : 1 + Math.round(Math.hypot(pc.x - rc.x, pc.y - rc.y) / 12) * 2;
  return Math.max(base + S.day * tune.enemyLvlPerDay, S.lvl - 2);
}
function cityLevel(ci) { const c = CITIES[ci]; return Math.max(regionLevel(WORLD.region[Math.round(c.y * 2) * WW + Math.round(c.x * 2)]), 2 + S.day * 0.3) + (c.cap ? 2 : 0); }
function spawnAt(kind, pt, lvl, k, spread, extra) { const sp = freeSpot(pt.x, pt.y, spread || 30, 0); const e = mkEnemy(kind, sp.x, sp.y, lvl, k, extra); G.ents.push(e); return e; }
function eliteRoll(base) { return rng() < base ? pick(AFFIX).id : null; }
function spawnArmy(pt) {
  const L = []; for (const t of ['lanceiro', 'besteiro', 'cavaleiro']) for (let i = 0; i < S.army[t]; i++) L.push(t); for (let i = 0; i < S.army.uniq; i++) L.push('uniq');
  for (const t of L) { const sp = freeSpot(pt.x, pt.y, 40, 6); const a = mkAlly(t, sp.x, sp.y, S.kingdom); a.armyT = t; G.ents.push(a); }
}
function armyLosses() { const lost = {}; const alive = {}; for (const e of G.ents) if (e.armyT && !e.dead) alive[e.armyT] = (alive[e.armyT] || 0) + 1; for (const t in S.army) { const l = S.army[t] - (alive[t] || 0); if (l > 0) { lost[t] = l; S.army[t] -= l; } } return lost; }
const DIFF_PREP = { patrol: 1, defend: 1, attack: 1, infil: 1, throne: 1, cave: 1, citadel: 1, arena: 1 };
function startMission(type, ci, opt) {
  if (G && G.map === WORLD) save();
  const ret = G && G.map === WORLD ? { x: P.x, y: P.y } : S.pos; S.pos = ret;
  const k = ci >= 0 ? S.owners[ci] : OC, rgn = ci >= 0 ? WORLD.region[Math.round(CITIES[ci].y * 2) * WW + Math.round(CITIES[ci].x * 2)] : (opt && opt.rgn !== undefined ? opt.rgn : OC);
  const lvl = Math.round(ci >= 0 && type !== 'patrol' ? cityLevel(ci) : regionLevel(rgn) + (type === 'patrol' ? 0.5 : 0));
  let m, M = { type, ci, opt, k, lvl, waves: [], wave: 0, waveT: 0, kills: 0, title: '', obj: '', reward: { gold: 0, fame: 0, xp: 0, items: [] } };
  const W2 = (fn, delay) => M.waves.push({ fn, delay: delay || 0 });
  switch (type) {
    case 'patrol': {
      m = genField(rgn); M.title = 'Patrulha: ' + CITIES[ci].n; const foes = { 0: ['lobo', 'bandido'], 1: ['bandido', 'saqueador', 'javali'], 2: ['bandido', 'diabrete', 'saqueador'], 3: ['bandido', 'saqueador', 'aranha'], 4: ['aranha', 'lobo', 'bandido'], 5: ['sombra', 'bandido', 'saqueador'], 6: ['urso', 'bandido', 'javali'], 9: ['oco', 'oco', 'cavoco'] }[rgn] || ['bandido', 'saqueador'];
      W2(() => { for (let i = 0; i < 5; i++) spawnAt(pick(foes), { x: m.far.x - 120, y: m.far.y }, lvl, -1, 60); });
      W2(() => { for (let i = 0; i < 6; i++) spawnAt(pick(foes), m.far, lvl, -1, 50, { alert: true, target: P, affix: i === 0 ? eliteRoll(0.6) : null }); }, 1.5);
      W2(() => { spawnAt(rgn === 0 ? 'troll' : rgn === 2 ? 'draco' : rgn === OC ? 'cavoco' : rgn === 6 ? 'golem' : 'chefe', m.far, lvl, -1, 10, { alert: true, target: P }); for (let i = 0; i < 3; i++) spawnAt(pick(foes), m.far, lvl, -1, 40, { alert: true, target: P }); }, 2);
      M.reward = { gold: 40 + lvl * 8, fame: 45, xp: 30 + lvl * 6 }; M.obj = () => `Elimine os bandidos e feras (onda ${M.wave}/3)`; break;
    }
    case 'defend': {
      const th = S.threats.find(t => t.city === ci), by = th ? th.by : 1; M.by = by; m = genTown(rgn, false, S.kingdom); M.title = 'Defesa de ' + CITIES[ci].n;
      const ek = by === OC ? ['oco', 'oco', 'cavoco'] : by === 5 ? ['sombra', 'sombra', 'arqueiro', 'lanceiro', 'mago'] : ['lanceiro', 'arqueiro', 'cavaleiro', 'lanceiro', 'mago'];
      const std = mkEnt({ kind: 'standard', x: m.plaza.x, y: m.plaza.y, team: 'p', ai: 'none', hp: 600 + lvl * 40, mhp: 600 + lvl * 40, r: 7, look: null, immobile: 1 }); M.std = std;
      for (let w = 0; w < 4; w++) W2(() => { const n = 5 + w * 2 + S.diff * 2; for (let i = 0; i < n; i++) spawnAt(pick(ek), { x: m.gate.x, y: m.gate.y - 20 }, lvl, by, 50, { alert: true, target: rng() < 0.4 ? std : P, affix: rng() < 0.1 + w * 0.05 ? pick(AFFIX).id : null }); if (w === 3) spawnAt(by === 5 ? 'cavoco' : 'comandante', { x: m.gate.x, y: m.gate.y - 30 }, lvl + 1, by, 10, { alert: true, target: P }); banner(`Onda ${w + 1} de 4!`); }, w ? 4 : 2);
      M.reward = { gold: 70 + lvl * 10, fame: 90, xp: 60 + lvl * 8 }; M.obj = () => `Proteja o estandarte (${Math.max(0, Math.round(std.hp))}) • onda ${M.wave}/4`; M.armyHere = 1;
      M.garrison = 3 + S.up.muralhas; break;
    }
    case 'attack': {
      m = genField(rgn); M.title = 'Ataque a ' + CITIES[ci].n; const weak = S.lordDead[ci] ? 0.6 : 1, n = Math.round((5 + Math.min(8, S.day / 3) + S.diff * 2) * weak);
      const ek = k === OC ? ['oco', 'oco', 'cavoco'] : k === 5 ? ['sombra', 'sombra', 'arqueiro', 'mago'] : ['lanceiro', 'arqueiro', 'cavaleiro', 'mago'];
      W2(() => { for (let i = 0; i < n; i++) spawnAt(pick(ek), { x: m.far.x - 100, y: m.far.y }, lvl, k, 70); });
      W2(() => { for (let i = 0; i < n; i++) spawnAt(pick(ek), m.far, lvl, k, 60, { alert: true, target: P, affix: rng() < 0.2 ? pick(AFFIX).id : null }); }, 2);
      W2(() => { spawnAt(k === OC ? 'cavoco' : 'comandante', m.far, lvl + 1, k, 10, { alert: true, target: P, affix: weak < 1 ? null : eliteRoll(0.5) }); for (let i = 0; i < 3; i++) spawnAt(pick(ek), m.far, lvl, k, 40, { alert: true }); banner('O comandante entrou na batalha!'); }, 2);
      M.reward = { gold: 90 + lvl * 12, fame: 120, xp: 80 + lvl * 10 }; M.obj = () => `Derrote o exército e o comandante (onda ${M.wave}/3)`; M.armyHere = 1; break;
    }
    case 'infil': {
      m = genTown(rgn, true, k); M.title = (opt === 'lord' ? 'Assassinato em ' : 'Roubo em ') + CITIES[ci].n; M.night = 1; m.dark = 0.8;
      const n = 9 + Math.min(8, Math.floor(S.day / 3)) + S.diff * 2;
      for (let i = 0; i < n; i++) { const sp = mapSpot(m); if (!sp || Math.hypot(sp.x - m.spawn.x, sp.y - m.spawn.y) < 110) continue; M.pre = M.pre || []; M.pre.push(['guarda', sp]); }
      M.pre = M.pre || []; M.pre.push(['guarda', { x: m.keep.x - 30, y: m.keep.y + 20 }], ['guarda', { x: m.keep.x + 30, y: m.keep.y + 20 }]);
      M.pre = M.pre || []; if (opt === 'lord') M.pre.push(['lorde', { x: m.keep.x, y: m.keep.y }]); else { M.chest = addObjLive(m, 'chest', m.keep.x, m.keep.y + 4, { v: 1, treasure: 1 }); }
      M.reward = { gold: opt === 'lord' ? 60 + lvl * 8 : 160 + lvl * 20, fame: opt === 'lord' ? 80 : 60, xp: 50 + lvl * 8 };
      M.obj = () => M.got ? 'Fuja pelo portão ao sul!' : opt === 'lord' ? 'Elimine o lorde na fortaleza (ao norte) e fuja' : 'Roube o tesouro na fortaleza (ao norte) e fuja';
      break;
    }
    case 'throne': {
      m = genCastle(k, false); M.title = 'O Trono de ' + KING[k].name; const ek = ['lanceiro', 'arqueiro', 'cavaleiro', 'mago', 'guarda'];
      M.pre = []; for (const [x, y, n] of [[16, 46, 3], [16, 34, 5], [4, 33, 2], [27, 33, 2], [16, 22, 3], [16, 12, 3]]) for (let i = 0; i < n + S.diff; i++) M.pre.push([pick(ek), { x: x * TS, y: y * TS }, i === 0 && rng() < 0.4 ? pick(AFFIX).id : null]);
      M.pre.push([KING[k].boss, m.boss, null, 'boss']);
      M.reward = { gold: 300 + lvl * 20, fame: 400, xp: 300 + lvl * 20 }; M.obj = () => `Chegue à sala do trono e derrote ${S.kings[k]}`; M.armyHere = 1; break;
    }
    case 'cave': {
      const poi = opt; m = genCave(poi.rgn); M.title = 'Caverna de ' + ({ 0: 'Gelo', 1: 'Ouro', 2: 'Brasa', 3: 'Coral', 4: 'Raízes', 5: 'Sombras', 6: 'Granito', 9: 'Cinzas' }[poi.rgn] || 'Pedra');
      const foes = { 0: ['lobo', 'urso', 'troll'], 1: ['bandido', 'saqueador', 'javali'], 2: ['diabrete', 'diabrete', 'javali'], 3: ['aranha', 'saqueador', 'bandido'], 4: ['aranha', 'aranha', 'urso'], 5: ['sombra', 'aranha', 'sombra'], 6: ['urso', 'golem', 'javali'], 9: ['oco', 'oco', 'cavoco'] }[poi.rgn] || ['bandido', 'aranha'];
      const boss = { 0: 'troll', 1: 'chefe', 2: 'draco', 3: 'chefe', 4: 'urso', 5: 'chefe', 6: 'golem', 9: 'cavoco' }[poi.rgn] || 'chefe';
      M.pre = []; for (let i = 0; i < 16 + S.diff * 3; i++) M.pre.push([pick(foes.slice(0, 2)), pick(m.open), rng() < 0.12 ? pick(AFFIX).id : null]);
      for (let i = 0; i < 3; i++) M.pre.push([foes[2], pick(m.open), null]);
      M.pre.push([boss, m.boss, 'gigante', 'boss']);
      M.chest = addObjLive(m, 'chest', m.boss.x + 20, m.boss.y, { v: 1, treasure: 1, locked: 1 });
      M.reward = { gold: 80 + lvl * 12, fame: 60, xp: 80 + lvl * 10 }; M.obj = () => M.bossDead ? 'Abra o baú do tesouro' : 'Atravesse a caverna e derrote o guardião'; break;
    }
    case 'chase': { // Perseguição: alcance o espião antes que ele saia pelo fim da estrada
      m = genField(rgn); M.title = 'Perseguição!'; M.tmax = M.timer = 45 - S.diff * 5; M.chase = 1;
      const fk = rgn === OC ? 'oco' : rgn === 5 ? 'sombra' : 'bandido';
      M.henchK = fk; M.reward = { gold: 90 + lvl * 12, fame: 80, xp: 70 + lvl * 9 };
      M.obj = () => M.caught ? 'Derrote o espião!' : 'Alcance o espião antes que ele escape! (siga a seta)'; break;
    }
    case 'flee': { // Fuga: corra até o portal antes que a horda te cerque
      m = genField(rgn); M.title = 'Fuga!'; M.tmax = M.timer = 28 - S.diff * 3; M.flee = 1; M.exit = { x: m.far.x + 3 * TS, y: m.road[m.w - 5] * TS + 8 }; M.hordeT = 1.2;
      M.hordeK = rgn === OC ? ['oco', 'cavoco'] : rgn === 5 ? ['sombra', 'sombra', 'bandido'] : rgn === 6 ? ['bandido', 'urso'] : ['bandido', 'saqueador', 'lanceiro'];
      M.pre = []; for (let i = 0; i < 4 + S.diff; i++) { const tx = 16 + i * 6; M.pre.push([pick(M.hordeK), { x: tx * TS, y: m.road[Math.min(m.w - 1, tx)] * TS + rand(-24, 24) }]); }
      M.reward = { gold: 120 + lvl * 15, fame: 90, xp: 70 + lvl * 9 }; M.obj = () => 'Corra até o portal ao leste! Use as setas e o rolamento.'; break;
    }
    case 'citadel': {
      m = genCastle(0, true); M.title = 'A Cidadela Cinzenta'; M.pre = [];
      for (const [x, y, n] of [[16, 46, 4], [16, 34, 7], [4, 33, 3], [27, 33, 3], [16, 22, 4], [16, 12, 3]]) for (let i = 0; i < n + S.diff; i++) M.pre.push([rng() < 0.3 ? 'cavoco' : 'oco', { x: x * TS, y: y * TS }, i === 0 && rng() < 0.5 ? pick(AFFIX).id : null]);
      M.pre.push(['cinzento', m.boss, null, 'boss']); M.reward = { gold: 800, fame: 800, xp: 1500 }; M.obj = () => 'Destrua o Rei Cinzento'; M.armyHere = 1; break;
    }
  }
  m.dark = M.night ? 0.8 : (m.dark || 0); if (type !== 'infil' && type !== 'throne' && type !== 'cave' && type !== 'citadel') m.dark = isNight() ? 0.55 : 0;
  m.weather = rgn === 0 ? 'snow' : rgn === 2 || rgn === OC ? 'ash' : rgn === 5 ? 'petals' : null; if (type === 'throne' || type === 'cave' || type === 'citadel') m.weather = null;
  newScene(m, 'mission', { mission: M });
  P = mkPlayer(m.spawn.x, m.spawn.y); G.ents.push(P);
  if (S.wolf.has) { G.wolfE = mkWolf(m.spawn.x - 12, m.spawn.y + 6); if (S.wolf.hp == null) G.wolfE.hp = G.wolfE.mhp * 0.6; G.ents.push(G.wolfE); }
  spawnHeroine(m.spawn.x + 12, m.spawn.y + 6);
  if (M.armyHere) spawnArmy({ x: m.spawn.x, y: m.spawn.y - 10 });
  if (M.std) G.ents.push(M.std);
  if (M.garrison) for (let i = 0; i < M.garrison; i++) { const sp = freeSpot(m.plaza.x, m.plaza.y, 40, 10); G.ents.push(mkAlly(i % 2 ? 'besteiro' : 'lanceiro', sp.x, sp.y, S.kingdom)); }
  if (M.pre) for (const [kind, pt, aff, tag] of M.pre) { const e = spawnAt(kind, pt, tag === 'boss' ? lvl + 2 : lvl, k === OC && kind !== 'cinzento' ? OC : k, tag === 'boss' ? 4 : 30, { affix: aff || null }); if (tag === 'boss') { e.isBoss = 1; M.boss = e; if (type === 'cave') { e.ai = e.ai === 'boss' ? 'boss' : e.ai; } } }
  if (type === 'chase') { const sx = m.spawn.x + 90, e = spawnAt(M.henchK === 'oco' ? 'oco' : 'sombra', { x: sx, y: m.road[Math.floor(sx / TS)] * TS + 8 }, lvl + 1, k, 4, { affix: null }); e.hp = e.mhp = e.mhp * 4; e.flee = 1; e.isBoss = 1; e.name = 'Espião'; e.spd0 = e.spd; M.boss = M.fug = e; M.henchT = 6; }
  if (type === 'infil') G.onAlarm = () => raiseAlarm();
  G.onKill = e => { M.kills++; S.stats.kills++; if (e.kind === 'lorde' && M.type === 'infil') { M.got = true; banner('O lorde caiu! Fuja!'); sfx('alarm'); raiseAlarm(); } if (e === M.boss) { M.bossDead = true; S.stats.bosses++; if (M.chest) M.chest.locked = 0; if (type === 'throne' || type === 'citadel' || type === 'chase') { endMission(true); } else banner('O guardião caiu!'); } };
  musMode = type === 'throne' || type === 'citadel' ? 'boss' : type === 'infil' ? 'night' : 'battle';
  banner(M.title); hideAll(); showHud(true);
  return M;
}
function addObjLive(m, type, x, y, o) { const ob = Object.assign({ type, x, y, v: 0 }, o); m.objs.push(ob); const gx = clamp(Math.floor(x / TS / 8), 0, m.gw - 1), gy = clamp(Math.floor(y / TS / 8), 0, m.grid.length / m.gw - 1); m.grid[gy * m.gw + gx].push(ob); return ob; }
function raiseAlarm() { const M = G.mission; if (M.alarm) return; M.alarm = true; sfx('alarm'); banner('ALERTA! Os guardas te viram!'); for (const e of G.ents) if (e.team === 'e') { e.alert = true; e.target = P; } M.alarmT = 0; }
function updMission(dt) {
  const M = G.mission; if (G.ended) return;
  // ondas: a próxima chega quando a atual acaba
  const foes = G.ents.filter(e => e.team === 'e' && !e.dead).length;
  if (M.waves.length && M.wave < M.waves.length && (M.wave === 0 || foes === 0)) { M.waveT += dt; const w = M.waves[M.wave]; if (M.waveT >= w.delay) { M.waveT = 0; M.wave++; w.fn(); } }
  else if (M.waves.length && M.wave >= M.waves.length && foes === 0 && M.type !== 'infil') endMission(true);
  if (M.type === 'defend' && M.std && M.std.hp <= 0) { M.std.dead = true; endMission(false, 'O estandarte caiu.'); }
  if (M.type === 'infil') {
    if (M.alarm) { M.alarmT += dt; if (M.alarmT > 7 && G.ents.filter(e => e.team === 'e' && !e.dead).length < 14) { M.alarmT = 0; for (let i = 0; i < 2 + S.diff; i++) spawnAt('guarda', { x: G.map.keep.x, y: G.map.keep.y + 40 }, M.lvl, M.k, 30, { alert: true, target: P }); } }
    if (M.chest && !M.got && Math.hypot(P.x - M.chest.x, P.y - M.chest.y) < 16) { M.got = true; M.chest.open = 1; sfx('coin'); banner('Tesouro roubado! Fuja pelo portão!'); }
    if (M.got && P.y > G.map.gate.y - 14 && Math.abs(P.x - G.map.gate.x) < 30) endMission(true);
  }
  if (M.chase && M.fug && !M.fug.dead) { const f = M.fug, d = Math.hypot(P.x - f.x, P.y - f.y);
    if (!M.caught) { M.timer -= dt; M.henchT -= dt;
      if (d < 24 + (P.roll > 0 ? 8 : 0)) { M.caught = true; f.flee = 0; f.alert = true; f.target = P; f.spd = f.spd0; f.stun = Math.max(f.stun || 0, 1.2); G.hitstop = 0.12; shake(4); sfx('hit'); banner('Peguei você! Lute!'); fx({ k: 'nova', x: f.x, y: f.y - 6, R: 34, life: 0.4, c: '#ff3a4a' }); burst(f.x, f.y - 8, '#ff3a4a', 22, 90); }
      else if (f.x > (G.map.w - 3) * TS || M.timer <= 0) endMission(false, 'O espião escapou com os planos.');
      if (M.henchT <= 0 && !M.caught) { M.henchT = 7; for (let i = 0; i < 2 + S.diff; i++) spawnAt(M.henchK, { x: f.x + 30, y: f.y }, M.lvl, M.k, 20, { alert: true, target: P }); txt(f.x, f.y - 26, 'Capangas, segurem ele!', '#ff8a7a'); } } }
  if (M.flee) { M.timer -= dt; M.hordeT -= dt;
    if (M.hordeT <= 0) { M.hordeT = Math.max(1.1, 2.2 - S.diff * 0.3); const n = G.ents.filter(e => e.team === 'e' && !e.dead).length; if (n < 26) for (let i = 0; i < 3 + S.diff; i++) { const e = spawnAt(pick(M.hordeK), { x: Math.max(3 * TS, P.x - 150), y: P.y }, M.lvl, M.k, 40, { alert: true, target: P }); e.spd *= 1.12; } }
    if (Math.hypot(P.x - M.exit.x, P.y - M.exit.y) < 26) { burst(P.x, P.y - 8, '#ffd040', 20, 70); endMission(true); }
    else if (M.timer <= 0) endMission(false, 'A horda te cercou.'); }
  if (M.type === 'cave' && M.chest && !M.chest.locked && !M.chest.open && Math.hypot(P.x - M.chest.x, P.y - M.chest.y) < 18) { M.chest.open = 1; sfx('coin'); (M.reward.items = M.reward.items || []).push(genItem(M.lvl, 2), genItem(M.lvl, 1)); endMission(true); }
}
function endMission(win, why) {
  if (G.ended) return; G.ended = true; G.win = win; G.endT = win ? 1.4 : 2; G.why = why || '';
  if (win) { sfx('win'); banner(win ? 'VITÓRIA!' : 'DERROTA'); } else { sfx('lose'); banner('DERROTA'); }
}
function finishMission() {
  const M = G.mission, win = G.win, ev = [];
  const lost = M.armyHere ? armyLosses() : {}; S.hp = P.dead ? null : P.hp; if (G.wolfE) S.wolf.hp = G.wolfE.downT ? null : G.wolfE.hp;
  let html = '';
  if (M.type === 'arena') return finishArena();
  if (win) {
    const r = M.reward; const gold = Math.round(r.gold * (S.kingdom === 1 ? 1.5 : 1)); S.gold += gold; gainXp(r.xp);
    const items = (r.items || []).slice(); if (rng() < 0.6 || M.type === 'throne') items.push(genItem(M.lvl, M.type === 'throne' ? 3 : 0));
    const msgs = items.map(it => { const x = addItem(it); return x ? x : itemLine(it); });
    html += `<p><b>Recompensa:</b> +${gold} de ouro • +${r.xp} XP • +${r.fame} de fama</p>`; if (msgs.length) html += '<div class="loot">' + msgs.map(s => `<div class="row"><div class="tx">${s}</div></div>`).join('') + '</div>';
    if (M.type === 'defend') { S.threats = S.threats.filter(t => t.city !== M.ci); if (M.by !== OC) S.power[M.by] *= 0.65; html += `<p>${CITIES[M.ci].n} está a salvo!</p>`; logE(`Você defendeu ${CITIES[M.ci].n}.`); }
    if (M.type === 'attack') { capture(M.ci, S.kingdom, ev); if (M.k !== OC) S.power[M.k] *= 0.8; html += `<p><b>${CITIES[M.ci].n}</b> agora pertence a ${KING[S.kingdom].name}!</p>`; }
    if (M.type === 'infil' && M.opt === 'lord') { S.lordDead[M.ci] = true; html += `<p>Sem o lorde, ${CITIES[M.ci].n} está fraca para um ataque.</p>`; }
    if (M.type === 'throne') { const k = M.k, others = CITIES.map((c, i) => i).filter(i => S.owners[i] === k); for (const c of others) capture(c, S.kingdom, ev); S.alive[k] = false; S.kings[k] = '—'; html += `<p><b>${KING[k].name} caiu!</b> Todas as suas cidades juram lealdade a você.</p>`; logE(`Você derrotou o trono de ${KING[k].name}.`); }
    if (M.type === 'chase') HK.forEach(i => { if (i !== S.kingdom) S.power[i] *= 0.93; });
    if (M.type === 'chase') html += '<p>Você recuperou os planos de guerra! Seus inimigos perderam força.</p>';
    if (M.type === 'flee') { if (M.k !== OC && M.k !== S.kingdom) S.power[M.k] *= 0.85; html += `<p>Você fugiu com os segredos de ${CITIES[M.ci].n}!</p>`; }
    if (M.type === 'cave') { S.pois[M.opt.id] = { cleared: true, respawn: S.day + 6 }; }
    if (M.type === 'citadel') { S.tideKingDead = true; for (let i = 0; i < CITIES.length; i++) if (S.owners[i] === OC) capture(i, S.kingdom, ev); S.threats = S.threats.filter(t => t.by !== OC); html += '<p><b>O Rei Cinzento virou pó!</b> As cidades tomadas pelos Ocos voltaram a você.</p>'; }
    if (/^(defend|attack|infil|throne)$/.test(M.type)) storyFlag(M.type);
    gainFame(r.fame);
  } else {
    const lostG = Math.round(S.gold * 0.2); S.gold -= lostG; html += `<p>${G.why || 'Você foi derrotado.'} Perdeu ${lostG} de ouro.</p>`;
    if (M.type === 'defend') html += '<p>A cidade ainda pode resistir... ou cair.</p>';
    if (P.dead) S.hp = null;
  }
  const L = Object.keys(lost); if (L.length) html += `<p style="color:#ff8a7a">Tropas perdidas: ${L.map(t => lost[t] + ' ' + (t === 'uniq' ? UNIQ[S.kingdom].n : UNITS[t].n)).join(', ')}</p>`;
  if (ev.length) html += '<p>' + ev.join('<br>') + '</p>';
  S.dayT += 0.12; save();
  goWorld();
  dialog(win ? 'Vitória!' : 'Derrota', html, [{ t: 'Continuar', c: 'grn', fn: () => checkEnd() }]);
}

// ---------- Arena das Eras ----------
const ERAS = [
  { n: 'Era do Bronze', foes: ['bandido', 'saqueador', 'javali'], boss: 'chefe' },
  { n: 'Era do Ferro', foes: ['lanceiro', 'arqueiro', 'cavaleiro'], boss: 'comandante' },
  { n: 'Era das Feras', foes: ['lobo', 'urso', 'aranha'], boss: 'troll' },
  { n: 'Era dos Dragões', foes: ['diabrete', 'mago', 'javali'], boss: 'draco' },
  { n: 'Era das Cinzas', foes: ['oco', 'cavoco', 'oco'], boss: 'campeao' },
];
const BLESS = [
  { n: 'Fúria das Eras', d: '+20% de dano até o fim da arena', fn: () => { G.arena.dmg += 0.2; } },
  { n: 'Sangue Novo', d: 'Cura toda a vida e o companheiro', fn: () => { P.hp = P.mhp; if (G.wolfE) { G.wolfE.downT = 0; G.wolfE.hp = G.wolfE.mhp; } } },
  { n: 'Frasco Extra', d: '+1 poção (até o máximo)', fn: () => { S.potions = Math.min(potMax() + 1, S.potions + 1); } },
  { n: 'Tempo Curto', d: '-15% de recarga das habilidades na arena', fn: () => { G.arena.cdr += 0.15; } },
  { n: 'Pele de Pedra', d: '+15% de vida máxima na arena', fn: () => { P.mhp = Math.round(P.mhp * 1.15); P.hp = Math.min(P.mhp, P.hp + P.mhp * 0.15); } },
  { n: 'Alcateia', d: 'O companheiro fica 40% mais forte na arena', fn: () => { if (G.wolfE) { G.wolfE.dmg *= 1.4; G.wolfE.mhp = Math.round(G.wolfE.mhp * 1.4); G.wolfE.hp = G.wolfE.mhp; } } },
];
function startArena() {
  if (G && G.map === WORLD) save();
  const m = genArena(); newScene(m, 'mission', { mission: { type: 'arena', title: 'Arena das Eras', waves: [], wave: 0, obj: () => '', reward: { gold: 0, fame: 0, xp: 0, items: [] } } });
  G.arena = { wave: 0, t: 2.5, dmg: 0, cdr: 0, gold: 0, xp: 0, items: [], resting: true };
  P = mkPlayer(m.spawn.x, m.spawn.y + 30); P.hp = P.mhp; G.ents.push(P);
  if (S.wolf.has) { G.wolfE = mkWolf(m.spawn.x - 14, m.spawn.y + 34); G.wolfE.hp = G.wolfE.mhp; G.ents.push(G.wolfE); }
  spawnHeroine(m.spawn.x + 14, m.spawn.y + 34);
  G.mission.obj = () => G.arena.resting ? `Prepare-se: onda ${G.arena.wave + 1} em ${Math.ceil(G.arena.t)}` : `${ERAS[Math.floor((G.arena.wave - 1) / 5) % 5].n} • onda ${G.arena.wave} • inimigos: ${G.ents.filter(e => e.team === 'e' && !e.dead).length}`;
  G.onKill = () => { S.stats.kills++; };
  musMode = 'arena'; banner('ARENA DAS ERAS'); hideAll(); showHud(true);
}
function updArena(dt) {
  const A = G.arena; if (G.ended) return;
  const foes = G.ents.filter(e => e.team === 'e' && !e.dead).length;
  if (A.resting) { A.t -= dt; if (A.t <= 0) { A.resting = false; A.wave++; const n = A.wave, era = ERAS[Math.floor((n - 1) / 5) % 5], cyc = Math.floor((n - 1) / 25); const lvl = Math.max(1, S.lvl - 2 + n * 0.55 + cyc * 4);
    banner(n % 5 === 1 ? era.n.toUpperCase() : 'Onda ' + n); sfx('alarm');
    const cnt = Math.round(3 + n * 0.9 + S.diff); for (let i = 0; i < cnt; i++) { const a = rng() * TAU; spawnAt(pick(era.foes), { x: G.map.spawn.x + Math.cos(a) * 200, y: G.map.spawn.y + Math.sin(a) * 120 }, lvl, 5 - 1 - (i % 4), 20, { alert: true, target: P, affix: rng() < 0.05 + n * 0.012 ? pick(AFFIX).id : null }); }
    if (n % 5 === 0) { const b = spawnAt(era.boss, { x: G.map.spawn.x, y: G.map.spawn.y - 100 }, lvl + 2, 1, 10, { alert: true, target: P }); b.isBoss = 1; if (n % 10 === 0) { const c = spawnAt('campeao', { x: G.map.spawn.x, y: G.map.spawn.y - 110 }, lvl + 1, 1, 30, { alert: true, target: P }); c.isBoss = 1; } } } }
  else if (foes === 0) {
    const n = A.wave; const g = Math.round(15 + n * 9), x = Math.round(20 + n * 14); A.gold += g; A.xp += x; S.gold += g; gainXp(x); txt(P.x, P.y - 30, `+${g} ouro`, '#ffd040', true);
    if (n % 5 === 0) { const it = genItem(Math.max(1, S.lvl + Math.floor(n / 5)), n >= 10 ? 2 : 1); A.items.push(it); addItem(it); banner('Item ganho: ' + it.name); }
    A.resting = true; A.t = 5; if (P.hp < P.mhp) P.hp = Math.min(P.mhp, P.hp + P.mhp * 0.15);
    if (n % tune.arenaBlessEvery === 0) { const opts = []; const pool = BLESS.slice(); while (opts.length < 3 && pool.length) opts.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]); G.paused = true; dialog('Bênção das Eras', '<p>Escolha uma bênção para as próximas ondas:</p>' + opts.map(b => `<p><b>${b.n}</b>: ${b.d}</p>`).join(''), opts.map(b => ({ t: b.n, c: 'grn', fn: () => { b.fn(); G.paused = false; } }))); }
  }
}
function finishArena() {
  const A = G.arena, best = Math.max(S.arenaBest || 0, A.wave - 1); const rec = best > (S.arenaBest || 0); S.arenaBest = best; lsSet(KEY + '_arena', String(Math.max(+lsGet(KEY + '_arena') || 0, best)));
  const html = `<p>Você sobreviveu a <b>${A.wave - 1}</b> ondas${rec ? ' — <b style="color:#ffd040">novo recorde!</b>' : ` (recorde: ${best})`}.</p><p>Ganhou ${A.gold} de ouro e ${A.xp} XP${A.items.length ? ' e ' + A.items.length + ' item(ns)' : ''}.</p>`;
  if (!S.arenaOnly) { S.hp = Math.max(1, P.mhp * 0.5); S.wolf.hp = null; S.dayT += 0.1; save(); goWorld(); dialog('Arena das Eras', html, [{ t: 'Continuar', c: 'grn' }]); }
  else { goTitle(); dialog('Arena das Eras', html + '<p>Comece uma campanha para levar seu herói para a guerra!</p>', [{ t: 'Ok', c: 'grn' }]); }
}
