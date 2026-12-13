/* =========================================================
   A ÚLTIMA COROA — ARTE
   Personagens, monstros e cenários desenhados em SVG vetorial
   ========================================================= */
(function () {
  'use strict';
  const OL = '#1b1230';
  let UID = 0;

  // ---------- utilitários de cor ----------
  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }
  function mix(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  const dark = (c, t) => mix(c, '#140a24', t);
  const light = (c, t) => mix(c, '#ffffff', t);
  function rand(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  // ---------- paletas ----------
  const ELEMENT_PALETTE = {
    fogo:   { main: '#c81e24', dark: '#6b0d12', trim: '#f5c242', inner: '#2a0d12', accent: '#ff7b1c', cape: '#a3141a', lining: '#2b0b10', boot: '#2a1414', pants: '#24121a', glow: '#ff6a1a' },
    gelo:   { main: '#eaf4ff', dark: '#86acd8', trim: '#9fd8ff', inner: '#2c4a7a', accent: '#6fd3ff', cape: '#3d6fb8', lining: '#d6ecff', boot: '#2d3e66', pants: '#2a3a5e', glow: '#6fd3ff' },
    raio:   { main: '#24203a', dark: '#0d0b18', trim: '#ffd83a', inner: '#3a3360', accent: '#ffe14d', cape: '#17142a', lining: '#4a3a8a', boot: '#151222', pants: '#1a1628', glow: '#ffe14d' },
    vento:  { main: '#2fae6e', dark: '#145c3b', trim: '#f3fbe0', inner: '#e3f6ea', accent: '#7cf0a8', cape: '#eaf7ef', lining: '#2f8f62', boot: '#3a2a1a', pants: '#2b3a2e', glow: '#7cf0a8' },
    terra:  { main: '#8a5a2b', dark: '#4a2c12', trim: '#f0b252', inner: '#3a2715', accent: '#e39a3e', cape: '#5e3a1a', lining: '#b5793a', boot: '#2e1d0e', pants: '#3a2a1a', glow: '#ffb347' },
    agua:   { main: '#1f56b8', dark: '#0f2557', trim: '#7ee0ff', inner: '#e6f6ff', accent: '#3fa9ff', cape: '#143a80', lining: '#38c3e6', boot: '#0f1f44', pants: '#13234a', glow: '#3fc8ff' },
    luz:    { main: '#fff6dc', dark: '#d9b968', trim: '#f5c242', inner: '#fffaf0', accent: '#ffd34d', cape: '#fff2c4', lining: '#f2c14e', boot: '#7a5a2a', pants: '#e8dcc0', glow: '#ffe27a' },
    sombra: { main: '#3a1d5e', dark: '#1a0b2e', trim: '#c39bff', inner: '#120818', accent: '#a45cff', cape: '#1c0f2e', lining: '#5b2a8f', boot: '#140a20', pants: '#1a0f28', glow: '#b06bff' }
  };
  const OUTFITS = {
    elemento:  null, // usa a paleta do elemento
    arcanista: { main: '#1f2f7a', dark: '#0e1640', trim: '#f5c242', inner: '#e9e2ff', accent: '#4f7bff', cape: '#3a1f6e', lining: '#f0c24e', boot: '#1a1530', pants: '#171a35', pauldron: true },
    runica:    { main: '#9aa7bd', dark: '#4a5468', trim: '#ffd45e', inner: '#2a2f3d', accent: '#7ff0ff', cape: '#7a1e2a', lining: '#e8d9a8', boot: '#3a404e', pants: '#2a2f3d', pauldron: true, armor: true },
    estelar:   { main: '#f4f1ff', dark: '#9b93d6', trim: '#ffd45e', inner: '#1c1846', accent: '#b9a6ff', cape: '#1c1846', lining: '#6a5cff', boot: '#2a2558', pants: '#2a2558', stars: true },
    eclipse:   { main: '#16101f', dark: '#07040c', trim: '#ff3a5c', inner: '#3d0f2a', accent: '#ff3a5c', cape: '#0c0812', lining: '#5e0f2e', boot: '#0c0812', pants: '#120c1a', pauldron: true },
    real:      { main: '#a3122a', dark: '#4e0814', trim: '#ffd45e', inner: '#fff3d6', accent: '#ffd45e', cape: '#f8f1e4', lining: '#a3122a', boot: '#3a1a10', pants: '#2e1218', pauldron: true }
  };
  const SKINS = ['#ffe3cf', '#f7cba8', '#e3a87e', '#c08156', '#8f5838', '#603a24'];
  const HAIR_COLORS = ['#ff6a2b', '#2b2340', '#f6dc86', '#8fc7ff', '#e6e6f2', '#d63a2e', '#8a5bf0', '#6b4226', '#3fbf8f', '#ff8fc8'];
  const EYE_COLORS = ['#ff9a1f', '#3fb4ff', '#ffd23f', '#3fdc8a', '#a65cff', '#ff4a6a', '#8a5a34', '#4ad6d6'];

  // =========================================================
  //   PERSONAGEM (herói, aliados, vilões)
  // =========================================================
  function character(o) {
    const id = 'c' + (++UID);
    const skin = o.skin || SKINS[1];
    const skinS = mix(skin, '#b0505a', 0.28);
    const hair = o.hairColor || HAIR_COLORS[0];
    const eye = o.eyeColor || EYE_COLORS[0];
    const el = o.element || 'fogo';
    const elp = ELEMENT_PALETTE[el];
    const P = Object.assign({}, elp, (o.outfit && OUTFITS[o.outfit]) || {});
    const glow = o.glow || elp.glow;
    const expr = o.expression || 'smile';
    const hs = o.hair || 'espetado';
    const hat = o.hat || 'none';
    const staff = o.staff === undefined ? 'madeira' : o.staff;
    const vb = o.bust ? '58 18 124 150' : '-10 -30 260 440';
    const lashes = !!o.lashes;

    const defs = `
    <defs>
      <linearGradient id="${id}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(skin, .12)}"/><stop offset="1" stop-color="${skin}"/></linearGradient>
      <linearGradient id="${id}hr" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${light(hair, .35)}"/><stop offset=".45" stop-color="${hair}"/><stop offset="1" stop-color="${dark(hair, .45)}"/></linearGradient>
      <linearGradient id="${id}hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark(hair, .2)}"/><stop offset="1" stop-color="${dark(hair, .55)}"/></linearGradient>
      <radialGradient id="${id}ir" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="${light(eye, .65)}"/><stop offset=".45" stop-color="${eye}"/><stop offset="1" stop-color="${dark(eye, .7)}"/></radialGradient>
      <linearGradient id="${id}rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light(P.main, .18)}"/><stop offset=".55" stop-color="${P.main}"/><stop offset="1" stop-color="${P.dark}"/></linearGradient>
      <linearGradient id="${id}cp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.cape}"/><stop offset="1" stop-color="${dark(P.cape, .35)}"/></linearGradient>
      <linearGradient id="${id}ln" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark(P.lining, .45)}"/><stop offset=".5" stop-color="${P.lining}"/><stop offset="1" stop-color="${dark(P.lining, .25)}"/></linearGradient>
      <linearGradient id="${id}tr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light(P.trim, .45)}"/><stop offset=".5" stop-color="${P.trim}"/><stop offset="1" stop-color="${dark(P.trim, .35)}"/></linearGradient>
      <radialGradient id="${id}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${light(glow, .4)}"/><stop offset=".6" stop-color="${glow}" stop-opacity=".55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}au" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="${glow}" stop-opacity=".45"/><stop offset=".6" stop-color="${glow}" stop-opacity=".12"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}bt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(P.boot, .2)}"/><stop offset="1" stop-color="${dark(P.boot, .4)}"/></linearGradient>
      <linearGradient id="${id}sf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${light(o.staffColor || '#8a5a34', .3)}"/><stop offset=".5" stop-color="${o.staffColor || '#8a5a34'}"/><stop offset="1" stop-color="${dark(o.staffColor || '#8a5a34', .5)}"/></linearGradient>
      <clipPath id="${id}eL"><path d="M93,88 Q102,79 114,85 L113,99 Q103,104 94,99 Z"/></clipPath>
      <clipPath id="${id}eR"><path d="M147,88 Q138,79 126,85 L127,99 Q137,104 146,99 Z"/></clipPath>
      <filter id="${id}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>`;

    // ----- camadas -----
    const aura = o.noAura ? '' : `<ellipse class="aura" cx="120" cy="230" rx="118" ry="185" fill="url(#${id}au)"/>`;
    const shadow = o.bust ? '' : `<ellipse cx="120" cy="392" rx="66" ry="10" fill="#000" opacity=".35"/>`;

    const cape = o.noCape ? '' : `
    <g class="cape">
      <path d="M84,146 Q70,200 52,262 Q38,318 30,372 Q58,364 82,376 Q104,366 120,378 Q138,366 160,376 Q184,364 210,372 Q202,318 188,262 Q170,200 156,146 Z" fill="url(#${id}cp)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M92,152 Q82,205 70,262 Q60,316 54,360 Q74,356 90,364 Q106,356 120,366 Q134,356 150,364 Q166,356 186,360 Q180,316 170,262 Q158,205 148,152 Z" fill="url(#${id}ln)"/>
      <path d="M30,372 Q58,364 82,376 Q104,366 120,378 Q138,366 160,376 Q184,364 210,372" fill="none" stroke="url(#${id}tr)" stroke-width="3.2"/>
    </g>`;

    const hairBack = hairBackLayer(hs, id);
    const hood = hat === 'capuz' ? `<path d="M74,104 Q66,30 120,22 Q174,30 166,104 Q170,140 158,156 L82,156 Q70,140 74,104 Z" fill="url(#${id}cp)" stroke="${OL}" stroke-width="2.4"/>` : '';

    const legs = o.bust ? '' : `
    <g class="legs">
      <path d="M101,300 L99,356 L117,356 L118,300 Z" fill="${P.pants}" stroke="${OL}" stroke-width="2"/>
      <path d="M122,300 L123,356 L141,356 L139,300 Z" fill="${P.pants}" stroke="${OL}" stroke-width="2"/>
      <path d="M97,348 Q96,372 92,382 Q88,392 104,392 L120,392 Q122,382 119,372 L119,346 Z" fill="url(#${id}bt)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M121,346 L121,372 Q118,382 120,392 L138,392 Q152,392 148,382 Q144,372 143,348 Z" fill="url(#${id}bt)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M97,352 L120,352 M121,352 L144,352" stroke="url(#${id}tr)" stroke-width="3"/>
      <circle cx="108" cy="352" r="2.6" fill="${glow}"/><circle cx="132" cy="352" r="2.6" fill="${glow}"/>
    </g>`;

    const backArm = `
    <g class="arm-back">
      <path d="M86,150 Q72,168 68,200 Q64,224 60,240 L86,246 Q88,222 92,200 Q96,178 98,160 Z" fill="url(#${id}rb)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M58,236 Q54,252 62,258 L90,256 Q92,246 88,240 Z" fill="${P.dark}" stroke="${OL}" stroke-width="2"/>
      <path d="M58,240 L90,244" stroke="url(#${id}tr)" stroke-width="3"/>
      <ellipse cx="74" cy="264" rx="9" ry="10" fill="url(#${id}sk)" stroke="${OL}" stroke-width="2"/>
    </g>`;

    const pauldrons = P.pauldron ? `
      <path d="M76,148 Q84,134 104,140 Q100,160 82,168 Q72,162 76,148 Z" fill="url(#${id}tr)" stroke="${OL}" stroke-width="2"/>
      <path d="M164,148 Q156,134 136,140 Q140,160 158,168 Q168,162 164,148 Z" fill="url(#${id}tr)" stroke="${OL}" stroke-width="2"/>` : '';
    const armorPlate = P.armor ? `<path d="M100,156 Q120,150 140,156 L138,196 Q120,206 102,196 Z" fill="${light(P.main, .25)}" stroke="${OL}" stroke-width="1.8"/><path d="M120,160 L120,198" stroke="${P.dark}" stroke-width="1.5"/>` : '';
    const stars = P.stars ? [[86, 300], [104, 314], [150, 298], [160, 318], [132, 312], [96, 270], [148, 262]].map(([x, y]) => star(x, y, 3.2, P.trim)).join('') : '';

    const torso = `
    <g class="torso">
      <path d="M84,146 Q120,136 156,146 L161,172 Q157,200 150,222 Q168,272 178,326 Q150,338 120,334 Q90,338 62,326 Q72,272 90,222 Q83,200 79,172 Z" fill="url(#${id}rb)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M120,228 L103,334 Q120,338 137,334 Z" fill="${P.inner}" stroke="${OL}" stroke-width="1.8"/>
      <path d="M150,226 Q166,272 176,324 Q160,330 146,331 Q146,280 138,232 Z" fill="${P.dark}" opacity=".35"/>
      <path d="M120,228 L103,334 M120,228 L137,334" stroke="url(#${id}tr)" stroke-width="3.2" fill="none"/>
      <path d="M62,326 Q90,338 120,334 Q150,338 178,326" stroke="url(#${id}tr)" stroke-width="4" fill="none"/>
      ${[0, 1, 2, 3, 4, 5].map(i => { const x = 72 + i * 19.5; const y = 320 + Math.abs(i - 2.5) * 1.2; return i === 2 || i === 3 ? '' : diamond(x, y - 6, 3.2, P.trim); }).join('')}
      ${stars}
      <path d="M96,150 L120,196 L144,150 Q120,142 96,150 Z" fill="${P.inner}" stroke="${OL}" stroke-width="1.8"/>
      <path d="M96,150 L120,196 L144,150" stroke="url(#${id}tr)" stroke-width="3" fill="none"/>
      ${armorPlate}
      <path d="M88,214 Q120,224 152,214 L153,230 Q120,240 87,230 Z" fill="${P.dark}" stroke="${OL}" stroke-width="2"/>
      <path d="M88,218 Q120,228 152,218" stroke="url(#${id}tr)" stroke-width="1.6" fill="none"/>
      <path d="M120,214 L130,224 L120,236 L110,224 Z" fill="url(#${id}tr)" stroke="${OL}" stroke-width="1.6"/>
      <circle cx="120" cy="224.5" r="4.6" fill="${glow}"/><circle cx="118.5" cy="223" r="1.6" fill="#fff"/>
      <path d="M92,144 Q120,156 148,144 L146,128 Q120,140 94,128 Z" fill="${P.dark}" stroke="${OL}" stroke-width="2"/>
      <path d="M92,144 Q120,156 148,144" stroke="url(#${id}tr)" stroke-width="2.4" fill="none"/>
      ${pauldrons}
    </g>`;

    const neck = `<path d="M110,116 L110,140 Q120,146 130,140 L130,116 Z" fill="${skinS}" stroke="${OL}" stroke-width="2"/>`;

    // rosto
    const face = `
    <g class="head">
      <path d="M82,92 Q76,90 77,98 Q79,108 87,108 Z" fill="${skin}" stroke="${OL}" stroke-width="2"/>
      <path d="M158,92 Q164,90 163,98 Q161,108 153,108 Z" fill="${skin}" stroke="${OL}" stroke-width="2"/>
      <path d="M84,76 Q84,40 120,40 Q156,40 156,76 L156,92 Q154,108 139,118 Q129,125 120,125 Q111,125 101,118 Q86,108 84,92 Z" fill="url(#${id}sk)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M86,70 Q120,58 154,70 L154,80 Q138,72 120,82 Q102,72 86,80 Z" fill="${skinS}" opacity=".55"/>
      ${eyes(id, eye, expr, lashes, o.glowEyes)}
      ${brows(expr, hair)}
      <path d="M121,101 L119,105.5 L122,106" stroke="${skinS}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      ${mouth(expr)}
      <ellipse cx="99" cy="107" rx="6.5" ry="3" fill="#ff6f86" opacity=".32"/>
      <ellipse cx="141" cy="107" rx="6.5" ry="3" fill="#ff6f86" opacity=".32"/>
      ${o.beard ? `<path d="M96,108 Q100,140 120,150 Q140,140 144,108 Q136,122 120,120 Q104,122 96,108 Z" fill="url(#${id}hr)" stroke="${OL}" stroke-width="2"/>` : ''}
      ${o.scar ? `<path d="M140,76 L150,98" stroke="#b0505a" stroke-width="2" stroke-linecap="round"/>` : ''}
    </g>`;

    const hairFront = hairFrontLayer(hs, id);
    const braid = hs === 'tranca' ? braidFront(id) : '';
    const hatLayer = hatFront(hat, id, P, glow);

    const staffLayer = staff ? staffSvg(staff, id, glow, P) : '';

    const frontArm = `
    <g class="arm-front">
      <path d="M154,150 Q170,164 176,186 Q180,200 178,212 L160,218 Q158,200 154,186 Q148,170 142,160 Z" fill="url(#${id}rb)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M156,214 Q154,228 162,232 L184,226 Q186,214 180,208 Z" fill="${P.dark}" stroke="${OL}" stroke-width="2"/>
      <path d="M157,216 L181,210" stroke="url(#${id}tr)" stroke-width="3"/>
      <path d="M172,226 Q168,240 176,244 Q186,246 192,240 Q194,230 188,226 Z" fill="url(#${id}sk)" stroke="${OL}" stroke-width="2"/>
      <path d="M176,232 L190,231 M176,237 L190,236" stroke="${skinS}" stroke-width="1.4"/>
    </g>`;

    const sparkles = o.noSparkles ? '' : `<g class="sparkles">${[[40, 120, 2.4, 0], [206, 90, 2, 1.1], [30, 250, 1.8, .6], [214, 230, 2.6, 1.6], [60, 60, 1.6, 2.1], [190, 300, 1.8, .3]].map(([x, y, r, d]) => `<g style="animation-delay:-${d}s">${star(x, y, r * 2.2, light(glow, .5))}</g>`).join('')}</g>`;

    const HS = 'transform="translate(120 128) scale(1.13) translate(-120 -128)"';
    const headBack = `<g ${HS}>${hood}${hairBack}</g>`;
    const headFront = `<g class="headg" ${HS}>${face}${hairFront}${hatLayer}</g>`;
    const body = o.bust
      ? `${headBack}${neck}${torso}${headFront}${braid}`
      : `${cape}${headBack}${legs}${backArm}${torso}${neck}${headFront}${braid}${staffLayer}${frontArm}`;

    return `<svg class="char-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${defs}${aura}${shadow}<g class="body">${body}</g>${o.bust ? '' : sparkles}</svg>`;
  }

  function star(x, y, r, c) {
    return `<path class="spk" d="M${x},${y - r} Q${x + r * .18},${y - r * .18} ${x + r},${y} Q${x + r * .18},${y + r * .18} ${x},${y + r} Q${x - r * .18},${y + r * .18} ${x - r},${y} Q${x - r * .18},${y - r * .18} ${x},${y - r} Z" fill="${c}"/>`;
  }
  function diamond(x, y, r, c) {
    return `<path d="M${x},${y - r} L${x + r},${y} L${x},${y + r} L${x - r},${y} Z" fill="${c}"/>`;
  }

  function eyes(id, eye, expr, lashes, glowEyes) {
    const one = (side) => {
      const L = side === 'L';
      const cx = L ? 104 : 136;
      const s = L ? 1 : -1; // espelho
      const sclera = L ? 'M93,88 Q102,79 114,85 L113,99 Q103,104 94,99 Z' : 'M147,88 Q138,79 126,85 L127,99 Q137,104 146,99 Z';
      const lid = `M${cx - 13 * s},${90} Q${cx - 4 * s},${76} ${cx + 11 * s},${83}`;
      const flick = `M${cx - 12 * s},${89} L${cx - 17 * s},${86}`;
      const lower = `M${cx - 8 * s},${101.5} Q${cx},${103.5} ${cx + 7 * s},${100}`;
      const closed = expr === 'closed';
      if (closed) return `<path d="M${cx - 10},${94} Q${cx},${100} ${cx + 10},${94}" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      return `
      <g class="eye">
        <path d="${sclera}" fill="#fff"/>
        <g clip-path="url(#${id}e${side})">
          <ellipse cx="${cx + .5}" cy="93" rx="8" ry="10.5" fill="url(#${id}ir)"/>
          <ellipse cx="${cx + .5}" cy="93" rx="8" ry="10.5" fill="none" stroke="${dark(eye, .6)}" stroke-width="1.2"/>
          <ellipse cx="${cx + .5}" cy="93.5" rx="3.6" ry="5.4" fill="${glowEyes ? '#fff' : dark(eye, .85)}"/>
          <path d="M${cx - 7},86 Q${cx},82 ${cx + 8},86 L${cx + 8},89 Q${cx},85 ${cx - 7},89 Z" fill="${OL}" opacity=".35"/>
        </g>
        <circle cx="${cx - 3 + (L ? 0 : 1)}" cy="88.5" r="3.1" fill="#fff"/>
        <circle cx="${cx + 3.2}" cy="97" r="1.5" fill="#fff" opacity=".9"/>
        <path d="${lid}" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="${flick}" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>
        ${lashes ? `<path d="M${cx - 13 * s},89 L${cx - 18 * s},83 M${cx - 10 * s},85 L${cx - 13 * s},79" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/>` : ''}
        <path d="${lower}" stroke="${OL}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/>
      </g>`;
    };
    return one('L') + one('R');
  }
  function brows(expr, hair) {
    const c = dark(hair, .45);
    if (expr === 'angry' || expr === 'determined' || expr === 'shout')
      return `<path d="M92,74 Q102,72 113,79" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M148,74 Q138,72 127,79" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (expr === 'sad' || expr === 'worried')
      return `<path d="M93,77 Q102,72 112,73" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M147,77 Q138,72 128,73" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    return `<path d="M93,75 Q102,70 112,73" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M147,75 Q138,70 128,73" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }
  function mouth(expr) {
    switch (expr) {
      case 'shout': return `<path d="M112,110 Q120,108 128,110 Q127,121 120,121 Q113,121 112,110 Z" fill="#7a1f2e" stroke="${OL}" stroke-width="1.8"/><path d="M115,117 Q120,114 125,117 Q124,120 120,120 Q116,120 115,117Z" fill="#ff7a8a"/><path d="M113,110.5 L127,110.5" stroke="#fff" stroke-width="1.6"/>`;
      case 'angry': return `<path d="M113,114 Q120,111 127,114" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      case 'determined': return `<path d="M113,113 Q121,116 128,111" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      case 'sad': case 'worried': return `<path d="M114,115 Q120,112 126,115" stroke="${OL}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      case 'smirk': return `<path d="M112,112 Q121,115 129,109" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      case 'happy': return `<path d="M112,110 Q120,120 128,110 Z" fill="#7a1f2e" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M115,114 Q120,118 125,114" fill="#ff7a8a"/>`;
      default: return `<path d="M113,111 Q120,116 127,111" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
  }

  function hairBackLayer(hs, id) {
    const f = `fill="url(#${id}hd)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"`;
    switch (hs) {
      case 'espetado':
        return `<path class="hair-back" d="M78,112 L60,92 L74,84 L52,62 L78,58 L66,28 L98,40 L104,8 L124,32 L146,4 L150,36 L180,22 L170,54 L196,58 L174,80 L188,94 L164,104 L162,120 Z" ${f}/>`;
      case 'longo':
        return `<path class="hair-back sway" d="M84,58 Q120,14 156,58 Q172,110 170,172 Q176,222 162,252 L150,228 L142,250 L134,160 L106,160 L98,250 L90,228 L78,252 Q64,222 70,172 Q68,110 84,58 Z" ${f}/>`;
      case 'rabo':
        return `<path d="M80,96 Q72,32 120,26 Q168,32 160,96 Z" ${f}/>
          <path class="hair-back sway" d="M150,40 Q198,40 204,96 Q210,150 192,200 Q186,170 178,190 Q182,150 172,130 Q176,90 150,62 Z" ${f}/>
          <path d="M146,40 Q156,30 164,44 Q156,54 146,48 Z" fill="${'#fff'}" opacity=".0"/>`;
      case 'curto':
        return `<path d="M78,100 Q70,30 120,26 Q170,30 162,100 Q160,112 154,116 L86,116 Q80,112 78,100 Z" ${f}/>`;
      case 'tranca':
        return `<path d="M80,104 Q70,30 120,24 Q170,30 160,104 Q162,130 150,140 L90,140 Q78,130 80,104 Z" ${f}/>`;
      case 'coque':
        return `<circle cx="120" cy="30" r="20" ${f}/><path d="M80,100 Q72,34 120,30 Q168,34 160,100 Z" ${f}/>`;
      default: return '';
    }
  }
  function hairFrontLayer(hs, id) {
    const f = `fill="url(#${id}hr)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"`;
    const shine = (d) => `<path d="${d}" stroke="#fff" stroke-width="3.4" fill="none" opacity=".38" stroke-linecap="round"/>`;
    switch (hs) {
      case 'espetado':
        return `<g class="hair-front"><path d="M80,104 L78,70 Q82,36 120,30 Q158,36 162,70 L160,104 L153,80 L147,94 L141,66 L131,88 L123,62 L113,86 L104,64 L97,92 L90,72 Z" ${f}/>
          <path d="M82,74 L84,118 L90,98 Z M158,74 L156,118 L150,98 Z" ${f}/>
          ${shine('M94,48 Q120,36 146,48')}<path d="M104,54 L110,50 M128,50 L134,54" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/></g>`;
      case 'longo':
        return `<g class="hair-front"><path d="M82,100 Q76,42 120,34 Q164,42 158,100 L150,74 Q140,84 132,70 Q125,82 116,66 Q106,84 96,70 Q92,84 82,100 Z" ${f}/>
          <path class="sway" d="M84,74 Q74,130 86,186 Q90,170 96,174 Q88,130 96,90 Z" ${f}/>
          <path class="sway" d="M156,74 Q166,130 154,186 Q150,170 144,174 Q152,130 144,90 Z" ${f}/>
          ${shine('M96,50 Q120,40 144,50')}</g>`;
      case 'rabo':
        return `<g class="hair-front"><path d="M82,98 Q76,40 120,32 Q164,40 158,98 L150,76 Q142,86 134,70 Q128,84 118,66 Q108,86 98,72 Q92,86 82,98 Z" ${f}/>
          <path d="M84,76 Q80,104 86,122 L94,98 Z M156,76 Q160,104 154,122 L146,98 Z" ${f}/>
          ${shine('M96,48 Q120,38 144,48')}</g>`;
      case 'curto':
        return `<g class="hair-front"><path d="M80,96 Q76,38 120,32 Q164,38 160,96 L154,78 Q146,66 132,64 Q140,74 138,82 Q124,66 106,68 Q100,78 92,80 Q86,86 80,96 Z" ${f}/>
          ${shine('M96,48 Q120,38 144,48')}</g>`;
      case 'tranca':
        return `<g class="hair-front"><path d="M82,100 Q76,40 120,32 Q164,40 158,100 L152,76 Q140,86 132,68 Q120,84 110,66 Q104,82 94,74 Q90,86 82,100 Z" ${f}/>
          <path d="M84,76 Q78,110 86,132 L94,100 Z" ${f}/>
          ${shine('M96,48 Q120,38 144,48')}</g>`;
      case 'coque':
        return `<g class="hair-front"><path d="M82,96 Q78,42 120,36 Q162,42 158,96 L150,72 Q132,58 112,64 Q96,70 90,80 Z" ${f}/>
          <path d="M84,76 Q78,110 86,130 L92,100 Z M156,76 Q162,110 154,130 L148,100 Z" ${f}/>
          ${shine('M98,50 Q120,42 142,50')}</g>`;
      default: return '';
    }
  }
  function braidFront(id) {
    const f = `fill="url(#${id}hr)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"`;
    let s = '<g class="sway">';
    const pts = [[150, 118], [153, 138], [155, 158], [156, 178], [156, 198], [155, 218]];
    pts.forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="10" ry="12" ${f}/>`; });
    s += `<path d="M150,228 Q156,236 160,250 Q154,246 150,254 Q146,244 142,248 Q146,236 150,228 Z" ${f}/>`;
    s += `<rect x="146" y="226" width="16" height="6" rx="3" fill="#bfe8ff" stroke="${OL}" stroke-width="1.6"/>`;
    return s + '</g>';
  }
  function hatFront(hat, id, P, glow) {
    switch (hat) {
      case 'mago':
        return `<g class="hat">
          <path d="M84,50 Q92,10 122,-6 Q150,-20 176,-32 Q160,-10 156,14 Q154,32 158,50 Z" fill="url(#${id}rb)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M150,-14 Q156,-24 176,-32" stroke="${light(P.main, .3)}" stroke-width="2" fill="none"/>
          <ellipse cx="120" cy="52" rx="64" ry="13" fill="${P.dark}" stroke="${OL}" stroke-width="2.4"/>
          <path d="M84,46 Q120,56 158,46 L158,38 Q120,48 86,38 Z" fill="url(#${id}tr)" stroke="${OL}" stroke-width="1.6"/>
          <circle cx="120" cy="45" r="4.5" fill="${glow}" stroke="${OL}" stroke-width="1.2"/>
          ${star(176, -32, 7, P.trim)}</g>`;
      case 'tiara':
        return `<g class="hat"><path d="M86,62 Q120,46 154,62 L152,68 Q120,54 88,68 Z" fill="url(#${id}tr)" stroke="${OL}" stroke-width="1.6"/>
          <path d="M120,36 L128,54 L120,66 L112,54 Z" fill="${glow}" stroke="${OL}" stroke-width="1.6"/><path d="M120,40 L124,54 L120,52 Z" fill="#fff" opacity=".7"/>
          <path d="M100,54 L104,46 L108,56 Z M140,54 L136,46 L132,56 Z" fill="${light(glow, .3)}" stroke="${OL}" stroke-width="1.2"/></g>`;
      case 'capuz':
        return `<g class="hat"><path d="M74,104 Q66,30 120,22 Q174,30 166,104 Q160,70 150,56 Q136,40 120,40 Q104,40 90,56 Q80,70 74,104 Z" fill="url(#${id}cp)" stroke="${OL}" stroke-width="2.4"/>
          <path d="M80,92 Q86,52 120,44 Q154,52 160,92" stroke="url(#${id}tr)" stroke-width="3" fill="none"/></g>`;
      case 'coroa':
        return `<g class="hat"><path class="flame-crown" d="M88,52 L84,20 L98,36 L104,8 L114,32 L120,0 L126,32 L136,8 L142,36 L156,20 L152,52 Q120,44 88,52 Z" fill="${glow}" stroke="${OL}" stroke-width="2" stroke-linejoin="round" opacity=".95"/>
          <path d="M96,48 L98,34 L106,40 L112,24 L120,36 L128,24 L134,40 L142,34 L144,48 Z" fill="${light(glow, .6)}" opacity=".85"/>
          <path d="M88,52 Q120,44 152,52 L152,60 Q120,52 88,60 Z" fill="url(#${id}tr)" stroke="${OL}" stroke-width="1.8"/>
          <circle cx="120" cy="54" r="4" fill="#fff"/></g>`;
      case 'chifres':
        return `<g class="hat"><path d="M92,52 Q70,30 74,-6 Q84,22 104,40 Z" fill="#2a1a33" stroke="${OL}" stroke-width="2.2"/><path d="M148,52 Q170,30 166,-6 Q156,22 136,40 Z" fill="#2a1a33" stroke="${OL}" stroke-width="2.2"/>
          <path d="M80,14 Q84,28 98,40" stroke="#6b3a8a" stroke-width="2" fill="none"/><path d="M160,14 Q156,28 142,40" stroke="#6b3a8a" stroke-width="2" fill="none"/>
          <path d="M100,58 Q120,50 140,58 L136,64 Q120,58 104,64 Z" fill="#ff3a5c" stroke="${OL}" stroke-width="1.4"/></g>`;
      case 'faixa':
        return `<g class="hat"><path d="M84,66 Q120,52 156,66 L156,74 Q120,60 84,74 Z" fill="${P.accent}" stroke="${OL}" stroke-width="1.8"/>
          <path class="sway" d="M84,70 Q66,80 58,100 Q72,92 80,96 Q72,84 86,74 Z" fill="${P.accent}" stroke="${OL}" stroke-width="1.6"/></g>`;
      default: return '';
    }
  }
  function staffSvg(kind, id, glow, P) {
    const orb = (cx, cy, r) => `<g class="orb"><circle cx="${cx}" cy="${cy}" r="${r * 2.6}" fill="url(#${id}gl)" opacity=".9"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${glow}" stroke="${OL}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="${r * .6}" fill="${light(glow, .6)}"/><circle cx="${cx - r * .35}" cy="${cy - r * .35}" r="${r * .28}" fill="#fff"/></g>`;
    switch (kind) {
      case 'cristal':
        return `<g class="staff"><path d="M181,70 L187,70 L189,392 L183,392 Z" fill="#cfd8ea" stroke="${OL}" stroke-width="2"/>
          <path d="M184,26 L196,54 L186,84 L174,54 Z" fill="${light(glow, .3)}" stroke="${OL}" stroke-width="2"/>
          <path d="M184,26 L186,84 L174,54 Z" fill="${glow}" opacity=".6"/>
          <path d="M172,48 L166,62 L176,76 Z M196,48 L204,62 L192,76 Z" fill="${light(glow, .2)}" stroke="${OL}" stroke-width="1.6"/>
          <circle cx="184" cy="56" r="26" fill="url(#${id}gl)" opacity=".7"/>
          <path d="M178,100 L190,100 M178,140 L190,140" stroke="${P.trim}" stroke-width="4"/></g>`;
      case 'lua':
        return `<g class="staff"><path d="M181,74 L187,74 L189,392 L183,392 Z" fill="url(#${id}sf)" stroke="${OL}" stroke-width="2"/>
          <path d="M160,40 Q162,88 184,92 Q206,88 208,40 Q198,76 184,76 Q170,76 160,40 Z" fill="${P.trim}" stroke="${OL}" stroke-width="2"/>
          ${orb(184, 52, 10)}
          <path d="M176,94 L192,94 L190,104 L178,104 Z" fill="${P.trim}" stroke="${OL}" stroke-width="1.6"/></g>`;
      case 'estelar':
        return `<g class="staff"><path d="M181,72 L187,72 L189,392 L183,392 Z" fill="#f3d27a" stroke="${OL}" stroke-width="2"/>
          <path d="M184,18 L192,42 L216,46 L196,60 L202,84 L184,70 L166,84 L172,60 L152,46 L176,42 Z" fill="${P.trim}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
          ${orb(184, 54, 9)}
          <path d="M176,98 L192,98 M176,108 L192,108" stroke="${P.trim}" stroke-width="3"/></g>`;
      case 'lamina':
        return `<g class="staff"><path d="M181,90 L187,90 L188,392 L182,392 Z" fill="#2a2a3a" stroke="${OL}" stroke-width="2"/>
          <path d="M184,10 L194,40 L190,92 L178,92 L174,40 Z" fill="${light(glow, .45)}" stroke="${OL}" stroke-width="2"/>
          <path d="M184,14 L186,90 L190,92 L194,40 Z" fill="${glow}" opacity=".55"/>
          <path d="M166,92 L202,92 L198,100 L170,100 Z" fill="${P.trim}" stroke="${OL}" stroke-width="1.8"/>
          <circle cx="184" cy="50" r="30" fill="url(#${id}gl)" opacity=".55"/></g>`;
      default: // madeira
        return `<g class="staff"><path d="M180,78 Q182,200 184,392 L190,392 Q188,200 188,78 Z" fill="url(#${id}sf)" stroke="${OL}" stroke-width="2"/>
          <path d="M184,82 Q164,74 166,50 Q168,28 186,24 Q206,26 204,50 Q202,64 194,70" fill="none" stroke="url(#${id}sf)" stroke-width="7" stroke-linecap="round"/>
          <path d="M184,82 Q164,74 166,50 Q168,28 186,24 Q206,26 204,50 Q202,64 194,70" fill="none" stroke="${OL}" stroke-width="1.6" opacity=".5"/>
          ${orb(185, 50, 11)}
          <path d="M178,96 L192,96 M178,104 L192,104" stroke="${P.trim}" stroke-width="3"/>
          <path d="M188,120 Q200,128 196,140" stroke="#5aa04a" stroke-width="3" fill="none"/><ellipse cx="197" cy="140" rx="5" ry="3" fill="#6fcf5a" transform="rotate(30 197 140)"/></g>`;
    }
  }

  // =========================================================
  //   PERSONAGENS DA HISTÓRIA
  // =========================================================
  const NPC = {
    luna:    { name: 'Luna', element: 'gelo', hair: 'tranca', hairColor: '#b9d8ff', eyeColor: '#3fb4ff', skin: SKINS[0], hat: 'tiara', staff: 'cristal', lashes: true, outfit: 'elemento', staffColor: '#cfd8ea' },
    kael:    { name: 'Kael', element: 'raio', hair: 'espetado', hairColor: '#e8e8f4', eyeColor: '#ffd23f', skin: SKINS[1], hat: 'none', staff: 'lamina', outfit: 'elemento', scar: true },
    elowen:  { name: 'Mestra Elowen', element: 'vento', hair: 'longo', hairColor: '#cfe9d6', eyeColor: '#3fdc8a', skin: SKINS[1], hat: 'mago', staff: 'lua', lashes: true, outfit: 'elemento', staffColor: '#6b4a2a' },
    dorian:  { name: 'Dorian', element: 'terra', hair: 'curto', hairColor: '#3a2a40', eyeColor: '#ffb347', skin: SKINS[2], hat: 'faixa', staff: 'madeira', outfit: 'elemento' },
    dorianS: { name: 'Dorian', element: 'sombra', hair: 'curto', hairColor: '#3a2a40', eyeColor: '#c84bff', skin: SKINS[2], hat: 'faixa', staff: 'lamina', outfit: 'eclipse', expression: 'smirk', glowEyes: false },
    bram:    { name: 'Ancião Bram', element: 'terra', hair: 'curto', hairColor: '#e8e4dc', eyeColor: '#8a5a34', skin: SKINS[2], hat: 'none', staff: 'madeira', outfit: 'elemento', beard: true, expression: 'smile' },
    malachar:{ name: 'Malachar', element: 'sombra', hair: 'longo', hairColor: '#1c1428', eyeColor: '#ff3a5c', skin: '#d9c8d8', hat: 'chifres', staff: 'lua', outfit: 'eclipse', expression: 'smirk', staffColor: '#2a1a33' },
    selene:  { name: 'Rainha Nívea', element: 'gelo', hair: 'longo', hairColor: '#f2f8ff', eyeColor: '#7fe8ff', skin: '#e6f0ff', hat: 'tiara', staff: 'cristal', lashes: true, outfit: 'estelar', expression: 'angry' },
    aurora:  { name: 'Aurora', element: 'luz', hair: 'longo', hairColor: '#ffe9a8', eyeColor: '#ffd23f', skin: SKINS[0], hat: 'tiara', staff: 'estelar', lashes: true, outfit: 'estelar', expression: 'smile' }
  };

  // =========================================================
  //   MONSTROS
  // =========================================================
  function monster(kind, element, opts = {}) {
    const id = 'm' + (++UID);
    const e = ELEMENT_PALETTE[element] || ELEMENT_PALETTE.sombra;
    const glow = e.glow;
    const c = opts.colors || monsterColors(element);
    const defs = `<defs>
      <radialGradient id="${id}b" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${light(c.main, .35)}"/><stop offset=".55" stop-color="${c.main}"/><stop offset="1" stop-color="${c.dark}"/></radialGradient>
      <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.main, .2)}"/><stop offset="1" stop-color="${c.dark}"/></linearGradient>
      <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${light(glow, .4)}"/><stop offset=".65" stop-color="${glow}" stop-opacity=".5"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}a" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="${opts.boss ? '#ff2a4a' : glow}" stop-opacity="${opts.boss ? .4 : .28}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ecd8"/><stop offset="1" stop-color="#9a8a72"/></linearGradient>
    </defs>`;
    const f = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
    const eyeG = (x, y, r = 7) => `<g class="m-eye"><circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#${id}g)"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .75}" fill="${c.eye}" stroke="${OL}" stroke-width="2"/><ellipse cx="${x - 1}" cy="${y}" rx="${r * .35}" ry="${r * .6}" fill="#fff"/></g>`;
    let body = '';
    switch (kind) {
      case 'slime':
        body = `
        <path d="M62,282 Q36,282 44,248 Q52,188 104,150 Q150,116 198,150 Q250,188 258,248 Q266,282 238,282 Z" fill="url(#${id}b)" ${f}/>
        <path d="M76,262 Q70,230 96,196" stroke="#fff" stroke-width="7" fill="none" opacity=".3" stroke-linecap="round"/>
        <ellipse cx="120" cy="170" rx="22" ry="12" fill="#fff" opacity=".35" transform="rotate(-25 120 170)"/>
        ${crest(150, 128, glow, element, 1)}
        <path d="M92,208 L128,222 M206,208 L170,222" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="112" cy="232" rx="13" ry="16" fill="#fff" ${f}/><ellipse cx="108" cy="234" rx="7" ry="10" fill="${OL}"/><circle cx="105" cy="229" r="3" fill="#fff"/>
        <ellipse cx="186" cy="232" rx="13" ry="16" fill="#fff" ${f}/><ellipse cx="182" cy="234" rx="7" ry="10" fill="${OL}"/><circle cx="179" cy="229" r="3" fill="#fff"/>
        <path d="M124,258 Q148,272 172,258 Q160,266 148,266 Q136,266 124,258 Z" fill="#3a0d1a" ${f}/>
        <path d="M132,261 L136,268 L140,263 M156,263 L160,268 L164,261" fill="#fff"/>
        <path d="M70,282 Q74,294 80,282 M220,282 Q226,296 232,282" fill="${c.dark}"/>`;
        break;
      case 'lobo':
        body = `
        <path d="M262,150 Q292,110 284,70 Q270,110 248,128 Z" fill="url(#${id}l)" ${f}/>
        <path d="M266,140 Q286,100 280,76" stroke="${glow}" stroke-width="6" fill="none" opacity=".8"/>
        <path d="M118,168 Q140,130 200,132 Q254,132 268,170 Q276,214 250,232 L242,286 L222,286 L224,238 Q190,248 158,240 L150,286 L130,286 L128,232 Q110,206 118,168 Z" fill="url(#${id}b)" ${f}/>
        <path d="M206,240 L200,286 L184,286 L190,244 Z" fill="${c.dark}" ${f}/>
        <path d="M118,168 Q104,150 112,118 Q96,96 62,104 Q38,108 24,128 Q30,142 50,146 Q46,162 64,170 Q84,184 112,190 Z" fill="url(#${id}b)" ${f}/>
        <path d="M24,128 Q30,142 50,146 Q36,150 28,140 Z" fill="${OL}"/>
        <path d="M50,146 Q64,156 88,154 L86,162 Q66,166 54,158 Z" fill="#5a0d1a" ${f}/>
        <path d="M56,148 L60,158 L64,150 M72,152 L74,160 L78,152" fill="#fff"/>
        <circle cx="26" cy="128" r="5" fill="${OL}"/>
        <path d="M80,104 L84,62 L104,96 Z" fill="url(#${id}l)" ${f}/><path d="M86,74 L88,92 L98,96 Z" fill="#ff8aa0" opacity=".5"/>
        <path d="M104,102 L118,64 L128,108 Z" fill="url(#${id}l)" ${f}/>
        ${eyeG(72, 122, 7)}
        <path d="M60,114 L86,120" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>
        ${maneFlames(120, 140, 250, glow, element)}
        <path d="M142,230 L136,286 M236,230 L230,286" stroke="${OL}" stroke-width="0"/>
        <path d="M126,280 L132,286 M140,280 L146,286 M222,280 L228,286 M236,280 L242,286" stroke="#fff" stroke-width="2"/>`;
        break;
      case 'golem':
        body = `
        <path d="M110,286 L104,236 L138,230 L146,286 Z M176,286 L172,232 L206,236 L200,286 Z" fill="url(#${id}l)" ${f}/>
        <path d="M86,118 Q100,92 150,92 Q204,92 220,118 L230,186 Q216,236 150,240 Q86,236 74,186 Z" fill="url(#${id}b)" ${f}/>
        <path d="M74,116 Q46,110 34,140 L28,196 Q26,224 46,234 L74,232 L80,186 Z" fill="url(#${id}l)" ${f}/>
        <path d="M18,222 Q14,258 44,268 Q76,270 82,244 Q84,220 56,214 Q26,210 18,222 Z" fill="url(#${id}b)" ${f}/>
        <path d="M226,116 Q254,110 266,140 L272,196 Q274,224 254,234 L226,232 L220,186 Z" fill="url(#${id}l)" ${f}/>
        <path d="M282,222 Q286,258 256,268 Q224,270 218,244 Q216,220 244,214 Q274,210 282,222 Z" fill="url(#${id}b)" ${f}/>
        <path d="M120,62 Q150,40 182,62 L186,100 Q150,112 116,100 Z" fill="url(#${id}b)" ${f}/>
        <path d="M128,82 L146,86 M174,82 L156,86" stroke="${OL}" stroke-width="4"/>
        ${eyeG(136, 90, 6)}${eyeG(166, 90, 6)}
        <circle cx="150" cy="168" r="44" fill="url(#${id}g)"/>
        <path d="M150,148 L166,168 L150,190 L134,168 Z" fill="${light(glow, .3)}" ${f}/>
        <path d="M100,130 L120,150 L112,176 M200,130 L184,152 L196,180 M130,212 L150,196 L170,214 M40,150 L56,170 M258,150 L246,172" stroke="${glow}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".95"/>
        <path d="M96,104 L90,96 M210,104 L216,96" stroke="${OL}" stroke-width="2"/>
        ${crystalsOn(element, glow)}`;
        break;
      case 'espirito':
        body = `
        <g class="float">
        <path d="M150,60 Q220,70 222,150 Q224,206 196,236 Q214,252 230,282 Q196,270 180,252 Q170,276 150,292 Q140,262 126,252 Q104,270 74,276 Q96,250 104,234 Q76,204 78,150 Q80,70 150,60 Z" fill="url(#${id}b)" ${f} opacity=".95"/>
        <path d="M96,150 Q98,96 150,82" stroke="#fff" stroke-width="6" fill="none" opacity=".25" stroke-linecap="round"/>
        <path d="M84,170 Q46,160 30,190 Q52,186 64,196 Q56,176 86,186 Z" fill="url(#${id}l)" ${f}/>
        <path d="M216,170 Q254,160 266,190 Q246,186 236,196 Q244,176 214,186 Z" fill="url(#${id}l)" ${f}/>
        ${crest(150, 64, glow, element, 1.3)}
        <path d="M108,138 Q124,124 140,142 Q124,158 108,138 Z" fill="${OL}"/><path d="M160,142 Q176,124 192,138 Q176,158 160,142 Z" fill="${OL}"/>
        ${eyeG(124, 141, 5)}${eyeG(176, 141, 5)}
        <path d="M128,184 Q150,204 172,184 Q160,214 150,214 Q140,214 128,184 Z" fill="${OL}"/>
        ${[0, 1, 2].map(i => `<circle class="orbit o${i}" cx="${150 + Math.cos(i * 2.1) * 110}" cy="${170 + Math.sin(i * 2.1) * 40}" r="9" fill="url(#${id}g)"/>`).join('')}
        </g>`;
        break;
      case 'draco':
        body = `
        <path d="M170,150 Q150,40 250,20 Q222,60 240,90 Q266,64 296,70 Q262,96 268,130 Q240,120 220,160 Z" fill="url(#${id}l)" ${f}/>
        <path d="M184,140 Q186,70 250,30 M196,148 Q220,90 262,80 M210,154 Q244,120 286,76" stroke="${OL}" stroke-width="2" fill="none" opacity=".6"/>
        <path d="M206,232 Q262,230 290,200 Q296,232 266,252 Q236,268 196,262 Z" fill="url(#${id}b)" ${f}/>
        <path d="M282,206 L298,190 L292,214 Z" fill="${glow}" ${f}/>
        <path d="M110,190 Q120,150 172,150 Q230,152 236,210 Q236,256 196,266 L196,288 L174,288 L172,264 Q150,266 136,262 L134,288 L112,288 L114,252 Q102,226 110,190 Z" fill="url(#${id}b)" ${f}/>
        <path d="M130,200 Q150,240 196,236" stroke="${light(c.main, .45)}" stroke-width="18" fill="none" opacity=".35" stroke-linecap="round"/>
        <path d="M118,180 Q96,150 92,110 Q90,90 76,86 L106,80 Q126,120 140,160 Z" fill="url(#${id}b)" ${f}/>
        <path d="M100,74 Q76,58 44,70 Q20,78 14,96 Q24,106 44,104 Q40,118 58,120 Q86,124 108,108 Q118,92 100,74 Z" fill="url(#${id}b)" ${f}/>
        <path d="M14,96 Q24,106 44,104 L46,112 Q24,114 16,104 Z" fill="#4a0d14"/>
        <path d="M24,100 L28,108 L32,102 M36,104 L38,111 L42,105" fill="#fff"/>
        <path d="M86,70 Q98,30 128,22 Q108,46 104,72 Z" fill="url(#${id}h)" ${f}/>
        <path d="M74,70 Q78,44 96,34 Q88,56 88,72 Z" fill="url(#${id}h)" ${f}/>
        ${eyeG(62, 86, 6)}
        <path d="M52,80 L74,84" stroke="${OL}" stroke-width="3.5"/>
        ${spikesBack(120, 168, 230, glow)}
        <circle cx="18" cy="96" r="22" fill="url(#${id}g)" opacity=".8" class="breath"/>`;
        break;
      case 'serpente':
        body = `
        <path d="M60,292 Q40,250 80,226 Q130,200 150,236 Q170,272 214,262 Q262,250 254,200 Q248,150 196,152 Q150,154 140,110 Q134,72 166,56" fill="none" stroke="${OL}" stroke-width="44" stroke-linecap="round"/>
        <path d="M60,292 Q40,250 80,226 Q130,200 150,236 Q170,272 214,262 Q262,250 254,200 Q248,150 196,152 Q150,154 140,110 Q134,72 166,56" fill="none" stroke="url(#${id}l)" stroke-width="38" stroke-linecap="round"/>
        <path d="M60,292 Q40,250 80,226 Q130,200 150,236 Q170,272 214,262 Q262,250 254,200 Q248,150 196,152 Q150,154 140,110" fill="none" stroke="${light(c.main, .5)}" stroke-width="10" stroke-dasharray="4 14" opacity=".55"/>
        <path d="M256,206 Q284,190 290,160 Q270,176 252,176 Z M232,262 Q262,286 290,280 Q262,270 252,252 Z" fill="${glow}" ${f}/>
        <path d="M150,70 Q130,40 96,40 Q60,40 46,62 Q56,74 78,74 Q70,88 88,92 Q120,96 146,82 Z" fill="url(#${id}b)" ${f}/>
        <path d="M46,62 Q56,74 78,74 L80,82 Q56,84 48,72 Z" fill="#3a0d1a"/>
        <path d="M54,68 L56,78 L60,70 M66,72 L68,80 L72,72" fill="#fff"/>
        <path d="M120,44 Q140,10 170,14 Q150,30 146,50 Z M100,40 Q110,16 132,8 Q118,26 116,42 Z" fill="${glow}" ${f}/>
        ${eyeG(84, 56, 6)}
        <path d="M72,48 L96,54" stroke="${OL}" stroke-width="3.5"/>`;
        break;
      case 'cavaleiro':
        body = `
        <path d="M112,150 Q80,170 78,240 Q70,270 86,290 L214,290 Q230,270 222,240 Q220,170 188,150 Z" fill="${dark(c.main, .3)}" ${f}/>
        <path d="M118,286 L122,236 L144,236 L144,286 Z M156,286 L156,236 L178,236 L182,286 Z" fill="url(#${id}l)" ${f}/>
        <path d="M110,150 Q150,136 190,150 L196,200 Q184,244 150,248 Q116,244 104,200 Z" fill="url(#${id}b)" ${f}/>
        <path d="M150,154 L150,240 M120,190 Q150,204 180,190" stroke="${OL}" stroke-width="2" opacity=".6"/>
        <circle cx="150" cy="196" r="10" fill="${glow}" ${f}/>
        <path d="M96,140 Q108,120 132,132 Q124,160 102,166 Q90,158 96,140 Z" fill="url(#${id}l)" ${f}/>
        <path d="M204,140 Q192,120 168,132 Q176,160 198,166 Q210,158 204,140 Z" fill="url(#${id}l)" ${f}/>
        <path d="M118,80 Q120,48 150,46 Q180,48 182,80 L180,126 Q150,138 120,126 Z" fill="url(#${id}b)" ${f}/>
        <path d="M150,46 Q170,10 210,14 Q184,28 172,54 Z" fill="${glow}" ${f}/>
        <path d="M124,92 L176,92 L172,102 L128,102 Z" fill="${OL}"/>
        <path d="M130,96 L146,98 M154,98 L170,96" stroke="${c.eye}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="138" cy="97" r="10" fill="url(#${id}g)" opacity=".8"/><circle cx="162" cy="97" r="10" fill="url(#${id}g)" opacity=".8"/>
        <path d="M150,104 L150,126" stroke="${OL}" stroke-width="2"/>
        <path d="M70,170 Q60,160 64,150 L84,160 Q84,176 76,180 Z" fill="#888" ${f}/>
        <path d="M60,160 L20,40 L30,36 L72,156 Z" fill="#dfe4f0" ${f}/>
        <path d="M28,40 L66,152" stroke="${glow}" stroke-width="3" opacity=".9"/>
        <path d="M48,168 L92,150" stroke="${c.dark}" stroke-width="10" stroke-linecap="round"/>
        <path d="M212,160 Q250,150 262,180 Q266,226 236,250 Q206,236 204,196 Z" fill="url(#${id}l)" ${f}/>
        <path d="M234,174 L234,236 M216,200 L254,200" stroke="${glow}" stroke-width="4"/>`;
        break;
      case 'eclipse':
        body = `
        <g class="eclipse-rot"><circle cx="150" cy="150" r="140" fill="url(#${id}g)" opacity=".8"/>
        ${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; const x1 = 150 + Math.cos(a) * 96, y1 = 150 + Math.sin(a) * 96, x2 = 150 + Math.cos(a + .1) * 146, y2 = 150 + Math.sin(a + .1) * 146, x3 = 150 + Math.cos(a + .2) * 96, y3 = 150 + Math.sin(a + .2) * 96; return `<path d="M${x1},${y1} L${x2},${y2} L${x3},${y3} Z" fill="${i % 2 ? '#ff3a5c' : glow}" opacity=".9"/>`; }).join('')}</g>
        <circle cx="150" cy="150" r="100" fill="#07030d" ${f}/>
        <circle cx="150" cy="150" r="100" fill="none" stroke="#ff3a5c" stroke-width="5" opacity=".9"/>
        <path d="M80,250 Q60,290 30,296 M220,250 Q240,290 270,296 M110,262 Q110,292 90,300 M190,262 Q190,292 210,300" stroke="#2a0d3a" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M80,250 Q60,290 30,296 M220,250 Q240,290 270,296" stroke="${glow}" stroke-width="3" fill="none" opacity=".7"/>
        <path d="M86,150 Q150,96 214,150 Q150,204 86,150 Z" fill="#fff" ${f}/>
        <circle cx="150" cy="150" r="30" fill="#ff1f45"/><circle cx="150" cy="150" r="30" fill="url(#${id}g)" opacity=".5"/>
        <ellipse cx="150" cy="150" rx="7" ry="24" fill="#07030d"/>
        <circle cx="140" cy="138" r="6" fill="#fff"/>
        <path d="M100,90 L110,70 L120,86 L134,60 L150,82 L166,60 L180,86 L190,70 L200,90" stroke="#ff3a5c" stroke-width="4" fill="none"/>`;
        break;
      case 'humano':
        return `<div class="mon-human">${character(Object.assign({}, opts.npc, { noSparkles: true }))}</div>`;
      default: break;
    }
    const aura = `<ellipse cx="150" cy="200" rx="150" ry="120" fill="url(#${id}a)"/>`;
    const sh = kind === 'eclipse' ? '' : `<ellipse cx="150" cy="290" rx="${kind === 'golem' ? 120 : 100}" ry="12" fill="#000" opacity=".35"/>`;
    return `<svg class="mon-svg ${kind}" viewBox="0 0 300 300" overflow="visible" xmlns="http://www.w3.org/2000/svg">${defs}${aura}${sh}<g class="mbody">${body}</g></svg>`;
  }
  function monsterColors(el) {
    const map = {
      fogo: { main: '#e2452a', dark: '#5a0f12', eye: '#ffe14d' },
      gelo: { main: '#8fd4ff', dark: '#1f4f8a', eye: '#ffffff' },
      raio: { main: '#5a4fb8', dark: '#1a1440', eye: '#ffe14d' },
      vento: { main: '#4fcf8a', dark: '#145c3b', eye: '#f3ffd0' },
      terra: { main: '#a7774a', dark: '#3e2410', eye: '#ffb347' },
      agua: { main: '#2f86d8', dark: '#0d2a5e', eye: '#a8f4ff' },
      luz: { main: '#ffe8a0', dark: '#b8862a', eye: '#ffffff' },
      sombra: { main: '#5b2a8f', dark: '#14071f', eye: '#ff3a5c' }
    };
    return map[el] || map.sombra;
  }
  function crest(x, y, glow, el, s) {
    if (el === 'gelo' || el === 'terra') {
      return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-22,8 L-16,-22 L-8,6 Z M-6,8 L2,-40 L10,6 Z M12,8 L22,-18 L26,8 Z" fill="${light(glow, .3)}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
    }
    if (el === 'raio') {
      return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-6,-44 L12,-14 L0,-12 L14,12 L-12,-18 L0,-20 Z" fill="${glow}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
    }
    return `<g class="crest" transform="translate(${x},${y}) scale(${s})"><path d="M0,10 Q-26,0 -16,-24 Q-12,-10 -4,-12 Q-12,-34 6,-48 Q4,-26 16,-22 Q22,-34 18,-40 Q34,-20 22,2 Q16,10 0,10 Z" fill="${glow}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M2,6 Q-10,-2 -2,-16 Q4,-8 8,-10 Q14,-2 2,6 Z" fill="${light(glow, .6)}"/></g>`;
  }
  function maneFlames(x0, y0, x1, glow, el) {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const x = x0 + (x1 - x0) * (i / 6) + 6, y = y0 - 8 + Math.sin(i) * 4;
      s += `<path class="mane" style="animation-delay:-${i * .15}s" d="M${x - 14},${y + 10} Q${x - 10},${y - 26} ${x + 4},${y - 36} Q${x},${y - 16} ${x + 14},${y + 8} Z" fill="${glow}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    }
    return s;
  }
  function spikesBack(x0, y0, x1, glow) {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const x = x0 + 14 + (x1 - x0 - 30) * (i / 5), y = y0 - 18 + Math.abs(i - 2) * 4;
      s += `<path d="M${x - 10},${y + 10} L${x},${y - 18} L${x + 10},${y + 10} Z" fill="${glow}" stroke="${OL}" stroke-width="2.2"/>`;
    }
    return s;
  }
  function crystalsOn(el, glow) {
    return `<path d="M100,98 L92,64 L110,90 Z M196,96 L208,60 L212,96 Z M236,120 L254,96 L250,128 Z M52,124 L40,98 L62,116 Z" fill="${light(glow, .2)}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }

  // =========================================================
  //   CENÁRIOS
  // =========================================================
  const REGIONS = {
    vila:    { name: 'Vila de Aurelin', sky: ['#2b2a6e', '#ff9a5c', '#ffd28a'], sun: '#fff1c2', far: '#5a4a8a', mid: '#3a5a6a', near: '#2a4030', ground: '#5b4a3a', amb: 'fireflies', feat: 'vila' },
    floresta:{ name: 'Bosque Sussurrante', sky: ['#0f2a3a', '#2a6a6a', '#9ad6b0'], sun: '#e8ffd8', far: '#1f4a4a', mid: '#1a3a2e', near: '#10261c', ground: '#3a4a2e', amb: 'leaves', feat: 'floresta' },
    vulcao:  { name: 'Vulcão Ignis', sky: ['#1a0508', '#7a1a10', '#ff6a2a'], sun: '#ffcf6a', far: '#3a1010', mid: '#2a0a0a', near: '#1a0606', ground: '#3a1a14', amb: 'embers', feat: 'vulcao' },
    gelo:    { name: 'Lago Congelado', sky: ['#0a1838', '#2a5a9a', '#bfe8ff'], sun: '#f4fdff', far: '#6a8ac8', mid: '#9ac0e8', near: '#dff2ff', ground: '#b8d8f0', amb: 'snow', feat: 'gelo' },
    raio:    { name: 'Montanha dos Trovões', sky: ['#07061a', '#2a2050', '#5a4a8a'], sun: '#cfc0ff', far: '#2a2448', mid: '#1c1838', near: '#120f26', ground: '#2a2640', amb: 'sparks', feat: 'raio' },
    deserto: { name: 'Deserto de Âmbar', sky: ['#3a5aa8', '#f0a050', '#ffe0a0'], sun: '#fff6d0', far: '#c0703a', mid: '#d8904a', near: '#e8b060', ground: '#d8a058', amb: 'sand', feat: 'deserto' },
    mar:     { name: 'Mar de Safira', sky: ['#0a1a48', '#2a6ab8', '#9ae0ff'], sun: '#f0fcff', far: '#2a5a9a', mid: '#1a4a8a', near: '#0f3a70', ground: '#2a4a6a', amb: 'bubbles', feat: 'mar' },
    cidade:  { name: 'Capital Lumeria', sky: ['#1a0a20', '#7a2a3a', '#ff7a4a'], sun: '#ffb070', far: '#3a2040', mid: '#2a1830', near: '#1a1020', ground: '#4a3a3a', amb: 'ash', feat: 'cidade' },
    templo:  { name: 'Santuário da Aurora', sky: ['#1a1040', '#6a5ac8', '#ffe8b0'], sun: '#fffbe8', far: '#7a6ab8', mid: '#4a3a88', near: '#2a2058', ground: '#c8b8e8', amb: 'motes', feat: 'templo' },
    castelo: { name: 'Castelo do Eclipse', sky: ['#05020a', '#2a0a2a', '#6a1030'], sun: '#ff2a4a', far: '#1a0a1a', mid: '#12060f', near: '#0a0408', ground: '#1e1420', amb: 'ash', feat: 'castelo', eclipse: true },
    arena:   { name: 'Arena das Estrelas', sky: ['#0a0a2a', '#3a2a7a', '#e08ac8'], sun: '#ffe8ff', far: '#3a2a6a', mid: '#2a1f50', near: '#1a1438', ground: '#5a4a7a', amb: 'motes', feat: 'arena' }
  };

  function background(region) {
    const R = REGIONS[region] || REGIONS.vila;
    const id = 'bg' + (++UID);
    const rnd = rand(region.length * 977 + region.charCodeAt(0) * 31);
    const W = 1000, H = 600;
    let stars = '';
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W, y = rnd() * H * .5, r = rnd() * 1.6 + .3;
      stars += `<circle class="tw" style="animation-delay:-${(rnd() * 4).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(rnd() * .7 + .2).toFixed(2)}"/>`;
    }
    const ridge = (base, amp, seg, color, jag, op = 1) => {
      let d = `M0,${H} L0,${base}`;
      for (let i = 0; i <= seg; i++) {
        const x = (i / seg) * W;
        const y = base - (jag ? (i % 2 ? amp * (.5 + rnd() * .5) : amp * rnd() * .3) : Math.sin(i * 1.3 + rnd()) * amp * .5 + amp * .5 * rnd());
        d += ` L${x.toFixed(0)},${y.toFixed(0)}`;
      }
      return `<path d="${d} L${W},${H} Z" fill="${color}" opacity="${op}"/>`;
    };
    const hills = (base, amp, color, n) => {
      let d = `M0,${H} L0,${base}`;
      for (let i = 0; i < n; i++) {
        const x0 = (i / n) * W, x1 = ((i + 1) / n) * W;
        d += ` Q${((x0 + x1) / 2).toFixed(0)},${(base - amp * (.5 + rnd() * .7)).toFixed(0)} ${x1.toFixed(0)},${base}`;
      }
      return `<path d="${d} L${W},${H} Z" fill="${color}"/>`;
    };
    let feat = '';
    const f = R.feat;
    if (f === 'vila' || f === 'floresta') {
      feat += ridge(300, 120, 10, R.far, false, .85) + hills(380, 80, R.mid, 6);
      // árvores
      for (let i = 0; i < 18; i++) {
        const x = rnd() * W, s = .6 + rnd() * .8, y = 400 + rnd() * 30;
        feat += `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(${s.toFixed(2)})"><rect x="-4" y="-10" width="8" height="30" fill="#2a1a10"/><path d="M0,-90 L34,-6 L-34,-6 Z" fill="${R.near}"/><path d="M0,-110 L26,-46 L-26,-46 Z" fill="${mix(R.near, '#3a7a4a', .3)}"/></g>`;
      }
      if (f === 'vila') {
        for (let i = 0; i < 6; i++) {
          const x = 80 + i * 160 + rnd() * 40, y = 430, w = 70 + rnd() * 30, h = 50 + rnd() * 20;
          feat += `<g><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#3a2a3a"/><path d="M${x - 10},${y - h} L${x + w / 2},${y - h - 44} L${x + w + 10},${y - h} Z" fill="#6a2a2a"/><rect x="${x + w * .35}" y="${y - h * .6}" width="14" height="14" fill="#ffd27a" class="win"/><rect x="${x + w * .65}" y="${y - h * .6}" width="10" height="14" fill="#ffb84a" class="win"/></g>`;
        }
        feat += `<path d="M520,420 L520,330 L560,290 L600,330 L600,420 Z" fill="#3a2a4a"/><rect x="552" y="330" width="16" height="22" fill="#ffd27a" class="win"/>`;
      }
    } else if (f === 'vulcao') {
      feat += ridge(330, 140, 14, R.far, true, .9);
      feat += `<path d="M300,600 L470,170 Q500,150 530,170 L700,600 Z" fill="#2a0a08"/><path d="M470,170 Q500,190 530,170 Q520,160 500,158 Q480,160 470,170 Z" fill="#ff8a2a"/>
        <path d="M490,175 Q480,260 440,330 Q470,280 500,240 Q520,300 560,360 Q530,280 512,175 Z" fill="#ff5a1a" opacity=".85"/>
        <ellipse cx="500" cy="160" rx="120" ry="40" fill="#ff6a2a" opacity=".25" filter="url(#${id}b)"/>`;
      feat += hills(440, 70, R.mid, 5);
      feat += `<path d="M0,470 Q200,440 400,470 T800,460 T1000,470 L1000,600 L0,600 Z" fill="#ff4a10" opacity=".6"/>`;
    } else if (f === 'gelo') {
      feat += `<g opacity=".55"><path d="M0,120 Q250,40 500,110 T1000,80" stroke="#6affc8" stroke-width="40" fill="none" filter="url(#${id}b)"/><path d="M0,160 Q300,90 600,150 T1000,120" stroke="#a87aff" stroke-width="30" fill="none" filter="url(#${id}b)"/></g>`;
      feat += ridge(320, 160, 12, R.far, true, .95);
      for (let i = 0; i < 12; i++) {
        const x = rnd() * W, h = 60 + rnd() * 120, y = 440;
        feat += `<path d="M${x - 16},${y} L${x},${y - h} L${x + 16},${y} Z" fill="#dff4ff" opacity=".9"/><path d="M${x},${y - h} L${x + 16},${y} L${x + 4},${y} Z" fill="#8ab8e8" opacity=".8"/>`;
      }
      feat += `<rect x="0" y="440" width="1000" height="160" fill="#cfe9ff" opacity=".5"/>`;
    } else if (f === 'raio') {
      feat += ridge(340, 220, 10, R.far, true, 1) + ridge(400, 120, 14, R.mid, true, 1);
      for (let i = 0; i < 6; i++) feat += `<ellipse cx="${rnd() * W}" cy="${60 + rnd() * 100}" rx="${120 + rnd() * 100}" ry="${26 + rnd() * 20}" fill="#3a3070" opacity=".6"/>`;
      feat += `<path class="bgbolt" d="M640,0 L620,80 L650,90 L610,200 L640,210 L600,320" stroke="#e8e0ff" stroke-width="4" fill="none"/>`;
    } else if (f === 'deserto') {
      feat += hills(360, 90, R.far, 4) + hills(410, 70, R.mid, 5) + hills(450, 50, R.near, 6);
      feat += `<g fill="#8a5a2a"><path d="M150,400 L190,330 L230,400 Z"/><path d="M780,410 L800,360 L840,360 L860,410 Z"/></g>`;
      feat += `<g fill="#3a5a2a"><path d="M700,430 L700,380 M700,400 L690,392" stroke="#3a6a2a" stroke-width="8" stroke-linecap="round"/></g>`;
    } else if (f === 'mar') {
      feat += ridge(380, 60, 8, R.far, false, .7);
      feat += `<rect x="0" y="380" width="1000" height="220" fill="${R.mid}"/>`;
      for (let i = 0; i < 9; i++) { const y = 395 + i * 22; feat += `<path class="wave" style="animation-delay:-${i * .4}s" d="M-40,${y} Q40,${y - 10} 120,${y} T280,${y} T440,${y} T600,${y} T760,${y} T920,${y} T1080,${y}" stroke="#8ae0ff" stroke-width="3" fill="none" opacity="${.15 + i * .04}"/>`; }
      feat += `<path d="M80,420 L110,330 L150,340 L180,420 Z M840,430 L870,350 L910,340 L940,430 Z" fill="#1a2a4a"/>`;
    } else if (f === 'cidade' || f === 'castelo') {
      feat += ridge(360, 100, 10, R.far, true, .9);
      const n = f === 'cidade' ? 12 : 5;
      for (let i = 0; i < n; i++) {
        const x = (i / n) * W + rnd() * 40, w = f === 'castelo' ? 60 : 50 + rnd() * 40, h = f === 'castelo' ? 160 + rnd() * 160 : 80 + rnd() * 130;
        feat += `<rect x="${x}" y="${440 - h}" width="${w}" height="${h}" fill="${R.mid}"/><path d="M${x - 8},${440 - h} L${x + w / 2},${440 - h - 50} L${x + w + 8},${440 - h} Z" fill="${R.mid}"/>`;
        for (let k = 0; k < 4; k++) feat += `<rect class="win" style="animation-delay:-${(rnd() * 3).toFixed(1)}s" x="${x + 10 + rnd() * (w - 24)}" y="${440 - h + 20 + rnd() * (h - 40)}" width="7" height="11" fill="${f === 'castelo' ? '#ff3a5c' : '#ffb04a'}"/>`;
      }
      if (f === 'cidade') for (let i = 0; i < 5; i++) feat += `<path d="M${rnd() * W},440 Q${rnd() * W},300 ${rnd() * W},180" stroke="#1a0a10" stroke-width="${20 + rnd() * 20}" opacity=".35" fill="none" filter="url(#${id}b)"/>`;
    } else if (f === 'templo') {
      feat += hills(360, 90, R.far, 4);
      for (let i = 0; i < 8; i++) { const x = 60 + i * 125; feat += `<rect x="${x}" y="230" width="26" height="210" fill="${R.mid}"/><rect x="${x - 6}" y="222" width="38" height="12" fill="${mix(R.mid, '#fff', .2)}"/>`; }
      feat += `<rect x="0" y="210" width="1000" height="16" fill="${mix(R.mid, '#fff', .15)}"/>`;
    } else if (f === 'arena') {
      feat += `<path d="M0,420 L0,240 Q500,150 1000,240 L1000,420 Z" fill="${R.far}"/>`;
      for (let i = 0; i < 16; i++) { const x = i * 66; feat += `<path d="M${x + 10},420 L${x + 10},${280 - Math.sin(i / 15 * Math.PI) * 60} Q${x + 33},${250 - Math.sin(i / 15 * Math.PI) * 60} ${x + 56},${280 - Math.sin(i / 15 * Math.PI) * 60} L${x + 56},420 Z" fill="${R.mid}"/>`; }
      feat += `<path d="M0,420 L1000,420 L1000,380 Q500,330 0,380 Z" fill="${R.near}"/>`;
      for (let i = 0; i < 6; i++) feat += `<path d="M${100 + i * 160},0 L${60 + i * 160},420 L${140 + i * 160},420 Z" fill="#fff" opacity=".04"/>`;
    }
    const sunY = R.eclipse ? 150 : 170;
    const sun = R.eclipse
      ? `<circle cx="700" cy="${sunY}" r="110" fill="url(#${id}s)"/><circle cx="700" cy="${sunY}" r="62" fill="#ff2a4a"/><circle cx="712" cy="${sunY - 6}" r="58" fill="#05020a"/>`
      : `<circle cx="720" cy="${sunY}" r="160" fill="url(#${id}s)"/><circle cx="720" cy="${sunY}" r="46" fill="${R.sun}" opacity=".95"/>`;

    // plataforma mágica
    const plat = `
      <ellipse cx="500" cy="520" rx="560" ry="90" fill="${R.ground}"/>
      <ellipse cx="500" cy="520" rx="560" ry="90" fill="url(#${id}gr)"/>
      <g class="runes" opacity=".75">
        <ellipse cx="500" cy="525" rx="300" ry="46" fill="none" stroke="url(#${id}rn)" stroke-width="3"/>
        <ellipse cx="500" cy="525" rx="250" ry="37" fill="none" stroke="url(#${id}rn)" stroke-width="1.5" stroke-dasharray="10 8"/>
        <ellipse cx="500" cy="525" rx="180" ry="27" fill="none" stroke="url(#${id}rn)" stroke-width="2.5"/>
        <path d="M320,525 L500,498 L680,525 L500,552 Z" fill="none" stroke="url(#${id}rn)" stroke-width="1.5"/>
      </g>`;

    return `<svg class="bg-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${R.sky[0]}"/><stop offset=".6" stop-color="${R.sky[1]}"/><stop offset="1" stop-color="${R.sky[2]}"/></linearGradient>
        <radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${R.sun}" stop-opacity=".9"/><stop offset=".35" stop-color="${R.sun}" stop-opacity=".35"/><stop offset="1" stop-color="${R.sun}" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}gr" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
        <linearGradient id="${id}rn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a87aff" stop-opacity="0"/><stop offset=".5" stop-color="${R.eclipse ? '#ff3a5c' : '#c9a8ff'}"/><stop offset="1" stop-color="#a87aff" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${R.sky[2]}" stop-opacity="0"/><stop offset="1" stop-color="${R.sky[2]}" stop-opacity=".35"/></linearGradient>
        <filter id="${id}b"><feGaussianBlur stdDeviation="18"/></filter>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#${id}k)"/>
      ${stars}${sun}
      ${feat}
      <rect y="300" width="${W}" height="160" fill="url(#${id}fg)"/>
      ${plat}
    </svg>`;
  }

  // =========================================================
  //   ÍCONES DOS ELEMENTOS
  // =========================================================
  const ICON_PATHS = {
    fogo: 'M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z',
    gelo: 'M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4 1-1 4M20 14l-4-1 1-4',
    raio: 'M13 2L4 14h7l-2 8 9-12h-7z',
    vento: 'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8a2 2 0 1 1-2 2',
    terra: 'M2 20l7-12 4 6 3-4 6 10z',
    agua: 'M12 2c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13z',
    luz: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
    sombra: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
    apoio: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z'
  };
  function icon(el, size = 20, color) {
    const p = ICON_PATHS[el] || ICON_PATHS.apoio;
    const c = color || (ELEMENT_PALETTE[el] ? ELEMENT_PALETTE[el].glow : '#ff8fb0');
    const stroke = el === 'gelo' || el === 'vento' || el === 'luz';
    return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" ${stroke ? `fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"` : `fill="${c}"`}/></svg>`;
  }

  window.ART = { character, monster, background, icon, NPC, REGIONS, ELEMENT_PALETTE, OUTFITS, SKINS, HAIR_COLORS, EYE_COLORS, mix, light, dark };
})();
