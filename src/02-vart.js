// PROTOTYPE - NOT FOR PRODUCTION
// ---------- arte vetorial: personagens anime com sombra de desenho (cel shading) ----------
const VOUT = '#1b1226';
function hx(c) { return c; }
function shadeH(hex, amt) { if (typeof hex !== 'string' || hex[0] !== '#') hex = '#8a8a94'; const n = parseInt(hex.slice(1), 16); const f = v => clamp(Math.round(v + amt), 0, 255).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); }
let FLASH = 0; // 0..1: personagem piscando branco ao levar dano
const VF = col => FLASH > 0 ? mixHex(col, '#ffffff', FLASH) : col;
/** Preenche + sombra (lado direito/baixo) + contorno. path() desenha o caminho; sh: [dx,dy] do recorte de sombra. */
function cel(c, path, base, o) {
  o = o || {}; c.beginPath(); path(c); c.fillStyle = VF(base); c.fill();
  if (!o.flat) { c.save(); c.beginPath(); path(c); c.clip(); c.fillStyle = VF(shadeH(base, o.dark || -38)); c.beginPath(); if (o.shadow) o.shadow(c); else c.rect(o.x0 != null ? o.x0 : 2, -400, 400, 800); c.fill();
    if (o.hi) { c.fillStyle = VF(shadeH(base, 40)); c.beginPath(); o.hi(c); c.fill(); } c.restore(); }
  if (o.line !== false) { c.beginPath(); path(c); c.lineWidth = o.lw || 2.2; c.strokeStyle = VOUT; c.stroke(); }
}
function rrect(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function ell(c, x, y, rx, ry, rot) { c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a == null ? 0.7 : a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }

// ---------- arma na mão (eixo x = direção da lâmina) ----------
function vWeapon(c, w, H, t, second) {
  const M = H.wcol || '#dfe6f0';
  c.lineJoin = 'round';
  switch (w) {
    case 'katana': {
      cel(c, c => { rrect(c, -9, -2.2, 13, 4.4, 2); }, '#7a1420', { flat: true });
      c.strokeStyle = '#e8b040'; c.lineWidth = 1; c.beginPath(); for (let i = -7; i < 3; i += 3) { c.moveTo(i, -2); c.lineTo(i + 2, 2); } c.stroke();
      cel(c, c => ell(c, 5, 0, 2.2, 5), '#e0b040', { flat: true });
      cel(c, c => { c.moveTo(7, -2); c.quadraticCurveTo(30, -4.5, 50, -6.5); c.lineTo(46, -1); c.quadraticCurveTo(28, 1.2, 7, 2); c.closePath(); }, M, { shadow: c => c.rect(0, -1.5, 60, 6) });
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(9, -1.4); c.quadraticCurveTo(30, -3.6, 47, -5.6); c.stroke(); break; }
    case 'sword': {
      cel(c, c => rrect(c, -8, -2.5, 11, 5, 2), '#5a3a22', { flat: true });
      cel(c, c => rrect(c, 2, -8, 4, 16, 2), '#e0b040', { flat: true });
      cel(c, c => { c.moveTo(6, -3.5); c.lineTo(40, -3); c.lineTo(46, 0); c.lineTo(40, 3); c.lineTo(6, 3.5); c.closePath(); }, M, { shadow: c => c.rect(0, 0, 60, 6) });
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(8, -1.5); c.lineTo(40, -1.2); c.stroke(); break; }
    case 'dagger': {
      cel(c, c => rrect(c, -6, -2, 9, 4, 2), '#2a1e2a', { flat: true });
      cel(c, c => rrect(c, 2, -5, 3, 10, 1.5), '#c8a040', { flat: true });
      cel(c, c => { c.moveTo(5, -3); c.lineTo(22, -1.5); c.lineTo(27, 0); c.lineTo(22, 1.5); c.lineTo(5, 3); c.closePath(); }, M, { shadow: c => c.rect(0, 0, 40, 6) });
      c.strokeStyle = 'rgba(200,140,255,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(7, -1); c.lineTo(22, -0.5); c.stroke(); break; }
    case 'bow': {
      const pull = H._pull || 0;
      c.lineCap = 'round'; c.strokeStyle = VOUT; c.lineWidth = 6; c.beginPath(); c.moveTo(-2, -30); c.quadraticCurveTo(14, 0, -2, 30); c.stroke();
      c.strokeStyle = VF('#8a5a2c'); c.lineWidth = 3.6; c.stroke(); c.strokeStyle = VF('#c8904c'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1, -28); c.quadraticCurveTo(12, 0, -1, 28); c.stroke();
      cel(c, c => rrect(c, 1, -5, 7, 10, 2), '#3a5a2a', { flat: true });
      c.strokeStyle = '#f4ecd8'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-2, -30); c.lineTo(-2 - pull, 0); c.lineTo(-2, 30); c.stroke();
      if (pull > 0) { c.strokeStyle = VOUT; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-2 - pull, 0); c.lineTo(22, 0); c.stroke(); c.strokeStyle = '#d8b880'; c.lineWidth = 1.6; c.stroke(); cel(c, c => { c.moveTo(22, -3.5); c.lineTo(30, 0); c.lineTo(22, 3.5); c.closePath(); }, '#dfe6f0', { flat: true }); }
      c.lineCap = 'butt'; break; }
    case 'staff': {
      const gc = H.orb || '#60e0ff';
      cel(c, c => rrect(c, -16, -2.4, 56, 4.8, 2.4), '#5a3c24', { shadow: c => c.rect(-20, 0, 80, 5) });
      for (const x of [-4, 14, 32]) cel(c, c => rrect(c, x, -3.2, 3, 6.4, 1), '#e0b040', { flat: true });
      cel(c, c => { c.moveTo(38, -2); c.quadraticCurveTo(44, -11, 50, -6); c.moveTo(38, 2); c.quadraticCurveTo(44, 11, 50, 6); }, '#e0b040', { flat: true, line: false });
      c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 47, 0, 22 + Math.sin(t * 6) * 3, gc, 0.55); c.restore();
      cel(c, c => ell(c, 47, 0, 6.5, 6.5), gc, { hi: c => ell(c, 45, -2.5, 2.2, 2.2) });
      break; }
    case 'hammer': {
      cel(c, c => rrect(c, -10, -2.6, 46, 5.2, 2.5), '#6a4a2c', { shadow: c => c.rect(-20, 0, 80, 5) });
      cel(c, c => rrect(c, 30, -13, 15, 26, 3), '#e8eef4', { shadow: c => c.rect(38, -20, 20, 40), hi: c => c.rect(31, -12, 4, 24) });
      cel(c, c => rrect(c, 29, -4, 17, 8, 2), '#e0b040', { flat: true });
      c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 37, 0, 16, '#fff0a0', 0.25); c.restore(); break; }
    case 'spear': {
      cel(c, c => rrect(c, -18, -2, 64, 4, 2), '#6a4a2c', { shadow: c => c.rect(-20, 0, 80, 5) });
      cel(c, c => { c.moveTo(44, -5); c.lineTo(58, 0); c.lineTo(44, 5); c.closePath(); }, M, { shadow: c => c.rect(40, 0, 30, 8) });
      cel(c, c => rrect(c, 40, -3.5, 5, 7, 1), H.cloth || '#a83030', { flat: true }); break; }
    case 'axe': {
      cel(c, c => rrect(c, -10, -2.6, 44, 5.2, 2.5), '#5a3a22', { shadow: c => c.rect(-20, 0, 80, 5) });
      cel(c, c => { c.moveTo(26, -3); c.quadraticCurveTo(30, -20, 44, -18); c.quadraticCurveTo(38, 0, 44, 18); c.quadraticCurveTo(30, 20, 26, 3); c.closePath(); }, M, { shadow: c => c.rect(36, -30, 20, 60) }); break; }
    case 'crossbow': {
      cel(c, c => rrect(c, -8, -3, 30, 6, 2), '#5a3a22', { flat: true });
      c.strokeStyle = VOUT; c.lineWidth = 5; c.beginPath(); c.moveTo(18, -16); c.quadraticCurveTo(26, 0, 18, 16); c.stroke(); c.strokeStyle = VF('#8a8a96'); c.lineWidth = 2.6; c.stroke();
      c.strokeStyle = '#eee'; c.lineWidth = 1; c.beginPath(); c.moveTo(18, -16); c.lineTo(10, 0); c.lineTo(18, 16); c.stroke(); break; }
    case 'claw': break;
    case 'club': {
      cel(c, c => { c.moveTo(-6, -2); c.lineTo(20, -3); c.quadraticCurveTo(36, -9, 40, 0); c.quadraticCurveTo(36, 9, 20, 3); c.lineTo(-6, 2); c.closePath(); }, '#7a5230', { shadow: c => c.rect(-10, 0.5, 60, 10) });
      c.fillStyle = VF('#4a3220'); for (const [x, y] of [[26, -3], [32, 2], [36, -2]]) { c.beginPath(); c.arc(x, y, 1.4, 0, TAU); c.fill(); } break; }
    case 'torch': {
      cel(c, c => rrect(c, -6, -2, 30, 4, 2), '#6a4428', { flat: true });
      c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 30, -2, 18, '#ff9030', 0.8); c.restore();
      cel(c, c => { c.moveTo(24, -4); c.quadraticCurveTo(34, -10 + Math.sin(t * 14) * 2, 40, -2); c.quadraticCurveTo(34, 6, 24, 4); c.closePath(); }, '#ffb040', { flat: true, lw: 1.4 }); break; }
  }
}

