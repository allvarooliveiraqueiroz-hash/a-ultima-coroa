// PROTOTYPE - NOT FOR PRODUCTION
// ---------- chão vetorial: o mapa de tiles é assado em blocos suaves (bordas orgânicas, detalhes pintados) ----------
const CHT = 16, CHU = CHT * TS, CPAD = 6;           // tiles por bloco, unidades por bloco, margem
const GCACHE = new Map();                            // chave -> {cn, used}
let GMAPID = 0;
// precedência: quem "transborda" por cima de quem nas bordas
const GPREC = { [T.DEEP]: 0, [T.WATER]: 1, [T.LAVA]: 2, [T.ICE]: 3, [T.SAND]: 4, [T.CAVE]: 5, [T.DIRT]: 6, [T.FARM]: 7, [T.ASH]: 8, [T.WASTE]: 9, [T.DGRASS]: 10, [T.GRASS]: 11, [T.FGRASS]: 12, [T.SNOW]: 13, [T.STONE]: 14, [T.CARPET]: 15, [T.WOOD]: 16, [T.COBBLE]: 17, [T.BRIDGE]: 18, [T.ROCK]: 30, [T.WALL]: 31, [T.CWALL]: 32 };
const isWet = t => t === T.WATER || t === T.DEEP;
const hashT = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function gCol(t, i) { const P = TILEPAL[t] || TILEPAL[T.GRASS]; return P[i || 0]; }
function groundRes() { return clamp(Math.round(PS * DPR * 0.75 * 4) / 4, 1.5, 4); }
function bakeChunk(m, cx0, cy0, res) {
  const W0 = CHU + CPAD * 2, [cn, c] = mkCanvas(W0 * res, W0 * res); c.scale(res, res); c.translate(CPAD - cx0 * CHU, CPAD - cy0 * CHU); c.lineJoin = 'round'; c.lineCap = 'round';
  const tx0 = cx0 * CHT - 1, ty0 = cy0 * CHT - 1, tx1 = tx0 + CHT + 2, ty1 = ty0 + CHT + 2, world = m.kind === 'world';
  const get = (x, y) => { const t = m.get(x, y); return !world && t === T.DEEP && (x < 0 || y < 0 || x >= m.w || y >= m.h) ? T.CWALL : t; };
  // 1) cor base de cada tile
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) { const t = get(x, y); c.fillStyle = gCol(t, 0); c.fillRect(x * TS - 0.5, y * TS - 0.5, TS + 1, TS + 1); }
  // 2) bordas orgânicas: tile de maior precedência derrama bolhas sobre o vizinho
  const order = []; for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) order.push([GPREC[get(x, y)] || 0, x, y]); order.sort((a, b) => a[0] - b[0]);
  for (const [p, x, y] of order) { const t = get(x, y); if (SOLIDT[t] && t !== T.DEEP) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = get(x + dx, y + dy); if ((GPREC[n] || 0) >= p || (SOLIDT[n] && n !== T.DEEP)) continue;
      c.fillStyle = gCol(t, 0); const ex = x * TS + 8 + dx * 8, ey = y * TS + 8 + dy * 8;
      for (let k = 0; k < 3; k++) { const u = (k - 1) * 5.5 + (hashT(x, y, k + dx * 3 + dy * 7) - 0.5) * 3, r = 3 + hashT(x + dx, y + dy, k) * 4.5; c.beginPath(); c.arc(ex + (dy ? u : 0) + dx * (r * 0.25), ey + (dx ? u : 0) + dy * (r * 0.25), r, 0, TAU); c.fill(); }
      if (isWet(n)) { // espuma e margem molhada
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.4; c.beginPath(); const fx = ex + dx * 5.5, fy = ey + dy * 5.5; if (dx) { c.moveTo(fx, fy - 8); c.quadraticCurveTo(fx + dx * 2, fy, fx, fy + 8); } else { c.moveTo(fx - 8, fy); c.quadraticCurveTo(fx, fy + dy * 2, fx + 8, fy); } c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.beginPath(); const gx = ex + dx * 9, gy = ey + dy * 9; if (dx) { c.moveTo(gx, gy - 6); c.lineTo(gx, gy + 6); } else { c.moveTo(gx - 6, gy); c.lineTo(gx + 6, gy); } c.stroke(); }
    } }
  // 3) detalhes pintados por tile
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
    const t = get(x, y), X = x * TS, Y = y * TS, r = k => hashT(x, y, k);
    switch (t) {
      case T.GRASS: case T.FGRASS: case T.DGRASS: { const n = 2 + Math.floor(r(1) * 3); for (let i = 0; i < n; i++) { const px = X + r(i * 3 + 2) * 16, py = Y + r(i * 3 + 3) * 16, h = 2.2 + r(i + 9) * 2.5; c.strokeStyle = i % 2 ? gCol(t, 1) : gCol(t, 2); c.lineWidth = 1.1; c.beginPath(); c.moveTo(px - 1.6, py - h); c.lineTo(px, py); c.lineTo(px + 1.8, py - h * 0.9); c.moveTo(px, py); c.lineTo(px + 0.2, py - h * 1.15); c.stroke(); }
        if (t === T.GRASS && r(20) < 0.07) { const col = ['#f06080', '#f4f4f4', '#f0d040', '#a070f0'][Math.floor(r(21) * 4)]; c.fillStyle = col; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(X + 3 + r(22 + k) * 10, Y + 3 + r(25 + k) * 10, 1.2, 0, TAU); c.fill(); } }
        if (r(30) < 0.25) { c.fillStyle = rgba(gCol(t, 1), 0.5); c.beginPath(); ell(c, X + 8, Y + 8, 6 + r(31) * 4, 3 + r(32) * 2); c.fill(); } break; }
      case T.SAND: case T.SNOW: case T.ASH: case T.WASTE: case T.CAVE: { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? gCol(t, 1) : gCol(t, 2); c.beginPath(); ell(c, X + r(i + 1) * 16, Y + r(i + 5) * 16, 1 + r(i + 9) * 1.4, 0.7 + r(i + 13) * 0.8); c.fill(); }
        if (t === T.SAND && r(40) < 0.25) { c.strokeStyle = rgba(gCol(t, 1), 0.7); c.lineWidth = 1; c.beginPath(); c.moveTo(X + 2, Y + 9); c.quadraticCurveTo(X + 8, Y + 6, X + 14, Y + 9); c.stroke(); }
        if (t === T.SNOW && r(41) < 0.3) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(X + r(42) * 16, Y + r(43) * 16, 0.9, 0, TAU); c.fill(); }
        if (t === T.ASH && r(44) < 0.12) { c.fillStyle = '#ff7030'; c.beginPath(); c.arc(X + r(45) * 16, Y + r(46) * 16, 1, 0, TAU); c.fill(); }
        if (t === T.WASTE && r(47) < 0.2) { c.strokeStyle = '#4a4652'; c.lineWidth = 1; c.beginPath(); c.moveTo(X + 3, Y + 4 + r(48) * 8); c.lineTo(X + 8, Y + 7 + r(49) * 4); c.lineTo(X + 13, Y + 5 + r(50) * 8); c.stroke(); } break; }
      case T.DIRT: for (let i = 0; i < 3; i++) { c.fillStyle = i ? gCol(t, 1) : '#7a6040'; c.beginPath(); ell(c, X + r(i + 1) * 16, Y + r(i + 4) * 16, 1.4, 1); c.fill(); } if (r(9) < 0.3) { c.strokeStyle = rgba('#5a4028', 0.35); c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y + 5 + r(10) * 6); c.lineTo(X + 16, Y + 5 + r(11) * 6); c.stroke(); } break;
      case T.FARM: for (let k = 0; k < 4; k++) { const fx = X + 2 + k * 4; c.fillStyle = '#6a4a2a'; c.fillRect(fx, Y, 2, 16); const col = (x + y) % 2 ? '#c8b040' : '#78a840'; for (let j = 0; j < 4; j++) { c.fillStyle = col; c.beginPath(); ell(c, fx + 1, Y + 2 + j * 4, 1.6, 1.4); c.fill(); } } break;
      case T.COBBLE: case T.STONE: for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const o = j % 2 ? 2.6 : 0, sx = X + i * 5.4 + o + 0.6, sy = Y + j * 5.4 + 0.6; c.fillStyle = shadeH(gCol(t, 0), (r(i + j * 3) - 0.5) * 24); c.strokeStyle = rgba(VOUT, 0.28); c.lineWidth = 0.8; c.beginPath(); rrect(c, sx, sy, 4.6, 4.4, 1.6); c.fill(); c.stroke(); } break;
      case T.WOOD: case T.BRIDGE: { for (let j = 0; j < 4; j++) { c.fillStyle = shadeH(gCol(t, 0), (r(j) - 0.5) * 20); c.fillRect(X, Y + j * 4, 16, 3.4); c.fillStyle = rgba(VOUT, 0.35); c.fillRect(X, Y + j * 4 + 3.4, 16, 0.6); }
        if (t === T.BRIDGE) { const wetL = isWet(get(x - 1, y)) || get(x - 1, y) === T.LAVA, wetR = isWet(get(x + 1, y)) || get(x + 1, y) === T.LAVA; c.fillStyle = '#5a4028'; if (wetL) c.fillRect(X, Y, 2, 16); if (wetR) c.fillRect(X + 14, Y, 2, 16); } break; }
      case T.ICE: if (r(5) > 0.22) { if (r(6) < 0.3) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); ell(c, X + 8, Y + 8, 5, 1.6, -0.4); c.fill(); } break; } c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(X + 2 + r(1) * 4, Y + 2 + r(2) * 4); c.lineTo(X + 8, Y + 8); c.lineTo(X + 12 + r(3) * 3, Y + 6); c.moveTo(X + 8, Y + 8); c.lineTo(X + 9, Y + 14); c.stroke(); break;
      case T.WATER: case T.DEEP: if (r(1) < 0.45) { c.strokeStyle = rgba(gCol(t, 2), 0.8); c.lineWidth = 1; const wx = X + r(2) * 10, wy = Y + 3 + r(3) * 10; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 2.5, wy - 2, wx + 5, wy); c.quadraticCurveTo(wx + 7.5, wy + 2, wx + 10, wy); c.stroke(); }
        if (t === T.DEEP && world) { const sh = [get(x, y - 1), get(x - 1, y), get(x + 1, y), get(x, y + 1)].some(q => q === T.WATER); if (sh) { c.fillStyle = 'rgba(80,140,210,.22)'; c.fillRect(X, Y, TS, TS); } } break;
      case T.LAVA: for (let i = 0; i < 3; i++) { c.fillStyle = i ? '#ffa030' : '#ffd060'; c.beginPath(); ell(c, X + r(i + 1) * 16, Y + r(i + 4) * 16, 2.5 - i * 0.5, 1.6); c.fill(); } c.strokeStyle = 'rgba(80,20,10,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X, Y + 4 + r(9) * 8); c.quadraticCurveTo(X + 8, Y + r(10) * 16, X + 16, Y + 4 + r(11) * 8); c.stroke(); break;
      case T.CARPET: c.fillStyle = '#c8a040'; if (get(x - 1, y) !== T.CARPET) c.fillRect(X, Y, 1.5, 16); if (get(x + 1, y) !== T.CARPET) c.fillRect(X + 14.5, Y, 1.5, 16); c.fillStyle = rgba('#000000', 0.12); c.beginPath(); c.arc(X + 8, Y + 8, 3, 0, TAU); c.fill(); break;
    }
  }
  // 3b) manchas de luz e sombra das árvores (mapa de tons fixo do mapa) — assadas aqui, sem custo por quadro
  const tm = tintMap(m); if (tm) { const sx0 = Math.max(0, tx0), sy0 = Math.max(0, ty0), sx1 = Math.min(m.w, tx1 + 1), sy1 = Math.min(m.h, ty1 + 1); if (sx1 > sx0 && sy1 > sy0) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(tm, sx0, sy0, sx1 - sx0, sy1 - sy0, sx0 * TS + 8, sy0 * TS + 8, (sx1 - sx0) * TS, (sy1 - sy0) * TS); c.restore(); } }
  // 4) sombra de contato abaixo de paredes / rochas
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) { const t = get(x, y), up = get(x, y - 1); if (!SOLIDT[t] && SOLIDT[up] && up !== T.DEEP) { const g = c.createLinearGradient(0, y * TS, 0, y * TS + 6); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x * TS, y * TS, TS, 6); } }
  // 5) blocos sólidos: topo arredondado + face frontal em 3/4
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
    const t = get(x, y); if (!SOLIDT[t] || t === T.DEEP) continue; const X = x * TS, Y = y * TS, top = gCol(t, 0), dn = get(x, y + 1), up = get(x, y - 1), lf = get(x - 1, y), rt = get(x + 1, y);
    const sol = q => SOLIDT[q] && q !== T.DEEP;
    c.fillStyle = top; c.fillRect(X, Y, TS, TS);
    if (t === T.ROCK) { const rc = m.kind === 'world' && m.region && m.region[y * m.w + x] === 0 ? '#c8d2de' : '#857b90'; c.fillStyle = shadeH(rc, -22); c.fillRect(X, Y, TS, TS);
      for (let i = 0; i < 3; i++) { const bx = X + 2 + hashT(x, y, i) * 12, by = Y + 3 + hashT(x, y, i + 3) * 10, br = 4 + hashT(x, y, i + 6) * 3.5, col = shadeH(rc, (hashT(x, y, i + 9) - 0.5) * 24);
        c.fillStyle = col; c.strokeStyle = rgba(VOUT, 0.55); c.lineWidth = 0.9; c.beginPath(); c.moveTo(bx - br, by + br * 0.5); c.lineTo(bx - br * 0.7, by - br * 0.5); c.lineTo(bx - br * 0.1, by - br); c.lineTo(bx + br * 0.8, by - br * 0.6); c.lineTo(bx + br, by + br * 0.4); c.lineTo(bx + br * 0.3, by + br * 0.8); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = rgba('#ffffff', 0.28); c.beginPath(); c.moveTo(bx - br * 0.7, by - br * 0.45); c.lineTo(bx - br * 0.1, by - br * 0.9); c.lineTo(bx + br * 0.4, by - br * 0.55); c.lineTo(bx - br * 0.2, by - br * 0.3); c.closePath(); c.fill(); } }
    if (t === T.WALL) { c.strokeStyle = rgba(VOUT, 0.25); c.lineWidth = 0.8; c.beginPath(); c.moveTo(X, Y + 8); c.lineTo(X + 16, Y + 8); c.moveTo(X + (y % 2 ? 4 : 12), Y); c.lineTo(X + (y % 2 ? 4 : 12), Y + 8); c.moveTo(X + (y % 2 ? 12 : 4), Y + 8); c.lineTo(X + (y % 2 ? 12 : 4), Y + 16); c.stroke(); }
    c.strokeStyle = VOUT; c.lineWidth = 1.4; c.beginPath();
    if (!sol(up)) { c.moveTo(X, Y + 0.7); c.lineTo(X + TS, Y + 0.7); } if (!sol(lf)) { c.moveTo(X + 0.7, Y); c.lineTo(X + 0.7, Y + TS); } if (!sol(rt)) { c.moveTo(X + TS - 0.7, Y); c.lineTo(X + TS - 0.7, Y + TS); } c.stroke();
    if (!sol(up)) { c.fillStyle = rgba('#ffffff', 0.18); c.fillRect(X, Y + 1.4, TS, 1.6); }
    if (!sol(dn) && dn !== T.DEEP) { const F = FACE[t] || ['#4a4252', '#3a3442'], fh = 8, fy = Y + TS - fh;
      c.fillStyle = F[0]; c.fillRect(X, fy, TS, fh); c.fillStyle = F[1]; c.fillRect(X, fy + fh - 2.5, TS, 2.5);
      if (t === T.WALL) { c.strokeStyle = rgba(VOUT, 0.4); c.lineWidth = 0.8; c.beginPath(); c.moveTo(X, fy + 4); c.lineTo(X + TS, fy + 4); c.moveTo(X + (x % 2 ? 5 : 11), fy); c.lineTo(X + (x % 2 ? 5 : 11), fy + 4); c.stroke(); }
      else { c.strokeStyle = rgba(VOUT, 0.35); c.lineWidth = 0.8; c.beginPath(); c.moveTo(X + 4, fy + 1); c.lineTo(X + 5, fy + 5); c.moveTo(X + 11, fy + 2); c.lineTo(X + 12, fy + 6); c.stroke(); }
      c.strokeStyle = VOUT; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, fy); c.lineTo(X + TS, fy); c.moveTo(X, Y + TS - 0.7); c.lineTo(X + TS, Y + TS - 0.7); c.stroke(); }
  }
  return cn;
}
let GTICK = 0;
function chunkFor(m, cx0, cy0, res, allowBake) {
  if (!m.gid) m.gid = ++GMAPID; const key = m.gid + ':' + cx0 + ':' + cy0 + '@' + res; let e = GCACHE.get(key);
  if (!e) { if (!allowBake) return null; e = { cn: bakeChunk(m, cx0, cy0, res), used: ++GTICK, fresh: 1 }; GCACHE.set(key, e);
    if (GCACHE.size > 48) { let ok = null, ou = Infinity; for (const [k2, v] of GCACHE) if (v !== e && v.used < ou) { ou = v.used; ok = k2; } if (ok) GCACHE.delete(ok); } }
  e.used = ++GTICK; return e;
}
function invalidateGround(m) { for (const k of [...GCACHE.keys()]) if (k.startsWith(m.gid + ':')) GCACHE.delete(k); }
function drawGround(m, cx, cy) {
  const res = groundRes(); let baked = 0;
  lc.fillStyle = m.kind === 'world' ? gCol(T.DEEP, 0) : '#0c0810'; lc.fillRect(0, 0, LW + 2, LH + 2);
  const a = Math.max(0, Math.floor(cx / CHU)), b = Math.min(Math.ceil(m.w / CHT) - 1, Math.floor((cx + LW) / CHU)), c0 = Math.max(0, Math.floor(cy / CHU)), d = Math.min(Math.ceil(m.h / CHT) - 1, Math.floor((cy + LH) / CHU));
  for (let gy = c0; gy <= d; gy++) for (let gx = a; gx <= b; gx++) {
    const ch = chunkFor(m, gx, gy, res, baked < 1 || !m.gReady); if (!ch) { // ainda não assado: cores lisas
      for (let y = gy * CHT; y < Math.min(m.h, gy * CHT + CHT); y++) for (let x = gx * CHT; x < Math.min(m.w, gx * CHT + CHT); x++) { lc.fillStyle = gCol(m.t[y * m.w + x], 0); lc.fillRect(x * TS - cx, y * TS - cy, TS + 0.5, TS + 0.5); } continue; }
    if (ch.fresh) { ch.fresh = 0; baked++; }
    lc.drawImage(ch.cn, gx * CHU - CPAD - cx, gy * CHU - CPAD - cy, CHU + CPAD * 2, CHU + CPAD * 2);
  }
  m.gReady = 1;
  // pré-assa um bloco por quadro no anel em volta da tela, para nunca aparecer cor lisa ao andar
  if (!baked) { const nx = Math.ceil(m.w / CHT) - 1, ny = Math.ceil(m.h / CHT) - 1; outer: for (let gy = Math.max(0, c0 - 1); gy <= Math.min(ny, d + 1); gy++) for (let gx = Math.max(0, a - 1); gx <= Math.min(nx, b + 1); gx++) { if (!GCACHE.has(m.gid + ':' + gx + ':' + gy + '@' + res)) { chunkFor(m, gx, gy, res, true).fresh = 0; break outer; } } }
  // água viva: brilhos que correm sobre a água visível
  const x0 = Math.max(0, Math.floor(cx / TS)), y0 = Math.max(0, Math.floor(cy / TS)), x1 = Math.min(m.w - 1, Math.floor((cx + LW) / TS)), y1 = Math.min(m.h - 1, Math.floor((cy + LH) / TS) + 1);
  lc.lineCap = 'round';
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = m.t[y * m.w + x];
    if (isWet(t)) { const h = hashT(x, y, 77); if (h > 0.35) continue; const ph = animT * 1.3 + h * 40, al = Math.max(0, Math.sin(ph)) * 0.55; if (al < 0.05) continue; const X = x * TS - cx + 3 + h * 20, Y = y * TS - cy + 5 + ((h * 97) % 1) * 8 + Math.sin(ph * 0.5) * 1.5;
      lc.strokeStyle = `rgba(220,240,255,${al})`; lc.lineWidth = 1.1; lc.beginPath(); lc.moveTo(X, Y); lc.quadraticCurveTo(X + 3, Y - 1.4, X + 6, Y); lc.stroke(); }
    else if (t === T.LAVA) { const h = hashT(x, y, 78), al = 0.25 + Math.sin(animT * 2 + h * 30) * 0.2; lc.fillStyle = `rgba(255,220,120,${al})`; lc.beginPath(); lc.arc(x * TS - cx + 8, y * TS - cy + 8, 5 + h * 3, 0, TAU); lc.fill(); } }
}
