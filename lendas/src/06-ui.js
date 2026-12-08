// PROTOTYPE - NOT FOR PRODUCTION
// ---------- telas: título, criação, mapa, acampamento, cartas, HUD, diálogos ----------
let SCN = 'title';
function show(id) { for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id); }
function scene(s) { SCN = s; show({ title: 'title', newg: 'newg', map: 'map', camp: 'camp', battle: 'hud' }[s]); $('touch').classList.toggle('on', s === 'battle' && (isTouch || lastInput === 'touch')); if (s === 'title' || s === 'newg') setMusic('title'); if (s === 'map' || s === 'camp') setMusic('map'); }
let banT = null;
function banner(t, s, dur) { $('banT').textContent = t; $('banS').textContent = s || ''; $('banner').classList.add('on'); clearTimeout(banT); banT = setTimeout(() => $('banner').classList.remove('on'), (dur || 2) * 1000); }
let toastT = null;
function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2200); }
function dlg(title, html, buttons) {
  $('dT').textContent = title; $('dB').innerHTML = html; const n = $('dN'); n.innerHTML = '';
  for (const [label, cls, fn] of buttons) { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = label; b.onclick = () => { sfx('click'); $('dlg').classList.remove('on'); fn && fn(); }; n.appendChild(b); }
  $('dlg').classList.add('on');
}
const dlgOpen = () => $('dlg').classList.contains('on');
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const fmtT = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// ---------- título (cenário vivo ao fundo) ----------
let TITLE = null;
function titleScene() {
  if (!TITLE) { const A = buildArena(REGIONS[1], 1234); TITLE = { A, t: 0, heroes: CLS_ORDER.map((k, i) => ({ k, look: Object.assign({}, CLASSES[k].look, CLASSES[k].def, { seed: i }), x: 0, y: 0 })) }; }
  return TITLE;
}
function renderTitle(dt) {
  const T = titleScene(), c = ctx; T.t += dt; const A = T.A;
  const z = clamp(Math.min(W, H * 1.6) / 1000, 0.6, 1.8), cx = AW / 2 + Math.sin(T.t * 0.05) * 500, cy = AH / 2 + Math.cos(T.t * 0.04) * 300;
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#0c0814'; c.fillRect(0, 0, W, H);
  c.setTransform(DPR * z, 0, 0, DPR * z, DPR * (W / 2 - cx * z), DPR * (H / 2 - cy * z));
  c.drawImage(A.ground, 0, 0, AW, AH);
  const vx0 = cx - W / 2 / z - 150, vx1 = cx + W / 2 / z + 150, vy0 = cy - H / 2 / z - 50, vy1 = cy + H / 2 / z + 300;
  const list = A.props.filter(p => p.x > vx0 && p.x < vx1 && p.y > vy0 && p.y < vy1).sort((a, b) => a.y - b.y);
  for (const p of list) drawProp(c, p);
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(12,6,24,.55)'); g.addColorStop(0.5, 'rgba(12,6,24,.25)'); g.addColorStop(1, 'rgba(12,6,24,.85)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (SCN === 'title') { // heróis em fila
    const s = clamp(Math.min(W / 900, H / 700), 0.5, 1.3), base = H - 44 * s;
    T.heroes.forEach((h, i) => { const x = W / 2 + (i - 2) * Math.min(W / 5.4, 200 * s) + (i === 2 ? 0 : 0), y = base - (i === 2 ? 0 : Math.abs(i - 2) * 6 * s), sc = (i === 2 ? 1.6 : 1.45) * s; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y - 40 * sc, 80 * sc, CLASSES[h.k].color, 0.18); c.restore();
      const atk = ((T.t * 0.7 + i * 0.37) % 3); drawHumanoid(c, x, y, Object.assign({}, h.look, { scale: sc }), { aim: i < 2 ? -0.25 : i > 2 ? Math.PI + 0.25 : -Math.PI / 2 + 0.01 + 1.3, t: T.t + i, move: 0, atk: atk < 0.3 ? atk / 0.3 : -1, atkKind: CLASSES[h.k].kind === 'melee' ? 'melee' : CLASSES[h.k].kind === 'arrow' ? 'shoot' : 'cast' }); FLASH = 0; });
  }
  // brasas flutuando
  if (weather.length < 50 || weather[0].k !== 'embers') { weather.length = 0; for (let i = 0; i < 50; i++) weather.push(newWeather('embers')); }
  weatherTick({ weather: 'embers' }, dt, 0, 0); drawWeather(c, {});
}

