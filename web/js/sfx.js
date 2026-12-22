/* Sound design: all sounds of the app, composed in code. A sound always answers something the user did, it is short, and a mistake never buzzes.
   Everything is in the F minor pentatonic scale, so two sounds on top of each other don't clash. */
(function () {
  'use strict';
  const U = window.SimU, NOTE = [349.2, 415.3, 466.2, 523.3, 622.3, 698.5, 830.6, 932.3, 1046.5, 1244.5, 1396.9], STEP = 60 / 174 / 4;

  /* instruments on any AudioContext, so they can be measured without speakers */
  function band(ac, dest) {
    const len = ac.sampleRate, noise = ac.createBuffer(1, len, ac.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const env = (t, vol, dur, att = .004) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(dest); return g; };
    const osc = (t, type, from, to, dur, out, det = 0) => { const o = ac.createOscillator(); o.type = type; o.detune.value = det; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + dur * .7); o.connect(out); o.start(t); o.stop(t + dur + .02); };
    const hiss = (t, type, from, to, dur, vol, q = 1, att = .003) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); if (to !== from) f.frequency.exponentialRampToValueAtTime(to, t + dur * .9); s.connect(f); f.connect(env(t, vol, dur, att)); s.start(t); s.stop(t + dur + .02); };
    return {
      hat: (t, vol = .05) => hiss(t, 'highpass', 7500, 7500, .035, vol),
      rim: (t, f = 900, vol = .07) => { osc(t, 'triangle', f, f * .7, .04, env(t, vol, .045)); hiss(t, 'highpass', 5000, 5000, .02, vol * .5); },
      kick: (t, vol = .32) => osc(t, 'sine', 170, 46, .2, env(t, vol, .22)),
      snare: (t, vol = .2) => { hiss(t, 'bandpass', 2400, 1700, .14, vol, .7); osc(t, 'triangle', 230, 170, .09, env(t, vol * .7, .1)); },
      stab: (t, f, vol = .1, dur = .3) => { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(3800, t); lp.frequency.exponentialRampToValueAtTime(500, t + dur * .8); lp.connect(env(t, vol, dur)); osc(t, 'sawtooth', f, f, dur, lp, -7); osc(t, 'sawtooth', f, f, dur, lp, 7); },
      bell: (t, f, vol = .1, dur = .7) => { osc(t, 'sine', f, f, dur, env(t, vol, dur)); osc(t, 'sine', f * 2.76, f * 2.76, dur * .3, env(t, vol * .3, dur * .3)); },
      tom: (t, f, vol = .14) => osc(t, 'sine', f, f * .62, .2, env(t, vol, .22)),
      zip: (t, vol = .1) => { hiss(t, 'bandpass', 600, 3200, .09, vol, 3); hiss(t + .1, 'bandpass', 3000, 500, .11, vol, 3); },
      rise: (t, dur, vol = .08) => hiss(t, 'bandpass', 400, 6000, dur, vol, 1.5, dur * .85),
      wah: (t, f, vol = .13, dur = .1) => { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 4; bp.frequency.setValueAtTime(450, t); bp.frequency.exponentialRampToValueAtTime(1500, t + dur * .5); bp.frequency.exponentialRampToValueAtTime(500, t + dur); bp.connect(env(t, vol, dur, .015)); osc(t, 'sawtooth', f, f * .92, dur, bp); }
    };
  }

  const SONG = {
    tap: (b, t) => b.rim(t),
    page: (b, t) => { b.hat(t, .05); b.rim(t + .05, 620, .05); },
    step: (b, t) => { b.stab(t, NOTE[3], .06, .14); b.hat(t, .04); },
    start: (b, t) => { b.zip(t); b.kick(t + .24); b.stab(t + .24, NOTE[0], .09, .35); b.stab(t + .24, NOTE[3], .07, .35); },
    /* the more right answers in a row, the higher the two notes climb */
    ok: (b, t, x) => { const i = Math.min(x.combo || 1, 7) - 1; b.stab(t, NOTE[i], .11, .18); b.stab(t + STEP, NOTE[i + 2], .12, .36); b.hat(t + STEP, .04); },
    combo: (b, t) => { b.kick(t); b.snare(t + STEP * 2); b.kick(t + STEP * 3); b.snare(t + STEP * 4); [0, 3, 5, 7, 8].forEach((n, i) => b.stab(t + i * STEP, NOTE[n], .09, .3)); b.bell(t + STEP * 5, NOTE[10], .06); },
    no: (b, t) => { b.tom(t, 210); b.tom(t + .12, 160, .15); },
    /* two bars in two hits: kick, snare and a chord */
    win: (b, t) => { [0, 5].forEach(s => b.kick(t + s * STEP)); [2, 6, 7].forEach(s => b.snare(t + s * STEP, s === 7 ? .1 : .18)); [0, 2, 4, 6].forEach(s => b.hat(t + s * STEP)); [0, 3, 5].forEach((n, i) => b.stab(t + i * 2 * STEP, NOTE[n], .09, .25)); b.kick(t + 8 * STEP); [0, 3, 5, 8].forEach(n => b.stab(t + 8 * STEP, NOTE[n], .07, .8)); b.bell(t + 8 * STEP, NOTE[10], .06, 1); },
    star: (b, t, x) => { b.bell(t, NOTE[5 + (x.n || 0) * 2], .11, .5); b.hat(t, .05); },
    award: (b, t) => { b.zip(t); [5, 7, 8, 10].forEach((n, i) => b.bell(t + .22 + i * .07, NOTE[n], .09, .8)); },
    coin: (b, t) => { b.bell(t, NOTE[8], .08, .3); b.bell(t + .07, NOTE[10], .1, .6); },
    /* a new rank: a riser and a drop */
    rank: (b, t) => { b.rise(t, .7); b.kick(t + .72, .4); b.snare(t + .72, .12); [0, 3, 5, 8].forEach(n => b.stab(t + .72, NOTE[n] / 2, .1, 1)); [5, 8, 10].forEach((n, i) => b.bell(t + .78 + i * .08, NOTE[n], .08, 1)); },
    lights: (b, t) => { [0, .28, .5].forEach((s, i) => { b.rim(t + s, 420, .1); b.stab(t + s + .02, NOTE[i * 2], .06, .4); }); b.bell(t + .75, NOTE[8], .08, .9); },
    voice: (b, t, x) => { const f = x.pitch || 105; const n = 3 + Math.floor(Math.random() * 3); let s = 0; for (let i = 0; i < n; i++) { const d = .07 + Math.random() * .07; b.wah(t + s, f * (1 + Math.random() * .7), .2, d); s += d + .02; } }
  };
  const BUTTON = new Set(['tap', 'page']);

  /* The browser reports its time in steps of one audio buffer. A sound planned too close starts late and loses its beginning, so it sounds short and cut off. */
  const lead = ac => Math.max(.03, (ac.baseLatency || 0) * 2 + .01);
  let live = null; const on = k => { const s = window.SET; return !s || s.get(BUTTON.has(k) ? 'taps' : 'sfx') !== false; };
  function play(k, x = {}) {
    if (!on(k) || !U.volume()) return;
    try {
      const ac = U.audio(), go = () => { live = live || band(ac, ac.vol); SONG[k](live, ac.currentTime + lead(ac) + (x.wait || 0), x); };
      if (ac.state === 'running') { go(); return; }
      /* the browser hasn't allowed sound yet: what would come late is dropped, so it doesn't all play at once */
      const t0 = performance.now(); ac.resume().then(() => { if (performance.now() - t0 < 400) go(); }, () => {});
    } catch (e) {}
  }
  /* for tests: how loud and how long a sound is */
  async function measure(k, x = {}) { const o = new OfflineAudioContext(1, 44100 * 3, 44100); SONG[k](band(o, o.destination), .01, x); const d = (await o.startRendering()).getChannelData(0); let peak = 0, end = 0; d.forEach((v, i) => { v = Math.abs(v); if (v > peak) peak = v; if (v > .004) end = i; }); return { peak, sec: end / 44100 }; }
  window.SFX = { play, measure, names: Object.keys(SONG) };

  /* Starting the sound system freezes the page for a moment. It happens right after the page loads, not on the first click; the press of the button then wakes it up. */
  addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => { try { U.audio(); } catch (e) {} }));
  addEventListener('pointerdown', () => { try { const ac = U.audio(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch (e) {} }, true);

  /* buttons click everywhere except where music matters or where the sound of the answer comes right away */
  const QUIET = '.sim,.free,.has-sim,.flx4,.op,.nb,.mem,.met,.plan,.mk,.ear,.vol,.club-s,.shop-i,.lab-h,[data-quiet]';
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button,a[href],summary,.chk'); if (!b || b.disabled || b.closest(QUIET)) return; play(b.closest('#rail') ? 'page' : 'tap'); }, true);
})();
