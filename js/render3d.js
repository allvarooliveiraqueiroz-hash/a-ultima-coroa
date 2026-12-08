// Lâminas do Firmamento — mundo em 3D (Three.js) com câmera em 3ª pessoa e visual cel-shaded
'use strict';

const U = 1 / TILE; // pixels do mundo -> unidades 3D (1 tile = 1 unidade)

// ---------- materiais e geometrias ----------
let GRAD = null;
function toon(c, o) {
  if (!GRAD) { GRAD = new THREE.DataTexture(new Uint8Array([90, 160, 225]), 3, 1, THREE.LuminanceFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; }
  return new THREE.MeshToonMaterial(Object.assign({ color: new THREE.Color(c), gradientMap: GRAD }, o || {}));
}
const SMAT = {};
function smat(c) { return SMAT[c] || (SMAT[c] = toon(c)); }
const GEO = {};
function geo(k) {
  if (GEO[k]) return GEO[k];
  const mk = {
    box: () => new THREE.BoxGeometry(1, 1, 1), sph: () => new THREE.SphereGeometry(0.5, 16, 12), cyl: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
    cone: () => new THREE.ConeGeometry(0.5, 1, 14), ico: () => new THREE.IcosahedronGeometry(0.5, 0), oct: () => new THREE.OctahedronGeometry(0.5, 0),
    roof: () => { const g = new THREE.ConeGeometry(0.5, 1, 4); g.rotateY(Math.PI / 4); return g; },
    plane: () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; },
    trunk: () => new THREE.CylinderGeometry(0.09, 0.14, 1, 7), torso: () => new THREE.CylinderGeometry(0.5, 0.4, 1, 12), crown: () => new THREE.IcosahedronGeometry(0.5, 1),
  }[k];
  return (GEO[k] = mk());
}
function mesh(k, mat, sx, sy, sz, x, y, z, parent) {
  const m = new THREE.Mesh(geo(k), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true;
  if (parent) parent.add(m); return m;
}

// ---------- armas ----------
function buildWeapon(type, owner) {
  const g = new THREE.Group();
  const blade = toon('#e4ebf5'), metal = toon('#8a909c'), wood = toon('#6a4a2a'), gold = toon('#c8a040'), dark = toon('#24222c');
  owner.userData.mats.push(blade, metal, wood, gold, dark); owner.userData.blades.push(blade);
  switch (type) {
    case 'katana': mesh('box', dark, .24, .05, .05, .02, 0, 0, g); mesh('cyl', gold, .1, .02, .1, .15, 0, 0, g).rotation.z = Math.PI / 2; mesh('box', blade, .95, .025, .06, .63, .01, 0, g).rotation.z = .05; break;
    case 'florete': mesh('box', dark, .16, .05, .05, 0, 0, 0, g); mesh('sph', gold, .12, .12, .12, .1, 0, 0, g); mesh('box', blade, .95, .022, .028, .62, 0, 0, g); break;
    case 'adaga': mesh('box', dark, .14, .05, .05, 0, 0, 0, g); mesh('box', gold, .03, .03, .14, .08, 0, 0, g); mesh('box', blade, .38, .03, .07, .28, 0, 0, g); break;
    case 'machado': mesh('box', wood, 1.05, .05, .05, .42, 0, 0, g); mesh('box', blade, .12, .4, .04, .86, .1, 0, g); mesh('box', metal, .14, .12, .06, .86, -.08, 0, g); break;
    case 'lanca': mesh('box', wood, 1.7, .04, .04, .55, 0, 0, g); { const t = mesh('cone', blade, .1, .32, .1, 1.55, 0, 0, g); t.rotation.z = -Math.PI / 2; } break;
    case 'maca': mesh('box', wood, .65, .05, .05, .25, 0, 0, g); mesh('ico', metal, .26, .26, .26, .62, 0, 0, g); owner.userData.blades.push(metal); break;
    case 'punhos': mesh('sph', metal, .17, .15, .15, .02, 0, 0, g); owner.userData.blades.push(metal); break;
    default: mesh('box', dark, .16, .05, .05, 0, 0, 0, g); mesh('box', gold, .04, .04, .24, .09, 0, 0, g); mesh('box', blade, .88, .03, .085, .54, 0, 0, g); mesh('box', blade, .08, .03, .05, 1.0, 0, 0, g).rotation.y = Math.PI / 4;
  }
  return g;
}
function setWeapon(g, side, type) {
  const W = side === 'l' ? g.userData.lW : g.userData.rW; if (!W) return;
  while (W.children.length) W.remove(W.children[0]);
  if (type) W.add(buildWeapon(type, g));
}

// ---------- humanoide (jogador, NPCs, aliados, cavaleiros) ----------
function humanoid(o) {
  const g = new THREE.Group(); g.userData.mats = []; g.userData.blades = [];
  const M = (c) => { const m = toon(c); g.userData.mats.push(m); return m; };
  const body = new THREE.Group(); body.position.y = 0.85; g.add(body);
  const coat = M(o.body), dark = M(shade(o.body, -40)), skin = M(o.skin || '#f3d0ae'), hair = M(o.hair || '#2a2228'), leg = M(o.leg || '#262330'), boot = M('#1c1a20');
  const legs = [];
  for (const z of [0.11, -0.11]) { const L = new THREE.Group(); L.position.set(0, -0.05, z); body.add(L); mesh('box', leg, .15, .62, .15, 0, -.31, 0, L); mesh('box', boot, .25, .14, .17, .04, -.68, 0, L); legs.push(L); }
  mesh('cyl', coat, .46, .58, .34, 0, .27, 0, body);
  const skirt = mesh('cone', dark, .66, .62, .52, 0, -.14, 0, body); skirt.rotation.x = Math.PI;
  mesh('cyl', M(o.belt || '#3a2a1a'), .48, .07, .36, 0, 0, 0, body);
  mesh('box', dark, .06, .3, .3, .2, .3, 0, body); // gola do casaco
  const head = new THREE.Group(); head.position.y = 0.72; body.add(head);
  mesh('sph', skin, .36, .38, .36, 0, 0, 0, head);
  mesh('sph', hair, .4, .3, .41, -.04, .09, 0, head);
  for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.4; const c = mesh('cone', hair, .13, .3, .13, -.13, .06 + Math.cos(a) * .06, Math.sin(a) * .15, head); c.rotation.set(Math.sin(a) * 0.9, 0, Math.PI / 2 + 0.35); }
  mesh('box', hair, .12, .1, .34, .13, .14, 0, head); // franja
  const eye = M(o.eye || '#2a3a6a');
  for (const z of [0.075, -0.075]) mesh('box', eye, .02, .08, .055, .175, -.01, z, head);
  const mkArm = (z) => { const A = new THREE.Group(); A.position.set(0, .5, z); body.add(A); mesh('box', coat, .13, .46, .13, 0, -.21, 0, A); mesh('sph', skin, .12, .12, .12, 0, -.47, 0, A); const W = new THREE.Group(); W.position.set(0, -.49, 0); A.add(W); return [A, W]; };
  const [rArm, rW] = mkArm(0.3), [lArm, lW] = mkArm(-0.3);
  Object.assign(g.userData, { body, legs, rArm, lArm, rW, lW, head, h: 1.85, human: true });
  return g;
}

