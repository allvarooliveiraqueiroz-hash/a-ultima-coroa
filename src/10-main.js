// PROTOTYPE - NOT FOR PRODUCTION
// Laço principal, fundo do título, cena de figuras e ganchos de teste (window.game).
let scene = params.get('scene') || 'title';
// ---------- fundo animado do título: escaramuça entre casas ----------
function titleScene() {
  const m = genField(1); newScene(m, 'title', { title: true }); G.cam.x = 0; G.cam.y = 0; G.tdir = 1;
  for (let i = 0; i < 14; i++) titleUnit(i % 2);
}
function titleUnit(side) {
  const m = G.map, kinds = ['lanceiro', 'arqueiro', 'cavaleiro', 'mago'], k = side ? 2 : 0;
  const x = side ? m.w * TS - 60 - rng() * 120 : 60 + rng() * 120, y = 60 + rng() * (m.h * TS - 120);
  const e = mkEnemy(pick(kinds), x, y, 3, side ? 2 : 0); e.team = side ? 'p' : 'e'; e.alert = true; e.hp = e.mhp = e.mhp * 2.5; G.ents.push(e);
}
function updTitle(dt) {
  G.t += dt; updEnts(dt); updProj(dt); updFx(dt);
  const a = G.ents.filter(e => e.team === 'e' && !e.dead).length, b = G.ents.filter(e => e.team === 'p' && !e.dead).length;
  if (a < 7) titleUnit(0); if (b < 7) titleUnit(1);
}
// ---------- figuras ----------
function drawFigures() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2a2038'; ctx.fillRect(0, 0, cv.width, cv.height);
  const items = [];
  CLSK.forEach(c => { const C = CLS[c], K = KING[1]; items.push([CLS[c].n + ' (herói)', { skin: SKINS[1], hair: HAIRS[1], tunic: C.look.tunic || K.color, trim: K.dark, head: C.look.head, headc: C.look.headc, wpn: C.wpn, shield: C.shield, shc: K.dark, emb: K.color, wcol: c === 'mago' ? '#7ae0ff' : '#d6dce6' }]); });
  items.push(['Lobo companheiro', { sp: 'wolf', tint: '#9a9aa4' }]);
  for (const t in UNITS) items.push([UNITS[t].n + ' (tropa)', npcLook('ally_' + t, 1, Object.assign({}, UNITS[t].look))]);
  UNIQ.forEach((u, i) => items.push([u.n, npcLook('ally_u' + i, i, Object.assign({}, u.look))]));
  for (const k in EK) items.push([EK[k].n, npcLook(k, EK[k].king !== undefined && KING[EK[k].king] ? EK[k].king : 2)]);
  const cols = Math.max(4, Math.floor(cv.width / (130 * DPR))), cw = cv.width / cols, ch = 120 * DPR, sc = 3 * DPR;
  ctx.imageSmoothingEnabled = false; ctx.textAlign = 'center'; ctx.font = `${10 * DPR}px 'Press Start 2P', monospace`;
  items.forEach(([n, L], i) => { const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * ch + 16 * DPR; const s = sprite(L, L.sp ? 2 : 0, 'i', 0); const k = s.width > 30 ? sc * 0.66 : sc; ctx.drawImage(s, x - s.width * k / 2, y + 70 * DPR - s.height * k, s.width * k, s.height * k); ctx.fillStyle = '#f4ead8'; wrapText(n, x, y + 86 * DPR, cw - 8, 12 * DPR); });
}
function wrapText(s, x, y, w, lh) { const words = s.split(' '); let line = ''; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { ctx.fillText(line, x, y); line = wd; y += lh; } else line = t; } ctx.fillText(line, x, y); }
// ---------- laço ----------
function quickStart() { lsDel(KEY); newCampaign({ name: 'Aldric', k: 1, c: 'guerreiro', skin: SKINS[1], hair: HAIRS[1], diff: 0 }); WORLD = null; goWorld(); save(); state = 'play'; toast('Jogo rápido: Guerreiro de Áuria. Solte o lobo ao sul!'); }
function step() {
  const dt = STEP; animT += dt;
  if (dOpen && (pressed('Enter') || pressed('Space'))) { const b = $('dlgN').querySelector('button'); if (b && document.activeElement !== b) b.click(); hit.clear(); }
  if (state === 'title' && !dOpen && pressed('Enter')) { const s = loadS(); if (s && !s.done) $('tCont').click(); else quickStart(); }
  if (state === 'play' && G && !dOpen) {
    if (modalOpen) { if (keyWait) { } else if (pressed('Escape') || kp('map') && $('mdT').textContent.startsWith('Mapa') || kp('hero') && $('mdT').textContent.startsWith('Her') || kp('skills') && $('mdT').textContent.startsWith('Hab')) closeModal(); }
    else {
      if (kp('pause')) pauseMenu();
      else if (kp('map')) openMenu('map'); else if (kp('hero')) openMenu('hero'); else if (kp('skills')) openMenu('skills');
    }
  }
  if (state === 'play' && G && P && !blocking() && !G.paused) {
    if (G.hitstop > 0) G.hitstop -= dt;
    else {
      G.t += dt; updPlayer(dt); updEnts(dt); updProj(dt); updFx(dt);
      if (G.mode === 'world') { if (G.deadT) { G.deadT -= dt; if (G.deadT <= 0) { G.deadT = 0; respawnWorld(); } } else updWorld(dt); }
      else if (G.mode === 'mission') { if (G.arena) updArena(dt); else updMission(dt); if (G.ended) { G.endT -= dt; if (G.endT <= 0) finishMission(); } }
    }
  } else if ((state === 'title' || state === 'new') && G && G.title) updTitle(dt);
  else if ((state === 'title' || state === 'new') && !G) titleScene();
  hit.clear(); mouse.clicked = false;
}
let last = clock.now(), acc = 0;
function tick() {
  const now = clock.now(); const fdt = Math.min(now - last, 0.25); acc += fdt; last = now;
  let n = 0; while (acc >= STEP && n < 8) { step(); acc -= STEP; n++; } if (n >= 8) acc = 0;
  drawFrame(fdt);
}
function drawFrame(fdt) {
  if (scene === 'figures') { drawFigures(); return; }
  musicTick();
  if (G) { renderScene(fdt || STEP); if (state === 'play') updHud(fdt || STEP); }
  else { ctx.fillStyle = '#140e1c'; ctx.fillRect(0, 0, cv.width, cv.height); }
}
function frame() { tick(); requestAnimationFrame(frame); }
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }
window.game = {
  get scene() { return scene === 'figures' ? 'figures' : state === 'play' ? (blocking() ? 'pause' : 'play') : state; },
  get state() { return { S, mode: G && G.mode, hp: P && P.hp, x: P && P.x, y: P && P.y, ents: G ? G.ents.length : 0, dialog: dOpen, modal: modalOpen }; },
  press(code) { hit.add(code); },
  hold(code, on) { on ? down.add(code) : down.delete(code); },
  get events() { return events; },
  step(n = 1, draw = true) { for (let i = 0; i < n; i++) step(); if (draw) drawFrame(STEP); },
  debug: { startMission: (...a) => startMission(...a), startArena: () => startArena(), goWorld: () => goWorld(), quickStart, gainXp: x => gainXp(x), gainFame: f => gainFame(f), advanceDay: () => advanceDay(), gfx: { genHero16, genHeroHD, genChibi, humanToHD, npcLook, rimShade, playerLook, sprite }, api: { CITIES, ADJ, CLS, SK, KING, UNITS, ARMYCAP, RANKS, unitCost: t => unitCost(t), checkEnd: () => checkEnd(), itemScore: i => itemScore(i), potMax: () => potMax(), cityLevel: i => cityLevel(i), freeWolf: () => freeWolf(), get WORLD() { return WORLD; } }, get G() { return G; }, get P() { return P; }, get S() { return S; } },
};
buildAtlas();
if (scene === 'figures') { hideAll(); }
refreshTitle();
if (params.get('manual') === '1') drawFrame(STEP); else { requestAnimationFrame(frame); setInterval(timer, 50); }
