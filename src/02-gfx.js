// PROTOTYPE - NOT FOR PRODUCTION
// Gráficos: geradores de sprites em pixel art (com contorno), tiles, objetos, castelos.
const SPR = new Map();
function mkCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
// contorno de 1px escuro ao redor de tudo que é opaco
function outline(c, col) {
  const g = c.getContext('2d'), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data;
  const [r, gg, b] = hexRGB(col || OUT), a = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 40 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (a[i]) continue;
    if ((x > 0 && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y > 0 && a[i - w]) || (y < h - 1 && a[i + w])) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
  }
  g.putImageData(id, 0, 0); return c;
}
function whiteOf(c) { const [o, g] = mkCv(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return o; }
function tintOf(c, col, a) { const [o, g] = mkCv(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return o; }
// desenhador com escala: s=1 normal, s=1.5 grande (densidade nativa)
function painter(g, s, ox, oy) {
  return (x, y, w, h, c) => { if (!c) return; const x0 = Math.floor(x * s) + ox, y0 = Math.floor(y * s) + oy, x1 = Math.floor((x + w) * s) + ox, y1 = Math.floor((y + h) * s) + oy; g.fillStyle = c; g.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)); };
}

// ---------------- humanoides ----------------
// L: {skin,hair,hairS,tunic,trim,pants,boots,head,headc,wpn,wcol,shield,shc,cape,capec,plume,torch,eyes,thin,bulky,bare,glow}
// dir: 0 frente, 1 costas, 2 lado (direita). pose: i,w,a,h ; fr: quadro
function genHuman(L, dir, pose, fr, s) {
  s = s || 1; const FW = 22, FH = 26, [c, g] = mkCv(Math.ceil(FW * s) + 2, Math.ceil(FH * s) + 2), p = painter(g, s, 1, 1);
  const sk = L.skin || '#e0b088', tu = L.tunic || '#8a6a48', tr = L.trim || shade(tu, -40), pa = L.pants || '#4a3a2e', bo = L.boots || '#2e2218';
  const hr = L.hair || '#5a3a22', tuD = shade(tu, -30), tuL = shade(tu, 25), skD = shade(sk, -30);
  const bob = (pose === 'i' && fr === 1) ? 1 : (pose === 'w' && (fr === 1 || fr === 3)) ? 1 : 0;
  const by = 2 + bob; // deslocamento vertical do corpo
  const cx = 11, thin = L.thin ? 1 : 0, bulk = L.bulky ? 1 : 0;
  // capa atrás
  if (L.cape) { const cc = L.capec || L.trim || '#7a2a2a'; if (dir === 1) { p(cx - 5 - bulk, 10 + by, 10 + bulk * 2, 12, cc); p(cx - 5 - bulk, 20 + by, 10 + bulk * 2, 2, shade(cc, -30)); } else if (dir === 0) { p(cx - 6 - bulk, 11 + by, 2, 10, shade(cc, -25)); p(cx + 4 + bulk, 11 + by, 2, 10, shade(cc, -25)); } else { p(cx - 6, 10 + by, 4, 12 - (pose === 'w' ? fr % 2 : 0), cc); p(cx - 6, 20 + by, 3, 2, shade(cc, -30)); } }
  // pernas
  const lg = (x, y, h, c2) => { p(x, y, 2, h, c2); p(x, y + h - 1, 2, 1, bo); };
  if (dir === 2) {
    const st = pose === 'w' ? [0, 2, 0, -2][fr] : pose === 'a' ? 2 : 0;
    lg(cx - 1 + st, 18 + by - bob, 5 + bob, shade(pa, -15)); lg(cx - 1 - st, 18 + by - bob, 5 + bob, pa);
  } else {
    const l1 = pose === 'w' && fr === 1 ? -1 : 0, l2 = pose === 'w' && fr === 3 ? -1 : 0;
    lg(cx - 3 + thin, 18 + by + l1 - bob, 5 + bob - l1, pa); lg(cx + 1 - thin, 18 + by + l2 - bob, 5 + bob - l2, shade(pa, -15));
  }
  // tronco
  const tw = 8 - thin * 2 + bulk * 2, tx = cx - tw / 2;
  if (L.bare) { p(tx, 11 + by, tw, 7, sk); p(tx + tw - 2, 11 + by, 2, 7, skD); p(tx, 16 + by, tw, 3, tu); }
  else { p(tx, 11 + by, tw, 8, tu); p(tx, 11 + by, 1, 8, tuL); p(tx + tw - 2, 11 + by, 2, 8, tuD); p(tx, 17 + by, tw, 2, tr); if (dir === 0) { p(cx - 1, 11 + by, 2, 2, tr); } }
  p(tx, 16 + by, tw, 1, L.belt || '#3a2a1a'); if (dir !== 1) p(cx - 1, 16 + by, 2, 1, '#c8a040');
  // braços
  const armC = L.bare ? sk : tuD, armL = L.bare ? sk : tu;
  let wx = 0, wy = 0, wpose = 0; // posição da mão da arma
  if (dir === 2) {
    const sw = pose === 'w' ? [0, 1, 0, -1][fr] : 0;
    if (pose === 'a') { if (fr === 0) { p(cx - 2, 10 + by, 3, 2, armL); p(cx - 3, 8 + by, 2, 3, armL); wx = cx - 3; wy = 7 + by; wpose = 1; } else { p(cx, 12 + by, 6, 2, armL); p(cx + 6, 12 + by, 2, 2, sk); wx = cx + 7; wy = 12 + by; wpose = 2; } }
    else { p(cx - 1 + sw, 12 + by, 2, 5, armC); p(cx - 1 + sw, 17 + by, 2, 1, sk); wx = cx + sw; wy = 17 + by; wpose = 0; }
  } else {
    const ax = tx - 2, bx = tx + tw;
    const s1 = pose === 'w' ? [0, 1, 0, -1][fr] : 0;
    p(ax, 12 + by + s1, 2, 5, dir === 1 ? armC : armL); p(ax, 17 + by + s1, 2, 1, sk);
    if (pose === 'a') { if (fr === 0) { p(bx, 9 + by, 2, 4, armL); p(bx, 8 + by, 2, 1, sk); wx = bx + 1; wy = 8 + by; wpose = 1; } else { p(bx, 12 + by, 2, 4, armL); p(bx, 16 + by, 2, 1, sk); wx = bx + 1; wy = 16 + by; wpose = 3; } }
    else { p(bx, 12 + by - s1, 2, 5, armC); p(bx, 17 + by - s1, 2, 1, sk); wx = bx + 1; wy = 17 + by - s1; }
  }
  // cabeça
  const hy = 3 + by;
  p(cx - 4, hy, 8, 8, sk); p(cx + 2, hy + 1, 2, 7, skD);
  const eyeC = L.eyes || '#1a1420';
  if (dir === 0) { p(cx - 2, hy + 4, 1, 2, eyeC); p(cx + 1, hy + 4, 1, 2, eyeC); if (L.beard) p(cx - 3, hy + 6, 6, 2, hr); else p(cx - 1, hy + 6, 2, 1, skD); }
  else if (dir === 2) { p(cx + 2, hy + 4, 1, 2, eyeC); p(cx + 4, hy + 4, 1, 2, sk); if (L.beard) p(cx, hy + 6, 4, 2, hr); }
  // cabelo
  const hs = L.hairS || 'short';
  if (dir === 1) { p(cx - 4, hy, 8, 7, hr); p(cx - 4, hy, 8, 1, shade(hr, 25)); if (hs === 'long') p(cx - 4, hy + 7, 8, 4, hr); }
  else if (dir === 0) { p(cx - 4, hy, 8, 3, hr); p(cx - 4, hy, 1, 5, hr); p(cx + 3, hy, 1, 5, hr); p(cx - 3, hy, 5, 1, shade(hr, 25)); if (hs === 'long') { p(cx - 5, hy + 2, 1, 8, hr); p(cx + 4, hy + 2, 1, 8, hr); } }
  else { p(cx - 4, hy, 8, 3, hr); p(cx - 4, hy, 3, 7, hr); if (hs === 'long') p(cx - 5, hy + 3, 3, 8, hr); }
  // capacete / chapéu
  const hc = L.headc || '#8a8a96', hcD = shade(hc, -35), hcL = shade(hc, 35);
  switch (L.head) {
    case 'iron': p(cx - 5, hy - 1, 10, 4, hc); p(cx - 5, hy - 1, 10, 1, hcL); p(cx - 5, hy + 3, 10, 1, hcD); if (dir === 0) p(cx - 1, hy + 3, 2, 3, hcD); if (dir === 2) p(cx + 1, hy + 3, 3, 1, hcD); break;
    case 'great': p(cx - 5, hy - 1, 10, 9, hc); p(cx - 5, hy - 1, 10, 1, hcL); p(cx + 3, hy, 2, 8, hcD); if (dir === 0) { p(cx - 3, hy + 4, 6, 1, '#1a1420'); p(cx - 1, hy + 5, 2, 2, '#1a1420'); } if (dir === 2) p(cx + 1, hy + 4, 4, 1, '#1a1420'); break;
    case 'hood': p(cx - 5, hy - 1, 10, 5, hc); p(cx - 5, hy - 1, 2, 10, hc); p(cx + 3, hy - 1, 2, 10, hcD); if (dir === 1) p(cx - 5, hy - 1, 10, 10, hc); p(cx - 4, hy - 1, 7, 1, hcL); break;
    case 'hat': p(cx - 6, hy + 1, 12, 2, hc); p(cx - 3, hy - 3, 6, 4, hc); p(cx - 1, hy - 5, 3, 2, hc); p(cx + 1, hy - 6, 2, 1, hc); p(cx - 3, hy, 6, 1, '#c8a040'); p(cx - 6, hy + 2, 12, 1, hcD); break;
    case 'cap': p(cx - 4, hy - 1, 8, 3, hc); p(cx - 4, hy - 1, 8, 1, hcL); if (dir === 2) p(cx + 3, hy + 1, 2, 1, hcD); break;
    case 'band': p(cx - 4, hy + 1, 8, 2, hc); if (dir !== 0) p(cx - 6, hy + 2, 2, 3, hc); break;
    case 'horn': p(cx - 5, hy - 1, 10, 4, hc); p(cx - 5, hy - 1, 10, 1, hcL); p(cx - 7, hy - 3, 2, 3, '#e8e0c8'); p(cx + 5, hy - 3, 2, 3, '#e8e0c8'); p(cx - 7, hy - 4, 1, 1, '#e8e0c8'); p(cx + 6, hy - 4, 1, 1, '#e8e0c8'); break;
    case 'circlet': p(cx - 4, hy + 1, 8, 1, '#e8c040'); if (dir === 0) p(cx - 1, hy, 2, 1, '#ff4a6a'); break;
    case 'crown': p(cx - 4, hy - 2, 8, 3, '#f0c840'); p(cx - 4, hy - 4, 2, 2, '#f0c840'); p(cx - 1, hy - 5, 2, 3, '#f0c840'); p(cx + 2, hy - 4, 2, 2, '#f0c840'); p(cx - 4, hy, 8, 1, '#a07818'); if (dir !== 1) { p(cx - 3, hy - 1, 1, 1, '#ff3a4a'); p(cx, hy - 1, 1, 1, '#3a8aff'); p(cx + 2, hy - 1, 1, 1, '#3aff8a'); } break;
    case 'ashcrown': p(cx - 5, hy - 2, 10, 3, '#5a5660'); for (let i = 0; i < 5; i++) p(cx - 5 + i * 2, hy - 5 + (i % 2), 1, 3 - (i % 2), '#7a7680'); break;
    case 'tricorn': p(cx - 6, hy, 12, 2, hc); p(cx - 4, hy - 2, 8, 2, hc); p(cx - 6, hy, 1, 1, hcL); break;
    case 'antler': p(cx - 4, hy, 8, 2, '#4a7a3a'); p(cx - 6, hy - 4, 1, 4, '#c8a878'); p(cx - 7, hy - 4, 1, 1, '#c8a878'); p(cx + 5, hy - 4, 1, 4, '#c8a878'); p(cx + 6, hy - 4, 1, 1, '#c8a878'); p(cx - 5, hy - 2, 1, 1, '#c8a878'); p(cx + 4, hy - 2, 1, 1, '#c8a878'); break;
  }
  if (L.plume) { p(cx - 1, hy - 4, 2, 4, L.plume === 1 ? '#c83a3a' : L.plume); p(cx + 1, hy - 3, 2, 2, L.plume === 1 ? '#a02a2a' : shade(L.plume, -30)); }
  if (L.glow) { if (dir === 0) { p(cx - 2, hy + 4, 1, 2, L.glow); p(cx + 1, hy + 4, 1, 2, L.glow); } else if (dir === 2) p(cx + 2, hy + 4, 1, 2, L.glow); }
  // escudo
  if (L.shield) { const sc = L.shc || '#8a5a3a', sd = shade(sc, -35), sl = shade(sc, 30);
    if (dir === 0) { p(tx - 4, 12 + by, 5, 7, sc); p(tx - 4, 12 + by, 5, 1, sl); p(tx - 4, 18 + by, 5, 1, sd); p(tx - 2, 14 + by, 1, 3, L.emb || '#e8c040'); }
    else if (dir === 2) { p(cx + 1, 11 + by, 4, 8, sc); p(cx + 4, 11 + by, 1, 8, sd); p(cx + 2, 14 + by, 2, 2, L.emb || '#e8c040'); }
    else { p(tx - 3, 12 + by, 3, 7, sd); } }
  // arma
  drawWeapon(p, L.wpn, wx, wy, wpose, dir, L.wcol || '#d6dce6');
  if (L.torch && pose !== 'a') { const tx2 = dir === 2 ? cx - 3 : tx - 2; p(tx2, 13 + by, 1, 6, '#6a4a2a'); p(tx2 - 1, 10 + by, 3, 3, '#ffb030'); p(tx2, 9 + by, 1, 2, '#fff0a0'); }
  return outline(c);
}
function drawWeapon(p, w, x, y, pose, dir, col) {
  if (w === 'katana') { w = 'sword'; col = col || '#e8eef8'; }
  if (!w) return; const dark = shade(col, -50), wood = '#6a4a2a';
  if (dir === 1 && pose === 0) { // costas: arma aparece atrás/acima
    if (w === 'bow') { p(x - 12, y - 12, 1, 12, wood); return; } if (w === 'staff') { p(x, y - 14, 1, 15, wood); p(x - 1, y - 16, 3, 3, col); return; }
  }
  const up = pose === 1, fw = pose === 2 || pose === 3;
  switch (w) {
    case 'sword': if (up) { p(x, y - 9, 2, 9, col); p(x, y - 9, 1, 9, '#fff'); p(x - 1, y, 4, 1, '#c8a040'); p(x, y + 1, 2, 2, wood); } else if (pose === 2) { p(x, y, 9, 2, col); p(x, y, 9, 1, '#fff'); p(x - 1, y - 1, 1, 4, '#c8a040'); } else if (pose === 3) { p(x, y, 2, 9, col); p(x - 1, y, 4, 1, '#c8a040'); } else { p(x, y - 7, 1, 8, col); p(x + 1, y - 7, 1, 8, dark); p(x - 1, y, 3, 1, '#c8a040'); } break;
    case 'axe': if (up) { p(x, y - 10, 1, 11, wood); p(x + 1, y - 10, 4, 4, col); p(x + 4, y - 11, 1, 6, dark); } else if (pose === 2) { p(x - 1, y, 9, 1, wood); p(x + 6, y - 3, 3, 5, col); } else if (pose === 3) { p(x, y, 1, 9, wood); p(x + 1, y + 6, 4, 3, col); } else { p(x, y - 8, 1, 9, wood); p(x + 1, y - 8, 3, 4, col); p(x + 3, y - 9, 1, 6, dark); } break;
    case 'spear': if (up) { p(x, y - 13, 1, 16, wood); p(x - 1, y - 15, 3, 3, col); } else if (fw) { if (pose === 2) { p(x - 4, y, 16, 1, wood); p(x + 12, y - 1, 3, 3, col); } else { p(x, y - 2, 1, 14, wood); p(x - 1, y + 12, 3, 3, col); } } else { p(x, y - 13, 1, 16, wood); p(x - 1, y - 15, 3, 3, col); p(x, y - 16, 1, 1, col); } break;
    case 'bow': if (dir === 2) { p(x + 1, y - 7, 1, 2, wood); p(x + 2, y - 5, 1, 10, wood); p(x + 1, y + 5, 1, 2, wood); p(x + 1, y - 5, 1, 10, '#e8e0d0'); if (pose === 2) p(x - 4, y, 7, 1, '#e8e0d0'); } else { p(x - 1, y - 6, 1, 2, wood); p(x, y - 4, 1, 9, wood); p(x - 1, y + 5, 1, 2, wood); } break;
    case 'staff': { const gc = col === '#d6dce6' ? '#7ae0ff' : col; if (up) { p(x, y - 12, 1, 15, wood); p(x - 1, y - 14, 3, 3, gc); p(x, y - 15, 1, 1, '#fff'); } else if (pose === 2) { p(x - 3, y, 14, 1, wood); p(x + 11, y - 1, 3, 3, gc); } else { p(x, y - 12, 1, 15, wood); p(x - 1, y - 14, 3, 3, gc); p(x, y - 13, 1, 1, '#fff'); } break; }
    case 'dagger': if (pose === 2) { p(x, y, 5, 1, col); p(x, y + 1, 4, 1, dark); } else if (up) { p(x, y - 4, 1, 4, col); } else { p(x, y, 1, 4, col); p(x - 1, y, 3, 1, '#5a4a3a'); } break;
    case 'hammer': if (up) { p(x, y - 9, 1, 11, wood); p(x - 2, y - 12, 5, 4, col); p(x - 2, y - 12, 5, 1, '#fff'); } else if (pose === 2) { p(x - 1, y, 9, 1, wood); p(x + 7, y - 2, 4, 5, col); } else if (pose === 3) { p(x, y, 1, 8, wood); p(x - 2, y + 7, 5, 4, col); } else { p(x, y - 7, 1, 9, wood); p(x - 2, y - 10, 5, 4, col); p(x - 2, y - 7, 5, 1, dark); } break;
    case 'club': if (up) { p(x, y - 8, 2, 9, '#7a5a3a'); p(x - 1, y - 10, 4, 4, '#8a6a4a'); } else if (pose === 2) { p(x, y - 1, 8, 2, '#7a5a3a'); p(x + 6, y - 2, 3, 4, '#8a6a4a'); } else { p(x, y - 6, 2, 7, '#7a5a3a'); p(x - 1, y - 8, 4, 3, '#8a6a4a'); } break;
  }
}

