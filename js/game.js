// Lâminas do Firmamento — núcleo: estado, jogador, combate, IA, chefes, cenas, HUD
'use strict';

const SAVE_KEY = 'ultimaCoroa_save_v1';
const MONUMENT_KEY = 'ultimaCoroa_monument_v1';
const store = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignora */ } },
};

const G = { t: 0, dt: 0, running: false, paused: true, cam: { x: 0, y: 0 }, shake: 0, fade: 0, fadeDir: 0, banner: null, announce: [], msgs: [], results: [], cache: {} };
let P = null;   // dados persistentes do personagem
let S = null;   // cena atual
let pl = null;  // entidade do jogador
let UID = 1;

// ---------- Personagem ----------
function newCharacter(opt) {
  const w = makeWeapon(opt.weapon, 1, 'loja');
  const a = makeArmor(1, 'loja', 'Gibão de Viajante', null, 'gibao');
  const wSkill = WEAPON_TYPES[opt.weapon].skill;
  P = {
    v: 1, name: opt.name, hardcore: !!opt.hardcore, look: opt.look, created: Date.now(), playTime: 0, deaths: 0, kills: 0,
    level: 1, xp: 0, statPts: 0, str: 0, agi: 0, hp: 1,
    prof: {}, slots: [wSkill, opt.support], unlocked: {}, perfectParries: 0,
    money: 300, items: { pocao: 5, faca: 10, cristal: 1 }, gear: [w, a], equip: { arma: w.uid, armadura: a.uid, acessorio: null },
    floor: 1, maxFloor: 1, cleared: {}, quests: [], questFloor: 0, intel: {}, flags: {}, buff: null, bossTries: {},
  };
  P.prof[wSkill] = 0; P.prof[opt.support] = 0;
  P.hp = maxHp();
}
function loadSave() {
  const s = store.get(SAVE_KEY); if (!s || !s.v) return false;
  P = s; ITEM_UID = Math.max(ITEM_UID, ...P.gear.map((g) => g.uid + 1), 1);
  return true;
}
function saveGame(silent) {
  if (!P || (P.hardcore && P.hp <= 0)) return;
  const ok = store.set(SAVE_KEY, P);
  if (!silent) msg(ok ? 'Jogo salvo.' : 'Não foi possível salvar neste navegador.', ok ? '#9fe' : '#f99');
}

// ---------- Equipamento e atributos derivados ----------
const gearBy = (uid) => P.gear.find((g) => g.uid === uid) || null;
const weapon = () => gearBy(P.equip.arma);
const armor = () => gearBy(P.equip.armadura);
const accessory = () => gearBy(P.equip.acessorio);
const offhand = () => { const o = gearBy(P.equip.mao2); return o && o.uid !== P.equip.arma && o.type === 'espada' ? o : null; };
function dualActive() { return slotted('gemeas') && wType() === 'espada' && !!offhand(); }
function checkGemeas() {
  if (P.unlocked.gemeas || prof('w_espada') < 200 || P.perfectParries < 10) return;
  P.unlocked.gemeas = true;
  const coat = makeArmor(Math.max(2, P.maxFloor), 'unica', 'Sobretudo da Meia-Noite', { agi: 3 + P.maxFloor, str: 1 + Math.floor(P.maxFloor / 2) }, 'sobretudo'); addGear(coat);
  announce('Arbítrio: a Skill Única «Lâminas Gêmeas» foi concedida. Coloque-a num slot e equipe uma segunda espada na mão esquerda. Junto com ela veio o Sobretudo da Meia-Noite.');
  Audio2.sfx('level');
}
const slotted = (id) => P.slots.includes(id);
const prof = (id) => P.prof[id] || 0;
function bonusStat(k) {
  let v = 0; for (const g of [weapon(), armor(), accessory()]) if (g && g.bonus && g.bonus[k]) v += g.bonus[k];
  if (P.buff && P.buff.until > P.playTime && P.buff[k]) v += P.buff[k];
  return v;
}
const STR = () => P.str + bonusStat('str');
const AGI = () => P.agi + bonusStat('agi');
function maxHp() { return Math.round(120 + P.level * 28 + STR() * 3); }
function durFactor(it) { if (!it || !it.maxDur) return 1; if (it.dur <= 0) return 0.15; if (it.dur < it.maxDur * 0.25) return 0.7; return 1; }
function wType() { const w = weapon(); return w ? w.type : 'punhos'; }
function derived() {
  const w = weapon(), a = armor(), wt = WEAPON_TYPES[wType()];
  const str = STR(), agi = AGI();
  let base = w ? w.atk * (1 + 0.04 * w.up.afiacao + 0.02 * w.up.peso) : 5;
  base *= durFactor(w);
  let heavy = false; if (w && str < w.req) { base *= 0.6; heavy = true; }
  let atk = base + str * 1.6;
  const dual = dualActive();
  if (dual) { const o = offhand(); atk += o.atk * (1 + 0.04 * o.up.afiacao) * 0.45 * durFactor(o); }
  let def = a ? a.def * durFactor(a) : 0;
  if (slotted('armadura')) def = def * (1 + prof('armadura') / 1000) + 3;
  let spd = 150 * (1 + agi * 0.005);
  if (slotted('corrida')) spd *= 1.08 + prof('corrida') / 2500;
  if (heavy) spd *= 0.85;
  const atkSpd = wt.spd * (1 + agi * 0.004 + (w ? 0.03 * w.up.rapidez : 0)) * (heavy ? 0.8 : 1) * (dual ? 1.15 : 1);
  const crit = 0.05 + agi * 0.003 + (w ? 0.012 * w.up.precisao : 0);
  let cdMult = 1 - (w ? 0.02 * w.up.rapidez : 0);
  if (slotted('meditacao')) cdMult -= prof('meditacao') / 5000;
  return { atk, def, spd, atkSpd, crit, cdMult: Math.max(0.5, cdMult), heavy, reach: wt.reach, dmgType: wt.dmg, knock: 1 + (w ? 0.06 * w.up.peso : 0) };
}

// Golpes disponíveis (na ordem das teclas 1..7)
function availableArts() {
  const t = wType(), sk = WEAPON_TYPES[t].skill;
  const out = [];
  if (dualActive()) for (const a of DUAL_ARTS) if (prof('gemeas') >= a.req) out.push(a);
  if (slotted(sk)) for (const a of ARTS[t]) {
    if (prof(sk) < a.req) continue;
    if (a.combo && !(slotted(a.combo.skill) && prof(a.combo.skill) >= a.combo.prof)) continue;
    out.push(a);
  }
  if (slotted('reflexo')) out.push(UNIQUE_ART);
  return out.slice(0, 9);
}

// ---------- Proficiência ----------
function gainProf(id, base) {
  if (!slotted(id)) return;
  const before = prof(id); if (before >= 1000) return;
  const after = Math.min(1000, before + base * 300 / (before + 300));
  P.prof[id] = after;
  // novos golpes
  const wt = Object.keys(WEAPON_TYPES).find((k) => WEAPON_TYPES[k].skill === id);
  if (wt) for (const a of ARTS[wt]) if (before < a.req && after >= a.req) { msg(`Novo golpe de espada: ${a.name}!`, a.color); Audio2.sfx('level'); }
  if (id === 'gemeas') for (const a of DUAL_ARTS) if (before < a.req && after >= a.req) { msg(`Novo golpe gêmeo: ${a.name}!`, a.color); Audio2.sfx('level'); }
  if (id === 'w_espada') checkGemeas();
  if (id === 'w_espada' && before < 50 && after >= 50) msg('Novas skills apareceram na lista: Florete e Machado de Duas Mãos.', '#ffd166');
  if (after >= 1000) { msg(`Skill Completa: ${SKILLS[id].name}! (1000/1000)`, '#ffd166'); Audio2.sfx('level'); }
}
function gainXp(n) {
  P.xp += n;
  while (P.xp >= xpToNext(P.level)) {
    P.xp -= xpToNext(P.level); const oldSlots = slotsForLevel(P.level);
    P.level++; P.statPts += 3; P.hp = maxHp();
    Audio2.sfx('level'); banner(`Nível ${P.level}`, '+3 pontos de atributo (FOR/AGI)');
    if (pl) for (let i = 0; i < 30; i++) part(pl.x, pl.y, rand(-60, 60), rand(-160, -40), '#ffd84a', 1.2, 3);
    if (slotsForLevel(P.level) > oldSlots) msg(`Novo slot de skill liberado! (${slotsForLevel(P.level)} slots)`, '#ffd166');
  }
}

// ---------- Mensagens, textos e efeitos ----------
function msg(text, color) { G.msgs.push({ text, color: color || '#e8f4ff', t: 6 }); if (G.msgs.length > 7) G.msgs.shift(); }
function announce(text) { G.announce.push({ text, t: 5 }); Audio2.sfx('warn'); }
function banner(title, sub) { G.banner = { title, sub, t: 3 }; }
function ftext(x, y, text, color, size) { S.texts.push({ x, y, y0: y, text, color, size: size || 14, t: 0.9, vy: -40, rise: 0 }); }
function part(x, y, vx, vy, color, life, size) { if (S.parts.length < 700) S.parts.push({ x, y, vx, vy, color, life, max: life, size: size || 2, h: rand(0.6, 1.3), vh: rand(0.5, 3.5) }); }
function shatter(x, y, color, n) { for (let i = 0; i < (n || 24); i++) { const a = rand(0, Math.PI * 2), s = rand(40, 200); part(x, y, Math.cos(a) * s, Math.sin(a) * s - 40, Math.random() < 0.5 ? color : '#bfe9ff', rand(0.4, 1.1), rand(2, 5)); } Audio2.sfx('shatter'); }
function slashFx(x, y, ang, arc, r, color) { S.fx.push({ x, y, ang, arc: Math.min(arc, 360) * Math.PI / 180, r, color, t: 0.22, max: 0.22 }); }
function result(lines) { G.results.push({ lines, t: 3.2 }); if (G.results.length > 3) G.results.shift(); }

