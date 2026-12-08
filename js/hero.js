// Lâminas do Firmamento — modelo do personagem principal (estilo anime), roupas visíveis e prévia 3D
'use strict';

const HERO_DEFAULT = { hair: '#2a2228', coat: '#2a3a5a', hairStyle: 'espetado', eyes: '#3a6ad0', trim: '#c8a040' };
function heroLook(look) { return Object.assign({}, HERO_DEFAULT, look || {}); }

const _up = new THREE.Vector3(0, 1, 0);
// cone apontando na direção d (para mechas de cabelo)
function spike(parent, mat, ox, oy, oz, dx, dy, dz, len, rad) {
  const d = new THREE.Vector3(dx, dy, dz).normalize();
  const m = new THREE.Mesh(geo('cone'), mat); m.scale.set(rad, len, rad * 0.8);
  m.quaternion.setFromUnitVectors(_up, d);
  m.position.set(ox + d.x * len * 0.45, oy + d.y * len * 0.45, oz + d.z * len * 0.45);
  m.castShadow = true; parent.add(m); return m;
}

// contorno preto (casco invertido), típico de anime
function addOutlines(root, thick) {
  const om = new THREE.MeshBasicMaterial({ color: '#0c0a10', side: THREE.BackSide });
  const list = [];
  root.traverse((o) => { if (o.isMesh && !o.userData.noOutline && o.material && o.material.isMeshToonMaterial && !o.material.transparent) list.push(o); });
  for (const o of list) {
    const s = o.scale, mn = Math.min(s.x, s.y, s.z), av = (s.x + s.y + s.z) / 3;
    if (mn < 0.035) continue;
    const k = 1 + Math.min(0.22, (thick || 0.016) / av);
    const c = new THREE.Mesh(o.geometry, om); c.scale.setScalar(k); c.userData.noOutline = true; o.add(c);
  }
}