// ---------- humanoide anime ----------
// H: visual (cores, cabelo, roupa, arma); S: estado (aim, move, ph, atk, hurt, t)
function drawHumanoid(c, x, y, H, S) {
  const sc = H.scale || 1, aim = S.aim || 0, fx = Math.cos(aim) >= 0 ? 1 : -1, back = Math.sin(aim) < -0.62 && !H.noBack;
  const t = S.t || 0, mv = S.move || 0, ph = S.ph || 0, la = fx > 0 ? aim : Math.PI - aim;
  FLASH = S.hurt > 0 ? Math.min(1, S.hurt) * 0.85 : 0;
  c.save(); c.translate(x, y);
  // sombra
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); ell(c, 0, 0, 17 * sc, 6 * sc); c.fill();
  c.scale(fx * sc, sc); c.lineJoin = 'round'; c.lineCap = 'round';
  const bob = mv > 0.1 ? Math.abs(Math.sin(ph)) * 2.2 : Math.sin(t * 2.4) * 0.8;
  const wav = Math.sin(t * 7 + ph) , lean = mv * 0.08;
  const skin = H.skin || '#f4d0b0', main = H.main || '#3a3450', sec = H.second || '#c03040', legs = H.legs || shadeH(main, -25), boots = H.boots || '#3a2a20';
  c.rotate(lean);
  // --- capa e cachecol atrás ---
  const capeWave = (k) => Math.sin(t * 5 + k) * (1.5 + mv * 3);
  if (H.cape && !back) cel(c, c => { c.moveTo(-10, -38 - bob); c.lineTo(9, -38 - bob); c.quadraticCurveTo(4 - mv * 6, -18, 0 - mv * 14 + capeWave(1), -2); c.lineTo(-18 - mv * 16 + capeWave(2), 0); c.quadraticCurveTo(-18 - mv * 8, -20, -10, -38 - bob); c.closePath(); }, H.cape, { x0: -30, shadow: c => c.rect(-40, -60, 30, 80) });
  if (H.scarf) { const tail = []; for (let i = 0; i <= 8; i++) tail.push([-6 - i * 3.6 - mv * i * 1.2, -37 - bob + i * (1.4 - mv) + Math.sin(t * 8 - i * 0.7) * (0.8 + i * 0.35)]);
    c.beginPath(); c.moveTo(tail[0][0], tail[0][1] - 3); for (const [a, b] of tail) c.lineTo(a, b - 3 + 0); for (let i = tail.length - 1; i >= 0; i--) c.lineTo(tail[i][0], tail[i][1] + 3 - i * 0.2); c.closePath(); c.fillStyle = VF(shadeH(H.scarf, -20)); c.fill(); c.lineWidth = 2; c.strokeStyle = VOUT; c.stroke(); }
  if (H.hair && (H.hs === 'long') && !back) hairBack(c, H, bob, t);
  if (H.quiver && !back) { cel(c, c => { c.save(); c.translate(-7, -44 - bob); c.rotate(-0.5); rrect(c, -3.5, -2, 7, 22, 2.5); c.restore(); }, '#7a4e2a', { flat: true }); for (let i = 0; i < 3; i++) { c.save(); c.translate(-7, -44 - bob); c.rotate(-0.5); c.fillStyle = VF(['#e04848', '#f0f0f0', '#e04848'][i]); c.beginPath(); c.moveTo(-3 + i * 3, -2); c.lineTo(-4 + i * 3, -9); c.lineTo(-1 + i * 3, -6); c.closePath(); c.fill(); c.restore(); } }
  // --- braço de trás ---
  const sw = mv > 0.1 ? Math.sin(ph) * 0.6 : Math.sin(t * 2.4) * 0.05;
  const armBack = () => { c.save(); c.translate(-8, -35 - bob); c.rotate(0.15 - sw); cel(c, c => rrect(c, -3.2, -2, 6.4, 16, 3.2), H.sleeve || shadeH(main, -10), { x0: 0 }); cel(c, c => ell(c, 0, 15, 3.4, 3.4), H.glove || skin, { flat: true }); if (H.weapon2 && !back) { c.translate(0, 15); c.rotate(1.2); vWeapon(c, H.weapon2, H, t, true); } c.restore(); };
  if (!back) armBack();
  // --- pernas ---
  const leg = (sx, a, col) => { c.save(); c.translate(sx, -18); c.rotate(a); cel(c, c => rrect(c, -3.6, -2, 7.2, 14, 3), col, { x0: 0.5 }); cel(c, c => { rrect(c, -4.2, 9, 9.5, 8, 3); }, boots, { x0: 1, hi: c => c.rect(-4, 9, 9, 2) }); c.restore(); };
  const ls = mv > 0.1 ? Math.sin(ph) * 0.55 : 0;
  if (H.robe) { cel(c, c => { c.moveTo(-10, -24 - bob); c.lineTo(10, -24 - bob); c.lineTo(15 + ls * 3, -1); c.quadraticCurveTo(0, 2, -15 + ls * 3, -1); c.closePath(); }, H.robeCol || main, { x0: 2 }); c.fillStyle = VF(H.trim || '#e0b040'); c.fillRect(-2, -24 - bob, 4, 23); c.beginPath(); c.moveTo(-15 + ls * 3, -1); c.quadraticCurveTo(0, 2, 15 + ls * 3, -1); c.lineWidth = 3; c.strokeStyle = VF(H.trim || '#e0b040'); c.stroke();
    cel(c, c => rrect(c, -9 + ls * 4, -4, 8, 5, 2.5), boots, { flat: true }); cel(c, c => rrect(c, 2 - ls * 4, -4, 8, 5, 2.5), boots, { flat: true }); }
  else { leg(-4.5, ls, shadeH(legs, -14)); leg(4.5, -ls, legs); if (H.skirt) cel(c, c => { c.moveTo(-10, -22 - bob); c.lineTo(10, -22 - bob); c.lineTo(12, -10); c.lineTo(-12, -10); c.closePath(); }, H.skirt, { x0: 2 }); }
  // --- tronco ---
  c.translate(0, -bob);
  const torso = c => { c.moveTo(-11, -38); c.quadraticCurveTo(0, -41, 11, -38); c.lineTo(9, -18); c.quadraticCurveTo(0, -16, -9, -18); c.closePath(); };
  cel(c, torso, main, { x0: 1.5, hi: c => c.rect(-11, -40, 4, 20) });
  // detalhes da roupa
  c.save(); c.beginPath(); torso(c); c.clip();
  if (H.plate) { c.fillStyle = VF(shadeH(main, 30)); c.beginPath(); c.moveTo(-8, -36); c.quadraticCurveTo(0, -39, 8, -36); c.lineTo(6, -26); c.quadraticCurveTo(0, -23, -6, -26); c.closePath(); c.fill(); c.strokeStyle = VOUT; c.lineWidth = 1.2; c.stroke(); }
  if (H.vest) { c.fillStyle = VF(H.vest); c.fillRect(-11, -40, 7, 24); c.fillRect(4, -40, 7, 24); }
  if (H.tabard) { c.fillStyle = VF(H.tabard); c.fillRect(-4.5, -40, 9, 26); c.strokeStyle = VF(H.trim || '#e0b040'); c.lineWidth = 1.4; c.strokeRect(-4.5, -40, 9, 26); }
  if (H.emblem) { c.fillStyle = VF(H.emblem); c.beginPath(); c.arc(0, -30, 3.5, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.fillRect(Math.cos(a) * 5 - 0.8, -30 + Math.sin(a) * 5 - 0.8, 1.6, 1.6); } }
  if (H.cords) { c.strokeStyle = VF(H.cords); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, -36); c.lineTo(5, -26); c.moveTo(6, -36); c.lineTo(-5, -26); c.stroke(); }
  if (H.rune) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -30, 9, H.rune, 0.6 + Math.sin(t * 4) * 0.2); c.restore(); c.strokeStyle = VF(H.rune); c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -35); c.lineTo(4, -30); c.lineTo(0, -25); c.lineTo(-4, -30); c.closePath(); c.stroke(); }
  if (H.strap) { c.strokeStyle = VF('#4a2e18'); c.lineWidth = 3; c.beginPath(); c.moveTo(9, -40); c.lineTo(-9, -20); c.stroke(); }
  if (H.tatter) { c.fillStyle = VF(shadeH(main, -30)); for (let i = -9; i < 9; i += 4) { c.beginPath(); c.moveTo(i, -18); c.lineTo(i + 2, -24); c.lineTo(i + 4, -18); c.fill(); } }
  c.restore();
  // cinto
  cel(c, c => rrect(c, -10, -23, 20, 4.5, 1.5), H.belt || '#4a3022', { flat: true }); cel(c, c => rrect(c, -2.5, -23.5, 5, 5.5, 1), H.buckle || '#e0b040', { flat: true });
  if (H.sash) { c.fillStyle = VF(H.sash); c.beginPath(); c.moveTo(-3, -20); c.quadraticCurveTo(-8 + wav, -12, -6 + wav * 2, -6); c.lineTo(-2 + wav, -7); c.quadraticCurveTo(-3, -13, 1, -20); c.closePath(); c.fill(); c.lineWidth = 1.6; c.strokeStyle = VOUT; c.stroke(); }
  if (H.collar) { cel(c, c => { c.moveTo(-9, -38); c.lineTo(-7, -44); c.lineTo(-2, -39); c.closePath(); c.moveTo(9, -38); c.lineTo(7, -44); c.lineTo(2, -39); c.closePath(); }, H.collar, { flat: true }); }
  // ombreiras
  if (H.pads) { for (const s of [-1, 1]) cel(c, c => ell(c, s * 11, -37, 6.5, 5, s * 0.3), H.pads, { shadow: c => c.rect(s > 0 ? 9 : -20, -45, 20, 20), hi: c => ell(c, s * 11 - 2, -39, 2.5, 1.6) }); if (H.padTrim) { c.strokeStyle = VF(H.padTrim); c.lineWidth = 1.6; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 11, -37, 6.5, 5, s * 0.3, 0.2, Math.PI - 0.2); c.stroke(); } } }
  if (H.mantle) cel(c, c => { c.moveTo(-13, -36); c.quadraticCurveTo(0, -44, 13, -36); c.lineTo(9, -30); c.quadraticCurveTo(0, -27, -9, -30); c.closePath(); }, H.mantle, { x0: 2 });
  // cachecol na frente
  if (H.scarf) cel(c, c => { rrect(c, -10, -42, 20, 7, 3.5); }, H.scarf, { x0: 3, hi: c => c.rect(-9, -42, 18, 2) });
  // --- cabeça ---
  if (back) { armFront(); }
  if (H.hood) cel(c, c => ell(c, -1, -56, 19.5, 19), H.hood, { x0: 4 });
  else if (H.hair && H.hs !== 'none') { if (back && H.hs === 'long') hairBack(c, H, 0, t); }
  cel(c, c => { ell(c, 0, -54, 15, 14.5); }, skin, { shadow: c => ell(c, 6, -50, 12, 13), dark: -28 });
  if (!back) {
    // orelha
    if (!H.hood) cel(c, c => ell(c, -12.5, -52, 3, 4), skin, { flat: true });
    face(c, H, S, t);
  }
  hairFront(c, H, back, t);
  headgear(c, H, back, t);
  if (!back) armFront();
  c.restore();
  FLASH = 0;
  // braço da frente + arma (definido aqui para fechar sobre as variáveis)
  function armFront() {
    let a = la, ext = 0; const k = S.atkKind || 'melee', p = S.atk;
    if (p >= 0 && p <= 1) {
      if (k === 'melee') { const e = easeOut(p); a = la - 1.7 + e * 3.2; ext = Math.sin(p * Math.PI) * 3; }
      else if (k === 'thrust') { a = la; ext = Math.sin(p * Math.PI) * 10; }
      else if (k === 'slam') { a = la - 2.2 + easeOut(p) * 2.6; }
      else if (k === 'shoot' || k === 'cast') { a = la; ext = 2; }
    } else if (H.wpn === 'bow' || H.wpn === 'crossbow') a = la; else if (H.wpn === 'staff') a = -1.25 + Math.sin(t * 2) * 0.05; else a = 0.9 + sw * 0.4;
    H._pull = (k === 'shoot' && p >= 0 && p <= 1) ? 10 * (1 - p) : 0;
    c.save(); c.translate(8, -35 - (back ? 0 : 0)); c.rotate(a - Math.PI / 2);
    cel(c, c => rrect(c, -3.2, -2, 6.4, 15 + ext, 3.2), H.sleeve || main, { x0: 0.5 }); cel(c, c => ell(c, 0, 15 + ext, 3.6, 3.6), H.glove || skin, { flat: true });
    c.translate(0, 15 + ext); c.rotate(Math.PI / 2 + (H.wpn === 'staff' && !(p >= 0 && p <= 1) ? 0 : 0));
    if (H.wpn) vWeapon(c, H.wpn, H, t);
    c.restore();
    if (H.shield && !back) { c.save(); c.translate(-12, -28); cel(c, c => { c.moveTo(-8, -10); c.lineTo(8, -10); c.lineTo(8, 2); c.quadraticCurveTo(0, 13, -8, 2); c.closePath(); }, H.shield, { x0: 1, hi: c => c.rect(-7, -9, 3, 12) }); c.strokeStyle = VF('#f0c840'); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 6); c.moveTo(-5, -2); c.lineTo(5, -2); c.stroke(); c.restore(); }
  }
}
function face(c, H, S, t) {
  const ey = -50, lx = 2.5, look = Math.sin(S.aim || 0) * 0.9, eyeC = H.eye || '#3a7ad8';
  if (H.undead) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, -3 + lx, ey, 7, H.glowEye || '#80f0ff', 0.9); glow(c, 7 + lx, ey, 7, H.glowEye || '#80f0ff', 0.9); c.restore(); c.fillStyle = H.glowEye || '#80f0ff'; c.beginPath(); ell(c, -3 + lx, ey, 2.4, 1.6); ell(c, 7 + lx, ey, 2.4, 1.6); c.fill(); c.strokeStyle = VOUT; c.lineWidth = 1.6; c.beginPath(); c.moveTo(lx - 1, -42); c.lineTo(lx + 5, -42); c.stroke(); return; }
  const blink = (Math.sin(t * 0.9 + (H.seed || 0)) > 0.985);
  for (const [ex, w] of [[-3.5 + lx, 4.3], [6.8 + lx, 4.0]]) {
    if (blink) { c.strokeStyle = VOUT; c.lineWidth = 2; c.beginPath(); c.moveTo(ex - w, ey + 1); c.quadraticCurveTo(ex, ey + 3, ex + w, ey + 1); c.stroke(); continue; }
    c.fillStyle = '#ffffff'; c.beginPath(); ell(c, ex, ey, w, 5.4); c.fill();
    const g = c.createLinearGradient(0, ey - 5, 0, ey + 5); g.addColorStop(0, shadeH(eyeC, -70)); g.addColorStop(0.55, eyeC); g.addColorStop(1, shadeH(eyeC, 60));
    c.fillStyle = g; c.beginPath(); ell(c, ex + 0.9, ey + 0.6 + look, w * 0.72, 4.7); c.fill();
    c.fillStyle = '#120a18'; c.beginPath(); ell(c, ex + 1, ey + 0.5 + look, w * 0.32, 2.4); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); ell(c, ex - 0.6, ey - 2 + look, 1.5, 1.6); c.fill(); c.beginPath(); ell(c, ex + 2.2, ey + 2.6 + look, 0.8, 0.8); c.fill();
    // cílio de cima grosso com ponta
    c.strokeStyle = VOUT; c.lineWidth = 2.4; c.beginPath(); c.moveTo(ex - w - 0.6, ey - 1.5); c.quadraticCurveTo(ex, ey - 7.2, ex + w + 0.4, ey - 3.2); c.stroke();
    if (H.fem) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(ex + w, ey - 3.4); c.lineTo(ex + w + 2.2, ey - 5); c.stroke(); }
    c.lineWidth = 1; c.strokeStyle = 'rgba(27,18,38,.5)'; c.beginPath(); c.moveTo(ex - w + 1, ey + 5); c.quadraticCurveTo(ex, ey + 6, ex + w - 1, ey + 4.6); c.stroke();
  }
  // sobrancelhas
  c.strokeStyle = shadeH(H.hair || '#3a2a20', -30); c.lineWidth = 1.7; c.beginPath();
  if (H.angry) { c.moveTo(-7 + lx, -59); c.lineTo(-1 + lx, -57); c.moveTo(4 + lx, -57); c.lineTo(10 + lx, -59); } else { c.moveTo(-7 + lx, -58.5); c.quadraticCurveTo(-4 + lx, -60, -1 + lx, -58.5); c.moveTo(4 + lx, -58.5); c.quadraticCurveTo(7 + lx, -60, 10 + lx, -58.5); }
  c.stroke();
  // boca e bochechas
  c.strokeStyle = VOUT; c.lineWidth = 1.4; c.beginPath();
  if (S.hurt > 0.3) { c.fillStyle = '#6a1a2a'; c.beginPath(); ell(c, 2 + lx, -42.5, 2, 1.6); c.fill(); }
  else { c.moveTo(0 + lx, -42.5); c.quadraticCurveTo(2 + lx, H.angry ? -43.5 : -41.5, 4 + lx, -42.5); c.stroke(); }
  if (H.fem || H.blush) { c.fillStyle = 'rgba(255,110,130,.35)'; c.beginPath(); ell(c, -6 + lx, -45, 2.8, 1.5); ell(c, 10 + lx, -45, 2.6, 1.5); c.fill(); }
  if (H.beard) cel(c, c => { c.moveTo(-12, -48); c.quadraticCurveTo(-10, -34, 2, -32); c.quadraticCurveTo(14, -34, 14, -48); c.quadraticCurveTo(8, -42, 2, -42); c.quadraticCurveTo(-6, -42, -12, -48); c.closePath(); }, H.beard, { x0: 4 });
  if (H.mask) cel(c, c => { c.moveTo(-14, -47); c.quadraticCurveTo(2, -49, 15, -47); c.quadraticCurveTo(14, -40, 2, -38.5); c.quadraticCurveTo(-11, -40, -14, -47); c.closePath(); }, H.mask, { x0: 6, hi: c => c.rect(-14, -48, 30, 1.6) });
}
function hairBack(c, H, bob, t) {
  const hr = H.hair, sw = Math.sin(t * 2) * 1.2;
  cel(c, c => { c.moveTo(-15, -62); c.quadraticCurveTo(-21, -40, -16 + sw, -24); c.lineTo(-10 + sw, -27); c.lineTo(-6 + sw, -22); c.lineTo(0 + sw, -27); c.lineTo(6 + sw, -23); c.lineTo(12 + sw, -27); c.quadraticCurveTo(19, -42, 15, -62); c.closePath(); }, hr, { x0: 3, dark: -34 });
}
function hairFront(c, H, back, t) {
  if (!H.hair || H.hs === 'none' || H.hood || H.helmFull || (H.helm && H.hs !== 'long' && H.hs !== 'pony')) return;
  const hr = H.hair, hs = H.hs || 'short';
  if (hs === 'pony' && !back) { const sw = Math.sin(t * 3) * 2; cel(c, c => { c.moveTo(-12, -64); c.quadraticCurveTo(-28 + sw, -62, -26 + sw, -40); c.quadraticCurveTo(-24 + sw, -32, -20 + sw * 1.4, -28); c.quadraticCurveTo(-18, -44, -8, -60); c.closePath(); }, hr, { x0: -22, dark: -34 }); }
  // massa de cima
  const cap = c => {
    if (hs === 'spiky') { c.moveTo(-16.5, -48); c.lineTo(-24, -56); c.lineTo(-17, -60); c.lineTo(-27, -70); c.lineTo(-13, -69); c.lineTo(-17, -83); c.lineTo(-4, -72); c.lineTo(0, -89); c.lineTo(6, -72); c.lineTo(15, -84); c.lineTo(13, -68); c.lineTo(24, -71); c.lineTo(17, -59); c.lineTo(22, -53); c.lineTo(16.5, -48); }
    else { c.moveTo(-16.5, -48); c.bezierCurveTo(-21, -66, -12, -74, 1, -73.5); c.bezierCurveTo(14, -73, 21, -64, 16.5, -48); }
    if (back) { c.lineTo(17, -40); c.quadraticCurveTo(0, -36, -17, -40); c.closePath(); return; }
    // franja em pontas (deixa os olhos livres)
    c.lineTo(15, -52); c.lineTo(12.5, -50); c.lineTo(10.5, -57); c.lineTo(7.5, -52); c.lineTo(5, -58.5); c.lineTo(2, -53); c.lineTo(-1, -59); c.lineTo(-4.5, -53); c.lineTo(-7, -58); c.lineTo(-10.5, -51); c.lineTo(-12, -56); c.lineTo(-15, -47); c.closePath();
  };
  cel(c, cap, hr, { shadow: c => { c.rect(4, -100, 40, 70); }, dark: -34, hi: c => { c.moveTo(-12, -63); c.quadraticCurveTo(-4, -70, 6, -68); c.quadraticCurveTo(-3, -66, -11, -60); c.closePath(); } });
  // anel de brilho
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.ellipse(-1, -60, 11, 6, -0.15, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
  if (!back) { // mechas laterais
    const sl = hs === 'long' ? 16 : hs === 'spiky' ? 8 : 10;
    cel(c, c => { c.moveTo(-16.5, -56); c.quadraticCurveTo(-19, -46, -16, -42 + sl * 0.3 - 4); c.lineTo(-13, -46 + sl); c.quadraticCurveTo(-13, -50, -12, -55); c.closePath(); }, hr, { x0: -12, dark: -30 });
    cel(c, c => { c.moveTo(16, -56); c.quadraticCurveTo(19, -46, 17, -40); c.lineTo(14, -46 + sl); c.quadraticCurveTo(13.5, -50, 12, -55); c.closePath(); }, hr, { x0: 15, dark: -30 });
  }
}
function headgear(c, H, back, t) {
  if (H.hood) { // capuz: aro em volta do rosto
    cel(c, c => { c.moveTo(-20, -44); c.bezierCurveTo(-24, -76, 22, -80, 19, -44); c.quadraticCurveTo(17, -36, 13, -36); if (!back) { c.quadraticCurveTo(15, -58, 2, -64); c.quadraticCurveTo(-13, -60, -12, -38); } c.quadraticCurveTo(-18, -38, -20, -44); c.closePath(); }, H.hood, { x0: 6, hi: c => { c.moveTo(-16, -60); c.quadraticCurveTo(-6, -74, 6, -72); c.lineTo(-14, -56); c.closePath(); } });
  }
  if (H.helm) { cel(c, c => { c.moveTo(-17, -50); c.bezierCurveTo(-19, -74, 19, -76, 17, -50); c.lineTo(17, -40); c.lineTo(12, -40); c.lineTo(12, -52); c.lineTo(-11, -52); c.lineTo(-11, -40); c.lineTo(-17, -40); c.closePath(); }, H.helm, { x0: 4, hi: c => { c.moveTo(-13, -60); c.quadraticCurveTo(-6, -70, 4, -70); c.lineTo(-11, -56); c.closePath(); } });
    if (!back) { c.fillStyle = VF(shadeH(H.helm, -20)); c.fillRect(1, -53, 3, 10); c.strokeStyle = VOUT; c.lineWidth = 1.4; c.strokeRect(1, -53, 3, 10); }
    if (H.plume) { const sw = Math.sin(t * 6) * 2; cel(c, c => { c.moveTo(-2, -72); c.quadraticCurveTo(-10 + sw, -86, -22 + sw, -80); c.quadraticCurveTo(-12, -78, -6, -68); c.closePath(); }, H.plume, { x0: -12 }); }
    if (H.horns) for (const s of [-1, 1]) cel(c, c => { c.moveTo(s * 14, -62); c.quadraticCurveTo(s * 26, -66, s * 24, -82); c.quadraticCurveTo(s * 20, -70, s * 11, -67); c.closePath(); }, '#e8dcc0', { flat: true });
  }
  if (H.wiz) { const C = H.wiz; cel(c, c => { c.moveTo(-25, -58); c.quadraticCurveTo(0, -66, 25, -58); c.quadraticCurveTo(0, -50, -25, -58); c.closePath(); }, shadeH(C, -10), { flat: true });
    cel(c, c => { c.moveTo(-14, -60); c.quadraticCurveTo(-6, -86, 4, -104); c.quadraticCurveTo(10, -100, 18, -96); c.quadraticCurveTo(10, -92, 8, -88); c.quadraticCurveTo(12, -74, 14, -60); c.closePath(); }, C, { x0: 4, hi: c => { c.moveTo(-10, -62); c.quadraticCurveTo(-4, -80, 2, -96); c.lineTo(-2, -64); c.closePath(); } });
    c.fillStyle = VF('#e8c050'); c.fillRect(-13, -64, 27, 3.5); c.strokeStyle = VOUT; c.lineWidth = 1.2; c.strokeRect(-13, -64, 27, 3.5); }
  if (H.crown) { const C = H.crownCol || '#f0c840'; cel(c, c => { c.moveTo(-11, -66); c.lineTo(-12, -76); c.lineTo(-6, -71); c.lineTo(0, -80); c.lineTo(6, -71); c.lineTo(12, -76); c.lineTo(11, -66); c.closePath(); }, C, { x0: 3, hi: c => c.rect(-11, -68, 22, 2) }); if (!back) { c.fillStyle = '#e83a4a'; c.beginPath(); c.arc(0, -70, 1.8, 0, TAU); c.fill(); } }
  if (H.headband && !back) { cel(c, c => { c.moveTo(-17, -57); c.quadraticCurveTo(0, -61, 17, -57); c.lineTo(17, -53); c.quadraticCurveTo(0, -57, -17, -53); c.closePath(); }, H.headband, { flat: true }); cel(c, c => rrect(c, -3, -60, 10, 6, 1.5), '#c8d0dc', { hi: c => c.rect(-2, -60, 8, 1.5) }); }
  if (H.headband) { const w = Math.sin(t * 9); c.fillStyle = VF(H.headband); c.beginPath(); c.moveTo(-16, -56); c.quadraticCurveTo(-24, -54 + w * 2, -32, -50 + w * 3); c.lineTo(-30, -47 + w * 3); c.quadraticCurveTo(-22, -51 + w, -16, -53); c.closePath(); c.fill(); c.lineWidth = 1.5; c.strokeStyle = VOUT; c.stroke(); }
  if (H.circlet && !back) { c.strokeStyle = VF('#e8c050'); c.lineWidth = 2; c.beginPath(); c.moveTo(-16, -57); c.quadraticCurveTo(0, -61, 16, -57); c.stroke(); c.fillStyle = VF(H.circlet); c.beginPath(); ell(c, 2, -59.5, 2.4, 3); c.fill(); c.strokeStyle = VOUT; c.lineWidth = 1.2; c.stroke(); }
  if (H.ears && !back) cel(c, c => { c.moveTo(-12, -60); c.lineTo(-24, -68); c.lineTo(-14, -54); c.closePath(); }, H.skin || '#f4d0b0', { flat: true });
}

// ---------- lobo / fera ----------
function drawWolf(c, x, y, B, S) {
  const sc = B.scale || 1, fx = Math.cos(S.aim || 0) >= 0 ? 1 : -1, t = S.t || 0, ph = S.ph || 0, mv = S.move || 0;
  FLASH = S.hurt > 0 ? Math.min(1, S.hurt) * 0.85 : 0;
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); ell(c, 0, 0, 22 * sc, 6 * sc); c.fill(); c.scale(fx * sc, sc); c.lineJoin = 'round';
  const col = B.col || '#8a8e9a', bob = Math.abs(Math.sin(ph)) * 2 * mv, lg = Math.sin(ph) * 0.6 * mv;
  const legW = (lx, a, cc) => { c.save(); c.translate(lx, -12); c.rotate(a); cel(c, c => rrect(c, -2.6, 0, 5.2, 13, 2.5), cc, { flat: true }); c.restore(); };
  legW(-11, lg, shadeH(col, -30)); legW(8, -lg, shadeH(col, -30));
  cel(c, c => { c.moveTo(-20, -18 - bob); c.quadraticCurveTo(-30, -30, -34 + Math.sin(t * 8) * 3, -26); c.quadraticCurveTo(-26, -22, -18, -14 - bob); c.closePath(); }, col, { flat: true });
  cel(c, c => ell(c, -2, -18 - bob, 19, 9), col, { shadow: c => c.rect(-30, -16 - bob, 60, 20), hi: c => ell(c, -6, -24 - bob, 10, 2.5) });
  legW(-7, -lg, col); legW(11, lg, col);
  c.translate(0, -bob);
  cel(c, c => { c.moveTo(12, -26); c.quadraticCurveTo(22, -34, 30, -26); c.lineTo(36, -22); c.quadraticCurveTo(34, -16, 26, -16); c.quadraticCurveTo(16, -14, 12, -20); c.closePath(); }, col, { shadow: c => c.rect(10, -20, 30, 10) });
  cel(c, c => { c.moveTo(16, -28); c.lineTo(17, -38); c.lineTo(22, -30); c.closePath(); c.moveTo(22, -29); c.lineTo(25, -38); c.lineTo(27, -28); c.closePath(); }, shadeH(col, -10), { flat: true });
  c.fillStyle = B.eye || '#ffd040'; c.beginPath(); ell(c, 26, -25, 2, 1.4); c.fill(); c.fillStyle = VOUT; c.beginPath(); ell(c, 35.5, -21.5, 1.6, 1.4); c.fill();
  if (B.glow) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 26, -25, 8, B.glow, 0.8); c.restore(); }
  c.restore(); FLASH = 0;
}