// ---------- Entidades ----------
function makePlayer(x, y) {
  return { kind: 'player', uid: 0, x, y, r: 12, facing: 0, state: 'idle', st: 0, inv: 0, cds: {}, atkCd: 0, rollCd: 0, parryT: 0, post: 0, art: null, artT: 0, artHits: null, preArt: null, preKey: null, preT: 0, poison: 0, combatT: 99, hitFlash: 0, heal: null, switchCd: 0, throwCd: 0, rollDir: 0, lock: null, walk: 0 };
}
function enemyLevel(floor, dungeon) { return FLOORS[floor].lvl + randi(0, 2) + (dungeon ? randi(2, 3) : 0); }
function makeEnemy(def, lvl, x, y) {
  const [name, archK, color, shape, weak, resist] = def; const a = ARCH[archK];
  const hp = Math.round((25 + 9 * Math.pow(lvl, 1.35)) * a.hp);
  return {
    kind: 'enemy', uid: UID++, name, arch: archK, a, lvl, x, y, r: a.r, color, shape, weak, resist,
    hp, maxHp: hp, atk: (5 + 2.2 * Math.pow(lvl, 1.25)) * a.atk, def: lvl * 1.5, spd: a.spd * rand(0.9, 1.1),
    state: 'idle', st: rand(0, 2), cd: 0, home: { x, y }, facing: rand(0, 6.28), hitFlash: 0, aware: false, stun: 0,
    xp: Math.round((6 + lvl * 4.5) * Math.max(0.6, a.hp)), money: Math.round(4 + lvl * 2.6), orange: !!a.orange, weapon: archK === 'bandit' ? pick(['espada', 'adaga', 'katana', 'maca']) : 'espada',
  };
}

// ---------- Cenas ----------
function floorDef() { return FLOORS[S.floor]; }
function loadScene(kind, floor, spot) {
  const prevKind = S ? S.kind : null;
  G.cache[floor] = G.cache[floor] || {};
  let map;
  if (kind === 'town') map = genTown(floor);
  else if (kind === 'field') map = G.cache[floor].field || (G.cache[floor].field = genField(floor));
  else if (kind === 'dungeon') map = G.cache[floor].dungeon || (G.cache[floor].dungeon = genDungeon(floor));
  else map = genArena(floor);
  const th = FLOORS[floor].theme;
  if (!map.img) map.img = renderMap(map, th, true);
  G.announce = [];
  S = { kind, floor, map, enemies: [], allies: [], projectiles: [], tele: [], fx: [], parts: [], texts: [], boss: null, spawnT: 2, killLog: [], duel: null, eventT: rand(60, 120), farmWarned: false };
  // minimapa
  if (!map.mm) {
    const mm = document.createElement('canvas'); mm.width = map.w * 2; mm.height = map.h * 2; const g = mm.getContext('2d');
    for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
      const t = mget(map, x, y);
      g.fillStyle = BLOCKING.has(t) ? (t === T.WATER ? '#3a6aa8' : t === T.LAVA ? '#c84a1a' : '#1a2228') : t === T.PATH ? '#a89a70' : '#56705a';
      if (map.kind === 'dungeon' || map.kind === 'arena') g.fillStyle = BLOCKING.has(t) ? '#121418' : '#5a5650';
      if (map.kind === 'town') g.fillStyle = BLOCKING.has(t) ? '#3a3430' : '#8a8478';
      g.fillRect(x * 2, y * 2, 2, 2);
    }
    map.mm = mm;
    map.fog = document.createElement('canvas'); map.fog.width = mm.width; map.fog.height = mm.height;
    const fg = map.fog.getContext('2d'); fg.fillStyle = '#05070a'; fg.fillRect(0, 0, mm.width, mm.height);
    if (map.kind === 'town' || map.kind === 'arena') fg.clearRect(0, 0, mm.width, mm.height);
  }
  let pos = map.start;
  if (spot === 'fromField' && map.fromField) pos = map.fromField;
  if (spot === 'fromDungeon' && map.fromDungeon) pos = map.fromDungeon;
  if (spot === 'fromBoss' && map.fromBoss) pos = map.fromBoss;
  if (spot === 'inn') pos = { x: 7 * TILE, y: 10 * TILE };
  pl = Object.assign(makePlayer(pos.x, pos.y), { cds: pl ? pl.cds : {} });
  P.floor = floor;
  G.cam.x = pl.x; G.cam.y = pl.y;
  if (kind === 'field') { for (let i = 0; i < 14; i++) spawnEnemy(true); }
  if (kind === 'dungeon') { for (const sp of map.spawns) for (let i = 0; i < 2; i++) spawnEnemyAt(sp, true); }
  if (kind === 'arena') setupBoss();
  const label = kind === 'town' ? FLOORS[floor].town : kind === 'field' ? FLOORS[floor].name : kind === 'dungeon' ? 'Labirinto do Andar ' + floor : BOSSES[FLOORS[floor].boss].name;
  if (prevKind !== kind || kind === 'town') banner(label, kind === 'town' ? 'Andar ' + floor + ' · Zona Segura' : kind === 'field' ? 'Andar ' + floor : kind === 'dungeon' ? (FLOORS[floor].antiCrystal ? 'A sala do chefe é Anti-Cristal' : 'Cuidado com armadilhas') : BOSSES[FLOORS[floor].boss].title);
  if (kind === 'town') ensureQuests();
  G.fade = 1; G.fadeDir = -1;
}
function changeScene(kind, floor, spot) {
  G.fadeDir = 1; G.fade = 0;
  G.pendingScene = [kind, floor, spot];
}

function spawnEnemy(initial) {
  const sp = pick(S.map.spawns); if (!sp) return;
  if (!initial && dist(sp, pl) < 420) return;
  if (dist(sp, S.map.start) < 300) return;
  const n = randi(1, 2);
  for (let i = 0; i < n; i++) spawnEnemyAt(sp, false);
}
function spawnEnemyAt(sp, isDungeon) {
  const fl = FLOORS[S.floor], dungeon = S.kind === 'dungeon';
  const def = pick(dungeon ? fl.dungeon : fl.enemies);
  for (let tries = 0; tries < 10; tries++) {
    const x = sp.x + rand(-60, 60), y = sp.y + rand(-60, 60);
    if (!blockedAt(S.map, x, y)) { S.enemies.push(makeEnemy(def, enemyLevel(S.floor, dungeon), x, y)); return; }
  }
}

// ---------- Missões do Arbítrio ----------
function ensureQuests() {
  if (P.questFloor === S.floor && P.quests.length) return;
  P.questFloor = S.floor; P.quests = [];
  const fl = FLOORS[S.floor], f = S.floor;
  const kinds = shuffle(['kill', 'kill', 'gather', 'chest']).slice(0, 3);
  for (const k of kinds) {
    const q = { kind: k, prog: 0, done: false };
    if (k === 'kill') { const e = pick(fl.enemies.concat(fl.dungeon)); q.target = e[0]; q.n = randi(5, 9); }
    if (k === 'gather') { q.target = Math.random() < 0.5 ? 'ore_' + f : 'erva'; q.n = randi(3, 6); }
    if (k === 'chest') { q.n = randi(2, 3); }
    q.money = Math.round(70 * f * (q.n / 4) * (k === 'chest' ? 2 : 1)); q.xp = Math.round(xpToNext(fl.lvl + 1) * 0.3 * (k === 'chest' ? 1.5 : 1));
    q.text = QUEST_TEMPLATES.find((t) => t.kind === k).text(q);
    P.quests.push(q);
  }
}
function questEvent(kind, target, n) {
  for (const q of P.quests) {
    if (q.done || q.kind !== kind) continue;
    if (kind !== 'chest' && q.target !== target) continue;
    if (q.prog >= q.n) continue;
    q.prog = Math.min(q.n, q.prog + (n || 1));
    if (q.prog >= q.n) msg(`Missão pronta: ${q.text}. Entregue no Quadro do Arbítrio.`, '#7ad0ff');
  }
}

// ---------- Inventário ----------
function addItem(k, n) { P.items[k] = (P.items[k] || 0) + (n || 1); if (k === 'erva' || k.startsWith('ore_')) questEvent('gather', k, n || 1); }
function hasItem(k, n) { return (P.items[k] || 0) >= (n || 1); }
function takeItem(k, n) { if (!hasItem(k, n)) return false; P.items[k] -= (n || 1); if (P.items[k] <= 0) delete P.items[k]; return true; }
function addGear(it) { P.gear.push(it); }

function useItem(k) {
  if (!hasItem(k)) { msg(`Sem ${ITEMS[k].name}.`, '#f99'); return false; }
  const it = ITEMS[k], anti = S.kind === 'arena' && floorDef().antiCrystal;
  const healMult = slotted('socorros') ? 1.15 + prof('socorros') / 2000 : 1;
  if (['cristal', 'antidoto', 'teleporte'].includes(it.use) && anti) { msg('Área Anti-Cristal: os cristais não respondem aqui.', '#f99'); Audio2.sfx('fail'); return false; }
  if (it.use === 'pocao') { pl.heal = { rate: maxHp() * 0.45 * healMult / 6, t: 6 }; gainProf('socorros', 3); ftext(pl.x, pl.y - 24, 'Poção', '#7f7'); }
  else if (it.use === 'cristal') { const h = maxHp() * 0.8 * healMult; P.hp = Math.min(maxHp(), P.hp + h); gainProf('socorros', 4); ftext(pl.x, pl.y - 24, '+' + fmt(h), '#7f7', 18); for (let i = 0; i < 16; i++) part(pl.x, pl.y, rand(-50, 50), rand(-120, -20), '#bfffd0', 0.8, 3); Audio2.sfx('level'); }
  else if (it.use === 'antidoto') { pl.poison = 0; ftext(pl.x, pl.y - 24, 'Veneno curado', '#7f7'); }
  else if (it.use === 'teleporte') {
    if (S.kind === 'town') { msg('Você já está na cidade.'); return false; }
    if (S.duel) return false;
    takeItem(k); for (let i = 0; i < 30; i++) part(pl.x, pl.y, rand(-40, 40), rand(-200, -60), '#9fdcff', 1, 3);
    changeScene('town', S.floor, 'fromField'); return true;
  }
  else if (it.use === 'amolar') {
    if (!slotted('ferraria')) { msg('Requer a skill Ferraria nos slots.', '#f99'); return false; }
    const w = weapon(); if (!w) return false; w.dur = Math.min(w.maxDur, w.dur + w.maxDur * (0.35 + prof('ferraria') / 2000)); gainProf('ferraria', 6); msg('Arma reparada em campo.', '#9fe');
  }
  else if (it.use === 'food') { P.buff = Object.assign({ name: it.name, until: P.playTime + it.food.dur }, it.food); msg(`Você comeu ${it.name}.`, '#ffd166'); }
  else return false;
  takeItem(k); return true;
}

