// Lâminas do Firmamento — ações configuráveis, configurações salvas, controle (gamepad) e controles de toque
'use strict';

// [id, nome, tecla padrão]
const ACTIONS = [
  ['up', 'Andar para frente', 'w'], ['down', 'Andar para trás', 's'], ['left', 'Andar para a esquerda', 'a'], ['right', 'Andar para a direita', 'd'],
  ['attack', 'Golpe livre', 'j'], ['parry', 'Aparar', 'k'], ['roll', 'Rolar', ' '], ['lock', 'Travar mira', 't'], ['interact', 'Interagir', 'e'],
  ['switch', 'Switch', 'q'], ['knife', 'Faca de arremesso', 'g'], ['potion', 'Poção', 'z'], ['crystal', 'Cristal de Cura', 'x'], ['teleport', 'Cristal de Teleporte', 'c'],
  ['camL', 'Girar câmera para a esquerda', 'arrowleft'], ['camR', 'Girar câmera para a direita', 'arrowright'],
  ['menu', 'Menu', 'tab'], ['photo', 'Modo foto', 'f'], ['help', 'Ver controles', 'h'],
  ...Array.from({ length: 9 }, (_, i) => ['art' + (i + 1), 'Golpe de espada ' + (i + 1), String(i + 1)]),
];
const ACTION_NAME = Object.fromEntries(ACTIONS.map(([id, n]) => [id, n]));
// teclas fixas extras (não mudam com a configuração)
const EXTRA_KEYS = { up: ['arrowup'], down: ['arrowdown'], attack: ['mouse0'], parry: ['mouse2'], interact: ['enter'], menu: ['i', 'escape'] };

const CFG_KEY = 'ultimaCoroa_cfg_v1';
const IS_COARSE = (() => { try { return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window; } catch (e) { return false; } })();
const CFG_DEFAULT = {
  keys: Object.fromEntries(ACTIONS.map(([id, , k]) => [id, k])),
  sens: 1, invertX: false, camDist: 6, autoLock: true, edgePan: true,
  touch: 'auto', touchSize: 1, touchAlpha: 0.75, vibrate: true,
  padDead: 0.2, padSens: 1, rumble: true,
  quality: IS_COARSE ? 'media' : 'alta',
  vol: 0.35, muted: false, hints: true,
  guide: true, guideTips: 'normal', guideArrow: true,
};
let CFG = JSON.parse(JSON.stringify(CFG_DEFAULT));
function loadCfg() {
  try { const s = JSON.parse(localStorage.getItem(CFG_KEY) || 'null'); if (s) { CFG = Object.assign(JSON.parse(JSON.stringify(CFG_DEFAULT)), s); CFG.keys = Object.assign({}, CFG_DEFAULT.keys, s.keys || {}); } } catch (e) { /* sem armazenamento */ }
}
function saveCfg() { try { localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); } catch (e) { /* sem armazenamento */ } applyCfg(); }
function applyCfg() {
  if (typeof Audio2 !== 'undefined') { Audio2.vol = CFG.vol; Audio2.muted = CFG.muted; }
  if (typeof G !== 'undefined') G.camDist = CFG.camDist;
  if (typeof R3 !== 'undefined' && R3.ok) R3.applyQuality();
  if (typeof Touch !== 'undefined') Touch.applyStyle();
}
loadCfg();

// ---------- camada de ações sobre o Input ----------
Object.assign(Input, {
  move: { x: 0, y: 0 }, lookDX: 0,
  keysFor(a) { return [CFG.keys[a], ...(EXTRA_KEYS[a] || []), '@' + a]; },
  act(a) { return this.keysFor(a).some((k) => k && this.pressed[k]); },
  actDown(a) { return this.keysFor(a).some((k) => k && this.down[k]); },
  keyLabel(a) {
    const k = CFG.keys[a]; if (!k) return '—';
    const names = { ' ': 'Espaço', arrowleft: '←', arrowright: '→', arrowup: '↑', arrowdown: '↓', tab: 'Tab', enter: 'Enter', shift: 'Shift', control: 'Ctrl', alt: 'Alt', backspace: '⌫' };
    return names[k] || (k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1));
  },
  // botão virtual (toque ou controle)
  vpress(a) { if (!this.down['@' + a]) this.pressed['@' + a] = true; this.down['@' + a] = true; },
  vrelease(a) { this.down['@' + a] = false; },
});
function hintKey(a) {
  if (Touch.active) return '';
  if (Pad.connected) { const b = Pad.labelFor(a); return b ? b : ''; }
  return Input.keyLabel(a);
}

