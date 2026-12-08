// PROTOTYPE - NOT FOR PRODUCTION
// ---------- ponte entre o jogo e a arte vetorial: visuais, feras, objetos e castelos ----------
const rgba = (hex, a) => { if (typeof hex !== 'string' || hex[0] !== '#') hex = '#8a8a94'; const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const mixHex = (a, b, t) => typeof a === 'string' && a[0] === '#' ? mix(a, b, t) : b;
const vr = (a, b) => a + Math.random() * (b - a);
const easeOut = t => 1 - (1 - t) * (1 - t);
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d')]; }
const ENT_K = 0.55;   // unidades da arte -> unidades do mundo (personagens)
const PROP_K = 0.5;   // unidades da arte -> unidades do mundo (cenário)
const resBucket = r => Math.max(0.5, Math.round(r * 4) / 4);

// ---------- dimensões dos objetos novos (w, h, âncora x, âncora y) ----------
const PROP_DIM = {
  house: [150, 140, 75, 128], well: [80, 90, 40, 82], statue: [70, 150, 35, 142], shrine: [80, 140, 40, 132], cave: [170, 120, 85, 108], throne: [110, 150, 55, 140],
  gate: [110, 130, 55, 120], portal: [130, 160, 65, 150], ruin: [150, 120, 75, 110], kbanner: [60, 150, 12, 142], flag: [60, 150, 12, 142], campfire: [80, 80, 40, 66],
  torch: [40, 100, 20, 92], chest: [70, 60, 35, 52], chestopen: [70, 70, 35, 62], crate: [60, 70, 30, 62], barrel: [56, 70, 28, 62], tomb: [56, 70, 28, 62], bones: [70, 36, 35, 28],
  web: [90, 90, 45, 80], sign: [56, 70, 28, 62], trap: [64, 34, 32, 24], grass: [50, 40, 25, 34], flowers: [56, 44, 28, 36], fern: [64, 54, 32, 46], log: [100, 44, 50, 34], stump: [56, 44, 28, 36],
};
function sigilV(c, k, x, y, s, col) { const G0 = SIGIL[k]; if (!G0) return; c.fillStyle = col; G0.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '1') { c.beginPath(); rrect(c, x + i * s, y + j * s, s * 0.92, s * 0.92, s * 0.3); c.fill(); } }); }
function bannerCloth(c, k, x, y, w, h, t) {
  const K = OWNC(k), wv = Math.sin((t || 0) * 3) * 2;
  cel(c, c => { c.moveTo(x, y); c.lineTo(x + w, y + wv * 0.3); c.lineTo(x + w, y + h + wv); c.lineTo(x + w / 2, y + h - 8 + wv); c.lineTo(x, y + h); c.closePath(); }, K.dark, { x0: x + w * 0.6, lw: 2 });
  c.fillStyle = VF(K.color); c.fillRect(x + 1, y + 1, w - 2, 4);
  sigilV(c, k, x + w / 2 - 3.5 * (w / 10), y + 9, w / 10, K.color);
}
function propExtra(kind, c, v, R, blob) {
  const sh = (rx, ry) => { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); ell(c, 0, 0, rx, ry); c.fill(); };
  switch (kind) {
    case 'house': { const roof = ['#b8503a', '#8a5a3a', '#4a6a9a', '#8a3a4a', '#6a7a4a'][v % 5]; sh(66, 14);
      cel(c, c => c.rect(-56, -62, 112, 62), '#e8dcc0', { x0: 30, hi: c => c.rect(-56, -62, 112, 6) });
      c.strokeStyle = VOUT; c.lineWidth = 2; for (const x of [-40, 40]) { c.beginPath(); c.moveTo(x, -62); c.lineTo(x, 0); c.stroke(); }
      cel(c, c => { c.moveTo(-12, 0); c.lineTo(-12, -30); c.quadraticCurveTo(0, -40, 12, -30); c.lineTo(12, 0); c.closePath(); }, '#6a4428', { x0: 4 });
      c.fillStyle = '#f0c040'; c.beginPath(); c.arc(7, -15, 1.8, 0, TAU); c.fill();
      for (const x of [-34, 34]) { cel(c, c => rrect(c, x - 10, -46, 20, 18, 2), '#3a4a6a', { flat: true }); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, -37, 16, '#ffd070', 0.35); c.restore(); c.strokeStyle = VOUT; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, -46); c.lineTo(x, -28); c.moveTo(x - 10, -37); c.lineTo(x + 10, -37); c.stroke(); }
      cel(c, c => { c.moveTo(-70, -58); c.lineTo(0, -118); c.lineTo(70, -58); c.lineTo(60, -54); c.lineTo(0, -106); c.lineTo(-60, -54); c.closePath(); }, shadeH(roof, -20), { flat: true });
      cel(c, c => { c.moveTo(-64, -60); c.lineTo(0, -114); c.lineTo(64, -60); c.closePath(); }, roof, { x0: 0, hi: c => { c.moveTo(-56, -62); c.lineTo(-4, -106); c.lineTo(-10, -96); c.closePath(); } });
      c.strokeStyle = rgba(VOUT, 0.25); c.lineWidth = 1.5; for (let i = 1; i < 5; i++) { const y = -60 - i * 10.5; c.beginPath(); c.moveTo(-64 + i * 12, y); c.lineTo(64 - i * 12, y); c.stroke(); }
      cel(c, c => c.rect(30, -112, 12, 28), '#7a6a6a', { x0: 36 }); break; }
    case 'well': sh(36, 9); cel(c, c => { c.moveTo(-30, -26); c.lineTo(30, -26); c.lineTo(30, 0); c.lineTo(-30, 0); c.closePath(); }, '#9a92a0', { x0: 10, hi: c => c.rect(-30, -26, 60, 5) });
      cel(c, c => ell(c, 0, -26, 28, 7), '#2a4a7e', { flat: true }); for (const x of [-28, 26]) cel(c, c => c.rect(x, -70, 4, 46), '#6a4428', { flat: true });
      cel(c, c => { c.moveTo(-36, -66); c.lineTo(0, -82); c.lineTo(36, -66); c.closePath(); }, '#9a3a2a', { x0: 0 }); c.strokeStyle = VOUT; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -66); c.lineTo(0, -40); c.stroke(); cel(c, c => rrect(c, -5, -42, 10, 9, 2), '#7a5232', { flat: true }); break;
    case 'statue': sh(30, 8); cel(c, c => rrect(c, -26, -30, 52, 30, 3), '#8a8494', { x0: 8, hi: c => c.rect(-26, -30, 52, 5) });
      drawHumanoid(c, 0, -28, { skin: '#b8b2c0', hair: '#a8a2b0', hs: 'short', main: '#a8a2b0', legs: '#9a94a2', boots: '#8a8494', eye: '#8a8494', cape: '#9a94a2', wpn: 'sword', wcol: '#c8c2d0', scale: 1.15, noBack: 1, statue: 1 }, { aim: 0.3, t: 0 }); FLASH = 0; break;
    case 'shrine': sh(34, 9); cel(c, c => rrect(c, -30, -22, 60, 22, 3), '#7a7480', { x0: 10 }); cel(c, c => rrect(c, -18, -96, 36, 76, 4), '#8a8494', { x0: 6, hi: c => c.rect(-18, -96, 6, 76) });
      cel(c, c => { c.moveTo(-24, -96); c.lineTo(0, -122); c.lineTo(24, -96); c.closePath(); }, '#6a6472', { x0: 0 });
      if (v) { c.fillStyle = '#4a4652'; c.fillRect(-5, -78, 10, 34); }
      else { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -60, 40, '#80f0ff', 0.6); c.restore(); cel(c, c => { c.moveTo(0, -82); c.lineTo(7, -62); c.lineTo(0, -42); c.lineTo(-7, -62); c.closePath(); }, '#9af4ff', { flat: true }); } break;
    case 'cave': sh(80, 14); cel(c, c => { c.moveTo(-80, 0); c.quadraticCurveTo(-84, -70, -40, -96); c.quadraticCurveTo(0, -112, 44, -94); c.quadraticCurveTo(86, -66, 80, 0); c.closePath(); }, '#6a6272', { x0: 20, hi: c => { c.moveTo(-60, -60); c.quadraticCurveTo(-40, -94, 0, -100); c.lineTo(-50, -50); c.closePath(); } });
      cel(c, c => { c.moveTo(-30, 0); c.quadraticCurveTo(-32, -54, 0, -58); c.quadraticCurveTo(32, -54, 30, 0); c.closePath(); }, '#120c10', { flat: true }); c.fillStyle = '#4a7a3a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-70 + R() * 140, -50 - R() * 50, 4 + R() * 4, 0, TAU); c.fill(); } break;
    case 'throne': sh(48, 10); cel(c, c => { c.moveTo(-40, -30); c.lineTo(-40, -132); c.lineTo(-24, -120); c.lineTo(-12, -138); c.lineTo(0, -122); c.lineTo(12, -138); c.lineTo(24, -120); c.lineTo(40, -132); c.lineTo(40, -30); c.closePath(); }, '#5a4652', { x0: 10 });
      cel(c, c => rrect(c, -28, -112, 56, 80, 6), '#9a2a2a', { x0: 8, hi: c => c.rect(-28, -112, 56, 6) }); cel(c, c => rrect(c, -48, -40, 96, 40, 4), '#6a5662', { x0: 20, hi: c => c.rect(-48, -40, 96, 5) });
      c.fillStyle = '#e8c050'; for (const x of [-12, 0, 12]) { c.beginPath(); c.arc(x, -128, 3, 0, TAU); c.fill(); } break;
    case 'gate': sh(50, 10); cel(c, c => rrect(c, -48, -112, 96, 112, 4), '#4a4450', { x0: 20 }); cel(c, c => { c.moveTo(-34, 0); c.lineTo(-34, -78); c.quadraticCurveTo(0, -104, 34, -78); c.lineTo(34, 0); c.closePath(); }, '#3a2a1a', { flat: true });
      c.strokeStyle = VF('#7a7a84'); c.lineWidth = 4; for (let x = -26; x <= 26; x += 13) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -86); c.stroke(); } c.beginPath(); c.moveTo(-34, -40); c.lineTo(34, -40); c.stroke(); break;
    case 'portal': sh(60, 12); for (const x of [-52, 40]) cel(c, c => rrect(c, x, -130, 12, 130, 2), '#3a3640', { flat: true }); cel(c, c => rrect(c, -60, -142, 120, 16, 3), '#4a4652', { x0: 10 });
      c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -64, 70, '#60e0ff', 0.55); c.restore(); c.fillStyle = 'rgba(30,40,70,.7)'; c.fillRect(-40, -126, 80, 126); c.fillStyle = '#80f0ff'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(-34 + R() * 68, -120 + R() * 116, 1.5 + R() * 2, 0, TAU); c.fill(); } break;
    case 'ruin': sh(70, 12); cel(c, c => { c.moveTo(-64, 0); c.lineTo(-64, -70); c.lineTo(-54, -78); c.lineTo(-40, -66); c.lineTo(-40, 0); c.closePath(); }, '#8a8290', { x0: -48 }); cel(c, c => { c.moveTo(30, 0); c.lineTo(30, -96); c.lineTo(44, -104); c.lineTo(60, -92); c.lineTo(60, 0); c.closePath(); }, '#8a8290', { x0: 48 });
      cel(c, c => rrect(c, -40, -30, 70, 30, 2), '#7a7280', { x0: 10 }); c.fillStyle = '#4a7a3a'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-60 + R() * 120, -10 - R() * 80, 3 + R() * 4, 0, TAU); c.fill(); } break;
    case 'kbanner': case 'flag': sh(12, 4); cel(c, c => rrect(c, -2, -136, 4, 136, 2), '#5a3a22', { flat: true }); cel(c, c => c.arc(0, -138, 4, 0, TAU), '#e8c050', { flat: true }); bannerCloth(c, v, 2, -128, 40, 56, 0); break;
    case 'campfire': sh(30, 8); for (const a of [-0.5, 0.5, 0]) { c.save(); c.translate(0, -6); c.rotate(a); cel(c, c => rrect(c, -24, -4, 48, 8, 4), '#6a4428', { flat: true }); c.restore(); }
      c.fillStyle = '#5a5058'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); ell(c, Math.cos(a) * 26, Math.sin(a) * 8 - 2, 6, 4); c.fill(); } break;
    case 'torch': sh(8, 3); cel(c, c => rrect(c, -3, -76, 6, 76, 2), '#5a3a22', { flat: true }); cel(c, c => rrect(c, -6, -82, 12, 8, 2), '#3a3036', { flat: true }); break;
    case 'chest': case 'chestopen': { const gold = v === 1, cc = gold ? '#d8a040' : '#9a6a3a', op = kind === 'chestopen'; sh(30, 7);
      cel(c, c => rrect(c, -28, -30, 56, 30, 3), cc, { x0: 10, hi: c => c.rect(-28, -30, 56, 4) });
      if (op) { cel(c, c => { c.moveTo(-28, -30); c.lineTo(-24, -58); c.lineTo(24, -58); c.lineTo(28, -30); c.closePath(); }, shadeH(cc, -25), { flat: true }); c.fillStyle = '#1a1010'; c.fillRect(-24, -32, 48, 4); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -34, 20, '#ffe060', 0.6); c.restore(); }
      else cel(c, c => { c.moveTo(-28, -30); c.quadraticCurveTo(0, -48, 28, -30); c.closePath(); }, shadeH(cc, 15), { flat: true });
      c.fillStyle = VF('#f0d060'); c.fillRect(-28, -31, 4, 31); c.fillRect(24, -31, 4, 31); cel(c, c => rrect(c, -5, -26, 10, 10, 2), '#f0d060', { flat: true, lw: 1.4 }); break; }
    case 'crate': sh(28, 7); cel(c, c => rrect(c, -26, -52, 52, 52, 2), '#a87c4c', { x0: 10, hi: c => c.rect(-26, -52, 52, 4) }); c.strokeStyle = VOUT; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-24, -50); c.lineTo(24, -2); c.moveTo(-26, -26); c.lineTo(26, -26); c.stroke(); break;
    case 'barrel': sh(24, 6); cel(c, c => { c.moveTo(-20, -52); c.quadraticCurveTo(-26, -26, -20, 0); c.lineTo(20, 0); c.quadraticCurveTo(26, -26, 20, -52); c.closePath(); }, '#9a6a3a', { x0: 8, hi: c => c.rect(-14, -52, 5, 52) });
      c.strokeStyle = VF('#5a5a62'); c.lineWidth = 3; for (const y of [-42, -10]) { c.beginPath(); c.moveTo(-23, y); c.lineTo(23, y); c.stroke(); } break;
    case 'tomb': sh(24, 6); cel(c, c => { c.moveTo(-18, 0); c.lineTo(-18, -40); c.quadraticCurveTo(0, -60, 18, -40); c.lineTo(18, 0); c.closePath(); }, '#8a8494', { x0: 6, hi: c => c.rect(-16, -44, 5, 44) }); c.strokeStyle = VF('#5a5660'); c.lineWidth = 3; c.beginPath(); c.moveTo(0, -42); c.lineTo(0, -18); c.moveTo(-8, -34); c.lineTo(8, -34); c.stroke(); break;
    case 'bones': c.strokeStyle = VOUT; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, -6); c.lineTo(4, -10); c.stroke(); c.strokeStyle = '#ece4d4'; c.lineWidth = 3.5; c.stroke(); cel(c, c => ell(c, 18, -12, 9, 8), '#ece4d4', { flat: true }); c.fillStyle = '#2a2020'; c.beginPath(); c.arc(15, -13, 2, 0, TAU); c.arc(21, -13, 2, 0, TAU); c.fill(); break;
    case 'web': c.strokeStyle = 'rgba(235,235,245,.75)'; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * -40, -40 + Math.sin(a) * -40); c.lineTo(Math.cos(a) * 40, -40 + Math.sin(a) * 40); c.stroke(); } for (let r = 10; r <= 40; r += 10) { c.beginPath(); c.arc(0, -40, r, 0, TAU); c.stroke(); } break;
    case 'sign': sh(20, 5); cel(c, c => rrect(c, -3, -40, 6, 40, 2), '#6a4428', { flat: true }); cel(c, c => rrect(c, -24, -60, 48, 26, 3), '#a87c4c', { x0: 8 }); c.strokeStyle = rgba('#3a2410', 0.7); c.lineWidth = 2; for (const y of [-52, -44]) { c.beginPath(); c.moveTo(-16, y); c.lineTo(16, y); c.stroke(); } break;
    case 'trap': cel(c, c => ell(c, 0, -6, 28, 9), '#6a6a72', { flat: true }); c.fillStyle = VF('#c8c8d0'); for (let i = 0; i < 9; i++) { const x = -22 + i * 5.5; c.beginPath(); c.moveTo(x - 2, -6); c.lineTo(x, -16 - (i % 2) * 3); c.lineTo(x + 2, -6); c.fill(); } break;
    case 'grass': { c.strokeStyle = shadeH(['#4a9a3a', '#5aa840', '#3a8a34'][v % 3], 0); c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = -14 + i * 4.5, h = 14 + R() * 14; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 2, -h * 0.6, x + (R() - 0.5) * 10, -h); c.stroke(); } break; }
    case 'flowers': { for (let i = 0; i < 5; i++) { const x = -18 + R() * 36, h = 10 + R() * 14; c.strokeStyle = '#3a8a34'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -h); c.stroke(); const col = ['#f06080', '#f0e040', '#f4f4f4', '#a070f0'][(v + i) % 4]; c.fillStyle = col; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * 3.5, -h + Math.sin(k * 1.26) * 3.5, 2.6, 0, TAU); c.fill(); } c.fillStyle = '#f0c030'; c.beginPath(); c.arc(x, -h, 2, 0, TAU); c.fill(); } break; }
    case 'fern': for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45; cel(c, c => { c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a - 0.3) * 20, Math.sin(a - 0.3) * 20, Math.cos(a) * 34, Math.sin(a) * 30); c.quadraticCurveTo(Math.cos(a + 0.3) * 20, Math.sin(a + 0.3) * 20, 0, 0); c.closePath(); }, '#3a8a40', { flat: true, lw: 1.6 }); } break;
    case 'log': sh(44, 7); cel(c, c => rrect(c, -40, -20, 80, 20, 10), '#7a5232', { x0: 10, hi: c => c.rect(-36, -20, 70, 4) }); cel(c, c => ell(c, 38, -10, 6, 10), '#c8a070', { flat: true }); break;
    case 'stump': sh(22, 6); cel(c, c => { c.moveTo(-18, 0); c.lineTo(-15, -22); c.lineTo(15, -22); c.lineTo(18, 0); c.closePath(); }, '#7a5232', { x0: 6 }); cel(c, c => ell(c, 0, -22, 15, 5), '#c8a070', { flat: true }); break;
    default: break;
  }
}
// ---------- castelos (cache por resolução) ----------
const CASV = {};
function castleV(cap, k, ruined, res) {
  const key = cap + '_' + k + '_' + (ruined ? 1 : 0) + '@' + res; if (CASV[key]) return CASV[key];
  const K = OWNC(k), w = cap ? 96 : 72, h = cap ? 86 : 64, ax = w / 2 + 10, ay = h + 30, [cn, c] = mkCanvas((w + 20) * res, (h + 50) * res);
  c.scale(res, res); c.translate(ax, ay); c.lineJoin = 'round'; FLASH = 0;
  const st = k === OC ? '#6a6670' : k === 5 ? '#4a4050' : k === 6 ? '#9a8a78' : '#c8c0b4', roof = k === 5 ? '#a02838' : K.dark, L = 1.2;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); ell(c, 0, 0, w / 2 + 8, 8); c.fill();
  const wallY = -(h - (cap ? 30 : 22));
  const crenel = (x0, x1, y) => { for (let x = x0; x < x1 - 2; x += 6) cel(c, c => c.rect(x, y - 4, 4, 4), st, { flat: true, lw: L }); };
  // muralha
  cel(c, c => c.rect(-w / 2 + 6, wallY, w - 12, -wallY), st, { x0: w / 2 - 20, lw: L * 1.4, hi: c => c.rect(-w / 2 + 6, wallY, w - 12, 3) }); crenel(-w / 2 + 6, w / 2 - 6, wallY);
  c.strokeStyle = rgba(VOUT, 0.18); c.lineWidth = 0.8; for (let y = wallY + 6; y < 0; y += 6) { c.beginPath(); c.moveTo(-w / 2 + 7, y); c.lineTo(w / 2 - 7, y); c.stroke(); }
  // torre de menagem
  const kw = cap ? 34 : 24, ky = -h + (cap ? 8 : 6);
  cel(c, c => c.rect(-kw / 2, ky, kw, wallY - ky + 4), shadeH(st, -6), { x0: kw / 2 - 8, lw: L * 1.4, hi: c => c.rect(-kw / 2, ky, 3, wallY - ky) });
  if (k === 5 && !ruined) { for (let t = 0; t < (cap ? 3 : 2); t++) { const ww = kw + 14 - t * 10, yy = ky - t * 10; cel(c, c => { c.moveTo(-ww / 2 - 4, yy + 2); c.quadraticCurveTo(0, yy - 6, ww / 2 + 4, yy + 2); c.lineTo(ww / 2, yy - 2); c.lineTo(-ww / 2, yy - 2); c.closePath(); }, roof, { flat: true, lw: L }); } }
  else { crenel(-kw / 2, kw / 2, ky); if (cap) cel(c, c => { c.moveTo(-kw / 2 + 4, ky - 4); c.lineTo(0, ky - 26); c.lineTo(kw / 2 - 4, ky - 4); c.closePath(); }, roof, { x0: 0, lw: L * 1.2 }); }
  for (const x of [-kw / 4, kw / 4]) { c.fillStyle = '#1a1420'; c.beginPath(); rrect(c, x - 2, ky + 8, 4, 8, 2); c.fill(); if (!ruined) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, ky + 12, 6, '#ffd060', 0.7); c.restore(); } }
  // torres laterais
  for (const s of [-1, 1]) { const tx = s * (w / 2 - 8), tw = 16, ty = wallY - 12;
    cel(c, c => c.rect(tx - tw / 2, ty, tw, -ty), st, { x0: tx + 3, lw: L * 1.4, hi: c => c.rect(tx - tw / 2, ty, 3, -ty) });
    if (k === 5) cel(c, c => { c.moveTo(tx - tw / 2 - 4, ty); c.quadraticCurveTo(tx, ty - 8, tx + tw / 2 + 4, ty); c.lineTo(tx, ty - 14); c.closePath(); }, roof, { flat: true, lw: L });
    else cel(c, c => { c.moveTo(tx - tw / 2 - 2, ty); c.lineTo(tx, ty - 18); c.lineTo(tx + tw / 2 + 2, ty); c.closePath(); }, roof, { x0: tx, lw: L * 1.2 });
    if (!ruined) bannerCloth(c, k, tx - 5, ty + 8, 10, 14, s);
    c.fillStyle = '#1a1420'; c.beginPath(); rrect(c, tx - 1.5, ty + 26, 3, 6, 1.5); c.fill(); }
  // portão
  cel(c, c => { c.moveTo(-9, 0); c.lineTo(-9, -14); c.quadraticCurveTo(0, -24, 9, -14); c.lineTo(9, 0); c.closePath(); }, '#2a1a10', { flat: true, lw: L });
  c.strokeStyle = VF('#6a6a74'); c.lineWidth = 1.2; for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -18); c.stroke(); }
  if (cap && !ruined) { c.strokeStyle = VOUT; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, ky - 24); c.lineTo(0, ky - 44); c.stroke(); bannerCloth(c, k, 0.5, ky - 44, 14, 18, 0); }
  if (ruined) { c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-w / 2 + 10 + (i * 37) % (w - 20), wallY + (i * 13) % 10, 6, 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over'; c.fillStyle = '#3a3640'; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(-w / 2 + 8 + (i * 23) % (w - 16), -4 - (i * 7) % 10, 3, 0, TAU); c.fill(); } }
  if (k === OC) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) glow(c, -w / 2 + 6 + (i * 23) % (w - 12), wallY + (i * 7) % -wallY, 6, '#80f0ff', 0.5); c.restore(); }
  CASV[key] = { cn, ax, ay, res }; return CASV[key];
}
// ---------- feras ----------
function drawQuad(c, x, y, B, S) {
  const sc = B.scale || 1, fx = Math.cos(S.aim || 0) >= 0 ? 1 : -1, t = S.t || 0, ph = S.ph || 0, mv = S.move || 0, col = B.col;
  FLASH = S.hurt > 0 ? Math.min(1, S.hurt) * 0.85 : 0;
  const Lb = B.len || 52, Hb = B.h || 18, leg = B.leg || 14, bob = Math.abs(Math.sin(ph)) * 2 * mv, lg = Math.sin(ph) * 0.6 * mv, lunge = S.atk >= 0 ? Math.sin(S.atk * Math.PI) * 8 : 0;
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); ell(c, 0, 0, Lb * 0.55 * sc, 6 * sc); c.fill(); c.scale(fx * sc, sc); c.lineJoin = 'round'; c.lineCap = 'round';
  const by = -leg - Hb * 0.5 - bob, dk = shadeH(col, -30);
  const legW = (lx, a, cc) => { c.save(); c.translate(lx, -leg - 2); c.rotate(a); cel(c, c => rrect(c, -3.2, 0, 6.4, leg + 2, 3), cc, { flat: true }); c.restore(); };
  if (B.wings) { const fl = Math.sin(t * 8) * 0.4; c.save(); c.translate(-4, by - 6); c.rotate(-0.6 + fl); cel(c, c => { c.moveTo(0, 0); c.quadraticCurveTo(-10, -30, 6, -46); c.quadraticCurveTo(10, -30, 24, -26); c.quadraticCurveTo(14, -12, 0, 0); c.closePath(); }, shadeH(col, -20), { flat: true }); c.restore(); }
  legW(-Lb * 0.32, lg, dk); legW(Lb * 0.28, -lg, dk);
  // cauda
  if (B.tail !== 0) cel(c, c => { c.moveTo(-Lb * 0.46, by - 2); c.quadraticCurveTo(-Lb * 0.7, by - 10 + Math.sin(t * 5) * 3, -Lb * 0.78, by + (B.tail === 2 ? 4 : -8)); c.quadraticCurveTo(-Lb * 0.66, by - 2, -Lb * 0.46, by + 4); c.closePath(); }, B.tail === 2 ? dk : col, { flat: true });
  cel(c, c => ell(c, 0, by, Lb * 0.5, Hb * 0.55), col, { shadow: c => c.rect(-60, by + Hb * 0.08, 120, 40), hi: c => ell(c, -Lb * 0.08, by - Hb * 0.3, Lb * 0.3, Hb * 0.16) });
  if (B.spikes) { c.fillStyle = VF(dk); for (let i = 0; i < 5; i++) { const sx = -Lb * 0.3 + i * Lb * 0.14; c.beginPath(); c.moveTo(sx - 4, by - Hb * 0.48); c.lineTo(sx, by - Hb * 0.48 - 8); c.lineTo(sx + 4, by - Hb * 0.48); c.fill(); } }
  legW(-Lb * 0.22, -lg, col); legW(Lb * 0.36, lg, col);
  // cabeça
  const hx = Lb * 0.5 + lunge, hy = by - Hb * 0.35, hr = B.head || 10;
  if (B.mane) cel(c, c => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const r = hr * 1.7 + (i % 2) * 3; if (i === 0) c.moveTo(hx - 2 + Math.cos(a) * r, hy + Math.sin(a) * r); else c.lineTo(hx - 2 + Math.cos(a) * r, hy + Math.sin(a) * r); } c.closePath(); }, B.mane, { x0: hx });
  if (B.antlers) { c.strokeStyle = VOUT; c.lineWidth = 4; const ant = () => { c.beginPath(); c.moveTo(hx - 2, hy - hr * 0.6); c.lineTo(hx - 6, hy - hr - 14); c.lineTo(hx - 14, hy - hr - 22); c.moveTo(hx - 5, hy - hr - 10); c.lineTo(hx + 4, hy - hr - 20); c.moveTo(hx - 7, hy - hr - 16); c.lineTo(hx - 2, hy - hr - 26); c.stroke(); }; ant(); c.strokeStyle = VF('#e8d8b0'); c.lineWidth = 2; ant(); }
  if (B.horns) { for (const o of [-4, 4]) cel(c, c => { c.moveTo(hx - 4 + o, hy - hr * 0.6); c.quadraticCurveTo(hx - 12 + o, hy - hr - 10, hx - 18 + o, hy - hr - 8); c.quadraticCurveTo(hx - 10 + o, hy - hr * 0.8, hx + o, hy - hr * 0.6); c.closePath(); }, '#e8dcc0', { flat: true, lw: 1.6 }); }
  if (B.ears) for (const o of [-5, 2]) cel(c, c => { c.moveTo(hx + o - 3, hy - hr * 0.7); c.lineTo(hx + o, hy - hr - (B.ears === 'round' ? 4 : 9)); c.lineTo(hx + o + 4, hy - hr * 0.6); c.closePath(); }, o < 0 ? dk : col, { flat: true, lw: 1.6 });
  cel(c, c => ell(c, hx, hy, hr * 1.05, hr * 0.92), col, { x0: hx + 2, hi: c => ell(c, hx - 3, hy - 4, hr * 0.5, hr * 0.3) });
  const sn = B.snout || 9; cel(c, c => rrect(c, hx + hr * 0.4, hy - 2, sn, hr * 0.8, 3.5), B.snoutCol || shadeH(col, 18), { flat: true, lw: 1.6 });
  c.fillStyle = '#1b1226'; c.beginPath(); c.arc(hx + hr * 0.4 + sn, hy - 0.5, 2, 0, TAU); c.fill();
  if (B.tusks) { c.fillStyle = VF('#f4f0e0'); c.beginPath(); c.moveTo(hx + hr * 0.5 + 2, hy + 4); c.quadraticCurveTo(hx + hr * 0.5 + 6, hy - 4, hx + hr * 0.5 + 10, hy - 3); c.lineTo(hx + hr * 0.5 + 4, hy + 6); c.fill(); }
  if (S.atk >= 0 && S.atk < 0.7) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(hx + hr * 0.4, hy + hr * 0.6); c.lineTo(hx + hr * 0.4 + sn, hy + hr * 0.6); c.lineTo(hx + hr * 0.4 + sn * 0.6, hy + hr * 0.9); c.fill(); }
  const ey = B.eye || '#ffd040'; if (B.glow) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, hx + 2, hy - 3, 10, ey, 0.8); c.restore(); }
  c.fillStyle = ey; c.beginPath(); ell(c, hx + 2, hy - 3, 2.4, 2); c.fill(); c.fillStyle = '#1b1226'; c.beginPath(); c.arc(hx + 2.8, hy - 3, 1.1, 0, TAU); c.fill();
  c.restore(); FLASH = 0;
}
function drawSpider(c, x, y, B, S) {
  const sc = B.scale || 1, fx = Math.cos(S.aim || 0) >= 0 ? 1 : -1, ph = S.ph || 0, mv = S.move || 0, col = B.col || '#3a3040'; FLASH = S.hurt > 0 ? Math.min(1, S.hurt) * 0.85 : 0;
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); ell(c, 0, 0, 30 * sc, 7 * sc); c.fill(); c.scale(fx * sc, sc); c.lineCap = 'round';
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const a = Math.sin(ph + i * 1.4 + (s > 0 ? 1.5 : 0)) * 0.25 * mv, bx = -6 + i * 6; c.strokeStyle = VOUT; c.lineWidth = 4.5; const path = () => { c.beginPath(); c.moveTo(bx, -16); c.quadraticCurveTo(bx + s * 4 + (i - 1.5) * 10, -32, bx + (i - 1.5) * 16 + a * 20, -2 + s * 2); }; path(); c.stroke(); c.strokeStyle = VF(shadeH(col, s > 0 ? -10 : 10)); c.lineWidth = 2.4; path(); c.stroke(); }
  cel(c, c => ell(c, -14, -20, 17, 14), col, { x0: -8, hi: c => ell(c, -18, -28, 7, 4) }); c.fillStyle = VF('#c83040'); c.beginPath(); c.moveTo(-14, -28); c.lineTo(-10, -20); c.lineTo(-14, -12); c.lineTo(-18, -20); c.fill();
  cel(c, c => ell(c, 8, -18, 10, 9), shadeH(col, 10), { x0: 10 }); c.fillStyle = B.eye || '#ff4040'; for (const [ex, ey] of [[12, -21], [15, -19], [10, -18]]) { c.beginPath(); c.arc(ex, ey, 1.8, 0, TAU); c.fill(); }
  c.restore(); FLASH = 0;
}
function drawSerpent(c, x, y, B, S) {
  const sc = B.scale || 1, fx = Math.cos(S.aim || 0) >= 0 ? 1 : -1, t = S.t || 0, col = B.col || '#3ac0a0'; FLASH = S.hurt > 0 ? Math.min(1, S.hurt) * 0.85 : 0;
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); ell(c, 0, 0, 34 * sc, 6 * sc); c.fill(); c.scale(fx * sc, sc); c.lineCap = 'round'; c.lineJoin = 'round';
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([-36 + u * 56, -6 - Math.sin(u * 7 - t * 6) * 5 - (u > 0.8 ? (u - 0.8) * 90 : 0)]); }
  const stroke = (w, cc) => { c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  stroke(15, VOUT); stroke(11, VF(col)); stroke(4, VF(shadeH(col, 40)));
  const [hx, hy] = pts[10], lunge = S.atk >= 0 ? Math.sin(S.atk * Math.PI) * 8 : 0;
  cel(c, c => ell(c, hx + 4 + lunge, hy - 2, 11, 8), col, { x0: hx + 6 }); c.fillStyle = '#ffd040'; c.beginPath(); c.arc(hx + 7 + lunge, hy - 5, 2, 0, TAU); c.fill();
  c.strokeStyle = '#e8304a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + 14 + lunge, hy); c.lineTo(hx + 20 + lunge, hy + 1); c.stroke();
  c.restore(); FLASH = 0;
}
function drawCrow(c, x, y, B, S) {
  const sc = B.scale || 1, fx = Math.cos(S.aim || 0) >= 0 ? 1 : -1, t = S.t || 0, col = B.col || '#2a2438'; FLASH = S.hurt > 0 ? Math.min(1, S.hurt) * 0.85 : 0;
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); ell(c, 0, 0, 22 * sc, 5 * sc); c.fill(); c.scale(fx * sc, sc); c.lineJoin = 'round';
  const hov = -30 - Math.sin(t * 5) * 4, fl = Math.sin(t * 14);
  for (const s of [-1, 1]) cel(c, c => { c.moveTo(-4, hov - 2); c.quadraticCurveTo(-18, hov - 24 * fl * s - 6, -38, hov - 20 * fl * s); c.quadraticCurveTo(-20, hov + 2, -4, hov + 4); c.closePath(); }, s > 0 ? shadeH(col, -15) : col, { flat: true });
  cel(c, c => ell(c, 0, hov, 16, 10), col, { x0: 4, hi: c => ell(c, -4, hov - 5, 7, 3) }); cel(c, c => { c.moveTo(-14, hov); c.lineTo(-28, hov + 4); c.lineTo(-14, hov + 6); c.closePath(); }, col, { flat: true });
  cel(c, c => ell(c, 14, hov - 6, 8, 7), col, { x0: 16 }); cel(c, c => { c.moveTo(20, hov - 8); c.lineTo(30, hov - 4); c.lineTo(20, hov - 2); c.closePath(); }, '#e0b040', { flat: true, lw: 1.4 });
  c.fillStyle = B.eye || '#ff4040'; c.beginPath(); c.arc(16, hov - 8, 1.8, 0, TAU); c.fill();
  c.restore(); FLASH = 0;
}
const BEASTV = {
  wolf: tint => ({ fn: 'wolf', col: tint || '#8a8e9a' }),
  bear: tint => ({ col: tint || '#6a4a32', len: 64, h: 26, leg: 14, head: 13, snout: 8, ears: 'round', tail: 0, scale: 1.25 }),
  boar: tint => ({ col: tint || '#6a4a3a', len: 52, h: 20, leg: 10, head: 11, snout: 10, ears: 1, tusks: 1, tail: 2, spikes: 1 }),
  lion: tint => ({ col: tint || '#d8a040', len: 58, h: 20, leg: 15, head: 11, snout: 8, ears: 'round', mane: shadeH(tint || '#d8a040', -50), tail: 1, scale: 1.1 }),
  stag: tint => ({ col: tint || '#a8743a', len: 54, h: 18, leg: 22, head: 9, snout: 9, ears: 1, antlers: 1, tail: 2, scale: 1.1 }),
  drake: tint => ({ col: tint || '#c84030', len: 62, h: 22, leg: 13, head: 11, snout: 12, horns: 1, wings: 1, spikes: 1, tail: 1, eye: '#ffe040', glow: 1, scale: 1.2 }),
  spider: tint => ({ fn: 'spider', col: tint || '#3a3040' }),
  serpent: tint => ({ fn: 'serpent', col: tint || '#3ac0a0' }),
  crow: tint => ({ fn: 'crow', col: tint || '#2a2438' }),
};
function drawBeastV(c, x, y, sp, tint, S, k) {
  if (sp === 'imp') { drawHumanoid(c, x, y, { skin: tint || '#d8503a', hair: '#2a1410', hs: 'none', main: '#4a1a14', legs: '#3a1410', boots: '#2a0e0a', ears: 1, eye: '#ffd040', angry: 1, wpn: 'dagger', scale: k * 0.8, wingsBat: 1 }, S); return; }
  const B = Object.assign({}, (BEASTV[sp] || BEASTV.wolf)(tint)); B.scale = (B.scale || 1) * k;
  if (B.fn === 'wolf') drawWolf(c, x, y, B, S); else if (B.fn === 'spider') drawSpider(c, x, y, B, S); else if (B.fn === 'serpent') drawSerpent(c, x, y, B, S); else if (B.fn === 'crow') drawCrow(c, x, y, B, S); else drawQuad(c, x, y, B, S);
}
// ---------- visual antigo -> visual vetorial ----------
const VCLS = {
  guerreiro: { ninja: { main: '#2c2838', legs: '#24202e', boots: '#1e1820', sleeve: '#36323f', headband: '#2c2838', pads: '#4a4658', padTrim: '#d8283a', cords: '#d8283a', plate: 1, sash: '#d8283a', glove: '#22202a' },
    classic: { main: '#8a94a4', legs: '#4e5666', boots: '#3a2e26', sleeve: '#6a7484', plate: 1, pads: '#a8b0bc', tabard: 1, belt: '#5a3a22', glove: '#5a4a3a' } },
  arqueiro: { ninja: { main: '#3e7a3a', legs: '#4a3a28', boots: '#5a3a22', sleeve: '#3e7a3a', vest: '#7a5232', mantle: '#2f5e2c', quiver: 1, strap: 1, glove: '#5a3a22', belt: '#5a3a22' },
    classic: { main: '#7a5232', legs: '#4e3e2a', boots: '#3a2a1c', sleeve: '#6a4628', vest: '#5a3a22', mantle: '#3e6a3a', quiver: 1, strap: 1, glove: '#5a3a22', belt: '#3a2a1c' } },
  mago: { ninja: { main: '#24306e', robe: 1, trim: '#e0b040', collar: '#e0b040', rune: '#60d8ff', sleeve: '#2c3c84', belt: '#e0b040', buckle: '#60d8ff', circlet: '#60e0ff' },
    classic: { main: '#4a3a8a', robe: 1, trim: '#e0b040', collar: '#e0b040', rune: '#c0a0ff', sleeve: '#5a4a9a', belt: '#e0b040', buckle: '#c0a0ff' } },
  assassino: { ninja: { main: '#1c1a24', legs: '#16141c', boots: '#0e0c12', sleeve: '#24222e', sash: '#7a36d0', glove: '#16141c' },
    classic: { main: '#34303e', legs: '#26232e', boots: '#1a1820', sleeve: '#3a3646', sash: '#8a2a3a', strap: 1, glove: '#26232e' } },
  paladino: { ninja: { main: '#e8e2d4', legs: '#a8a296', boots: '#6a5a44', sleeve: '#d8d0c0', plate: 1, tabard: 1, emblem: '#e0b040', trim: '#e0b040', pads: '#f0e8d8', padTrim: '#e0b040', glove: '#c8b880', belt: '#8a6a3a' },
    classic: { main: '#e0d8bc', legs: '#a8a090', boots: '#5a4a3a', sleeve: '#d0c8ac', plate: 1, tabard: 1, emblem: '#e0b040', trim: '#e0b040', pads: '#f0e8d8', padTrim: '#e0b040', glove: '#c8b880', belt: '#8a6a3a' } },
};
const VH_CACHE = new WeakMap();
const hsMap = s => ({ spiky: 'spiky', short: 'short', long: 'long', pony: 'pony', twin: 'pony', bald: 'none', none: 'none' })[s] || 'short';
function toVH(L) {
  let H = VH_CACHE.get(L); if (H) return H;
  const scale = (L.s || 1) * ENT_K * (L.s > 1 ? 0.9 : 1);
  if (L.hero || L.cls && L.hd === undefined && L.ninja !== undefined) {
    const cls = L.cls || 'guerreiro', base = (VCLS[cls] || VCLS.guerreiro)[L.ninja ? 'ninja' : 'classic'];
    H = Object.assign({}, base, { skin: L.skin || '#f4d0b0', hair: L.hair || '#3a2a20', hs: hsMap(L.hairS), fem: !!L.fem, eye: L.eye || (L.ninja ? '#e01828' : '#3a6ab0'), wpn: L.wpn === 'sword' && L.ninja ? 'katana' : L.wpn, wcol: L.wcol, scale, seed: 3 });
    if (L.body) { H.main = L.body; H.sleeve = shadeH(L.body, 10); if (H.robe) H.robeCol = L.body; } if (H.robe && !H.robeCol) H.robeCol = H.main;
    if (L.legs) H.legs = L.legs; if (L.boots) H.boots = L.boots;
    const ac = L.accent || (L.ninja ? null : L.emb); if (ac) { if (H.sash) H.sash = ac; if (H.padTrim && cls !== 'paladino') H.padTrim = ac; if (H.cords) H.cords = ac; if (H.rune) H.rune = ac; }
    if (L.scarf) H.scarf = L.scarfc || '#d8282c'; if (L.cape) H.cape = L.capec || '#3a2a4a';
    if (cls === 'paladino' && L.emb && !L.ninja) H.emblem = L.emb; if (H.tabard === 1) H.tabard = cls === 'paladino' ? '#f8f4ea' : (L.emb || '#c83a3a');
    if (L.trim && cls === 'guerreiro' && !L.ninja) H.belt = L.trim;
    const hat = L.hat && L.hat !== 'auto' ? L.hat : L.head === 'crown' || L.head === 'ashcrown' ? 'crown' : L.ninja ? null : cls === 'guerreiro' && L.hairS !== 'spiky' ? 'helm' : cls === 'mago' ? 'wiz' : cls === 'assassino' && L.hairS !== 'spiky' && L.hairS !== 'pony' ? 'hood' : cls === 'arqueiro' ? 'hood' : null;
    if (hat === 'hood') H.hood = L.hoodc || L.headc || shadeH(H.main, -10); else if (hat === 'helm') { H.helm = L.headc && L.headc !== '#4a3a8a' ? L.headc : '#9aa4b0'; H.plume = L.plume || null; } else if (hat === 'wiz') H.wiz = L.headc || H.main; else if (hat === 'crown') H.crown = 1; else if (hat === 'band') H.headband = L.bandc || '#d8282c';
    if (L.ninja && !hat && cls === 'guerreiro') H.headband = L.bandc || '#2c2838';
    if (L.mask) H.mask = L.maskc || '#2e2640'; if (L.shield) H.shield = L.shc || '#2a4a9a'; if (L.twin) H.weapon2 = L.wpn;
    if (cls === 'mago' && (L.wpn || 'staff') === 'staff') H.orb = L.wcol || '#60e0ff';
    if (L.glow) H.glowEye = L.glow;
  } else {
    // humanoides do mundo: soldados, guardas, lordes, reis, heroína, ocos
    const main = L.tunic || L.body || '#6a5a4a';
    H = { skin: L.skin || '#f0c8a0', hair: L.hair || '#4a3020', hs: hsMap(L.hairS || 'short'), main, sleeve: shadeH(main, 8), legs: L.pants || L.legs || '#4a3a2e', boots: L.boots || '#3a2e26', eye: L.eyes || L.eye || '#3a5a9a', wpn: L.wpn, wcol: L.wcol, scale, seed: (main.charCodeAt(2) || 1) % 7, angry: 1, fem: !!L.fem };
    if (L.trim) { H.belt = L.trim; H.padTrim = L.trim; }
    const head = L.hat || L.head;
    if (head === 'iron' || head === 'helm') H.helm = L.headc || '#9aa4b0'; else if (head === 'great') { H.helm = L.headc || '#8a94a0'; H.mask = shadeH(H.helm, -30); } else if (head === 'horn') { H.helm = L.headc || '#8a8a94'; H.horns = 1; }
    else if (head === 'hood') { H.hood = L.headc || shadeH(main, -15); if (L.mask !== 0) H.mask = shadeH(H.hood, -20); } else if (head === 'hat' || head === 'wiz') H.wiz = L.headc || main; else if (head === 'cap' || head === 'band') H.headband = L.headc || L.bandc || '#8a2a2a';
    else if (head === 'crown') H.crown = 1; else if (head === 'ashcrown') { H.crown = 1; H.crownCol = '#80f0ff'; }
    if (L.plume) H.plume = L.plume; if (L.cape) H.cape = L.capec || shadeH(main, -30); if (L.shield) H.shield = L.shc || shadeH(main, -30);
    if (L.emb && (L.shield || L.cape)) { H.tabard = main; H.emblem = L.emb; }
    if (L.bulky) { H.plate = 1; H.pads = shadeH(main, -10); } if (L.beard) H.beard = typeof L.beard === 'string' ? L.beard : L.hair || '#5a3a24';
    if (L.glow) { H.glowEye = L.glow; H.undead = 1; } if (L.thin) H.tatter = 1; if (L.bare) { H.main = L.skin || main; H.sleeve = L.skin || main; }
    if (L.wpn === 'staff') { H.robe = 1; H.robeCol = main; H.orb = L.wcol || '#80c0ff'; }
    if (L.wpn === 'bow') { H.quiver = 1; H.strap = 1; }
    if (L.scarf) H.scarf = L.scarfc || '#c83a3a'; if (L.mask && !H.mask) H.mask = L.maskc || '#2e2640';
  }
  VH_CACHE.set(L, H); return H;
}
// ---------- desenha uma entidade do jogo ----------
function entState(e) {
  let atk = -1; if (e.wind) atk = 0.02; else if (e.atkT > 0) atk = clamp(1 - e.atkT / 0.22, 0, 1);
  const mv = e.pose === 'w' ? 1 : 0;
  return { aim: e.face || 0, move: mv, ph: (e.anim || 0) * 11, t: e.anim || animT, atk, atkKind: e.look && (e.look.wpn === 'bow' || e.look.wpn === 'crossbow') ? 'shoot' : e.look && e.look.wpn === 'staff' ? 'cast' : e.look && e.look.wpn === 'hammer' ? 'slam' : 'melee', hurt: e.flash > 0 ? Math.min(1, e.flash / 0.1) * 0.75 : 0 };
}
function drawEntV(c, e, x, y) {
  const L = e.look, S = entState(e);
  if (e.downT) { S.move = 0; S.atk = -1; c.save(); c.translate(x, y); c.rotate(-1.3 * Math.sign(Math.cos(e.face) || 1)); c.translate(-x, -y); }
  if (L.sp && L.sp !== 'h') drawBeastV(c, x, y, L.sp, L.tint, S, ENT_K * (L.s || 1));
  else { const H = toVH(L); if (H.wingsBat) drawBatWings(c, x, y, H.scale, S.t); drawHumanoid(c, x, y, H, S); }
  if (e.downT) c.restore(); FLASH = 0;
}
function drawBatWings(c, x, y, sc, t) { const fl = Math.sin(t * 12) * 0.3; for (const s of [-1, 1]) { c.save(); c.translate(x, y - 50 * sc); c.scale(s * sc, sc); c.rotate(fl); cel(c, c => { c.moveTo(0, 0); c.quadraticCurveTo(20, -30, 40, -20); c.lineTo(34, -8); c.lineTo(26, -12); c.lineTo(20, 0); c.closePath(); }, '#6a1a1a', { flat: true }); c.restore(); } }
// ---------- canvas de personagem para a interface (retrato, guarda-roupa, cartões) ----------
const VSPR = new Map();
function vecSprite(L, dir, w, h, opt) {
  opt = opt || {}; const key = JSON.stringify(L) + '|' + dir + '|' + w + 'x' + h + (opt.face ? 'f' : ''); let c0 = VSPR.get(key); if (c0) return c0;
  const [cn, c] = mkCanvas(w, h); const aim = dir === 1 ? -Math.PI / 2 : dir === 2 ? 0.05 : 0.6;
  if (L.sp && L.sp !== 'h') { const big = { bear: 1.25, drake: 1.3, lion: 1.1, stag: 1.15 }[L.sp] || 1, k = Math.min(w / 100, h / (L.sp === 'stag' || L.sp === 'drake' ? 82 : 66)) / big; drawBeastV(c, w / 2 - 4 * k, h * 0.93, L.sp, L.tint, { aim: 0, t: L.sp === 'crow' ? 0.3 : 1, move: 0, atk: -1 }, k); }
  else { const H0 = toVH(L), base = H0.scale / ENT_K, k = opt.face ? Math.min(w, h) / 46 : Math.min(w / 70, h / 112) / Math.max(1, base * 0.95), H = Object.assign({}, H0, { scale: k * base, noBack: dir !== 1 ? 1 : 0 });
    const fy = opt.face ? h * 0.5 + 52 * k * base : h * 0.95; drawHumanoid(c, w / 2, fy, H, { aim, t: 1, move: 0, atk: -1 }); }
  FLASH = 0; if (VSPR.size > 300) VSPR.clear(); VSPR.set(key, cn); return cn;
}
// desenha um personagem vetorial preenchendo um canvas da interface
function hdCanvas(cn) { if (cn.dataset.hd) return; cn.dataset.hd = 1; const r = cn.getBoundingClientRect(), w = r.width || cn.width, h = r.height || cn.height; cn.style.width = w + 'px'; cn.style.height = h + 'px'; const q = Math.max(2, devicePixelRatio || 1); cn.width = Math.round(w * q); cn.height = Math.round(h * q); }
function fitVec(cn, L, dir, opt) { hdCanvas(cn); const g = cn.getContext('2d'); g.imageSmoothingEnabled = true; if (!(opt && opt.keep)) g.clearRect(0, 0, cn.width, cn.height); const s = vecSprite(L, dir || 0, cn.width, cn.height, opt); g.drawImage(s, 0, 0); return g; }