// ---------- Combate: dano ----------
function inSector(ox, oy, ang, arc, range, t) {
  const d = Math.hypot(t.x - ox, t.y - oy); if (d > range + t.r) return false;
  if (arc >= 360) return true;
  return Math.abs(angDiff(ang, Math.atan2(t.y - oy, t.x - ox))) <= (arc / 2) * Math.PI / 180 + Math.atan2(t.r, Math.max(d, 1));
}
function playerTargets() {
  const arr = S.enemies.slice(); if (S.boss && S.boss.hp > 0 && !S.boss.air) arr.push(S.boss);
  return arr;
}
// aplica dano do jogador em um alvo
function playerHit(t, mult, opts) {
  const d = derived(); opts = opts || {};
  if (t.kind === 'duelist' && !S.duel.active) return;
  let dmg = d.atk * mult * rand(0.92, 1.08);
  const type = d.dmgType;
  let tag = '';
  if (t.weak === type) { dmg *= 1.5; tag = 'weak'; } else if (t.resist === type) { dmg *= 0.65; tag = 'resist'; }
  let crit = Math.random() < d.crit + (opts.crit || 0);
  if (t.kind === 'enemy' && !t.aware && slotted('ocultacao')) { dmg *= 1.5 + prof('ocultacao') / 1000; crit = true; }
  if (crit) dmg *= 1.6;
  if (t.kind === 'boss') {
    const key = opts.art ? opts.art.id : 'livre';
    t.memory[key] = (t.memory[key] || 0) + 1;
    const c = t.memory[key]; const ad = c > 3 ? clamp(1 - 0.1 * (c - 3), 0.5, 1) : 1;
    if (ad < 1) { dmg *= ad; t.adapted = { k: key, v: ad, t: 2 }; }
    if (t.barrier) dmg *= 0.1;
    if (t.opening > 0) dmg *= 1.3;
    t.threat.player = (t.threat.player || 0) + dmg;
  }
  dmg = Math.max(1, dmg * 100 / (100 + (t.def || 0)));
  if (S.duel && t.kind === 'duelist') { S.duel.firstHit = S.duel.firstHit || 'player'; }
  damageTarget(t, dmg, 'player');
  ftext(t.x + rand(-8, 8), t.y - t.r - 6, fmt(dmg), crit ? '#ffe14a' : tag === 'weak' ? '#ffa04a' : tag === 'resist' ? '#a0a8b0' : '#ffffff', crit ? 20 : 15);
  Audio2.sfx(crit ? 'crit' : 'hit');
  t.hitFlash = 0.1; t.aware = true;
  if (t.kind === 'enemy' && t.state !== 'charge') { const kb = 7 * d.knock * mult; const a = angTo(pl, t); moveEnt(t, Math.cos(a) * kb, Math.sin(a) * kb); if (opts.stun) t.stun = Math.max(t.stun, opts.stun); }
  pl.combatT = 0;
  const w = weapon(); if (w && w.dur > 0) { w.dur -= 1; if (w.dur === Math.floor(w.maxDur * 0.25)) msg('Sua arma está desgastada: atributos reduzidos. Repare com a Nina.', '#fc8'); if (w.dur <= 0) { w.dur = 0; msg('Sua arma quebrou! Repare na ferraria.', '#f66'); } }
  gainProf(WEAPON_TYPES[wType()].skill, opts.art ? 2 : 0.8);
  if (dualActive()) { gainProf('gemeas', opts.art && opts.art.dual ? 2.4 : 0.6); const o = offhand(); if (o.dur > 0) o.dur -= 1; }
  if (crit) rumble(0.25, 60);
  G.hitstop = Math.max(G.hitstop || 0, crit ? 0.07 : opts.art ? (opts.art.hits.length > 4 ? 0.025 : 0.05) : 0.025);
  if (opts.art && opts.art.unique) gainProf('reflexo', 2);
  for (let i = 0; i < 6; i++) part(t.x, t.y, rand(-120, 120), rand(-120, 120), opts.color || '#fff', 0.3, 2);
  G.shake = Math.max(G.shake, crit ? 5 : 2.5);
}
function damageTarget(t, dmg, by) {
  t.hp -= dmg;
  if (t.kind === 'duelist') { t.hp = Math.max(1, t.hp); duelCheck(); return; }
  if (t.hp <= 0) { t.hp = 0; killTarget(t, by); }
}
function killTarget(t, by) {
  if (t.kind === 'boss') return bossDefeated(by);
  t.dead = true;
  shatter(t.x, t.y, t.color, 22);
  if (by !== 'player' && by !== 'ally') return;
  P.kills++;
  questEvent('kill', t.name, 1);
  if (t.arch === 'fleer') { addItem('lebre'); result(['Lebre Dourada!', '+1 Carne de Lebre Dourada']); announce('Arbítrio: a Lebre Dourada foi caçada.'); return; }
  // anti-farm do Arbítrio
  S.killLog.push(G.t); S.killLog = S.killLog.filter((k) => G.t - k < 120);
  let xpMult = 1; if (S.killLog.length > 26) { xpMult = 0.5; if (!S.farmWarned) { S.farmWarned = true; announce('Arbítrio: caça excessiva detectada. EXP desta área reduzida temporariamente.'); } }
  const xp = Math.round(t.xp * xpMult), money = Math.round(t.money * rand(0.8, 1.3));
  P.money += money; gainXp(xp);
  const lines = [`+${xp} EXP`, `+${money} Ducados`];
  const f = S.floor;
  const beast = ['boar', 'wolf', 'frog', 'crab', 'serpent'].includes(t.shape);
  if (Math.random() < 0.3) { const k = Math.random() < 0.18 ? 'spec_' + f : beast ? 'carne' : t.shape === 'plant' || t.shape === 'treant' ? 'erva' : 'ore_' + f; addItem(k); lines.push('+1 ' + ITEMS[k].name); }
  if (Math.random() < 0.04) { addItem('pocao'); lines.push('+1 Poção de Cura'); }
  if (t.orange && Math.random() < 0.5) { addItem('faca', 5); P.money += 50 * f; lines.push('Recompensa por cabeça: ' + 50 * f + ' Ducados'); }
  if (S.kind === 'dungeon' && Math.random() < 0.012) { const w = makeWeapon(pick(Object.keys(WEAPON_TYPES)), f, 'amaldicoada', 'Lâmina Amaldiçoada T' + f); addGear(w); lines.push('★ ' + w.name + ' (' + WEAPON_TYPES[w.type].item + ')'); announce('Um drop raro: ' + w.name + '!'); }
  result(lines);
}

// dano no jogador (src pode ser entidade ou telegrafia)
function hurtPlayer(dmg, src, o) {
  o = o || {};
  if (pl.state === 'dead' || pl.inv > 0) return;
  if (S.kind === 'town' && !(S.duel && S.duel.active)) return;
  const parryWin = 0.15 + (slotted('aparar') ? 0.05 + prof('aparar') / 8000 : 0);
  if (pl.state === 'parry' && o.parryable !== false) {
    if (pl.parryT <= parryWin) {
      Audio2.sfx('parry'); ftext(pl.x, pl.y - 30, 'APARO PERFEITO', '#7ff', 16);
      for (let i = 0; i < 14; i++) part(pl.x + Math.cos(pl.facing) * 14, pl.y + Math.sin(pl.facing) * 14, rand(-150, 150), rand(-150, 150), '#bff', 0.35, 2);
      P.perfectParries++; gainProf('aparar', 5); pl.combatT = 0; checkGemeas();
      if (P.perfectParries >= 40 && !P.unlocked.reflexo) { P.unlocked.reflexo = true; announce('Arbítrio: a Skill Única «Reflexo Absoluto» foi concedida ao jogador de maior tempo de reação.'); }
      const owner = src && src.owner ? src.owner : src;
      if (owner && owner.kind === 'enemy') owner.stun = 1.1;
      if (owner && owner.kind === 'duelist') owner.stun = 0.9;
      if (owner && owner.kind === 'boss') { owner.opening = 2; if (o.judge && owner.barrier) { owner.barrier = false; owner.barrierCd = 9; owner.stagger = 2.2; announce('A Barreira do Soberano se quebrou!'); } else owner.stagger = Math.max(owner.stagger || 0, 0.35); }
      return;
    }
    dmg *= 0.4 - (slotted('aparar') ? prof('aparar') / 5000 : 0); Audio2.sfx('block'); gainProf('aparar', 1);
  }
  const d = derived();
  dmg = dmg * 100 / (100 + d.def) * rand(0.9, 1.1);
  if (pl.state === 'post') dmg *= 1.5;
  dmg = Math.max(1, Math.round(dmg));
  if (S.duel && S.duel.active) { S.duel.firstHit = S.duel.firstHit || 'npc'; if (S.duel.mode === 'total') dmg = Math.min(dmg, P.hp - 1); }
  P.hp -= dmg; pl.hitFlash = 0.15; pl.combatT = 0; G.shake = Math.max(G.shake, 6);
  ftext(pl.x, pl.y - 26, '-' + dmg, '#ff5a5a', 17); Audio2.sfx('hurt'); rumble(Math.min(1, 0.35 + dmg / maxHp() * 2), 160);
  if (o.poison && Math.random() < 0.4) { pl.poison = 8; msg('Você foi envenenado!', '#b7f'); }
  if (o.stun) { pl.state = 'stun'; pl.st = o.stun; }
  const a = armor(); if (a && a.dur > 0) a.dur -= 1;
  gainProf('armadura', 1.2);
  if (S.duel) duelCheck();
  if (P.hp <= 0) playerDied(src && src.name ? src.name : 'um golpe');
}