// ---------- nova lenda ----------
let NG = { cls: 'guerreiro', house: 0, hair: null, hs: null, skin: null, fem: null, name: '' }, ngHover = null;
const cardCv = {};
function openNewGame() {
  NG = { cls: 'guerreiro', house: 0, hair: null, hs: null, skin: null, fem: null, name: '' };
  const L = $('clsList'); L.innerHTML = '';
  for (const k of CLS_ORDER) { const C = CLASSES[k]; const d = document.createElement('div'); d.className = 'ccard panel' + (k === NG.cls ? ' sel' : ''); d.dataset.k = k;
    d.innerHTML = `<canvas width="352" height="352"></canvas><b>${C.n}</b><small>${C.d}</small><div class="st"><span>❤ ${C.hp}</span><span>⚔ ${C.dmg}</span><span>👟 ${C.spd}</span></div>`;
    cardCv[k] = d.querySelector('canvas'); d.onmouseenter = () => ngHover = k; d.onmouseleave = () => ngHover = null; d.onclick = () => { sfx('pick'); NG.cls = k; NG.hair = NG.hs = NG.skin = NG.fem = null; ngOpts(); for (const x of L.children) x.classList.toggle('sel', x.dataset.k === k); };
    L.appendChild(d); }
  ngOpts(); scene('newg');
}
function ngVal(k) { const C = CLASSES[NG.cls]; return NG[k] != null ? NG[k] : C.def[k]; }
function ngOpts() {
  const O = $('opts'), C = CLASSES[NG.cls];
  const houses = HOUSES.map((h, i) => `<div class="house ${i === NG.house ? 'sel' : ''}" data-h="${i}" title="${h.bonus}"><i style="background:${h.color}"></i>${h.n}</div>`).join('');
  O.innerHTML = `<label>Nome</label><div class="row"><input class="name" id="ngName" maxlength="14" placeholder="${C.n}" value="${esc(NG.name)}"></div>
  <label>Casa</label><div><div class="row">${houses}</div><div style="color:var(--muted);font-size:13px;margin-top:6px">${HOUSES[NG.house].t}: <b style="color:#e8dcc4">${HOUSES[NG.house].bonus}</b>. As outras 6 casas são seus rivais.</div></div>
  <label>Corpo</label><div class="row">${[[false, 'Masculino'], [true, 'Feminino']].map(([v, n]) => `<span class="chip ${!!ngVal('fem') === v ? 'sel' : ''}" data-fem="${v}">${n}</span>`).join('')}</div>
  <label>Cabelo</label><div class="row">${HAIRSTYLES.map(([v, n]) => `<span class="chip ${ngVal('hs') === v ? 'sel' : ''}" data-hs="${v}">${n}</span>`).join('')}</div>
  <label>Cor</label><div class="row">${HAIRS.map(h => `<span class="sw ${ngVal('hair') === h ? 'sel' : ''}" data-hair="${h}" style="background:${h}"></span>`).join('')}</div>
  <label>Pele</label><div class="row">${SKINS.map(h => `<span class="sw ${ngVal('skin') === h ? 'sel' : ''}" data-skin="${h}" style="background:${h}"></span>`).join('')}</div>`;
  $('ngName').oninput = e => NG.name = e.target.value;
  O.querySelectorAll('[data-h]').forEach(e => e.onclick = () => { NG.house = +e.dataset.h; sfx('click'); ngOpts(); });
  O.querySelectorAll('[data-fem]').forEach(e => e.onclick = () => { NG.fem = e.dataset.fem === 'true'; sfx('click'); ngOpts(); });
  O.querySelectorAll('[data-hs]').forEach(e => e.onclick = () => { NG.hs = e.dataset.hs; sfx('click'); ngOpts(); });
  O.querySelectorAll('[data-hair]').forEach(e => e.onclick = () => { NG.hair = e.dataset.hair; sfx('click'); ngOpts(); });
  O.querySelectorAll('[data-skin]').forEach(e => e.onclick = () => { NG.skin = e.dataset.skin; sfx('click'); ngOpts(); });
}
function renderCards(t) {
  for (const k of CLS_ORDER) { const cv2 = cardCv[k]; if (!cv2) continue; const c = cv2.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 352, 352);
    const C = CLASSES[k], sel = NG.cls === k, look = Object.assign({}, C.look, C.def, sel ? { hair: ngVal('hair'), hs: ngVal('hs'), skin: ngVal('skin'), fem: ngVal('fem') } : {}, { scale: 3.3, seed: 2 });
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 176, 200, 150, C.color, sel ? 0.35 : 0.18); c.restore();
    const hov = ngHover === k, ph = (t * 1.6) % 2.2; const atk = hov && ph < 0.35 ? ph / 0.35 : -1;
    drawHumanoid(c, 176, 336, look, { aim: hov ? 0.15 : 0.35, t: t + CLS_ORDER.indexOf(k), move: 0, ph: t * 8, atk, atkKind: C.kind === 'melee' ? (k === 'paladina' ? 'slam' : 'melee') : C.kind === 'arrow' ? 'shoot' : 'cast' }); FLASH = 0;
    if (atk >= 0 && C.kind === 'melee') { c.save(); c.translate(176, 230); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(C.color, 0.6 * (1 - atk)); c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 120, -1.2, -1.2 + atk * 2.4); c.stroke(); c.restore(); }
  }
}
function startNewGame() {
  const C = CLASSES[NG.cls];
  newRun({ cls: NG.cls, house: NG.house, name: (NG.name || '').trim() || C.n, hair: ngVal('hair'), hs: ngVal('hs'), skin: ngVal('skin'), fem: ngVal('fem') });
  saveRun(); MAPC = null; mapSel = null; scene('map'); mapPanel();
  dlg('A lenda começa', `<p>Você é <b>${esc(RUN.name)}</b>, da <b style="color:${HOUSES[RUN.house].color}">${HOUSES[RUN.house].t}</b>.</p><p>O velho rei morreu e as sete casas marcham pela coroa. Derrote os <b>6 reinos rivais</b> em qualquer ordem. Cada reino conquistado deixa os outros mais fortes.</p><p>Depois de ${tune.finalAfter} conquistas, o <b>Trono de Cinzas</b> se abre.</p>`, [['Ao mapa!', 'gold']]);
}

