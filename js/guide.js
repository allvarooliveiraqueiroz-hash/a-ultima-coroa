// Nyra, a guia: companheira que segue o jogador, dá dicas, ajuda no combate e aponta o próximo objetivo
'use strict';

const GUIDE_LOOK = { hair: '#c86a8a', coat: '#3a6a9a', hairStyle: 'solto', eyes: '#3aa86a', trim: '#e8eef8' };
const GUIDE_HERO = { look: GUIDE_LOOK, style: 'cota', weapon: 'florete', dual: false, female: true };
const GUIDE_NAME = 'Nyra';

// nome do comando conforme o jeito de jogar (teclado, controle ou toque)
function kname(a) {
  if (Touch.active) return { roll: 'o botão de rolar', parry: 'o botão do escudo', potion: 'o botão Poção', crystal: 'o botão Cristal', art1: 'um botão de golpe colorido', menu: 'o botão ☰', interact: 'o botão da mão', switch: 'o botão Switch', lock: 'o botão do alvo', attack: 'o botão da espada' }[a] || 'o botão';
  if (Pad.connected) { const l = Pad.labelFor(a); return l ? l : a === 'art1' ? 'RT' : '?'; }
  return Input.keyLabel(a);
}

const Guide = {
  e: null, say: null, cdTip: 0, cds: {}, atkT: 0, aidT: 0, wait: false, path: null, pathKey: '', chatT: 0, teleSeen: {},
  seen(id) { P.guideSeen = P.guideSeen || {}; return P.guideSeen[id]; },
  mark(id) { P.guideSeen = P.guideSeen || {}; P.guideSeen[id] = 1; },
  // dica: once = só uma vez por personagem; cd = recarga em segundos; pri = fura a fila
  tip(id, text, o) {
    o = o || {};
    if (!CFG.guide || CFG.guideTips === 'off' || !this.e) return false;
    if (CFG.guideTips === 'poucas' && !o.pri && !o.once) return false;
    if (o.once && this.seen(id)) return false;
    if ((this.cds[id] || 0) > G.t) return false;
    if (this.cdTip > 0 && !o.pri) return false;
    if (o.once) this.mark(id);
    this.cds[id] = G.t + (o.cd || 60);
    this.speak(text, o.dur);
    return true;
  },
  speak(text, dur) { this.say = { text, t: dur || Math.min(7, 2.5 + text.length / 22) }; this.cdTip = 6; Audio2.sfx('ui'); },

  spawn() {
    this.e = null; this.path = null; this.pathKey = ''; this.wait = false; this.teleSeen = {};
    if (!CFG.guide || !P || !S) return;
    const a = (pl.facing || 0) + Math.PI * 0.8;
    this.e = { x: pl.x + Math.cos(a) * 40, y: pl.y + Math.sin(a) * 40, r: 10, facing: pl.facing || 0, hitFlash: 0, swing: 0, uid: 999 };
    if (S.kind === 'arena') { this.e.x = pl.x; this.e.y = pl.y + 60; }
  },

  // ---------- objetivo e trilha ----------
  objective() {
    if (!S || S.kind === 'arena') return null;
    const m = S.map, f = S.floor, cleared = P.maxFloor > f;
    const center = (ex) => ({ x: ex.x + ex.w / 2, y: ex.y + ex.h / 2 });
    if (S.kind === 'town') {
      if (cleared && m.gate) return { x: m.gate.x, y: m.gate.y, label: `Portal: subir ao Andar ${Math.min(P.maxFloor, 10)}` };
      const ex = m.exits.find((x) => x.to === 'field'); return ex ? Object.assign(center(ex), { label: 'Saída para os campos' }) : null;
    }
    if (S.kind === 'field') {
      if (cleared) { const ex = m.exits.find((x) => x.to === 'town'); return ex ? Object.assign(center(ex), { label: 'Voltar à cidade (portal)' }) : null; }
      const ex = m.exits.find((x) => x.to === 'dungeon'); return ex ? Object.assign(center(ex), { label: 'Entrada do Labirinto' }) : null;
    }
    if (S.kind === 'dungeon') {
      if (cleared) { const ex = m.exits[0]; return ex ? Object.assign(center(ex), { label: 'Saída do Labirinto' }) : null; }
      return m.bossDoor ? { x: m.bossDoor.x, y: m.bossDoor.y + 24, label: 'Porta do chefe' } : null;
    }
    return null;
  },
  buildPath(o) {
    const m = S.map, W = m.w, Hh = m.h, d = new Int32Array(W * Hh).fill(-1), q = [];
    const tx = clamp(Math.floor(o.x / TILE), 0, W - 1), ty = clamp(Math.floor(o.y / TILE), 0, Hh - 1);
    d[ty * W + tx] = 0; q.push(tx, ty);
    for (let i = 0; i < q.length; i += 2) {
      const x = q[i], y = q[i + 1], c = d[y * W + x];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= Hh) continue;
        const k = ny * W + nx; if (d[k] >= 0) continue;
        if (BLOCKING.has(mget(m, nx, ny)) && !(nx === tx && ny === ty)) continue;
        d[k] = c + 1; q.push(nx, ny);
      }
    }
    return d;
  },
  trail() {
    // próximos passos do caminho até o objetivo, a partir do jogador
    const o = this.objective(); if (!o) return null;
    const key = S.kind + S.floor + Math.round(o.x) + ',' + Math.round(o.y);
    if (key !== this.pathKey) { this.pathKey = key; this.path = this.buildPath(o); }
    const m = S.map, W = m.w, d = this.path;
    let x = Math.floor(pl.x / TILE), y = Math.floor(pl.y / TILE);
    if (d[y * W + x] < 0) { // jogador num canto bloqueado: procura um vizinho
      let best = null; for (let r = 1; r < 3 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const v = d[(y + dy) * W + x + dx]; if (v >= 0 && (!best || v < best[2])) best = [x + dx, y + dy, v]; }
      if (!best) return { o, pts: [], dist: Math.hypot(o.x - pl.x, o.y - pl.y) / TILE }; x = best[0]; y = best[1];
    }
    const pts = [], total = d[y * W + x];
    for (let i = 0; i < 16 && d[y * W + x] > 0; i++) {
      let nb = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = d[(y + dy) * W + x + dx]; if (v >= 0 && v < d[y * W + x] && (!nb || v < nb[2])) nb = [x + dx, y + dy, v]; }
      if (!nb) break; x = nb[0]; y = nb[1]; if (i % 2 === 1) pts.push({ x: (x + 0.5) * TILE, y: (y + 0.5) * TILE });
    }
    return { o, pts, dist: total };
  },

  // ---------- comportamento ----------
  update(dt) {
    if (!CFG.guide) { this.e = null; return; }
    if (!this.e) { this.spawn(); if (!this.e) return; }
    const e = this.e; this.cdTip -= dt; e.hitFlash = 0; e.swing = Math.max(0, e.swing - dt * 5);
    if (this.say) { this.say.t -= dt; if (this.say.t <= 0) this.say = null; }
    // apresentação
    if (!P.guideMet && !UI.isOpen() && G.fade <= 0 && P.playTime > 1.5) { P.guideMet = true; this.intro(); return; }
    const dp = dist(e, pl);
    // alvo de combate (fora da cidade, da arena e de duelos)
    let foe = null;
    if (S.kind !== 'town' && S.kind !== 'arena' && !S.duel) {
      let bd = 230; for (const t of S.enemies) { if (t.dead || !t.aware) continue; const d1 = dist(t, pl); if (d1 < 260 && dist(t, e) < bd) { bd = dist(t, e); foe = t; } }
    }
    // foge de áreas de perigo
    let danger = null; for (const tl of S.tele) if (!tl.visualOnly && inTele(tl, e)) { danger = tl; break; }
    if (danger) { const a = danger.shape === 'circle' ? angTo(danger, e) : danger.ang + Math.PI / 2; moveEnt(e, Math.cos(a) * 230 * dt, Math.sin(a) * 230 * dt); }
    else if (foe) {
      e.facing = angTo(e, foe);
      if (dist(e, foe) > foe.r + 30) moveEnt(e, Math.cos(e.facing) * 165 * dt, Math.sin(e.facing) * 165 * dt);
      this.atkT -= dt;
      if (this.atkT <= 0 && dist(e, foe) < foe.r + 62) {
        this.atkT = 1.15; e.swing = 1;
        const dmg = Math.max(4, derived().atk * 0.32) * rand(0.85, 1.15);
        slashFx(e.x, e.y, e.facing, 90, 36, '#bfe6ff'); foe.hitFlash = 0.08; foe.aware = true;
        ftext(foe.x + rand(-6, 6), foe.y - foe.r - 4, fmt(dmg), '#bfe6ff', 12); Audio2.sfx('hit');
        damageTarget(foe, dmg, 'ally');
      }
    } else if (!this.wait) {
      // segue um pouco atrás e ao lado do jogador
      const back = (pl.facing || 0) + Math.PI + 0.7;
      const want = S.kind === 'arena' ? { x: pl.x + Math.cos(back) * 90, y: pl.y + Math.sin(back) * 90 } : { x: pl.x + Math.cos(back) * 60, y: pl.y + Math.sin(back) * 60 };
      const dw = dist(e, want);
      if (dw > 14) { const sp = dp > 160 ? 260 : dw > 60 ? 175 : 120; const a = angTo(e, want); moveEnt(e, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt); e.facing = a; }
      else e.facing = angTo(e, pl) + 0.6;
      if (dp > 420) { e.x = want.x; e.y = want.y; }
    }
    // primeiros socorros (bandagem, sem magia)
    this.aidT -= dt;
    if (P.hp < maxHp() * 0.35 && P.hp > 0 && this.aidT <= 0 && dp < 220 && pl.state !== 'dead') {
      this.aidT = S.kind === 'arena' ? 45 : 28;
      const h = Math.round(maxHp() * 0.18); P.hp = Math.min(maxHp(), P.hp + h);
      ftext(pl.x, pl.y - 30, '+' + h, '#8f8', 15); for (let i = 0; i < 10; i++) part(pl.x, pl.y, rand(-40, 40), rand(-90, -20), '#bfffd0', 0.7, 3);
      this.speak(pick(['Segura firme! Fiz um curativo rápido.', 'Toma, uma bandagem. Não é magia, é prática.', 'Respira. Te remendei, mas cuidado!']), 3.5);
    }
    this.tips(dt);
  },
  tips(dt) {
    const near = S.enemies.filter((t) => !t.dead && t.aware && dist(t, pl) < 300);
    const hpk = P.hp / maxHp();
    if (hpk < 0.3 && P.hp > 0) {
      if ((P.items.pocao || 0) > 0) this.tip('lowhp', `Sua vida está baixa! Use uma Poção (${kname('potion')}) e se afaste um pouco.`, { pri: true, cd: 25 });
      else if ((P.items.cristal || 0) > 0) this.tip('lowhp2', `Acabaram as poções. Use o Cristal de Cura (${kname('crystal')})!`, { pri: true, cd: 25 });
      else this.tip('lowhp3', 'Sem poções e sem cristais... recua! Volta pra cidade e compra suprimentos.', { pri: true, cd: 40 });
    }
    // perigo no chão
    for (const tl of S.tele) {
      if (tl.visualOnly || this.teleSeen[tl.parryable === false ? 'p' : tl.judge ? 'j' : 'r']) continue;
      if (!inTele(tl, pl) && dist(tl, pl) > 140) continue;
      if (tl.judge) { this.teleSeen.j = 1; this.tip('tjudge', `Dourado é o Golpe Julgador! Apare (${kname('parry')}) no último instante para quebrar a barreira!`, { pri: true, cd: 50 }); }
      else if (tl.parryable === false) { this.teleSeen.p = 1; this.tip('tpurple', `Área roxa não dá pra aparar. Sai dela ou role (${kname('roll')})!`, { pri: true, cd: 60 }); }
      else { this.teleSeen.r = 1; this.tip('tred', `Vermelho no chão: o golpe vem ali. Role (${kname('roll')}) ou apare (${kname('parry')}) bem na hora.`, { pri: true, cd: 90 }); }
    }
    if (pl.state === 'post') this.tip('post', 'Depois de um golpe de espada você fica travado um instante e leva mais dano. Use quando o inimigo estiver aberto.', { once: true });
    if (S.kind === 'field' && near.length) this.tip('firstfight', `Segure ${kname('art1')} para carregar um golpe de espada. Quando a arma brilhar, solte e o golpe sai sozinho!`, { once: true });
    if (S.kind === 'field' && !near.length) this.tip('field1', 'Os campos têm minérios e ervas brilhando. Colete! A ferreira e a cozinheira usam isso.', { once: true });
    if (S.kind === 'dungeon') this.tip('dungeon1', 'Labirinto! Tem armadilhas e baús escondidos. A porta do chefe fica no fundo: siga a trilha dourada.', { once: true });
    if (S.kind === 'arena') {
      this.tip('arena1', `Chefe! Fica perto do Bóris. Se você travar depois de um golpe, aperta ${kname('switch')} e ele assume no seu lugar.`, { once: true, pri: true });
      if (S.boss && S.boss.adapted) this.tip('adapt', 'Ele está se adaptando ao mesmo golpe. Varia os ataques ou faz Switch pra zerar isso.', { cd: 70 });
    }
    if (S.kind === 'town' && G.fade <= 0) {
      if (P.statPts > 0) this.tip('stats', `Você tem ${P.statPts} pontos de atributo pra distribuir. Abre o menu (${kname('menu')}) em Status.`, { cd: 150 });
      else if (P.slots.length < slotsForLevel(P.level)) this.tip('slot', `Tem um slot de skill livre! Menu (${kname('menu')}) → Skills.`, { cd: 150 });
      else { const w = weapon(); if (w && w.dur / w.maxDur < 0.3) this.tip('dur', 'Sua arma está bem gasta. A ferreira Nina conserta.', { cd: 150 }); }
      this.tip('town1', 'O quadro de missões tem trabalhos que pagam bem. E a Estalagem recupera a vida e salva o jogo.', { once: true });
      if (P.maxFloor > S.floor) this.tip('gate', `O portal no centro da cidade leva ao Andar ${Math.min(P.maxFloor, 10)}. É só falar com ele.`, { cd: 120 });
    }
    if (P.statPts > 0 && S.kind !== 'town') this.tip('lvl', 'Subiu de nível! Depois distribui os pontos de FOR e AGI no menu.', { once: true });
    // conversa de passeio
    this.chatT -= dt;
    if (this.chatT <= 0) {
      this.chatT = rand(80, 140);
      if (!near.length && S.kind !== 'arena' && CFG.guideTips === 'normal') this.tip('chat' + Math.floor(G.t), pick(GUIDE_CHAT[S.kind] || GUIDE_CHAT.field), { cd: 1 });
    }
  },
  intro() {
    UI.dialog([
      [GUIDE_NAME, 'Ei, você aí! Acabou de chegar, né? Dá pra ver pela cara de perdido.'],
      [GUIDE_NAME, 'Eu sou a Nyra, guia de iniciantes. O Arbítrio me designou pra acompanhar quem chega... mas, cá entre nós, eu escolho quem eu acompanho.'],
      [GUIDE_NAME, 'Vou andar com você, ajudar nas lutas e fazer curativos quando a coisa apertar.'],
      [GUIDE_NAME, 'Siga a seta e a trilha douradas: elas mostram o próximo objetivo. Quando quiser uma dica, chega perto e fala comigo.'],
      [GUIDE_NAME, 'Se eu falar demais, é só pedir que eu fico quieta. Nas Configurações dá pra me dispensar também. Mas não faz isso, tá?'],
    ], () => saveGame(true));
  },
};

