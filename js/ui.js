// Lâminas do Firmamento — interface HTML (menus, diálogos, lojas, criação) e laço principal
'use strict';

const LOOK_PAL = {
  hair: ['#2a2228', '#141418', '#6a4a2a', '#d8c08a', '#b84a2a', '#e8e8f0', '#4a5a8a', '#3a7a5a', '#c86aa0'],
  coat: ['#2a3a5a', '#18171d', '#7a2a2a', '#2a5a3a', '#e8e4dc', '#5a3a7a', '#3a5a7a', '#8a6a3a', '#a8a8b8'],
  trim: ['#c8a040', '#c0c8d8', '#d84a4a', '#4ab8e8', '#5ad88a', '#1a1a1a'],
  eyes: ['#3a6ad0', '#2a2a30', '#6a4a2a', '#3a9a5a', '#c83a3a', '#9a5ad8', '#d8a83a'],
};
function lookEditor(L) {
  const sw = (k, label) => `<div><div class="lbl">${label}</div><div class="swatches">${LOOK_PAL[k].map((h) => `<button class="sw ${L[k] === h ? 'on' : ''}" style="background:${h}" data-act="look" data-k="${k}" data-v="${h}" aria-label="${label} ${h}"></button>`).join('')}</div></div>`;
  return `<div class="lbl">Penteado</div><div class="chips">${Object.entries(HAIR_STYLES).map(([k, n]) => `<button class="${L.hairStyle === k ? 'on' : ''}" data-act="look" data-k="hairStyle" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="row2">${sw('hair', 'Cabelo')}${sw('eyes', 'Olhos')}</div>
    <div class="row2">${sw('coat', 'Cor da roupa')}${sw('trim', 'Detalhes')}</div>`;
}

const UI = {
  el: null, handlers: {}, renderFn: null, dlg: null,
  init() { this.el = document.getElementById('ui'); this.el.addEventListener('click', (e) => this.onClick(e)); this.el.addEventListener('input', (e) => this.onInput(e)); },
  onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const fn = this.handlers[b.dataset.act]; if (fn) { Audio2.unlock(); Audio2.sfx('ui'); fn(b.dataset, b); }
  },
  onInput(e) { const fn = this.handlers['input:' + e.target.id]; if (fn) fn(e.target.value); },
  open(renderFn, handlers, cls, pvSrc) {
    this.pvSrc = pvSrc || null;
    this.renderFn = renderFn; this.handlers = handlers || {};
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    this.handlers.close = this.handlers.close || (() => this.close());
    this.el.className = 'show ' + (cls || '');
    this.refresh(); G.paused = true; Input.down = {}; Input.pressed = {};
  },
  refresh() { if (this.renderFn) { const sc = this.el.querySelector('.scrollbox'); const top = sc ? sc.scrollTop : 0; this.el.innerHTML = this.renderFn(); const sc2 = this.el.querySelector('.scrollbox'); if (sc2) sc2.scrollTop = top; const pv = this.el.querySelector('#pvslot'); if (pv && this.pvSrc) Preview.attach(pv, this.pvSrc); } },
  close() { this.closedAt = performance.now(); this.el.className = ''; this.el.innerHTML = ''; this.renderFn = null; this.handlers = {}; G.paused = false; Input.down = {}; Input.pressed = {}; if (this.afterClose) { const f = this.afterClose; this.afterClose = null; f(); } },
  isOpen() { return this.el.classList.contains('show'); },

  // ---------- Diálogo ----------
  dialog(lines, cb) {
    if (!lines || !lines.length) { if (cb) cb(); return; }
    let i = 0;
    const next = () => { i++; if (i >= lines.length) { this.close(); if (cb) cb(); } else this.refresh(); };
    this.open(() => {
      const [who, text] = lines[i];
      const sys = who === 'Arbítrio';
      return `<div class="dialog ${sys ? 'sys' : ''}" data-act="next"><div class="who">${esc(who)}</div><p>${esc(text)}</p><div class="hint">${i + 1}/${lines.length} · clique, E ou Espaço</div></div>`;
    }, { next }, 'dlgmode');
    this.dlgNext = next;
  },

  // ---------- Título ----------
  title() {
    const has = !!store.get(SAVE_KEY); const mon = store.get(MONUMENT_KEY) || [];
    this.open(() => `
      <div class="title">
        <div class="sky"><svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1640"/><stop offset=".55" stop-color="#5a3f7a"/><stop offset="1" stop-color="#f0a46a"/></linearGradient>
          <linearGradient id="cs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3554"/><stop offset=".5" stop-color="#6c6488"/><stop offset="1" stop-color="#2c2842"/></linearGradient></defs>
          <rect width="800" height="520" fill="url(#tg)"/>
          ${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 197) % 800}" cy="${(i * 89) % 260}" r="${(i % 3) * 0.6 + 0.6}" fill="#fff" opacity="${0.3 + (i % 5) / 8}"/>`).join('')}
          <ellipse cx="400" cy="470" rx="520" ry="60" fill="#f6c48a" opacity=".35"/>
          <g class="castle">
            ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => { const w = 300 - k * 24, y = 360 - k * 26; return `<rect x="${400 - w / 2}" y="${y}" width="${w}" height="24" fill="url(#cs)"/><rect x="${400 - w / 2}" y="${y}" width="${w}" height="3" fill="#b8b0d8" opacity=".6"/>${Array.from({ length: Math.floor(w / 22) }, (_, j) => `<rect x="${400 - w / 2 + 8 + j * 22}" y="${y + 9}" width="5" height="8" fill="#ffd27a" opacity="${(j + k) % 3 ? 0.85 : 0.25}"/>`).join('')}`; }).join('')}
            <polygon points="400,40 368,104 432,104" fill="#4a4468"/><polygon points="376,104 384,82 392,104 400,76 408,104 416,82 424,104" fill="#ffd84a"/>
            <polygon points="250,384 400,520 550,384" fill="#2a2640"/><polygon points="300,384 400,480 420,384" fill="#3a3456"/>
          </g>
          <g opacity=".7"><ellipse cx="140" cy="300" rx="110" ry="14" fill="#fff" opacity=".25"/><ellipse cx="680" cy="250" rx="140" ry="16" fill="#fff" opacity=".2"/><ellipse cx="620" cy="420" rx="160" ry="18" fill="#ffe2c0" opacity=".25"/></g>
        </svg></div>
        <div class="title-card">
          <h1>Lâminas do Firmamento</h1>
          <p class="lead">Um castelo flutuante de dez andares. Nenhum botão de sair. Sem classes, sem magia: só o que você treinar com a própria lâmina.</p>
          <div class="btns">
            ${has ? '<button class="primary" data-act="cont">Continuar</button>' : ''}
            <button class="${has ? '' : 'primary'}" data-act="new">Novo personagem</button>
            <button data-act="help">Controles</button>
            <button data-act="settings">Configurações</button>
          </div>
          ${mon.length ? `<p class="small">Monumento dos Caídos: ${mon.length} nome(s) gravado(s).</p>` : ''}
          <p class="small">Jogo original de ação e RPG. Teclado e mouse, controle ou celular.</p>
        </div>
      </div>`, {
      cont: () => { if (loadSave()) { this.close(); startWorld(false); } },
      new: () => { if (has) this.confirm('Criar um novo personagem apaga o progresso salvo. Continuar?', () => this.create()); else this.create(); },
      help: () => this.help(() => this.title()),
      settings: () => this.settings(() => this.title()),
      close: () => {},
    }, 'full');
  },

  confirm(text, yes, no) {
    const back = this.renderFn, backH = this.handlers, backCls = this.el.className.replace('show ', '');
    this.open(() => `<div class="panel small-panel"><h2>Confirmar</h2><p>${esc(text)}</p><div class="btns"><button class="danger" data-act="yes">Sim</button><button data-act="no">Não</button></div></div>`, {
      yes: () => { yes(); },
      no: () => { if (no) no(); else if (back) this.open(back, backH, backCls); else this.close(); },
    });
  },

  // ---------- Criação ----------
  create() {
    const c = { name: '', weapon: 'espada', support: 'deteccao', hair: '#2a2228', coat: '#2a3a5a', hairStyle: 'espetado', eyes: '#3a6ad0', trim: '#c8a040', hardcore: false };
    const supports = ['deteccao', 'ocultacao', 'socorros', 'culinaria', 'ferraria', 'coleta'];
    const wDesc = { espada: 'Equilibrada. Estocada Vórtice é um golpe de longo alcance.', florete: 'Rápido e preciso. Estocadas com investida.', adaga: 'Muito rápida, alto crítico, alcance curto.', katana: 'Cortes amplos e fortes.', machado: 'Lento e devastador. Exige FOR.', lanca: 'O maior alcance. Dano de Perfuração.', maca: 'Impacto: quebra armaduras e atordoa.', punhos: 'Artes Marciais: golpes curtíssimos e velozes.' };
    this.open(() => `
      <div class="panel create">
        <h2>Criar personagem</h2>
        <p class="note">Aqui não existem classes. Você escolhe uma arma inicial e uma skill de suporte; o resto se forma pelo que você treinar. São 2 slots de skill no nível 1, mais um nos níveis 6, 12 e 20, e depois um a cada 10 níveis.</p>
        <div class="scrollbox">
        <div class="look-grid">
          <div class="pv" id="pvslot"></div>
          <div>
            <label class="field">Nome do avatar <input id="cname" maxlength="16" value="${esc(c.name)}" placeholder="Ex.: Corvo" autocomplete="off"></label>
            ${lookEditor(c)}
          </div>
        </div>
        <div class="lbl">Arma inicial</div>
        <div class="cards">${Object.keys(WEAPON_TYPES).map((k) => `<button class="card ${c.weapon === k ? 'on' : ''}" data-act="weapon" data-v="${k}"><b>${WEAPON_TYPES[k].name}</b><span class="tag">${DMG_TYPES[WEAPON_TYPES[k].dmg]}</span><small>${wDesc[k]}</small></button>`).join('')}</div>
        <div class="lbl">Skill de suporte inicial</div>
        <div class="cards">${supports.map((k) => `<button class="card ${c.support === k ? 'on' : ''}" data-act="support" data-v="${k}"><b>${SKILLS[k].name}</b><small>${SKILLS[k].desc}</small></button>`).join('')}</div>
        <div class="lbl">Modo</div>
        <div class="cards two">
          <button class="card ${!c.hardcore ? 'on' : ''}" data-act="mode" data-v="0"><b>Padrão</b><small>Ao cair, você é reconstruído na estalagem e perde 10% dos Ducados e durabilidade.</small></button>
          <button class="card ${c.hardcore ? 'on' : ''}" data-act="mode" data-v="1"><b>Coroa de Ferro</b><small>Morte permanente: o personagem é apagado e o nome vai para o Monumento dos Caídos.</small></button>
        </div>
        </div>
        <div class="btns"><button class="primary" data-act="go">Mergulhar na Coroa</button><button data-act="back">Voltar</button></div>
      </div>`, {
      'input:cname': (v) => { c.name = v; },
      look: (d) => { c[d.k] = d.v; this.refresh(); },
      weapon: (d) => { c.weapon = d.v; this.refresh(); }, support: (d) => { c.support = d.v; this.refresh(); },
      mode: (d) => { c.hardcore = d.v === '1'; this.refresh(); },
      back: () => this.title(),
      go: () => {
        const name = (c.name || '').trim() || 'Viajante';
        newCharacter({ name, weapon: c.weapon, support: c.support, hardcore: c.hardcore, look: { hair: c.hair, coat: c.coat, hairStyle: c.hairStyle, eyes: c.eyes, trim: c.trim } });
        G.cache = {}; this.close(); startWorld(true);
      },
    }, 'full dim', () => ({ look: c, style: 'gibao', weapon: c.weapon, dual: false }));
  },

  // ---------- Menu principal ----------
  menu(tab) {
    tab = tab || 'status';
    const tabs = [['status', 'Status'], ['visual', 'Aparência'], ['skills', 'Skills'], ['itens', 'Itens'], ['missoes', 'Missões'], ['sistema', 'Sistema']];
    const H = {
      tab: (d) => { tab = d.v; this.refresh(); },
      str: () => { if (P.statPts > 0) { P.statPts--; P.str++; this.refresh(); } },
      agi: () => { if (P.statPts > 0) { P.statPts--; P.agi++; this.refresh(); } },
      add: (d) => { if (P.slots.length < slotsForLevel(P.level)) { P.slots.push(d.v); P.prof[d.v] = P.prof[d.v] || 0; this.refresh(); } },
      rem: (d) => { const id = d.v; this.confirm(`Remover ${SKILLS[id].name} do slot zera a proficiência dela (${Math.floor(prof(id))}/1000). Remover mesmo assim?`, () => { P.slots = P.slots.filter((s) => s !== id); P.prof[id] = 0; this.menu('skills'); }, () => this.menu('skills')); },
      look: (d) => { P.look = heroLook(P.look); P.look[d.k] = d.v; this.refresh(); },
      equip2: (d) => { P.equip.mao2 = +d.v; this.refresh(); },
      equip: (d) => { const it = gearBy(+d.v); if (!it) return; if (it.kind === 'arma') { P.equip.arma = it.uid; if (P.equip.mao2 === it.uid) P.equip.mao2 = null; } if (it.kind === 'armadura') P.equip.armadura = it.uid; if (it.kind === 'acessorio') P.equip.acessorio = it.uid; this.refresh(); },
      unequip: (d) => { P.equip[d.v] = null; this.refresh(); },
      use: (d) => { if (useItem(d.v)) this.refresh(); else this.refresh(); },
      save: () => { if (S.kind === 'arena') { msg('Não dá para salvar durante uma luta de chefe.', '#f99'); return; } saveGame(); this.refresh(); },
      mute: () => { CFG.muted = !CFG.muted; saveCfg(); this.refresh(); },
      settings: () => this.settings(() => this.menu('sistema')),
      help: () => this.help(() => this.menu('sistema')),
      quit: () => this.confirm(P.hardcore ? 'Voltar ao título? O progresso desde o último salvamento se perde.' : 'Voltar ao título? Salve antes se quiser manter o progresso.', () => { G.running = false; S = null; this.title(); }, () => this.menu('sistema')),
    };
    this.open(() => {
      let body = '';
      if (tab === 'status') body = this.statusTab();
      if (tab === 'visual') body = this.visualTab();
      if (tab === 'skills') body = this.skillsTab();
      if (tab === 'itens') body = this.itemsTab();
      if (tab === 'missoes') body = this.questsTab();
      if (tab === 'sistema') body = `<div class="sec"><p>Modo: <b>${P.hardcore ? 'Coroa de Ferro (morte permanente)' : 'Padrão'}</b></p><div class="btns left"><button data-act="save">Salvar agora</button><button data-act="settings">Configurações</button><button data-act="mute">${Audio2.muted ? 'Ligar som' : 'Desligar som'}</button><button data-act="help">Controles</button><button class="danger" data-act="quit">Voltar ao título</button></div><p class="note">O jogo salva automaticamente ao derrotar um chefe e ao descansar na estalagem. O salvamento fica só neste navegador.</p></div>`;
      return `<div class="panel menu"><div class="tabs">${tabs.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-act="tab" data-v="${k}">${n}</button>`).join('')}<button class="x" data-act="close" aria-label="Fechar">×</button></div><div class="scrollbox">${body}</div></div>`;
    }, H, '', () => playerHeroParams());
  },
  visualTab() {
    const L = heroLook(P.look), a = armor();
    const outfits = P.gear.filter((it) => it.kind === 'armadura');
    return `<div class="look-grid">
      <div><div class="pv" id="pvslot"></div><p class="muted center">Arraste para girar</p></div>
      <div>
        <div class="sec"><h3>Roupa</h3>
          <p class="muted">Equipada: <b style="color:${a ? RARITY_COLOR[a.rarity] : '#cfd8e3'}">${a ? esc(a.name) : 'nenhuma'}</b>${a ? ` · ${OUTFITS[armorStyle(a)].name}` : ''}</p>
          <div class="cards outfit">${outfits.map((it) => `<button class="card ${P.equip.armadura === it.uid ? 'on' : ''}" data-act="equip" data-v="${it.uid}"><b style="color:${RARITY_COLOR[it.rarity]}">${esc(it.name)}</b><span class="tag">${OUTFITS[armorStyle(it)].name}</span><small>DEF ${it.def}${it.bonus ? ' · ' + Object.entries(it.bonus).map(([k, v]) => `+${v} ${k === 'str' ? 'FOR' : 'AGI'}`).join(' ') : ''}</small></button>`).join('')}</div>
          <p class="note">Cada roupa muda o visual: Gibão, Cota Leve, Sobretudo (casaco longo), Peitoral, Manto (com capa) e Véu. A loja de cada andar vende Cota Leve, Sobretudo e Peitoral.</p>
        </div>
        <div class="sec"><h3>Visual</h3>${lookEditor(L)}<p class="note">Trocar o visual é grátis. A cor principal tinge a roupa equipada.</p></div>
      </div>
    </div>`;
  },
  statusTab() {
    const d = derived(), w = weapon();
    const row = (k, v) => `<tr><td>${k}</td><td class="num">${v}</td></tr>`;
    return `<div class="grid2">
      <div class="sec"><h3>${esc(P.name)} <span class="muted">Nível ${P.level}</span></h3>
        <div class="bar"><i style="width:${P.xp / xpToNext(P.level) * 100}%"></i></div><p class="muted">EXP ${fmt(P.xp)} / ${fmt(xpToNext(P.level))}</p>
        <div class="stat"><span>FOR <b>${P.str}</b>${bonusStat('str') ? ` <em>+${bonusStat('str')}</em>` : ''}</span><button data-act="str" ${P.statPts ? '' : 'disabled'}>+</button></div>
        <div class="stat"><span>AGI <b>${P.agi}</b>${bonusStat('agi') ? ` <em>+${bonusStat('agi')}</em>` : ''}</span><button data-act="agi" ${P.statPts ? '' : 'disabled'}>+</button></div>
        <p class="muted">${P.statPts} ponto(s) livre(s). São 3 por nível, só para FOR ou AGI, sem nível máximo. FOR aumenta dano e HP e libera armas pesadas. AGI aumenta velocidade, crítico e ritmo de ataque.</p>
      </div>
      <div class="sec"><h3>Atributos derivados</h3><table>
        ${row('HP', `${fmt(P.hp)} / ${fmt(maxHp())}`)}${row('Ataque', fmt(d.atk))}${row('Defesa', fmt(d.def))}${row('Crítico', (d.crit * 100).toFixed(1) + '%')}${row('Ritmo de ataque', d.atkSpd.toFixed(2) + '×')}${row('Velocidade', fmt(d.spd))}${row('Tipo de dano', DMG_TYPES[d.dmgType])}${row('Recargas', Math.round(d.cdMult * 100) + '%')}
        ${w && d.heavy ? `<tr><td colspan="2" class="warn">Arma pesada demais: FOR ${STR()}/${w.req}</td></tr>` : ''}
      </table></div>
      <div class="sec"><h3>Registro</h3><table>${row('Tempo de jogo', Math.floor(P.playTime / 3600) + 'h ' + Math.floor(P.playTime % 3600 / 60) + 'min')}${row('Andar mais alto', P.maxFloor)}${row('Monstros derrotados', fmt(P.kills))}${row('Quedas', P.deaths)}${row('Aparos perfeitos', P.perfectParries)}${row('Skills completas', Object.values(P.prof).filter((v) => v >= 1000).length)}</table></div>
    </div>`;
  },
  skillsTab() {
    const max = slotsForLevel(P.level), wt = wType();
    const visible = (id) => { const s = SKILLS[id]; if (s.locked && !P.unlocked[s.locked]) return false; if (s.hiddenUntil && prof(s.hiddenUntil.skill) < s.hiddenUntil.prof && !(P.prof[id] > 0) && !slotted(id)) return false; return true; };
    const avail = Object.keys(SKILLS).filter((id) => !slotted(id) && visible(id));
    const arts = ARTS[wt];
    return `<div class="sec"><h3>Slots de skill <span class="muted">${P.slots.length}/${max}</span></h3>
      <p class="note">Skills só sobem com o uso (0 a 1000) e só enquanto estão num slot. Removê-la zera a proficiência.</p>
      ${P.slots.map((id) => `<div class="skill"><div><b>${SKILLS[id].name}</b> <span class="tag">${SKILL_CAT_NAME[SKILLS[id].cat]}</span><div class="bar"><i style="width:${prof(id) / 10}%"></i></div><small>${Math.floor(prof(id))}/1000${prof(id) >= 1000 ? ' · Completa' : ''} · ${SKILLS[id].desc}</small></div><button class="ghost" data-act="rem" data-v="${id}">Remover</button></div>`).join('')}
      ${Array.from({ length: max - P.slots.length }, () => '<div class="skill empty">Slot livre</div>').join('')}
      <p class="muted">Próximo slot: ${P.level < 6 ? 'nível 6' : P.level < 12 ? 'nível 12' : P.level < 20 ? 'nível 20' : 'nível ' + (Math.floor((P.level - 20) / 10) * 10 + 30)}</p></div>
      <div class="sec"><h3>Golpes de ${WEAPON_TYPES[wt].name}</h3>
      ${slotted(WEAPON_TYPES[wt].skill) ? '' : `<p class="warn">A skill ${SKILLS[WEAPON_TYPES[wt].skill].name} não está num slot: sem golpes com esta arma.</p>`}
      <div class="arts">${arts.map((a) => { const ok = availableArts().includes(a); return `<div class="art ${ok ? '' : 'off'}"><i style="background:${a.color}"></i><div><b>${a.name}</b><small>${a.hits.length} golpe(s) · pré ${a.pre}s · pós ${a.post}s · recarga ${a.cd}s · ${a.combo ? `composição secreta: ${a.req}+ e outra skill no slot` : `requer ${a.req}`}</small></div></div>`; }).join('')}</div>
      ${P.unlocked.gemeas ? `<h3>Golpes das Lâminas Gêmeas</h3>${dualActive() ? '' : '<p class="warn">Para usar: coloque Lâminas Gêmeas num slot, equipe uma espada e outra espada na mão esquerda (Itens).</p>'}<div class="arts">${DUAL_ARTS.map((a) => `<div class="art ${dualActive() && prof('gemeas') >= a.req ? '' : 'off'}"><i style="background:${a.color}"></i><div><b>${a.name}</b><small>${a.hits.length} golpe(s) · pós ${a.post}s · recarga ${a.cd}s · requer Lâminas Gêmeas ${a.req}</small></div></div>`).join('')}</div>` : `<p class="muted">Dizem que um espadachim de reflexos raros pode receber do Arbítrio o direito de lutar com duas espadas. (Espada de Uma Mão 200 e 10 aparos perfeitos.)</p>`}
      <p class="note">Segure a tecla do golpe para fazer o pré-movimento (a arma brilha). Quando a postura completa, o sistema executa o golpe sozinho. Depois vem o pós-movimento, quando você fica imóvel e recebe +50% de dano.</p></div>
      <div class="sec"><h3>Skills disponíveis</h3>${avail.map((id) => `<div class="skill"><div><b>${SKILLS[id].name}</b> <span class="tag">${SKILL_CAT_NAME[SKILLS[id].cat]}</span><small>${SKILLS[id].desc}${P.prof[id] ? '' : ''}</small></div><button data-act="add" data-v="${id}" ${P.slots.length < max ? '' : 'disabled'}>Colocar</button></div>`).join('')}
      <p class="muted">Há skills Extra e Únicas que só aparecem quando certas condições são cumpridas.</p></div>`;
  },
  itemsTab() {
    const gearRow = (it) => {
      const eq = P.equip.arma === it.uid || P.equip.armadura === it.uid || P.equip.acessorio === it.uid;
      const isOff = P.equip.mao2 === it.uid;
      let info = '';
      if (it.kind === 'arma') info = `${WEAPON_TYPES[it.type].item} · ATQ ${it.atk} · Dur ${Math.round(it.dur)}/${it.maxDur} · FOR ${it.req} · +${it.plus} (${it.tries || 0}/${it.maxPlus} tentativas)`;
      if (it.kind === 'armadura') info = `${OUTFITS[armorStyle(it)].name} · DEF ${it.def} · Dur ${Math.round(it.dur)}/${it.maxDur}`;
      if (it.bonus) info += ' · ' + Object.entries(it.bonus).map(([k, v]) => `+${v} ${k === 'str' ? 'FOR' : 'AGI'}`).join(' ');
      const offBtn = P.unlocked.gemeas && it.kind === 'arma' && it.type === 'espada' && !eq ? (isOff ? '<button class="ghost" data-act="unequip" data-v="mao2">Tirar da mão esquerda</button>' : `<button data-act="equip2" data-v="${it.uid}">Mão esquerda</button>`) : '';
      return `<div class="item"><div><b style="color:${RARITY_COLOR[it.rarity]}">${esc(it.name)}</b> <span class="tag">${RARITY[it.rarity]}</span>${isOff ? ' <span class="tag">Mão esquerda</span>' : ''}<small>${info}</small></div>${eq ? `<button class="ghost" data-act="unequip" data-v="${it.kind}">Remover</button>` : `<button data-act="equip" data-v="${it.uid}">Equipar</button>`}${offBtn}</div>`;
    };
    const cons = Object.keys(P.items).filter((k) => !ITEMS[k].mat);
    const mats = Object.keys(P.items).filter((k) => ITEMS[k].mat);
    return `<div class="sec"><h3>Equipamento</h3>${P.gear.map(gearRow).join('') || '<p class="muted">Nada.</p>'}</div>
      <div class="sec"><h3>Consumíveis</h3>${cons.map((k) => `<div class="item"><div><b>${ITEMS[k].name}</b> ×${P.items[k]}<small>${ITEMS[k].desc}</small></div>${ITEMS[k].use && ITEMS[k].use !== 'teleporte' ? `<button data-act="use" data-v="${k}">Usar</button>` : ''}</div>`).join('') || '<p class="muted">Nada.</p>'}</div>
      <div class="sec"><h3>Materiais</h3>${mats.map((k) => `<div class="item"><div><b>${ITEMS[k].name}</b> ×${P.items[k]}<small>${ITEMS[k].desc}</small></div></div>`).join('') || '<p class="muted">Nenhum. Minere e colha nos campos.</p>'}</div>`;
  },
  questsTab() {
    const f = S.floor;
    const main = P.cleared[f] ? `Andar ${f} conquistado. Use o Portal para subir.` : `Atravesse ${FLOORS[f].name} até o Labirinto, a leste, e derrote o chefe do Andar ${f}.`;
    return `<div class="sec"><h3>A subida</h3><p>${main}</p><p class="muted">Nível recomendado para o chefe: ${FLOORS[f].lvl + 4}+</p></div>
      <div class="sec"><h3>Quadro do Arbítrio · Andar ${P.questFloor}</h3>${P.quests.map((q) => `<div class="item"><div><b>${esc(q.text)}</b><small>${q.prog}/${q.n} · recompensa: ${fmt(q.money)} Ducados, ${fmt(q.xp)} EXP${q.done ? ' · entregue' : ''}</small></div></div>`).join('') || '<p class="muted">Sem missões.</p>'}<p class="note">Entregue as missões completas no Quadro do Arbítrio da cidade.</p></div>`;
  },

  help(back) {
    this.open(() => `<div class="panel"><h2>Controles</h2><div class="scrollbox"><table class="keys">
      ${(() => { const K = (a) => Input.keyLabel(a); return Touch.want() ? [['Joystick (esquerda)', 'Mover'], ['Arrastar no lado direito', 'Girar câmera; para cima ou para baixo: zoom'], ['Toque rápido à direita / espada', 'Golpe livre'], ['Botões coloridos (segurar)', 'Golpes de espada: pré-movimento, execução assistida, pós-movimento'], ['Escudo', 'Aparar. No momento exato, é um Aparo Perfeito'], ['Seta circular', 'Rolar'], ['Alvo', 'Travar mira'], ['Mão', 'Interagir (aparece perto de NPCs, baús e portais)'], ['Switch', 'Na luta de chefe, Bóris assume'], ['Poção / Cristal / Telep. / Faca', 'Itens rápidos'], ['☰ / câmera', 'Menu / modo foto']] : [[`${K('up')} ${K('left')} ${K('down')} ${K('right')}`, 'Mover (relativo à câmera)'], ['Mouse (clique na tela para prender)', 'Girar a câmera em 3ª pessoa'], [`${K('camL')} ${K('camR')} / roda do mouse`, 'Girar câmera / aproximar e afastar'], [`${K('attack')} / clique esquerdo`, 'Golpe livre (fraco)'], [`${K('art1')} a ${K('art9')} (segurar)`, 'Golpes de espada: pré-movimento, execução assistida, pós-movimento'], [`${K('parry')} / clique direito`, 'Aparar. No momento exato, é um Aparo Perfeito: anula o golpe e atordoa'], [K('roll'), 'Rolar (invulnerável por um instante)'], [K('switch'), 'Switch: Bóris assume o chefe, cancela seu pós-movimento e zera a adaptação do chefe'], [K('lock'), 'Travar a mira no inimigo mais próximo'], [K('knife'), 'Arremessar faca (requer Arremesso de Lâmina)'], [`${K('potion')} / ${K('crystal')} / ${K('teleport')}`, 'Poção / Cristal de Cura / Cristal de Teleporte'], [K('interact'), 'Interagir, falar, abrir baú, coletar'], [K('photo'), 'Modo foto: câmera de frente para o personagem, sem HUD'], [`${K('menu')} / I`, 'Menu: status, aparência, skills, itens, missões'], ['Esc', 'Fechar janelas']]; })().map(([k, v]) => `<tr><td><kbd>${k}</kbd></td><td>${v}</td></tr>`).join('')}
      </table>
      <p class="note">Teclas, câmera, celular e controle (gamepad) podem ser ajustados em Configurações.${Pad.connected ? ' Controle conectado: veja a aba Controle.' : ''}</p>
      <h3>Como ler o perigo</h3><p><span class="chip red"></span> Vermelho: golpe aparável, pode aparar ou rolar. <span class="chip purple"></span> Roxo: não aparável, saia da área. <span class="chip gold"></span> Dourado: Golpe Julgador, apare para quebrar a barreira.</p>
      <h3>Cursores</h3><p>Verde: jogador ou aliado. Amarelo: NPC. Vermelho: monstro. Laranja: criminoso (atacar um laranja não muda sua cor).</p>
      </div><div class="btns"><button class="primary" data-act="close">Entendi</button></div></div>`, { close: () => { if (back) back(); else this.close(); } });
  },

  // ---------- NPCs ----------
  npc(n) {
    if (n.id === 'inn') return this.inn();
    if (n.id === 'smith') return this.smith('up');
    if (n.id === 'shop') return this.shop('buy', n.name);
    if (n.id === 'info') return this.info();
    if (n.id === 'board') return this.board();
    if (n.id === 'duel') return this.duel();
    if (n.id === 'hermit') return this.hermit();
    if (n.id === 'monument') return this.monument();
    if (n.id === 'iara') return this.iara();
  },
  iara() {
    const f = S.floor;
    const tips = ['O pós-movimento é o momento mais perigoso. Use o Switch [Q] para o Bóris cobrir você.', 'Se você repetir o mesmo golpe, o chefe se adapta e passa a receber menos dano. Varie, ou use o Switch para zerar isso.', 'Áreas roxas não dão para aparar. Saia delas.', 'Durabilidade baixa derruba seus atributos. Repare antes do chefe.', 'Detecção revela armadilhas e baús escondidos no Labirinto.', 'Ninguém tem magia aqui. Cura vem de poções, cristais e skills.', 'O Pardal vende relatórios dos chefes. Informação velha engana, mas ajuda.', 'Vale a pena ter Regeneração em Combate se você joga sozinho nos campos.'];
    const line = P.cleared[f] ? 'Este andar já é nosso. O Portal na praça leva ao próximo.' : `O Labirinto fica no fim de ${FLOORS[f].name}, a leste. Quando achar a porta do chefe, me chame para a reunião de estratégia.`;
    this.dialog([['Iara', line], ['Iara', pick(tips)]]);
  },
  inn() {
    const f = S.floor, cost = 10 * f;
    const recipes = [['espeto', { carne: 1 }, 0.55], ['ensopado', { carne: 2, erva: 2 }, 0.4], ['banquete', { lebre: 1, erva: 2 }, 0.3]];
    this.open(() => `<div class="panel"><h2>Estalagem · Dona Ilse</h2><p class="muted">"Cama quente e sopa honesta, querido."</p>
      <div class="sec"><div class="item"><div><b>Descansar e salvar</b><small>Recupera todo o HP e salva o jogo. ${cost} Ducados.</small></div><button data-act="rest" ${P.money >= cost ? '' : 'disabled'}>Descansar</button></div></div>
      <div class="sec"><h3>Cozinha ${slotted('culinaria') ? `<span class="muted">Culinária ${Math.floor(prof('culinaria'))}</span>` : ''}</h3>
      ${slotted('culinaria') ? recipes.map(([k, req, base]) => { const can = Object.entries(req).every(([i, n]) => hasItem(i, n)); const ch = Math.min(0.97, base + prof('culinaria') / 1000 * (1 - base)); return `<div class="item"><div><b>${ITEMS[k].name}</b><small>${ITEMS[k].desc} · usa ${Object.entries(req).map(([i, n]) => `${n}× ${ITEMS[i].name}`).join(', ')} · chance ${Math.round(ch * 100)}%</small></div><button data-act="cook" data-v="${k}" ${can ? '' : 'disabled'}>Cozinhar</button></div>`; }).join('') : '<p class="muted">Coloque a skill Culinária num slot para cozinhar. Carne Crua cai de feras, e erva dá para colher nos campos.</p>'}
      </div><div class="btns"><button data-act="close">Sair</button></div></div>`, {
      rest: () => { P.money -= cost; P.hp = maxHp(); pl.poison = 0; if (slotted('meditacao')) gainProf('meditacao', 5); saveGame(); this.refresh(); },
      cook: (d) => {
        const r = recipes.find((x) => x[0] === d.v); for (const [i, n] of Object.entries(r[1])) takeItem(i, n);
        gainProf('culinaria', 8);
        const ch = Math.min(0.97, r[2] + prof('culinaria') / 1000 * (1 - r[2]));
        if (Math.random() < ch) { addItem(d.v); msg(`Você preparou ${ITEMS[d.v].name}!`, '#ffd166'); } else msg('Queimou... Os ingredientes viraram carvão.', '#f99');
        this.refresh();
      },
    });
  },
  smith(tab) {
    const f = S.floor;
    let sel = P.equip.arma;
    const ferrBonus = () => (slotted('ferraria') ? 0.05 + prof('ferraria') / 2500 : 0);
    const upCost = (w) => ({ ore: 1 + Math.floor(w.plus / 2), money: 60 * w.tier * (w.plus + 1) });
    const oreKey = (w) => { for (let t = w.tier; t <= 10; t++) if (hasItem('ore_' + t, upCost(w).ore)) return 'ore_' + t; return null; };
    const chance = (w) => clamp(0.82 - w.plus * 0.03 + ferrBonus(), 0.2, 0.95);
    const repairCost = () => { let c = 0; for (const it of [weapon(), armor()]) if (it) c += (it.maxDur - it.dur) * it.tier * 0.6; return Math.ceil(c); };
    const params = [['afiacao', 'Afiação', '+4% de ataque'], ['rapidez', 'Rapidez', '+3% de ritmo, −2% de recarga'], ['precisao', 'Precisão', '+1,2% de crítico'], ['peso', 'Peso', '+2% de ataque, mais empurrão'], ['durab', 'Durabilidade', '+12% de durabilidade máx.']];
    const forgeCost = { spec: 3, ore: 4, money: 300 * f };
    this.open(() => {
      const weapons = P.gear.filter((g) => g.kind === 'arma');
      const w = gearBy(sel) || weapons[0];
      let body = '';
      if (tab === 'up') {
        if (!w) body = '<p class="muted">Você não tem armas.</p>';
        else {
          const c = upCost(w), ok = oreKey(w), left = w.maxPlus - (w.tries || 0);
          body = `<div class="sec"><label class="field">Arma <select id="selw">${weapons.map((x) => `<option value="${x.uid}" ${x.uid === w.uid ? 'selected' : ''}>${esc(x.name)} +${x.plus}</option>`).join('')}</select></label>
            <p><b style="color:${RARITY_COLOR[w.rarity]}">${esc(w.name)} +${w.plus}</b> · ATQ ${w.atk} · tentativas restantes: <b>${left}</b> de ${w.maxPlus}</p>
            <p class="muted">Afiação ${w.up.afiacao} · Rapidez ${w.up.rapidez} · Precisão ${w.up.precisao} · Peso ${w.up.peso} · Durabilidade ${w.up.durab}</p>
            <p>Custo por tentativa: ${c.ore}× Minério T${w.tier}+ e ${fmt(c.money)} Ducados · chance de sucesso <b>${Math.round(chance(w) * 100)}%</b>${slotted('ferraria') ? ' (Ferraria ajuda)' : ''}. A falha consome os materiais e gasta uma tentativa.</p>
            <div class="cards">${params.map(([k, n, d]) => `<button class="card" data-act="up" data-v="${k}" ${left > 0 && ok && P.money >= c.money ? '' : 'disabled'}><b>${n}</b><small>${d}</small></button>`).join('')}</div>
            ${!ok ? `<p class="warn">Faltam minérios de tier ${w.tier} ou acima.</p>` : ''}${left <= 0 ? '<p class="warn">Esta arma não aceita mais aprimoramentos.</p>' : ''}</div>`;
        }
      }
      if (tab === 'fix') {
        const c = repairCost();
        body = `<div class="sec">${[weapon(), armor()].filter(Boolean).map((it) => `<p>${esc(it.name)}: ${Math.round(it.dur)}/${it.maxDur}</p>`).join('')}<div class="item"><div><b>Reparar equipamento</b><small>${fmt(c)} Ducados</small></div><button data-act="fix" ${c > 0 && P.money >= c ? '' : 'disabled'}>Reparar</button></div><p class="note">Durabilidade abaixo de 25% reduz os atributos, e em 0 a arma quase não corta. Repare antes de cada chefe.</p></div>`;
      }
      if (tab === 'forge') {
        const can = hasItem('spec_' + f, forgeCost.spec) && hasItem('ore_' + f, forgeCost.ore) && P.money >= forgeCost.money;
        body = `<div class="sec"><p>Nina forja uma arma de tier ${f}, mais forte que as da loja, com até 12 tentativas de aprimoramento.</p><p>Custo: ${forgeCost.spec}× ${ITEMS['spec_' + f].name} (tem ${P.items['spec_' + f] || 0}), ${forgeCost.ore}× Minério T${f} (tem ${P.items['ore_' + f] || 0}), ${fmt(forgeCost.money)} Ducados.</p>
          <div class="cards">${Object.keys(WEAPON_TYPES).map((k) => `<button class="card" data-act="forge" data-v="${k}" ${can ? '' : 'disabled'}><b>${WEAPON_TYPES[k].item}</b><small>ATQ ≈ ${Math.round(WEAPON_TYPES[k].mult * 14 * Math.pow(1.36, f - 1) * 1.18)}</small></button>`).join('')}</div></div>`;
      }
      return `<div class="panel"><h2>Ferraria · Nina</h2><div class="tabs inline">${[['up', 'Aprimorar'], ['fix', 'Reparar'], ['forge', 'Forjar']].map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-act="tab" data-v="${k}">${n}</button>`).join('')}</div><div class="scrollbox">${body}</div><div class="btns"><button data-act="close">Sair</button></div></div>`;
    }, {
      tab: (d) => { tab = d.v; this.refresh(); },
      'input:selw': (v) => { sel = +v; this.refresh(); },
      up: (d) => {
        const w = gearBy(sel) || P.gear.find((g) => g.kind === 'arma'); const c = upCost(w), k = oreKey(w); if (!k) return;
        takeItem(k, c.ore); P.money -= c.money; w.tries = (w.tries || 0) + 1; gainProf('ferraria', 5);
        if (Math.random() < chance(w)) { w.plus++; w.up[d.v]++; if (d.v === 'durab') { w.maxDur = Math.round(w.maxDur * 1.12); w.dur = w.maxDur; } msg(`Sucesso! ${w.name} +${w.plus}`, '#7f7'); Audio2.sfx('level'); }
        else { msg('O aprimoramento falhou. Os materiais se perderam.', '#f99'); Audio2.sfx('fail'); }
        this.refresh();
      },
      fix: () => { const c = repairCost(); P.money -= c; for (const it of [weapon(), armor()]) if (it) it.dur = it.maxDur; gainProf('ferraria', 2); msg('Equipamento reparado.', '#9fe'); this.refresh(); },
      forge: (d) => {
        takeItem('spec_' + f, forgeCost.spec); takeItem('ore_' + f, forgeCost.ore); P.money -= forgeCost.money;
        const master = Math.random() < 0.12;
        const w = makeWeapon(d.v, f, 'forjada', master ? WEAPON_TYPES[d.v].item + ' Obra-Prima de Nina' : null); if (master) w.atk = Math.round(w.atk * 1.1);
        addGear(w); msg(`Nina forjou ${w.name}${master ? ' (obra-prima!)' : ''}.`, '#7ee0a0'); Audio2.sfx('level'); this.refresh();
      },
    });
  },
  shop(tab, keeper) {
    const f = S.floor;
    const buyM = () => 1 - (slotted('negociacao') ? 0.05 + prof('negociacao') / 2000 : 0);
    const sellM = () => 0.35 * (1 + (slotted('negociacao') ? 0.1 + prof('negociacao') / 1500 : 0));
    const gearValue = (it) => Math.round((it.kind === 'arma' ? 120 : it.kind === 'armadura' ? 100 : 300) * Math.pow(1.5, it.tier - 1) * Math.pow(RARITY_MULT[it.rarity], 3) * (1 + (it.plus || 0) * 0.1));
    const stock = () => {
      const s = ['pocao', 'cristal', 'antidoto', 'teleporte', 'faca', 'amolar'].map((k) => ({ k, name: ITEMS[k].name + (k === 'faca' ? ' (×10)' : ''), price: Math.round(ITEMS[k].price * (k === 'faca' ? 10 : 1) * (1 + (f - 1) * 0.15)), desc: ITEMS[k].desc }));
      for (const t of Object.keys(WEAPON_TYPES)) s.push({ gear: () => makeWeapon(t, f, 'loja'), name: WEAPON_TYPES[t].item + ' ' + TIER_PREFIX[f], price: gearValue({ kind: 'arma', tier: f, rarity: 'loja' }), desc: `ATQ ${Math.round(WEAPON_TYPES[t].mult * 14 * Math.pow(1.36, f - 1))} · FOR ${Math.max(0, Math.round((f - 1) * 5.5 * WEAPON_TYPES[t].wt))}` });
      for (const st2 of ['cota', 'sobretudo', 'placas']) { const sample = makeArmor(f, 'loja', null, null, st2); ITEM_UID--; s.push({ gear: () => makeArmor(f, 'loja', null, null, st2), name: sample.name, price: Math.round(gearValue({ kind: 'armadura', tier: f, rarity: 'loja' }) * (st2 === 'placas' ? 1.2 : 1)), desc: `DEF ${sample.def}${sample.bonus ? ' · +' + sample.bonus.agi + ' AGI' : ''} · ${OUTFITS[st2].desc}` }); }
      s.push({ gear: () => makeAccessory(f, 'str'), name: 'Anel da Força T' + f, price: gearValue({ kind: 'acessorio', tier: f, rarity: 'loja' }), desc: `+${1 + Math.floor(f * 1.2)} FOR` });
      s.push({ gear: () => makeAccessory(f, 'agi'), name: 'Anel do Vento T' + f, price: gearValue({ kind: 'acessorio', tier: f, rarity: 'loja' }), desc: `+${1 + Math.floor(f * 1.2)} AGI` });
      return s;
    };
    let st = stock();
    this.open(() => {
      let body = '';
      if (tab === 'buy') body = st.map((s, i) => { const p = Math.round(s.price * buyM()); return `<div class="item"><div><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></div><span class="price">${fmt(p)}</span><button data-act="buy" data-v="${i}" ${P.money >= p ? '' : 'disabled'}>Comprar</button></div>`; }).join('');
      else {
        const items = Object.keys(P.items).filter((k) => ITEMS[k].sell || ITEMS[k].price);
        body = items.map((k) => { const p = Math.round((ITEMS[k].sell || ITEMS[k].price * 0.4) * (ITEMS[k].sell ? sellM() / 0.35 : 1)); return `<div class="item"><div><b>${ITEMS[k].name}</b> ×${P.items[k]}</div><span class="price">${fmt(p)}</span><button data-act="sell" data-v="${k}">Vender 1</button></div>`; }).join('');
        body += P.gear.filter((g) => ![P.equip.arma, P.equip.armadura, P.equip.acessorio, P.equip.mao2].includes(g.uid)).map((g) => `<div class="item"><div><b style="color:${RARITY_COLOR[g.rarity]}">${esc(g.name)}</b> <span class="tag">${RARITY[g.rarity]}</span></div><span class="price">${fmt(gearValue(g) * sellM())}</span><button data-act="sellg" data-v="${g.uid}">Vender</button></div>`).join('');
        if (!body) body = '<p class="muted">Nada para vender.</p>';
      }
      return `<div class="panel"><h2>Loja · ${esc(keeper)}</h2><p class="muted">Você tem ${fmt(P.money)} Ducados.${slotted('negociacao') ? ' Negociação ativa.' : ''}</p><div class="tabs inline"><button class="${tab === 'buy' ? 'on' : ''}" data-act="tab" data-v="buy">Comprar</button><button class="${tab === 'sell' ? 'on' : ''}" data-act="tab" data-v="sell">Vender</button></div><div class="scrollbox">${body}</div><div class="btns"><button data-act="close">Sair</button></div></div>`;
    }, {
      tab: (d) => { tab = d.v; this.refresh(); },
      buy: (d) => { const s = st[+d.v], p = Math.round(s.price * buyM()); if (P.money < p) return; P.money -= p; if (s.k) addItem(s.k, s.k === 'faca' ? 10 : 1); else addGear(s.gear()); gainProf('negociacao', 3); Audio2.sfx('coin'); msg(`Comprou ${s.name}.`, '#ffd98a'); this.refresh(); },
      sell: (d) => { const k = d.v, p = Math.round((ITEMS[k].sell || ITEMS[k].price * 0.4) * (ITEMS[k].sell ? sellM() / 0.35 : 1)); if (takeItem(k)) { P.money += p; gainProf('negociacao', 2); Audio2.sfx('coin'); } this.refresh(); },
      sellg: (d) => { const g = gearBy(+d.v); if (!g) return; P.money += Math.round(gearValue(g) * sellM()); P.gear = P.gear.filter((x) => x !== g); gainProf('negociacao', 3); Audio2.sfx('coin'); this.refresh(); },
    });
  },
  info() {
    const f = S.floor, B = BOSSES[FLOORS[f].boss], price = 250 * f;
    this.open(() => `<div class="panel"><h2>Pardal · Corretor de Informações</h2><p class="muted">"Tudo tem preço. Informação boa custa caro, e informação velha pode matar."</p>
      <div class="sec">${P.intel[f] ? `<p>Você já tem o relatório sobre <b>${B.name}</b>. Veja na Reunião de Estratégia, na porta do chefe.</p>` : `<div class="item"><div><b>Relatório: ${B.name}</b><small>Revela golpes, fraqueza e resistência do chefe do Andar ${f}.</small></div><span class="price">${fmt(price)}</span><button data-act="buy" ${P.money >= price ? '' : 'disabled'}>Comprar</button></div>`}</div>
      <div class="sec"><h3>De graça</h3><p>${esc(pick(['O Arbítrio muda o padrão do chefe toda vez que alguém tenta de novo. Não confie cegamente no relatório.', 'Dizem que quem apara golpes com perfeição dezenas de vezes recebe algo que ninguém mais tem.', 'Kael, o ermitão do Andar 3, ensina uma skill que não aparece em lista nenhuma.', 'Lâminas Amaldiçoadas caem raramente no Labirinto. Baús trancados guardam mais delas.', 'A Lebre Dourada vale uma fortuna. Quem tem Ocultação chega mais perto.']))}</p></div>
      <div class="btns"><button data-act="close">Sair</button></div></div>`, {
      buy: () => { P.money -= price; P.intel[f] = true; Audio2.sfx('coin'); this.refresh(); },
    });
  },
  board() {
    this.open(() => `<div class="panel"><h2>Quadro do Arbítrio</h2><p class="muted">Missões geradas pelo sistema a partir das lendas do andar. Elas mudam quando você muda de andar.</p><div class="scrollbox">
      ${P.quests.map((q, i) => `<div class="item"><div><b>${esc(q.text)}</b><small>${q.prog}/${q.n} · ${fmt(q.money)} Ducados · ${fmt(q.xp)} EXP</small></div>${q.done ? '<span class="tag">Entregue</span>' : `<button data-act="turn" data-v="${i}" ${q.prog >= q.n ? '' : 'disabled'}>Entregar</button>`}</div>`).join('')}
      </div><div class="btns"><button data-act="close">Sair</button></div></div>`, {
      turn: (d) => { const q = P.quests[+d.v]; if (!q || q.done || q.prog < q.n) return; q.done = true; P.money += q.money; gainXp(q.xp); Audio2.sfx('coin'); msg(`Missão concluída: +${fmt(q.money)} Ducados, +${fmt(q.xp)} EXP`, '#7ad0ff'); this.refresh(); },
    });
  },
  duel() {
    this.open(() => `<div class="panel"><h2>Rurik · Duelista</h2><p class="muted">"Quer medir forças? Escolha as regras. Aqui na arena ninguém morre de verdade: no modo até o fim, a proteção da arena segura em 1 HP."</p>
      <div class="cards">${[['first', 'Primeiro Golpe', 'Vence quem acertar primeiro.'], ['half', 'Meio HP', 'Vence quem levar o outro abaixo de 50%.'], ['total', 'Até o fim', 'Até restar 1 HP (proteção da arena).']].map(([k, n, d]) => `<button class="card" data-act="go" data-v="${k}"><b>${n}</b><small>${d}${P.flags['duel_' + S.floor + '_' + k] ? ' · já vencido' : ''}</small></button>`).join('')}</div>
      <div class="btns"><button data-act="close">Agora não</button></div></div>`, {
      go: (d) => { this.close(); startDuel(d.v); },
    });
  },
  hermit() {
    if (P.unlocked.meditacao) return this.dialog([['Kael', 'Respire. A pressa é o primeiro inimigo de quem luta. Volte quando quiser ouvir o silêncio.']]);
    const n = P.items.spec_3 || 0;
    this.open(() => `<div class="panel"><h2>Kael · Ermitão</h2><p>"O sistema não lista tudo o que ensina. Traga-me 5 frascos de Seiva Ancestral das árvores deste bosque, e eu te mostro como lutar respirando."</p><p class="muted">Você tem ${n}/5 Seiva Ancestral.</p>
      <div class="btns"><button class="primary" data-act="give" ${n >= 5 ? '' : 'disabled'}>Entregar</button><button data-act="close">Sair</button></div></div>`, {
      give: () => { takeItem('spec_3', 5); P.unlocked.meditacao = true; this.close(); announce('Skill Extra liberada: Meditação. Coloque-a num slot pelo menu.'); Audio2.sfx('level'); },
    });
  },
  monument() {
    const mon = store.get(MONUMENT_KEY) || [];
    this.open(() => `<div class="panel"><h2>Monumento dos Caídos</h2><p class="muted">Pedra negra com os nomes de quem caiu no modo Coroa de Ferro, com andar e causa. A pedra se atualiza sozinha.</p><div class="scrollbox">
      ${mon.length ? `<table>${mon.map((m) => `<tr><td><b>${esc(m.name)}</b></td><td>Nv. ${esc(m.level)}</td><td>Andar ${esc(m.floor)}</td><td>${esc(m.cause)}</td><td class="muted">${esc(m.date)}</td></tr>`).join('')}</table>` : '<p>Nenhum nome gravado. Que continue assim.</p>'}
      <p class="muted">Suas quedas no modo Padrão: ${P.deaths}.</p></div><div class="btns"><button data-act="close">Sair</button></div></div>`);
  },
  gate() {
    this.open(() => `<div class="panel"><h2>Portal de Teletransporte</h2><p class="muted">Diga o nome do destino. Só aparecem as cidades de andares já abertos.</p><div class="scrollbox">
      ${Array.from({ length: P.maxFloor }, (_, i) => i + 1).map((f) => `<div class="item"><div><b>Andar ${f} · ${FLOORS[f].town}</b><small>${FLOORS[f].name}${P.cleared[f] ? ' · conquistado' : ' · chefe vivo'}</small></div><button data-act="go" data-v="${f}" ${f === S.floor ? 'disabled' : ''}>${f === S.floor ? 'Você está aqui' : 'Teleportar'}</button></div>`).join('')}
      </div><div class="btns"><button data-act="close">Fechar</button></div></div>`, {
      go: (d) => { const f = +d.v; this.close(); Audio2.sfx('gate'); changeScene('town', f, null); if (!P.flags['arrive' + f]) { P.flags['arrive' + f] = true; setTimeout(() => UI.dialog(FLOORS[f].arrive), 800); } },
    });
  },
  strategy() {
    const f = S.floor, B = BOSSES[FLOORS[f].boss], fl = FLOORS[f], intel = P.intel[f];
    const moves = [...new Set(B.phases.flatMap((p) => p.moves))];
    this.open(() => `<div class="panel"><h2>Reunião de Estratégia</h2><div class="scrollbox">
      <div class="sec boss-card"><h3>${B.name} <span class="muted">${B.title}</span></h3><p>${B.intro}</p>
        <p>${B.bars} barras de HP · nível recomendado ${fl.lvl + 4}+ · seu nível ${P.level}${P.bossTries[f] ? ` · tentativas: ${P.bossTries[f]}` : ''}</p>
        ${fl.antiCrystal ? '<p class="warn">Área Anti-Cristal: cristais de cura, antídoto e teleporte não funcionam. Leve poções.</p>' : ''}
        ${fl.sealed ? '<p class="warn">A sala se sela quando a luta começa: não há como recuar.</p>' : ''}</div>
      <div class="sec"><h3>Informação</h3>${intel ? `<p>Fraqueza: <b>${B.weak ? DMG_TYPES[B.weak] : 'nenhuma conhecida'}</b> · Resistência: <b>${B.resist ? DMG_TYPES[B.resist] : 'nenhuma conhecida'}</b></p><ul>${moves.map((m) => `<li>${MOVE_NAMES[m]}</li>`).join('')}</ul><p class="muted">A última barra muda o padrão. Relatórios podem ficar desatualizados quando o Arbítrio reequilibra o chefe.</p>` : '<p class="muted">Sem relatório. O Pardal vende informação na cidade.</p>'}</div>
      <div class="sec"><h3>Grupo</h3><p><b>Iara</b> (florete, dano) e <b>Bóris</b> (machado, tanque) vão com você.</p><p>Plano: Bóris segura a frente. Quando você terminar um golpe e ficar no pós-movimento, aperte <kbd>Q</kbd> para o <b>Switch</b>: ele assume, você sai ileso e o chefe esquece o que aprendeu. Quem der o golpe final leva o bônus de Último Golpe.</p></div>
      </div><div class="btns"><button class="primary" data-act="go">Entrar na sala</button><button data-act="close">Recuar e se preparar</button></div></div>`, {
      go: () => { this.close(); if (weapon() && weapon().dur < weapon().maxDur * 0.25) msg('Atenção: sua arma está desgastada.', '#fc8'); changeScene('arena', f, null); },
    });
  },
  gameOver(cause) {
    this.open(() => `<div class="panel small-panel"><h2>Fim da linha</h2><p><b>${esc(P.name)}</b>, nível ${P.level}, caiu no Andar ${S.floor} (${esc(cause)}).</p><p>O nome foi gravado no Monumento dos Caídos.</p><div class="btns"><button class="primary" data-act="t">Voltar ao título</button></div></div>`, { t: () => { G.running = false; S = null; this.title(); } }, 'dim');
  },
  ending() {
    const lines = [
      ['Arbítrio', 'O Soberano Vazio foi derrotado. A Última Coroa foi conquistada.'],
      ['Arbítrio', 'Pelas regras que eu mesmo escrevi, o jogo está zerado. O comando de desconexão foi restaurado para todos os jogadores.'],
      ['Iara', 'Acabou... Bóris, você está chorando?'],
      ['Bóris', 'É poeira de coroa. Muita poeira.'],
      ['Iara', `${P.name}, obrigada. Lá fora, a gente se encontra de novo.`],
      ['Arbítrio', 'Desconectando. Obrigado por jogar Lâminas do Firmamento.'],
    ];
    this.dialog(lines, () => {
      saveGame(true);
      this.open(() => `<div class="panel small-panel ending"><h2>A Última Coroa foi conquistada</h2>
        <table><tr><td>Personagem</td><td class="num">${esc(P.name)}</td></tr><tr><td>Nível</td><td class="num">${P.level}</td></tr><tr><td>Tempo de jogo</td><td class="num">${Math.floor(P.playTime / 3600)}h ${Math.floor(P.playTime % 3600 / 60)}min</td></tr><tr><td>Monstros derrotados</td><td class="num">${fmt(P.kills)}</td></tr><tr><td>Quedas</td><td class="num">${P.deaths}</td></tr><tr><td>Aparos perfeitos</td><td class="num">${P.perfectParries}</td></tr><tr><td>Skills completas</td><td class="num">${Object.values(P.prof).filter((v) => v >= 1000).length}</td></tr></table>
        <p class="muted">Você pode continuar explorando todos os andares e completando skills.</p>
        <div class="btns"><button class="primary" data-act="cont">Continuar explorando</button><button data-act="t">Voltar ao título</button></div></div>`, {
        cont: () => { this.close(); changeScene('town', 10, null); },
        t: () => { G.running = false; S = null; this.title(); },
      }, 'dim');
    });
  },
};

// ---------- Inicialização e laço ----------
function startWorld(isNew) {
  G.running = true; G.msgs = []; G.announce = []; G.results = []; G.lockHintT = performance.now();
  loadScene('town', P.floor || 1, null);
  if (isNew) { P.flags.arrive1 = true; setTimeout(() => UI.dialog(FLOORS[1].arrive, () => { msg(Touch.want() ? 'Dica: o botão ☰ abre o menu. Arraste à direita para girar a câmera.' : `Dica: abra o menu com ${Input.keyLabel('menu')} e veja os controles com ${Input.keyLabel('help')}. Ajustes em Sistema → Configurações.`, '#bfe8ff'); saveGame(true); }), 400); }
  else msg(`Bem-vindo de volta, ${P.name}.`, '#bfe8ff');
}

function resize() {
  const c = G.canvas, dpr = Math.min(2, window.devicePixelRatio || 1);
  G.vw = window.innerWidth; G.vh = window.innerHeight;
  c.width = G.vw * dpr; c.height = G.vh * dpr; c.style.width = G.vw + 'px'; c.style.height = G.vh + 'px';
  G.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  R3.resize(G.vw, G.vh);
}

let lastT = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastT) / 1000 || 0); lastT = ts;
  G.t += dt; G.dt = dt;
  Pad.poll(dt);
  if (UI.isOpen()) {
    if (UI.el.classList.contains('dlgmode') && (Input.act('interact') || Input.act('roll') || Input.hit('@back'))) UI.dlgNext();
    else if (Input.hit('escape', '@back') && !UI.capturing && UI.renderFn && !UI.el.classList.contains('full') && !UI.el.classList.contains('dlgmode')) UI.handlers.close();
    else if ((Input.hit(CFG.keys.menu, 'i', '@menu')) && UI.el.querySelector('.menu') && !UI.capturing) UI.close();
  } else if (G.running && S) {
    if (Input.act('menu')) UI.menu();
    else if (Input.act('help')) UI.help();
    else if (Input.act('photo')) { G.photo = !G.photo; if (G.photo) G.photoYaw = 0; }
  }
  Touch.update();
  if (G.callout) G.callout.t -= dt;
  if (G.hitstop > 0) G.hitstop -= dt;
  else if (G.running && S && !G.paused && !Touch.blocking) update(dt);
  if (G.running && S) render();
  else { G.ctx.clearRect(0, 0, G.vw, G.vh); G.ctx.fillStyle = '#0b0a1a'; G.ctx.fillRect(0, 0, G.vw, G.vh); }
  Input.endFrame();
  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', () => {
  G.canvas = document.getElementById('game'); G.ctx = G.canvas.getContext('2d');
  R3.init(document.getElementById('world'));
  resize(); window.addEventListener('resize', resize);
  Input.init(G.canvas); UI.init(); Touch.init(); applyCfg();
  // salva ao fechar (exceto em luta de chefe)
  window.addEventListener('beforeunload', () => { if (P && S && S.kind !== 'arena' && G.running) saveGame(true); });
  UI.title();
  requestAnimationFrame(frame);
});
