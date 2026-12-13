/* =========================================================
   A ÚLTIMA COROA — SONS (sintetizados, sem arquivos)
   ========================================================= */
(function () {
  'use strict';
  let ctx = null, master = null, muted = false;
  try { muted = localStorage.getItem('ultimaCoroa_mute') === '1'; } catch (e) { /* ignora */ }
  function ac() {
    if (muted) return null;
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); master = ctx.createGain(); master.gain.value = .35; master.connect(ctx.destination); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = .3, slide = 0, delay = 0) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  let noiseBuf = null;
  function noise(dur, vol = .3, filter = 1200, q = 1, type = 'lowpass', delay = 0, sweep = 0) {
    const c = ac(); if (!c) return;
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(filter, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(40, filter * sweep), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  const SFX = {
    click() { tone(660, .06, 'triangle', .12); },
    cast(el) {
      const base = { fogo: 300, gelo: 900, raio: 700, vento: 500, terra: 160, agua: 400, luz: 800, sombra: 220 }[el] || 500;
      tone(base, .35, 'sine', .18, 2.2); tone(base * 1.5, .3, 'triangle', .08, 2, .05);
    },
    hit(el, big) {
      switch (el) {
        case 'fogo': noise(big ? 1.1 : .5, big ? .6 : .4, 900, 1, 'lowpass', 0, .2); tone(90, .4, 'sine', .4, .4); break;
        case 'gelo': for (let i = 0; i < 5; i++) tone(1800 + Math.random() * 1600, .18, 'triangle', .07, .9, i * .035); noise(.3, .2, 5000, 2, 'highpass'); break;
        case 'raio': noise(.5, .55, 3000, .7, 'bandpass', 0, .3); tone(120, .3, 'sawtooth', .18, .5); break;
        case 'vento': noise(.8, .35, 600, 4, 'bandpass', 0, 3); break;
        case 'terra': noise(.7, .6, 300, 1, 'lowpass', 0, .4); tone(60, .5, 'sine', .45, .6); break;
        case 'agua': noise(.7, .4, 1400, 1.5, 'bandpass', 0, .4); tone(300, .25, 'sine', .12, .5, .05); break;
        case 'luz': tone(880, .6, 'sine', .15, 1.5); tone(1320, .6, 'sine', .1, 1.5, .06); noise(.4, .15, 6000, 1, 'highpass'); break;
        case 'sombra': noise(.5, .4, 500, 3, 'bandpass', 0, .3); tone(110, .4, 'sawtooth', .12, .5); break;
        default: noise(.25, .35, 1200, 1, 'lowpass'); tone(140, .15, 'square', .12, .5);
      }
    },
    slash() { noise(.18, .35, 2500, 2, 'bandpass', 0, .4); tone(180, .12, 'square', .1, .6, .02); },
    heal() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'sine', .12, 1, i * .07)); },
    mana() { [392, 523, 659].forEach((f, i) => tone(f, .35, 'triangle', .1, 1.2, i * .08)); },
    shield() { tone(440, .5, 'triangle', .14, 1.4); tone(660, .5, 'sine', .08, 1.3, .05); },
    dodge() { noise(.25, .3, 1500, 3, 'bandpass', 0, 2.5); },
    miss() { tone(500, .15, 'sine', .1, .6); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .28, 'triangle', .16, 1, i * .11)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, .45, 'sine', .14, .95, i * .18)); },
    levelup() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .35, 'square', .07, 1, i * .08)); [1047, 1319].forEach((f, i) => tone(f, .7, 'sine', .12, 1, .45 + i * .1)); },
    learn() { [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .5, 'sine', .1, 1, i * .06)); noise(1.2, .08, 7000, 1, 'highpass'); },
    coin() { tone(988, .08, 'square', .06); tone(1319, .18, 'square', .06, 1, .07); },
    boss() { tone(110, 1.2, 'sawtooth', .16, .7); tone(116, 1.2, 'sawtooth', .12, .7); noise(1.2, .2, 300, 1, 'lowpass'); },
    page() { tone(520 + Math.random() * 60, .03, 'triangle', .04); },
    get muted() { return muted; },
    setMuted(v) { muted = v; try { localStorage.setItem('ultimaCoroa_mute', v ? '1' : '0'); } catch (e) { /* ignora */ } }
  };
  window.SFX = SFX;
})();
