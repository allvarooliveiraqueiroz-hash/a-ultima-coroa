// PROTOTYPE - NOT FOR PRODUCTION
// Visual 16-bit: árvores e folhagens com sombreamento pontilhado (dither), tiles ricos,
// luz de borda nos sprites, decoração de chão e camada de ambiente (raios de sol, sombras de nuvens).
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash2(x, y, s) { let h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
// luz de borda: topo claro, base escura — dá volume a qualquer sprite já contornado
function rimShade(c, up, dn) {
  const g = c.getContext('2d'), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data;
  const [or, og, ob] = hexRGB(OUT), solid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const a = d[i * 4 + 3] > 40; solid[i] = a ? ((d[i * 4 + 3] === 254 || (d[i * 4] === or && d[i * 4 + 1] === og && d[i * 4 + 2] === ob)) ? 2 : 1) : 0; }
  const U = up == null ? 26 : up, D = dn == null ? 30 : dn;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (solid[i] !== 1) continue;
    const above = y > 0 ? solid[i - w] : 0, below = y < h - 1 ? solid[i + w] : 0, left = x > 0 ? solid[i - 1] : 0;
    let k = 0; if (above !== 1) k += U; else if (left !== 1) k += U * 0.45; if (below !== 1) k -= D;
    if (!k) continue; for (let j = 0; j < 3; j++) d[i * 4 + j] = clamp(d[i * 4 + j] + k, 0, 255);
  }
  g.putImageData(id, 0, 0); return c;
}
// ---------- folhagem: bolhas sombreadas com luz vinda do alto à esquerda ----------
// blobs: [{x,y,r}] desenhados em ordem (o último fica por cima); pal: escuro -> claro
function shadeBlobs(g, w, h, blobs, pal, seed, opt) {
  opt = opt || {}; const id = g.getImageData(0, 0, w, h), d = id.data, n = pal.length, rgb = pal.map(hexRGB);
  const lx = -0.55, ly = -0.65, lz = 0.52;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = -1, bnx = 0, bny = 0;
    for (let b = blobs.length - 1; b >= 0; b--) {
      const B = blobs[b], dx = x + 0.5 - B.x, dy = (y + 0.5 - B.y) * (B.sq || 1), ang = Math.atan2(dy, dx);
      const rr = B.r * (1 + (opt.leafy === 0 ? 0 : 0.11) * Math.sin(ang * (opt.lobes || 7) + b * 2.1 + seed) + (opt.leafy === 0 ? 0 : 0.06) * (hash2(Math.round(ang * 6), b, seed) - 0.5));
      const dd = Math.hypot(dx, dy); if (dd <= rr) { best = b; bnx = dx / rr; bny = dy / rr; break; }
    }
    if (best < 0) continue;
    const nz = Math.sqrt(Math.max(0, 1 - bnx * bnx - bny * bny));
    let l = bnx * lx + bny * ly + nz * lz; l = (l * 0.5 + 0.5) * 0.86; // 0..1
    l += (hash2(x, y, seed) - 0.5) * (opt.grain == null ? 0.22 : opt.grain); // textura de folhas
    if (opt.depth) l -= (best < opt.depth ? 0.18 : 0); // bolhas de trás mais escuras
    if (opt.fade) l -= Math.max(0, (y / h - opt.fade)) * 0.6; // base da copa na sombra
    let t = clamp(l, 0, 0.999) * n; const ti = Math.floor(t), fr = t - ti; let k = ti + (fr > bay(x, y) ? 1 : 0); k = clamp(k, 0, n - 1);
    const i = (y * w + x) * 4; d[i] = rgb[k][0]; d[i + 1] = rgb[k][1]; d[i + 2] = rgb[k][2]; d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0);
}
function trunk(g, x, y, w, h, base) {
  const P = [shade(base, -38), shade(base, -18), base, shade(base, 22)];
  for (let j = 0; j < h; j++) { const flare = j > h - 4 ? (j - (h - 4)) : 0; for (let i = -flare; i < w + flare; i++) { const f = (i + flare) / (w + flare * 2); let k = f < 0.25 ? 3 : f < 0.55 ? 2 : f < 0.8 ? 1 : 0; if (hash2(i, j, 7) < 0.12) k = Math.max(0, k - 1); g.fillStyle = P[k]; g.fillRect(x + i, y + j, 1, 1); } }
  for (let j = 2; j < h - 3; j += 3) { g.fillStyle = P[0]; g.fillRect(x + 1 + (j % 2), y + j, 1, 2); }
}
const LEAF = {
  oak: [['#0e2a1e', '#18432a', '#25603a', '#3a7f40', '#5aa24a', '#8cc85a', '#c2e27a'], ['#122a1a', '#1d4626', '#2c6430', '#46843a', '#6ca848', '#9ccc5c', '#d0e88a']],
  forest: [['#08201e', '#0f352e', '#164a3a', '#21664a', '#348656', '#55a864', '#8ccc7a'], ['#0a1e22', '#103632', '#18503e', '#246c4c', '#3c8e58', '#62b26a', '#9ed684']],
  pine: [['#081c1c', '#0f302c', '#174636', '#215e40', '#2f7a4a', '#4a9a58', '#78bc6c']],
  maple: [['#2a0810', '#4a0e1a', '#701628', '#962036', '#c03040', '#e05a50', '#ff9a80'], ['#2a0a18', '#480f24', '#6e1830', '#982440', '#c8364a', '#ea6a5a', '#ffb090']],
  bush: [['#10301c', '#1c4a28', '#2c6a34', '#46903e', '#6cb24c', '#a0d468']],
};
function gen16(type, v) {
  let c, g; const mk = (w, h) => { [c, g] = mkCv(w, h); };
  v = v || 0;
  if (type === 'oak' || type === 'bigtree' || type === 'maple') {
    const big = type === 'bigtree', W = big ? 40 : 30, H = big ? 50 : 38; mk(W + 2, H + 2);
    const pal = type === 'maple' ? LEAF.maple[v % 2] : big ? LEAF.forest[v % 2] : LEAF.oak[v % 2], cx = (W + 2) / 2, top = 1;
    const th = big ? 18 : 13, tw = big ? 6 : 4; trunk(g, Math.round(cx - tw / 2), H + 1 - th, tw, th, big ? '#6a4a30' : '#7a5232');
    const R = seeded(type.length * 13 + v * 31 + 5), cr = big ? 17 : 12.5, ccy = top + cr + 1;
    const blobs = [];
    for (let i = 0; i < (big ? 6 : 5); i++) { const a = Math.PI + (i / ((big ? 6 : 5) - 1)) * Math.PI; blobs.push({ x: cx + Math.cos(a) * cr * 0.62, y: ccy + 4 + Math.abs(Math.sin(a)) * 2 + 3, r: cr * 0.48 + R() * 1.5 }); }
    for (let i = 0; i < 4; i++) { const a = -Math.PI * 0.9 + i * 0.6; blobs.push({ x: cx + Math.cos(a) * cr * 0.45, y: ccy + Math.sin(a) * cr * 0.4, r: cr * 0.5 + R() * 1.4 }); }
    blobs.push({ x: cx - cr * 0.2, y: ccy - cr * 0.15, r: cr * 0.55 });
    shadeBlobs(g, W + 2, H + 2, blobs, pal, v * 3 + (big ? 11 : 1), { depth: big ? 6 : 5, fade: 0.55, lobes: big ? 9 : 7 });
    if (v === 2 && !big && type !== 'maple') { const fr = seeded(9); for (let i = 0; i < 6; i++) { const x = Math.round(cx - 9 + fr() * 18), y = Math.round(ccy - 6 + fr() * 12); g.fillStyle = '#d83a3a'; g.fillRect(x, y, 2, 2); g.fillStyle = '#ff8a7a'; g.fillRect(x, y, 1, 1); } }
    return outline(c, '#08140f');
  }
  if (type === 'pine' || type === 'snowpine') {
    const W = 22, H = 40; mk(W + 2, H + 2); const cx = (W + 2) / 2; trunk(g, Math.round(cx - 2), H - 7, 4, 8, '#5e3e26');
    const pal = LEAF.pine[0], blobs = [];
    for (let i = 0; i < 5; i++) { const y = 6 + i * 6.2, r = 4 + i * 1.9; blobs.push({ x: cx, y: y + r * 0.35, r, sq: 1.5 }); }
    shadeBlobs(g, W + 2, H + 2, blobs, pal, 4 + v, { lobes: 11, fade: 0.7 });
    // ponta
    g.fillStyle = pal[3]; g.fillRect(Math.round(cx) - 1, 1, 2, 4); g.fillStyle = pal[5]; g.fillRect(Math.round(cx) - 1, 1, 1, 3);
    if (type === 'snowpine') { const id = g.getImageData(0, 0, W + 2, H + 2), d = id.data; for (let y = 1; y < H + 1; y++) for (let x = 0; x < W + 2; x++) { const i = (y * (W + 2) + x) * 4, up = ((y - 1) * (W + 2) + x) * 4; if (d[i + 3] && (!d[up + 3] || (y > 2 && !d[up - (W + 2) * 4 + 3] && hash2(x, y, 3) < 0.6)) && y < H - 8) { const s = hash2(x, y, 1) < 0.3 ? [214, 228, 240] : [244, 250, 255]; d[i] = s[0]; d[i + 1] = s[1]; d[i + 2] = s[2]; } } g.putImageData(id, 0, 0); }
    return outline(c, '#08140f');
  }
  if (type === 'dead') {
    const W = 22, H = 30; mk(W + 2, H + 2); const cx = Math.round((W + 2) / 2) - 2; trunk(g, cx, 12, 4, H - 11, '#4a3634');
    const R = seeded(55 + v), br = (x, y, a, len, w) => { for (let j = 0; j < len; j++) { const xx = Math.round(x + Math.cos(a) * j), yy = Math.round(y + Math.sin(a) * j); g.fillStyle = '#5e4642'; g.fillRect(xx, yy, w, 1); g.fillStyle = '#2e2022'; g.fillRect(xx, yy + 1, w, 1); if (j === len - 1 && R() < 0.6) { g.fillStyle = '#5e4642'; g.fillRect(xx + (Math.cos(a) > 0 ? 1 : -1), yy - 1, 1, 1); } } };
    br(cx + 1, 14, -Math.PI / 2 - 0.5, 10, 2); br(cx + 2, 13, -Math.PI / 2 + 0.55, 10, 2); br(cx + 1, 18, Math.PI + 0.35, 7, 1); br(cx + 3, 17, -0.3, 8, 1); br(cx - 2, 8, -Math.PI / 2 - 1.1, 5, 1); br(cx + 6, 8, -0.6, 5, 1);
    if (v === 2) { g.fillStyle = '#ff7030'; g.fillRect(cx + 1, 22, 1, 1); g.fillStyle = '#ffb050'; g.fillRect(cx + 2, 22, 1, 1); }
    return outline(c, '#120a0c');
  }
  if (type === 'palm') {
    const W = 26, H = 34; mk(W + 2, H + 2); const bend = v === 1 ? -1 : 1;
    for (let i = 0; i < 11; i++) { const y = H - i * 2.2, x = Math.round(W / 2 + bend * Math.pow(i / 11, 2) * 4); const cols = ['#5a3e24', '#7a5632', '#9a7444', '#b48e5a']; for (let k = 0; k < 4; k++) { g.fillStyle = cols[k === 0 ? 3 : k === 3 ? 0 : (i % 2 ? 1 : 2)]; g.fillRect(x - 1 + k, Math.round(y) - 2, 1, 3); } }
    const tx = Math.round(W / 2 + bend * 4) + 1, ty = 9, pal = ['#0e3a22', '#185a2e', '#267a36', '#3c9a40', '#62b84c', '#98d468'];
    for (let f = 0; f < 7; f++) { const a = -Math.PI / 2 + (f - 3) * 0.55, len = 11 + (f % 2) * 2; for (let j = 0; j <= len; j++) { const t = j / len, x = tx + Math.cos(a) * j, y = ty + Math.sin(a) * j * 0.6 + t * t * 8; const k = clamp(Math.round(5 - t * 3 - (f === 0 || f === 6 ? 1 : 0)), 0, 5); g.fillStyle = pal[k]; g.fillRect(Math.round(x), Math.round(y), 1, 1); if (j > 2 && j < len - 1) { g.fillStyle = pal[Math.max(0, k - 2)]; g.fillRect(Math.round(x), Math.round(y) + 1, 1, 1); g.fillStyle = pal[Math.max(0, k - 1)]; g.fillRect(Math.round(x + (Math.cos(a) > 0 ? 0 : 0)), Math.round(y) + 2, 1, 1); } } }
    g.fillStyle = '#6a4a2a'; g.fillRect(tx - 2, ty + 1, 2, 2); g.fillRect(tx + 1, ty + 1, 2, 2); g.fillStyle = '#9a7040'; g.fillRect(tx - 2, ty + 1, 1, 1); g.fillRect(tx + 1, ty + 1, 1, 1);
    return outline(c, '#08140f');
  }
  if (type === 'bush') {
    mk(16, 12); const pal = LEAF.bush[0]; shadeBlobs(g, 16, 12, [{ x: 5, y: 7, r: 4.5 }, { x: 11, y: 7, r: 4.5 }, { x: 8, y: 5, r: 5 }], pal, v * 5 + 2, { fade: 0.7, lobes: 6 });
    if (v === 2) { [[4, 5], [10, 4], [8, 8]].forEach(([x, y]) => { g.fillStyle = '#e84a5a'; g.fillRect(x, y, 2, 2); g.fillStyle = '#ffb0b8'; g.fillRect(x, y, 1, 1); }); }
    if (v === 1) { [[3, 4], [12, 6], [7, 2]].forEach(([x, y]) => { g.fillStyle = '#f4f0d0'; g.fillRect(x, y, 1, 1); }); }
    return outline(c, '#08140f');
  }
  if (type === 'rock') {
    mk(14, 11); const pal = v === 2 ? ['#4a5262', '#6a7486', '#8e98aa', '#b4bccb', '#dfe6f0'] : v === 1 ? ['#3a3a48', '#565666', '#767688', '#9a9aac', '#c4c4d2'] : ['#3a3440', '#55505e', '#736c7c', '#958e9e', '#bdb6c6'];
    shadeBlobs(g, 14, 11, [{ x: 5, y: 7, r: 4.5, sq: 1.2 }, { x: 9, y: 6.5, r: 4.5, sq: 1.2 }, { x: 7, y: 5, r: 4 }], pal, 9 + v, { leafy: 0, grain: 0.12 });
    if (v === 2) { const id = g.getImageData(0, 0, 14, 11), d = id.data; for (let y = 0; y < 6; y++) for (let x = 0; x < 14; x++) { const i = (y * 14 + x) * 4; if (d[i + 3] && (y === 0 || !d[i - 56 + 3])) { d[i] = d[i + 1] = 246; d[i + 2] = 255; if (y < 10) { const j = i + 56; if (d[j + 3]) { d[j] = 226; d[j + 1] = 236; d[j + 2] = 246; } } } } g.putImageData(id, 0, 0); }
    if (v === 0) { g.fillStyle = '#4e8a3a'; g.fillRect(3, 9, 3, 1); g.fillRect(9, 8, 2, 1); }
    return outline(c);
  }
  // decoração de chão (não sólida)
  if (type === 'grass') {
    mk(12, 9); const cols = v % 3 === 0 ? ['#1e5a2e', '#2f7a3a', '#4e9a44', '#86c45a'] : v % 3 === 1 ? ['#1a4a34', '#246446', '#3a8452', '#6cb466'] : ['#5a6a2a', '#7a8a34', '#a0aa48', '#c8c86a'];
    const R = seeded(77 + v); for (let i = 0; i < 9; i++) { const x = 1 + Math.floor(R() * 10), hh = 4 + Math.floor(R() * 5), lean = R() < 0.5 ? -1 : 1; for (let j = 0; j < hh; j++) { const xx = x + (j > hh * 0.6 ? lean : 0); g.fillStyle = cols[j < 2 ? 0 : j < hh * 0.5 ? 1 : j < hh - 1 ? 2 : 3]; g.fillRect(xx, 8 - j, 1, 1); } }
    return c;
  }
  if (type === 'flowers') {
    mk(12, 7); const fc = [['#f0d040', '#fff4a0'], ['#e86a8a', '#ffc0d0'], ['#9a8af0', '#d8d0ff'], ['#f4f4f4', '#ffffff']][v % 4]; const R = seeded(31 + v);
    for (let i = 0; i < 5; i++) { const x = 1 + Math.floor(R() * 9), y = 2 + Math.floor(R() * 4); g.fillStyle = '#2e6a32'; g.fillRect(x, y + 1, 1, 2); g.fillStyle = fc[0]; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = fc[1]; g.fillRect(x, y - 1, 1, 1); g.fillStyle = '#e0a020'; g.fillRect(x, y, 1, 1); }
    return c;
  }
  if (type === 'fern') {
    mk(14, 10); const cols = ['#123e2a', '#1e5a36', '#2f7a44', '#56a25a']; for (let s = 0; s < 5; s++) { const a = Math.PI + 0.35 + s * 0.6; for (let j = 0; j < 7; j++) { const x = Math.round(7 + Math.cos(a) * j), y = Math.round(9 + Math.sin(a) * j * 0.8 + (j * j) * 0.06); g.fillStyle = cols[Math.min(3, j >> 1)]; g.fillRect(x, y, 1, 1); if (j % 2) { g.fillStyle = cols[Math.min(3, (j >> 1) + 1)]; g.fillRect(x, y - 1, 1, 1); } } }
    return c;
  }
  if (type === 'mush') {
    mk(8, 7); const cap = v % 2 ? ['#a82a2a', '#e04a3a'] : ['#8a5a2a', '#c08040']; g.fillStyle = '#e8dcc0'; g.fillRect(3, 4, 2, 3); g.fillStyle = cap[0]; g.fillRect(1, 2, 6, 2); g.fillRect(2, 1, 4, 1); g.fillStyle = cap[1]; g.fillRect(2, 1, 3, 2); g.fillStyle = '#fff'; g.fillRect(3, 1, 1, 1); if (v % 2) g.fillRect(5, 2, 1, 1);
    return outline(c);
  }
  if (type === 'log') {
    mk(22, 9); for (let x = 3; x < 20; x++) for (let y = 2; y < 8; y++) { const k = y < 3 ? '#9a6e44' : y < 5 ? '#7a5434' : y < 7 ? '#5e3e26' : '#432a18'; g.fillStyle = hash2(x, y, 5) < 0.1 ? '#432a18' : k; g.fillRect(x, y, 1, 1); }
    g.fillStyle = '#b48a5a'; g.fillRect(19, 2, 3, 6); g.fillStyle = '#8a6040'; g.fillRect(20, 4, 1, 2); g.fillStyle = '#3e7a3a'; g.fillRect(6, 1, 5, 2); g.fillStyle = '#62a24a'; g.fillRect(7, 1, 3, 1);
    return outline(c);
  }
  if (type === 'stump') {
    mk(12, 9); g.fillStyle = '#5e3e26'; g.fillRect(1, 3, 10, 6); g.fillStyle = '#7a5434'; g.fillRect(1, 3, 3, 6); g.fillStyle = '#c09a64'; g.fillRect(1, 1, 10, 3); g.fillStyle = '#9a7448'; g.fillRect(3, 2, 6, 1); g.fillStyle = '#3e7a3a'; g.fillRect(0, 8, 4, 1);
    return outline(c);
  }
  return null;
}
const TREE_T = { maple: 1, oak: 1, bigtree: 1, pine: 1, snowpine: 1, palm: 1, dead: 1 };
const DECOR_T = { grass: 1, flowers: 1, fern: 1, mush: 1, log: 0, stump: 0 };
const SHADC = {};
function treeShadow(w) {
  if (SHADC[w]) return SHADC[w]; const h = Math.max(4, Math.round(w * 0.32)); const [c, g] = mkCv(w, h); const d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x + 0.5 - w / 2) / (w / 2), dy = (y + 0.5 - h / 2) / (h / 2), r = dx * dx + dy * dy; if (r > 1) continue; const a = r < 0.55 ? 0.42 : (bay(x, y) < 0.5 ? 0.42 : 0); if (!a) continue; const i = (y * w + x) * 4; d.data[i] = 6; d.data[i + 1] = 22; d.data[i + 2] = 20; d.data[i + 3] = a * 255; }
  g.putImageData(d, 0, 0); SHADC[w] = c; return c;
}
// ---------- tiles mais ricos ----------
const TILE16 = {
  [T.GRASS]: ['#2e6a30', '#3a8236', '#4a9a3c', '#62b048', '#8ccc5c'],
  [T.FGRASS]: ['#163e2e', '#1e5236', '#286a40', '#38824a', '#5aa45a'],
  [T.DGRASS]: ['#6a6a34', '#848444', '#a0a050', '#b8b864', '#d6d282'],
  [T.SNOW]: ['#a8bcd6', '#c4d4e6', '#dce6f2', '#eef4fa', '#ffffff'],
  [T.SAND]: ['#a88a5a', '#c4a670', '#dcc28a', '#ead6a2', '#f6e8c0'],
  [T.DIRT]: ['#5e4630', '#7a5c3c', '#957548', '#ad8d5a', '#c6a672'],
  [T.ASH]: ['#2e2426', '#3e3234', '#4e4042', '#625254', '#7a6668'],
  [T.ROCK]: ['#3a3444', '#4a4456', '#5c5668', '#706a7c', '#8a8496'],
  [T.WALL]: ['#56505e', '#66606e', '#77717f', '#88828f', '#9c96a2'],
  [T.CAVE]: ['#2e2624', '#3a302c', '#463a34', '#54463e', '#64544a'],
  [T.WASTE]: ['#3a3844', '#4a4856', '#5c5a68', '#706e7c', '#8a8896'],
};
function enrichAtlas(g) {
  for (const id in TILE16) {
    const n = +id, P = TILE16[id], rgb = P.map(hexRGB);
    for (let v = 0; v < ATLAS_V; v++) for (let f = 0; f < ATLAS_F; f++) {
      const x0 = (v * ATLAS_F + f) * TS, y0 = n * TS, img = g.getImageData(x0, y0, TS, TS), d = img.data, s = n * 17 + v * 5;
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        // ruído periódico (o tile se repete sem costura)
        const a = (x / TS) * TAU, b = (y / TS) * TAU;
        let l = 0.5 + 0.16 * Math.sin(a + v * 1.7) * Math.cos(b * 2 + v) + 0.12 * Math.sin(a * 2 + b + s) + (hash2(x, y, s) - 0.5) * 0.34;
        const t = clamp(l, 0, 0.999) * 4, ti = Math.floor(t); let k = clamp(ti + ((t - ti) > bay(x, y) ? 1 : 0), 0, 3);
        const i = (y * TS + x) * 4; d[i] = rgb[k][0]; d[i + 1] = rgb[k][1]; d[i + 2] = rgb[k][2];
      }
      g.putImageData(img, x0, y0);
      const r = seeded(s * 13 + 1), px = (x, y, k) => { g.fillStyle = P[k]; g.fillRect(x0 + (x & 15), y0 + (y & 15), 1, 1); };
      if (n === T.GRASS || n === T.FGRASS || n === T.DGRASS) {
        for (let i = 0; i < 7; i++) { const x = Math.floor(r() * 16), y = 2 + Math.floor(r() * 13); px(x, y, 0); px(x, y - 1, 3); px(x + 1, y - 2, 4); px(x - 1, y - 1, 3); }
        for (let i = 0; i < 4; i++) { const x = Math.floor(r() * 16), y = Math.floor(r() * 16); px(x, y, 1); px(x + 1, y, 1); }
        if (n === T.GRASS && v === 3) { const x = 3 + Math.floor(r() * 9), y = 3 + Math.floor(r() * 9), fc = pick2(r, ['#f4e070', '#f08aa8', '#ffffff', '#b0a8ff']); g.fillStyle = fc; g.fillRect(x0 + x, y0 + y, 1, 1); g.fillRect(x0 + x + 2, y0 + y + 1, 1, 1); g.fillStyle = '#ffe9a0'; g.fillRect(x0 + x + 1, y0 + y + 4, 1, 1); }
      } else if (n === T.DIRT || n === T.SAND) {
        for (let i = 0; i < (n === T.DIRT ? 5 : 3); i++) { const x = Math.floor(r() * 15), y = Math.floor(r() * 15); px(x, y, 4); px(x + 1, y, 3); px(x, y + 1, 1); px(x + 1, y + 1, 0); }
        if (n === T.SAND) for (let i = 0; i < 2; i++) { const x = Math.floor(r() * 12), y = Math.floor(r() * 14); for (let k = 0; k < 4; k++) px(x + k, y + (k === 1 || k === 2 ? 0 : 1), 1); }
      } else if (n === T.SNOW) {
        for (let i = 0; i < 3; i++) { const x = Math.floor(r() * 16), y = Math.floor(r() * 16); px(x, y, 4); }
        if (f === v % 4) px(Math.floor(r() * 16), Math.floor(r() * 16), 4);
      } else if (n === T.ROCK) { for (let i = 0; i < 3; i++) { const x = Math.floor(r() * 12), y = Math.floor(r() * 12); px(x, y, 4); px(x + 1, y, 4); px(x, y + 1, 3); px(x + 2, y + 1, 1); px(x + 1, y + 2, 0); px(x + 2, y + 2, 0); } }
      else if (n === T.WALL) { g.fillStyle = P[4]; g.fillRect(x0, y0, 16, 1); for (let y = 4; y < 16; y += 5) { g.fillStyle = P[0]; g.fillRect(x0, y0 + y, 16, 1); g.fillRect(x0 + ((y / 5 | 0) % 2 ? 4 : 11), y0 + y - 4, 1, 4); } }
      else if (n === T.ASH) { if (v === 2) { g.fillStyle = '#ff7030'; g.fillRect(x0 + 5, y0 + 9, 1, 1); g.fillStyle = '#ffb050'; g.fillRect(x0 + 6, y0 + 9, 1, 1); } }
    }
  }
  // pedras arredondadas no calçamento
  for (const n of [T.COBBLE, T.STONE]) for (let v = 0; v < ATLAS_V; v++) for (let f = 0; f < ATLAS_F; f++) {
    const x0 = (v * ATLAS_F + f) * TS, y0 = n * TS, base = n === T.COBBLE ? '#8a8690' : '#6c6874', r = seeded(n * 31 + v * 7);
    g.fillStyle = shade(base, -48); g.fillRect(x0, y0, TS, TS);
    const rows = [[0, 5], [5, 6], [11, 5]];
    rows.forEach(([ry, rh], j) => { let x = -(j % 2 ? 3 : 0) - Math.floor(r() * 2); while (x < 16) { const w = 5 + Math.floor(r() * 3), c = shade(base, (r() - 0.5) * 22);
      for (let yy = 0; yy < rh - 1; yy++) for (let xx = 0; xx < w - 1; xx++) { const X = x + xx, Y = ry + yy; if (X < 0 || X > 15) continue; if ((xx === 0 || xx === w - 2) && (yy === 0 || yy === rh - 2)) continue; let col = c; if (yy === 0 || xx === 0) col = shade(c, 22); else if (yy === rh - 2 || xx === w - 2) col = shade(c, -24); else if (hash2(X, Y, v) < 0.15) col = shade(c, -10); g.fillStyle = col; g.fillRect(x0 + X, y0 + Y, 1, 1); }
      x += w; } });
    if (v === 2) { g.fillStyle = '#3e6a34'; g.fillRect(x0 + 4, y0 + 10, 2, 1); g.fillRect(x0 + 11, y0 + 4, 1, 1); }
  }
  // água: profundidade em faixas pontilhadas e brilhos animados
  for (const n of [T.WATER, T.DEEP]) for (let v = 0; v < ATLAS_V; v++) for (let f = 0; f < ATLAS_F; f++) {
    const x0 = (v * ATLAS_F + f) * TS, y0 = n * TS, P = n === T.WATER ? ['#1e4c8a', '#28609e', '#3474b2', '#4a8ccc', '#8ac4ec'] : ['#142e66', '#1a3a78', '#22488a', '#2c5aa0', '#5a8ccc'], rgb = P.map(hexRGB), img = g.getImageData(x0, y0, TS, TS), d = img.data;
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const a = (x / TS) * TAU, b = (y / TS) * TAU, ph = f / ATLAS_F * TAU; let l = 0.45 + 0.18 * Math.sin(a + b * 2 + ph + v) + 0.1 * Math.sin(a * 2 - b + ph * 2) + (hash2(x, y, v) - 0.5) * 0.1; const t = clamp(l, 0, 0.999) * 3, ti = Math.floor(t), k = clamp(ti + ((t - ti) > bay(x, y) ? 1 : 0), 0, 3); const i = (y * TS + x) * 4; d[i] = rgb[k][0]; d[i + 1] = rgb[k][1]; d[i + 2] = rgb[k][2]; }
    g.putImageData(img, x0, y0); const r = seeded(n * 5 + v * 3 + f);
    for (let i = 0; i < 2; i++) { const x = Math.floor(r() * 13), y = Math.floor(r() * 15); g.fillStyle = P[4]; g.fillRect(x0 + x, y0 + y, 3, 1); g.fillStyle = P[3]; g.fillRect(x0 + x + 3, y0 + y, 1, 1); }
  }
}
// mapa de tons: manchas de luz e sombra suaves sobre o terreno (feito uma vez por mapa)
function tintMap(m) {
  if (m.tintCv !== undefined) return m.tintCv;
  if (m.kind !== 'world' && !m.outdoor) { m.tintCv = null; return null; }
  const [c, g] = mkCv(m.w, m.h), d = g.createImageData(m.w, m.h), nz = mkNoise(m.w * 7 + m.h), sh = new Float32Array(m.w * m.h);
  for (const o of m.objs) if (TREE_T[o.type]) { const tx = Math.floor(o.x / TS), ty = Math.floor(o.y / TS); for (let dy = -2; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) { const x = tx + dx, y = ty + dy; if (x >= 0 && y >= 0 && x < m.w && y < m.h) sh[y * m.w + x] += 0.16 / (1 + Math.abs(dx) + Math.abs(dy)); } }
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const i = y * m.w + x, t = m.t[i]; if (SOLIDT[t] || t === T.WATER || t === T.DEEP || t === T.LAVA) continue;
    const n = nz(x / 9, y / 9, 3), s = Math.min(0.55, sh[i]), j = i * 4;
    if (n > 0.56 && s < 0.1) { d.data[j] = 255; d.data[j + 1] = 236; d.data[j + 2] = 150; d.data[j + 3] = (n - 0.56) * 260; }
    else { const a = Math.max(0, 0.5 - n) * 0.5 + s; d.data[j] = 4; d.data[j + 1] = 24; d.data[j + 2] = 26; d.data[j + 3] = Math.min(150, a * 255); }
  }
  g.putImageData(d, 0, 0); m.tintCv = c; return c;
}
function drawTint(m, cx, cy) {
  const c = tintMap(m); if (!c) return;
  const x0 = Math.max(0, Math.floor(cx / TS) - 1), y0 = Math.max(0, Math.floor(cy / TS) - 1), x1 = Math.min(m.w, Math.ceil((cx + LW) / TS) + 1), y1 = Math.min(m.h, Math.ceil((cy + LH) / TS) + 1);
  lc.save(); lc.imageSmoothingEnabled = true; lc.drawImage(c, x0, y0, x1 - x0, y1 - y0, x0 * TS - cx + 8, y0 * TS - cy + 8, (x1 - x0) * TS, (y1 - y0) * TS); lc.restore();
}
// ---------- ambiente: sombras de nuvem, raios de sol, gradação de cor ----------
let CLOUD = null;
function cloudTex() {
  if (CLOUD) return CLOUD; const n = 24, [s, sg] = mkCv(n, n), d = sg.createImageData(n, n), R = seeded(4242);
  const v = Array.from({ length: n * n }, () => R());
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0; for (let k = -1; k <= 1; k++) for (let q = -1; q <= 1; q++) a += v[((y + k + n) % n) * n + ((x + q + n) % n)]; a /= 9; const i = (y * n + x) * 4, sh = a > 0.56 ? 255 - Math.min(110, (a - 0.56) * 900) : 255; d.data[i] = sh * 0.92; d.data[i + 1] = sh * 0.96; d.data[i + 2] = sh; d.data[i + 3] = 255; }
  sg.putImageData(d, 0, 0); const [c, g] = mkCv(256, 256); g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, n, n, 0, 0, 256, 256);
  // repete a borda para costura: desenha deslocado
  CLOUD = c; return c;
}
const GRADE = { 0: ['#b8d8ff', 0.22], 1: ['#ffe2a0', 0.16], 2: ['#ff8a5a', 0.2], 3: ['#ffd890', 0.2], 4: ['#7ad8b0', 0.22], 5: ['#c070e0', 0.26], 6: ['#e0c090', 0.18], 9: ['#b0a0d8', 0.22] };
function regionOf(x, y) { if (!G || G.map.kind !== 'world') return G && G.map.rgn != null ? G.map.rgn : 1; return G.map.region[clamp(Math.floor(y / TS), 0, WH - 1) * WW + clamp(Math.floor(x / TS), 0, WW - 1)]; }
let AMBB = null;
function ambBuf() { if (!AMBB) AMBB = document.createElement('canvas'); const w = Math.ceil(LW / 2), h = Math.ceil(LH / 2); if (AMBB.width !== w || AMBB.height !== h) { AMBB.width = w; AMBB.height = h; } return AMBB; }
function drawAmbient(cx, cy) {
  const m = G.map; if (m.kind !== 'world' && !m.outdoor) return;
  const day = 1 - Math.min(1, darkness() * 1.4); const rg = P ? regionOf(P.x, P.y) : 1;
  // sombras de nuvens + tom filtrado por folhas: juntos num buffer de meia resolução, aplicados num só passe 'multiply'
  if (day > 0.05) {
    const B = ambBuf(), g = B.getContext('2d'), c = cloudTex(), ox = ((-(cx * 0.9) - animT * 7) % 256 + 256) % 256, oy = ((-(cy * 0.9) - animT * 3) % 256 + 256) % 256;
    const tcol = rg === 0 ? '#dfe6f2' : rg === 2 || rg === OC ? '#e6d8d8' : rg === 5 ? '#d8c8e8' : rg === 6 ? '#e6e0d6' : '#d6e6dc';
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = mix('#ffffff', tcol, Math.min(1, day * (rg === 4 ? 0.75 : 0.5))); g.fillRect(0, 0, B.width, B.height);
    g.setTransform(B.width / LW, 0, 0, B.height / LH, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.55 * day; g.imageSmoothingEnabled = true;
    for (let y = oy - 256; y < LH; y += 256) for (let x = ox - 256; x < LW; x += 256) g.drawImage(c, x, y);
    lc.save(); lc.globalCompositeOperation = 'multiply'; lc.drawImage(B, 0, 0, LW, LH); lc.restore();
  }
  // raios de sol diagonais
  if (day > 0.2 && rg !== 2 && rg !== OC && rg !== 5) {
    lc.save(); lc.globalCompositeOperation = 'screen'; const nR = rg === 4 ? 5 : 3, span = LW + 160;
    for (let i = 0; i < nR; i++) {
      const base = ((i * 151 + 40 - cx * 0.35 + animT * 3) % span + span) % span - 80, wTop = 10 + (i % 3) * 6, wBot = wTop * 2.6, a = (0.13 + 0.06 * Math.sin(animT * 0.6 + i * 1.7)) * day * (rg === 4 ? 1.35 : 1);
      const gr = lc.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, `rgba(255,244,190,${a})`); gr.addColorStop(0.7, `rgba(255,236,170,${a * 0.35})`); gr.addColorStop(1, 'rgba(255,236,170,0)');
      lc.fillStyle = gr; lc.beginPath(); lc.moveTo(base, -4); lc.lineTo(base + wTop, -4); lc.lineTo(base + wTop + LH * 0.55 + wBot, LH); lc.lineTo(base + LH * 0.55, LH); lc.closePath(); lc.fill();
    }
    lc.restore();
  }
  // gradação de cor por região
  const gc = GRADE[rg]; if (gc) { lc.save(); lc.globalCompositeOperation = 'soft-light'; lc.globalAlpha = gc[1] * (0.4 + day * 0.6); lc.fillStyle = gc[0]; lc.fillRect(0, 0, LW, LH); lc.restore(); }
}
// partículas de pólen/poeira iluminadas quando não há clima
function drawMotes(dt) {
  if (!G || (G.map.kind !== 'world' && !G.map.outdoor)) return; const day = 1 - Math.min(1, darkness() * 1.4); if (day < 0.3) return;
  if (!G.motes) G.motes = Array.from({ length: 34 }, () => ({ x: rng() * LW, y: rng() * LH, s: rng() }));
  const dx = G.cam.dx || 0, dy = G.cam.dy || 0;
  for (const p of G.motes) { p.x += Math.sin(animT * 0.7 + p.s * 30) * 5 * dt - dx; p.y += (Math.cos(animT * 0.5 + p.s * 20) * 4 - 2) * dt - dy; if (p.y > LH) p.y -= LH; if (p.y < 0) p.y += LH; if (p.x > LW) p.x -= LW; if (p.x < 0) p.x += LW;
    const a = (0.35 + 0.35 * Math.sin(animT * 2 + p.s * 40)) * day; lc.fillStyle = `rgba(255,248,200,${a})`; lc.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); if (p.s > 0.8) { lc.fillStyle = `rgba(255,248,200,${a * 0.35})`; lc.fillRect(Math.round(p.x) - 1, Math.round(p.y), 3, 1); lc.fillRect(Math.round(p.x), Math.round(p.y) - 1, 1, 3); } }
}
// ---------- heróis 16-bit: corpo maior, rampas de 4 tons, rosto, roupa própria de cada classe ----------
function ramp(c) { return [shade(c, -48), shade(c, -24), c, shade(c, 30)]; }
const HERO_OUT = {
  guerreiro: { body: '#8892a0', legs: '#5c6472', boots: '#3a2e26', tab: 1, paul: 1 },
  arqueiro: { body: '#8a5c36', legs: '#5a4630', boots: '#3e2c1e', cowl: '#3e6a3a', quiver: 1, bracer: 1 },
  mago: { body: '#4a3a8a', legs: '#3a2e6a', boots: '#2a2030', robe: 1 },
  assassino: { body: '#34303e', legs: '#26232e', boots: '#1a1820', mask: 1, sash: 1 },
  paladino: { body: '#d8d0b0', legs: '#a8a090', boots: '#5a4a3a', tab: 1, paul: 1, gold: 1 },
};
// estilo Assino Guerreiro: armadura escura com detalhes rubros
const NINJA_OUT = { body: '#2e2a38', legs: '#24202c', boots: '#16141c', tab: 0, paul: 1, gold: 0, robe: 0, cowl: 0, sash: 1, mask: 0, bracer: 1 };
// cada classe tem a sua armadura ninja: dá para reconhecer de longe
const NINJA_CLS = {
  guerreiro: { body: '#2e2a38', legs: '#24202c', boots: '#16141c', heavy: 1, steel: 1 },
  arqueiro: { body: '#6a4628', legs: '#3a4a2a', boots: '#3a2a1c', paul: 0, quiver: 1, light: 0, cloak: '#2f5e2c', ranger: 1 },
  mago: { body: '#22306a', legs: '#1a2450', boots: '#1a1428', robe: 1, paul: 0, rune: 1, sleeves: 1, collar: 1, bracer: 0 },
  assassino: { body: '#17151d', legs: '#121018', boots: '#0a090e', paul: 0, light: 1, wraps: 1 },
  paladino: { body: '#dcd6ca', legs: '#a8a296', boots: '#6a5a44', gold: 1, heavy: 1, holy: 1 },
};
// visual padrão de cada classe no estilo anime (o guerreiro é o herói da foto)
const NJ_LOOK = {
  guerreiro: { wpn: 'katana', scarf: 1, scarfc: '#d8282c', accent: '#d0202c', eye: '#e01828', capec: '#5a1420' },
  arqueiro: { wpn: 'bow', scarf: 1, scarfc: '#3e7a34', accent: '#6ac040', eye: '#38c050', capec: '#2a5426', cape: 1 },
  mago: { wpn: 'staff', scarf: 0, accent: '#40b0f0', eye: '#40d8ff', capec: '#1a2450' },
  assassino: { wpn: 'dagger', twin: 1, scarf: 1, scarfc: '#7a36d0', accent: '#a050f0', eye: '#c070ff', mask: 1, hat: 'hood', hoodc: '#1e1a28', capec: '#24203a' },
  paladino: { wpn: 'hammer', shield: 1, scarf: 0, accent: '#f0c040', eye: '#f0b030', capec: '#2a4a9a', shc: '#2a4a9a', cape: 1 },
};
/** Contorno seletivo 16-bit: cada borda usa um tom escuro da cor vizinha (alpha 254 marca contorno). */
function outlineSel(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data, a = new Uint8Array(w * h), src = new Uint8ClampedArray(d);
  for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 40 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (a[i]) continue; let r = 0, gg = 0, b = 0, n = 0;
    for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && a[j]) { r += src[j * 4]; gg += src[j * 4 + 1]; b += src[j * 4 + 2]; n++; }
    if (n) { d[i * 4] = r / n * 0.22 + 16; d[i * 4 + 1] = gg / n * 0.18 + 10; d[i * 4 + 2] = b / n * 0.22 + 24; d[i * 4 + 3] = 254; }
  }
  g.putImageData(id, 0, 0); return c;
}
function genHero16(L, dir, pose, fr) {
  const FW = 26, FH = 32, [c, g] = mkCv(FW + 2, FH + 2), p = painter(g, 1, 1, 1), NJ = !!L.ninja, RED = ramp(L.accent || '#d0202c');
  const O0 = NJ ? Object.assign({}, HERO_OUT[L.cls] || HERO_OUT.guerreiro, NINJA_OUT, NINJA_CLS[L.cls] || {}) : HERO_OUT[L.cls] || HERO_OUT.guerreiro, O = (L.body || L.legs || L.boots) ? Object.assign({}, O0, L.body ? { body: L.body } : {}, L.legs ? { legs: L.legs } : {}, L.boots ? { boots: L.boots } : {}) : O0, kc = L.emb || '#c83a3a', kd = L.trim || shade(kc, -40);
  const SK = ramp(L.skin || '#e0b088'), HR = ramp(L.hair || '#5a3a22'), BD = ramp(O.body), LG = ramp(O.legs), BT = ramp(O.boots), KC = ramp(kc);
  const bob = (pose === 'i' && fr === 1) ? 1 : (pose === 'w' && (fr === 1 || fr === 3)) ? 1 : 0, by = 3 + bob, cx = 13;
  const side = dir === 2, back = dir === 1, hs = (L.hat === 'hood' || L.hat === 'helm' || L.hat === 'wiz') ? (L.hairS === 'long' ? 'long' : 'short') : L.hairS || 'short';
  const col = (x0, y0, w, h, R, flipL) => { for (let i = 0; i < w; i++) { const f = w === 1 ? 0.5 : i / (w - 1); const k = f < 0.2 ? 3 : f < 0.6 ? 2 : f < 0.85 ? 1 : 0; p(x0 + i, y0, 1, h, R[flipL ? 3 - k : k]); } };
  // cachecol: pontas esvoaçantes atrás do corpo (animadas)
  const SC = L.scarf ? ramp(L.scarfc || '#d8282c') : null, wav = pose === 'w' ? fr : (fr + Math.floor(by)) % 4;
  if (SC) { const ny = 2 + by + 10;
    if (side) { for (let i = 0; i < (L.ninja ? 13 : 9); i++) { const yy = ny + 1 + Math.round(Math.sin((i + wav * 1.6) * 0.9) * 1.2) + (pose === 'w' ? 0 : Math.floor(i / 3)); p(cx - 4 - i, yy, 1, 2, SC[i % 3 === 0 ? 1 : 2]); p(cx - 4 - i, yy + 2, 1, 1, SC[0]); } }
    else if (back) { for (let t = 0; t < 2; t++) for (let i = 0; i < (L.ninja ? 12 : 8); i++) { const xx = cx - 2 + t * 3 + Math.round(Math.sin((i + wav * 1.6 + t * 2) * 0.8) * 1.2); p(xx, ny + 2 + i, 2, 1, SC[i % 3 === 0 ? 1 : 2]); } } }
  if (hs === 'pony' && !back) { const HR0 = ramp(L.hair || '#5a3a22'), sx = side ? cx - 7 : cx + 4; for (let i = 0; i < 8; i++) { const xx = sx + (side ? -Math.round(Math.sin((i + wav) * 0.7)) : Math.round(Math.sin((i + wav) * 0.7))); p(xx, 3 + by + i, 3 - (i > 5 ? 1 : 0), 1, HR0[i < 2 ? 2 : 1]); } }
  // capa
  if (L.cape) { const CP = ramp(L.capec || kd);
    if (back) { col(cx - 6, 12 + by, 12, 13, CP); p(cx - 6, 24 + by, 12, 1, CP[0]); for (let i = 0; i < 3; i++) p(cx - 3 + i * 3, 15 + by, 1, 8, CP[1]); }
    else if (side) { col(cx - 7, 12 + by, 4, 13 - (pose === 'w' ? fr % 2 : 0), CP); }
    else { p(cx - 8, 13 + by, 1, 11, CP[1]); p(cx + 7, 13 + by, 1, 11, CP[0]); p(cx - 8, 23 + by, 2, 1, CP[0]); p(cx + 6, 23 + by, 2, 1, CP[0]); } }
  // aljava nas costas (atrás do corpo na frente/lado)
  if (O.quiver && !back) { const qx = side ? cx - 6 : cx + 3; p(qx, 9 + by, 3, 8, '#6a4a2a'); p(qx, 9 + by, 1, 8, '#8a6a42'); p(qx, 7 + by, 1, 2, '#e8e0d0'); p(qx + 1, 6 + by, 1, 3, '#d84a3a'); p(qx + 2, 7 + by, 1, 2, '#e8e0d0'); }
  // pernas / manto
  if (O.robe) {
    const R = ramp(O.body), st = pose === 'w' ? [0, 1, 0, -1][fr] : 0;
    if (pose === 'w' && (fr === 1 || fr === 3)) { p(cx - 3 + (fr === 1 ? 0 : 3), 27 + by - bob, 3, 1, BT[2]); }
    for (let y = 0; y < 7; y++) { const w = side ? 8 + Math.floor(y / 3) : 10 + Math.floor(y / 2), x0 = cx - Math.floor(w / 2) + (side ? st : 0); col(x0, 20 + by + y, w, 1, R); }
    const hw = side ? 10 : 13; p(cx - Math.floor(hw / 2), 26 + by, hw, 1, KC[1]); p(cx - Math.floor(hw / 2), 26 + by, hw, 1, L.cls === 'mago' ? '#c8a040' : KC[2]);
  } else {
    const leg = (x, y, h, R) => { col(x, y, 3, h - 2, R); p(x, y + h - 2, 3, 2, BT[1]); p(x, y + h - 2, 1, 1, BT[3]); p(x, y + h - 1, 3, 1, BT[0]); if (NJ) { p(x, y + 2, 3, 1, shade(O.legs, 34)); p(x, y + 2, 1, 1, shade(O.legs, 60)); p(x, y + h - 3, 3, 1, O.gold ? '#c8961e' : RED[0]); } };
    if (side) { const st = pose === 'w' ? [0, 2, 0, -2][fr] : pose === 'a' ? 2 : 0; leg(cx - 2 - st, 21 + by - bob, 7 + bob, ramp(shade(O.legs, -12))); leg(cx - 1 + st, 21 + by - bob, 7 + bob, LG); }
    else { const l1 = pose === 'w' && fr === 1 ? -1 : 0, l2 = pose === 'w' && fr === 3 ? -1 : 0; leg(cx - 4, 21 + by + l1 - bob, 7 + bob - l1, LG); leg(cx + 1, 21 + by + l2 - bob, 7 + bob - l2, ramp(shade(O.legs, -10))); }
  }
  // tronco
  const tw = side ? 8 : 10, tx = cx - tw / 2, ty = 12 + by;
  col(tx, ty, tw, 9, BD);
  if (L.cls === 'guerreiro' || L.cls === 'paladino') { // placas com rebites e brilho
    p(tx + 1, ty + 1, tw - 3, 1, BD[3]); p(tx, ty + 4, tw, 1, BD[1]); if (!back) { p(tx + 2, ty + 2, 1, 1, '#fff'); }
    if (O.tab && !back) { const w = side ? 3 : 4, x0 = side ? tx + 3 : cx - 2; col(x0, ty + 3, w, 9, KC); p(x0, ty + 11, w, 1, KC[0]); if (!side) { p(cx - 1, ty + 5, 2, 2, O.gold ? '#f0c840' : kd); } }
  }
  if (L.cls === 'arqueiro') { p(tx, ty, tw, 1, BD[3]); if (!back) { p(side ? tx + 2 : tx + 1, ty + 1, 1, 7, '#5a3a22'); p(side ? tx + 2 : tx + 1, ty + 1, 1, 1, '#c8a040'); for (let i = 0; i < 3; i++) p(cx - 1 + (side ? 1 : 0), ty + 2 + i * 2, 2, 1, BD[1]); } else { p(tx + 2, ty, 1, 9, '#5a3a22'); } }
  if (L.cls === 'assassino' && !NJ) { if (!back) { for (let i = 0; i < 4; i++) p(tx + 1 + i * 2, ty + 1 + i, 2, 1, KC[1]); } p(tx, ty + 6, tw, 1, '#1a1820'); }
  if (L.cls === 'mago' && !NJ) { if (!back) { p(cx - 1, ty, 2, 9, '#c8a040'); p(cx - 1, ty, 1, 9, '#f0d070'); } p(tx, ty, tw, 1, BD[3]); }
  if (NJ) { // armadura ninja: gola em V, placas do abdômen, costuras rubras (ou douradas no paladino)
    const TR = O.gold ? ramp('#f0c840') : RED, B2 = O.body; p(tx + 1, ty + 1, tw - 2, 1, shade(B2, 26)); p(tx, ty + 4, tw, 1, shade(B2, -20));
    if (!back) { for (let i = 0; i < 4; i++) { const VC = SC ? shade(B2, 48) : TR[2], VD = SC ? shade(B2, 30) : TR[1]; if (!side) { p(cx - 1 - i, ty + i, 1, 1, VC); p(cx + i, ty + i, 1, 1, VD); } else p(cx + 1 - i, ty + i, 1, 1, VC); }
      if (!side) { p(cx - 1, ty + 1, 2, 2, shade(B2, -28)); for (const ox of [-3, 1]) { p(cx + ox, ty + 5, 2, 2, shade(B2, 12)); p(cx + ox, ty + 5, 1, 1, shade(B2, 40)); } }
      if (O.heavy && !side) { p(tx, ty + 1, 1, 7, shade(B2, 18)); p(tx + tw - 1, ty + 1, 1, 7, shade(B2, -26)); p(cx - 1, ty + 2, 2, 1, TR[3]); }
      if (O.rune) { const gl = Math.floor(fr + by) % 2 ? RED[3] : RED[2]; p(cx - 1, ty + 4, 2, 1, gl); p(cx - 2, ty + 5, 1, 1, gl); p(cx + 1, ty + 5, 1, 1, gl); p(cx - 1, ty + 6, 2, 1, gl); }
      if (O.light && !side) { p(tx + 1, ty + 2, 1, 4, TR[1]); p(tx + tw - 2, ty + 2, 1, 4, TR[0]); } }
    else { for (let i = 0; i < 6; i++) { p(tx + 1 + i, ty + i, 1, 1, TR[1]); p(tx + tw - 2 - i, ty + i, 1, 1, TR[0]); } } }
  // cinto
  p(tx, ty + 7, tw, 1, '#3a2618'); if (!back) { p(cx - 1 + (side ? 2 : 0), ty + 7, 2, 1, '#f0c840'); }
  if (O.sash) { const SR = NJ ? RED : KC; p(tx, ty + 7, tw, 2, SR[1]); p(tx, ty + 7, tw, 1, SR[2]); if (NJ && !back) { p(cx + (side ? -3 : 2), ty + 8, 2, 4 + (wav % 2), SR[1]); p(cx + (side ? -3 : 2), ty + 8, 1, 4, SR[2]); } }
  // ombreiras
  if (O.paul) { const PR = ramp(NJ ? shade(O.body, 22) : O.gold ? '#e8d8a0' : '#9aa4b2'), PT = NJ ? (O.gold ? '#f0c840' : RED[2]) : PR[0], big = NJ && O.heavy ? 1 : 0;
    if (!side) { col(tx - 2 - big, ty - 1, 4 + big, 3 + big, PR); col(tx + tw - 2, ty - 1, 4 + big, 3 + big, PR, true); p(tx - 2 - big, ty + 2 + big, 4 + big, 1, PT); p(tx + tw - 2, ty + 2 + big, 4 + big, 1, PT); if (NJ) { p(tx - 1 - big, ty - 1, 2, 1, shade(O.body, 60)); p(tx + tw - 1, ty - 1, 1, 1, shade(O.body, 45)); } }
    else { col(cx - 2, ty - 1, 5 + big, 3 + big, PR); p(cx - 2, ty + 2 + big, 5 + big, 1, PT); } }
  if (O.cowl) { const CW = ramp(shade(O.cowl, 0)); if (!side) { col(tx - 1, ty - 1, tw + 2, 3, CW); p(cx - 1, ty + 2, 2, 2, CW[1]); } else col(tx - 1, ty - 1, tw + 1, 3, CW); }
  // braços
  let wx = 0, wy = 0, wpose = 0;
  const arm = (x, y, h, R) => { col(x, y, 3, h, R); p(x, y + h, 3, 2, NJ ? '#1e1a24' : O.bracer ? '#5a3a22' : SK[2]); if (NJ) p(x, y + h, 3, 1, O.gold ? '#c8961e' : RED[1]); if (O.bracer) p(x, y + h + 2, 3, 1, SK[2]); };
  const AR = L.body ? ramp(shade(L.body, 6)) : NJ ? ramp('#38343f') : (L.cls === 'guerreiro' || L.cls === 'paladino') ? ramp(O.gold ? '#d8d0b0' : '#7c8694') : BD;
  if (side) {
    const sw = pose === 'w' ? [0, 1, 0, -1][fr] : 0;
    if (pose === 'a') { if (fr === 0) { col(cx - 3, ty - 2, 3, 4, AR); p(cx - 4, ty - 4, 3, 2, SK[2]); wx = cx - 3; wy = ty - 4; wpose = 1; } else { col(cx, ty + 1, 7, 3, AR); p(cx + 7, ty + 1, 2, 3, SK[2]); wx = cx + 8; wy = ty + 2; wpose = 2; } }
    else { arm(cx - 1 + sw, ty + 1, 5, AR); wx = cx + sw; wy = ty + 7; }
  } else {
    const s1 = pose === 'w' ? [0, 1, 0, -1][fr] : 0, ax = tx - 3, bx = tx + tw;
    arm(ax, ty + 1 + s1, 5, back ? ramp(shade(AR[2], -15)) : AR);
    if (pose === 'a') { if (fr === 0) { col(bx, ty - 3, 3, 5, AR); p(bx, ty - 5, 3, 2, SK[2]); wx = bx + 1; wy = ty - 5; wpose = 1; } else { col(bx, ty + 1, 3, 5, AR); p(bx, ty + 6, 3, 2, SK[2]); wx = bx + 1; wy = ty + 7; wpose = 3; } }
    else { arm(bx, ty + 1 - s1, 5, ramp(shade(AR[2], -12))); wx = bx + 1; wy = ty + 7 - s1; }
  }
  // pescoço e cabeça
  const hy = 2 + by; p(cx - 1, hy + 9, 3, 2, SK[1]);
  const hx = cx - 5, head = (x, y, w, h) => p(x, y, w, h, SK[2]);
  head(hx + 1, hy, 8, 10); head(hx, hy + 1, 10, 8);
  p(hx, hy + 1, 1, 7, SK[3]); p(hx + 8, hy + 1, 2, 8, SK[1]); p(hx + 1, hy + 9, 8, 1, SK[1]); p(hx + 9, hy + 2, 1, 6, SK[0]);
  if (!back) {
    if (!side) {
      const EY = L.eye || (NJ ? '#e01828' : '#1a1420');
      if (NJ) { // olhos de anime decididos: íris 2x2 com brilho, sobrancelhas inclinadas
        p(hx + 1, hy + 5, 3, 2, '#f4f4f8'); p(hx + 6, hy + 5, 3, 2, '#f4f4f8'); p(hx + 2, hy + 5, 2, 2, EY); p(hx + 6, hy + 5, 2, 2, EY); p(hx + 2, hy + 6, 2, 1, shade(EY, -50)); p(hx + 6, hy + 6, 2, 1, shade(EY, -50)); p(hx + 2, hy + 5, 1, 1, '#ffffff'); p(hx + 6, hy + 5, 1, 1, '#ffd8d0');
        p(hx + 1, hy + 3, 1, 1, '#1a1420'); p(hx + 2, hy + 4, 2, 1, '#1a1420'); p(hx + 8, hy + 3, 1, 1, '#1a1420'); p(hx + 6, hy + 4, 2, 1, '#1a1420'); p(hx + 1, hy + 7, 8, 1, shade(SK[2], -14)); }
      else { p(hx + 2, hy + 5, 1, 1, '#f4f4f8'); p(hx + 3, hy + 5, 1, 2, EY); p(hx + 6, hy + 5, 1, 2, EY); p(hx + 7, hy + 5, 1, 1, '#f4f4f8'); p(hx + 2, hy + 4, 2, 1, HR[1]); p(hx + 6, hy + 4, 2, 1, HR[1]); } p(hx + 4, hy + 8, 2, 1, L.fem ? '#c8505a' : SK[0]);
      if (L.fem) { p(hx + 1, hy + 4, 1, 1, '#1a1420'); p(hx + 8, hy + 4, 1, 1, '#1a1420'); p(hx + 2, hy + 7, 1, 1, '#f0a0a0'); p(hx + 7, hy + 7, 1, 1, '#f0a0a0'); } p(hx + 1, hy + 7, 1, 1, shade(SK[2], -8)); p(hx + 8, hy + 7, 1, 1, SK[1]);
    } else {
      p(hx + 7, hy + 5, 1, 2, L.eye || (NJ ? '#e01828' : '#1a1420')); p(hx + 6, hy + 5, 1, 1, '#f4f4f8'); if (L.fem) { p(hx + 8, hy + 4, 1, 1, '#1a1420'); p(hx + 8, hy + 8, 1, 1, '#c8505a'); } p(hx + 6, hy + 4, 2, 1, HR[1]); p(hx + 10, hy + 6, 1, 1, SK[2]); p(hx + 8, hy + 8, 2, 1, SK[0]);
    }
  }
  // cabelo
  const hairTop = () => { p(hx, hy - 1, 10, 4, HR[2]); p(hx + 1, hy - 2, 8, 2, HR[2]); p(hx + 2, hy - 2, 5, 1, HR[3]); p(hx + 1, hy - 1, 3, 1, HR[3]); p(hx + 8, hy - 1, 2, 4, HR[1]); };
  if (back) { hairTop(); col(hx, hy + 1, 10, 7, HR); p(hx + 1, hy + 8, 8, 1, HR[1]); if (hs === 'long') { col(hx, hy + 8, 10, 6, HR); p(hx + 1, hy + 14, 8, 1, HR[0]); } }
  else if (side) { hairTop(); col(hx, hy + 1, 5, 6, HR); p(hx + 5, hy + 2, 2, 1, HR[2]); p(hx + 8, hy + 2, 2, 1, HR[2]); if (hs === 'long') { col(hx - 1, hy + 4, 5, 9, HR); p(hx - 1, hy + 12, 4, 1, HR[0]); } else p(hx + 1, hy + 7, 3, 1, HR[1]); }
  else { hairTop(); for (let i = 0; i < 10; i++) { const d = hs === 'spiky' ? 1 : [2, 3, 1, 2, 3, 2, 1, 3, 2, 2][i]; p(hx + i, hy + 2, 1, d, i < 3 ? HR[3] : i > 7 ? HR[1] : HR[2]); } p(hx, hy + 2, 1, 5, HR[2]); p(hx + 9, hy + 2, 1, 5, HR[1]);
    if (hs === 'long') { col(hx - 1, hy + 3, 2, 10, HR); col(hx + 9, hy + 3, 2, 10, HR, true); } }
  if (hs === 'spiky') { // espetado, estilo herói de ação: pontas triangulares abertas
    const hc0 = L.hair || '#5a3a22', lum = parseInt(hc0.slice(1, 3), 16) + parseInt(hc0.slice(3, 5), 16) + parseInt(hc0.slice(5, 7), 16), HR = lum < 200 ? ramp(shade(hc0, 38)) : ramp(hc0);
    const spike = (bx, by0, h, lean, w0) => { for (let k = 0; k < h; k++) { const w = Math.max(1, Math.round((w0 || 3) * (1 - k / h))), x = bx + Math.round(lean * k / h); p(x, by0 - k, w, 1, HR[2]); p(x, by0 - k, 1, 1, k > h - 3 ? HR[3] : HR[2]); if (w > 1) p(x + w - 1, by0 - k, 1, 1, HR[1]); } };
    const top = hy;
    if (side) { p(hx - 1, top - 2, 10, 4, HR[2]); [[0, 6, -5, 4], [3, 8, -5, 4], [6, 6, -4, 4], [-2, 4, -4, 3]].forEach(([ox, h, l, w]) => spike(hx + ox, top - 1, h, l, w)); spike(hx - 1, top + 3, 3, -3, 2); p(hx + 6, top + 2, 3, 1, HR[2]); p(hx + 7, top + 3, 2, 1, HR[1]); }
    else { p(hx - 1, top - 2, 12, 4, HR[2]); p(hx, top - 2, 4, 1, HR[3]); [[-2, 5, -4, 4], [1, 7, -2, 4], [4, 8, 0, 3], [6, 7, 2, 4], [8, 5, 4, 4]].forEach(([ox, h, l, w]) => spike(hx + ox, top - 1, h, l, w)); spike(hx - 2, top + 3, 4, -3, 3); spike(hx + 9, top + 3, 4, 3, 3);
      if (!back) { for (const ox of [1, 4, 7]) { p(hx + ox, top + 2, 3, 1, HR[2]); p(hx + ox, top + 2, 1, 1, HR[3]); } p(hx + 5, top + 3, 1, 1, HR[1]); } } }
  if (hs === 'pony' && back) { col(hx + 3, hy + 6, 4, 7, HR); p(hx + 4, hy + 13, 2, 1, HR[0]); p(hx + 3, hy + 5, 4, 1, kc); }
  else if (hs === 'pony' && !side) p(hx + 8, hy + 1, 2, 1, kc);
  // chapéus e elmos que deixam o cabelo à mostra
  const hat = L.hat && L.hat !== 'auto' ? L.hat : null, head2 = hat ? (hat === 'crown' ? 'crown' : null) : L.head;
  if (head2 === 'crown') { p(hx + 1, hy - 3, 8, 2, '#f0c840'); p(hx + 1, hy - 5, 2, 2, '#f0c840'); p(hx + 4, hy - 6, 2, 3, '#f0c840'); p(hx + 7, hy - 5, 2, 2, '#f0c840'); p(hx + 1, hy - 3, 8, 1, '#fff0a0'); p(hx + 1, hy - 1, 8, 1, '#a07818'); if (!back) { p(hx + 2, hy - 2, 1, 1, '#ff3a4a'); p(hx + 5, hy - 2, 1, 1, '#3a8aff'); p(hx + 7, hy - 2, 1, 1, '#3aff8a'); } }
  else if (hat ? hat === 'helm' : (L.cls === 'guerreiro' && hs !== 'spiky' && !NJ)) { const S2 = ramp('#9aa4b2'); col(hx, hy - 3, 10, 5, S2); p(hx + 1, hy - 4, 8, 1, S2[2]); p(hx + 2, hy - 3, 3, 1, '#ffffff'); p(hx - 1, hy + 1, 12, 1, S2[0]); if (!back && !side) p(hx + 4, hy + 2, 2, 4, S2[1]); if (side) p(hx + 8, hy + 2, 2, 3, S2[1]); }
  else if (hat ? hat === 'wiz' : (L.cls === 'mago' && !NJ)) { const M = ramp(L.headc || '#4a3a8a'); col(hx - 3, hy, 16, 2, M); p(hx - 3, hy + 1, 16, 1, M[0]); col(hx + 1, hy - 4, 8, 4, M); col(hx + 2, hy - 7, 6, 3, M); col(hx + 3, hy - 9, 4, 2, M); p(hx + 6, hy - 10, 3, 2, M[1]); p(hx + 8, hy - 9, 2, 1, M[1]); p(hx + 1, hy - 1, 8, 1, '#c8a040'); p(hx + 4, hy - 1, 2, 1, kc); }
  else if (hat ? hat === 'band' : (NJ || (L.cls === 'assassino' && (hs === 'spiky' || hs === 'pony')) || (L.cls === 'guerreiro' && hs === 'spiky'))) { const BB = ramp(L.bandc || (NJ ? '#34303e' : L.scarfc || kc)); p(hx - 1, hy, 12, 2, BB[2]); p(hx - 1, hy + 1, 12, 1, BB[1]); if (!back) { p(hx + 3, hy, 4, 2, '#b8c0cc'); p(hx + 4, hy, 2, 1, '#ffffff'); } const tx0 = side || back ? hx - 2 : hx + 10; p(tx0 - (side ? 2 : 0), hy + 1 + (wav % 2), 3, 1, BB[2]); p(tx0 - (side ? 4 : -1), hy + 2 + ((wav + 1) % 2), 3, 1, BB[1]); if (!back && !L.scarf && L.mask !== 0) { p(hx + 1, hy + 7, 8, 3, '#2a2632'); p(hx + 1, hy + 7, 8, 1, '#3a3644'); } }
  else if (hat ? hat === 'hood' : L.cls === 'assassino') { const A = ramp(L.hoodc || L.headc || '#2a2632'); col(hx - 1, hy - 2, 12, 4, A); col(hx - 1, hy + 1, 2, 9, A); col(hx + 9, hy + 1, 2, 9, A, true); if (back) col(hx - 1, hy - 2, 12, 12, A); else { p(hx + 1, hy + 2, 8, 1, HR[2]); p(hx + 1, hy + 7, 8, 3, KC[1]); p(hx + 1, hy + 7, 8, 1, KC[2]); } }
  else if (!hat && L.cls === 'paladino') { p(hx, hy + 1, 10, 1, '#f0c840'); p(hx, hy + 1, 10, 1, '#f0c840'); if (!back) { p(hx + 4, hy + 1, 2, 1, kc); p(hx + 4, hy, 2, 1, '#fff0a0'); } }
  else if (!hat && L.cls === 'arqueiro') { const BH = ramp(shade(kc, -10)); p(hx, hy, 10, 1, BH[1]); if (!back) p(hx + 1, hy, 7, 1, BH[2]); p(side ? hx - 1 : hx + 9, hy - 2, 1, 3, '#e8e0d0'); p(side ? hx - 2 : hx + 10, hy - 4, 1, 3, kc); }
  if (L.mask === 1 && !back && !SC) { const MK = ramp(L.maskc || '#2a2632'); if (side) { p(hx + 5, hy + 7, 6, 3, MK[1]); p(hx + 5, hy + 7, 6, 1, MK[2]); } else { p(hx + 1, hy + 7, 8, 3, MK[1]); p(hx + 1, hy + 7, 8, 1, MK[2]); } }
  if (L.plume && (hat ? hat === 'helm' : L.cls === 'guerreiro')) { p(hx + 4, hy - 8, 2, 5, L.plume); p(hx + 6, hy - 7, 2, 3, shade(L.plume, -30)); p(hx + 4, hy - 8, 1, 3, shade(L.plume, 30)); }
  // aljava nas costas (vista de trás)
  if (O.quiver && back) { p(cx + 1, 10 + by, 3, 9, '#6a4a2a'); p(cx + 1, 10 + by, 1, 9, '#8a6a42'); p(cx + 1, 8 + by, 1, 2, '#e8e0d0'); p(cx + 2, 7 + by, 1, 3, '#d84a3a'); p(cx + 3, 8 + by, 1, 2, '#e8e0d0'); }
  if (SC) { const ny = hy + (NJ && !back ? 7 : 9); if (NJ && !back && side) { p(cx - 3, ny, 9, 2, SC[2]); p(cx - 3, ny, 9, 1, SC[3]); } p(cx - 5, ny + (NJ && side ? 2 : 0), 11, 3, SC[2]); p(cx - 5, ny, 11, 1, SC[3]); p(cx - 5, ny + 2, 11, 1, SC[1]); p(cx - 5, ny + 3, 11, 1, SC[0]);
    if (!back && !side) { const t = wav % 2; p(cx + 3, ny + 3, 2, 5 + t, SC[2]); p(cx + 4, ny + 3, 1, 5 + t, SC[1]); p(cx + 5, ny + 4, 2, 4 - t, SC[1]); p(cx + 3, ny + 8 + t, 2, 1, SC[0]); }
    else if (side) { p(cx - 6, ny + 1, 2, 2, SC[1]); } }
  // escudo
  if (L.shield) { const SR = ramp(L.shc || kd);
    if (!side && !back) { col(tx - 5, ty + 1, 6, 8, SR); p(tx - 4, ty + 9, 4, 1, SR[1]); p(tx - 3, ty + 10, 2, 1, SR[0]); p(tx - 5, ty + 1, 6, 1, '#d8c070'); p(tx - 3, ty + 3, 2, 4, L.emb || '#e8c040'); p(tx - 4, ty + 4, 4, 1, L.emb || '#e8c040'); }
    else if (side) { col(cx + 1, ty, 5, 9, SR); p(cx + 1, ty, 5, 1, '#d8c070'); p(cx + 2, ty + 3, 3, 2, L.emb || '#e8c040'); }
    else col(tx - 4, ty + 1, 4, 8, ramp(shade(SR[2], -20))); }
  drawWeapon16(p, L.wpn, wx, wy, wpose, dir, L.wcol || '#d6dce6');
  return outlineSel(c);
}
// armas dos heróis com 3-4 tons
function drawWeapon16(p, w, x, y, pose, dir, col) {
  if (!w) return; const M = ramp(col), WD = ['#3e2a18', '#5e4026', '#7e5a36', '#a07a4c'], GD = ['#8a6418', '#c8961e', '#f0c840', '#fff0a0'];
  if (dir === 1 && pose === 0) { if (w === 'bow') { p(x - 13, y - 13, 1, 13, WD[2]); p(x - 12, y - 13, 1, 13, WD[0]); return; } if (w === 'staff') { p(x, y - 15, 2, 16, WD[1]); p(x - 1, y - 18, 4, 4, M[2]); p(x, y - 17, 1, 1, '#fff'); return; } }
  const up = pose === 1;
  const blade = (x0, y0, len, horiz, dn) => { if (horiz) { p(x0, y0, len, 1, M[3]); p(x0, y0 + 1, len, 1, M[1]); p(x0 + len, y0, 1, 2, M[2]); } else if (dn) { p(x0, y0, 1, len, M[3]); p(x0 + 1, y0, 1, len, M[1]); p(x0, y0 + len, 2, 1, M[2]); } else { p(x0, y0 - len, 1, len, M[3]); p(x0 + 1, y0 - len, 1, len, M[1]); p(x0, y0 - len - 1, 2, 1, M[2]); } };
  switch (w) {
    case 'katana': { const BL = ['#8a94a4', '#c8d0dc', '#eef2f8', '#ffffff'], HR2 = ['#5a0c12', '#a01820', '#d0202c'];
      const hilt = (hx, hy2, horiz) => { if (horiz) { p(hx - 4, hy2, 4, 2, HR2[1]); p(hx - 3, hy2, 1, 1, HR2[2]); p(hx - 1, hy2, 1, 1, '#1a1420'); p(hx, hy2 - 1, 1, 4, GD[2]); } else { p(hx, hy2 + 1, 2, 4, HR2[1]); p(hx, hy2 + 2, 1, 1, HR2[2]); p(hx + 1, hy2 + 4, 1, 1, '#1a1420'); p(hx - 1, hy2, 4, 1, GD[2]); } };
      if (up) { for (let j = 0; j < 13; j++) { const o = j > 9 ? 1 : 0; p(x + o, y - 1 - j, 1, 1, BL[2]); p(x + 1 + o, y - 1 - j, 1, 1, BL[0]); } p(x + 1, y - 14, 1, 1, BL[3]); hilt(x, y - 1, false); }
      else if (pose === 2) { for (let j = 0; j < 14; j++) { const o = j > 10 ? -1 : 0; p(x + 1 + j, y + o, 1, 1, BL[2]); p(x + 1 + j, y + 1 + o, 1, 1, BL[0]); } p(x + 15, y - 1, 1, 1, BL[3]); hilt(x, y, true); }
      else if (pose === 3) { for (let j = 0; j < 12; j++) { const o = j > 8 ? 1 : 0; p(x + o, y + 2 + j, 1, 1, BL[2]); p(x + 1 + o, y + 2 + j, 1, 1, BL[0]); } p(x - 1, y + 1, 4, 1, GD[2]); }
      else { for (let j = 0; j < 12; j++) { const o = Math.floor(j / 4); p(x + o, y - 1 - j, 1, 1, BL[2]); p(x + 1 + o, y - 1 - j, 1, 1, BL[0]); } p(x + 3, y - 12, 1, 1, BL[3]); hilt(x, y - 1, false); } break; }
    case 'sword':
      if (up) { blade(x, y - 1, 10); p(x - 2, y - 1, 6, 1, GD[2]); p(x - 2, y - 1, 1, 1, GD[3]); p(x, y, 2, 2, WD[1]); p(x, y + 2, 2, 1, GD[1]); }
      else if (pose === 2) { blade(x + 1, y, 10, true); p(x, y - 2, 1, 6, GD[2]); p(x, y - 2, 1, 1, GD[3]); p(x - 2, y, 2, 2, WD[1]); }
      else if (pose === 3) { blade(x, y + 1, 10, false, true); p(x - 2, y, 6, 1, GD[2]); }
      else { blade(x, y - 1, 9); p(x - 2, y - 1, 6, 1, GD[2]); p(x - 2, y - 1, 1, 1, GD[3]); p(x, y, 2, 1, WD[1]); } break;
    case 'bow': {
      const bw = (bx, by2, s) => { for (let j = -7; j <= 7; j++) { const off = Math.round(Math.pow(Math.abs(j) / 7, 2) * 3) * s; p(bx - off, by2 + j, 1, 1, Math.abs(j) > 5 ? WD[3] : WD[2]); p(bx - off + s, by2 + j, 1, 1, WD[0]); } };
      if (dir === 2) { bw(x + 3, y, -1); p(x + 1, y - 7, 1, 14, '#e8e4d8'); if (pose === 2) { p(x - 5, y, 8, 1, WD[3]); p(x + 3, y - 1, 2, 3, M[2]); p(x - 6, y - 1, 2, 3, '#d84a3a'); } }
      else { bw(x, y, 1); p(x + 2, y - 6, 1, 12, '#e8e4d8'); } break; }
    case 'staff': { const gc = col === '#d6dce6' ? '#7ae0ff' : col, G2 = ramp(gc);
      const orb = (ox, oy) => { p(ox - 1, oy - 1, 4, 4, G2[1]); p(ox, oy - 2, 2, 6, G2[1]); p(ox - 2, oy, 6, 2, G2[1]); p(ox - 1, oy - 1, 3, 3, G2[2]); p(ox - 1, oy - 1, 1, 1, '#ffffff'); p(ox, oy, 1, 1, G2[3]); };
      if (pose === 2) { p(x - 4, y, 15, 1, WD[2]); p(x - 4, y + 1, 15, 1, WD[0]); orb(x + 12, y); }
      else { p(x, y - 13, 1, 17, WD[2]); p(x + 1, y - 13, 1, 17, WD[0]); p(x - 1, y - 13, 4, 1, GD[2]); orb(x, y - 16); } break; }
    case 'dagger': {
      const dg = (dx, dy, h) => { if (h) { p(dx, dy, 5, 1, M[3]); p(dx, dy + 1, 5, 1, M[1]); p(dx - 1, dy - 1, 1, 3, GD[2]); p(dx - 3, dy, 2, 2, '#2a1e18'); } else { p(dx, dy, 1, 5, M[3]); p(dx + 1, dy, 1, 5, M[1]); p(dx - 1, dy - 1, 3, 1, GD[2]); p(dx, dy - 3, 2, 2, '#2a1e18'); } };
      if (pose === 2) dg(x, y, true); else if (up) { p(x, y - 6, 1, 5, M[3]); p(x + 1, y - 6, 1, 5, M[1]); p(x - 1, y - 1, 3, 1, GD[2]); } else dg(x, y + 1, false); break; }
    case 'hammer': {
      const hd = (hx, hy2) => { p(hx, hy2, 6, 5, M[2]); p(hx, hy2, 6, 1, M[3]); p(hx, hy2 + 4, 6, 1, M[0]); p(hx + 5, hy2, 1, 5, M[1]); p(hx + 2, hy2 + 1, 2, 3, GD[2]); };
      if (up) { p(x, y - 9, 1, 12, WD[2]); p(x + 1, y - 9, 1, 12, WD[0]); hd(x - 2, y - 14); }
      else if (pose === 2) { p(x - 2, y, 10, 1, WD[2]); p(x - 2, y + 1, 10, 1, WD[0]); hd(x + 7, y - 2); }
      else if (pose === 3) { p(x, y, 1, 9, WD[2]); p(x + 1, y, 1, 9, WD[0]); hd(x - 2, y + 8); }
      else { p(x, y - 8, 1, 10, WD[2]); p(x + 1, y - 8, 1, 10, WD[0]); hd(x - 2, y - 12); } break; }
    default: drawWeapon(p, w, x, y, pose, dir, col);
  }
}