const GUIDE_CHAT = {
  town: ['Dizem que tem gente que nunca sai da cidade do primeiro andar. Não julgo, mas lá fora é mais bonito.', 'Já provou a comida da estalagem? Cozinhar com carne de lebre dá um prato e tanto.', 'A Nina forja armas incríveis se você levar o material raro do andar.'],
  field: ['Olha esse céu... às vezes eu esqueço que é tudo feito pelo Arbítrio.', 'Lobos andam em bando. Se ver um, procura os outros.', 'Treinar uma skill só funciona com ela no slot. Usa bastante!', 'Aparo perfeito no tempo certo deixa o inimigo atordoado. Vale treinar.'],
  dungeon: ['Odeio labirintos. Tudo parece igual.', 'Com a skill Detecção, as armadilhas aparecem antes de você pisar.', 'Baús trancados precisam da skill Destrancar. Fica a dica.'],
};

// ---------- integração com o jogo ----------
{
  const _load = loadScene; loadScene = function (kind, floor, spot) { _load(kind, floor, spot); Guide.spawn(); if (kind === 'arena') Guide.cdTip = 0; };
  const _upd = update; update = function (dt) { _upd(dt); if (S && !G.pendingScene && P) Guide.update(dt); };
  const _near = nearestInteract; nearestInteract = function () {
    const it = _near();
    if (!it && Guide.e && pl && performance.now() - (UI.closedAt || 0) > 900 && dist(pl, Guide.e) < 48 && !S.enemies.some((t) => !t.dead && t.aware && dist(t, pl) < 260)) return { o: Guide.e, type: 'guide' };
    return it;
  };
  const _int = interact; interact = function () { const it = nearestInteract(); if (it && it.type === 'guide') { Audio2.sfx('ui'); UI.guide(); return; } _int(); };
}

