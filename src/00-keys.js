// PROTOTYPE - NOT FOR PRODUCTION
// ---------- teclas configuráveis (PC) ----------
// Cada ação tem uma tecla principal que o jogador escolhe e atalhos extras fixos.
const KEYACT = [
  ['up', 'Andar para cima', ['KeyW', 'ArrowUp']], ['down', 'Andar para baixo', ['KeyS', 'ArrowDown']],
  ['left', 'Andar para a esquerda', ['KeyA', 'ArrowLeft']], ['right', 'Andar para a direita', ['KeyD', 'ArrowRight']],
  ['atk', 'Atacar (segure)', ['KeyJ']], ['roll', 'Rolar / esquivar', ['Space', 'ShiftLeft', 'ShiftRight', 'KeyK']],
  ['s1', 'Habilidade 1', ['Digit1', 'Numpad1']], ['s2', 'Habilidade 2', ['Digit2', 'Numpad2']], ['s3', 'Habilidade 3', ['Digit3', 'Numpad3']], ['s4', 'Habilidade 4', ['Digit4', 'Numpad4']],
  ['pow', 'Poder da casa', ['KeyR']], ['pot', 'Poção', ['KeyF']], ['use', 'Interagir / falar', ['KeyE']], ['wolf', 'Companheiro: seguir/ficar', ['KeyQ']],
  ['map', 'Mapa', ['KeyM']], ['hero', 'Herói e mochila', ['KeyC', 'KeyI', 'Tab']], ['skills', 'Árvore de habilidades', ['KeyH']], ['pause', 'Pausa', ['Escape', 'KeyP']],
];
const KEYS_KEY = 'ultima_coroa_teclas';
let keyMap = {}; try { keyMap = JSON.parse(lsGet(KEYS_KEY) || '{}') || {}; } catch (e) { keyMap = {}; }
let keyCache = null;
function keysOf(a) {
  if (!keyCache) {
    keyCache = {}; const prim = {}; for (const [id, , def] of KEYACT) prim[id] = keyMap[id] || def[0];
    const used = new Set(Object.values(prim));
    for (const [id, , def] of KEYACT) keyCache[id] = [prim[id]].concat(def.slice(1).filter(k => !used.has(k) || k === prim[id]));
    keyCache.pause = Array.from(new Set(keyCache.pause.concat(['Escape']))); // Esc sempre pausa
  }
  return keyCache[a] || [];
}
const kp = a => keysOf(a).some(pressed);
const kh = a => keysOf(a).some(held);
function keyName(c) {
  if (!c) return '-'; if (c.startsWith('Key')) return c.slice(3); if (c.startsWith('Digit')) return c.slice(5); if (c.startsWith('Numpad')) return 'Num ' + c.slice(6);
  return { Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', ControlLeft: 'Ctrl', ControlRight: 'Ctrl dir.', AltLeft: 'Alt', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Escape: 'Esc', Tab: 'Tab', Enter: 'Enter', Backspace: 'Apagar', CapsLock: 'Caps', Semicolon: 'Ç', Comma: ',', Period: '.', Slash: ';', Quote: '~', BracketLeft: '´', BracketRight: '[', Backslash: ']', Minus: '-', Equal: '=', Backquote: "'" }[c] || c;
}
const keyLabel = a => keyName(keysOf(a)[0]);
function setKey(a, code) {
  // quem já usava essa tecla como principal fica com a tecla antiga desta ação (troca)
  const old = keysOf(a)[0];
  for (const [id, , def] of KEYACT) if (id !== a && (keyMap[id] || def[0]) === code) keyMap[id] = old;
  keyMap[a] = code; keyCache = null; lsSet(KEYS_KEY, JSON.stringify(keyMap)); refreshKeyLabels();
}
function resetKeys() { keyMap = {}; keyCache = null; lsDel(KEYS_KEY); refreshKeyLabels(); }
function refreshKeyLabels() {
  for (let i = 0; i < 4; i++) { const e = document.querySelector('#sk' + i + ' .kn'); if (e) e.textContent = keyLabel('s' + (i + 1)); }
  const r = document.querySelector('#skP .kn'), f = document.querySelector('#skF .kn'); if (r) r.textContent = keyLabel('pow'); if (f) f.textContent = keyLabel('pot');
}
let keyWait = null;
addEventListener('keydown', e => {
  if (!keyWait) return; e.preventDefault(); e.stopImmediatePropagation();
  const w = keyWait; keyWait = null;
  if (e.code !== 'Escape') { setKey(w.a, e.code); sfx('click'); } w.done();
}, true);
/** Tela de controles: clique numa ação e aperte a tecla nova. */
function keysModal(b) {
  b.innerHTML = `<p>Clique numa ação e aperte a tecla que quiser. <b>Esc</b> cancela. Se a tecla já era de outra ação, as duas trocam.</p>
  <div class="keys">${KEYACT.map(([id, n]) => `<div class="krow"><span>${n}</span><button class="b dk kbtn" data-key="${id}">${keyLabel(id)}</button><small>${keysOf(id).slice(1).map(keyName).join(' • ')}</small></div>`).join('')}</div>
  <p style="font-size:13px;opacity:.85">Mouse: clique esquerdo ataca e mira • clique direito usa a habilidade 1.</p>
  <div class="bs" style="justify-content:center"><button class="b red" id="kReset">Voltar ao padrão</button></div>`;
  b.querySelectorAll('[data-key]').forEach(x => x.onclick = () => {
    b.querySelectorAll('[data-key]').forEach(y => y.classList.remove('wait')); x.classList.add('wait'); x.textContent = 'Aperte...';
    keyWait = { a: x.dataset.key, done: () => keysModal(b) };
  });
  $('kReset').onclick = () => { resetKeys(); sfx('click'); keysModal(b); };
}
function openKeys() { keyWait = null; openModal('Controles do PC', keysModal); }