// ---------- cenário (pré-desenhado em canvas) ----------
const propCache = {};
function propSprite(kind, v, res) {
  res = res || 1; const key = kind + v + '@' + res; if (propCache[key]) return propCache[key];
  const R = (() => { let s = (v + 1) * 9973 + kind.length * 31; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  let w = 140, h = 170, ax = 70, ay = 160; const D = PROP_DIM[kind]; if (D) [w, h, ax, ay] = D; const [cn, c] = mkCanvas(w * res, h * res); c.scale(res, res); c.lineJoin = 'round';
  c.translate(ax, ay); FLASH = 0;
  const blob = (x, y, r, col) => cel(c, c => ell(c, x, y, r, r * 0.92), col, { shadow: c => ell(c, x + r * 0.4, y + r * 0.35, r * 0.95, r * 0.8), hi: c => ell(c, x - r * 0.35, y - r * 0.4, r * 0.45, r * 0.3), lw: 2.6 });
  c.fillStyle = 'rgba(0,0,0,.25)';
  switch (kind) {
    case 'oak': case 'maple': case 'bigtree': case 'blossom': {
      const leaf = { oak: '#4f9a3c', maple: '#d0603a', bigtree: '#2f7a44', blossom: '#f0a0c0' }[kind], s = kind === 'bigtree' ? 1.25 : 1;
      c.beginPath(); ell(c, 0, 0, 34 * s, 11 * s); c.fill();
      cel(c, c => { c.moveTo(-7, 0); c.quadraticCurveTo(-5, -30, -3, -50 * s); c.lineTo(5, -50 * s); c.quadraticCurveTo(6, -30, 8, 0); c.closePath(); }, '#6a4428', { x0: 1 });
      for (let i = 0; i < 7; i++) { const a = R() * TAU, r = R() * 18 * s; blob(Math.cos(a) * r * 1.3, -70 * s + Math.sin(a) * r * 0.7, (20 + R() * 10) * s, shadeH(leaf, (R() - 0.5) * 24)); }
      blob(0, -80 * s, 22 * s, shadeH(leaf, 12));
      if (kind === 'oak' && R() < 0.5) for (let i = 0; i < 5; i++) { c.fillStyle = '#e84a3a'; c.beginPath(); c.arc((R() - 0.5) * 50, -60 - R() * 40, 2.6, 0, TAU); c.fill(); }
      break; }
    case 'pine': case 'snowpine': {
      c.beginPath(); ell(c, 0, 0, 26, 9); c.fill(); cel(c, c => rrect(c, -5, -24, 10, 24, 2), '#5a3a22', { x0: 1 });
      for (let i = 0; i < 4; i++) { const yy = -22 - i * 26, ww = 38 - i * 8; cel(c, c => { c.moveTo(-ww, yy); c.quadraticCurveTo(0, yy + 6, ww, yy); c.lineTo(0, yy - 46 + i * 4); c.closePath(); }, kind === 'snowpine' ? '#2e6a52' : '#2e7a4a', { x0: 2, lw: 2.6 }); if (kind === 'snowpine') { c.fillStyle = '#f4f8fc'; c.beginPath(); c.moveTo(-ww * 0.55, yy - 18 + i * 2); c.lineTo(0, yy - 46 + i * 4); c.lineTo(ww * 0.55, yy - 18 + i * 2); c.quadraticCurveTo(0, yy - 22, -ww * 0.55, yy - 18 + i * 2); c.fill(); } }
      break; }
    case 'dead': {
      c.beginPath(); ell(c, 0, 0, 22, 8); c.fill();
      c.strokeStyle = VOUT; c.lineCap = 'round'; const br = (x, y, a, l, wd) => { if (l < 8) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.lineWidth = wd + 2.5; c.strokeStyle = VOUT; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); c.lineWidth = wd; c.strokeStyle = '#5a4a4a'; c.stroke(); br(x2, y2, a - 0.5 - R() * 0.3, l * 0.7, wd * 0.7); br(x2, y2, a + 0.5 + R() * 0.3, l * 0.68, wd * 0.7); };
      br(0, 0, -Math.PI / 2, 52, 8); break; }
    case 'palm': {
      c.beginPath(); ell(c, 0, 0, 24, 8); c.fill();
      cel(c, c => { c.moveTo(-5, 0); c.quadraticCurveTo(-14, -60, 6, -110); c.lineTo(12, -108); c.quadraticCurveTo(-4, -60, 5, 0); c.closePath(); }, '#8a6a42', { x0: 1 });
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.55; cel(c, c => { c.moveTo(9, -110); c.quadraticCurveTo(9 + Math.cos(a - 0.3) * 30, -110 + Math.sin(a - 0.3) * 30 - 10, 9 + Math.cos(a) * 52, -110 + Math.sin(a) * 40 + 18); c.quadraticCurveTo(9 + Math.cos(a + 0.2) * 26, -110 + Math.sin(a + 0.2) * 22, 9, -106); c.closePath(); }, '#4a9a48', { flat: true }); }
      break; }
    case 'rock': case 'snowrock': case 'ashrock': {
      const col = kind === 'ashrock' ? '#4a4248' : '#8a8478', s = 0.7 + R() * 0.7;
      c.beginPath(); ell(c, 0, 0, 30 * s, 9 * s); c.fill();
      cel(c, c => { c.moveTo(-28 * s, 0); c.lineTo(-22 * s, -22 * s); c.lineTo(-6 * s, -32 * s); c.lineTo(14 * s, -28 * s); c.lineTo(28 * s, -10 * s); c.lineTo(24 * s, 0); c.closePath(); }, col, { shadow: c => c.rect(4 * s, -40, 50, 50), hi: c => { c.moveTo(-20 * s, -20 * s); c.lineTo(-6 * s, -30 * s); c.lineTo(0, -24 * s); c.lineTo(-14 * s, -16 * s); c.closePath(); }, lw: 2.6 });
      if (kind === 'snowrock') { c.fillStyle = '#f4f8fc'; c.beginPath(); c.moveTo(-22 * s, -22 * s); c.lineTo(-6 * s, -32 * s); c.lineTo(14 * s, -28 * s); c.quadraticCurveTo(0, -22 * s, -22 * s, -22 * s); c.fill(); }
      if (kind === 'ashrock') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ff7030'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-10 * s, -4); c.lineTo(-2 * s, -16 * s); c.lineTo(8 * s, -12 * s); c.stroke(); c.restore(); }
      break; }
    case 'crystal': {
      c.beginPath(); ell(c, 0, 0, 22, 7); c.fill();
      for (const [x, hh, a] of [[-9, 40, -0.25], [4, 58, 0.05], [13, 34, 0.35]]) { c.save(); c.translate(x, 0); c.rotate(a); cel(c, c => { c.moveTo(-6, 0); c.lineTo(-6, -hh + 10); c.lineTo(0, -hh); c.lineTo(6, -hh + 10); c.lineTo(6, 0); c.closePath(); }, '#7ad8ff', { shadow: c => c.rect(0, -80, 10, 80), hi: c => c.rect(-5, -hh + 10, 2, hh - 12) }); c.restore(); }
      break; }
    case 'pillar': {
      c.beginPath(); ell(c, 0, 0, 22, 7); c.fill(); const hh = 50 + R() * 50;
      cel(c, c => rrect(c, -13, -hh, 26, hh, 2), '#b8b0a0', { shadow: c => c.rect(4, -200, 20, 220), hi: c => c.rect(-12, -hh, 4, hh) });
      for (let y = -hh + 10; y < 0; y += 12) { c.strokeStyle = 'rgba(27,18,38,.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-13, y); c.lineTo(13, y); c.stroke(); }
      cel(c, c => rrect(c, -17, -hh - 8, 34, 9, 2), '#c8c0b0', { x0: 6 }); cel(c, c => rrect(c, -16, -6, 32, 7, 2), '#a8a090', { x0: 6 });
      c.fillStyle = '#5a8a3a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-12 + R() * 24, -R() * hh * 0.6, 3 + R() * 3, 0, TAU); c.fill(); }
      break; }
    case 'bush': { c.beginPath(); ell(c, 0, 0, 24, 7); c.fill(); for (let i = 0; i < 4; i++) blob(-14 + i * 9, -10 - R() * 6, 11 + R() * 4, shadeH('#4a8a3a', (R() - 0.5) * 20)); if (R() < 0.6) for (let i = 0; i < 4; i++) { c.fillStyle = ['#f06080', '#f0f0f0', '#f0d040'][v % 3]; c.beginPath(); c.arc(-14 + R() * 28, -10 - R() * 12, 2.4, 0, TAU); c.fill(); } break; }
    case 'mushroom': { c.beginPath(); ell(c, 0, 0, 16, 5); c.fill(); for (const [x, s2] of [[-6, 1], [7, 0.7]]) { cel(c, c => rrect(c, x - 3 * s2, -14 * s2, 6 * s2, 14 * s2, 2), '#f0e8d8', { flat: true }); cel(c, c => { c.moveTo(x - 12 * s2, -12 * s2); c.quadraticCurveTo(x, -30 * s2, x + 12 * s2, -12 * s2); c.closePath(); }, '#d84a4a', { x0: x + 2 }); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 3 * s2, -19 * s2, 2 * s2, 0, TAU); c.arc(x + 4 * s2, -16 * s2, 1.6 * s2, 0, TAU); c.fill(); } break; }
    case 'banner': { const col = ['#d03040', '#3a6ad0', '#e0b040', '#40a050'][v % 4]; c.beginPath(); ell(c, 0, 0, 12, 4); c.fill(); cel(c, c => rrect(c, -2, -110, 4, 110, 2), '#5a3a22', { flat: true }); cel(c, c => { c.moveTo(2, -104); c.lineTo(34, -104); c.lineTo(34, -62); c.lineTo(18, -70); c.lineTo(2, -62); c.closePath(); }, col, { x0: 22 }); c.fillStyle = '#f0c840'; c.beginPath(); c.arc(18, -88, 6, 0, TAU); c.fill(); break; }
    case 'tent': { c.beginPath(); ell(c, 0, 0, 46, 12); c.fill(); cel(c, c => { c.moveTo(-42, 0); c.lineTo(0, -62); c.lineTo(42, 0); c.closePath(); }, v === 1 ? '#d8c8a0' : '#b84a3a', { x0: 0 }); cel(c, c => { c.moveTo(-10, 0); c.lineTo(0, -40); c.lineTo(10, 0); c.closePath(); }, '#3a2a20', { flat: true }); break; }
    default: propExtra(kind, c, v, R, blob);
  }
  propCache[key] = { cn, ax, ay, res }; return propCache[key];
}
function drawProp(c, p) { const s = propSprite(p.kind, p.v, p.res); const r = s.res; c.drawImage(s.cn, p.x - s.ax * p.s, p.y - s.ay * p.s, s.cn.width / r * p.s, s.cn.height / r * p.s); }