function playerDied(cause) {
  P.hp = 0; pl.state = 'dead'; pl.st = 2.5; P.deaths++;
  shatter(pl.x, pl.y, '#8fd8ff', 50); G.shake = 12;
  if (P.hardcore) {
    const mon = store.get(MONUMENT_KEY) || [];
    mon.push({ name: P.name, level: P.level, floor: S.floor, cause, date: new Date().toLocaleDateString('pt-BR') });
    store.set(MONUMENT_KEY, mon); store.del(SAVE_KEY);
    setTimeout(() => UI.gameOver(cause), 2200);
  } else {
    setTimeout(() => {
      const lost = Math.round(P.money * 0.1); P.money -= lost;
      for (const it of [weapon(), armor()]) if (it) it.dur = Math.max(0, Math.round(it.dur - it.maxDur * 0.25));
      P.hp = Math.round(maxHp() * 0.5); pl.poison = 0;
      changeScene('town', S.floor, 'inn');
      setTimeout(() => UI.dialog([['Arbítrio', `Seu avatar se desfez em polígonos (${cause}). Você foi reconstruído na estalagem. Custo: ${fmt(lost)} Ducados e desgaste do equipamento.`]]), 600);
    }, 2200);
  }
}

// ---------- Jogador: atualização ----------
function aimAngle() {
  if (pl.lock && !pl.lock.dead && pl.lock.hp > 0 && dist(pl, pl.lock) < 420) return angTo(pl, pl.lock);
  pl.lock = null;
  const base = pl.moving ? pl.facing : (G.camYaw != null ? G.camYaw : pl.facing);
  let best = null, bs = 1e9;
  for (const t of playerTargets()) {
    const dd = dist(pl, t), a = angTo(pl, t), da = Math.abs(angDiff(base, a));
    if (dd > 170 + t.r || da > 1.15) continue;
    const sc = dd + da * 90; if (sc < bs) { bs = sc; best = a; }
  }
  return best != null ? best : base;
}
function moveEnt(e, dx, dy) {
  const m = S.map, r = e.r * 0.8;
  const free = (x, y) => !(blockedAt(m, x - r, y - r) || blockedAt(m, x + r, y - r) || blockedAt(m, x - r, y + r) || blockedAt(m, x + r, y + r));
  if (free(e.x + dx, e.y)) e.x += dx;
  if (free(e.x, e.y + dy)) e.y += dy;
}
const ART_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

function updatePlayer(dt) {
  const d = derived();
  pl.inv = Math.max(0, pl.inv - dt); pl.hitFlash = Math.max(0, pl.hitFlash - dt);
  pl.atkCd -= dt; pl.rollCd -= dt; pl.switchCd -= dt; pl.throwCd -= dt; pl.combatT += dt;
  for (const k in pl.cds) pl.cds[k] = Math.max(0, pl.cds[k] - dt);
  const mh = maxHp();
  if (P.hp > mh) P.hp = mh;
  // regeneração
  if (pl.state !== 'dead') {
    let reg = 0;
    if (pl.heal) { reg += pl.heal.rate; pl.heal.t -= dt; if (pl.heal.t <= 0) pl.heal = null; }
    if (S.kind === 'town' && !S.duel) reg += mh * 0.06;
    if (slotted('regen') && pl.combatT < 6 && P.hp < mh) { reg += mh * (0.004 + prof('regen') / 1000 * 0.012); gainProf('regen', dt * 0.6); }
    if (slotted('meditacao') && pl.combatT > 6 && P.hp < mh) { reg += mh * (0.01 + prof('meditacao') / 1000 * 0.03); gainProf('meditacao', dt * 0.4); }
    if (P.buff && P.buff.until > P.playTime && P.buff.regen) reg += P.buff.regen;
    if (pl.poison > 0) { pl.poison -= dt; reg -= mh * 0.02; }
    P.hp = clamp(P.hp + reg * dt, 0, mh);
    if (P.hp <= 0 && pl.poison > 0) { pl.poison = 0; playerDied('veneno'); }
  }
  // movimento
  let fw = 0, rt = 0;
  if (Input.actDown('up')) fw += 1; if (Input.actDown('down')) fw -= 1;
  if (Input.actDown('left')) rt -= 1; if (Input.actDown('right')) rt += 1;
  fw += Input.move.y; rt += Input.move.x;
  const yaw = G.camYaw != null ? G.camYaw : -Math.PI / 2;
  let mx = Math.cos(yaw) * fw - Math.sin(yaw) * rt, my = Math.sin(yaw) * fw + Math.cos(yaw) * rt;
  const ml = Math.hypot(mx, my); if (ml) { mx /= ml; my /= ml; }
  pl.moving = ml > 0;
  const move = (f) => { if (ml) { moveEnt(pl, mx * d.spd * f * dt, my * d.spd * f * dt); pl.walk += dt * f; if (pl.state !== 'pre') pl.facing = Math.atan2(my, mx); if (slotted('corrida')) gainProf('corrida', dt * 0.25 * f); } };
  if (Input.act('lock')) { if (pl.lock) pl.lock = null; else { let best = null, bd = 380; for (const e of playerTargets()) { const dd = dist(pl, e); if (dd < bd) { bd = dd; best = e; } } pl.lock = best; } }

  switch (pl.state) {
    case 'dead': pl.st -= dt; return;
    case 'stun': pl.st -= dt; if (pl.st <= 0) pl.state = 'idle'; return;
    case 'idle': {
      move(1);
      if (Input.act('attack') && pl.atkCd <= 0) { pl.state = 'attack'; pl.st = 0; pl.atkDur = 0.34 / d.atkSpd; pl.atkDone = false; pl.facing = aimAngle(); Audio2.sfx('swing'); break; }
      const arts = availableArts();
      for (let i = 0; i < arts.length; i++) {
        if (Input.act('art' + (i + 1))) {
          const a = arts[i];
          if ((pl.cds[a.id] || 0) > 0) { ftext(pl.x, pl.y - 30, 'Em recarga', '#aab'); break; }
          if (S.kind === 'town' && !(S.duel && S.duel.active)) { msg('Zona Segura: golpes não causam dano aqui.', '#aab'); }
          pl.state = 'pre'; pl.preArt = a; pl.preKey = 'art' + (i + 1); pl.preT = 0; Audio2.sfx('charge'); break;
        }
      }
      if (pl.state !== 'idle') break;
      if (Input.act('roll') && pl.rollCd <= 0) { pl.state = 'roll'; pl.st = 0; pl.rollDir = ml ? Math.atan2(my, mx) : pl.facing; pl.inv = 0.26; Audio2.sfx('roll'); break; }
      if (Input.act('parry')) { pl.state = 'parry'; pl.parryT = 0; pl.facing = aimAngle(); break; }
      if (Input.act('knife')) throwKnife();
      if (Input.act('potion')) useItem('pocao');
      if (Input.act('crystal')) useItem('cristal');
      if (Input.act('teleport')) useItem('teleporte');
      if (Input.act('switch')) doSwitch();
      if (Input.act('interact')) interact();
      break;
    }
    case 'attack': {
      move(0.4); pl.st += dt;
      if (!pl.atkDone && pl.st >= pl.atkDur * 0.45) {
        pl.atkDone = true; const ang = aimAngle(); pl.facing = ang;
        slashFx(pl.x, pl.y, ang, 100, d.reach, 'rgba(255,255,255,.8)');
        for (const t of playerTargets()) if (inSector(pl.x, pl.y, ang, 100, d.reach, t)) playerHit(t, 0.6, {});
      }
      if (pl.st >= pl.atkDur) { pl.state = 'idle'; pl.atkCd = 0.05; }
      break;
    }
    case 'pre': {
      move(0.3); pl.preT += dt; pl.facing = aimAngle();
      const a = pl.preArt;
      if (Math.random() < 0.6) part(pl.x + Math.cos(pl.facing) * 20 + rand(-6, 6), pl.y + Math.sin(pl.facing) * 20 + rand(-6, 6), 0, -30, a.color, 0.4, 2.5);
      if (!Input.actDown(pl.preKey) && pl.preT < a.pre) { pl.state = 'idle'; ftext(pl.x, pl.y - 30, 'Postura desfeita', '#aab', 12); break; }
      if (pl.preT >= a.pre) startArt(a);
      break;
    }
    case 'art': updateArt(dt); break;
    case 'post': {
      pl.st -= dt;
      if (Input.act('switch')) doSwitch();
      if (pl.st <= 0) pl.state = 'idle';
      break;
    }
    case 'roll': {
      pl.st += dt; const rs = 330 * (1 + AGI() * 0.003);
      moveEnt(pl, Math.cos(pl.rollDir) * rs * dt, Math.sin(pl.rollDir) * rs * dt);
      if (pl.st >= 0.3) { pl.state = 'idle'; pl.rollCd = 0.55 / (1 + AGI() * 0.004); }
      break;
    }
    case 'parry': { pl.parryT += dt; if (pl.parryT >= 0.38) { pl.state = 'idle'; pl.atkCd = 0.12; } break; }
  }
}
function startArt(a) {
  pl.state = 'art'; pl.art = a; pl.artT = 0; pl.artDir = aimAngle(); pl.facing = pl.artDir; pl.artIdx = 0; pl.artHitSets = a.hits.map(() => new Set());
  G.callout = { text: a.name, color: a.color, t: 1.3 };
  Audio2.sfx('art');
}
function updateArt(dt) {
  const a = pl.art, d = derived();
  pl.artT += dt;
  while (pl.artIdx < a.hits.length && a.hits[pl.artIdx].t <= pl.artT) {
    const hdef = a.hits[pl.artIdx];
    if (pl.lock && !pl.lock.dead) pl.artDir = angTo(pl, pl.lock);
    const ang = pl.artDir + hdef.off * Math.PI / 180;
    if (hdef.dash) {
      const steps = 10;
      for (let i = 0; i < steps; i++) { moveEnt(pl, Math.cos(pl.artDir) * hdef.dash / steps, Math.sin(pl.artDir) * hdef.dash / steps); if (i % 2 === 0) part(pl.x, pl.y, rand(-20, 20), rand(-20, 20), a.color, 0.35, 3); }
    }
    pl.facing = ang;
    const range = d.reach * hdef.r;
    slashFx(pl.x, pl.y, ang, hdef.arc, range, a.color);
    for (const t of playerTargets()) if (inSector(pl.x, pl.y, ang, hdef.arc, range, t)) playerHit(t, hdef.m, { art: a, crit: hdef.crit, stun: hdef.stun, color: a.color });
    Audio2.sfx('swing');
    pl.artIdx++;
  }
  const last = a.hits[a.hits.length - 1].t;
  if (pl.artT >= last + 0.08) {
    pl.cds[a.id] = a.cd * d.cdMult;
    pl.state = 'post'; pl.st = a.post * (slotted('reflexo') ? 0.5 : 1); pl.art = null;
  }
}
function throwKnife() {
  if (!slotted('arremesso')) { msg('Arremessar facas requer a skill Arremesso de Lâmina.', '#f99'); return; }
  if (pl.throwCd > 0) return;
  if (!takeItem('faca')) { msg('Sem Facas de Arremesso.', '#f99'); return; }
  const a = aimAngle(); pl.throwCd = 0.45;
  S.projectiles.push({ x: pl.x, y: pl.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, r: 5, life: 0.9, owner: 'player', dmg: 8 + P.level * 3 + prof('arremesso') / 15, color: '#e0e8f0', knife: true });
  Audio2.sfx('swing');
}
function doSwitch() {
  if (S.kind !== 'arena' || !S.boss) { msg('Switch exige um parceiro de grupo numa luta de chefe.', '#aab'); return; }
  const tank = S.allies.find((a) => a.role === 'tank' && !a.down);
  if (!tank) { msg('Bóris está fora de combate: sem Switch!', '#f99'); return; }
  if (pl.switchCd > 0) { ftext(pl.x, pl.y - 30, 'Switch em recarga', '#aab'); return; }
  pl.switchCd = slotted('reflexo') ? 5 : 10;
  if (pl.state === 'post') pl.state = 'idle';
  pl.inv = 0.6;
  S.boss.memory = {}; S.boss.forceTarget = tank; S.boss.forceT = 6; S.boss.adapted = null;
  const a = angTo(pl, S.boss); tank.x = pl.x + Math.cos(a) * 40; tank.y = pl.y + Math.sin(a) * 40;
  moveEnt(pl, -Math.cos(a) * 40, -Math.sin(a) * 40);
  ftext(pl.x, pl.y - 40, 'SWITCH!', '#7ff', 22); Audio2.sfx('switch');
  for (let i = 0; i < 20; i++) part(tank.x, tank.y, rand(-100, 100), rand(-100, 100), '#7ff', 0.5, 3);
}