// ---------- mapa de Westeria ----------
const MAPPOS = [[0.47, 0.14], [0.73, 0.6], [0.8, 0.27], [0.19, 0.66], [0.2, 0.3], [0.44, 0.85], [0.74, 0.86]], THRONE_POS = [0.48, 0.48];
let MAPC = null, mapSel = null, mapHover = null, mapT = 0;
function mapFit() { const side = W > 820 ? 330 : 0, bottomUI = W > 820 ? 70 : 250, top = W > 820 ? 64 : 70, s = Math.min((W - side - 20) / 1000, (H - bottomUI - top) / 700); return { s, x: (W - side - 1000 * s) / 2, y: top + (H - bottomUI - top - 700 * s) / 2 }; }
function landAt(nx, ny) { const dx = (nx - 0.5) / 0.47, dy = (ny - 0.5) / 0.44, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy); const n = Math.sin(a * 3 + 1) * 0.07 + Math.sin(a * 7 + 2) * 0.04 + Math.sin(a * 13) * 0.025 + Math.sin(nx * 40 + ny * 23) * 0.012; return 1 + n - r; }
function regionAt(nx, ny) { let b = -1, bd = 1e9; const pts = MAPPOS.concat([THRONE_POS]); for (let i = 0; i < pts.length; i++) { const w = i === 7 ? 0.55 : 1; const d = Math.hypot(nx - pts[i][0], (ny - pts[i][1]) * 0.85) / w + Math.sin(nx * 31 + ny * 17) * 0.012; if (d < bd) { bd = d; b = i; } } return b; }
function buildMap() {
  const key = RUN.conquered.join(',') + '|' + RUN.house; if (MAPC && MAPC.key === key) return MAPC;
  const [mc, m] = mkCanvas(1000, 700), RW = 500, RH = 350, [rc, r] = mkCanvas(RW, RH), id = r.createImageData(RW, RH), D = id.data, reg = new Int8Array(RW * RH);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const nx = x / RW, ny = y / RH; reg[y * RW + x] = landAt(nx, ny) > 0 ? regionAt(nx, ny) : -1; }
  const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const groundCol = i => i === 7 ? '#77737f' : REGIONS[i].ground[0];
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x, g = reg[i], o = i * 4, nx = x / RW, ny = y / RH;
    if (g < 0) { const l = landAt(nx, ny); const shallow = l > -0.06; const [a, b, c] = shallow ? [74, 140, 168] : [40, 84, 122]; const v = Math.sin(x * 0.3 + y * 0.1) * 4; D[o] = a + v; D[o + 1] = b + v; D[o + 2] = c + v; D[o + 3] = 255; continue; }
    let [a, b, c] = hexRGB(groundCol(g)); const conq = RUN.conquered.includes(g) || g === RUN.house; const hc = hexRGB(g === 7 ? '#5a5a70' : conq ? HOUSES[RUN.house].color : HOUSES[g].color); const k = conq ? 0.38 : 0.22;
    a = a * (1 - k) + hc[0] * k; b = b * (1 - k) + hc[1] * k; c = c * (1 - k) + hc[2] * k;
    const edge = (x > 0 && reg[i - 1] !== g) || (x < RW - 1 && reg[i + 1] !== g) || (y > 0 && reg[i - RW] !== g) || (y < RH - 1 && reg[i + RW] !== g);
    const coast = landAt(nx, ny) < 0.025; const v = Math.sin(x * 0.7) * Math.cos(y * 0.6) * 5;
    if (edge) { const water = (x > 0 && reg[i - 1] < 0) || (x < RW - 1 && reg[i + 1] < 0) || (y > 0 && reg[i - RW] < 0) || (y < RH - 1 && reg[i + RW] < 0); const kk = water ? 0.35 : 0.55; a *= kk; b *= kk; c *= kk; } else if (coast) { a = a * 0.8 + 50; b = b * 0.8 + 45; c = c * 0.8 + 30; }
    D[o] = a + v; D[o + 1] = b + v; D[o + 2] = c + v; D[o + 3] = 255; }
  r.putImageData(id, 0, 0); m.imageSmoothingEnabled = true; m.drawImage(rc, 0, 0, 1000, 700);
  // ondas no mar
  m.strokeStyle = 'rgba(200,230,255,.18)'; m.lineWidth = 2; seedRng(99); for (let i = 0; i < 90; i++) { const x = rand(0, 1000), y = rand(0, 700); if (landAt(x / 1000, y / 700) > -0.03) continue; m.beginPath(); m.moveTo(x, y); m.quadraticCurveTo(x + 8, y - 5, x + 16, y); m.quadraticCurveTo(x + 24, y + 5, x + 32, y); m.stroke(); }
  // cenário miniatura
  const items = []; seedRng(77); for (let i = 0; i < 700; i++) { const nx = rand(0.04, 0.96), ny = rand(0.04, 0.97); if (landAt(nx, ny) < 0.05) continue; const g = regionAt(nx, ny), pts = MAPPOS.concat([THRONE_POS]); if (Math.hypot(nx - pts[g][0], (ny - pts[g][1]) * 0.7) < 0.075) continue; const R = g === 7 ? THRONE : REGIONS[g]; const ks = []; for (const [k, w] of R.props) if (!['banner', 'tent', 'bush', 'mushroom'].includes(k)) for (let j = 0; j < w; j++) ks.push(k); items.push({ kind: pick(ks), v: randi(0, 5), x: nx * 1000, y: ny * 700, s: rand(0.26, 0.36) }); }
  items.sort((a, b) => a.y - b.y); for (const p of items) drawProp(m, p);
  // estradas pontilhadas até o trono
  m.setLineDash([6, 7]); m.strokeStyle = 'rgba(60,40,20,.55)'; m.lineWidth = 3; for (const [px, py] of MAPPOS) { m.beginPath(); m.moveTo(THRONE_POS[0] * 1000, THRONE_POS[1] * 700); m.quadraticCurveTo((px * 1000 + 500) / 2 + 40, (py * 700 + 340) / 2 - 30, px * 1000, py * 700); m.stroke(); } m.setLineDash([]);
  // borda de pergaminho
  const vg = m.createRadialGradient(500, 350, 250, 500, 350, 620); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,20,.6)'); m.fillStyle = vg; m.fillRect(0, 0, 1000, 700);
  m.strokeStyle = '#c8a050'; m.lineWidth = 6; m.strokeRect(3, 3, 994, 694); m.strokeStyle = '#5a3a14'; m.lineWidth = 2; m.strokeRect(12, 12, 976, 676);
  // rosa dos ventos
  m.save(); m.translate(905, 610); m.fillStyle = 'rgba(240,220,170,.85)'; m.strokeStyle = '#3a2410'; m.lineWidth = 1.5; for (let i = 0; i < 4; i++) { m.rotate(Math.PI / 2); m.beginPath(); m.moveTo(0, -40); m.lineTo(8, 0); m.lineTo(-8, 0); m.closePath(); m.fill(); m.stroke(); } m.fillStyle = '#3a2410'; m.font = 'bold 16px Georgia'; m.textAlign = 'center'; m.fillText('N', 0, -46); m.restore();
  m.font = 'italic bold 26px Georgia'; m.fillStyle = 'rgba(230,240,255,.55)'; m.textAlign = 'center'; m.fillText('Mar das Tormentas', 140, 560); m.fillText('Mar do Poente', 870, 110);
  MAPC = { key, cv: mc }; return MAPC;
}
function regionState(i) { if (i === 7) return RUN.conquered.length >= tune.finalAfter ? 'open' : 'locked'; if (i === RUN.house) return 'home'; if (RUN.conquered.includes(i)) return 'won'; return 'open'; }
function drawCastle(c, x, y, col, s, kind, t, hl) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  if (hl) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -20, 70, '#ffe080', 0.4 + Math.sin(t * 5) * 0.1); c.restore(); }
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); ell(c, 0, 4, 38, 10); c.fill();
  const stone = kind === 'throne' ? '#5a5868' : '#b8ac9c', roof = kind === 'throne' ? '#2a2838' : shadeH(col, -30);
  const tower = (tx, w, h) => { cel(c, c => c.rect(tx - w / 2, -h, w, h), stone, { x0: tx + w * 0.15, lw: 2 }); cel(c, c => { c.moveTo(tx - w / 2 - 3, -h); c.lineTo(tx, -h - w * 0.9); c.lineTo(tx + w / 2 + 3, -h); c.closePath(); }, roof, { x0: tx, lw: 2 }); };
  tower(-22, 14, 34); tower(22, 14, 34);
  cel(c, c => c.rect(-18, -26, 36, 26), shadeH(stone, -8), { x0: 4, lw: 2 });
  c.fillStyle = '#2a1e18'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -10); c.arc(0, -10, 6, Math.PI, 0); c.lineTo(6, 0); c.fill();
  tower(0, 18, 48);
  // bandeira
  const wv = Math.sin(t * 4) * 3; c.strokeStyle = '#2a1e18'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -64); c.lineTo(0, -88); c.stroke();
  cel(c, c => { c.moveTo(0, -88); c.quadraticCurveTo(12, -86 + wv, 24, -84 + wv); c.lineTo(20, -79 + wv); c.lineTo(24, -74 + wv); c.quadraticCurveTo(12, -76 + wv, 0, -76); c.closePath(); }, col, { flat: true, lw: 1.6 });
  if (kind === 'throne') { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -40, 60, '#80d0ff', 0.45 + Math.sin(t * 3) * 0.15); c.restore(); }
  c.restore();
}
function renderMap(dt) {
  mapT += dt; const c = ctx, M = buildMap(), f = mapFit();
  c.setTransform(DPR, 0, 0, DPR, 0, 0); const bg = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H)); bg.addColorStop(0, '#2a2040'); bg.addColorStop(1, '#0c0814'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.save(); c.translate(f.x, f.y); c.scale(f.s, f.s);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.drawImage(M.cv, 0, 0); c.shadowBlur = 0;
  const pts = MAPPOS.concat([THRONE_POS]);
  for (let i = 0; i < 8; i++) { const [nx, ny] = pts[i], x = nx * 1000, y = ny * 700, st = regionState(i), hl = mapHover === i || mapSel === i;
    const col = i === 7 ? '#9ad8ff' : (st === 'won' || st === 'home') ? HOUSES[RUN.house].color : HOUSES[i].color;
    drawCastle(c, x, y, col, i === 7 ? 1.25 : 1, i === 7 ? 'throne' : 'c', mapT + i, hl && st !== 'locked');
    if (st === 'won') { c.save(); c.translate(x + 26, y - 50); c.fillStyle = '#ffd040'; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 6); c.lineTo(-12, -6); c.lineTo(-5, 0); c.lineTo(0, -9); c.lineTo(5, 0); c.lineTo(12, -6); c.lineTo(10, 6); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    if (st === 'locked') { c.save(); c.translate(x, y - 30); c.fillStyle = 'rgba(10,6,16,.75)'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.strokeStyle = '#e8c060'; c.lineWidth = 3; c.beginPath(); c.arc(0, -4, 6, Math.PI, 0); c.stroke(); c.fillStyle = '#e8c060'; c.fillRect(-8, -3, 16, 12); c.restore(); }
    const name = i === 7 ? THRONE.n : REGIONS[i].n; c.font = `bold ${i === 7 ? 22 : 19}px Georgia`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(20,10,4,.85)'; c.strokeText(name, x, y + 26); c.fillStyle = st === 'locked' ? '#a8a0b0' : '#fff0c8'; c.fillText(name, x, y + 26);
    c.font = '13px system-ui'; const sub = st === 'home' ? 'Seu lar' : st === 'won' ? 'Conquistado' : st === 'locked' ? `Abre com ${tune.finalAfter} conquistas` : 'Rival'; c.lineWidth = 4; c.strokeText(sub, x, y + 43); c.fillStyle = st === 'won' || st === 'home' ? '#ffd860' : st === 'locked' ? '#c0b8c8' : '#ff9a8a'; c.fillText(sub, x, y + 43); }
  // herói no mapa
  const hi = mapSel != null ? mapSel : RUN.house, [hx, hy] = pts[hi]; const look = Object.assign(heroLook(), { scale: 0.75 });
  drawHumanoid(c, hx * 1000 - 34, hy * 700 + 4, look, { aim: 0.3, t: mapT, move: 0 }); FLASH = 0;
  c.restore();
}
function mapPick(mx, my) { const f = mapFit(), pts = MAPPOS.concat([THRONE_POS]); for (let i = 0; i < 8; i++) { const x = f.x + pts[i][0] * 1000 * f.s, y = f.y + pts[i][1] * 700 * f.s - 25 * f.s; if (Math.hypot(mx - x, my - y) < 50 * f.s + 10) return i; } return null; }
function mapPanel() {
  const st = stats(), H0 = HOUSES[RUN.house], C = CLASSES[RUN.cls];
  $('mapTop').innerHTML = `<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><b class="serif" style="font-size:18px;color:var(--gold)">${esc(RUN.name)}</b><span style="color:var(--muted)">${C.n} • ${H0.n}</span><span>Nível <b>${RUN.lvl}</b></span><span><i class="coin"></i><b>${RUN.gold}</b></span><span>⚗ <b>${RUN.potions}</b></span><span>Reinos <b>${RUN.conquered.length}/6</b></span></div>`;
  const S = $('mapSide'), i = mapSel;
  if (i == null) { S.innerHTML = `<h3>Mapa dos Reinos</h3><p>Toque num castelo para ver o reino e atacar.</p><div class="kv"><span>Vida</span><b>${st.mhp}</b><span>Dano</span><b>${Math.round(st.dmg)}</b><span>Ataques/s</span><b>${st.rate.toFixed(1)}</b><span>Crítico</span><b>${Math.round(st.crit * 100)}%</b><span>Bônus da casa</span><b style="text-align:right">${H0.bonus}</b></div><button class="btn small" id="toCamp" style="width:100%">⛺ Acampamento (loja)</button>`; $('toCamp').onclick = () => { sfx('click'); openCamp(); }; return; }
  const R = i === 7 ? THRONE : REGIONS[i], s0 = regionState(i), foes = [...new Set(R.foes.map(f => f[0]))].map(k => ({ soldado: 'Soldados', lanceiro: 'Lanceiros', besteiro: 'Besteiros', bruto: 'Brutos', xama: 'Xamãs', lobo: 'Lobos', urso: 'Ursos', diabrete: 'Diabretes', sombra: 'Sombras', oco: 'Ocos' })[k]).join(', ');
  const diff = i === 7 ? 'Lendário' : ['Fácil', 'Normal', 'Difícil', 'Muito difícil', 'Brutal', 'Insano'][Math.min(5, RUN.conquered.length)];
  S.innerHTML = `<h3 style="color:${i === 7 ? '#9ad8ff' : HOUSES[i].color}">${R.n}</h3><p><i>${R.sub}</i>${i < 7 ? ' • ' + HOUSES[i].t : ''}</p>
  <div class="kv"><span>Rei</span><b style="text-align:right">${R.boss.n}, ${R.boss.t}</b><span>Inimigos</span><b style="text-align:right">${foes}</b><span>Perigo</span><b>${diff}</b><span>Duração</span><b>${fmtT(tune.battleTime)} + rei</b></div>
  ${s0 === 'open' ? `<button class="btn gold" id="goAtk" style="width:100%">⚔ Atacar ${R.n}</button>` : s0 === 'home' ? `<p>Seu lar. Seus vassalos rezam por você.</p>` : s0 === 'won' ? `<p style="color:var(--gold)">Este reino agora jura lealdade a você.</p>` : `<p>Conquiste ${tune.finalAfter} reinos para abrir o trono. Faltam ${tune.finalAfter - RUN.conquered.length}.</p>`}
  <button class="btn small" id="mapBack" style="width:100%;margin-top:8px">Voltar</button>`;
  if ($('goAtk')) $('goAtk').onclick = () => { sfx('click'); goBattle(i); };
  $('mapBack').onclick = () => { mapSel = null; mapPanel(); };
}
function goBattle(i) { saveRun(); startBattle(i); scene('battle'); buildHUD(); banner(i === 7 ? THRONE.n : REGIONS[i].n, i === 7 ? 'A batalha final' : 'Sobreviva e derrote ' + REGIONS[i].boss.n, 2.4); }
cv.addEventListener('click', e => { if (SCN !== 'map' || dlgOpen()) return; const i = mapPick(e.clientX, e.clientY); if (i != null) { sfx('pick'); mapSel = i; mapPanel(); } });
cv.addEventListener('mousemove', e => { if (SCN === 'map') { mapHover = mapPick(e.clientX, e.clientY); cv.style.cursor = mapHover != null ? 'pointer' : 'default'; } else if (SCN === 'battle') cv.style.cursor = 'none'; else cv.style.cursor = 'default'; });

