// PROTOTYPE - NOT FOR PRODUCTION
// Mundo: mapas em tiles, geração do continente, objetos, render e minimapa.
function mkMap(w, h, fill, kind) {
  const m = { w, h, kind: kind || 'mission', t: new Uint8Array(w * h).fill(fill), blk: new Uint8Array(w * h), objs: [], grid: null, lights: [], dark: 0, weather: null };
  m.get = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? T.DEEP : m.t[y * w + x];
  m.set = (x, y, v) => { if (x >= 0 && y >= 0 && x < w && y < h) m.t[y * w + x] = v; };
  return m;
}
function addObj(m, type, tx, ty, o) {
  const ob = Object.assign({ type, v: 0, x: tx * TS + 8, y: ty * TS + 14, solid: 0 }, o || {}); m.objs.push(ob);
  if (ob.solid) { m.blk[ty * m.w + tx] = 1; if (TREE_T[type]) { if (!m.trunk) m.trunk = new Uint8Array(m.w * m.h); m.trunk[ty * m.w + tx] = 1; } } return ob;
}
function finalizeMap(m) {
  for (let i = 0; i < m.w * m.h; i++) if (SOLIDT[m.t[i]]) m.blk[i] = 1;
  // grade de objetos (células de 8x8 tiles)
  const gw = Math.ceil(m.w / 8), gh = Math.ceil(m.h / 8); m.gw = gw; m.grid = Array.from({ length: gw * gh }, () => []);
  for (const o of m.objs) { const gx = clamp(Math.floor(o.x / TS / 8), 0, gw - 1), gy = clamp(Math.floor(o.y / TS / 8), 0, gh - 1); m.grid[gy * gw + gx].push(o); }
}
function objsIn(m, x0, y0, x1, y1) {
  const out = [], gw = m.gw, a = clamp(Math.floor(x0 / TS / 8) - 1, 0, gw - 1), b = clamp(Math.floor(x1 / TS / 8) + 1, 0, gw - 1);
  const gh = m.grid.length / gw, c = clamp(Math.floor(y0 / TS / 8) - 1, 0, gh - 1), d = clamp(Math.floor(y1 / TS / 8) + 2, 0, gh - 1);
  for (let gy = c; gy <= d; gy++) for (let gx = a; gx <= b; gx++) for (const o of m.grid[gy * gw + gx]) out.push(o);
  return out;
}
const walkable = (m, px, py) => { const tx = Math.floor(px / TS), ty = Math.floor(py / TS); return tx >= 0 && ty >= 0 && tx < m.w && ty < m.h && !m.blk[ty * m.w + tx]; };

// ---------- ruído ----------
function mkNoise(sd) {
  const R = seeded(sd), P = new Uint8Array(512), V = new Float32Array(256);
  for (let i = 0; i < 256; i++) { P[i] = i; V[i] = R(); } for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const h = (x, y) => V[P[(P[x & 255] + y) & 255]], sm = t => t * t * (3 - 2 * t);
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = sm(xf), v = sm(yf); return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  return (x, y, oct) => { let s = 0, a = 1, f = 1, t = 0; for (let i = 0; i < (oct || 4); i++) { s += n(x * f, y * f) * a; t += a; a *= 0.5; f *= 2; } return s / t; };
}