// ---------- Interação ----------
function nearestInteract() {
  let best = null, bd = 56;
  const consider = (o, type, dd) => { if (dd < bd) { bd = dd; best = { o, type }; } };
  for (const n of S.map.npcs) consider(n, 'npc', dist(pl, n));
  for (const f of S.map.feats) {
    if (f.type === 'node' && f.cd <= 0) consider(f, 'node', dist(pl, f));
    if (f.type === 'chest' && !f.open && (!f.hidden || f.revealed)) consider(f, 'chest', dist(pl, f));
    if (f.type === 'gate') consider(f, 'gate', dist(pl, f) - 12);
    if (f.type === 'bossdoor') consider(f, 'bossdoor', dist(pl, f) - 10);
  }
  return best;
}
function interact() {
  const it = nearestInteract(); if (!it) return;
  Audio2.sfx('ui');
  if (it.type === 'npc') UI.npc(it.o);
  else if (it.type === 'gate') UI.gate();
  else if (it.type === 'bossdoor') UI.strategy();
  else if (it.type === 'node') gather(it.o);
  else if (it.type === 'chest') openChest(it.o);
}
function gather(n) {
  const f = S.floor, bonus = slotted('coleta') ? (Math.random() < 0.4 + prof('coleta') / 1500 ? 1 : 0) + (prof('coleta') > 500 ? 1 : 0) : 0;
  const k = n.kind === 'ore' ? (Math.random() < 0.12 ? 'spec_' + f : 'ore_' + f) : 'erva';
  const c = 1 + randi(0, 1) + bonus; addItem(k, c); n.cd = 90;
  gainProf('coleta', 4); ftext(n.x, n.y - 20, `+${c} ${ITEMS[k].name}`, '#bfe', 13); Audio2.sfx('coin');
}
function openChest(c) {
  if (c.locked) {
    if (!slotted('destrancar')) { msg('Baú trancado. Requer a skill Destrancar.', '#f99'); return; }
    gainProf('destrancar', 4);
    if (Math.random() > 0.4 + prof('destrancar') / 1200) { ftext(c.x, c.y - 20, 'A fechadura resistiu', '#fa8', 13); Audio2.sfx('fail'); return; }
  }
  c.open = true; questEvent('chest');
  const f = S.floor, lines = [];
  const money = randi(40, 120) * f; P.money += money; lines.push(`+${money} Ducados`);
  const loot = pick([['pocao', 2], ['cristal', 1], ['faca', 8], ['ore_' + f, 3], ['spec_' + f, 1], ['antidoto', 1], ['amolar', 1], ['teleporte', 1]]);
  addItem(loot[0], loot[1]); lines.push(`+${loot[1]} ${ITEMS[loot[0]].name}`);
  const r = Math.random();
  if (r < 0.05 + (c.locked ? 0.04 : 0)) { const w = makeWeapon(pick(Object.keys(WEAPON_TYPES)), f, 'amaldicoada', 'Lâmina Amaldiçoada T' + f); addGear(w); lines.push('★ ' + w.name + ' (' + WEAPON_TYPES[w.type].item + ')'); }
  else if (r < 0.18) { const w = makeWeapon(pick(Object.keys(WEAPON_TYPES)), f, 'forjada'); addGear(w); lines.push('+ ' + w.name); }
  Audio2.sfx('coin'); result(lines);
  for (let i = 0; i < 16; i++) part(c.x, c.y, rand(-60, 60), rand(-140, -40), '#ffd84a', 0.8, 3);
}

// ---------- Inimigos ----------
function noticeRadius() { let r = 170; if (slotted('ocultacao')) r *= 0.72 - prof('ocultacao') / 4000; return r; }
function addTele(o) { const t = Object.assign({ t: 0, parryable: true, color: o.parryable === false ? 'rgba(180,80,255,' : 'rgba(255,60,50,' }, o); if (o.judge) t.color = 'rgba(255,210,60,'; S.tele.push(t); return t; }

function updateEnemies(dt) {
  const nr = noticeRadius();
  for (const e of S.enemies) {
    if (e.dead) continue;
    e.hitFlash = Math.max(0, e.hitFlash - dt); e.cd -= dt;
    if (e.kind === 'duelist' && !(S.duel && S.duel.active)) continue;
    if (e.stun > 0) { e.stun -= dt; e.state = 'idle'; continue; }
    const dp = dist(e, pl), alive = pl.state !== 'dead';
    if (!e.aware && alive && dp < nr && e.arch !== 'fleer') { e.aware = true; ftext(e.x, e.y - e.r - 14, '!', '#ff5a5a', 18); }
    if (!e.aware && slotted('ocultacao') && dp < nr * 2) gainProf('ocultacao', dt * 0.3);
    if (e.aware && (dp > 520 || !alive)) e.aware = false;
    const a = e.a;
    if (e.arch === 'fleer') {
      e.life = (e.life || 60) - dt; if (e.life <= 0) { e.dead = true; announce('Arbítrio: a Lebre Dourada desapareceu.'); continue; }
      if (dp < 220) { const ang = angTo(pl, e) + rand(-0.4, 0.4); moveEnt(e, Math.cos(ang) * e.spd * dt, Math.sin(ang) * e.spd * dt); e.facing = ang; }
      else wander(e, dt);
      continue;
    }
    if (!e.aware) { wander(e, dt); continue; }
    e.facing = e.state === 'wind' || e.state === 'charge' ? e.facing : angTo(e, pl);
    switch (e.state) {
      case 'idle': case 'wander': case 'chase': {
        e.state = 'chase';
        const want = a.ai === 'spitter' ? a.range * 0.9 : a.ai === 'charger' ? a.range * 0.8 : a.range * 0.85;
        if (a.ai !== 'spitter' && dp > want) {
          let ang = angTo(e, pl); if (a.ai === 'flyer') ang += Math.sin(G.t * 3 + e.uid) * 0.8;
          moveEnt(e, Math.cos(ang) * e.spd * dt, Math.sin(ang) * e.spd * dt);
        } else if (e.cd <= 0 && dp < a.range + 20) {
          e.state = 'wind'; e.st = a.wind; e.facing = angTo(e, pl);
          if (a.ai === 'heavy') e.tele = addTele({ shape: 'circle', x: e.x, y: e.y, r: a.range + 10, dur: a.wind, owner: e, parryable: false, dmg: e.atk * 1.2 });
          else if (a.ai === 'charger') e.tele = addTele({ shape: 'line', x: e.x, y: e.y, ang: e.facing, len: a.range + 40, w: e.r * 2, dur: a.wind, owner: e, visualOnly: true });
          else if (a.ai === 'spitter') e.tele = null;
          else if (a.ai === 'bandit' && Math.random() < 0.35) { e.art = true; e.glow = pick(['#ff4b3a', '#4fd1ff', '#ffd84a']); e.tele = addTele({ shape: 'arc', x: e.x, y: e.y, ang: e.facing, arc: 110, r: a.range + 26, dur: a.wind + 0.25, owner: e, dmg: e.atk * 1.8, follow: true }); e.st += 0.25; }
          else e.tele = addTele({ shape: 'arc', x: e.x, y: e.y, ang: e.facing, arc: 90, r: a.range + 10, dur: a.wind, owner: e, dmg: e.atk, poison: a.poison, follow: true });
        }
        break;
      }
      case 'wind': {
        e.st -= dt;
        if (e.st <= 0) {
          e.glow = null;
          if (a.ai === 'charger') { e.state = 'charge'; e.st = 0.45; e.hitDone = false; }
          else if (a.ai === 'spitter') { const ang = angTo(e, pl); S.projectiles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 230, vy: Math.sin(ang) * 230, r: 6, life: 1.6, owner: 'enemy', src: e, dmg: e.atk, color: '#9fe060' }); e.state = 'chase'; e.cd = a.cd; }
          else { e.state = 'chase'; e.cd = a.cd * rand(0.8, 1.2); }
        }
        break;
      }
      case 'charge': {
        e.st -= dt; moveEnt(e, Math.cos(e.facing) * 400 * dt, Math.sin(e.facing) * 400 * dt);
        if (!e.hitDone && dist(e, pl) < e.r + pl.r + 4) { e.hitDone = true; hurtPlayer(e.atk * 1.3, e, { parryable: true }); }
        if (e.st <= 0) { e.state = 'chase'; e.cd = a.cd; }
        break;
      }
    }
  }
  // separação simples
  const arr = S.enemies;
  for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
    const A = arr[i], B = arr[j]; const dx = B.x - A.x, dy = B.y - A.y, dd = Math.hypot(dx, dy), m = A.r + B.r;
    if (dd > 0 && dd < m) { const p = (m - dd) / 2; moveEnt(A, -dx / dd * p, -dy / dd * p); moveEnt(B, dx / dd * p, dy / dd * p); }
  }
  S.enemies = S.enemies.filter((e) => !e.dead);
}
function wander(e, dt) {
  e.st -= dt;
  if (e.st <= 0) { e.st = rand(1.5, 4); e.wdir = Math.random() < 0.4 ? null : rand(0, Math.PI * 2); if (dist(e, e.home) > 150) e.wdir = angTo(e, e.home); }
  if (e.wdir != null && e.a.spd) { moveEnt(e, Math.cos(e.wdir) * e.spd * 0.35 * dt, Math.sin(e.wdir) * e.spd * 0.35 * dt); e.facing = e.wdir; }
}

