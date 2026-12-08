// PROTOTYPE - NOT FOR PRODUCTION
// ---------- batalha: herói, inimigos, chefes, projéteis, efeitos ----------
let RUN = null, G = null, P = null;
const SAVE = 'ucl_run_v1';
function newRun(o) {
  const C = CLASSES[o.cls];
  RUN = { v: 1, name: o.name || 'Herói', cls: o.cls, house: o.house, look: { hair: o.hair || C.def.hair, hs: o.hs || C.def.hs, skin: o.skin || C.def.skin, fem: o.fem != null ? o.fem : C.def.fem },
    lvl: 1, xp: 0, up: {}, gold: 0, conquered: [], potions: tune.startPotions, shop: { forge: 0, armor: 0, potion: 0, bless: 0 }, kills: 0, time: 0, seed: (Date.now() & 0xffff) ^ (CONFIG.seed * 7919), battles: 0, won: false };
}
function saveRun() { if (RUN) lsSet(SAVE, JSON.stringify(RUN)); }
function loadRun() { try { const r = JSON.parse(lsGet(SAVE)); return r && r.v === 1 ? r : null; } catch (e) { return null; } }
function heroLook(r) { r = r || RUN; const C = CLASSES[r.cls]; return Object.assign({}, C.look, { hair: r.look.hair, hs: r.look.hs, skin: r.look.skin, fem: r.look.fem, seed: 3 }); }
function stats() {
  const C = CLASSES[RUN.cls], u = RUN.up, hb = HOUSES[RUN.house].b, sh = RUN.shop, L = k => u[k] || 0;
  return { mhp: Math.round((C.hp + L('hp') * 25) * (1 + (hb.hp || 0) + sh.armor * 0.1) * tune.playerHpMul), dmg: C.dmg * (1 + 0.15 * L('dmg') + (hb.dmg || 0) + sh.forge * 0.08) * tune.playerDmgMul,
    rate: C.rate * (1 + 0.12 * L('rate') + (hb.rate || 0)), spd: C.spd * (1 + 0.08 * L('spd') + (hb.spd || 0)) * tune.playerSpdMul, crit: (C.crit || 0.05) + 0.07 * L('crit') + (hb.crit || 0),
    vamp: 0.015 * L('vamp'), cdr: 1 - 0.15 * L('cdr'), armor: 1 - 0.08 * L('armor'), magnet: tune.magnet * (1 + 0.5 * L('magnet')), xpMul: tune.xpMul * (1 + 0.1 * L('magnet') + 0.15 * L('greed')),
    goldMul: tune.goldMul * (1 + (hb.gold || 0) + 0.4 * L('greed')), multi: L('multi'), regen: hb.regen || 0, aura: L('aura'), chain: L('chain'), boom: L('boom'), thorns: L('thorns') * 0.3, dashfx: L('dashfx'), orbit: L('orbit'), phoenix: L('phoenix') };
}
const xpNeed = l => Math.round(tune.xpBase + (l - 1) * tune.xpGrow + Math.pow(l - 1, 1.6));
const tier = () => G && G.final ? 6 : RUN.conquered.length;

// ---------- início da batalha ----------
function startBattle(ri) {
  const reg = ri === 7 ? THRONE : REGIONS[ri], seed = RUN.seed + RUN.battles * 101 + ri * 7;
  const A = buildArena(reg, seed); seedRng(seed + 1);
  G = { ri, reg, A, final: ri === 7, t: 0, ents: [], projs: [], zones: [], fx: [], parts: [], texts: [], orbs: [], spawnT: 1, boss: null, bossIn: false, won: false, lost: false, endT: 0, hitstop: 0, slow: 1, shake: 0, cam: { x: AW / 2, y: AH / 2 }, pendingLv: 0, paused: false, kills: 0, gold0: RUN.gold, xp0: RUN.lvl, hurtFlash: 0, flash: 0, phoenixUsed: false, orbitA: 0, eliteT: 35 };
  const st = stats();
  P = { x: AW / 2, y: AH / 2 + 60, r: 14, vx: 0, vy: 0, hp: st.mhp, st, aim: 0.35, move: 0, ph: 0, t: 0, atkCd: 0, atk: -1, atkKind: 'melee', atkDur: 0.2, combo: 0, comboT: 0, dashT: 0, dashCd: 0, dashA: 0, inv: 1.2, skillCd: 1, ult: 0, shieldT: 0, hurt: 0, look: heroLook(), spinT: 0, rainT: 0, meteorT: 0, danceQ: null, auraT: 0, trailT: 0 };
  weather.length = 0;
  setMusic('battle');
}
// ---------- utilidades de combate ----------
function worldMouse() { const z = G.zoom || 1; return { x: (mouse.x - W / 2) / z + G.cam.x, y: (mouse.y - H / 2) / z + G.cam.y }; }
function nearestFoe(x, y, maxD, skip) { let b = null, bd = maxD || 1e9; for (const e of G.ents) { if (e.dead || (skip && skip.has(e))) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } return b; }
function part(x, y, vx, vy, col, life, size, o) { if (G.parts.length > 700) return; G.parts.push(Object.assign({ x, y, vx, vy, col, life, T: life, size, add: false, grav: 0, drag: 2.5, kind: 'dot' }, o || {})); }
function burst(x, y, col, n, spd, o) { for (let i = 0; i < n; i++) { const a = vr(0, TAU), s = vr(0.3, 1) * spd; part(x, y, Math.cos(a) * s, Math.sin(a) * s, col, vr(0.25, 0.6), vr(2, 4.5), o); } }
function txt(x, y, s, col, big) { G.texts.push({ x: x + vr(-8, 8), y, s, col, t: 0, big }); }
function shake(a) { G.shake = Math.max(G.shake, a * tune.shake); }
function hitstop(s) { G.hitstop = Math.max(G.hitstop, s * (tune.hitStop / 0.045)); }
function addFx(o) { G.fx.push(Object.assign({ t: 0 }, o)); }