function heroModel(lookIn, style, opts) {
  opts = opts || {};
  const L = heroLook(lookIn);
  const g = new THREE.Group(); g.userData.mats = []; g.userData.blades = [];
  const M = (c, o) => { const m = toon(c, o); g.userData.mats.push(m); return m; };
  const main = M(L.coat), dark = M(shade(L.coat, -38)), light = M(shade(L.coat, 22)), trim = M(L.trim, { emissive: new THREE.Color(shade(L.trim, -70)) });
  const skin = M('#f0c49e'), hairM = M(L.hair), hairD = M(shade(L.hair, -25));
  const under = M('#1d1b24'), pants = M(style === 'veu' ? '#e8e2f0' : '#22202a'), boot = M('#17151b'), bootT = M('#3a3440'), glove = M('#1a181e');
  const metal = M('#b8c0cc'), metalD = M('#7a8290'), leather = M('#5a3c26');

  const body = new THREE.Group(); body.position.y = 0.92; g.add(body);
  // ---- pernas ----
  const legs = [];
  for (const z of [0.1, -0.1]) {
    const Lg = new THREE.Group(); Lg.position.set(0, -0.02, z); body.add(Lg);
    mesh('box', pants, .15, .5, .15, 0, -.25, 0, Lg);
    mesh('box', pants, .13, .42, .13, 0, -.62, 0, Lg);
    mesh('box', boot, .15, .3, .15, 0, -.72, 0, Lg);
    mesh('box', bootT, .17, .06, .17, 0, -.58, 0, Lg);
    mesh('box', boot, .26, .09, .16, .05, -.865, 0, Lg);
    if (style === 'placas') { mesh('box', metal, .06, .22, .14, .07, -.62, 0, Lg); mesh('sph', metalD, .12, .1, .14, .07, -.45, 0, Lg); }
    legs.push(Lg);
  }
  // ---- tronco ----
  const chest = new THREE.Group(); body.add(chest);
  const fem = !!opts.female; if (fem) chest.scale.set(.88, 1, .86);
  mesh('torso', under, .34, .56, .26, 0, .3, 0, chest);
  const coatTorso = mesh('torso', style === 'cota' ? metalD : style === 'veu' ? M('#f2eef8') : main, .37, .56, .29, 0, .3, 0, chest);
  void coatTorso;
  mesh('box', dark, .02, .48, .05, .145, .3, 0, chest); // abertura frontal
  // cinto
  mesh('cyl', leather, .33, .07, .27, 0, .03, 0, chest);
  mesh('box', trim, .03, .06, .07, .165, .03, 0, chest);
  // pescoço e gola
  mesh('cyl', skin, .1, .1, .1, 0, .61, 0, chest);
  const tails = [];
  const addTail = (x, z, w, len, mat, back, flare) => {
    const T2 = new THREE.Group(); T2.position.set(x, .03, z); body.add(T2);
    mesh('box', mat, .04, len, w, 0, -len / 2, 0, T2);
    mesh('box', trim, .045, .025, w, 0, -len + .012, 0, T2);
    T2.rotation.z = back ? -flare : flare * .6; T2.rotation.x = z > 0 ? -.08 : .08;
    tails.push({ g: T2, back, base: T2.rotation.z }); return T2;
  };
  if (style === 'gibao') {
    const sk = mesh('cone', main, .5, .34, .4, 0, -.12, 0, body); sk.rotation.x = Math.PI;
    mesh('box', light, .38, .04, .3, 0, .55, 0, chest);
  } else if (style === 'cota') {
    mesh('box', main, .3, .4, .3, .02, .33, 0, chest); // colete
    mesh('box', dark, .31, .05, .31, .02, .52, 0, chest);
    const sp = mesh('sph', metal, .2, .14, .2, 0, .56, -.22, chest); sp.rotation.x = .5; // ombreira esquerda
    mesh('box', leather, .1, .1, .05, .1, .0, .15, chest); mesh('box', leather, .1, .1, .05, .1, .0, -.15, chest);
    const sk = mesh('cone', dark, .46, .26, .36, 0, -.1, 0, body); sk.rotation.x = Math.PI;
  } else if (style === 'sobretudo' || style === 'manto') {
    // gola alta aberta
    for (const k of [1, -1]) { const c = mesh('box', main, .05, .18, .16, .06, .64, .1 * k, chest); c.rotation.x = .35 * k; c.rotation.z = .15; mesh('box', trim, .055, .18, .02, .06, .64, .17 * k, chest).rotation.x = .35 * k; }
    mesh('box', main, .18, .17, .3, -.06, .62, 0, chest);
    // faixas douradas do casaco
    for (const k of [1, -1]) mesh('box', trim, .02, .46, .02, .15, .3, .05 * k, chest);
    const len = style === 'sobretudo' ? .66 : .38;
    addTail(.08, .1, .13, len, main, false, .05); addTail(.08, -.1, .13, len, main, false, .05);
    addTail(-.06, .08, .15, len + .04, main, true, .1); addTail(-.06, -.08, .15, len + .04, main, true, .1);
    if (style === 'manto') {
      const capeG = new THREE.Group(); capeG.position.set(-.15, .58, 0); chest.add(capeG);
      const capeM = M(shade(L.coat, -20)); mesh('box', capeM, .04, 1.05, .46, 0, -.52, 0, capeG); mesh('box', trim, .045, .03, .46, 0, -1.04, 0, capeG);
      capeG.rotation.z = -.08; g.userData.cape = capeG;
      const hood = mesh('sph', capeM, .3, .18, .34, -.12, .66, 0, chest); hood.rotation.z = -.4;
    }
  } else if (style === 'placas') {
    mesh('box', metal, .26, .34, .32, .05, .36, 0, chest);
    mesh('box', metalD, .27, .05, .33, .05, .2, 0, chest);
    mesh('box', trim, .02, .26, .03, .18, .38, 0, chest);
    for (const k of [1, -1]) { const sp = mesh('sph', metal, .24, .16, .24, 0, .56, .24 * k, chest); sp.rotation.x = -.5 * k; mesh('sph', trim, .06, .06, .06, .05, .6, .3 * k, chest); }
    for (const [x, z] of [[.12, .09], [.12, -.09], [-.1, .1], [-.1, -.1]]) addTail(x, z, .14, .24, metal, x < 0, .04);
  } else if (style === 'veu') {
    const robe = mesh('cone', M('#f2eef8'), .62, 1.0, .55, 0, -.4, 0, body); robe.rotation.x = Math.PI;
    mesh('cyl', M('#e86a9a'), .36, .08, .3, 0, .08, 0, chest);
    addTail(-.1, 0, .2, .9, M('#e86a9a'), true, .14);
    for (let i = 0; i < 6; i++) mesh('sph', M('#ffb0cc'), .05, .02, .07, .14, .5 - i * .1, (i % 2 ? .06 : -.05), chest);
  }
  // bainhas nas costas (espadas e katanas)
  const wt = opts.weapon;
  if (wt === 'espada' || wt === 'katana') {
    const sheaths = opts.dual ? [.55, -.55] : [.6];
    for (const a of sheaths) { const sg = new THREE.Group(); sg.position.set(-.19, .3, 0); sg.rotation.x = a; chest.add(sg); mesh('box', M('#141218'), .06, .86, .09, 0, 0, 0, sg); mesh('box', trim, .065, .06, .095, 0, -.42, 0, sg); mesh('box', trim, .065, .04, .095, 0, .4, 0, sg); }
    if (!opts.dual) { const strap = mesh('box', leather, .36, .04, .02, 0, .32, 0, chest); strap.rotation.x = .75; strap.scale.set(.02, .62, .04); strap.position.set(.16, .32, 0); }
  }
  // acessório (pingente)
  if (opts.accessory) { mesh('oct', new THREE.MeshBasicMaterial({ color: opts.accessory }), .05, .07, .05, .18, .45, 0, chest).userData.noOutline = true; }

  // ---- braços ----
  const mkArm = (z) => {
    const A = new THREE.Group(); A.position.set(0, .54, z); chest.add(A);
    const sleeve = style === 'cota' ? under : style === 'veu' ? M('#f2eef8') : main;
    mesh('box', sleeve, .12, .3, .12, 0, -.14, 0, A);
    mesh('box', sleeve, .11, .26, .11, 0, -.38, 0, A);
    mesh('box', style === 'placas' ? metal : trim, .125, .04, .125, 0, -.46, 0, A);
    mesh('box', glove, .1, .1, .11, 0, -.53, 0, A);
    if (style === 'placas') mesh('box', metal, .13, .18, .13, 0, -.38, 0, A);
    const W = new THREE.Group(); W.position.set(0, -.55, 0); A.add(W);
    return [A, W];
  };
  const [rArm, rW] = mkArm(.24), [lArm, lW] = mkArm(-.24);

  // ---- cabeça ----
  const head = new THREE.Group(); head.position.y = .84; head.scale.setScalar(1.16); chest.add(head);
  mesh('sph', skin, .33, .36, .32, 0, 0, 0, head);
  mesh('box', skin, .12, .1, .16, .07, -.1, 0, head); // queixo
  const eyeW = new THREE.MeshBasicMaterial({ color: '#ffffff' }), iris = new THREE.MeshBasicMaterial({ color: L.eyes }), pupil = new THREE.MeshBasicMaterial({ color: '#0a0a14' }), lash = new THREE.MeshBasicMaterial({ color: '#141018' });
  for (const k of [1, -1]) {
    const E = new THREE.Group(); E.position.set(.148, -.005, .062 * k); E.rotation.y = -.38 * k; head.add(E);
    const add = (mt, sx, sy, sz, x, y, z) => { const m = mesh('box', mt, sx, sy, sz, x, y, z, E); m.castShadow = false; m.userData.noOutline = true; return m; };
    add(eyeW, .012, .07, .058, 0, 0, 0);
    add(iris, .014, .06, .036, .001, -.004, 0);
    add(pupil, .016, .03, .018, .002, -.008, 0);
    add(eyeW, .018, .016, .012, .003, .016, .008 * k);
    add(lash, .016, .014, .066, .002, .038, -.004 * k);
    const brow = add(M(shade(L.hair, -20)), .014, .014, .06, .004, .075, 0); brow.rotation.x = .22 * k;
  }
  { const mo = mesh('box', M('#b0606a'), .012, .008, .032, .158, -.1, 0, head); mo.userData.noOutline = true; mo.castShadow = false; }
  for (const k of [1, -1]) mesh('sph', skin, .05, .08, .04, 0, -.01, .16 * k, head); // orelhas
  // ---- cabelo ----
  const hs = L.hairStyle;
  const cap = mesh('sph', hairM, .37, .31, .36, -.025, .055, 0, head); void cap;
  mesh('sph', hairM, .3, .3, .34, -.08, -.02, 0, head);
  if (hs === 'solto') {
    // cabelo longo e liso, caindo pelas costas
    mesh('sph', hairM, .39, .34, .38, -.03, .05, 0, head);
    const back = new THREE.Group(); back.position.set(-.1, .02, 0); head.add(back); g.userData.ponytail = back;
    mesh('box', hairM, .1, .5, .34, -.04, -.22, 0, back);
    mesh('box', hairD, .09, .2, .3, -.05, -.52, 0, back);
    const tip = mesh('cone', hairD, .3, .16, .09, -.05, -.68, 0, back); tip.rotation.x = Math.PI; tip.scale.set(.09, .16, .3);
    for (const k of [1, -1]) { mesh('box', hairM, .08, .36, .07, .07, -.14, .165 * k, head); const lk = mesh('cone', hairD, .07, .12, .06, .07, -.38, .165 * k, head); lk.rotation.x = Math.PI; }
    for (const [z, rz] of [[.09, .5], [.03, .35], [-.04, .3], [-.1, .45]]) { const b = spike(head, hairM, .12, .12, z, .7, -1, z * 1.6, .13, .075); void rz; void b; }
    mesh('box', trim, .05, .05, .1, -.02, .16, -.14, head); // presilha
  } else {
  const spikesBack = hs === 'curto' ? 7 : 11;
  for (let i = 0; i < spikesBack; i++) {
    const t = i / (spikesBack - 1), az = (t - .5) * 2.7, el = (i % 2 ? .22 : -.28) + (hs === 'franja' ? -.25 : 0);
    const dx = -Math.cos(az) * Math.cos(el), dz = Math.sin(az) * Math.cos(el), dy = Math.sin(el);
    const len = (hs === 'curto' ? .14 : hs === 'franja' ? .2 : .24) + (i % 3) * .03;
    spike(head, i % 2 ? hairM : hairD, dx * .12 - .03, .05 + dy * .05, dz * .12, dx, dy, dz, len, .09);
  }
  for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * 2.2; spike(head, i % 2 ? hairD : hairM, .02, .16, Math.sin(a) * .1, -1, .5, Math.sin(a) * .55, hs === 'curto' ? .14 : .2, .09); }
  // franja
  const bangs = hs === 'franja' ? [[.07, .13, 1.4], [.0, .15, 1.6], [-.07, .12, 1.3], [.11, .1, 1.1]] : hs === 'curto' ? [[.06, .1, .7], [-.02, .1, .7], [-.08, .09, .6]] : [[.08, .14, .9], [.02, .15, 1.0], [-.04, .15, 1.0], [-.1, .13, .85], [.12, .1, .7]];
  for (const [z, len, tilt] of bangs) {
    const side = hs === 'franja' ? .35 : z * 2;
    spike(head, hairM, .1, .1, z, .45, -tilt, side, len, .07);
  }
  // mechas laterais
  for (const k of [1, -1]) spike(head, hairD, .04, .02, .15 * k, .15, -1, .25 * k, hs === 'longo' ? .3 : .19, .07);
  if (hs === 'longo') {
    const tail = new THREE.Group(); tail.position.set(-.17, .05, 0); head.add(tail); g.userData.ponytail = tail;
    mesh('sph', trim, .06, .06, .06, 0, 0, 0, tail);
    for (let i = 0; i < 5; i++) mesh('sph', i % 2 ? hairD : hairM, .11 - i * .012, .14, .11 - i * .012, -.03 - i * .02, -.08 - i * .11, 0, tail);
  }
  }
  if (fem && style !== 'veu' && style !== 'gibao') { const sk = mesh('cone', dark, .5, .36, .42, 0, -.13, 0, body); sk.rotation.x = Math.PI; mesh('cyl', trim, .5, .02, .42, 0, -.3, 0, body).scale.set(.5, .02, .42); }
  addOutlines(g, 0.014);
  Object.assign(g.userData, { body, legs, rArm, lArm, rW, lW, head, chest, tails, h: 1.9, human: true, hero: true });
  return g;
}

