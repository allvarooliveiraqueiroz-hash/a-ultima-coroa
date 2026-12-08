// PROTOTYPE - NOT FOR PRODUCTION
// Render: câmera, mundo em camadas ordenadas por y, efeitos, luz, clima, textos.
let vignette = null, vigKey = '';
function getVignette() {
  const k = cv.width + 'x' + cv.height; if (vigKey === k) return vignette; vigKey = k;
  const [c, g] = mkCv(cv.width, cv.height); const gr = g.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.35, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(6,10,18,0.62)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); vignette = c; return c;
}
function entDir(e) { const s = Math.sin(e.face), c = Math.cos(e.face); if (Math.abs(s) > 0.72) return s > 0 ? 0 : 1; return 2; }
function entFrame(e) { if (e.pose === 'w') return Math.floor(e.anim * 9) % 4; if (e.pose === 'a') return e.wind ? 0 : 1; return Math.floor(e.anim * 2) % 2; }
function entH(e) { const L = e.look; if (!L) return 30; const k = L.s || 1; return (L.sp && L.sp !== 'h' ? (L.sp === 'crow' ? 34 : L.sp === 'bear' || L.sp === 'drake' ? 34 : 24) : 46) * k; }
function drawEnt(e, cx, cy, list) {
  if (e.dead && e !== P) return; if (!e.look && e.kind !== 'standard') return;
  const ex = e.x - cx, ey = e.y - cy;
  if (e.kind === 'standard') { list.push({ y: e.y, draw: () => { const res = resBucket(PS * DPR * 0.36), s = propSprite('kbanner', S.kingdom, res), sc = 0.36; lc.drawImage(s.cn, ex - s.ax * sc, ey - s.ay * sc, s.cn.width / res * sc, s.cn.height / res * sc); hpBar(ex, ey - 56, 20, e.hp / e.mhp, '#7be06a'); } }); return; }
  if (e === P && !G.paused) { P.trail = P.trail || []; const fast = P.roll > 0 || P.atkT > 0.05 || Math.hypot(P.vx || 0, P.vy || 0) > 75; if (fast && animT - (P.trailT || 0) > 0.05) { P.trailT = animT; P.trail.push({ x: e.x, y: e.y - (e.z || 0), face: e.face, anim: e.anim, t: animT }); if (P.trail.length > 4) P.trail.shift(); }
    if (S.ninja && Math.hypot(P.vx || 0, P.vy || 0) > 30 && rng() < 0.08) part(e.x + rand(-6, 6), e.y - rand(6, 16), rand(-20, -5) * Math.sign(Math.cos(e.face) || 1), rand(-8, 4), rng() < 0.5 ? '#ff5a6a' : '#d0202c', 0.7, 1); }
  const z = e.z || 0, hh = entH(e), sw = Math.max(12, (e.look.sp && e.look.sp !== 'h' ? 30 : 20) * (e.look.s || 1));
  list.push({ y: e.y, draw: () => {
    if (e.elite && !e.dead) { const A = AFFIX.find(a => a.id === e.affix); lc.strokeStyle = A ? A.c : '#fff'; lc.lineWidth = 1.5; lc.globalAlpha = 0.5 + Math.sin(animT * 6) * 0.3; lc.beginPath(); lc.ellipse(ex, ey + 1, sw / 2 + 3, 5, 0, 0, TAU); lc.stroke(); lc.globalAlpha = 1; }
    if (e.isBoss) { lc.strokeStyle = '#ff4030'; lc.lineWidth = 2; lc.globalAlpha = 0.6; lc.beginPath(); lc.ellipse(ex, ey + 1, sw / 2 + 5, 6.5, 0, 0, TAU); lc.stroke(); lc.globalAlpha = 1; }
    let alpha = 1; if (e.invis > 0) alpha = e === P ? 0.4 : 0.12; if (e.downT) alpha = 0.5;
    if (e === P && P.trail) { for (const t of P.trail) { const age = animT - t.t; if (age > 0.2) continue; lc.globalAlpha = 0.28 * (1 - age / 0.2) * alpha; drawEntV(lc, { look: e.look, face: t.face, anim: t.anim, pose: 'w' }, t.x - cx, t.y - cy); } }
    lc.globalAlpha = alpha; drawEntV(lc, e, ex, ey - z); lc.globalAlpha = 1;
    const top = ey - hh - z;
    if (e.freeze > 0) { lc.globalAlpha = 0.4; lc.fillStyle = '#a8eaff'; lc.beginPath(); ell(lc, ex, ey - hh * 0.5 - z, sw * 0.6, hh * 0.55); lc.fill(); lc.globalAlpha = 0.9; lc.strokeStyle = '#ffffff'; lc.lineWidth = 1; for (let i = 0; i < 3; i++) { const a = i * 2.1; lc.beginPath(); lc.moveTo(ex + Math.cos(a) * 5, ey - hh * 0.5 - z + Math.sin(a) * 8); lc.lineTo(ex + Math.cos(a) * 10, ey - hh * 0.5 - z + Math.sin(a) * 14); lc.stroke(); } lc.globalAlpha = 1; }
    else if (e.burn > 0) { lc.save(); lc.globalCompositeOperation = 'lighter'; glow(lc, ex, ey - hh * 0.4 - z, hh * 0.6, '#ff7030', 0.35 + Math.sin(animT * 16) * 0.12); lc.restore(); if (rng() < 0.3) part(e.x + rand(-5, 5), e.y - rand(4, hh * 0.8), 0, -30, rng() < 0.5 ? '#ffa040' : '#ff5020', 0.4, 1.5); }
    else if (e.poison > 0) { lc.globalAlpha = 0.25 + Math.sin(animT * 6) * 0.1; lc.fillStyle = '#7ae05a'; lc.beginPath(); ell(lc, ex, ey - hh * 0.45 - z, sw * 0.5, hh * 0.5); lc.fill(); lc.globalAlpha = 1; if (rng() < 0.15) part(e.x + rand(-5, 5), e.y - rand(6, hh), 0, -14, '#9af07a', 0.6, 1.5); }
    if (e === P && P.aegis > 0) { lc.strokeStyle = '#ffe8a0'; lc.lineWidth = 1.5; lc.globalAlpha = 0.7; lc.beginPath(); lc.arc(ex, ey - hh * 0.45, hh * 0.62, 0, TAU); lc.stroke(); lc.globalAlpha = 1; }
    if (e === P && P.ashield > 2) { lc.save(); lc.globalAlpha = 0.18; lc.fillStyle = '#a8a0ff'; lc.beginPath(); lc.arc(ex, ey - hh * 0.45, hh * 0.58, 0, TAU); lc.fill(); lc.globalAlpha = 0.55; lc.strokeStyle = '#c8c0ff'; lc.lineWidth = 1.2; lc.stroke(); lc.restore(); }
    if (e.stun > 0 && !e.dead) { for (let i = 0; i < 3; i++) { const a = animT * 5 + i * 2.1; lc.fillStyle = '#ffe040'; lc.beginPath(); star(lc, ex + Math.cos(a) * 9, top - 4 + Math.sin(a) * 3, 2.6); lc.fill(); } }
    if (e.root > 0) { lc.strokeStyle = '#5a8a3a'; lc.lineWidth = 2; for (let i = -6; i <= 6; i += 4) { lc.beginPath(); lc.moveTo(ex + i, ey + 1); lc.quadraticCurveTo(ex + i * 1.4, ey - 6, ex + i * 0.6, ey - 10); lc.stroke(); } }
    if (e.team === 'e' && e.hp < e.mhp && !e.isBoss) hpBar(ex, top - 4, e.big ? 26 : 18, e.hp / e.mhp, e.elite ? '#ffb030' : '#e84a4a');
    if ((e.kind === 'wolf' || e.kind === 'heroine' || e.kind === 'ally' || e.kind === 'spirit') && e.hp < e.mhp && !e.downT) hpBar(ex, top - 4, 18, e.hp / e.mhp, '#7be06a');
    if (e.ai === 'guard' && !e.alert && !e.dead) drawCone(e, ex, ey);
    if (e.ai === 'guard' && !e.alert && e.susp > 0.05) { hpBar(ex, top - 9, 14, Math.min(1, e.susp), '#ffd040'); }
    if (e.kind === 'trapped') { const res = resBucket(PS * DPR * 0.4), t = propSprite('trap', 0, res); lc.drawImage(t.cn, ex - t.ax * 0.4, ey - t.ay * 0.4, t.cn.width / res * 0.4, t.cn.height / res * 0.4); }
  } });
}
function star(c, x, y, r) { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; if (i) c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
const TINTC = new Map();
function tintCache(spr, col) { let m = TINTC.get(spr); if (!m) { m = {}; TINTC.set(spr, m); } if (!m[col]) m[col] = tintOf(spr, col, 1); return m[col]; }
function hpBar(x, y, w, f, col) { lc.fillStyle = OUT; lc.beginPath(); rrect(lc, x - w / 2 - 1, y - 1, w + 2, 4.4, 2); lc.fill(); lc.fillStyle = '#3a2030'; lc.fillRect(x - w / 2, y, w, 2.4); lc.fillStyle = col; lc.fillRect(x - w / 2, y, Math.max(0, w * clamp(f, 0, 1)), 2.4); lc.fillStyle = 'rgba(255,255,255,.35)'; lc.fillRect(x - w / 2, y, Math.max(0, w * clamp(f, 0, 1)), 0.8); }
function drawCone(e, ex, ey) {
  const vr = (isNightScene() ? 70 : 95) * (S.kingdom === 3 ? 0.8 : 1);
  lc.fillStyle = e.susp > 0.3 ? 'rgba(255,120,60,.16)' : 'rgba(255,240,160,.1)'; lc.beginPath(); lc.moveTo(ex, ey - 4); lc.arc(ex, ey - 4, vr, e.face - 0.65, e.face + 0.65); lc.closePath(); lc.fill();
}
function drawTelegraphs(cx, cy) {
  for (const e of G.ents) {
    if (!e.wind || e.dead) continue; const w = e.wind, k = 1 - clamp(w.t / (tune.telegraph * 1.6), 0, 1);
    const ex = e.x - cx, ey = e.y - cy;
    lc.fillStyle = `rgba(255,40,30,${0.12 + k * 0.22})`; lc.strokeStyle = 'rgba(255,60,40,.7)';
    if (w.arc !== undefined) { lc.beginPath(); lc.moveTo(ex, ey - 4); lc.arc(ex, ey - 4, (w.R || 20) + 8, w.arc - 1.1, w.arc + 1.1); lc.closePath(); lc.fill(); lc.stroke(); }
    else if (w.line !== undefined) { lc.save(); lc.translate(ex, ey - 3); lc.rotate(w.line); lc.fillRect(0, -6, w.len, 12); lc.strokeRect(0, -6, w.len, 12); lc.restore(); }
    else if (w.circle) { lc.beginPath(); lc.arc(w.cx - cx, w.cy - cy, w.circle, 0, TAU); lc.fill(); lc.stroke(); }
    else if (w.aim) { lc.fillStyle = '#ff4030'; lc.fillRect(Math.round(ex) - 1, Math.round(ey) - 30, 2, 5); lc.fillRect(Math.round(ex) - 1, Math.round(ey) - 23, 2, 2); }
  }
  for (const f of G.fx) if (f.k === 'tele') { const k = clamp(f.t / f.life, 0, 1), x = f.x - cx, y = f.y - cy; lc.strokeStyle = f.c || '#ff4030'; lc.globalAlpha = 0.8; lc.beginPath(); lc.arc(x, y, f.R, 0, TAU); lc.stroke(); lc.globalAlpha = 0.25; lc.fillStyle = f.c || '#ff4030'; lc.beginPath(); lc.arc(x, y, f.R * k, 0, TAU); lc.fill(); lc.globalAlpha = 1; }
  for (const z of G.zones) if (z.life) { const x = z.x - cx, y = z.y - cy; if (z.trap) { lc.fillStyle = '#9a9aa2'; for (let i = 0; i < 10; i++) { const a = i * 2.4, rr = (i * 7) % z.R; lc.fillRect(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr * 0.7), 2, 1); } } if (z.fire) { lc.globalAlpha = 0.35; lc.fillStyle = '#ff6020'; lc.beginPath(); lc.ellipse(x, y, z.R, z.R * 0.7, 0, 0, TAU); lc.fill(); lc.globalAlpha = 1; if (rng() < 0.5) part(z.x + rand(-z.R, z.R) * 0.8, z.y + rand(-z.R, z.R) * 0.5, 0, -30, rng() < 0.5 ? '#ffa040' : '#ff5020', 0.5, 1); } }
}
function drawFx(cx, cy, list) {
  for (const f of G.fx) {
    const x = f.x - cx, y = f.y - cy, k = clamp(f.t / f.life, 0, 1);
    switch (f.k) {
      case 'slash': if (f.big !== undefined || f.c === '#ff3a4a' || (S && f.c === heroAccent())) { list.push({ y: f.y + 6, draw: () => { // meia-lua cheia com núcleo branco
        const a0 = f.ang - f.arc / 2, a1 = f.ang + f.arc / 2, s = f.flip ? -1 : 1, e = Math.min(1, k * 2.4), st = s > 0 ? a0 : a1, en = st + (a1 - a0) * s * e, lo = Math.min(st, en), hi = Math.max(st, en), fade = 1 - Math.max(0, (k - 0.4) / 0.6);
        const cres = (R1, R2, A, B) => { lc.beginPath(); lc.arc(x, y, R1, A, B); lc.arc(x, y, Math.max(1, R2), B, A, true); lc.closePath(); lc.fill(); };
        const tail = Math.max(lo, hi - (hi - lo) * 0.55), R = f.R + (f.big ? 3 : 0);
        const hA = s > 0 ? tail : lo, hB = s > 0 ? hi : lo + (hi - lo) * 0.55;
        lc.fillStyle = f.c; lc.globalAlpha = 0.4 * fade; cres(R + 4, R - 9, lo, hi);
        lc.fillStyle = shade(f.c, -40); lc.globalAlpha = 0.9 * fade; cres(R + 3, R - 6, hA, hB);
        lc.fillStyle = f.c; lc.globalAlpha = fade; cres(R + 2, R - 4, hA, hB);
        lc.fillStyle = '#ffffff'; lc.globalAlpha = fade; cres(R + 1, R - 1.5, hA, hB);
        lc.fillStyle = '#ffffff'; lc.globalAlpha = 0.5 * fade; cres(R + 4, R + 2, hB - (hB - hA) * 0.3, hB);
        if (f.big) { lc.strokeStyle = f.c; lc.globalAlpha = 0.6 * fade; lc.lineWidth = 1; for (let i = 0; i < 4; i++) { const a = lo + (hi - lo) * (i + 0.5) / 4; lc.beginPath(); lc.moveTo(x + Math.cos(a) * (R + 4), y + Math.sin(a) * (R + 4)); lc.lineTo(x + Math.cos(a) * (R + 10 + k * 8), y + Math.sin(a) * (R + 10 + k * 8)); lc.stroke(); } }
        lc.globalAlpha = 1; } }); break; }
        list.push({ y: f.y + 6, draw: () => { lc.strokeStyle = f.c; lc.lineWidth = 2; lc.globalAlpha = 1 - k; lc.beginPath(); const a0 = f.ang - f.arc / 2, a1 = f.ang + f.arc / 2, s = f.flip ? -1 : 1; const st = s > 0 ? a0 + (a1 - a0) * k * 0.5 : a1 - (a1 - a0) * k * 0.5; lc.arc(x, y, f.R, Math.min(st, s > 0 ? a1 : a0), Math.max(st, s > 0 ? a1 : a0)); lc.stroke(); lc.lineWidth = 1; lc.globalAlpha = (1 - k) * 0.5; lc.beginPath(); lc.arc(x, y, f.R - 3, a0, a1); lc.stroke(); lc.globalAlpha = 1; } }); break;
      case 'hit': list.push({ y: f.y + 20, draw: () => { const r = 2 + k * 7, fade = 1 - k; lc.globalAlpha = fade; lc.strokeStyle = '#ffffff'; lc.lineWidth = 1; lc.beginPath(); for (let i = 0; i < 4; i++) { const a = f.a + i * Math.PI / 2; lc.moveTo(x + Math.cos(a) * 1, y + Math.sin(a) * 1); lc.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } lc.stroke(); lc.strokeStyle = f.c; lc.beginPath(); for (let i = 0; i < 4; i++) { const a = f.a + Math.PI / 4 + i * Math.PI / 2; lc.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3); lc.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); } lc.stroke(); if (k < 0.35) { lc.fillStyle = '#ffffff'; lc.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); } lc.globalAlpha = 1; } }); break;
      case 'spin': list.push({ y: f.y + 8, draw: () => { lc.strokeStyle = '#ffffff'; lc.lineWidth = 2; lc.globalAlpha = 1 - k; lc.beginPath(); lc.arc(x, y, f.R * (0.5 + k * 0.5), k * 10, k * 10 + 4.5); lc.stroke(); lc.lineWidth = 1; lc.globalAlpha = 1; } }); break;
      case 'ring': lc.strokeStyle = f.c; lc.globalAlpha = 1 - k; lc.beginPath(); lc.ellipse(x, y, f.R * (0.3 + k * 0.7), f.R * (0.3 + k * 0.7) * 0.7, 0, 0, TAU); lc.stroke(); lc.globalAlpha = 1; break;
      case 'nova': lc.fillStyle = f.c || '#a8eaff'; lc.globalAlpha = 0.4 * (1 - k); lc.beginPath(); lc.arc(x, y, f.R * (0.2 + k * 0.8), 0, TAU); lc.fill(); lc.strokeStyle = '#ffffff'; lc.globalAlpha = 1 - k; lc.stroke(); lc.globalAlpha = 1; if (!f.c) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + k; lc.fillStyle = '#e0faff'; lc.fillRect(x + Math.round(Math.cos(a) * f.R * k) - 1, y + Math.round(Math.sin(a) * f.R * k) - 2, 2, 4); } break;
      case 'meteor': { const hgt = (1 - k) * 160; list.push({ y: f.y + 50, draw: () => { lc.fillStyle = '#ff7030'; lc.beginPath(); lc.arc(x + (1 - k) * 60, y - hgt, 6, 0, TAU); lc.fill(); lc.fillStyle = '#ffe060'; lc.beginPath(); lc.arc(x + (1 - k) * 60, y - hgt, 3, 0, TAU); lc.fill(); } }); if (rng() < 0.8) part(f.x + (1 - k) * 60 + rand(-3, 3), f.y - hgt, 10, -10, '#ffa040', 0.4, 2); break; }
      case 'pillar': list.push({ y: f.y + 1, draw: () => { lc.globalAlpha = 1 - k; lc.fillStyle = '#ffe8a0'; lc.fillRect(x - 4, y - 70, 8, 70); lc.fillStyle = '#ffffff'; lc.fillRect(x - 2, y - 70, 4, 70); lc.globalAlpha = 1; } }); break;
      case 'bolt': list.push({ y: f.y + 1, draw: () => { lc.strokeStyle = '#e0f0ff'; lc.globalAlpha = 1 - k; lc.beginPath(); let px = x, py = y - 80; lc.moveTo(px, py); for (let i = 0; i < 6; i++) { px = x + rand(-6, 6); py += 13; lc.lineTo(px, py); } lc.stroke(); lc.globalAlpha = 1; } }); break;
      case 'chain': lc.strokeStyle = '#c8e0ff'; lc.globalAlpha = 1 - k; for (const [a, b, c2, d] of f.pts) { lc.beginPath(); lc.moveTo(a - cx, b - cy); const mx2 = (a + c2) / 2 - cx + rand(-5, 5), my2 = (b + d) / 2 - cy + rand(-5, 5); lc.lineTo(mx2, my2); lc.lineTo(c2 - cx, d - cy); lc.stroke(); } lc.globalAlpha = 1; break;
      case 'fallarrow': lc.fillStyle = '#e8e0d0'; lc.fillRect(x, y - 20 + k * 20, 1, 6); break;
      case 'loot': { const bob = Math.round(Math.sin(f.t * 4) * 1.5); list.push({ y: f.y, draw: () => {
        lc.fillStyle = 'rgba(0,0,0,.25)'; lc.beginPath(); ell(lc, x, y + 1, 5, 1.8); lc.fill();
        if (f.type === 'gold') { lc.save(); lc.translate(x, y - 5 + bob); lc.scale(Math.abs(Math.cos(f.t * 3)) * 0.8 + 0.2, 1); cel(lc, c => c.arc(0, 0, 4.2, 0, TAU), '#ffd040', { flat: true, lw: 1.2 }); lc.fillStyle = '#fff4b0'; lc.beginPath(); lc.arc(-1.2, -1.2, 1.2, 0, TAU); lc.fill(); lc.restore(); }
        else if (f.type === 'potion') { const py = y - 6 + bob; cel(lc, c => { c.moveTo(x - 1.6, py - 6); c.lineTo(x + 1.6, py - 6); c.lineTo(x + 1.6, py - 3.5); c.arc(x, py, 4, -1.15, Math.PI + 1.15); c.closePath(); }, '#e83a5a', { flat: true, lw: 1.2 }); lc.fillStyle = '#c8a070'; lc.fillRect(x - 1.6, py - 7.5, 3.2, 2); lc.fillStyle = 'rgba(255,255,255,.6)'; lc.beginPath(); lc.arc(x - 1.4, py - 0.8, 1, 0, TAU); lc.fill(); }
        else { const c = RAR[f.it.r].c, gy = y - 7 + bob; lc.save(); lc.globalCompositeOperation = 'lighter'; glow(lc, x, gy, 14, c, 0.35); lc.restore(); lc.globalAlpha = 0.3; lc.fillStyle = c; lc.fillRect(x - 1, y - 34, 2, 30); lc.globalAlpha = 1; cel(lc, cc => { cc.moveTo(x, gy - 5.5); cc.lineTo(x + 4.5, gy); cc.lineTo(x, gy + 5.5); cc.lineTo(x - 4.5, gy); cc.closePath(); }, c, { flat: true, lw: 1.2 }); lc.fillStyle = 'rgba(255,255,255,.7)'; lc.beginPath(); lc.moveTo(x, gy - 4); lc.lineTo(x - 2.5, gy); lc.lineTo(x, gy); lc.fill(); }
      } }); break; }
    }
  }
}
function drawProj(cx, cy) {
  for (const p of G.proj) {
    const x = p.x - cx, y = p.y - cy, c = Math.cos(p.ang), s = Math.sin(p.ang);
    lc.fillStyle = 'rgba(0,0,0,.2)'; lc.fillRect(x - 1, y + 6, 3, 1);
    switch (p.k) {
      case 'arrow': case 'earrow': case 'bigarrow': { const L = p.k === 'bigarrow' ? 10 : 6; lc.strokeStyle = p.k === 'earrow' ? '#ffb0a0' : p.k === 'bigarrow' ? '#a8eaff' : '#f0e8d8'; lc.lineWidth = p.k === 'bigarrow' ? 2 : 1; lc.beginPath(); lc.moveTo(x - c * L, y - s * L); lc.lineTo(x, y); lc.stroke(); lc.lineWidth = 1; lc.fillStyle = '#ffffff'; lc.fillRect(x, y, 1, 1); break; }
      case 'fire': case 'efire': lc.fillStyle = '#ff5020'; lc.beginPath(); lc.arc(x, y, 3.5, 0, TAU); lc.fill(); lc.fillStyle = '#ffd060'; lc.beginPath(); lc.arc(x, y, 1.8, 0, TAU); lc.fill(); break;
      case 'eice': case 'ice': lc.fillStyle = '#a8eaff'; lc.fillRect(x - 2, y - 2, 4, 4); lc.fillStyle = '#fff'; lc.fillRect(x - 1, y - 1, 2, 2); break;
      case 'ghost': lc.fillStyle = '#80f0ff'; lc.globalAlpha = 0.8; lc.beginPath(); lc.arc(x, y, 3, 0, TAU); lc.fill(); lc.globalAlpha = 1; lc.fillStyle = '#fff'; lc.fillRect(x - 1, y - 1, 2, 2); break;
      case 'web': lc.strokeStyle = '#e8e8f0'; lc.beginPath(); lc.arc(x, y, 3, 0, TAU); lc.stroke(); lc.fillStyle = '#e8e8f0'; lc.fillRect(x - 1, y - 1, 2, 2); break;
      case 'knife': lc.strokeStyle = '#c8d0e0'; lc.beginPath(); lc.moveTo(x - c * 4, y - s * 4); lc.lineTo(x, y); lc.stroke(); lc.fillStyle = '#7ae05a'; lc.fillRect(x, y, 1, 1); break;
      case 'hammer': { const a = p.t * 20; lc.save(); lc.translate(x, y); lc.rotate(a); lc.fillStyle = '#6a4a2a'; lc.fillRect(-1, -5, 2, 8); lc.fillStyle = '#ffe8a0'; lc.fillRect(-4, -7, 8, 4); lc.restore(); break; }
    }
  }
}
// ---------- clima ----------
const WPART = [];
function weatherKind() {
  if (!G) return null; if (G.map.kind !== 'world') return G.map.weather;
  const r = G.map.region[clamp(Math.floor(P.y / TS), 0, WH - 1) * WW + clamp(Math.floor(P.x / TS), 0, WW - 1)];
  if (r === 0) return 'snow'; if (r === 2 || r === OC) return 'ash'; if (r === 5) return 'petals'; if (r === 4) return isNight() ? 'fireflies' : 'leaves'; if (r === 3 && (S.day % 3 === 0)) return 'rain'; return null;
}
function drawWeather(dt) {
  const k = weatherKind(); if (!k) drawMotes(dt); const want = k ? (k === 'rain' ? 120 : k === 'fireflies' ? 30 : 70) : 0;
  while (WPART.length < want) WPART.push({ x: rng() * LW, y: rng() * LH, s: rng(), k });
  if (WPART.length > want) WPART.length = want;
  const dx = G.cam.dx || 0, dy = G.cam.dy || 0;
  for (const p of WPART) {
    p.k = k; p.x -= dx; p.y -= dy;
    if (k === 'snow') { p.y += (12 + p.s * 18) * dt; p.x += Math.sin(animT + p.s * 10) * 8 * dt; lc.fillStyle = '#ffffff'; lc.beginPath(); lc.arc(p.x, p.y, p.s > 0.7 ? 1.3 : 0.8, 0, TAU); lc.fill(); }
    else if (k === 'ash') { p.y += (8 + p.s * 10) * dt; p.x += (6 + Math.sin(animT * 2 + p.s * 9) * 6) * dt; lc.fillStyle = p.s > 0.8 ? '#ff8040' : '#8a8088'; lc.beginPath(); lc.arc(p.x, p.y, 0.8, 0, TAU); lc.fill(); }
    else if (k === 'rain') { p.y += (160 + p.s * 60) * dt; p.x -= 30 * dt; lc.fillStyle = 'rgba(180,200,255,.6)'; lc.fillRect(p.x, p.y, 0.6, 5); }
    else if (k === 'petals') { p.y += (12 + p.s * 10) * dt; p.x += (Math.sin(animT * 1.2 + p.s * 12) * 16 + 6) * dt; lc.fillStyle = p.s > 0.6 ? '#ff6a7a' : p.s > 0.3 ? '#d83048' : '#ffb0b8'; lc.beginPath(); ell(lc, p.x, p.y, 1.4, p.s > 0.5 ? 1 : 0.7, animT + p.s * 9); lc.fill(); }
    else if (k === 'leaves') { p.y += (10 + p.s * 8) * dt; p.x += Math.sin(animT * 1.5 + p.s * 12) * 14 * dt; lc.fillStyle = p.s > 0.5 ? '#c8a040' : '#7ab040'; lc.beginPath(); ell(lc, p.x, p.y, 1.5, 0.8, animT * 2 + p.s * 9); lc.fill(); }
    else if (k === 'fireflies') { p.x += Math.sin(animT * 0.8 + p.s * 20) * 10 * dt; p.y += Math.cos(animT * 0.7 + p.s * 13) * 8 * dt; lc.fillStyle = `rgba(220,255,120,${0.4 + Math.sin(animT * 3 + p.s * 30) * 0.4})`; lc.beginPath(); lc.arc(p.x, p.y, 0.8, 0, TAU); lc.fill(); }
    if (p.y > LH) p.y -= LH; if (p.y < 0) p.y += LH; if (p.x > LW) p.x -= LW; if (p.x < 0) p.x += LW;
  }
}
// ---------- luz ----------
function drawLight(cx, cy, list) {
  const d = darkness(); if (d <= 0.01 || !P) return;
  dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, LW, LH); dc.fillStyle = G.map.kind === 'world' ? `rgba(10,12,40,${d})` : `rgba(6,4,14,${d})`; dc.fillRect(0, 0, LW, LH);
  dc.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const g = dc.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.6, `rgba(0,0,0,${a * 0.6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = g; dc.fillRect(x - r, y - r, r * 2, r * 2); };
  const flick = 1 + Math.sin(animT * 12) * 0.04;
  hole(P.x - cx, P.y - 8 - cy, (P.invis > 0 ? 40 : 75) * flick, 0.95);
  for (const L of list) hole(L.x - cx, L.y - cy, L.r * flick, 1);
  for (const p of G.proj) if (p.k === 'fire' || p.k === 'efire' || p.k === 'ghost') hole(p.x - cx, p.y - cy, 22, 0.9);
  for (const f of G.fx) if (f.k === 'tele' || f.k === 'nova' || f.k === 'pillar' || f.k === 'bolt') hole(f.x - cx, f.y - cy, 40, 0.8);
  for (const e of G.ents) if (!e.dead && (e.look && (e.look.torch || e.look.glow) || e.burn > 0)) hole(e.x - cx, e.y - 8 - cy, e.look && e.look.torch ? 45 : 18, 0.9);
  dc.globalCompositeOperation = 'source-over'; lc.drawImage(dk, 0, 0, dk.width, dk.height);
  // brilho quente
  lc.globalCompositeOperation = 'lighter';
  for (const L of list) { const x = L.x - cx, y = L.y - cy, g = lc.createRadialGradient(x, y, 0, x, y, L.r * 0.7); g.addColorStop(0, hexA(L.c, 0.22 * d)); g.addColorStop(1, 'rgba(0,0,0,0)'); lc.fillStyle = g; lc.fillRect(x - L.r, y - L.r, L.r * 2, L.r * 2); }
  lc.globalCompositeOperation = 'source-over';
}
function hexA(h, a) { const [r, g, b] = hexRGB(h); return `rgba(${r},${g},${b},${a})`; }
// ---------- cena completa ----------
function renderScene(dt) {
  if (!G) return; const m = G.map;
  // câmera com antecipação
  const look = P ? { x: P.x + P.vx * 0.25, y: P.y - 8 + P.vy * 0.25 } : { x: m.w * 8, y: m.h * 8 };
  let tx = look.x - LW / 2, ty = look.y - LH / 2; tx = clamp(tx, 0, Math.max(0, m.w * TS - LW)); ty = clamp(ty, 0, Math.max(0, m.h * TS - LH));
  if (m.w * TS < LW) tx = (m.w * TS - LW) / 2; if (m.h * TS < LH) ty = (m.h * TS - LH) / 2;
  const ox = G.cam.x, oy = G.cam.y; G.cam.x = lerp(G.cam.x, tx, Math.min(1, dt * 8)); G.cam.y = lerp(G.cam.y, ty, Math.min(1, dt * 8));
  if (Math.abs(G.cam.x - tx) > 300 || Math.abs(G.cam.y - ty) > 300) { G.cam.x = tx; G.cam.y = ty; }
  G.cam.dx = G.cam.x - ox; G.cam.dy = G.cam.y - oy;
  let sx = 0, sy = 0; if (G.cam.shake > 0) { sx = rand(-1, 1) * G.cam.shake; sy = rand(-1, 1) * G.cam.shake; G.cam.shake = Math.max(0, G.cam.shake - dt * 25); }
  const VKk = PS * DPR, cx = Math.round((G.cam.x + sx) * VKk) / VKk, cy = Math.round((G.cam.y + sy) * VKk) / VKk;
  ctx.setTransform(VKk, 0, 0, VKk, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.lineWidth = 1; ctx.lineJoin = 'round';
  drawTiles(m, cx, cy);
  // objetos
  const list = [], lights = [], vis = objsIn(m, cx - 48, cy - 48, cx + LW + 48, cy + LH + 64), objOut = [];
  for (const o of vis) { if (o.x < cx - 60 || o.x > cx + LW + 60 || o.y < cy - 10 || o.y > cy + LH + 80) continue; objDraw(o, cx, cy, objOut); if (o.light) lights.push({ x: o.x, y: o.y - 6, r: o.light.r, c: o.light.c }); if (o.type === 'castle') lights.push({ x: o.x, y: o.y - 20, r: 70, c: '#ffc060' }); }
  const decals = objOut.filter(s => s.y <= -1e8).sort((a, b) => a.y - b.y); for (const s of decals) lc.drawImage(s.s.cn, s.x, s.yy, s.w, s.h);
  for (const s of objOut) if (s.y > -1e8) list.push({ y: s.y, draw: () => { let a = 1; if (s.tree) { const tx = s.x + cx + s.w * 0.15, ty = s.yy + cy, w = s.w * 0.7; for (const e of G.ents) { if (e.dead || e.y >= s.y - 2 || e.y < ty + 8 || e.x < tx || e.x > tx + w) continue; if (e === P || e.team === 'e' || e.kind === 'wolf') { a = 0.38; break; } } } lc.globalAlpha = a; lc.drawImage(s.s.cn, s.x, s.yy, s.w, s.h); lc.globalAlpha = 1; if (s.flame) drawFlame(lc, s.flame[0], s.flame[1], s.flame[2]); } });
  drawTelegraphs(cx, cy);
  for (const e of G.ents) { if (e.x < cx - 40 || e.x > cx + LW + 40 || e.y < cy - 20 || e.y > cy + LH + 50) continue; drawEnt(e, cx, cy, list); }
  drawFx(cx, cy, list);
  if (G.mode === 'mission' && G.mission.exit) { const E = G.mission.exit, ex = E.x - cx, ey = E.y - cy; list.push({ y: E.y, draw: () => { // portal torii rubro com brilho
    const gl = 0.5 + Math.sin(animT * 4) * 0.25; lc.globalAlpha = gl * 0.5; lc.fillStyle = '#ffd040'; lc.beginPath(); lc.ellipse(ex, ey - 12, 12, 16, 0, 0, TAU); lc.fill(); lc.globalAlpha = 1;
    lc.fillStyle = '#5a0c12'; lc.fillRect(ex - 12, ey - 28, 3, 28); lc.fillRect(ex + 9, ey - 28, 3, 28); lc.fillStyle = '#c81e2a'; lc.fillRect(ex - 12, ey - 28, 2, 28); lc.fillRect(ex + 9, ey - 28, 2, 28);
    lc.fillStyle = '#1a1420'; lc.fillRect(ex - 16, ey - 32, 32, 3); lc.fillStyle = '#d0202c'; lc.fillRect(ex - 15, ey - 31, 30, 1); lc.fillStyle = '#a01820'; lc.fillRect(ex - 13, ey - 25, 26, 2);
    if (rng() < 0.3) part(E.x + rand(-9, 9), E.y - rand(0, 24), 0, -20, '#ffe080', 0.6, 1); } }); }
  list.sort((a, b) => a.y - b.y); for (const d of list) d.draw();
  // árvores na frente do herói ficam transparentes (já tratado)
  drawProj(cx, cy);
  for (const p of G.parts) { lc.globalAlpha = clamp(1 - p.t / p.life, 0, 1); lc.fillStyle = p.c; lc.beginPath(); lc.arc(p.x - cx, p.y - cy, p.sz * 0.62, 0, TAU); lc.fill(); } lc.globalAlpha = 1;
  drawAmbient(cx, cy);
  drawLight(cx, cy, lights);
  drawWeather(dt);
  // composição
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(getVignette(), 0, 0);
  if (P && P.hp < P.mhp * 0.3 && !P.dead) { ctx.fillStyle = `rgba(200,0,0,${0.12 + Math.sin(animT * 6) * 0.08})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  drawOverlay(cx, cy);
}
function drawOverlay(cx, cy) {
  const k = PS * DPR, fs = Math.round(clamp(PS * 5.2, 14, 26) * DPR);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const t of G.txts) {
    const a = clamp(1 - t.t / 0.9, 0, 1), x = (t.x - cx) * k, y = (t.y - cy - t.t * 22) * k, size = t.big ? fs * 1.4 : fs;
    ctx.globalAlpha = a; ctx.font = `bold ${size}px Georgia, 'Times New Roman', serif`; ctx.fillStyle = '#120c18'; ctx.fillText(t.s, x + 2 * DPR, y + 2 * DPR); ctx.fillStyle = t.c; ctx.fillText(t.s, x, y);
  }
  ctx.globalAlpha = 1;
  // nomes das cidades e prompt
  if (G.map.kind === 'world') {
    ctx.font = `bold ${Math.round(fs * 0.85)}px Georgia, 'Times New Roman', serif`;
    for (const c of G.map.cities) { const x = (c.x - cx) * k, y = (c.y - (CITIES[c.i].cap ? 112 : 92) - cy) * k; if (x < -100 || x > cv.width + 100 || y < -50 || y > cv.height + 100) continue; const K = OWNC(S.owners[c.i]); const th = S.threats.find(t => t.city === c.i); ctx.fillStyle = '#120c18'; ctx.fillText(CITIES[c.i].n, x + 2 * DPR, y + 2 * DPR); ctx.fillStyle = th && Math.floor(animT * 3) % 2 ? '#ff4a3a' : K.color; ctx.fillText(CITIES[c.i].n, x, y); }
    if (S.tide) { const c = G.map.citadel, x = (c.x - cx) * k, y = (c.y - 112 - cy) * k; ctx.fillStyle = '#80f0ff'; ctx.fillText('Cidadela Cinzenta', x, y); }
  }
  if (G.prompt && !G.paused) { const x = (G.prompt.x - cx) * k, y = (G.prompt.y - 60 - cy) * k; const s = (isTouch && lastInput === 'touch' ? '' : '[E] ') + G.prompt.t; ctx.font = `bold ${Math.round(fs * 0.9)}px Georgia, 'Times New Roman', serif`; const w = ctx.measureText(s).width + 16 * DPR; ctx.fillStyle = 'rgba(18,12,24,.85)'; ctx.fillRect(x - w / 2, y - 12 * DPR, w, 24 * DPR); ctx.strokeStyle = '#ffd040'; ctx.lineWidth = 2 * DPR; ctx.strokeRect(x - w / 2, y - 12 * DPR, w, 24 * DPR); ctx.fillStyle = '#ffd040'; ctx.fillText(s, x, y + DPR); }
  // joystick
  if (touch.on) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(touch.ox * DPR, touch.oy * DPR, 46 * DPR, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc((touch.ox + touch.dx * 46) * DPR, (touch.oy + touch.dy * 46) * DPR, 20 * DPR, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  // seta guia: ameaça às suas vilas (vermelha) ou objetivo da história (dourada)
  const MM = G.mode === 'mission' ? G.mission : null, mTg = MM && !G.ended ? (MM.chase && MM.fug && !MM.fug.dead && !MM.caught ? { x: MM.fug.x, y: MM.fug.y, n: 'Espião' } : MM.flee ? { x: MM.exit.x, y: MM.exit.y, n: 'Portal' } : null) : null;
  if ((G.map.kind === 'world' || mTg) && P && !G.title) {
    let tg = null, red = false; const th = mTg ? null : S.threats.find(t => S.owners[t.city] === S.kingdom);
    if (mTg) { tg = mTg; red = !!MM.chase; }
    if (th) { const c = G.map.cities.find(q => q.i === th.city); if (c) { tg = { x: c.gx, y: c.gy, n: CITIES[c.i].n }; red = true; } }
    if (!tg) tg = storyTarget();
    if (tg) { const dx = tg.x - P.x, dy = tg.y - P.y, d = Math.hypot(dx, dy); if (d > 120) { const a = Math.atan2(dy, dx), R = Math.min(cv.width, cv.height) * 0.36, x = cv.width / 2 + Math.cos(a) * R, y = cv.height / 2 + Math.sin(a) * R, bl = Math.floor(animT * 3) % 2;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#120c18'; ctx.beginPath(); ctx.moveTo(17 * DPR, 0); ctx.lineTo(-10 * DPR, -12 * DPR); ctx.lineTo(-10 * DPR, 12 * DPR); ctx.fill(); ctx.fillStyle = red ? (bl ? '#ff4a3a' : '#ffd040') : (bl ? '#ffd040' : '#fff0a0'); ctx.beginPath(); ctx.moveTo(14 * DPR, 0); ctx.lineTo(-8 * DPR, -9 * DPR); ctx.lineTo(-8 * DPR, 9 * DPR); ctx.fill(); ctx.restore();
      const lb = (tg.n || '') + ' ' + Math.round(d / TS) + 'm'; ctx.font = `bold ${Math.round(fs * 0.7)}px Georgia, 'Times New Roman', serif`; const ly = y + (Math.sin(a) > 0.3 ? -22 : 24) * DPR; ctx.fillStyle = '#120c18'; ctx.fillText(lb, x + 2 * DPR, ly + 2 * DPR); ctx.fillStyle = red ? '#ff8a7a' : '#ffe8a0'; ctx.fillText(lb, x, ly); } }
  }
}
// ---------- atualização de efeitos ----------
function updFx(dt) {
  for (const f of G.fx) { f.t += dt; if (f.k === 'tele' && f.t >= f.life && !f.done) { f.done = 1; if (f.fn) f.fn(); } if (f.k === 'meteor' && f.t >= f.life) f.dead = 1;
    if (f.k === 'loot' && P && !P.dead) { const d = Math.hypot(P.x - f.x, P.y - f.y); if (d < 50 && f.t > 0.4) { f.x += (P.x - f.x) * Math.min(1, dt * 8); f.y += (P.y - f.y) * Math.min(1, dt * 8); } if (d < 8 && f.t > 0.4) { f.dead = 1; if (f.type === 'gold') { S.gold += f.v; txt(P.x, P.y - 20, '+' + f.v, '#ffd040'); sfx('coin'); } else if (f.type === 'potion') { if (S.potions < potMax()) { S.potions++; txt(P.x, P.y - 20, '+poção', '#ff8aa0'); sfx('pick'); } else { f.dead = 0; } } else { const msg = addItem(f.it); txt(P.x, P.y - 24, f.it.name, RAR[f.it.r].c); toast((msg || 'Item: ' + f.it.name)); sfx('pick'); } } }
  }
  G.fx = G.fx.filter(f => !f.dead && (f.k === 'loot' ? f.t < f.life : f.t < f.life + 0.01));
  for (const z of G.zones) { z.t += dt; if (z.fn && !z.fired && z.t >= z.at) { z.fired = 1; z.fn(); } if (z.tick && z.t >= z.at) z.tick(z, dt); }
  G.zones = G.zones.filter(z => z.life ? z.t < z.life : !z.fired);
  for (const p of G.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= 0.96; } G.parts = G.parts.filter(p => p.t < p.life);
  for (const t of G.txts) t.t += dt; G.txts = G.txts.filter(t => t.t < 0.9);
}