// ---------------- feras e monstros ----------------
function genBeast(sp, pose, fr, tint) {
  let FW = 22, FH = 16; const big = { bear: [28, 20], drake: [30, 24], spider: [22, 16], boar: [22, 15], wolf: [22, 15], imp: [16, 20], lion: [24, 17], serpent: [26, 14], stag: [24, 22], crow: [24, 18] }[sp]; if (big) [FW, FH] = big;
  const [c, g] = mkCv(FW + 2, FH + 2), p = painter(g, 1, 1, 1);
  const st = pose === 'w' ? [0, 1, 0, -1][fr] : pose === 'a' ? 2 : 0, atk = pose === 'a';
  if (sp === 'wolf') {
    const fur = tint || '#8a8a92', d = shade(fur, -35), l = shade(fur, 35), y0 = 4 + (pose === 'i' && fr ? 1 : 0);
    p(1, y0 + 1 - (st > 0 ? 1 : 0), 4, 2, fur); p(0, y0 - 1, 2, 3, l); // cauda
    p(4, y0, 12, 6, fur); p(4, y0, 12, 1, l); p(4, y0 + 5, 12, 1, d); p(6, y0 + 4, 8, 2, l); // corpo
    [[5, st], [8, -st], [12, st], [14, -st]].forEach(([x, o], i) => p(x + o * (i % 2 ? 1 : -1) * 0.5, y0 + 6, 2, 4, i % 2 ? d : fur));
    const hx = atk ? 16 : 15; p(hx, y0 - 3, 5, 5, fur); p(hx + 4, y0, 3, 2, fur); p(hx + 6, y0 + (atk ? 1 : 0), 1, 1, '#1a1420'); p(hx + 1, y0 - 5, 2, 2, fur); p(hx + 3, y0 - 5, 1, 2, d); p(hx + 3, y0 - 2, 1, 1, '#ffd040');
    if (atk) p(hx + 4, y0 + 2, 3, 1, '#fff');
  } else if (sp === 'lion') { // leão com juba
    const fur = tint || '#d8a040', d = shade(fur, -40), l = shade(fur, 35), mane = shade(fur, -55), y0 = 5 + (pose === 'i' && fr ? 1 : 0);
    p(0, y0 - 1 + (st > 0 ? 1 : 0), 2, 3, mane); p(1, y0 + 1, 4, 1, fur); // cauda com tufo
    p(4, y0, 13, 6, fur); p(4, y0, 13, 1, l); p(4, y0 + 5, 13, 1, d); p(6, y0 + 4, 9, 2, l);
    [[5, st], [8, -st], [13, st], [15, -st]].forEach(([x, o], i) => p(x + o * (i % 2 ? 1 : -1) * 0.5, y0 + 6, 2, 5, i % 2 ? d : fur));
    const hx = atk ? 17 : 16; p(hx - 2, y0 - 5, 8, 9, mane); p(hx - 1, y0 - 6, 6, 1, mane); p(hx - 2, y0 - 4, 1, 6, shade(mane, 20)); p(hx + 1, y0 - 3, 5, 5, fur); p(hx + 5, y0 - 1, 3, 3, l); p(hx + 7, y0 - 1, 1, 1, '#1a1420'); p(hx + 4, y0 - 2, 1, 1, '#1a1420'); p(hx + 3, y0 - 3, 1, 1, '#ffd040');
    if (atk) { p(hx + 5, y0 + 2, 3, 1, '#fff'); p(hx + 5, y0 + 1, 3, 1, '#8a2020'); }
  } else if (sp === 'serpent') { // serpente do mar ondulando
    const b = tint || '#38b8a0', d = shade(b, -45), l = shade(b, 40), y0 = 7;
    for (let i = 0; i < 18; i++) { const yy = y0 + Math.round(Math.sin(i * 0.55 + fr * 1.4) * 2.2); const th = i < 3 ? 2 : i < 6 ? 3 : 4; p(1 + i, yy - (th >> 1), 1, th, b); p(1 + i, yy - (th >> 1), 1, 1, l); p(1 + i, yy + (th >> 1), 1, 1, d); if (i % 3 === 0 && i > 3) p(1 + i, yy - (th >> 1) - 1, 1, 1, '#f0c840'); }
    const hy = y0 + Math.round(Math.sin(18 * 0.55 + fr * 1.4) * 2.2) - (atk ? 2 : 1); p(18, hy - 3, 6, 5, b); p(18, hy - 3, 6, 1, l); p(22, hy, 3, 2, l); p(21, hy - 2, 1, 1, '#ffe040'); p(19, hy - 5, 1, 2, '#f0c840'); p(17, hy - 4, 1, 2, '#f0c840');
    if (atk) { p(24, hy + 1, 2, 1, '#ff4a6a'); p(25, hy + 2, 1, 1, '#ff4a6a'); p(23, hy + 2, 1, 2, '#fff'); }
  } else if (sp === 'stag') { // cervo com galhada
    const fur = tint || '#b07a40', d = shade(fur, -40), l = shade(fur, 40), y0 = 10 + (pose === 'i' && fr ? 1 : 0);
    p(2, y0, 2, 2, '#f0e8d8'); p(3, y0, 14, 6, fur); p(3, y0, 14, 1, l); p(3, y0 + 5, 14, 1, d); p(6, y0 + 4, 9, 2, '#e8d8b8');
    [[4, st], [7, -st], [13, st], [15, -st]].forEach(([x, o], i) => { p(x + o * (i % 2 ? 1 : -1) * 0.6, y0 + 6, 1, 6, i % 2 ? d : fur); p(x + o * (i % 2 ? 1 : -1) * 0.6, y0 + 11, 1, 1, '#2a1a10'); });
    const hx = atk ? 17 : 16; p(hx - 1, y0 - 5, 3, 7, fur); p(hx, y0 - 7, 5, 4, fur); p(hx + 4, y0 - 6, 3, 2, l); p(hx + 6, y0 - 6, 1, 1, '#1a1420'); p(hx + 2, y0 - 6, 1, 1, '#1a1420');
    const A = '#e8dcc0'; p(hx + 1, y0 - 10, 1, 3, A); p(hx - 1, y0 - 12, 2, 1, A); p(hx, y0 - 11, 1, 1, A); p(hx + 2, y0 - 12, 1, 2, A); p(hx + 3, y0 - 10, 1, 3, A); p(hx + 4, y0 - 12, 2, 1, A); p(hx + 4, y0 - 11, 1, 1, A); p(hx + 1, y0 - 13, 1, 1, A); p(hx + 5, y0 - 13, 1, 1, A);
    if (atk) p(hx + 1, y0 - 8, 6, 1, '#fff');
  } else if (sp === 'crow') { // corvo gigante batendo as asas
    const b = tint || '#2e2a40', d = shade(b, -25), l = shade(b, 45), y0 = 7 + (fr % 2), wf = [0, -3, 0, 2][fr % 4];
    p(1, y0 + 2, 6, 3, d); p(0, y0 + 3, 3, 1, d); // cauda
    p(5, y0, 12, 7, b); p(6, y0, 10, 1, l); p(7, y0 + 5, 8, 2, d);
    p(6, y0 - 5 + wf, 10, 5, b); p(6, y0 - 5 + wf, 10, 1, l); for (let i = 0; i < 4; i++) p(7 + i * 2, y0 - 6 + wf, 1, 2, d); // asa
    p(9, y0 + 7, 1, 3, '#d8a040'); p(12, y0 + 7, 1, 3, '#d8a040');
    p(16, y0 - 3, 5, 5, b); p(17, y0 - 3, 3, 1, l); p(19, y0 - 2, 1, 1, '#ff3040'); p(21, y0 - 1, 3, 2, '#3a3a3a'); p(21, y0 - 1, 3, 1, '#6a6a6a');
    if (atk) { p(22, y0 + 1, 2, 1, '#ff3040'); }
  } else if (sp === 'bear') {
    const fur = tint || '#6a4a30', d = shade(fur, -30), l = shade(fur, 30), y0 = 4 + (pose === 'i' && fr ? 1 : 0);
    p(2, y0, 20, 10, fur); p(3, y0 - 1, 16, 2, l); p(2, y0 + 9, 20, 1, d);
    [[3, st], [7, -st], [15, st], [19, -st]].forEach(([x, o], i) => p(x + o * 0.6, y0 + 10, 3, 5, i % 2 ? d : fur));
    const hx = atk ? 21 : 19; p(hx, y0 - 1, 7, 7, fur); p(hx + 5, y0 + 2, 3, 3, l); p(hx + 7, y0 + 2, 1, 1, '#1a1420'); p(hx + 4, y0 + 1, 1, 1, '#1a1420'); p(hx, y0 - 3, 2, 2, fur); p(hx + 4, y0 - 3, 2, 2, fur);
    if (atk) { p(hx + 5, y0 + 5, 3, 1, '#fff'); p(18, y0 + 3, 4, 2, d); }
  } else if (sp === 'boar') {
    const fur = tint || '#5a4030', d = shade(fur, -25), y0 = 4;
    p(2, y0, 14, 7, fur); for (let i = 0; i < 6; i++) p(3 + i * 2, y0 - 2 + (i % 2), 1, 2, d); p(2, y0 + 6, 14, 1, d);
    [[3, st], [6, -st], [11, st], [14, -st]].forEach(([x, o], i) => p(x + o * 0.6, y0 + 7, 2, 3, i % 2 ? d : fur));
    p(15, y0 + 1, 5, 5, fur); p(19, y0 + 3, 2, 3, '#c89080'); p(17, y0 + 2, 1, 1, '#ff4030'); p(18, y0 + 5, 3, 1, '#f0e8d0'); p(20, y0 + 4, 1, 1, '#f0e8d0');
  } else if (sp === 'spider') {
    const b = tint || '#3a2a3a', l = shade(b, 30), y0 = 5;
    for (let i = 0; i < 4; i++) { const o = (pose === 'w' ? ((fr + i) % 2) : 0); p(3 + i * 4, y0 - 4 + o, 1, 4, b); p(2 + i * 4, y0 - 5 + o, 1, 2, b); p(3 + i * 4, y0 + 5 - o, 1, 5, b); p(2 + i * 4, y0 + 9 - o, 1, 2, b); }
    p(1, y0 - 1, 10, 7, b); p(2, y0 - 1, 7, 2, l); p(4, y0 + 1, 3, 3, '#a02a2a'); // abdômen
    p(11, y0, 7, 5, b); p(12, y0, 4, 1, l); p(16, y0 + 1, 1, 1, '#ff3030'); p(14, y0 + 1, 1, 1, '#ff3030'); p(15, y0 + 3, 1, 1, '#ff3030'); p(18, y0 + 3, 2, 1, '#e8e0d0');
  } else if (sp === 'imp') {
    const b = tint || '#c83a2a', d = shade(b, -40), y0 = 3 + (fr % 2);
    const wf = fr % 2 ? -1 : 1; p(0, y0 + 3 + wf, 4, 5, '#5a1a1a'); p(12, y0 + 3 + wf, 4, 5, '#5a1a1a'); // asas
    p(4, y0 + 6, 8, 7, b); p(4, y0 + 12, 8, 1, d); p(5, y0 + 13, 2, 3, d); p(9, y0 + 13, 2, 3, d);
    p(4, y0, 8, 7, b); p(4, y0 - 2, 1, 2, '#e8d8a0'); p(11, y0 - 2, 1, 2, '#e8d8a0'); p(6, y0 + 3, 1, 1, '#ffe040'); p(9, y0 + 3, 1, 1, '#ffe040'); p(6, y0 + 5, 4, 1, '#3a0a0a');
    p(12, y0 + 11, 3, 1, d); p(14, y0 + 10, 1, 1, d); if (atk) { p(12, y0 + 6, 3, 3, '#ffb030'); p(13, y0 + 7, 1, 1, '#fff'); }
  } else if (sp === 'drake') {
    const b = tint || '#b8402a', d = shade(b, -40), l = shade(b, 40), y0 = 8;
    const wf = [0, -2, 0, 1][fr % 4]; p(7, y0 - 7 + wf, 10, 6, '#7a2418'); p(8, y0 - 6 + wf, 8, 1, '#a8382a'); // asa
    p(1, y0 + 3, 7, 3, b); p(0, y0 + 2, 2, 2, d); p(5, y0, 16, 9, b); p(6, y0 + 6, 13, 3, '#e8b070'); p(5, y0 + 8, 16, 1, d); p(6, y0, 14, 1, l);
    [[7, st], [11, -st], [15, st], [18, -st]].forEach(([x, o], i) => p(x + o * 0.6, y0 + 9, 2, 5, i % 2 ? d : b));
    p(20, y0 - 4, 4, 6, b); p(22, y0 - 6, 6, 5, b); p(27, y0 - 4, 2, 2, b); p(25, y0 - 5, 1, 1, '#ffe040'); p(23, y0 - 8, 1, 2, '#e8d8a0'); p(25, y0 - 8, 1, 2, '#e8d8a0');
    if (atk) { p(28, y0 - 3, 2, 3, '#ffb030'); p(29, y0 - 2, 1, 1, '#fff'); }
  }
  return outline(c);
}
// sprite com cache: chave por look + pose
let lookN = 0; const lookIds = new WeakMap();
function lookKey(L) { let k = lookIds.get(L); if (!k) { k = 'L' + (lookN++); lookIds.set(L, k); } return k; }
function sprite(L, dir, pose, fr, flash) {
  const k = lookKey(L) + dir + pose + fr; let o = SPR.get(k);
  if (!o) { o = { n: L.sp && L.sp !== 'h' ? genBeast(L.sp, pose, fr, L.tint) : L.hero ? genHeroHD(L, dir, pose, fr) : genHeroHD(humanToHD(L), dir, pose, fr) }; rimShade(o.n); SPR.set(k, o); }
  if (flash) { if (!o.w) o.w = whiteOf(o.n); return o.w; }
  return o.n;
}
// visuais das espécies especiais baseadas em humanoide
const NPCL = new Map();
function npcLook(kind, k, extra) {
  const ck = kind + '|' + k + '|' + (extra ? JSON.stringify(extra) : ''); let cached = NPCL.get(ck); if (cached) return cached;
  cached = npcLook2(kind, k, extra); NPCL.set(ck, cached); return cached;
}
function npcLook2(kind, k, extra) {
  const E = EK[kind] || {}, K = k === OC ? TIDE : KING[k] || KING[0];
  if (E.sp && E.sp !== 'h') {
    if (E.sp === 'troll') return { skin: E.tint || '#8aa0b0', hair: E.tint ? '#5a5048' : '#d8e0e8', bare: 1, tunic: '#5a4a3a', pants: '#4a3a2e', boots: '#5a6a7a', bulky: 1, wpn: 'club', s: 1.5, eyes: '#ffd040', beard: 1 };
    if (E.sp === 'hollow') return { skin: '#8a8690', hair: '#3a3640', tunic: '#5a5660', trim: '#3a3640', pants: '#3a3640', thin: 1, glow: '#80f0ff', eyes: '#2a2830', wpn: 'club' };
    if (E.sp === 'hknight') return { skin: '#8a8690', hair: '#3a3640', tunic: '#6a6670', trim: '#4a4652', pants: '#3a3640', head: 'great', headc: '#6a6670', glow: '#80f0ff', wpn: 'sword', wcol: '#a0a8b8', shield: 1, shc: '#4a4652', emb: '#80f0ff' };
    if (E.sp === 'ashking') return { skin: '#9a96a0', hair: '#4a4652', tunic: '#3a3640', trim: '#80f0ff', pants: '#2a2830', head: 'ashcrown', glow: '#80f0ff', eyes: '#80f0ff', cape: 1, capec: '#2a2830', wpn: 'sword', wcol: '#80f0ff', s: 1.5, bulky: 1 };
    return { sp: E.sp };
  }
  const L = Object.assign({ skin: SKINS[(kind.length * 3 + k) % 5], hair: HAIRS[(kind.length + k) % 6], tunic: K.color, trim: K.dark, pants: '#4a3a2e', headc: shade(K.dark, -10), shc: K.dark, emb: K.color, wcol: '#d6dce6' }, E.look || {}, extra || {});
  if (L.head === 'iron' || L.head === 'great') L.headc = '#9aa4b0';
  if (E.look && E.look.tunic) L.tunic = E.look.tunic;
  if (E.big) L.s = 1.5;
  if (E.king !== undefined && E.king < OC && KING[E.king]) { const KK = KING[E.king]; L.tunic = KK.color; L.trim = KK.dark; L.capec = KK.dark; L.shc = KK.dark; L.emb = KK.color; L.beard = E.king % 2 === 0 && !L.hair; }
  if (kind === 'campeao') { L.capec = '#3a1a3a'; L.shc = '#5a2a5a'; }
  return L;
}

