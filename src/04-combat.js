// PROTOTYPE - NOT FOR PRODUCTION
// Combate: entidades, movimento, IA, projéteis, efeitos, habilidades do herói e do lobo.
let S = null;     // estado salvo (campanha)
let G = null;     // cena ativa: {map, ents, proj, fx, parts, txts, cam, mode, ...}
let P = null;     // entidade do herói
const DAMAGE_NUM = [];

function newScene(map, mode, extra) {
  G = Object.assign({ map, mode, ents: [], proj: [], fx: [], parts: [], txts: [], zones: [], cam: { x: 0, y: 0, shake: 0 }, t: 0, hitstop: 0, combatT: 0, ended: false }, extra || {});
  return G;
}
// ---------- criação ----------
function mkEnt(o) {
  return Object.assign({ x: 0, y: 0, vx: 0, vy: 0, r: 5, hp: 10, mhp: 10, team: 'e', face: 0, dir: 0, fx: 1, anim: 0, pose: 'i', atkT: 0, cd: 0, stun: 0, slow: 0, slowT: 0, freeze: 0, burn: 0, poison: 0, root: 0, inv: 0, flash: 0, kbx: 0, kby: 0, dead: false, alert: false, lvl: 1, armor: 0, shield: 0 }, o);
}
function enemyLevel(base) { const d = DIFF[S ? S.diff : 0]; return Math.max(1, Math.round(base)); }
function mkEnemy(kind, x, y, lvl, k, extra) {
  const E = EK[kind], D = DIFF[S ? S.diff : 0], night = G && G.map.kind === 'world' && isNight() ? tune.nightMul : 1;
  const hm = (1 + 0.14 * (lvl - 1)) * tune.enemyHpMul * D.hp * (E.ai === 'boss' ? 1 : night), dm = (1 + 0.1 * (lvl - 1)) * tune.enemyDmgMul * D.dmg * (E.ai === 'boss' ? 1 : Math.sqrt(night));
  const e = mkEnt({ kind, x, y, team: 'e', lvl, ai: E.ai, hp: Math.round(E.hp * hm), mhp: Math.round(E.hp * hm), dmg: E.dmg * dm, spd: E.spd, reach: E.reach, acd: E.cd, xp: Math.round(E.xp * (1 + lvl * 0.15)), r: E.big ? 8 : (E.sp === 'bear' || E.sp === 'drake' ? 8 : 5), look: npcLook(kind, k === undefined ? 0 : k), k: k === undefined ? -1 : k, home: { x, y }, big: E.big });
  e.cd = rand(0.3, 1.2); e.state = 'idle'; e.phase = 1;
  if (E.ai === 'shield' || kind === 'cavaleiro') e.blockFront = 0.75;
  if (extra) Object.assign(e, extra);
  if (e.affix) applyAffix(e);
  return e;
}
function applyAffix(e) {
  const a = e.affix; e.elite = true; e.hp = e.mhp = Math.round(e.mhp * 1.8); e.dmg *= 1.25; e.xp *= 2.5;
  if (a === 'veloz') e.spd *= 1.45, e.acd *= 0.7; if (a === 'blindado') e.armor = 0.4; if (a === 'gigante') { e.hp = e.mhp = Math.round(e.mhp * 1.6); e.r += 2; e.dmg *= 1.2; }
}
function mkAlly(type, x, y, uniqK) {
  const U = type === 'uniq' ? UNIQ[uniqK] : UNITS[type], m = (1 + S.up.quartel * 0.15) * (1 + S.lvl * 0.05);
  return mkEnt({ kind: 'ally', utype: type, x, y, team: 'p', ai: U.range === 'ranged' ? 'aranged' : 'amelee', hp: Math.round(U.hp * m), mhp: Math.round(U.hp * m), dmg: U.dmg * m, spd: U.spd, reach: U.reach, acd: U.cd, r: 5, look: npcLook('ally_' + (type === 'uniq' ? 'u' + uniqK : type), S.kingdom, Object.assign({ tunic: KING[S.kingdom].color, trim: KING[S.kingdom].dark }, U.look, U.look.head === 'iron' || U.look.head === 'great' ? { headc: '#9aa4b0' } : {})), uniq: type === 'uniq' ? uniqK : -1, cd: rand(0, 1) });
}
function wolfStats() { const L = S.lvl, c = 1 + S.up.canil * 0.15 + (S.eq.amuleto && S.eq.amuleto.afx === 'wolf' ? S.eq.amuleto.av / 100 : 0); return { hp: Math.round((110 + L * 20) * c), dmg: (11 + L * 2.8) * c }; }
function mkWolf(x, y) {
  const st = wolfStats();
  return mkEnt({ kind: 'wolf', x, y, team: 'p', ai: 'wolf', hp: S.wolf.hp != null ? Math.min(S.wolf.hp, st.hp) : st.hp, mhp: st.hp, dmg: st.dmg, spd: 92, reach: 15, acd: 0.6, r: 5, armor: 0.15, look: { sp: PET().sp, tint: S.wolf.c || PET().tint }, howlCd: 6, packCd: 20, downT: 0 });
}
// ---------- atributos do herói ----------
function tal(id) { return S.tal[id] || 0; }
function eqAfx(a) { let v = 0; for (const sl of ['arma', 'armadura', 'amuleto']) { const it = S.eq[sl]; if (it && it.afx === a) v += it.av; } return v; }
function pMaxHp() { let h = CLS[S.cls].hp + (S.lvl - 1) * 12 + (S.eq.armadura ? S.eq.armadura.hp : 0) + S.bonusHp; if (S.kingdom === 0) h *= 1.2; h *= 1 + S.up.templo * 0.06 + tal('fe') * 0.08; if (S.rank >= 6) h *= 1.15; return Math.round(h); }
function pAtk() { let a = (CLS[S.cls].dmg + (S.eq.arma ? S.eq.arma.atk : 0)) * (1 + (S.lvl - 1) * 0.07); if (S.kingdom === 2) a *= 1.15; if (P && P.stone > 0) a *= 1.3; if (S.rank >= 6) a *= 1.15; return a; }
function pSpd() { return CLS[S.cls].spd * (S.kingdom === 3 ? 1.12 : 1) * (1 + tal('pes') * 0.05 + eqAfx('spd') / 100) * tune.playerSpeedMul; }
function pCrit() { return (S.kingdom === 5 ? 0.15 : 0) + CLS[S.cls].crit + tal('falcao') * 0.05 + eqAfx('crit') / 100; }
function pArmor() { return Math.min(0.7, (S.kingdom === 6 ? 0.15 : 0) + CLS[S.cls].armor + tal('pele') * 0.06 + eqAfx('arm') / 100); }
function pCdr() { return Math.min(0.5, tal('arcana') * 0.06 + eqAfx('cdr') / 100); }
function potMax() { return Math.max(1, tune.potionMax + S.up.templo + DIFF[S.diff].pot); }
function mkPlayer(x, y) {
  const e = mkEnt({ kind: 'hero', x, y, team: 'p', hp: S.hp != null ? Math.min(S.hp, pMaxHp()) : pMaxHp(), mhp: pMaxHp(), r: 5, look: playerLook(), sta: 100, msta: 100, roll: 0, combo: 0, comboT: 0, scd: [0, 0, 0, 0], pcd: 0, buffDmg: 0, buffT: 0, invis: 0, triple: false, aegis: 0, ashield: 0 });
  return e;
}
function playerLook(o) {
  o = o || { k: S.kingdom, c: S.cls, skin: S.skin, hair: S.hair, hairS: S.hairS, rank: S.rank, it: S.eq.arma, fem: S.fem, scarf: S.scarf, ninja: S.ninja, outfit: S.outfit };
  const K = KING[o.k], C = CLS[o.c], it = o.it, r = o.rank || 0;
  const L = { hero: 1, cls: o.c, skin: o.skin, hair: o.hair, hairS: o.hairS || 'short', tunic: C.look.tunic || K.color, trim: K.dark, pants: '#4a3a2e', head: r >= 6 ? 'crown' : C.look.head, headc: C.look.headc, wpn: C.wpn, wcol: it && it.r >= 2 ? RAR[it.r].c : '#d6dce6', shield: C.shield, shc: K.dark, emb: K.color, cape: r >= 3 ? 1 : 0, capec: K.dark, plume: r >= 4 && !o.ninja ? K.color : 0, ninja: o.ninja ? 1 : 0, accent: o.accent, fem: o.fem ? 1 : 0, scarf: o.scarf ? 1 : 0, scarfc: o.scarfc || '#d8282c' };
  if (o.c === 'mago') L.wcol = it && it.r >= 2 ? RAR[it.r].c : '#7ae0ff';
  if (o.ninja) { const NP = NJ_LOOK[o.c] || NJ_LOOK.guerreiro; L.shield = 0; L.plume = 0;
    for (const k of ['wpn', 'eye', 'capec', 'shield', 'shc', 'mask', 'hat', 'hoodc', 'twin']) if (NP[k] != null) L[k] = NP[k];
    if (!o.accent) L.accent = NP.accent; if (!o.scarfc) L.scarfc = NP.scarfc || L.scarfc; L.scarf = o.scarf && NP.scarf ? 1 : 0; if (NP.cape) L.cape = 1; }
  const F = o.outfit; // guarda-roupa: cada peça escolhida sobrepõe o padrão da classe
  if (F) { ['body', 'legs', 'boots', 'accent', 'scarfc', 'capec', 'eye', 'bandc', 'hoodc', 'maskc', 'emb', 'trim'].forEach(k => { if (F[k]) L[k] = F[k]; });
    if (F.hat && F.hat !== 'auto') L.hat = F.hat; if (F.mask != null) L.mask = F.mask; if (F.cape != null) L.cape = F.cape; if (F.shield != null && !C.ranged) L.shield = F.shield;
    if (F.wpn && F.wpn !== 'auto' && !C.ranged) L.wpn = F.wpn; if (F.scarf != null) L.scarf = F.scarf; }
  return L;
}
// ---------- movimento e colisão ----------
function blockedAt(m, x, y) { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true; const i = ty * m.w + tx; if (m.blk[i] !== 1) return false; if (m.trunk && m.trunk[i]) return Math.hypot(x - (tx * TS + 8), (y - (ty * TS + 12)) * 1.3) < 5; return true; }
function hitsWall(m, x, y, r) { return blockedAt(m, x - r, y - r * 0.5) || blockedAt(m, x + r, y - r * 0.5) || blockedAt(m, x - r, y + r * 0.6) || blockedAt(m, x + r, y + r * 0.6); }
function moveEnt(e, dx, dy) {
  const m = G.map;
  // contorna troncos e quinas: se travar num eixo, desliza de lado
  if (dx && !hitsWall(m, e.x + dx, e.y, e.r)) e.x += dx; else if (dx) { const s = Math.abs(dx); if (!dy && !hitsWall(m, e.x + dx, e.y - s, e.r)) { e.x += dx * 0.7; e.y -= s * 0.7; } else if (!dy && !hitsWall(m, e.x + dx, e.y + s, e.r)) { e.x += dx * 0.7; e.y += s * 0.7; } else e.vx = 0; }
  if (dy && !hitsWall(m, e.x, e.y + dy, e.r)) e.y += dy; else if (dy) { const s = Math.abs(dy); if (!dx && !hitsWall(m, e.x - s, e.y + dy, e.r)) { e.y += dy * 0.7; e.x -= s * 0.7; } else if (!dx && !hitsWall(m, e.x + s, e.y + dy, e.r)) { e.y += dy * 0.7; e.x += s * 0.7; } else e.vy = 0; }
}
function tileAt(x, y) { return G.map.get(Math.floor(x / TS), Math.floor(y / TS)); }
function los(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 6); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (SOLIDT[tileAt(x, y)] && tileAt(x, y) !== T.DEEP) return false; } return true; }
function freeSpot(x0, y0, rad, minD) { for (let k = 0; k < 300; k++) { const a = rng() * TAU, d = (minD || 0) + rng() * rad, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d; if (!hitsWall(G.map, x, y, 6) && tileAt(x, y) !== T.LAVA && tileAt(x, y) !== T.WATER) return { x, y }; } return { x: x0, y: y0 }; }
// ---------- efeitos visuais ----------
function txt(x, y, s, c, big) { G.txts.push({ x, y, s: String(s), c, t: 0, big: !!big }); }
function part(x, y, vx, vy, c, life, sz, grav) { if (G.parts.length > 700) return; G.parts.push({ x, y, vx, vy, c, t: 0, life, sz: sz || 1, g: grav || 0 }); }
function burst(x, y, c, n, sp, grav) { for (let i = 0; i < n; i++) { const a = rng() * TAU, s = rng() * (sp || 60); part(x, y, Math.cos(a) * s, Math.sin(a) * s - 10, c, 0.3 + rng() * 0.4, rng() < 0.3 ? 2 : 1, grav); } }
function fx(o) { G.fx.push(Object.assign({ t: 0 }, o)); }
function shake(v) { G.cam.shake = Math.max(G.cam.shake, v); }
function ring(x, y, R, c, life) { fx({ k: 'ring', x, y, R, c, life: life || 0.35 }); }
// ---------- dano ----------
function ents(team) { return G.ents.filter(e => !e.dead && e.team === team && !e.downT); }
function hurt(t, amt, src, o) {
  o = o || {}; if (t.dead || t.downT) return 0;
  if (t === P && (P.roll > 0 || P.aegis > 0 || G.ended)) { if (P.aegis > 0) burst(t.x, t.y - 6, '#ffe080', 4, 40); return 0; }
  if (t.inv > 0 && !o.dot) return 0;
  let a = amt;
  if (t.blockFront && src && !o.dot && !o.aoe) { const ang = Math.atan2(src.y - t.y, src.x - t.x); if (Math.abs(angDiff(ang, t.face)) < 1.0) { a *= 1 - t.blockFront; sfx('block'); burst(t.x + Math.cos(t.face) * 6, t.y - 6, '#fff', 4, 40); if (t !== P) txt(t.x, t.y - 20, 'bloqueou', '#c0c8d0'); } }
  if (t === P) { const shieldAng = src ? Math.atan2(src.y - t.y, src.x - t.x) : 0; if (CLS[S.cls].shield && src && !o.dot && Math.abs(angDiff(shieldAng, t.face)) < 0.9 && P.atkT <= 0) { a *= 0.5; sfx('block'); if (tal('contra') && rng() < tal('contra') * 0.1 && src.hp) hurt(src, pAtk() * 1.2, P, {}); } a *= 1 - pArmor();
    if (P.stone > 0) a *= 0.25;
    if (P.ashield > 0) { const ab = Math.min(P.ashield, a); P.ashield -= ab; a -= ab; }
    G.combatT = 4; if (tal('retrib') && rng() < tal('retrib') * 0.08 && src && src.hp) { strike(src.x, src.y); hurt(src, pAtk() * 2, P, { aoe: 1 }); }
  } else a *= 1 - (t.armor || 0);
  if (t.ai === 'boss' && t.guard) a *= 0.3;
  a = Math.max(1, Math.round(a)); t.hp -= a; t.flash = 0.1;
  if (t !== P && src === P) G.combatT = 4;
  if (!o.dot) { const kb = o.kb != null ? o.kb : 60; if (src && kb && !t.big && t.ai !== 'boss') { const ang = Math.atan2(t.y - src.y, t.x - src.x); t.kbx += Math.cos(ang) * kb; t.kby += Math.sin(ang) * kb; } }
  if (t.team === 'e') { t.alert = true; if (src) t.target = src.team === 'p' ? src : t.target; alertNear(t); }
  const col = t.team === 'p' ? '#ff6a5a' : o.crit ? '#ffd040' : '#ffffff';
  if (!o.silent) txt(t.x + rand(-4, 4), t.y - 18 - (t.big ? 10 : 0), a, col, o.crit);
  if (t === P) { sfx('hurt'); shake(3); } else if (!o.dot) sfx(o.crit ? 'crit' : 'hit');
  if (!o.dot && src && src.team === 'p' && src.kind === 'hero' && tal('sede')) P.hp = Math.min(P.mhp, P.hp + a * tal('sede') * 0.03);
  const ls = src === P ? eqAfx('ls') : 0; if (ls && !o.dot) P.hp = Math.min(P.mhp, P.hp + a * ls / 100);
  if (src && src.affix === 'vamp') src.hp = Math.min(src.mhp, src.hp + a * 0.3);
  if (!o.dot) burst(t.x, t.y - 6, t.sp === 'hollow' || t.kind === 'oco' ? '#9a96a0' : '#c83030', 3, 40, 100);
  if (t.hp <= 0) die(t, src);
  return a;
}
function alertNear(e) { for (const o of G.ents) if (o.team === 'e' && !o.dead && !o.alert && dist(o, e) < 90) { o.alert = true; o.target = e.target; } }
function die(t, src) {
  if (t.kind === 'wolf') { t.hp = 0; t.downT = 8; txt(t.x, t.y - 16, S.wolf.name + ' caiu!', '#ff8a7a'); return; }
  if (t.kind === 'heroine') { t.hp = 0; t.downT = 10; t.invis = 0; txt(t.x, t.y - 18, heroineDef().n + ' caiu!', '#ff8a7a'); return; }
  if (t === P) { t.dead = true; t.hp = 0; onPlayerDeath(); return; }
  t.dead = true; burst(t.x, t.y - 6, t.kind === 'oco' || t.kind === 'cavoco' ? '#80f0ff' : '#a02020', 10, 70, 120);
  if (t.affix === 'explosivo') { fx({ k: 'tele', x: t.x, y: t.y, R: 34, life: 0.6, c: '#ffa040', fn: () => explode(t.x, t.y, 34, e => e.team === 'p', t.dmg * 1.5, '#ffa040') }); }
  if (t.team === 'e' && S && !G.title) { gainXp(t.xp); if (G.onKill) G.onKill(t); dropLoot(t); if (S.wolf.has && t.kind !== 'ally') S.wolf.xp = (S.wolf.xp || 0) + 1; }
}
// Dom da Casa: efeito único de cada casa nos ataques básicos, com variação por classe
function houseHit(e, crit) {
  if (!e || e.dead) { P.hcount = (P.hcount || 0) + 1; return; }
  const n = P.hcount = (P.hcount || 0) + 1, fifth = n % 5 === 0, ranged = CLS[S.cls].ranged;
  switch (S.kingdom) {
    case 0: e.slowT = Math.max(e.slowT || 0, 1.5); e.slow = Math.min(e.slow || 1, 0.65); if (fifth) { e.freeze = Math.max(e.freeze || 0, 1.1); burst(e.x, e.y - 6, '#bfeaff', 8, 40); } break;
    case 1: if (crit) { const gd = 1 + Math.floor(S.lvl / 3); S.gold += gd; P.ashield = Math.min(P.mhp * 0.25, (P.ashield || 0) + P.mhp * 0.04); txt(e.x, e.y - 26, '+' + gd + ' ouro', '#ffd040'); }
      if (fifth) { if (ranged) { const o = nearest(e.x, e.y, ents('e').filter(q => q !== e), 110); if (o) { fx({ k: 'bolt', x: o.x, y: o.y, life: 0.2 }); hurt(o, pAtk() * 0.7, P, { aoe: 1 }); } } else { ring(P.x, P.y, 26, '#ffd040', 0.3); for (const q of ents('e')) if (dist(q, P) < 30 + q.r) hurt(q, pAtk() * 0.5, P, { aoe: 1, kb: 40 }); } } break;
    case 2: e.burn = Math.max(e.burn || 0, 2); e.burnD = Math.max(e.burnD || 0, 2 + S.lvl * 0.6); if (fifth) explode(e.x, e.y, 20, q => q.team === 'e', pAtk() * 0.5, '#ff8a3a', { src: P }); break;
    case 3: e.poison = Math.max(e.poison || 0, 3); e.poisonD = Math.max(e.poisonD || 0, 2 + S.lvl * 0.5); if (fifth) { P.invis = Math.max(P.invis || 0, 1.2); burst(P.x, P.y - 6, '#6a8a9a', 8, 30); } break;
    case 4: P.hp = Math.min(P.mhp, P.hp + P.mhp * 0.012); if (fifth) { e.root = Math.max(e.root || 0, 1.2); burst(e.x, e.y, '#7ad05a', 8, 30); if (G.wolfE && !G.wolfE.dead) G.wolfE.hp = Math.min(G.wolfE.mhp, G.wolfE.hp + G.wolfE.mhp * 0.15); } break;
    case 5: e.bleed = Math.max(e.bleed || 0, 3); e.bleedD = Math.max(e.bleedD || 0, 2 + S.lvl * 0.55); if (fifth) { const a = Math.atan2(e.y - P.y, e.x - P.x); if (ranged) { for (const d of [-0.3, 0.3]) shoot(P, a + d, 300, 0.7, { k: 'arrow' }); } else { fx({ k: 'slash', x: P.x, y: P.y - 6, ang: a, R: 40, arc: 2.2, life: 0.22, c: '#ff3a4a' }); for (const q of ents('e')) { const qa = Math.atan2(q.y - P.y, q.x - P.x); if (dist(q, P) < 44 + q.r && Math.abs(angDiff(qa, a)) < 1.1) hurt(q, pAtk() * 0.8, P, { aoe: 1, kb: 50 }); } } } break;
    case 6: e.kbx += Math.cos(Math.atan2(e.y - P.y, e.x - P.x)) * 60; e.kby += Math.sin(Math.atan2(e.y - P.y, e.x - P.x)) * 60; if (!e.isBoss) e.stun = Math.max(e.stun || 0, 0.2); if (fifth) { shake(3); ring(P.x, P.y, 40, '#c8a070', 0.4); for (const q of ents('e')) if (dist(q, P) < 44 + q.r) { hurt(q, pAtk() * 0.6, P, { aoe: 1, kb: 70 }); q.stun = Math.max(q.stun || 0, 0.7); } } break;
  }
}
function critRoll() { return rng() < pCrit(); }
/** Cor de destaque do herói: detalhe do figurino, rubro ninja ou cor da casa. */
function heroAccent() { return S.outfit && S.outfit.accent ? S.outfit.accent : S.ninja ? (NJ_LOOK[S.cls] || NJ_LOOK.guerreiro).accent : KING[S.kingdom].color; }
function pDamage(e, mult, o) {
  fx({ k: 'hit', x: e.x + rand(-2, 2), y: e.y - 8 + rand(-2, 2), life: 0.16, c: heroAccent(), a: rng() * TAU });
  o = o || {}; let d = pAtk() * (mult || 1) * (1 + (P.buffT > 0 ? P.buffDmg : 0)); let crit = critRoll() || (S.cls === 'assassino' && e.ai && !e.alert);
  if (S.cls === 'assassino' && e.face !== undefined) { const ang = Math.atan2(P.y - e.y, P.x - e.x); if (Math.abs(angDiff(ang, e.face)) > 2.0) { d *= 2; crit = true; } }
  if (P.triple) { d *= 3; P.triple = false; P.invis = 0; crit = true; }
  if (crit) d *= 1.75 + tal('letal') * 0.2;
  const dealt = hurt(e, d * rand(0.9, 1.1), P, Object.assign({ crit }, o));
  if (o.basic && dealt) houseHit(e, crit);
  if (dealt && !e.dead) P.wolfTarget = e;
  if (tal('veneno') && dealt) e.poison = Math.max(e.poison, 3), e.poisonD = tal('veneno') * 3 * (1 + S.lvl * 0.06);
  return dealt;
}
function nearest(x, y, list, r, skipInvis) { let b = null, bd = r * r; for (const o of list) { if (o.dead || o.downT) continue; if (skipInvis && o.invis > 0) continue; const d = (o.x - x) ** 2 + (o.y - y) ** 2; if (d < bd) { bd = d; b = o; } } return b; }
function explode(x, y, R, filt, dmg, col, o) {
  for (const e of G.ents) if (!e.dead && filt(e) && Math.hypot(e.x - x, e.y - y) < R + e.r) { if (e.team === 'e' && (o && o.player)) pDamage(e, dmg, { aoe: 1 }); else hurt(e, dmg, o && o.src, { aoe: 1 }); if (o && o.freeze) e.freeze = Math.max(e.freeze, o.freeze); if (o && o.burn) e.burn = Math.max(e.burn, 3), e.burnD = o.burn; if (o && o.stun) e.stun = Math.max(e.stun, o.stun); }
  ring(x, y, R, col || '#ffa040'); burst(x, y, col || '#ffa040', 14, R * 2.5); shake(R > 40 ? 6 : 3);
}
function strike(x, y) { fx({ k: 'bolt', x, y, life: 0.25 }); sfx('zap'); }
// ---------- projéteis ----------
function shoot(src, ang, spd, dmg, o) { G.proj.push(Object.assign({ x: src.x, y: src.y - 6, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, ang, dmg, team: src.team, src, t: 0, life: 1.6, k: 'arrow', pierce: 0, hit: new Set() }, o || {})); }
function updProj(dt) {
  for (const p of G.proj) {
    p.t += dt; if (p.t > p.life) { p.dead = true; if (p.onEnd) p.onEnd(p); continue; }
    if (p.k === 'hammer') { const back = p.t > p.life * 0.45; if (back) { const a = Math.atan2(P.y - 6 - p.y, P.x - p.x); p.vx = Math.cos(a) * 220; p.vy = Math.sin(a) * 220; if (Math.hypot(P.x - p.x, P.y - 6 - p.y) < 8) { p.dead = true; continue; } if (!p.cleared) { p.hit.clear(); p.cleared = 1; } } }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 'fire' || p.k === 'efire') part(p.x, p.y, rand(-10, 10), rand(-10, 10), rng() < 0.5 ? '#ffa040' : '#ff5020', 0.25, 1);
    if (p.k === 'ice') part(p.x, p.y, 0, 0, '#a8eaff', 0.2, 1);
    if (p.k !== 'hammer' && SOLIDT[tileAt(p.x, p.y + 6)] && tileAt(p.x, p.y + 6) !== T.DEEP) { p.dead = true; if (p.onEnd) p.onEnd(p); continue; }
    const foes = p.team === 'p' ? G.ents.filter(e => e.team === 'e') : G.ents.filter(e => e.team === 'p');
    for (const e of foes) {
      if (e.dead || e.downT || p.hit.has(e)) continue;
      if (Math.hypot(e.x - p.x, e.y - 6 - p.y) < e.r + 4) {
        p.hit.add(e);
        if (p.team === 'p' && p.src === P) { pDamage(e, p.dmg, { kb: p.kb != null ? p.kb : 40, basic: p.basic && p.hit.size === 1 }); if (p.k === 'fire' && tal('ignicao')) { e.burn = 3; e.burnD = tal('ignicao') * 4 * (1 + S.lvl * 0.05); } if (p.poison) { e.poison = 4; e.poisonD = p.poison; } if (p.root) e.root = Math.max(e.root, p.root); }
        else { hurt(e, p.dmg, p.src, { kb: 40 }); if (p.slow) { e.slowT = 2; e.slow = 0.5; } if (p.web && e === P) { P.slowT = 1.5; P.slow = 0.55; } }
        if (p.onHit) p.onHit(p, e);
        if (p.pierce-- <= 0) { p.dead = true; if (p.onEnd) p.onEnd(p); break; }
      }
    }
  }
  G.proj = G.proj.filter(p => !p.dead);
}
// ---------- ataque do herói ----------
function aimAngle() {
  if (lastInput === 'mouse' && mouse.used) { const wx = mouse.x / PS + G.cam.x, wy = mouse.y / PS + G.cam.y; return Math.atan2(wy - (P.y - 6), wx - P.x); }
  const C = CLS[S.cls], foe = nearest(P.x, P.y, ents('e'), C.ranged ? C.reach : 60, false);
  if (foe) return Math.atan2(foe.y - P.y, foe.x - P.x);
  return P.face;
}
function aimPoint(maxR) {
  if (lastInput === 'mouse' && mouse.used) { const wx = mouse.x / PS + G.cam.x, wy = mouse.y / PS + G.cam.y, d = Math.hypot(wx - P.x, wy - P.y), k = Math.min(1, maxR / d); return { x: P.x + (wx - P.x) * k, y: P.y + (wy - P.y) * k }; }
  const foe = nearest(P.x, P.y, ents('e'), maxR, false); if (foe) return { x: foe.x, y: foe.y };
  return { x: P.x + Math.cos(P.face) * maxR * 0.6, y: P.y + Math.sin(P.face) * maxR * 0.6 };
}
function playerAttack() {
  const C = CLS[S.cls]; if (P.cd > 0 || P.roll > 0) return; const ang = aimAngle(); P.face = ang; P.atkT = 0.22; P.pose = 'a';
  if (C.ranged) {
    P.cd = C.cd;
    if (S.cls === 'arqueiro') { sfx('arrow'); shoot(P, ang, 300, 1, { k: 'arrow', basic: 1, pierce: S.kingdom === 0 ? 1 : 0 }); if (tal('multi') && rng() < tal('multi') * 0.12) { shoot(P, ang + 0.15, 300, 0.8, { k: 'arrow' }); shoot(P, ang - 0.15, 300, 0.8, { k: 'arrow' }); } }
    else { sfx('fire'); shoot(P, ang, 200, 1, { k: 'fire', basic: 1, life: 0.9, onEnd: p => explode(p.x, p.y + 4, S.kingdom === 2 ? 22 : 16, e => e.team === 'e', 0.45, '#ffa040', { player: 1 }), onHit: p => { } }); }
  } else {
    P.combo = P.comboT > 0 ? (P.combo + 1) % 3 : 0; P.comboT = 0.7;
    const fin = P.combo === 2, mult = fin ? 1.5 : 1;
    P.cd = C.cd * (fin ? 1.5 : 1); sfx('swing');
    fx({ k: 'slash', big: fin, x: P.x, y: P.y - 6, ang, R: C.reach + (fin ? 4 : 0), arc: C.arc, life: fin ? 0.24 : 0.18, c: S.outfit && S.outfit.accent ? S.outfit.accent : S.ninja ? '#ff3a4a' : S.cls === 'paladino' ? '#ffe8a0' : '#ffffff', flip: P.combo % 2 });
    const reach = C.reach + 6 + (fin ? 4 : 0); let any = false;
    for (const e of ents('e')) { const d = Math.hypot(e.x - P.x, e.y - P.y), a = Math.atan2(e.y - P.y, e.x - P.x); if (d < reach + e.r && Math.abs(angDiff(a, ang)) < C.arc / 2 + 0.25) { pDamage(e, mult, { kb: fin ? 120 : 50, basic: !any }); any = true; } }
    if (any) { G.hitstop = fin ? 0.07 : 0.035; if (fin) { shake(3); for (let i = 0; i < 6; i++) part(P.x + Math.cos(ang) * reach * 0.7, P.y - 6 + Math.sin(ang) * reach * 0.7, Math.cos(ang + rand(-0.8, 0.8)) * rand(60, 140), Math.sin(ang + rand(-0.8, 0.8)) * rand(60, 140), heroAccent(), 0.35, 1); } }
    P.vx += Math.cos(ang) * 40; P.vy += Math.sin(ang) * 40;
  }
}
function playerRoll(mx, my) {
  const cost = tune.rollCost * (1 - tal('pes') * 0.08 - tal('nevoa') * 0.1); if (P.roll > 0 || P.sta < cost) return;
  P.sta -= cost; P.roll = tune.rollTime * (1 + tal('nevoa') * 0.1); let a = (mx || my) ? Math.atan2(my, mx) : P.face; P.rollA = a; sfx('roll'); if (S.kingdom === 3) { P.invis = Math.max(P.invis || 0, 0.8); burst(P.x, P.y - 4, '#8aa0b0', 8, 30); } burst(P.x, P.y, '#c8b890', 5, 30);
}
// ---------- habilidades ----------
function skillRank(i) { const id = CLS[S.cls].sk[i]; return S.sk[id] || 0; }
function skillCd(i) { const id = CLS[S.cls].sk[i]; return SK[id].cd(skillRank(i)) * (1 - pCdr()); }
function useSkill(i) {
  const id = CLS[S.cls].sk[i], r = skillRank(i); if (!r || P.scd[i] > 0 || P.roll > 0) { if (!r) txt(P.x, P.y - 24, SK[id].ul > S.lvl ? 'Nível ' + SK[id].ul : 'Aprenda em Habilidades', '#ff8a7a'); return; }
  P.scd[i] = skillCd(i); const ang = aimAngle(); P.face = ang; P.atkT = 0.25; P.pose = 'a'; const foes = () => ents('e');
  const F = e => e.team === 'e';
  switch (id) {
    case 'giro': { const once = () => { sfx('swing'); fx({ k: 'spin', x: P.x, y: P.y - 6, R: 30 + r * 2, life: 0.3 }); for (const e of foes()) if (dist(e, P) < 32 + r * 2 + e.r) pDamage(e, 1.4 + r * 0.3, { kb: 110 }); shake(3); }; once(); if (r >= 3) G.zones.push({ t: 0, at: 0.3, fn: once }); break; }
    case 'investida': { P.dash = { a: ang, t: 0.25, spd: 330, hit: new Set(), fn: e => { pDamage(e, 1.2 + r * 0.15, { kb: 180 }); e.stun = Math.max(e.stun, 0.8 + r * 0.2); } }; P.inv = 0.25; sfx('roll'); break; }
    case 'grito': { sfx('roar'); ring(P.x, P.y, 70, '#ffd040', 0.5); for (const a of G.ents) if (a.team === 'p' && !a.dead && dist(a, P) < 110) { a.buffT = 8; a.buffDmg = 0.25 + r * 0.08; a.hp = Math.min(a.mhp, a.hp + a.mhp * (0.08 + r * 0.03)); burst(a.x, a.y - 8, '#ffd040', 6, 40); } break; }
    case 'terremoto': { P.leap = { t: 0, T: 0.45, x0: P.x, y0: P.y, ...aimPoint(80) }; P.inv = 0.5; sfx('roll'); break; }
    case 'chuva': { const pt = aimPoint(150); const waves = 6 + r * 2; fx({ k: 'tele', x: pt.x, y: pt.y, R: 34, life: 0.3, c: '#ffe080' }); for (let k = 0; k < waves; k++) G.zones.push({ t: 0, at: 0.25 + k * 0.22, fn: () => { for (let q = 0; q < 4; q++) { const ax = pt.x + rand(-30, 30), ay = pt.y + rand(-24, 24); fx({ k: 'fallarrow', x: ax, y: ay, life: 0.18 }); } sfx('arrow'); for (const e of foes()) if (Math.hypot(e.x - pt.x, e.y - pt.y) < 36) pDamage(e, 0.42 + r * 0.06, { kb: 10, silent: false }); } }); break; }
    case 'perfura': { sfx('arrow'); shoot(P, ang, 420, 2.5 + r * 0.5, { k: 'bigarrow', pierce: 99, kb: 90, life: 1 }); shake(2); break; }
    case 'salto': { P.dash = { a: ang + Math.PI, t: 0.2, spd: 300, hit: new Set(), fn: null }; P.inv = 0.3; G.zones.push({ t: 0, at: 0.0, life: 6, x: P.x, y: P.y, R: 26, trap: 1, fn: null, tick: z => { for (const e of foes()) if (Math.hypot(e.x - z.x, e.y - z.y) < z.R && !e.trapped) { e.root = 1 + r * 0.3; e.trapped = 1; pDamage(e, 0.6, { kb: 0 }); } } }); sfx('roll'); break; }
    case 'tempestade': { const n = 3 + r; for (let k = 0; k < n; k++) G.zones.push({ t: 0, at: k * 0.28, fn: () => { sfx('arrow'); for (let q = 0; q < 16; q++) shoot(P, q / 16 * TAU + k * 0.2, 300, 1 + r * 0.1, { k: 'arrow', pierce: 1 }); } }); break; }
    case 'nova': { sfx('ice'); fx({ k: 'nova', x: P.x, y: P.y - 4, R: 52, life: 0.4 }); for (const e of foes()) if (dist(e, P) < 54 + e.r) { pDamage(e, 0.9 + r * 0.15, { kb: 80 }); e.freeze = Math.max(e.freeze, 1.4 + r * 0.25); } break; }
    case 'telep': { const pt = aimPoint(70 + r * 10); const sp = !hitsWall(G.map, pt.x, pt.y, 5) ? pt : null; if (!sp) { P.scd[i] = 0.2; txt(P.x, P.y - 24, 'Bloqueado', '#ff8a7a'); break; } burst(P.x, P.y - 6, '#c8a0ff', 14, 60); if (r >= 3) explode(P.x, P.y, 26, F, 0.8 + r * 0.1, '#ffa040', { player: 1 }); P.x = sp.x; P.y = sp.y; P.inv = 0.3; burst(P.x, P.y - 6, '#c8a0ff', 14, 60); sfx('tele'); break; }
    case 'raio': { let cur = P, hitL = new Set(), n = 3 + r; const chain = []; for (let k = 0; k < n; k++) { const nx = nearest(cur.x, cur.y, foes().filter(e => !hitL.has(e)), k ? 80 : 130); if (!nx) break; hitL.add(nx); chain.push([cur.x, cur.y - 6, nx.x, nx.y - 6]); pDamage(nx, 1.1 + r * 0.15, { kb: 20 }); nx.stun = Math.max(nx.stun, 0.3); cur = nx; } if (!chain.length) { P.scd[i] = 0.3; txt(P.x, P.y - 24, 'Sem alvo', '#ff8a7a'); break; } fx({ k: 'chain', pts: chain, life: 0.25 }); sfx('zap'); break; }
    case 'meteoro': { const pt = aimPoint(150); fx({ k: 'tele', x: pt.x, y: pt.y, R: 46, life: 0.8, c: '#ff6030', fn: () => { explode(pt.x, pt.y, 48, F, 5 + r, '#ff7030', { player: 1, burn: 6 + r * 2 }); sfx('boom'); G.zones.push({ t: 0, at: 0, life: 4, x: pt.x, y: pt.y, R: 34, fire: 1, tick: (z, dt) => { for (const e of foes()) if (Math.hypot(e.x - z.x, e.y - z.y) < z.R) { e.burn = Math.max(e.burn, 1); e.burnD = 8 + r * 3 + S.lvl; } } }); } }); fx({ k: 'meteor', x: pt.x, y: pt.y, life: 0.8 }); break; }
    case 'sombra': { P.dash = { a: ang, t: 0.2, spd: 380, hit: new Set(), fn: e => pDamage(e, 1.6 + r * 0.3, { kb: 60 }) }; P.inv = 0.22; sfx('swing'); break; }
    case 'capa': { P.invis = 4 + r; P.triple = true; burst(P.x, P.y - 6, '#5a5470', 16, 50); sfx('magic'); for (const e of foes()) if (e.target === P) { e.alert = false; e.target = null; } break; }
    case 'leque': { sfx('swing'); const n = 4 + r; for (let k = 0; k < n; k++) shoot(P, ang + (k - (n - 1) / 2) * 0.16, 280, 0.8 + r * 0.1, { k: 'knife', life: 0.6, poison: (4 + r * 2) * (1 + S.lvl * 0.06) }); break; }
    case 'danca': { const tg = foes().filter(e => dist(e, P) < 140).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, 3 + r); if (!tg.length) { P.scd[i] = 0.3; txt(P.x, P.y - 24, 'Sem alvo', '#ff8a7a'); break; } P.inv = 0.25 * tg.length + 0.3; tg.forEach((e, k) => G.zones.push({ t: 0, at: k * 0.22, fn: () => { if (e.dead) return; burst(P.x, P.y - 6, '#5a5470', 8, 40); P.x = e.x - Math.cos(e.face || 0) * 10; P.y = e.y - Math.sin(e.face || 0) * 10; if (hitsWall(G.map, P.x, P.y, 5)) { P.x = e.x; P.y = e.y + 8; } fx({ k: 'slash', x: e.x, y: e.y - 6, ang: rand(0, TAU), R: 18, arc: 2.5, life: 0.15, c: '#c8a0ff' }); pDamage(e, 2 + r * 0.3, { kb: 30 }); sfx('crit'); } })); break; }
    case 'martelo': { sfx('swing'); shoot(P, ang, 220, 1.5 + r * 0.3, { k: 'hammer', life: 1.3, pierce: 99, kb: 80, onHit: (p, e) => { e.stun = Math.max(e.stun, 0.4); } }); break; }
    case 'luz': { sfx('heal'); fx({ k: 'nova', x: P.x, y: P.y - 4, R: 70, life: 0.5, c: '#ffe8a0' }); for (const a of G.ents) if (a.team === 'p' && !a.dead && dist(a, P) < 120) { const h = a.mhp * (0.18 + r * 0.05); a.hp = Math.min(a.mhp, a.hp + h); if (a.downT) { a.downT = 0; a.hp = a.mhp * 0.4; } txt(a.x, a.y - 20, '+' + Math.round(h), '#7be06a'); burst(a.x, a.y - 8, '#ffe8a0', 8, 40); } break; }
    case 'egide': { P.aegis = 1.2 + r * 0.25; sfx('magic'); for (const e of foes()) if (dist(e, P) < 120) { e.alert = true; e.target = P; } break; }
    case 'julgamento': { const n = 4 + r; for (let k = 0; k < n; k++) { const a2 = k / n * TAU, rr = 34 + (k % 2) * 16, x = P.x + Math.cos(a2) * rr, y = P.y + Math.sin(a2) * rr; fx({ k: 'tele', x, y, R: 18, life: 0.5 + k * 0.08, c: '#ffe8a0', fn: () => { fx({ k: 'pillar', x, y, life: 0.4 }); explode(x, y, 20, F, 2.2 + r * 0.3, '#ffe8a0', { player: 1, stun: 0.6 }); sfx('zap'); } }); } break; }
  }
}
function kingPower() {
  if (P.pcd > 0) return; const r = S.rank, boost = r >= 6 ? 1.5 : 1; P.pcd = 45 - Math.min(15, r * 2);
  const F = e => e.team === 'e';
  switch (S.kingdom) {
    case 0: sfx('howl'); fx({ k: 'nova', x: P.x, y: P.y - 4, R: 90, life: 0.6 }); for (const e of ents('e')) if (dist(e, P) < 95) { e.freeze = 3 * boost; pDamage(e, 1.6 * boost, { aoe: 1, kb: 30 }); } break;
    case 1: sfx('rank'); for (let k = 0; k < (r >= 6 ? 5 : 3); k++) { const sp = freeSpot(P.x, P.y, 26, 8); const a = mkAlly('cavaleiro', sp.x, sp.y); a.look = npcLook('gold', 1, { tunic: '#f0c040', trim: '#a07818', head: 'great', headc: '#f0c040', shield: 1, shc: '#a07818', wpn: 'sword', wcol: '#ffe080' }); a.life = 15; a.hp = a.mhp = a.mhp * boost; a.dmg *= boost; G.ents.push(a); burst(sp.x, sp.y - 6, '#ffd040', 12, 50); } break;
    case 2: { sfx('fire'); const ang = aimAngle(); for (let k = 0; k < 26; k++) G.zones.push({ t: 0, at: k * 0.03, fn: () => { const a2 = ang + rand(-0.4, 0.4); shoot(P, a2, rand(160, 220), 0.6 * boost, { k: 'fire', life: 0.55, pierce: 3, kb: 20, onHit: (p, e) => { e.burn = 3; e.burnD = 6 * boost + S.lvl; } }); } }); break; }
    case 3: sfx('magic'); P.invis = 5; for (const a of G.ents) if (a.team === 'p' && !a.dead) { a.hp = Math.min(a.mhp, a.hp + a.mhp * 0.3 * boost); burst(a.x, a.y - 6, '#a8f0e0', 10, 40); } for (const e of ents('e')) if (e.target === P) { e.target = null; e.alert = false; } break;
    case 4: sfx('heal'); fx({ k: 'nova', x: P.x, y: P.y - 4, R: 90, life: 0.6, c: '#9af07a' }); for (const a of G.ents) if (a.team === 'p' && !a.dead) { if (a.downT) { a.downT = 0; } a.hp = Math.min(a.mhp, a.hp + a.mhp * 0.6 * boost); txt(a.x, a.y - 20, 'curado', '#7be06a'); } for (const e of ents('e')) if (dist(e, P) < 90) e.root = 2.5; break;
    case 5: { sfx('magic'); P.invis = Math.max(P.invis || 0, 2.5); for (let k = 0; k < 18; k++) part(P.x + rand(-20, 20), P.y - 8 + rand(-14, 8), rand(-60, 60), rand(-60, -10), '#1a1424', 0.8, 2); const tg = ents('e').filter(e => dist(e, P) < 130).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, 6 + r); tg.forEach((e, i) => G.zones.push({ t: 0, at: i * 0.12, fn: () => { if (e.dead) return; fx({ k: 'slash', x: e.x, y: e.y - 6, ang: rand(0, TAU), R: 20, arc: 2.4, life: 0.18, c: '#ff3a4a' }); pDamage(e, 2.2 * boost, { aoe: 1, kb: 40 }); e.bleed = 4; e.bleedD = 6 + S.lvl; } })); break; }
    case 6: { sfx('boom'); P.stone = 6 * boost; shake(5); ring(P.x, P.y, 80, '#c8a070', 0.5); for (const e of ents('e')) if (dist(e, P) < 85) { pDamage(e, 1.4 * boost, { aoe: 1, kb: 120 }); e.stun = Math.max(e.stun || 0, 1.5); } txt(P.x, P.y - 26, 'Pele de pedra!', '#d8b080'); break; }
  }
}
function usePotion() {
  if (S.potions <= 0) { txt(P.x, P.y - 24, 'Sem poções', '#ff8a7a'); return; } if (P.hp >= P.mhp) return; if (P.potCd > 0) return;
  S.potions--; P.potCd = 1.2; const h = P.mhp * tune.potionHeal; P.hp = Math.min(P.mhp, P.hp + h); txt(P.x, P.y - 22, '+' + Math.round(h), '#7be06a'); sfx('potion'); burst(P.x, P.y - 8, '#ff6a8a', 10, 40);
}
// ---------- IA ----------
function steer(e, mx, my, dt, spM) {
  let sx = 0, sy = 0; for (const o of G.ents) { if (o === e || o.dead || o.downT) continue; const dx = e.x - o.x, dy = e.y - o.y, d2 = dx * dx + dy * dy, rr = (e.r + o.r + 3) ** 2; if (d2 < rr && d2 > 0.01) { const d = Math.sqrt(d2); sx += dx / d * (1 - d2 / rr); sy += dy / d * (1 - d2 / rr); } }
  let vx = mx + sx * 0.9, vy = my + sy * 0.9; const m = Math.hypot(vx, vy); if (m > 1) { vx /= m; vy /= m; }
  const sp = e.spd * (spM || 1) * (e.slowT > 0 ? e.slow || 0.5 : 1) * (tileAt(e.x, e.y) === T.WATER ? 0.6 : 1) * (e.affix === 'veloz' ? 1 : 1);
  e.vx = lerp(e.vx, vx * sp, 0.25); e.vy = lerp(e.vy, vy * sp, 0.25);
}
function pickTarget(e, rad) {
  const foes = G.ents.filter(o => o.team !== e.team && !o.dead && !o.downT && !(o.invis > 0) && o.team !== 'n');
  let b = null, bd = rad * rad; for (const o of foes) { let d = (o.x - e.x) ** 2 + (o.y - e.y) ** 2; if (o === P) d *= 0.8; if (o.aegis > 0) d *= 0.1; if (d < bd) { bd = d; b = o; } } return b;
}
function windup(e, T2, fn, o) { e.wind = { t: T2 || tune.telegraph, fn, ...(o || {}) }; e.vx *= 0.3; e.vy *= 0.3; }
/** Espião fugindo pela estrada: corre para o leste, dá arrancadas quando o herói chega perto. */
function fleeAI(e, dt) {
  const m = G.map, tx0 = clamp(Math.floor(e.x / TS) + 3, 0, m.w - 1), ty = (m.road ? m.road[tx0] : e.y / TS) * TS + 8, d = Math.hypot(P.x - e.x, P.y - e.y);
  e.sprC = (e.sprC || 0) - dt; e.sprT = (e.sprT || 0) - dt; if (d < 48 && e.sprC <= 0) { e.sprC = 3.2; e.sprT = 0.7; txt(e.x, e.y - 24, 'Hah!', '#ff8a7a'); }
  const base = pSpd() * (0.82 + S.diff * 0.04), sp = base * (e.sprT > 0 ? 1.45 : 1) * (d > 150 ? 0.7 : 1); e.spd = sp;
  let dx = tx0 * TS + 8 - e.x, dy = ty - e.y; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
  if (e.stuckT > 0) { e.stuckT -= dt; dy += e.stuckD; } else if (e.lx != null && Math.hypot(e.x - e.lx, e.y - e.ly) < sp * dt * 0.2) { e.stuckT = 0.5; e.stuckD = rng() < 0.5 ? -1.2 : 1.2; }
  e.lx = e.x; e.ly = e.y; e.face = Math.atan2(dy, dx); e.target = null; steer(e, dx, dy, dt);
  if (e.sprT > 0 && rng() < 0.6) part(e.x - 4, e.y - 2, -40, rand(-10, 0), '#c8b890', 0.3, 1);
}
function enemyAI(e, dt) {
  const E = EK[e.kind] || {};
  if (e.wind) { e.wind.t -= dt; e.vx *= 0.85; e.vy *= 0.85; if (e.wind.t <= 0) { const f = e.wind.fn; e.wind = null; f(); } return; }
  if (e.ai === 'guard' && !e.alert) return guardAI(e, dt);
  if (e.flee) return fleeAI(e, dt);
  let tg = e.target && !e.target.dead && !e.target.downT && !(e.target.invis > 0) ? e.target : null;
  const sight = (e.alert ? 220 : (S.kingdom === 3 && G.map.kind === 'world' ? 70 : 95)) * (e.ai === 'boss' ? 2 : 1);
  if (!tg || rng() < dt * 0.6) { const n = pickTarget(e, sight); if (n && (e.alert || los(e.x, e.y - 4, n.x, n.y - 4))) { tg = n; if (!e.alert) { e.alert = true; txt(e.x, e.y - 22, '!', '#ffd040', true); alertNear(e); } } }
  e.target = tg;
  if (!tg) { // vagar perto de casa
    if (!e.wander || e.wander.t <= 0) e.wander = { t: rand(1.5, 3.5), x: e.home.x + rand(-40, 40), y: e.home.y + rand(-40, 40) };
    e.wander.t -= dt; const dx = e.wander.x - e.x, dy = e.wander.y - e.y, d = Math.hypot(dx, dy);
    if (d > 6) steer(e, dx / d * 0.4, dy / d * 0.4, dt); else steer(e, 0, 0, dt); return;
  }
  const dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
  e.face = e.ai === 'shield' ? e.face + angDiff(ang, e.face) * Math.min(1, dt * 3) : ang;
  if (e.ai === 'boss') return bossAI(e, dt, tg, d, ang);
  const melee = e.ai === 'melee' || e.ai === 'shield' || e.ai === 'swarm' || e.ai === 'guard' || e.ai === 'charger';
  if (e.ai === 'charger' && e.cd <= 0 && d < 130 && d > 30 && los(e.x, e.y, tg.x, tg.y)) {
    e.cd = e.acd * 2.5; windup(e, tune.telegraph * 1.6, () => { e.charge = { a: ang, t: 0.55, hit: new Set() }; sfx('roar'); }, { line: ang, len: 120 }); return;
  }
  if (melee) {
    if (d > e.reach + tg.r) steer(e, dx / d, dy / d, dt);
    else { steer(e, 0, 0, dt); if (e.cd <= 0) { e.cd = e.acd * rand(0.9, 1.3); const a0 = ang, R = e.reach; windup(e, tune.telegraph * (e.big ? 1.4 : 1), () => { e.atkT = 0.2; sfx('swing'); fx({ k: 'slash', x: e.x, y: e.y - 6, ang: a0, R: R + 2, arc: 1.6, life: 0.15, c: '#ff9a8a' }); for (const t of G.ents) { if (t.team === e.team || t.dead || t.downT) continue; const dd = Math.hypot(t.x - e.x, t.y - e.y), aa = Math.atan2(t.y - e.y, t.x - e.x); if (dd < R + t.r + 6 && Math.abs(angDiff(aa, a0)) < 1.1) { hurt(t, e.dmg * (e.buffT > 0 ? 1.3 : 1), e, { kb: e.big ? 140 : 70 }); if (e.kind === 'troll' && t === P) { P.stun = 0.5; } } } }, { arc: a0, R }); } }
  } else {
    // à distância: manter distância e atirar
    const want = e.reach * 0.75;
    if (d > e.reach || !los(e.x, e.y - 4, tg.x, tg.y - 4)) steer(e, dx / d, dy / d, dt);
    else if (d < want * 0.55) steer(e, -dx / d, -dy / d, dt, 0.9);
    else { const side = (e.strafe = e.strafe || (rng() < 0.5 ? 1 : -1)); steer(e, -dy / d * 0.35 * side, dx / d * 0.35 * side, dt); }
    if (e.cd <= 0 && d < e.reach && los(e.x, e.y - 4, tg.x, tg.y - 4)) {
      e.cd = e.acd * rand(0.9, 1.3);
      if (e.ai === 'mage') { const tx = tg.x + tg.vx * 0.5, ty = tg.y + tg.vy * 0.5; const fire = e.kind === 'diabrete' || e.uniq === 2; fx({ k: 'tele', x: tx, y: ty, R: 22, life: tune.telegraph * 2, c: fire ? '#ff6030' : '#c070ff', fn: () => { if (e.dead) return; explode(tx, ty, 22, t => t.team !== e.team, e.dmg, fire ? '#ff7030' : '#c070ff', { src: e }); sfx(fire ? 'fire' : 'zap'); } }); e.atkT = 0.3; }
      else { windup(e, tune.telegraph * 0.7, () => { const lead = d / 220, a2 = Math.atan2(tg.y + tg.vy * lead - e.y, tg.x + tg.vx * lead - e.x); e.atkT = 0.2; sfx('arrow'); shoot(e, a2, E.web ? 160 : 220, e.dmg, { k: E.web ? 'web' : 'earrow', web: E.web, life: 1.4 }); }, { aim: 1 }); }
    }
  }
}
function guardAI(e, dt) {
  // patrulha com cone de visão; furtividade
  if (!e.route) e.route = [{ x: e.x, y: e.y }, freeSpot(e.x, e.y, 70, 30)]; if (e.ri === undefined) e.ri = 0;
  const wp = e.route[e.ri], dx = wp.x - e.x, dy = wp.y - e.y, d = Math.hypot(dx, dy);
  if (e.lookT > 0) { e.lookT -= dt; e.face += Math.sin(G.t * 2 + e.x) * dt * 1.5; steer(e, 0, 0, dt); } else if (d < 4) { e.ri = (e.ri + 1) % e.route.length; e.lookT = rand(1, 2.5); } else { steer(e, dx / d * 0.45, dy / d * 0.45, dt); e.face = Math.atan2(dy, dx); }
  const vr = (isNightScene() ? 70 : 95) * (S.kingdom === 3 ? 0.8 : 1);
  e.susp = Math.max(0, (e.susp || 0) - dt * 0.4);
  for (const t of [P, ...G.ents.filter(o => o.team === 'p' && o !== P && !o.dead)]) { if (t.dead || t.invis > 0 || t.downT) continue; const dd = dist(e, t), aa = Math.atan2(t.y - e.y, t.x - e.x); if (dd < vr && Math.abs(angDiff(aa, e.face)) < 0.65 && los(e.x, e.y - 4, t.x, t.y - 4)) { e.susp += dt * (dd < vr * 0.5 ? 2.2 : 1.2); if (e.susp >= 1) { e.alert = true; e.target = t; txt(e.x, e.y - 22, '!', '#ff4030', true); if (G.onAlarm) G.onAlarm(e); } } }
}
// chefes: padrões com fases e golpes telegrafados
function bossAI(e, dt, tg, d, ang) {
  const k = EK[e.kind].king, hpF = e.hp / e.mhp;
  if (e.phase === 1 && hpF < 0.66) { e.phase = 2; banner(EK[e.kind].n + ' se enfurece!'); sfx('roar'); shake(6); e.spd *= 1.15; e.acd *= 0.85; bossPhase(e); }
  if (e.phase === 2 && hpF < 0.33) { e.phase = 3; banner('Fase final!'); sfx('roar'); shake(8); e.spd *= 1.1; e.acd *= 0.85; bossPhase(e); }
  if (e.cd > 0) { const want = (k === 2 || k === 4) ? 90 : e.reach; if (d > want) steer(e, Math.cos(ang), Math.sin(ang), dt); else if (k === 2 || k === 4) { steer(e, -Math.sin(ang) * 0.6, Math.cos(ang) * 0.6, dt); } else steer(e, 0, 0, dt); return; }
  e.cd = e.acd * rand(1, 1.6); const moves = bossMoves(e, k), mv = pick(moves.filter(m => !m.min || d >= m.min).filter(m => !m.max || d <= m.max)) || moves[0]; mv.fn(e, tg, d, ang);
}
function bossPhase(e) { const k = EK[e.kind].king; const n = e.phase === 2 ? 2 : 3; const adds = { 0: 'lobo', 1: 'cavaleiro', 2: 'diabrete', 3: 'bandido', 4: 'aranha', 5: 'sombra', 6: 'urso', 9: 'oco', 8: 'bandido' }[k] || 'bandido'; for (let i = 0; i < n; i++) { const sp = freeSpot(e.x, e.y, 50, 20); G.ents.push(mkEnemy(adds, sp.x, sp.y, Math.max(1, e.lvl - 2), e.k, { alert: true, target: P })); } }
function bossMoves(e, k) {
  const slam = { max: 60, fn: (e2, tg, d, a) => windup(e2, tune.telegraph * 1.5, () => { explode(e2.x + Math.cos(a) * 18, e2.y + Math.sin(a) * 18, 34, t => t.team === 'p', e2.dmg * 1.3, '#ff9a6a', { src: e2 }); sfx('boom'); }, { circle: 34, cx: e2.x + Math.cos(a) * 18, cy: e2.y + Math.sin(a) * 18 }) };
  const combo = { max: 50, fn: (e2, tg, d, a) => { for (let i = 0; i < 3; i++) G.zones.push({ t: 0, at: i * 0.42, fn: () => { if (e2.dead) return; const a2 = Math.atan2(P.y - e2.y, P.x - e2.x); windup(e2, tune.telegraph * 0.8, () => { fx({ k: 'slash', x: e2.x, y: e2.y - 8, ang: a2, R: 30, arc: 2, life: 0.15, c: '#ff9a8a' }); sfx('swing'); for (const t of ents('p')) if (dist(t, e2) < 34 + t.r && Math.abs(angDiff(Math.atan2(t.y - e2.y, t.x - e2.x), a2)) < 1.1) hurt(t, e2.dmg, e2, { kb: 120 }); }, { arc: a2, R: 30 }); } }); } };
  const charge = { min: 40, fn: (e2, tg, d, a) => windup(e2, tune.telegraph * 1.6, () => { e2.charge = { a, t: 0.6, hit: new Set(), spd: 260 }; sfx('roar'); }, { line: a, len: 150 }) };
  const rain = { fn: (e2, tg) => { for (let i = 0; i < 5 + e2.phase * 2; i++) { const x = tg.x + rand(-50, 50), y = tg.y + rand(-40, 40); fx({ k: 'tele', x, y, R: 16, life: 0.8 + i * 0.12, c: k === 2 ? '#ff6030' : k === 0 ? '#a8eaff' : k === 5 ? '#80f0ff' : '#ffe080', fn: () => explode(x, y, 16, t => t.team === 'p', e2.dmg * 0.9, k === 2 ? '#ff7030' : k === 0 ? '#a8eaff' : '#80f0ff', { src: e2 }) }); } } };
  const volley = { fn: (e2, tg, d, a) => windup(e2, tune.telegraph, () => { const n = 5 + e2.phase * 2; for (let i = 0; i < n; i++) shoot(e2, a + (i - (n - 1) / 2) * 0.14, 200, e2.dmg * 0.7, { k: k === 2 ? 'efire' : 'earrow', life: 1.6 }); sfx(k === 2 ? 'fire' : 'arrow'); }, { aim: 1 }) };
  const ringShot = { fn: (e2) => windup(e2, tune.telegraph * 1.2, () => { const n = 12 + e2.phase * 4; for (let i = 0; i < n; i++) shoot(e2, i / n * TAU + G.t, 140, e2.dmg * 0.6, { k: k === OC ? 'ghost' : k === 0 ? 'eice' : 'efire', life: 2.2, slow: k === 0 }); sfx('magic'); }, { circle: 20, cx: e2.x, cy: e2.y }) };
  const blink = { fn: (e2, tg) => { burst(e2.x, e2.y - 8, '#5a5470', 14, 60); const sp = freeSpot(tg.x, tg.y, 30, 22); e2.x = sp.x; e2.y = sp.y; burst(e2.x, e2.y - 8, '#5a5470', 14, 60); sfx('tele'); e2.cd = 0.35; e2.invis = 0; } };
  const summon = { fn: (e2) => { if (G.ents.filter(o => o.team === 'e' && !o.dead).length > 7) return; bossPhase(e2); } };
  const roots = { fn: (e2, tg) => { for (let i = 0; i < 3; i++) { const x = tg.x + rand(-20, 20), y = tg.y + rand(-16, 16); fx({ k: 'tele', x, y, R: 18, life: 0.9, c: '#7ac850', fn: () => { explode(x, y, 18, t => t.team === 'p', e2.dmg * 0.7, '#7ac850', { src: e2 }); if (Math.hypot(P.x - x, P.y - y) < 20 && P.roll <= 0) P.root = 1.2; } }); } } };
  const heal = { fn: (e2) => { if (e2.healed >= e2.phase) return; e2.healed = (e2.healed || 0) + 1; windup(e2, 1.2, () => { e2.hp = Math.min(e2.mhp, e2.hp + e2.mhp * 0.08); txt(e2.x, e2.y - 30, '+cura', '#7be06a'); sfx('heal'); }, { circle: 24, cx: e2.x, cy: e2.y, heal: 1 }); } };
  switch (k) {
    case 0: return [slam, combo, charge, ringShot, e.phase > 1 ? summon : slam];
    case 1: return [combo, slam, charge, summon, { fn: (e2) => { e2.guard = 2.5; txt(e2.x, e2.y - 30, 'Guarda!', '#ffd040'); } }];
    case 2: return [volley, rain, ringShot, blink, e.phase > 1 ? summon : rain];
    case 3: return [blink, combo, volley, { fn: (e2) => { e2.invis = 2; e2.cd = 0.5; } }, e.phase > 1 ? summon : blink];
    case 4: return [volley, roots, heal, rain, e.phase > 1 ? summon : volley];
    case 5: return [blink, combo, { fn: (e2) => { e2.invis = 1.5; e2.cd = 0.4; } }, volley, e.phase > 1 ? summon : combo];
    case 6: return [slam, charge, slam, combo, e.phase > 1 ? summon : ringShot];
    case OC: return [slam, combo, ringShot, rain, charge, summon, blink];
    default: return [slam, combo, charge, volley, rain];
  }
}
function allyAI(e, dt) {
  if (e.life !== undefined) { e.life -= dt; if (e.life <= 0) { e.dead = true; burst(e.x, e.y - 6, '#ffd040', 10, 50); return; } }
  if (e.uniq === 4 && e.cd <= 0) { const hurtA = G.ents.find(a => a.team === 'p' && !a.dead && !a.downT && a.hp < a.mhp * 0.6 && dist(a, e) < 100); if (hurtA) { e.cd = 3; hurtA.hp = Math.min(hurtA.mhp, hurtA.hp + hurtA.mhp * 0.15); txt(hurtA.x, hurtA.y - 20, '+', '#7be06a'); burst(hurtA.x, hurtA.y - 6, '#9af07a', 6, 30); return; } }
  const tg = pickTarget(e, 150);
  if (!tg) { const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy); if (d > 36) steer(e, dx / d, dy / d, dt); else steer(e, 0, 0, dt); return; }
  const dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx); e.face = ang;
  if (e.ai === 'aranged') {
    if (d > e.reach) steer(e, dx / d, dy / d, dt); else if (d < 40) steer(e, -dx / d, -dy / d, dt); else steer(e, 0, 0, dt);
    if (e.cd <= 0 && d < e.reach) { e.cd = e.acd; e.atkT = 0.2; if (e.uniq === 2) { fx({ k: 'tele', x: tg.x, y: tg.y, R: 18, life: 0.6, c: '#ff6030', fn: () => explode(tg.x, tg.y, 18, t => t.team === 'e', e.dmg, '#ff7030', { src: e }) }); } else if (e.uniq === 4) { tg.root = 1.5; hurt(tg, e.dmg, e); fx({ k: 'tele', x: tg.x, y: tg.y, R: 12, life: 0.3, c: '#7ac850' }); } else shoot(e, ang, 240, e.dmg, { k: 'arrow' }); }
  } else {
    if (d > e.reach + tg.r) steer(e, dx / d, dy / d, dt); else { steer(e, 0, 0, dt); if (e.cd <= 0) { e.cd = e.acd; e.atkT = 0.2; fx({ k: 'slash', x: e.x, y: e.y - 6, ang, R: e.reach, arc: 1.5, life: 0.12, c: '#d0e8ff' }); hurt(tg, e.dmg * (e.buffT > 0 ? 1 + e.buffDmg : 1), e, { kb: 40 }); if (e.uniq === 0) { tg.slowT = 2; tg.slow = 0.5; } } }
  }
}
// habilidade do animal da casa (nível 5)
function petSkill(e, tg) {
  const k = S.kingdom, Pt = PET(), near = ents('e').filter(o => dist(o, e) < 75), a = Math.atan2(tg.y - e.y, tg.x - e.x);
  txt(e.x, e.y - 18, Pt.sk + '!', KING[k].color);
  if (k === 2) { sfx('fire'); for (let i = 0; i < 14; i++) G.zones.push({ t: 0, at: i * 0.03, fn: () => shoot(e, a + rand(-0.35, 0.35), rand(150, 200), e.dmg * 0.5, { k: 'fire', life: 0.5, pierce: 2, onHit: (p, o) => { o.burn = 3; o.burnD = 4 + S.lvl; } }) }); return; }
  if (k === 3) { sfx('bite'); for (const o of near) { o.poison = 5; o.poisonD = 3 + S.lvl * 0.8; o.slowT = 2; o.slow = 0.6; } burst(e.x, e.y - 4, '#7ae05a', 14, 50); return; }
  if (k === 4) { e.kbx += Math.cos(a) * 260; e.kby += Math.sin(a) * 260; for (const o of near) if (dist(o, tg) < 30) { hurt(o, e.dmg * 1.8, e, { kb: 160 }); o.stun = 0.8; } return; }
  if (k === 5) { for (let i = 0; i < 6; i++) G.zones.push({ t: 0, at: i * 0.1, fn: () => { const o = pick(near.filter(q => !q.dead)) ; if (o) { hurt(o, e.dmg * 0.8, e); o.slowT = 2; o.slow = 0.5; burst(o.x, o.y - 8, '#2e2a40', 6, 40); } } }); return; }
  if (k === 6) { sfx('boom'); shake(3); ring(e.x, e.y, 50, '#c8a070', 0.4); for (const o of near) if (dist(o, e) < 50) { hurt(o, e.dmg * 1.5, e, { kb: 90 }); o.stun = 1.2; } return; }
  sfx(k === 1 ? 'roar' : 'howl'); ring(e.x, e.y, 70, k === 1 ? '#ffd040' : '#c8d8ff', 0.6);
  for (const o of near) { o.slowT = 3; o.slow = 0.5; o.fear = 1.2; if (k === 1) o.stun = Math.max(o.stun || 0, 0.6); }
}
function wolfAI(e, dt) {
  if (e.downT > 0) { e.downT -= dt; e.vx = e.vy = 0; if (e.downT <= 0) { e.downT = 0; e.hp = e.mhp * 0.5; txt(e.x, e.y - 16, S.wolf.name + ' voltou!', '#7be06a'); } return; }
  e.howlCd -= dt; e.packCd -= dt;
  let tg = (S.wolf.cmd === 'stay') ? null : (P.wolfTarget && !P.wolfTarget.dead && !P.wolfTarget.downT ? P.wolfTarget : pickTarget(P, 170) || pickTarget(e, 150));
  if (tg && dist(tg, P) > 240) tg = null;
  if (!tg && G.combatT <= 0) e.hp = Math.min(e.mhp, e.hp + e.mhp * 0.04 * dt);
  if (S.lvl >= 5 && e.howlCd <= 0 && tg && ents('e').filter(o => dist(o, e) < 70).length >= 2) { e.howlCd = 14; petSkill(e, tg); }
  if (S.lvl >= 10 && e.packCd <= 0 && tg) { e.packCd = 30; for (let i = 0; i < 2; i++) { const sp = freeSpot(e.x, e.y, 20, 6); const sw = mkEnt({ kind: 'spirit', x: sp.x, y: sp.y, team: 'p', ai: 'amelee', hp: e.mhp * 0.5, mhp: e.mhp * 0.5, dmg: e.dmg * 0.7, spd: 90, reach: 14, acd: 0.7, r: 4, look: { sp: PET().sp, tint: '#a8d8ff' }, life: 12 }); G.ents.push(sw); burst(sp.x, sp.y - 6, '#a8d8ff', 10, 40); } txt(e.x, e.y - 18, 'Matilha!', '#a8d8ff'); }
  if (!tg) { const fx2 = P.x - Math.cos(P.face) * 18, fy = P.y - Math.sin(P.face) * 18 + 6, dx = fx2 - e.x, dy = fy - e.y, d = Math.hypot(dx, dy); if (d > 90 && G.map.kind === 'world') { const sp = freeSpot(P.x, P.y, 20, 10); e.x = sp.x; e.y = sp.y; } if (d > 10) steer(e, dx / d, dy / d, dt, d > 40 ? 1.2 : 0.7); else steer(e, 0, 0, dt); return; }
  const dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy) || 1; e.face = Math.atan2(dy, dx);
  if (d > e.reach + tg.r) { steer(e, dx / d, dy / d, dt, d < 50 ? 1.6 : 1.25); if (d < 40 && e.cd <= 0) { e.kbx += dx / d * 120; e.kby += dy / d * 120; } } else { steer(e, -dy / d * 0.3, dx / d * 0.3, dt); if (e.cd <= 0) { e.cd = e.acd; e.atkT = 0.2; sfx('bite'); hurt(tg, e.dmg * (e.buffT > 0 ? 1 + e.buffDmg : 1) * (1 + eqAfx('wolf') / 100), e, { kb: 30 }); if (S.lvl >= 15 && rng() < 0.2) { tg.stun = Math.max(tg.stun, 0.6); txt(tg.x, tg.y - 22, 'derrubou', '#c8d8ff'); } } }
}
// ---------- atualização geral das entidades ----------
function updEnts(dt) {
  for (const e of G.ents) {
    if (e.dead) continue;
    e.anim += dt; e.flash = Math.max(0, e.flash - dt); e.inv = Math.max(0, e.inv - dt); e.cd -= dt; e.atkT -= dt; e.buffT = Math.max(0, (e.buffT || 0) - dt); e.guard = Math.max(0, (e.guard || 0) - dt);
    if (e.invis > 0 && e !== P) e.invis -= dt;
    // estados
    if (e.burn > 0) { e.burn -= dt; e.burnTk = (e.burnTk || 0) - dt; if (e.burnTk <= 0) { e.burnTk = 0.5; hurt(e, (e.burnD || 5) * 0.5, null, { dot: 1, silent: false }); part(e.x, e.y - 8, 0, -20, '#ff8030', 0.4, 1); } }
    if (e.poison > 0) { e.poison -= dt; e.poiTk = (e.poiTk || 0) - dt; if (e.poiTk <= 0) { e.poiTk = 0.5; hurt(e, (e.poisonD || 4) * 0.5, null, { dot: 1 }); part(e.x, e.y - 8, 0, -15, '#7ae05a', 0.4, 1); } }
    if (e.bleed > 0) { e.bleed -= dt; e.blTk = (e.blTk || 0) - dt; if (e.blTk <= 0) { e.blTk = 0.5; hurt(e, (e.bleedD || 4) * 0.5, null, { dot: 1 }); part(e.x, e.y - 6, rand(-10, 10), 10, '#d01a2a', 0.4, 1); } }
    if (e.stone > 0) { e.stone -= dt; if (Math.random() < 0.2) part(e.x + rand(-5, 5), e.y - rand(0, 14), 0, -8, '#b8a080', 0.5, 1); }
    if (e.dead) continue;
    if (e.slowT > 0) e.slowT -= dt;
    if (e.fear > 0) e.fear -= dt;
    let frozen = false; if (e.freeze > 0) { e.freeze -= dt; frozen = true; } if (e.stun > 0) { e.stun -= dt; frozen = true; } if (e.root > 0) { e.root -= dt; }
    // empurrão
    if (Math.abs(e.kbx) + Math.abs(e.kby) > 1) { moveEnt(e, e.kbx * dt, e.kby * dt); e.kbx *= Math.pow(0.0005, dt); e.kby *= Math.pow(0.0005, dt); }
    if (e === P || e.ai === 'none') continue;
    if (frozen) { e.vx = e.vy = 0; continue; }
    if (e.charge) { const c = e.charge; c.t -= dt; const sp = c.spd || 230; const ox = e.x, oy = e.y; moveEnt(e, Math.cos(c.a) * sp * dt, Math.sin(c.a) * sp * dt); part(e.x, e.y, 0, 0, '#c8b890', 0.3, 1); for (const t of G.ents) if (t.team !== e.team && !t.dead && !c.hit.has(t) && dist(t, e) < e.r + t.r + 4) { c.hit.add(t); hurt(t, e.dmg * 1.4, e, { kb: 180 }); } if (c.t <= 0 || (ox === e.x && oy === e.y)) { e.charge = null; if (ox === e.x && oy === e.y) { e.stun = 0.8; shake(3); txt(e.x, e.y - 22, 'tonto', '#ffd040'); } } continue; }
    if (e.fear > 0 && e.team === 'e') { const a = Math.atan2(e.y - P.y, e.x - P.x); steer(e, Math.cos(a), Math.sin(a), dt, 0.7); }
    else if (e.team === 'e' || G.title) enemyAI(e, dt);
    else if (e.ai === 'wolf') wolfAI(e, dt);
    else if (e.ai === 'heroine') heroineAI(e, dt);
    else allyAI(e, dt);
    if (e.root > 0) { e.vx = e.vy = 0; }
    moveEnt(e, e.vx * dt, e.vy * dt);
    if (tileAt(e.x, e.y) === T.LAVA && e.sp !== 'imp' && e.kind !== 'diabrete') { e.burn = 1; e.burnD = 10; }
    // pose
    const mv = Math.hypot(e.vx, e.vy); e.pose = e.atkT > 0 || e.wind ? 'a' : mv > 8 ? 'w' : 'i';
  }
  // remove mortos (exceto lobo/herói)
  G.ents = G.ents.filter(e => !e.dead || e === P);
}
// ---------- loot ----------
function dropLoot(t) {
  const E = EK[t.kind]; if (!E) return;
  const gold = Math.round((2 + t.lvl * 1.5) * (E.xp / 8) * rand(0.6, 1.4) * (S.kingdom === 1 ? 1.5 : 1));
  if (rng() < 0.65) G.fx.push({ k: 'loot', type: 'gold', v: gold, x: t.x + rand(-6, 6), y: t.y + rand(-4, 4), t: 0, life: 30 });
  const ich = t.ai === 'boss' ? 1 : t.elite ? 0.6 : E.big ? 0.5 : 0.06;
  if (rng() < ich) { const it = genItem(Math.max(1, Math.round(t.lvl)), t.ai === 'boss' ? 3 : t.elite ? 1 : 0); G.fx.push({ k: 'loot', type: 'item', it, x: t.x + rand(-8, 8), y: t.y + rand(-6, 6), t: 0, life: 60 }); }
  if (rng() < (t.elite ? 0.4 : 0.035)) G.fx.push({ k: 'loot', type: 'potion', x: t.x + rand(-6, 6), y: t.y, t: 0, life: 40 });
}