// conversa com a guia
UI.guide = function () {
  const o = Guide.objective();
  const back = () => UI.guide();
  const talk = (lines) => UI.dialog(lines.map((t) => [GUIDE_NAME, t]), back);
  const next = () => {
    const f = S.floor, lines = [];
    if (S.kind === 'town') lines.push(P.maxFloor > f ? `Este andar já foi vencido. Fala com o portal no centro da cidade para subir ao Andar ${Math.min(P.maxFloor, 10)}.` : `Saia pelos campos (a seta mostra o caminho), atravesse até a entrada do Labirinto e encontre a porta do chefe do Andar ${f}.`);
    if (S.kind === 'field') lines.push(P.maxFloor > f ? 'Já vencemos este andar. Volta pra cidade e usa o portal.' : 'A entrada do Labirinto fica no fim do caminho. Caça uns monstros no trajeto pra ganhar nível.');
    if (S.kind === 'dungeon') lines.push(P.maxFloor > f ? 'O chefe daqui já caiu. Podemos voltar.' : 'Siga a trilha até a porta do chefe. Lá a gente faz a reunião de estratégia com o Bóris e a Iara.');
    const rec = FLOORS[f].lvl || f * 3;
    if (P.level < rec) lines.push(`O chefe deste andar é forte para o seu nível (${P.level}). Eu recomendaria chegar perto do nível ${rec} antes.`);
    else lines.push(`Seu nível (${P.level}) está bom para este andar.`);
    if (P.statPts > 0) lines.push(`E não esquece: você tem ${P.statPts} pontos de atributo guardados.`);
    if ((P.items.pocao || 0) < 3) lines.push('Você está com poucas poções. Compra mais na loja antes de sair.');
    talk(lines);
  };
  UI.open(() => `<div class="panel small-panel guide-panel">
      <div class="guide-head"><div class="pv mini" id="pvslot"></div><div><h2>${GUIDE_NAME}</h2><p class="muted">Guia de iniciantes</p><p>${o ? `Próximo objetivo: <b>${esc(o.label)}</b>.` : 'Agora é com você. Eu fico de olho!'}</p></div></div>
      <div class="btns col">
        <button class="primary" data-act="next">O que eu faço agora?</button>
        <button data-act="combat">Como funciona o combate?</button>
        <button data-act="growth">Como fico mais forte?</button>
        <button data-act="gear">Equipamento, roupas e dinheiro</button>
        <button data-act="boss">Dicas para chefes</button>
        <button data-act="quiet">${CFG.guideTips === 'normal' ? 'Fala menos, por favor' : CFG.guideTips === 'poucas' ? 'Pode voltar a dar dicas' : 'Pode voltar a falar'}</button>
        <button data-act="wait">${Guide.wait ? 'Vem comigo' : 'Me espera aqui'}</button>
        <button class="ghost" data-act="close">Até já</button>
      </div></div>`, {
    next,
    combat: () => talk([`Golpe livre com ${kname('attack')}: fraco, mas rápido. O forte são os golpes de espada: segure ${kname('art1')} até a arma brilhar.`, 'Depois de um golpe de espada vem o pós-movimento: você fica parado e leva mais dano. Escolha o momento.', `Vermelho no chão: role (${kname('roll')}) ou apare (${kname('parry')}). Aparo no último instante é perfeito e atordoa o inimigo.`, `Roxo não dá pra aparar: só sair. E ${kname('lock')} trava a mira no inimigo mais perto.`]),
    growth: () => talk(['Não tem classe aqui. Você é o que você treina.', 'As skills ficam em slots e sobem de 0 a 1000 só usando. Golpes novos aparecem conforme a proficiência da arma sobe.', 'A cada nível você ganha 3 pontos: FOR deixa os golpes mais fortes e aguenta armas pesadas; AGI deixa mais rápido e acerta mais críticos.', 'Dizem que quem treina espada até 200 e faz 10 aparos perfeitos ganha algo especial do Arbítrio...']),
    gear: () => talk(['A loja de cada andar vende armas e roupas melhores. Cota Leve é equilibrada, Sobretudo dá agilidade e o Peitoral aguenta mais pancada.', 'Na aba Aparência do menu você troca o visual de graça. Eu gosto de casaco escuro, mas é você que manda.', 'A ferreira conserta, aprimora (+1, +2...) e forja armas com materiais do andar. Durabilidade zerada deixa a arma fraca.', 'Ducados vêm dos monstros e das missões do quadro. Vender material sobrando também ajuda.']),
    boss: () => talk(['Antes de entrar, fala com a porta do chefe: Bóris e Iara entram com você.', `Bóris segura o chefe. Quando você travar no pós-movimento, ${kname('switch')} faz ele assumir.`, 'Cada barra de vida do chefe muda o padrão. Na última, ele troca de arma. Fica atento!', 'Quem dá o golpe final ganha o bônus de Último Golpe: um item único. Vale a pena guardar um golpe forte pro fim.']),
    quiet: () => { CFG.guideTips = CFG.guideTips === 'normal' ? 'poucas' : 'normal'; saveCfg(); Guide.speak(CFG.guideTips === 'normal' ? 'Oba! Vou te avisando das coisas.' : 'Tá bom, só falo o importante.', 3); UI.refresh(); },
    wait: () => { Guide.wait = !Guide.wait; Guide.speak(Guide.wait ? 'Eu fico aqui. Me chama quando voltar.' : 'Bora!', 2.5); UI.close(); },
  }, '', () => GUIDE_HERO);
};