// ---------- acampamento ----------
const SHOP = [
  { k: 'forge', n: 'Ferreiro', d: '+8% de dano para sempre', cost: n => 50 + n * 45, max: 10, icon: 'sword' },
  { k: 'armor', n: 'Armeiro', d: '+10% de vida máxima para sempre', cost: n => 50 + n * 45, max: 10, icon: 'shield' },
  { k: 'potion', n: 'Alquimista', d: '+1 poção de cura (máx. 5)', cost: n => 35, max: 99, icon: 'potion' },
  { k: 'bless', n: 'Santuário', d: 'Escolha um dom agora', cost: n => 90 + n * 60, max: 99, icon: 'holy' },
];
function openCamp() {
  scene('camp'); const B = $('campBox');
  B.innerHTML = `<h2>⛺ Acampamento</h2><p style="color:var(--muted)">Descanse, compre e prepare-se. Você tem <i class="coin"></i><b id="cGold">${RUN.gold}</b> de ouro.</p><div class="items" id="cItems"></div><div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn gold" id="cBack">Voltar ao mapa</button></div>`;
  const I = $('cItems');
  for (const it of SHOP) { const n = RUN.shop[it.k] || 0, cost = it.cost(n), maxed = it.k === 'potion' ? RUN.potions >= 5 : n >= it.max; const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<div style="display:flex;gap:10px;align-items:center"><canvas width="96" height="96" style="width:48px;height:48px"></canvas><div><b>${it.n}</b>${it.k === 'forge' || it.k === 'armor' ? ` <span style="color:var(--gold);font-size:12px">nv ${n}</span>` : ''}</div></div><small>${it.d}</small><button class="btn small ${RUN.gold >= cost && !maxed ? 'gold' : ''}" ${RUN.gold < cost || maxed ? 'disabled' : ''}>${maxed ? 'Máximo' : `<i class="coin"></i>${cost}`}</button>`;
    drawIcon(d.querySelector('canvas').getContext('2d'), it.icon, 96, '#e8c060');
    d.querySelector('button').onclick = () => { if (RUN.gold < cost || maxed) return; RUN.gold -= cost; RUN.shop[it.k] = n + 1; sfx('coin'); if (it.k === 'potion') RUN.potions++; saveRun(); if (it.k === 'bless') { cardChoice('Bênção do Santuário', () => { saveRun(); openCamp(); }); return; } openCamp(); };
    I.appendChild(d); }
  $('cBack').onclick = () => { sfx('click'); scene('map'); mapPanel(); };
}
let CAMP_T = 0;
function renderCamp(dt) {
  CAMP_T += dt; const c = ctx, t = CAMP_T; c.setTransform(DPR, 0, 0, DPR, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0a24'); g.addColorStop(0.55, '#1e1838'); g.addColorStop(0.56, '#1a2a1e'); g.addColorStop(1, '#0c140e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const x = (i * 137.5 % 1) * W + (i * 97) % W, y = (i * 61) % (H * 0.5); c.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t * 2 + i)})`; c.fillRect(x % W, y, 2, 2); }
  c.fillStyle = '#e8e4d0'; c.beginPath(); c.arc(W * 0.82, H * 0.14, 34, 0, TAU); c.fill(); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, W * 0.82, H * 0.14, 120, '#c0c8ff', 0.2); c.restore();
  const s = clamp(H / 700, 0.6, 1.5), fx = W / 2, fy = H * 0.86;
  drawProp(c, { kind: 'tent', v: 1, x: fx - 230 * s, y: fy - 20 * s, s: 1.4 * s }); drawProp(c, { kind: 'pine', v: 2, x: fx + 300 * s, y: fy - 40 * s, s: 1.5 * s }); drawProp(c, { kind: 'pine', v: 3, x: fx - 420 * s, y: fy - 60 * s, s: 1.3 * s });
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, fx, fy - 20 * s, 300 * s, '#ff8030', 0.35 + Math.sin(t * 9) * 0.04); c.restore();
  drawBrazier(c, { x: fx, y: fy }, t);
  drawHumanoid(c, fx + 90 * s, fy + 10 * s, Object.assign(heroLook(), { scale: 1.6 * s }), { aim: Math.PI - 0.2, t, move: 0 }); FLASH = 0;
  if (Math.random() < dt * 20) weather.push(Object.assign(newWeather('embers'), { x: fx + vr(-15, 15), y: fy - 40 * s }));
  if (weather.length > 60) weather.splice(0, weather.length - 60);
  for (const p of weather) { p.x += p.vx * dt; p.y += p.vy * dt * 1.5; p.t += dt; } drawWeather(c, {});
}