// ---------- continente ----------
const WW = 200, WH = 140;
let WORLD = null;
const REGION_BIOME = [
  { g: T.SNOW, g2: T.SNOW, tree: 'snowpine', dens: 0.09, rock: 'rock', rv: 2 },
  { g: T.GRASS, g2: T.GRASS, tree: 'oak', dens: 0.05, rock: 'rock', rv: 0 },
  { g: T.ASH, g2: T.ASH, tree: 'dead', dens: 0.04, rock: 'rock', rv: 0 },
  { g: T.DGRASS, g2: T.SAND, tree: 'palm', dens: 0.035, rock: 'rock', rv: 0 },
  { g: T.FGRASS, g2: T.GRASS, tree: 'bigtree', dens: 0.15, rock: 'rock', rv: 0 },
  { g: T.FGRASS, g2: T.DGRASS, tree: 'maple', dens: 0.11, rock: 'rock', rv: 0 },
  { g: T.DIRT, g2: T.GRASS, tree: 'pine', dens: 0.05, rock: 'rock', rv: 1 },
];
REGION_BIOME[OC] = { g: T.WASTE, g2: T.WASTE, tree: 'dead', dens: 0.03, rock: 'crystal', rv: 0 };
// terras extras das casas novas (penínsulas)
const LANDS = [{ x: 15, y: 62, rx: 17, ry: 10 }, { x: 15, y: 9, rx: 17, ry: 10 }];
function genWorld(wseed) {
  const R = seeded(wseed), nA = mkNoise(wseed + 1), nB = mkNoise(wseed + 2), nC = mkNoise(wseed + 3), nD = mkNoise(wseed + 4);
  const m = mkMap(WW, WH, T.DEEP, 'world'); m.region = new Uint8Array(WW * WH);
  const caps = CITIES.filter(c => c.cap);
  const landAt = (x, y) => {
    const u = x / 2, v = y / 2; let dx = (u - 50) / 50, dy = (v - 35) / 34.5; let val = 1 - Math.pow(dx * dx + dy * dy, 1.15);
    const pe = 1 - Math.hypot((u - CITADEL.x) / 9, (v - CITADEL.y) / 7); val = Math.max(val, pe * 0.9);
    for (const q of LANDS) val = Math.max(val, (1 - Math.hypot((u - q.x) / q.rx, (v - q.y) / q.ry)) * 0.85);
    return val + (nA(x / 22, y / 22, 4) - 0.5) * 0.55;
  };
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    const i = y * WW + x, L = landAt(x, y), u = x / 2, v = y / 2;
    // região: capital mais próxima com ruído
    let best = 0, bd = 1e9; const jx = (nB(x / 15, y / 15, 2) - 0.5) * 14, jy = (nB(x / 15 + 9, y / 15 + 9, 2) - 0.5) * 14;
    for (const c of caps) { const d = Math.hypot(u + jx / 2 - c.x, (v + jy / 2 - c.y) * 1.15); if (d < bd) { bd = d; best = c.k; } }
    if (Math.hypot(u - CITADEL.x, (v - CITADEL.y) * 1.2) < 9 + (nB(x / 8, y / 8, 2) - 0.5) * 4) best = OC;
    m.region[i] = best;
    const B = REGION_BIOME[best];
    if (L < 0) { m.t[i] = T.DEEP; continue; }
    if (L < 0.05) { m.t[i] = T.WATER; continue; }
    if (L < 0.1 && best !== 0) { m.t[i] = T.SAND; continue; }
    let t = B.g;
    const n2 = nC(x / 9, y / 9, 3);
    if (best === 1 && n2 > 0.62) t = T.DGRASS;
    if (best === 3 && n2 > 0.6) t = T.SAND;
    if (best === 4 && n2 < 0.35) t = T.GRASS;
    if (best === 0 && n2 > 0.68) t = T.ICE;
    if (best === 2 && n2 > 0.72 && L > 0.25) t = T.LAVA;
    if (best === 2 && n2 < 0.3) t = T.DIRT;
    if (best === 5 && n2 > 0.66) t = T.FGRASS;
    if (best === 6 && n2 > 0.6) t = T.GRASS;
    if (best === 6 && n2 < 0.25 && L > 0.2) t = T.ROCK;
    // cordilheiras
    const rg = 1 - Math.abs(nD(x / 26, y / 26, 3) * 2 - 1);
    if (rg > (best === 0 ? 0.86 : 0.9) && L > 0.18) t = T.ROCK;
    // rios
    const rv = Math.abs(nC(x / 40 + 50, y / 40 + 50, 3) - 0.5);
    if (rv < 0.011 && L > 0.08 && L < 0.9 && t !== T.ROCK) t = best === 0 ? T.ICE : best === 2 ? T.LAVA : T.WATER;
    m.t[i] = t;
  }
  // estradas entre cidades vizinhas (A*)
  const ctile = c => [Math.round(c.x * 2), Math.round(c.y * 2) + 2];
  const pairs = []; ADJ.forEach((a, i) => a.forEach(j => { if (i < j) pairs.push([ctile(CITIES[i]), ctile(CITIES[j])]); }));
  pairs.push([ctile(CITIES[14]), [Math.round(CITADEL.x * 2), Math.round(CITADEL.y * 2) + 2]]);
  pairs.push([ctile(CITIES[8]), [Math.round(CITADEL.x * 2), Math.round(CITADEL.y * 2) + 2]]);
  for (const [a, b] of pairs) {
    const path = astar(m, a, b); if (!path) continue;
    for (const [x, y] of path) {
      const t = m.get(x, y), rgn = m.region[y * WW + x];
      if (t === T.WATER || t === T.DEEP || t === T.LAVA) m.set(x, y, T.BRIDGE);
      else { const nearCap = caps.some(c => Math.hypot(c.x * 2 - x, c.y * 2 - y) < 14); m.set(x, y, nearCap ? T.COBBLE : rgn === OC ? T.WASTE : T.DIRT); }
    }
  }
  m.roads = new Uint8Array(WW * WH); for (let i = 0; i < WW * WH; i++) if (m.t[i] === T.DIRT || m.t[i] === T.COBBLE || m.t[i] === T.BRIDGE) m.roads[i] = 1;
  // cidades: limpar área, castelo, casas
  m.cities = [];
  CITIES.forEach((c, ci) => {
    const cx = Math.round(c.x * 2), cy = Math.round(c.y * 2), rgn = m.region[cy * WW + cx], B = REGION_BIOME[rgn], rad = c.cap ? 8 : 6;
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) { if (x * x + y * y > rad * rad + 2) continue; const t = m.get(cx + x, cy + y); if (t !== T.COBBLE && t !== T.DIRT && t !== T.BRIDGE) m.set(cx + x, cy + y, rgn === 0 ? T.SNOW : B.g === T.FGRASS ? T.GRASS : B.g); }
    for (let y = 0; y <= rad; y++) m.set(cx, cy + 1 + y, T.COBBLE);
    const hw = c.cap ? 2 : 1;
    const city = { i: ci, cx, cy, x: cx * TS + 8, y: (cy + 1) * TS + 2, gx: cx * TS + 8, gy: (cy + 1) * TS + 10, cap: c.cap };
    m.cities.push(city);
    city.obj = addObj(m, 'castle', cx, cy, { city: ci, x: cx * TS + 8, y: (cy + 1) * TS + 2 });
    for (let y = cy - (c.cap ? 3 : 2); y <= cy; y++) for (let x = cx - hw - 1; x <= cx + hw + 1; x++) m.blk[y * WW + x] = 1;
    const nh = c.cap ? 7 : 4;
    for (let k = 0; k < nh; k++) { const a = (k / nh) * TAU + R() * 0.5, rr = rad - 2 + R() * 1.5, hx = Math.round(cx + Math.cos(a) * rr * 1.2), hy = Math.round(cy + 1 + Math.sin(a) * rr * 0.8); if (Math.abs(hx - cx) < 2 && hy > cy) continue; if (m.get(hx, hy) === T.COBBLE) continue; addObj(m, 'house', hx, hy, { v: Math.floor(R() * 5), solid: 1 }); }
    addObj(m, 'well', cx + 3, cy + 3, { solid: 1 });
    if (rgn === 1) for (let k = 0; k < 10; k++) { const fx = cx - rad - 3 + Math.floor(R() * 4), fy = cy - 2 + k; for (let q = 0; q < 3; q++) if (m.get(fx + q, fy) === T.GRASS) m.set(fx + q, fy, T.FARM); }
  });
  // cidadela
  const tx = Math.round(CITADEL.x * 2), ty = Math.round(CITADEL.y * 2);
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y < 28) m.set(tx + x, ty + y, T.WASTE);
  m.citadel = { x: tx * TS + 8, y: (ty + 1) * TS + 2, gx: tx * TS + 8, gy: (ty + 1) * TS + 10 };
  m.citadel.obj = addObj(m, 'castle', tx, ty, { city: -1, x: m.citadel.x, y: m.citadel.y });
  for (let y = ty - 3; y <= ty; y++) for (let x = tx - 3; x <= tx + 3; x++) m.blk[y * WW + x] = 1;
  // POIs
  m.pois = [];
  const free = (x, y, rad) => { for (let yy = -rad; yy <= rad; yy++) for (let xx = -rad; xx <= rad; xx++) { const t = m.get(x + xx, y + yy); if (SOLIDT[t] || t === T.WATER || t === T.LAVA || m.blk[(y + yy) * WW + x + xx]) return false; } return true; };
  const farFrom = (x, y, d) => m.cities.every(c => Math.hypot(c.cx - x, c.cy - y) > d) && m.pois.every(p => Math.hypot(p.tx - x, p.ty - y) > 7) && Math.hypot(tx - x, ty - y) > 9;
  const place = (type, rgn, n, extra) => { let tries = 0; while (n > 0 && tries++ < 4000) { const x = 4 + Math.floor(R() * (WW - 8)), y = 4 + Math.floor(R() * (WH - 8)); if (rgn >= 0 && m.region[y * WW + x] !== rgn) continue; if (!free(x, y, 2) || !farFrom(x, y, type === 'camp' || type === 'den' ? 15 : 10) || m.roads[y * WW + x]) continue; const p = Object.assign({ type, tx: x, ty: y, x: x * TS + 8, y: y * TS + 14, rgn: m.region[y * WW + x], id: m.pois.length }, extra || {}); m.pois.push(p); n--; } };
  for (const r of HK) { place('camp', r, 2); place('cave', r, 1); place('ruin', r, 2); place('shrine', r, 1); place('den', r, 1); }
  place('cave', OC, 1); place('shrine', OC, 1); place('ruin', -1, 6);
  for (const p of m.pois) {
    const B = REGION_BIOME[p.rgn];
    if (p.type === 'camp') { addObj(m, 'tent', p.tx - 2, p.ty - 1, { solid: 1, v: p.rgn === 3 ? 1 : 0 }); addObj(m, 'tent', p.tx + 2, p.ty - 1, { solid: 1 }); addObj(m, 'campfire', p.tx, p.ty, { light: { r: 46, c: '#ffa040' } }); addObj(m, 'crate', p.tx + 3, p.ty + 2, { solid: 1 }); addObj(m, 'barrel', p.tx - 3, p.ty + 2, { solid: 1 }); p.obj = addObj(m, 'chest', p.tx, p.ty + 2, { poi: p.id }); }
    if (p.type === 'cave') { p.obj = addObj(m, 'cave', p.tx, p.ty, { poi: p.id }); for (let k = 0; k < 3; k++) addObj(m, B.rock === 'crystal' ? 'crystal' : 'rock', p.tx - 2 + k * 2, p.ty - 2, { solid: 1, v: p.rgn === 0 ? 2 : 0 }); }
    if (p.type === 'ruin') { addObj(m, 'ruin', p.tx, p.ty - 1, { solid: 1 }); addObj(m, 'pillar', p.tx - 2, p.ty, { solid: 1, v: 1 }); addObj(m, 'pillar', p.tx + 2, p.ty, { solid: 1 }); p.obj = addObj(m, 'chest', p.tx, p.ty + 1, { poi: p.id, v: R() < 0.3 ? 1 : 0 }); }
    if (p.type === 'shrine') { p.obj = addObj(m, 'shrine', p.tx, p.ty, { poi: p.id, solid: 1, light: { r: 30, c: '#80f0ff' } }); addObj(m, 'statue', p.tx - 2, p.ty + 1, { solid: 1 }); addObj(m, 'statue', p.tx + 2, p.ty + 1, { solid: 1 }); }
    if (p.type === 'den') { addObj(m, 'bones', p.tx, p.ty); addObj(m, 'rock', p.tx - 1, p.ty - 1, { solid: 1 }); addObj(m, 'bones', p.tx + 2, p.ty + 1); }
  }
  // árvores, pedras, arbustos, flores
  for (let y = 1; y < WH - 1; y++) for (let x = 1; x < WW - 1; x++) {
    const i = y * WW + x, t = m.t[i]; if (m.blk[i] || m.roads[i] || SOLIDT[t] || t === T.WATER || t === T.LAVA || t === T.FARM || t === T.ICE) continue;
    if (m.cities.some(c => Math.abs(c.cx - x) < (c.cap ? 9 : 7) && Math.abs(c.cy - y) < (c.cap ? 9 : 7))) continue;
    if (m.pois.some(p => Math.abs(p.tx - x) < 4 && Math.abs(p.ty - y) < 4)) continue;
    if (Math.hypot(tx - x, ty - y) < 7) continue;
    const rgn = m.region[i], B = REGION_BIOME[rgn], f = nB(x / 12 + 100, y / 12, 3), rr = R();
    let dens = B.dens * (f > 0.55 ? 4 : f > 0.45 ? 1.2 : 0.25);
    if (t === T.SAND) dens *= 0.3;
    if (rr < dens) { let tp = B.tree; if (rgn === 1 && R() < 0.3) tp = 'pine'; if (rgn === 4 && R() < 0.45) tp = 'oak'; if (rgn === 5 && R() < 0.3) tp = 'bigtree'; if (rgn === 6 && R() < 0.25) tp = 'oak'; if (rgn === 0 && R() < 0.15) tp = 'pine'; addObj(m, tp, x, y, { solid: 1, v: Math.floor(R() * 3) }); }
    else if (rr < dens + 0.012) addObj(m, B.rock, x, y, { solid: 1, v: rgn === 0 ? 2 : Math.floor(R() * 2) });
    else if (rr < dens + 0.03 && rgn !== OC && rgn !== 2) addObj(m, 'bush', x, y, { v: Math.floor(R() * 3), decal: 0 });
    else if (rr < dens + 0.034 && rgn === 2) addObj(m, 'bones', x, y, { decal: 1 });
    else if (rr < dens + 0.034 + (rgn === 4 ? 0.16 : rgn === 1 || rgn === 3 ? 0.07 : 0.015) && t !== T.SAND) { const K = decorKinds(rgn); if (K.length) addObj(m, pick2(R, K), x, y, { v: Math.floor(R() * 4), x: x * TS + 3 + R() * 10, y: y * TS + 8 + R() * 7 }); }
  }
  finalizeMap(m);
  m.explored = new Uint8Array(WW * WH);
  m.mini = buildMini(m);
  return m;
}
// A* simples com heap binário
function astar(m, a, b) {
  const W2 = m.w, N = m.w * m.h, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const cost = i => { const t = m.t[i]; if (t === T.DEEP) return 60; if (t === T.ROCK) return 14; if (t === T.WATER || t === T.LAVA) return 10; if (t === T.DIRT || t === T.COBBLE) return 0.6; if (t === T.FGRASS) return 2; return 1.2; };
  const heap = [], push = (i, f) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (; ;) { const l = k * 2 + 1, r = l + 1; let s = k; if (l < heap.length && heap[l][0] < heap[s][0]) s = l; if (r < heap.length && heap[r][0] < heap[s][0]) s = r; if (s === k) break; [heap[s], heap[k]] = [heap[k], heap[s]]; k = s; } } return top; };
  const si = a[1] * W2 + a[0], ti = b[1] * W2 + b[0]; g[si] = 0; push(si, 0);
  while (heap.length) {
    const [, i] = pop(); if (closed[i]) continue; closed[i] = 1; if (i === ti) break;
    const x = i % W2, y = (i / W2) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 1 || ny < 1 || nx >= m.w - 1 || ny >= m.h - 1) continue; const j = ny * W2 + nx; if (closed[j]) continue; const ng = g[i] + cost(j); if (ng < g[j]) { g[j] = ng; from[j] = i; push(j, ng + (Math.abs(nx - b[0]) + Math.abs(ny - b[1])) * 0.6); } }
  }
  if (from[ti] < 0) return null; const path = []; let k = ti; while (k >= 0) { path.push([k % W2, (k / W2) | 0]); k = from[k]; } return path;
}
function buildMini(m) {
  const [c, g] = mkCv(m.w, m.h), id = g.createImageData(m.w, m.h), d = id.data;
  for (let i = 0; i < m.w * m.h; i++) { const col = hexRGB(TILEPAL[m.t[i]][0]); d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255; }
  for (const o of m.objs) if (TREE_T[o.type]) { const i = Math.floor(o.y / TS) * m.w + Math.floor(o.x / TS); const col = o.type === 'maple' ? [150, 40, 52] : o.type === 'dead' ? [60, 44, 40] : o.type === 'snowpine' ? [70, 120, 90] : [40, 96, 50]; d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; }
  g.putImageData(id, 0, 0); return c;
}