// ---------- desenho ----------
function guideSync(R) {
  const e = Guide.e; if (!e) return;
  e._key = 'guide';
  const g = R.ent(e, () => { const m = buildHero(GUIDE_HERO); m.userData.h = 1.8; return m; });
  g.visible = R.camera.position.distanceTo(g.position) > 1.6;
  R.animHuman(g, e.swing > 0 ? { mode: 'swing', k: 1 - e.swing } : null);
  const u = g.userData; u.spd = lerp(u.spd || 0, u.moving ? 1 : 0, Math.min(1, G.dt * 8)); animHeroExtra(g, u.spd, null);
}
function drawGuideHUD(g, W, H) {
  if (!Guide.e || G.photo) return;
  const e = Guide.e;
  // cursor e nome
  const p = R3.project(e.x, e.y, 2.15);
  if (p) drawCursor(g, p.x, p.y, '#5aff7a', GUIDE_NAME + (Guide.wait ? ' (esperando)' : ''), null, null);
  // balão de fala
  if (Guide.say) {
    const s = Guide.say, a = clamp(s.t / 0.3, 0, 1);
    const pos = p && p.x > 40 && p.x < W - 40 && p.y > 60 ? { x: p.x, y: p.y - 30 } : { x: W / 2, y: H * 0.72 };
    g.save(); g.globalAlpha = a; g.font = `600 13px ${FONT_B}`;
    const words = s.text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > 250 && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    const bw = Math.min(272, Math.max(...lines.map((l) => g.measureText(l).width)) + 22), bh = lines.length * 17 + 26;
    const bx = clamp(pos.x - bw / 2, 8, W - bw - 8), by = clamp(pos.y - bh, 8, H - bh - 8);
    g.fillStyle = 'rgba(250,246,236,.95)'; roundRect(g, bx, by, bw, bh, 10); g.fill();
    g.beginPath(); g.moveTo(clamp(pos.x, bx + 14, bx + bw - 14) - 7, by + bh); g.lineTo(clamp(pos.x, bx + 14, bx + bw - 14) + 7, by + bh); g.lineTo(clamp(pos.x, bx + 14, bx + bw - 14), by + bh + 9); g.fill();
    g.fillStyle = '#3a6a9a'; g.font = `700 11px ${FONT_B}`; g.textAlign = 'left'; g.fillText(GUIDE_NAME, bx + 11, by + 15);
    g.fillStyle = '#1e1a24'; g.font = `600 13px ${FONT_B}`; lines.forEach((l, i) => g.fillText(l, bx + 11, by + 32 + i * 17));
    g.restore();
  }
}
// seta e trilha do objetivo (desenhadas sob o HUD)
function drawObjective(g, W, H) {
  if (!CFG.guideArrow || G.photo || !S || S.kind === 'arena' || S.duel || pl.state === 'dead') return;
  const tr = Guide.trail(); if (!tr) return;
  // trilha dourada no chão
  tr.pts.forEach((q, i) => { const p = R3.project(q.x, q.y, 0.06); if (!p) return; const a = (0.75 - i * 0.04) * (0.6 + 0.4 * Math.sin(G.t * 4 - i * 0.7)); g.fillStyle = `rgba(255,215,110,${Math.max(0.12, a)})`; g.beginPath(); g.ellipse(p.x, p.y, 7, 3.5, 0, 0, Math.PI * 2); g.fill(); });
  // marcador do destino
  const o = tr.o, p = R3.project(o.x, o.y, 2.2), m = Math.round(tr.dist);
  const label = `${o.label} · ${m} m`;
  g.save(); g.font = `700 12px ${FONT_B}`; g.textAlign = 'center';
  if (p && p.x > 30 && p.x < W - 30 && p.y > 30 && p.y < H - 30) {
    const bob = Math.sin(G.t * 3) * 3;
    g.fillStyle = '#ffd86a'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(p.x, p.y + bob); g.lineTo(p.x - 9, p.y - 12 + bob); g.lineTo(p.x, p.y - 24 + bob); g.lineTo(p.x + 9, p.y - 12 + bob); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 3; g.strokeText(label, p.x, p.y - 32 + bob); g.fillStyle = '#fff4d0'; g.fillText(label, p.x, p.y - 32 + bob);
  } else {
    // seta na borda apontando para o destino
    const yaw = G.camYaw != null ? G.camYaw : -Math.PI / 2, ang = Math.atan2(o.y - pl.y, o.x - pl.x) - yaw;
    const sx = Math.sin(ang), sy = -Math.cos(ang); // frente = topo da tela
    const cx = W / 2, cy = H / 2, rx = W / 2 - 70, ry = sy > 0 ? H / 2 - 160 : H / 2 - 110, k = Math.min(rx / Math.abs(sx || 1e-6), ry / Math.abs(sy || 1e-6));
    const x = cx + sx * k, y = cy + sy * k, rot = Math.atan2(sy, sx);
    g.translate(x, y); g.save(); g.rotate(rot);
    g.fillStyle = '#ffd86a'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(18, 0); g.lineTo(-10, -12); g.lineTo(-4, 0); g.lineTo(-10, 12); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.lineWidth = 3; g.strokeText(label, 0, 30); g.fillStyle = '#fff4d0'; g.fillText(label, 0, 30);
  }
  g.restore();
}
