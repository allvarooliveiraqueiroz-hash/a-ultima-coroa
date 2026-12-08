// PROTOTYPE - NOT FOR PRODUCTION
// Campanha: itens, níveis, fama, dias, IA dos reinos, Maré Cinzenta, salvar/carregar.
// ---------- itens ----------
function rollR(minR, bonus) { const w = [52, 28, 13, 5.5, 1.5].map((v, i) => i < minR ? 0 : v * (1 + bonus * i * 0.3)); const t = w.reduce((a, b) => a + b); let x = rng() * t; for (let i = 0; i < 5; i++) { x -= w[i]; if (x <= 0) return i; } return 4; }
function genItem(lvl, minR, slot, forceR) {
  const r = forceR !== undefined ? forceR : rollR(minR || 0, S ? S.up.ferreiro : 0); const c = S.cls;
  slot = slot || (rng() < 0.45 ? 'arma' : rng() < 0.6 ? 'armadura' : 'amuleto');
  const base = pick(slot === 'arma' ? WN[c] : slot === 'armadura' ? AN[c] : TN);
  const name = r < 4 ? base + ' ' + SUF[r] : base + ' "' + pick(LEG) + '"';
  const it = { id: S.nid++, slot, r, lvl, name };
  if (slot === 'arma') it.atk = Math.round((6 + lvl * 2.4) * RAR[r].m);
  else if (slot === 'armadura') it.hp = Math.round((16 + lvl * 7) * RAR[r].m);
  if (r >= 1 || slot === 'amuleto') { const keys = Object.keys(AFX); it.afx = pick(keys); it.av = Math.round((3 + r * 3 + lvl * 0.3) * (slot === 'amuleto' ? 1.5 : 1)); if (it.afx === 'ls') it.av = Math.max(1, Math.round(it.av * 0.5)); }
  it.price = Math.round(((it.atk || 0) * 4 + (it.hp || 0) * 1.4 + (it.av || 0) * 6 + 10) * (1 + r * 0.5)); return it;
}
function genShop() { const a = []; for (let i = 0; i < 5; i++) a.push(genItem(S.lvl + ri(0, 1), 0, i < 2 ? 'arma' : i < 4 ? 'armadura' : 'amuleto')); return a; }
const itemStat = it => [it.atk ? `Dano +${it.atk}` : '', it.hp ? `Vida +${it.hp}` : '', it.afx ? AFX[it.afx].f(it.av) : ''].filter(Boolean).join(' • ');
const itemLine = it => `<b style="color:${RAR[it.r].c}">${esc(it.name)}</b><small>${RAR[it.r].n} • nv ${it.lvl} • ${itemStat(it)}</small>`;
function addItem(it) { if (S.inv.length >= 20) { const g = Math.round(it.price / 3); S.gold += g; return `${it.name} (mochila cheia, vendido por ${g})`; } S.inv.push(it); return null; }
function itemScore(it) { return (it.atk || 0) * 3 + (it.hp || 0) + (it.av || 0) * 4; }
// ---------- níveis e fama ----------
function gainXp(x) {
  if (!S || S.lvl >= MAXLVL) return; S.xp += Math.round(x);
  while (S.lvl < MAXLVL && S.xp >= XPN(S.lvl)) {
    S.xp -= XPN(S.lvl); S.lvl++; S.sp++; sfx('level');
    if (P) { P.mhp = pMaxHp(); P.hp = P.mhp; txt(P.x, P.y - 30, 'NÍVEL ' + S.lvl + '!', '#ffd040', true); ring(P.x, P.y, 40, '#ffd040', 0.6); }
    const nsk = CLS[S.cls].sk.filter(id => SK[id].ul === S.lvl).map(id => SK[id].n);
    toast(`Nível ${S.lvl}! +1 ponto de habilidade` + (nsk.length ? ` • Nova: ${nsk.join(', ')}` : '') + (S.lvl === 5 ? ` • ${S.wolf.name} aprendeu Uivo` : S.lvl === 10 ? ` • ${S.wolf.name} chama a Matilha` : S.lvl === 15 ? ` • ${S.wolf.name} derruba inimigos` : ''));
  }
  if (S.lvl >= MAXLVL) S.xp = 0;
}
function gainFame(f) { S.fame += Math.round(f); const ups = []; while (RANKS[S.rank + 1] && S.fame >= RANKS[S.rank + 1].f) { S.rank++; ups.push(S.rank); } ups.forEach(r => rankDialog(r)); if (ups.length && P) P.look = playerLook(); return ups; }
function rankDialog(r) {
  const K = KING[S.kingdom]; sfx('rank');
  if (r === 6) { const old = S.kings[S.kingdom]; S.kings[S.kingdom] = 'Rei ' + S.name; dialog('VIDA LONGA AO REI!', `<p>${esc(old)}, impressionado com seus feitos, se ajoelha e coloca a coroa de ${K.name} na sua cabeça.</p><p><b>Você agora é o REI de ${K.name}!</b> Seu poder do reino ficou mais forte, seu exército pode ter ${ARMYCAP[6]} tropas e você pode invadir qualquer castelo vizinho.</p>`, [{ t: 'Governar!', c: 'grn' }]); }
  else dialog('Promovido a ' + RANKS[r].n + '!', `<p>Sua fama se espalha por ${K.name}. ${UNLOCK[r]}</p>`, [{ t: 'Ótimo!', c: 'grn' }]);
}
// ---------- campanha ----------
const cityCount = k => S.owners.filter(o => o === k).length;
const aliveCount = () => S.alive.filter(Boolean).length;
function armyCount() { return Object.values(S.army).reduce((a, b) => a + b, 0); }
function newCampaign(o) {
  S = { v: 3, name: o.name, kingdom: o.k, cls: o.c, skin: o.skin, hair: o.hair, hairS: o.hairS, fem: !!o.fem, scarf: !!o.scarf, ninja: !!o.ninja, outfit: o.outfit || {}, diff: o.diff, lvl: 1, xp: 0, sp: 1, sk: {}, tal: {}, fame: 0, rank: 0, gold: 80, potions: 2, bonusHp: 0,
    day: 1, dayT: 0.18, nid: 1, inv: [], eq: { arma: null, armadura: null, amuleto: null }, army: { lanceiro: 0, besteiro: 0, cavaleiro: 0, uniq: 0 },
    up: { muralhas: 0, fazendas: 0, quartel: 0, ferreiro: 0, templo: 0, canil: 0 }, owners: CITIES.map(c => c.k), alive: KING.map(() => true), kings: KING.map(k => k.king),
    power: KING.map(() => 60), threats: [], lordDead: {}, log: [], shop: [], done: false, wseed: (o.seed || Math.floor(Math.random() * 1e9)) >>> 0,
    pois: {}, explored: '', pos: null, wolf: { has: false, name: o.wolfName || (PETS[o.k] || PETS[0]).nm, hp: null, cmd: 'follow', c: (PETS[o.k] || PETS[0]).tint }, tide: 0, tideKingDead: false, arenaBest: 0, stats: { kills: 0, bosses: 0 }, quest: 0, hp: null, story: { ch: 0, joined: false, f: {} } };
  S.sk[CLS[S.cls].sk[0]] = 1; S.sp = 0;
  S.eq.arma = genItem(1, 0, 'arma', 0); S.eq.armadura = genItem(1, 0, 'armadura', 0); S.shop = genShop(); S.potions = Math.min(2, potMax());
  return S;
}
function save() {
  if (!S || S.arenaOnly) return;
  if (WORLD && WORLD.explored) S.explored = packBits(WORLD.explored);
  if (P && G && G.map === WORLD) { S.pos = { x: P.x, y: P.y }; S.hp = P.hp; }
  if (G && G.wolfE && G.map === WORLD) S.wolf.hp = G.wolfE.downT ? null : G.wolfE.hp;
  lsSet(KEY, JSON.stringify(S));
}
function loadS() { try { const r = lsGet(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
function packBits(a) { let s = ''; for (let i = 0; i < a.length; i += 8) { let b = 0; for (let k = 0; k < 8; k++) if (a[i + k]) b |= 1 << k; s += String.fromCharCode(b); } return btoa(s); }
function unpackBits(str, n) { const a = new Uint8Array(n); if (!str) return a; try { const s = atob(str); for (let i = 0; i < s.length; i++) { const b = s.charCodeAt(i); for (let k = 0; k < 8; k++) if (b & (1 << k)) a[i * 8 + k] = 1; } } catch (e) { } return a; }
function logE(s) { S.log.push('Dia ' + S.day + ': ' + s); if (S.log.length > 50) S.log.shift(); }
function income() { let i = tune.incomeBase + cityCount(S.kingdom) * tune.incomePerCity + S.up.fazendas * 14; if (S.kingdom === 1) i = Math.round(i * 1.5); return Math.round(i); }
function garrison(c) { const o = S.owners[c]; const base = 8 + Math.min(14, Math.floor(S.day / 3)) + (CITIES[c].cap ? 5 : 0); return S.lordDead[c] ? base * 0.5 : base; }
function garrisonLabel(c) { const st = garrison(c); return S.lordDead[c] ? 'fraca (sem lorde)' : st > 18 ? 'muito forte' : st > 13 ? 'forte' : 'média'; }
function capture(c, k, ev) {
  const old = S.owners[c]; S.owners[c] = k; delete S.lordDead[c]; S.threats = S.threats.filter(t => t.city !== c);
  const m = `${CITIES[c].n} foi tomada por ${OWNC(k).name}.`; ev.push(m); logE(m);
  if (old !== OC && KING[old] && cityCount(old) === 0 && S.alive[old]) { S.alive[old] = false; const m2 = `O reino ${KING[old].name} caiu! ${S.kings[old]} perdeu a coroa. Restam ${aliveCount()} coroas.`; ev.push('<b>' + m2 + '</b>'); logE(m2); }
}
// força militar dos reinos cresce a cada dia; atacam vizinhos
function advanceDay(silent) {
  const ev = [], pk = S.kingdom, D = DIFF[S.diff]; S.day++;
  const inc = income(); S.gold += inc; ev.push(`Impostos do reino: +${inc} de ouro.`);
  // ameaças vencidas
  for (const th of S.threats.slice()) {
    th.days--; if (th.days > 0) continue;
    S.threats.splice(S.threats.indexOf(th), 1); const c = th.city; if (S.owners[c] !== pk) continue;
    const hold = tune.wallsBase + S.up.muralhas * 0.12 + armyCount() * 0.01;
    if (rng() < hold) { const m = `As muralhas de ${CITIES[c].n} resistiram ao ataque de ${OWNC(th.by).name}!`; ev.push(m); logE(m); if (th.by !== OC) S.power[th.by] *= 0.8; }
    else capture(c, th.by, ev);
  }
  for (const k of HK) if (S.alive[k] && k !== pk) S.power[k] += 10 + cityCount(k) * 6 * D.ai;
  // coalizão contra o jogador
  const coal = cityCount(pk) >= tune.coalitionCities;
  if (coal && !S.coalWarned) { S.coalWarned = true; ev.push('<b style="color:#ff8a7a">Os reis temem seu poder e formaram uma coalizão contra você!</b>'); logE('Coalizão formada contra você.'); }
  const maxThreats = 1 + Math.floor(S.day / 12) + (coal ? 1 : 0) + (S.diff);
  for (const k of HK) {
    if (!S.alive[k] || k === pk || rng() > tune.aiAttackChance * D.ai * (coal ? 1.25 : 1)) continue;
    const tg = CITIES.map((c, i) => i).filter(i => S.owners[i] !== k && ADJ[i].some(j => S.owners[j] === k) && (!CITIES[i].cap || cityCount(S.owners[i]) === 1 || S.owners[i] === OC));
    if (!tg.length) continue;
    // prefere o jogador se houver coalizão
    const w = tg.map(i => (S.owners[i] === pk ? (coal ? 3 : 1.2) : 1) * (S.owners[i] === OC ? 0.5 : 1));
    let r = rng() * w.reduce((a, b) => a + b), c = tg[0]; for (let q = 0; q < tg.length; q++) { r -= w[q]; if (r <= 0) { c = tg[q]; break; } }
    const o = S.owners[c];
    if (o === pk) { if (S.day > 3 && S.threats.length < maxThreats && !S.threats.some(t => t.city === c)) { S.threats.push({ city: c, by: k, days: tune.threatDays }); const m = `${KING[k].name} marcha contra ${CITIES[c].n}! Defenda em ${tune.threatDays} dias ou ela pode cair.`; ev.push('<b style="color:#ff8a7a">' + m + '</b>'); logE(m); } }
    else { const p = tune.aiCapture + (S.power[k] - (o !== OC ? S.power[o] : 120)) * 0.002 + (cityCount(k) - (o !== OC ? cityCount(o) : 3)) * 0.04; if (rng() < p) { capture(c, k, ev); S.power[k] *= 0.85; } }
  }
  // Maré Cinzenta
  if (!S.tide && (S.day >= tune.tideDay || aliveCount() <= 2)) { S.tide = 1; ev.push('<b style="color:#a8eaff">A MARÉ CINZENTA DESPERTOU. Os Ocos do Rei Cinzento saem dos Ermos no sudeste. Nenhum trono estará seguro.</b>'); logE('A Maré Cinzenta despertou.'); dialog('A Maré Cinzenta', `<p>Nos Ermos do sudeste, a Cidadela Cinzenta se abriu. O <b>Rei Cinzento</b> e seus Ocos marcham sobre os cinco reinos.</p><p>Para ser o último rei, você precisará derrubar as outras coroas <b>e</b> destruir o Rei Cinzento em sua cidadela.</p>`, [{ t: 'Que venham', c: 'red' }]); }
  if (S.tide && !S.tideKingDead) {
    S.tide++;
    if (rng() < 0.45 + S.tide * 0.02) { const tg = CITIES.map((c, i) => i).filter(i => S.owners[i] !== OC && (Math.hypot(CITIES[i].x - CITADEL.x, CITIES[i].y - CITADEL.y) < 30 || ADJ[i].some(j => S.owners[j] === OC)) && !CITIES[i].cap); if (tg.length) { const c = pick(tg); if (S.owners[c] === pk) { if (!S.threats.some(t => t.city === c)) { S.threats.push({ city: c, by: OC, days: tune.threatDays }); ev.push(`<b style="color:#a8eaff">Os Ocos marcham contra ${CITIES[c].n}!</b>`); } } else if (rng() < 0.6) capture(c, OC, ev); } }
  }
  S.shop = genShop(); for (const id in S.pois) { const p = S.pois[id]; if (p.cleared && p.respawn && S.day >= p.respawn) { p.cleared = false; } }
  save(); return ev;
}
function checkEnd() {
  if (S.done) return false;
  if (cityCount(S.kingdom) === 0) { S.done = true; save(); sfx('lose'); dialog('Seu reino caiu', `<p>${KING[S.kingdom].name} não tem mais cidades. A coroa foi perdida.</p><p>Dias: ${S.day} • Nível ${S.lvl} • Fama ${S.fame}</p><p>Mas toda lenda pode recomeçar...</p>`, [{ t: 'Novo jogo', c: 'grn', fn: () => { lsDel(KEY); goTitle(); newGameFlow(); } }, { t: 'Tela inicial', c: 'dk', fn: () => { lsDel(KEY); goTitle(); } }]); return true; }
  const others = HK.filter(k => k !== S.kingdom && S.alive[k]).length;
  if (others === 0 && S.tideKingDead) { S.done = true; save(); sfx('win'); dialog('A ÚLTIMA COROA É SUA', `<p>Todos os outros reis caíram e o Rei Cinzento virou pó. <b>${esc(S.name)}</b>, que começou como um simples plebeu com um lobo ferido ao lado, agora governa os cinco reinos do Trono de Cinzas.</p><p>Dias: ${S.day} • Nível ${S.lvl} • Fama ${S.fame} • Dificuldade ${DIFF[S.diff].n}</p>`, [{ t: 'Continuar explorando', c: 'grn' }, { t: 'Novo jogo', c: 'dk', fn: () => { lsDel(KEY); goTitle(); newGameFlow(); } }]); return true; }
  if (others === 0 && !S.tide) { S.tide = 1; dialog('Só resta uma ameaça', `<p>As outras coroas caíram. Mas dos Ermos sobe a fumaça cinza: o <b>Rei Cinzento</b> despertou. Destrua-o na Cidadela Cinzenta para ser o último rei.</p>`, [{ t: 'Para a Cidadela!', c: 'red' }]); }
  return false;
}
