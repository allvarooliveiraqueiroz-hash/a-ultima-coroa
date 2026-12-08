// PROTOTYPE - NOT FOR PRODUCTION
// ---------- desenho da batalha ----------
function drawEnt(c, e) {
  const S = { aim: e.aim, move: e.move, ph: e.ph, t: e.t, atk: e.atk == null ? -1 : e.atk, atkKind: e.atkKind || 'melee', hurt: e.hurt };
  const y = e.y - (e.z || 0);
  if (e.spawnT > 0) { c.globalAlpha = 1 - e.spawnT / 0.4; }
  if (e.elite || e.boss) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, e.x, e.y - 24 * e.scale, 46 * e.scale, e.boss ? '#ff9040' : '#ffd040', 0.22 + Math.sin(e.t * 5) * 0.06); c.restore(); }
  if (e.st === 'wind' || e.st === 'aimC' || e.st === 'slamW') { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, e.x, e.y - 26 * e.scale, 34 * e.scale, '#ff3030', 0.35); c.restore(); }
  if (e.kind === 'w') drawWolf(c, e.x, y, e.look, S); else drawHumanoid(c, e.x, y, e.look, S);
  c.globalAlpha = 1; FLASH = 0;
  // barra de vida pequena
  if (!e.boss && e.hp < e.mhp) { const w = 34 * Math.max(1, e.scale), x = e.x - w / 2, yy = y - 62 * e.scale; c.fillStyle = 'rgba(10,6,16,.8)'; c.fillRect(x - 1, yy - 1, w + 2, 6); c.fillStyle = e.elite ? '#ffc040' : '#e84050'; c.fillRect(x, yy, w * Math.max(0, e.hp / e.mhp), 4); }
}
function drawPlayer(c) {
  const st = P.st;
  if (P.inv > 0 && P.dashT <= 0 && !P.danceQ && Math.floor(P.t * 20) % 2 === 0 && P.hurt <= 0.01 && G.t > 1.3) c.globalAlpha = 0.55;
  // anel do jogador
  c.save(); c.strokeStyle = rgba(CLASSES[RUN.cls].color, 0.65); c.lineWidth = 2.5; c.beginPath(); ell(c, P.x, P.y, 24, 9); c.stroke(); c.restore();
  if (P.danceQ) c.globalAlpha = 0.75;
  drawHumanoid(c, P.x, P.y, P.look, { aim: P.aim, move: P.move, ph: P.ph, t: P.t, atk: P.atk, atkKind: P.atkKind, hurt: P.hurt });
  c.globalAlpha = 1; FLASH = 0;
  if (P.shieldT > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const a = 0.35 + Math.sin(P.t * 10) * 0.1; glow(c, P.x, P.y - 28, 58, '#fff0a0', a); c.strokeStyle = rgba('#fff4c0', 0.8); c.lineWidth = 3; c.beginPath(); c.arc(P.x, P.y - 28, 46, 0, TAU); c.stroke(); c.restore(); }
  if (st.aura) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, P.x, P.y - 10, 95, '#ff7030', 0.12 + Math.sin(P.t * 6) * 0.03); c.restore(); }
  if (st.orbit) { const n = st.orbit + 1; for (let i = 0; i < n; i++) { const a = G.orbitA + i * TAU / n, ox = P.x + Math.cos(a) * 78, oy = P.y - 20 + Math.sin(a) * 78; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ox, oy, 24, '#a8d0ff', 0.5); c.restore(); c.save(); c.translate(ox, oy); c.rotate(a * 3); cel(c, c => { c.moveTo(-14, 0); c.lineTo(0, -5); c.lineTo(14, 0); c.lineTo(0, 5); c.closePath(); }, '#e8f0ff', { flat: true, lw: 1.6 }); c.restore(); } }
}
function drawZone(c, z) {
  if (z.t < 0) return; const k = clamp(z.t / z.T, 0, 1);
  if (z.kind === 'warn' || z.kind === 'firewarn') { c.save(); c.fillStyle = rgba(z.kind === 'firewarn' ? '#ff6020' : '#ff2a2a', 0.13 + k * 0.12); c.beginPath(); ell(c, z.x, z.y, z.r, z.r * 0.62); c.fill(); c.fillStyle = rgba('#ff3a2a', 0.28); c.beginPath(); ell(c, z.x, z.y, z.r * k, z.r * 0.62 * k); c.fill(); c.strokeStyle = rgba('#ff5a40', 0.8); c.lineWidth = 2.5; c.beginPath(); ell(c, z.x, z.y, z.r, z.r * 0.62); c.stroke(); c.restore(); }
  else if (z.kind === 'line') { const a = Math.atan2(z.y2 - z.y, z.x2 - z.x), L = Math.hypot(z.x2 - z.x, z.y2 - z.y); c.save(); c.translate(z.x, z.y); c.rotate(a); c.fillStyle = rgba('#ff2a2a', 0.15 + k * 0.1); c.fillRect(0, -z.r, L, z.r * 2); c.fillStyle = rgba('#ff3a2a', 0.3); c.fillRect(0, -z.r, L * k, z.r * 2); c.strokeStyle = rgba('#ff5a40', 0.8); c.lineWidth = 2; c.strokeRect(0, -z.r, L, z.r * 2); c.restore(); }
  else if (z.kind === 'nova' || z.kind === 'meteor') { c.save(); c.strokeStyle = rgba('#ffa040', 0.85); c.lineWidth = 3; c.setLineDash([10, 8]); c.lineDashOffset = -z.t * 60; c.beginPath(); ell(c, z.x, z.y, z.r, z.r * 0.62); c.stroke(); c.setLineDash([]); c.fillStyle = rgba('#ff8030', 0.12 + k * 0.2); c.beginPath(); ell(c, z.x, z.y, z.r * k, z.r * 0.62 * k); c.fill(); c.restore();
    if (z.kind === 'meteor') { const h = (1 - k) * 600, mx = z.x + (1 - k) * 180, my = z.y - h; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#ffb050', 0.6); c.lineWidth = 16; c.beginPath(); c.moveTo(mx + 60, my - 160); c.lineTo(mx, my); c.stroke(); glow(c, mx, my, 50, '#ff9030', 0.9); c.restore(); cel(c, c => c.arc(mx, my, 18, 0, TAU), '#6a3a2a', { lw: 2.5 }); } }
  else if (z.kind === 'pillar') { c.save(); c.fillStyle = rgba('#fff0a0', 0.25); c.beginPath(); ell(c, z.x, z.y, z.r * k, z.r * 0.6 * k); c.fill(); c.restore(); }
  else if (z.kind === 'arrowfall') { const h = (1 - k) * 300; c.save(); c.strokeStyle = '#f0f4e0'; c.lineWidth = 3; c.beginPath(); c.moveTo(z.x + h * 0.2, z.y - h - 30); c.lineTo(z.x + h * 0.2, z.y - h); c.stroke(); c.restore(); }
  else if (z.kind === 'fire') { const a = 1 - k; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, z.x, z.y, z.r * 1.3, '#ff6020', 0.35 * a); c.restore(); }
  else if (z.kind === 'wave') { c.save(); c.strokeStyle = rgba('#ffb070', 0.9 * (1 - k)); c.lineWidth = 10; c.beginPath(); ell(c, z.x, z.y, z.r, z.r * 0.62); c.stroke(); c.strokeStyle = rgba('#fff0d0', 0.8 * (1 - k)); c.lineWidth = 3; c.stroke(); c.restore(); }
}
function drawProj(c, p) {
  const a = Math.atan2(p.vy, p.vx);
  c.save(); c.translate(p.x, p.y);
  if (p.kind === 'arrow') { c.rotate(a); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(p.col, 0.35); c.lineWidth = 6; c.beginPath(); c.moveTo(-40, 0); c.lineTo(0, 0); c.stroke(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-22, 0); c.lineTo(8, 0); c.stroke(); c.fillStyle = '#e8eef8'; c.beginPath(); c.moveTo(14, 0); c.lineTo(6, -4); c.lineTo(6, 4); c.fill(); c.fillStyle = p.col; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-28, -5); c.lineTo(-18, 0); c.lineTo(-28, 5); c.fill(); }
  else if (p.kind === 'bolt') { c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, 30, '#40c8ff', 0.8); c.fillStyle = '#e8fcff'; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); }
  else if (p.kind === 'wave') { c.rotate(p.a); c.globalCompositeOperation = 'lighter'; const al = Math.min(1, p.life * 4); c.strokeStyle = rgba(p.col, 0.5 * al); c.lineWidth = 14; c.beginPath(); c.arc(-20, 0, p.r + 6, -1, 1); c.stroke(); c.strokeStyle = rgba('#ffffff', 0.85 * al); c.lineWidth = 4; c.beginPath(); c.arc(-20, 0, p.r + 6, -0.9, 0.9); c.stroke(); }
  else if (p.kind === 'bolt_e') { c.rotate(a); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, 18, '#ff5a30', 0.7); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#ffe0c0'; c.fillRect(-10, -2, 18, 4); }
  else if (p.kind === 'orb_e') { c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, p.r * 2.6, p.col, 0.75); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff8f0'; c.beginPath(); c.arc(0, 0, p.r * 0.55, 0, TAU); c.fill(); c.strokeStyle = p.col; c.lineWidth = 2.5; c.stroke(); }
  c.restore();
}
function drawFx(c, f) {
  const k = f.t / f.T;
  if (f.kind === 'slash') { c.save(); c.translate(f.x, f.y); c.scale(1, 0.75); c.globalCompositeOperation = 'lighter'; const a0 = f.a - f.arc / 2, a1 = f.a + f.arc / 2, sw = easeOut(Math.min(1, k * 2.2)), al = 1 - Math.max(0, k - 0.4) / 0.6;
    const from = f.flip ? a1 : a0, to = f.flip ? a1 - (a1 - a0) * sw : a0 + (a1 - a0) * sw, lo = Math.min(from, to), hi = Math.max(from, to);
    c.strokeStyle = rgba(f.enemy ? '#ff5040' : f.col, 0.45 * al); c.lineWidth = f.big ? 30 : 20; c.beginPath(); c.arc(0, 0, f.r * 0.8, lo, hi); c.stroke();
    c.strokeStyle = rgba('#ffffff', 0.9 * al); c.lineWidth = f.big ? 7 : 4; c.beginPath(); c.arc(0, 0, f.r * 0.86, lo, hi); c.stroke(); c.restore(); }
  else if (f.kind === 'ring') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(f.col, 0.8 * (1 - k)); c.lineWidth = 8 * (1 - k) + 2; c.beginPath(); ell(c, f.x, f.y, f.r * easeOut(k), f.r * 0.62 * easeOut(k)); c.stroke(); c.restore(); }
  else if (f.kind === 'bolt') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#b0f0ff', 1 - k); c.lineWidth = 3; c.beginPath(); c.moveTo(f.x, f.y); const n = 6; for (let i = 1; i < n; i++) c.lineTo(lerp(f.x, f.x2, i / n) + vr(-12, 12), lerp(f.y, f.y2, i / n) + vr(-12, 12)); c.lineTo(f.x2, f.y2); c.stroke(); c.restore(); }
  else if (f.kind === 'pillar') { c.save(); c.globalCompositeOperation = 'lighter'; const w = 30 * (1 - k) + 6; const gr = c.createLinearGradient(f.x - w, 0, f.x + w, 0); gr.addColorStop(0, 'rgba(255,240,160,0)'); gr.addColorStop(0.5, `rgba(255,250,210,${0.9 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = gr; c.fillRect(f.x - w, f.y - 700, w * 2, 700); glow(c, f.x, f.y, 70, '#fff0a0', 0.7 * (1 - k)); c.restore(); }
}
function drawOrb(c, o) {
  const b = Math.sin(o.t * 6 + o.x) * 3;
  c.save(); c.globalCompositeOperation = 'lighter';
  if (o.kind === 'xp') { const big = o.v > 2; glow(c, o.x, o.y - 8 + b, big ? 18 : 12, '#50d0ff', 0.7); c.fillStyle = '#e0faff'; c.beginPath(); c.moveTo(o.x, o.y - 15 + b); c.lineTo(o.x + 5, o.y - 8 + b); c.lineTo(o.x, o.y - 1 + b); c.lineTo(o.x - 5, o.y - 8 + b); c.fill(); }
  else if (o.kind === 'gold') { glow(c, o.x, o.y - 8 + b, 16, '#ffc030', 0.6); c.restore(); c.save(); c.fillStyle = '#f0c040'; c.strokeStyle = '#6a4208'; c.lineWidth = 1.5; c.beginPath(); ell(c, o.x, o.y - 8 + b, 6 * Math.abs(Math.cos(o.t * 4)) + 1, 6); c.fill(); c.stroke(); }
  else if (o.kind === 'heal') { glow(c, o.x, o.y - 10 + b, 24, '#60ff80', 0.7); c.restore(); c.save(); c.fillStyle = '#ff5a6a'; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); const x = o.x, y = o.y - 12 + b; c.moveTo(x, y + 7); c.bezierCurveTo(x - 12, y - 2, x - 6, y - 12, x, y - 5); c.bezierCurveTo(x + 6, y - 12, x + 12, y - 2, x, y + 7); c.fill(); c.stroke(); }
  c.restore();
}
function drawPart(c, p) {
  const k = p.life / p.T;
  if (p.add) c.globalCompositeOperation = 'lighter';
  if (p.kind === 'smoke') { c.fillStyle = p.col.startsWith('#') ? rgba(p.col, 0.35 * k) : p.col; c.beginPath(); c.arc(p.x, p.y, p.size * (1.6 - k * 0.6), 0, TAU); c.fill(); }
  else if (p.kind === 'spark') { c.strokeStyle = rgba(p.col, k); c.lineWidth = p.size * 0.6; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); c.stroke(); }
  else { c.fillStyle = rgba(p.col, k); c.beginPath(); c.arc(p.x, p.y, p.size * k, 0, TAU); c.fill(); }
  c.globalCompositeOperation = 'source-over';
}
function renderBattle() {
  const c = ctx, z = G.zoom || 1, A = G.A, reg = G.reg;
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#0c0814'; c.fillRect(0, 0, W, H);
  const sx = G.shake ? vr(-G.shake, G.shake) : 0, sy = G.shake ? vr(-G.shake, G.shake) : 0;
  const ox = W / 2 - G.cam.x * z + sx, oy = H / 2 - G.cam.y * z + sy;
  c.setTransform(DPR * z, 0, 0, DPR * z, DPR * ox, DPR * oy);
  const vx0 = G.cam.x - W / 2 / z - 120, vx1 = G.cam.x + W / 2 / z + 120, vy0 = G.cam.y - H / 2 / z - 80, vy1 = G.cam.y + H / 2 / z + 260;
  c.imageSmoothingEnabled = true; c.drawImage(A.ground, 0, 0, AW, AH);
  for (const zz of G.zones) if (zz.kind !== 'pillar') drawZone(c, zz);
  for (const o of G.orbs) if (o.x > vx0 && o.x < vx1 && o.y > vy0 && o.y < vy1) drawOrb(c, o);
  // y-sort
  const list = [];
  for (const p of A.props) if (p.x > vx0 - 100 && p.x < vx1 + 100 && p.y > vy0 && p.y < vy1 + 100) list.push([p.y, 0, p]);
  for (const l of A.lights) if (l.x > vx0 && l.x < vx1 && l.y > vy0 && l.y < vy1) list.push([l.y, 1, l]);
  for (const e of G.ents) if (e.x > vx0 && e.x < vx1 && e.y > vy0 && e.y < vy1) list.push([e.y, 2, e]);
  list.push([P.y, 3, P]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of list) { if (k === 0) drawProp(c, o); else if (k === 1) drawBrazier(c, o, G.t); else if (k === 2) drawEnt(c, o); else drawPlayer(c); }
  for (const zz of G.zones) if (zz.kind === 'pillar') drawZone(c, zz);
  for (const p of G.projs) drawProj(c, p);
  for (const f of G.fx) drawFx(c, f);
  for (const p of G.parts) drawPart(c, p);
  // luz e cor da região (coordenadas de tela)
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  const tw = (x, y) => [x * z + ox, y * z + oy];
  const dark = reg.dark;
  if (dark > 0) { const L = []; const [px, py] = tw(P.x, P.y - 30); L.push({ x: px, y: py, r: 340 * z, a: 1, col: '#ffe0a0' });
    for (const l of A.lights) { const [x, y] = tw(l.x, l.y - 30); if (x > -300 && x < W + 300 && y > -300 && y < H + 300) L.push({ x, y, r: (250 + Math.sin(G.t * 8 + l.x) * 8) * z, a: 1, col: '#ff9a40' }); }
    for (const p of G.projs) if (p.team === 'p' && p.kind === 'bolt' || p.kind === 'orb_e') { const [x, y] = tw(p.x, p.y); L.push({ x, y, r: 110 * z, a: 0.8, col: p.col }); }
    for (const zz of G.zones) if (zz.kind === 'fire' || zz.kind === 'meteor' && zz.t > zz.T * 0.6) { const [x, y] = tw(zz.x, zz.y); L.push({ x, y, r: 160 * z, a: 0.7, col: '#ff7030' }); }
    for (const e of G.ents) if (e.elite || e.boss || (e.look && e.look.glowEye)) { const [x, y] = tw(e.x, e.y - 40); if (x > -100 && x < W + 100 && y > -100 && y < H + 100) L.push({ x, y, r: (e.boss ? 220 : 80) * z, a: 0.6, col: e.look.glowEye || '#ffd040' }); }
    drawLighting(c, reg, L, dark); }
  const [tr, tg, tb, ta] = reg.tint; c.fillStyle = `rgba(${tr},${tg},${tb},${ta})`; c.globalCompositeOperation = 'soft-light'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  drawWeather(c, reg);
  // vinheta
  const vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,2,12,.55)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  // textos de dano
  c.textAlign = 'center'; c.lineJoin = 'round';
  for (const t of G.texts) { const [x, y] = tw(t.x, t.y); const k = t.t / 0.9, yy = y - easeOut(Math.min(1, k * 1.5)) * 40 * z, s = (t.big ? 26 : 18) * Math.min(1.4, z) * (k < 0.12 ? 1 + (0.12 - k) * 5 : 1);
    c.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1; c.font = `900 ${s}px system-ui,sans-serif`; c.lineWidth = 4; c.strokeStyle = '#1b1226'; c.strokeText(t.s, x, yy); c.fillStyle = t.col; c.fillText(t.s, x, yy); }
  c.globalAlpha = 1;
  // seta do chefe fora da tela
  if (G.boss && !G.boss.dead) { const [bx, by] = tw(G.boss.x, G.boss.y - 40); if (bx < 0 || bx > W || by < 0 || by > H) { const a = Math.atan2(by - H / 2, bx - W / 2), r = Math.min(W, H) / 2 - 50; c.save(); c.translate(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); c.rotate(a); c.fillStyle = '#ff7040'; c.strokeStyle = '#1b1226'; c.lineWidth = 3; c.beginPath(); c.moveTo(22, 0); c.lineTo(-10, -14); c.lineTo(-4, 0); c.lineTo(-10, 14); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
  // mira
  if (lastInput === 'mouse' && !G.lost) { c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(mouse.x, mouse.y, 9, 0, TAU); c.moveTo(mouse.x - 15, mouse.y); c.lineTo(mouse.x - 5, mouse.y); c.moveTo(mouse.x + 5, mouse.y); c.lineTo(mouse.x + 15, mouse.y); c.stroke(); }
  // flashes
  if (G.hurtFlash > 0) { const g2 = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7); g2.addColorStop(0, 'rgba(255,0,0,0)'); g2.addColorStop(1, `rgba(200,10,20,${0.45 * G.hurtFlash})`); c.fillStyle = g2; c.fillRect(0, 0, W, H); }
  if (P.hp < P.st.mhp * 0.25 && !G.lost) { const a = 0.18 + Math.sin(G.t * 6) * 0.08; const g3 = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7); g3.addColorStop(0, 'rgba(255,0,0,0)'); g3.addColorStop(1, `rgba(180,0,20,${a})`); c.fillStyle = g3; c.fillRect(0, 0, W, H); }
  if (G.flash > 0) { c.fillStyle = `rgba(255,245,220,${G.flash * 0.45})`; c.fillRect(0, 0, W, H); }
  if (G.lost) { c.fillStyle = `rgba(30,0,10,${clamp(1 - G.endT / 2.2, 0, 0.6)})`; c.fillRect(0, 0, W, H); }
}
