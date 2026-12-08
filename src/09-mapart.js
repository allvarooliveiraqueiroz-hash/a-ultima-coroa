// PROTOTYPE - NOT FOR PRODUCTION
// Mapa ilustrado do continente (estilo pergaminho pintado, 16-bit)
const MAPK = 4; // 200x140 tiles -> 800x560
const MAP_TERR = {}; // cor pintada por tipo de tile
function mapTerrCol(t) {
  if (MAP_TERR[t]) return MAP_TERR[t];
  const c = { [T.DEEP]: '#2a4f86', [T.WATER]: '#3f74ad', [T.SAND]: '#d9c58a', [T.GRASS]: '#7fae55', [T.FGRASS]: '#4f8a44', [T.SNOW]: '#e6eef2', [T.ASH]: '#7a6a66',
    [T.DIRT]: '#a88d5e', [T.COBBLE]: '#b0a690', [T.LAVA]: '#e2582a', [T.ICE]: '#bfe0ee', [T.ROCK]: '#8a8278', [T.BRIDGE]: '#9a7448', [T.WOOD]: '#9a7448', [T.STONE]: '#a8a296',
    [T.WALL]: '#7a746c', [T.CAVE]: '#5a5248', [T.CWALL]: '#4a443c', [T.CARPET]: '#a03838', [T.WASTE]: '#8a8a96', [T.FARM]: '#c8b45a', [T.DGRASS]: '#b2a85a' }[t] || '#888';
  return (MAP_TERR[t] = c);
}
function mapHash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function buildMapArt(m) {
  const W = m.w * MAPK, H = m.h * MAPK, [c, g] = mkCv(W, H), id = g.createImageData(W, H), d = id.data;
  const isW = (x, y) => { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true; const t = m.t[y * m.w + x]; return t === T.DEEP || t === T.WATER; };
  // distância até a costa (para a água rasa e o degradê do mar)
  const dist = new Float32Array(m.w * m.h).fill(99);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (!isW(x, y)) dist[y * m.w + x] = 0;
  for (let k = 0; k < 2; k++) {
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const i = y * m.w + x; if (x) dist[i] = Math.min(dist[i], dist[i - 1] + 1); if (y) dist[i] = Math.min(dist[i], dist[i - m.w] + 1); }
    for (let y = m.h - 1; y >= 0; y--) for (let x = m.w - 1; x >= 0; x--) { const i = y * m.w + x; if (x < m.w - 1) dist[i] = Math.min(dist[i], dist[i + 1] + 1); if (y < m.h - 1) dist[i] = Math.min(dist[i], dist[i + m.w] + 1); }
  }
  const sea = ['#8fc4d8', '#6aa6c8', '#4f8cbc', '#3d76aa', '#305f96', '#284f84'];
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const tx = (px / MAPK) | 0, ty = (py / MAPK) | 0, i = ty * m.w + tx, t = m.t[i], o = (py * W + px) * 4;
    let col;
    if (isW(tx, ty)) {
      // interpola distância para costa suave
      const dd = dist[i] + (mapHash(px, py) - 0.5) * 0.9; col = hexRGB(sea[clamp(Math.floor(dd / 1.6), 0, sea.length - 1)]);
      // marcas de onda
      if (dd > 3 && (px + ((py / 6) | 0) * 7) % 23 < 3 && py % 6 === 0) col = col.map(v => Math.min(255, v + 28));
    } else {
      col = hexRGB(mapTerrCol(t)); const n = (mapHash(tx * 3 + (px & 1), ty * 5 + (py & 1)) - 0.5) * 18;
      // luz de cima-esquerda (relevo falso)
      const lit = (isW(tx - 1, ty) ? 0 : 0) + (dist[i] === 0 && isW(tx, ty - 1) && py % MAPK === 0 ? 30 : 0);
      col = col.map(v => clamp(v + n + lit, 0, 255));
    }
    d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  // contorno de tinta na costa (com sombra para dentro do mar)
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (isW(x, y)) continue; const X = x * MAPK, Y = y * MAPK;
    g.fillStyle = '#1a2a3e';
    if (isW(x - 1, y)) g.fillRect(X - 1, Y, 1, MAPK); if (isW(x + 1, y)) g.fillRect(X + MAPK, Y, 1, MAPK);
    if (isW(x, y - 1)) g.fillRect(X, Y - 1, MAPK, 1); if (isW(x, y + 1)) { g.fillRect(X, Y + MAPK, MAPK, 1); g.fillStyle = 'rgba(20,30,50,.35)'; g.fillRect(X, Y + MAPK + 1, MAPK, 2); }
  }
  // estradas (traço pontilhado)
  if (m.roads) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.roads[y * m.w + x] && !isW(x, y) && (x + y) % 2 === 0) { g.fillStyle = '#5a3e22'; g.fillRect(x * MAPK + 1, y * MAPK + 1, 2, 2); }
  // ícones: montanhas e florestas (amostrados)
  const icons = [];
  for (let y = 2; y < m.h - 2; y += 4) for (let x = 2; x < m.w - 2; x += 4) {
    if (mapHash(x * 7, y * 3) < 0.35) continue;
    const jx = x + Math.floor(mapHash(x, y) * 3) - 1, jy = y + Math.floor(mapHash(y, x) * 3) - 1, t = m.t[jy * m.w + jx];
    if (m.cities.some(ct => Math.abs(ct.cx - jx) < 6 && Math.abs(ct.cy - jy) < 5)) continue;
    if (t === T.ROCK) icons.push({ k: 'mt', x: jx, y: jy });
  }
  for (const o of m.objs) if (TREE_T[o.type] && mapHash(o.x, o.y) < 0.32) { const tx = Math.floor(o.x / TS), ty = Math.floor(o.y / TS); if (!m.cities.some(ct => Math.abs(ct.cx - tx) < 5 && Math.abs(ct.cy - ty) < 4)) icons.push({ k: o.type, x: tx, y: ty }); }
  icons.sort((a, b) => a.y - b.y);
  for (const ic of icons) { const X = ic.x * MAPK + 2, Y = ic.y * MAPK + 3; if (ic.k === 'mt') mapMountain(g, X, Y, m.region[ic.y * m.w + ic.x] === 0); else mapTree(g, X, Y, ic.k); }
  // vulcão/lava brilhando já pintado; nomes das regiões
  const acc = {}; for (let y = 0; y < m.h; y += 2) for (let x = 0; x < m.w; x += 2) { const i = y * m.w + x; if (isW(x, y)) continue; const r = m.region[i]; (acc[r] = acc[r] || [0, 0, 0]); acc[r][0] += x; acc[r][1] += y; acc[r][2]++; }
  m.regLabels = Object.keys(acc).filter(r => acc[r][2] > 40 && +r !== OC).map(r => {
    const cx = acc[r][0] / acc[r][2], cy = acc[r][1] / acc[r][2]; let best = [cx, cy], bs = -1e9;
    for (let dy = -12; dy <= 12; dy += 2) for (let dx = -16; dx <= 16; dx += 2) { const x = Math.round(cx + dx), y = Math.round(cy + dy); if (x < 12 || y < 10 || x >= m.w - 12 || y >= m.h - 10 || m.region[y * m.w + x] !== +r || isW(x, y)) continue; let dmin = 99; for (const ct of m.cities) dmin = Math.min(dmin, Math.hypot((ct.cx - x) / 1.6, ct.cy - y)); const sc = Math.min(dmin, 9) * 3 - Math.hypot(dx, dy) * 0.4; if (sc > bs) { bs = sc; best = [x, y]; } }
    return { r: +r, x: best[0], y: best[1] }; });
  return c;
}
function mapMountain(g, x, y, snow) {
  // pico 16-bit com lado iluminado e sombra
  const h = 9, w = 7;
  for (let r = 0; r < h; r++) { const half = Math.round(r * w / h); g.fillStyle = '#3a3430'; g.fillRect(x - half - 1, y - h + r, half * 2 + 3, 1); g.fillStyle = '#b8ae9e'; g.fillRect(x - half, y - h + r, half, 1); g.fillStyle = '#7a7064'; g.fillRect(x, y - h + r, half + 1, 1); if (r < 3 || (snow && r < 5)) { g.fillStyle = '#f4f8fa'; g.fillRect(x - half, y - h + r, half * 2 + 1, 1); } }
}
function mapTree(g, x, y, k) {
  const col = k === 'maple' ? ['#8a2830', '#c4404a'] : k === 'dead' ? ['#3a2c28', '#6a5248'] : k === 'snowpine' ? ['#2e5a48', '#e8f0f2'] : k === 'palm' ? ['#3a7a3a', '#7ac060'] : k === 'pine' ? ['#1e4a30', '#3a7a48'] : ['#245a2c', '#4a9a48'];
  g.fillStyle = '#4a3020'; g.fillRect(x, y - 1, 1, 2);
  if (k === 'pine' || k === 'snowpine') { g.fillStyle = '#10241a'; g.fillRect(x - 2, y - 2, 5, 1); g.fillRect(x - 1, y - 5, 3, 3); g.fillStyle = col[0]; g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x, y - 5, 1, 3); g.fillStyle = col[1]; g.fillRect(x, y - 5, 1, 1); }
  else if (k === 'dead') { g.fillStyle = col[0]; g.fillRect(x, y - 4, 1, 4); g.fillRect(x - 1, y - 3, 1, 1); g.fillRect(x + 1, y - 4, 1, 1); }
  else { g.fillStyle = '#10241a'; g.fillRect(x - 2, y - 5, 5, 4); g.fillStyle = col[0]; g.fillRect(x - 1, y - 4, 3, 3); g.fillStyle = col[1]; g.fillRect(x - 1, y - 4, 1, 1); }
}
function mapCastle(g, x, y, K, cap, threat) {
  // castelo com torres + bandeira da casa
  const s = cap ? 1.5 : 1, w = Math.round(12 * s), h = Math.round(9 * s), X = Math.round(x - w / 2), Y = Math.round(y - h / 2);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X + 2, Y + h, w, 2);
  g.fillStyle = '#1a1420'; g.fillRect(X - 1, Y - 1, w + 2, h + 2); g.fillRect(X - 2, Y - 4, 5, h + 5); g.fillRect(X + w - 3, Y - 4, 5, h + 5);
  g.fillStyle = '#d8d2c4'; g.fillRect(X, Y, w, h); g.fillStyle = '#a8a092'; g.fillRect(X + w / 2, Y, w / 2, h);
  g.fillStyle = '#e8e2d4'; g.fillRect(X - 1, Y - 3, 3, h + 3); g.fillStyle = '#b0a898'; g.fillRect(X + w - 2, Y - 3, 3, h + 3);
  g.fillStyle = '#1a1420'; for (let i = 3; i < w - 3; i += 2) g.fillRect(X + i, Y - 1, 1, 1);
  g.fillStyle = '#3a2a20'; g.fillRect(X + w / 2 - 1, Y + h - 4, 3, 4);
  g.fillStyle = K.color; g.fillRect(X - 1, Y - 3, 3, 2); g.fillRect(X + w - 2, Y - 3, 3, 2);
  // mastro e flâmula
  const fx = X + Math.round(w / 2), fy = Y - (cap ? 11 : 8);
  g.fillStyle = '#1a1420'; g.fillRect(fx, fy, 1, Y - fy);
  g.fillStyle = threat ? '#ff3020' : K.color; g.fillRect(fx + 1, fy, cap ? 7 : 5, cap ? 4 : 3); g.fillStyle = K.dark || shade(K.color, -60); g.fillRect(fx + 1, fy + (cap ? 3 : 2), cap ? 7 : 5, 1);
  if (cap) { g.fillStyle = '#ffd040'; g.fillRect(X + w / 2 - 2, Y + 2, 5, 1); g.fillRect(X + w / 2 - 2, Y + 1, 1, 1); g.fillRect(X + w / 2, Y + 1, 1, 1); g.fillRect(X + w / 2 + 2, Y + 1, 1, 1); }
}
function mapLabel(g, txt, x, y, size, col, plaque) {
  g.font = `bold ${size}px Georgia, 'Times New Roman', serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (plaque) { const w = Math.ceil(g.measureText(txt).width) + 8, h = size + 4; g.fillStyle = 'rgba(30,20,14,.78)'; g.fillRect(Math.round(x - w / 2), Math.round(y - h / 2), w, h); g.fillStyle = plaque; g.fillRect(Math.round(x - w / 2), Math.round(y + h / 2) - 1, w, 1); }
  g.fillStyle = 'rgba(20,12,8,.9)'; g.fillText(txt, x + 1, y + 1); g.fillStyle = col; g.fillText(txt, x, y);
}
function mapCompass(g, x, y) {
  g.fillStyle = 'rgba(244,228,190,.85)'; g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#5a3e22'; g.lineWidth = 2; g.stroke();
  const pt = (a, l, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.lineTo(x + Math.cos(a + 2.4) * 5, y + Math.sin(a + 2.4) * 5); g.lineTo(x, y); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.lineTo(x + Math.cos(a - 2.4) * 5, y + Math.sin(a - 2.4) * 5); g.lineTo(x, y); g.closePath(); g.fillStyle = shade(c, 50); g.fill(); };
  for (let k = 0; k < 4; k++) pt(k * Math.PI / 2 + Math.PI / 4, 11, '#7a5a3a');
  for (let k = 0; k < 4; k++) pt(k * Math.PI / 2 - Math.PI / 2, 19, k === 0 ? '#b02828' : '#3a2a1c');
  mapLabel(g, 'N', x, y - 30, 13, '#ffe8b0');
}
function mapFrame(g, W, H) {
  // moldura de madeira e ouro com cantos
  g.fillStyle = '#3a2414'; g.fillRect(0, 0, W, 8); g.fillRect(0, H - 8, W, 8); g.fillRect(0, 0, 8, H); g.fillRect(W - 8, 0, 8, H);
  g.fillStyle = '#c89a3a'; g.fillRect(8, 8, W - 16, 2); g.fillRect(8, H - 10, W - 16, 2); g.fillRect(8, 8, 2, H - 16); g.fillRect(W - 10, 8, 2, H - 16);
  g.fillStyle = '#6a4424'; for (let x = 4; x < W; x += 16) { g.fillRect(x, 3, 8, 2); g.fillRect(x + 8, H - 5, 8, 2); } for (let y = 4; y < H; y += 16) { g.fillRect(3, y, 2, 8); g.fillRect(W - 5, y + 8, 2, 8); }
  for (const [cx, cy] of [[0, 0], [W - 20, 0], [0, H - 20], [W - 20, H - 20]]) { g.fillStyle = '#1a1008'; g.fillRect(cx, cy, 20, 20); g.fillStyle = '#e0b048'; g.fillRect(cx + 3, cy + 3, 14, 14); g.fillStyle = '#8a5a1a'; g.fillRect(cx + 6, cy + 6, 8, 8); g.fillStyle = '#ffe890'; g.fillRect(cx + 8, cy + 8, 4, 4); }
}
function drawBigMap(c) {
  if (!WORLD) return; const g = c.getContext('2d'), W = c.width, H = c.height; g.imageSmoothingEnabled = false;
  if (!WORLD.art) WORLD.art = buildMapArt(WORLD);
  const V = mapView, vw = WW / V.z, vh = WH / V.z; V.x = clamp(V.x, 0, WW - vw); V.y = clamp(V.y, 0, WH - vh);
  g.fillStyle = '#284f84'; g.fillRect(0, 0, W, H); g.drawImage(WORLD.art, V.x * MAPK, V.y * MAPK, vw * MAPK, vh * MAPK, 0, 0, W, H);
  const kx = W / vw, ky = H / vh, blink = Math.floor(animT * 3) % 2, X = t => (t - V.x) * kx, Y = t => (t - V.y) * ky;
  // névoa de guerra: pergaminho velho com hachuras
  if (!WORLD.fogArt || WORLD.fogN !== WORLD.explored.reduce((a, b) => a + b, 0)) {
    const [fc, fg] = WORLD.fogArt ? [WORLD.fogArt, WORLD.fogArt.getContext('2d')] : mkCv(WW * MAPK, WH * MAPK); WORLD.fogArt = fc; WORLD.fogN = WORLD.explored.reduce((a, b) => a + b, 0);
    fg.clearRect(0, 0, fc.width, fc.height);
    for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) { if (WORLD.explored[y * WW + x]) continue; const e = (WORLD.explored[y * WW + x - 1] || WORLD.explored[y * WW + x + 1] || WORLD.explored[(y - 1) * WW + x] || WORLD.explored[(y + 1) * WW + x]); const v = mapHash(x, y); fg.fillStyle = e ? `rgba(210,186,140,${0.55 + v * 0.15})` : `rgb(${200 + v * 20 | 0},${176 + v * 18 | 0},${128 + v * 14 | 0})`; fg.fillRect(x * MAPK, y * MAPK, MAPK, MAPK); if (!e && (x + y) % 4 === 0) { fg.fillStyle = 'rgba(120,90,50,.25)'; fg.fillRect(x * MAPK, y * MAPK + 3, MAPK, 1); } }
  }
  g.drawImage(WORLD.fogArt, V.x * MAPK, V.y * MAPK, vw * MAPK, vh * MAPK, 0, 0, W, H);
  // nomes das regiões (reinos) em letra grande e transparente
  for (const r of WORLD.regLabels || []) { const K = r.r < KING.length ? KING[r.r] : TIDE; if (!WORLD.explored[Math.round(r.y) * WW + Math.round(r.x)] && r.r !== S.kingdom) continue; g.globalAlpha = 0.8; mapLabel(g, K.name.toUpperCase(), X(r.x), Y(r.y), 22, mix(K.color, '#ffffff', 0.25)); g.globalAlpha = 1; }
  // cidadela
  if (S.tide) { const x = X(WORLD.citadel.x / TS), y = Y(WORLD.citadel.y / TS); mapCastle(g, x, y, TIDE, true, blink); mapLabel(g, CITADEL.n, x, y + 18, 11, '#a8eaff', '#80f0ff'); }
  // cidades
  for (const ct of WORLD.cities) {
    const x = X(ct.cx), y = Y(ct.cy), own = S.owners[ct.i], K = OWNC(own), cap = CITIES[ct.i].cap, th = S.threats.some(t => t.city === ct.i) && blink;
    if (own === S.kingdom) { g.fillStyle = 'rgba(255,224,96,.22)'; g.beginPath(); g.arc(x, y, cap ? 18 : 13, 0, Math.PI * 2); g.fill(); }
    mapCastle(g, x, y, K, cap, th);
    mapLabel(g, CITIES[ct.i].n, x, y + (cap ? 16 : 13), cap ? 12 : 11, own === S.kingdom ? '#ffe890' : '#ffffff', K.color);
  }
  // pontos de interesse
  for (const p of WORLD.pois) {
    if (!WORLD.explored[p.ty * WW + p.tx] || p.type === 'den') continue; const st = S.pois[p.id] || {}, x = X(p.tx), y = Y(p.ty);
    const done = st.cleared || st.used || st.opened, col = done ? '#6a6670' : p.type === 'cave' ? '#c08060' : p.type === 'shrine' ? '#80f0ff' : p.type === 'camp' ? '#ff6a3a' : p.type === 'ruin' ? '#ffd040' : null; if (!col) continue;
    g.fillStyle = '#1a1420'; g.fillRect(x - 4, y - 4, 9, 9); g.fillStyle = col; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = shade(col, 60); g.fillRect(x - 3, y - 3, 3, 2);
    if (p.type === 'camp' && !done) { g.fillStyle = '#ffe060'; g.fillRect(x, y - 2, 1, 3); }
  }
  // herói (marcador animado)
  if (P && G.map === WORLD) { const x = X(P.x / TS), y = Y(P.y / TS), r = 6 + (blink ? 2 : 0); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.fillStyle = heroAccent(); g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = '#1a1420'; g.fillRect(x - 1, y - 1, 2, 2); mapLabel(g, 'Você', x, y - 14, 11, '#ffffff', heroAccent()); }
  if (S.wolfQ && !S.wolf.has) { const x = X(S.wolfQ.x / TS), y = Y(S.wolfQ.y / TS); g.fillStyle = blink ? '#ffd040' : '#fff'; g.fillRect(x - 3, y - 3, 6, 6); }
  // destaque do que está sob o mouse
  if (mapHover) { const x = X(mapHover.x), y = Y(mapHover.y), r = 14 + (blink ? 2 : 0); g.strokeStyle = '#ffe890'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
  if (V.z > 1) { g.fillStyle = 'rgba(20,12,8,.75)'; g.fillRect(16, H - 34, 92, 20); mapLabel(g, 'Zoom ' + V.z + 'x', 62, H - 24, 12, '#ffe890'); }
  // cartela do título + rosa dos ventos + moldura
  g.font = `bold 18px Georgia, 'Times New Roman', serif`; const tw = Math.ceil(g.measureText('O Continente das Sete Coroas').width / 2) + 16;
  g.fillStyle = 'rgba(244,228,190,.94)'; g.fillRect(W / 2 - tw, 14, tw * 2, 30); g.strokeStyle = '#5a3e22'; g.lineWidth = 2; g.strokeRect(W / 2 - tw, 14, tw * 2, 30);
  g.fillStyle = '#5a3e22'; g.fillRect(W / 2 - tw - 8, 22, 8, 14); g.fillRect(W / 2 + tw, 22, 8, 14); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2414'; g.fillText('O Continente das Sete Coroas', W / 2, 30);
  mapCompass(g, W - 52, H - 56);
  mapFrame(g, W, H);
}

// ---------- navegação do mapa: zoom, arrastar, dica ----------
const mapView = { z: 1, x: 0, y: 0 };
let mapHover = null;
const MAPZ = [1, 1.5, 2, 3, 4];
function mapZoom(dir, fx, fy) {
  const V = mapView, i = MAPZ.indexOf(V.z), nz = MAPZ[clamp((i < 0 ? 0 : i) + dir, 0, MAPZ.length - 1)]; if (nz === V.z) return;
  const tx = V.x + fx * WW / V.z, ty = V.y + fy * WH / V.z; V.z = nz; V.x = tx - fx * WW / nz; V.y = ty - fy * WH / nz;
}
function mapCenter(tx, ty) { const V = mapView; V.x = tx - WW / V.z / 2; V.y = ty - WH / V.z / 2; }
/** O que está no ponto (em tiles) do mapa: cidade ou ponto de interesse. */
function mapPick(x, y) {
  let best = null, bd = 7 / Math.sqrt(mapView.z) + 1;
  for (const ct of WORLD.cities) { const d = Math.hypot(ct.cx - x, ct.cy - y); if (d < bd) { bd = d; best = { k: 'city', ct, x: ct.cx, y: ct.cy }; } }
  if (!best) for (const p of WORLD.pois) { if (!WORLD.explored[p.ty * WW + p.tx] || p.type === 'den') continue; const d = Math.hypot(p.tx - x, p.ty - y); if (d < 3) { best = { k: 'poi', p, x: p.tx, y: p.ty }; break; } }
  return best;
}
function mapTipHtml(h) {
  if (h.k === 'city') { const i = h.ct.i, own = S.owners[i], K = OWNC(own), th = S.threats.some(t => t.city === i);
    return `<b style="color:${K.color}">${CITIES[i].n}</b>${CITIES[i].cap ? ' (capital)' : ''}<br><small>${own === S.kingdom ? 'Sua cidade' : K.name} • nível ${Math.round(cityLevel(i))}${th ? ' • <span style="color:#ff6a5a">sob ataque!</span>' : ''}<br>${canTravel(i) ? 'Clique para viajar' : 'Longe demais para viajar'}</small>`; }
  const p = h.p, st = S.pois[p.id] || {}, N = { cave: 'Caverna', shrine: 'Santuário', camp: 'Acampamento de bandidos', ruin: 'Ruína antiga' }[p.type] || p.type;
  return `<b>${N}</b><br><small>${st.cleared || st.used || st.opened ? 'Já visitado' : 'Ainda não explorado'}</small>`;
}