// ---------- cartas de dom ----------
const RAR = [['Comum', '#c8c0d8', 10], ['Raro', '#5aa0f0', 5], ['Épico', '#c070ff', 2], ['Lendário', '#ffc040', 0.7]];
function rollCards(n) { const pool = Object.keys(UPG).filter(k => (RUN.up[k] || 0) < UPG[k].max), out = []; while (out.length < n && pool.length) { let tot = 0; for (const k of pool) tot += RAR[UPG[k].r][2]; let r = rng() * tot, idx = 0; for (; idx < pool.length; idx++) { r -= RAR[UPG[pool[idx]].r][2]; if (r <= 0) break; } out.push(pool.splice(Math.min(idx, pool.length - 1), 1)[0]); } return out; }
let cardKeys = null;
function cardChoice(sub, done) {
  const ks = rollCards(3); if (!ks.length) { done && done(); return; }
  $('lvlSub').textContent = sub; const C = $('cards'); C.innerHTML = '';
  ks.forEach((k, j) => { const U = UPG[k], l = (RUN.up[k] || 0) + 1, d = document.createElement('div'); d.className = 'card r' + U.r; d.style.animationDelay = (j * 0.08) + 's';
    d.innerHTML = `<div class="rar">${RAR[U.r][0]}</div><canvas width="192" height="192"></canvas><b>${U.n}</b><small>${U.d(l)}</small><div class="lvp">${U.max > 1 ? 'Nível ' + l + ' / ' + U.max : 'Único'} • tecla ${j + 1}</div>`;
    drawIcon(d.querySelector('canvas').getContext('2d'), U.icon, 192, RAR[U.r][1]);
    d.onclick = () => pickCard(k, done); C.appendChild(d); });
  cardKeys = { ks, done }; show2('lvl', true); sfx('level');
}
function show2(id, on) { $(id).classList.toggle('on', on); }
function pickCard(k, done) {
  if (!cardKeys) return; cardKeys = null; sfx('pick'); RUN.up[k] = (RUN.up[k] || 0) + 1; show2('lvl', false);
  if (G && P && SCN === 'battle') { const old = P.st.mhp; P.st = stats(); P.hp += Math.max(0, P.st.mhp - old); if (k === 'hp') P.hp = Math.min(P.st.mhp, P.hp + 25); toast(UPG[k].n + ' — nível ' + RUN.up[k]); }
  done && done();
}
function showLevelUp() { G.lvlOpen = true; G.pendingLv--; cardChoice('Nível ' + (RUN.lvl - G.pendingLv) + ' — escolha um dom', () => { G.lvlOpen = false; }); }

