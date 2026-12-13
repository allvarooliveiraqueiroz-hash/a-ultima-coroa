/* =========================================================
   A ÚLTIMA COROA — JOGO
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const D = window.DATA, S = window.STORY;
  const { SPELLS, ELEMENTS, STATUS, POTIONS, WARDROBE, ENEMIES } = D;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rr = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // =========================================================
  //   SALVAMENTO
  // =========================================================
  const SAVE_KEY = 'ultimaCoroa_save_v1';
  let DB = loadDB();
  let P = null; // personagem atual
  function loadDB() {
    try {
      const j = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (j && Array.isArray(j.chars)) { j.settings = Object.assign({ speed: 1 }, j.settings || {}); return j; }
    } catch (e) { /* sem armazenamento */ }
    return { v: 1, chars: [], last: null, settings: { speed: 1 } };
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(DB)); } catch (e) { /* ignora */ }
  }
  const speed = () => DB.settings.speed || 1;
  const sleep = ms => new Promise(r => setTimeout(r, ms / speed()));

  function newChar(o) {
    const b = D.ELEMENT_BONUS[o.element] || {};
    const c = {
      id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: o.name, element: o.element, created: Date.now(),
      look: { hair: o.hair, hairColor: o.hairColor, skin: o.skin, eyeColor: o.eyeColor, lashes: o.lashes },
      lv: 1, xp: 0, points: 0,
      stats: { poder: b.power || 0, vida: b.vida || 0, mana: b.mana || 0, defesa: b.defense || 0, velocidade: b.speed || 0 },
      coins: 50, potions: { vida: 3, mana: 2, antidoto: 1 },
      learned: [], equipped: [],
      wardrobe: { owned: { outfit: ['elemento'], hat: ['none'], staff: ['madeira'] }, outfit: 'elemento', hat: 'none', staff: 'madeira' },
      progress: { chapter: 1, scene: 0, done: [] },
      flags: {}, arenaBest: 0, title: 'Aprendiz de Mago'
    };
    for (const sp of Object.values(SPELLS)) if (sp.el === c.element && sp.unlock[0] === 'start') learnSilently(c, sp.id);
    return c;
  }
  function learnSilently(c, id) {
    if (c.learned.includes(id)) return false;
    c.learned.push(id);
    if (c.equipped.length < 4) c.equipped.push(id);
    return true;
  }

  // =========================================================
  //   ATRIBUTOS DERIVADOS
  // =========================================================
  function gear(p) {
    const g = { hp: 0, hpPct: 0, mana: 0, def: 0, dmg: 0, elDmg: 0, crit: 0, dodge: 0, regen: 0 };
    for (const slot of ['outfit', 'hat', 'staff']) {
      const it = WARDROBE[slot].find(x => x.id === p.wardrobe[slot]);
      if (it) for (const k in it.bonus) g[k] += it.bonus[k];
    }
    return g;
  }
  function derived(p) {
    const g = gear(p), s = p.stats;
    return {
      maxHp: Math.round((100 + 14 * (p.lv - 1) + s.vida * 10 + g.hp) * (1 + g.hpPct)),
      maxMp: Math.round(50 + 6 * (p.lv - 1) + s.mana * 5 + g.mana),
      power: 1 + s.poder * 0.045 + g.dmg,
      elDmg: g.elDmg,
      def: Math.min(.6, s.defesa * 0.022 + g.def),
      dodge: g.dodge + s.velocidade * 0.008,
      speed: 5 + s.velocidade * 1.5 + p.lv,
      crit: .08 + g.crit,
      regen: 4 + g.regen + (p.flags.concentrar ? 1 : 0)
    };
  }
  function heroLook(p, over = {}) {
    return Object.assign({
      element: p.element, hair: p.look.hair, hairColor: p.look.hairColor, skin: p.look.skin, eyeColor: p.look.eyeColor, lashes: p.look.lashes,
      outfit: p.wardrobe.outfit, hat: p.wardrobe.hat, staff: p.wardrobe.staff, expression: 'determined',
      staffColor: { cristal: '#cfd8ea', lua: '#6b4a2a', lamina: '#2a2a3a', estelar: '#f3d27a' }[p.wardrobe.staff]
    }, over);
  }
  const elColor = el => (ELEMENTS[el] ? ELEMENTS[el].color : '#ff8fb0');
  const elName = el => (ELEMENTS[el] ? ELEMENTS[el].name : 'Apoio');
  const chapterNow = () => Math.min(12, P ? P.progress.chapter : 1);
  const price = (base, inc) => Math.round(base + inc * (chapterNow() - 1));

  // =========================================================
  //   UTILITÁRIOS DE TELA
  // =========================================================
  let FXS = [];
  function cleanupFX() { FXS.forEach(f => f.destroy()); FXS = []; }
  function show(html) {
    cleanupFX();
    app.innerHTML = `<div class="screen">${html}</div>`;
    return app.firstElementChild;
  }
  function bgHTML(region) { return `<div class="bg-layer">${ART.background(region)}</div><canvas class="bg-fx"></canvas>`; }
  function mountAmbient(root, region) {
    const c = $('.bg-fx', root);
    if (!c) return null;
    const fx = new FX(c);
    fx.setAmbient((ART.REGIONS[region] || {}).amb);
    FXS.push(fx);
    return fx;
  }
  function toast(msg) {
    const t = $('#toast');
    t.innerHTML = msg;
    t.classList.add('on');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('on'), 2200);
  }
  function modal(html, buttons) {
    return new Promise(res => {
      const m = $('#modal');
      m.innerHTML = `<div class="modal-box">${html}<div class="btns">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
      m.classList.remove('hidden');
      $$('button[data-i]', m).forEach(b => b.onclick = () => { m.classList.add('hidden'); m.innerHTML = ''; res(buttons[+b.dataset.i].value); });
    });
  }
  const confirmBox = (text, ok = 'Sim', no = 'Não') => modal(`<div class="h3">${text}</div>`, [{ label: no, cls: 'ghost', value: false }, { label: ok, value: true }]);
  const backBtn = (fn) => { const b = document.createElement('button'); b.className = 'icon-btn back-btn'; b.setAttribute('aria-label', 'Voltar'); b.innerHTML = '&#10094;'; b.onclick = fn; return b; };
  const fmt = n => Math.round(n).toLocaleString('pt-BR');
  const coinsHTML = () => `<span class="coins"><i class="coin"></i><span class="cv">${fmt(P.coins)}</span></span>`;
  function potionSVG(color) {
    return `<svg viewBox="0 0 40 40"><path d="M15 4h10v6l7 10a10 10 0 0 1-8 16h-8A10 10 0 0 1 8 20l7-10z" fill="${color}" stroke="#1b1230" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 22q10 4 20 0" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/><rect x="13" y="2" width="14" height="5" rx="2" fill="#c89a5a" stroke="#1b1230" stroke-width="2"/><circle cx="15" cy="26" r="2.4" fill="#fff" opacity=".7"/></svg>`;
  }
  const MENU_ICONS = {
    magias: `<svg viewBox="0 0 40 40"><path d="M20 2l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#ffd45e" stroke="#7a3a0a" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="8" r="3" fill="#a8d8ff"/><circle cx="8" cy="32" r="2.4" fill="#ffb3e0"/></svg>`,
    roupa: `<svg viewBox="0 0 40 40"><path d="M6 30q14 6 28 0l-4-4q-4-10-4-18-6-6-12 4-2 8-4 14z" fill="#8a5bf0" stroke="#2a0a6a" stroke-width="2" stroke-linejoin="round"/><ellipse cx="20" cy="30" rx="16" ry="4" fill="#5a2ab8" stroke="#2a0a6a" stroke-width="2"/><circle cx="26" cy="8" r="3" fill="#ffd45e"/></svg>`,
    loja: potionSVG('#ff4a6a'),
    arena: `<svg viewBox="0 0 40 40"><path d="M6 6l20 20M34 6L14 26" stroke="#e8ecff" stroke-width="5" stroke-linecap="round"/><path d="M6 6l20 20M34 6L14 26" stroke="#9aa7bd" stroke-width="2" stroke-linecap="round"/><path d="M22 28l6 6M18 28l-6 6M24 24l6-2M16 24l-6-2" stroke="#ffd45e" stroke-width="4" stroke-linecap="round"/></svg>`,
    atrib: `<svg viewBox="0 0 40 40"><path d="M20 4l12 14h-7v16H15V18H8z" fill="#5ae08a" stroke="#0a5a2a" stroke-width="2" stroke-linejoin="round"/></svg>`,
    caps: `<svg viewBox="0 0 40 40"><path d="M4 8l10-4 12 4 10-4v28l-10 4-12-4-10 4z" fill="#f4e0b0" stroke="#7a4a1a" stroke-width="2" stroke-linejoin="round"/><path d="M14 4v28M26 8v28" stroke="#7a4a1a" stroke-width="1.6"/><path d="M8 20q6-6 10 0t12-4" stroke="#ff4a6a" stroke-width="2" fill="none" stroke-dasharray="3 2"/></svg>`,
    pers: `<svg viewBox="0 0 40 40"><circle cx="14" cy="14" r="6" fill="#ffd45e" stroke="#7a3a0a" stroke-width="2"/><circle cx="28" cy="16" r="5" fill="#a8d8ff" stroke="#1a4ab8" stroke-width="2"/><path d="M4 34q2-12 10-12t10 12zM20 34q2-10 8-10t8 10z" fill="#8a5bf0" stroke="#2a0a6a" stroke-width="2"/></svg>`,
    config: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="none" stroke="#c9b8ec" stroke-width="6" stroke-dasharray="5 3.6"/><circle cx="20" cy="20" r="7" fill="#c9b8ec"/><circle cx="20" cy="20" r="3" fill="#2a1a5a"/></svg>`
  };
  const CROWN = `<svg class="crown-ico" viewBox="0 0 64 40"><path d="M4 34L8 10l12 12 12-20 12 20 12-12 4 24z" fill="#ffd45e" stroke="#7a3a0a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="24" r="5" fill="#ff4a6a" stroke="#7a3a0a" stroke-width="2"/><circle cx="16" cy="28" r="3" fill="#7ad8ff"/><circle cx="48" cy="28" r="3" fill="#7cf0a8"/></svg>`;

  // =========================================================
  //   TELA INICIAL / PERSONAGENS
  // =========================================================
  function titleScreen() {
    const last = DB.chars.find(c => c.id === DB.last) || DB.chars[0];
    const showcase = last ? heroLook(last, { expression: 'smile' }) : { element: 'fogo', hair: 'espetado', hairColor: '#ff6a2b', expression: 'determined', staff: 'madeira' };
    const root = show(`${bgHTML('arena')}
      <div class="title-wrap">
        <div class="title-hero"><div class="stagechar" style="height:100%;margin:0 auto;aspect-ratio:260/440">${ART.character(showcase)}</div></div>
        <div class="title-side">
          <div class="logo">${CROWN}<h1 class="h1">A Última Coroa</h1><div class="tag">Cada mago tem a sua magia.</div></div>
          <div class="card" style="display:flex;flex-direction:column;gap:10px">
            <div class="h3" style="color:var(--gold)">Seus magos</div>
            <div class="slots">${DB.chars.length ? DB.chars.map(c => slotHTML(c)).join('') : `<div class="empty-slots">Nenhum mago ainda. Crie o seu e comece a jornada!</div>`}</div>
            <button class="btn big wide" id="newc">✦ Novo mago</button>
            <div class="nologin">Não precisa de conta nem login: é só criar o seu mago e jogar. O progresso é salvo automaticamente neste aparelho.</div>
          </div>
        </div>
      </div>`);
    mountAmbient(root, 'arena');
    $('#newc').onclick = createScreen;
    $$('.slot', root).forEach(el => {
      el.onclick = (e) => {
        if (e.target.closest('.del')) return;
        P = DB.chars.find(c => c.id === el.dataset.id);
        DB.last = P.id; save();
        townScreen();
      };
    });
    $$('.slot .del', root).forEach(b => b.onclick = async (e) => {
      e.stopPropagation();
      const c = DB.chars.find(x => x.id === b.dataset.id);
      if (await confirmBox(`Apagar <b>${esc(c.name)}</b> para sempre?<br><span class="muted">Os outros magos não são afetados.</span>`, 'Apagar', 'Cancelar')) {
        DB.chars = DB.chars.filter(x => x.id !== c.id); save(); titleScreen();
      }
    });
  }
  function slotHTML(c) {
    const ch = c.progress.chapter > 12 ? 'Jornada completa' : `Capítulo ${c.progress.chapter}`;
    return `<div class="slot" role="button" tabindex="0" data-id="${c.id}" style="--el:${elColor(c.element)}">
      <div class="face">${ART.character(Object.assign(heroLook(c, { expression: 'smile' }), { bust: true, noAura: true }))}</div>
      <div class="info"><div class="nm">${esc(c.name)}</div><div class="meta">${elName(c.element)} · Nível ${c.lv} · ${ch}</div><div class="meta">Toque para continuar</div></div>
      <button class="del" data-id="${c.id}" aria-label="Apagar mago">✕</button></div>`;
  }

  // =========================================================
  //   CRIAR MAGO
  // =========================================================
  const HAIRS = [['espetado', 'Espetado'], ['curto', 'Curto'], ['longo', 'Longo'], ['rabo', 'Rabo de cavalo'], ['tranca', 'Trança'], ['coque', 'Coque']];
  const NAMES = ['Aren', 'Lyra', 'Theo', 'Nara', 'Rhyan', 'Selwyn', 'Iris', 'Kian', 'Maya', 'Ezra', 'Ayla', 'Dante', 'Zoe', 'Caio', 'Lia'];
  function createScreen() {
    const o = { name: NAMES[(Math.random() * NAMES.length) | 0], element: 'fogo', hair: 'espetado', hairColor: ART.HAIR_COLORS[0], skin: ART.SKINS[1], eyeColor: ART.EYE_COLORS[0], lashes: false };
    const root = show(`${bgHTML('templo')}
      <div class="create">
        <div class="create-prev"><div class="stagechar" id="cprev"></div></div>
        <div class="create-form">
          <div class="h2">Criar mago</div>
          <div class="field"><label for="nm">Nome</label><div style="display:flex;gap:8px"><input class="txt" id="nm" maxlength="14" placeholder="Nome do seu mago" autocomplete="off" value="${esc(o.name)}"><button class="btn small purple" id="rnd" aria-label="Nome aleatório">🎲</button></div></div>
          <div class="field"><span class="lbl">Sua magia</span><div class="el-grid" id="els">${Object.keys(ELEMENTS).map(k => `<button class="el-btn" data-el="${k}" style="--c:${ELEMENTS[k].color};color:${ELEMENTS[k].color}">${ART.icon(k, 30)}<span style="color:var(--ink)">${ELEMENTS[k].name}</span></button>`).join('')}</div></div>
          <div class="el-desc" id="eld"></div>
          <div class="field"><span class="lbl">Cabelo</span><div class="chips" id="hairs">${HAIRS.map(([k, n]) => `<button class="chip" data-v="${k}">${n}</button>`).join('')}</div></div>
          <div class="field"><span class="lbl">Cor do cabelo</span><div class="chips" id="hcs">${ART.HAIR_COLORS.map(c => `<button class="sw" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}</div></div>
          <div class="field"><span class="lbl">Pele</span><div class="chips" id="sks">${ART.SKINS.map(c => `<button class="sw" data-v="${c}" style="background:${c}" aria-label="Tom ${c}"></button>`).join('')}</div></div>
          <div class="field"><span class="lbl">Olhos</span><div class="chips" id="eys">${ART.EYE_COLORS.map(c => `<button class="sw" data-v="${c}" style="background:radial-gradient(circle at 40% 35%,#fff 0 12%,${c} 30%)" aria-label="Olhos ${c}"></button>`).join('')}</div></div>
          <div class="field"><span class="lbl">Cílios</span><div class="chips" id="lsh"><button class="chip" data-v="0">Normais</button><button class="chip" data-v="1">Longos</button></div></div>
          <div class="go-bar"><button class="btn big wide" id="go">Começar a jornada ✦</button></div>
        </div>
      </div>`);
    root.appendChild(backBtn(titleScreen));
    mountAmbient(root, 'templo');
    const upd = () => {
      $('#cprev').innerHTML = ART.character({ element: o.element, hair: o.hair, hairColor: o.hairColor, skin: o.skin, eyeColor: o.eyeColor, lashes: o.lashes, expression: 'smile', staff: 'madeira' });
      $$('#els .el-btn').forEach(b => b.classList.toggle('on', b.dataset.el === o.element));
      $$('#hairs .chip').forEach(b => b.classList.toggle('on', b.dataset.v === o.hair));
      $$('#hcs .sw').forEach(b => b.classList.toggle('on', b.dataset.v === o.hairColor));
      $$('#sks .sw').forEach(b => b.classList.toggle('on', b.dataset.v === o.skin));
      $$('#eys .sw').forEach(b => b.classList.toggle('on', b.dataset.v === o.eyeColor));
      $$('#lsh .chip').forEach(b => b.classList.toggle('on', (b.dataset.v === '1') === o.lashes));
      const E = ELEMENTS[o.element], sp = D.RAW[o.element];
      $('#eld').innerHTML = `<b style="color:${E.color}">${E.name}:</b> ${E.style}. Começa com <b>${sp[0][0]}</b> e <b>${sp[1][0]}</b>. Suprema: <b>${sp[9][0]}</b>.`;
    };
    $$('#els .el-btn').forEach(b => b.onclick = () => { o.element = b.dataset.el; upd(); });
    $$('#hairs .chip').forEach(b => b.onclick = () => { o.hair = b.dataset.v; upd(); });
    $$('#hcs .sw').forEach(b => b.onclick = () => { o.hairColor = b.dataset.v; upd(); });
    $$('#sks .sw').forEach(b => b.onclick = () => { o.skin = b.dataset.v; upd(); });
    $$('#eys .sw').forEach(b => b.onclick = () => { o.eyeColor = b.dataset.v; upd(); });
    $$('#lsh .chip').forEach(b => b.onclick = () => { o.lashes = b.dataset.v === '1'; upd(); });
    $('#rnd').onclick = () => { $('#nm').value = NAMES[(Math.random() * NAMES.length) | 0]; };
    $('#go').onclick = () => {
      let name = $('#nm').value.trim();
      if (!name) { name = NAMES[(Math.random() * NAMES.length) | 0]; $('#nm').value = name; }
      o.name = name;
      P = newChar(o);
      DB.chars.push(P); DB.last = P.id; save();
      playChapter(1);
    };
    upd();
  }

  // =========================================================
  //   CIDADE
  // =========================================================
  function townScreen() {
    if (!P) return titleScreen();
    CHAIN = null;
    const d = derived(P);
    const ch = P.progress.chapter;
    const C = S.CHAPTERS[ch - 1];
    const done = ch > 12;
    const arenaOn = P.progress.done.includes(1);
    const root = show(`${bgHTML('vila')}
      <div class="topbar"><div class="title"><div class="h2">Lumeria</div></div>${coinsHTML()}<button class="icon-btn" id="cfg" aria-label="Configurações">${MENU_ICONS.config}</button></div>
      <div class="town">
        <div class="town-hero"><div class="stagechar">${ART.character(heroLook(P, { expression: 'smile' }))}</div></div>
        <div class="town-side">
          <div class="card hero-card">
            <div class="row"><div class="lvl">${P.lv}</div><div style="flex:1"><div class="h3">${esc(P.name)}</div><div class="muted" style="font-size:13px">${esc(P.title)} · <span style="color:${elColor(P.element)}">${elName(P.element)}</span></div></div></div>
            <div class="bar xp thin"><i style="width:${(P.xp / D.XP_NEXT(P.lv)) * 100}%"></i></div>
            <div class="muted" style="font-size:12px">XP ${P.xp} / ${D.XP_NEXT(P.lv)} · Vida ${d.maxHp} · Mana ${d.maxMp}</div>
          </div>
          <div class="card goal">
            ${done ? `<div class="kick">JORNADA COMPLETA</div><div class="gt">Mestre da Aurora</div><p>Você salvou Lumeria! Continue ficando mais forte na Arena das Estrelas.</p><button class="btn big wide" id="arenaGo">Ir para a Arena</button>`
              : `<div class="kick">PRÓXIMO OBJETIVO · CAPÍTULO ${ch} DE 12</div><div class="gt">${C.title}</div><p>${C.goal}</p><button class="btn big wide" id="play">${P.progress.scene > 0 ? 'Continuar capítulo' : 'Jogar capítulo'} ▶</button>`}
          </div>
          <div class="menu-grid">
            <button class="mbtn" id="m-mag"><span class="mi">${MENU_ICONS.magias}</span>Minhas Magias</button>
            <button class="mbtn" id="m-rou"><span class="mi">${MENU_ICONS.roupa}</span>Guarda-roupa</button>
            <button class="mbtn" id="m-loj"><span class="mi">${MENU_ICONS.loja}</span>Loja</button>
            <button class="mbtn" id="m-are" ${arenaOn ? '' : 'disabled style="filter:grayscale(1) brightness(.6)"'}><span class="mi">${MENU_ICONS.arena}</span>${arenaOn ? 'Arena' : 'Arena 🔒'}</button>
            <button class="mbtn" id="m-atr"><span class="mi">${MENU_ICONS.atrib}</span>Atributos${P.points ? `<span class="badge">${P.points}</span>` : ''}</button>
            <button class="mbtn" id="m-cap"><span class="mi">${MENU_ICONS.caps}</span>Capítulos</button>
          </div>
          <button class="btn ghost wide" id="m-per">${MENU_ICONS.pers.replace('<svg', '<svg width="26" height="26"')} Trocar de personagem</button>
        </div>
      </div>`);
    mountAmbient(root, 'vila');
    if ($('#play')) $('#play').onclick = () => playChapter(ch);
    if ($('#arenaGo')) $('#arenaGo').onclick = arenaScreen;
    $('#m-mag').onclick = spellsScreen;
    $('#m-rou').onclick = wardrobeScreen;
    $('#m-loj').onclick = shopScreen;
    $('#m-are').onclick = () => arenaOn ? arenaScreen() : toast('Complete o Capítulo 1 para liberar a Arena.');
    $('#m-atr').onclick = statsScreen;
    $('#m-cap').onclick = chaptersScreen;
    $('#m-per').onclick = titleScreen;
    $('#cfg').onclick = settingsModal;
  }
  async function settingsModal() {
    const m = $('#modal');
    const render = () => {
      m.innerHTML = `<div class="modal-box"><div class="h2">Configurações</div>
        <div class="lbl">Velocidade da animação</div>
        <div class="chips" style="justify-content:center"><button class="chip ${speed() === 1 ? 'on' : ''}" data-s="1">Normal</button><button class="chip ${speed() > 1 ? 'on' : ''}" data-s="1.8">Rápida</button></div>
        <button class="btn purple" id="snd">Som: ${SFX.muted ? 'Desligado' : 'Ligado'}</button>
        <button class="btn blue" id="fs">${document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'}</button>
        <div class="muted" style="font-size:13px">O progresso é salvo automaticamente neste aparelho.</div>
        <div class="btns"><button class="btn" id="ok">Fechar</button></div></div>`;
      $$('[data-s]', m).forEach(b => b.onclick = () => { DB.settings.speed = +b.dataset.s; save(); render(); });
      $('#fs', m).onclick = async () => {
        try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (e) { toast('Tela cheia não disponível aqui.'); }
        render();
      };
      $('#snd', m).onclick = () => { SFX.setMuted(!SFX.muted); render(); };
      $('#ok', m).onclick = () => { m.classList.add('hidden'); m.innerHTML = ''; };
    };
    m.classList.remove('hidden');
    render();
  }

  // =========================================================
  //   HISTÓRIA
  // =========================================================
  const SPEAKERS = { luna: 'luna', kael: 'kael', elowen: 'elowen', dorian: 'dorian', bram: 'bram', malachar: 'malachar', nivea: 'selene', aurora: 'aurora' };
  function fillText(t) {
    return esc(t).replace(/\{nome\}/g, `<b>${esc(P.name)}</b>`).replace(/\{magia\}/g, `<b style="color:${elColor(P.element)}">${elName(P.element).toLowerCase()}</b>`);
  }
  async function playChapter(n, replay = false, start = null) {
    const C = S.CHAPTERS[n - 1];
    let i = start != null ? start : (replay ? 0 : P.progress.scene);
    const ctx = { n, replay, C };
    const root = show(`${bgHTML(C.region)}
      <div class="story">
        <div class="st-chars"><div class="st-char left" id="stL"></div><div class="st-char right" id="stR"></div></div>
        <div id="stUI"></div>
      </div>
      ${i === 0 ? `<div class="chap-banner"><div class="n">CAPÍTULO ${n}</div><div class="t">${C.title}</div></div>` : ''}`);
    root.appendChild(backBtn(async () => { if (await confirmBox('Voltar para a cidade? Seu progresso no capítulo fica salvo.', 'Voltar', 'Ficar')) { ctx.quit = true; townScreen(); } }));
    mountAmbient(root, C.region);
    ctx.root = root;
    $('#stL').innerHTML = ART.character(heroLook(P, { expression: 'smile' }));
    if (i === 0) await sleep(2200);
    for (; i < C.scenes.length; i++) {
      if (ctx.quit) return;
      const sc = C.scenes[i];
      if (sc.t === 'talk') { const ok = await talk(ctx, sc.lines); if (!ok) return; }
      else if (sc.t === 'choice') { const ok = await choice(ctx, sc); if (!ok) return; }
      else if (sc.t === 'battle') {
        const res = await storyBattle(ctx, sc);
        if (res !== 'win') return; // derrota/fuga: volta para a cidade
        if (!replay) { P.progress.scene = i + 1; save(); }
        if (i + 1 < C.scenes.length) return playChapter(n, replay, i + 1);
      }
      if (!replay) { P.progress.scene = i + 1; save(); }
    }
    await finishChapter(n, replay);
  }
  function setSpeaker(ctx, who, expr) {
    const L = $('#stL'), R = $('#stR');
    if (!L) return;
    L.classList.toggle('on', who === 'hero');
    if (who === 'hero') {
      L.innerHTML = ART.character(heroLook(P, { expression: expr || 'smile' }));
    } else if (who && who.startsWith('boss:')) {
      const e = ENEMIES[who.slice(5)];
      R.className = 'st-char right on mon';
      R.innerHTML = ART.monster(e.kind, e.el, { boss: true });
    } else if (who && SPEAKERS[who]) {
      const npc = ART.NPC[SPEAKERS[who]];
      R.className = 'st-char right on flip';
      R.innerHTML = ART.character(Object.assign({}, npc, { expression: expr || npc.expression || 'smile' }));
    } else if (R) {
      R.classList.remove('on');
    }
    if (who === 'hero' && R) R.classList.remove('on');
  }
  function speakerName(who) {
    if (who === 'hero') return P.name;
    if (who && who.startsWith('boss:')) return ENEMIES[who.slice(5)].name;
    if (who && SPEAKERS[who]) return ART.NPC[SPEAKERS[who]].name;
    return '';
  }
  async function talk(ctx, lines) {
    const ui = $('#stUI');
    for (const ln of lines) {
      if (ctx.quit || !document.body.contains(ui)) return false;
      const [who, text, expr, cond] = ln;
      if (cond) { const [k, v] = cond.split('='); if (P.flags[k] !== v) continue; }
      if (text === 'LEARN_CROSS') {
        if (!ctx.replay) {
          const id = D.crossSpell(ctx.n, P.element);
          if (id && !P.learned.includes(id)) { learnSilently(P, id); save(); await learnOverlay(id); }
        }
        continue;
      }
      setSpeaker(ctx, who, expr);
      const name = speakerName(who);
      ui.innerHTML = `<div class="st-tap"></div><div class="st-box">${name ? `<div class="st-name">${esc(name)}</div>` : ''}<div class="st-text ${who ? '' : 'narr'}"></div><div class="st-next"><button class="btn small" id="adv">Avançar ▶</button></div></div>`;
      const tEl = $('.st-text', ui);
      const full = fillText(text);
      await typeText(tEl, full, ui);
    }
    ui.innerHTML = '';
    return true;
  }
  function typeText(el, html, ui) {
    return new Promise(res => {
      // revela por caracteres preservando as tags
      const parts = html.split(/(<[^>]+>)/);
      let shown = 0, total = parts.reduce((a, p) => a + (p.startsWith('<') ? 0 : p.length), 0);
      let done = false;
      const render = (n) => {
        let left = n, out = '';
        for (const p of parts) {
          if (p.startsWith('<')) { out += p; continue; }
          if (left <= 0) continue;
          out += p.slice(0, left); left -= p.length;
        }
        el.innerHTML = out;
      };
      const iv = setInterval(() => {
        shown += 2;
        render(shown);
        if (shown >= total) { clearInterval(iv); done = true; }
      }, 22 / speed());
      const next = () => {
        if (!done) { clearInterval(iv); done = true; el.innerHTML = html; return; }
        cleanup(); res();
      };
      const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
      const cleanup = () => { document.removeEventListener('keydown', onKey); };
      document.addEventListener('keydown', onKey);
      $('#adv', ui).onclick = next;
      $('.st-tap', ui).onclick = next;
      $('.st-box', ui).onclick = (e) => { if (!e.target.closest('#adv')) next(); };
    });
  }
  function choice(ctx, sc) {
    return new Promise(res => {
      const ui = $('#stUI');
      setSpeaker(ctx, 'hero', 'determined');
      ui.innerHTML = `<div class="choices"><div class="prompt">${esc(sc.prompt)}</div>${sc.options.map((o, i) => `<button class="choice" data-i="${i}">${esc(o.text)}</button>`).join('')}</div>`;
      $$('.choice', ui).forEach(b => b.onclick = async () => {
        const o = sc.options[+b.dataset.i];
        Object.assign(P.flags, o.set || {});
        const key = Object.keys(o.set || {})[0];
        if (o.ally && key) P.flags[key + '_ally'] = o.ally;
        if (o.give && !ctx.replay) {
          const g = o.give, msg = [];
          if (g.coins) { P.coins += g.coins; msg.push(`+${g.coins} moedas`); }
          for (const k of ['vida', 'mana', 'antidoto']) if (g[k]) { P.potions[k] += g[k]; msg.push(`+${g[k]} ${POTIONS[k].name}`); }
          if (msg.length) toast(msg.join(' · '));
        }
        save();
        ui.innerHTML = '';
        const ok = await talk(ctx, o.lines || []);
        res(ok);
      });
    });
  }
  async function storyBattle(ctx, sc) {
    if (sc.pre) { const ok = await talk(ctx, sc.pre); if (!ok) return 'quit'; }
    const ally = sc.ally || (sc.allyFrom ? P.flags[sc.allyFrom + '_ally'] : null);
    const cfg = { enemy: sc.enemies[0], tier: sc.tier, region: ctx.C.region, ally, story: true, chain: sc.chain, final: sc.final, training: sc.training, keep: CHAIN };
    for (;;) {
      const r = await battle(cfg);
      if (r.result === 'win') { CHAIN = sc.chain ? r.hero : null; return 'win'; }
      CHAIN = null;
      if (r.result === 'retry') { cfg.keep = null; continue; }
      townScreen();
      return r.result;
    }
  }
  let CHAIN = null;
  async function finishChapter(n, replay) {
    if (replay) { toast('Capítulo repetido! XP e moedas guardados.'); return townScreen(); }
    const R = S.REWARDS[n];
    const learned = [];
    for (const sp of Object.values(SPELLS)) {
      if ((sp.el === P.element || sp.el === 'apoio') && sp.unlock[0] === 'cap' && sp.unlock[1] === n && !P.learned.includes(sp.id)) { learnSilently(P, sp.id); learned.push(sp.id); }
    }
    if (n === 3) P.flags.concentrar = true;
    if (n === 12) P.title = 'Mestre da Aurora';
    P.coins += R.coins;
    if (!P.progress.done.includes(n)) P.progress.done.push(n);
    P.progress.chapter = n + 1; P.progress.scene = 0;
    save();
    await new Promise(res => {
      const ov = document.createElement('div');
      ov.className = 'overlay';
      ov.innerHTML = `<div class="ov-box"><div class="kicker" style="color:var(--gold);font-weight:900;letter-spacing:3px">CAPÍTULO ${n} COMPLETO</div><div class="ov-title">${S.CHAPTERS[n - 1].title}</div>
        <div class="rew"><span class="pill"><i class="coin"></i> +${R.coins}</span><span class="pill">✦ ${R.text}</span></div>
        ${n === 12 ? `<div class="h2">Você agora é Mestre da Aurora!</div><p class="muted">A Arena das Estrelas ficou ainda mais difícil. Continue subindo de nível com ${esc(P.name)}.</p>` : `<p class="muted">Próximo: Capítulo ${n + 1} — ${S.CHAPTERS[n].title}</p>`}
        <button class="btn big" id="ok">Continuar</button></div>`;
      app.firstElementChild.appendChild(ov);
      $('#ok', ov).onclick = () => { ov.remove(); res(); };
    });
    for (const id of learned) await learnOverlay(id);
    townScreen();
  }

  // =========================================================
  //   BATALHA
  // =========================================================
  const STATUS_ICON_EL = { queimando: 'fogo', congelado: 'gelo', paralisado: 'raio', encharcado: 'agua', cego: 'sombra', protegido: 'luz', escudo: 'terra', veu: 'vento', escondido: 'sombra', poder: 'fogo', enfurecido: 'fogo' };
  const ENEMY_FX = {
    fogo: ['fireball', 'fireball', 1.5], gelo: ['iceShard', 'iceSpikes', 1.2], raio: ['spark', 'bolt', 1.1], vento: ['windBlade', 'tornado', 1],
    terra: ['rockSpikes', 'boulder', 1.4], agua: ['waterJet', 'wave', 1], luz: ['lightRay', 'holyBeam', 1.1], sombra: ['smoke', 'claws', 1.5]
  };
  const ENEMY_STATUS = { fogo: 'queimando', gelo: 'congelado', raio: 'paralisado', vento: 'cego', terra: 'paralisado', agua: 'encharcado', luz: 'cego', sombra: 'cego' };
  const ALLY_FX = { luna: ['iceShard', 'gelo'], kael: ['spark', 'raio'], elowen: ['windBlade', 'vento'], dorian: ['rockSpikes', 'terra'] };

  function battle(cfg) {
    return new Promise(resolve => runBattle(cfg, resolve));
  }
  async function runBattle(cfg, resolve) {
    const d = derived(P);
    const E = D.enemyStats(cfg.enemy, cfg.tier);
    E.st = {}; E.maxMp = Math.round(30 + E.tier * 8); E.mp = E.maxMp; E.healed = 0;
    const H = { hp: d.maxHp, mp: d.maxMp, maxHp: d.maxHp, maxMp: d.maxMp, st: {}, foco: false, blockCd: 0, fonteCd: 0, d };
    if (cfg.keep) { H.hp = clamp(cfg.keep.hp, 1, H.maxHp); H.mp = clamp(cfg.keep.mp, 0, H.maxMp); }
    const region = cfg.region || 'arena';
    const allyNpc = cfg.ally ? ART.NPC[cfg.ally] : null;
    const size = E.kind === 'humano' ? 'human' : (['draco', 'serpente', 'golem', 'eclipse'].includes(E.kind) || E.boss ? 'big' : '');
    const enemySVG = E.kind === 'humano' ? ART.monster('humano', E.el, { npc: Object.assign({}, ART.NPC[E.npc], { expression: E.training ? 'determined' : 'angry' }) }) : ART.monster(E.kind, E.el, { boss: E.boss });
    const root = show(`
      <div class="battle">
        <div class="stage" style="--el:${elColor(P.element)}">
          <div class="bg-layer">${ART.background(region)}</div>
          ${allyNpc ? `<div class="actor ally"><div class="spr">${ART.character(Object.assign({}, allyNpc, { expression: 'determined', noSparkles: true }))}</div></div>` : ''}
          <div class="actor hero"><div class="stx" id="hst"></div><div class="spr">${ART.character(heroLook(P))}</div></div>
          <div class="actor enemy ${size}" style="${E.scale ? `transform:scale(${E.scale});transform-origin:bottom` : ''}"><div class="stx" id="est"></div><div class="spr">${enemySVG}</div></div>
          <canvas class="fx-canvas"></canvas>
          <div class="hud h" id="hudH"></div>
          <div class="hud e ${E.boss ? 'boss' : ''}" id="hudE"></div>
          <div id="intent"></div>
          <button class="icon-btn back-btn" id="bmenu" aria-label="Menu">☰</button>
        </div>
        <div class="panel"><div class="log" id="log"></div><div id="acts"></div></div>
      </div>`);
    const stage = $('.stage', root);
    const fx = new FX($('.fx-canvas', root));
    FXS.push(fx);
    fx.speed = speed();
    fx.setAmbient((ART.REGIONS[region] || {}).amb);
    fx.onShake = (i, dur) => {
      stage.style.setProperty('--si', i);
      stage.style.setProperty('--sd', dur + 'ms');
      stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
    };
    const heroEl = $('.actor.hero', root), enemyEl = $('.actor.enemy', root), allyEl = $('.actor.ally', root);
    const B = { E, H, cfg, over: false, turn: 1 };

    // ----- posições -----
    const rel = (el) => { const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; };
    const handOf = (el) => { const r = rel(el); return { x: r.x + r.w * .75, y: r.y + r.h * .19 }; };
    const centerOf = (el, k = .5) => { const r = rel(el); return { x: r.x + r.w / 2, y: r.y + r.h * k }; };
    const heroC = () => centerOf(heroEl, .45);
    const enemyC = () => { const r = rel(enemyEl); return { x: r.x + r.w * .5, y: r.y + r.h * (E.kind === 'humano' ? .42 : .55) }; };

    // ----- HUD -----
    const barHP = (cur, max, lbl) => { const p = clamp(cur / max, 0, 1) * 100; return `<div class="bar hp thick ${p < 25 ? 'low' : p < 50 ? 'mid' : ''}"><s style="width:${p}%"></s><i style="width:${p}%"></i><b>${lbl} ${Math.max(0, Math.ceil(cur))}/${max}</b></div>`; };
    const barMP = (cur, max) => `<div class="bar mp"><i style="width:${clamp(cur / max, 0, 1) * 100}%"></i><b>MANA ${Math.floor(cur)}/${max}</b></div>`;
    function hud() {
      $('#hudH').innerHTML = `<div class="nm"><span class="t">${esc(P.name)}</span><span class="lv">Nv ${P.lv}</span>${ART.icon(P.element, 18)}</div>${barHP(H.hp, H.maxHp, 'VIDA')}${barMP(H.mp, H.maxMp)}`;
      $('#hudE').innerHTML = `<div class="nm">${E.boss ? '<span class="boss-tag">CHEFE</span>' : ''}<span class="t">${esc(E.name)}</span><span class="lv">Nv ${Math.round(E.tier * 1.6)}</span>${ART.icon(E.el, 18)}</div>${barHP(E.hp, E.maxHp, 'VIDA')}${barMP(E.mp, E.maxMp)}`;
      $('#hst').innerHTML = stChips(H.st, H.foco);
      $('#est').innerHTML = stChips(E.st);
      enemyEl.classList.toggle('frozen', !!E.st.congelado);
      heroEl.classList.toggle('frozen', !!H.st.congelado);
      enemyEl.classList.toggle('hidden-s', !!E.st.cego && E._smoke);
      heroEl.classList.toggle('hidden-s', !!H.st.escondido);
    }
    function stChips(st, foco) {
      let h = '';
      for (const k in st) { const s = STATUS[k]; h += `<span class="stchip" style="--c:${s.color}" title="${s.name}">${ART.icon(STATUS_ICON_EL[k], 14, s.color)}${st[k] >= 90 ? '' : st[k]}</span>`; }
      if (foco) h += `<span class="stchip" style="--c:#c9a8ff">${ART.icon('luz', 14, '#c9a8ff')}Foco</span>`;
      return h;
    }
    function log(html) { $('#log').innerHTML = html; }
    function num(el, text, cls = '') {
      const r = rel(el), n = document.createElement('div');
      n.className = 'dmg ' + cls; n.textContent = text;
      n.style.left = (r.x + r.w * rr(.35, .55)) + 'px';
      n.style.top = (r.y + r.h * rr(.15, .3)) + 'px';
      stage.appendChild(n);
      setTimeout(() => n.remove(), 1200);
    }
    function banner(text, cls) {
      const b = document.createElement('div'); b.className = 'banner ' + cls; b.textContent = text; stage.appendChild(b); setTimeout(() => b.remove(), 1300);
    }
    function anim(el, cls, ms = 520) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }
    async function play(name, a, b, s, onHit, arg) {
      let did = false;
      const hit = () => { if (!did) { did = true; onHit && onHit(); } };
      try { await FXLIB[name](fx, a, b, s, hit, arg); } catch (e) { console.error(e); }
      hit();
    }

    // ----- intenção do inimigo -----
    function chooseIntent() {
      const lowHp = E.hp < E.maxHp * .5;
      const r = Math.random();
      let it = 'ataque';
      if (E.boss && lowHp && E.healed < (E.p2 ? 2 : 1) && r < .14) it = 'cura';
      else if (r < .2 && E.mp >= E.maxMp * .4) it = 'forte';
      else if (r < .48 && E.mp >= E.maxMp * .25) it = 'magia';
      else if (r < .56 && !E.lastGuard) it = 'defesa';
      if (E.training && it === 'cura') it = 'magia';
      E.lastGuard = it === 'defesa';
      E.intent = it;
      const nm = `<b>${esc(E.name)}</b>`;
      const txt = { ataque: `${nm} vai atacar.`, forte: `⚠ ${nm} prepara um ATAQUE FORTE!`, magia: `${nm} prepara uma magia de ${elName(E.el).toLowerCase()}!`, defesa: `${nm} está se defendendo — ótima hora para concentrar.`, cura: `${nm} vai tentar se curar!` }[it];
      $('#intent').innerHTML = `<div class="intent ${it === 'forte' ? 'danger' : ''}">${txt}</div>`;
    }

    // ----- ações do jogador -----
    let pending = null;
    const waitAction = () => new Promise(r => { pending = r; $('#acts').classList.remove('busy'); renderActs(); });
    function act(a) { if (!pending) return; const r = pending; pending = null; renderActs(); $('#acts').classList.add('busy'); r(a); }
    function renderActs(mode = 'main') {
      const box = $('#acts');
      if (mode === 'main') {
        const potTotal = P.potions.vida + P.potions.mana + P.potions.antidoto;
        box.innerHTML = `<div class="acts">
          <button class="act lutar" data-a="lutar">LUTAR<small>Magias</small></button>
          <button class="act esq" data-a="esquiva">ESQUIVA<small>Desviar e contra-atacar</small></button>
          <button class="act def" data-a="defesa">DEFESA<small>½ dano · +8 mana</small></button>
          <button class="act blo" data-a="bloqueio" ${H.blockCd > 0 || H.mp < 8 ? 'disabled' : ''}>BLOQUEIO<small>${H.blockCd > 0 ? 'Aguarde 1 turno' : '8 mana · devolve dano'}</small></button>
          <button class="act poc" data-a="pocao" ${potTotal ? '' : 'disabled'}>POÇÃO<small>Mochila</small><span class="q">${potTotal}</span></button>
          <button class="act con" data-a="concentrar">CONCENTRAR<small>+mana · próxima magia ×1,5</small></button>
        </div>
        <div class="mini-tools">${!E.boss && !cfg.final ? '<button class="btn small ghost" data-a="fugir">Fugir</button>' : ''}<button class="btn small ghost" id="spd">Velocidade: ${speed() > 1 ? 'Rápida' : 'Normal'}</button></div>`;
        $$('[data-a]', box).forEach(b => b.onclick = () => {
          const a = b.dataset.a;
          if (a === 'lutar') return renderActs('spells');
          if (a === 'pocao') return renderActs('potions');
          act({ type: a });
        });
        $('#spd', box).onclick = () => { DB.settings.speed = speed() > 1 ? 1 : 1.8; fx.speed = speed(); save(); renderActs(); };
      } else if (mode === 'spells') {
        const list = P.equipped.map(id => SPELLS[id]).filter(Boolean);
        box.innerHTML = `<div class="sub-head"><span class="h3">Escolha a magia</span><button class="btn small ghost" id="bk">Voltar</button></div>
          <div class="spells">${list.map(sp => {
            const ef = sp.power ? D.eff(sp.el, E.el) : 1;
            const cost = sp.cost;
            const cd = sp.cooldown && H.fonteCd > 0;
            const dis = H.mp < cost || cd;
            return `<button class="sp" data-id="${sp.id}" style="--c:${elColor(sp.el)}" ${dis ? 'disabled' : ''}>${ART.icon(sp.el, 28)}<span><span class="n">${esc(sp.name)}</span><br><span class="d">${sp.power ? `Dano ${spellPreview(sp)}` : sp.heal ? `Cura ${Math.round(sp.heal * 100)}%` : sp.mana ? 'Mana' : 'Defesa'} · <span class="mp">${cost} mana</span>${cd ? ' · espera' : ''}</span></span>
              ${ef > 1 ? '<span class="ef s">SUPER EFICAZ</span>' : ef < 1 ? '<span class="ef w">POUCO EFICAZ</span>' : ''}</button>`;
          }).join('')}${list.length < 4 ? Array(4 - list.length).fill('<div class="sp" style="--c:#555;opacity:.35;justify-content:center">Vazio</div>').join('') : ''}</div>`;
        $('#bk', box).onclick = () => renderActs();
        $$('.sp[data-id]', box).forEach(b => b.onclick = () => act({ type: 'spell', id: b.dataset.id }));
      } else if (mode === 'potions') {
        box.innerHTML = `<div class="sub-head"><span class="h3">Mochila</span><button class="btn small ghost" id="bk">Voltar</button></div>
          <div class="potions">${Object.keys(POTIONS).map(k => `<button class="pot" data-p="${k}" ${P.potions[k] ? '' : 'disabled'}>${potionSVG(POTIONS[k].color)}${POTIONS[k].name}<span class="muted">x${P.potions[k]}</span></button>`).join('')}</div>`;
        $('#bk', box).onclick = () => renderActs();
        $$('.pot', box).forEach(b => b.onclick = () => act({ type: 'pocao', p: b.dataset.p }));
      }
    }
    function spellPower(sp) {
      let m = sp.power * (1 + .085 * (P.lv - 1)) * H.d.power;
      if (sp.el === P.element) m *= 1.15 * (1 + H.d.elDmg);
      return m;
    }
    function spellPreview(sp) { return Math.round(spellPower(sp) * D.eff(sp.el, E.el)); }

    function applyStatus(T, id, turns) {
      T.st[id] = Math.max(T.st[id] || 0, turns);
    }
    function dmgEnemy(amount, opts = {}) {
      let dmg = amount;
      if (E.intent === 'defesa' && !opts.true) dmg *= .5;
      dmg = Math.max(1, Math.round(dmg));
      E.hp = Math.max(0, E.hp - dmg);
      num(enemyEl, dmg, (opts.crit ? 'crit' : '') + (opts.small ? ' small' : ''));
      anim(enemyEl, 'hit', 460);
      hud();
      return dmg;
    }
    function dmgHero(amount, opts = {}) {
      const dmg = Math.max(1, Math.round(amount));
      H.hp = Math.max(0, H.hp - dmg);
      num(heroEl, dmg, opts.crit ? 'crit' : '');
      anim(heroEl, 'hit', 460);
      hud();
      return dmg;
    }
    function healHero(amount) {
      const v = Math.round(Math.min(amount, H.maxHp - H.hp));
      H.hp += v; num(heroEl, '+' + v, 'heal'); hud(); return v;
    }
    function manaHero(amount) {
      const v = Math.round(Math.min(amount, H.maxMp - H.mp));
      H.mp += v; if (v > 0) num(heroEl, '+' + v + ' MP', 'mana'); hud(); return v;
    }

    async function doPlayer(a) {
      H.dodging = H.defending = H.blocking = false;
      const hc = heroC(), ec = enemyC(), hand = handOf(heroEl);
      if (a.type === 'spell') {
        const sp = SPELLS[a.id];
        H.mp -= sp.cost; hud();
        heroEl.style.setProperty('--el', elColor(sp.el));
        anim(heroEl, 'cast', 520);
        stage.style.setProperty('--el', elColor(sp.el));
        banner(sp.name, 'spell');
        SFX.cast(sp.el === 'apoio' ? P.element : sp.el);
        log(`Você usou <b>${esc(sp.name)}</b>!`);
        if (sp.type === 'defesa' || !sp.power) {
          await play(sp.fx, hc, ec, sp.scale, () => {
            if (sp.heal) SFX.heal(); else if (sp.mana) SFX.mana(); else SFX.shield();
            if (sp.heal) healHero(H.maxHp * sp.heal);
            if (sp.mana) { manaHero(H.maxMp * sp.mana); H.fonteCd = (sp.cooldown || 3) + 1; }
            if (sp.cleanse) for (const k in H.st) if (STATUS[k].bad) delete H.st[k];
            if (sp.self) applyStatus(H, sp.self, sp.turns);
            if (sp.foco) H.foco = true;
            hud();
          }, sp.color || elColor(sp.el === 'apoio' ? P.element : sp.el));
          const msg = sp.heal ? 'Você se curou!' : sp.mana ? 'Mana recuperada!' : `Você está <b>${STATUS[sp.self] ? STATUS[sp.self].name.toLowerCase() : 'pronto'}</b>!`;
          log(`<b>${esc(sp.name)}</b>: ${msg}`);
          return;
        }
        const ef = D.eff(sp.el, E.el);
        let dmg = spellPower(sp) * ef * rr(.92, 1.08);
        if (H.foco) { dmg *= 1.5; H.foco = false; }
        if (H.st.poder) dmg *= 1.35;
        if (sp.el === 'raio' && E.st.encharcado) dmg *= 1.5;
        let critC = H.d.crit + (sp.crit || 0);
        if (H.st.escondido) { critC = 1; delete H.st.escondido; }
        const crit = Math.random() < critC;
        if (crit) dmg *= 1.6;
        await play(sp.fx, hand, ec, sp.scale, () => {
          SFX.hit(sp.el, sp.power >= 44);
          dmgEnemy(dmg, { crit });
          if (crit) banner('CRÍTICO!', 'crit');
          else if (ef > 1) banner('Super eficaz!', 'super');
          else if (ef < 1) banner('Pouco eficaz', 'weak');
        });
        let extra = '';
        if (ef > 1) extra = ' <span class="sup">Super eficaz!</span>';
        if (ef < 1) extra = ' <span class="wk">Pouco eficaz…</span>';
        if (crit) extra += ' <b>Crítico!</b>';
        if (sp.status && E.hp > 0) {
          const ch = sp.status.chance * (E.boss ? .7 : 1);
          if (Math.random() < ch) { applyStatus(E, sp.status.id, sp.status.turns); if (sp.fx === 'smoke') E._smoke = true; extra += ` ${esc(E.name)} está <b>${STATUS[sp.status.id].name.toLowerCase()}</b>!`; hud(); }
        }
        log(`Você usou <b>${esc(sp.name)}</b>!${extra}`);
        await checkPhase();
      } else if (a.type === 'esquiva') {
        H.dodging = true;
        log('Você fica leve como o vento, pronto para <b>esquivar</b>.');
        SFX.dodge();
        await play('dodge', hc, ec, 1, null);
      } else if (a.type === 'defesa') {
        H.defending = true;
        log('Você assume a <b>defesa</b>: metade do dano e recupera mana.');
        await play('shield', hc, ec, 1, () => { SFX.shield(); manaHero(8); }, '#8ac8ff');
      } else if (a.type === 'bloqueio') {
        H.blocking = true; H.mp -= 8; H.blockCd = 2; hud();
        log('Um <b>escudo mágico</b> surge à sua frente!');
        SFX.shield();
        await play('block', hc, ec, 1, null, '#d0a8ff');
      } else if (a.type === 'concentrar') {
        const v = 18 + (P.flags.concentrar ? 12 : 0) + Math.round(H.maxMp * .08);
        log(`Você <b>concentra</b> a magia. A próxima magia fica 50% mais forte!`);
        await play('concentrate', hc, ec, 1, () => { SFX.mana(); manaHero(v); H.foco = true; hud(); });
      } else if (a.type === 'pocao') {
        const k = a.p; P.potions[k]--; save();
        log(`Você usou <b>${POTIONS[k].name}</b>.`);
        if (k === 'vida') await play('heal', hc, ec, 1, () => { SFX.heal(); healHero(H.maxHp * .4); });
        else if (k === 'mana') await play('mana', hc, ec, 1, () => { SFX.mana(); manaHero(H.maxMp * .5); });
        else await play('heal', hc, ec, 1, () => { for (const s in H.st) if (STATUS[s].bad) delete H.st[s]; hud(); num(heroEl, 'Curado!', 'heal small'); });
      } else if (a.type === 'fugir') {
        if (Math.random() < .8) { log('Você <b>fugiu</b> da luta!'); await play('dodge', hc, ec, 1, null); B.fled = true; }
        else { log('Não deu para fugir!'); await sleep(500); }
      }
    }
    async function allyAct() {
      if (!allyEl || E.hp <= 0) return;
      const [fxn, el] = ALLY_FX[cfg.ally];
      const ef = D.eff(el, E.el);
      const dmg = (7 + E.tier * 4.2) * ef * rr(.9, 1.1);
      anim(allyEl, 'cast', 520);
      log(`<b>${ART.NPC[cfg.ally].name}</b> ajuda com magia de ${elName(el).toLowerCase()}!`);
      SFX.cast(el);
      await play(fxn, handOf(allyEl), enemyC(), .9, () => { SFX.hit(el); dmgEnemy(dmg, { small: true }); });
      await checkPhase();
    }
    async function checkPhase() {
      if (E.hp <= 0) return;
      if (E.phases && !E.p2 && E.hp <= E.maxHp * .5) {
        E.p2 = true;
        await sleep(300);
        fx.flash('#ff3a5c', 500, .5); fx.shake(10, 600);
        enemyEl.classList.add('phase2');
        banner('Segunda forma!', 'super');
        log(`<b>${esc(E.name)}</b> muda de forma! Os ataques ficam mais fortes!`);
        E.dmin *= 1.18; E.dmax *= 1.18;
        await sleep(1100);
      }
      if (E.boss && !E.st.enfurecido && E.hp <= E.maxHp * .3) {
        E.st.enfurecido = 99;
        enemyEl.classList.add('enraged');
        await sleep(200);
        banner('Enfurecido!', 'super');
        log(`<b>${esc(E.name)}</b> está <b>enfurecido</b>! Cuidado!`);
        hud();
        await sleep(1000);
      }
    }

    // ----- turno do inimigo -----
    async function enemyAct() {
      const it = E.intent;
      const hc = heroC(), ec = enemyC();
      if (it === 'defesa') { E.mp = Math.min(E.maxMp, E.mp + E.maxMp * .2); log(`<b>${esc(E.name)}</b> se recupera.`); hud(); await sleep(600); return; }
      if (it === 'cura') {
        E.healed++;
        const v = Math.round(E.maxHp * .15);
        await play('heal', { x: ec.x, y: ec.y - 30 }, hc, 1, () => { E.hp = Math.min(E.maxHp, E.hp + v); num(enemyEl, '+' + v, 'heal'); hud(); });
        log(`<b>${esc(E.name)}</b> recuperou vida!`);
        return;
      }
      const [weak, strong, sscale] = ENEMY_FX[E.el];
      let mult = it === 'forte' ? 1.9 : it === 'magia' ? 1.15 : 1;
      if (it === 'magia') E.mp -= E.maxMp * .25;
      if (it === 'forte') E.mp -= E.maxMp * .4;
      let dmg = rr(E.dmin, E.dmax) * mult;
      if (E.st.enfurecido) dmg *= 1.3;
      const ef = it === 'ataque' ? 1 : D.eff(E.el, P.element);
      dmg *= ef;
      dmg *= 1 - H.d.def;
      if (H.st.protegido) dmg *= .6;
      if (H.st.escudo) dmg *= .4;
      // acerto ou erro
      let miss = false, dodged = false, why = '';
      if (H.st.escondido) { miss = true; why = 'Você estava escondido nas sombras!'; delete H.st.escondido; }
      else if (E.st.cego && Math.random() < .45) { miss = true; why = `${esc(E.name)} está cego e errou!`; }
      else {
        let dc = H.dodging ? .72 + H.d.dodge + (H.st.veu ? .2 : 0) - (it === 'forte' ? .12 : 0) : (H.st.veu ? .35 : 0) + H.d.dodge * .5;
        if (Math.random() < Math.min(.95, dc)) { dodged = true; }
      }
      anim(enemyEl, 'lunge', 520);
      const name = esc(E.name);
      const useFx = it === 'ataque' ? 'slash' : it === 'magia' ? weak : strong;
      const scale = it === 'forte' ? sscale : 1;
      if (it !== 'ataque') banner(it === 'forte' ? 'Ataque forte!' : 'Magia!', 'weak');
      await sleep(180);
      if (miss || dodged) {
        await play(useFx, ec, { x: hc.x - 80, y: hc.y }, scale * .8, () => {
          if (dodged) { SFX.dodge(); anim(heroEl, 'dodge', 560); num(heroEl, 'Desviou!', 'miss'); } else { SFX.miss(); num(heroEl, 'Errou!', 'miss'); }
        }, elColor(E.el));
        if (dodged) {
          log(`Você <b>desviou</b>${H.dodging ? ' e contra-atacou' : ''}!`);
          if (H.dodging) { await sleep(150); await play('counter', hc, ec, 1, () => dmgEnemy(8 + P.lv * 1.6 + H.d.speed * .4, { small: true })); }
        } else log(why);
        return;
      }
      let reflected = 0;
      if (H.blocking) { reflected = dmg * .35; dmg *= .1; }
      else if (H.defending) dmg *= .5;
      await play(useFx, ec, hc, scale, () => {
        if (it === 'ataque') SFX.slash(); else SFX.hit(E.el, it === 'forte');
        dmgHero(dmg);
        if (ef > 1) banner('Super eficaz!', 'super');
      }, elColor(E.el));
      let msg = `<b>${name}</b> ${it === 'forte' ? 'usou um ATAQUE FORTE' : it === 'magia' ? `lançou magia de ${elName(E.el).toLowerCase()}` : 'atacou'}!`;
      if (ef > 1) msg += ' <span class="sup">Super eficaz!</span>';
      if (ef < 1) msg += ' <span class="wk">Pouco eficaz.</span>';
      if (H.blocking) msg += ' Seu escudo segurou quase tudo!';
      else if (H.defending) msg += ' Sua defesa reduziu o dano.';
      if (reflected > 0) {
        await play('block', hc, ec, 1, () => dmgEnemy(reflected, { small: true, true: true }), '#d0a8ff');
        msg += ` <b>${Math.round(reflected)}</b> de dano voltou para ${name}!`;
      }
      if (it === 'magia' && !H.blocking && H.hp > 0 && Math.random() < (E.boss ? .45 : .3)) {
        const s = ENEMY_STATUS[E.el];
        applyStatus(H, s, 2);
        msg += ` Você está <b>${STATUS[s].name.toLowerCase()}</b>!`;
        hud();
      }
      log(msg);
      await checkPhase();
    }
    // status no começo do turno de alguém
    async function tick(T, isHero) {
      const el = isHero ? heroEl : enemyEl;
      if (T.st.queimando) {
        const v = Math.max(3, Math.round((isHero ? H.maxHp : E.maxHp) * (isHero ? .05 : E.boss ? .03 : .06)));
        fx.burst(centerOf(el).x, centerOf(el).y, ['#ff8a1a', '#ffcf4a'], 14, 5, 14, 500);
        if (isHero) { H.hp = Math.max(0, H.hp - v); } else { E.hp = Math.max(0, E.hp - v); }
        num(el, v, 'small'); anim(el, 'hit', 400); hud();
        log(`${isHero ? 'Você está' : `<b>${esc(E.name)}</b> está`} queimando! (-${v})`);
        await sleep(650);
      }
      let skip = false;
      if (T.st.congelado && Math.random() < .5) { skip = true; log(`${isHero ? 'Você está' : `<b>${esc(E.name)}</b> está`} <b>congelado</b> e não consegue agir!`); }
      else if (T.st.paralisado && Math.random() < .35) { skip = true; log(`${isHero ? 'Você está' : `<b>${esc(E.name)}</b> está`} <b>paralisado</b>!`); }
      if (skip) { fx.sparks(centerOf(el).x, centerOf(el).y, T.st.congelado ? ['#ffffff', '#8fdcff'] : ['#ffe14d', '#ffffff'], 16, 9); await sleep(900); }
      return skip;
    }
    function endRound() {
      for (const T of [H, E]) for (const k in T.st) { if (T.st[k] < 90) { T.st[k]--; if (T.st[k] <= 0) { delete T.st[k]; if (T === E && k === 'cego') E._smoke = false; } } }
      H.mp = Math.min(H.maxMp, H.mp + H.d.regen);
      E.mp = Math.min(E.maxMp, E.mp + E.maxMp * .1);
      if (H.blockCd > 0) H.blockCd--;
      if (H.fonteCd > 0) H.fonteCd--;
      H.dodging = H.defending = H.blocking = false;
      B.turn++;
      hud();
    }

    $('#bmenu').onclick = async () => {
      const r = await modal(`<div class="h2">Pausa</div><div class="muted">Turno ${B.turn}</div>`, [
        ...(E.boss || cfg.final ? [] : [{ label: 'Fugir', cls: 'red', value: 'flee' }]),
        { label: 'Continuar', value: 'ok' }]);
      if (r === 'flee' && pending) act({ type: 'fugir' });
    };

    // ----- laço principal -----
    hud();
    renderActs(); $('#acts').classList.add('busy');
    log(cfg.training ? `Treino com <b>${esc(E.name)}</b>!` : E.boss ? `<b>${esc(E.name)}</b> bloqueia o caminho!` : `Um <b>${esc(E.name)}</b> apareceu!`);
    if (E.boss) { await sleep(300); SFX.boss(); banner(E.final ? 'BATALHA FINAL' : 'CHEFE!', 'super'); }
    await sleep(900);
    let result = null;
    while (!result) {
      if (!document.body.contains(stage)) return;
      // turno do jogador
      const skipH = await tick(H, true);
      if (H.hp <= 0) { result = 'lose'; break; }
      chooseIntent();
      if (!skipH) {
        const a = await waitAction();
        await doPlayer(a);
        if (B.fled) { result = 'flee'; break; }
      }
      if (E.hp <= 0) { result = 'win'; break; }
      if (cfg.ally) { await sleep(200); await allyAct(); if (E.hp <= 0) { result = 'win'; break; } }
      await sleep(350);
      // turno do inimigo
      const skipE = await tick(E, false);
      if (E.hp <= 0) { result = 'win'; break; }
      if (!skipE) await enemyAct();
      $('#intent').innerHTML = '';
      if (E.hp <= 0) { result = 'win'; break; }
      if (H.hp <= 0) { result = 'lose'; break; }
      endRound();
      await sleep(250);
    }
    $('#intent').innerHTML = '';
    $('#acts').classList.add('busy');
    if (result === 'flee') { resolve({ result: 'flee' }); return; }
    if (result === 'win') {
      const ec = enemyC();
      anim(enemyEl, 'die', 2000);
      fx.burst(ec.x, ec.y, [elColor(E.el), '#ffffff', '#ffd45e'], 50, 12, 26, 900);
      fx.ring(ec.x, ec.y + 60, '#ffd45e', 260, 800, 8, .3);
      if (E.boss) { fx.flash('#fff', 500, .6); fx.shake(10, 600); }
      SFX.hit(E.el, true);
      log(cfg.training ? 'Treino concluído!' : `<b>${esc(E.name)}</b> foi derrotado!`);
      await sleep(1300);
      const rew = await victory(E, cfg);
      resolve({ result: 'win', hero: { hp: H.hp, mp: H.mp }, rew });
    } else {
      anim(heroEl, 'die', 2000);
      log('Você caiu…');
      await sleep(1200);
      const r = await defeat(E, cfg);
      resolve({ result: r });
    }
  }

  async function victory(E, cfg) {
    const xp = Math.round(E.xp * (cfg.arena ? 1.1 : 1));
    const coins = Math.round(E.coins * (cfg.arena ? 1.2 : 1));
    P.coins += coins;
    const startLv = P.lv, startXp = P.xp;
    P.xp += xp;
    const learned = [];
    while (P.xp >= D.XP_NEXT(P.lv)) {
      P.xp -= D.XP_NEXT(P.lv); P.lv++; P.points += 3;
      for (const sp of Object.values(SPELLS)) {
        if ((sp.el === P.element || sp.el === 'apoio') && sp.unlock[0] === 'nivel' && sp.unlock[1] <= P.lv && !P.learned.includes(sp.id)) { learnSilently(P, sp.id); learned.push(sp.id); }
      }
    }
    if (cfg.arena) { cfg.streak = (cfg.streak || 0) + 1; if (cfg.streak > P.arenaBest) P.arenaBest = cfg.streak; }
    save();
    const up = P.lv > startLv;
    SFX.win();
    if (up) setTimeout(() => SFX.levelup(), 900);
    await new Promise(res => {
      const ov = document.createElement('div');
      ov.className = 'overlay';
      ov.innerHTML = `<div class="ov-box">
        <div class="ov-title">${cfg.training ? 'Treino concluído!' : 'Vitória!'}</div>
        <div class="rew"><span class="pill">✦ +${xp} XP</span><span class="pill"><i class="coin"></i> +${coins}</span>${cfg.arena ? `<span class="pill">Vitórias seguidas: ${cfg.streak}</span>` : ''}</div>
        <div class="card" style="text-align:left"><div style="display:flex;justify-content:space-between;font-weight:900"><span>Nível <span id="vlv">${startLv}</span></span><span class="muted" id="vxp">${startXp}/${D.XP_NEXT(startLv)} XP</span></div>
        <div class="bar xp thick" style="margin-top:6px"><i id="vbar" style="width:${startXp / D.XP_NEXT(startLv) * 100}%"></i></div></div>
        <div id="lvup"></div>
        <button class="btn big" id="ok">Continuar</button></div>`;
      app.firstElementChild.appendChild(ov);
      setTimeout(() => {
        $('#vbar', ov).style.width = up ? '100%' : `${P.xp / D.XP_NEXT(P.lv) * 100}%`;
        if (up) setTimeout(() => {
          $('#vlv', ov).textContent = P.lv;
          const b = $('#vbar', ov); b.style.transition = 'none'; b.style.width = '0%'; void b.offsetWidth; b.style.transition = ''; b.style.width = `${P.xp / D.XP_NEXT(P.lv) * 100}%`;
          $('#vxp', ov).textContent = `${P.xp}/${D.XP_NEXT(P.lv)} XP`;
          $('#lvup', ov).innerHTML = `<div class="h2" style="animation:bigpop .6s">Subiu para o nível ${P.lv}!</div><div class="muted">Vida e mana máximas aumentaram. Você ganhou <b style="color:var(--gold)">${(P.lv - startLv) * 3} pontos</b> de atributo — use em Atributos.</div>`;
        }, 650);
        else $('#vxp', ov).textContent = `${P.xp}/${D.XP_NEXT(P.lv)} XP`;
      }, 200);
      $('#ok', ov).onclick = () => { ov.remove(); res(); };
    });
    for (const id of learned) await learnOverlay(id);
    return { xp, coins };
  }
  function defeat(E, cfg) {
    SFX.lose();
    const coins = Math.floor(E.coins / 2);
    P.coins += coins; save();
    return new Promise(res => {
      const ov = document.createElement('div');
      ov.className = 'overlay';
      ov.innerHTML = `<div class="ov-box"><div class="ov-title lose">Derrota…</div>
        <p class="muted">Você não perdeu nível nem magia. Ganhou <b style="color:var(--gold)">${coins} moedas</b> pela luta.</p>
        <p class="muted">Dica: observe o aviso do inimigo. Quando ele preparar um ataque forte, use <b>ESQUIVA</b> ou <b>BLOQUEIO</b>. Use magias <b>super eficazes</b>!</p>
        ${cfg.arena ? '' : '<button class="btn big" id="retry">Tentar de novo</button>'}
        <button class="btn ghost" id="town">Voltar para a cidade</button></div>`;
      app.firstElementChild.appendChild(ov);
      if ($('#retry', ov)) $('#retry', ov).onclick = () => { ov.remove(); res('retry'); };
      $('#town', ov).onclick = () => { ov.remove(); res('lose'); };
    });
  }

  // =========================================================
  //   APRENDER MAGIA (comemoração)
  // =========================================================
  function demoStage(sp, loop = true) {
    const region = { fogo: 'vulcao', gelo: 'gelo', raio: 'raio', vento: 'floresta', terra: 'deserto', agua: 'mar', luz: 'templo', sombra: 'castelo', apoio: 'templo' }[sp.el] || 'arena';
    const dummyEl = sp.el === 'apoio' ? 'sombra' : (Object.keys(ELEMENTS).find(k => D.eff(sp.el, k) > 1) || 'sombra');
    const wrap = document.createElement('div');
    wrap.className = 'demo';
    wrap.innerHTML = `<div class="bg-layer">${ART.background(region)}</div>
      <div class="actor hero"><div class="spr">${ART.character(heroLook(P, { expression: 'determined' }))}</div></div>
      <div class="actor enemy"><div class="spr">${ART.monster('slime', dummyEl)}</div></div>
      <canvas class="fx-canvas"></canvas>`;
    let alive = true, fx = null;
    const start = async () => {
      fx = new FX($('.fx-canvas', wrap)); FXS.push(fx);
      const heroEl = $('.actor.hero', wrap), enEl = $('.actor.enemy', wrap);
      fx.onShake = (i, d) => { wrap.style.setProperty('--si', i); wrap.style.setProperty('--sd', d + 'ms'); wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); wrap.classList.add('stage'); };
      while (alive && document.body.contains(wrap)) {
        const s = wrap.getBoundingClientRect(), h = heroEl.getBoundingClientRect(), e = enEl.getBoundingClientRect();
        const hand = { x: h.left - s.left + h.width * .75, y: h.top - s.top + h.height * .19 };
        const hc = { x: h.left - s.left + h.width / 2, y: h.top - s.top + h.height * .45 };
        const ec = { x: e.left - s.left + e.width / 2, y: e.top - s.top + e.height * .55 };
        heroEl.classList.remove('cast'); void heroEl.offsetWidth; heroEl.classList.add('cast');
        try {
          if (sp.power) await FXLIB[sp.fx](fx, hand, ec, sp.scale, () => { enEl.classList.remove('hit'); void enEl.offsetWidth; enEl.classList.add('hit'); });
          else await FXLIB[sp.fx](fx, hc, ec, sp.scale, () => { }, sp.color || elColor(sp.el === 'apoio' ? P.element : sp.el));
        } catch (err) { console.error(err); }
        if (!loop) break;
        await new Promise(r => setTimeout(r, 900));
      }
    };
    return { el: wrap, start: () => requestAnimationFrame(start), stop: () => { alive = false; if (fx) fx.destroy(); } };
  }
  function learnOverlay(id) {
    const sp = SPELLS[id];
    return new Promise(res => {
      const host = app.firstElementChild;
      const ov = document.createElement('div');
      ov.className = 'learn';
      ov.style.setProperty('--c', elColor(sp.el === 'apoio' ? P.element : sp.el));
      ov.innerHTML = `<div class="kicker">✦ APRENDER MAGIA ✦</div><div class="sname">${esc(sp.name)}</div><div id="dm"></div>
        <div class="stats-row"><div class="stat-b"><span>Elemento</span>${elName(sp.el)}</div><div class="stat-b"><span>${sp.power ? 'Dano' : 'Efeito'}</span>${sp.power ? sp.power : sp.heal ? `Cura ${Math.round(sp.heal * 100)}%` : sp.mana ? 'Mana' : 'Defesa'}</div><div class="stat-b"><span>Custo</span>${sp.cost} mana</div><div class="stat-b"><span>Tipo</span>${sp.tier}</div></div>
        <p>${esc(sp.desc)}</p>
        <div class="btns"><button class="btn green" id="eq">Usar na próxima luta</button><button class="btn big" id="ok">Aprendi!</button></div>`;
      host.appendChild(ov);
      SFX.learn();
      const demo = demoStage(sp);
      $('#dm', ov).replaceWith(demo.el);
      demo.start();
      const close = () => { demo.stop(); ov.remove(); save(); res(); };
      $('#ok', ov).onclick = close;
      $('#eq', ov).onclick = () => {
        if (!P.equipped.includes(id)) {
          if (P.equipped.length < 4) P.equipped.push(id);
          else { // troca a mais fraca
            let wi = 0, wv = Infinity;
            P.equipped.forEach((e, i) => { const v = SPELLS[e].power || 5; if (v < wv) { wv = v; wi = i; } });
            P.equipped[wi] = id;
          }
        }
        toast(`<b>${esc(sp.name)}</b> equipada!`);
        close();
      };
    });
  }

  // =========================================================
  //   MINHAS MAGIAS
  // =========================================================
  function unlockText(sp) {
    const u = sp.unlock;
    if (u[0] === 'nivel') return `Chegue ao nível ${u[1]}`;
    if (u[0] === 'cap') return `Complete o Cap. ${u[1]}`;
    if (u[0] === 'loja') return 'Treine na Loja';
    return '';
  }
  function spellsScreen() {
    const root = show(`${bgHTML('templo')}
      <div class="topbar"><div class="title"><div class="h2">Minhas Magias</div></div>${coinsHTML()}</div>
      <div class="page"><div class="page-body" id="pb"></div></div>`);
    root.appendChild(backBtn(townScreen));
    mountAmbient(root, 'templo');
    const render = () => {
      const card = (sp) => {
        const has = P.learned.includes(sp.id), eq = P.equipped.includes(sp.id);
        const c = elColor(sp.el === 'apoio' ? P.element : sp.el);
        if (!has) return `<div class="sc lock" style="--c:${c}"><span class="lock-ico">🔒</span><div><div class="n">${esc(sp.name)}</div><div class="lockt">${unlockText(sp)}</div><div class="d">${sp.tier}${sp.power ? ` · Dano ${sp.power}` : ''} · ${sp.cost} mana</div></div></div>`;
        return `<button class="sc ${eq ? 'eq' : ''}" data-id="${sp.id}" style="--c:${c}">${ART.icon(sp.el, 34)}<div><div class="n">${esc(sp.name)}</div><div class="d">${sp.power ? `Dano ${sp.power}` : sp.heal ? `Cura ${Math.round(sp.heal * 100)}%` : sp.mana ? 'Recupera mana' : 'Defesa'} · ${sp.cost} mana · ${sp.tier}</div></div><span class="tg">${eq ? 'Equipada' : 'Toque'}</span></button>`;
      };
      const main = Object.values(SPELLS).filter(s => s.el === P.element);
      const other = P.learned.map(id => SPELLS[id]).filter(s => s.el !== P.element && s.el !== 'apoio');
      const sup = D.SUPPORT;
      $('#pb').innerHTML = `
        <div class="sec-t">Na luta (até 4)</div>
        <div class="equip-slots">${[0, 1, 2, 3].map(i => { const sp = SPELLS[P.equipped[i]]; return sp ? `<button class="eslot" data-un="${sp.id}" style="--c:${elColor(sp.el === 'apoio' ? P.element : sp.el)}">${ART.icon(sp.el, 24)}${esc(sp.name)}<span class="muted" style="font-size:11px">toque para tirar</span></button>` : `<div class="eslot empty">Espaço vazio</div>`; }).join('')}</div>
        <div class="sec-t">Magia principal: ${elName(P.element)}</div>
        <div class="spell-list">${main.map(card).join('')}</div>
        ${other.length ? `<div class="sec-t">Outros elementos</div><div class="spell-list">${other.map(card).join('')}</div>` : ''}
        <div class="sec-t">Magias de apoio</div>
        <div class="spell-list">${sup.map(card).join('')}</div>
        <p class="muted" style="margin-top:16px">Magias novas chegam subindo de nível, avançando na história, com mestres, vencendo chefes e treinando na Loja. Magia aprendida nunca se perde.</p>`;
      $$('[data-un]').forEach(b => b.onclick = () => { P.equipped = P.equipped.filter(x => x !== b.dataset.un); save(); render(); });
      $$('.sc[data-id]').forEach(b => b.onclick = () => spellDetail(b.dataset.id, render));
    };
    render();
  }
  function spellDetail(id, after) {
    const sp = SPELLS[id];
    const eq = P.equipped.includes(id);
    const host = app.firstElementChild;
    const ov = document.createElement('div');
    ov.className = 'learn';
    ov.style.setProperty('--c', elColor(sp.el === 'apoio' ? P.element : sp.el));
    ov.innerHTML = `<div class="kicker">${elName(sp.el).toUpperCase()} · ${sp.tier.toUpperCase()}</div><div class="sname">${esc(sp.name)}</div><div id="dm"></div>
      <div class="stats-row"><div class="stat-b"><span>${sp.power ? 'Dano' : 'Efeito'}</span>${sp.power || (sp.heal ? `Cura ${Math.round(sp.heal * 100)}%` : sp.mana ? 'Mana' : 'Defesa')}</div><div class="stat-b"><span>Custo</span>${sp.cost} mana</div>${sp.status ? `<div class="stat-b"><span>Status</span>${STATUS[sp.status.id].name} ${Math.round(sp.status.chance * 100)}%</div>` : ''}</div>
      <p>${esc(sp.desc)}</p>
      <div class="btns"><button class="btn ghost" id="cl">Fechar</button><button class="btn ${eq ? 'red' : 'green'}" id="eq">${eq ? 'Tirar da luta' : P.equipped.length >= 4 ? 'Equipar (troca a 1ª)' : 'Equipar'}</button></div>`;
    host.appendChild(ov);
    const demo = demoStage(sp);
    $('#dm', ov).replaceWith(demo.el);
    demo.start();
    const close = () => { demo.stop(); ov.remove(); after && after(); };
    $('#cl', ov).onclick = close;
    $('#eq', ov).onclick = () => {
      if (eq) P.equipped = P.equipped.filter(x => x !== id);
      else { if (P.equipped.length >= 4) P.equipped.shift(); P.equipped.push(id); }
      save(); close();
    };
  }

  // =========================================================
  //   GUARDA-ROUPA
  // =========================================================
  function wardrobeScreen() {
    let tab = 'outfit';
    const tryOn = { outfit: P.wardrobe.outfit, hat: P.wardrobe.hat, staff: P.wardrobe.staff };
    const root = show(`${bgHTML('cidade')}
      <div class="topbar"><div class="title"><div class="h2">Guarda-roupa</div></div><span id="cw">${coinsHTML()}</span></div>
      <div class="wardrobe">
        <div class="wd-prev"><div class="stagechar" id="wp"></div></div>
        <div class="wd-side">
          <div class="tabs"><button class="tab" data-t="outfit">Roupas</button><button class="tab" data-t="hat">Chapéus</button><button class="tab" data-t="staff">Cajados</button></div>
          <div class="wd-list" id="wl"></div>
          <div class="muted" style="font-size:13px">Toque numa peça para provar. O visual aparece de verdade na luta.</div>
        </div>
      </div>`);
    root.appendChild(backBtn(townScreen));
    mountAmbient(root, 'cidade');
    const render = () => {
      $('#wp').innerHTML = ART.character(heroLook(P, Object.assign({ expression: 'smile' }, tryOn, { staffColor: { cristal: '#cfd8ea', lua: '#6b4a2a', lamina: '#2a2a3a', estelar: '#f3d27a' }[tryOn.staff] })));
      $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.t === tab));
      $('#cw').innerHTML = coinsHTML();
      $('#wl').innerHTML = WARDROBE[tab].map(it => {
        const owned = P.wardrobe.owned[tab].includes(it.id), on = P.wardrobe[tab] === it.id, trying = tryOn[tab] === it.id && !on;
        const pic = tab === 'staff' ? ART.icon(P.element, 36) : tab === 'hat' ? MENU_ICONS.roupa : `<svg viewBox="0 0 40 40"><path d="M10 6q10 4 20 0l6 8-6 4v18H10V18l-6-4z" fill="${(ART.OUTFITS[it.id] || ART.ELEMENT_PALETTE[P.element]).main}" stroke="#1b1230" stroke-width="2" stroke-linejoin="round"/><path d="M14 8l6 10 6-10" stroke="${(ART.OUTFITS[it.id] || ART.ELEMENT_PALETTE[P.element]).trim}" stroke-width="2.5" fill="none"/></svg>`;
        return `<div class="item ${on ? 'on' : trying ? 'try' : ''}" data-id="${it.id}"><div class="top"><div class="pic">${pic}</div><div><div class="n">${esc(it.name)}</div><div class="d">${esc(it.desc)}</div></div></div>
          ${on ? '<div class="own">✦ Equipado</div>' : owned ? `<button class="btn small green" data-eq="${it.id}">Equipar</button>` : `<button class="btn small" data-buy="${it.id}"><i class="coin"></i> ${fmt(it.price)}</button>`}
          ${!on ? `<button class="btn small ghost" data-try="${it.id}">Provar</button>` : ''}</div>`;
      }).join('');
      $$('[data-try]').forEach(b => b.onclick = () => { tryOn[tab] = b.dataset.try; render(); });
      $$('.item').forEach(b => b.onclick = (e) => { if (e.target.closest('button')) return; tryOn[tab] = b.dataset.id; render(); });
      $$('[data-eq]').forEach(b => b.onclick = () => { P.wardrobe[tab] = b.dataset.eq; tryOn[tab] = b.dataset.eq; save(); render(); toast('Equipado!'); });
      $$('[data-buy]').forEach(b => b.onclick = async () => {
        const it = WARDROBE[tab].find(x => x.id === b.dataset.buy);
        if (P.coins < it.price) { toast(`Faltam <b>${fmt(it.price - P.coins)}</b> moedas. Lute na Arena para ganhar mais!`); return; }
        tryOn[tab] = it.id; render();
        if (await confirmBox(`Comprar <b>${esc(it.name)}</b> por <b style="color:var(--gold)">${fmt(it.price)}</b> moedas?<br><span class="muted">${esc(it.desc)}</span>`, 'Comprar', 'Cancelar')) {
          P.coins -= it.price; P.wardrobe.owned[tab].push(it.id); P.wardrobe[tab] = it.id; save(); render(); toast(`<b>${esc(it.name)}</b> comprado e equipado!`);
        }
      });
    };
    $$('.tab').forEach(t => t.onclick = () => { tab = t.dataset.t; render(); });
    render();
  }

  // =========================================================
  //   LOJA
  // =========================================================
  function shopScreen() {
    const root = show(`${bgHTML('cidade')}
      <div class="topbar"><div class="title"><div class="h2">Loja</div></div><span id="cw">${coinsHTML()}</span></div>
      <div class="page"><div class="page-body" id="pb"></div></div>`);
    root.appendChild(backBtn(townScreen));
    mountAmbient(root, 'cidade');
    const render = () => {
      $('#cw').innerHTML = coinsHTML();
      const trains = D.SUPPORT.filter(s => s.unlock[0] === 'loja');
      $('#pb').innerHTML = `<div class="sec-t">Poções</div><div class="shop-grid">${Object.keys(POTIONS).map(k => {
        const pt = POTIONS[k], pr = price(pt.base, pt.inc);
        return `<div class="item"><div class="top"><div class="pic">${potionSVG(pt.color)}</div><div><div class="n">${pt.name}</div><div class="d">${pt.desc}</div><div class="own">Na mochila: ${P.potions[k]}</div></div></div>
          <div style="display:flex;gap:8px"><button class="btn small" style="flex:1" data-p="${k}" data-q="1"><i class="coin"></i> ${pr}</button><button class="btn small purple" style="flex:1" data-p="${k}" data-q="5">5× · ${pr * 5}</button></div></div>`;
      }).join('')}</div>
      <div class="sec-t">Treinos de magia de apoio</div><div class="shop-grid">${trains.map(sp => {
        const has = P.learned.includes(sp.id);
        return `<div class="item"><div class="top"><div class="pic">${ART.icon(P.element, 36)}</div><div><div class="n">${esc(sp.name)}</div><div class="d">${esc(sp.desc)} · ${sp.cost} mana</div></div></div>
          ${has ? '<div class="own">✦ Já aprendida</div>' : `<button class="btn small blue" data-t="${sp.id}"><i class="coin"></i> ${fmt(sp.unlock[1])} · Treinar</button>`}</div>`;
      }).join('')}</div>
      <p class="muted" style="margin-top:14px">Os preços sobem conforme você avança na história. Ganhe moedas vencendo lutas e na Arena.</p>`;
      $$('[data-p]').forEach(b => b.onclick = async () => {
        const k = b.dataset.p, q = +b.dataset.q, pr = price(POTIONS[k].base, POTIONS[k].inc) * q;
        if (P.coins < pr) { toast('Moedas insuficientes.'); return; }
        if (await confirmBox(`Comprar ${q}× <b>${POTIONS[k].name}</b> por <b style="color:var(--gold)">${pr}</b> moedas?`, 'Comprar', 'Cancelar')) {
          P.coins -= pr; P.potions[k] += q; save(); render(); toast(`+${q} ${POTIONS[k].name}`);
        }
      });
      $$('[data-t]').forEach(b => b.onclick = async () => {
        const sp = SPELLS[b.dataset.t], pr = sp.unlock[1];
        if (P.coins < pr) { toast(`Faltam <b>${fmt(pr - P.coins)}</b> moedas.`); return; }
        if (await confirmBox(`Treinar <b>${esc(sp.name)}</b> por <b style="color:var(--gold)">${fmt(pr)}</b> moedas?`, 'Treinar', 'Cancelar')) {
          P.coins -= pr; learnSilently(P, sp.id); save(); await learnOverlay(sp.id); render();
        }
      });
    };
    render();
  }

  // =========================================================
  //   ATRIBUTOS
  // =========================================================
  function statsScreen() {
    const root = show(`${bgHTML('templo')}
      <div class="topbar"><div class="title"><div class="h2">Atributos</div></div></div>
      <div class="page"><div class="page-body" id="pb" style="max-width:640px"></div></div>`);
    root.appendChild(backBtn(townScreen));
    mountAmbient(root, 'templo');
    const ATTR = [['poder', 'Poder', 'Mais dano nas magias'], ['vida', 'Vida', '+10 vida máxima'], ['mana', 'Mana', '+5 mana máxima'], ['defesa', 'Defesa', 'Recebe menos dano'], ['velocidade', 'Velocidade', 'Esquiva e contra-ataque']];
    const render = () => {
      const d = derived(P);
      $('#pb').innerHTML = `<div class="card" style="text-align:center;margin-bottom:12px"><div class="muted">Pontos para gastar</div><div class="h1" style="font-size:52px">${P.points}</div><div class="muted" style="font-size:13px">Cada nível dá 3 pontos.</div></div>
        <div style="display:flex;flex-direction:column;gap:10px">${ATTR.map(([k, n, s]) => `<div class="attr"><div class="n">${n}<small>${s}</small></div><div class="v">${P.stats[k]}</div><button class="plus" data-k="${k}" ${P.points ? '' : 'disabled'} aria-label="Aumentar ${n}">+</button></div>`).join('')}</div>
        <div class="sec-t">Seu mago agora</div>
        <div class="stats-row" style="justify-content:flex-start"><div class="stat-b"><span>Vida</span>${d.maxHp}</div><div class="stat-b"><span>Mana</span>${d.maxMp}</div><div class="stat-b"><span>Dano</span>×${(d.power * (1 + .085 * (P.lv - 1))).toFixed(2)}</div><div class="stat-b"><span>Defesa</span>${Math.round(d.def * 100)}%</div><div class="stat-b"><span>Crítico</span>${Math.round(d.crit * 100)}%</div><div class="stat-b"><span>Mana/turno</span>+${d.regen}</div></div>`;
      $$('.plus').forEach(b => b.onclick = () => { if (!P.points) return; P.stats[b.dataset.k]++; P.points--; save(); render(); });
    };
    render();
  }

  // =========================================================
  //   CAPÍTULOS
  // =========================================================
  function chaptersScreen() {
    const root = show(`${bgHTML('vila')}
      <div class="topbar"><div class="title"><div class="h2">Capítulos</div></div></div>
      <div class="page"><div class="page-body"><div class="chap-list" id="cl"></div><p class="muted">Capítulos completos podem ser jogados de novo para ganhar XP e moedas.</p></div></div>`);
    root.appendChild(backBtn(townScreen));
    const cur = P.progress.chapter;
    $('#cl').innerHTML = S.CHAPTERS.map(C => {
      const done = P.progress.done.includes(C.n), lock = C.n > cur;
      return `<button class="chap ${lock ? 'lock' : ''} ${C.n === cur ? 'cur' : ''}" data-n="${C.n}"><div class="bgm">${ART.background(C.region)}</div><div class="cn">CAPÍTULO ${C.n}${done ? ' · ✓ COMPLETO' : C.n === cur ? ' · ATUAL' : lock ? ' · 🔒' : ''}</div><div class="ct">${C.title}</div><div class="cs">${ART.REGIONS[C.region].name}</div></button>`;
    }).join('');
    $$('.chap').forEach(b => b.onclick = async () => {
      const n = +b.dataset.n;
      if (n > cur) return toast('Complete os capítulos anteriores primeiro.');
      if (n === cur) return playChapter(n);
      if (await confirmBox(`Jogar de novo o Capítulo ${n}: <b>${S.CHAPTERS[n - 1].title}</b>?<br><span class="muted">Escolhas e recompensas da história não mudam.</span>`, 'Jogar', 'Cancelar')) playChapter(n, true);
    });
  }

  // =========================================================
  //   ARENA INFINITA
  // =========================================================
  function arenaScreen() {
    const root = show(`${bgHTML('arena')}
      <div class="topbar"><div class="title"><div class="h2">Arena das Estrelas</div></div>${coinsHTML()}</div>
      <div class="town">
        <div class="town-hero"><div class="stagechar">${ART.character(heroLook(P))}</div></div>
        <div class="town-side" style="justify-content:center">
          <div class="card goal"><div class="kick">LUTAS SEM FIM</div><div class="gt">Quantas você aguenta?</div>
            <p>Inimigos cada vez mais fortes. Entre as lutas você recupera 30% da vida e da mana. Ganhe XP e moedas para ficar mais forte entre os capítulos.</p>
            <div class="rew" style="justify-content:flex-start;margin-bottom:10px"><span class="pill">Recorde: ${P.arenaBest} vitórias seguidas</span></div>
            <button class="btn big wide" id="go">Entrar na Arena ⚔</button></div>
        </div>
      </div>`);
    root.appendChild(backBtn(townScreen));
    mountAmbient(root, 'arena');
    $('#go').onclick = () => arenaRun();
  }
  async function arenaRun() {
    const cfg = { arena: true, streak: 0, region: 'arena' };
    let keep = null;
    const master = P.progress.done.includes(12);
    for (;;) {
      const pool = D.ARENA_POOL.filter(id => !ENEMIES[id].elite || master || cfg.streak >= 6);
      const id = pool[(Math.random() * pool.length) | 0];
      const tier = Math.max(1, (P.lv - 1) / 1.6 + 1 + cfg.streak * .22);
      const regions = ['arena', 'vulcao', 'gelo', 'raio', 'deserto', 'mar', 'floresta', 'castelo'];
      const r = await battle(Object.assign(cfg, { enemy: id, tier, keep, region: regions[cfg.streak % regions.length] }));
      if (r.result !== 'win') { save(); return arenaScreen(); }
      const d = derived(P);
      keep = { hp: Math.min(d.maxHp, r.hero.hp + d.maxHp * .3), mp: Math.min(d.maxMp, r.hero.mp + d.maxMp * .3) };
      const go = await modal(`<div class="h2">Vitória nº ${cfg.streak}!</div><div class="muted">Recorde: ${P.arenaBest}</div><div>Vida: ${Math.round(keep.hp)}/${d.maxHp} · Mana: ${Math.round(keep.mp)}/${d.maxMp}</div>`, [{ label: 'Sair', cls: 'ghost', value: false }, { label: 'Próxima luta ⚔', value: true }]);
      if (!go) { save(); return arenaScreen(); }
    }
  }

  // =========================================================
  //   INÍCIO
  // =========================================================
  document.addEventListener('pointerdown', (e) => { if (e.target.closest('.btn,.act,.mbtn,.choice,.chip,.sw,.el-btn,.tab,.sp,.pot,.plus,.slot')) SFX.click(); }, true);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const b = $('.back-btn'); if (b && !$('.overlay') && !$('.learn')) b.click(); } });
  try {
    const last = DB.chars.find(c => c.id === DB.last);
    titleScreen();
    if (!last && !DB.chars.length) { /* primeira vez */ }
  } catch (e) {
    app.innerHTML = `<div class="boot"><div class="boot-title">A Última Coroa</div><div class="boot-sub">Erro ao iniciar: ${esc(e.message)}</div></div>`;
  }
  // ganchos para testes
  window.__GAME = { get P() { return P; }, DB: () => DB, battle, townScreen, playChapter, learnOverlay, spellsScreen, wardrobeScreen, shopScreen, arenaScreen, statsScreen, chaptersScreen, newChar, save, setP: (c) => { P = c; } };
})();
