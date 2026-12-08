// PROTOTYPE - NOT FOR PRODUCTION
// Interface: telas, HUD, diálogos, menus (herói, habilidades, exército, reino, mapa), cidades.
let state = 'title';
function show(id) { document.querySelectorAll('.scr:not(#dlg):not(#md)').forEach(s => s.classList.toggle('on', s.id === id)); }
function hideAll() { document.querySelectorAll('.scr:not(#dlg):not(#md)').forEach(s => s.classList.remove('on')); }
function showHud(on) { $('hud').classList.toggle('hidden', !on); $('tbtn').classList.toggle('hidden', !on || !isTouch); state = on ? 'play' : state; }
// ---------- diálogos ----------
const dq = []; let dOpen = false;
function dialog(title, html, btns) { dq.push({ title, html, btns }); if (!dOpen) nextDlg(); }
function nextDlg() {
  const d = dq.shift(); if (!d) { dOpen = false; $('dlg').classList.remove('on'); return; } dOpen = true;
  $('dlgT').textContent = d.title; $('dlgB').innerHTML = d.html;
  $('dlgN').innerHTML = (d.btns || [{ t: 'Ok', c: 'grn' }]).map((b, i) => `<button class="b ${b.c || ''}" data-i="${i}">${esc(b.t)}</button>`).join('');
  $('dlgN').querySelectorAll('button').forEach(x => x.onclick = () => { sfx('click'); const b = (d.btns || [{}])[+x.dataset.i]; nextDlg(); if (b && b.fn) b.fn(); });
  $('dlg').classList.add('on');
  const first = $('dlgN').querySelector('button'); if (first && !isTouch) setTimeout(() => first.focus(), 30);
}
const blocking = () => dOpen || modalOpen || state !== 'play';
let toastT = 0;
function toast(s) { const t = $('toast'); t.innerHTML = s; t.classList.add('show'); toastT = 3.2; }
function banner(s) { const b = $('bnr'); b.textContent = s; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
function showDay(ev) { const html = ev.map(e => `<div class="row"><div class="tx"><small>${e}</small></div></div>`).join(''); if (ev.some(e => e.includes('<b'))) dialog('Amanhece o dia ' + S.day, html, [{ t: 'Continuar', c: 'grn', fn: () => checkEnd() }]); else toast('Dia ' + S.day + ' • ' + ev[0]); }
// ---------- modal ----------
let modalOpen = false, modalFill = null;
function openModal(title, fill) { modalOpen = true; modalFill = fill; $('mdT').textContent = title; $('md').classList.add('on'); fill($('mdB')); }
function refreshModal() { if (modalOpen && modalFill) modalFill($('mdB')); }
function closeModal() { modalOpen = false; $('md').classList.remove('on'); save(); }
$('mdX').onclick = () => { sfx('click'); closeModal(); };
// ---------- título ----------
function goTitle() { state = 'title'; G = null; P = null; showHud(false); closeModal(); refreshTitle(); show('title'); musMode = 'title'; }
function refreshTitle() { const s = loadS(); $('tCont').classList.toggle('hidden', !s || s.done); $('tMute').textContent = prefs.mute ? 'Som: desligado' : 'Som: ligado'; const ab = Math.max(+lsGet(KEY + '_arena') || 0, s ? s.arenaBest || 0 : 0); $('tArena').textContent = 'Arena das Eras' + (ab ? ` (recorde ${ab})` : ''); }
$('tCont').onclick = () => { sfx('click'); initAudio(); const s = loadS(); if (!s) return; S = s; migrate(S); goWorld(); state = 'play'; toast('Bem-vindo de volta, ' + esc(S.name) + '. Dia ' + S.day + '.'); };
$('tNew').onclick = () => { sfx('click'); initAudio(); if (loadS() && !loadS().done) dialog('Novo jogo', '<p>Começar um novo jogo apaga o seu jogo salvo. Tem certeza?</p>', [{ t: 'Sim, começar', c: 'red', fn: () => newGameFlow() }, { t: 'Voltar', c: 'dk' }]); else newGameFlow(); };
$('tArena').onclick = () => { sfx('click'); initAudio(); const s = loadS(); if (s && !s.done) { S = s; migrate(S); if (!WORLD || WORLD.seed !== S.wseed) { WORLD = genWorld(S.wseed); WORLD.seed = S.wseed; } startArena(); state = 'play'; } else { arenaQuick(); } };
$('tMute').onclick = () => { initAudio(); setMute(!prefs.mute); refreshTitle(); };
$('tKeys').onclick = () => { sfx('click'); openKeys(); };
$('tHelp').onclick = () => { sfx('click'); dialog('Como jogar', helpHtml(), [{ t: 'Entendi', c: 'grn' }]); };
function helpHtml() { const k = keyLabel; return `<p><b>PC:</b> ${k('up')}${k('left')}${k('down')}${k('right')} move • mouse mira • clique ou <b>${k('atk')}</b> ataca (segure) • <b>${k('roll')}</b> rola (invulnerável) • <b>${k('s1')}-${k('s4')}</b> habilidades (botão direito = 1) • <b>${k('pow')}</b> poder do reino • <b>${k('pot')}</b> poção • <b>${k('use')}</b> interagir • <b>${k('wolf')}</b> companheiro • <b>${k('map')}</b> mapa • <b>${k('hero')}</b> herói • <b>${k('skills')}</b> habilidades • <b>Esc</b> pausa. Mude as teclas em <b>Controles</b> (menu de pausa ou tela inicial).</p><p><b>Celular:</b> arraste à esquerda para andar, botões à direita para atacar, rolar e usar habilidades. A mira é automática.</p><p><b>Dicas:</b> inimigos avisam antes de golpear (área vermelha): role para fora. Cavaleiros bloqueiam de frente: ataque por trás. Guardas veem num cone: fique fora dele. Cada nível dá 1 ponto de habilidade.</p>`; }
function migrate(s) {
  if ((s.v || 2) < 3) { // casas novas e Ocos no índice OC
    s.owners = s.owners.map(o => o === 5 ? OC : o); while (s.owners.length < CITIES.length) s.owners.push(CITIES[s.owners.length].k);
    s.threats = (s.threats || []).map(t => Object.assign(t, { by: t.by === 5 ? OC : t.by })); while (s.alive.length < KING.length) s.alive.push(true);
    while (s.kings.length < KING.length) s.kings.push(KING[s.kings.length].king); while (s.power.length < KING.length) s.power.push(60);
    s.pois = {}; s.explored = ''; s.pos = null; if (s.wolf.has) s.wolfQ = s.wolfQ; else delete s.wolfQ; s.v = 3; }
  s.tal = s.tal || {}; s.sk = s.sk || {}; s.pois = s.pois || {}; s.threats = s.threats || []; s.stats = s.stats || { kills: 0, bosses: 0 }; }
function arenaQuick() {
  dialog('Arena das Eras', '<p>Sem campanha salva. Escolha uma classe para um herói nível 5 de teste (o progresso fica só na arena):</p>', CLSK.map(c => ({ t: CLS[c].n, c: 'grn', fn: () => { newCampaign({ name: 'Campeão', k: 1, c, skin: SKINS[1], hair: HAIRS[1], diff: 0, seed: 7 }); S.arenaOnly = true; S.lvl = 5; S.sp = 0; CLS[c].sk.forEach((id, i) => { if (SK[id].ul <= 5) S.sk[id] = 2; }); S.wolf.has = true; S.potions = 3; startArena(); state = 'play'; } })).concat([{ t: 'Voltar', c: 'dk' }]));
}
// ---------- novo jogo ----------
let NG = {};
function newGameFlow() { NG = { k: -1, c: '', name: 'Aldric', skin: SKINS[1], hair: HAIRS[1], hairS: 'spiky', fem: false, scarf: true, ninja: true, hair: HAIRS[5], diff: 0 }; ngStep1(); show('newg'); state = 'new'; musMode = 'title'; }
function ngStep1() {
  $('ngT').textContent = 'Escolha sua casa'; $('ngS').textContent = 'Você vai lutar por esta casa. Cada uma tem um poder especial e uma terra diferente.';
  $('ngG').innerHTML = KING.map((K, i) => `<div class="box card${NG.k === i ? ' sel' : ''}" data-k="${i}" tabindex="0"><div style="display:flex;gap:8px;align-items:flex-end;justify-content:center"><canvas data-b="${i}" width="44" height="56" style="width:44px;height:56px"></canvas><canvas data-pet="${i}" width="64" height="56" style="width:64px;height:56px"></canvas></div><h3 class="ts" style="color:${K.color}">${K.name}</h3><div class="t2">${K.title}</div><p>${K.desc}</p><div class="pw"><b>Poder:</b> ${K.pw.n}: ${K.pw.d}<br><b>Bônus:</b> ${K.pas}<br><b>Dom:</b> ${K.gift.n} — ${K.gift.d}<br><b>Animal da casa:</b> ${PETS[i].n} (seu companheiro)<br><b>Governante:</b> ${K.king}<br><i>"${K.motto}"</i></div></div>`).join('');
  document.querySelectorAll('#ngG canvas[data-b]').forEach(c => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(bannerCanvas(+c.dataset.b, 4), 0, 0); });
  document.querySelectorAll('#ngG canvas[data-pet]').forEach(c => { const Pt = PETS[+c.dataset.pet], g = c.getContext('2d'); g.imageSmoothingEnabled = false; const s = rimShade(genBeast(Pt.sp, 'i', 0, Pt.tint)), k = Math.max(1, Math.floor(Math.min(c.width / s.width, c.height / s.height))); g.drawImage(s, Math.round((c.width - s.width * k) / 2), c.height - s.height * k, s.width * k, s.height * k); });
  document.querySelectorAll('#ngG .card').forEach(c => c.onclick = () => { sfx('click'); NG.k = +c.dataset.k; ngStep1(); });
  $('ngN').innerHTML = `<button class="b dk" id="ngB">Voltar</button><button class="b grn" id="ngF" ${NG.k < 0 ? 'disabled' : ''}>Próximo</button>`;
  $('ngB').onclick = () => { sfx('click'); goTitle(); }; $('ngF').onclick = () => { sfx('click'); ngStep2(); };
}
function ngStep2() {
  $('ngT').textContent = 'Escolha sua classe'; $('ngS').textContent = 'Seu jeito de lutar. Habilidades abrem nos níveis 1, 2, 4 e 7 e sobem até o rank 5.';
  const K = KING[NG.k];
  $('ngG').innerHTML = CLSK.map(c => { const C = CLS[c]; return `<div class="box card${NG.c === c ? ' sel' : ''}" data-c="${c}" tabindex="0"><canvas data-s="${c}" width="100" height="100" style="width:100px;height:100px"></canvas><h3 class="ts">${C.n}</h3><div class="t2">Vida ${C.hp} • Dano ${C.dmg} • Vel. ${C.spd}</div><p>${C.desc}</p><div class="pw">${C.sk.map(id => `<b>${SK[id].n}</b> (nv ${SK[id].ul})`).join('<br>')}</div></div>`; }).join('');
  document.querySelectorAll('#ngG canvas').forEach(cn => { const c = cn.dataset.s; const L = playerLook({ k: NG.k, c, skin: NG.skin, hair: NG.hair, hairS: NG.hairS, rank: 0, fem: NG.fem, scarf: NG.scarf, ninja: NG.ninja }); const g = cn.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cn.width, cn.height); const s = rimShade(genChibi(L, 0, 'i', 0)); const k = Math.max(1, Math.floor(Math.min(cn.width / s.width, cn.height / s.height))); g.drawImage(s, Math.round((cn.width - s.width * k) / 2), Math.round((cn.height - s.height * k) / 2), s.width * k, s.height * k); });
  document.querySelectorAll('#ngG .card').forEach(c => c.onclick = () => { sfx('click'); NG.c = c.dataset.c; ngStep2(); });
  $('ngN').innerHTML = `<button class="b dk" id="ngB">Voltar</button><button class="b grn" id="ngF" ${NG.c ? '' : 'disabled'}>Próximo</button>`;
  $('ngB').onclick = () => { sfx('click'); ngStep1(); }; $('ngF').onclick = () => { sfx('click'); ngStep3(); };
}
function ngStep3() {
  $('ngT').textContent = 'Quem é você?'; $('ngS').textContent = 'Nome, aparência e dificuldade.';
  const prev = () => { const K = KING[NG.k], C = CLS[NG.c]; const L = playerLook({ k: NG.k, c: NG.c, skin: NG.skin, hair: NG.hair, hairS: NG.hairS, rank: 0, fem: NG.fem, scarf: NG.scarf, ninja: NG.ninja }); const c = $('ngP'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; const s = rimShade(genChibi(L, 0, 'i', 0)); const kk = Math.max(1, Math.floor(Math.min(c.width / s.width, c.height / s.height))); g.drawImage(s, Math.round((c.width - s.width * kk) / 2), c.height - s.height * kk, s.width * kk, s.height * kk); };
  $('ngG').innerHTML = `<div class="box card" style="grid-column:1/-1;max-width:460px;justify-self:center;cursor:default"><canvas id="ngP" width="150" height="150" style="width:150px;height:150px"></canvas><input class="nm" id="ngName" maxlength="14" value="${esc(NG.name)}" aria-label="Nome"><div class="pw"><b>Pele</b><div class="sw">${SKINS.map(s => `<button class="b" style="background:${s}" data-sk="${s}" aria-label="Pele"></button>`).join('')}</div><b>Cabelo</b><div class="sw">${HAIRS.map(s => `<button class="b" style="background:${s}" data-hr="${s}" aria-label="Cabelo"></button>`).join('')}</div><b>Estilo</b><div class="sw"><button class="b ${NG.ninja ? 'grn' : 'dk'}" data-nj="1">Assino Guerreiro</button><button class="b ${NG.ninja ? 'dk' : 'grn'}" data-nj="0">Clássico</button></div><b>Herói ou heroína</b><div class="sw"><button class="b ${NG.fem ? 'dk' : 'grn'}" data-fm="0">Herói</button><button class="b ${NG.fem ? 'grn' : 'dk'}" data-fm="1">Heroína</button></div><b>Penteado</b><div class="sw">${[['short', 'Curto'], ['long', 'Longo'], ['spiky', 'Espetado'], ['pony', 'Rabo'] ].map(([v, n]) => `<button class="b ${NG.hairS === v ? 'grn' : 'dk'}" data-hs="${v}">${n}</button>`).join('')}</div><b>Cachecol (cor da classe)</b><div class="sw"><button class="b ${NG.scarf ? 'grn' : 'dk'}" data-sc="1">Sim</button><button class="b ${NG.scarf ? 'dk' : 'grn'}" data-sc="0">Não</button></div><b>Figurino</b><div class="sw"><button class="b grn" id="ngWard">Abrir guarda-roupa</button></div><b>Dificuldade</b><div class="diffs">${DIFF.map((d, i) => `<button class="b ${NG.diff === i ? 'grn' : 'dk'}" data-df="${i}">${d.n}</button>`).join('')}</div><small id="dfd">${DIFF[NG.diff].d}</small></div></div>`;
  prev();
  document.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { NG.skin = b.dataset.sk; prev(); });
  document.querySelectorAll('[data-hr]').forEach(b => b.onclick = () => { NG.hair = b.dataset.hr; prev(); });
  const tog = (sel, fn) => document.querySelectorAll(sel).forEach(b => b.onclick = () => { fn(b); NG.name = $('ngName').value; document.querySelectorAll(sel).forEach(x => { x.classList.toggle('grn', x === b); x.classList.toggle('dk', x !== b); }); prev(); });
  tog('[data-hs]', b => { NG.hairS = b.dataset.hs; }); tog('[data-fm]', b => { NG.fem = b.dataset.fm === '1'; if (NG.fem && NG.name === 'Aldric') { NG.name = 'Aelin'; $('ngName').value = NG.name; } else if (!NG.fem && NG.name === 'Aelin') { NG.name = 'Aldric'; $('ngName').value = NG.name; } }); tog('[data-sc]', b => { NG.scarf = b.dataset.sc === '1'; }); tog('[data-nj]', b => { NG.ninja = b.dataset.nj === '1'; });
  document.querySelectorAll('[data-df]').forEach(b => b.onclick = () => { NG.diff = +b.dataset.df; NG.name = $('ngName').value; ngStep3(); });
  $('ngWard').onclick = () => { sfx('click'); NG.name = $('ngName').value; openWardrobe(NG, () => prev()); const x = $('mdX'), old = x.onclick; x.onclick = () => { x.onclick = old; modalOpen = false; $('md').classList.remove('on'); ngStep3(); }; };
  $('ngName').oninput = e => { NG.name = e.target.value; };
  $('ngN').innerHTML = `<button class="b dk" id="ngB">Voltar</button><button class="b grn" id="ngF">Começar a lenda</button>`;
  $('ngB').onclick = () => { sfx('click'); ngStep2(); }; $('ngF').onclick = () => { sfx('click'); startNewGame(); };
}
function startNewGame() {
  const name = (NG.name || '').trim().slice(0, 14) || 'Aldric';
  lsDel(KEY); newCampaign({ name, k: NG.k, c: NG.c, skin: NG.skin, hair: NG.hair, hairS: NG.hairS, fem: NG.fem, scarf: NG.scarf, ninja: NG.ninja, outfit: NG.outfit, diff: NG.diff });
  WORLD = null; goWorld(); save(); state = 'play'; const K = KING[S.kingdom];
  dialog('O começo de ' + esc(name), `<p>Você é um simples <b>plebeu</b> de <b style="color:${K.color}">${K.name}</b>. ${esc(S.kings[S.kingdom])} governa seu povo, mas as sete casas estão em guerra pelo Trono de Cinzas.</p><p><b>Primeiro passo:</b> caçadores prenderam ${PET().a === 'a' ? 'uma' : 'um'} <b>${petN()} ferid${PET().a}</b>, o animal da sua casa, perto do castelo. Siga a seta dourada, derrote-os e solte-${PET().a} (E). Será seu companheiro.</p><ul><li><b>Explore:</b> acampamentos, ruínas, cavernas e santuários escondem ouro, itens e pontos de habilidade.</li><li><b>Cidades:</b> entre nos portões (E) para patrulhar, comprar, recrutar e atacar.</li><li><b>Fama:</b> sobe sua posição até <b>Rei</b>.</li><li><b>Objetivo:</b> derrube as outras coroas e o que despertar nos Ermos.</li></ul>`, [{ t: 'Que comece a guerra!', c: 'grn' }]);
}
// ---------- HUD ----------
const hc = {};
function setS(id, prop, v) { if (hc[id + prop] !== v) { hc[id + prop] = v; $(id).style[prop] = v; } }
function setTx(id, v) { if (hc[id] !== v) { hc[id] = v; $(id).textContent = v; } }
function setH(id, v) { if (hc[id + 'h'] !== v) { hc[id + 'h'] = v; $(id).innerHTML = v; } }
let skillHudBuilt = '';
function buildSkillHud() {
  const key = S.cls + S.kingdom; if (skillHudBuilt === key) return; skillHudBuilt = key;
  $('sbar').innerHTML = CLS[S.cls].sk.map((id, i) => `<button class="sk" id="sk${i}" data-s="${i}"><span class="kn">${keyLabel('s' + (i + 1))}</span><span class="nm2">${SK[id].s}</span><i class="cdv"></i><span class="rk"></span></button>`).join('') + `<button class="sk pw" id="skP"><span class="kn">${keyLabel('pow')}</span><span class="nm2">${KING[S.kingdom].pw.s}</span><i class="cdv"></i></button><button class="sk pt" id="skF"><span class="kn">${keyLabel('pot')}</span><span class="nm2">POÇÃO</span><span class="rk" id="potN"></span></button>`;
  $('sbar').querySelectorAll('[data-s]').forEach(b => { const i = +b.dataset.s; const go = e => { e.preventDefault(); initAudio(); if (G && P && !blocking()) useSkill(i); }; b.addEventListener('touchstart', go, { passive: false }); b.addEventListener('mousedown', go); });
  const bp = e => { e.preventDefault(); if (G && P && !blocking()) kingPower(); }; $('skP').addEventListener('touchstart', bp, { passive: false }); $('skP').addEventListener('mousedown', bp);
  const bf = e => { e.preventDefault(); if (G && P && !blocking()) usePotion(); }; $('skF').addEventListener('touchstart', bf, { passive: false }); $('skF').addEventListener('mousedown', bf);
}
let hudPortKey = '';
/** Retrato do herói no HUD (rosto recortado do sprite 16-bit, moldura dourada). */
function drawHudPortrait() { const L = P.look, key = JSON.stringify(L); if (key === hudPortKey) return; hudPortKey = key; const c = $('hPort'), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); const s = rimShade(genChibi(L, 0, 'i', 0)); const hx0 = Math.round(s.width / 2) - 13, hy0 = Math.max(0, s.height - 50); g.drawImage(s, hx0, hy0, 26, 26, 0, 0, 44, 44); }
function updHud(dt) {
  if (!S || !G || !P) return; buildSkillHud();
  const r = S.rank;
  setTx('hName', `${S.name} • ${RANKS[r].n}`); setTx('hLvl', 'Nv ' + S.lvl); setTx('hPLv', 'Nv ' + S.lvl); drawHudPortrait();
  const M = G.mode === 'mission' ? G.mission : null, ch = M && M.tmax && !G.ended && !(M.chase && M.caught);
  $('chaseH').classList.toggle('hidden', !ch);
  if (ch) { const t = Math.max(0, M.timer); setTx('chaseN', M.chase ? 'Perseguição!' : 'Fuga!'); setTx('chaseT', '0' + Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'));
    const fr = M.chase && M.fug ? clamp(M.fug.x / ((G.map.w - 3) * TS), 0, 1) : clamp(t / M.tmax, 0, 1); setS('chaseF', 'width', fr * 100 + '%'); }
  setS('hpF', 'width', clamp(P.hp / P.mhp, 0, 1) * 100 + '%'); setTx('hpT', `${Math.max(0, Math.ceil(P.hp))} / ${P.mhp}`);
  setS('stF', 'width', clamp(P.sta / P.msta, 0, 1) * 100 + '%');
  setS('xpF', 'width', (S.lvl >= MAXLVL ? 100 : clamp(S.xp / XPN(S.lvl), 0, 1) * 100) + '%');
  setTx('hGold', S.gold); setTx('hDay', G.arena ? 'Arena' : `Dia ${S.day} ${isNight() ? '☾' : '☀'}`.replace('☾', '(noite)').replace('☀', ''));
  setTx('potN', S.potions + '/' + potMax());
  for (let i = 0; i < 4; i++) { const id = CLS[S.cls].sk[i], rk = S.sk[id] || 0, cd = P.scd[i], mx = rk ? skillCd(i) : 1; setS('sk' + i, 'opacity', rk ? '1' : '.45'); const el = $('sk' + i); const v = el.querySelector('.cdv'), rkS = el.querySelector('.rk'); const f = cd > 0 ? Math.round(cd / mx * 100) : 0; if (hc['cd' + i] !== f) { hc['cd' + i] = f; v.style.height = f + '%'; } const rt = rk ? '★' + rk : 'nv' + SK[id].ul; if (hc['rk' + i] !== rt) { hc['rk' + i] = rt; rkS.textContent = rt; } }
  { const f = P.pcd > 0 ? Math.round(P.pcd / (45 - Math.min(15, S.rank * 2)) * 100) : 0; if (hc.pcd !== f) { hc.pcd = f; $('skP').querySelector('.cdv').style.height = f + '%'; } }
  // objetivo / ameaças
  let obj = '';
  if (G.mission) obj = G.mission.obj ? G.mission.obj() : '';
  else if (!G.arena) { const thr = S.threats.filter(t => S.owners[t.city] === S.kingdom).map(t => `⚠ ${CITIES[t.city].n} sob ataque de ${OWNC(t.by).name} (${t.days}d)`).join(' • '); obj = [thr, S.arenaOnly ? '' : storyObjective()].filter(Boolean).join('\n'); }
  setH('obj', obj ? esc(obj).replace(/\n/g, '<br>') : ''); setS('obj', 'display', obj ? 'block' : 'none');
  // chefe
  const boss = G.ents.find(e => e.isBoss && !e.dead && e.alert); if (boss) { setS('boss', 'display', 'block'); setTx('bossN', EK[boss.kind].n + (boss.affix ? ' (' + AFFIX.find(a => a.id === boss.affix).n + ')' : '')); setS('bossF', 'width', clamp(boss.hp / boss.mhp, 0, 1) * 100 + '%'); } else setS('boss', 'display', 'none');
  // lobo
  if (G.wolfE) { setS('wolfH', 'display', 'flex'); setTx('wolfN', S.wolf.name + (S.wolf.cmd === 'stay' ? ' (fica)' : '')); setS('wolfF', 'width', (G.wolfE.downT ? 0 : clamp(G.wolfE.hp / G.wolfE.mhp, 0, 1) * 100) + '%'); } else setS('wolfH', 'display', 'none');
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show'); }
  // minimapa
  G.miniT = (G.miniT || 0) - dt; if (G.miniT <= 0) { G.miniT = 0.25; drawMini($('mini'), false); }
  setS('mini', 'display', G.map.kind === 'world' ? 'block' : 'none');
}
let fogCv = null, fogT = 0;
function drawMini(c, big) {
  if (big) return drawBigMap(c);
  if (!WORLD) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (!fogCv) { fogCv = document.createElement('canvas'); fogCv.width = WW; fogCv.height = WH; }
  const fg = fogCv.getContext('2d'), id = fg.createImageData(WW, WH); for (let i = 0; i < WW * WH; i++) { id.data[i * 4 + 3] = WORLD.explored[i] ? 0 : 235; id.data[i * 4] = 18; id.data[i * 4 + 1] = 12; id.data[i * 4 + 2] = 24; } fg.putImageData(id, 0, 0);
  const W2 = c.width, H2 = c.height;
  let sx = 0, sy = 0, sw = WW, sh = WH; if (!big && P && G.map === WORLD) { sw = 70; sh = 50; sx = clamp(P.x / TS - sw / 2, 0, WW - sw); sy = clamp(P.y / TS - sh / 2, 0, WH - sh); }
  g.fillStyle = '#24427e'; g.fillRect(0, 0, W2, H2); g.drawImage(WORLD.mini, sx, sy, sw, sh, 0, 0, W2, H2); g.drawImage(fogCv, sx, sy, sw, sh, 0, 0, W2, H2);
  const kx = W2 / sw, ky = H2 / sh, blink = Math.floor(animT * 3) % 2;
  for (const ct of WORLD.cities) { const x = (ct.cx - sx) * kx, y = (ct.cy - sy) * ky, K = OWNC(S.owners[ct.i]), s = (CITIES[ct.i].cap ? 4 : 3) * (big ? 2 : 1); g.fillStyle = OUT; g.fillRect(x - s - 1, y - s - 1, s * 2 + 2, s * 2 + 2); g.fillStyle = S.threats.some(t => t.city === ct.i) && blink ? '#ff3020' : K.color; g.fillRect(x - s, y - s, s * 2, s * 2); if (big) { g.font = `bold ${Math.round(W2 / 70)}px 'Pixelify Sans', monospace`; g.textAlign = 'center'; g.fillStyle = OUT; g.fillText(CITIES[ct.i].n, x + 1, y - s - 4 + 1); g.fillStyle = '#fff'; g.fillText(CITIES[ct.i].n, x, y - s - 4); } }
  if (S.tide) { const x = (WORLD.citadel.x / TS - sx) * kx, y = (WORLD.citadel.y / TS - sy) * ky; g.fillStyle = blink ? '#80f0ff' : '#4a4652'; g.fillRect(x - 4, y - 4, 8, 8); }
  if (big) for (const p of WORLD.pois) { if (!WORLD.explored[p.ty * WW + p.tx]) continue; const st = S.pois[p.id] || {}; const x = (p.tx - sx) * kx, y = (p.ty - sy) * ky; g.fillStyle = p.type === 'cave' ? (st.cleared ? '#5a5660' : '#c08060') : p.type === 'shrine' ? (st.used ? '#5a5660' : '#80f0ff') : p.type === 'camp' ? (st.cleared ? '#5a5660' : '#ff6a3a') : p.type === 'ruin' ? (st.opened ? '#5a5660' : '#ffd040') : null; if (g.fillStyle && p.type !== 'den') { g.fillRect(x - 2, y - 2, 5, 5); } }
  if (P && G.map === WORLD) { const x = (P.x / TS - sx) * kx, y = (P.y / TS - sy) * ky; g.fillStyle = '#fff'; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = OUT; g.fillRect(x - 1, y - 1, 3, 3); }
  if (S.wolfQ && !S.wolf.has) { const x = (S.wolfQ.x / TS - sx) * kx, y = (S.wolfQ.y / TS - sy) * ky; g.fillStyle = blink ? '#ffd040' : '#fff'; g.fillRect(x - 2, y - 2, 4, 4); }
}
// ---------- menus ----------
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { sfx('click'); openMenu(b.dataset.m); });
function openMenu(m) {
  if (!S || !G) return;
  if (m === 'hero') openModal('Herói', heroModal); else if (m === 'skills') openModal('Habilidades', skillModal); else if (m === 'army') openModal('Exército', armyModal);
  else if (m === 'kingdom') openModal('Reinos', kingdomModal); else if (m === 'map') { if (G.map === WORLD) openModal('Mapa do continente', mapModal); else toast('O mapa só abre no mundo.'); }
  else if (m === 'menu') pauseMenu();
}
function pauseMenu() {
  const inM = G.mode === 'mission';
  dialog('Pausa', `<p>${G.arena ? 'Arena das Eras: onda ' + G.arena.wave : inM ? G.mission.title : 'Dia ' + S.day + '. O jogo salva sozinho.'}</p>`, [{ t: 'Continuar', c: 'grn' }, { t: 'Como jogar', c: 'blue', fn: () => dialog('Como jogar', helpHtml(), [{ t: 'Ok', c: 'grn' }]) }, { t: 'Controles (teclas)', c: 'blue', fn: () => openKeys() }, { t: prefs.music ? 'Música: ligada' : 'Música: desligada', c: 'dk', fn: () => { prefs.music = !prefs.music; savePrefs(); if (MUS) MUS.gain.value = prefs.music ? 0.13 : 0; } }]
    .concat(inM ? [{ t: G.arena ? 'Sair da arena' : 'Fugir (derrota)', c: 'red', fn: () => { if (G.arena) { G.ended = true; G.win = true; G.endT = 0.1; } else { G.ended = true; G.win = false; G.endT = 0.1; G.why = 'Você fugiu.'; } } }] : [{ t: 'Guarda-roupa', c: 'grn', fn: () => campaignWardrobe() }, { t: 'Diário', c: 'blue', fn: () => openModal('Diário', b => { b.innerHTML = S.log.length ? S.log.slice().reverse().map(l => `<div class="row"><div class="tx"><small>${l}</small></div></div>`).join('') : '<p>Nada aconteceu ainda.</p>'; }) }, { t: 'Tela inicial', c: 'dk', fn: () => { save(); goTitle(); } }]));
}
function heroModal(b) {
  const C = CLS[S.cls], K = KING[S.kingdom];
  b.innerHTML = `<div class="row"><canvas id="hmS" width="100" height="100" style="width:100px;height:100px"></canvas><div class="tx"><b>${esc(S.name)}</b><small>${C.n} • ${RANKS[S.rank].n} de ${K.name} • Nível ${S.lvl} (XP ${S.xp}/${XPN(S.lvl)}) • Fama ${S.fame}${RANKS[S.rank + 1] ? '/' + RANKS[S.rank + 1].f : ''}</small><div class="kv"><span>Vida</span><span>${pMaxHp()}</span><span>Dano</span><span>${Math.round(pAtk())}</span><span>Velocidade</span><span>${Math.round(pSpd())}</span><span>Crítico</span><span>${Math.round(pCrit() * 100)}%</span><span>Armadura</span><span>${Math.round(pArmor() * 100)}%</span><span>Recarga</span><span>-${Math.round(pCdr() * 100)}%</span></div></div></div>
  ${S.wolf.has ? `<div class="row"><canvas id="hmW" width="48" height="34" style="width:48px;height:34px"></canvas><div class="tx"><b>${esc(S.wolf.name)}</b><small>${petN(1)} companheiro • Vida ${wolfStats().hp} • Dano ${Math.round(wolfStats().dmg)} • ${S.lvl >= 5 ? 'Uivo' : 'Uivo no nv 5'}${S.lvl >= 10 ? ', Matilha' : ''}${S.lvl >= 15 ? ', Derrubar' : ''}</small></div></div>` : ''}
  <div class="row"><div class="tx"><b>Guarda-roupa</b><small>Monte o figurino: roupa, capa, cachecol, máscara, cabeça, arma e cores.</small></div><div class="bs"><button class="b grn" id="hmWard">Abrir</button></div></div>
  <div class="sec">Equipado</div>${['arma', 'armadura', 'amuleto'].map(sl => { const it = S.eq[sl]; return `<div class="row"><div class="tx">${it ? itemLine(it) : `<b>${sl === 'amuleto' ? 'Sem amuleto' : 'Nada'}</b>`}</div></div>`; }).join('')}
  <div class="sec">Mochila (${S.inv.length}/20) <button class="b dk mini" id="sellAll">Vender piores</button></div>
  ${S.inv.length ? S.inv.map((it, i) => { const cur = S.eq[it.slot]; const diff = itemScore(it) - (cur ? itemScore(cur) : 0); return `<div class="row"><div class="tx">${itemLine(it)}<small style="color:${diff >= 0 ? '#7be06a' : '#ff8a7a'}">${diff >= 0 ? 'melhor' : 'pior'} que o atual</small></div><div class="bs"><button class="b grn" data-eq="${i}">Equipar</button><button class="b dk" data-sell="${i}">Vender ${Math.round(it.price / 3)}</button></div></div>`; }).join('') : '<p>Vazia. Vença inimigos, abra baús e explore para achar itens.</p>'}`;
  const g = $('hmS').getContext('2d'); g.imageSmoothingEnabled = false; const s = sprite(playerLook(), 0, 'i', 0), kk = Math.max(1, Math.floor(Math.min(100 / s.width, 100 / s.height))); g.drawImage(s, 0, 0, s.width * kk, s.height * kk);
  if ($('hmW')) { const g2 = $('hmW').getContext('2d'); g2.imageSmoothingEnabled = false; g2.drawImage(sprite({ sp: PET().sp, tint: S.wolf.c }, 2, 'i', 0), 0, 0, 48, 34); }
  b.querySelectorAll('[data-eq]').forEach(x => x.onclick = () => { const it = S.inv.splice(+x.dataset.eq, 1)[0]; const old = S.eq[it.slot]; S.eq[it.slot] = it; if (old) S.inv.push(old); sfx('click'); if (P) { P.look = playerLook(); P.mhp = pMaxHp(); P.hp = Math.min(P.hp, P.mhp); } heroModal(b); });
  b.querySelectorAll('[data-sell]').forEach(x => x.onclick = () => { const it = S.inv.splice(+x.dataset.sell, 1)[0]; S.gold += Math.round(it.price / 3); sfx('coin'); heroModal(b); });
  $('hmWard').onclick = () => { sfx('click'); campaignWardrobe(); };
  $('sellAll').onclick = () => { let g2 = 0; S.inv = S.inv.filter(it => { const cur = S.eq[it.slot]; if (cur && itemScore(it) < itemScore(cur)) { g2 += Math.round(it.price / 3); return false; } return true; }); S.gold += g2; if (g2) sfx('coin'); toast(`Vendido: +${g2} ouro`); heroModal(b); };
}
function skillModal(b) {
  const C = CLS[S.cls];
  b.innerHTML = `<p>Pontos disponíveis: <b style="color:#ffd040">${S.sp}</b>. Ganhe 1 por nível e em santuários.</p><div class="sec">Habilidades (rank até 5)</div>` +
    C.sk.map((id, i) => { const r = S.sk[id] || 0, D = SK[id], lock = S.lvl < D.ul; return `<div class="row"><div class="tx"><b>${i + 1}. ${D.n} ${'★'.repeat(r)}${'☆'.repeat(5 - r)}</b><small>${r ? D.d(r) : D.d(1)}${r && r < 5 ? '<br><span style="color:#9ad0ff">Próximo: ' + D.d(r + 1) + '</span>' : ''}<br>Recarga: ${D.cd(Math.max(1, r)).toFixed(1)}s</small>${lock ? `<span class="lock">Abre no nível ${D.ul}</span>` : ''}</div><div class="bs"><button class="b grn" data-up="${id}" ${lock || r >= 5 || S.sp < 1 ? 'disabled' : ''}>${r ? '+1' : 'Aprender'}</button></div></div>`; }).join('') +
    `<div class="sec">Talentos (rank até 3)</div>` + C.tal.map(id => { const r = S.tal[id] || 0, D = TAL[id]; return `<div class="row"><div class="tx"><b>${D.n} ${'◆'.repeat(r)}${'◇'.repeat(3 - r)}</b><small>${D.d(Math.max(1, r))}${r && r < 3 ? ' → ' + D.d(r + 1) : ''}</small></div><div class="bs"><button class="b" data-tal="${id}" ${r >= 3 || S.sp < 1 ? 'disabled' : ''}>+1</button></div></div>`; }).join('') +
    `<div class="row"><div class="tx"><b>Poder da casa: ${KING[S.kingdom].pw.n}</b><small>${KING[S.kingdom].pw.d}${S.rank >= 6 ? ' (mais forte por você ser rei)' : ''} • Bônus: ${KING[S.kingdom].pas}</small></div></div><div class="row"><div class="tx"><b>Dom da casa: ${KING[S.kingdom].gift.n}</b><small>${KING[S.kingdom].gift.d}</small></div></div>`;
  b.querySelectorAll('[data-up]').forEach(x => x.onclick = () => { const id = x.dataset.up; if (S.sp < 1) return; S.sp--; S.sk[id] = (S.sk[id] || 0) + 1; sfx('level'); skillModal(b); });
  b.querySelectorAll('[data-tal]').forEach(x => x.onclick = () => { const id = x.dataset.tal; if (S.sp < 1) return; S.sp--; S.tal[id] = (S.tal[id] || 0) + 1; sfx('level'); if (P) P.mhp = pMaxHp(); skillModal(b); });
}
const unitCost = t => Math.round((t === 'uniq' ? UNIQ[S.kingdom].cost : UNITS[t].cost) * (1 - S.up.quartel * 0.08));
function armyModal(b, here) {
  const cap = ARMYCAP[S.rank], n = armyCount(), canRec = here !== undefined || true;
  const units = Object.keys(UNITS).map(t => [t, UNITS[t]]).concat([['uniq', UNIQ[S.kingdom]]]);
  b.innerHTML = `<p>Seu exército luta com você quando você <b>ataca cidades</b>, <b>defende</b> ou <b>invade castelos</b>. Soldados que caem são perdidos.${here === undefined ? ' <b>Recrute dentro de uma cidade sua.</b>' : ''}</p><div class="row"><div class="tx"><b>Tropas: ${n} / ${cap}</b><small>${S.rank < 2 ? 'Você precisa ser Soldado para recrutar.' : 'O limite aumenta conforme sua posição.'}</small></div><div><i class="coin"></i>${S.gold}</div></div>` +
    units.map(([t, U]) => { const lk = S.rank < U.rank, c = unitCost(t); return `<div class="row"><canvas data-u="${t}" width="44" height="52" style="width:44px;height:52px"></canvas><div class="tx"><b>${U.n} × ${S.army[t]}</b><small>${U.d} Vida ${U.hp} • Dano ${U.dmg}</small>${lk ? `<span class="lock">Requer: ${RANKS[U.rank].n}</span>` : ''}</div><div class="bs"><button class="b" data-rec="${t}" ${lk || n >= cap || S.gold < c || here === undefined ? 'disabled' : ''}><i class="coin"></i>${c}</button></div></div>`; }).join('');
  b.querySelectorAll('[data-u]').forEach(c => { const t = c.dataset.u, U = t === 'uniq' ? UNIQ[S.kingdom] : UNITS[t]; const L = npcLook('ally_' + (t === 'uniq' ? 'u' + S.kingdom : t), S.kingdom, Object.assign({ tunic: KING[S.kingdom].color, trim: KING[S.kingdom].dark }, U.look, U.look.head === 'iron' || U.look.head === 'great' ? { headc: '#9aa4b0' } : {})); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const s = sprite(L, 0, 'i', 0); g.drawImage(s, 0, 0, s.width * 1.8, s.height * 1.8); });
  b.querySelectorAll('[data-rec]').forEach(x => x.onclick = () => { const t = x.dataset.rec, c = unitCost(t); if (S.gold < c || armyCount() >= ARMYCAP[S.rank]) return; S.gold -= c; S.army[t]++; sfx('coin'); armyModal(b, here); });
}
function kingdomModal(b, here) {
  b.innerHTML = (here !== undefined ? `<p>Melhorias do seu reino valem até o fim do jogo.</p>` + UPG.map(u => { const l = S.up[u.id], mx = l >= 5, c = upCost(l); return `<div class="row"><div class="tx"><b>${u.n}</b><small>${mx ? u.d(l) : (l ? u.d(l) + ' → ' : '') + u.d(l + 1)}</small><div class="pips">${[0, 1, 2, 3, 4].map(i => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div><div class="bs"><button class="b" data-up="${u.id}" ${mx || S.gold < c ? 'disabled' : ''}>${mx ? 'MÁX' : '<i class="coin"></i>' + c}</button></div></div>`; }).join('') : '<p>Melhorias: visite a capital do seu reino.</p>') +
    `<div class="sec">Casas (${aliveCount()} coroas)</div>` + KING.map((K, i) => `<div class="row"><canvas data-bn="${i}" width="22" height="28" style="width:22px;height:28px"></canvas><div class="tx"><b style="color:${K.color}">${K.name}${i === S.kingdom ? ' (sua)' : ''}</b><small>${S.alive[i] ? esc(S.kings[i]) + ' • ' + cityCount(i) + ' cidades' + (i !== S.kingdom ? ' • força ' + Math.round(S.power[i]) : '') : 'Caiu. Sem coroa.'}</small></div></div>`).join('') +
    (S.tide ? `<div class="row"><canvas data-bn="9" width="22" height="28" style="width:22px;height:28px"></canvas><div class="tx"><b style="color:#a8eaff">Maré Cinzenta</b><small>${S.tideKingDead ? 'Destruída.' : cityCount(5) + ' cidades tomadas. O Rei Cinzento espera na Cidadela.'}</small></div></div>` : '') +
    `<p style="font-size:14px;opacity:.85">Renda por dia: ${income()} de ouro (${cityCount(S.kingdom)} cidades).</p>`;
  b.querySelectorAll('[data-bn]').forEach(c => c.getContext('2d').drawImage(bannerCanvas(+c.dataset.bn, 2), 0, 0));
  b.querySelectorAll('[data-up]').forEach(x => x.onclick = () => { const id = x.dataset.up, c = upCost(S.up[id]); if (S.gold < c || S.up[id] >= 5) return; S.gold -= c; S.up[id]++; sfx('coin'); kingdomModal(b, here); });
}
function mapModal(b) {
  const lg = [['#e8e2d4', 'Castelo (cor da casa)'], ['#ffe060', 'Suas cidades'], ['#ff6a3a', 'Acampamento'], ['#c08060', 'Caverna'], ['#80f0ff', 'Santuário'], ['#ffd040', 'Ruína'], ['#6a6670', 'Já visitado']];
  b.innerHTML = `<div class="mapwrap"><canvas id="bigmap" width="800" height="560"></canvas><div id="mapTip" class="maptip"></div>
    <div class="mapbtns"><button class="b dk" id="mzIn" aria-label="Aproximar">+</button><button class="b dk" id="mzOut" aria-label="Afastar">−</button><button class="b dk" id="mzMe">Eu</button><button class="b dk" id="mzAll">Tudo</button></div></div>
    <div class="maplg">${lg.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>
    <p style="font-size:13px;opacity:.85;margin:4px 0">Roda do mouse ou +/− aproxima • arraste para mover • passe o mouse para ver detalhes • clique numa cidade sua (ou inimiga vizinha) para viajar.</p>` + warBoardHtml(); bindWarBoard(b);
  const c = $('bigmap'), tip = $('mapTip'), redraw = () => drawBigMap(c);
  if (P && G.map === WORLD && mapView.z > 1) mapCenter(P.x / TS, P.y / TS);
  redraw(); clearInterval(G.mapTimer); G.mapTimer = setInterval(() => { if (!document.body.contains(c) || !modalOpen) { clearInterval(G.mapTimer); return; } redraw(); }, 330);
  const rel = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const toTile = (fx, fy) => [mapView.x + fx * WW / mapView.z, mapView.y + fy * WH / mapView.z];
  let drag = null;
  c.onwheel = e => { e.preventDefault(); const [fx, fy] = rel(e); mapZoom(e.deltaY < 0 ? 1 : -1, fx, fy); redraw(); };
  c.onpointerdown = e => { const [fx, fy] = rel(e); drag = { fx, fy, x: mapView.x, y: mapView.y, moved: false }; try { c.setPointerCapture(e.pointerId); } catch (er) { } };
  c.onpointermove = e => { const [fx, fy] = rel(e);
    if (drag) { if (Math.abs(fx - drag.fx) + Math.abs(fy - drag.fy) > 0.012) drag.moved = true; if (drag.moved) { mapView.x = drag.x - (fx - drag.fx) * WW / mapView.z; mapView.y = drag.y - (fy - drag.fy) * WH / mapView.z; tip.style.display = 'none'; redraw(); return; } }
    const [tx, ty] = toTile(fx, fy), h = mapPick(tx, ty), was = mapHover; mapHover = h;
    if (h) { tip.innerHTML = mapTipHtml(h); tip.style.display = 'block'; const wr = c.parentNode.getBoundingClientRect(); tip.style.left = Math.min(e.clientX - wr.left + 14, wr.width - 200) + 'px'; tip.style.top = (e.clientY - wr.top + 14) + 'px'; } else tip.style.display = 'none';
    if ((was && was.x) !== (h && h.x) || (was && was.y) !== (h && h.y)) redraw(); };
  c.onpointerleave = () => { tip.style.display = 'none'; if (mapHover) { mapHover = null; redraw(); } };
  c.onpointerup = e => { const d = drag; drag = null; if (d && d.moved) return; const [tx, ty] = toTile(...rel(e)), h = mapPick(tx, ty); if (!h || h.k !== 'city') return; const best = h.ct;
    if (canTravel(best.i)) dialog('Viajar', `<p>Viajar até ${CITIES[best.i].n}?</p>`, [{ t: 'Viajar', c: 'grn', fn: () => warTravel(best.i, S.threats.some(t => t.city === best.i) && S.owners[best.i] === S.kingdom ? 'defend' : 'open') }, { t: 'Voltar', c: 'dk' }]); else toast(CITIES[best.i].n + ': ' + OWNC(S.owners[best.i]).name); };
  $('mzIn').onclick = () => { mapZoom(1, 0.5, 0.5); redraw(); }; $('mzOut').onclick = () => { mapZoom(-1, 0.5, 0.5); redraw(); };
  $('mzMe').onclick = () => { if (mapView.z < 2) mapView.z = 2; if (P && G.map === WORLD) mapCenter(P.x / TS, P.y / TS); redraw(); };
  $('mzAll').onclick = () => { mapView.z = 1; mapView.x = mapView.y = 0; redraw(); };
}
function smithModal(b) {
  b.innerHTML = `<p>Novos itens chegam a cada dia. Melhore o Ferreiro Real na capital para achar itens mais raros.</p><div class="row"><div class="tx"><b>Seu ouro</b></div><div><i class="coin"></i>${S.gold}</div></div><div class="row"><div class="tx"><b>Poção de vida</b><small>Cura ${Math.round(tune.potionHeal * 100)}% da vida. Você tem ${S.potions}/${potMax()}.</small></div><div class="bs"><button class="b" id="buyPot" ${S.gold < 30 || S.potions >= potMax() ? 'disabled' : ''}><i class="coin"></i>30</button></div></div>` +
    (S.shop.length ? S.shop.map((it, i) => `<div class="row"><div class="tx">${itemLine(it)}</div><div class="bs"><button class="b" data-buy="${i}" ${S.gold < it.price || S.inv.length >= 20 ? 'disabled' : ''}><i class="coin"></i>${it.price}</button></div></div>`).join('') : '<p>Tudo vendido. Volte amanhã.</p>');
  $('buyPot').onclick = () => { if (S.gold < 30 || S.potions >= potMax()) return; S.gold -= 30; S.potions++; sfx('coin'); smithModal(b); };
  b.querySelectorAll('[data-buy]').forEach(x => x.onclick = () => { const it = S.shop[+x.dataset.buy]; if (S.gold < it.price || S.inv.length >= 20) return; S.gold -= it.price; S.shop.splice(+x.dataset.buy, 1); S.inv.push(it); sfx('coin'); smithModal(b); });
}
// ---------- cidades ----------
const isAdjOwn = c => ADJ[c].some(j => S.owners[j] === S.kingdom);
function openCity(i) {
  const c = CITIES[i], o = S.owners[i], K = OWNC(o), mine = o === S.kingdom, r = S.rank, acts = [];
  const lockR = n => `<span class="lock">Requer: ${RANKS[n].n}</span>`;
  if (mine) {
    storyFlag('city');
    const th = S.threats.find(t => t.city === i);
    if (th) acts.push({ t: 'Defender a cidade!', d: `O exército de ${OWNC(th.by).name} chegou aos portões. Restam ${th.days} dia(s).`, b: 'Defender', c: 'red', fn: () => startMission('defend', i) });
    acts.push({ t: 'Descansar na estalagem', d: 'Recupera toda a vida e o companheiro. Passa algumas horas.', b: 'Descansar', fn: () => { P.hp = P.mhp; S.hp = P.hp; if (G.wolfE) { G.wolfE.downT = 0; G.wolfE.hp = G.wolfE.mhp; } S.dayT += 0.15; sfx('heal'); toast('Você descansou.'); closeModal(); } });
    acts.push({ t: 'Ferreiro e mercado', d: 'Compre armas, armaduras, amuletos e poções.', b: 'Loja', fn: () => openModal('Ferreiro de ' + c.n, smithModal) });
    acts.push({ t: 'Quartel', d: 'Recrute tropas para suas batalhas.', b: 'Recrutar', fn: () => openModal('Quartel de ' + c.n, bb => armyModal(bb, i)) });
    acts.push({ t: 'Perseguição: caçar o espião', d: 'Um espião roubou planos de guerra e foge pela estrada. Alcance-o antes que escape!', b: 'Perseguir', c: 'red', fn: () => startMission('chase', i) });
    acts.push({ t: 'Patrulhar estradas', d: 'Bandidos e feras atacam viajantes por perto.', b: 'Patrulhar', fn: () => startMission('patrol', i) });
    if (c.cap && c.k === S.kingdom) { acts.push({ t: 'Conselho do reino', d: 'Melhorias permanentes do seu reino.', b: 'Conselho', fn: () => openModal('Conselho de ' + K.name, bb => kingdomModal(bb, i)) }); acts.push({ t: 'Arena das Eras', d: 'Ondas infinitas de inimigos de todas as eras. Ouro, XP e itens. Recorde: ' + (S.arenaBest || 0), b: 'Arena', c: 'blue', fn: () => startArena() }); }
  } else if (o === OC) {
    acts.push({ t: 'Retomar a cidade', d: 'Os Ocos dominam esta cidade. Expulse-os.', b: 'Atacar', c: 'red', lock: r < 3 ? lockR(3) : '', fn: () => startMission('attack', i) });
  } else {
    const adj = isAdjOwn(i), onlyCap = c.cap && cityCount(o) === 1;
    if (c.cap) acts.push({ t: 'Invadir o castelo do rei', d: `Derrote ${esc(S.kings[o])} na sala do trono e a casa ${K.name} cai. ${onlyCap ? 'Esta é a última cidade deles!' : 'O rei ainda tem outras cidades (precisa ser Rei para invadir já).'}`, b: 'Invadir', c: 'red', lock: r < 5 ? lockR(5) : !adj ? '<span class="lock">Conquiste uma cidade vizinha antes</span>' : (!onlyCap && r < 6) ? lockR(6) : '', fn: () => startMission('throne', i) });
    else acts.push({ t: 'Atacar a cidade', d: 'Leve seu exército, derrote o comandante e tome a cidade.', b: 'Atacar', c: 'red', lock: r < 3 ? lockR(3) : !adj ? '<span class="lock">Precisa ser vizinha de uma cidade sua</span>' : '', fn: () => startMission('attack', i) });
    acts.push({ t: 'Fuga: roubar os segredos', d: 'Pegue os segredos de guerra e corra até o portal antes que a horda te cerque.', b: 'Fugir', c: 'red', lock: r < 1 ? lockR(1) : '', fn: () => startMission('flee', i) });
    acts.push({ t: 'Infiltrar: roubar o tesouro', d: 'Entre escondido à noite, pegue o tesouro e fuja pelo portão.', b: 'Infiltrar', lock: r < 1 ? lockR(1) : '', fn: () => startMission('infil', i, 'treasure') });
    if (!c.cap) acts.push({ t: 'Infiltrar: assassinar o lorde', d: S.lordDead[i] ? 'O lorde já foi eliminado.' : 'Elimine o lorde em silêncio. A cidade fica fraca para um ataque.', b: 'Assassinar', lock: r < 1 ? lockR(1) : S.lordDead[i] ? '<span class="lock">Feito</span>' : '', fn: () => startMission('infil', i, 'lord') });
  }
  openModal(c.n + (c.cap ? ' (capital)' : ''), b => {
    b.innerHTML = `<div class="row"><canvas id="cpB" width="33" height="42" style="width:33px;height:42px"></canvas><div class="tx"><b style="color:${K.color}">${K.title || K.name}</b><small>${o !== OC ? esc(S.kings[o]) : 'Rei Cinzento'}${mine ? ' • sua cidade' : ' • guarnição ' + garrisonLabel(i) + ' • perigo nv ' + Math.round(cityLevel(i))}</small><small>Vizinhas: ${ADJ[i].map(j => CITIES[j].n).join(', ')}</small></div></div>` +
      acts.map((a, k) => `<div class="row"><div class="tx"><b>${a.t}</b><small>${a.d}</small>${a.lock || ''}</div><div class="bs"><button class="b ${a.c || ''}" data-a="${k}" ${a.lock ? 'disabled' : ''}>${a.b}</button></div></div>`).join('');
    $('cpB').getContext('2d').drawImage(bannerCanvas(o, 3), 0, 0);
    b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => { const a = acts[+x.dataset.a]; if (a.lock) return; sfx('click'); if (!/Loja|Recrutar|Conselho/.test(a.b)) closeModal(); a.fn(); });
  });
}
// ---------- botões de toque ----------
function bindTouchBtn(id, key, hold) {
  const el = $(id); if (!el) return;
  const on = e => { e.preventDefault(); initAudio(); lastInput = 'touch'; touch.btn[key] = hold ? true : 1; };
  const off = e => { e.preventDefault(); if (hold) touch.btn[key] = false; };
  el.addEventListener('touchstart', on, { passive: false }); el.addEventListener('touchend', off, { passive: false }); el.addEventListener('touchcancel', off);
}
bindTouchBtn('tAtk', 'atk', true); bindTouchBtn('tRoll', 'roll'); bindTouchBtn('tUse', 'use'); bindTouchBtn('tWolf', 'wolf');