// ---------- render de mapa ----------
let animT = 0;
function drawTiles(m, cx, cy) {
  const x0 = Math.max(0, Math.floor(cx / TS)), y0 = Math.max(0, Math.floor(cy / TS)), x1 = Math.min(m.w - 1, Math.floor((cx + LW) / TS)), y1 = Math.min(m.h - 1, Math.floor((cy + LH) / TS) + 1);
  const fr = Math.floor(animT * 3) % ATLAS_F;
  if (m.kind === 'world') { lc.fillStyle = TILEPAL[T.DEEP][0]; lc.fillRect(0, 0, LW, LH); }
  else { lc.fillStyle = '#0c0810'; lc.fillRect(0, 0, LW, LH); }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = m.t[y * m.w + x], v = ((x * 73856093) ^ (y * 19349663)) & 3, anim = t === T.WATER || t === T.DEEP || t === T.LAVA;
    const sx = x * TS - cx, sy = y * TS - cy;
    lc.drawImage(atlas, (v * ATLAS_F + (anim ? (fr + x + y) % ATLAS_F : 0)) * TS, t * TS, TS, TS, sx, sy, TS, TS);
    // bordas suaves: margem clara na água e espuma
    if (t === T.WATER || t === T.DEEP) {
      const up = m.get(x, y - 1), lf = m.get(x - 1, y), rt = m.get(x + 1, y), dn = m.get(x, y + 1), land = q => q !== T.WATER && q !== T.DEEP && q !== T.BRIDGE;
      lc.fillStyle = 'rgba(255,255,255,.55)';
      if (land(up)) { lc.fillRect(sx, sy, TS, 1); lc.fillStyle = 'rgba(0,0,0,.22)'; lc.fillRect(sx, sy + 1, TS, 2); lc.fillStyle = 'rgba(255,255,255,.55)'; }
      if (land(lf)) lc.fillRect(sx, sy, 1, TS); if (land(rt)) lc.fillRect(sx + TS - 1, sy, 1, TS); if (land(dn) && (fr + x) % 2) lc.fillRect(sx + 2, sy + TS - 1, TS - 4, 1);
      if (t === T.DEEP && m.kind === 'world') { if (m.get(x, y - 1) === T.WATER || m.get(x - 1, y) === T.WATER) { lc.fillStyle = 'rgba(80,140,210,.25)'; lc.fillRect(sx, sy, TS, TS); } }
    } else if (t === T.LAVA) { lc.fillStyle = 'rgba(255,220,120,.25)'; if (m.get(x, y - 1) !== T.LAVA) lc.fillRect(sx, sy, TS, 2); }
    else if (SOLIDT[t]) { const dn = m.get(x, y + 1); if (!SOLIDT[dn] && dn !== T.DEEP) drawFace(lc, t, sx, sy + TS - FACE_H + 2); }
    else {
      // transição: sombra sob paredes, mistura com tiles vizinhos diferentes
      const up = m.get(x, y - 1); if (SOLIDT[up] && up !== T.DEEP) { lc.fillStyle = 'rgba(0,0,0,.25)'; lc.fillRect(sx, sy, TS, 3); }
      if (m.kind === 'world') { const lf = m.get(x - 1, y); if (lf !== t && !SOLIDT[lf] && lf !== T.DEEP && lf !== T.WATER && lf > t) { lc.fillStyle = TILEPAL[lf][0]; for (let k = 0; k < 16; k += 2) lc.fillRect(sx, sy + k + ((x + k) & 1), 1 + ((k * 7 + y) % 3 === 0 ? 1 : 0), 1); } if (up !== t && !SOLIDT[up] && up !== T.DEEP && up !== T.WATER && up > t) { lc.fillStyle = TILEPAL[up][0]; for (let k = 0; k < 16; k += 2) lc.fillRect(sx + k + ((y + k) & 1), sy, 1, 1 + ((k * 5 + x) % 3 === 0 ? 1 : 0)); } }
    }
  }
  drawTint(m, cx, cy);
}
function objDraw(o, cx, cy, out) {
  if (o.type === 'castle') { const own = o.city >= 0 ? S.owners[o.city] : OC; const c = castleSprite(o.city >= 0 ? CITIES[o.city].cap : 1, own, o.city < 0 && S.tideKingDead); out.push({ y: o.y, img: c, x: Math.round(o.x - c.width / 2 - cx), yy: Math.round(o.y - c.height + 1 - cy) }); return; }
  let tp = o.type; if (tp === 'chest' && o.open) tp = 'chestopen'; if (tp === 'shrine' && o.used) { const c = objSprite('shrine', 1); out.push({ y: o.y, img: c, x: Math.round(o.x - c.width / 2 - cx), yy: Math.round(o.y - c.height - cy) }); return; }
  const c = objSprite(tp, o.v), tree = !!TREE_T[tp];
  if (tree) { const sh = treeShadow(Math.round(c.width * 0.9)); out.push({ y: -1e9, img: sh, x: Math.round(o.x - sh.width / 2 + 3 - cx), yy: Math.round(o.y - sh.height / 2 - 1 - cy) }); }
  out.push({ y: o.decal || DECOR_T[tp] === 1 && tp !== 'grass' && tp !== 'fern' ? -1e9 + 1 : o.y, img: c, x: Math.round(o.x - c.width / 2 - cx), yy: Math.round(o.y - c.height + 2 - cy), tree });
}