// ---------- Telegrafias e projéteis ----------
function inTele(tl, t) {
  if (tl.shape === 'circle') return Math.hypot(t.x - tl.x, t.y - tl.y) < tl.r + t.r * 0.6;
  if (tl.shape === 'arc') return inSector(tl.x, tl.y, tl.ang, tl.arc, tl.r, t);
  if (tl.shape === 'line') { const dx = t.x - tl.x, dy = t.y - tl.y, c = Math.cos(tl.ang), s = Math.sin(tl.ang); const along = dx * c + dy * s, perp = -dx * s + dy * c; return along > -t.r && along < tl.len + t.r && Math.abs(perp) < tl.w / 2 + t.r * 0.6; }
  return false;
}
function updateTele(dt) {
  for (const tl of S.tele) {
    tl.t += dt;
    if (tl.follow && tl.owner && !tl.owner.dead) { tl.x = tl.owner.x; tl.y = tl.owner.y; }
    if (tl.owner && (tl.owner.dead || (tl.owner.stun > 0 && tl.owner.kind === 'enemy'))) { tl.done = true; continue; }
    if (tl.t >= tl.dur && !tl.done) {
      tl.done = true;
      if (tl.onFire) tl.onFire(tl);
      if (tl.visualOnly) continue;
      if (inTele(tl, pl)) hurtPlayer(tl.dmg, tl, { parryable: tl.parryable, poison: tl.poison, judge: tl.judge });
      for (const al of S.allies) if (!al.down && inTele(tl, al)) hurtAlly(al, tl.dmg);
      if (tl.color.startsWith('rgba(180')) G.shake = Math.max(G.shake, 7);
      if (tl.shape === 'circle') for (let i = 0; i < 18; i++) { const an = rand(0, 6.28); part(tl.x + Math.cos(an) * tl.r * 0.8, tl.y + Math.sin(an) * tl.r * 0.8, 0, -40, '#d8b0ff', 0.5, 3); }
    }
  }
  S.tele = S.tele.filter((t) => !t.done);
}
function updateProjectiles(dt) {
  for (const p of S.projectiles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (blockedAt(S.map, p.x, p.y) && S.kind !== 'arena') p.life = 0;
    if (S.kind === 'arena' && dist(p, S.map.center) > S.map.radius + 30) p.life = 0;
    if (p.owner === 'player') {
      for (const t of playerTargets()) if (Math.hypot(t.x - p.x, t.y - p.y) < t.r + p.r) {
        p.life = 0; t.hp -= 0; // dano dedicado
        const before = slotted('arremesso'); gainProf('arremesso', before ? 3 : 0);
        let dmg = p.dmg * (t.weak === 'perfuracao' ? 1.3 : 1); dmg = Math.max(1, dmg * 100 / (100 + (t.def || 0)));
        if (t.kind === 'boss') t.threat.player = (t.threat.player || 0) + dmg;
        t.aware = true; t.hitFlash = 0.1; damageTarget(t, dmg, 'player'); ftext(t.x, t.y - t.r, fmt(dmg), '#dde', 13); Audio2.sfx('hit');
        break;
      }
    } else {
      if (Math.hypot(pl.x - p.x, pl.y - p.y) < pl.r + p.r) { p.life = 0; hurtPlayer(p.dmg, p, { parryable: true }); continue; }
      for (const al of S.allies) if (!al.down && Math.hypot(al.x - p.x, al.y - p.y) < al.r + p.r) { p.life = 0; hurtAlly(al, p.dmg); }
    }
  }
  S.projectiles = S.projectiles.filter((p) => p.life > 0);
}