function heroKey(look, style, weapon, dual, acc) { const L = heroLook(look); return ['h', L.hair, L.coat, L.hairStyle, L.eyes, L.trim, style, weapon, dual ? 1 : 0, acc || ''].join('|'); }

function playerHeroParams() {
  const acc = gearBy(P.equip.acessorio);
  return { look: P.look, style: armorStyle(armor()), weapon: wType(), dual: dualActive(), accessory: acc ? (acc.bonus && acc.bonus.str ? '#ff6a4a' : '#6ad8ff') : null };
}
function buildHero(p) {
  const g = heroModel(p.look, p.style, p); if (p.female) g.scale.setScalar(0.93);
  setWeapon(g, 'r', p.weapon === 'punhos' ? 'punhos' : p.weapon);
  if (p.dual) setWeapon(g, 'l', 'espada');
  else if (p.weapon === 'punhos') setWeapon(g, 'l', 'punhos');
  return g;
}

// animação extra do herói (casaco, capa, rabo de cavalo, respiração)
function animHeroExtra(g, speed, st) {
  const u = g.userData; if (!u.hero) return;
  const sway = Math.sin(G.t * 9) * .05 * speed;
  for (const t of u.tails) t.g.rotation.z = t.base + (t.back ? -speed * .55 - Math.abs(sway) : -speed * .25) + (st === 'art' ? (t.back ? -.5 : -.2) : 0) + Math.sin(G.t * 2 + t.base * 10) * .02;
  if (u.cape) u.cape.rotation.z = -.08 - speed * .6 - (st === 'art' ? .5 : 0) + Math.sin(G.t * 7) * .04 * (speed + .2);
  if (u.ponytail) u.ponytail.rotation.z = .1 - speed * .5 + Math.sin(G.t * 6) * .08;
  u.chest.scale.y = 1 + Math.sin(G.t * 2.2) * .008;
}