// ---------------- estandartes ----------------
function sigilTo(g, k, x, y, s, col) { g.fillStyle = col; SIGIL[k].forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '1') g.fillRect(x + i * s, y + j * s, s, s); }); }
const BANC = {};
function bannerCanvas(k, s) {
  const key = k + '_' + s; if (BANC[key]) return BANC[key];
  const K = OWNC(k), [c, g] = mkCv(11 * s, 14 * s);
  g.fillStyle = OUT; g.fillRect(0, 0, 11 * s, 12 * s); g.fillRect(s, 12 * s, 9 * s, s); g.fillRect(3 * s, 13 * s, 5 * s, s);
  g.fillStyle = K.dark; g.fillRect(s, s, 9 * s, 10 * s); g.fillRect(2 * s, 11 * s, 7 * s, s); g.fillRect(4 * s, 12 * s, 3 * s, s);
  g.fillStyle = K.color; g.fillRect(s, s, 9 * s, s);
  sigilTo(g, k, 2 * s, 3 * s, s, K.color); BANC[key] = c; return c;
}

// ---------------- tiles ----------------
// ids
const T = { DEEP: 0, WATER: 1, SAND: 2, GRASS: 3, FGRASS: 4, SNOW: 5, ASH: 6, DIRT: 7, COBBLE: 8, LAVA: 9, ICE: 10, ROCK: 11, BRIDGE: 12, WOOD: 13, STONE: 14, WALL: 15, CAVE: 16, CWALL: 17, CARPET: 18, WASTE: 19, FARM: 20, DGRASS: 21 };
const SOLIDT = new Uint8Array(32); [T.DEEP, T.ROCK, T.WALL, T.CWALL].forEach(i => SOLIDT[i] = 1);
const TILEPAL = {
  [T.DEEP]: ['#2a4a8a', '#24427e', '#30549a'], [T.WATER]: ['#3a6ab0', '#3464a8', '#4878bc'], [T.SAND]: ['#e0cc90', '#d6c084', '#ead8a0'],
  [T.GRASS]: ['#6cae48', '#64a442', '#78ba52'], [T.FGRASS]: ['#4a8a3a', '#447e34', '#549640'], [T.SNOW]: ['#e4ecf2', '#d4e0ea', '#f2f6fa'],
  [T.ASH]: ['#5a4a48', '#524240', '#665452'], [T.DIRT]: ['#a88a5a', '#9c7e50', '#b49664'], [T.COBBLE]: ['#8a8a90', '#7c7c84', '#9898a0'],
  [T.LAVA]: ['#e85020', '#d84018', '#ffa030'], [T.ICE]: ['#a8d0ea', '#9cc6e2', '#c0e0f4'], [T.ROCK]: ['#6a6070', '#5c5262', '#7a7080'],
  [T.BRIDGE]: ['#8a6a42', '#7a5c38', '#9a7a4e'], [T.WOOD]: ['#8a6440', '#7c5838', '#9a7048'], [T.STONE]: ['#6a6670', '#605c66', '#76727c'],
  [T.WALL]: ['#7a7480', '#6a6470', '#8a8490'], [T.CAVE]: ['#4a3e3a', '#423834', '#544640'], [T.CWALL]: ['#2e2628', '#28201f', '#3a3032'],
  [T.CARPET]: ['#8a2a2a', '#7a2424', '#9a3434'], [T.WASTE]: ['#6a6670', '#605c66', '#77737d'], [T.FARM]: ['#8a6a3a', '#7c5e32', '#c8b040'], [T.DGRASS]: ['#a8a050', '#9c9448', '#b4ac5c'],
};
const ATLAS_V = 4, ATLAS_F = 4; // variantes, quadros (animados)
let atlas = null;
function buildAtlas() {
  const [c, g] = mkCv(TS * ATLAS_V * ATLAS_F, TS * 32); const R = seeded(1234);
  for (const id in TILEPAL) for (let v = 0; v < ATLAS_V; v++) for (let f = 0; f < ATLAS_F; f++) {
    const x0 = (v * ATLAS_F + f) * TS, y0 = id * TS, P = TILEPAL[id];
    g.fillStyle = P[0]; g.fillRect(x0, y0, TS, TS);
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x0 + (x & 15), y0 + (y & 15), 1, 1); };
    const n = +id; const r = seeded(n * 100 + v * 7 + 1);
    if (n === T.DEEP || n === T.WATER) { for (let i = 0; i < 6; i++) { const yy = Math.floor(r() * 16), xx = Math.floor(r() * 16); for (let k = 0; k < 4; k++) px(xx + k + f * 2, yy + (k === 0 || k === 3 ? 1 : 0), P[2]); } for (let i = 0; i < 10; i++) px(r() * 16, r() * 16, P[1]); }
    else if (n === T.LAVA) { for (let i = 0; i < 18; i++) { const xx = r() * 16, yy = r() * 16; px(xx, yy + f, P[2]); px(xx + 1, yy + f, '#ffd060'); } for (let i = 0; i < 10; i++) px(r() * 16, r() * 16, P[1]); }
    else if (n === T.GRASS || n === T.FGRASS || n === T.DGRASS) { for (let i = 0; i < 14; i++) { const xx = r() * 16, yy = r() * 16; px(xx, yy, P[1]); } for (let i = 0; i < 6; i++) { const xx = Math.floor(r() * 15), yy = Math.floor(r() * 14) + 1; px(xx, yy, P[2]); px(xx, yy - 1, P[2]); px(xx + 1, yy - 1, P[2]); } if (v === 3 && n === T.GRASS) { const xx = 4 + Math.floor(r() * 8), yy = 4 + Math.floor(r() * 8), fc = pick2(r, ['#f0e060', '#f080a0', '#ffffff', '#a0a0ff']); px(xx, yy, fc); px(xx + 1, yy, fc); px(xx, yy + 1, fc); px(xx + 1, yy + 1, '#c08020'); } }
    else if (n === T.SAND || n === T.SNOW || n === T.ASH || n === T.WASTE) { for (let i = 0; i < 16; i++) px(r() * 16, r() * 16, r() < 0.5 ? P[1] : P[2]); if (n === T.ASH && v === 2) { px(5, 9, '#ff7030'); px(6, 9, '#ffa040'); } if (n === T.WASTE) for (let i = 0; i < 2; i++) { const xx = r() * 13, yy = r() * 15; for (let k = 0; k < 3; k++) px(xx + k, yy + (k % 2), '#4a4652'); } }
    else if (n === T.DIRT) { for (let i = 0; i < 20; i++) px(r() * 16, r() * 16, r() < 0.5 ? P[1] : P[2]); for (let i = 0; i < 3; i++) px(r() * 16, r() * 16, '#7a6040'); }
    else if (n === T.COBBLE || n === T.STONE) { for (let y = 0; y < 16; y += 4) { const o = (y / 4) % 2 ? 2 : 0; for (let x = 0; x < 16; x += 4) { g.fillStyle = shade(P[0], (r() - 0.5) * 18); g.fillRect(x0 + ((x + o) & 15), y0 + y, 3, 3); } g.fillStyle = P[1]; g.fillRect(x0, y0 + y + 3, 16, 1); } }
    else if (n === T.WOOD || n === T.BRIDGE) { for (let y = 0; y < 16; y += 4) { g.fillStyle = shade(P[0], (r() - 0.5) * 16); g.fillRect(x0, y0 + y, 16, 3); g.fillStyle = shade(P[0], -30); g.fillRect(x0, y0 + y + 3, 16, 1); px(Math.floor(r() * 16), y + 1, shade(P[0], -25)); } if (n === T.BRIDGE) { g.fillStyle = '#5a4028'; g.fillRect(x0, y0, 2, 16); g.fillRect(x0 + 14, y0, 2, 16); } }
    else if (n === T.ICE) { for (let i = 0; i < 3; i++) { const xx = r() * 12, yy = r() * 12; for (let k = 0; k < 4; k++) px(xx + k, yy + k, '#e8f6ff'); } }
    else if (n === T.ROCK || n === T.WALL || n === T.CWALL) {
      // topo do bloco; a face frontal é desenhada no render quando o tile de baixo não é sólido
      for (let i = 0; i < 14; i++) px(r() * 16, r() * 16, r() < 0.5 ? P[1] : P[2]);
      if (n === T.WALL) { g.fillStyle = P[2]; g.fillRect(x0, y0, 16, 1); }
      if (n === T.ROCK) { g.fillStyle = shade(P[0], 20); g.fillRect(x0 + 2, y0 + 2, 5, 3); g.fillRect(x0 + 9, y0 + 8, 4, 3); }
    }
    else if (n === T.CAVE) { for (let i = 0; i < 18; i++) px(r() * 16, r() * 16, r() < 0.5 ? P[1] : P[2]); if (v === 1) { px(6, 7, '#8a7a70'); px(7, 7, '#8a7a70'); } }
    else if (n === T.CARPET) { g.fillStyle = '#c8a040'; g.fillRect(x0, y0, 1, 16); g.fillRect(x0 + 15, y0, 1, 16); for (let i = 0; i < 8; i++) px(r() * 14 + 1, r() * 16, P[1]); }
    else if (n === T.FARM) { for (let x = 1; x < 16; x += 4) { g.fillStyle = '#6a4a2a'; g.fillRect(x0 + x, y0, 2, 16); for (let y = 1; y < 16; y += 3) { g.fillStyle = v % 2 ? '#c8b040' : '#78a840'; g.fillRect(x0 + x, y0 + y, 2, 2); g.fillStyle = shade(v % 2 ? '#c8b040' : '#78a840', 30); g.fillRect(x0 + x, y0 + y, 1, 1); } } }
  }
  enrichAtlas(g);
  for (const id in TILE16) { const P = TILE16[id]; TILEPAL[id] = [P[2], P[1], P[3]]; }
  TILEPAL[T.WATER] = ['#3474b2', '#28609e', '#4a8ccc']; TILEPAL[T.DEEP] = ['#22488a', '#1a3a78', '#2c5aa0'];
  atlas = c;
}
function pick2(r, a) { return a[Math.floor(r() * a.length)]; }
// face frontal de paredes (3/4)
const FACE = { [T.ROCK]: ['#4a4252', '#3a3442'], [T.WALL]: ['#5a5460', '#4a4450'], [T.CWALL]: ['#1e181a', '#161012'] };
const FACE_H = 7;
function drawFace(g, id, x, y) {
  const f = FACE[id]; if (!f) return; g.fillStyle = f[0]; g.fillRect(x, y, TS, FACE_H); g.fillStyle = f[1];
  if (id === T.WALL) { for (let i = 0; i < FACE_H; i += 3) g.fillRect(x, y + i + 2, TS, 1); g.fillRect(x + ((y >> 4) % 2 ? 3 : 9), y, 1, FACE_H); }
  else { g.fillRect(x, y + FACE_H - 2, TS, 2); g.fillRect(x + 3, y + 1, 1, 3); g.fillRect(x + 11, y + 2, 1, 3); }
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + FACE_H, TS, 2);
}