// ---------- Chefe ----------
function setupBoss() {
  const f = S.floor, B = BOSSES[FLOORS[f].boss];
  const tries = (P.bossTries[f] = (P.bossTries[f] || 0) + 1);
  const total = Math.round(B.hpBase * Math.pow(1.5, f - 1));
  const phases = B.phases.map((ph) => Object.assign({}, ph, { moves: ph.moves.slice() }));
  if (tries > 1) { // Arbítrio reequilibra o padrão
    const pool = ['swipe', 'slam', 'charge', 'leap', 'volley', 'nova', 'combo', 'roots'];
    const ph = pick(phases.slice(0, -1)); ph.moves[randi(0, ph.moves.length - 1)] = pick(pool);
    setTimeout(() => announce('Arbítrio: o padrão deste chefe foi reequilibrado.'), 1200);
  }
  const bs = S.map.bossStart;
  S.boss = {
    kind: 'boss', uid: UID++, info: B, name: B.name, x: bs.x, y: bs.y, r: B.r, color: B.color, shape: B.shape, weak: B.weak, resist: B.resist,
    hp: total, maxHp: total, bars: B.bars, perBar: total / B.bars, def: f * 4, atk: 24 * Math.pow(1.27, f - 1),
    phase: 0, queue: [], state: 'intro', st: 2.2, facing: Math.PI / 2, memory: {}, threat: {}, hitFlash: 0, opening: 0, stagger: 0, forceT: 0, barrier: false, barrierCd: 0, aware: true, phases,
  };
  const adps = 12 * Math.pow(1.42, f - 1);
  const ahp = maxHp() * 1.1;
  S.allies = [
    { kind: 'ally', id: 'boris', name: 'Bóris', role: 'tank', x: bs.x - 60, y: S.map.start.y - 40, r: 13, color: '#a07a4a', weapon: 'machado', hp: ahp * 1.6, maxHp: ahp * 1.6, dmg: adps * 0.7, atkT: 1, artT: 5, facing: -1.57, down: 0 },
    { kind: 'ally', id: 'iara', name: 'Iara', role: 'dps', x: bs.x + 60, y: S.map.start.y - 40, r: 12, color: '#f0f0ff', weapon: 'florete', hp: ahp, maxHp: ahp, dmg: adps, atkT: 0.5, artT: 3, facing: -1.57, down: 0 },
  ];
  S.sealed = !!FLOORS[f].sealed;
  if (!S.sealed) S.map.exits = [{ x: S.map.start.x - 40, y: S.map.start.y + 80, w: 80, h: 40, to: 'dungeon', label: 'Recuar' }];
  Audio2.sfx('boss');
  if (S.sealed) setTimeout(() => announce('As portas da sala do trono se selaram. Não há retirada.'), 2400);
}
function bossTargets() { return [pl].concat(S.allies.filter((a) => !a.down)).filter((t) => t !== pl || pl.state !== 'dead'); }
function chooseBossTarget(b) {
  if (b.forceT > 0 && b.forceTarget && !b.forceTarget.down) return b.forceTarget;
  const opts = []; if (pl.state !== 'dead') opts.push([pl, 0.55]);
  for (const a of S.allies) if (!a.down) opts.push([a, a.role === 'tank' ? 0.3 : 0.15]);
  let sum = opts.reduce((s, o) => s + o[1], 0), r = Math.random() * sum;
  for (const o of opts) { r -= o[1]; if (r <= 0) return o[0]; }
  return opts.length ? opts[0][0] : pl;
}
function updateBoss(dt) {
  const b = S.boss; if (!b || b.hp <= 0) return;
  b.hitFlash = Math.max(0, b.hitFlash - dt); b.opening = Math.max(0, b.opening - dt); b.forceT -= dt;
  if (b.adapted) { b.adapted.t -= dt; if (b.adapted.t <= 0) b.adapted = null; }
  b.memDecay = (b.memDecay || 0) + dt; if (b.memDecay > 10) { b.memDecay = 0; for (const k in b.memory) b.memory[k] = Math.max(0, b.memory[k] - 1); }
  // fases por barra
  const barsLeft = Math.ceil(b.hp / b.perBar), phase = clamp(b.bars - barsLeft, 0, b.phases.length - 1);
  if (phase !== b.phase) {
    b.phase = phase; b.queue = []; const ph = b.phases[phase];
    if (ph.shout) { announce(ph.shout); b.state = 'roar'; b.st = 1.4; G.shake = 10; Audio2.sfx('boss'); }
    if (ph.barrier) { b.barrier = true; }
    if (phase >= 1 && Math.random() < 0.6) doBossMove(b, 'summon');
  }
  const ph = b.phases[b.phase], spd = ph.spd;
  if (b.barrierCd > 0) { b.barrierCd -= dt; if (b.barrierCd <= 0 && ph.barrier) { b.barrier = true; announce('O Soberano reergue a Barreira!'); } }
  if (b.stagger > 0) { b.stagger -= dt; return; }
  if (b.dash) { b.dash.t -= dt; b.x += b.dash.vx * dt; b.y += b.dash.vy * dt; const c = S.map.center, dd = dist(b, c); if (dd > S.map.radius - b.r) { const a = angTo(c, b); b.x = c.x + Math.cos(a) * (S.map.radius - b.r); b.y = c.y + Math.sin(a) * (S.map.radius - b.r); } if (b.dash.t <= 0) b.dash = null; return; }
  b.st -= dt;
  switch (b.state) {
    case 'intro': case 'roar': if (b.st <= 0) { b.state = 'move'; b.st = 0; } break;
    case 'recover': if (b.st <= 0) b.state = 'move'; break;
    case 'busy': if (b.st <= 0) { b.state = 'recover'; b.st = 0.8 / spd; b.air = false; } break;
    case 'move': {
      if (!b.queue.length) b.queue = shuffle(ph.moves.slice());
      const mv = b.queue[0];
      b.target = chooseBossTarget(b);
      const tgt = b.target; if (!tgt) break;
      const range = { swipe: b.r + 55, combo: b.r + 55, slam: b.r + 70, judge: b.r + 60 }[mv] || 9999;
      if (!b.info.stationary && dist(b, tgt) > range) { const a = angTo(b, tgt); b.facing = a; const sp = 95 * spd; b.x += Math.cos(a) * sp * dt; b.y += Math.sin(a) * sp * dt; b.walkT = (b.walkT || 0) + dt; if (b.walkT < 3.5) break; }
      b.walkT = 0; b.queue.shift(); doBossMove(b, mv);
      break;
    }
  }
}
function doBossMove(b, mv) {
  const ph = b.phases[b.phase], spd = ph.spd, tgt = b.target || pl, A = b.atk;
  const face = angTo(b, tgt); b.facing = face;
  b.state = 'busy';
  switch (mv) {
    case 'swipe': addTele({ shape: 'arc', x: b.x, y: b.y, ang: face, arc: 130, r: b.r + 75, dur: 0.75 / spd, owner: b, dmg: A, follow: true }); b.st = 0.85 / spd; break;
    case 'combo': for (let i = 0; i < 3; i++) addTele({ shape: 'arc', x: b.x, y: b.y, ang: face + (i - 1) * 0.5, arc: 110, r: b.r + 70, dur: (0.55 + i * 0.4) / spd, owner: b, dmg: A * 0.7, follow: true }); b.st = 1.9 / spd; break;
    case 'judge': addTele({ shape: 'arc', x: b.x, y: b.y, ang: face, arc: 120, r: b.r + 80, dur: 1.05 / spd, owner: b, dmg: A * 1.6, follow: true, judge: true }); b.st = 1.2 / spd; break;
    case 'slam': addTele({ shape: 'circle', x: b.x, y: b.y, r: b.r + 95, dur: 1.05 / spd, owner: b, parryable: false, dmg: A * 1.4, follow: true }); b.st = 1.2 / spd; break;
    case 'charge': {
      const len = 380;
      addTele({ shape: 'line', x: b.x, y: b.y, ang: face, len, w: b.r * 2.2, dur: 0.85 / spd, owner: b, parryable: false, dmg: A * 1.3, onFire: () => { b.dash = { vx: Math.cos(face) * len / 0.3, vy: Math.sin(face) * len / 0.3, t: 0.3 }; } });
      b.st = 1.25 / spd; break;
    }
    case 'leap': {
      const tx = tgt.x, ty = tgt.y;
      addTele({ shape: 'circle', x: tx, y: ty, r: 85, dur: 1.15 / spd, owner: b, parryable: false, dmg: A * 1.5, onFire: () => { b.x = tx; b.y = ty; b.air = false; G.shake = 12; } });
      b.air = true; b.airFrom = { x: b.x, y: b.y }; b.airTo = { x: tx, y: ty }; b.st = 1.3 / spd; break;
    }
    case 'volley': {
      addTele({ shape: 'arc', x: b.x, y: b.y, ang: face, arc: 50, r: 70, dur: 0.6 / spd, owner: b, visualOnly: true, follow: true, onFire: () => { const a0 = angTo(b, tgt); for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.17; S.projectiles.push({ x: b.x, y: b.y, vx: Math.cos(a) * 270, vy: Math.sin(a) * 270, r: 8, life: 2.4, owner: 'enemy', src: b, dmg: A * 0.6, color: b.color }); } } });
      b.st = 0.9 / spd; break;
    }
    case 'nova': {
      addTele({ shape: 'circle', x: b.x, y: b.y, r: b.r + 20, dur: 0.85 / spd, owner: b, visualOnly: true, follow: true, onFire: () => { const off = rand(0, 1); for (let i = 0; i < 16; i++) { const a = off + i * Math.PI / 8; S.projectiles.push({ x: b.x, y: b.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, r: 7, life: 2.6, owner: 'enemy', src: b, dmg: A * 0.5, color: shade(b.color, 40) }); } } });
      b.st = 1.0 / spd; break;
    }
    case 'roots': {
      const spots = [pl].concat(S.allies.filter((a) => !a.down)).map((t) => ({ x: t.x, y: t.y }));
      for (let i = 0; i < 3; i++) { const a = rand(0, 6.28), rr = rand(0, S.map.radius * 0.8); spots.push({ x: S.map.center.x + Math.cos(a) * rr, y: S.map.center.y + Math.sin(a) * rr }); }
      for (const s of spots) addTele({ shape: 'circle', x: s.x, y: s.y, r: 52, dur: 1.05 / spd, owner: b, parryable: false, dmg: A });
      b.st = 1.15 / spd; break;
    }
    case 'summon': {
      const alive = S.enemies.length; if (alive >= 4) { b.st = 0.2; break; }
      const n = Math.min(3, 4 - alive);
      for (let i = 0; i < n; i++) { const a = rand(0, 6.28); const e = makeEnemy(b.info.adds, FLOORS[S.floor].lvl + 1, b.x + Math.cos(a) * 90, b.y + Math.sin(a) * 90); e.aware = true; e.xp = Math.round(e.xp * 0.5); S.enemies.push(e); for (let k = 0; k < 10; k++) part(e.x, e.y, rand(-60, 60), rand(-60, 60), '#f66', 0.5, 3); }
      announce(b.name + ' chamou reforços!'); b.st = 0.9 / spd; break;
    }
  }
}
function hurtAlly(al, dmg) {
  dmg = dmg * 0.75 * rand(0.9, 1.1); al.hp -= dmg; ftext(al.x, al.y - 20, '-' + fmt(dmg), '#f99', 12);
  if (al.hp <= 0) { al.hp = 0; al.down = 14; msg(`${al.name} caiu de joelhos e saiu da linha de frente!`, '#fc8'); }
}
function updateAllies(dt) {
  const b = S.boss; if (!b) return;
  for (const al of S.allies) {
    if (al.down > 0) { al.down -= dt; if (al.down <= 0) { al.down = 0; al.hp = al.maxHp * 0.4; msg(`${al.name} bebeu uma poção e voltou à luta!`, '#9fe'); } continue; }
    if (b.hp <= 0) continue;
    // fugir de telegrafias
    let danger = null; for (const tl of S.tele) if (!tl.visualOnly && tl.dur - tl.t < 0.55 && inTele(tl, al)) { if (tl.dodgeRoll === undefined) tl.dodgeRoll = {}; if (tl.dodgeRoll[al.id] === undefined) tl.dodgeRoll[al.id] = Math.random() < (al.role === 'tank' ? 0.55 : 0.75); if (tl.dodgeRoll[al.id]) danger = tl; }
    if (danger) { const a = danger.shape === 'circle' ? angTo(danger, al) : danger.ang + Math.PI / 2 * (al.id === 'iara' ? 1 : -1); moveEnt(al, Math.cos(a) * 260 * dt, Math.sin(a) * 260 * dt); continue; }
    if (al.hp < al.maxHp * 0.3 && !al.retreat) { al.retreat = 5; msg(`${al.name}: "Preciso recuar um instante!"`, '#fc8'); }
    if (al.retreat > 0) { al.retreat -= dt; al.hp = Math.min(al.maxHp, al.hp + al.maxHp * 0.08 * dt); const a = angTo(b, al); moveEnt(al, Math.cos(a) * 120 * dt, Math.sin(a) * 120 * dt); if (al.retreat <= 0) al.retreat = 0; continue; }
    const side = al.role === 'tank' ? 0 : (al.id === 'iara' ? 1.3 : -1.3);
    const baseA = angTo(b, pl) + side;
    const want = { x: b.x + Math.cos(baseA) * (b.r + 34), y: b.y + Math.sin(baseA) * (b.r + 34) };
    if (b.air) { /* espera */ } else if (dist(al, want) > 10) { const a = angTo(al, want); moveEnt(al, Math.cos(a) * 140 * dt, Math.sin(a) * 140 * dt); }
    al.facing = angTo(al, b);
    al.atkT -= dt; al.artT -= dt; al.swing = Math.max(0, (al.swing || 0) - dt * 6);
    if (dist(al, b) < b.r + 60 && !b.air) {
      if (al.atkT <= 0) { al.atkT = al.role === 'tank' ? 1.3 : 0.9; dealAllyDmg(al, al.dmg * (al.role === 'tank' ? 1.2 : 0.85)); al.swing = 1; }
      if (al.artT <= 0) { al.artT = rand(6, 9); al.glow = al.role === 'tank' ? '#ffae42' : '#9ff3ff'; setTimeout(() => { al.glow = null; }, 500); for (let i = 0; i < 3; i++) setTimeout(() => { if (S && S.boss && S.boss.hp > 0) dealAllyDmg(al, al.dmg * 1.4); }, 150 + i * 120); }
    }
  }
}
function dealAllyDmg(al, dmg) {
  const b = S.boss; if (!b || b.hp <= 0 || b.air) return;
  if (b.barrier) dmg *= 0.1;
  b.threat[al.id] = (b.threat[al.id] || 0) + dmg;
  slashFx(al.x, al.y, al.facing, 90, 40, al.glow || 'rgba(255,255,255,.6)');
  b.hitFlash = 0.06; b.hp -= dmg;
  ftext(b.x + rand(-20, 20), b.y - b.r, fmt(dmg), '#c8d8ff', 12);
  if (b.hp <= 0) { b.hp = 0; bossDefeated('ally:' + al.name); }
}
function bossDefeated(by) {
  const b = S.boss; if (b.dead) return; b.dead = true; b.hp = 0;
  shatter(b.x, b.y, b.color, 120); G.shake = 20; S.tele = []; S.projectiles = [];
  for (const e of S.enemies) { e.dead = true; shatter(e.x, e.y, e.color, 10); }
  const f = S.floor, B = b.info;
  const xp = Math.round(300 * Math.pow(1.6, f - 1)), money = 500 * f;
  const firstClear = !P.cleared[f];
  P.money += money; gainXp(xp);
  const lines = ['Congratulations!', `+${fmt(xp)} EXP`, `+${fmt(money)} Ducados`, `+3 ${ITEMS['spec_' + f].name}`];
  addItem('spec_' + f, 3); addItem('ore_' + f, 4);
  const drop = makeWeapon(pick(Object.keys(WEAPON_TYPES)), Math.min(10, f + 1), 'forjada'); addGear(drop); lines.push('+ ' + drop.name);
  if (by === 'player') {
    const la = B.lastAttack(); addGear(la); lines.push('★ Último Golpe: ' + la.name);
    setTimeout(() => announce(`Bônus de Último Golpe: ${la.name}!`), 600);
  } else {
    const who = String(by).replace('ally:', '');
    lines.push(`Último Golpe ficou com ${who}`);
  }
  result(lines);
  P.cleared[f] = true;
  if (f < 10) P.maxFloor = Math.max(P.maxFloor, f + 1);
  saveGame(true);
  setTimeout(() => {
    if (B.final) { UI.ending(); return; }
    const after = () => { Audio2.sfx('gate'); banner('Abertura da Cidade', `O portal do Andar ${f + 1} se acendeu`); changeScene('town', f + 1, null); setTimeout(() => { if (!P.flags['arrive' + (f + 1)]) { P.flags['arrive' + (f + 1)] = true; UI.dialog(FLOORS[f + 1].arrive); } }, 900); };
    if (firstClear && FLOORS[f].cleared.length) UI.dialog(FLOORS[f].cleared, after); else after();
  }, 3600);
}

