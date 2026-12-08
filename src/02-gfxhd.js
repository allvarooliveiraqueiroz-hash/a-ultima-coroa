// PROTOTYPE - NOT FOR PRODUCTION
// ---------- personagens HD 16-bit, feitos do zero (corpo ~30x40) ----------
// Heróis, heroínas, soldados, guardas, lordes e reis usam este gerador.
// L: { cls, ninja, fem, skin, hair, hairS, eye, body, legs, boots, accent, emb, trim, hat, bandc, hoodc, maskc, mask,
//      scarf, scarfc, cape, capec, shield, shc, wpn, wcol, plume, head, headc, beard, glow, bare, s }
const HD_OUT = {
  guerreiro: { body: '#8a94a4', legs: '#4e5666', boots: '#3a2e26', plate: 1, tab: 1, paul: 1 },
  arqueiro: { body: '#7a5232', legs: '#4e3e2a', boots: '#3a2a1c', cowl: '#3e6a3a', quiver: 1, bracer: 1, strap: 1 },
  mago: { body: '#4a3a8a', legs: '#3a2e6a', boots: '#2a2030', robe: 1 },
  assassino: { body: '#34303e', legs: '#26232e', boots: '#1a1820', sash: 1, strap: 1 },
  paladino: { body: '#e0d8bc', legs: '#a8a090', boots: '#5a4a3a', plate: 1, tab: 1, paul: 1, gold: 1 },
};
const HD_FEET = 45, HD_W = 48, HD_H = 47;
/** Desenha um personagem HD. dir: 0 frente, 1 costas, 2 lado (direita). pose: i, w, a. fr: quadro. */
function genHeroHD(L, dir, pose, fr) {
  const sc = L.s || 1, [c, g] = mkCv(Math.ceil(HD_W * sc) + 2, Math.ceil(HD_H * sc) + 2), p = painter(g, sc, 1, 1);
  const NJ = !!L.ninja, cls = L.cls || 'guerreiro';
  const base = NJ ? Object.assign({}, HD_OUT[cls] || HD_OUT.guerreiro, NINJA_OUT, NINJA_CLS[cls] || {}, { plate: 0, tab: 0, cowl: 0, strap: 0 }, NINJA_CLS[cls] && NINJA_CLS[cls].cloak ? { cowl: NINJA_CLS[cls].cloak } : {}) : (HD_OUT[cls] || HD_OUT.guerreiro);
  const O = Object.assign({}, base, L.body ? { body: L.body } : {}, L.legs ? { legs: L.legs } : {}, L.boots ? { boots: L.boots } : {});
  if (L.bare) O.plate = 0, O.tab = 0, O.paul = 0;
  const kc = L.emb || '#c83a3a', kd = L.trim || shade(kc, -40), RED = ramp(L.accent || '#d0202c'), TR = O.gold ? ramp('#f0c840') : NJ ? RED : ramp(kc);
  const SK = ramp(L.skin || '#e0b088'), BD = ramp(O.body), LG = ramp(O.legs), BT = ramp(O.boots), KC = ramp(kc), GD = ['#8a6418', '#c8961e', '#f0c840', '#fff0a0'];
  const hc0 = L.hair || '#5a3a22', lum = parseInt(hc0.slice(1, 3), 16) + parseInt(hc0.slice(3, 5), 16) + parseInt(hc0.slice(5, 7), 16), HR = lum < 160 ? [shade(hc0, -10), shade(hc0, 18), shade(hc0, 42), shade(hc0, 78)] : ramp(hc0);
  const side = dir === 2, back = dir === 1, front = !side && !back;
  const bob = (pose === 'i' && fr % 2 === 1) || (pose === 'w' && fr % 2 === 1) ? 1 : 0, by = 8 + bob, cx = 24;
  const hs0 = L.hairS || 'short';
  // cabeça: escolha do guarda-roupa > coroa do rei > padrão da classe (heróis) ou o capacete do soldado
  const hat = L.hat && L.hat !== 'auto' ? L.hat : L.head === 'crown' || L.head === 'ashcrown' ? 'crown'
    : L.hero ? (NJ ? null : cls === 'guerreiro' && hs0 !== 'spiky' ? 'helm' : cls === 'mago' ? 'wiz' : cls === 'assassino' && hs0 !== 'spiky' && hs0 !== 'pony' ? 'hood' : null)
    : L.head === 'great' || L.head === 'horn' ? L.head : L.head === 'iron' ? 'helm' : L.head === 'cap' ? 'band' : L.head === 'hood' ? 'hood' : null;
  const covered = hat === 'hood' || hat === 'helm' || hat === 'great' || hat === 'horn' || hat === 'wiz';
  const hs = covered ? (L.hairS === 'long' ? 'long' : 'short') : L.hairS || 'short';
  const wav = pose === 'w' ? fr : (fr + bob) % 4;
  const col = (x0, y0, w, h, R, flip) => { for (let i = 0; i < w; i++) { const f = w === 1 ? 0.5 : i / (w - 1); const k = f < 0.2 ? 3 : f < 0.6 ? 2 : f < 0.85 ? 1 : 0; p(x0 + i, y0, 1, h, R[flip ? 3 - k : k]); } };
  const hy = by + 3, ty = hy + 13, ly = ty + 11, hx = cx - 6;
  const tw = side ? 9 : 13, tx = cx - (side ? 4 : 6);
  const SC = L.scarf ? ramp(L.scarfc || '#d8282c') : null, CP = ramp(L.capec || kd);
  // ---- camada de trás: capa e pontas do cachecol ----
  if (L.cape && !back) {
    if (side) { for (let y = 0; y < 20; y++) { const w = 3 + Math.floor(y / 4), sway = Math.round(Math.sin((y + wav * 2) * 0.35) * (pose === 'w' ? 1.5 : 0.6)); col(cx - 3 - w + sway, ty - 1 + y, w, 1, CP); } }
    else { p(tx - 4, ty, 2, 19, CP[1]); p(tx + tw + 2, ty, 2, 19, CP[0]); p(tx - 4, ty + 18, 3, 1, CP[0]); p(tx + tw + 1, ty + 18, 3, 1, CP[0]); }
  }
  if (SC && !front) { const n = NJ ? 16 : 11, sy = hy + 11;
    if (side) for (let i = 0; i < n; i++) { const yy = sy + Math.round(Math.sin((i + wav * 1.7) * 0.7) * 1.4) + (pose === 'w' ? Math.floor(i / 6) : Math.floor(i / 3)); p(cx - 5 - i, yy, 1, 3, SC[i % 4 === 0 ? 1 : 2]); p(cx - 5 - i, yy + 3, 1, 1, SC[0]); p(cx - 5 - i, yy, 1, 1, SC[3]); }
    else for (let t = 0; t < 2; t++) for (let i = 0; i < n - 2; i++) { const xx = cx - 3 + t * 4 + Math.round(Math.sin((i + wav * 1.6 + t * 2) * 0.6) * 1.3); p(xx, sy + 3 + i, 3, 1, SC[i % 4 === 0 ? 1 : 2]); p(xx, sy + 3 + i, 1, 1, SC[3]); } }
  if (hs === 'pony' && !back) { const sx = side ? cx - 8 : cx + 6; for (let i = 0; i < 11; i++) { const xx = sx + (side ? -1 : 1) * Math.round(Math.sin((i + wav) * 0.6) * 1.2 + i * 0.25); p(xx, hy + 1 + i, i > 8 ? 2 : 3, 1, HR[i < 2 ? 3 : i % 3 === 0 ? 1 : 2]); } }
  if (O.quiver && !back) { const qx = side ? cx - 7 : cx + 4; p(qx, ty - 3, 4, 11, '#6a4a2a'); p(qx, ty - 3, 1, 11, '#8a6a42'); p(qx + 3, ty - 3, 1, 11, '#4a3018'); for (let i = 0; i < 3; i++) { p(qx + i, ty - 6 - (i % 2), 1, 3, '#e8e0d0'); p(qx + i, ty - 7 - (i % 2), 1, 1, '#d84a3a'); } }
  // ---- braço de trás (vista de lado) ----
  const AR = L.bare ? SK : L.body ? ramp(shade(L.body, 6)) : NJ ? ramp(shade(O.body, 8)) : O.plate ? ramp(O.gold ? '#d8d0b0' : '#7c8694') : BD;
  const glove = NJ ? '#1e1a24' : O.bracer ? '#5a3a22' : O.plate ? (O.gold ? '#c8b880' : '#6a7484') : SK[2];
  const armV = (x, y, h, R, dark) => { const RR = dark ? ramp(shade(R[2], -18)) : R; col(x, y, 4, h, RR); if (O.wraps) for (let i = 0; i < 3; i++) p(x, y + 3 + i * 2, 4, 1, shade(RR[2], 34));
    if (O.sleeves) { col(x - 1, y + h - 4, 6, 4, RR); p(x - 1, y + h - 1, 6, 1, GD[2]); p(x - 1, y + h - 4, 6, 1, RR[3]); p(x, y + h, 4, 2, SK[2]); return; } p(x, y + h - 3, 4, 1, NJ ? (O.gold ? GD[1] : RED[1]) : O.bracer ? '#3e2a18' : RR[0]); p(x, y + h, 4, 2, glove); p(x, y + h, 1, 1, shade(glove, 30)); if (!NJ && !O.plate && !O.bracer) p(x + 1, y + h + 1, 2, 1, SK[1]); };
  if (side) armV(cx - 1 - (pose === 'w' ? [0, 1, 0, -1][fr] : 0), ty + 1, 8, AR, true);
  // ---- pernas / manto ----
  if (O.robe) {
    const R = ramp(O.body), st = pose === 'w' ? [0, 1, 0, -1][fr] : 0;
    for (let y = ly - 1; y <= HD_FEET - 1; y++) { const k = y - ly + 1, w = side ? 10 + Math.floor(k / 3) : 13 + Math.floor(k / 2), x0 = cx - Math.floor(w / 2) + (side ? st : 0); col(x0, y, w, 1, R); }
    const hw = side ? 13 : 18; p(cx - Math.floor(hw / 2), HD_FEET - 1, hw, 1, cls === 'mago' ? GD[2] : TR[1]); if (front) { p(cx - 1, ly - 1, 3, HD_FEET - ly, cls === 'mago' ? GD[1] : TR[2]); p(cx, ly - 1, 1, HD_FEET - ly, cls === 'mago' ? GD[3] : TR[2]); if (NJ && cls === 'mago') for (let k = 0; k < 3; k++) { p(cx - 5, ly + 3 + k * 4, 1, 1, RED[3]); p(cx + 5, ly + 5 + k * 4, 1, 1, RED[3]); } }
    p(cx - 4 + (pose === 'w' && fr === 1 ? 1 : 0), HD_FEET, 3, 1, BT[1]); p(cx + 2 - (pose === 'w' && fr === 3 ? 1 : 0), HD_FEET, 3, 1, BT[1]);
  } else {
    const leg = (x, top, R, lift) => { const bot = HD_FEET - lift, h = bot - top + 1; col(x, top, 5, h - 4, R); if (NJ || O.plate) { p(x, top + 3, 5, 2, shade(R[2], 30)); p(x + 1, top + 3, 2, 1, shade(R[2], 60)); } col(x, bot - 4, 5, 4, BT); p(x, bot - 4, 5, 1, NJ ? (O.gold ? GD[1] : RED[1]) : BT[3]); p(x, bot, 6, 1, BT[0]); if (NJ) for (let i = 0; i < 2; i++) p(x + 1, top + 6 + i * 2, 3, 1, shade(R[2], -22)); };
    if (side) { const st = pose === 'w' ? [0, 3, 0, -3][fr] : pose === 'a' ? 2 : 0; leg(cx - 3 - st, ly, ramp(shade(O.legs, -14)), pose === 'w' && fr === 3 ? 1 : 0); leg(cx - 2 + st, ly, LG, pose === 'w' && fr === 1 ? 1 : 0); }
    else { const l1 = pose === 'w' && fr === 1 ? 2 : 0, l2 = pose === 'w' && fr === 3 ? 2 : 0; leg(cx - 6, ly, LG, l1); leg(cx + 1, ly, ramp(shade(O.legs, -10)), l2); }
  }
  // ---- tronco ----
  col(tx, ty, tw, 11, L.bare ? SK : BD);
  if (L.fem && front) { p(tx, ty + 6, 1, 3, BD[0]); p(tx + tw - 1, ty + 6, 1, 3, BD[0]); }
  const B2 = O.body;
  if (L.bare) { p(cx - 3, ty + 2, 2, 2, SK[1]); p(cx + 1, ty + 2, 2, 2, SK[1]); for (let i = 0; i < 3; i++) p(cx - 1, ty + 5 + i * 2, 2, 1, SK[1]); }
  else if (O.plate) { // peitoral de placas com rebites
    p(tx + 1, ty + 1, tw - 2, 1, BD[3]); p(tx, ty + 5, tw, 1, BD[0]); p(tx, ty + 7, tw, 1, BD[1]); if (!back) { p(tx + 2, ty + 2, 2, 1, '#ffffff'); p(tx + 1, ty + 4, 1, 1, BD[0]); p(tx + tw - 2, ty + 4, 1, 1, BD[0]); }
    if (O.tab && !back) { const w = side ? 4 : 5, x0 = side ? tx + 3 : cx - 2; col(x0, ty + 3, w, 14, KC); p(x0, ty + 16, w, 1, KC[0]); p(x0, ty + 3, w, 1, O.gold ? GD[2] : KC[3]); if (!side) { p(cx - 1, ty + 6, 3, 3, O.gold ? GD[2] : kd); p(cx, ty + 7, 1, 1, O.gold ? GD[3] : KC[3]); } }
  } else if (NJ) { // armadura ninja: gola em V, peitorais, abdômen em placas, cordões
    p(tx + 1, ty + 1, tw - 2, 1, shade(B2, 26)); p(tx, ty + 5, tw, 1, shade(B2, -20));
    if (front) { const VC = SC ? shade(B2, 50) : TR[2], VD = SC ? shade(B2, 32) : TR[1]; for (let i = 0; i < 5; i++) { p(cx - 1 - i, ty + i, 1, 1, VC); p(cx + 1 + i, ty + i, 1, 1, VD); } p(cx, ty, 1, 4, shade(B2, -30));
      for (const ox of [-5, 2]) { p(cx + ox, ty + 1, 4, 3, shade(B2, 14)); p(cx + ox, ty + 1, 2, 1, shade(B2, 42)); }
      for (const ox of [-3, 1]) for (let r = 0; r < 2; r++) { p(cx + ox, ty + 6 + r * 2, 2, 1, shade(B2, 16)); p(cx + ox, ty + 6 + r * 2, 1, 1, shade(B2, 40)); }
      if (O.heavy) { p(tx, ty + 1, 1, 8, shade(B2, 18)); p(tx + tw - 1, ty + 1, 1, 8, shade(B2, -26)); }
      if (O.light) { p(tx + 1, ty + 2, 1, 5, TR[1]); p(tx + tw - 2, ty + 2, 1, 5, TR[0]); } }
    else if (side) { for (let i = 0; i < 4; i++) p(cx + 2 - i, ty + i, 1, 1, SC ? shade(B2, 50) : TR[2]); p(tx + 3, ty + 2, 4, 3, shade(B2, 14)); }
    else { for (let i = 0; i < 8; i++) { p(tx + 2 + i, ty + i, 1, 1, TR[1]); p(tx + tw - 3 - i, ty + i, 1, 1, TR[0]); } }
    if (O.rune && !back) { const gl = (fr + bob) % 2 ? RED[3] : RED[2]; p(cx - 1, ty + 5, 3, 1, gl); p(cx - 2, ty + 6, 1, 1, gl); p(cx + 2, ty + 6, 1, 1, gl); p(cx - 1, ty + 7, 3, 1, gl); p(cx, ty + 6, 1, 1, '#ffffff'); }
  } else if (cls === 'arqueiro' || O.strap) { p(tx, ty, tw, 1, BD[3]); if (!back) { for (let i = 0; i < 9; i++) p((side ? tx + 6 : tx + tw - 2) - i, ty + i, 1, 1, '#4a2e18'); p(side ? tx + 2 : cx - 1, ty + 4, 2, 2, GD[2]); } else for (let i = 0; i < 9; i++) p(tx + 2 + i, ty + i, 1, 1, '#4a2e18'); }
  else if (cls === 'mago') { if (!back) { p(cx - 1, ty, 3, 11, GD[1]); p(cx, ty, 1, 11, GD[3]); p(cx - 3, ty + 1, 2, 1, BD[3]); p(cx + 2, ty + 1, 2, 1, BD[3]); } p(tx, ty, tw, 1, BD[3]); }
  if (O.cowl) { const CW = ramp(O.cowl); if (!side) { col(tx - 1, ty - 1, tw + 2, 4, CW); for (let i = 0; i < 3; i++) p(cx - 1 + i - 1, ty + 3 + i, 3 - i, 1, CW[1]); } else col(tx - 1, ty - 1, tw + 1, 4, CW); }
  if (NJ && !back) {
    if (O.steel && front) { p(tx, ty + 1, tw, 1, '#8a94a4'); for (const ox of [-5, 2]) p(cx + ox, ty + 4, 4, 1, '#6a7484'); p(cx - 1, ty + 1, 3, 1, RED[2]); }
    if (O.holy) { const WH = ramp('#f4f0e6'); if (front) { col(cx - 3, ty + 2, 7, 15, WH); p(cx - 3, ty + 2, 1, 15, GD[2]); p(cx + 3, ty + 2, 1, 15, GD[1]); p(cx - 3, ty + 16, 7, 1, GD[1]); p(cx - 1, ty + 4, 3, 1, GD[2]); p(cx, ty + 3, 1, 4, GD[3]); p(cx - 2, ty + 5, 5, 1, GD[2]); p(tx, ty + 1, tw, 1, GD[2]); } else if (side) { col(tx + 3, ty + 2, 4, 15, WH); p(tx + 3, ty + 2, 1, 15, GD[2]); } }
    if (O.ranger) { for (let i = 0; i < 10; i++) p((side ? tx + 7 : tx + tw - 2) - i, ty + i, 1, 1, '#3a2414'); if (front) { p(tx + 1, ty + 2, 2, 5, shade(B2, 20)); p(cx - 1, ty + 3, 2, 2, GD[2]); } }
  }
  if (O.collar && !back && NJ) { if (front) { p(cx - 5, ty - 2, 3, 4, GD[1]); p(cx + 3, ty - 2, 3, 4, GD[1]); p(cx - 5, ty - 2, 1, 4, GD[3]); p(cx - 4, ty - 2, 2, 3, BD[1]); p(cx + 3, ty - 2, 2, 3, BD[0]); } else if (side) p(cx - 3, ty - 2, 4, 4, GD[1]); }
  // cinto / faixa
  p(tx, ty + 8, tw, 2, '#3a2618'); p(tx, ty + 8, tw, 1, '#5a3e26'); if (!back) { p(cx - 1 + (side ? 2 : 0), ty + 8, 3, 2, GD[2]); p(cx + (side ? 2 : 0), ty + 8, 1, 1, GD[3]); }
  if (O.sash) { const SR = NJ ? (O.gold ? ramp('#f0c840') : RED) : KC; p(tx, ty + 8, tw, 2, SR[1]); p(tx, ty + 8, tw, 1, SR[2]); if (!back) { const kx = cx + (side ? -4 : 3); p(kx, ty + 8, 3, 2, SR[3]); p(kx, ty + 10, 2, 5 + (wav % 2), SR[1]); p(kx + 2, ty + 10, 1, 4 - (wav % 2), SR[0]); } }
  // ombreiras
  if (O.paul && !L.bare) { const PR = ramp(NJ ? shade(O.body, 24) : O.gold ? '#e8d8a0' : '#9aa4b2'), PT = NJ ? (O.gold ? GD[2] : RED[2]) : O.gold ? GD[2] : PR[0], big = O.heavy || O.plate ? 1 : 0;
    const pd = (x, flip) => { col(x, ty - 1, 5 + big, 4 + big, PR, flip); p(x, ty + 3 + big, 5 + big, 1, PT); p(x + (flip ? 2 : 1), ty - 1, 2, 1, shade(PR[3], 30)); if (big) p(x + (flip ? 1 : 2), ty + 1, 2, 1, PR[0]); };
    if (!side) { pd(tx - 3 - big, false); pd(tx + tw - 2, true); } else pd(cx - 3, false); }
  // ---- braços e arma ----
  let wx = 0, wy = 0, wpose = 0, lhx = -99, lhy = 0;
  const atk = pose === 'a';
  if (side) {
    const sw = pose === 'w' ? [0, -1, 0, 1][fr] : 0;
    if (atk && fr === 0) { col(cx - 4, ty - 4, 4, 6, AR); p(cx - 5, ty - 6, 4, 2, glove); wx = cx - 4; wy = ty - 6; wpose = 1; }
    else if (atk) { col(cx - 1, ty + 1, 10, 4, AR); p(cx + 9, ty + 1, 3, 4, glove); wx = cx + 10; wy = ty + 2; wpose = 2; }
    else { armV(cx - 1 + sw, ty + 1, 8, AR); wx = cx + sw + 1; wy = ty + 10; }
  } else {
    const s1 = pose === 'w' ? [0, 1, 0, -1][fr] : 0, ax = tx - 4, bx = tx + tw;
    armV(ax, ty + 1 + s1, 8, back ? ramp(shade(AR[2], -15)) : AR); lhx = ax + 1; lhy = ty + 11 + s1;
    if (atk && fr === 0) { col(bx, ty - 5, 4, 7, AR); p(bx, ty - 7, 4, 2, glove); wx = bx + 1; wy = ty - 7; wpose = 1; }
    else if (atk) { col(bx, ty + 1, 7, 4, ramp(shade(AR[2], -6))); p(bx + 7, ty + 1, 3, 4, glove); wx = bx + 8; wy = ty + 2; wpose = 2; }
    else { armV(bx, ty + 1 - s1, 8, ramp(shade(AR[2], -10))); wx = bx + 1; wy = ty + 10 - s1; }
  }
  if (back) drawWeaponHD(p, L.wpn, wx, wy, wpose, dir, L.wcol || '#d6dce6', fr);
  // ---- cabeça ----
  p(cx - 2, hy + 11, 5, 2, SK[1]);
  const headShape = () => { p(hx + 2, hy, 9, 1, SK[2]); p(hx, hy + 1, 13, 9, SK[2]); p(hx + 1, hy + 10, 11, 1, SK[2]); p(hx + 3, hy + 11, 7, 1, SK[2]); p(hx, hy + 1, 1, 8, SK[3]); p(hx + 11, hy + 1, 2, 9, SK[1]); p(hx + 1, hy + 10, 11, 1, SK[1]); p(hx + 12, hy + 3, 1, 5, SK[0]); };
  headShape();
  const EY = L.eye || (NJ ? '#e01828' : L.glow || '#2a4a8a');
  if (front) {
    const eye = (x, irisL) => { p(x, hy + 5, 3, 1, '#1a1420'); p(x, hy + 6, 3, 3, '#f4f4f8'); const ix = irisL ? x : x + 1; p(ix, hy + 6, 2, 3, EY); p(ix, hy + 6, 2, 1, shade(EY, -55)); p(ix, hy + 8, 2, 1, shade(EY, 35)); p(ix + (irisL ? 1 : 0), hy + 7, 1, 1, '#140c1c'); p(ix, hy + 6, 1, 1, '#ffffff'); p(x, hy + 9, 3, 1, shade(SK[2], -16)); };
    eye(hx + 2, false); eye(hx + 8, true);
    if (L.fem) { p(hx + 1, hy + 5, 1, 1, '#1a1420'); p(hx + 11, hy + 5, 1, 1, '#1a1420'); p(hx + 1, hy + 9, 2, 1, '#f0a0a0'); p(hx + 10, hy + 9, 2, 1, '#f0a0a0'); }
    if (NJ || L.glow) { p(hx + 1, hy + 3, 2, 1, '#1a1420'); p(hx + 3, hy + 4, 2, 1, '#1a1420'); p(hx + 10, hy + 3, 2, 1, '#1a1420'); p(hx + 8, hy + 4, 2, 1, '#1a1420'); }
    else { p(hx + 2, hy + 3, 3, 1, HR[1]); p(hx + 8, hy + 3, 3, 1, HR[1]); }
    p(cx, hy + 9, 1, 1, SK[1]); p(cx - 1, hy + 10, 3, 1, L.fem ? '#c8505a' : shade(SK[2], -45));
    if (L.beard) { const BR = ramp(L.hair || '#5a3a22'); p(hx + 1, hy + 8, 2, 3, BR[1]); p(hx + 10, hy + 8, 2, 3, BR[1]); p(hx + 2, hy + 10, 9, 3, BR[2]); p(hx + 4, hy + 12, 5, 2, BR[1]); p(cx - 1, hy + 10, 3, 1, '#2a1a10'); }
  } else if (side) {
    p(hx + 8, hy + 5, 3, 1, '#1a1420'); p(hx + 8, hy + 6, 3, 3, '#f4f4f8'); p(hx + 9, hy + 6, 2, 3, EY); p(hx + 9, hy + 6, 2, 1, shade(EY, -55)); p(hx + 10, hy + 7, 1, 1, '#140c1c'); p(hx + 9, hy + 6, 1, 1, '#ffffff');
    if (NJ || L.glow) { p(hx + 7, hy + 3, 2, 1, '#1a1420'); p(hx + 9, hy + 4, 2, 1, '#1a1420'); } else p(hx + 8, hy + 3, 3, 1, HR[1]);
    p(hx + 13, hy + 7, 1, 2, SK[2]); p(hx + 13, hy + 8, 1, 1, SK[1]); p(hx + 10, hy + 10, 2, 1, L.fem ? '#c8505a' : shade(SK[2], -45)); p(hx + 4, hy + 6, 2, 3, SK[1]); p(hx + 4, hy + 6, 1, 1, SK[0]);
    if (L.beard) { const BR = ramp(L.hair || '#5a3a22'); p(hx + 4, hy + 8, 9, 4, BR[2]); p(hx + 6, hy + 12, 5, 2, BR[1]); }
  }
  // ---- cabelo ----
  const cap = () => { p(hx - 1, hy - 1, 15, 4, HR[2]); p(hx, hy - 2, 13, 1, HR[2]); p(hx + 2, hy - 3, 9, 1, HR[2]); p(hx + 2, hy - 2, 6, 1, HR[3]); p(hx + 1, hy - 1, 4, 1, HR[3]); p(hx + 11, hy - 1, 3, 4, HR[1]); };
  if (back) { cap(); col(hx - 1, hy + 2, 15, 9, HR); p(hx, hy + 11, 13, 1, HR[1]); if (hs === 'long') { col(hx - 1, hy + 11, 15, 8, HR); p(hx, hy + 19, 13, 1, HR[0]); } }
  else if (side) { cap(); col(hx - 1, hy + 1, 6, 8, HR); p(hx + 5, hy + 2, 3, 1, HR[2]); p(hx + 9, hy + 2, 3, 1, HR[2]); p(hx + 11, hy + 1, 2, 2, HR[2]); if (hs === 'long') { col(hx - 2, hy + 5, 6, 11, HR); p(hx - 2, hy + 15, 5, 1, HR[0]); } else p(hx, hy + 9, 4, 1, HR[1]); }
  else { cap(); const fr2 = hs === 'spiky' ? [2, 3, 1, 3, 2, 1, 4, 1, 2, 3, 1, 3, 2] : [2, 3, 2, 3, 3, 2, 3, 2, 3, 3, 2, 3, 2]; for (let i = 0; i < 13; i++) p(hx + i, hy + 2, 1, fr2[i], i < 4 ? HR[3] : i > 10 ? HR[1] : HR[2]); p(hx - 1, hy + 2, 2, 7, HR[2]); p(hx + 12, hy + 2, 2, 7, HR[1]); p(hx - 1, hy + 8, 1, 2, HR[1]); p(hx + 13, hy + 8, 1, 2, HR[0]);
    if (hs === 'long') { col(hx - 2, hy + 3, 3, 14, HR); col(hx + 12, hy + 3, 3, 14, HR, true); p(hx - 2, hy + 17, 2, 1, HR[0]); p(hx + 13, hy + 17, 2, 1, HR[0]); } }
  if (hs === 'spiky') { // espetado de herói de anime: pontas grandes com luz no topo
    const spike = (bx, by0, h, lean, w0) => { for (let k = 0; k < h; k++) { const w = Math.max(1, Math.round(w0 * (1 - k / h))), x = bx + Math.round(lean * k / h); p(x, by0 - k, w, 1, HR[2]); p(x, by0 - k, 1, 1, k > h * 0.55 ? HR[3] : HR[2]); if (w > 1) p(x + w - 1, by0 - k, 1, 1, HR[1]); } };
    if (side) { p(hx - 2, hy - 3, 13, 5, HR[2]); [[-3, 7, -7, 5], [0, 9, -7, 5], [3, 10, -6, 5], [6, 8, -5, 4], [9, 6, -3, 3]].forEach(([ox, h, l, w]) => spike(hx + ox, hy - 2, h, l, w)); spike(hx - 2, hy + 4, 4, -5, 3); spike(hx - 1, hy + 8, 3, -4, 2); p(hx + 8, hy + 2, 4, 2, HR[2]); p(hx + 10, hy + 4, 2, 1, HR[1]); }
    else if (front) { p(hx - 2, hy - 3, 17, 5, HR[2]); p(hx, hy - 3, 6, 1, HR[3]); [[-3, 6, -6, 5], [0, 9, -4, 5], [3, 10, -1, 5], [6, 11, 1, 4], [8, 9, 3, 5], [11, 6, 6, 5]].forEach(([ox, h, l, w]) => spike(hx + ox, hy - 2, h, l, w)); spike(hx - 3, hy + 4, 5, -4, 3); spike(hx + 13, hy + 4, 5, 4, 3);
      for (const [ox, d] of [[2, 3], [5, 4], [8, 3]]) { for (let k = 0; k < d; k++) p(hx + ox + Math.floor(k / 2), hy + 2 + k, Math.max(1, 3 - k), 1, k === 0 ? HR[3] : HR[2]); } }
    else { p(hx - 2, hy - 3, 17, 5, HR[2]); [[-3, 6, -6, 5], [1, 9, -3, 5], [5, 10, 0, 4], [8, 9, 3, 5], [11, 6, 6, 5]].forEach(([ox, h, l, w]) => spike(hx + ox, hy - 2, h, l, w)); spike(hx - 2, hy + 10, 4, -2, 4); spike(hx + 5, hy + 12, 4, 0, 4); spike(hx + 11, hy + 10, 4, 2, 4); }
  }
  if (hs === 'pony' && back) { col(hx + 4, hy + 8, 5, 10, HR); p(hx + 5, hy + 18, 3, 1, HR[0]); p(hx + 4, hy + 7, 5, 1, kc); }
  else if (hs === 'pony' && front) p(hx + 12, hy + 1, 2, 2, kc);
  // ---- chapéus, elmos, faixas ----
  if (hat === 'crown') { const y0 = hy - 5; p(hx + 1, y0 + 2, 11, 3, GD[2]); for (const ox of [1, 5, 9]) p(hx + ox, y0 - (ox === 5 ? 2 : 0), 3, 3 + (ox === 5 ? 2 : 0), GD[2]); p(hx + 1, y0 + 2, 11, 1, GD[3]); p(hx + 1, y0 + 4, 11, 1, GD[0]); if (!back) { p(hx + 2, y0 + 3, 1, 1, '#ff3a4a'); p(hx + 6, y0 + 3, 1, 1, '#3a8aff'); p(hx + 10, y0 + 3, 1, 1, '#3aff8a'); p(hx + 6, y0 - 1, 1, 1, '#ffffff'); } }
  else if (hat === 'helm' || hat === 'great' || hat === 'horn') { const S2 = ramp(L.headc && L.headc[0] === '#' ? L.headc : '#9aa4b2');
    col(hx - 1, hy - 4, 15, 8, S2); p(hx + 1, hy - 5, 11, 1, S2[2]); p(hx + 2, hy - 4, 4, 1, '#ffffff'); p(hx - 1, hy + 3, 15, 1, S2[0]);
    if (!back) { col(hx - 1, hy + 4, 3, 6, S2); col(hx + 11, hy + 4, 3, 6, S2, true); if (front) { p(cx, hy + 3, 1, 5, S2[1]); } }
    if (hat === 'great' && !back) { if (front) { col(hx + 1, hy + 4, 11, 8, S2); p(hx + 2, hy + 6, 9, 1, '#140c1c'); p(cx, hy + 5, 1, 7, S2[0]); for (let i = 0; i < 3; i++) p(hx + 3 + i * 3, hy + 9, 1, 1, '#140c1c'); if (L.glow) { p(hx + 3, hy + 6, 2, 1, L.glow); p(hx + 8, hy + 6, 2, 1, L.glow); } } else { col(hx + 4, hy + 4, 9, 8, S2); p(hx + 8, hy + 6, 5, 1, '#140c1c'); } }
    if (hat === 'horn') { const HN = ['#a89878', '#d8c8a0', '#f0e8d0']; for (let k = 0; k < 6; k++) { p(hx - 2 - Math.floor(k / 2), hy - 3 - k, 2, 1, HN[k > 3 ? 2 : 1]); if (!side) p(hx + 13 + Math.floor(k / 2), hy - 3 - k, 2, 1, HN[k > 3 ? 2 : 0]); } } }
  else if (hat === 'wiz') { const M = ramp(L.headc && L.headc[0] === '#' ? L.headc : '#4a3a8a'); col(hx - 4, hy + 1, 21, 2, M); p(hx - 4, hy + 2, 21, 1, M[0]); col(hx, hy - 4, 13, 5, M); col(hx + 2, hy - 8, 9, 4, M); col(hx + 3, hy - 11, 7, 3, M); col(hx + 5, hy - 13, 5, 2, M); p(hx + 9, hy - 14, 3, 2, M[1]); p(hx + 11, hy - 13, 2, 1, M[1]); p(hx, hy - 1, 13, 2, GD[1]); p(hx, hy - 1, 13, 1, GD[2]); p(cx - 1, hy - 1, 3, 2, kc); p(hx + 4, hy - 9, 1, 1, '#fff0a0'); }
  else if (hat === 'hood') { const A = ramp(L.hoodc || L.headc || (O.cowl ? O.cowl : '#2a2632')); col(hx - 2, hy - 3, 17, 5, A); p(hx + 1, hy - 4, 11, 1, A[2]); col(hx - 2, hy + 2, 3, 11, A); col(hx + 12, hy + 2, 3, 11, A, true); if (back) col(hx - 2, hy - 3, 17, 16, A); else if (side) { col(hx - 2, hy - 3, 9, 15, A); } else { p(hx + 1, hy + 2, 11, 1, A[0]); } }
  else if (hat === 'band' || (!hat && ((NJ && (cls === 'guerreiro' || cls === 'assassino')) || (cls === 'assassino' && (hs === 'spiky' || hs === 'pony')) || (cls === 'guerreiro' && hs === 'spiky')))) {
    const BB = ramp(L.bandc || (NJ ? '#34303e' : L.scarfc || kc));
    p(hx - 1, hy + 1, 15, 2, BB[2]); p(hx - 1, hy + 2, 15, 1, BB[1]);
    if (front) { p(cx - 3, hy + 1, 7, 2, '#b8c0cc'); p(cx - 2, hy + 1, 3, 1, '#ffffff'); p(cx - 1, hy + 2, 3, 1, '#7a8494'); p(cx - 3, hy + 1, 1, 2, '#5a6474'); p(cx + 3, hy + 1, 1, 2, '#5a6474'); }
    else if (side) p(hx + 7, hy + 1, 5, 2, '#b8c0cc');
    const tx0 = side ? hx - 2 : back ? cx - 1 : hx + 13; for (let i = 0; i < 6; i++) { const yy = hy + 2 + Math.round(Math.sin((i + wav * 1.5) * 0.8)) + Math.floor(i / 2); p(side ? tx0 - i : back ? tx0 - 2 + (i % 2) * 3 : tx0 + Math.floor(i / 2), yy, side || !back ? 1 : 2, 2, BB[i % 2 ? 1 : 2]); }
    if (front && hs === 'spiky') for (const [ox, d] of [[2, 3], [8, 2]]) for (let k = 0; k < d; k++) p(hx + ox + k, hy + 2 + k, 2, 1, HR[2]);
  }
  else if (!hat && cls === 'mago') { p(hx, hy + 1, 13, 1, GD[2]); p(hx, hy + 2, 13, 1, GD[0]); if (!back) { p(cx - 1, hy, 3, 3, GD[2]); p(cx, hy + 1, 1, 1, L.eye || '#40d8ff'); } }
  else if (!hat && cls === 'paladino') { p(hx, hy + 1, 13, 1, GD[2]); if (!back) { p(cx - 1, hy, 3, 2, kc); p(cx, hy, 1, 1, GD[3]); } }
  else if (!hat && cls === 'arqueiro') { const BH = ramp(shade(kc, -10)); p(hx - 1, hy + 1, 15, 1, BH[1]); if (!back) p(hx, hy + 1, 10, 1, BH[2]); p(side ? hx - 2 : hx + 12, hy - 3, 1, 4, '#e8e0d0'); p(side ? hx - 3 : hx + 13, hy - 6, 1, 4, kc); }
  // máscara e cachecol na frente
  const maskOn = L.mask === 1 || (L.mask !== 0 && NJ && !SC && cls === 'guerreiro') || (cls === 'assassino' && !NJ && hat !== 'band' && L.mask !== 0);
  if (maskOn && !back) { const MK = ramp(L.maskc || (cls === 'assassino' && !NJ ? kc : '#2a2632')); if (side) { col(hx + 4, hy + 9, 10, 3, MK); } else { col(hx, hy + 9, 13, 3, MK); p(hx, hy + 9, 13, 1, MK[3]); p(cx, hy + 10, 1, 2, MK[0]); } }
  if (SC) { const ny = NJ && !back ? hy + 9 : hy + 11;
    if (front) { col(hx - 1, ny, 15, 4, SC); p(hx - 1, ny, 15, 1, SC[3]); p(hx - 1, ny + 3, 15, 1, SC[0]); for (let i = 0; i < 3; i++) p(hx + 2 + i * 4, ny + 1, 2, 1, SC[1]); const t = wav % 2; p(cx + 3, ny + 3, 3, 7 + t, SC[2]); p(cx + 5, ny + 3, 1, 7 + t, SC[1]); p(cx + 3, ny + 3, 1, 6, SC[3]); p(cx + 6, ny + 4, 2, 5 - t, SC[1]); p(cx + 3, ny + 10 + t, 3, 1, SC[0]); }
    else if (side) { col(hx + 2, ny, 12, 4, SC); p(hx + 2, ny, 12, 1, SC[3]); p(hx + 2, ny + 3, 12, 1, SC[0]); p(hx + 1, ny + 1, 2, 3, SC[1]); }
    else { col(hx - 1, ny + 1, 15, 3, SC); p(cx - 1, ny + 1, 3, 3, SC[3]); } }
  if (L.plume && (hat === 'helm' || hat === 'great' || (!hat && cls === 'guerreiro' && !NJ))) { const PL = ramp(typeof L.plume === 'string' ? L.plume : kc); for (let k = 0; k < 7; k++) p(cx - 1 + (side ? -Math.floor(k / 2) : 0), hy - 5 - k, 3, 1, PL[k > 4 ? 3 : 2]); p(cx + 1, hy - 9, 2, 4, PL[1]); }
  if (O.quiver && back) { p(cx + 1, ty - 2, 4, 12, '#6a4a2a'); p(cx + 1, ty - 2, 1, 12, '#8a6a42'); for (let i = 0; i < 3; i++) { p(cx + 1 + i, ty - 5, 1, 3, '#e8e0d0'); p(cx + 1 + i, ty - 6, 1, 1, '#d84a3a'); } }
  if (L.cape && back) { col(tx - 2, ty - 1, tw + 4, 20, CP); p(tx - 2, ty + 18, tw + 4, 1, CP[0]); for (let i = 0; i < 3; i++) p(tx + 1 + i * 4, ty + 3, 1, 15, CP[1]); if (L.emb) { p(cx - 2, ty + 5, 5, 5, KC[1]); p(cx - 1, ty + 6, 3, 3, KC[3]); } }
  // escudo
  if (L.shield) { const SR = ramp(L.shc || kd);
    if (front) { col(tx - 8, ty + 1, 8, 11, SR); p(tx - 7, ty + 12, 6, 1, SR[1]); p(tx - 6, ty + 13, 4, 1, SR[0]); p(tx - 8, ty + 1, 8, 1, '#d8c070'); p(tx - 8, ty + 1, 1, 11, '#d8c070'); p(tx - 5, ty + 3, 2, 7, L.emb || '#e8c040'); p(tx - 7, ty + 5, 6, 2, L.emb || '#e8c040'); }
    else if (side) { col(cx + 1, ty, 6, 12, SR); p(cx + 1, ty, 6, 1, '#d8c070'); p(cx + 3, ty + 3, 2, 6, L.emb || '#e8c040'); }
    else col(tx - 6, ty + 1, 6, 11, ramp(shade(SR[2], -20))); }
  if (!back) drawWeaponHD(p, L.wpn, wx, wy, wpose, dir, L.wcol || '#d6dce6', fr);
  if (L.twin && L.wpn === 'dagger' && front && lhx > -99) { const M2 = ramp(L.wcol || '#d6dce6'); p(lhx, lhy, 2, 3, '#2a1e18'); p(lhx - 2, lhy + 3, 6, 1, GD[2]); p(lhx, lhy + 4, 2, 7, M2[2]); p(lhx, lhy + 4, 1, 7, M2[3]); p(lhx + 1, lhy + 11, 1, 1, M2[3]); }
  if (L.glow && !back) { const G0 = L.glow; if (front) { p(hx + 3, hy + 7, 1, 1, '#ffffff'); p(hx + 9, hy + 7, 1, 1, '#ffffff'); } p(cx - 1, ty + 4, 3, 2, G0); }
  return hdCrop(outlineSel(c));
}
/** Corta as linhas vazias do topo (mantém os pés na base e a largura centrada). */
function hdCrop(c) { const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data; let top = 0; outer: for (; top < h; top++) for (let x = 0; x < w; x++) if (d[(top * w + x) * 4 + 3]) break outer; top = Math.max(0, top - 1); if (!top) return c; const [o, og] = mkCv(w, h - top); og.drawImage(c, 0, -top); return o; }
/** Armas HD: katana, espada, adagas, arco, cajado, martelo, lança, machado, clava, tocha. pose: 0 em guarda, 1 erguida, 2 golpe à frente. */
function drawWeaponHD(p, w, x, y, pose, dir, colr, fr) {
  if (!w) return; const M = ramp(colr), WD = ['#3e2a18', '#5e4026', '#7e5a36', '#a07a4c'], GD = ['#8a6418', '#c8961e', '#f0c840', '#fff0a0'];
  const up = pose === 1, fwd = pose === 2;
  const line = (x0, y0, dx, dy, n, c1, c2) => { for (let j = 0; j < n; j++) { p(Math.round(x0 + dx * j), Math.round(y0 + dy * j), 1, 1, c1); if (c2) p(Math.round(x0 + dx * j) + (dy ? 1 : 0), Math.round(y0 + dy * j) + (dx && !dy ? 1 : 0), 1, 1, c2); } };
  switch (w) {
    case 'katana': { const BL = ['#7a8494', '#c8d0dc', '#eef2f8', '#ffffff'], WR = ['#3a0a10', '#8a1420', '#c81e2a'];
      if (fwd) { for (let j = 0; j < 19; j++) { const o = j > 13 ? -1 : 0; p(x + 2 + j, y + o, 1, 1, BL[2]); p(x + 2 + j, y + 1 + o, 1, 1, BL[0]); } p(x + 21, y - 2, 1, 1, BL[3]); p(x + 1, y - 2, 1, 5, GD[2]); p(x + 1, y - 2, 1, 1, GD[3]); for (let j = 0; j < 4; j++) p(x - 3 + j, y, 1, 2, j % 2 ? WR[2] : WR[1]); p(x - 4, y, 1, 2, '#1a1420'); }
      else if (up) { for (let j = 0; j < 18; j++) { const o = j > 12 ? 1 : 0; p(x + o, y - 2 - j, 1, 1, BL[2]); p(x + 1 + o, y - 2 - j, 1, 1, BL[0]); } p(x + 1, y - 20, 1, 1, BL[3]); p(x - 2, y - 1, 5, 1, GD[2]); for (let j = 0; j < 4; j++) p(x, y + j, 2, 1, j % 2 ? WR[2] : WR[1]); p(x, y + 4, 2, 1, '#1a1420'); }
      else { for (let j = 0; j < 17; j++) { const o = Math.floor(j / 5); p(x + o, y - 2 - j, 1, 1, BL[2]); p(x + 1 + o, y - 2 - j, 1, 1, BL[0]); } p(x + 4, y - 19, 1, 1, BL[3]); p(x - 2, y - 1, 5, 1, GD[2]); p(x - 2, y - 1, 1, 1, GD[3]); for (let j = 0; j < 3; j++) p(x, y + j, 2, 1, j % 2 ? WR[2] : WR[1]); } break; }
    case 'sword':
      if (fwd) { p(x + 2, y - 1, 14, 3, M[2]); p(x + 2, y - 1, 14, 1, M[3]); p(x + 2, y + 1, 14, 1, M[0]); p(x + 3, y, 12, 1, M[1]); p(x + 16, y, 1, 1, M[3]); p(x + 1, y - 4, 2, 9, GD[2]); p(x + 1, y - 4, 1, 1, GD[3]); p(x - 3, y - 1, 4, 3, WD[1]); p(x - 4, y - 1, 1, 3, GD[1]); }
      else if (up) { p(x - 1, y - 16, 3, 14, M[2]); p(x - 1, y - 16, 1, 14, M[3]); p(x + 1, y - 16, 1, 14, M[0]); p(x, y - 15, 1, 12, M[1]); p(x, y - 17, 1, 1, M[3]); p(x - 4, y - 2, 9, 2, GD[2]); p(x - 4, y - 2, 1, 1, GD[3]); p(x - 1, y, 3, 3, WD[1]); p(x, y + 3, 1, 1, '#d84a4a'); }
      else { p(x - 1, y - 14, 3, 12, M[2]); p(x - 1, y - 14, 1, 12, M[3]); p(x + 1, y - 14, 1, 12, M[0]); p(x, y - 15, 1, 1, M[3]); p(x - 3, y - 2, 7, 2, GD[2]); p(x - 3, y - 2, 1, 1, GD[3]); p(x - 1, y, 3, 2, WD[1]); } break;
    case 'dagger': { const dg = (dx, dy, h) => { if (h) { p(dx, dy, 7, 2, M[2]); p(dx, dy, 7, 1, M[3]); p(dx + 7, dy, 1, 1, M[3]); p(dx - 1, dy - 2, 1, 6, GD[2]); p(dx - 4, dy, 3, 2, '#2a1e18'); } else { p(dx, dy - 8, 2, 7, M[2]); p(dx, dy - 8, 1, 7, M[3]); p(dx, dy - 9, 1, 1, M[3]); p(dx - 2, dy - 1, 6, 1, GD[2]); p(dx, dy, 2, 3, '#2a1e18'); } };
      if (fwd) dg(x + 1, y, true); else if (up) dg(x, y + 1, false); else dg(x, y + 2, false); break; }
    case 'bow': { const bw = (bx, by2, s) => { for (let j = -10; j <= 10; j++) { const off = Math.round(Math.pow(Math.abs(j) / 10, 1.6) * 4) * s; p(bx - off, by2 + j, 2, 1, Math.abs(j) > 7 ? WD[3] : WD[2]); p(bx - off + (s > 0 ? 1 : 0), by2 + j, 1, 1, WD[0]); } p(bx, by2 - 1, 2, 3, GD[2]); };
      if (dir === 1) { bw(x - 1, y - 6, 1); p(x + 2, y - 15, 1, 19, '#e8e4d8'); break; }
      if (fwd || up) { bw(x + 4, y, -1); const pull = fwd ? 0 : 3; p(x + 1 - pull, y - 9, 1, 9, '#e8e4d8'); p(x + 1 - pull, y + 1, 1, 9, '#e8e4d8'); if (up) { p(x - 3, y, 12, 1, WD[3]); p(x + 9, y - 1, 2, 3, M[2]); p(x - 4, y - 1, 2, 3, '#d84a3a'); } }
      else { bw(x + 1, y - 3, 1); p(x + 4, y - 12, 1, 19, '#e8e4d8'); } break; }
    case 'staff': { const gc = colr === '#d6dce6' ? '#7ae0ff' : colr, G2 = ramp(gc), pul = (fr || 0) % 2;
      const orb = (ox, oy) => { p(ox - 2, oy - 1, 6, 4, G2[1]); p(ox - 1, oy - 2, 4, 6, G2[1]); p(ox - 1, oy - 1, 4, 4, G2[2]); p(ox - 1, oy - 1, 2, 2, G2[3]); p(ox - 1, oy - 1, 1, 1, '#ffffff'); if (pul) { p(ox - 4, oy, 1, 1, G2[3]); p(ox + 4, oy + 1, 1, 1, G2[3]); p(ox + 1, oy - 4, 1, 1, '#ffffff'); } p(ox - 2, oy + 3, 6, 1, GD[1]); };
      if (fwd) { p(x - 6, y, 22, 1, WD[2]); p(x - 6, y + 1, 22, 1, WD[0]); p(x + 2, y, 1, 2, GD[2]); orb(x + 17, y - 1); }
      else { p(x, y - 18, 1, 24, WD[2]); p(x + 1, y - 18, 1, 24, WD[0]); for (const yy of [-12, -4]) p(x - 1, y + yy, 4, 1, GD[2]); p(x - 1, y - 19, 4, 1, GD[2]); orb(x, y - 23); } break; }
    case 'hammer': { const hd = (hx, hy2) => { p(hx, hy2, 9, 7, M[2]); p(hx, hy2, 9, 1, M[3]); p(hx, hy2 + 6, 9, 1, M[0]); p(hx + 8, hy2, 1, 7, M[1]); p(hx + 3, hy2 + 1, 3, 5, GD[2]); p(hx + 4, hy2 + 2, 1, 3, GD[3]); };
      if (up) { p(x, y - 12, 2, 16, WD[2]); p(x + 1, y - 12, 1, 16, WD[0]); hd(x - 3, y - 19); }
      else if (fwd) { p(x - 2, y, 14, 2, WD[2]); p(x - 2, y + 1, 14, 1, WD[0]); hd(x + 11, y - 2); }
      else { p(x, y - 11, 2, 14, WD[2]); p(x + 1, y - 11, 1, 14, WD[0]); hd(x - 3, y - 18); } break; }
    case 'spear': if (fwd) { p(x - 8, y, 26, 1, WD[2]); p(x - 8, y + 1, 26, 1, WD[0]); p(x + 18, y - 1, 4, 3, M[2]); p(x + 22, y, 2, 1, M[3]); p(x + 17, y - 1, 1, 3, KING_T(colr)); }
      else { p(x, y - 20, 1, 26, WD[2]); p(x + 1, y - 20, 1, 26, WD[0]); p(x - 1, y - 25, 4, 5, M[2]); p(x, y - 27, 2, 2, M[3]); p(x - 1, y - 20, 4, 1, GD[1]); } break;
    case 'axe': { const ah = (ax, ay, f) => { p(ax, ay, 6 * f, 1, 0); for (let k = 0; k < 7; k++) p(ax + (f > 0 ? 0 : -6), ay - 3 + k, 6 - Math.abs(k - 3), 1, k === 0 ? M[3] : M[2]); p(ax + (f > 0 ? 5 - 0 : -6), ay - 3, 1, 7, M[3]); };
      if (fwd) { p(x - 2, y, 15, 2, WD[2]); ah(x + 10, y - 4, 1); } else { p(x, y - 14, 2, 18, WD[2]); p(x + 1, y - 14, 1, 18, WD[0]); ah(x + 2, y - 12, 1); } break; }
    case 'club': if (fwd) { for (let j = 0; j < 13; j++) p(x + j, y - Math.floor(j / 5), 2 + Math.floor(j / 5), 2 + Math.floor(j / 5), j % 3 ? WD[2] : WD[1]); } else { for (let j = 0; j < 13; j++) p(x - Math.floor(j / 5), y - j, 2 + Math.floor(j / 5), 1, j % 3 ? WD[2] : WD[1]); } break;
    case 'torch': p(x, y - 9, 2, 12, WD[2]); p(x - 1, y - 13, 4, 4, (fr || 0) % 2 ? '#ffd040' : '#ff7030'); p(x, y - 15, 2, 2, '#fff0a0'); break;
    default: drawWeapon16(p, w, x, y, pose, dir, colr);
  }
}
function KING_T(c) { return shade(c, -60); }
/** Converte o visual antigo dos humanoides (soldados, guardas, lordes, reis) para o HD. */
function humanToHD(L) {
  const cls = L.wpn === 'bow' ? 'arqueiro' : L.wpn === 'staff' ? 'mago' : L.wpn === 'dagger' ? 'assassino' : L.wpn === 'hammer' ? 'paladino' : 'guerreiro';
  return { hd: 1, cls, skin: L.skin, hair: L.hair, hairS: L.hairS || (L.beard ? 'short' : 'short'), body: L.tunic, legs: L.pants || '#4a3a2e', boots: L.boots || '#3a2e26', emb: L.emb || L.trim, trim: L.trim, head: L.head, headc: L.headc, hero: 0, hat: L.hat, hoodc: L.head === 'hood' ? L.headc : null,
    shield: L.shield, shc: L.shc, cape: L.cape, capec: L.capec, plume: L.plume, wpn: L.wpn, wcol: L.wcol, eye: L.eyes, beard: L.beard, glow: L.glow, bare: L.bare, s: L.s && L.s > 1 ? 1.25 : 1, mask: L.head === 'hood' ? 1 : 0 };
}
