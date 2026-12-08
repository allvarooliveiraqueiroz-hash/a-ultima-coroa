// Lâminas do Firmamento — painel de Configurações e navegação das janelas com controle
'use strict';

Object.assign(UI, {
  capturing: null,
  // ---------- navegação com controle ----------
  focusables() { return [...this.el.querySelectorAll('button:not([disabled]), input, .dialog')].filter((b) => b.offsetParent !== null); },
  focusMove(dir) {
    const list = this.focusables(); if (!list.length) return;
    let i = list.indexOf(document.activeElement);
    i = i < 0 ? (dir > 0 ? 0 : list.length - 1) : clamp(i + dir, 0, list.length - 1);
    const b = list[i]; try { b.focus({ preventScroll: false }); b.scrollIntoView({ block: 'nearest' }); } catch (e) { b.focus(); }
    if (b.type === 'range') this.rangeEl = b;
  },
  padConfirm() {
    const a = document.activeElement;
    if (this.el.classList.contains('dlgmode') && this.dlgNext) { this.dlgNext(); return; }
    if (a && this.el.contains(a) && a.tagName === 'BUTTON') { a.click(); return; }
    if (a && a.type === 'range') { const max = +a.max, step = +a.step || 1; a.value = +a.value + step > max ? a.min : +a.value + step; a.dispatchEvent(new Event('input', { bubbles: true })); return; }
    this.focusMove(1);
  },

  // ---------- Configurações ----------
  settings(back, tab) {
    tab = tab || (Touch.want() ? 'toque' : 'controles');
    const tabs = [['controles', 'Teclado'], ['camera', 'Câmera'], ['toque', 'Celular'], ['controle', 'Controle'], ['guia', 'Guia'], ['graficos', 'Gráficos'], ['som', 'Som']];
    const tog = (k, label, desc) => `<div class="opt"><div><b>${label}</b>${desc ? `<small>${desc}</small>` : ''}</div><button class="tgl ${CFG[k] ? 'on' : ''}" data-act="tog" data-k="${k}" aria-pressed="${!!CFG[k]}">${CFG[k] ? 'Ligado' : 'Desligado'}</button></div>`;
    const rng = (k, label, min, max, step, fmtv) => `<div class="opt"><div><b>${label}</b><small id="v_${k}">${fmtv(CFG[k])}</small></div><input type="range" id="r_${k}" min="${min}" max="${max}" step="${step}" value="${CFG[k]}" aria-label="${label}"></div>`;
    const pick = (k, label, opts, desc) => `<div class="opt"><div><b>${label}</b>${desc ? `<small>${desc}</small>` : ''}</div><div class="chips">${opts.map(([v, n]) => `<button class="${CFG[k] === v ? 'on' : ''}" data-act="pick" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div></div>`;
    const pct = (v) => Math.round(v * 100) + '%', x = (v) => (+v).toFixed(2) + '×';
    const H = {
      tab: (d) => { tab = d.v; this.capturing = null; this.refresh(); },
      tog: (d) => { CFG[d.k] = !CFG[d.k]; saveCfg(); this.refresh(); },
      pick: (d) => { CFG[d.k] = d.v; saveCfg(); this.refresh(); },
      bind: (d) => { this.capturing = d.v; this.refresh(); },
      unbindCancel: () => { this.capturing = null; this.refresh(); },
      resetKeys: () => { CFG.keys = Object.assign({}, CFG_DEFAULT.keys); saveCfg(); this.refresh(); },
      resetAll: () => { const keep = CFG; CFG = JSON.parse(JSON.stringify(CFG_DEFAULT)); void keep; saveCfg(); this.refresh(); },
      testRumble: () => rumble(0.8, 300),
      fs: () => Touch.fullscreen(),
      close: () => { this.capturing = null; back(); },
    };
    const rangeKeys = { sens: 1, camDist: 1, touchSize: 1, touchAlpha: 1, padDead: 1, padSens: 1, vol: 1 };
    for (const k in rangeKeys) H['input:r_' + k] = (v) => { CFG[k] = +v; saveCfg(); const lbl = document.getElementById('v_' + k); if (lbl) lbl.textContent = { sens: x, camDist: (n) => (+n).toFixed(1), touchSize: pct, touchAlpha: pct, padDead: pct, padSens: x, vol: pct }[k](CFG[k]); };
    this.open(() => {
      let body = '';
      if (tab === 'controles') {
        const used = {}; for (const [id] of ACTIONS) { const k = CFG.keys[id]; (used[k] = used[k] || []).push(id); }
        body = `<p class="note">Clique em uma ação e aperte a nova tecla. Se a tecla já estiver em uso, as duas trocam de lugar. Esc cancela. Mouse: clique esquerdo golpeia, direito apara (fixos).</p>
          <div class="binds">${ACTIONS.map(([id, name]) => `<div class="bind ${this.capturing === id ? 'cap' : ''}"><span>${name}</span><button data-act="bind" data-v="${id}">${this.capturing === id ? 'Aperte uma tecla…' : `<kbd>${esc(Input.keyLabel(id))}</kbd>`}</button></div>`).join('')}</div>
          <div class="btns left"><button data-act="resetKeys">Restaurar teclas padrão</button></div>`;
      }
      if (tab === 'camera') body = rng('sens', 'Sensibilidade (mouse e toque)', 0.3, 2.5, 0.05, x) + tog('invertX', 'Inverter giro horizontal') + rng('camDist', 'Distância da câmera', 3, 10, 0.5, (n) => (+n).toFixed(1)) + tog('autoLock', 'Câmera segue o alvo travado', 'Com a mira travada (T), a câmera gira sozinha para o inimigo.') + tog('edgePan', 'Girar ao levar o mouse à borda', 'Só quando o mouse não está preso na tela.') + tog('hints', 'Mostrar dicas na tela');
      if (tab === 'toque') body = `<p class="note">No celular aparecem um joystick (lado esquerdo) e botões (lado direito). Arraste no lado direito da tela para girar a câmera, e para cima ou para baixo para aproximar e afastar. Um toque rápido no lado direito dá um golpe livre. Segure o botão de um golpe para carregar a postura.</p>`
        + pick('touch', 'Controles de toque', [['auto', 'Automático'], ['on', 'Sempre'], ['off', 'Nunca']], IS_COARSE ? 'Este aparelho tem tela de toque.' : 'Este aparelho parece usar mouse.')
        + rng('touchSize', 'Tamanho dos botões', 0.7, 1.5, 0.05, pct) + rng('touchAlpha', 'Opacidade dos botões', 0.3, 1, 0.05, pct) + tog('vibrate', 'Vibrar ao receber dano')
        + `<div class="btns left"><button data-act="fs">Tela cheia</button></div>`;
      if (tab === 'controle') {
        const rows = [['Analógico esquerdo', 'Mover'], ['Analógico direito', 'Girar câmera / aproximar'], ['A', 'Golpe livre'], ['B', 'Rolar'], ['X', 'Aparar'], ['Y', 'Interagir'], ['RT (segurar)', 'Golpe de espada selecionado'], ['← / →', 'Escolher golpe de espada'], ['LB', 'Travar mira'], ['RB', 'Switch'], ['LT', 'Poção'], ['L3', 'Cristal de Cura'], ['R3', 'Faca'], ['↑', 'Cristal de Teleporte'], ['↓', 'Ver controles'], ['Select', 'Modo foto'], ['Start', 'Menu'], ['Nas janelas', 'Direcional move, A confirma, B volta']];
        body = `<p class="${Pad.connected ? 'note' : 'warn'}">${Pad.connected ? 'Conectado: ' + esc(Pad.name) : 'Nenhum controle detectado. Conecte um controle (Xbox, PlayStation ou similar) e aperte qualquer botão.'}</p>
          <table class="keys">${rows.map(([k, v]) => `<tr><td><kbd>${k}</kbd></td><td>${v}</td></tr>`).join('')}</table>`
          + rng('padDead', 'Zona morta dos analógicos', 0.05, 0.45, 0.01, pct) + rng('padSens', 'Sensibilidade da câmera', 0.3, 2.5, 0.05, x) + tog('rumble', 'Vibração do controle')
          + `<div class="btns left"><button data-act="testRumble">Testar vibração</button></div>`;
      }
      if (tab === 'guia') body = `<p class="note">A Nyra é uma guia que anda com você, ajuda nas lutas, faz curativos quando sua vida está baixa e dá dicas. A seta e a trilha douradas mostram o próximo objetivo.</p>` + tog('guide', 'Guia acompanhante (Nyra)') + pick('guideTips', 'Dicas da guia', [['normal', 'Todas'], ['poucas', 'Só as importantes'], ['off', 'Nenhuma']]) + tog('guideArrow', 'Seta e trilha do objetivo');
      if (tab === 'graficos') body = pick('quality', 'Qualidade gráfica', [['baixa', 'Baixa'], ['media', 'Média'], ['alta', 'Alta']], 'Baixa: sem sombras e resolução menor (melhor para celular). Média: sombras simples. Alta: sombras suaves e mais nitidez.');
      if (tab === 'som') body = rng('vol', 'Volume', 0, 1, 0.05, pct) + tog('muted', 'Silenciar');
      return `<div class="panel menu settings"><div class="tabs">${tabs.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-act="tab" data-v="${k}">${n}</button>`).join('')}<button class="x" data-act="close" aria-label="Fechar">×</button></div>
        <h2>Configurações</h2><div class="scrollbox">${body}</div>
        <div class="btns"><button data-act="close" class="primary">Pronto</button><button class="ghost" data-act="resetAll">Restaurar tudo</button></div></div>`;
    }, H, this.el.classList.contains('full') ? 'full dim' : '');
  },
});

// captura de tecla para remapear
window.addEventListener('keydown', (e) => {
  if (!UI.capturing) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const k = e.key.toLowerCase(), a = UI.capturing;
  if (k !== 'escape') {
    const old = CFG.keys[a];
    for (const [id] of ACTIONS) if (id !== a && CFG.keys[id] === k) CFG.keys[id] = old;
    CFG.keys[a] = k; saveCfg();
  }
  UI.capturing = null; UI.refresh();
}, true);