// ---------- controle (gamepad) ----------
const PAD_NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3', '↑', '↓', '←', '→'];
const PAD_MAP = { 0: 'attack', 1: 'roll', 2: 'parry', 3: 'interact', 4: 'lock', 5: 'switch', 6: 'potion', 8: 'photo', 9: 'menu', 10: 'crystal', 11: 'knife', 12: 'teleport' };
const Pad = {
  connected: false, name: '', prev: [], held: new Set(), sel: 0, navT: 0,
  labelFor(a) { if (/^art/.test(a)) return +a.slice(3) - 1 === this.sel ? 'RT' : ''; for (const k in PAD_MAP) if (PAD_MAP[k] === a) return PAD_NAMES[k]; return ''; },
  get() { try { const gps = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of gps) if (g && g.connected) return g; } catch (e) { /* sem suporte */ } return null; },
  poll(dt) {
    const gp = this.get();
    if (!gp) { if (this.connected) { this.connected = false; for (const a of this.held) Input.vrelease(a); this.held.clear(); } return; }
    if (!this.connected) { this.connected = true; this.name = gp.id.replace(/\(.*?\)/g, '').trim() || 'Controle'; if (typeof msg === 'function' && S) msg('Controle conectado: ' + this.name, '#bfe8ff'); }
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    const now = gp.buttons.map((_, i) => b(i)), press = (i) => now[i] && !this.prev[i];
    const dz = (v) => Math.abs(v) < CFG.padDead ? 0 : (v - Math.sign(v) * CFG.padDead) / (1 - CFG.padDead);
    const ax = (i) => dz(gp.axes[i] || 0);
    const uiOpen = typeof UI !== 'undefined' && UI.isOpen();
    if (uiOpen) {
      // navegação nas janelas: direcional/analógico move o foco, A confirma, B fecha
      this.navT -= dt;
      const dir = now[12] || ax(1) < -0.5 ? -1 : now[13] || ax(1) > 0.5 ? 1 : now[14] || ax(0) < -0.5 ? -1 : now[15] || ax(0) > 0.5 ? 1 : 0;
      if (dir && this.navT <= 0) { UI.focusMove(dir); this.navT = 0.18; } if (!dir) this.navT = 0;
      if (press(0)) UI.padConfirm();
      if (press(1)) Input.pressed['@back'] = true;
      if (press(9)) Input.pressed['@menu'] = true;
      for (const a of this.held) Input.vrelease(a); this.held.clear();
      Input.move.x = 0; Input.move.y = 0;
    } else {
      const want = new Set();
      for (const k in PAD_MAP) if (now[k]) want.add(PAD_MAP[k]);
      if (press(14)) this.sel = Math.max(0, this.sel - 1);
      if (press(15)) this.sel = Math.min(8, this.sel + 1);
      if (now[7]) want.add('art' + (this.sel + 1));
      if (now[13]) want.add('help');
      for (const a of want) Input.vpress(a);
      for (const a of this.held) if (!want.has(a)) Input.vrelease(a);
      this.held = want;
      const mx = ax(0), my = ax(1);
      if (mx || my) { Input.move.x = mx; Input.move.y = -my; this.moving = true; } else if (this.moving) { Input.move.x = 0; Input.move.y = 0; this.moving = false; }
      Input.lookDX += ax(2) * 2.8 * CFG.padSens * dt * (CFG.invertX ? -1 : 1);
      if (ax(3)) G.camDist = clamp((G.camDist || 6) + ax(3) * 4 * dt, 3, 10);
    }
    this.prev = now;
  },
  rumble(s, ms) {
    if (!CFG.rumble) return; const gp = this.get();
    try { if (gp && gp.vibrationActuator) gp.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * 0.7 }); } catch (e) { /* sem vibração */ }
  },
};
function rumble(s, ms) {
  Pad.rumble(s, ms);
  if (Touch.active && CFG.vibrate) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibração */ } }
}