// ---------- Duelo ----------
function startDuel(mode) {
  const f = S.floor, lvl = FLOORS[f].lvl + 2;
  const e = makeEnemy(['Rurik', 'bandit', '#c04a4a', 'human', null, null], lvl, 38.5 * TILE, 21.2 * TILE);
  e.kind = 'duelist'; e.weapon = 'katana'; e.maxHp = e.hp = Math.round(maxHp() * 0.95); e.aware = true; e.orange = false;
  S.map.npcs = S.map.npcs.filter((n) => n.id !== 'duel');
  S.enemies.push(e);
  pl.x = 38.5 * TILE; pl.y = 27.5 * TILE;
  S.duel = { mode, active: false, count: 5, npc: e, startHp: P.hp, firstHit: null };
  announce(`Duelo (${{ first: 'Primeiro Golpe', half: 'Meio HP', total: 'Até o fim' }[mode]}) começa em 5 segundos. A Zona Segura foi suspensa para os dois duelistas.`);
}
function duelCheck() {
  const D = S.duel; if (!D || !D.active) return;
  const e = D.npc; let winner = null;
  if (D.mode === 'first' && D.firstHit) winner = D.firstHit;
  if (D.mode === 'half') { if (e.hp <= e.maxHp / 2) winner = 'player'; else if (P.hp <= maxHp() / 2) winner = 'npc'; }
  if (D.mode === 'total') { if (e.hp <= 1) winner = 'player'; else if (P.hp <= 1) winner = 'npc'; }
  if (winner) endDuel(winner);
}
function endDuel(winner) {
  const D = S.duel; D.active = false;
  const f = S.floor, key = 'duel_' + f + '_' + D.mode;
  let text = winner === 'player' ? 'Vitória!' : 'Derrota.';
  if (winner === 'player') { const r = P.flags[key] ? Math.round(30 * f) : Math.round({ first: 80, half: 150, total: 250 }[D.mode] * f); P.money += r; P.flags[key] = true; text += ` +${r} Ducados`; gainXp(Math.round(xpToNext(P.level) * 0.08)); }
  banner(text, 'Duelo encerrado');
  S.enemies = S.enemies.filter((x) => x !== D.npc);
  P.hp = Math.max(P.hp, D.startHp);
  S.duel = null; S.tele = []; S.projectiles = [];
  S.map.npcs.push({ id: 'duel', name: 'Rurik', role: 'Duelista', color: '#c04a4a', x: 38.5 * TILE, y: 26.6 * TILE, weapon: 'katana' });
}
function updateDuel(dt) {
  const D = S.duel; if (!D) return;
  if (!D.active) { D.count -= dt; if (D.count <= 0) { D.active = true; announce('Duelo!'); } return; }
  // IA do duelista: usa a IA de bandido; ocasionalmente apara golpes do jogador
  const e = D.npc;
  if (pl.state === 'pre' && dist(e, pl) < 90 && !e.parried && Math.random() < 0.02) { e.parried = true; e.stun = 0; ftext(e.x, e.y - 30, 'Rurik se prepara', '#fc8', 12); }
}

// ---------- Eventos do Arbítrio ----------
function updateEvents(dt) {
  if (S.kind !== 'field') return;
  S.eventT -= dt;
  if (S.eventT <= 0) {
    S.eventT = rand(90, 150);
    if (Math.random() < 0.35 && !S.enemies.some((e) => e.arch === 'fleer')) {
      const sp = pick(S.map.spawns); const e = makeEnemy(['Lebre Dourada', 'fleer', '#ffd84a', 'wolf', null, null], FLOORS[S.floor].lvl + 3, sp.x, sp.y); e.r = 9; e.xp = 400; S.enemies.push(e);
      announce('Arbítrio: uma Lebre Dourada surgiu nos campos. Ela foge de quem se aproxima.');
    }
  }
  // respawn
  S.spawnT -= dt;
  const cap = S.kind === 'field' ? 18 : 16;
  if (S.spawnT <= 0) { S.spawnT = 5; if (S.enemies.length < cap) spawnEnemy(false); }
}
function updateDungeon(dt) {
  if (S.kind !== 'dungeon') return;
  S.spawnT -= dt;
  if (S.spawnT <= 0) { S.spawnT = 9; if (S.enemies.length < 16) { const sp = pick(S.map.spawns); if (sp && dist(sp, pl) > 420) spawnEnemyAt(sp, true); } }
  // armadilhas e detecção
  const detR = slotted('deteccao') ? (3 + prof('deteccao') / 150) * TILE : 0;
  for (const f of S.map.feats) {
    if (f.type === 'trap' && f.armed) {
      const dd = dist(f, pl);
      if (!f.revealed && detR && dd < detR) { f.revealed = true; gainProf('deteccao', 6); ftext(f.x, f.y - 10, 'Armadilha!', '#f88', 12); }
      if (dd < 14 && pl.state !== 'roll') { f.armed = false; f.revealed = true; hurtPlayerRaw(Math.round(maxHp() * 0.12), 'uma armadilha'); pl.state = 'stun'; pl.st = 0.5; }
    }
    if (f.type === 'chest' && f.hidden && !f.revealed && detR && dist(f, pl) < detR) { f.revealed = true; gainProf('deteccao', 8); ftext(f.x, f.y - 14, 'Baú escondido!', '#ffd84a', 13); }
  }
  if (slotted('deteccao')) gainProf('deteccao', dt * 0.12);
}
function hurtPlayerRaw(dmg, cause) { if (pl.inv > 0) return; P.hp -= dmg; rumble(0.4, 120); pl.hitFlash = 0.2; ftext(pl.x, pl.y - 26, '-' + dmg, '#ff5a5a', 17); Audio2.sfx('hurt'); G.shake = 8; if (P.hp <= 0) playerDied(cause); }

// ---------- Laço principal ----------
function update(dt) {
  if (!S) return;
  P.playTime += dt;
  if (G.pendingScene) {
    G.fade = Math.min(1, G.fade + dt * 4);
    if (G.fade >= 1) { const [k, f, s] = G.pendingScene; G.pendingScene = null; loadScene(k, f, s); }
    return;
  }
  if (G.fadeDir < 0) { G.fade -= dt * 3; if (G.fade <= 0) { G.fade = 0; G.fadeDir = 0; } }
  updatePlayer(dt);
  updateEnemies(dt);
  updateBoss(dt);
  updateAllies(dt);
  updateTele(dt);
  updateProjectiles(dt);
  updateDuel(dt);
  updateEvents(dt);
  updateDungeon(dt);
  for (const n of S.map.feats) if (n.type === 'node' && n.cd > 0) n.cd -= dt;
  // saídas
  if (pl.state !== 'dead' && !S.duel) for (const ex of S.map.exits || []) {
    if (pl.x > ex.x && pl.x < ex.x + ex.w && pl.y > ex.y && pl.y < ex.y + ex.h) {
      const f = S.floor;
      if (ex.to === 'field') changeScene('field', f, S.kind === 'dungeon' ? 'fromDungeon' : null);
      else if (ex.to === 'town') changeScene('town', f, 'fromField');
      else if (ex.to === 'dungeon') changeScene('dungeon', f, S.kind === 'arena' ? 'fromBoss' : null);
      break;
    }
  }
  // névoa do minimapa
  if (S.map.fog && (S.kind === 'field' || S.kind === 'dungeon')) {
    const fg = S.map.fog.getContext('2d'); const rr = (7 + (slotted('deteccao') ? 3 : 0)) * 2;
    fg.globalCompositeOperation = 'destination-out'; fg.beginPath(); fg.arc(pl.x / TILE * 2, pl.y / TILE * 2, rr, 0, Math.PI * 2); fg.fill(); fg.globalCompositeOperation = 'source-over';
  }
  // efeitos
  for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.h += p.vh * dt; p.vh -= 7 * dt; if (p.h < 0.02) { p.h = 0.02; p.vh *= -0.3; } p.life -= dt; }
  S.parts = S.parts.filter((p) => p.life > 0);
  for (const f of S.fx) f.t -= dt; S.fx = S.fx.filter((f) => f.t > 0);
  for (const t of S.texts) { t.rise += 1.3 * dt; t.t -= dt; } S.texts = S.texts.filter((t) => t.t > 0);
  for (const m of G.msgs) m.t -= dt; G.msgs = G.msgs.filter((m) => m.t > 0);
  for (const a of G.announce) a.t -= dt; G.announce = G.announce.filter((a) => a.t > 0);
  for (const r of G.results) r.t -= dt; G.results = G.results.filter((r) => r.t > 0);
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  G.shake = Math.max(0, G.shake - dt * 30);
  // câmera
  G.cam.x = lerp(G.cam.x, pl.x, Math.min(1, dt * 8)); G.cam.y = lerp(G.cam.y, pl.y, Math.min(1, dt * 8));
  const mw = S.map.w * TILE, mh = S.map.h * TILE;
  G.cam.x = mw < G.vw ? mw / 2 : clamp(G.cam.x, G.vw / 2, mw - G.vw / 2);
  G.cam.y = mh < G.vh ? mh / 2 : clamp(G.cam.y, G.vh / 2, mh - G.vh / 2);
}