function hitFoe(e, dmg, o) {
  if (e.dead) return; o = o || {}; const st = P.st;
  let crit = o.crit || chance(st.crit); if (RUN.cls === 'assassino' && crit) dmg *= 1.5;
  if (crit) dmg *= 2;
  dmg = Math.round(dmg * vr(0.9, 1.1)); e.hp -= dmg; e.hurt = 1;
  if (!e.boss || o.kb > 1.5) { const a = o.a != null ? o.a : ang(P, e), kb = (o.kb || 1) * (e.boss ? 0.15 : e.big ? 0.4 : 1) * 160; e.kx = Math.cos(a) * kb; e.ky = Math.sin(a) * kb; }
  txt(e.x, e.y - 50 * (e.scale || 1), crit ? dmg + '!' : '' + dmg, crit ? '#ffd040' : '#ffffff', crit);
  burst(e.x, e.y - 22 * (e.scale || 1), crit ? '#ffe070' : (o.col || '#ffffff'), crit ? 9 : 5, crit ? 260 : 180, { kind: 'spark', add: true });
  sfx(crit ? 'crit' : 'hit'); if (crit) hitstop(0.035);
  if (st.vamp && P.hp < st.mhp) P.hp = Math.min(st.mhp, P.hp + dmg * st.vamp);
  P.ult = Math.min(100, P.ult + dmg * 0.035 * tune.ultCharge / (1 + tier() * 0.25));
  if (st.chain && !o.chained && chance(0.1 + st.chain * 0.05)) chainBolt(e, st.dmg * 0.9, 3);
  if (e.hp <= 0) killFoe(e);
}
function chainBolt(from, dmg, n) {
  const seen = new Set([from]); let cur = from;
  for (let i = 0; i < n; i++) { const nx = nearestFoe(cur.x, cur.y, 220, seen); if (!nx) break; seen.add(nx); addFx({ kind: 'bolt', x: cur.x, y: cur.y - 25, x2: nx.x, y2: nx.y - 25, T: 0.18 }); hitFoe(nx, dmg, { chained: 1, col: '#a8e8ff' }); cur = nx; }
  sfx('magic');
}
function killFoe(e) {
  if (e.dead) return; e.dead = true; G.kills++; RUN.kills++;
  const st = P.st, sc = e.scale || 1;
  burst(e.x, e.y - 20 * sc, e.boss ? '#ffd060' : '#ffffff', e.boss ? 60 : 12, e.boss ? 420 : 220, { kind: 'spark', add: true });
  for (let i = 0; i < (e.boss ? 30 : 6); i++) part(e.x + vr(-12, 12), e.y - vr(0, 40) * sc, vr(-30, 30), vr(-60, -10), e.kind === 'w' ? '#5a5a66' : '#4a3a5a', vr(0.5, 1), vr(5, 10) * sc, { kind: 'smoke', drag: 1 });
  sfx('die');
  const n = Math.max(1, Math.round(e.xp * (e.elite ? 4 : 1))); for (let i = 0; i < Math.min(n, 12); i++) G.orbs.push({ x: e.x + vr(-10, 10), y: e.y + vr(-10, 10), vx: vr(-120, 120), vy: vr(-120, 120), kind: 'xp', v: n / Math.min(n, 12), t: 0 });
  if (chance(e.boss ? 1 : e.elite ? 1 : 0.22)) { const gv = e.boss ? 80 + tier() * 20 : e.elite ? 15 : randi(1, 3); for (let i = 0; i < (e.boss ? 16 : e.elite ? 5 : 1); i++) G.orbs.push({ x: e.x, y: e.y, vx: vr(-200, 200), vy: vr(-200, 200), kind: 'gold', v: Math.max(1, Math.round(gv / (e.boss ? 16 : e.elite ? 5 : 1))), t: 0 }); }
  if (chance(e.elite ? 0.5 : 0.015)) G.orbs.push({ x: e.x, y: e.y, vx: 0, vy: -80, kind: 'heal', v: 1, t: 0 });
  if (st.boom && !e.boss && chance(0.1 + st.boom * 0.06)) { addFx({ kind: 'ring', x: e.x, y: e.y, r: 90, T: 0.35, col: '#ff8030' }); burst(e.x, e.y, '#ff9040', 18, 300, { kind: 'spark', add: true }); for (const o of G.ents) if (!o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 90) hitFoe(o, st.dmg * 1.2, { col: '#ff9040', a: ang(e, o), kb: 1.5 }); sfx('boom'); }
  if (e.boss) bossDown(e);
}
function hurtPlayer(dmg, src) {
  if (P.inv > 0 || P.dashT > 0 || G.won || P.danceQ) return;
  if (P.shieldT > 0) { addFx({ kind: 'ring', x: P.x, y: P.y - 25, r: 40, T: 0.2, col: '#fff0a0' }); sfx('block'); return; }
  dmg = Math.round(dmg * P.st.armor * tune.enemyDmgMul); P.hp -= dmg; P.inv = tune.hurtInvuln; P.hurt = 1; G.hurtFlash = 1;
  txt(P.x, P.y - 70, '-' + dmg, '#ff5a5a', true); shake(7); hitstop(0.06); sfx('hurt'); burst(P.x, P.y - 25, '#ff6a6a', 10, 200, { kind: 'spark', add: true });
  if (P.st.thorns && src && !src.dead && !src.boss) hitFoe(src, dmg * P.st.thorns * 3, { col: '#8ab060' });
  if (P.hp <= 0) {
    if (P.st.phoenix && !G.phoenixUsed) { G.phoenixUsed = true; P.hp = P.st.mhp * 0.5; P.inv = 2; G.flash = 1; banner('Renascido das cinzas!', 'A Pena da Fênix queima e te levanta.'); addFx({ kind: 'ring', x: P.x, y: P.y, r: 240, T: 0.6, col: '#ffb040' }); for (const e of G.ents) if (!e.dead && dist(e, P) < 240) hitFoe(e, P.st.dmg * 4, { a: ang(P, e), kb: 3 }); sfx('ult'); return; }
    P.hp = 0; G.lost = true; G.endT = 2.2; G.slow = 0.25; sfx('lose'); setMusic(null);
  }
}
// ---------- ações do herói ----------
function playerAttack() {
  const C = CLASSES[RUN.cls], st = P.st; if (P.atkCd > 0 || P.spinT > 0) return;
  P.atkCd = 1 / st.rate; const a = P.aim;
  if (C.kind === 'melee') {
    P.comboT = 0.9; P.combo = (P.combo + 1) % 3; const fin = RUN.cls === 'guerreiro' && P.combo === 2, slam = RUN.cls === 'paladina';
    const range = C.range * (fin ? 1.3 : 1), arc = C.arc * (fin ? 1.2 : 1), dmg = st.dmg * (fin ? 1.7 : 1);
    P.atk = 0; P.atkDur = Math.min(0.22, 0.8 / st.rate); P.atkKind = slam ? 'slam' : 'melee';
    addFx({ kind: 'slash', x: P.x, y: P.y - 24, a, arc, r: range, T: 0.2, col: C.color, flip: P.combo % 2, big: fin || slam });
    let hits = 0; for (const e of G.ents) { if (e.dead) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < range + e.r && Math.abs(angDiff(a, ang(P, e))) < arc / 2 + 0.15) { hitFoe(e, dmg, { a, kb: slam ? 2.2 : fin ? 1.8 : 1, col: C.color }); hits++; } }
    if (hits) hitstop(fin || slam ? 0.06 : 0.025);
    if (slam) { addFx({ kind: 'ring', x: P.x + Math.cos(a) * 50, y: P.y + Math.sin(a) * 50, r: 70, T: 0.3, col: '#fff0a0' }); shake(4); sfx('heavy'); } else sfx('slash');
    if (fin) shake(4);
    for (let i = 0; i < st.multi; i++) { const off = (i - (st.multi - 1) / 2) * 0.35; G.projs.push({ x: P.x, y: P.y - 20, vx: Math.cos(a + off) * 620, vy: Math.sin(a + off) * 620, r: 26, dmg: dmg * 0.6, team: 'p', life: 0.45, pierce: 99, kind: 'wave', col: C.color, hit: new Set(), a: a + off }); }
  } else if (C.kind === 'arrow') {
    P.atk = 0; P.atkDur = 0.18; P.atkKind = 'shoot'; const n = 1 + st.multi; sfx('shoot');
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 0.13; G.projs.push({ x: P.x + Math.cos(a) * 20, y: P.y - 30 + Math.sin(a) * 20, vx: Math.cos(a + off) * 860, vy: Math.sin(a + off) * 860, r: 9, dmg: st.dmg, team: 'p', life: 0.75, pierce: 0, kind: 'arrow', col: '#e8f0ff', hit: new Set() }); }
  } else if (C.kind === 'bolt') {
    P.atk = 0; P.atkDur = 0.25; P.atkKind = 'cast'; const n = 1 + st.multi; sfx('magic');
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 0.3; G.projs.push({ x: P.x + Math.cos(a) * 40, y: P.y - 40 + Math.sin(a) * 30, vx: Math.cos(a + off) * 520, vy: Math.sin(a + off) * 520, r: 11, dmg: st.dmg, team: 'p', life: 1.4, pierce: 0, kind: 'bolt', col: '#60e0ff', homing: 5, hit: new Set(), splash: 52 }); }
  }
}
function playerSkill() {
  const C = CLASSES[RUN.cls], st = P.st; if (P.skillCd > 0) return; P.skillCd = C.skill.cd * st.cdr; const a = P.aim;
  switch (C.skill.id) {
    case 'spin': P.spinT = 0.6; P.spinHit = 0; sfx('slash'); break;
    case 'fan': for (let i = 0; i < 9 + st.multi * 2; i++) { const off = (i - 4) * 0.14; G.projs.push({ x: P.x, y: P.y - 30, vx: Math.cos(a + off) * 900, vy: Math.sin(a + off) * 900, r: 10, dmg: st.dmg * 1.3, team: 'p', life: 0.8, pierce: 3, kind: 'arrow', col: '#c0ffb0', hit: new Set() }); } P.atk = 0; P.atkDur = 0.2; P.atkKind = 'shoot'; sfx('shoot'); break;
    case 'nova': { const m = G.aimPt || { x: P.x + Math.cos(a) * 250, y: P.y + Math.sin(a) * 250 }, d = Math.min(420, Math.hypot(m.x - P.x, m.y - P.y)), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
      G.zones.push({ x, y, r: 130, t: 0, T: 0.35, kind: 'nova', team: 'p', dmg: st.dmg * 3 }); P.atk = 0; P.atkDur = 0.3; P.atkKind = 'cast'; sfx('magic'); break; }
    case 'shadow': { P.dashT = 0.22; P.dashA = a; P.dashSpd = 1250; P.shadowHit = new Set(); P.inv = 0.35; sfx('dash'); break; }
    case 'aegis': P.shieldT = 3; P.hp = Math.min(st.mhp, P.hp + st.mhp * 0.25); txt(P.x, P.y - 70, '+' + Math.round(st.mhp * 0.25), '#80ff90', true); addFx({ kind: 'ring', x: P.x, y: P.y - 20, r: 150, T: 0.45, col: '#fff0a0' }); for (const e of G.ents) if (!e.dead && dist(e, P) < 150) hitFoe(e, st.dmg, { a: ang(P, e), kb: 2.5, col: '#fff0a0' }); sfx('potion'); break;
  }
}
function playerUlt() {
  if (P.ult < 100) return; P.ult = 0; const C = CLASSES[RUN.cls], st = P.st; G.flash = 0.8; shake(10); sfx('ult'); banner(C.ult.n, null, 0.9);
  switch (C.ult.id) {
    case 'dragon': for (let i = 0; i < 20; i++) { const a = i * TAU / 20; G.projs.push({ x: P.x, y: P.y - 20, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, r: 34, dmg: st.dmg * 3, team: 'p', life: 0.7, pierce: 99, kind: 'wave', col: '#ff3a4a', hit: new Set(), a }); } P.spinT = 0.5; break;
    case 'rain': P.rainT = 4; break;
    case 'meteor': P.meteorT = 4; break;
    case 'dance': { const q = G.ents.filter(e => !e.dead).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, 12); P.danceQ = q; P.danceT = 0; P.inv = 3; break; }
    case 'judgment': for (const e of G.ents) if (!e.dead && dist(e, P) < 700) G.zones.push({ x: e.x, y: e.y, r: 60, t: -vr(0, 0.4), T: 0.45, kind: 'pillar', team: 'p', dmg: st.dmg * 5 }); break;
  }
}
function playerDash(mx, my) {
  if (P.dashCd > 0 || P.dashT > 0) return; const m = Math.hypot(mx, my); P.dashA = m > 0.1 ? Math.atan2(my, mx) : P.aim; P.dashT = tune.dashTime; P.dashSpd = tune.dashSpeed; P.dashCd = tune.dashCooldown; P.inv = Math.max(P.inv, tune.dashTime + 0.05); sfx('dash'); P.shadowHit = null;
}
function usePotion() { if (RUN.potions <= 0 || P.hp >= P.st.mhp) return; RUN.potions--; const h = Math.round(P.st.mhp * tune.potionHeal); P.hp = Math.min(P.st.mhp, P.hp + h); txt(P.x, P.y - 70, '+' + h, '#80ff90', true); burst(P.x, P.y - 30, '#80ff90', 16, 160, { add: true, grav: -200 }); sfx('potion'); }