// ---------- prévia 3D (menu de aparência e criação) ----------
const Preview = {
  canvas: null, renderer: null, scene: null, camera: null, model: null, key: '', src: null, rot: 0.35, drag: null, running: false,
  ensure() {
    if (this.renderer) return true;
    try {
      this.canvas = document.createElement('canvas'); this.canvas.className = 'pvcanvas';
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    } catch (e) { this.renderer = null; return false; }
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 0.75, 0.1, 30);
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#4a4a60', 0.7));
    const d = new THREE.DirectionalLight('#fff4e0', 0.8); d.position.set(3, 5, 4); this.scene.add(d);
    const r = new THREE.DirectionalLight('#9ad0ff', 0.5); r.position.set(-4, 3, -3); this.scene.add(r);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.75, .8, .08, 40), new THREE.MeshBasicMaterial({ color: '#7cc8ff', transparent: true, opacity: .25 })); base.position.y = -.04; this.scene.add(base);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.8, .84, 48), new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: .7 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .002; this.scene.add(ring);
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => { this.drag = e.clientX; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => { if (this.drag != null) { this.rot += (e.clientX - this.drag) * 0.012; this.drag = e.clientX; } });
    c.addEventListener('pointerup', () => { this.drag = null; });
    return true;
  },
  attach(slot, src) {
    this.src = src; if (!this.ensure()) { slot.textContent = 'Prévia indisponível (WebGL).'; return; }
    slot.appendChild(this.canvas);
    const w = slot.clientWidth || 240, h = slot.clientHeight || 320;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (!this.running) { this.running = true; requestAnimationFrame((t) => this.loop(t)); }
  },
  loop() {
    if (!this.canvas.isConnected) { this.running = false; return; }
    const p = this.src(); const k = heroKey(p.look, p.style, p.weapon, p.dual, p.accessory) + (p.female ? 'f' : '');
    if (k !== this.key) { if (this.model) { this.scene.remove(this.model); for (const m of this.model.userData.mats) m.dispose(); } this.model = buildHero(p); this.scene.add(this.model); this.key = k; }
    if (this.drag == null) this.rot += 0.006;
    this.model.rotation.y = this.rot;
    const u = this.model.userData;
    u.body.position.y = 0.92 + Math.sin(performance.now() / 600) * .008;
    u.rArm.rotation.set(0, 0, .2); u.lArm.rotation.set(0, 0, .12); u.rW.rotation.set(0, 0, -1.2); u.lW.rotation.set(0, 0, -1.2);
    const save = G.t; G.t = performance.now() / 1000; animHeroExtra(this.model, 0, null); G.t = save;
    this.camera.position.set(4.3, 1.35, 0); this.camera.lookAt(0, 1.02, 0);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((t) => this.loop(t));
  },
};