// ---------- HUD ----------
let HUDK = null;
function buildHUD() {
  const C = CLASSES[RUN.cls], S = $('skills'); S.innerHTML = '';
  const slots = [['atk', C.icon, isTouch ? '' : 'Clique', C.color], ['sk', C.skill.icon, isTouch ? '' : 'Q', '#80d0ff'], ['dash', 'dash', isTouch ? '' : 'Espaço', '#e8f0ff'], ['ult', C.ult.icon, isTouch ? '' : 'E', '#ffb040'], ['pot', 'potion', isTouch ? '' : 'F', '#ff6a7a']];
  HUDK = {}; for (const [k, ic, key, col] of slots) { const d = document.createElement('div'); d.className = 'sk' + (k === 'ult' ? ' ult' : ''); d.innerHTML = `${k === 'ult' ? '<div class="fill"></div>' : ''}<canvas width="100" height="100"></canvas><div class="cd"></div><div class="k">${key}</div><div class="n"></div>`; drawIcon(d.querySelector('canvas').getContext('2d'), ic, 100, col); S.appendChild(d); HUDK[k] = { d, cd: d.querySelector('.cd'), n: d.querySelector('.n'), f: d.querySelector('.fill') }; }
  $('hName').textContent = RUN.name;
  const pc = $('port').getContext('2d'); pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, 148, 148); drawHumanoid(pc, 74, 232, Object.assign(heroLook(), { scale: 2.9, noBack: 1 }), { aim: 0.25, t: 1, move: 0 }); FLASH = 0;
  $('touch').classList.toggle('on', isTouch || lastInput === 'touch');
}
let hudAcc = 0;
function updHUD(dt) {
  hudAcc += dt; if (hudAcc < 0.05) return; hudAcc = 0;
  const st = P.st, C = CLASSES[RUN.cls];
  $('hHp').style.width = (100 * clamp(P.hp / st.mhp, 0, 1)) + '%'; $('hHpB').style.width = (100 * clamp(P.hp / st.mhp, 0, 1)) + '%'; $('hHpT').textContent = Math.ceil(Math.max(0, P.hp)) + ' / ' + st.mhp;
  $('hXp').style.width = (100 * RUN.xp / xpNeed(RUN.lvl)) + '%'; $('hLv').textContent = RUN.lvl; $('hGold').textContent = RUN.gold; $('hPot').textContent = RUN.potions;
  const bossOn = G.bossIn && G.boss; $('hTime').textContent = bossOn ? (G.boss.dead ? 'Vitória!' : 'O REI CHEGOU') : fmtT(tune.battleTime - G.t); $('hReg').textContent = (G.final ? THRONE.n : REGIONS[G.ri].n) + ' • abates ' + G.kills;
  $('bossbar').style.display = bossOn ? 'block' : 'none'; if (bossOn) { $('bName').textContent = G.boss.name + (G.boss.ph2 ? ' — FÚRIA' : ''); $('bHp').style.width = (100 * Math.max(0, G.boss.hp / G.boss.mhp)) + '%'; }
  const set = (k, frac, ready, txt) => { const h = HUDK[k]; if (!h) return; h.cd.style.height = (100 * clamp(frac, 0, 1)) + '%'; h.d.classList.toggle('ready', !!ready); h.n.textContent = txt || ''; };
  set('atk', P.atkCd * st.rate, false); set('sk', P.skillCd / (C.skill.cd * st.cdr), P.skillCd <= 0, P.skillCd > 0 ? Math.ceil(P.skillCd) : ''); set('dash', P.dashCd / tune.dashCooldown, false);
  set('ult', 0, P.ult >= 100, P.ult >= 100 ? 'PRONTO' : Math.floor(P.ult) + '%'); if (HUDK.ult) HUDK.ult.f.style.height = P.ult + '%'; set('pot', RUN.potions ? 0 : 1, false, RUN.potions);
}

