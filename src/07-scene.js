// PROTOTYPE - NOT FOR PRODUCTION
// Cena do mundo aberto e atualização do herói (compartilhada com missões).
function isNight() { if (!S) return false; const t = S.dayT % 1; return t > 0.74 || t < 0.1; }
function isNightScene() { return G && (G.map.kind === 'world' ? isNight() : G.map.dark > 0.5); }
function darkness() {
  if (!G) return 0; if (G.map.kind !== 'world') return G.map.dark || 0;
  const t = S.dayT % 1; // 0 = amanhecer
  if (t < 0.1) return 0.62 * (1 - t / 0.1); if (t < 0.62) return 0; if (t < 0.74) return 0.62 * ((t - 0.62) / 0.12); return 0.62;
}
function goWorld() {
  if (!WORLD || WORLD.seed !== S.wseed) { WORLD = genWorld(S.wseed); WORLD.seed = S.wseed; }
  WORLD.explored = unpackBits(S.explored, WW * WH);
  for (const p of WORLD.pois) { const st = S.pois[p.id]; if (p.obj) { p.obj.open = !!(st && st.opened); p.obj.used = !!(st && st.used); } }
  newScene(WORLD, 'world', { packs: [], camps: {} });
  const cap = WORLD.cities.find(c => CITIES[c.i].cap && c.i === CITIES.findIndex(cc => cc.cap && cc.k === S.kingdom));
  let pos = S.pos; if (!pos || hitsWall(WORLD, pos.x, pos.y, 5)) pos = { x: cap.gx, y: cap.gy + 40 };
  P = mkPlayer(pos.x, pos.y); P.mhp = pMaxHp(); if (S.hp == null) P.hp = P.mhp * 0.6; G.ents.push(P);
  if (S.wolf.has) { G.wolfE = mkWolf(P.x - 12, P.y + 4); if (S.wolf.hp == null) { G.wolfE.hp = G.wolfE.mhp * 0.5; } G.ents.push(G.wolfE); }
  else setupWolfQuest(cap);
  spawnHeroine(P.x + 14, P.y + 2);
  G.cam.x = P.x - LW / 2; G.cam.y = P.y - LH / 2;
  musMode = isNight() ? 'night' : 'map'; hideAll(); showHud(true);
}
function setupWolfQuest(cap) {
  // o animal da casa ferido, preso numa armadilha, guardado por caçadores
  const okQ = q => q && q.x > 40 && q.y > 40 && q.x < WW * TS - 40 && q.y < WH * TS - 40 && !hitsWall(WORLD, q.x, q.y, 6) && ![T.WATER, T.DEEP, T.LAVA].includes(tileAt(q.x, q.y));
  if (S.wolfQ === undefined || !okQ(S.wolfQ)) { S.wolfQ = null; for (const [ox, oy] of [[40, 300], [300, 60], [-300, 60], [40, -260], [40, 200], [200, 200], [-200, 200], [40, 140]]) { const x0 = cap.gx + ox, y0 = cap.gy + oy; if (x0 < 60 || y0 < 60 || x0 > WW * TS - 60 || y0 > WH * TS - 60) continue; const sp = freeSpot(x0, y0, 40, 0); if (okQ(sp)) { S.wolfQ = { x: sp.x, y: sp.y }; break; } } if (!S.wolfQ) { const sp = freeSpot(cap.gx, cap.gy + 60, 40, 10); S.wolfQ = { x: sp.x, y: sp.y }; } }
  const q = S.wolfQ, w = mkEnt({ kind: 'trapped', x: q.x, y: q.y, team: 'n', ai: 'none', hp: 1, mhp: 1, r: 5, look: { sp: PET().sp, tint: '#9a9aa4' }, immobile: 1, pose: 'i' });
  G.trapped = w; G.ents.push(w);
  if (!S.wolfHunters) { for (let i = 0; i < 2; i++) { const e = mkEnemy('bandido', q.x + (i ? 24 : -24), q.y - 10, 1, -1); e.hp = e.mhp = Math.round(e.mhp * 0.7); e.dmg *= 0.6; e.hunter = 1; G.ents.push(e); } }
}
function freeWolf() {
  const w = G.trapped; if (!w) return; if (G.ents.some(e => e.hunter && !e.dead)) { toast('Derrote os caçadores primeiro!'); return; }
  w.dead = true; G.trapped = null; S.wolf.has = true; S.wolf.hp = null; S.wolfHunters = true;
  G.wolfE = mkWolf(w.x, w.y); G.wolfE.hp = G.wolfE.mhp; G.ents.push(G.wolfE); sfx('howl'); burst(w.x, w.y - 6, '#ffffff', 12, 40);
  gainFame(15); save();
  dialog('Um companheiro leal', `<p>Você abre a armadilha. ${PET().a === 'a' ? 'A' : 'O'} ${petN()} ferid${PET().a} — o animal da sua casa — decide te seguir.</p><p>Dê um nome:</p><input class="nm" id="wolfName" maxlength="12" value="${esc(S.wolf.name)}"><p style="font-size:14px;opacity:.85">Ele luta ao seu lado, sobe de nível com você, aprende <b>${PET().sk}</b> (nv 5), <b>Matilha espiritual</b> (nv 10) e <b>Derrubar</b> (nv 15). Se cair, volta em 8s. <b>Q</b> (ou botão ANIMAL): seguir / ficar.</p>`, [{ t: 'Vamos!', c: 'grn', fn: () => { const v = ($('wolfName') && $('wolfName').value.trim()) || 'Garra'; S.wolf.name = v.slice(0, 12); save(); } }]);
}
// ---------- herói ----------
function inputVec() {
  let mx = 0, my = 0;
  if (held('KeyA') || held('ArrowLeft')) mx--; if (held('KeyD') || held('ArrowRight')) mx++; if (held('KeyW') || held('ArrowUp')) my--; if (held('KeyS') || held('ArrowDown')) my++;
  if (touch.on) { mx = touch.dx; my = touch.dy; }
  const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; } return [mx, my];
}
function updPlayer(dt) {
  if (P.dead) return; const C = CLS[S.cls]; P.mhp = Math.max(1, G.arena ? P.mhp : pMaxHp());
  P.cd -= dt; P.comboT -= dt; P.pcd = Math.max(0, P.pcd - dt); P.potCd = Math.max(0, (P.potCd || 0) - dt); P.aegis = Math.max(0, P.aegis - dt); P.atkT -= dt;
  const cdr = 1 + (G.arena ? G.arena.cdr : 0); for (let i = 0; i < 4; i++) P.scd[i] = Math.max(0, P.scd[i] - dt * cdr);
  if (P.invis > 0) P.invis -= dt;
  P.sta = Math.min(P.msta, P.sta + tune.staminaRegen * dt * (P.roll > 0 ? 0 : 1));
  G.combatT -= dt;
  if (G.combatT <= 0) { P.hp = Math.min(P.mhp, P.hp + P.mhp * tune.regenOutOfCombat * dt); if (tal('escudo')) P.ashield = Math.min(P.mhp * tal('escudo') * 0.08, P.ashield + P.mhp * 0.02 * dt); }
  if (S.kingdom === 4) P.hp = Math.min(P.mhp, P.hp + P.mhp * 0.004 * dt);
  if (tal('aura') && G.combatT > 0) for (const a of G.ents) if (a.team === 'p' && !a.dead && !a.downT && dist(a, P) < 70) a.hp = Math.min(a.mhp, a.hp + a.mhp * tal('aura') * 0.01 * dt);
  if (G.arena) P.buffT = Math.max(P.buffT, 0.1), P.buffDmg = Math.max(P.buffDmg, G.arena.dmg);
  const [mx, my] = inputVec();
  if (P.stun > 0 || P.freeze > 0) { P.vx = P.vy = 0; P.stun -= dt; P.freeze -= dt; P.pose = 'h'; return; }
  if (P.leap) { const L = P.leap; L.t += dt; const k = Math.min(1, L.t / L.T); const nx = lerp(L.x0, L.x, k), ny = lerp(L.y0, L.y, k); if (!hitsWall(G.map, nx, ny, 5)) { P.x = nx; P.y = ny; } P.z = Math.sin(k * Math.PI) * 18; if (k >= 1) { P.leap = null; P.z = 0; const r = skillRank(3); explode(P.x, P.y, 50 + r * 3, e => e.team === 'e', 3 + r * 0.6, '#c8a878', { player: 1, stun: 1.2 }); sfx('boom'); shake(8); } return; }
  if (P.dash) { const D = P.dash; D.t -= dt; moveEnt(P, Math.cos(D.a) * D.spd * dt, Math.sin(D.a) * D.spd * dt); part(P.x, P.y - 4, 0, 0, '#c8c0d8', 0.25, 1); if (D.fn) for (const e of ents('e')) if (!D.hit.has(e) && dist(e, P) < e.r + 12) { D.hit.add(e); D.fn(e); } if (D.t <= 0) P.dash = null; P.pose = 'a'; return; }
  if (P.roll > 0) { P.roll -= dt; const sp = 230; moveEnt(P, Math.cos(P.rollA) * sp * dt, Math.sin(P.rollA) * sp * dt); P.pose = 'w'; if (rng() < 0.5) part(P.x, P.y, 0, -5, '#c8b890', 0.3, 1); return; }
  let sp = pSpd() * (P.invis > 0 ? 1.15 : 1) * (P.slowT > 0 ? P.slow : 1) * (P.atkT > 0 && !C.ranged ? 0.55 : 1) * (tileAt(P.x, P.y) === T.WATER ? 0.6 : tileAt(P.x, P.y) === T.SNOW ? 0.92 : 1);
  if (G.map.kind === 'world' && G.map.roads && G.map.roads[Math.floor(P.y / TS) * WW + Math.floor(P.x / TS)]) sp *= 1.15;
  if (P.slowT > 0) P.slowT -= dt; if (P.root > 0) { P.root -= dt; sp = 0; }
  P.vx = lerp(P.vx, mx * sp, Math.min(1, dt * 14)); P.vy = lerp(P.vy, my * sp, Math.min(1, dt * 14));
  moveEnt(P, P.vx * dt, P.vy * dt);
  if (Math.abs(mx) + Math.abs(my) > 0.1 && P.atkT <= 0) P.face = Math.atan2(my, mx);
  P.pose = P.atkT > 0 ? 'a' : Math.hypot(P.vx, P.vy) > 10 ? 'w' : 'i';
  if (P.pose === 'w') { P.stepT = (P.stepT || 0) - dt; if (P.stepT <= 0) { P.stepT = 0.28; part(P.x + rand(-2, 2), P.y, rand(-5, 5), -6, tileAt(P.x, P.y) === T.SNOW ? '#ffffff' : '#a89870', 0.35, 1); } }
  if (tileAt(P.x, P.y) === T.LAVA && G.t % 0.5 < dt) hurt(P, P.mhp * 0.06, null, { dot: 1 });
  // ações
  if (G.paused) return;
  const atkHeld = (mouse.down && lastInput === 'mouse') || held('KeyJ') || touch.btn.atk;
  if (atkHeld) playerAttack();
  if (pressed('Space') || pressed('ShiftLeft') || pressed('ShiftRight') || pressed('KeyK') || touch.btn.roll === 1) playerRoll(mx, my);
  for (let i = 0; i < 4; i++) if (pressed('Digit' + (i + 1)) || pressed('Numpad' + (i + 1)) || touch.btn['s' + i] === 1) useSkill(i);
  if (pressed('Mouse2')) useSkill(0);
  if (pressed('KeyR') || touch.btn.pow === 1) kingPower();
  if (pressed('KeyF') || touch.btn.pot === 1) usePotion();
  if ((pressed('KeyQ') || touch.btn.wolf === 1) && S.wolf.has) { S.wolf.cmd = S.wolf.cmd === 'stay' ? 'follow' : 'stay'; txt(P.x, P.y - 26, S.wolf.cmd === 'stay' ? S.wolf.name + ': ficar' : S.wolf.name + ': atacar!', '#c8d8ff'); sfx('click'); }
  for (const k in touch.btn) if (touch.btn[k] === 1 && (k !== 'use' || G.mode !== 'world')) touch.btn[k] = 2;
}
// ---------- mundo ----------
const SPAWN_T = {
  0: [['lobo', 3], ['lobo', 2, 'urso'], ['bandido', 3], ['troll', 1]], 1: [['bandido', 3], ['bandido', 2, 'saqueador'], ['javali', 2], ['saqueador', 2]],
  2: [['diabrete', 3], ['bandido', 2, 'saqueador'], ['javali', 2], ['draco', 1]], 3: [['bandido', 2, 'saqueador'], ['aranha', 2], ['saqueador', 3], ['javali', 2]],
  4: [['aranha', 3], ['lobo', 3], ['urso', 1], ['aranha', 2, 'urso']], 5: [['sombra', 3], ['sombra', 2, 'saqueador'], ['aranha', 2], ['bandido', 3]],
  6: [['urso', 2], ['bandido', 3], ['javali', 2], ['golem', 1], ['lobo', 3]], 9: [['oco', 4], ['oco', 3, 'cavoco'], ['cavoco', 2]],
};
function updWorld(dt) {
  const m = G.map;
  // tempo
  S.dayT += dt / tune.dayLength; storyTick(dt);
  if (S.dayT >= 1) { S.dayT -= 1; const ev = advanceDay(); showDay(ev); if (checkEnd()) return; }
  const nm = isNight() ? 'night' : 'map'; if (musMode !== nm && (musMode === 'night' || musMode === 'map')) musMode = nm;
  // revelar mapa
  const tx = Math.floor(P.x / TS), ty = Math.floor(P.y / TS), R2 = 10;
  for (let y = -R2; y <= R2; y++) for (let x = -R2; x <= R2; x++) if (x * x + y * y <= R2 * R2) { const xx = tx + x, yy = ty + y; if (xx >= 0 && yy >= 0 && xx < WW && yy < WH) m.explored[yy * WW + xx] = 1; }
  // grupos de monstros
  G.spawnT = (G.spawnT || 0) - dt;
  if (G.spawnT <= 0) {
    G.spawnT = 1.2;
    for (const pk of G.packs) if (pk.members.every(e => e.dead) || pk.members.every(e => Math.hypot(e.x - P.x, e.y - P.y) > 520)) { pk.gone = true; for (const e of pk.members) e.dead = true; }
    G.packs = G.packs.filter(p => !p.gone);
    const want = Math.round(tune.packsNear * (isNight() ? 1.4 : 1));
    if (G.packs.length < want) spawnPack();
    // acampamentos
    for (const p of m.pois) if (p.type === 'camp') { const st = S.pois[p.id] || {}; const d = Math.hypot(p.x - P.x, p.y - P.y); if (!st.cleared && !G.camps[p.id] && d < 260) { const lvl = regionLevel(p.rgn) + 1, list = []; const n = 4 + S.diff + Math.floor(S.day / 8); for (let i = 0; i < n; i++) list.push(spawnAt(i === 0 ? 'chefe' : rng() < 0.35 ? 'saqueador' : 'bandido', { x: p.x, y: p.y - 10 }, lvl, -1, 40, { affix: i === 1 ? eliteRoll(0.4) : null })); G.camps[p.id] = list; } }
  }
  for (const id in G.camps) { const L = G.camps[id]; if (L && L.length && L.every(e => e.dead)) { G.camps[id] = null; const p = m.pois[id]; S.pois[id] = Object.assign(S.pois[id] || {}, { cleared: true, respawn: S.day + 4, opened: false }); p.obj.open = false; banner('Acampamento destruído!'); gainFame(25); toast('Abra o baú do acampamento!'); } }
  // ameaças: dica de direção
  // interação
  G.prompt = null; let best = 24;
  const near = (x, y, d, txt2, fn) => { const dd = Math.hypot(P.x - x, P.y - y); if (dd < d && dd < best) { best = dd; G.prompt = { t: txt2, fn, x, y }; } };
  for (const c of m.cities) near(c.gx, c.gy, 22, CITIES[c.i].n, () => openCity(c.i));
  if (S.tide) near(m.citadel.gx, m.citadel.gy, 24, 'Cidadela Cinzenta', () => openCitadel());
  for (const p of m.pois) {
    if (Math.abs(p.x - P.x) > 40 || Math.abs(p.y - P.y) > 40) continue; const st = S.pois[p.id] || {};
    if ((p.type === 'ruin' || p.type === 'camp') && !st.opened && (p.type === 'ruin' || st.cleared)) near(p.obj.x, p.obj.y, 20, 'Abrir baú', () => openChest(p));
    if (p.type === 'shrine' && !st.used) near(p.x, p.y + 6, 22, 'Santuário antigo', () => useShrine(p));
    if (p.type === 'cave') near(p.x, p.y, 24, st.cleared ? 'Caverna (limpa)' : 'Entrar na caverna', () => enterCave(p));
  }
  if (G.trapped) near(G.trapped.x, G.trapped.y, 22, 'Soltar ' + PET().a + ' ' + petN(), () => freeWolf());
  if (G.prompt && (pressed('KeyE') || touch.btn.use === 1)) { touch.btn.use = 2; sfx('click'); G.prompt.fn(); }
  if (touch.btn.use === 1) touch.btn.use = 2;
}
function spawnPack() {
  const m = G.map;
  for (let tries = 0; tries < 20; tries++) {
    const a = rng() * TAU, d = rand(300, 460), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
    if (hitsWall(m, x, y, 8)) continue; const t = tileAt(x, y); if (t === T.WATER || t === T.LAVA || t === T.DEEP) continue;
    if (m.cities.some(c => Math.hypot(c.gx - x, c.gy - y) < (S.owners[c.i] === S.kingdom && S.day < 4 ? 320 : 200))) continue;
    const rgn = m.region[Math.floor(y / TS) * WW + Math.floor(x / TS)];
    if (rgn === OC && !S.tide && rng() < 0.7) continue;
    let tbl = SPAWN_T[rgn], lvl = regionLevel(rgn) + (isNight() ? 1 : 0);
    // patrulhas de reinos inimigos perto das cidades deles
    const nc = m.cities.slice().sort((p, q) => Math.hypot(p.gx - x, p.gy - y) - Math.hypot(q.gx - x, q.gy - y))[0];
    const own = S.owners[nc.i];
    let k = -1, list;
    if (own !== S.kingdom && Math.hypot(nc.gx - x, nc.gy - y) < 420 && rng() < 0.4) { k = own; list = own === OC ? ['oco', 'oco', 'cavoco'] : own === 5 ? ['sombra', 'sombra', 'saqueador'] : ['lanceiro', 'arqueiro', rng() < 0.4 ? 'cavaleiro' : 'lanceiro']; if (S.tide && own !== 5 && rng() < 0.2) { k = 5; list = ['oco', 'oco', 'oco']; } }
    else { const e = pick(tbl); list = []; for (let i = 0; i < e[1]; i++) list.push(e[0]); if (e[2]) list.push(e[2]); }
    if (S.tide && rgn !== OC && rng() < Math.min(0.35, S.tide * 0.02)) { k = OC; list = ['oco', 'oco', 'oco', 'cavoco']; }
    const members = list.map((kind, i) => spawnAt(kind, { x, y }, lvl, k, 26, { affix: i === 0 ? eliteRoll(0.06 + S.day * 0.004) : null }));
    G.packs.push({ members }); return;
  }
}
function openChest(p) {
  const st = S.pois[p.id] = Object.assign(S.pois[p.id] || {}, { opened: true }); p.obj.open = true; sfx('coin');
  const lvl = Math.round(regionLevel(p.rgn)); const it = genItem(lvl, p.obj.v === 1 ? 2 : p.type === 'camp' ? 1 : 0); const msg = addItem(it); const g = Math.round(20 + lvl * 6 * rand(0.8, 1.5)); S.gold += g;
  if (p.type === 'ruin' && rng() < 0.5) { S.potions = Math.min(potMax(), S.potions + 1); }
  toast(`Baú: +${g} ouro • ${msg || it.name}`); burst(p.obj.x, p.obj.y - 6, '#ffe060', 14, 50); save();
}
function useShrine(p) {
  S.pois[p.id] = Object.assign(S.pois[p.id] || {}, { used: true }); p.obj.used = true; sfx('magic'); ring(p.x, p.y, 50, '#80f0ff', 0.8);
  const roll = p.id % 3; if (roll === 0) { S.sp++; toast('Bênção do santuário: +1 ponto de habilidade!'); } else if (roll === 1) { S.bonusHp += 25; toast('Bênção do santuário: +25 de vida máxima permanente!'); } else { S.sp++; S.potions = potMax(); toast('Bênção do santuário: +1 ponto de habilidade e poções cheias!'); }
  gainFame(20); save();
}
function enterCave(p) {
  const st = S.pois[p.id] || {}; const lvl = Math.round(regionLevel(p.rgn));
  dialog(st.cleared ? 'Caverna limpa' : 'Entrada da caverna', st.cleared ? `<p>Você já limpou esta caverna. Volte no dia ${st.respawn}.</p>` : `<p>Uma caverna escura. Feras e um <b>guardião</b> protegem um tesouro.</p><p>Perigo: nível ${lvl}${lvl > S.lvl + 2 ? ' <b style="color:#ff8a7a">(muito perigoso)</b>' : ''}.</p>`, st.cleared ? [{ t: 'Ok', c: 'grn' }] : [{ t: 'Entrar', c: 'red', fn: () => startMission('cave', -1, p) }, { t: 'Voltar', c: 'dk' }]);
}
function openCitadel() {
  if (S.tideKingDead) { toast('A Cidadela está em ruínas.'); return; }
  const lvl = Math.round(regionLevel(OC) + 2);
  dialog('A Cidadela Cinzenta', `<p>O Rei Cinzento espera no trono de cinzas. Ele é o desafio final.</p><p>Perigo: nível ${lvl}. Leve seu exército e poções.</p>`, [{ t: 'Invadir', c: 'red', fn: () => startMission('citadel', -1, { rgn: OC }) }, { t: 'Voltar', c: 'dk' }]);
}
function onPlayerDeath() {
  if (G.mode === 'mission') { G.ended = true; G.win = false; G.endT = 2; G.why = 'Você caiu em batalha.'; sfx('lose'); banner('VOCÊ CAIU'); return; }
  sfx('lose'); banner('VOCÊ CAIU'); G.deadT = 2.2;
}
function respawnWorld() {
  const lost = Math.round(S.gold * 0.25); S.gold -= lost;
  const mine = WORLD.cities.filter(c => S.owners[c.i] === S.kingdom); const c = mine.sort((a, b) => Math.hypot(a.gx - P.x, a.gy - P.y) - Math.hypot(b.gx - P.x, b.gy - P.y))[0];
  S.pos = c ? { x: c.gx, y: c.gy + 14 } : null; S.hp = null; S.wolf.hp = null; const ev = advanceDay(); save(); goWorld();
  dialog('Você acordou', `<p>Camponeses te carregaram até ${c ? CITIES[c.i].n : 'um lugar seguro'}. Perdeu ${lost} de ouro e um dia se passou.</p>` + (ev.length > 1 ? '<p>' + ev.slice(1).join('<br>') + '</p>' : ''), [{ t: 'Levantar', c: 'grn', fn: () => checkEnd() }]);
}
function fastTravel(ci) {
  const c = WORLD.cities.find(q => q.i === ci); if (!c) return; closeModal(); S.hp = P.hp; save(); S.pos = { x: c.gx, y: c.gy + 14 };
  S.dayT += 0.35; let ev = []; if (S.dayT >= 1) { S.dayT -= 1; ev = advanceDay(); }
  goWorld(); if (ev.length) showDay(ev); else toast('Viagem até ' + CITIES[ci].n + ' (meio dia)');
}