// ---------- criaturas ----------
function creature(e) {
  const s = e.shape, c = e.color;
  if (['knight', 'human', 'mummy', 'golem', 'treant', 'queen', 'king'].includes(s)) {
    const g = humanoid({ body: c, hair: s === 'human' ? '#3a2a20' : shade(c, -35), skin: s === 'human' ? '#e8c0a0' : shade(c, 30), leg: shade(c, -50), eye: '#ff3a3a' });
    const M = (col, o) => { const m = toon(col, o); g.userData.mats.push(m); return m; };
    const hd = g.userData.head, body = g.userData.body;
    if (s === 'knight') { mesh('box', M(shade(c, 20)), .44, .42, .42, 0, .02, 0, hd); mesh('box', M('#111'), .02, .05, .3, .225, .02, 0, hd); }
    if (s === 'golem') { mesh('box', M(shade(c, 10)), .5, .46, .46, 0, 0, 0, hd); for (const z of [.38, -.38]) mesh('box', M(shade(c, -15)), .4, .34, .34, 0, .5, z, body); }
    if (s === 'treant') { mesh('crown', M('#3f8a3c'), .9, .7, .9, -.05, .45, 0, hd); mesh('crown', M('#5aa84a'), .55, .45, .55, .12, .7, .1, hd); }
    if (s === 'mummy') for (let i = 0; i < 4; i++) mesh('box', M(shade(c, -20)), .5, .03, .38, 0, .5 - i * .14, 0, body).rotation.x = (i % 2 ? .2 : -.2);
    if (s === 'queen' || s === 'king') {
      const robe = mesh('cone', M(shade(c, -15)), 1.0, 1.3, 1.0, 0, -.25, 0, body); robe.rotation.x = Math.PI;
      const gold = M('#ffd84a', { emissive: new THREE.Color('#5a4000') });
      mesh('cyl', gold, .34, .14, .34, 0, .25, 0, hd); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; mesh('cone', gold, .07, .16, .07, Math.cos(a) * .15, .38, Math.sin(a) * .15, hd); }
      if (s === 'king') mesh('sph', M('#14121f'), .37, .39, .37, .02, 0, 0, hd);
    }
    if (s === 'knight' || s === 'human' || s === 'king') setWeapon(g, 'r', s === 'king' ? 'espada' : (e.weapon || 'espada'));
    const sc = clamp(e.r / 14, 0.85, 2.1) * (s === 'golem' ? 1.08 : 1);
    g.scale.setScalar(sc);
    g.userData.h = 1.85 * sc;
    return g;
  }
  const g = new THREE.Group(); g.userData.mats = []; g.userData.blades = [];
  const M = (col, o) => { const m = toon(col, o); g.userData.mats.push(m); return m; };
  const R = Math.min(e.r * U * 1.35, 1.25), body = new THREE.Group(); g.add(body); g.userData.body = body;
  const base = M(c), dark = M(shade(c, -40)), light = M(shade(c, 35)), eye = new THREE.MeshBasicMaterial({ color: '#ff3030' });
  const eyes = (x, y, z, sz) => { for (const k of [1, -1]) mesh('sph', eye, sz, sz, sz, x, y, z * k, body); };
  if (['boar', 'frog', 'crab', 'beetle', 'wolf'].includes(s)) {
    const long = s === 'wolf' ? 1.25 : 1, flat = s === 'frog' || s === 'crab' ? 0.7 : 1;
    mesh('sph', base, 2.2 * R * long, 1.4 * R * flat, 1.5 * R * (s === 'crab' ? 1.5 : 1), 0, 1.0 * R * flat, 0, body);
    const hx = 1.25 * R * long;
    mesh('sph', light, 1.1 * R, 1.0 * R, 1.0 * R, hx, 1.15 * R * flat, 0, body);
    eyes(hx + .45 * R, 1.35 * R * flat, .25 * R, .16 * R);
    const legs = [];
    for (const [lx, lz] of [[.7, .5], [.7, -.5], [-.7, .5], [-.7, -.5]]) { const L = new THREE.Group(); L.position.set(lx * R * long, .7 * R * flat, lz * R * (s === 'crab' ? 1.6 : 1)); body.add(L); mesh('box', dark, .3 * R, .8 * R * flat, .3 * R, 0, -.35 * R * flat, 0, L); legs.push(L); }
    g.userData.legs = legs;
    if (s === 'boar') for (const k of [1, -1]) { const t = mesh('cone', M('#fff6e0'), .14 * R, .7 * R, .14 * R, hx + .45 * R, .95 * R, .3 * R * k, body); t.rotation.z = -1.1; }
    if (s === 'wolf') { for (const k of [1, -1]) mesh('cone', dark, .3 * R, .5 * R, .25 * R, hx - .1 * R, 1.75 * R, .3 * R * k, body); mesh('box', light, .7 * R, .4 * R, .45 * R, hx + .6 * R, 1.0 * R, 0, body); const t = mesh('cone', base, .3 * R, 1.1 * R, .3 * R, -1.6 * R, 1.3 * R, 0, body); t.rotation.z = 2.1; }
    if (s === 'crab') for (const k of [1, -1]) mesh('sph', base, .9 * R, .7 * R, .7 * R, 1.2 * R, .8 * R, 1.3 * R * k, body);
    if (s === 'frog') for (const k of [1, -1]) mesh('sph', light, .55 * R, .55 * R, .55 * R, .9 * R, 1.5 * R, .45 * R * k, body);
    if (s === 'beetle') mesh('sph', dark, 2.0 * R, .9 * R, 1.55 * R, -.15 * R, 1.35 * R, 0, body);
    g.userData.h = 2.2 * R * flat;
  } else if (s === 'wasp') {
    g.userData.hover = 1.1;
    mesh('sph', base, 1.4 * R, 1.1 * R, 1.1 * R, 0, 0, 0, body); mesh('sph', M('#2a2020'), 1.2 * R, 1.0 * R, 1.0 * R, -1.0 * R, -.1 * R, 0, body); mesh('sph', base, 1.0 * R, .85 * R, .85 * R, -1.7 * R, -.2 * R, 0, body);
    eyes(.6 * R, .15 * R, .3 * R, .2 * R);
    const wm = M('#ffffff', { transparent: true, opacity: .55 }); const wings = [];
    for (const k of [1, -1]) { const W = new THREE.Group(); W.position.set(-.3 * R, .5 * R, .3 * R * k); body.add(W); mesh('box', wm, .9 * R, .02, 1.4 * R, 0, 0, .7 * R * k, W); wings.push(W); }
    g.userData.wings = wings; g.userData.h = 2.3;
  } else if (s === 'plant') {
    mesh('cyl', M('#3a6a2a'), .3 * R, 1.6 * R, .3 * R, 0, .8 * R, 0, body);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = mesh('sph', M('#4a8a3a'), 1.4 * R, .2 * R, .5 * R, Math.cos(a) * .8 * R, .15 * R, Math.sin(a) * .8 * R, body); l.rotation.y = -a; }
    const hd = new THREE.Group(); hd.position.y = 1.9 * R; body.add(hd); g.userData.headC = hd;
    mesh('sph', base, 1.5 * R, 1.4 * R, 1.4 * R, 0, 0, 0, hd); mesh('box', M('#2a0a0a'), .3 * R, .5 * R, .9 * R, .7 * R, -.1 * R, 0, hd);
    g.userData.h = 3.0 * R;
  } else if (s === 'spider') {
    mesh('sph', base, 1.8 * R, 1.3 * R, 1.6 * R, -.6 * R, .9 * R, 0, body); mesh('sph', light, 1.0 * R, .9 * R, .9 * R, .55 * R, .8 * R, 0, body);
    eyes(1.0 * R, .95 * R, .2 * R, .15 * R);
    const legs = [];
    for (let i = 0; i < 8; i++) { const k = i < 4 ? 1 : -1, j = i % 4; const L = new THREE.Group(); L.position.set((.5 - j * .35) * R, .9 * R, .3 * R * k); body.add(L); const seg = mesh('box', dark, .15 * R, .15 * R, 1.6 * R, 0, -.3 * R, .7 * R * k, L); seg.rotation.x = .5 * k; L.rotation.y = (j - 1.5) * .35 * k; legs.push(L); }
    g.userData.legs = legs; g.userData.h = 1.8 * R;
  } else if (s === 'serpent' || s === 'dragon') {
    const segs = [];
    for (let i = 0; i < 6; i++) { const sz = (1.3 - i * .14) * R; segs.push(mesh('sph', i % 2 ? dark : base, sz, sz, sz, -i * .75 * R, sz * .5, 0, body)); }
    g.userData.segs = segs;
    const hd = mesh('sph', light, 1.3 * R, 1.0 * R, 1.0 * R, .85 * R, .9 * R, 0, body);
    eyes(1.35 * R, 1.15 * R, .3 * R, .2 * R);
    if (s === 'dragon') {
      const wm = M('#dcefff', { transparent: true, opacity: .75, side: THREE.DoubleSide }); const wings = [];
      for (const k of [1, -1]) { const W = new THREE.Group(); W.position.set(-.3 * R, 1.3 * R, .4 * R * k); body.add(W); mesh('box', wm, 1.6 * R, .03, 2.6 * R, -.3 * R, 0, 1.3 * R * k, W); wings.push(W); }
      g.userData.wings = wings; for (const k of [1, -1]) mesh('cone', M('#f0f8ff'), .2 * R, .7 * R, .2 * R, .7 * R, 1.6 * R, .3 * R * k, body).rotation.z = -.5;
    }
    void hd; g.userData.h = 2.4 * R;
  } else if (s === 'ghost') {
    g.userData.hover = .5;
    const gm = M(c, { transparent: true, opacity: .7 });
    const robe = mesh('cone', gm, 1.8 * R, 2.4 * R, 1.8 * R, 0, .9 * R, 0, body); robe.rotation.x = Math.PI;
    mesh('sph', gm, 1.5 * R, 1.5 * R, 1.5 * R, 0, 2.2 * R, 0, body);
    mesh('sph', new THREE.MeshBasicMaterial({ color: '#1a1a3a' }), .35 * R, .45 * R, .35 * R, .6 * R, 2.3 * R, .3 * R, body); mesh('sph', new THREE.MeshBasicMaterial({ color: '#1a1a3a' }), .35 * R, .45 * R, .35 * R, .6 * R, 2.3 * R, -.3 * R, body);
    g.userData.h = 3.4 * R;
  } else if (s === 'cube') {
    g.userData.hover = 1.0; g.userData.spin = true;
    mesh('box', base, 2 * R, 2 * R, 2 * R, 0, 0, 0, body); mesh('box', light, 2.1 * R, .3 * R, .3 * R, 0, 0, 0, body); mesh('box', light, .3 * R, 2.1 * R, .3 * R, 0, 0, 0, body);
    g.userData.core = mesh('oct', new THREE.MeshBasicMaterial({ color: '#ffffff' }), 1.1 * R, 1.1 * R, 1.1 * R, 0, 0, 0, body);
    g.userData.h = 3.0 * R;
  } else {
    mesh('sph', base, 2 * R, 2 * R, 2 * R, 0, R, 0, body); g.userData.h = 2 * R;
  }
  return g;
}

