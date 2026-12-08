// PROTOTYPE - NOT FOR PRODUCTION
// História: a heroína da sua casa (companheira leal), capítulos com objetivo + seta guia, e o Quadro de Guerra (viagem rápida).
const HEROINES = [
  { n: 'Sigrid', t: 'Escudo do Norte', c: 'guerreiro', skin: '#f0c8a0', hair: '#e8e4d8', hairS: 'long', scarfc: '#8cc4f0', sp: 'Giro Glacial' },
  { n: 'Aurelia', t: 'Martelo do Leão', c: 'paladino', skin: '#e0b088', hair: '#e0b040', hairS: 'pony', scarfc: '#f0c040', sp: 'Luz do Leão' },
  { n: 'Ignia', t: 'Chama Viva', c: 'mago', skin: '#c88e62', hair: '#d03a2a', hairS: 'long', scarfc: '#ee5a3a', sp: 'Chuva de Brasas' },
  { n: 'Nerys', t: 'Lâmina da Maré', c: 'assassino', skin: '#e0b088', hair: '#1a1a1a', hairS: 'spiky', scarfc: '#d8282c', sp: 'Passo da Sombra' },
  { n: 'Lyra', t: 'Flecha da Floresta', c: 'arqueiro', skin: '#a06a44', hair: '#5a3a22', hairS: 'pony', scarfc: '#5ab04a', sp: 'Chuva de Flechas' },
  { n: 'Akane', t: 'Pétala Rubra', c: 'assassino', skin: '#f0c8a0', hair: '#1a1a1a', hairS: 'long', scarfc: '#d8282c', sp: 'Passo da Sombra' },
  { n: 'Hilda', t: 'Martelo da Montanha', c: 'paladino', skin: '#c88e62', hair: '#a03a2a', hairS: 'pony', scarfc: '#d09a5e', sp: 'Luz do Leão' },
];
function story() { if (!S.story) S.story = { ch: S.wolf && S.wolf.has ? 1 : 0, joined: !!(S.wolf && S.wolf.has), f: {} }; if (!S.story.f) S.story.f = {}; return S.story; }
function heroineDef() { return HEROINES[S.kingdom] || HEROINES[0]; }
let HLOOK = null, HLOOKK = '';
function heroineLook() {
  const H = heroineDef(), key = S.kingdom + ':' + Math.min(6, S.rank + 2);
  if (HLOOK && HLOOKK === key) return HLOOK;
  HLOOK = playerLook({ k: S.kingdom, c: H.c, skin: H.skin, hair: H.hair, hairS: H.hairS, rank: Math.min(5, S.rank + 3), fem: 1, scarf: 1, scarfc: H.scarfc, ninja: 1, accent: H.scarfc });
  if (H.c === 'assassino') HLOOK.head = 'hood'; HLOOKK = key; return HLOOK;
}
function heroinePortrait(sz) {
  const s = genHero16(heroineLook(), 0, 'i', 0), [c, g] = mkCv(sz, sz); g.imageSmoothingEnabled = false; const k = Math.max(1, Math.floor(sz / s.height));
  g.fillStyle = '#1a1424'; g.fillRect(0, 0, sz, sz); g.drawImage(rimShade(s), Math.round((sz - s.width * k) / 2), Math.round((sz - s.height * k) / 2), s.width * k, s.height * k);
  try { return c.toDataURL(); } catch (e) { return ''; }
}
// fala da heroína com retrato
function hSay(title, html, btns) {
  const H = heroineDef(), K = KING[S.kingdom], src = heroinePortrait(68);
  dialog(title, `<div style="display:flex;gap:12px;align-items:flex-start"><img src="${src}" width="68" height="68" style="image-rendering:pixelated;border:3px solid ${K.color};border-radius:6px;flex:none" alt=""><div><b style="color:${K.color}">${H.n}, ${H.t}</b>${html}</div></div>`, btns || [{ t: 'Vamos', c: 'grn' }]);
}
function heroineStats() { const L = S.lvl, c = 1 + S.up.quartel * 0.1; return { hp: Math.round((95 + L * 19) * c), dmg: (10 + L * 2.6) * c }; }
function mkHeroine(x, y) {
  const H = heroineDef(), st = heroineStats(), C = CLS[H.c];
  return mkEnt({ kind: 'heroine', x, y, team: 'p', ai: 'heroine', hp: st.hp, mhp: st.hp, dmg: st.dmg, spd: 88, reach: C.ranged ? 125 : 16, ranged: !!C.ranged, hcls: H.c, acd: C.ranged ? 0.75 : 0.55, r: 5, armor: 0.2, look: heroineLook(), downT: 0, spCd: 6 });
}
// coloca a heroína na cena (mundo, missões e arena)
function spawnHeroine(x, y) {
  if (!S || !story().joined) return null; const sp = freeSpot(x, y, 14, 4); const h = mkHeroine(sp.x, sp.y); G.heroE = h; G.ents.push(h); return h;
}
function heroineAI(e, dt) {
  const H = heroineDef();
  if (e.downT > 0) { e.downT -= dt; e.vx = e.vy = 0; if (e.downT <= 0) { e.downT = 0; e.hp = e.mhp * 0.5; txt(e.x, e.y - 18, H.n + ' levantou!', '#7be06a'); } return; }
  e.spCd -= dt;
  let tg = P.wolfTarget && !P.wolfTarget.dead && !P.wolfTarget.downT && !(P.wolfTarget.invis > 0) ? P.wolfTarget : pickTarget(P, 180) || pickTarget(e, 160);
  if (tg && dist(tg, P) > 260) tg = null;
  if (!tg && G.combatT <= 0) e.hp = Math.min(e.mhp, e.hp + e.mhp * 0.05 * dt);
  if (!tg) { // segue ao lado do herói (do lado oposto ao lobo)
    const a = (P.face || 0) + 2.3, fx2 = P.x + Math.cos(a) * 20, fy = P.y + Math.sin(a) * 14 + 4, dx = fx2 - e.x, dy = fy - e.y, d = Math.hypot(dx, dy);
    if (d > 110 && G.map.kind === 'world') { const sp = freeSpot(P.x, P.y, 20, 10); e.x = sp.x; e.y = sp.y; }
    if (d > 8) steer(e, dx / d, dy / d, dt, d > 40 ? 1.25 : 0.7); else steer(e, 0, 0, dt); return;
  }
  const dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx); e.face = ang;
  const K = KING[S.kingdom];
  if (e.spCd <= 0) { // golpe especial da heroína
    e.spCd = 11; e.atkT = 0.3; txt(e.x, e.y - 22, H.sp + '!', K.color);
    if (H.c === 'guerreiro') { fx({ k: 'nova', x: e.x, y: e.y - 4, R: 42, life: 0.4, c: '#c8e8ff' }); for (const o of ents('e')) if (dist(o, e) < 44) { hurt(o, e.dmg * 2, e, { kb: 90 }); o.slowT = 2.5; o.slow = 0.5; } shake(2); }
    else if (H.c === 'paladino') { sfx('heal'); fx({ k: 'nova', x: e.x, y: e.y - 4, R: 60, life: 0.5, c: '#ffe8a0' }); P.hp = Math.min(P.mhp, P.hp + P.mhp * 0.18); txt(P.x, P.y - 20, '+vida', '#7be06a'); if (G.wolfE && !G.wolfE.downT) G.wolfE.hp = Math.min(G.wolfE.mhp, G.wolfE.hp + G.wolfE.mhp * 0.25); for (const o of ents('e')) if (dist(o, e) < 60) hurt(o, e.dmg * 1.4, e, { kb: 60 }); }
    else if (H.c === 'mago') { for (let i = 0; i < 3; i++) { const x = tg.x + rand(-18, 18), y = tg.y + rand(-14, 14); fx({ k: 'tele', x, y, R: 22, life: 0.5 + i * 0.15, c: '#ff6030', fn: () => explode(x, y, 22, t => t.team === 'e', e.dmg * 1.4, '#ff7030', { src: e }) }); } }
    else if (H.c === 'assassino') { burst(e.x, e.y - 6, '#2a2632', 10, 40); const bx = tg.x + Math.cos(ang) * 12, by = tg.y + Math.sin(ang) * 10; if (!hitsWall(G.map, bx, by, 4)) { e.x = bx; e.y = by; } e.face = ang + Math.PI; hurt(tg, e.dmg * 3.2, e, { kb: 40 }); fx({ k: 'slash', x: tg.x, y: tg.y - 6, ang: ang + Math.PI, R: 18, arc: 2, life: 0.15, c: '#ff4a4a' }); e.invis = 1.4; tg.poison = 3; tg.poisonD = e.dmg * 0.4; }
    else { for (let i = -2; i <= 2; i++) shoot(e, ang + i * 0.14, 280, e.dmg * 1.1, { k: 'arrow', pierce: 1 }); }
    return;
  }
  if (e.ranged) {
    if (d > e.reach) steer(e, dx / d, dy / d, dt); else if (d < 55) steer(e, -dx / d, -dy / d, dt); else steer(e, -dy / d * 0.4, dx / d * 0.4, dt);
    if (e.cd <= 0 && d < e.reach + 10) { e.cd = e.acd; e.atkT = 0.2; if (H.c === 'mago') shoot(e, ang, 210, e.dmg * 1.15, { k: 'fire', life: 0.9 }); else shoot(e, ang, 270, e.dmg, { k: 'arrow' }); }
  } else {
    if (d > e.reach + tg.r) steer(e, dx / d, dy / d, dt, d < 50 ? 1.5 : 1.2);
    else { steer(e, -dy / d * 0.25, dx / d * 0.25, dt); if (e.cd <= 0) { e.cd = e.acd; e.atkT = 0.2; fx({ k: 'slash', x: e.x, y: e.y - 6, ang, R: e.reach + 2, arc: 1.6, life: 0.12, c: H.c === 'paladino' ? '#ffe8a0' : '#d0e8ff' }); hurt(tg, e.dmg, e, { kb: 40 }); if (H.c === 'assassino' && rng() < 0.35) { tg.poison = 3; tg.poisonD = e.dmg * 0.3; } } }
  }
}
// ---------- capítulos ----------
const nearestCity = (filter) => { let b = null, bd = 1e12; for (const c of WORLD.cities) { if (!filter(c.i)) continue; const d = (c.gx - P.x) ** 2 + (c.gy - P.y) ** 2; if (d < bd) { bd = d; b = c; } } return b; };
const nearestPoi = (filter) => { let b = null, bd = 1e12; for (const p of WORLD.pois) { if (!filter(p)) continue; const d = (p.x - P.x) ** 2 + (p.y - P.y) ** 2; if (d < bd) { bd = d; b = p; } } return b; };
const gate = c => c ? { x: c.gx, y: c.gy, n: CITIES[c.i].n } : null;
const enemyAdj = i => S.owners[i] !== S.kingdom && ADJ[i].some(j => S.owners[j] === S.kingdom);
const STORY = [
  { t: 'Prólogo: o animal ferido', obj: () => `Derrote os caçadores e solte ${PET().a} ${petN()} perto do castelo (siga a seta)`, tgt: () => S.wolfQ ? { x: S.wolfQ.x, y: S.wolfQ.y, n: petN(1) } : null, done: () => S.wolf.has,
    end: H => `<p>Ouvi o uivo de longe. Sou ${H.n}, da guarda de ${esc(S.kings[S.kingdom])}. O rei me mandou te vigiar... mas eu escolho te seguir.</p><p>Eu luto ao seu lado, onde você for. Ataque um inimigo e eu e ${S.wolf.name} vamos junto.</p>` },
  { t: 'Capítulo 1: conheça suas terras', obj: () => 'Abra o MAPA e entre numa cidade sua (portão, E)', tgt: () => gate(nearestCity(i => S.owners[i] === S.kingdom)), done: f => f.city,
    end: () => `<p>Essas são as nossas vilas. No <b>Mapa</b> você vê o <b>Quadro de Guerra</b>: de lá dá para <b>viajar na hora</b> até qualquer cidade nossa, ou até o portão de uma cidade inimiga vizinha.</p><p>Quando uma vila for atacada, ela pisca em vermelho e uma seta aponta o caminho.</p>`, rw: { gold: 60 } },
  { t: 'Capítulo 2: bandidos na estrada', obj: () => 'Destrua um acampamento de bandidos', tgt: () => { const p = nearestPoi(p => p.type === 'camp' && !(S.pois[p.id] && S.pois[p.id].cleared)); return p ? { x: p.x, y: p.y, n: 'Acampamento' } : null; }, done: f => f.camp,
    end: () => `<p>Bom trabalho. A cada vitória o povo fala mais seu nome. Com fama suficiente você vira <b>Escudeiro</b> e pode se infiltrar em cidades inimigas.</p>`, rw: { gold: 80, sp: 1 } },
  { t: 'Capítulo 3: nas sombras', obj: () => S.rank < 1 ? 'Ganhe fama (patrulhas, cavernas) até virar Escudeiro' : 'Infiltre uma cidade inimiga (roube o tesouro ou o lorde)', tgt: () => S.rank < 1 ? gate(nearestCity(i => S.owners[i] === S.kingdom)) : gate(nearestCity(i => S.owners[i] !== S.kingdom && S.owners[i] !== OC)), done: f => f.infil,
    end: () => `<p>Ninguém nos viu. Agora o inimigo sabe que existimos... e vai atacar nossas vilas. Precisamos de soldados.</p>`, rw: { gold: 120 } },
  { t: 'Capítulo 4: um exército', obj: () => 'Recrute 2 tropas no Quartel de uma cidade sua', tgt: () => gate(nearestCity(i => S.owners[i] === S.kingdom)), done: () => Object.values(S.army).reduce((a, b) => a + b, 0) >= 2,
    end: () => `<p>Eles lutam por você agora. Leve-os para defender e atacar: quanto mais tropas, mais fácil a batalha.</p>`, rw: { gold: 60 } },
  { t: 'Capítulo 5: defenda o povo', obj: () => S.threats.some(t => S.owners[t.city] === S.kingdom) ? 'Uma vila nossa está sob ataque! Vá defendê-la' : 'Fique forte. Quando uma vila for atacada, defenda-a (ou conquiste uma)', tgt: () => { const th = S.threats.find(t => S.owners[t.city] === S.kingdom); return th ? gate(WORLD.cities.find(c => c.i === th.city)) : null; }, done: f => f.defend || f.attack,
    end: () => `<p>Nossas muralhas resistem porque você estava lá. Hora de avançar.</p>`, rw: { gold: 150, sp: 1 } },
  { t: 'Capítulo 6: a primeira conquista', obj: () => S.rank < 3 ? 'Chegue a Cavaleiro (fama) para atacar cidades' : 'Conquiste uma cidade inimiga vizinha', tgt: () => S.rank < 3 ? null : gate(nearestCity(enemyAdj)), done: f => f.attack,
    end: () => `<p>O estandarte de ${KING[S.kingdom].name} tremula numa nova cidade. Os reis rivais vão tremer.</p>`, rw: { gold: 200 } },
  { t: 'Capítulo 7: derrube uma coroa', obj: () => 'Invada o castelo de um rei rival e derrote-o', tgt: () => gate(nearestCity(i => CITIES[i].cap && S.owners[i] !== S.kingdom && S.owners[i] !== OC && S.alive[S.owners[i]])), done: f => f.throne,
    end: () => `<p>Uma coroa a menos. Mas sinto algo frio vindo dos Ermos... os Ocos estão acordando.</p>`, rw: { gold: 300, sp: 1 } },
  { t: 'Capítulo 8: o último rei', obj: () => { const n = HK.filter(k => k !== S.kingdom && S.alive[k]).length; return n ? `Derrube as coroas restantes (${n})` : S.tide && !S.tideKingDead ? 'Destrua o Rei Cinzento na Cidadela (sudeste)' : 'Una o continente'; },
    tgt: () => { const n = HK.filter(k => k !== S.kingdom && S.alive[k]).length; if (!n && S.tide && !S.tideKingDead) return { x: WORLD.citadel.x, y: WORLD.citadel.y, n: 'Cidadela' }; return gate(nearestCity(i => CITIES[i].cap && S.owners[i] !== S.kingdom && S.owners[i] !== OC && S.alive[S.owners[i]])); }, done: () => S.done || ([0, 1, 2, 3, 4].every(k => k === S.kingdom || !S.alive[k]) && (!S.tide || S.tideKingDead)),
    end: H => `<p>Você conseguiu. ${H.n} se ajoelha: "Meu rei. O último rei."</p>` },
];
function storyCur() { const st = story(); return STORY[st.ch] || null; }
function storyFlag(k) { if (!S || S.arenaOnly) return; story().f[k] = true; }
let storyT = 0;
// verifica o capítulo atual (chamado no mundo)
function storyTick(dt) {
  if (!S || S.arenaOnly || G.map !== WORLD || blocking()) return; storyT -= dt; if (storyT > 0) return; storyT = 0.5;
  const st = story(), C = STORY[st.ch]; if (!C) return;
  for (const p of WORLD.pois) if ((p.type === 'camp' || p.type === 'cave') && S.pois[p.id] && S.pois[p.id].cleared) st.f.camp = true;
  if (!C.done(st.f)) return;
  const H = heroineDef(); st.ch++;
  if (!st.joined && S.wolf.has) { st.joined = true; spawnHeroine(P.x + 16, P.y + 6); sfx('win'); }
  let rw = ''; if (C.rw) { if (C.rw.gold) { S.gold += C.rw.gold; rw += `+${C.rw.gold} de ouro `; } if (C.rw.sp) { S.sp += C.rw.sp; rw += `+${C.rw.sp} ponto de habilidade`; } }
  const nx = STORY[st.ch];
  hSay(C.t + ' — completo', C.end(H) + (rw ? `<p style="color:#ffd040">${rw}</p>` : '') + (nx ? `<p style="opacity:.85"><b>Próximo:</b> ${nx.obj()}</p>` : ''), [{ t: nx ? 'Vamos' : 'Longa vida ao rei', c: 'grn' }]);
  save();
}
function storyObjective() { const C = storyCur(); return C ? '★ ' + C.obj() : ''; }
function storyTarget() { const C = storyCur(); if (!C || !WORLD || !P) return null; try { return C.tgt(); } catch (e) { return null; } }
// ---------- Quadro de Guerra (viagem rápida) ----------
function canTravel(i) { return S.owners[i] === S.kingdom || enemyAdj(i); }
function warTravel(ci, then) {
  const c = WORLD.cities.find(q => q.i === ci); if (!c) return; closeModal(); const mine = S.owners[ci] === S.kingdom;
  S.hp = P.hp; save(); S.pos = { x: c.gx, y: c.gy + 14 };
  S.dayT += mine ? 0.3 : 0.4; let ev = []; if (S.dayT >= 1) { S.dayT -= 1; ev = advanceDay(); }
  goWorld(); burst(P.x, P.y - 6, '#a8d8ff', 16, 50); sfx('howl');
  if (ev.length) showDay(ev); else toast('Viagem rápida: ' + CITIES[ci].n);
  if (then === 'defend' && S.threats.some(t => t.city === ci) && S.owners[ci] === S.kingdom) startMission('defend', ci);
  else if (then === 'open') openCity(ci);
}
function warBoardHtml() {
  const mine = CITIES.map((c, i) => i).filter(i => S.owners[i] === S.kingdom), th = S.threats.filter(t => S.owners[t.city] === S.kingdom), en = CITIES.map((c, i) => i).filter(enemyAdj);
  const row = (t, d, b, c, a) => `<div class="row"><div class="tx"><b>${t}</b><small>${d}</small></div><div class="bs"><button class="b ${c}" data-war="${a}">${b}</button></div></div>`;
  let h = '<h3 class="ts" style="margin:10px 0 4px">Quadro de Guerra</h3><p style="font-size:13px;opacity:.85">Viagem rápida com seus batedores. Para suas cidades: ~7 horas. Até o portão de uma cidade inimiga vizinha: ~10 horas.</p>';
  if (th.length) h += th.map(t => row(`⚠ ${CITIES[t.city].n} sob ataque`, `${OWNC(t.by).name} chega em ${t.days} dia(s). Viaje e lute agora.`, 'Defender já', 'red', 'd' + t.city)).join('');
  h += mine.map(i => row(`${CITIES[i].n}${CITIES[i].cap ? ' (capital)' : ''}`, 'Sua cidade: loja, quartel, descanso, patrulha.', 'Ir', 'grn', 'o' + i)).join('');
  if (en.length) h += en.map(i => row(`<span style="color:${OWNC(S.owners[i]).color}">${CITIES[i].n}</span>`, `${OWNC(S.owners[i]).name} • vizinha: atacar ou infiltrar.`, 'Ir ao portão', 'blue', 'e' + i)).join('');
  return h;
}
function bindWarBoard(b) {
  b.querySelectorAll('[data-war]').forEach(x => x.onclick = () => { const a = x.dataset.war, i = +a.slice(1); sfx('click'); if (a[0] === 'd') warTravel(i, 'defend'); else warTravel(i, 'open'); });
}
