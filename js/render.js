// A Última Coroa — desenho do mundo e HUD
'use strict';

const FONT_T = 'Cinzel, Georgia, serif';
const FONT_B = '"Barlow", "Segoe UI", system-ui, sans-serif';

function render() {
  const g = G.ctx, W = G.vw, H = G.vh;
  if (!S) return;
  const th = FLOORS[S.floor].theme;
  g.fillStyle = S.kind === 'dungeon' || S.kind === 'arena' ? '#07080b' : th.sky; g.fillRect(0, 0, W, H);
  g.save();
  const sx = (Math.random() - 0.5) * G.shake, sy = (Math.random() - 0.5) * G.shake;
  const ox = Math.round(W / 2 - G.cam.x + sx), oy = Math.round(H / 2 - G.cam.y + sy);
  g.translate(ox, oy);
  // mapa
  const vx = G.cam.x - W / 2 - 40, vy = G.cam.y - H / 2 - 40;
  const srcX = Math.max(0, vx), srcY = Math.max(0, vy), srcW = Math.min(S.map.img.width - srcX, W + 80), srcH = Math.min(S.map.img.height - srcY, H + 80);
  if (srcW > 0 && srcH > 0) g.drawImage(S.map.img, srcX, srcY, srcW, srcH, srcX, srcY, srcW, srcH);
  if (S.kind === 'arena') drawArenaDecor(g);
  drawFeats(g);
  drawTele(g);
  // entidades ordenadas por Y
  const ents = [];
  for (const n of S.map.npcs) ents.push({ y: n.y, d: () => drawNpc(g, n) });
  for (const e of S.enemies) ents.push({ y: e.y, d: () => drawCreature(g, e, G.t) });
  for (const a of S.allies) ents.push({ y: a.y, d: () => drawAlly(g, a) });
  if (S.boss && !S.boss.dead) ents.push({ y: S.boss.y, d: () => drawBoss(g, S.boss) });
  if (pl.state !== 'dead') ents.push({ y: pl.y, d: () => drawPlayer(g) });
  ents.sort((a, b) => a.y - b.y).forEach((e) => e.d());
  // efeitos de golpe
  for (const f of S.fx) {
    const k = f.t / f.max; g.save(); g.globalAlpha = k; g.strokeStyle = f.color; g.shadowColor = f.color; g.shadowBlur = 16; g.lineCap = 'round';
    g.lineWidth = 3 + 6 * k;
    g.beginPath();
    if (f.arc >= Math.PI * 2 - 0.01) g.arc(f.x, f.y, f.r * (1.1 - k * 0.2), 0, Math.PI * 2);
    else g.arc(f.x, f.y, f.r * (1.05 - k * 0.15), f.ang - f.arc / 2, f.ang + f.arc / 2);
    g.stroke(); g.restore();
  }
  for (const p of S.projectiles) {
    g.save(); g.fillStyle = p.color; g.shadowColor = p.color; g.shadowBlur = 10;
    if (p.knife) { g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.fillRect(-7, -1.5, 14, 3); }
    else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
  for (const p of S.parts) { g.globalAlpha = clamp(p.life / p.max, 0, 1); g.fillStyle = p.color; g.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
  g.globalAlpha = 1;
  // cursores, nomes e barras
  for (const n of S.map.npcs) if (!n.object) drawCursor(g, n.x, n.y - 34, '#ffd84a', n.name, null, dist(n, pl) < 160 ? n.role : null);
  for (const e of S.enemies) {
    const col = e.kind === 'duelist' ? '#5aff7a' : e.orange ? '#ff9a2a' : '#ff4a4a';
    const label = (dist(e, pl) < 260 || e.hp < e.maxHp || pl.lock === e) ? (slotted('deteccao') || e.kind === 'duelist' ? `${e.name} Nv.${e.lvl}` : e.name) : null;
    drawCursor(g, e.x, e.y - e.r - (e.shape === 'wasp' ? 26 : 18), col, label, e.hp < e.maxHp || e.kind === 'duelist' ? e.hp / e.maxHp : null);
    if (pl.lock === e) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.beginPath(); g.arc(e.x, e.y, e.r + 8, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
  }
  for (const a of S.allies) drawCursor(g, a.x, a.y - 34, a.down ? '#7a8a7a' : '#5aff7a', a.name, a.hp / a.maxHp);
  if (S.boss && !S.boss.dead && !S.boss.air) drawCursor(g, S.boss.x, S.boss.y - S.boss.r - 26, '#ff2a2a', null, null);
  if (pl.state !== 'dead') drawCursor(g, pl.x, pl.y - 36, '#5aff7a', null, null);
  // textos
  for (const t of S.texts) { g.globalAlpha = clamp(t.t / 0.4, 0, 1); g.font = `700 ${t.size}px ${FONT_B}`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(t.text, t.x, t.y); g.fillStyle = t.color; g.fillText(t.text, t.x, t.y); }
  g.globalAlpha = 1;
  // prompt de interação
  const it = nearestInteract();
  if (it && pl.state === 'idle') {
    const label = it.type === 'npc' ? `Falar com ${it.o.name}` : it.type === 'gate' ? 'Portal de Teletransporte' : it.type === 'bossdoor' ? 'Sala do Chefe: Reunião de Estratégia' : it.type === 'node' ? (it.o.kind === 'ore' ? 'Minerar' : 'Colher ervas') : it.o.locked ? 'Baú trancado' : 'Abrir baú';
    drawPrompt(g, it.o.x, it.o.y - 54, '[E] ' + label);
  }
  g.restore();
  // vinheta na masmorra
  if (S.kind === 'dungeon' || S.kind === 'arena') { const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if (pl.state === 'post') { g.fillStyle = 'rgba(80,0,0,.12)'; g.fillRect(0, 0, W, H); }
  drawHUD(g, W, H);
  if (G.fade > 0) { g.fillStyle = `rgba(4,6,12,${G.fade})`; g.fillRect(0, 0, W, H); }
}

function drawArenaDecor(g) {
  const c = S.map.center, r = S.map.radius;
  g.save(); g.strokeStyle = 'rgba(255,220,150,.18)'; g.lineWidth = 3; g.beginPath(); g.arc(c.x, c.y, r * 0.55, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(c.x, c.y, r * 0.98, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + G.t * 0.05; g.beginPath(); g.moveTo(c.x + Math.cos(a) * r * 0.55, c.y + Math.sin(a) * r * 0.55); g.lineTo(c.x + Math.cos(a) * r * 0.98, c.y + Math.sin(a) * r * 0.98); g.stroke(); }
  // tochas
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; const x = c.x + Math.cos(a) * (r + 18), y = c.y + Math.sin(a) * (r + 10); const fl = 6 + Math.sin(G.t * 12 + i) * 2; const gr = g.createRadialGradient(x, y, 0, x, y, 50); gr.addColorStop(0, 'rgba(255,170,60,.35)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.fillRect(x - 50, y - 50, 100, 100); g.fillStyle = '#ffb040'; g.beginPath(); g.arc(x, y - 4, fl * 0.6, 0, Math.PI * 2); g.fill(); }
  if (FLOORS[S.floor].antiCrystal) { g.fillStyle = 'rgba(180,80,255,.05)'; g.beginPath(); g.arc(c.x, c.y, r, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

function drawFeats(g) {
  for (const f of S.map.feats) {
    if (f.type === 'gate') {
      const x = f.x, y = f.y;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + 26, 46, 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8a8478'; g.fillRect(x - 44, y - 50, 14, 76); g.fillRect(x + 30, y - 50, 14, 76);
      g.fillStyle = '#a8a294'; g.fillRect(x - 48, y - 62, 96, 16); g.fillStyle = '#6a665c'; g.fillRect(x - 48, y - 48, 96, 3);
      const gr = g.createRadialGradient(x, y - 10, 2, x, y - 10, 34); gr.addColorStop(0, 'rgba(200,240,255,.95)'); gr.addColorStop(0.5, `rgba(90,170,255,${0.55 + Math.sin(G.t * 3) * 0.15})`); gr.addColorStop(1, 'rgba(60,120,255,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y - 10, 30, 36, 0, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 2; i++) if (Math.random() < 0.3) part(x + rand(-24, 24), y + rand(-40, 20), 0, -30, '#bfe8ff', 0.8, 2);
    } else if (f.type === 'node') {
      const dep = f.cd > 0;
      if (f.kind === 'ore') { g.fillStyle = dep ? '#5a5a5a' : '#7a7a86'; g.beginPath(); g.moveTo(f.x - 14, f.y + 8); g.lineTo(f.x - 8, f.y - 10); g.lineTo(f.x + 6, f.y - 12); g.lineTo(f.x + 14, f.y + 8); g.fill(); if (!dep) { g.fillStyle = '#ffd86a'; g.fillRect(f.x - 4, f.y - 4, 4, 4); g.fillStyle = '#9ae0ff'; g.fillRect(f.x + 4, f.y - 2, 3, 3); } }
      else { g.fillStyle = dep ? '#4a5a3a' : '#3a8a3a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(f.x + (i - 2) * 4, f.y, 3, 10, (i - 2) * 0.3, 0, Math.PI * 2); g.fill(); } if (!dep) { g.fillStyle = '#ff6a8a'; g.beginPath(); g.arc(f.x, f.y - 9, 3, 0, Math.PI * 2); g.fill(); } }
    } else if (f.type === 'chest') {
      if (f.hidden && !f.revealed) continue;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(f.x - 13, f.y + 6, 28, 6);
      g.fillStyle = f.open ? '#5a3a22' : '#8a5a2a'; g.fillRect(f.x - 13, f.y - 8, 26, 16);
      g.fillStyle = f.locked && !f.open ? '#c0c0d0' : '#d8a840'; g.fillRect(f.x - 13, f.y - 3, 26, 3); g.fillRect(f.x - 2, f.y - 4, 4, 6);
      if (!f.open && f.hidden) { g.strokeStyle = 'rgba(255,220,100,.6)'; g.strokeRect(f.x - 16, f.y - 11, 32, 22); }
    } else if (f.type === 'trap') {
      if (!f.revealed) continue;
      g.strokeStyle = f.armed ? 'rgba(255,70,70,.8)' : 'rgba(120,120,120,.6)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(f.x - 10, f.y - 10); g.lineTo(f.x + 10, f.y + 10); g.moveTo(f.x + 10, f.y - 10); g.lineTo(f.x - 10, f.y + 10); g.stroke();
      g.beginPath(); g.arc(f.x, f.y, 13, 0, Math.PI * 2); g.stroke();
    } else if (f.type === 'bossdoor') {
      g.fillStyle = '#1a1210'; g.fillRect(f.x - 34, f.y - 40, 68, 52); g.fillStyle = '#5a3a2a'; g.fillRect(f.x - 30, f.y - 36, 28, 48); g.fillRect(f.x + 2, f.y - 36, 28, 48);
      g.fillStyle = '#c8a040'; g.beginPath(); g.arc(f.x - 6, f.y - 8, 3, 0, Math.PI * 2); g.arc(f.x + 6, f.y - 8, 3, 0, Math.PI * 2); g.fill();
      g.save(); g.shadowColor = '#ff3a3a'; g.shadowBlur = 20 + Math.sin(G.t * 3) * 8; g.fillStyle = '#ff5a4a'; g.font = `700 13px ${FONT_T}`; g.textAlign = 'center'; g.fillText('CHEFE', f.x, f.y - 46); g.restore();
    } else if (f.type === 'cave') {
      g.fillStyle = '#1a1614'; g.beginPath(); g.ellipse(f.x, f.y, 30, 40, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d8c8a0'; g.font = `700 12px ${FONT_T}`; g.textAlign = 'center'; g.fillText('Labirinto', f.x - 10, f.y - 48);
    } else if (f.type === 'stairsUp') {
      g.fillStyle = '#9a9488'; for (let i = 0; i < 4; i++) g.fillRect(f.x - 20 + i * 4, f.y - 10 + i * 6, 40 - i * 8, 6);
    }
  }
  // sinais de saída da cidade/campo
  for (const ex of S.map.exits || []) {
    if (S.kind === 'arena') { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(ex.x, ex.y, ex.w, ex.h); }
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `700 12px ${FONT_B}`; g.textAlign = 'center';
    const lx = clamp(ex.x + ex.w / 2, 60, S.map.w * TILE - 60);
    g.fillText('→ ' + ex.label, lx, ex.y + ex.h / 2);
  }
}

function drawTele(g) {
  for (const tl of S.tele) {
    const k = clamp(tl.t / tl.dur, 0, 1);
    g.save();
    g.fillStyle = tl.color + (0.12 + 0.18 * k) + ')'; g.strokeStyle = tl.color + '0.8)'; g.lineWidth = 2;
    const fillShape = (scale) => {
      g.beginPath();
      if (tl.shape === 'circle') g.arc(tl.x, tl.y, tl.r * scale, 0, Math.PI * 2);
      else if (tl.shape === 'arc') { g.moveTo(tl.x, tl.y); g.arc(tl.x, tl.y, tl.r * scale, tl.ang - tl.arc * Math.PI / 360, tl.ang + tl.arc * Math.PI / 360); g.closePath(); }
      else if (tl.shape === 'line') { g.save(); g.translate(tl.x, tl.y); g.rotate(tl.ang); g.rect(0, -tl.w / 2, tl.len * scale, tl.w); g.restore(); }
    };
    fillShape(1); g.fill(); g.stroke();
    g.fillStyle = tl.color + (0.25 + 0.2 * k) + ')'; fillShape(k); g.fill();
    g.restore();
  }
}

function drawNpc(g, n) {
  if (n.object === 'board') {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(n.x - 22, n.y + 8, 46, 6);
    g.fillStyle = '#5a3e26'; g.fillRect(n.x - 18, n.y - 6, 4, 18); g.fillRect(n.x + 14, n.y - 6, 4, 18);
    g.fillStyle = '#8a6a42'; g.fillRect(n.x - 22, n.y - 30, 44, 26);
    g.save(); g.shadowColor = '#7ad0ff'; g.shadowBlur = 12; g.fillStyle = '#bfe8ff'; g.fillRect(n.x - 16, n.y - 26, 14, 9); g.fillRect(n.x + 2, n.y - 24, 13, 8); g.fillRect(n.x - 10, n.y - 15, 16, 7); g.restore();
    return;
  }
  if (n.object === 'monument') {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(n.x, n.y + 14, 40, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#6a6a78'; g.fillRect(n.x - 36, n.y - 40, 72, 54); g.fillStyle = '#8a8a9a'; g.fillRect(n.x - 32, n.y - 36, 64, 46);
    g.fillStyle = '#4a4a58'; for (let i = 0; i < 6; i++) g.fillRect(n.x - 26, n.y - 30 + i * 7, 52 - (i % 3) * 8, 2);
    return;
  }
  const bob = Math.sin(G.t * 2 + n.x) * 0.8;
  drawHuman(g, n.x, n.y, 12, n.color, Math.PI / 2, { bob, hair: n.id === 'iara' ? '#d8d0b0' : n.id === 'smith' ? '#c84a2a' : n.id === 'info' ? '#4a4040' : '#3a2a20' });
  if (n.weapon) drawWeapon(g, n.x + 9, n.y + 2, Math.PI / 2 - 0.4, n.weapon, 20);
}
function drawAlly(g, a) {
  const f = a.facing || 0;
  g.save(); if (a.down) g.globalAlpha = 0.45;
  drawHuman(g, a.x, a.y, a.r, a.color, f, { hair: a.id === 'iara' ? '#d8d0b0' : '#3a2a20' });
  drawWeapon(g, a.x + Math.cos(f) * 8, a.y + Math.sin(f) * 8, f + (a.swing ? Math.sin(a.swing * 3) * 1.2 : 0.6), a.weapon, a.id === 'boris' ? 26 : 24, a.glow);
  g.restore();
}
function drawPlayer(g) {
  const look = P.look || { coat: '#2a3a5a', hair: '#2a2228' };
  const f = pl.facing;
  g.save();
  if (pl.inv > 0 && pl.state === 'roll') g.globalAlpha = 0.6;
  if (pl.hitFlash > 0) g.globalAlpha = 0.7;
  const bob = pl.state === 'idle' ? Math.sin(pl.walk * 14) * 1.2 : 0;
  drawHuman(g, pl.x, pl.y, pl.r, look.coat, f, { bob, hair: look.hair });
  let glow = null, wa = f + 0.7;
  if (pl.state === 'pre') { glow = pl.preArt.color; wa = f - 1.2 + Math.min(1, pl.preT / pl.preArt.pre) * 0.4; const k = Math.min(1, pl.preT / pl.preArt.pre); g.strokeStyle = pl.preArt.color; g.globalAlpha = 0.6; g.lineWidth = 3; g.beginPath(); g.arc(pl.x, pl.y, 22, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
  if (pl.state === 'art') { glow = pl.art.color; wa = f + Math.sin(pl.artT * 30) * 0.6; }
  if (pl.state === 'attack') wa = f - 1 + (pl.st / pl.atkDur) * 2;
  if (pl.state === 'parry') { wa = f - Math.PI / 2 + 0.3; glow = pl.parryT < 0.15 ? '#bff' : null; }
  if (pl.state === 'post') { g.globalAlpha = 0.85; }
  drawWeapon(g, pl.x + Math.cos(f) * 8, pl.y + Math.sin(f) * 8, wa, wType(), WEAPON_TYPES[wType()].reach * 0.48, glow);
  g.restore();
  if (pl.state === 'post') { g.fillStyle = 'rgba(255,90,90,.9)'; g.font = `700 10px ${FONT_B}`; g.textAlign = 'center'; g.fillText('PÓS-MOVIMENTO', pl.x, pl.y + 26); }
  if (pl.poison > 0) { if (Math.random() < 0.2) part(pl.x + rand(-8, 8), pl.y, 0, -30, '#b06aff', 0.6, 3); }
}
function drawBoss(g, b) {
  if (b.air) {
    const tl = S.tele.find((t) => t.owner === b && t.shape === 'circle' && t.onFire);
    const k = tl ? clamp(tl.t / tl.dur, 0, 1) : 1;
    const x = lerp(b.airFrom.x, b.airTo.x, k), y = lerp(b.airFrom.y, b.airTo.y, k);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + b.r * 0.8, b.r * (0.6 + k * 0.6), b.r * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.globalAlpha = 0.9; drawCreature(g, Object.assign({}, b, { x, y: y - Math.sin(k * Math.PI) * 120 }), G.t); g.restore();
    return;
  }
  drawCreature(g, b, G.t);
  if (b.barrier) { g.save(); g.strokeStyle = `rgba(255,220,120,${0.6 + Math.sin(G.t * 6) * 0.3})`; g.lineWidth = 3; g.shadowColor = '#ffd84a'; g.shadowBlur = 16; g.beginPath(); g.arc(b.x, b.y, b.r + 14, 0, Math.PI * 2); g.stroke(); g.restore(); }
  if (b.stagger > 0) { g.fillStyle = '#ffe14a'; g.font = `700 12px ${FONT_B}`; g.textAlign = 'center'; g.fillText('ATORDOADO', b.x, b.y + b.r + 18); }
}

function drawCursor(g, x, y, color, label, hpk, sub) {
  g.save(); g.fillStyle = color; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1.5;
  const bob = Math.sin(G.t * 4) * 1.5;
  g.beginPath(); g.moveTo(x - 6, y - 8 + bob); g.lineTo(x + 6, y - 8 + bob); g.lineTo(x, y + bob); g.closePath(); g.fill(); g.stroke();
  if (label) { g.font = `600 11px ${FONT_B}`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeText(label, x, y - 12); g.fillStyle = '#fff'; g.fillText(label, x, y - 12); }
  if (sub) { g.font = `500 10px ${FONT_B}`; g.strokeText(sub, x, y - 24); g.fillStyle = '#ffe9a0'; g.fillText(sub, x, y - 24); }
  if (hpk != null) { const w = 40; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - w / 2, y + 3 + 18, w, 4); g.fillStyle = hpk > 0.5 ? '#5aff7a' : hpk > 0.25 ? '#ffd84a' : '#ff4a4a'; g.fillRect(x - w / 2, y + 3 + 18, w * clamp(hpk, 0, 1), 4); }
  g.restore();
}
function drawPrompt(g, x, y, text) {
  g.save(); g.font = `600 13px ${FONT_B}`; const w = g.measureText(text).width + 20;
  g.fillStyle = 'rgba(10,20,36,.82)'; roundRect(g, x - w / 2, y - 14, w, 24, 6); g.fill(); g.strokeStyle = 'rgba(160,220,255,.6)'; g.stroke();
  g.fillStyle = '#e8f6ff'; g.textAlign = 'center'; g.fillText(text, x, y + 3); g.restore();
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function glass(g, x, y, w, h, r) { g.fillStyle = 'rgba(12,24,42,.72)'; roundRect(g, x, y, w, h, r || 8); g.fill(); g.strokeStyle = 'rgba(170,220,255,.35)'; g.lineWidth = 1; g.stroke(); }

// ---------- HUD ----------
function drawHUD(g, W, H) {
  const mh = maxHp(), hpk = P.hp / mh;
  // HP (canto superior esquerdo)
  glass(g, 14, 14, 330, 64, 10);
  g.fillStyle = '#e8f4ff'; g.font = `700 15px ${FONT_T}`; g.textAlign = 'left'; g.fillText(P.name, 26, 36);
  const nameW = g.measureText(P.name).width;
  g.font = `600 12px ${FONT_B}`; g.fillStyle = '#ffd98a'; g.fillText(`Nv. ${P.level}`, 26 + nameW + 10, 36);
  g.fillStyle = 'rgba(0,0,0,.5)'; roundRect(g, 26, 44, 306, 14, 4); g.fill();
  const hcol = hpk > 0.5 ? '#4ee08a' : hpk > 0.25 ? '#ffd84a' : '#ff4a4a';
  const grd = g.createLinearGradient(26, 0, 332, 0); grd.addColorStop(0, shade(hcol, -30)); grd.addColorStop(1, hcol);
  g.fillStyle = grd; roundRect(g, 26, 44, Math.max(0, 306 * hpk), 14, 4); g.fill();
  if (pl.poison > 0) { g.fillStyle = 'rgba(176,106,255,.45)'; roundRect(g, 26, 44, 306 * hpk, 14, 4); g.fill(); }
  g.fillStyle = '#fff'; g.font = `700 11px ${FONT_B}`; g.textAlign = 'right'; g.fillText(`${fmt(P.hp)} / ${fmt(mh)}`, 328, 55);
  // XP
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(26, 63, 306, 4); g.fillStyle = '#ffd84a'; g.fillRect(26, 63, 306 * P.xp / xpToNext(P.level), 4);
  // estado e buffs
  let bx = 18; g.textAlign = 'left'; g.font = `600 11px ${FONT_B}`;
  const tag = (txt, col) => { const w = g.measureText(txt).width + 14; glass(g, bx, 84, w, 20, 5); g.fillStyle = col; g.fillText(txt, bx + 7, 98); bx += w + 6; };
  tag(`${fmt(P.money)} Ducados`, '#ffd98a');
  if (S.kind === 'town' && !S.duel) tag('Zona Segura', '#9fe');
  if (S.kind === 'arena' && FLOORS[S.floor].antiCrystal) tag('Área Anti-Cristal', '#d0a0ff');
  if (pl.combatT < 5) tag('Em combate', '#ff9a8a');
  if (P.buff && P.buff.until > P.playTime) tag(`${P.buff.name} ${Math.ceil((P.buff.until - P.playTime) / 60)}min`, '#ffd166');
  if (P.statPts > 0) tag(`${P.statPts} pontos [Tab]`, '#ffe14a');
  if (weapon() && weapon().dur < weapon().maxDur * 0.25) tag(weapon().dur <= 0 ? 'Arma quebrada!' : 'Arma desgastada', '#ff9a5a');
  // chefe
  if (S.boss && !S.boss.dead) drawBossBars(g, W);
  // golpes (barra inferior)
  const arts = availableArts();
  const n = Math.max(arts.length, 1), bw = 64, gap = 8, total = n * bw + (n - 1) * gap;
  let x0 = W / 2 - total / 2; const y0 = H - 84;
  if (!arts.length) { glass(g, W / 2 - 200, y0 + 10, 400, 40, 8); g.fillStyle = '#ffb0a0'; g.font = `600 12px ${FONT_B}`; g.textAlign = 'center'; g.fillText('Sem golpes: coloque a skill da arma equipada num slot [Tab → Skills]', W / 2, y0 + 35); }
  arts.forEach((a, i) => {
    const x = x0 + i * (bw + gap), cd = pl.cds[a.id] || 0, maxcd = a.cd * derived().cdMult;
    glass(g, x, y0, bw, 64, 8);
    g.save(); g.shadowColor = a.color; g.shadowBlur = cd > 0 ? 0 : 12; g.fillStyle = cd > 0 ? shade(a.color, -90) : a.color; roundRect(g, x + 8, y0 + 8, bw - 16, 30, 6); g.fill(); g.restore();
    if (cd > 0) { g.fillStyle = 'rgba(0,0,0,.55)'; roundRect(g, x + 8, y0 + 8, (bw - 16) * (cd / maxcd), 30, 6); g.fill(); g.fillStyle = '#fff'; g.font = `700 13px ${FONT_B}`; g.textAlign = 'center'; g.fillText(cd.toFixed(1), x + bw / 2, y0 + 28); }
    else { g.fillStyle = 'rgba(0,0,0,.65)'; g.font = `800 15px ${FONT_B}`; g.textAlign = 'center'; g.fillText(ART_KEYS[i], x + bw / 2, y0 + 29); }
    g.fillStyle = '#dfefff'; g.font = `600 9.5px ${FONT_B}`; g.textAlign = 'center';
    const words = a.name.split(' '); const l1 = words.slice(0, Math.ceil(words.length / 2)).join(' '), l2 = words.slice(Math.ceil(words.length / 2)).join(' ');
    g.fillText(l1, x + bw / 2, y0 + 49); if (l2) g.fillText(l2, x + bw / 2, y0 + 59);
  });
  // itens rápidos (inferior esquerdo)
  const quick = [['Z', 'pocao', 'Poção'], ['X', 'cristal', 'Cristal'], ['C', 'teleporte', 'Teleporte'], ['G', 'faca', 'Facas']];
  quick.forEach(([k, id, nm], i) => {
    const x = 14 + i * 64, y = H - 64; glass(g, x, y, 58, 50, 8);
    g.fillStyle = '#ffe9a0'; g.font = `800 12px ${FONT_B}`; g.textAlign = 'left'; g.fillText(k, x + 7, y + 16);
    g.fillStyle = '#fff'; g.textAlign = 'right'; g.fillText('×' + (P.items[id] || 0), x + 52, y + 16);
    g.fillStyle = '#bcd'; g.font = `600 10px ${FONT_B}`; g.textAlign = 'center'; g.fillText(nm, x + 29, y + 38);
  });
  // Switch
  if (S.kind === 'arena' && S.boss && !S.boss.dead) {
    const x = W - 214, y = H - 64; glass(g, x, y, 200, 50, 8);
    const ready = pl.switchCd <= 0 && S.allies.some((a) => a.role === 'tank' && !a.down);
    g.fillStyle = ready ? '#7ff' : '#789'; g.font = `800 14px ${FONT_B}`; g.textAlign = 'center'; g.fillText(ready ? '[Q] SWITCH' : pl.switchCd > 0 ? `Switch ${pl.switchCd.toFixed(1)}s` : 'Switch indisponível', x + 100, y + 22);
    g.fillStyle = '#9ab'; g.font = `500 10px ${FONT_B}`; g.fillText('Bóris assume e cancela seu pós-movimento', x + 100, y + 39);
  }
  drawMinimap(g, W, H);
  // mensagens (lado esquerdo, acima dos itens)
  g.textAlign = 'left'; g.font = `600 12.5px ${FONT_B}`;
  G.msgs.forEach((m, i) => { const y = H - 92 - (G.msgs.length - 1 - i) * 20; g.globalAlpha = clamp(m.t, 0, 1); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(m.text, 18, y); g.fillStyle = m.color; g.fillText(m.text, 18, y); });
  g.globalAlpha = 1;
  // anúncios do Arbítrio
  G.announce.slice(-2).forEach((a, i) => {
    const y = (S.boss && !S.boss.dead ? 108 : 120) + i * 34; g.font = `600 14px ${FONT_B}`; const w = Math.min(W - 40, g.measureText(a.text).width + 40);
    g.globalAlpha = clamp(a.t, 0, 1); g.fillStyle = 'rgba(30,10,40,.8)'; roundRect(g, W / 2 - w / 2, y - 18, w, 28, 6); g.fill(); g.strokeStyle = 'rgba(255,190,120,.6)'; g.stroke();
    g.fillStyle = '#ffe2b8'; g.textAlign = 'center'; g.fillText(a.text, W / 2, y + 1); g.globalAlpha = 1;
  });
  // resultados (Congratulations)
  let ry = 224;
  G.results.forEach((r) => {
    const h = 18 + r.lines.length * 17, x = W - 250, y = ry; ry += h + 8;
    if (y + h > H - 100) return;
    g.globalAlpha = clamp(r.t, 0, 1); glass(g, x, y, 236, h, 8);
    r.lines.forEach((l, j) => { g.fillStyle = j === 0 ? '#ffd98a' : l.startsWith('★') ? '#d8b0ff' : '#e8f4ff'; g.font = `${j === 0 ? 700 : 500} 12px ${FONT_B}`; g.textAlign = 'left'; g.fillText(l, x + 12, y + 18 + j * 17); });
    g.globalAlpha = 1;
  });
  // banner
  if (G.banner) {
    const b = G.banner, a = clamp(Math.min(b.t, 3 - b.t) * 2, 0, 1);
    g.globalAlpha = a; g.textAlign = 'center';
    g.font = `700 ${Math.min(40, W / 18)}px ${FONT_T}`; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(b.title, W / 2, H * 0.3); g.fillStyle = '#fff4dc'; g.fillText(b.title, W / 2, H * 0.3);
    g.font = `600 15px ${FONT_B}`; g.strokeText(b.sub, W / 2, H * 0.3 + 28); g.fillStyle = '#bfe8ff'; g.fillText(b.sub, W / 2, H * 0.3 + 28);
    g.globalAlpha = 1;
  }
  // duelo
  if (S.duel && !S.duel.active) { g.font = `700 64px ${FONT_T}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 6; const t = Math.ceil(S.duel.count); g.strokeText(t, W / 2, H / 2 - 60); g.fillText(t, W / 2, H / 2 - 60); }
  if (pl.state === 'dead') { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, W, H); g.font = `700 34px ${FONT_T}`; g.textAlign = 'center'; g.fillStyle = '#ff8a8a'; g.fillText(P.hardcore ? 'Você caiu.' : 'Seu avatar se despedaçou', W / 2, H / 2); }
  // dica de controles
  g.fillStyle = 'rgba(220,235,255,.55)'; g.font = `500 11px ${FONT_B}`; g.textAlign = 'right'; g.fillText('Tab: menu · H: controles', W - 16, H - 74 - (S.kind === 'arena' && S.boss && !S.boss.dead ? 0 : -54));
}
function drawBossBars(g, W) {
  const b = S.boss, w = Math.min(560, W - 380), x = W / 2 - w / 2, y = 18;
  glass(g, x - 12, y - 6, w + 24, 76, 10);
  g.fillStyle = '#ffd8c8'; g.font = `700 16px ${FONT_T}`; g.textAlign = 'left'; g.fillText(b.name, x, y + 14);
  const bnW = g.measureText(b.name).width;
  g.fillStyle = '#c8a8a0'; g.font = `500 11px ${FONT_B}`; g.fillText(b.info.title + ' · ' + (b.phases[b.phase].name || 'Fase ' + (b.phase + 1)), x + bnW + 12, y + 14);
  const segW = (w - (b.bars - 1) * 6) / b.bars;
  for (let i = 0; i < b.bars; i++) {
    const sx = x + i * (segW + 6), barHp = clamp(b.hp - (b.bars - 1 - i) * b.perBar, 0, b.perBar) / b.perBar;
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(sx, y + 24, segW, 14);
    g.fillStyle = i === 0 && b.bars - Math.ceil(b.hp / b.perBar) >= b.bars - 1 ? '#ff2a4a' : '#d8394a'; g.fillRect(sx, y + 24, segW * barHp, 14);
    g.strokeStyle = 'rgba(255,200,200,.4)'; g.strokeRect(sx + 0.5, y + 24.5, segW - 1, 13);
  }
  g.font = `600 11px ${FONT_B}`; g.textAlign = 'left';
  let info = `Barras: ${Math.ceil(b.hp / b.perBar)}/${b.bars}`;
  if (b.barrier) info += ' · BARREIRA ativa (apare o golpe dourado)';
  if (b.opening > 0) info += ' · Abertura! +30% de dano';
  g.fillStyle = '#ffe0c8'; g.fillText(info, x, y + 56);
  if (b.adapted) { g.fillStyle = '#ff9a6a'; g.textAlign = 'right'; g.fillText(`Chefe adaptado ao golpe repetido: ${Math.round(b.adapted.v * 100)}% de dano. Varie ou use Switch!`, x + w, y + 56); }
}
function drawMinimap(g, W, H) {
  const m = S.map; if (!m.mm) return;
  const size = 170, x = W - size - 14, y = 14;
  glass(g, x - 4, y - 4, size + 8, size + 8, 8);
  const scale = Math.min(size / m.mm.width, size / m.mm.height) * (m.kind === 'field' ? 1.8 : m.kind === 'dungeon' ? 1.6 : 1);
  const px = pl.x / TILE * 2, py = pl.y / TILE * 2;
  g.save(); g.beginPath(); g.rect(x, y, size, size); g.clip();
  const ox = x + size / 2 - px * scale, oy = y + size / 2 - py * scale;
  const fx = m.kind === 'town' || m.kind === 'arena' ? x + (size - m.mm.width * scale) / 2 : ox, fy = m.kind === 'town' || m.kind === 'arena' ? y + (size - m.mm.height * scale) / 2 : oy;
  g.imageSmoothingEnabled = false;
  g.drawImage(m.mm, fx, fy, m.mm.width * scale, m.mm.height * scale);
  g.drawImage(m.fog, fx, fy, m.mm.width * scale, m.mm.height * scale);
  const dot = (wx, wy, col, r) => { g.fillStyle = col; g.beginPath(); g.arc(fx + wx / TILE * 2 * scale, fy + wy / TILE * 2 * scale, r, 0, Math.PI * 2); g.fill(); };
  for (const ex of m.exits || []) dot(ex.x + ex.w / 2, ex.y + ex.h / 2, '#7ad0ff', 3.5);
  if (m.bossDoor) dot(m.bossDoor.x, m.bossDoor.y, '#ff4a4a', 4);
  if (m.gate) dot(m.gate.x, m.gate.y, '#7ad0ff', 4);
  for (const e of S.enemies) if (dist(e, pl) < 400) dot(e.x, e.y, e.orange ? '#ff9a2a' : e.arch === 'fleer' ? '#ffd84a' : '#ff5a5a', 2);
  for (const n of m.npcs) dot(n.x, n.y, '#ffd84a', 2.5);
  if (S.boss && !S.boss.dead) dot(S.boss.x, S.boss.y, '#ff2a2a', 5);
  dot(pl.x, pl.y, '#5aff7a', 3.5);
  g.restore();
  g.fillStyle = '#cfe6ff'; g.font = `600 11px ${FONT_B}`; g.textAlign = 'center';
  const label = S.kind === 'town' ? FLOORS[S.floor].town : S.kind === 'field' ? FLOORS[S.floor].name : S.kind === 'dungeon' ? 'Labirinto' : 'Sala do Chefe';
  g.fillText(`Andar ${S.floor} · ${label}`, x + size / 2, y + size + 18);
}