// ---------- R3: cena, câmera, sincronização ----------
const R3 = {
  ok: false, mapRef: null, frameN: 0, featItems: [], dyn: null, world: null, teleM: [], fxM: [], projM: [],
  init(canvas) {
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    } catch (e) { this.ok = false; return; }
    const r = this.renderer;
    r.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 160);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#555566', 0.6); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff4e0', 0.85); this.sun.castShadow = true;
    const sc = this.sun.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 50;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0008;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.glow = new THREE.PointLight('#ffffff', 0, 6, 2); this.scene.add(this.glow);
    this.torch = new THREE.PointLight('#ffb070', 0, 11, 2); this.scene.add(this.torch);
    this.dyn = new THREE.Group(); this.scene.add(this.dyn);
    // partículas
    const N = 800; this.pPos = new Float32Array(N * 3); this.pCol = new Float32Array(N * 3);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(this.pCol, 3));
    this.points = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.13, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.points.frustumCulled = false; this.scene.add(this.points);
    this.tmpV = new THREE.Vector3(); this.tmpC = new THREE.Color();
    this.ok = true;
  },
  applyQuality() {
    const q = CFG.quality, r = this.renderer; if (!r) return;
    r.setPixelRatio(q === 'baixa' ? Math.min(1, window.devicePixelRatio || 1) * 0.8 : q === 'media' ? Math.min(1.25, window.devicePixelRatio || 1) : Math.min(1.75, window.devicePixelRatio || 1));
    const sh = q !== 'baixa';
    if (r.shadowMap.enabled !== sh || this.sun.castShadow !== sh) { r.shadowMap.enabled = sh; this.sun.castShadow = sh; this.scene.traverse((o) => { if (o.material) { for (const m of [].concat(o.material)) m.needsUpdate = true; } }); }
    r.shadowMap.type = q === 'alta' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    const ms = q === 'alta' ? 2048 : 1024;
    if (this.sun.shadow.mapSize.x !== ms) { this.sun.shadow.mapSize.set(ms, ms); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } }
    if (G.vw) this.resize(G.vw, G.vh);
  },
  resize(w, h) { if (!this.ok) return; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); },

  // ---------- construção do cenário estático ----------
  build() {
    const m = S.map, th = FLOORS[S.floor].theme;
    if (this.world) { this.scene.remove(this.world); this.world.traverse((o) => { if (o.geometry && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose(); if (o.material && o.userData.own) o.material.dispose(); }); if (this.groundTex) this.groundTex.dispose(); }
    while (this.dyn.children.length) this.dyn.remove(this.dyn.children[0]);
    this.teleM = []; this.fxM = []; this.projM = []; this.featItems = [];
    const W = new THREE.Group(); this.world = W; this.scene.add(W); this.mapRef = m;
    // chão
    const tex = new THREE.CanvasTexture(m.img); tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy(); this.groundTex = tex;
    const gm = new THREE.MeshLambertMaterial({ map: tex });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), gm); ground.rotation.x = -Math.PI / 2; ground.position.set(m.w / 2, 0, m.h / 2); ground.receiveShadow = true; ground.userData.own = true; W.add(ground);
    // ambiente e luz
    const dark = m.kind === 'dungeon' || m.kind === 'arena';
    const sky = new THREE.Color(dark ? (m.kind === 'arena' ? '#0c0a16' : '#06070a') : th.sky);
    this.scene.background = sky;
    this.scene.fog = new THREE.Fog(sky, m.kind === 'dungeon' ? 5 : m.kind === 'arena' ? 14 : 20, m.kind === 'dungeon' ? 22 : m.kind === 'arena' ? 42 : 62);
    this.hemi.color.set(dark ? '#8a90b0' : '#ffffff'); this.hemi.groundColor.set(dark ? '#201a18' : th.ground); this.hemi.intensity = m.kind === 'dungeon' ? 0.35 : m.kind === 'arena' ? 0.45 : 0.62;
    this.sun.intensity = m.kind === 'dungeon' ? 0.15 : m.kind === 'arena' ? 0.35 : 0.9;
    this.torch.intensity = m.kind === 'dungeon' ? 1.3 : 0;
    // instâncias de árvores, pedras e paredes
    const lists = { tree: [], rock: [], dwall: [], bwall: [], water: [], lava: [] };
    const inB = (x, y) => m.buildings.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const t = mget(m, x, y);
      if (t === T.TREE) lists.tree.push([x, y]);
      else if (t === T.ROCK) lists.rock.push([x, y]);
      else if (t === T.WATER) lists.water.push([x, y]);
      else if (t === T.LAVA) lists.lava.push([x, y]);
      else if (t === T.DWALL) { let edge = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!BLOCKING.has(mget(m, x + dx, y + dy)) || mget(m, x + dx, y + dy) === T.WATER) { const n = mget(m, x + dx, y + dy); if (n !== T.DWALL) edge = true; } if (edge) lists.dwall.push([x, y]); }
      else if (t === T.BWALL && !inB(x, y)) lists.bwall.push([x, y]);
    }
    const mat4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const inst = (g, mat, arr, f, shadow) => {
      if (!arr.length) return; const im = new THREE.InstancedMesh(g, mat, arr.length);
      arr.forEach((a, i) => { f(a, i); q.setFromAxisAngle(up, pos.x * 7.13 + pos.z * 3.7); mat4.compose(pos, q, scl); im.setMatrixAt(i, mat4); });
      im.castShadow = !!shadow; im.receiveShadow = true; W.add(im); return im;
    };
    const hsh = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 1000 / 1000;
    inst(geo('trunk'), smat(shade(th.block, -45)), lists.tree, ([x, y]) => { const h = 1.2 + hsh(x, y) * 0.8; pos.set(x + .5, h / 2, y + .5); scl.set(1, h, 1); }, true);
    inst(geo('crown'), smat(th.block), lists.tree, ([x, y]) => { const h = 1.2 + hsh(x, y) * 0.8, s = 1.3 + hsh(y, x) * .5; pos.set(x + .5, h + .35, y + .5); scl.set(s, s * 1.1, s); }, true);
    inst(geo('crown'), smat(th.block2), lists.tree, ([x, y]) => { const h = 1.2 + hsh(x, y) * 0.8, s = .8 + hsh(x + 3, y) * .3; pos.set(x + .4, h + .95, y + .45); scl.set(s, s, s); }, false);
    inst(geo('ico'), smat('#8c8c94'), lists.rock, ([x, y]) => { const s = .7 + hsh(x, y) * .5; pos.set(x + .5, s * .3, y + .5); scl.set(s, s * .7, s); }, true);
    const wallH = m.kind === 'arena' ? 2.6 : m.kind === 'dungeon' ? 1.6 : 2.4;
    if (m.kind !== 'arena') inst(geo('box'), smat(shade(th.dwall, 28)), lists.dwall, ([x, y]) => { pos.set(x + .5, wallH / 2, y + .5); scl.set(1, wallH + hsh(x, y) * .3, 1); q.identity(); }, true);
    inst(geo('box'), smat(shade(th.wall, 20)), lists.bwall, ([x, y]) => { pos.set(x + .5, .7, y + .5); scl.set(1, 1.4, 1); }, true);
    const wmat = new THREE.MeshPhongMaterial({ color: th.water, transparent: true, opacity: .8, shininess: 90, specular: '#ffffff' });
    inst(geo('box'), wmat, lists.water, ([x, y]) => { pos.set(x + .5, .02, y + .5); scl.set(1, .04, 1); }, false);
    inst(geo('box'), new THREE.MeshBasicMaterial({ color: '#ff7a2a' }), lists.lava, ([x, y]) => { pos.set(x + .5, .02, y + .5); scl.set(1, .04, 1); }, false);
    // construções
    for (const b of m.buildings) {
      const cx = b.x + b.w / 2, cz = b.y + b.h / 2, H = b.name === 'Arena' ? 1.2 : 2.4;
      mesh('box', smat(shade(th.town, 18)), b.w, H, b.h, cx, H / 2, cz, W).receiveShadow = true;
      for (let i = 0; i < b.w - 1; i++) mesh('box', smat('#4a3a2a'), .5, .7, .05, b.x + 1 + i, 1.5, b.y + b.h + .01, W);
      if (b.name !== 'Arena') {
        const roofC = b.name === 'Ferraria' ? '#5a4a4a' : b.name === 'Estalagem' ? '#a8483a' : b.name === 'Loja' ? '#3a5a8a' : '#4a6a4a';
        mesh('roof', smat(roofC), (b.w + .6) / 0.707, 1.8, (b.h + .6) / 0.707, cx, H + .9, cz, W);
        mesh('box', smat('#3a2a1a'), .9, 1.5, .1, cx, .75, b.y + b.h + .02, W);
      }
      W.add(this.sign(b.name, cx, b.name === 'Arena' ? 1.9 : 2.1, b.y + b.h + .08));
    }
    // portal
    if (m.gate) {
      const gx = m.gate.x * U, gz = m.gate.y * U, stone = smat('#9a9488');
      mesh('box', stone, .5, 3.2, .5, gx - 1.3, 1.6, gz, W); mesh('box', stone, .5, 3.2, .5, gx + 1.3, 1.6, gz, W); mesh('box', smat('#b8b2a4'), 3.4, .45, .7, gx, 3.3, gz, W);
      const pm = new THREE.MeshBasicMaterial({ color: '#7cc8ff', transparent: true, opacity: .45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const portal = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), pm); portal.position.set(gx, 1.6, gz); portal.scale.y = 1.35; portal.userData.own = true; W.add(portal);
      this.portal = portal; const pl2 = new THREE.PointLight('#7cc8ff', 1.4, 9, 2); pl2.position.set(gx, 1.6, gz + .6); W.add(pl2);
    } else this.portal = null;
    // arena: tochas e runas
    if (m.kind === 'arena') {
      const c = m.center, rr = m.radius * U;
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(rr + .6, rr + .6, 3.4, 72, 1, true), toon(shade(th.dwall, 28), { side: THREE.BackSide })); wall.position.set(c.x * U, 1.7, c.y * U); wall.receiveShadow = true; wall.userData.own = true; W.add(wall);
      const ring = new THREE.Mesh(new THREE.RingGeometry(rr * .53, rr * .56, 64), new THREE.MeshBasicMaterial({ color: '#ffcc80', transparent: true, opacity: .35 })); ring.rotation.x = -Math.PI / 2; ring.position.set(c.x * U, .02, c.y * U); ring.userData.own = true; W.add(ring);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = c.x * U + Math.cos(a) * (rr + .4), z = c.y * U + Math.sin(a) * (rr + .2); mesh('cyl', smat('#5a5048'), .3, 2.2, .3, x, 1.1, z, W); mesh('sph', new THREE.MeshBasicMaterial({ color: '#ffb040' }), .3, .45, .3, x, 2.4, z, W); }
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .5; const L = new THREE.PointLight('#ffa860', 1.2, 22, 2); L.position.set(c.x * U + Math.cos(a) * rr * .8, 3.2, c.y * U + Math.sin(a) * rr * .8); W.add(L); }
      if (FLOORS[S.floor].antiCrystal) { const d = new THREE.Mesh(new THREE.CircleGeometry(rr, 64), new THREE.MeshBasicMaterial({ color: '#b450ff', transparent: true, opacity: .06 })); d.rotation.x = -Math.PI / 2; d.position.set(c.x * U, .015, c.y * U); d.userData.own = true; W.add(d); }
    }
    // objetos (baús, minérios, armadilhas, porta do chefe, NPCs-objeto)
    for (const f of m.feats) { const g = this.featMesh(f, th); if (g) { W.add(g); this.featItems.push({ f, g }); } }
    for (const n of m.npcs) if (n.object) { const g = this.objMesh(n); W.add(g); }
    // saídas
    for (const ex of m.exits || []) { const pg = new THREE.Mesh(geo('plane'), new THREE.MeshBasicMaterial({ color: '#7ad0ff', transparent: true, opacity: .28, depthWrite: false })); pg.scale.set(ex.w * U, 1, ex.h * U); pg.position.set((ex.x + ex.w / 2) * U, .03, (ex.y + ex.h / 2) * U); pg.userData.own = true; W.add(pg); }
  },
  sign(text, x, y, z) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#c8a040'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56);
    g.fillStyle = '#f3e6c8'; g.font = 'bold 30px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 34);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .45), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); m.position.set(x, y, z); m.userData.own = true; return m;
  },
  featMesh(f, th) {
    const g = new THREE.Group(); g.position.set(f.x * U, 0, f.y * U);
    switch (f.type) {
      case 'node':
        if (f.kind === 'ore') { mesh('ico', smat('#7a7a86'), .7, .5, .6, 0, .2, 0, g); g.userData.gem = [mesh('oct', new THREE.MeshBasicMaterial({ color: '#9ae0ff' }), .18, .3, .18, .15, .45, .1, g), mesh('oct', new THREE.MeshBasicMaterial({ color: '#ffd86a' }), .14, .24, .14, -.15, .4, -.1, g)]; }
        else { for (let i = 0; i < 5; i++) mesh('cone', smat('#3a8a3a'), .12, .5, .12, Math.cos(i) * .15, .25, Math.sin(i) * .15, g); g.userData.gem = [mesh('sph', new THREE.MeshBasicMaterial({ color: '#ff6a8a' }), .14, .14, .14, 0, .55, 0, g)]; }
        return g;
      case 'chest': {
        mesh('box', smat('#8a5a2a'), .7, .4, .5, 0, .2, 0, g); mesh('box', smat('#d8a840'), .72, .06, .52, 0, .3, 0, g);
        const lid = new THREE.Group(); lid.position.set(-.25, .4, 0); g.add(lid); mesh('box', smat('#9a6a32'), .5, .15, .52, .25, .07, 0, lid);
        mesh('box', smat(f.locked ? '#c0c0d0' : '#d8a840'), .06, .12, .1, .36, .32, 0, g); g.userData.lid = lid; return g;
      }
      case 'trap': { const mt = new THREE.MeshBasicMaterial({ color: '#ff4040', transparent: true, opacity: .8 }); for (const r of [.78, -.78]) { const b = mesh('box', mt, .9, .02, .08, 0, .03, 0, g); b.rotation.y = r; } g.userData.trapMat = mt; return g; }
      case 'bossdoor': {
        mesh('box', smat('#2a1e18'), 2.6, 3.2, .5, 0, 1.6, -.45, g); mesh('box', smat('#5a3a2a'), 1.0, 2.6, .2, -.52, 1.3, -.15, g); mesh('box', smat('#5a3a2a'), 1.0, 2.6, .2, .52, 1.3, -.15, g);
        const rm = new THREE.MeshBasicMaterial({ color: '#ff4a3a' }); mesh('sph', rm, .12, .12, .12, -.15, 1.3, 0, g); mesh('sph', rm, .12, .12, .12, .15, 1.3, 0, g);
        const L = new THREE.PointLight('#ff4a3a', 1.2, 7, 2); L.position.set(0, 2, .8); g.add(L); return g;
      }
      case 'cave': { const d = mesh('sph', smat('#141210'), 2.0, 2.6, 2.4, .3, .4, 0, g); d.castShadow = false; mesh('box', smat('#5a5048'), .5, 2.6, .5, -.6, 1.3, 1.1, g); mesh('box', smat('#5a5048'), .5, 2.6, .5, -.6, 1.3, -1.1, g); mesh('box', smat('#6a6058'), .5, .5, 2.8, -.6, 2.7, 0, g); return g; }
      case 'stairsUp': for (let i = 0; i < 4; i++) mesh('box', smat('#9a9488'), 1.2 - i * .2, .2 + i * .2, 1.2 - i * .2, 0, (.2 + i * .2) / 2, 0, g); return g;
      default: return null;
    }
  },
  objMesh(n) {
    const g = new THREE.Group(); g.position.set(n.x * U, 0, n.y * U);
    if (n.object === 'board') { mesh('box', smat('#5a3e26'), .12, 1.4, .12, -.6, .7, 0, g); mesh('box', smat('#5a3e26'), .12, 1.4, .12, .6, .7, 0, g); mesh('box', smat('#8a6a42'), 1.5, .9, .1, 0, 1.3, 0, g); const pm = new THREE.MeshBasicMaterial({ color: '#bfe8ff' }); mesh('box', pm, .4, .25, .02, -.3, 1.4, .06, g); mesh('box', pm, .35, .2, .02, .25, 1.35, .06, g); mesh('box', pm, .5, .18, .02, 0, 1.08, .06, g); }
    else { mesh('box', smat('#4a4a58'), 2.2, .3, 1.0, 0, .15, 0, g); mesh('box', smat('#6a6a7a'), 1.9, 2.2, .35, 0, 1.4, 0, g); for (let i = 0; i < 6; i++) mesh('box', smat('#2a2a36'), 1.4 - (i % 3) * .2, .05, .02, 0, 2.1 - i * .25, .19, g); }
    return g;
  },

  // ---------- entidades ----------
  ent(e, build) {
    let g = e._g;
    if (!g || g.userData.key !== e._key) {
      if (g) this.dyn.remove(g);
      g = build(); g.userData.key = e._key; e._g = g; this.dyn.add(g); g.userData.walk = 0; g.userData.lx = e.x; g.userData.ly = e.y;
    }
    g.userData.seen = this.frameN;
    const moved = Math.hypot(e.x - g.userData.lx, e.y - g.userData.ly) * U; g.userData.lx = e.x; g.userData.ly = e.y;
    g.userData.walk += moved * 7; g.userData.moving = moved > 0.002;
    g.position.set(e.x * U, g.userData.hover ? g.userData.hover + Math.sin(G.t * 3 + (e.uid || 0)) * .12 : 0, e.y * U);
    const target = -(e.facing || 0); let d = target - g.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; g.rotation.y += d * Math.min(1, G.dt * 18);
    // brilho de dano
    const fl = (e.hitFlash || 0) > 0;
    if (fl !== g.userData.fl) { g.userData.fl = fl; for (const m of g.userData.mats) if (m.emissive) m.emissive.set(fl ? '#ffffff' : '#000000'); }
    return g;
  },
  animHuman(g, st) {
    const u = g.userData, w = u.walk;
    const legA = u.moving ? Math.sin(w) * 0.7 : 0;
    u.legs[0].rotation.z = legA; u.legs[1].rotation.z = -legA;
    const by = u.hero ? 0.92 : 0.85;
    u.body.position.y = by + (u.moving ? Math.abs(Math.sin(w)) * 0.05 : Math.sin(G.t * 2) * 0.01);
    u.body.rotation.set(0, 0, 0);
    const R = u.rArm.rotation, L = u.lArm.rotation, RW = u.rW.rotation, LW = u.lW.rotation;
    R.set(0, 0, u.moving ? -legA * .6 + .25 : .3); L.set(0, 0, u.moving ? legA * .6 + .1 : .15); RW.set(0, 0, u.hero ? -0.6 : -0.25); LW.set(u.hero ? -0.3 : 0, 0, u.hero ? -0.6 : -0.25);
    if (!st) return;
    const k = st.k || 0;
    switch (st.mode) {
      case 'swing': R.set(0, lerp(-1.4, 1.4, k), 1.45); RW.set(0, 0, -1.45); u.body.rotation.y = lerp(-.4, .4, k); if (st.dual) { L.set(0, lerp(1.2, -1.2, k), 1.4); LW.set(0, 0, -1.45); } break;
      case 'raise': R.set(-.3, -.3, 2.7 + Math.sin(G.t * 20) * .04); RW.set(0, 0, -1.5); u.body.rotation.y = -.3; if (st.dual) { L.set(.3, .3, 2.6); LW.set(0, 0, -1.5); } break;
      case 'art': { const a = Math.sin(st.t * 26); R.set(0, a * 1.5, 1.5); RW.set(0, 0, -1.5); u.body.rotation.y = a * .45; if (st.dual) { L.set(0, -Math.sin(st.t * 26 + 1.6) * 1.5, 1.5); LW.set(0, 0, -1.5); } break; }
      case 'parry': R.set(0, .6, 1.5); RW.set(1.57, 0, -1.5); if (st.dual) { L.set(0, -.6, 1.5); LW.set(-1.57, 0, -1.5); } break;
      case 'post': u.body.rotation.z = -.28; u.body.position.y -= .1; R.set(0, .9, 1.0); RW.set(0, 0, -1.3); if (st.dual) L.set(0, -.9, 1.0); break;
      case 'roll': u.body.rotation.z = -k * Math.PI * 2; u.body.position.y = by - .3; break;
      case 'stun': u.body.rotation.x = Math.sin(G.t * 14) * .15; break;
      case 'windup': R.set(0, -1.2, 2.4); RW.set(0, 0, -1.5); u.body.rotation.y = -.4; break;
      case 'cast': R.set(0, 0, 2.9); L.set(0, 0, 2.9); break;
    }
  },
  animCreature(g, e) {
    const u = g.userData;
    if (u.human) {
      let st = null;
      if (e.state === 'wind') st = { mode: 'windup' }; else if (u.swingT > 0) st = { mode: 'swing', k: 1 - u.swingT / .25 }; else if (e.stun > 0 || e.stagger > 0) st = { mode: 'stun' };
      if (u.lastState === 'wind' && e.state !== 'wind') u.swingT = .25;
      u.lastState = e.state; u.swingT = Math.max(0, (u.swingT || 0) - G.dt);
      this.animHuman(g, st); return;
    }
    const b = u.body; b.rotation.set(0, 0, 0); b.position.y = 0;
    if (u.legs) { const sp = e.state === 'charge' ? 2.2 : 1; u.legs.forEach((L, i) => { L.rotation.z = u.moving ? Math.sin(u.walk * sp + (i % 2 ? 0 : Math.PI)) * .6 : 0; }); }
    if (e.state === 'wind') b.rotation.z = .25; if (e.state === 'charge') b.rotation.z = -.2;
    if (u.wings) u.wings.forEach((W, i) => { W.rotation.x = Math.sin(G.t * (e.shape === 'dragon' ? 6 : 40)) * .6 * (i ? -1 : 1); });
    if (u.segs) u.segs.forEach((s, i) => { s.position.z = Math.sin(G.t * 5 - i * .9) * .12 * i; });
    if (u.spin) { b.rotation.set(G.t * .7, G.t, 0); if (u.core) u.core.material.color.setHSL((G.t * .25) % 1, .8, .7); }
    if (u.headC && e.state === 'wind') u.headC.scale.setScalar(1.15);
    else if (u.headC) u.headC.scale.setScalar(1);
  },

  sync(dt) {
    this.frameN++;
    // jogador
    const dual = dualActive(), hp = playerHeroParams();
    pl._key = heroKey(hp.look, hp.style, hp.weapon, hp.dual, hp.accessory);
    const pg = this.ent(pl, () => buildHero(hp));
    pg.visible = pl.state !== 'dead';
    let st = null; const isDualArt = pl.art && pl.art.dual;
    if (pl.state === 'attack') st = { mode: 'swing', k: pl.st / pl.atkDur, dual };
    else if (pl.state === 'pre') st = { mode: 'raise', dual };
    else if (pl.state === 'art') st = { mode: 'art', t: pl.artT, dual: dual };
    else if (pl.state === 'parry') st = { mode: 'parry', dual };
    else if (pl.state === 'post') st = { mode: 'post', dual };
    else if (pl.state === 'roll') st = { mode: 'roll', k: pl.st / 0.3 };
    else if (pl.state === 'stun') st = { mode: 'stun' };
    this.animHuman(pg, st);
    { const u = pg.userData, sp = u.moving ? clamp(Math.hypot(pl.vx || 0, pl.vy || 0) / 150, 0.6, 1.4) : 0; u.spd = lerp(u.spd || 0, pl.state === 'roll' ? 1.4 : sp, Math.min(1, dt * 8)); animHeroExtra(pg, u.spd, pl.state); }
    // brilho da espada (golpe de espada)
    const glowC = pl.state === 'pre' ? pl.preArt.color : pl.state === 'art' ? pl.art.color : pl.state === 'parry' && pl.parryT < 0.15 ? '#bff' : null;
    for (const m of pg.userData.blades) { if (glowC) { m.emissive.set(glowC); m.emissiveIntensity = pl.state === 'pre' ? 0.6 + Math.sin(G.t * 30) * 0.3 : 1.2; } else if (!pg.userData.fl) { m.emissive.set('#000000'); } }
    if (glowC) { pg.userData.rW.getWorldPosition(this.tmpV); this.glow.position.copy(this.tmpV); this.glow.position.y += .3; this.glow.color.set(glowC); this.glow.intensity = isDualArt ? 3 : 2.2; } else this.glow.intensity = 0;
    this.torch.position.set(pl.x * U, 2.2, pl.y * U);
    // NPCs
    for (const n of S.map.npcs) {
      if (n.object) continue;
      n._key = 'n' + n.id; if (n.facing == null) n.facing = Math.PI / 2;
      const dd = dist(n, pl); if (dd < 180) n.facing = angTo(n, pl);
      const g = this.ent(n, () => { const h = humanoid({ body: n.color, hair: n.id === 'iara' ? '#e0d6b0' : n.id === 'smith' ? '#c84a2a' : n.id === 'info' ? '#4a4040' : '#3a2a20', skin: '#f1c9a5' }); if (n.weapon) setWeapon(h, 'r', n.weapon); return h; });
      this.animHuman(g, null);
    }
    // inimigos, aliados, chefe
    for (const e of S.enemies) { e._key = 'e' + e.shape + e.color + (e.weapon || ''); const g = this.ent(e, () => creature(e)); this.animCreature(g, e); g.visible = true; }
    for (const a of S.allies) {
      a._key = 'a' + a.id;
      const g = this.ent(a, () => { const h = humanoid({ body: a.color, hair: a.id === 'iara' ? '#e0d6b0' : '#3a2a20' }); setWeapon(h, 'r', a.weapon); return h; });
      this.animHuman(g, a.down ? { mode: 'post' } : a.swing > 0 ? { mode: 'swing', k: 1 - a.swing } : null);
      g.scale.setScalar(a.down ? .9 : 1);
      for (const m of g.userData.blades) m.emissive.set(a.glow || '#000000');
    }
    const b = S.boss;
    if (b && !b.dead) {
      b._key = 'b' + b.info.name;
      const g = this.ent(b, () => { const c = creature(b); const sh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd84a', transparent: true, opacity: .18, depthWrite: false })); sh.scale.setScalar(b.r * U * 1.9 / (c.scale.x || 1)); sh.position.y = 1.2 / (c.scale.x || 1); sh.userData.own = true; c.add(sh); c.userData.shield = sh; return c; });
      if (b.air) {
        const tl = S.tele.find((t) => t.owner === b && t.shape === 'circle' && t.onFire);
        const k = tl ? clamp(tl.t / tl.dur, 0, 1) : 1;
        g.position.set(lerp(b.airFrom.x, b.airTo.x, k) * U, Math.sin(k * Math.PI) * 5, lerp(b.airFrom.y, b.airTo.y, k) * U);
      }
      const winding = S.tele.some((t) => t.owner === b && !t.visualOnly);
      if (g.userData.human) this.animHuman(g, b.stagger > 0 ? { mode: 'stun' } : winding ? { mode: 'windup' } : g.userData.lastW ? { mode: 'swing', k: .8 } : null);
      else this.animCreature(g, Object.assign({}, b, { state: winding ? 'wind' : b.dash ? 'charge' : 'move' }));
      g.userData.lastW = winding;
      g.userData.shield.visible = !!b.barrier; g.userData.shield.material.opacity = .14 + Math.sin(G.t * 6) * .06;
      for (const m of g.userData.blades) m.emissive.set(winding ? '#ff6a3a' : '#000000');
    }
    if (typeof guideSync === 'function') guideSync(this);
    // remove o que sumiu
    for (let i = this.dyn.children.length - 1; i >= 0; i--) { const c = this.dyn.children[i]; if (c.userData.seen !== this.frameN && c.userData.key) { this.dyn.remove(c); for (const m of c.userData.mats || []) m.dispose(); } }
    // objetos dinâmicos
    for (const it of this.featItems) {
      const f = it.f, g = it.g;
      if (f.type === 'chest') { g.visible = !f.hidden || f.revealed; it.g.userData.lid.rotation.z = f.open ? 1.9 : 0; }
      if (f.type === 'trap') { g.visible = f.revealed; g.userData.trapMat.color.set(f.armed ? '#ff4040' : '#777777'); }
      if (f.type === 'node') { for (const gm of g.userData.gem) gm.visible = f.cd <= 0; }
    }
    if (this.portal) { this.portal.material.opacity = .38 + Math.sin(G.t * 3) * .1; this.portal.rotation.z = G.t * .3; }
    this.syncTele(); this.syncFx(); this.syncProj(); this.syncParts();
  },
  syncTele() {
    const live = new Set(S.tele);
    this.teleM = this.teleM.filter(([tl, g]) => { if (live.has(tl)) return true; this.dyn.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); return false; });
    for (const tl of S.tele) {
      if (!tl._m) {
        const col = tl.judge ? '#ffd23c' : tl.parryable === false ? '#b450ff' : '#ff3c32';
        const mk = () => {
          let gm;
          if (tl.shape === 'circle') gm = new THREE.CircleGeometry(tl.r * U, 40);
          else if (tl.shape === 'arc') { const ar = tl.arc * Math.PI / 180; gm = new THREE.CircleGeometry(tl.r * U, 32, -(tl.ang + ar / 2), ar); }
          else { gm = new THREE.PlaneGeometry(tl.len * U, tl.w * U); gm.translate(tl.len * U / 2, 0, 0); }
          gm.rotateX(-Math.PI / 2); return gm;
        };
        const g = new THREE.Group();
        const outer = new THREE.Mesh(mk(), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .22, depthWrite: false }));
        const inner = new THREE.Mesh(mk(), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .4, depthWrite: false }));
        if (tl.shape === 'line') { outer.rotation.y = inner.rotation.y = -tl.ang; }
        g.add(outer, inner); g.userData.inner = inner; tl._m = g; this.dyn.add(g); this.teleM.push([tl, g]);
      }
      const g = tl._m, k = clamp(tl.t / tl.dur, 0, 1);
      g.position.set(tl.x * U, .04, tl.y * U);
      if (tl.shape === 'line') g.userData.inner.scale.set(1, 1, 1), g.userData.inner.scale.x = 1, g.userData.inner.geometry && (g.userData.inner.scale.setScalar(1), g.userData.inner.scale.set(k, 1, k > 0 ? 1 : 1));
      else g.userData.inner.scale.setScalar(Math.max(.01, k));
      g.userData.inner.material.opacity = .3 + k * .35;
    }
  },
  syncFx() {
    const live = new Set(S.fx);
    this.fxM = this.fxM.filter(([f, m]) => { if (live.has(f)) return true; this.dyn.remove(m); m.geometry.dispose(); m.material.dispose(); return false; });
    for (const f of S.fx) {
      if (!f._m) {
        const r = f.r * U, full = f.arc >= Math.PI * 2 - 0.01;
        const gm = full ? new THREE.RingGeometry(r * .6, r * 1.05, 48) : new THREE.RingGeometry(r * .45, r * 1.05, 24, 1, -(f.ang + f.arc / 2), f.arc);
        gm.rotateX(-Math.PI / 2);
        const col = f.color.startsWith('rgba') ? '#ffffff' : f.color;
        const m = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
        m.position.set(f.x * U, .95, f.y * U); m.rotation.z = (Math.random() - .5) * .5; m.rotation.x = (Math.random() - .5) * .3;
        f._m = m; this.dyn.add(m); this.fxM.push([f, m]);
      }
      const k = f.t / f.max; f._m.material.opacity = k * .95; f._m.scale.setScalar(1.08 - k * .12);
    }
  },
  syncProj() {
    const live = new Set(S.projectiles);
    this.projM = this.projM.filter(([p, m]) => { if (live.has(p)) return true; this.dyn.remove(m); m.material.dispose(); return false; });
    for (const p of S.projectiles) {
      if (!p._m) { const m = p.knife ? mesh('box', new THREE.MeshBasicMaterial({ color: '#e8f0ff' }), .4, .04, .08, 0, 0, 0) : mesh('sph', new THREE.MeshBasicMaterial({ color: p.color }), p.r * U * 2.4, p.r * U * 2.4, p.r * U * 2.4, 0, 0, 0); p._m = m; this.dyn.add(m); this.projM.push([p, m]); }
      p._m.position.set(p.x * U, 1.0, p.y * U); p._m.rotation.y = -Math.atan2(p.vy, p.vx);
    }
  },
  syncParts() {
    const N = this.pPos.length / 3; let i = 0;
    for (const p of S.parts) {
      if (i >= N) break; const a = clamp(p.life / p.max, 0, 1);
      this.pPos[i * 3] = p.x * U; this.pPos[i * 3 + 1] = p.h; this.pPos[i * 3 + 2] = p.y * U;
      this.tmpC.set(p.color); this.pCol[i * 3] = this.tmpC.r * a; this.pCol[i * 3 + 1] = this.tmpC.g * a; this.pCol[i * 3 + 2] = this.tmpC.b * a; i++;
    }
    for (let j = i; j < N; j++) { this.pPos[j * 3 + 1] = -50; }
    this.points.geometry.attributes.position.needsUpdate = true; this.points.geometry.attributes.color.needsUpdate = true;
  },

  // ---------- câmera em 3ª pessoa ----------
  updateCamera(dt) {
    if (G.camYaw == null) G.camYaw = -Math.PI / 2;
    if (G.camDist == null) G.camDist = 6;
    const locked = document.pointerLockElement === G.canvas;
    const inv = CFG.invertX ? -1 : 1, mdx = locked ? Input.mouse.dx * 0.0032 * CFG.sens * inv : 0, ldx = Input.lookDX;
    Input.mouse.dx = 0; Input.lookDX = 0;
    if (!G.paused && !G.photo) {
      if (Input.actDown('camL')) G.camYaw -= 2.4 * dt;
      if (Input.actDown('camR')) G.camYaw += 2.4 * dt;
      G.camYaw += mdx + ldx;
      if (!locked && CFG.edgePan && !Touch.active && performance.now() - Input.mouse.moved < 4000) { const nx = Input.mouse.x / G.vw * 2 - 1; if (Math.abs(nx) > 0.78) G.camYaw += Math.sign(nx) * (Math.abs(nx) - 0.78) * 9 * dt; }
      if (CFG.autoLock && pl.lock && !pl.lock.dead) G.camYaw += angDiff(G.camYaw, angTo(pl, pl.lock)) * Math.min(1, dt * 5);
    }
    if (G.photo && (pl.state !== 'idle' || S.enemies.some((e) => e.aware && !e.dead && dist(e, pl) < 220))) G.photo = false;
    if (G.photo) {
      G.photoYaw += (Input.actDown('camL') ? -1.5 : Input.actDown('camR') ? 1.5 : 0) * dt + mdx * 1.2 + ldx;
      const a = (pl.facing || 0) + G.photoYaw, px2 = pl.x * U, pz2 = pl.y * U, dd = clamp(G.camDist * 0.42, 1.6, 4);
      const want2 = this.tmpV.set(px2 + Math.cos(a) * dd, 1.45, pz2 + Math.sin(a) * dd);
      this.camera.position.lerp(want2, 1 - Math.exp(-dt * 6));
      if (!this.look) this.look = new THREE.Vector3(); this.look.lerp(this.tmpV.set(px2, 1.25, pz2), 1 - Math.exp(-dt * 8)); this.camera.lookAt(this.look);
      this.sun.position.set(px2 + 7, 15, pz2 + 5); this.sun.target.position.set(px2, 0, pz2);
      return;
    }
    const yaw = G.camYaw, px = pl.x * U, pz = pl.y * U;
    // recuo da câmera contra paredes
    let d = S.kind === 'arena' ? Math.max(G.camDist, 7.5) : G.camDist;
    if (S.kind !== 'arena' && S.kind !== 'dungeon') for (let s = 0.5, dm = d; s <= dm; s += 0.25) { const wx = (px - Math.cos(yaw) * s) * TILE, wy = (pz - Math.sin(yaw) * s) * TILE; const t = mget(S.map, Math.floor(wx / TILE), Math.floor(wy / TILE)); if (t === T.DWALL || t === T.BWALL || t === T.TREE) { d = Math.max(1.2, s - 0.35); break; } }
    const camD = S.kind === 'arena' ? Math.max(G.camDist, 7.5) : G.camDist;
    const h = 1.5 + d * 0.42 + (camD - d) * 0.12;
    const want = this.tmpV.set(px - Math.cos(yaw) * d, h, pz - Math.sin(yaw) * d);
    const cam = this.camera;
    if (!this.camInit) { cam.position.copy(want); this.camInit = true; } else cam.position.lerp(want, 1 - Math.exp(-dt * 14));
    if (G.shake > 0) { cam.position.x += (Math.random() - .5) * G.shake * .015; cam.position.y += (Math.random() - .5) * G.shake * .015; }
    let lx = px + Math.cos(yaw) * 1.6, lz = pz + Math.sin(yaw) * 1.6, ly = 1.25;
    if (pl.lock && !pl.lock.dead) { const tx = pl.lock.x * U, tz = pl.lock.y * U, k = Math.min(0.4, 3 / Math.max(1, Math.hypot(tx - px, tz - pz))); lx = lerp(lx, tx, k); lz = lerp(lz, tz, k); ly = 1.4; }
    if (!this.look) this.look = new THREE.Vector3(lx, ly, lz); else this.look.lerp(this.tmpV.set(lx, ly, lz), 1 - Math.exp(-dt * 12));
    cam.lookAt(this.look);
    this.sun.position.set(px + 7, 15, pz + 5); this.sun.target.position.set(px, 0, pz);
  },
  project(x, y, h) {
    const v = this.tmpV.set(x * U, h, y * U).project(this.camera);
    if (v.z > 1 || v.z < -1) return null;
    return { x: (v.x + 1) / 2 * G.vw, y: (1 - v.y) / 2 * G.vh };
  },
  frame(dt) {
    if (!this.ok || !S) return;
    if (this.mapRef !== S.map || this.sceneRef !== S) { this.sceneRef = S; if (this.mapRef !== S.map) this.build(); else { while (this.dyn.children.length) this.dyn.remove(this.dyn.children[0]); this.teleM = []; this.fxM = []; this.projM = []; } this.camInit = false; this.look = null; G.camYaw = S.kind === 'arena' && S.map.center ? angTo(pl, S.map.center) : -Math.PI / 2; }
    this.sync(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  },
};
