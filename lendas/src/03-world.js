// PROTOTYPE - NOT FOR PRODUCTION
// ---------- arena de batalha: chão pintado, cenário, clima, luz ----------
const AW = 2600, AH = 2000, AM = 150; // tamanho e margem jogável
function buildArena(reg, seed) {
  seedRng(seed);
  const GS = 0.5, [gc, g] = mkCanvas(AW * GS, AH * GS); g.scale(GS, GS);
  const [b0, b1, b2] = reg.ground;
  g.fillStyle = b0; g.fillRect(0, 0, AW, AH);
  // manchas suaves de cor (aspecto pintado)
  for (let i = 0; i < 220; i++) { const x = rand(0, AW), y = rand(0, AH), r = rand(80, 320), col = pick([b1, b2, b1]); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, 0.55)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  // estradas de terra sinuosas
  for (let k = 0; k < 2; k++) {
    const pts = []; const horiz = k === 0; for (let i = 0; i <= 6; i++) { const f = i / 6; pts.push(horiz ? [f * AW, AH * (0.35 + k * 0.3) + rand(-180, 180)] : [AW * rand(0.3, 0.7) + rand(-160, 160), f * AH]); }
    for (const [w, a] of [[110, 0.18], [80, 0.35], [56, 0.7]]) { g.strokeStyle = rgba(reg.path, a); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } g.stroke(); }
    for (let i = 0; i < 160; i++) { const p = pts[Math.floor(rand(0, pts.length - 1))]; g.fillStyle = rgba(shadeH(reg.path, -30), 0.4); g.beginPath(); g.arc(p[0] + rand(-60, 60), p[1] + rand(-60, 60), rand(2, 5), 0, TAU); g.fill(); }
  }
  // detalhes: tufos, flores, rachaduras de lava, brilho de neve
  const det = reg.detail;
  for (let i = 0; i < 2600; i++) { const x = rand(0, AW), y = rand(0, AH);
    if (reg.weather === 'embers' && i % 6 === 0) { g.strokeStyle = rgba('#ff6a2a', 0.7); g.lineWidth = rand(2, 4); g.beginPath(); g.moveTo(x, y); let cx = x, cy = y; for (let j = 0; j < 4; j++) { cx += rand(-40, 40); cy += rand(-30, 30); g.lineTo(cx, cy); } g.stroke(); continue; }
    if (reg.weather === 'snow') { g.fillStyle = rgba('#ffffff', 0.6); g.fillRect(x, y, 3, 3); continue; }
    g.strokeStyle = rgba(det, 0.55); g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x - 6, y - 9); g.moveTo(x, y); g.lineTo(x, y - 12); g.moveTo(x + 4, y); g.lineTo(x + 7, y - 8); g.stroke();
    if (i % 9 === 0 && reg.weather !== 'mist') { g.fillStyle = pick(['#f4f0f0', '#f0d040', '#e870a0', '#a0c0ff']); g.beginPath(); g.arc(x + 8, y - 4, 3.5, 0, TAU); g.fill(); }
  }
  // borda escura (floresta/rocha densa fora da área)
  const vg = g.createLinearGradient(0, 0, 0, AH); const edge = shadeH(b0, -90);
  for (const [x, y, w, h, gx0, gy0, gx1, gy1] of [[0, 0, AW, AM + 60, 0, 0, 0, AM + 60], [0, AH - AM - 60, AW, AM + 60, 0, AH, 0, AH - AM - 60], [0, 0, AM + 60, AH, 0, 0, AM + 60, 0], [AW - AM - 60, 0, AM + 60, AH, AW, 0, AW - AM - 60, 0]]) { const gr = g.createLinearGradient(gx0, gy0, gx1, gy1); gr.addColorStop(0, rgba(edge, 0.95)); gr.addColorStop(1, rgba(edge, 0)); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  // cenário
  const props = [], cx = AW / 2, cy = AH / 2, kinds = [];
  for (const [k, w] of reg.props) for (let i = 0; i < w; i++) kinds.push(k);
  const solidR = k => ({ oak: 20, maple: 20, bigtree: 26, blossom: 20, pine: 16, snowpine: 16, dead: 10, palm: 10, rock: 24, snowrock: 24, ashrock: 24, crystal: 16, pillar: 16, tent: 34, banner: 4, bush: 0, mushroom: 0 })[k] || 0;
  let tries = 0; while (props.length < 70 && tries++ < 3000) {
    const x = rand(AM + 40, AW - AM - 40), y = rand(AM + 60, AH - AM - 20); if (Math.hypot(x - cx, y - cy) < 260) continue; const k = pick(kinds), s = rand(0.85, 1.25);
    if (props.some(p => Math.hypot(p.x - x, p.y - y) < 120)) continue; props.push({ kind: k, v: randi(0, 5), x, y, s, r: solidR(k) * s });
  }
  // decoração pequena sem colisão
  for (let i = 0; i < 40; i++) { const x = rand(AM, AW - AM), y = rand(AM, AH - AM); if (Math.hypot(x - cx, y - cy) < 200) continue; props.push({ kind: reg.weather === 'snow' || reg.weather === 'embers' || reg.weather === 'ash' ? 'rock' : 'bush', v: randi(0, 5), x, y, s: rand(0.5, 0.8), r: 0 }); }
  // anel de árvores/rochas na borda (fundo)
  const edgeK = kinds.filter(k => solidR(k) > 12); for (let x = 30; x < AW; x += 95) for (const y of [rand(40, 110), AH - rand(10, 60)]) props.push({ kind: pick(edgeK.length ? edgeK : kinds), v: randi(0, 5), x: x + rand(-30, 30), y, s: rand(1.1, 1.5), r: 0 });
  for (let y = 120; y < AH - 60; y += 95) for (const x of [rand(20, 100), AW - rand(20, 100)]) props.push({ kind: pick(edgeK.length ? edgeK : kinds), v: randi(0, 5), x, y: y + rand(-30, 30), s: rand(1.1, 1.5), r: 0 });
  // braseiros (luz)
  const lights = []; for (let i = 0; i < 7; i++) { let x, y, n = 0; do { x = rand(AM + 100, AW - AM - 100); y = rand(AM + 100, AH - AM - 100); } while (n++ < 30 && props.some(p => p.r && Math.hypot(p.x - x, p.y - y) < 80)); lights.push({ x, y, r: 16 }); }
  return { ground: gc, GS, props, lights, reg };
}
// obstáculos sólidos (círculos)
function solidPush(A, e) { for (const p of A.props) { if (!p.r) continue; const dx = e.x - p.x, dy = (e.y - p.y) * 1.4, d = Math.hypot(dx, dy), m = p.r + e.r * 0.8; if (d < m && d > 0.01) { e.x += dx / d * (m - d); e.y += dy / d * (m - d) / 1.4; } } for (const l of A.lights) { const d = Math.hypot(e.x - l.x, e.y - l.y), m = 14 + e.r * 0.7; if (d < m && d > 0.01) { e.x += (e.x - l.x) / d * (m - d); e.y += (e.y - l.y) / d * (m - d); } } e.x = clamp(e.x, AM, AW - AM); e.y = clamp(e.y, AM + 20, AH - AM); }
function drawBrazier(c, l, t) {
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); ell(c, l.x, l.y, 16, 6); c.fill();
  cel(c, c => { c.moveTo(l.x - 14, l.y - 26); c.lineTo(l.x + 14, l.y - 26); c.lineTo(l.x + 8, l.y - 14); c.lineTo(l.x - 8, l.y - 14); c.closePath(); }, '#5a5058', { x0: l.x + 2 });
  cel(c, c => { c.rect(l.x - 3, l.y - 15, 6, 15); }, '#3a3438', { flat: true });
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const f = Math.sin(t * 9 + i * 2) * 3, h = 22 + Math.sin(t * 7 + i) * 5; const gr = c.createRadialGradient(l.x + f * 0.5, l.y - 30, 0, l.x, l.y - 34, h); gr.addColorStop(0, 'rgba(255,240,180,.9)'); gr.addColorStop(0.4, 'rgba(255,140,40,.6)'); gr.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(l.x - 11, l.y - 26); c.quadraticCurveTo(l.x - 12 + f, l.y - 40, l.x + f, l.y - 30 - h); c.quadraticCurveTo(l.x + 12 + f, l.y - 40, l.x + 11, l.y - 26); c.fill(); }
  c.restore();
}
// clima em coordenadas de tela
const weather = [];
function weatherTick(reg, dt, camDX, camDY) {
  const want = { snow: 130, embers: 70, pollen: 50, fireflies: 45, mist: 14, ash: 90, dust: 40 }[reg.weather] || 0;
  while (weather.length < want) weather.push(newWeather(reg.weather, true));
  for (const p of weather) { p.x += (p.vx - camDX) * dt; p.y += (p.vy - camDY) * dt; p.t += dt; if (p.x < -60) p.x += W + 120; if (p.x > W + 60) p.x -= W + 120; if (p.y < -60) p.y += H + 120; if (p.y > H + 60) p.y -= H + 120; }
}
function newWeather(k, any) {
  const p = { k, x: vr(0, W), y: vr(0, H), t: vr(0, 10), vx: 0, vy: 0, s: 1 };
  if (k === 'snow') { p.vx = vr(-30, 10); p.vy = vr(40, 90); p.s = vr(1.5, 4); }
  else if (k === 'embers') { p.vx = vr(-20, 20); p.vy = vr(-70, -30); p.s = vr(1.5, 3.5); }
  else if (k === 'ash') { p.vx = vr(-40, -10); p.vy = vr(15, 45); p.s = vr(2, 4); }
  else if (k === 'pollen' || k === 'dust') { p.vx = vr(10, 40); p.vy = vr(-10, 10); p.s = vr(1.5, 3); }
  else if (k === 'fireflies') { p.vx = vr(-15, 15); p.vy = vr(-15, 15); p.s = vr(2, 3.5); }
  else if (k === 'mist') { p.vx = vr(8, 22); p.vy = vr(-4, 4); p.s = vr(120, 260); }
  return p;
}
function drawWeather(c, reg) {
  for (const p of weather) {
    if (p.k === 'snow') { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(p.x + Math.sin(p.t * 2) * 6, p.y, p.s, 0, TAU); c.fill(); }
    else if (p.k === 'ash') { c.fillStyle = 'rgba(200,210,220,.5)'; c.fillRect(p.x, p.y, p.s, p.s); }
    else if (p.k === 'embers' || p.k === 'fireflies') { const a = p.k === 'fireflies' ? 0.5 + Math.sin(p.t * 3) * 0.5 : 0.8; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p.x, p.y, p.s * 5, p.k === 'embers' ? '#ff8030' : '#d0ff70', a * 0.7); c.fillStyle = p.k === 'embers' ? '#ffd080' : '#f0ffb0'; c.globalAlpha = a; c.beginPath(); c.arc(p.x, p.y, p.s * 0.6, 0, TAU); c.fill(); c.restore(); }
    else if (p.k === 'pollen' || p.k === 'dust') { c.fillStyle = p.k === 'pollen' ? 'rgba(255,240,170,.6)' : 'rgba(220,190,150,.45)'; c.beginPath(); c.arc(p.x, p.y + Math.sin(p.t * 1.5) * 5, p.s, 0, TAU); c.fill(); }
    else if (p.k === 'mist') { const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); gr.addColorStop(0, 'rgba(220,220,240,.10)'); gr.addColorStop(1, 'rgba(220,220,240,0)'); c.fillStyle = gr; c.fillRect(p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
  }
}
// luz: escurece a cena e abre buracos de luz (camada em tela)
let lightCv = null, lightC = null;
function drawLighting(c, reg, lights, dark) {
  if (dark <= 0.01) return;
  if (!lightCv || lightCv.width !== cv.width || lightCv.height !== cv.height) { [lightCv, lightC] = mkCanvas(cv.width, cv.height); }
  const L = lightC; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, lightCv.width, lightCv.height);
  L.fillStyle = `rgba(8,4,20,${dark})`; L.fillRect(0, 0, lightCv.width, lightCv.height);
  L.globalCompositeOperation = 'destination-out';
  for (const l of lights) { const r = l.r * DPR; const gr = L.createRadialGradient(l.x * DPR, l.y * DPR, 0, l.x * DPR, l.y * DPR, r); gr.addColorStop(0, `rgba(0,0,0,${l.a || 1})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = gr; L.fillRect(l.x * DPR - r, l.y * DPR - r, r * 2, r * 2); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(lightCv, 0, 0); c.restore();
  // brilho quente/frio das luzes
  c.save(); c.globalCompositeOperation = 'lighter'; for (const l of lights) if (l.col) { const gr = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.6); gr.addColorStop(0, rgba(l.col, 0.16 * (l.a || 1))); gr.addColorStop(1, rgba(l.col, 0)); c.fillStyle = gr; c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); } c.restore();
}