// ---------------- objetos do cenário ----------------
const OBJC = {};
function objSprite(type, v) {
  const key = type + (v || 0); if (OBJC[key]) return OBJC[key];
  const g16 = gen16(type, v); if (g16) { OBJC[key] = g16; return g16; }
  let c, g, p; const r = seeded(type.length * 31 + (v || 0) * 7 + 3);
  const mk = (w, h) => { [c, g] = mkCv(w + 2, h + 2); p = painter(g, 1, 1, 1); };
  switch (type) {
    case 'pine': case 'snowpine': { mk(16, 28); const L = type === 'snowpine'; p(7, 22, 2, 6, '#5a3a22'); const cols = ['#2a6a3a', '#3a7a44', '#4a8a50'];
      for (let i = 0; i < 4; i++) { const y = 2 + i * 5, w = 4 + i * 3; p(8 - w / 2, y, w, 7, cols[0]); p(8 - w / 2, y, w / 2, 6, cols[1]); p(8 - w / 2 + 1, y, 2, 2, cols[2]); if (L) { p(8 - w / 2, y, w, 2, '#f0f6fa'); p(8 - w / 2, y + 5, 2, 1, '#e0eaf2'); } } p(7, 0, 2, 3, L ? '#f0f6fa' : cols[1]); break; }
    case 'oak': { mk(20, 26); p(8, 16, 4, 10, '#6a4428'); p(8, 16, 1, 10, '#82583a'); p(6, 24, 8, 2, '#5a3a22'); const cc = v % 2 ? ['#3a7a34', '#4a9040', '#62a84c'] : ['#2e6a30', '#3e823c', '#58a048'];
      p(1, 5, 18, 12, cc[0]); p(3, 1, 14, 8, cc[0]); p(2, 4, 10, 8, cc[1]); p(4, 2, 7, 4, cc[2]); p(14, 9, 4, 4, cc[1]); for (let i = 0; i < 8; i++) p(2 + r() * 15, 3 + r() * 12, 1, 1, cc[2]); if (v === 2) { p(5, 8, 1, 1, '#e83a3a'); p(13, 6, 1, 1, '#e83a3a'); p(9, 12, 1, 1, '#e83a3a'); } break; }
    case 'bigtree': { mk(28, 36); p(11, 22, 6, 14, '#5a3a22'); p(11, 22, 2, 14, '#6e4a2e'); p(8, 33, 12, 3, '#4a2e1a'); const cc = ['#245a28', '#327034', '#468a40'];
      p(1, 6, 26, 18, cc[0]); p(4, 1, 20, 10, cc[0]); p(3, 4, 15, 12, cc[1]); p(6, 2, 9, 5, cc[2]); p(19, 12, 6, 6, cc[1]); for (let i = 0; i < 12; i++) p(2 + r() * 23, 3 + r() * 18, 1, 1, cc[2]); break; }
    case 'dead': { mk(16, 24); p(7, 8, 2, 16, '#3a2a28'); p(4, 4, 1, 8, '#3a2a28'); p(4, 11, 4, 1, '#3a2a28'); p(11, 2, 1, 9, '#3a2a28'); p(9, 10, 3, 1, '#3a2a28'); p(2, 3, 2, 1, '#3a2a28'); p(12, 1, 2, 1, '#3a2a28'); p(7, 8, 1, 16, '#4a3a36'); break; }
    case 'palm': { mk(20, 28); for (let i = 0; i < 8; i++) p(9 + Math.round(Math.sin(i * 0.4) * 2), 10 + i * 2, 3, 2, i % 2 ? '#8a6a3a' : '#a07a44'); const fc = '#3a9a3a';
      p(2, 6, 8, 2, fc); p(0, 8, 3, 2, fc); p(11, 6, 8, 2, fc); p(17, 8, 3, 2, fc); p(5, 2, 4, 5, fc); p(11, 2, 4, 5, fc); p(8, 4, 5, 4, '#2a7a2a'); p(9, 8, 2, 2, '#6a4a2a'); p(11, 8, 2, 2, '#6a4a2a'); break; }
    case 'bush': { mk(12, 9); const cc = v % 2 ? '#3a8a3a' : '#4a7a30'; p(0, 2, 12, 7, cc); p(2, 0, 8, 4, cc); p(1, 2, 5, 3, shade(cc, 25)); if (v === 2) { p(3, 4, 1, 1, '#ff5060'); p(8, 3, 1, 1, '#ff5060'); } break; }
    case 'rock': { mk(12, 9); const cc = v === 1 ? '#8a8a96' : '#7a7480'; p(0, 3, 12, 6, cc); p(2, 0, 8, 5, cc); p(2, 1, 4, 3, shade(cc, 30)); p(0, 8, 12, 1, shade(cc, -30)); if (v === 2) { p(2, 0, 8, 2, '#f0f6fa'); } break; }
    case 'crystal': { mk(10, 14); p(3, 2, 4, 12, '#5ac8f0'); p(0, 6, 3, 8, '#3aa0d0'); p(7, 5, 3, 9, '#3aa0d0'); p(4, 0, 2, 3, '#a8eaff'); p(4, 3, 1, 8, '#e0faff'); break; }
    case 'house': { const roof = ['#a04a3a', '#8a5a3a', '#5a6a8a', '#7a3a4a', '#6a7a4a'][v % 5]; mk(26, 24); p(2, 11, 22, 13, '#d8c8a8'); p(2, 11, 22, 1, '#b8a888'); p(21, 11, 3, 13, '#b8a888'); p(4, 13, 1, 11, '#8a6a48'); p(12, 13, 1, 11, '#8a6a48');
      p(10, 17, 5, 7, '#5a3a22'); p(14, 20, 1, 1, '#e8c040'); p(17, 15, 4, 4, '#3a4a6a'); p(18, 16, 2, 2, '#ffe080'); p(5, 15, 4, 4, '#3a4a6a'); p(6, 16, 2, 2, '#ffe080');
      for (let i = 0; i < 6; i++) p(1 + i * 2, 11 - i * 2, 24 - i * 4, 2, i % 2 ? roof : shade(roof, -20)); p(18, 1, 3, 6, '#6a5a5a'); break; }
    case 'tent': { mk(20, 15); const cc = v === 1 ? '#a08a5a' : '#8a3a2a'; p(10, 0, 1, 2, '#5a3a22'); for (let i = 0; i < 7; i++) p(10 - i * 1.4, 2 + i * 2, i * 2.8 + 1, 2, i % 2 ? cc : shade(cc, 20)); p(0, 14, 20, 1, shade(cc, -30)); p(8, 8, 4, 7, '#2a1a10'); break; }
    case 'torch': { mk(5, 14); p(2, 4, 1, 10, '#5a3a22'); p(1, 1, 3, 3, '#ffb030'); p(2, 0, 1, 2, '#fff0a0'); break; }
    case 'campfire': { mk(12, 8); p(1, 6, 10, 2, '#5a3a22'); p(3, 5, 6, 1, '#3a2a1a'); p(3, 1, 6, 5, '#ff7a20'); p(4, 0, 4, 4, '#ffb030'); p(5, 1, 2, 3, '#fff0a0'); break; }
    case 'banner': { mk(9, 22); p(1, 0, 1, 22, '#5a3a22'); const b = bannerCanvas(v, 1); g.drawImage(b, 3, 1); break; }
    case 'pillar': { mk(10, 22); p(1, 0, 8, 3, '#b8b0a8'); p(2, 3, 6, 16, '#a8a098'); p(2, 3, 2, 16, '#c8c0b8'); p(1, 19, 8, 3, '#8a827a'); if (v === 1) { p(1, 0, 8, 6, 'rgba(0,0,0,0)'); g.clearRect(1, 1, 10, 7); p(2, 5, 3, 2, '#a8a098'); p(6, 6, 2, 1, '#a8a098'); } break; }
    case 'ruin': { mk(20, 18); p(0, 6, 6, 12, '#8a8290'); p(0, 6, 6, 2, '#a8a0ac'); p(14, 2, 6, 16, '#8a8290'); p(14, 2, 6, 2, '#a8a0ac'); p(6, 12, 8, 6, '#7a7280'); p(3, 10, 2, 2, '#4a7a3a'); p(15, 6, 2, 3, '#4a7a3a'); break; }
    case 'statue': { mk(12, 24); p(1, 18, 10, 6, '#7a7480'); p(1, 18, 10, 1, '#9a94a0'); p(4, 6, 4, 12, '#a8a2ac'); p(4, 1, 4, 5, '#a8a2ac'); p(2, 8, 2, 6, '#a8a2ac'); p(8, 4, 1, 12, '#c8c2cc'); p(7, 1, 3, 2, '#c8c2cc'); break; }
    case 'chest': case 'chestopen': { mk(12, 10); const op = type === 'chestopen', gold = v === 1; const cc = gold ? '#c89030' : '#8a5a2a'; p(0, 4, 12, 6, cc); p(0, 4, 12, 1, shade(cc, 30)); p(0, 9, 12, 1, shade(cc, -40)); p(5, 5, 2, 2, '#e8d060');
      if (op) { p(0, 0, 12, 3, shade(cc, -25)); p(1, 3, 10, 2, '#1a1010'); p(3, 3, 6, 1, '#ffe060'); } else { p(0, 1, 12, 4, cc); p(0, 1, 12, 1, shade(cc, 40)); p(0, 4, 12, 1, '#5a3a1a'); } p(0, 1, 1, 9, '#e8d060'); p(11, 1, 1, 9, '#e8d060'); break; }
    case 'shrine': { mk(14, 22); p(1, 18, 12, 4, '#7a7480'); p(3, 6, 8, 12, '#8a8494'); p(3, 6, 2, 12, '#a8a2b0'); p(5, 0, 4, 6, '#8a8494'); p(6, 9, 2, 5, v ? '#5a5660' : '#80f0ff'); p(6, 2, 2, 2, v ? '#5a5660' : '#ffe080'); break; }
    case 'cave': { mk(28, 20); p(0, 6, 28, 14, '#5a5262'); p(2, 2, 24, 8, '#6a6272'); p(4, 0, 20, 4, '#7a7282'); p(8, 8, 12, 12, '#120c10'); p(9, 7, 10, 2, '#120c10'); p(6, 18, 16, 2, '#3a3242'); p(3, 4, 3, 2, '#8a8292'); p(20, 3, 4, 2, '#8a8292'); break; }
    case 'crate': { mk(12, 12); p(0, 0, 12, 12, '#9a7448'); p(0, 0, 12, 1, '#b48c5c'); p(0, 11, 12, 1, '#6a4a2a'); p(1, 1, 1, 10, '#6a4a2a'); p(10, 1, 1, 10, '#6a4a2a'); for (let i = 0; i < 9; i++) p(2 + i, 2 + i, 1, 1, '#6a4a2a'); break; }
    case 'barrel': { mk(10, 13); p(0, 1, 10, 11, '#8a5a32'); p(1, 0, 8, 13, '#8a5a32'); p(0, 3, 10, 1, '#5a5a62'); p(0, 9, 10, 1, '#5a5a62'); p(2, 1, 2, 11, '#a8784a'); break; }
    case 'throne': { mk(22, 30); p(2, 0, 18, 22, '#5a4652'); p(4, 2, 14, 18, '#8a2a2a'); p(4, 2, 14, 2, '#a83a3a'); for (let i = 0; i < 5; i++) p(1 + i * 5, 0, 2, 4, '#c8a040'); p(0, 18, 22, 6, '#6a5662'); p(0, 18, 22, 1, '#8a7682'); p(0, 24, 4, 6, '#4a3642'); p(18, 24, 4, 6, '#4a3642'); p(9, 6, 4, 4, '#e8c040'); break; }
    case 'tomb': { mk(10, 12); p(1, 2, 8, 10, '#8a8494'); p(2, 0, 6, 3, '#8a8494'); p(2, 1, 2, 9, '#a8a2b0'); p(4, 4, 2, 5, '#5a5660'); p(3, 5, 4, 1, '#5a5660'); break; }
    case 'bones': { mk(12, 6); p(0, 3, 6, 1, '#e8e0d0'); p(0, 2, 1, 3, '#e8e0d0'); p(5, 2, 1, 3, '#e8e0d0'); p(7, 1, 4, 4, '#e8e0d0'); p(8, 2, 1, 1, '#2a2020'); p(10, 2, 1, 1, '#2a2020'); break; }
    case 'web': { mk(16, 16); g.strokeStyle = 'rgba(230,230,240,.7)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(9 - Math.cos(a) * 8, 9 - Math.sin(a) * 8); g.lineTo(9 + Math.cos(a) * 8, 9 + Math.sin(a) * 8); g.stroke(); } for (let rr = 2; rr < 8; rr += 2.5) { g.beginPath(); g.arc(9, 9, rr, 0, TAU); g.stroke(); } OBJC[key] = c; return c; }
    case 'flag': { mk(10, 26); p(1, 0, 1, 26, '#4a3a2a'); p(2, 1, 8, 6, OWNC(v).color); p(2, 6, 8, 1, OWNC(v).dark); break; }
    case 'well': { mk(14, 16); p(1, 8, 12, 8, '#8a8290'); p(1, 8, 12, 2, '#a8a0ac'); p(3, 10, 8, 2, '#24427e'); p(1, 0, 1, 8, '#6a4428'); p(12, 0, 1, 8, '#6a4428'); p(0, 0, 14, 2, '#8a3a2a'); break; }
    case 'sign': { mk(10, 12); p(4, 5, 2, 7, '#6a4428'); p(0, 0, 10, 6, '#9a7448'); p(1, 2, 8, 1, '#5a3a22'); p(1, 4, 6, 1, '#5a3a22'); break; }
    case 'trap': { mk(12, 6); p(0, 3, 12, 3, '#6a6a72'); for (let i = 0; i < 6; i++) p(i * 2, 0 + (i % 2), 1, 3, '#9a9aa2'); break; }
    case 'gate': { mk(18, 22); p(0, 0, 18, 22, '#4a4450'); p(2, 2, 14, 20, '#3a2a1a'); for (let i = 0; i < 4; i++) p(3 + i * 4, 2, 1, 20, '#6a6a72'); p(2, 8, 14, 1, '#6a6a72'); p(2, 15, 14, 1, '#6a6a72'); break; }
    case 'portal': { mk(24, 30); p(0, 4, 4, 26, '#3a3640'); p(20, 4, 4, 26, '#3a3640'); p(0, 0, 24, 5, '#4a4652'); p(4, 5, 16, 25, '#1a1a24'); for (let i = 0; i < 10; i++) p(5 + r() * 14, 6 + r() * 22, 1, 2, '#80f0ff'); break; }
    default: mk(8, 8); p(0, 0, 8, 8, '#f0f');
  }
  OBJC[key] = rimShade(outline(c), 20, 24); return OBJC[key];
}

// castelos no mundo
const CASC = {};
function castleSprite(cap, k, ruined) {
  const key = cap + '_' + k + '_' + (ruined ? 1 : 0); if (CASC[key]) return CASC[key];
  const K = OWNC(k), w = cap ? 76 : 56, h = cap ? 66 : 50, [c, g] = mkCv(w + 2, h + 22), p = painter(g, 1, 1, 21);
  const st = k === OC ? '#6a6670' : k === 5 ? '#4a4050' : k === 6 ? '#9a8a78' : '#b8b0a8', sd = shade(st, -35), sl = shade(st, 25), roof = K.dark;
  const wallY = cap ? 26 : 20, wallH = h - wallY;
  // muralha frontal
  p(4, wallY, w - 8, wallH, st); p(4, wallY, w - 8, 2, sl); for (let x = 4; x < w - 4; x += 4) p(x, wallY - 3, 2, 3, st);
  for (let y = wallY + 4; y < h; y += 4) p(4, y, w - 8, 1, sd); for (let i = 0; i < 9; i++) p(6 + ((i * 13) % (w - 14)), wallY + 3 + ((i * 7) % (wallH - 5)), 3, 1, sl);
  // torres laterais
  const tower = (x, y, tw, th) => { p(x, y, tw, th, st); p(x, y, 2, th, sl); p(x + tw - 2, y, 2, th, sd); for (let i = 0; i < tw; i += 3) p(x + i, y - 3, 2, 3, st); p(x - 1, y - 1, tw + 2, 1, sd); p(x + tw / 2 - 1, y + 6, 2, 4, '#1a1420'); };
  tower(0, wallY - 8, 12, wallH + 8); tower(w - 12, wallY - 8, 12, wallH + 8);
  // torre de menagem
  const kx = w / 2 - (cap ? 13 : 9), kw = cap ? 26 : 18, ky = cap ? 6 : 6;
  p(kx, ky, kw, wallY - ky + 2, st); p(kx, ky, 2, wallY - ky, sl); p(kx + kw - 3, ky, 3, wallY - ky, sd); for (let i = 0; i < kw; i += 3) p(kx + i, ky - 3, 2, 3, st);
  p(kx + 4, ky + 6, 3, 5, '#1a1420'); p(kx + kw - 7, ky + 6, 3, 5, '#1a1420'); if (!ruined) { p(kx + 5, ky + 8, 1, 2, '#ffd060'); p(kx + kw - 6, ky + 8, 1, 2, '#ffd060'); }
  if (cap) { p(w / 2 - 6, 0, 12, 7, roof); p(w / 2 - 4, -4, 8, 4, roof); p(w / 2 - 1, -8, 2, 4, '#4a3a2a'); }
  // portão
  const gx = w / 2 - 6; p(gx - 2, h - 16, 16, 16, sd); p(gx, h - 14, 12, 14, '#2a1a10'); p(gx + 2, h - 18, 8, 4, sd); for (let i = 0; i < 3; i++) p(gx + 2 + i * 4, h - 14, 1, 14, '#5a5a62'); p(gx, h - 9, 12, 1, '#5a5a62');
  // estandartes nas torres
  const b = bannerCanvas(k, 1); if (!ruined) { g.drawImage(b, 1 + 1, wallY - 4 + 20); g.drawImage(b, w - 12 + 1, wallY - 4 + 20); }
  if (cap && !ruined) { p(w / 2, -16, 1, 9, '#4a3a2a'); p(w / 2 + 1, -16, 8, 5, K.color); p(w / 2 + 1, -12, 8, 1, K.dark); }
  if (ruined) { g.clearRect(kx + kw - 8, ky + 16, 10, 10); for (let i = 0; i < 12; i++) p(4 + (i * 17) % (w - 8), wallY + (i * 11) % wallH, 2, 2, '#3a3640'); }
  if (k === 5 && !ruined) { // pagode do clã do corvo: telhados curvos em camadas
    const R1 = '#a02838', R2 = '#d04050', RD = '#5a1420', tiers = cap ? 3 : 2, cx2 = w / 2;
    for (let t = 0; t < tiers; t++) { const ww = (cap ? 36 : 28) - t * 9, yy = ky + 2 - t * 8 - (cap ? 2 : 0); p(cx2 - ww / 2, yy, ww, 3, R1); p(cx2 - ww / 2, yy, ww, 1, R2); p(cx2 - ww / 2 - 2, yy - 1, 3, 2, R1); p(cx2 + ww / 2 - 1, yy - 1, 3, 2, R1); p(cx2 - ww / 2 - 3, yy - 2, 2, 1, R2); p(cx2 + ww / 2 + 1, yy - 2, 2, 1, R2); p(cx2 - ww / 2, yy + 3, ww, 1, RD); if (t < tiers - 1) { p(cx2 - ww / 2 + 4, yy - 5, ww - 8, 5, st); p(cx2 - 2, yy - 4, 4, 3, '#ffb050'); } }
    p(cx2, ky + 2 - tiers * 8 - 4, 1, 6, '#c8a040'); for (let i = 0; i < 4; i++) p(10 + i * ((w - 22) / 3), wallY - 1, 2, 2, '#ff8040'); }
  if (k === OC) for (let i = 0; i < 10; i++) p(3 + (i * 23) % (w - 6), wallY - 6 + (i * 7) % (wallH + 4), 1, 2, '#80f0ff');
  CASC[key] = outline(c); return CASC[key];
}
// fallback para sprite de humanoide grande na UI
function portrait(L, sz) { const [c, g] = mkCv(sz, sz); const s = sprite(L, 0, 'i', 0); g.drawImage(s, Math.round((sz - s.width) / 2), Math.round((sz - s.height) / 2)); return c; }
