// Lâminas do Firmamento — HUD sobre o mundo 3D (o mundo é desenhado em render3d.js)
'use strict';

const FONT_T = 'Cinzel, Georgia, serif';
const FONT_B = '"Barlow", "Segoe UI", system-ui, sans-serif';

function headY(e, extra) { const u = e._g ? e._g.userData : {}; return (u.h || 1.9) + (u.hover || 0) + (extra == null ? 0.35 : extra); }

function render() {
  const g = G.ctx, W = G.vw, H = G.vh;
  if (!S) return;
  R3.frame(G.dt);
  g.clearRect(0, 0, W, H);
  if (!R3.ok) { g.fillStyle = '#0b0a1a'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = `600 16px ${FONT_B}`; g.textAlign = 'center'; g.fillText('Seu navegador não suporta WebGL, necessário para o mundo 3D.', W / 2, H / 2); }
  if (G.photo) {
    g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(0, 0, W, H * 0.07); g.fillRect(0, H * 0.93, W, H * 0.07);
    g.font = `700 22px ${FONT_T}`; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(P.name, 28, H * 0.93 - 40);
    g.font = `500 13px ${FONT_B}`; g.fillStyle = '#cfe6ff'; const a = armor(), w = weapon();
    g.fillText(`Nível ${P.level} · ${a ? a.name : 'sem roupa'}${w ? ' · ' + w.name : ''}${dualActive() ? ' + ' + offhand().name : ''}`, 28, H * 0.93 - 18);
    g.textAlign = 'right'; g.fillStyle = 'rgba(232,246,255,.75)'; g.fillText('Modo foto · mouse ou ← → giram · F volta ao jogo', W - 28, H * 0.93 - 18);
    if (G.fade > 0) { g.fillStyle = `rgba(4,6,12,${G.fade})`; g.fillRect(0, 0, W, H); }
    return;
  }
  drawObjective(g, W, H);
  const P2 = (x, y, h) => R3.project(x, y, h);
  // cursores, nomes e barras
  for (const n of S.map.npcs) if (!n.object) { const p = dist(n, pl) < 520 && P2(n.x, n.y, headY(n)); if (p) drawCursor(g, p.x, p.y, '#ffd84a', n.name, null, dist(n, pl) < 160 ? n.role : null); }
  for (const e of S.enemies) {
    if (dist(e, pl) > 700) continue;
    const p = P2(e.x, e.y, headY(e)); if (!p) continue;
    const col = e.kind === 'duelist' ? '#5aff7a' : e.orange ? '#ff9a2a' : '#ff4a4a';
    const label = (dist(e, pl) < 260 || e.hp < e.maxHp || pl.lock === e) ? (slotted('deteccao') || e.kind === 'duelist' ? `${e.name} Nv.${e.lvl}` : e.name) : null;
    drawCursor(g, p.x, p.y, col, label, e.hp < e.maxHp || e.kind === 'duelist' ? e.hp / e.maxHp : null);
    if (pl.lock === e) drawLock(g, e);
  }
  for (const a of S.allies) { const p = P2(a.x, a.y, headY(a)); if (p) drawCursor(g, p.x, p.y, a.down ? '#7a8a7a' : '#5aff7a', a.name, a.hp / a.maxHp); }
  if (S.boss && !S.boss.dead) { if (pl.lock === S.boss) drawLock(g, S.boss); if (!S.boss.air) { const p = P2(S.boss.x, S.boss.y, headY(S.boss, .6)); if (p) drawCursor(g, p.x, p.y, '#ff2a2a', S.boss.stagger > 0 ? 'ATORDOADO' : null, null); } }
  drawGuideHUD(g, W, H);
  // textos flutuantes
  for (const t of S.texts) {
    const p = P2(t.x, t.y0 != null ? t.y0 : t.y, 1.9 + t.rise); if (!p) continue;
    const k = clamp(t.t / 0.4, 0, 1), big = t.size >= 18 ? 1.25 : 1;
    g.globalAlpha = k; g.font = `800 ${Math.round(t.size * 1.3 * big)}px ${FONT_B}`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(t.text, p.x, p.y); g.fillStyle = t.color; g.fillText(t.text, p.x, p.y);
  }
  g.globalAlpha = 1;
  // prompt de interação
  const it = nearestInteract();
  if (it && pl.state === 'idle') {
    const label = it.type === 'guide' ? `Falar com ${GUIDE_NAME}` : it.type === 'npc' ? `Falar com ${it.o.name}` : it.type === 'gate' ? 'Portal de Teletransporte' : it.type === 'bossdoor' ? 'Sala do Chefe: Reunião de Estratégia' : it.type === 'node' ? (it.o.kind === 'ore' ? 'Minerar' : 'Colher ervas') : it.o.locked ? 'Baú trancado' : 'Abrir baú';
    const p = P2(it.o.x, it.o.y, it.type === 'npc' || it.type === 'guide' ? 2.7 : 1.6);
    if (p) drawPrompt(g, p.x, p.y - 28, (hintKey('interact') ? `[${hintKey('interact')}] ` : '') + label);
  }
  // vinheta e tons
  const dark = S.kind === 'dungeon' || S.kind === 'arena';
  { const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, dark ? 'rgba(0,0,0,.6)' : 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if (pl.state === 'post') { g.fillStyle = 'rgba(80,0,0,.14)'; g.fillRect(0, 0, W, H); }
  if (pl.state === 'art' && pl.art) { g.fillStyle = pl.art.color; g.globalAlpha = 0.06; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (P.hp / maxHp() < 0.25 && pl.state !== 'dead') { const a = 0.18 + Math.sin(G.t * 5) * 0.08; const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7); gr.addColorStop(0, 'rgba(120,0,0,0)'); gr.addColorStop(1, `rgba(160,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  // mira central quando não há alvo travado
  if (!pl.lock && document.pointerLockElement === G.canvas) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.arc(W / 2, H * 0.47, 4, 0, Math.PI * 2); g.stroke(); }
  const hs = clamp(Math.min(W / 1100, H / 640), 0.6, 1); G.hudS = hs;
  g.save(); g.scale(hs, hs); drawCallout(g, W / hs, H / hs); drawHUD(g, W / hs, H / hs); g.restore();
  if (CFG.hints && !Touch.active && !Pad.connected && !document.pointerLockElement && !UI.isOpen() && G.running && performance.now() - (G.lockHintT || 0) < 9000) { g.font = `600 13px ${FONT_B}`; g.textAlign = 'center'; g.fillStyle = 'rgba(232,246,255,.85)'; g.fillText('Clique na tela para controlar a câmera com o mouse (Esc solta o mouse)', W / 2, H - 132); }
  if (G.fade > 0) { g.fillStyle = `rgba(4,6,12,${G.fade})`; g.fillRect(0, 0, W, H); }
}

function drawLock(g, e) {
  const p = R3.project(e.x, e.y, headY(e, 0) * 0.55); if (!p) return;
  const s = 26 + Math.sin(G.t * 6) * 3;
  g.save(); g.strokeStyle = '#ff6a5a'; g.lineWidth = 2.5; g.shadowColor = '#ff3a2a'; g.shadowBlur = 8;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + G.t * 1.5; g.beginPath(); g.arc(p.x, p.y, s, a, a + 0.9); g.stroke(); }
  g.restore();
}

function drawCallout(g, W, H) {
  const c = G.callout; if (!c || c.t <= 0) return;
  const k = c.t / 1.3, a = clamp(c.t / 0.35, 0, 1), sc = 1 + Math.max(0, k - 0.85) * 2.2;
  g.save(); g.globalAlpha = a; g.translate(W / 2, H * 0.36); g.scale(sc, sc);
  g.font = `700 34px ${FONT_T}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(c.text).width;
  const gr = g.createLinearGradient(-w / 2 - 60, 0, w / 2 + 60, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(-w / 2 - 60, -26, w + 120, 52);
  g.strokeStyle = c.color; g.globalAlpha = a * 0.8; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-w / 2 - 40, 24); g.lineTo(w / 2 + 40, 24); g.stroke(); g.globalAlpha = a;
  g.shadowColor = c.color; g.shadowBlur = 22; g.fillStyle = '#ffffff'; g.fillText(c.text, 0, 0);
  g.shadowBlur = 0; g.lineWidth = 1; g.strokeStyle = c.color; g.strokeText(c.text, 0, 0);
  g.restore();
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
  if (!Touch.active) arts.forEach((a, i) => {
    const x = x0 + i * (bw + gap), cd = pl.cds[a.id] || 0, maxcd = a.cd * derived().cdMult;
    glass(g, x, y0, bw, 64, 8);
    g.save(); g.shadowColor = a.color; g.shadowBlur = cd > 0 ? 0 : 12; g.fillStyle = cd > 0 ? shade(a.color, -90) : a.color; roundRect(g, x + 8, y0 + 8, bw - 16, 30, 6); g.fill(); g.restore();
    if (cd > 0) { g.fillStyle = 'rgba(0,0,0,.55)'; roundRect(g, x + 8, y0 + 8, (bw - 16) * (cd / maxcd), 30, 6); g.fill(); g.fillStyle = '#fff'; g.font = `700 13px ${FONT_B}`; g.textAlign = 'center'; g.fillText(cd.toFixed(1), x + bw / 2, y0 + 28); }
    else { g.fillStyle = 'rgba(0,0,0,.65)'; g.font = `800 15px ${FONT_B}`; g.textAlign = 'center'; g.fillText(hintKey('art' + (i + 1)) || (i + 1), x + bw / 2, y0 + 29); }
    if (Pad.connected && Pad.sel === i) { g.strokeStyle = '#ffd98a'; g.lineWidth = 2; roundRect(g, x - 2, y0 - 2, bw + 4, 68, 9); g.stroke(); }
    g.fillStyle = '#dfefff'; g.font = `600 9.5px ${FONT_B}`; g.textAlign = 'center';
    const words = a.name.split(' '); const l1 = words.slice(0, Math.ceil(words.length / 2)).join(' '), l2 = words.slice(Math.ceil(words.length / 2)).join(' ');
    g.fillText(l1, x + bw / 2, y0 + 49); if (l2) g.fillText(l2, x + bw / 2, y0 + 59);
  });
  // itens rápidos (inferior esquerdo)
  const quick = [[hintKey('potion'), 'pocao', 'Poção'], [hintKey('crystal'), 'cristal', 'Cristal'], [hintKey('teleport'), 'teleporte', 'Teleporte'], [hintKey('knife'), 'faca', 'Facas']];
  if (!Touch.active) quick.forEach(([k, id, nm], i) => {
    const x = 14 + i * 64, y = H - 64; glass(g, x, y, 58, 50, 8);
    g.fillStyle = '#ffe9a0'; g.font = `800 12px ${FONT_B}`; g.textAlign = 'left'; g.fillText(k, x + 7, y + 16);
    g.fillStyle = '#fff'; g.textAlign = 'right'; g.fillText('×' + (P.items[id] || 0), x + 52, y + 16);
    g.fillStyle = '#bcd'; g.font = `600 10px ${FONT_B}`; g.textAlign = 'center'; g.fillText(nm, x + 29, y + 38);
  });
  // Switch
  if (S.kind === 'arena' && S.boss && !S.boss.dead && !Touch.active) {
    const x = W - 214, y = H - 64; glass(g, x, y, 200, 50, 8);
    const ready = pl.switchCd <= 0 && S.allies.some((a) => a.role === 'tank' && !a.down);
    g.fillStyle = ready ? '#7ff' : '#789'; g.font = `800 14px ${FONT_B}`; g.textAlign = 'center'; g.fillText(ready ? `[${hintKey('switch')}] SWITCH` : pl.switchCd > 0 ? `Switch ${pl.switchCd.toFixed(1)}s` : 'Switch indisponível', x + 100, y + 22);
    g.fillStyle = '#9ab'; g.font = `500 10px ${FONT_B}`; g.fillText('Bóris assume e cancela seu pós-movimento', x + 100, y + 39);
  }
  drawMinimap(g, W, H);
  // mensagens (lado esquerdo, acima dos itens)
  g.textAlign = 'left'; g.font = `600 12.5px ${FONT_B}`;
  G.msgs.forEach((m, i) => { const y = (Touch.active ? H * 0.58 : H - 92) - (G.msgs.length - 1 - i) * 20; g.globalAlpha = clamp(m.t, 0, 1); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(m.text, 18, y); g.fillStyle = m.color; g.fillText(m.text, 18, y); });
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
  g.fillStyle = 'rgba(220,235,255,.55)'; g.font = `500 11px ${FONT_B}`; g.textAlign = 'right'; if (CFG.hints && !Touch.active) g.fillText(Pad.connected ? 'Start: menu · ↓: controles' : `${Input.keyLabel('menu')}: menu · ${Input.keyLabel('help')}: controles`, W - 16, H - 74 - (S.kind === 'arena' && S.boss && !S.boss.dead ? 0 : -54));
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
