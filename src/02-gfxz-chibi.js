// PROTOTYPE - NOT FOR PRODUCTION
// ---------- personagens chibi anime (feitos do zero) ----------
// Cabeça grande (~40% da altura), cabelo volumoso com brilho, olhos grandes, corpo pequeno.
// Usa o mesmo objeto de visual L de genHeroHD (classe, cores, chapéu, cachecol, capa, arma...).
const CB_W = 50, CB_H = 58, CB_FEET = 53;
/** Desenha um personagem chibi. dir: 0 frente, 1 costas, 2 lado (3/4 para a direita). pose: i, w, a, h. */
function genChibi(L, dir, pose, fr) {
  const sc = L.s || 1, [c, g] = mkCv(Math.ceil(CB_W * sc) + 2, Math.ceil(CB_H * sc) + 2), p = painter(g, sc, 1, 1);
  const NJ = !!L.ninja, cls = L.cls || 'guerreiro';
  const base = NJ ? Object.assign({}, HD_OUT[cls] || HD_OUT.guerreiro, NINJA_OUT, NINJA_CLS[cls] || {}, { plate: 0, tab: 0, strap: 0 }, NINJA_CLS[cls] && NINJA_CLS[cls].cloak ? { cowl: NINJA_CLS[cls].cloak } : { cowl: 0 }) : (HD_OUT[cls] || HD_OUT.guerreiro);
  const O = Object.assign({}, base, L.body ? { body: L.body } : {}, L.legs ? { legs: L.legs } : {}, L.boots ? { boots: L.boots } : {});
  if (L.bare) O.plate = 0, O.tab = 0, O.paul = 0;
  const kc = L.emb || '#c83a3a', kd = L.trim || shade(kc, -40), AC = ramp(L.accent || (NJ ? '#d0202c' : kc));
  const SK = ramp(L.skin || '#f0c8a0'), BD = ramp(O.body), LG = ramp(O.legs), BT = ramp(O.boots), KC = ramp(kc), GD = ['#8a6418', '#c8961e', '#f0c840', '#fff0a0'];
  const hc0 = L.hair || '#5a3a22', lum = hexRGB(hc0).reduce((a, b) => a + b, 0), HR = lum < 150 ? [shade(hc0, -6), shade(hc0, 22), shade(hc0, 46), shade(hc0, 86)] : [shade(hc0, -56), shade(hc0, -26), hc0, shade(hc0, 34)];
  const side = dir === 2, back = dir === 1, front = !side && !back, atk = pose === 'a';
  const walk = pose === 'w', bob = (walk && fr % 2 === 1) || (pose === 'i' && fr % 2 === 1) ? 1 : 0, wav = walk ? fr : (fr + bob) % 4;
  const cx = 25, hy = 15 + bob, hx = cx - 9, ty = hy + 18, ly = 42, OUTC = '#1a1020';
  const col = (x0, y0, w, h, R, flip) => { for (let i = 0; i < w; i++) { const f = w === 1 ? 0.5 : i / (w - 1); const k = f < 0.22 ? 3 : f < 0.62 ? 2 : f < 0.86 ? 1 : 0; p(x0 + i, y0, 1, h, R[flip ? 3 - k : k]); } };
  const clump = (x, y, w0, len, lean, lit) => { for (let k = 0; k < len; k++) { const w = Math.max(1, Math.round(w0 * (1 - k / len))), xx = x + Math.round(lean * k / len) + Math.floor((w0 - w) / 2); p(xx, y + k, w, 1, HR[2]); if (lit) p(xx, y + k, 1, 1, HR[3]); else if (w > 1) p(xx + w - 1, y + k, 1, 1, HR[1]); } };
  // chapéu / cobertura da cabeça
  const hs0 = L.hairS || 'short';
  const hat = L.hat && L.hat !== 'auto' ? L.hat : L.head === 'crown' || L.head === 'ashcrown' ? 'crown'
    : L.hero ? (NJ ? null : cls === 'guerreiro' && hs0 !== 'spiky' ? 'helm' : cls === 'mago' ? 'wiz' : cls === 'assassino' && hs0 !== 'spiky' && hs0 !== 'pony' ? 'hood' : null)
    : L.head === 'great' || L.head === 'horn' ? L.head : L.head === 'iron' ? 'helm' : L.head === 'cap' ? 'band' : L.head === 'hood' ? 'hood' : null;
  const covered = hat === 'hood' || hat === 'great' || hat === 'helm' || hat === 'horn';
  const hs = covered ? 'none' : hs0;
  const SC = L.scarf ? ramp(L.scarfc || '#d8282c') : null, CP = ramp(L.capec || kd);
  const EY = L.eye || (NJ ? '#e01828' : L.glow || '#3a6ab0');
  const tw = side ? 8 : 10, tx = cx - (side ? 4 : 5);
  // ===== camada de trás =====
  if (L.cape) {
    if (back) { /* desenhada depois por cima do corpo */ }
    else if (side) { for (let y = 0; y < 15; y++) { const w = 3 + Math.floor(y / 3), sw = Math.round(Math.sin((y + wav * 2) * 0.4) * (walk ? 1.6 : 0.6)); col(tx - w + 1 + sw, ty + y, w, 1, CP); } }
    else { col(tx - 2, ty + 1, 2, 13, CP); col(tx + tw, ty + 1, 2, 13, CP, true); p(tx - 2, ty + 14, 2, 1, CP[0]); p(tx + tw, ty + 14, 2, 1, CP[0]); }
  }
  if (SC && !front) { const n = NJ ? 15 : 10, sy = ty;
    if (side) for (let i = 0; i < n; i++) { const yy = sy + Math.round(Math.sin((i + wav * 1.7) * 0.7) * 1.3) + Math.floor(i / (walk ? 5 : 3)); p(tx - 1 - i, yy, 1, 3, SC[i % 4 === 0 ? 1 : 2]); p(tx - 1 - i, yy, 1, 1, SC[3]); p(tx - 1 - i, yy + 3, 1, 1, SC[0]); } }
  if (hs === 'long' && !back) { // cabelo comprido atrás do corpo
    const R = HR; if (side) { col(hx - 3, hy + 6, 10, 17, R); clump(hx - 3, hy + 23, 5, 3, -1, false); clump(hx + 2, hy + 23, 5, 3, 1, false); } else { col(hx - 2, hy + 8, 22, 16, R); for (let i = 0; i < 6; i++) clump(hx - 2 + i * 4, hy + 24, 4, 3, i < 3 ? -1 : 1, false); }
  }
  if (hs === 'pony' && !back) { const sx = side ? hx - 3 : hx + 17; for (let i = 0; i < 13; i++) { const xx = sx + (side ? -1 : 1) * Math.round(Math.sin((i + wav) * 0.55) * 1.3 + i * 0.2); p(xx, hy + 4 + i, i > 10 ? 2 : 4, 1, HR[i < 2 ? 3 : i % 3 === 0 ? 1 : 2]); } }
  if (O.quiver && !back) { const qx = side ? tx - 4 : tx + tw - 1; p(qx, ty - 2, 4, 10, '#6a4a2a'); p(qx, ty - 2, 1, 10, '#8a6a42'); for (let i = 0; i < 3; i++) { p(qx + i, ty - 5 - (i % 2), 1, 3, '#e8e0d0'); p(qx + i, ty - 6 - (i % 2), 1, 1, AC[2]); } }
  // ===== braço de trás (lado) =====
  const AR = L.bare ? SK : NJ ? ramp(shade(O.body, 10)) : O.plate ? ramp(O.gold ? '#d8d0b0' : '#8a94a4') : BD;
  const glove = O.plate ? (O.gold ? '#c8b880' : '#6a7484') : NJ && cls !== 'mago' ? '#2a2430' : O.bracer ? '#5a3a22' : null;
  const arm = (x, y, len, R) => { col(x, y, 3, len, R); if (O.wraps) for (let i = 0; i < 2; i++) p(x, y + 2 + i * 2, 3, 1, shade(R[2], 34));
    if (O.sleeves) { col(x - 1, y + len - 3, 5, 3, R); p(x - 1, y + len - 1, 5, 1, GD[2]); }
    p(x, y + len, 3, 2, glove || SK[2]); p(x, y + len, 1, 1, glove ? shade(glove, 30) : SK[3]); };
  if (side) arm(cx - 2 + (walk ? [0, 1, 0, -1][fr] : 0), ty + 1, 6, ramp(shade(AR[2], -22)));
  // ===== pernas / saia =====
  if (O.robe) {
    const R = ramp(O.body); for (let y = ty + 6; y <= CB_FEET - 1; y++) { const k = y - ty - 6, w = side ? 9 + Math.floor(k / 3) : 11 + Math.floor(k / 2), x0 = cx - Math.floor(w / 2) - (side ? 1 : 0); col(x0, y, w, 1, R); }
    const hw = side ? 12 : 16; p(cx - Math.floor(hw / 2) - (side ? 1 : 0), CB_FEET - 1, hw, 1, cls === 'mago' ? GD[2] : AC[1]); if (front) { p(cx - 1, ty + 6, 2, CB_FEET - ty - 6, cls === 'mago' ? GD[1] : AC[2]); }
    p(cx - 4 + (walk && fr === 1 ? 1 : 0), CB_FEET, 3, 1, BT[1]); p(cx + 1 - (walk && fr === 3 ? 1 : 0), CB_FEET, 3, 1, BT[1]);
  } else {
    const leg = (x, R, lift) => { const bot = CB_FEET - lift; col(x, ly, 4, bot - ly - 3, R); col(x, bot - 3, 4, 4, BT); p(x, bot - 3, 4, 1, BT[3]); p(x, bot, 5, 1, BT[0]); if (NJ && cls !== 'paladino') p(x, ly + 2, 4, 1, shade(R[2], 24)); };
    if (side) { const st = walk ? [0, 2, 0, -2][fr] : atk ? 2 : 0; leg(cx - 3 - st, ramp(shade(O.legs, -16)), walk && fr === 3 ? 1 : 0); leg(cx - 1 + st, LG, walk && fr === 1 ? 1 : 0); }
    else { leg(cx - 4, LG, walk && fr === 1 ? 2 : 0); leg(cx, ramp(shade(O.legs, -12)), walk && fr === 3 ? 2 : 0); }
  }
  // ===== tronco =====
  col(tx, ty, tw, 9, L.bare ? SK : BD);
  p(tx, ty + 8, tw, 1, LG[1]);
  if (O.plate && !L.bare) { p(tx + 1, ty, tw - 2, 1, BD[3]); p(tx, ty + 4, tw, 1, BD[0]); if (!back) { p(tx + 2, ty + 1, 2, 1, '#ffffff'); }
    if (O.tab && !back) { const w = side ? 3 : 4, x0 = side ? tx + 3 : cx - 2; col(x0, ty + 2, w, 11, KC); p(x0, ty + 12, w, 1, KC[0]); p(x0, ty + 2, w, 1, O.gold ? GD[2] : KC[3]); if (front) { p(cx - 1, ty + 4, 2, 2, O.gold ? GD[2] : kd); } } }
  else if (NJ && !L.bare) {
    if (front) { for (let i = 0; i < 4; i++) { p(cx - 1 - i, ty + i, 1, 1, AC[2]); p(cx + i, ty + i, 1, 1, AC[1]); } p(tx + 1, ty + 4, 3, 2, shade(O.body, 16)); p(tx + tw - 4, ty + 4, 3, 2, shade(O.body, 10)); }
    else if (side) { for (let i = 0; i < 3; i++) p(cx + 2 - i, ty + i, 1, 1, AC[2]); }
    if (O.holy && !back) { const WH = ramp('#f4f0e6'); const x0 = front ? cx - 2 : tx + 3; col(x0, ty + 1, front ? 4 : 3, 12, WH); p(x0, ty + 12, front ? 4 : 3, 1, GD[1]); if (front) { p(cx - 1, ty + 2, 2, 4, GD[2]); p(cx - 2, ty + 3, 4, 1, GD[2]); } }
    if (O.rune && !back) { const gl = (fr + bob) % 2 ? AC[3] : AC[2]; p(cx - 1, ty + 3, 2, 1, gl); p(cx - 2, ty + 4, 1, 1, gl); p(cx + 1, ty + 4, 1, 1, gl); p(cx - 1, ty + 5, 2, 1, gl); }
    if (O.ranger && !back) for (let i = 0; i < 8; i++) p((side ? tx + 6 : tx + tw - 2) - i, ty + i, 1, 1, '#3a2414');
  } else if (cls === 'mago' && !back) { p(cx - 1, ty, 2, 9, GD[1]); p(cx - 1, ty, 1, 9, GD[3]); }
  else if ((cls === 'arqueiro' || O.strap) && !back) for (let i = 0; i < 8; i++) p((side ? tx + 6 : tx + tw - 2) - i, ty + i, 1, 1, '#4a2e18');
  if (L.fem && front && !O.plate) { p(tx, ty + 4, 1, 3, BD[0]); p(tx + tw - 1, ty + 4, 1, 3, BD[0]); }
  // cinto / faixa
  const BL = O.sash ? (NJ ? (O.gold ? ramp('#f0c840') : AC) : KC) : ramp('#4a3020');
  p(tx, ty + 6, tw, 2, BL[1]); p(tx, ty + 6, tw, 1, BL[2]); if (!back) { p(cx - 1 + (side ? 2 : 0), ty + 6, 2, 2, O.sash ? BL[3] : GD[2]); if (O.sash) { const kx = cx + (side ? -3 : 2); p(kx, ty + 8, 2, 3 + (wav % 2), BL[1]); p(kx + 2, ty + 8, 1, 2, BL[0]); } }
  if (O.cowl) { const CW = ramp(O.cowl); if (!side) { col(tx - 2, ty - 1, tw + 4, 3, CW); p(cx - 2, ty + 2, 4, 1, CW[1]); p(cx - 1, ty + 3, 2, 1, CW[1]); } else col(tx - 1, ty - 1, tw + 2, 3, CW); }
  if (O.collar && !back && NJ) { if (front) { p(cx - 5, ty - 2, 2, 3, GD[1]); p(cx + 3, ty - 2, 2, 3, GD[1]); p(cx - 5, ty - 2, 1, 3, GD[3]); } else if (side) p(cx - 2, ty - 2, 3, 3, GD[1]); }
  if (O.paul && !L.bare) { const PR = ramp(NJ ? shade(O.body, 26) : O.gold ? '#e8d8a0' : '#a0aab8'), PT = O.gold ? GD[2] : NJ ? AC[2] : PR[0];
    const pd = (x, flip) => { col(x, ty - 1, 4, 3, PR, flip); p(x, ty + 2, 4, 1, PT); p(x + 1, ty - 1, 2, 1, shade(PR[3], 30)); };
    if (!side) { pd(tx - 3, false); pd(tx + tw - 1, true); } else pd(cx - 3, false); }
  // ===== braços e arma =====
  let wx = 0, wy = 0, wpose = 0, lhx = -99, lhy = 0;
  if (side) {
    const sw = walk ? [0, -1, 0, 1][fr] : 0;
    if (atk && fr === 0) { col(cx - 2, ty - 4, 3, 5, AR); p(cx - 3, ty - 6, 3, 2, glove || SK[2]); wx = cx - 2; wy = ty - 6; wpose = 1; }
    else if (atk) { col(cx, ty + 1, 8, 3, AR); p(cx + 8, ty + 1, 2, 3, glove || SK[2]); wx = cx + 9; wy = ty + 2; wpose = 2; }
    else { arm(cx + sw, ty + 1, 6, AR); wx = cx + sw + 1; wy = ty + 8; }
  } else {
    const s1 = walk ? [0, 1, 0, -1][fr] : 0, ax = tx - 3, bx = tx + tw;
    arm(ax, ty + 1 + s1, 6, back ? ramp(shade(AR[2], -16)) : AR); lhx = ax + 1; lhy = ty + 8 + s1;
    if (atk && fr === 0) { col(bx, ty - 4, 3, 6, AR); p(bx, ty - 6, 3, 2, glove || SK[2]); wx = bx + 1; wy = ty - 6; wpose = 1; }
    else if (atk) { col(bx, ty + 1, 6, 3, ramp(shade(AR[2], -6))); p(bx + 6, ty + 1, 2, 3, glove || SK[2]); wx = bx + 7; wy = ty + 2; wpose = 2; }
    else { arm(bx, ty + 1 - s1, 6, ramp(shade(AR[2], -10))); wx = bx + 1; wy = ty + 8 - s1; }
  }
  if (back) drawWeaponHD(p, L.wpn, wx, wy, wpose, dir, L.wcol || '#d6dce6', fr);
  // ===== cabeça =====
  p(cx - 2, hy + 16, 4, 2, SK[1]);
  const head = () => {
    const rows = [[3, 12], [1, 16], [0, 18], [0, 18], [0, 18], [0, 18], [0, 18], [0, 18], [0, 18], [0, 18], [0, 18], [0, 18], [1, 16], [1, 16], [2, 14], [3, 12], [5, 8]];
    rows.forEach(([o, w], r) => { p(hx + o, hy + r, w, 1, SK[2]); p(hx + o, hy + r, 1, 1, SK[3]); p(hx + o + w - 2, hy + r, 2, 1, SK[1]); });
    p(hx + 5, hy + 16, 8, 1, SK[1]);
  };
  head();
  // rosto (desenhado antes do cabelo; olhos vão por cima no final)
  const ear = side ? () => { p(hx + 4, hy + 8, 2, 3, SK[1]); p(hx + 4, hy + 9, 1, 1, SK[0]); } : null;
  // ----- cabelo -----
  const capF = () => { // massa arredondada, maior que a cabeça, com anel de brilho e mechas
    const rows = [[5, 10], [3, 14], [1, 18], [0, 20], [-1, 22], [-1, 22], [-1, 22], [-1, 22], [-1, 22], [-1, 22]];
    rows.forEach(([o, w], r) => col(hx - 1 + o, hy - 4 + r, w, 1, HR));
    p(hx + 3, hy - 2, 6, 1, HR[3]); p(hx + 2, hy - 1, 3, 1, HR[3]); p(hx + 10, hy - 2, 3, 1, HR[3]); p(hx + 1, hy, 2, 1, HR[3]);
    for (const [x, y0, h] of [[5, -3, 7], [9, -3, 8], [13, -2, 7], [16, -1, 6], [2, -1, 5]]) p(hx + x, hy + y0, 1, h, HR[1]);
  };
  const bangsF = () => {
    const C = hs === 'spiky' ? [[-1, 5, 5, -1], [3, 5, 4, 0], [7, 4, 5, 0], [11, 5, 4, 0], [15, 5, 5, 1]] : [[-1, 5, 6, -1], [3, 5, 5, 0], [7, 5, 3, 0], [10, 5, 5, 1], [14, 6, 6, 1]];
    C.forEach(([x, w, len, lean], i) => clump(hx + x, hy + 6, w, len, lean, i < 2));
    const sl = hs === 'long' ? 16 : hs === 'spiky' ? 9 : 11; // mechas laterais
    for (const [x, fl] of [[hx - 2, 0], [hx + 17, 1]]) { col(x, hy + 4, 3, sl - 3, HR, fl); clump(x, hy + 1 + sl, 3, 3, fl ? 1 : -1, !fl); }
  };
  const backF = (len) => { col(hx - 2, hy + 6, 22, len, HR); for (const x of [2, 6, 10, 14, 18]) p(hx - 1 + x, hy + 4, 1, len, HR[1]); for (let i = 0; i < 6; i++) clump(hx - 2 + i * 4, hy + 6 + len, 4, 3, i < 3 ? -1 : 1, false); };
  const spikes = () => { const sp = (bx, by0, h, lean, w0, lit) => { for (let k = 0; k < h; k++) { const w = Math.max(1, Math.round(w0 * (1 - k / h))), x = bx + Math.round(lean * k / h); p(x, by0 - k, w, 1, HR[2]); if (lit) p(x, by0 - k, 1, 1, HR[3]); if (w > 2) p(x + w - 1, by0 - k, 1, 1, HR[1]); } };
    if (side) { [[-2, 6, -7, 5], [1, 8, -6, 5], [4, 9, -4, 5], [8, 8, -2, 4], [12, 5, 1, 4]].forEach(([o, h, l, w], i) => sp(hx + o, hy - 1, h, l, w, i < 3)); sp(hx - 2, hy + 6, 5, -5, 4, 0); sp(hx - 1, hy + 10, 4, -4, 3, 0); }
    else if (front) { [[-2, 6, -6, 5], [1, 8, -4, 5], [5, 10, -1, 5], [9, 10, 2, 5], [12, 8, 4, 5], [15, 6, 6, 4]].forEach(([o, h, l, w], i) => sp(hx + o, hy - 1, h, l, w, i < 3)); sp(hx - 2, hy + 6, 4, -4, 3, 0); sp(hx + 18, hy + 6, 4, 4, 3, 0); }
    else { [[-2, 6, -6, 5], [2, 8, -3, 5], [6, 10, 0, 5], [10, 9, 3, 5], [14, 6, 6, 5]].forEach(([o, h, l, w]) => sp(hx + o, hy - 1, h, l, w, 0)); sp(hx, hy + 13, 4, -2, 5, 0); sp(hx + 7, hy + 15, 4, 0, 5, 0); sp(hx + 13, hy + 13, 4, 2, 5, 0); }
  };
  if (hs !== 'none') {
    if (back) { capF(); backF(hs === 'long' ? 18 : 8); if (hs === 'pony') { col(hx + 6, hy + 13, 6, 11, HR); clump(hx + 6, hy + 24, 6, 3, 0, false); p(hx + 6, hy + 12, 6, 1, kc); } }
    else if (side) { capF(); col(hx - 2, hy + 3, 10, 10, HR); for (const x of [1, 4, 7]) p(hx - 1 + x, hy + 3, 1, 9, HR[1]); clump(hx - 2, hy + 13, 4, 3, -1, false); clump(hx + 2, hy + 13, 4, 2, 0, false);
      [[8, 4, 4, 1], [11, 4, 5, 1], [14, 5, 4, 1]].forEach(([x, w, len, lean], i) => clump(hx + x, hy + 6, w, len, lean, i === 0)); if (hs === 'long') { col(hx - 2, hy + 12, 9, 10, HR); clump(hx - 2, hy + 22, 5, 3, -1, false); clump(hx + 3, hy + 22, 4, 3, 1, false); } }
    else { capF(); bangsF(); }
    if (hs === 'spiky') spikes();
  }
  if (ear && hs !== 'long') ear();
  // ----- chapéus -----
  if (hat === 'crown') { const y0 = hy - 6; p(hx + 3, y0 + 3, 12, 3, GD[2]); for (const ox of [3, 8, 13]) p(hx + ox, y0 - (ox === 8 ? 2 : 0), 2, 3 + (ox === 8 ? 2 : 0), GD[2]); p(hx + 3, y0 + 3, 12, 1, GD[3]); p(hx + 3, y0 + 5, 12, 1, GD[0]); if (!back) { p(hx + 5, y0 + 4, 1, 1, '#ff3a4a'); p(hx + 9, y0 + 4, 1, 1, '#3a8aff'); p(hx + 12, y0 + 4, 1, 1, '#3aff8a'); } }
  else if (hat === 'helm' || hat === 'great' || hat === 'horn') { const S2 = ramp(L.headc && L.headc[0] === '#' ? L.headc : '#a0aab8');
    col(hx - 1, hy - 3, 20, 10, S2); p(hx + 2, hy - 4, 14, 1, S2[2]); p(hx + 3, hy - 3, 5, 1, '#ffffff'); p(hx - 1, hy + 6, 20, 1, S2[0]);
    if (!back) { col(hx - 1, hy + 7, 3, 7, S2); col(hx + 16, hy + 7, 3, 7, S2, true); if (front) p(cx - 1, hy + 6, 2, 4, S2[1]); } else col(hx - 1, hy + 7, 20, 8, S2);
    if (hat === 'great' && !back) { if (front) { col(hx + 1, hy + 7, 16, 9, S2); p(hx + 3, hy + 9, 12, 1, '#140c1c'); p(cx - 1, hy + 8, 2, 8, S2[0]); if (L.glow) { p(hx + 5, hy + 9, 2, 1, L.glow); p(hx + 11, hy + 9, 2, 1, L.glow); } } else { col(hx + 6, hy + 7, 12, 9, S2); p(hx + 11, hy + 9, 7, 1, '#140c1c'); } }
    if (hat === 'horn') { const HN = ['#a89878', '#d8c8a0', '#f0e8d0']; for (let k = 0; k < 7; k++) { p(hx - 2 - Math.floor(k / 2), hy - 2 - k, 2, 1, HN[k > 4 ? 2 : 1]); if (!side) p(hx + 18 + Math.floor(k / 2), hy - 2 - k, 2, 1, HN[k > 4 ? 2 : 0]); } }
    if (L.plume) { const PL = ramp(typeof L.plume === 'string' ? L.plume : kc); for (let k = 0; k < 7; k++) p(cx - 1 - (side ? Math.floor(k / 2) : 0), hy - 4 - k, 3, 1, PL[k > 4 ? 3 : 2]); } }
  else if (hat === 'wiz') { const M = ramp(L.headc && L.headc[0] === '#' ? L.headc : '#4a3a8a'); col(hx - 5, hy + 1, 28, 2, M); p(hx - 5, hy + 2, 28, 1, M[0]); col(hx, hy - 4, 18, 5, M); col(hx + 3, hy - 8, 12, 4, M); col(hx + 5, hy - 11, 8, 3, M); col(hx + 7, hy - 13, 5, 2, M); p(hx + 11, hy - 14, 3, 2, M[1]); p(hx, hy - 1, 18, 2, GD[1]); p(hx, hy - 1, 18, 1, GD[2]); p(cx - 1, hy - 1, 2, 2, kc); }
  else if (hat === 'hood') { const A = ramp(L.hoodc || L.headc || '#2a2632');
    col(hx + 2, hy - 5, 14, 1, A); col(hx, hy - 4, 18, 1, A);
    if (back) { col(hx - 2, hy - 3, 22, 19, A); p(hx, hy + 16, 18, 1, A[0]); p(cx - 1, hy - 3, 1, 17, A[1]); }
    else if (side) { col(hx - 2, hy - 3, 13, 18, A); col(hx + 9, hy - 3, 10, 6, A); p(hx + 17, hy + 2, 2, 3, A[1]); }
    else { col(hx - 2, hy - 3, 22, 8, A); p(hx + 1, hy - 4, 16, 1, A[2]); col(hx - 2, hy + 5, 4, 11, A); col(hx + 16, hy + 5, 4, 11, A, true); p(hx + 2, hy + 5, 14, 1, A[0]); p(hx + 2, hy + 6, 14, 1, shade(A[0], -10)); } }
  else if (hat === 'band' || (!hat && ((NJ && (cls === 'guerreiro' || cls === 'assassino')) || (cls === 'guerreiro' && hs === 'spiky')))) {
    const BB = ramp(L.bandc || (NJ ? '#34303e' : L.scarfc || kc));
    p(hx - 1, hy + 3, 20, 2, BB[2]); p(hx - 1, hy + 4, 20, 1, BB[1]);
    if (front) { p(cx - 3, hy + 3, 6, 2, '#b8c0cc'); p(cx - 2, hy + 3, 3, 1, '#ffffff'); p(cx - 3, hy + 3, 1, 2, '#5a6474'); p(cx + 2, hy + 3, 1, 2, '#5a6474'); }
    else if (side) p(hx + 11, hy + 3, 6, 2, '#b8c0cc');
    const tx0 = side ? hx - 2 : back ? cx - 1 : hx + 19; for (let i = 0; i < 6; i++) { const yy = hy + 4 + Math.round(Math.sin((i + wav * 1.5) * 0.8)) + Math.floor(i / 2); p(side ? tx0 - i : back ? tx0 - 2 + (i % 2) * 3 : tx0 + Math.floor(i / 2), yy, back ? 2 : 1, 2, BB[i % 2 ? 1 : 2]); } }
  else if (!hat && cls === 'mago') { p(hx, hy + 3, 18, 1, GD[2]); if (!back) { p(cx - 1, hy + 2, 2, 3, GD[2]); p(cx - 1, hy + 3, 2, 1, EY); } }
  else if (!hat && cls === 'paladino') { p(hx, hy + 3, 18, 1, GD[2]); if (!back) { p(cx - 1, hy + 2, 2, 2, kc); } }
  else if (!hat && cls === 'arqueiro') { const BH = ramp(shade(kc, -10)); p(hx - 1, hy + 3, 20, 1, BH[1]); p(side ? hx - 3 : hx + 18, hy - 3, 1, 5, '#e8e0d0'); p(side ? hx - 4 : hx + 19, hy - 6, 1, 4, AC[2]); }
  // ----- olhos e boca (por cima de tudo) -----
  const visorClosed = hat === 'great';
  if (!back && !visorClosed) {
    const eye = (ex, w, outerL) => { // olho grande de anime: cílio grosso, íris em degradê, dois brilhos
      p(ex - 1, hy + 8, w + 2, 1, OUTC); p(outerL ? ex - 1 : ex + w, hy + 9, 1, 1, OUTC); p(ex, hy + 9, w, 4, '#f6f2f6');
      const iw = Math.min(3, w), ix = outerL ? ex + w - iw : ex; p(ix, hy + 9, iw, 4, EY); p(ix, hy + 9, iw, 1, shade(EY, -70)); p(ix, hy + 10, iw, 1, shade(EY, -30)); p(ix, hy + 12, iw, 1, shade(EY, 45));
      if (iw > 1) p(ix + (iw > 2 ? 1 : 0), hy + 10, iw > 2 ? 1 : 1, 2, '#120a18'); p(ix, hy + 9, 1, 1, '#ffffff'); if (iw > 2) p(ix + iw - 1, hy + 12, 1, 1, '#ffffff');
      p(ex, hy + 13, w, 1, shade(SK[2], -22)); if (L.fem) { p(ex - 1, hy + 9, 1, 1, OUTC); p(outerL ? ex - 2 : ex + w + 1, hy + 8, 1, 1, OUTC); } };
    if (front) { eye(hx + 3, 4, true); eye(hx + 11, 4, false); p(cx - 1, hy + 14, 1, 1, SK[1]); p(cx - 1, hy + 15, 2, 1, L.fem ? '#c85a64' : shade(SK[2], -50));
      if (NJ || L.glow) { p(hx + 3, hy + 7, 3, 1, OUTC); p(hx + 12, hy + 7, 3, 1, OUTC); }
      if (L.fem) { p(hx + 2, hy + 14, 2, 1, '#f09898'); p(hx + 14, hy + 14, 2, 1, '#f09898'); } }
    else { eye(hx + 10, 4, false); eye(hx + 16, 2, false); p(hx + 18, hy + 12, 1, 2, SK[2]); p(hx + 14, hy + 15, 2, 1, L.fem ? '#c85a64' : shade(SK[2], -50)); if (NJ || L.glow) p(hx + 10, hy + 7, 4, 1, OUTC); }
    if (L.beard) { const BR = ramp(L.hair || '#5a3a22'); if (front) { p(hx + 2, hy + 11, 2, 4, BR[1]); p(hx + 14, hy + 11, 2, 4, BR[1]); p(hx + 3, hy + 14, 12, 3, BR[2]); p(hx + 6, hy + 17, 6, 2, BR[1]); p(cx - 1, hy + 14, 2, 1, '#2a1a10'); } else { p(hx + 7, hy + 12, 11, 4, BR[2]); p(hx + 9, hy + 16, 6, 2, BR[1]); } }
  }
  // máscara e cachecol
  const maskOn = L.mask === 1 || (L.mask !== 0 && NJ && !SC && cls === 'guerreiro') || (cls === 'assassino' && !NJ && hat !== 'band' && L.mask !== 0);
  if (maskOn && !back && !visorClosed) { const MK = ramp(L.maskc || (cls === 'assassino' && !NJ ? kc : '#2a2632')); if (side) col(hx + 8, hy + 14, 11, 3, MK); else { col(hx + 1, hy + 14, 16, 3, MK); p(hx + 1, hy + 14, 16, 1, MK[3]); } }
  if (SC) { const ny = ty - 2;
    if (front) { col(cx - 6, ny, 12, 3, SC); p(cx - 6, ny, 12, 1, SC[3]); p(cx - 6, ny + 2, 12, 1, SC[0]); const t = wav % 2; p(cx + 2, ny + 3, 3, 6 + t, SC[2]); p(cx + 4, ny + 3, 1, 6 + t, SC[1]); p(cx + 2, ny + 3, 1, 5, SC[3]); p(cx + 5, ny + 4, 2, 4 - t, SC[1]); }
    else if (side) { col(cx - 4, ny, 10, 3, SC); p(cx - 4, ny, 10, 1, SC[3]); p(cx - 4, ny + 2, 10, 1, SC[0]); }
    else { col(cx - 6, ny, 12, 3, SC); for (let t = 0; t < 2; t++) for (let i = 0; i < 9; i++) { const xx = cx - 3 + t * 4 + Math.round(Math.sin((i + wav * 1.6 + t * 2) * 0.6) * 1.2); p(xx, ny + 3 + i, 2, 1, SC[i % 4 === 0 ? 1 : 2]); } } }
  if (O.quiver && back) { p(cx + 1, ty - 2, 4, 11, '#6a4a2a'); p(cx + 1, ty - 2, 1, 11, '#8a6a42'); for (let i = 0; i < 3; i++) { p(cx + 1 + i, ty - 5, 1, 3, '#e8e0d0'); p(cx + 1 + i, ty - 6, 1, 1, AC[2]); } }
  if (L.cape && back) { col(tx - 2, ty - 1, tw + 4, 16, CP); p(tx - 2, ty + 15, tw + 4, 1, CP[0]); for (let i = 0; i < 3; i++) p(tx + i * 4, ty + 3, 1, 11, CP[1]); if (L.emb) { p(cx - 2, ty + 4, 4, 4, KC[1]); p(cx - 1, ty + 5, 2, 2, KC[3]); } }
  // escudo
  if (L.shield) { const SR = ramp(L.shc || kd), EM = L.emb || '#e8c040';
    if (front) { col(tx - 7, ty + 2, 7, 9, SR); p(tx - 6, ty + 11, 5, 1, SR[1]); p(tx - 5, ty + 12, 3, 1, SR[0]); p(tx - 7, ty + 2, 7, 1, '#d8c070'); p(tx - 7, ty + 2, 1, 9, '#d8c070'); p(tx - 4, ty + 4, 1, 6, EM); p(tx - 6, ty + 6, 5, 1, EM); }
    else if (side) { col(cx + 1, ty + 1, 5, 10, SR); p(cx + 1, ty + 1, 5, 1, '#d8c070'); p(cx + 3, ty + 3, 1, 6, EM); }
    else col(tx - 5, ty + 2, 5, 9, ramp(shade(SR[2], -20))); }
  if (!back) drawWeaponHD(p, L.wpn, wx, wy, wpose, dir, L.wcol || '#d6dce6', fr);
  if (L.twin && L.wpn === 'dagger' && front && lhx > -99) { const M2 = ramp(L.wcol || '#d6dce6'); p(lhx, lhy, 2, 2, '#2a1e18'); p(lhx - 1, lhy + 2, 4, 1, GD[2]); p(lhx, lhy + 3, 2, 6, M2[2]); p(lhx, lhy + 3, 1, 6, M2[3]); }
  if (L.glow && !back) p(cx - 1, ty + 3, 2, 2, L.glow);
  return hdCrop(outlineSel(c));
}