// ---------- ícones (habilidades, dons) ----------
function drawIcon(c, id, S, col) {
  c.save(); c.clearRect(0, 0, S, S); c.translate(S / 2, S / 2); const k = S / 64; c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round'; FLASH = 0;
  const C = col || '#e8c060';
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, 30, C, 0.35); c.restore();
  const st = (w, cc) => { c.lineWidth = w; c.strokeStyle = cc; c.stroke(); };
  switch (id) {
    case 'katana': case 'sword': case 'dmg': c.rotate(-0.8); c.translate(-22, 0); vWeapon(c, id === 'katana' ? 'katana' : 'sword', {}, 0); break;
    case 'bow': c.translate(-6, 0); vWeapon(c, 'bow', { _pull: 8 }, 0); break;
    case 'staff': c.rotate(-0.8); c.translate(-26, 0); vWeapon(c, 'staff', { orb: C }, 0); break;
    case 'dagger': c.rotate(-0.8); c.translate(-12, -4); vWeapon(c, 'dagger', {}, 0); c.translate(4, 12); vWeapon(c, 'dagger', {}, 0); break;
    case 'hammer': c.rotate(-0.8); c.translate(-22, 0); vWeapon(c, 'hammer', {}, 0); break;
    case 'heart': cel(c, c => { c.moveTo(0, 20); c.bezierCurveTo(-30, 0, -22, -24, 0, -12); c.bezierCurveTo(22, -24, 30, 0, 0, 20); c.closePath(); }, '#e84a5a', { x0: 4, hi: c => ell(c, -10, -10, 5, 3) }); break;
    case 'boot': cel(c, c => { c.moveTo(-10, -22); c.lineTo(6, -22); c.lineTo(6, 6); c.lineTo(20, 10); c.lineTo(20, 20); c.lineTo(-12, 20); c.closePath(); }, '#8a5a32', { x0: 4 }); c.beginPath(); c.moveTo(-26, -8); c.lineTo(-16, -8); c.moveTo(-28, 2); c.lineTo(-16, 2); st(3, '#fff'); break;
    case 'clock': cel(c, c => ell(c, 0, 0, 22, 22), '#e8e0d0', { x0: 6 }); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -14); c.moveTo(0, 0); c.lineTo(10, 4); st(3.4, VOUT); break;
    case 'crit': for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * TAU / 4); cel(c, c => { c.moveTo(0, -26); c.lineTo(5, -6); c.lineTo(-5, -6); c.closePath(); }, '#ffd040', { flat: true }); c.restore(); } cel(c, c => ell(c, 0, 0, 7, 7), '#fff0a0', { flat: true }); break;
    case 'magnet': cel(c, c => { c.moveTo(-18, -18); c.lineTo(-18, 4); c.arc(0, 4, 18, Math.PI, 0, true); c.lineTo(18, -18); c.lineTo(8, -18); c.lineTo(8, 4); c.arc(0, 4, 8, 0, Math.PI); c.lineTo(-8, -18); c.closePath(); }, '#d84a4a', { flat: true }); c.fillStyle = '#e8eef4'; c.fillRect(-18, -22, 10, 8); c.fillRect(8, -22, 10, 8); break;
    case 'fire': case 'nova': case 'meteor': cel(c, c => { c.moveTo(0, 24); c.bezierCurveTo(-22, 20, -20, -4, -6, -12); c.quadraticCurveTo(-6, -2, 0, 0); c.quadraticCurveTo(-4, -18, 6, -26); c.quadraticCurveTo(8, -10, 16, -4); c.bezierCurveTo(24, 8, 18, 22, 0, 24); c.closePath(); }, '#ff7030', { flat: true }); cel(c, c => { c.moveTo(0, 22); c.bezierCurveTo(-10, 18, -10, 6, -2, 0); c.quadraticCurveTo(2, 8, 6, 6); c.bezierCurveTo(12, 12, 8, 22, 0, 22); c.closePath(); }, '#ffe060', { flat: true, line: false }); break;
    case 'bolt': cel(c, c => { c.moveTo(6, -28); c.lineTo(-14, 4); c.lineTo(0, 4); c.lineTo(-6, 28); c.lineTo(14, -6); c.lineTo(0, -6); c.closePath(); }, '#80d8ff', { flat: true }); break;
    case 'shield': cel(c, c => { c.moveTo(-18, -20); c.lineTo(18, -20); c.lineTo(18, 2); c.quadraticCurveTo(0, 26, -18, 2); c.closePath(); }, '#3a6ad0', { x0: 2, hi: c => c.rect(-16, -18, 5, 20) }); c.beginPath(); c.moveTo(0, -14); c.lineTo(0, 12); c.moveTo(-10, -4); c.lineTo(10, -4); st(4, '#f0c840'); break;
    case 'vamp': cel(c, c => { c.moveTo(0, -24); c.quadraticCurveTo(18, 0, 14, 10); c.arc(0, 10, 14, 0, Math.PI); c.quadraticCurveTo(-18, 0, 0, -24); c.closePath(); }, '#c02040', { x0: 4, hi: c => ell(c, -6, 8, 3, 5) }); break;
    case 'thorns': cel(c, c => ell(c, 0, 0, 14, 14), '#5a8a3a', { x0: 4 }); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); cel(c, c => { c.moveTo(-4, -12); c.lineTo(0, -26); c.lineTo(4, -12); c.closePath(); }, '#8ab060', { flat: true }); c.restore(); } break;
    case 'orb': cel(c, c => ell(c, 0, 0, 16, 16), '#60e0ff', { hi: c => ell(c, -6, -6, 5, 4) }); break;
    case 'potion': cel(c, c => { c.moveTo(-6, -24); c.lineTo(6, -24); c.lineTo(6, -12); c.quadraticCurveTo(20, -4, 18, 8); c.arc(0, 8, 18, 0, Math.PI); c.quadraticCurveTo(-20, -4, -6, -12); c.closePath(); }, '#e84a6a', { x0: 4, hi: c => ell(c, -8, 4, 3, 6) }); cel(c, c => rrect(c, -8, -28, 16, 6, 2), '#8a5a32', { flat: true }); break;
    case 'dash': for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-24 + i * 4, -12 + i * 12); c.lineTo(8 + i * 4, -12 + i * 12); st(5, i === 1 ? '#fff' : '#a8c8ff'); } cel(c, c => { c.moveTo(10, -18); c.lineTo(26, 0); c.lineTo(10, 18); c.closePath(); }, '#e8eef8', { flat: true }); break;
    case 'spin': for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); c.beginPath(); c.arc(0, 0, 20, -0.2, 1.4); st(5, '#e8eef8'); c.restore(); } break;
    case 'arrows': for (let i = -2; i <= 2; i++) { c.save(); c.rotate(i * 0.28); c.beginPath(); c.moveTo(-22, 0); c.lineTo(20, 0); st(3, '#d8b880'); cel(c, c => { c.moveTo(18, -5); c.lineTo(28, 0); c.lineTo(18, 5); c.closePath(); }, '#e8eef4', { flat: true }); c.restore(); } break;
    case 'shadow': cel(c, c => { c.arc(0, 0, 22, 0.5, TAU - 0.5); c.arc(8, 0, 18, TAU - 0.6, 0.6, true); c.closePath(); }, '#8a50e0', { flat: true }); break;
    case 'holy': for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * TAU / 12); c.beginPath(); c.moveTo(0, -12); c.lineTo(0, -26); st(3, '#fff0a0'); c.restore(); } cel(c, c => ell(c, 0, 0, 11, 11), '#ffe070', { flat: true }); break;
    case 'skull': cel(c, c => { ell(c, 0, -4, 18, 17); }, '#e8e0d0', { x0: 6 }); c.fillStyle = VOUT; c.beginPath(); ell(c, -7, -4, 4.5, 5); ell(c, 7, -4, 4.5, 5); c.fill(); c.fillRect(-8, 12, 16, 6); break;
    case 'coin': cel(c, c => ell(c, 0, 0, 20, 20), '#f0c040', { x0: 6, hi: c => ell(c, -6, -7, 6, 4) }); c.font = 'bold 22px Georgia'; c.textAlign = 'center'; c.fillStyle = '#8a5a10'; c.fillText('$', 0, 8); break;
    case 'aura': c.beginPath(); c.arc(0, 0, 22, 0, TAU); st(4, '#ff9040'); c.beginPath(); c.arc(0, 0, 13, 0, TAU); st(3, '#ffd060'); break;
    case 'chain': c.beginPath(); c.moveTo(-24, -16); c.lineTo(-6, -4); c.lineTo(-10, 6); c.lineTo(10, 18); c.lineTo(6, 4); c.lineTo(24, -10); st(4, '#a8e8ff'); break;
    case 'boom': for (let i = 0; i < 10; i++) { c.save(); c.rotate(i * TAU / 10); cel(c, c => { c.moveTo(-5, -10); c.lineTo(0, -28); c.lineTo(5, -10); c.closePath(); }, i % 2 ? '#ffd040' : '#ff6030', { flat: true }); c.restore(); } break;
    case 'wing': cel(c, c => { c.moveTo(-20, 10); c.quadraticCurveTo(-10, -26, 22, -22); c.quadraticCurveTo(10, -14, 14, -8); c.quadraticCurveTo(2, -6, 6, 2); c.quadraticCurveTo(-6, 2, -20, 10); c.closePath(); }, '#e8eef8', { x0: 6 }); break;
    case 'crown': cel(c, c => { c.moveTo(-22, 12); c.lineTo(-24, -14); c.lineTo(-10, -2); c.lineTo(0, -22); c.lineTo(10, -2); c.lineTo(24, -14); c.lineTo(22, 12); c.closePath(); }, '#f0c840', { x0: 6, hi: c => c.rect(-22, 6, 44, 3) }); break;
    default: cel(c, c => ell(c, 0, 0, 16, 16), C, { flat: true });
  }
  c.restore();
}
