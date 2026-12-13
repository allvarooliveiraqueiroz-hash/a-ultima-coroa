/* =========================================================
   A ÚLTIMA COROA — EFEITOS DE MAGIA (canvas + partículas)
   ========================================================= */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const rr = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];
  const ease = {
    out: t => 1 - (1 - t) ** 3,
    in: t => t * t * t,
    inOut: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
    back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2
  };
  const spriteCache = {};
  function glowSprite(color) {
    if (spriteCache[color]) return spriteCache[color];
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(.18, color);
    gr.addColorStop(.5, hexA(color, .35));
    gr.addColorStop(1, hexA(color, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    spriteCache[color] = c;
    return c;
  }
  function softSprite(color) {
    const k = 'soft' + color;
    if (spriteCache[k]) return spriteCache[k];
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, hexA(color, 1));
    gr.addColorStop(.55, hexA(color, .55));
    gr.addColorStop(1, hexA(color, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    spriteCache[k] = c;
    return c;
  }
  function hexA(hex, a) {
    if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(x => x + x).join('') : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  class FX {
    constructor(canvas) {
      this.c = canvas;
      this.ctx = canvas.getContext('2d');
      this.parts = [];
      this.objs = [];
      this.speed = 1;
      this.ambient = null;
      this.ambAcc = 0;
      this.onShake = null;
      this.onFlash = null;
      this.W = 0; this.H = 0; this.unit = 1;
      this.last = performance.now();
      this.running = true;
      this.resize();
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(canvas);
      const loop = (t) => {
        if (!this.running) return;
        const dt = Math.min(50, t - this.last);
        this.last = t;
        this.step(dt);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    destroy() { this.running = false; this._ro.disconnect(); }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.c.clientWidth, h = this.c.clientHeight;
      if (!w || !h) return;
      this.W = w; this.H = h;
      this.c.width = Math.round(w * dpr);
      this.c.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.unit = Math.min(w, h * 1.6) / 600; // escala base
    }
    clear() { this.parts.length = 0; this.objs.length = 0; }
    wait(ms) { return new Promise(r => setTimeout(r, ms / this.speed)); }
    p(o) {
      if (this.parts.length > 1400) return;
      const u = this.unit;
      const q = Object.assign({ vx: 0, vy: 0, ax: 0, ay: 0, drag: 0, life: 600, size: 10, size1: null, color: '#fff', alpha: 1, kind: 'glow', rot: 0, vr: 0, blend: 'lighter', fade: 1 }, o);
      q.size *= u; if (q.size1 != null) q.size1 *= u;
      q.vx *= u; q.vy *= u; q.ax *= u; q.ay *= u;
      q.max = q.life;
      this.parts.push(q);
      return q;
    }
    obj(dur, draw, blend = 'lighter') {
      return new Promise(res => this.objs.push({ t: 0, dur, draw, blend, res }));
    }
    step(dt) {
      const ctx = this.ctx, k = dt * this.speed;
      ctx.clearRect(0, 0, this.W, this.H);
      // ambiente
      if (this.ambient) this.ambientStep(dt);
      // objetos
      for (let i = this.objs.length - 1; i >= 0; i--) {
        const o = this.objs[i];
        o.t += k;
        const p = Math.min(1, o.t / o.dur);
        ctx.save();
        ctx.globalCompositeOperation = o.blend;
        try { o.draw(ctx, p, o); } catch (e) { /* ignora */ }
        ctx.restore();
        if (p >= 1) { this.objs.splice(i, 1); o.res(); }
      }
      // partículas
      const s = k / 16.67;
      for (let i = this.parts.length - 1; i >= 0; i--) {
        const q = this.parts[i];
        q.life -= k;
        if (q.life <= 0) { this.parts.splice(i, 1); continue; }
        q.vx += q.ax * s; q.vy += q.ay * s;
        if (q.drag) { const d = Math.pow(1 - q.drag, s); q.vx *= d; q.vy *= d; }
        q.x += q.vx * s; q.y += q.vy * s;
        q.rot += q.vr * s;
        if (q.update) q.update(q, s);
      }
      for (const q of this.parts) this.drawPart(ctx, q);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    drawPart(ctx, q) {
      const t = 1 - q.life / q.max;
      const size = q.size1 != null ? q.size + (q.size1 - q.size) * t : q.size;
      let a = q.alpha * (q.fade ? (t < .1 ? t / .1 : 1 - Math.max(0, t - .4) / .6) : 1);
      if (a <= 0 || size <= 0) return;
      ctx.globalCompositeOperation = q.blend;
      ctx.globalAlpha = Math.min(1, a);
      const col = Array.isArray(q.color) ? q.color[Math.min(q.color.length - 1, (t * q.color.length) | 0)] : q.color;
      switch (q.kind) {
        case 'glow': ctx.drawImage(glowSprite(col), q.x - size, q.y - size, size * 2, size * 2); break;
        case 'soft': ctx.drawImage(softSprite(col), q.x - size, q.y - size, size * 2, size * 2); break;
        case 'spark': {
          ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, size * .25); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * (q.tail || 3), q.y - q.vy * (q.tail || 3)); ctx.stroke(); break;
        }
        case 'shard': {
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(size * .4, 0); ctx.lineTo(0, size * .7); ctx.lineTo(-size * .4, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(size * .4, 0); ctx.lineTo(0, 0); ctx.fill();
          ctx.restore(); break;
        }
        case 'rock': {
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
          ctx.fillStyle = col; ctx.strokeStyle = '#1b1230'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(-size, -size * .3); ctx.lineTo(-size * .2, -size); ctx.lineTo(size * .9, -size * .5); ctx.lineTo(size * .7, size * .7); ctx.lineTo(-size * .5, size * .8); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore(); break;
        }
        case 'leaf': {
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.scale(1, Math.abs(Math.sin(q.rot * 2)) * .7 + .3);
          ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, size, size * .45, 0, 0, TAU); ctx.fill();
          ctx.restore(); break;
        }
        case 'drop': {
          ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(q.x, q.y, size * .55, size, Math.atan2(q.vy, q.vx) + Math.PI / 2, 0, TAU); ctx.fill(); break;
        }
        case 'ring': {
          ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, (q.width || 4) * this.unit * (1 - t));
          ctx.beginPath(); ctx.ellipse(q.x, q.y, size, size * (q.squash || 1), 0, 0, TAU); ctx.stroke(); break;
        }
        case 'star': {
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = col;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.moveTo(0, 0); ctx.quadraticCurveTo(size * .15, size * .15, 0, size); ctx.quadraticCurveTo(-size * .15, size * .15, 0, 0); }
          ctx.fill(); ctx.restore(); break;
        }
      }
    }

    // ---------- utilidades visuais ----------
    shake(i, d = 400) { this.onShake && this.onShake(i, d / this.speed); }
    flash(color = '#fff', d = 250, a = .6) {
      return this.obj(d, (ctx, p) => { ctx.globalAlpha = a * (1 - p); ctx.fillStyle = color; ctx.fillRect(0, 0, this.W, this.H); }, 'source-over');
    }
    darken(d, a = .5, color = '#05020c') {
      return this.obj(d, (ctx, p) => {
        const k = p < .15 ? p / .15 : p > .8 ? (1 - p) / .2 : 1;
        ctx.globalAlpha = a * k; ctx.fillStyle = color; ctx.fillRect(0, 0, this.W, this.H);
      }, 'source-over');
    }
    burst(x, y, colors, n, spd, size, life, extra = {}) {
      for (let i = 0; i < n; i++) {
        const a = rr(0, TAU), v = rr(spd * .3, spd);
        this.p(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (extra.squash || 1), drag: .06, life: rr(life * .6, life), size: rr(size * .5, size), size1: 0, color: pick(colors) }, extra));
      }
    }
    sparks(x, y, colors, n, spd, extra = {}) {
      for (let i = 0; i < n; i++) {
        const a = rr(0, TAU), v = rr(spd * .4, spd);
        this.p(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: .25, drag: .04, life: rr(250, 600), size: rr(5, 10), kind: 'spark', color: pick(colors) }, extra));
      }
    }
    ring(x, y, color, r, d, width = 6, squash = .35) {
      this.p({ x, y, kind: 'ring', size: r * .1, size1: r, life: d, color, width, squash, fade: 0 });
    }
    glowAt(x, y, color, r, d) { this.p({ x, y, size: r, size1: r * 1.4, life: d, color }); }
    bolt(x1, y1, x2, y2, color, width, d, jag = .18) {
      const u = this.unit;
      let pts = null, age = 0;
      const gen = () => {
        const n = 12, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
        pts = [[x1, y1]];
        for (let i = 1; i < n; i++) { const t = i / n, off = rr(-1, 1) * len * jag * Math.sin(t * Math.PI); pts.push([x1 + dx * t + nx * off, y1 + dy * t + ny * off]); }
        pts.push([x2, y2]);
      };
      gen();
      return this.obj(d, (ctx, p) => {
        age++; if (age % 3 === 0) gen();
        const a = p < .7 ? 1 : (1 - p) / .3;
        const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts) ctx.lineTo(q[0], q[1]); };
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.globalAlpha = .25 * a; ctx.strokeStyle = color; ctx.lineWidth = width * 5 * u; path(); ctx.stroke();
        ctx.globalAlpha = .6 * a; ctx.lineWidth = width * 2 * u; path(); ctx.stroke();
        ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = width * .7 * u; path(); ctx.stroke();
        // galhos
        if (age % 2) {
          ctx.globalAlpha = .7 * a; ctx.strokeStyle = color; ctx.lineWidth = width * .5 * u;
          const b = pts[(Math.random() * (pts.length - 2) + 1) | 0];
          ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + rr(-40, 40) * u, b[1] + rr(10, 50) * u); ctx.stroke();
        }
      });
    }
    // projétil ao longo de curva; desenhado por "draw(ctx,x,y,p)"; trail(x,y)
    projectile(from, to, d, arc, draw, trail) {
      const cx = (from.x + to.x) / 2, cy = Math.min(from.y, to.y) - arc * this.unit;
      return this.obj(d, (ctx, p) => {
        const t = ease.inOut(p);
        const x = (1 - t) ** 2 * from.x + 2 * (1 - t) * t * cx + t * t * to.x;
        const y = (1 - t) ** 2 * from.y + 2 * (1 - t) * t * cy + t * t * to.y;
        trail && trail(x, y, p);
        draw && draw(ctx, x, y, p);
      });
    }
    sprite(ctx, color, x, y, r, a = 1) { ctx.globalAlpha = a; ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2); }

    // ---------- ambiente ----------
    setAmbient(kind) { this.ambient = kind; }
    ambientStep(dt) {
      this.ambAcc += dt;
      const rate = { embers: 60, snow: 45, leaves: 220, fireflies: 260, sparks: 160, sand: 50, bubbles: 180, ash: 80, motes: 140 }[this.ambient] || 200;
      while (this.ambAcc > rate) {
        this.ambAcc -= rate;
        const W = this.W, H = this.H;
        switch (this.ambient) {
          case 'embers': this.p({ x: rr(0, W), y: H + 10, vx: rr(-.4, .4), vy: rr(-1.6, -.6), life: rr(2500, 5000), size: rr(2, 5), color: pick(['#ff7a1a', '#ffb347', '#ff4a1a']), alpha: .9, update: q => { q.vx += Math.sin(q.life * .004) * .02; } }); break;
          case 'snow': this.p({ x: rr(-50, W), y: -10, vx: rr(.2, .8), vy: rr(.5, 1.4), life: 7000, size: rr(1.5, 4), color: '#ffffff', kind: 'soft', blend: 'source-over', alpha: .9 }); break;
          case 'leaves': this.p({ x: rr(0, W), y: -10, vx: rr(.3, 1.2), vy: rr(.5, 1), vr: rr(-.08, .08), life: 7000, size: rr(4, 7), color: pick(['#6fcf5a', '#9ad66a', '#e0c050']), kind: 'leaf', blend: 'source-over', alpha: .85 }); break;
          case 'fireflies': this.p({ x: rr(0, W), y: rr(H * .3, H * .8), vx: rr(-.3, .3), vy: rr(-.3, .1), life: rr(3000, 6000), size: rr(3, 6), color: '#e8ff8a', alpha: .9, update: q => { q.vx += rr(-.03, .03); q.vy += rr(-.03, .03); } }); break;
          case 'sparks': this.p({ x: rr(0, W), y: rr(0, H * .6), vx: 0, vy: rr(.2, .6), life: rr(800, 1600), size: rr(2, 4), color: pick(['#cfc0ff', '#ffe14d']), alpha: .8 }); if (Math.random() < .02) { this.flash('#cfc0ff', 180, .18); } break;
          case 'sand': this.p({ x: -10, y: rr(H * .2, H), vx: rr(2, 4), vy: rr(-.2, .2), life: 4000, size: rr(1.5, 3), color: '#ffe0a0', kind: 'soft', blend: 'source-over', alpha: .6 }); break;
          case 'bubbles': this.p({ x: rr(0, W), y: H + 10, vx: 0, vy: rr(-1.2, -.5), life: 5000, size: rr(3, 7), size1: null, color: '#bff4ff', kind: 'ring', width: 1.6, squash: 1, alpha: .7, update: q => { q.vx = Math.sin(q.life * .003) * .3; } }); break;
          case 'ash': this.p({ x: rr(0, W), y: -10, vx: rr(-.3, .5), vy: rr(.4, 1), life: 6000, size: rr(1.5, 4), color: pick(['#ff3a5c', '#5a4a5a', '#ff8a5a']), alpha: .7, vr: .05, kind: 'soft', blend: 'source-over' }); break;
          case 'motes': this.p({ x: rr(0, W), y: rr(H * .2, H), vx: rr(-.2, .2), vy: rr(-.6, -.2), life: rr(3000, 5000), size: rr(2, 5), color: pick(['#ffe8a8', '#c9a8ff', '#ffffff']), alpha: .8 }); break;
        }
      }
    }
  }

  // =========================================================
  //   BIBLIOTECA DE MAGIAS
  //   cada efeito: async (fx, from, to, s, hit) — chama hit() no impacto
  // =========================================================
  const FIRE = ['#fff3b0', '#ffcf4a', '#ff8a1a', '#ff4a1a', '#c8141a'];
  const ICE = ['#ffffff', '#d8f4ff', '#8fdcff', '#4fb4ff'];
  const BOLT = ['#ffffff', '#fff6a0', '#ffe14d', '#b8a0ff'];
  const WIND = ['#e8fff0', '#a8f0c8', '#7cf0a8', '#3fcf8a'];
  const EARTH = ['#c8955a', '#8a5a2b', '#6b4422', '#e0b070'];
  const WATER = ['#ffffff', '#bff4ff', '#5fd0ff', '#2a8aff'];
  const LIGHT = ['#ffffff', '#fff6c8', '#ffe27a', '#ffc83a'];
  const SHADOW = ['#c08aff', '#8a3aff', '#5a1a9a', '#ff3a8a'];

  function groundY(fx, to) { return to.y + 70 * fx.unit; }

  const E = {
    // ---------------- FOGO ----------------
    async fireball(fx, a, b, s, hit) {
      const u = fx.unit;
      for (let i = 0; i < 14; i++) { const ang = rr(0, TAU); fx.p({ x: a.x + Math.cos(ang) * 40 * u, y: a.y + Math.sin(ang) * 40 * u, vx: -Math.cos(ang) * 2, vy: -Math.sin(ang) * 2, life: 300, size: 7, color: pick(FIRE) }); }
      fx.glowAt(a.x, a.y, '#ff8a1a', 26 * s, 320);
      await fx.wait(260);
      await fx.projectile(a, b, 420, 60, (ctx, x, y) => {
        fx.sprite(ctx, '#ff6a1a', x, y, 46 * u * s, .9); fx.sprite(ctx, '#ffcf4a', x, y, 22 * u * s, 1);
      }, (x, y) => {
        fx.p({ x, y, vx: rr(-1, 1), vy: rr(-1.5, .5), life: 420, size: 18 * s, size1: 2, color: FIRE.slice(1) });
        if (Math.random() < .4) fx.p({ x, y, vx: rr(-.5, .5), vy: rr(-1, -.3), life: 700, size: 10, size1: 26, color: '#3a2a2a', kind: 'soft', blend: 'source-over', alpha: .35 });
      });
      hit();
      E._explode(fx, b.x, b.y, s);
      await fx.wait(450);
    },
    _explode(fx, x, y, s, big) {
      const u = fx.unit;
      fx.obj(420, (ctx, p) => {
        const r = (40 + 140 * ease.out(p)) * u * Math.min(2.2, s), a = 1 - p;
        fx.sprite(ctx, '#ff6a1a', x, y, r * 1.6, a * .9);
        fx.sprite(ctx, '#ffcf4a', x, y, r * .9, a);
        fx.sprite(ctx, '#ffffff', x, y, r * .35, a);
      });
      fx.burst(x, y, FIRE, 46 * s, 10 * s, 30 * s, 700);
      fx.sparks(x, y, ['#ffe14d', '#ff8a1a', '#fff'], 22 * s, 13 * s);
      fx.ring(x, y + 20 * fx.unit, '#ffb347', 150 * s * fx.unit, 500, 8);
      fx.glowAt(x, y, '#ffcf4a', 80 * s, 300);
      for (let i = 0; i < 10 * s; i++) fx.p({ x: x + rr(-30, 30) * fx.unit, y: y + rr(-20, 20) * fx.unit, vx: rr(-1.2, 1.2), vy: rr(-2, -.4), life: rr(700, 1200), size: 18, size1: 46 * s, color: '#2a1a1a', kind: 'soft', blend: 'source-over', alpha: .45 });
      fx.flash('#ff9a3a', 220, big ? .55 : .25);
      fx.shake(big ? 14 : 6 * s, big ? 600 : 300);
    },
    async flame(fx, a, b, s, hit) {
      const u = fx.unit, dur = 850;
      let hitDone = false;
      await fx.obj(dur, (ctx, p) => {
        if (p < .8) for (let i = 0; i < 6 * s; i++) {
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), sp = rr(11, 15);
          fx.p({ x: a.x, y: a.y, vx: dx / d * sp + rr(-1.2, 1.2), vy: dy / d * sp + rr(-1.5, 1.2), life: d / sp / u * 16.6 * 1.05, size: 6, size1: 34 * s, color: ['#fff3b0', '#ffcf4a', '#ff8a1a', '#ff4a1a', '#8a1a1a'], fade: 1 });
        }
        if (!hitDone && p > .35) { hitDone = true; hit(); fx.burst(b.x, b.y, FIRE, 30, 8, 22, 600); fx.shake(5, 300); }
        fx.sprite(ctx, '#ff8a1a', a.x, a.y, 34 * u, .8);
      });
      await fx.wait(250);
    },
    async emberRain(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(1500, .3, '#2a0505');
      fx.glowAt(a.x, a.y - 40 * u, '#ff8a1a', 30, 400);
      await fx.wait(250);
      let first = true;
      const drops = [];
      for (let i = 0; i < 10 + 4 * s; i++) {
        const tx = b.x + rr(-90, 90) * u, ty = b.y + rr(-30, 50) * u;
        drops.push((async () => {
          await fx.wait(i * 70);
          await fx.projectile({ x: tx - 120 * u, y: -40 }, { x: tx, y: ty }, 380, 0, (ctx, x, y) => { fx.sprite(ctx, '#ff6a1a', x, y, 22 * u, .9); fx.sprite(ctx, '#fff3b0', x, y, 8 * u); }, (x, y) => fx.p({ x, y, vx: rr(-.5, .5), vy: rr(-1, 0), life: 300, size: 10, size1: 1, color: FIRE.slice(1) }));
          if (first) { first = false; hit(); }
          fx.burst(tx, ty, FIRE, 10, 6, 16, 450); fx.sparks(tx, ty, ['#ffe14d'], 5, 8); fx.shake(3, 120);
        })());
      }
      await Promise.all(drops);
      await fx.wait(250);
    },
    async meteor(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(2300, .55, '#1a0505');
      fx.glowAt(a.x, a.y, '#ff6a1a', 40, 600);
      for (let i = 0; i < 20; i++) fx.p({ x: a.x, y: a.y, vx: rr(-2, 2), vy: rr(-6, -2), life: 600, size: 8, size1: 0, color: pick(FIRE) });
      await fx.wait(450);
      const from = { x: b.x - 520 * u, y: -180 * u }, R = 46 * u * s;
      let rot = 0;
      await fx.obj(820, (ctx, p) => {
        const t = ease.in(p);
        const x = from.x + (b.x - from.x) * t, y = from.y + (b.y - from.y) * t;
        rot += .2;
        fx.sprite(ctx, '#ff4a1a', x, y, R * 3.4, .7);
        fx.sprite(ctx, '#ffcf4a', x, y, R * 1.7, .9);
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
        ctx.fillStyle = '#3a1a10'; ctx.strokeStyle = '#ff8a1a'; ctx.lineWidth = 3 * u;
        ctx.beginPath(); for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU, rad = R * (i % 2 ? .82 : 1); ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); } ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(-R * .5, -R * .2); ctx.lineTo(0, R * .1); ctx.lineTo(R * .4, -R * .3); ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 5; i++) fx.p({ x: x + rr(-R, R) * .6, y: y + rr(-R, R) * .6, vx: -(b.x - from.x) / 120 + rr(-1, 1), vy: -(b.y - from.y) / 120 + rr(-1, 1), life: 520, size: R * .9 / u, size1: 3, color: FIRE.slice(1) });
      });
      hit();
      E._explode(fx, b.x, b.y, 2.2 * s, true);
      for (let i = 0; i < 6; i++) { const x = b.x + rr(-120, 120) * u; fx.p({ x, y: groundY(fx, b), vx: 0, vy: rr(-9, -5), ay: .2, life: 800, size: 22, size1: 4, color: FIRE.slice(0, 4) }); }
      fx.ring(b.x, groundY(fx, b), '#ffb347', 320 * u, 700, 10, .25);
      await fx.wait(700);
    },
    async inferno(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(3600, .65, '#200404');
      for (let i = 0; i < 40; i++) fx.p({ x: a.x + rr(-60, 60) * u, y: a.y + rr(0, 160) * u, vx: 0, vy: rr(-5, -2), life: 900, size: 14, size1: 0, color: FIRE });
      fx.glowAt(a.x, a.y, '#ff4a1a', 90, 900);
      await fx.wait(700);
      let first = true;
      const pill = (x, delay) => (async () => {
        await fx.wait(delay);
        const gy = groundY(fx, b);
        await fx.obj(900, (ctx, p) => {
          const h = (p < .3 ? ease.out(p / .3) : 1) * 420 * u, w = 46 * u * (p > .7 ? (1 - p) / .3 : 1);
          const g = ctx.createLinearGradient(0, gy - h, 0, gy);
          g.addColorStop(0, 'rgba(255,80,20,0)'); g.addColorStop(.3, 'rgba(255,140,40,.8)'); g.addColorStop(1, 'rgba(255,240,180,1)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, gy - h / 2, w, h / 2, 0, 0, TAU); ctx.fill();
          if (Math.random() < .8) fx.p({ x: x + rr(-w, w), y: gy - rr(0, h), vx: rr(-1, 1), vy: rr(-6, -3), life: 500, size: 16, size1: 0, color: FIRE });
        });
      })();
      const ps = [];
      for (let i = 0; i < 5; i++) ps.push(pill(b.x + (i - 2) * 70 * u, i * 120));
      await fx.wait(250);
      hit(); fx.shake(10, 900); fx.flash('#ff6a1a', 300, .35);
      await fx.wait(350);
      await E.meteor(fx, a, b, 1.3, () => { if (first) { first = false; } });
      await Promise.all(ps);
    },

    // ---------------- GELO ----------------
    async iceShard(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.glowAt(a.x, a.y, '#8fdcff', 26, 300);
      let first = true; const ps = [];
      const n = 3 + Math.round(s * 2);
      for (let i = 0; i < n; i++) {
        ps.push((async () => {
          await fx.wait(i * 90);
          const ty = b.y + rr(-30, 30) * u;
          const ang = Math.atan2(ty - a.y, b.x - a.x);
          await fx.projectile(a, { x: b.x, y: ty }, 300, rr(-50, 60), (ctx, x, y) => {
            fx.sprite(ctx, '#4fb4ff', x, y, 26 * u, .8);
            ctx.globalCompositeOperation = 'source-over';
            ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2);
            const L = 26 * u * s;
            ctx.fillStyle = '#e8f8ff'; ctx.strokeStyle = '#4fb4ff'; ctx.lineWidth = 2 * u;
            ctx.beginPath(); ctx.moveTo(0, -L); ctx.lineTo(L * .3, L * .3); ctx.lineTo(0, L * .6); ctx.lineTo(-L * .3, L * .3); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
          }, (x, y) => fx.p({ x, y, life: 300, size: 7, size1: 0, color: ICE }));
          if (first) { first = false; hit(); }
          fx.burst(b.x, ty, ICE, 8, 7, 8, 500, { kind: 'shard', blend: 'source-over', vr: .2, ay: .3 });
          fx.burst(b.x, ty, ICE, 8, 5, 16, 400);
          fx.shake(3, 120);
        })());
      }
      await Promise.all(ps); await fx.wait(250);
    },
    _crystals(fx, x, gy, n, H, d, color = '#bfe8ff') {
      const u = fx.unit;
      const cs = Array.from({ length: n }, (_, i) => ({ x: x + (i - (n - 1) / 2) * (180 / n) * u * (H / 160) + rr(-10, 10) * u, h: rr(.6, 1) * H * u * (1 - Math.abs(i - (n - 1) / 2) / n * .8), w: rr(18, 28) * u * (H / 160), tilt: (i - (n - 1) / 2) * .12 + rr(-.08, .08), delay: rr(0, .25) }));
      return fx.obj(d, (ctx, p) => {
        ctx.globalCompositeOperation = 'source-over';
        for (const c of cs) {
          const k = Math.max(0, Math.min(1, (p - c.delay) / .25));
          const h = c.h * ease.back(k), fade = p > .85 ? (1 - p) / .15 : 1;
          if (h <= 0) continue;
          ctx.save(); ctx.globalAlpha = .92 * fade; ctx.translate(c.x, gy); ctx.rotate(c.tilt);
          const g = ctx.createLinearGradient(-c.w, 0, c.w, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, color); g.addColorStop(1, '#4f8ad8');
          ctx.fillStyle = g; ctx.strokeStyle = '#1b3a6a'; ctx.lineWidth = 2 * u;
          ctx.beginPath(); ctx.moveTo(-c.w / 2, 0); ctx.lineTo(-c.w / 2, -h * .75); ctx.lineTo(0, -h); ctx.lineTo(c.w / 2, -h * .75); ctx.lineTo(c.w / 2, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(-c.w / 2, -h * .75); ctx.lineTo(0, -h); ctx.lineTo(-c.w * .1, 0); ctx.lineTo(-c.w / 2, 0); ctx.fill();
          ctx.restore();
        }
      });
    },
    async iceSpikes(fx, a, b, s, hit) {
      const u = fx.unit, gy = groundY(fx, b);
      fx.glowAt(a.x, a.y, '#8fdcff', 30, 400);
      for (let i = 0; i < 12; i++) fx.p({ x: a.x + (b.x - a.x) * (i / 12), y: gy + rr(-6, 6) * u, life: 400 + i * 30, size: 12, size1: 0, color: ICE });
      await fx.wait(300);
      const pr = E._crystals(fx, b.x, gy, 5 + Math.round(s * 2), 150 * s, 1200);
      await fx.wait(120);
      hit(); fx.shake(7, 300);
      fx.burst(b.x, gy - 40 * u, ICE, 20, 9, 10, 600, { kind: 'shard', blend: 'source-over', vr: .2, ay: .35 });
      fx.burst(b.x, b.y, ICE, 25, 7, 22, 600);
      fx.ring(b.x, gy, '#bfe8ff', 160 * u, 500, 6, .25);
      await pr;
    },
    async iceBlock(fx, a, b, s, hit) {
      const u = fx.unit;
      for (let i = 0; i < 40; i++) {
        const ang = rr(0, TAU), r = rr(90, 150) * u;
        fx.p({ x: b.x + Math.cos(ang) * r, y: b.y + Math.sin(ang) * r, vx: -Math.cos(ang) * r / 30 / u, vy: -Math.sin(ang) * r / 30 / u, life: 500, size: 8, size1: 2, color: ICE });
      }
      await fx.wait(420);
      hit(); fx.shake(5, 300); fx.flash('#cfefff', 260, .35);
      fx.burst(b.x, b.y, ICE, 30, 8, 20, 600);
      await fx.obj(1100, (ctx, p) => {
        ctx.globalCompositeOperation = 'source-over';
        const w = 150 * u * s, h = 190 * u * s, k = ease.back(Math.min(1, p / .25)), fade = p > .8 ? (1 - p) / .2 : 1;
        ctx.globalAlpha = .55 * fade;
        ctx.save(); ctx.translate(b.x, b.y + 20 * u); ctx.scale(k, k);
        const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, '#9ad8ff'); g.addColorStop(1, '#3f7ad8');
        ctx.fillStyle = g; ctx.strokeStyle = '#e8f8ff'; ctx.lineWidth = 3 * u;
        ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 20 * u); ctx.lineTo(-w / 2 + 20 * u, -h / 2); ctx.lineTo(w / 2, -h / 2 + 10 * u); ctx.lineTo(w / 2 - 10 * u, h / 2); ctx.lineTo(-w / 2 + 10 * u, h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.globalAlpha = .6 * fade; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4 * u;
        ctx.beginPath(); ctx.moveTo(-w / 3, -h / 3); ctx.lineTo(-w / 6, h / 4); ctx.moveTo(w / 5, -h / 3); ctx.lineTo(w / 3, -h / 6); ctx.stroke();
        ctx.restore();
      });
      fx.burst(b.x, b.y, ICE, 22, 10, 12, 700, { kind: 'shard', blend: 'source-over', vr: .2, ay: .4 });
    },
    async blizzard(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(2200, .35, '#0a2a5a');
      const storm = fx.obj(1900, (ctx, p) => {
        for (let i = 0; i < 6; i++) fx.p({ x: rr(-100, fx.W * .3), y: rr(0, fx.H), vx: rr(14, 22), vy: rr(2, 5), life: 700, size: rr(6, 12), color: '#ffffff', kind: 'spark', tail: 2, alpha: .8 });
        if (Math.random() < .5) fx.p({ x: b.x + rr(-120, 120) * u, y: b.y + rr(-100, 100) * u, vx: rr(-3, 3), vy: rr(-3, 3), life: 600, size: 26, size1: 50, color: '#cfefff', kind: 'soft', blend: 'source-over', alpha: .25 });
      });
      await fx.wait(400);
      hit();
      for (let i = 0; i < 6; i++) { await fx.wait(140); fx.burst(b.x + rr(-50, 50) * u, b.y + rr(-50, 50) * u, ICE, 10, 9, 10, 600, { kind: 'shard', blend: 'source-over', vr: .3, ay: .3 }); fx.shake(4, 120); }
      const cr = E._crystals(fx, b.x, groundY(fx, b), 7, 200 * s, 1100);
      fx.flash('#e8f8ff', 300, .4);
      await Promise.all([storm, cr]);
    },
    async absoluteZero(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(3600, .6, '#03112e');
      for (let i = 0; i < 60; i++) fx.p({ x: a.x + rr(-80, 80) * u, y: a.y + rr(-80, 120) * u, vx: rr(-1, 1), vy: rr(-3, -1), life: 900, size: 8, size1: 0, color: ICE });
      fx.ring(a.x, a.y + 100 * u, '#8fdcff', 200 * u, 900, 6, .3);
      await fx.wait(700);
      const gy = groundY(fx, b);
      const c1 = E._crystals(fx, b.x, gy, 11, 330 * s, 2000, '#9adcff');
      fx.shake(12, 900);
      await fx.wait(250);
      hit();
      fx.flash('#ffffff', 500, .8);
      await fx.wait(900);
      fx.burst(b.x, b.y - 40 * u, ICE, 60, 16, 14, 1000, { kind: 'shard', blend: 'source-over', vr: .3, ay: .35 });
      fx.burst(b.x, b.y, ICE, 50, 12, 30, 800);
      fx.ring(b.x, gy, '#ffffff', 420 * u, 800, 10, .25);
      fx.shake(16, 500);
      await c1;
    },

    // ---------------- RAIO ----------------
    async spark(fx, a, b, s, hit) {
      fx.glowAt(a.x, a.y, '#ffe14d', 26, 300);
      fx.sparks(a.x, a.y, BOLT, 10, 8);
      await fx.wait(200);
      for (let i = 0; i < 2 + Math.round(s); i++) {
        fx.bolt(a.x, a.y, b.x + rr(-10, 10) * fx.unit, b.y + rr(-20, 20) * fx.unit, '#ffe14d', 4 * s, 220);
        if (i === 0) hit();
        fx.sparks(b.x, b.y, BOLT, 14, 11); fx.glowAt(b.x, b.y, '#fff6a0', 50, 200); fx.shake(4, 120);
        await fx.wait(150);
      }
      await fx.wait(200);
    },
    async bolt(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(1200, .45, '#05041a');
      fx.bolt(a.x, a.y, a.x + rr(-20, 20) * u, -20, '#ffe14d', 4, 300);
      await fx.wait(380);
      fx.bolt(b.x + rr(-30, 30) * u, -20, b.x, b.y, '#fff6a0', 9 * s, 520, .12);
      fx.flash('#ffffff', 220, .7);
      hit(); fx.shake(9 * s, 400);
      fx.sparks(b.x, b.y, BOLT, 40, 15);
      fx.burst(b.x, b.y, BOLT, 26, 9, 24, 500);
      fx.ring(b.x, groundY(fx, b), '#ffe14d', 220 * u, 500, 8, .3);
      await fx.wait(600);
    },
    async storm(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(3000, .7, '#03021a');
      await fx.wait(400);
      for (let i = 0; i < 4; i++) {
        const x = b.x + rr(-200, 200) * u;
        fx.bolt(x + rr(-30, 30) * u, -20, x, groundY(fx, b), '#b8a0ff', 6, 300, .14); fx.flash('#cfc0ff', 150, .3); fx.sparks(x, groundY(fx, b), BOLT, 14, 10);
        await fx.wait(180);
      }
      hit();
      for (let i = 0; i < 3; i++) { fx.bolt(b.x + rr(-50, 50) * u, -20, b.x + rr(-15, 15) * u, b.y, '#fff6a0', 10, 360, .1); fx.flash('#fff', 200, .6); fx.shake(10, 250); fx.sparks(b.x, b.y, BOLT, 30, 16); await fx.wait(220); }
      fx.bolt(b.x, -20, b.x, b.y, '#ffffff', 18 * s, 600, .06);
      fx.flash('#fff', 400, .9); fx.shake(18, 700);
      fx.burst(b.x, b.y, BOLT, 60, 14, 34, 800);
      fx.ring(b.x, groundY(fx, b), '#ffe14d', 420 * u, 700, 12, .25);
      await fx.wait(800);
    },

    // ---------------- VENTO ----------------
    _crescent(fx, from, to, color, d) {
      const u = fx.unit, ang = Math.atan2(to.y - from.y, to.x - from.x);
      return fx.projectile(from, to, d, 0, (ctx, x, y, p) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.strokeStyle = color; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) { ctx.globalAlpha = .9 - k * .3; ctx.lineWidth = (8 - k * 2.5) * u; ctx.beginPath(); ctx.arc(-k * 14 * u, 0, 44 * u, -1.1, 1.1); ctx.stroke(); }
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * u; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(0, 0, 44 * u, -1, 1); ctx.stroke();
        ctx.restore();
      }, (x, y) => fx.p({ x, y: y + rr(-40, 40) * u, vx: rr(-2, 0), vy: 0, life: 300, size: 6, color: '#ffffff', kind: 'spark', alpha: .7 }));
    },
    async windBlade(fx, a, b, s, hit) {
      const u = fx.unit; let first = true; const ps = [];
      for (let i = 0; i < 2 + Math.round(s); i++) {
        ps.push((async () => {
          await fx.wait(i * 130);
          await E._crescent(fx, a, { x: b.x, y: b.y + rr(-30, 30) * u }, '#7cf0a8', 330);
          if (first) { first = false; hit(); }
          fx.burst(b.x, b.y, ['#e0c050', '#6fcf5a', '#9ad66a'], 6, 8, 8, 700, { kind: 'leaf', blend: 'source-over', vr: .2, ay: .1 });
          fx.sparks(b.x, b.y, WIND, 10, 10); fx.shake(3, 100);
        })());
      }
      await Promise.all(ps); await fx.wait(250);
    },
    async tornado(fx, a, b, s, hit, big) {
      const u = fx.unit, gy = groundY(fx, b), H = (big ? 460 : 300) * u * s, W0 = (big ? 140 : 90) * u * s;
      if (big) fx.darken(2600, .45, '#06201a');
      let hitT = false, rot = 0;
      await fx.obj(big ? 2300 : 1600, (ctx, p) => {
        rot += .25;
        const k = p < .2 ? p / .2 : p > .85 ? (1 - p) / .15 : 1;
        ctx.lineCap = 'round';
        for (let i = 0; i < 16; i++) {
          const t = i / 16, y = gy - t * H, rw = (W0 * .25 + W0 * t * 1.1) * k;
          ctx.globalAlpha = .35 + t * .3; ctx.strokeStyle = i % 3 ? '#a8f0c8' : '#ffffff'; ctx.lineWidth = (3 + t * 4) * u;
          ctx.beginPath(); ctx.ellipse(b.x + Math.sin(rot * .3 + t * 4) * 12 * u, y, rw, rw * .22, 0, rot + i, rot + i + 3.6); ctx.stroke();
        }
        if (Math.random() < .9) { const t = Math.random(); const ang = rr(0, TAU); fx.p({ x: b.x + Math.cos(ang) * W0 * t, y: gy - t * H, vx: rr(-4, 4), vy: rr(-3, -1), life: 600, size: rr(4, 7), color: pick(['#e0c050', '#6fcf5a', '#9ad66a']), kind: 'leaf', vr: .3, blend: 'source-over' }); }
        if (Math.random() < .5) fx.p({ x: b.x + rr(-W0, W0), y: gy, vx: rr(-2, 2), vy: rr(-2, -.5), life: 700, size: 14, size1: 34, color: '#c8b89a', kind: 'soft', blend: 'source-over', alpha: .35 });
        if (big && Math.random() < .7) fx.p({ x: -20, y: rr(0, fx.H), vx: rr(20, 30), vy: 0, life: 500, size: 10, color: '#e8fff0', kind: 'spark', tail: 3, alpha: .5 });
        if (!hitT && p > .3) { hitT = true; hit(); fx.shake(big ? 10 : 5, 600); }
      });
    },
    async hurricane(fx, a, b, s, hit) { return E.tornado(fx, a, b, s * 1.1, hit, true); },

    // ---------------- TERRA ----------------
    _spikes(fx, x, gy, n, H, d, color = '#9a6a3a') {
      const u = fx.unit;
      const cs = Array.from({ length: n }, (_, i) => ({ x: x + (i - (n - 1) / 2) * 34 * u + rr(-8, 8) * u, h: rr(.6, 1) * H * u * (1 - Math.abs(i - (n - 1) / 2) / n * .7), w: rr(26, 36) * u, tilt: (i - (n - 1) / 2) * .14, delay: i % 2 ? .08 : 0 }));
      return fx.obj(d, (ctx, p) => {
        ctx.globalCompositeOperation = 'source-over';
        for (const c of cs) {
          const k = Math.max(0, Math.min(1, (p - c.delay) / .18)); const h = c.h * ease.back(k) * (p > .8 ? 1 - (p - .8) / .2 : 1);
          if (h <= 1) continue;
          ctx.save(); ctx.translate(c.x, gy); ctx.rotate(c.tilt);
          const g = ctx.createLinearGradient(-c.w / 2, 0, c.w / 2, 0); g.addColorStop(0, '#d8a870'); g.addColorStop(.5, color); g.addColorStop(1, '#4a2c12');
          ctx.fillStyle = g; ctx.strokeStyle = '#1b1230'; ctx.lineWidth = 2.5 * u;
          ctx.beginPath(); ctx.moveTo(-c.w / 2, 4 * u); ctx.lineTo(-c.w * .15, -h); ctx.lineTo(c.w * .1, -h * .92); ctx.lineTo(c.w / 2, 4 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,200,120,.6)'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(-c.w * .1, -h * .8); ctx.lineTo(0, -h * .4); ctx.lineTo(-c.w * .15, -h * .1); ctx.stroke();
          ctx.restore();
        }
      });
    },
    async rockSpikes(fx, a, b, s, hit) {
      const u = fx.unit, gy = groundY(fx, b);
      fx.shake(3, 300);
      for (let i = 0; i < 14; i++) fx.p({ x: a.x + (b.x - a.x) * (i / 14), y: gy + rr(-5, 5) * u, vy: -rr(1, 2), life: 300 + i * 25, size: 6, size1: 0, color: EARTH, kind: 'rock', blend: 'source-over', vr: .2 });
      await fx.wait(300);
      const pr = E._spikes(fx, b.x, gy, 3 + Math.round(s * 2), 140 * s, 1000);
      await fx.wait(90);
      hit(); fx.shake(8, 350);
      fx.burst(b.x, gy, EARTH, 16, 10, 8, 800, { kind: 'rock', blend: 'source-over', ay: .45, vr: .2 });
      for (let i = 0; i < 10; i++) fx.p({ x: b.x + rr(-80, 80) * u, y: gy, vx: rr(-2, 2), vy: rr(-2, -.5), life: 900, size: 16, size1: 46, color: '#b89a72', kind: 'soft', blend: 'source-over', alpha: .45 });
      await pr;
    },
    async boulder(fx, a, b, s, hit) {
      const u = fx.unit, R = 30 * u * s; let rot = 0;
      for (let i = 0; i < 12; i++) fx.p({ x: a.x + rr(-30, 30) * u, y: a.y + 40 * u, vy: rr(-3, -1), life: 400, size: 5, color: EARTH, kind: 'rock', blend: 'source-over', vr: .2 });
      await fx.wait(250);
      await fx.projectile({ x: a.x, y: a.y - 40 * u }, b, 520, 140, (ctx, x, y) => {
        rot += .25; ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#1b1230'; ctx.lineWidth = 3 * u;
        ctx.beginPath(); for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU, rad = R * (i % 2 ? .85 : 1); ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); } ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(-R * .4, 0); ctx.lineTo(R * .2, R * .2); ctx.stroke(); ctx.restore();
      }, (x, y) => fx.p({ x, y, vx: rr(-1, 1), vy: rr(-1, 1), life: 500, size: 10, size1: 26, color: '#b89a72', kind: 'soft', blend: 'source-over', alpha: .3 }));
      hit(); fx.shake(9, 350);
      fx.burst(b.x, b.y, EARTH, 18, 11, 9, 900, { kind: 'rock', blend: 'source-over', ay: .45, vr: .2 });
      fx.burst(b.x, b.y, ['#ffb347'], 14, 7, 18, 400);
      await fx.wait(350);
    },
    async quake(fx, a, b, s, hit) {
      const u = fx.unit, gy = groundY(fx, b);
      fx.darken(2400, .35, '#1a0f05');
      fx.shake(6, 600);
      const cracks = [];
      for (let k = 0; k < 4; k++) { let x = a.x, y = gy + rr(-10, 10) * u; const pts = [[x, y]]; while (x < b.x + 120 * u) { x += rr(20, 40) * u; y += rr(-10, 10) * u; pts.push([x, y]); } cracks.push(pts); }
      const cr = fx.obj(2200, (ctx, p) => {
        const k = Math.min(1, p / .4), fade = p > .8 ? (1 - p) / .2 : 1;
        for (const pts of cracks) {
          const n = Math.max(2, (pts.length * k) | 0);
          ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fade; ctx.strokeStyle = '#1b0f05'; ctx.lineWidth = 7 * u; ctx.stroke();
          ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 3 * u; ctx.stroke();
        }
      });
      await fx.wait(800);
      hit(); fx.shake(18 * s, 900);
      const sp = E._spikes(fx, b.x, gy, 7, 220 * s, 1300);
      for (let i = 0; i < 3; i++) { fx.burst(b.x + rr(-60, 60) * u, gy, EARTH, 18, 13, 11, 1000, { kind: 'rock', blend: 'source-over', ay: .45, vr: .2 }); await fx.wait(120); }
      for (let i = 0; i < 16; i++) fx.p({ x: b.x + rr(-200, 200) * u, y: gy, vx: rr(-3, 3), vy: rr(-2, -.5), life: 1200, size: 20, size1: 60, color: '#a88a62', kind: 'soft', blend: 'source-over', alpha: .5 });
      await Promise.all([cr, sp]);
    },

    // ---------------- ÁGUA ----------------
    async waterJet(fx, a, b, s, hit) {
      const u = fx.unit; let done = false;
      await fx.obj(800, (ctx, p) => {
        if (p < .75) for (let i = 0; i < 5 * s; i++) {
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), sp = rr(14, 18);
          fx.p({ x: a.x, y: a.y, vx: dx / d * sp + rr(-.6, .6), vy: dy / d * sp + rr(-.8, .8), life: d / sp / u * 16.6, size: rr(6, 10) * s, color: pick(WATER), kind: 'drop', blend: 'source-over', alpha: .9, fade: 0 });
        }
        if (!done && p > .3) { done = true; hit(); fx.shake(4, 300); }
        if (p > .3 && p < .85) { fx.p({ x: b.x, y: b.y, vx: rr(-6, 2), vy: rr(-7, -2), ay: .4, life: 600, size: 6, color: pick(WATER), kind: 'drop', blend: 'source-over' }); }
        fx.sprite(ctx, '#3fc8ff', a.x, a.y, 30 * u, .7);
      });
      fx.burst(b.x, b.y, WATER, 20, 8, 18, 500);
    },
    async wave(fx, a, b, s, hit, big) {
      const u = fx.unit, gy = groundY(fx, b), Hh = (big ? fx.H * .95 : 260 * u * s);
      if (big) fx.darken(2600, .35, '#021a3a');
      let hitDone = false;
      await fx.obj(big ? 2000 : 1500, (ctx, p) => {
        const x = -200 * u + (fx.W + 500 * u) * ease.inOut(p);
        const h = Hh * (p < .2 ? p / .2 : 1);
        ctx.globalCompositeOperation = 'source-over';
        const g = ctx.createLinearGradient(0, gy - h, 0, gy + 40 * u); g.addColorStop(0, 'rgba(190,245,255,.95)'); g.addColorStop(.25, 'rgba(60,170,255,.85)'); g.addColorStop(1, 'rgba(10,60,160,.9)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x - 600 * u, gy + 60 * u); ctx.lineTo(x - 600 * u, gy - h * .35);
        ctx.quadraticCurveTo(x - 200 * u, gy - h * .7, x - 40 * u, gy - h); ctx.quadraticCurveTo(x + 60 * u, gy - h * 1.05, x + 70 * u, gy - h * .75);
        ctx.quadraticCurveTo(x + 20 * u, gy - h * .8, x + 10 * u, gy - h * .6); ctx.quadraticCurveTo(x + 80 * u, gy - h * .3, x + 140 * u, gy + 60 * u); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.moveTo(x - 200 * u, gy - h * .7); ctx.quadraticCurveTo(x - 40 * u, gy - h * 1.02, x + 70 * u, gy - h * .75); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(x - 500 * u, gy - h * .25); ctx.quadraticCurveTo(x - 250 * u, gy - h * .45, x - 100 * u, gy - h * .5); ctx.stroke();
        for (let i = 0; i < 4; i++) fx.p({ x: x + rr(-20, 70) * u, y: gy - h * rr(.6, 1), vx: rr(2, 8), vy: rr(-5, 0), ay: .35, life: 600, size: rr(4, 9), color: pick(['#ffffff', '#dff8ff']), kind: 'soft', blend: 'source-over' });
        if (!hitDone && x > b.x - 40 * u) { hitDone = true; hit(); fx.shake(big ? 14 : 7, 600); fx.burst(b.x, b.y, WATER, 30, 10, 12, 700, { kind: 'drop', blend: 'source-over', ay: .35 }); }
      });
    },
    async tsunami(fx, a, b, s, hit) { return E.wave(fx, a, b, s, hit, true); },

    // ---------------- LUZ ----------------
    async lightRay(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.glowAt(a.x, a.y, '#ffe27a', 40, 400);
      for (let i = 0; i < 12; i++) fx.p({ x: a.x, y: a.y, vx: rr(-3, 3), vy: rr(-3, 3), life: 400, size: 8, color: LIGHT, kind: 'star', vr: .1 });
      await fx.wait(300);
      let done = false;
      await fx.obj(700, (ctx, p) => {
        const k = Math.min(1, p / .2), w = (p > .7 ? (1 - p) / .3 : 1) * 16 * u * s;
        const x2 = a.x + (b.x - a.x) * k, y2 = a.y + (b.y - a.y) * k;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#ffc83a'; ctx.globalAlpha = .4; ctx.lineWidth = w * 3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.strokeStyle = '#fff6c8'; ctx.globalAlpha = .9; ctx.lineWidth = w; ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = w * .35; ctx.stroke();
        if (!done && k >= 1) { done = true; hit(); fx.shake(4, 200); }
        if (k >= 1 && Math.random() < .8) fx.p({ x: b.x + rr(-20, 20) * u, y: b.y + rr(-20, 20) * u, vx: rr(-4, 4), vy: rr(-4, 4), life: 500, size: 10, color: LIGHT, kind: 'star', vr: .1 });
      });
      fx.burst(b.x, b.y, LIGHT, 20, 8, 18, 500);
    },
    async holyBeam(fx, a, b, s, hit, solar) {
      const u = fx.unit, gy = groundY(fx, b);
      fx.darken(solar ? 3200 : 1800, solar ? .6 : .35, '#1a1405');
      if (solar) {
        await fx.obj(1100, (ctx, p) => {
          const y = -100 * u + (b.y - 260 * u) * ease.out(p) + 100 * u, r = (60 + 50 * p) * u * s;
          fx.sprite(ctx, '#ffc83a', b.x, y, r * 3.5, .8); fx.sprite(ctx, '#fff6c8', b.x, y, r * 1.5, 1);
          ctx.strokeStyle = '#fff6c8'; ctx.globalAlpha = .6; ctx.lineWidth = 3 * u;
          for (let i = 0; i < 12; i++) { const ang = i / 12 * TAU + p * 2; ctx.beginPath(); ctx.moveTo(b.x + Math.cos(ang) * r * 1.2, y + Math.sin(ang) * r * 1.2); ctx.lineTo(b.x + Math.cos(ang) * r * 2.2, y + Math.sin(ang) * r * 2.2); ctx.stroke(); }
        });
      } else {
        fx.glowAt(a.x, a.y, '#ffe27a', 40, 400);
        await fx.wait(350);
      }
      let done = false;
      await fx.obj(solar ? 1500 : 1100, (ctx, p) => {
        const k = Math.min(1, p / .15), w = (solar ? 150 : 70) * u * s * (p > .75 ? (1 - p) / .25 : 1);
        const top = 0, bot = gy;
        const g = ctx.createLinearGradient(b.x - w, 0, b.x + w, 0);
        g.addColorStop(0, 'rgba(255,200,60,0)'); g.addColorStop(.3, 'rgba(255,220,120,.6)'); g.addColorStop(.5, 'rgba(255,255,240,1)'); g.addColorStop(.7, 'rgba(255,220,120,.6)'); g.addColorStop(1, 'rgba(255,200,60,0)');
        ctx.fillStyle = g; ctx.fillRect(b.x - w, top, w * 2, (bot - top) * k);
        ctx.strokeStyle = '#ffe27a'; ctx.globalAlpha = .8; ctx.lineWidth = 4 * u;
        ctx.beginPath(); ctx.ellipse(b.x, gy, w * 1.4 * k, w * .35 * k, 0, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(b.x, gy, w * 1.9 * k, w * .5 * k, 0, 0, TAU); ctx.stroke();
        if (k >= 1) for (let i = 0; i < 3; i++) fx.p({ x: b.x + rr(-w, w), y: gy - rr(0, 300) * u, vx: 0, vy: rr(-4, -1), life: 600, size: rr(6, 12), color: LIGHT, kind: 'star', vr: .1 });
        if (!done && k >= 1) { done = true; hit(); fx.flash('#fffbe0', 300, solar ? .9 : .5); fx.shake(solar ? 16 : 6, solar ? 800 : 300); }
      });
      fx.burst(b.x, b.y, LIGHT, solar ? 70 : 30, solar ? 15 : 9, 26, 800);
      if (solar) fx.ring(b.x, gy, '#fff6c8', 480 * u, 900, 12, .25);
    },
    async solar(fx, a, b, s, hit) { return E.holyBeam(fx, a, b, s, hit, true); },

    // ---------------- SOMBRA ----------------
    async smoke(fx, a, b, s, hit) {
      const u = fx.unit;
      for (let i = 0; i < 20; i++) fx.p({ x: a.x, y: a.y, vx: (b.x - a.x) / 40 / u + rr(-1, 1), vy: (b.y - a.y) / 40 / u + rr(-1, 1), life: 650, size: 16, size1: 30, color: '#2a0a3a', kind: 'soft', blend: 'source-over', alpha: .8 });
      await fx.wait(500);
      hit();
      for (let i = 0; i < 40 * s; i++) fx.p({ x: b.x + rr(-70, 70) * u, y: b.y + rr(-90, 70) * u, vx: rr(-.8, .8), vy: rr(-.8, .3), life: rr(1200, 1800), size: 30, size1: 70, color: pick(['#14061f', '#2a0a3a', '#3a1a5a']), kind: 'soft', blend: 'source-over', alpha: .85 });
      fx.burst(b.x, b.y, SHADOW, 16, 6, 14, 900);
      await fx.wait(900);
    },
    _claw(fx, x, y, ang, len, color, d) {
      const u = fx.unit;
      return fx.obj(d, (ctx, p) => {
        const k = ease.out(Math.min(1, p / .35)), fade = p > .5 ? (1 - p) / .5 : 1;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        for (let i = -1; i <= 1; i++) {
          const off = i * 22 * u, L = len * u * k;
          ctx.globalAlpha = fade;
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.moveTo(-len * u / 2, off - 4 * u); ctx.quadraticCurveTo(-len * u / 2 + L / 2, off - 14 * u, -len * u / 2 + L, off); ctx.quadraticCurveTo(-len * u / 2 + L / 2, off - 4 * u, -len * u / 2, off + 3 * u); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-len * u / 2, off - 1 * u); ctx.quadraticCurveTo(-len * u / 2 + L / 2, off - 9 * u, -len * u / 2 + L, off); ctx.quadraticCurveTo(-len * u / 2 + L / 2, off - 5 * u, -len * u / 2, off + 1 * u); ctx.fill();
        }
        ctx.restore();
      });
    },
    async claws(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(1300, .4, '#0a0214');
      fx.glowAt(a.x, a.y, '#a45cff', 30, 300);
      await fx.wait(250);
      for (let i = 0; i < 2 + Math.round(s); i++) {
        E._claw(fx, b.x + rr(-20, 20) * u, b.y + rr(-20, 20) * u, rr(-.9, -.3) + (i % 2 ? Math.PI * .35 : 0), 220 * s, '#b06bff', 500);
        if (i === 0) hit();
        fx.sparks(b.x, b.y, SHADOW, 14, 12); fx.shake(5, 150);
        await fx.wait(170);
      }
      fx.burst(b.x, b.y, SHADOW, 24, 9, 20, 600);
      await fx.wait(300);
    },
    async eclipse(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.darken(3600, .85, '#030008');
      const sx = b.x, sy = b.y - 220 * u;
      const sun = fx.obj(3300, (ctx, p) => {
        const k = Math.min(1, p / .25), fade = p > .85 ? (1 - p) / .15 : 1, R = 80 * u * k * s;
        fx.sprite(ctx, '#a45cff', sx, sy, R * 3.5, .8 * fade); fx.sprite(ctx, '#ff3a8a', sx, sy, R * 2, .6 * fade);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fade;
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#e0b0ff'; ctx.lineWidth = 3 * u; ctx.stroke();
      });
      await fx.wait(900);
      for (let i = 0; i < 6; i++) fx.p({ x: sx, y: sy, vx: (b.x - sx) / 20 / u + rr(-3, 3), vy: (b.y - sy) / 20 / u, life: 330, size: 30, size1: 10, color: '#a45cff' });
      await fx.wait(300);
      hit();
      for (let i = 0; i < 5; i++) { E._claw(fx, b.x + rr(-40, 40) * u, b.y + rr(-40, 40) * u, rr(0, TAU), 300, i % 2 ? '#ff3a8a' : '#b06bff', 500); fx.shake(8, 160); fx.sparks(b.x, b.y, SHADOW, 18, 14); await fx.wait(150); }
      fx.flash('#a45cff', 400, .5);
      fx.burst(b.x, b.y, SHADOW, 60, 14, 30, 900);
      for (let i = 0; i < 30; i++) fx.p({ x: b.x + rr(-100, 100) * u, y: b.y + rr(-100, 80) * u, vx: rr(-1, 1), vy: rr(-1, .3), life: 1300, size: 30, size1: 70, color: '#14061f', kind: 'soft', blend: 'source-over', alpha: .8 });
      fx.shake(16, 700);
      await sun;
    },

    // ---------------- APOIO ----------------
    async heal(fx, a, b, s, hit) {
      const u = fx.unit, gy = a.y + 110 * u;
      fx.ring(a.x, gy, '#7cffb0', 130 * u, 800, 6, .3);
      hit();
      for (let i = 0; i < 40; i++) fx.p({ x: a.x + rr(-60, 60) * u, y: gy - rr(0, 40) * u, vx: rr(-.3, .3), vy: rr(-4, -1.5), life: rr(700, 1200), size: rr(6, 12), color: pick(['#7cffb0', '#d8ffe8', '#ffe27a']), kind: i % 3 ? 'glow' : 'star', vr: .1 });
      fx.glowAt(a.x, a.y + 30 * u, '#7cffb0', 90, 700);
      await fx.wait(900);
    },
    async mana(fx, a, b, s, hit) {
      const u = fx.unit;
      for (let i = 0; i < 40; i++) { const ang = rr(0, TAU), r = rr(80, 140) * u; fx.p({ x: a.x + Math.cos(ang) * r, y: a.y + 40 * u + Math.sin(ang) * r, vx: -Math.cos(ang) * r / 34 / u, vy: -Math.sin(ang) * r / 34 / u, life: 560, size: 8, size1: 2, color: pick(['#5fb4ff', '#a8d8ff', '#c9a8ff']) }); }
      await fx.wait(450);
      hit();
      fx.glowAt(a.x, a.y + 40 * u, '#5fb4ff', 100, 600);
      fx.ring(a.x, a.y + 110 * u, '#5fb4ff', 140 * u, 700, 5, .3);
      await fx.wait(400);
    },
    async buff(fx, a, b, s, hit, color = '#ffcf4a') {
      const u = fx.unit;
      hit();
      await fx.obj(900, (ctx, p) => {
        for (let k = 0; k < 2; k++) { const ang = p * 18 + k * Math.PI; fx.p({ x: a.x + Math.cos(ang) * 60 * u, y: a.y + 120 * u - p * 220 * u, life: 500, size: 10, size1: 0, color }); }
      });
      fx.glowAt(a.x, a.y + 30 * u, color, 90, 500);
    },
    async shield(fx, a, b, s, hit, color = '#8fdcff') {
      const u = fx.unit;
      hit();
      await fx.obj(1000, (ctx, p) => {
        const k = ease.back(Math.min(1, p / .3)), fade = p > .7 ? (1 - p) / .3 : 1, R = 120 * u * k;
        ctx.globalAlpha = .8 * fade; ctx.strokeStyle = color; ctx.lineWidth = 4 * u;
        ctx.beginPath(); ctx.ellipse(a.x, a.y + 40 * u, R, R * 1.15, 0, 0, TAU); ctx.stroke();
        ctx.globalAlpha = .25 * fade; ctx.fillStyle = color; ctx.fill();
        ctx.globalAlpha = .5 * fade; ctx.lineWidth = 1.5 * u;
        for (let i = 0; i < 6; i++) { const ang = i / 6 * TAU + p; ctx.beginPath(); ctx.moveTo(a.x, a.y + 40 * u); ctx.lineTo(a.x + Math.cos(ang) * R, a.y + 40 * u + Math.sin(ang) * R * 1.15); ctx.stroke(); }
      });
    },
    async block(fx, a, b, s, hit, color = '#c9a8ff') {
      const u = fx.unit, x = a.x + 90 * u * (b.x > a.x ? 1 : -1);
      hit();
      await fx.obj(900, (ctx, p) => {
        const k = ease.back(Math.min(1, p / .25)), fade = p > .7 ? (1 - p) / .3 : 1;
        ctx.globalAlpha = .85 * fade; ctx.strokeStyle = color; ctx.lineWidth = 5 * u;
        ctx.beginPath(); ctx.ellipse(x, a.y + 40 * u, 30 * u * k, 140 * u * k, 0, 0, TAU); ctx.stroke();
        ctx.globalAlpha = .3 * fade; ctx.fillStyle = color; ctx.fill();
        ctx.globalAlpha = .9 * fade; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.ellipse(x, a.y + 40 * u, 18 * u * k, 110 * u * k, 0, 0, TAU); ctx.stroke();
      });
    },
    async concentrate(fx, a, b, s, hit) {
      const u = fx.unit;
      fx.ring(a.x, a.y + 110 * u, '#c9a8ff', 120 * u, 900, 5, .3);
      fx.ring(a.x, a.y + 110 * u, '#5fb4ff', 80 * u, 700, 4, .3);
      await E.mana(fx, a, b, s, hit);
    },
    async slash(fx, a, b, s, hit, color = '#ffffff') {
      const u = fx.unit;
      await fx.wait(120);
      hit();
      for (let i = 0; i < 2; i++) {
        E._claw(fx, b.x + rr(-15, 15) * u, b.y + rr(-15, 15) * u, i ? .7 : -.6, 180 * s, color, 420);
        fx.sparks(b.x, b.y, ['#ffffff', color], 12, 10); fx.shake(4 * s, 140);
        await fx.wait(140);
      }
      await fx.wait(200);
    },
    async dodge(fx, a, b, s, hit) {
      const u = fx.unit;
      for (let i = 0; i < 16; i++) fx.p({ x: a.x + rr(-40, 40) * u, y: a.y + rr(-60, 120) * u, vx: rr(-14, -8), vy: 0, life: 300, size: 10, color: '#ffffff', kind: 'spark', tail: 2, alpha: .7 });
      hit();
      await fx.wait(250);
    },
    async counter(fx, a, b, s, hit) {
      await E.slash(fx, a, b, .7, hit, '#ffe27a');
    }
  };

  window.FX = FX;
  window.FXLIB = E;
})();