function updPlayer(dt) {
  const st = P.st; P.t += dt;
  let mx = 0, my = 0; if (held('KeyA') || held('ArrowLeft')) mx--; if (held('KeyD') || held('ArrowRight')) mx++; if (held('KeyW') || held('ArrowUp')) my--; if (held('KeyS') || held('ArrowDown')) my++;
  if (touch.on) { mx = touch.dx; my = touch.dy; } const mm = Math.hypot(mx, my); if (mm > 1) { mx /= mm; my /= mm; }
  // mira: mouse; ou alvo automático (toque/teclado sem mouse)
  if (lastInput === 'mouse' || (mouse.moved && lastInput === 'kb')) { const w = worldMouse(); G.aimPt = w; P.aim = Math.atan2(w.y - (P.y - 24), w.x - P.x); }
  else { const n = nearestFoe(P.x, P.y, 520); if (n) { P.aim = ang(P, n); G.aimPt = { x: n.x, y: n.y }; } else if (mm > 0.1) P.aim = Math.atan2(my, mx); G.aimPt = n ? { x: n.x, y: n.y } : null; }
  P.atkCd -= dt; P.skillCd -= dt; P.dashCd -= dt; P.inv -= dt; P.shieldT -= dt; P.hurt = Math.max(0, P.hurt - dt * 5); P.comboT -= dt; if (P.comboT <= 0) P.combo = -1;
  if (P.atk >= 0) { P.atk += dt / P.atkDur; if (P.atk > 1) P.atk = -1; }
  if (st.regen) P.hp = Math.min(st.mhp, P.hp + st.mhp * st.regen * dt);
  // dança das lâminas
  if (P.danceQ) { P.danceT -= dt; if (P.danceT <= 0) { let e; while ((e = P.danceQ.shift()) && e.dead); if (!e) { P.danceQ = null; P.inv = 0.4; } else { const a = vr(0, TAU); burst(P.x, P.y - 25, '#b070ff', 8, 200, { add: true }); P.x = e.x - Math.cos(a) * 30; P.y = e.y - Math.sin(a) * 30; P.aim = ang(P, e); addFx({ kind: 'slash', x: e.x, y: e.y - 24, a: a + Math.PI, arc: 2.6, r: 60, T: 0.15, col: '#c080ff', big: 1 }); hitFoe(e, st.dmg * 3, { crit: true, a }); P.danceT = 0.08; P.atk = 0; P.atkDur = 0.08; P.atkKind = 'melee'; } } return; }
  // esquiva / passo sombrio
  if (P.dashT > 0) { P.dashT -= dt; const sp = P.dashSpd; P.x += Math.cos(P.dashA) * sp * dt; P.y += Math.sin(P.dashA) * sp * dt; solidPush(G.A, P); P.move = 1; P.ph += dt * 30;
    part(P.x + vr(-6, 6), P.y - vr(10, 50), 0, 0, P.shadowHit ? '#9a50f0' : '#e8f0ff', 0.3, vr(3, 6), { add: true, kind: 'smoke' });
    if (P.shadowHit) for (const e of G.ents) if (!e.dead && !P.shadowHit.has(e) && dist(e, P) < 50 + e.r) { P.shadowHit.add(e); hitFoe(e, st.dmg * 2.5, { crit: true, a: P.dashA, col: '#b070ff' }); }
    if (st.dashfx) { P.trailT -= dt; if (P.trailT <= 0) { P.trailT = 0.03; G.zones.push({ x: P.x, y: P.y, r: 30, t: 0, T: 1.6 + st.dashfx * 0.4, kind: 'fire', team: 'p', dmg: st.dmg * 0.25 * st.dashfx, tick: 0 }); } }
    return; }
  const sp = st.spd * (P.atk >= 0 && CLASSES[RUN.cls].kind === 'melee' ? 0.7 : 1);
  P.vx = lerp(P.vx, mx * sp, Math.min(1, dt * 14)); P.vy = lerp(P.vy, my * sp, Math.min(1, dt * 14));
  P.x += P.vx * dt; P.y += P.vy * dt; solidPush(G.A, P);
  P.move = Math.min(1, Math.hypot(P.vx, P.vy) / 120); P.ph += dt * (6 + P.move * 8);
  if (P.move > 0.3 && Math.random() < dt * 8) part(P.x + vr(-6, 6), P.y, vr(-20, 20), vr(-20, -5), rgba(G.reg.path, 1).startsWith('rgba') ? G.reg.path : G.reg.path, 0.4, vr(3, 5), { kind: 'smoke', drag: 3 });
  // redemoinho
  if (P.spinT > 0) { P.spinT -= dt; P.aim += dt * 26; P.spinHit -= dt; if (P.spinHit <= 0) { P.spinHit = 0.1; addFx({ kind: 'slash', x: P.x, y: P.y - 24, a: P.aim, arc: 3.4, r: 115, T: 0.16, col: CLASSES[RUN.cls].color, big: 1 }); for (const e of G.ents) if (!e.dead && dist(e, P) < 115 + e.r) hitFoe(e, st.dmg * 0.6, { a: ang(P, e), kb: 0.6 }); sfx('slash'); } }
  // chuva de flechas / meteoros
  if (P.rainT > 0) { P.rainT -= dt; if (Math.random() < dt * 14) { const e = nearestFoe(P.x + vr(-300, 300), P.y + vr(-250, 250), 420); if (e) { G.zones.push({ x: e.x + vr(-20, 20), y: e.y + vr(-20, 20), r: 34, t: 0, T: 0.18, kind: 'arrowfall', team: 'p', dmg: st.dmg * 1.3 }); } } }
  if (P.meteorT > 0) { P.meteorT -= dt; if (Math.random() < dt * 5) { const e = nearestFoe(P.x + vr(-350, 350), P.y + vr(-300, 300), 600); const x = e ? e.x : P.x + vr(-300, 300), y = e ? e.y : P.y + vr(-260, 260); G.zones.push({ x, y, r: 95, t: 0, T: 0.6, kind: 'meteor', team: 'p', dmg: st.dmg * 4 }); } }
  // aura de brasas
  if (st.aura) { P.auraT -= dt; if (P.auraT <= 0) { P.auraT = 0.33; for (const e of G.ents) if (!e.dead && dist(e, P) < 95) hitFoe(e, (6 + st.aura * 4) * 0.33 * (1 + tier() * 0.3), { kb: 0.1, col: '#ff9040' }); } }
  // lâminas orbitais
  if (st.orbit) { G.orbitA += dt * 4.2; const n = st.orbit + 1; for (let i = 0; i < n; i++) { const a = G.orbitA + i * TAU / n, ox = P.x + Math.cos(a) * 78, oy = P.y - 20 + Math.sin(a) * 78; for (const e of G.ents) if (!e.dead && Math.hypot(e.x - ox, e.y - 20 - oy) < 22 + e.r && (!e.orbT || e.orbT < G.t)) { e.orbT = G.t + 0.35; hitFoe(e, st.dmg * 0.55, { a, kb: 0.5, col: '#c8e0ff' }); } } }
  // entradas
  if (mouse.down || held('KeyJ') || touch.atk) playerAttack();
  if (pressed('KeyQ') || pressed('M2') || pressed('KeyK') || touch.btn.sk === 1) playerSkill();
  if (pressed('KeyE') || pressed('KeyR') || touch.btn.ult === 1) playerUlt();
  if (pressed('Space') || pressed('ShiftLeft') || pressed('ShiftRight') || touch.btn.dash === 1) playerDash(mx, my);
  if (pressed('KeyF') || touch.btn.pot === 1) usePotion();
  for (const k in touch.btn) touch.btn[k] = 0;
}
// ---------- inimigos ----------
function regionCloth() { return G.ri < 7 ? HOUSES[G.ri] : { color: '#8a94a4', dark: '#3a3e4a' }; }
function foeLook(type, elite) {
  const F0 = FOES[type], K = regionCloth(), L = Object.assign({ main: K.dark, legs: shadeH(K.dark, -20), hair: pick(['#3a2a20', '#5a3a24', '#2a2530', '#8a5a30', '#c8c0b0']), hs: pick(['short', 'short', 'spiky', 'long']), skin: pick(SKINS.slice(0, 4)), eye: pick(['#3a6ad8', '#5a3a20', '#2a8a4a']), seed: vr(0, 9), cape: null, angry: 1 }, F0.look);
  if (L.helm === 1) L.helm = '#9aa4b0'; if (L.hood === 1) L.hood = shadeH(K.dark, -10); if (L.plate) { L.pads = L.pads || shadeH(K.color, -20); L.tabard = K.color; }
  if (type === 'besteiro') { L.vest = shadeH(K.dark, 20); } if (type === 'xama') { L.robeCol = shadeH(K.dark, 10); L.rune = K.color; L.orb = K.color; }
  if (F0.kind === 'w') return Object.assign({}, F0.look, { scale: F0.scale || 1, glow: elite ? '#ffd040' : null });
  L.scale = (F0.scale || 1) * (elite ? 1.2 : 1); return L;
}
function spawnFoe(type, x, y, o) {
  const F0 = FOES[type], ti = tier(), hpM = (1 + ti * tune.tierScale * 1.6) * tune.enemyHpMul, elite = o && o.elite;
  const e = Object.assign({ type, x, y, r: F0.r * (elite ? 1.2 : 1), hp: F0.hp * hpM * (elite ? 4 : 1), spd: F0.spd * tune.enemySpdMul * vr(0.9, 1.1), dmg: F0.dmg * (1 + ti * 0.18) * (elite ? 1.4 : 1), ai: F0.ai, kind: F0.kind, xp: F0.xp, range: F0.range || 0,
    look: foeLook(type, elite), aim: 0, move: 0, ph: vr(0, 6), t: vr(0, 5), hurt: 0, atkCd: vr(0.5, 1.5), st: 'move', stT: 0, kx: 0, ky: 0, elite, scale: (F0.scale || 1) * (elite ? 1.2 : 1), big: (F0.scale || 1) > 1.2, spawnT: 0.4 }, o || {});
  e.mhp = e.hp; G.ents.push(e);
  burst(x, y - 10, '#2a1a3a', 8, 120, { kind: 'smoke', drag: 2 });
  return e;
}
function spawnTick(dt) {
  if (G.won || G.lost) return;
  const alive = G.ents.reduce((n, e) => n + (e.dead ? 0 : 1), 0), ti = tier();
  let rate = (0.8 + G.t / 30) * tune.spawnRate * (1 + ti * 0.12); if (G.bossIn) rate *= 0.45;
  G.spawnT -= dt * rate; if (G.spawnT > 0 || alive >= tune.maxEnemies) return;
  G.spawnT = 1; const foes = G.reg.foes, pool = []; for (const [k, w] of foes) for (let i = 0; i < w; i++) pool.push(k);
  const grp = chance(0.25) ? randi(3, 5) : 1, a = rand(0, TAU), d = Math.max(W, H) / (G.zoom || 1) * 0.62 + 40;
  const bx = clamp(P.x + Math.cos(a) * d, AM + 20, AW - AM - 20), by = clamp(P.y + Math.sin(a) * d, AM + 40, AH - AM - 20);
  if (Math.hypot(bx - P.x, by - P.y) < 300) return;
  const type = pick(pool); for (let i = 0; i < grp; i++) spawnFoe(grp > 1 && FOES[type].big ? 'soldado' : type, bx + rand(-50, 50), by + rand(-50, 50), { elite: chance(tune.eliteChance * (1 + ti * 0.2)) });
  G.eliteT -= 0;
}
function foeAttackMelee(e, reach, wind, dmg) { e.st = 'wind'; e.stT = wind; e.reach = reach; e.hitDmg = dmg; e.atkA = ang(e, P); }
function updFoe(e, dt) {
  e.t += dt; e.hurt = Math.max(0, e.hurt - dt * 6); if (e.spawnT > 0) { e.spawnT -= dt; return; }
  e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
  if (e.boss) { updBoss(e, dt); return; }
  const d = dist(e, P), a = ang(e, P); e.aim = a; e.atkCd -= dt;
  let mvx = 0, mvy = 0;
  if (e.st === 'wind') { e.stT -= dt; e.move = 0; if (e.stT <= 0) { e.st = 'move'; e.atkCd = vr(0.9, 1.4); e.atk = 0; if (dist(e, P) < e.reach + P.r && Math.abs(angDiff(e.atkA, ang(e, P))) < 1.2) hurtPlayer(e.hitDmg, e); addFx({ kind: 'slash', x: e.x, y: e.y - 20 * e.scale, a: e.atkA, arc: 1.8, r: e.reach, T: 0.15, col: '#ff6060', enemy: 1 }); } }
  else if (e.st === 'charge') { e.stT -= dt; mvx = Math.cos(e.atkA) * 560; mvy = Math.sin(e.atkA) * 560; e.move = 1; if (!e.chHit && d < e.r + P.r + 6) { e.chHit = 1; hurtPlayer(e.dmg * 1.3, e); } if (e.stT <= 0) { e.st = 'move'; e.atkCd = 2.2; } e.x += mvx * dt; e.y += mvy * dt; solidPush(G.A, e); e.ph += dt * 14; e.aim = e.atkA; return; }
  else if (e.st === 'aimC') { e.stT -= dt; e.move = 0; e.aim = e.atkA; if (e.stT <= 0) { e.st = 'charge'; e.stT = 0.45; e.chHit = 0; sfx('dash'); } return; }
  else if (e.st === 'slamW') { e.stT -= dt; e.move = 0; if (e.stT <= 0) { e.st = 'move'; e.atkCd = 2.6; shake(6); sfx('heavy'); addFx({ kind: 'ring', x: e.sx, y: e.sy, r: 95, T: 0.35, col: '#ffb070' }); burst(e.sx, e.sy, '#c8a878', 20, 260, { kind: 'smoke' }); if (Math.hypot(P.x - e.sx, P.y - e.sy) < 95 + P.r) hurtPlayer(e.dmg, e); e.atk = 0; } return; }
  else {
    if (e.ai === 'chase' || e.ai === 'slammer') { mvx = Math.cos(a); mvy = Math.sin(a); const reach = e.r + P.r + 14 * e.scale;
      if (e.ai === 'slammer' && d < 130 && e.atkCd <= 0) { e.st = 'slamW'; e.stT = 0.85; e.sx = P.x; e.sy = P.y; G.zones.push({ x: P.x, y: P.y, r: 95, t: 0, T: 0.85, kind: 'warn', team: 'e', dmg: 0 }); e.atkKind = 'slam'; return; }
      if (e.ai === 'chase' && d < reach + 10 && e.atkCd <= 0) { foeAttackMelee(e, reach + 16, 0.32, e.dmg); e.atkKind = 'melee'; G.zones.push({ x: e.x + Math.cos(a) * reach * 0.6, y: e.y + Math.sin(a) * reach * 0.6, r: reach * 0.7, t: 0, T: 0.32, kind: 'warn', team: 'e', dmg: 0, small: 1 }); }
      if (d < reach) { mvx = mvy = 0; } }
    else if (e.ai === 'charger') { mvx = Math.cos(a); mvy = Math.sin(a); if (d < 260 && e.atkCd <= 0) { e.st = 'aimC'; e.stT = 0.6; e.atkA = a; G.zones.push({ x: e.x, y: e.y, x2: e.x + Math.cos(a) * 252, y2: e.y + Math.sin(a) * 252, r: 22, t: 0, T: 0.6, kind: 'line', team: 'e', dmg: 0 }); return; } }
    else if (e.ai === 'ranged' || e.ai === 'caster') { const want = e.ai === 'caster' ? 300 : 280; if (d > want + 60) { mvx = Math.cos(a); mvy = Math.sin(a); } else if (d < want - 60) { mvx = -Math.cos(a); mvy = -Math.sin(a); } else { mvx = Math.cos(a + Math.PI / 2) * 0.5; mvy = Math.sin(a + Math.PI / 2) * 0.5; }
      if (e.atkCd <= 0 && d < 520) { if (e.ai === 'ranged') { e.atkCd = vr(1.6, 2.2); e.atk = 0; e.atkKind = 'shoot'; const sp = 330; G.projs.push({ x: e.x, y: e.y - 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 7, dmg: e.dmg, team: 'e', life: 2.2, kind: 'bolt_e', col: '#ff6a4a' }); sfx('shoot'); }
        else { e.atkCd = vr(4, 5); e.atk = 0; e.atkKind = 'cast'; const hurtOnes = G.ents.filter(o => !o.dead && !o.boss && o !== e && o.hp < o.mhp && dist(o, e) < 260); if (hurtOnes.length && chance(0.5)) { for (const o of hurtOnes) { o.hp = Math.min(o.mhp, o.hp + o.mhp * 0.3); burst(o.x, o.y - 20, '#70ff90', 6, 120, { add: true, grav: -150 }); } } else { const summ = G.ri === 7 ? 'oco' : G.ri === 2 ? 'diabrete' : G.ri === 5 ? 'sombra' : 'soldado'; for (let i = 0; i < 2; i++) spawnFoe(summ, e.x + vr(-40, 40), e.y + vr(-40, 40)); } addFx({ kind: 'ring', x: e.x, y: e.y, r: 60, T: 0.4, col: '#a0ff80' }); } } }
  }
  // separação
  for (const o of G.ents) { if (o === e || o.dead) continue; const dx = e.x - o.x, dy = e.y - o.y, dd = dx * dx + dy * dy, m = (e.r + o.r) * 0.9; if (dd < m * m && dd > 0.01) { const k = (m - Math.sqrt(dd)) / Math.sqrt(dd) * 0.5; e.x += dx * k; e.y += dy * k; } }
  const sp = e.spd * (e.slowT > 0 ? 0.5 : 1); e.x += mvx * sp * dt; e.y += mvy * sp * dt; solidPush(G.A, e);
  e.move = Math.min(1, Math.hypot(mvx, mvy)); e.ph += dt * (6 + e.move * 7);
  if (e.atk >= 0) { e.atk += dt / 0.25; if (e.atk > 1) e.atk = -1; }
  // contato
  if (!e.ai.includes('ranged') && e.ai !== 'caster' && d < e.r + P.r - 2 && e.atkCd < -0.6) { e.atkCd = 0.8; hurtPlayer(e.dmg * 0.6, e); }
}
// ---------- chefes ----------
function spawnBoss() {
  const B = G.reg.boss, ti = tier(), hp = (G.final ? 5200 : 1500 * (1 + ti * 0.5)) * tune.bossHpMul;
  const look = Object.assign({ hair: '#5a3a24', skin: '#f0d0b0', seed: 1 }, B.look, { scale: G.final ? 2.2 : 1.85 });
  const e = spawnFoe('soldado', clamp(P.x, AM + 200, AW - AM - 200), clamp(P.y - 380, AM + 100, AH - AM - 100), { boss: 1, hp, mhp: hp, r: 34, spd: 110, dmg: 22 * (1 + ti * 0.2), look, scale: look.scale, ai: 'boss', pat: B.pat.slice(), pi: 0, st: 'intro', stT: 1.6, xp: 40, name: B.n + ', ' + B.t });
  e.mhp = hp; G.boss = e; G.bossIn = true; banner(B.n, B.t, 2.4); sfx('boss'); setMusic('boss'); shake(10);
  addFx({ kind: 'ring', x: e.x, y: e.y, r: 200, T: 0.8, col: '#ffb040' });
}
function bossBullet(e, a, sp, r, col) { G.projs.push({ x: e.x + Math.cos(a) * 30, y: e.y - 40 + Math.sin(a) * 20, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: r || 10, dmg: e.dmg * 0.8, team: 'e', life: 3.5, kind: 'orb_e', col: col || '#ff7a3a' }); }
function updBoss(e, dt) {
  const d = dist(e, P), a = ang(e, P), ph2 = e.hp < e.mhp * 0.5, spd = ph2 ? 1.25 : 1; e.aim = e.st === 'charge' || e.st === 'aimC' ? e.atkA : a; e.stT -= dt * spd;
  const K = G.ri < 7 ? HOUSES[G.ri].color : '#9ad8ff';
  if (ph2 && !e.ph2) { e.ph2 = 1; banner('Fúria!', e.name.split(',')[0] + ' ficou mais forte', 1.6); G.flash = 0.6; shake(8); sfx('boss'); }
  switch (e.st) {
    case 'intro': e.move = 0; if (e.stT <= 0) { e.st = 'move'; e.stT = 1.2; } return;
    case 'move': { const want = 170; const mvx = d > want ? Math.cos(a) : -Math.cos(a) * 0.3, mvy = d > want ? Math.sin(a) : -Math.sin(a) * 0.3; e.x += mvx * e.spd * spd * dt; e.y += mvy * e.spd * spd * dt; e.move = 0.8; e.ph += dt * 9; solidPush(G.A, e);
      if (d < e.r + P.r + 10) hurtPlayer(e.dmg * 0.6, e);
      if (e.stT <= 0) { const pt = e.pat[e.pi++ % e.pat.length]; bossStart(e, pt, a); } return; }
    case 'aimC': e.move = 0; if (e.stT <= 0) { e.st = 'charge'; e.stT = 0.55; e.chHit = 0; sfx('dash'); } return;
    case 'charge': { e.x += Math.cos(e.atkA) * 760 * dt; e.y += Math.sin(e.atkA) * 760 * dt; e.move = 1; e.ph += dt * 18; solidPush(G.A, e); part(e.x, e.y - 20, 0, 0, K, 0.4, 10, { kind: 'smoke', add: true }); if (!e.chHit && d < e.r + P.r + 10) { e.chHit = 1; hurtPlayer(e.dmg * 1.4, e); }
      if (e.stT <= 0) { e.chN = (e.chN || 0) + 1; if (e.chN < (ph2 || G.final ? 3 : 2)) { e.st = 'aimC'; e.stT = 0.45; e.atkA = a; G.zones.push({ x: e.x, y: e.y, x2: e.x + Math.cos(a) * 420, y2: e.y + Math.sin(a) * 420, r: 36, t: 0, T: 0.45 / spd, kind: 'line', team: 'e' }); } else { e.chN = 0; bossRest(e); } } return; }
    case 'spiral': { e.move = 0; e.emT = (e.emT || 0) - dt; if (e.emT <= 0) { e.emT = ph2 ? 0.06 : 0.085; e.spA = (e.spA || 0) + 0.31; const arms = G.final ? 4 : 3; for (let i = 0; i < arms; i++) bossBullet(e, e.spA + i * TAU / arms, 240, 9, K); sfx('orb'); } if (e.stT <= 0) bossRest(e); return; }
    case 'spin': { const mv = 0.9; e.x += Math.cos(a) * e.spd * mv * dt; e.y += Math.sin(a) * e.spd * mv * dt; solidPush(G.A, e); e.aim += dt * 20; e.spinHit = (e.spinHit || 0) - dt; if (e.spinHit <= 0) { e.spinHit = 0.15; addFx({ kind: 'slash', x: e.x, y: e.y - 40, a: e.t * 20, arc: 3.4, r: 140, T: 0.15, col: K, enemy: 1 }); if (d < 140) hurtPlayer(e.dmg * 0.7, e); sfx('slash'); } if (e.stT <= 0) bossRest(e); return; }
    case 'slamJ': { const k = 1 - Math.max(0, e.stT) / 1.0; e.x = lerp(e.jx0, e.jx, k); e.y = lerp(e.jy0, e.jy, k); e.z = Math.sin(k * Math.PI) * 120; e.move = 0; if (e.stT <= 0) { e.z = 0; shake(14); sfx('boom'); hitstop(0.08); addFx({ kind: 'ring', x: e.x, y: e.y, r: 170, T: 0.4, col: '#ffc080' }); burst(e.x, e.y, '#c8a878', 40, 380, { kind: 'smoke' }); if (dist(e, P) < 170) hurtPlayer(e.dmg * 1.5, e); G.zones.push({ x: e.x, y: e.y, r: 10, t: 0, T: 1.4, kind: 'wave', team: 'e', dmg: e.dmg, rMax: 520, hitP: 0 }); bossRest(e); } return; }
    case 'blink': { if (e.stT <= 0) { if (!e.blinked) { e.blinked = 1; burst(e.x, e.y - 40, '#b070ff', 30, 300, { add: true }); const ba = P.aim + Math.PI; e.x = clamp(P.x + Math.cos(ba) * 80, AM, AW - AM); e.y = clamp(P.y + Math.sin(ba) * 80, AM, AH - AM); burst(e.x, e.y - 40, '#b070ff', 30, 300, { add: true }); e.atkA = ang(e, P); G.zones.push({ x: e.x + Math.cos(e.atkA) * 60, y: e.y + Math.sin(e.atkA) * 60, r: 90, t: 0, T: 0.42, kind: 'warn', team: 'e' }); e.stT = 0.42; }
      else { e.blinked = 0; addFx({ kind: 'slash', x: e.x, y: e.y - 40, a: e.atkA, arc: 2.6, r: 150, T: 0.2, col: '#c080ff', enemy: 1, big: 1 }); if (dist(e, P) < 150 && Math.abs(angDiff(e.atkA, ang(e, P))) < 1.4) hurtPlayer(e.dmg * 1.2, e); sfx('slash'); e.blN = (e.blN || 0) + 1; if (e.blN < (ph2 ? 3 : 2)) { e.stT = 0.35; } else { e.blN = 0; bossRest(e); } } } return; }
    case 'rest': e.move = 0; if (e.stT <= 0) { e.st = 'move'; e.stT = ph2 ? 0.8 : 1.4; } return;
  }
}
function bossRest(e) { e.st = 'rest'; e.stT = G.final ? 0.6 : 0.9; }
function bossStart(e, pt, a) {
  const K = G.ri < 7 ? HOUSES[G.ri].color : '#9ad8ff', ph2 = e.hp < e.mhp * 0.5;
  e.atk = 0; e.atkKind = 'slam';
  switch (pt) {
    case 'charge': e.st = 'aimC'; e.stT = 0.75; e.atkA = a; e.chN = 0; G.zones.push({ x: e.x, y: e.y, x2: e.x + Math.cos(a) * 420, y2: e.y + Math.sin(a) * 420, r: 36, t: 0, T: 0.75, kind: 'line', team: 'e' }); sfx('warn'); break;
    case 'ring': { const n = G.final ? 30 : 22; for (let w = 0; w < (ph2 ? 3 : 2); w++) setTimeoutG(w * 0.45, () => { if (e.dead) return; for (let i = 0; i < n; i++) bossBullet(e, i * TAU / n + w * 0.14, 230, 11, K); sfx('magic'); }); bossRest(e); e.stT = 1.2; break; }
    case 'spiral': e.st = 'spiral'; e.stT = 2.6; break;
    case 'spin': e.st = 'spin'; e.stT = 2.2; break;
    case 'slam': e.st = 'slamJ'; e.stT = 1.0; e.jx0 = e.x; e.jy0 = e.y; e.jx = P.x; e.jy = P.y; G.zones.push({ x: P.x, y: P.y, r: 170, t: 0, T: 1.0, kind: 'warn', team: 'e' }); sfx('warn'); break;
    case 'blink': e.st = 'blink'; e.stT = 0.3; e.blN = 0; break;
    case 'nova': for (let i = 0; i < (ph2 ? 5 : 3); i++) setTimeoutG(i * 0.45, () => { if (e.dead) return; G.zones.push({ x: P.x + vr(-30, 30), y: P.y + vr(-30, 30), r: 110, t: 0, T: 0.9, kind: 'firewarn', team: 'e', dmg: e.dmg * 1.2 }); sfx('warn'); }); bossRest(e); e.stT = 1.8; break;
    case 'summon': case 'summonWolf': case 'summonUndead': { const t2 = pt === 'summonWolf' ? 'lobo' : pt === 'summonUndead' ? 'oco' : 'soldado'; const n = ph2 ? 6 : 4; for (let i = 0; i < n; i++) { const aa = i * TAU / n; spawnFoe(t2, e.x + Math.cos(aa) * 110, e.y + Math.sin(aa) * 110, { elite: i === 0 && ph2 }); } addFx({ kind: 'ring', x: e.x, y: e.y, r: 140, T: 0.5, col: K }); sfx('boss'); bossRest(e); break; }
  }
}
const timers = [];
function setTimeoutG(s, fn) { timers.push({ t: s, fn }); }
function bossDown(e) {
  G.won = true; G.endT = 3.2; G.slow = 0.3; G.flash = 1; shake(16); sfx('win'); setMusic(null);
  banner('Vitória!', G.final ? 'O Rei Cinzento caiu. A coroa é sua.' : e.name.split(',')[0] + ' foi derrotado', 3);
  for (const o of G.ents) if (!o.dead && o !== e) { setTimeoutG(vr(0.2, 1.2), () => { if (!o.dead) { o.xp = 1; killFoe(o); } }); }
}
// ---------- projéteis, zonas, efeitos ----------
function updProjs(dt) {
  for (const p of G.projs) {
    p.life -= dt; if (p.life <= 0) { p.dead = true; continue; }
    if (p.homing) { const n = nearestFoe(p.x, p.y, 320, p.hit); if (n) { const want = Math.atan2(n.y - 20 - p.y, n.x - p.x), cur = Math.atan2(p.vy, p.vx), sp = Math.hypot(p.vx, p.vy), na = cur + clamp(angDiff(cur, want), -p.homing * dt, p.homing * dt); p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp; } }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'bolt' && Math.random() < 0.7) part(p.x, p.y, vr(-20, 20), vr(-20, 20), '#80e8ff', 0.3, vr(2, 4), { add: true });
    if (p.kind === 'orb_e' && Math.random() < 0.3) part(p.x, p.y, 0, 0, p.col, 0.25, 4, { add: true });
    if (p.x < AM - 100 || p.x > AW - AM + 100 || p.y < AM - 100 || p.y > AH - AM + 100) { p.dead = true; continue; }
    if (p.team === 'p') { for (const e of G.ents) { if (e.dead || p.hit.has(e)) continue; if (Math.hypot(e.x - p.x, e.y - 22 * (e.scale || 1) - p.y) < e.r + p.r) { p.hit.add(e); hitFoe(e, p.dmg, { a: Math.atan2(p.vy, p.vx), kb: p.kind === 'wave' ? 1.2 : 0.6, col: p.col });
          if (p.splash) { addFx({ kind: 'ring', x: p.x, y: p.y, r: p.splash, T: 0.25, col: '#60e0ff' }); for (const o of G.ents) if (!o.dead && o !== e && Math.hypot(o.x - p.x, o.y - p.y) < p.splash) hitFoe(o, p.dmg * 0.5, { col: '#60e0ff' }); }
          if (p.pierce-- <= 0) { p.dead = true; break; } } } }
    else if (Math.hypot(P.x - p.x, P.y - 24 - p.y) < P.r + p.r) { p.dead = true; hurtPlayer(p.dmg, null); burst(p.x, p.y, p.col, 8, 160, { add: true }); }
  }
  G.projs = G.projs.filter(p => !p.dead);
}
function updZones(dt) {
  for (const z of G.zones) {
    z.t += dt; if (z.t < 0) continue;
    if (z.kind === 'fire') { z.tick = (z.tick || 0) - dt; if (z.tick <= 0) { z.tick = 0.3; for (const e of G.ents) if (!e.dead && Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.r) hitFoe(e, z.dmg, { kb: 0.05, col: '#ff8030' }); } if (Math.random() < 0.3) part(z.x + vr(-z.r, z.r) * 0.6, z.y + vr(-8, 8), 0, -vr(30, 70), '#ff9040', 0.5, vr(3, 6), { add: true, drag: 1 }); }
    if (z.kind === 'wave') { const r = lerp(10, z.rMax, z.t / z.T); z.r = r; const dd = dist(z, P); if (!z.hitP && Math.abs(dd - r) < 24 && P.dashT <= 0) { z.hitP = 1; hurtPlayer(z.dmg, null); } }
    if (z.t >= z.T && !z.done) { z.done = true;
      if (z.team === 'p') { const big = z.kind === 'meteor' || z.kind === 'nova'; for (const e of G.ents) if (!e.dead && Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.r) hitFoe(e, z.dmg, { a: ang(z, e), kb: big ? 2 : 0.5, col: z.kind === 'pillar' ? '#fff0a0' : '#ff9040' });
        if (big) { shake(z.kind === 'meteor' ? 6 : 8); sfx('boom'); addFx({ kind: 'ring', x: z.x, y: z.y, r: z.r, T: 0.35, col: '#ffa040' }); burst(z.x, z.y, '#ffb040', 30, 380, { kind: 'spark', add: true }); for (let i = 0; i < 10; i++) part(z.x + vr(-z.r, z.r) * 0.5, z.y + vr(-z.r, z.r) * 0.3, vr(-40, 40), vr(-80, -20), '#3a2a2a', vr(0.6, 1.2), vr(8, 16), { kind: 'smoke', drag: 1 }); G.zones.push({ x: z.x, y: z.y, r: z.r * 0.7, t: 0, T: 2, kind: 'fire', team: 'p', dmg: P.st.dmg * 0.3, tick: 0 }); }
        if (z.kind === 'pillar') { addFx({ kind: 'pillar', x: z.x, y: z.y, T: 0.45 }); sfx('hit'); }
        if (z.kind === 'arrowfall') { burst(z.x, z.y, '#e8f0d0', 5, 120, { kind: 'spark', add: true }); } }
      else if (z.kind === 'firewarn') { addFx({ kind: 'ring', x: z.x, y: z.y, r: z.r, T: 0.35, col: '#ff7030' }); burst(z.x, z.y, '#ff8030', 24, 300, { kind: 'spark', add: true }); shake(5); sfx('boom'); if (Math.hypot(P.x - z.x, P.y - z.y) < z.r + P.r) hurtPlayer(z.dmg, null); }
    }
  }
  G.zones = G.zones.filter(z => !(z.done && (z.kind !== 'fire' || z.t > z.T)) && !(z.kind === 'fire' && z.t > z.T) && !(z.kind === 'wave' && z.t > z.T));
}
function updOrbs(dt) {
  const st = P.st;
  for (const o of G.orbs) {
    o.t += dt; o.vx *= Math.pow(0.02, dt); o.vy *= Math.pow(0.02, dt);
    const d = Math.hypot(P.x - o.x, P.y - 20 - o.y), mag = G.won ? 3000 : st.magnet * (o.kind === 'gold' ? 1.3 : 1);
    if (d < mag && o.t > 0.25) { const a = Math.atan2(P.y - 20 - o.y, P.x - o.x), sp = 300 + (mag - d) * 4 + o.t * 200; o.vx = lerp(o.vx, Math.cos(a) * sp, dt * 8); o.vy = lerp(o.vy, Math.sin(a) * sp, dt * 8); }
    o.x += o.vx * dt; o.y += o.vy * dt;
    if (d < 22 && o.t > 0.25) { o.dead = true;
      if (o.kind === 'xp') { RUN.xp += o.v * st.xpMul; sfx('orb'); while (RUN.xp >= xpNeed(RUN.lvl)) { RUN.xp -= xpNeed(RUN.lvl); RUN.lvl++; G.pendingLv++; sfx('level'); addFx({ kind: 'ring', x: P.x, y: P.y - 20, r: 140, T: 0.6, col: '#80e0ff' }); burst(P.x, P.y - 30, '#a0f0ff', 30, 300, { add: true, kind: 'spark' }); } }
      else if (o.kind === 'gold') { const v = Math.max(1, Math.round(o.v * st.goldMul)); RUN.gold += v; sfx('coin'); }
      else if (o.kind === 'heal') { const h = Math.round(st.mhp * 0.2); P.hp = Math.min(st.mhp, P.hp + h); txt(P.x, P.y - 70, '+' + h, '#80ff90', true); sfx('potion'); } }
  }
  G.orbs = G.orbs.filter(o => !o.dead);
}
function updFx(dt) {
  for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < f.T);
  for (const p of G.parts) { p.life -= dt; p.vx *= Math.pow(1 / (1 + p.drag), dt * 3); p.vy *= Math.pow(1 / (1 + p.drag), dt * 3); p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  G.parts = G.parts.filter(p => p.life > 0);
  for (const t of G.texts) t.t += dt; G.texts = G.texts.filter(t => t.t < 0.9);
  for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
}
// ---------- passo da batalha ----------
function battleStep(rdt) {
  if (G.paused) return;
  if (G.hitstop > 0) { G.hitstop -= rdt; return; }
  const dt = rdt * G.slow;
  G.t += dt; RUN.time += dt;
  if (!G.lost) updPlayer(dt); else { P.move = 0; }
  for (const e of G.ents) if (!e.dead) updFoe(e, dt);
  G.ents = G.ents.filter(e => !e.dead);
  updProjs(dt); updZones(dt); updOrbs(dt); updFx(dt); spawnTick(dt);
  if (!G.bossIn && G.t >= tune.battleTime) spawnBoss();
  // câmera
  const z = clamp(Math.min(W, H * 1.6) / 1150, 0.55, 1.6) * tune.zoom; G.zoom = z;
  const ax = G.aimPt && lastInput === 'mouse' ? clamp((G.aimPt.x - P.x) * 0.15, -90, 90) : 0, ay = G.aimPt && lastInput === 'mouse' ? clamp((G.aimPt.y - P.y) * 0.15, -70, 70) : 0;
  const tx = clamp(P.x + ax, W / 2 / z, AW - W / 2 / z), ty = clamp(P.y - 30 + ay, H / 2 / z, AH - H / 2 / z);
  G.camDX = (tx - G.cam.x) * z / Math.max(rdt, 1e-3) * 0; G.cam.x = lerp(G.cam.x, tx, Math.min(1, rdt * 6)); G.cam.y = lerp(G.cam.y, ty, Math.min(1, rdt * 6));
  G.shake = Math.max(0, G.shake - rdt * 30); G.hurtFlash = Math.max(0, G.hurtFlash - rdt * 2.5); G.flash = Math.max(0, G.flash - rdt * 2);
  weatherTick(G.reg, rdt, 0, 0);
  if (G.won || G.lost) { G.endT -= rdt; G.slow = lerp(G.slow, 1, rdt * 0.8); if (G.endT <= 0 && !G.endShown) { G.endShown = true; endBattle(G.won); } }
  if (G.pendingLv > 0 && !G.lvlOpen && !G.lost) showLevelUp();
}