// ---------- pausa, fim de batalha ----------
function pauseGame() {
  if (!G || G.won || G.lost || G.lvlOpen || dlgOpen()) return; G.paused = true; sfx('click');
  const st = P.st, ups = Object.keys(RUN.up).map(k => `${UPG[k].n} ${RUN.up[k]}`).join(' • ') || 'nenhum ainda';
  dlg('Pausa', `<div class="stats"><span>Vida</span><b>${Math.ceil(P.hp)}/${st.mhp}</b><span>Dano</span><b>${Math.round(st.dmg)}</b><span>Ataques/s</span><b>${st.rate.toFixed(1)}</b><span>Crítico</span><b>${Math.round(st.crit * 100)}%</b></div><p style="font-size:14px;color:var(--muted)">Dons: ${ups}</p>`,
    [['Continuar', 'gold', () => G.paused = false], [muted ? 'Som: desligado' : 'Som: ligado', '', () => { setMute(!muted); G.paused = false; }], ['Fugir para o mapa', 'red', () => { const r = loadRun(); if (r) RUN = r; G = null; scene('map'); mapPanel(); }]]);
}
function endBattle(won) {
  const ri = G.ri, fin = G.final, gold = RUN.gold - G.gold0, kills = G.kills, lv = RUN.lvl;
  if (won) {
    RUN.battles++; if (!fin && !RUN.conquered.includes(ri)) RUN.conquered.push(ri); RUN.potions = Math.min(5, RUN.potions + 1);
    if (fin) { RUN.won = true; lsDel(SAVE); setMusic('title');
      dlg('👑 A Última Coroa é sua!', `<p><b>${esc(RUN.name)}</b> da ${HOUSES[RUN.house].t} sentou no Trono de Cinzas. Os sete reinos dobram o joelho.</p><div class="stats"><span>Nível final</span><b>${lv}</b><span>Inimigos derrotados</span><b>${RUN.kills}</b><span>Tempo de jogo</span><b>${fmtT(RUN.time)}</b><span>Ouro</span><b>${RUN.gold}</b></div>`,
        [['Nova lenda', 'gold', () => { G = null; openNewGame(); }], ['Menu', '', () => { G = null; toTitle(); }]]); G.paused = true; return; }
    saveRun(); G.paused = true; MAPC = null;
    dlg('Vitória!', `<p>${REGIONS[ri].boss.n} se rendeu. <b style="color:${HOUSES[RUN.house].color}">${REGIONS[ri].n}</b> agora é seu.</p><div class="stats"><span>Ouro ganho</span><b><i class="coin"></i>${gold}</b><span>Abates</span><b>${kills}</b><span>Nível</span><b>${lv}</b><span>Poção extra</span><b>+1 ⚗</b></div>${RUN.conquered.length === tune.finalAfter ? '<p style="color:#9ad8ff"><b>O Trono de Cinzas se abriu!</b></p>' : ''}`,
      [['Acampamento', 'gold', () => { G = null; openCamp(); }], ['Mapa', '', () => { G = null; mapSel = null; scene('map'); mapPanel(); }]]);
  } else {
    G.paused = true;
    dlg('Você caiu…', `<p>Sua lenda ainda não acabou. Você volta ao mapa como estava antes desta batalha.</p><div class="stats"><span>Tempo</span><b>${fmtT(G.t)}</b><span>Abates</span><b>${kills}</b></div><p style="color:var(--muted);font-size:14px">Dica: compre melhorias no acampamento e use a esquiva (Espaço) para atravessar ataques.</p>`,
      [['Tentar de novo', 'gold', () => { const r = loadRun(); if (r) RUN = r; goBattle(ri); }], ['Mapa', '', () => { const r = loadRun(); if (r) RUN = r; G = null; scene('map'); mapPanel(); }], ['Menu', '', () => { const r = loadRun(); if (r) RUN = r; G = null; toTitle(); }]]);
  }
}
function toTitle() { scene('title'); $('bCont').style.display = loadRun() ? '' : 'none'; $('bMute').textContent = muted ? 'Som: desligado' : 'Som: ligado'; }
function help() {
  dlg('Como jogar', `<p style="text-align:left"><b>Objetivo:</b> conquiste os 6 reinos rivais e vença o Rei Cinzento no Trono de Cinzas.</p>
  <p style="text-align:left"><b>Cada batalha:</b> sobreviva às ondas até o relógio zerar. Então o rei do reino aparece: derrote-o.</p>
  <p style="text-align:left"><b>PC:</b> WASD anda • mouse mira • clique (segure) ataca • Espaço esquiva • Q / botão direito habilidade • E especial • F poção • Esc pausa • M som</p>
  <p style="text-align:left"><b>Celular:</b> arraste no lado esquerdo para andar. O herói mira sozinho no inimigo mais perto.</p>
  <p style="text-align:left"><b>Dicas:</b> áreas vermelhas no chão são ataques chegando: saia delas ou esquive através. Pegue os cristais azuis para subir de nível e escolher dons.</p>`, [['Entendi', 'gold']]);
}
$('bNew').onclick = () => { sfx('click'); if (loadRun()) dlg('Nova lenda?', '<p>Isso apaga sua lenda salva.</p>', [['Sim, começar de novo', 'red', openNewGame], ['Cancelar', '']]); else openNewGame(); };
$('bCont').onclick = () => { sfx('click'); const r = loadRun(); if (!r) return; RUN = r; MAPC = null; mapSel = null; scene('map'); mapPanel(); };
$('bHelp').onclick = () => { sfx('click'); help(); };
$('bMute').onclick = () => { setMute(!muted); $('bMute').textContent = muted ? 'Som: desligado' : 'Som: ligado'; sfx('click'); };
$('ngBack').onclick = () => { sfx('click'); toTitle(); };
$('ngGo').onclick = () => { sfx('click'); startNewGame(); };
$('mapMenu').onclick = () => { sfx('click'); saveRun(); toTitle(); };
$('hPause').onclick = () => pauseGame();