// ---------- controles de toque (celular) ----------
const ICON = {
  sword: '<svg viewBox="0 0 24 24"><path d="M14.5 3H21v6.5l-9.8 9.8-2.1-2.1 1.4-1.4-4.6-4.6-1.4 1.4-2.1-2.1zM5 17l2 2-2.5 2.5-2-2z" fill="currentColor"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="currentColor"/></svg>',
  roll: '<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v3l4.5-4.5L12 1z" fill="currentColor"/></svg>',
  hand: '<svg viewBox="0 0 24 24"><path d="M8 11V5a1.5 1.5 0 0 1 3 0v5h1V3.5a1.5 1.5 0 0 1 3 0V10h1V5a1.5 1.5 0 0 1 3 0v9a8 8 0 0 1-8 8c-3 0-5-2-6.5-4L2.6 13.4a1.6 1.6 0 0 1 2.6-1.8z" fill="currentColor"/></svg>',
  target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="currentColor" stroke-width="2.4"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M4 7h3l2-3h6l2 3h3v13H4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" fill="currentColor"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
};
const Touch = {
  active: false, el: null, stick: null, look: null, artKey: '', cache: {},
  want() { return CFG.touch === 'on' || (CFG.touch === 'auto' && IS_COARSE); },
  init() {
    const el = document.createElement('div'); el.id = 'touch'; el.setAttribute('aria-label', 'Controles de toque'); this.el = el;
    el.innerHTML = `
      <div class="tz-move" data-zone="move"><div class="stick"><i></i></div></div>
      <div class="tz-look" data-zone="look"></div>
      <div class="t-top">
        <button class="tb small" data-a="menu" aria-label="Menu">${ICON.menu}</button>
        <button class="tb small" data-a="photo" aria-label="Modo foto">${ICON.camera}</button>
        <button class="tb small" data-fs="1" aria-label="Tela cheia">${ICON.full}</button>
      </div>
      <div class="t-items">
        <button class="tb item" data-a="potion"><b>Poção</b><span data-c="pocao"></span></button>
        <button class="tb item" data-a="crystal"><b>Cristal</b><span data-c="cristal"></span></button>
        <button class="tb item" data-a="teleport"><b>Telep.</b><span data-c="teleporte"></span></button>
        <button class="tb item" data-a="knife"><b>Faca</b><span data-c="faca"></span></button>
      </div>
      <div class="t-arts"></div>
      <div class="t-actions">
        <button class="tb big" data-a="attack" aria-label="Golpe">${ICON.sword}</button>
        <button class="tb mid roll" data-a="roll" aria-label="Rolar">${ICON.roll}</button>
        <button class="tb mid parry" data-a="parry" aria-label="Aparar">${ICON.shield}</button>
        <button class="tb mid lock" data-a="lock" aria-label="Travar mira">${ICON.target}</button>
        <button class="tb mid inter" data-a="interact" aria-label="Interagir">${ICON.hand}</button>
        <button class="tb mid swit" data-a="switch" aria-label="Switch">${ICON.swap}<em>Switch</em></button>
      </div>
      <div class="t-rotate"><p>Gire o celular para jogar na horizontal.</p><button data-dismiss="1">Jogar assim mesmo</button></div>`;
    document.body.appendChild(el);
    this.stick = el.querySelector('.stick');
    const ptrs = {};
    const btnDown = (e) => {
      const b = e.target.closest('[data-a],[data-fs],[data-dismiss]'); if (!b) return false;
      e.preventDefault();
      if (b.dataset.fs) { this.fullscreen(); return true; }
      if (b.dataset.dismiss) { this.rotateOk = true; this.el.classList.remove('portrait'); return true; }
      Audio2.unlock();
      const a = b.dataset.a; ptrs[e.pointerId] = { kind: 'btn', a, b }; b.classList.add('on');
      if (a === 'menu') { if (typeof UI !== 'undefined' && G.running && S && !UI.isOpen()) UI.menu(); return true; }
      if (a === 'photo') { G.photo = !G.photo; if (G.photo) G.photoYaw = 0; return true; }
      Input.vpress(a); return true;
    };
    el.addEventListener('pointerdown', (e) => {
      if (btnDown(e)) { try { e.target.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } return; }
      const z = e.target.closest('[data-zone]'); if (!z) return;
      e.preventDefault(); Audio2.unlock();
      try { z.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      if (z.dataset.zone === 'move') { ptrs[e.pointerId] = { kind: 'move', ox: e.clientX, oy: e.clientY }; this.stick.style.left = e.clientX + 'px'; this.stick.style.top = e.clientY + 'px'; this.stick.classList.add('on'); }
      else ptrs[e.pointerId] = { kind: 'look', x: e.clientX, y: e.clientY, t: performance.now(), sx: e.clientX, sy: e.clientY };
    });
    el.addEventListener('pointermove', (e) => {
      const p = ptrs[e.pointerId]; if (!p) return; e.preventDefault();
      if (p.kind === 'move') {
        const R = 56 * CFG.touchSize; let dx = e.clientX - p.ox, dy = e.clientY - p.oy; const l = Math.hypot(dx, dy);
        if (l > R) { p.ox += dx * (1 - R / l); p.oy += dy * (1 - R / l); this.stick.style.left = p.ox + 'px'; this.stick.style.top = p.oy + 'px'; dx = e.clientX - p.ox; dy = e.clientY - p.oy; }
        this.stick.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
        Input.move.x = dx / R; Input.move.y = -dy / R;
      } else if (p.kind === 'look') {
        Input.lookDX += (e.clientX - p.x) * 0.0065 * CFG.sens * (CFG.invertX ? -1 : 1);
        G.camDist = clamp((G.camDist || 6) + (e.clientY - p.y) * 0.012, 3, 10);
        p.x = e.clientX; p.y = e.clientY;
      }
    });
    const end = (e) => {
      const p = ptrs[e.pointerId]; if (!p) return; delete ptrs[e.pointerId];
      if (p.kind === 'btn') { p.b.classList.remove('on'); if (p.a !== 'menu' && p.a !== 'photo') Input.vrelease(p.a); }
      if (p.kind === 'move') { Input.move.x = 0; Input.move.y = 0; this.stick.classList.remove('on'); this.stick.firstElementChild.style.transform = ''; }
      if (p.kind === 'look' && performance.now() - p.t < 220 && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 12) Input.vpress('attack'), setTimeout(() => Input.vrelease('attack'), 60); // toque rápido = golpe livre
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    this.applyStyle();
  },
  fullscreen() {
    try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) { const r = d.requestFullscreen(); if (r && r.catch) r.catch(() => {}); } else if (document.exitFullscreen) { const r = document.exitFullscreen(); if (r && r.catch) r.catch(() => {}); } } catch (e) { /* bloqueado */ }
  },
  applyStyle() { if (!this.el) return; this.el.style.setProperty('--ts', CFG.touchSize); this.el.style.setProperty('--ta', CFG.touchAlpha); },
  set(k, v, fn) { if (this.cache[k] !== v) { this.cache[k] = v; fn(v); } },
  update() {
    const show = this.want() && G.running && S && !(typeof UI !== 'undefined' && UI.isOpen());
    this.active = this.want();
    this.set('show', show ? 1 : 0, (v) => this.el.classList.toggle('show', !!v));
    document.body.classList.toggle('touchmode', this.active);
    if (!show) { this.blocking = false; return; }
    this.set('hs', G.hudS || 1, (v) => this.el.style.setProperty('--hs', v));
    this.set('photo', G.photo ? 1 : 0, (v) => this.el.classList.toggle('photo', !!v));
    const portrait = window.innerHeight > window.innerWidth && !this.rotateOk;
    this.blocking = portrait;
    this.set('portrait', portrait ? 1 : 0, (v) => this.el.classList.toggle('portrait', !!v));
    // golpes
    const arts = availableArts(), key = arts.map((a) => a.id).join(',');
    if (key !== this.artKey) {
      this.artKey = key;
      this.el.querySelector('.t-arts').innerHTML = arts.map((a, i) => `<button class="tb art" data-a="art${i + 1}" style="--c:${a.color}"><i></i><b>${esc(a.name)}</b></button>`).join('');
      this.artBtns = [...this.el.querySelectorAll('.t-arts .tb')];
    }
    const cdm = derived().cdMult;
    arts.forEach((a, i) => { const cd = pl.cds[a.id] || 0, k = cd > 0 ? Math.round(cd / (a.cd * cdm) * 20) / 20 : 0; this.set('cd' + i, k, (v) => { const b = this.artBtns[i]; if (b) { b.style.setProperty('--cd', v); b.classList.toggle('cool', v > 0); } }); });
    this.set('pre', pl.state === 'pre' ? pl.preKey : '', (v) => this.artBtns.forEach((b) => b.classList.toggle('charging', b.dataset.a === v)));
    for (const id of ['pocao', 'cristal', 'teleporte', 'faca']) this.set('it' + id, P.items[id] || 0, (v) => { this.el.querySelector(`[data-c="${id}"]`).textContent = '×' + v; });
    const it = nearestInteract();
    this.set('inter', it && pl.state === 'idle' ? 1 : 0, (v) => this.el.classList.toggle('can-inter', !!v));
    this.set('swit', S.kind === 'arena' && S.boss && !S.boss.dead ? 1 : 0, (v) => this.el.classList.toggle('can-switch', !!v));
    this.set('locked', pl.lock ? 1 : 0, (v) => this.el.querySelector('.lock').classList.toggle('lit', !!v));
  },
};
