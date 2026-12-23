/* Sound: two decks, an EQ, a filter, an echo and a crossfader. There are no jog wheels, so the decks match themselves:
   both run at one tempo and everything that is started waits for the right beat of the bar. */
(function () {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (v, m) => ((v % m) + m) % m;
  let ac = null, out, lim, delay, ch = [], ears = null, wired = false;
  const mix = { bpm: 174, manual: false, xf: 0, eq: [{ low: 1, mid: 1, hi: 1 }, { low: 1, mid: 1, hi: 1 }], filter: [0, 0], echo: [false, false], vol: [1, 1], trim: [0, 0], phones: 0, last: 0 };
  const SOON = .02;                                      // sound is always planned a moment ahead, otherwise the browser starts it late and the kicks don't meet
  const now = () => ac ? ac.currentTime : 0, lag = () => ac ? clamp(ac.outputLatency || 0, 0, .4) : 0;

  function audio() {
    if (ac) return ac;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}       // iPhone: plays with the silent switch on as well
    ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    const G = v => { const g = ac.createGain(); g.gain.value = v; return g; }, F = (type, f, q) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; }, chain = (...n) => n.reduce((a, b) => (a.connect(b), b));
    lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.ratio.value = 16; lim.attack.value = .002; lim.release.value = .12; out = G(.85); chain(out, lim);
    delay = ac.createDelay(3); const fb = G(.58); chain(delay, F('highpass', 260), F('lowpass', 6500), fb, delay); fb.connect(out);
    ch = [0, 1].map(() => { const c = { in: G(1), low: F('lowshelf', 180), low2: F('lowshelf', 130), mid: F('peaking', 1000, .5), hi: F('highshelf', 3500), lp: F('lowpass', 20000, 3), hp: F('highpass', 10, 3), xf: G(1), send: G(0), ear: G(0), trim: G(1) }; chain(c.in, c.trim, c.low, c.low2, c.mid, c.hi, c.lp, c.hp, c.xf, out); chain(c.xf, c.send, delay); return c; });
    [0, 1].forEach(i => { eq(i); filter(i); echo(i); trim(i); }); cross(); route(ac.destination, wired ? ac.destination.maxChannelCount : 2); return ac;
  }
  /* Controllers with a sound card have four outputs: 1 and 2 for the speakers, 3 and 4 for the headphones. With only two everything goes to the speakers.
     Without a controller it stays at two, 3 and 4 of a surround card are other speakers. */
  function route(to, n) {
    lim.disconnect(); ears = null; if (n < 4) { lim.connect(to); return; }
    try { if (to === ac.destination) { to.channelCount = 4; to.channelCountMode = 'explicit'; to.channelInterpretation = 'discrete'; } } catch (e) { lim.connect(to); return; }
    const m = ac.createChannelMerger(4), a = ac.createChannelSplitter(2), b = ac.createChannelSplitter(2), bus = ac.createGain(), solo = ac.createGain(), all = ac.createGain(); for (const g of [bus, solo, all]) { g.channelCount = 2; g.channelCountMode = 'explicit'; }
    lim.connect(a); a.connect(m, 0, 0); a.connect(m, 1, 1); ch.forEach(c => { c.hp.connect(c.ear); c.ear.connect(solo); }); solo.connect(bus); lim.connect(all); all.connect(bus); bus.connect(b); b.connect(m, 0, 2); b.connect(m, 1, 3); m.connect(to); ears = { solo, all }; phones();
  }
  function ear(i, on) { if (ears) to(ch[i].ear.gain, on ? 1 : 0); }
  function phones(v) { if (v !== undefined) mix.phones = clamp(v, -1, 1); if (ears) { to(ears.solo.gain, Math.min(1, 1 - mix.phones)); to(ears.all.gain, Math.min(1, 1 + mix.phones) * .9); } }
  /* a sound card that was plugged in later: a new start, if nothing is playing */
  function fresh(on) { wired = on; if (!ac || decks.some(d => d.playing || d.waiting)) return; ac.close().catch(() => {}); ac = null; ears = null; ch = []; audio(); }
  /* Phones start and restart sound only from a touch, and a call or the lock screen stops it again */
  const wake = () => { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); };
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, true); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  const to = (p, v) => p.setTargetAtTime(v, ac.currentTime, .012), db = v => v >= .999 ? (v - 1) * 12 : Math.max(-40, 40 * Math.log10(Math.max(v, .001)));
  function eq(i, k, v) { if (k) mix.eq[i][k] = clamp(v, 0, 1.5); if (!ac) return; const e = mix.eq[i], c = ch[i]; to(c.low.gain, db(e.low) * .7); to(c.low2.gain, db(e.low) * .7); to(c.mid.gain, db(e.mid) * .8); to(c.hi.gain, db(e.hi)); }
  function filter(i, v) { if (v !== undefined) mix.filter[i] = clamp(v, -1, 1); if (!ac) return; const a = mix.filter[i]; to(ch[i].lp.frequency, a < 0 ? 20000 * Math.pow(.008, -a) : 20000); to(ch[i].hp.frequency, a > 0 ? 20 * Math.pow(220, a) : 10); }
  function echo(i, on) { if (on !== undefined) mix.echo[i] = on; if (ac) to(ch[i].send.gain, mix.echo[i] ? .75 : 0); }
  /* both tracks are full in the middle, like on a DnB mixer */
  const side = i => clamp(1 - (i ? -mix.xf : mix.xf), 0, 1), gain = i => side(i) * mix.vol[i];
  function vol(i, v) { mix.vol[i] = clamp(v, 0, 1); cross(); }
  function trim(i, v) { if (v !== undefined) mix.trim[i] = clamp(v, -1, 1); if (ac) to(ch[i].trim.gain, mix.trim[i] < -.98 ? 0 : Math.pow(10, mix.trim[i] * (mix.trim[i] > 0 ? 9 : 24) / 20)); }
  function cross(v) { if (v !== undefined) mix.xf = clamp(v, -1, 1); if (ac) { [0, 1].forEach(i => to(ch[i].xf.gain, side(i) * Math.pow(mix.vol[i], 1.6))); delay.delayTime.setTargetAtTime(45 / mix.bpm, ac.currentTime, .02); } }
  /* the bass goes to the other deck; when both have it, to the one that came later */
  function swapBass() { const a = mix.eq[0].low > .5, b = mix.eq[1].low > .5, get = a === b ? mix.last : a ? 1 : 0; eq(get, 'low', 1); eq(1 - get, 'low', 0); return get; }

  class Deck {
    constructor(i) { this.i = i; this.tr = null; this.p0 = 0; this.m = 1; this.cur = this.next = this.slip = this.hand = null; this.pre = false; this.cueAt = 0; }
    get other() { return decks[1 - this.i]; }
    get playing() { this.settle(); return !!this.cur; }
    get waiting() { this.settle(); return !!this.next; }
    get loop() { return this.cur && !this.slip ? this.cur.loop : null; }
    /* a beat of the mix in seconds of this track; m = 2 makes 174 out of 87 */
    get beat() { return 60 / (this.tr.bpm * this.m); }
    get rate() { return mix.bpm / (this.tr.bpm * this.m); }
    beats(p = this.pos()) { return (p - this.tr.t0) / this.beat; }
    at(b) { return this.tr.t0 + b * this.beat; }
    settle() { if (this.next && now() >= this.next.t0) { if (this.cur) this.kill(this.cur); this.cur = this.next; this.next = null; } }
    pos(t = now()) { this.settle(); if (this.hand) return this.hand.p; const s = this.cur; if (!s) return this.next ? this.next.p0 : this.p0; return clamp(this.wrap(s, s.p0 + (t - s.t0) * s.r), 0, this.tr.len); }
    wrap(s, p) { return s.loop && p >= s.loop.b ? s.loop.a + (p - s.loop.a) % (s.loop.b - s.loop.a) : p; }
    make(p, at) {
      const s = ac.createBufferSource(), g = ac.createGain(), v = this.tr.gain || 1; g.gain.value = 0; s.buffer = this.tr.buf; s.playbackRate.value = this.rate; s.connect(g); g.connect(ch[this.i].in); s.onended = () => g.disconnect();
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .003); s.start(at, p); return { s, g, v, p0: p, t0: at, r: this.rate, loop: null };
    }
    kill(x) { const t = now(); x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, .003); try { x.s.stop(t + .04); } catch (e) {} }
    launch(p, at) { this.drop(); this.slip = this.hand = null; p = clamp(p, 0, this.tr.len - .05); this.next = this.make(p, at); if (this.cur) this.cur.g.gain.setTargetAtTime(0, at, .002); mix.last = this.i; this.settle(); }
    /* take back a start that has not happened yet */
    drop() { this.settle(); if (!this.next) return; this.kill(this.next); this.next = null; if (this.cur) { const g = this.cur.g.gain; g.cancelScheduledValues(0); g.setValueAtTime(this.cur.v, now()); } }
    /* the multiple of the track's tempo that is the nearest to the mix */
    fit() { return [.5, 1, 2].reduce((a, m) => Math.abs(Math.log2(mix.bpm / this.tr.bpm / m)) < Math.abs(Math.log2(mix.bpm / this.tr.bpm / a)) ? m : a, 1); }
    /* start or jump to p. Next to a playing deck it waits for the same beat of the bar, alone just for the next beat. */
    go(p) {
      if (!this.tr) return; audio(); this.settle(); this.want = p; this.wantAt = null; const o = this.other, lead = o.tr && o.playing, t = now();
      if (!this.cur) { if (lead) this.m = this.fit(); else { this.m = 1; if (!mix.manual || Math.abs(this.rate - 1) > .12) { mix.manual = false; mix.bpm = this.tr.bpm; cross(); } return this.launch(p, t + SOON); } }
      const ref = lead ? o : this, bar = lead ? 4 : 1, wait = mod(this.beats(p) - ref.beats() - SOON * mix.bpm / 60, bar), late = bar - wait;
      /* pressed a moment after the beat: start at once and catch up */
      if (late < .3 + lag() * mix.bpm / 60) this.launch(p + late * this.beat, t + SOON); else this.launch(p, t + SOON + wait * 60 / mix.bpm);
    }
    /* the same, but exactly on the given beat of the other deck */
    goAt(p, beat) { const o = this.other; if (!this.tr || !o.playing) { this.go(p); return; } audio(); this.settle(); if (!this.cur) this.m = this.fit(); this.launch(p, now() + Math.max(SOON, (beat - o.beats()) * 60 / mix.bpm)); this.want = p; this.wantAt = beat; }
    /* whole bars ahead without losing the beat */
    skip(bars) { this.settle(); if (this.cur) this.launch(this.pos() + bars * 4 * this.beat + SOON * this.rate, now() + SOON); }
    stop() { this.settle(); if (this.cur) { this.p0 = this.pos(); this.kill(this.cur); this.cur = null; } if (this.next) { this.kill(this.next); this.next = null; } this.slip = this.hand = null; }
    toggle() { if (this.playing || this.next) this.stop(); else this.go(this.p0 >= this.tr.len - 1 ? this.tr.cues[0] : this.p0); }
    seek(p) { this.p0 = clamp(this.at(Math.round(this.beats(p))), 0, this.tr.len - 1); }
    rebase() { this.settle(); const s = this.cur, t = now(); if (!s) return; if (this.slip) { this.slip.p += (t - this.slip.t) * s.r; this.slip.t = t; } if (this.hand) { s.r = this.rate; return; } s.p0 = this.pos(t); s.t0 = t; s.r = this.rate; s.s.playbackRate.setValueAtTime(s.r, t); }
    set(a, b) { this.rebase(); const s = this.cur; s.loop = b > a ? { a, b } : null; if (s.loop) { s.s.loopStart = a; s.s.loopEnd = b; } s.s.loop = !!s.loop; }
    /* one bar again and again, so it stays in time with the other deck */
    loopBar(on) { this.settle(); if (!this.cur || this.slip) return; if (!on) { this.set(0, 0); return; } const a = Math.floor(this.beats() + .15); if (this.at(a + 4) < this.tr.len) this.set(this.at(a), this.at(a + 4)); }
    /* half a beat repeats while held, then the track goes on as if nothing happened */
    roll(on) {
      this.settle(); if (this.hand) return; if (!this.cur) { this.slip = null; return; } if (on === !!this.slip) return;
      if (on) { this.drop(); this.set(0, 0); const p = this.pos(); this.slip = { p, t: now() }; const a = Math.floor(this.beats(p) * 2 + .2) / 2; this.set(this.at(a), this.at(a + .5)); }
      else { const t = now(), p = this.slip.p + (t + SOON - this.slip.t) * this.cur.r; this.launch(p, t + SOON); }
    }
    /* after a change of the grid: back in step with the other deck */
    regrid() { const o = this.other; if (!this.playing) return; if (!o.playing) { this.m = 1; tempo(this.tr.bpm); return; } this.rebase(); const d = mod(o.beats() - this.beats() + 2, 4) - 2; this.launch(this.pos() + d * this.beat + SOON * this.rate, now() + SOON); }
    load(tr) { this.stop(); this.tr = tr; this.m = 1; this.p0 = this.cueAt = tr.cues[0]; this.pre = false; }
    /* a loop of any length in beats, the same length again ends it */
    loopFor(n) { this.settle(); if (!this.cur || this.slip || n < .2 || n > 64) return; const l = this.loop, k = Math.min(1, n), a = l ? this.beats(l.a) : Math.floor(this.beats() / k + .15) * k; if (l && Math.abs((l.b - l.a) / this.beat - n) < .01) { this.set(0, 0); return; } if (this.at(a + n) < this.tr.len) this.set(this.at(a), this.at(a + n)); }
    /* right now, without waiting for the beat: only to hear where the track stands */
    preview(p) { audio(); if (this.other.playing) this.m = this.fit(); else { this.m = 1; if (!mix.manual) tempo(this.tr.bpm); } this.launch(p, now() + SOON); }
    /* a hand on the record: the sound follows it, then the track goes on where it would be by now */
    grab(auto) { this.settle(); if (!this.cur || this.slip) return; this.drop(); this.set(0, 0); const t = now(), p = this.pos(); this.slip = { p, t }; this.hand = { p, d: 0, t, auto }; this.cur.s.playbackRate.setTargetAtTime(0, t, .008); }
    drag(sec) { const h = this.hand; if (!h) return; h.p = clamp(h.p + sec, 0, this.tr.len - .1); h.d += sec; h.t = now(); }
    letgo() { if (!this.hand) return; const t = now(), p = this.slip.p + (t + SOON - this.slip.t) * this.cur.r; this.launch(p, t + SOON); }
    rub() { const h = this.hand, t = now(), dt = t - (h.last || t - .016); h.last = t; if (dt > 0) this.cur.s.playbackRate.setTargetAtTime(Math.min(4, Math.abs(h.d) / dt), t, .01); h.d = 0; if (h.auto && t - h.t > .2) this.letgo(); }
    tick() { this.settle(); if (this.hand) { this.rub(); return; } if (this.cur && !this.cur.loop && this.pos() >= this.tr.len - .03) { this.stop(); this.p0 = this.tr.cues[0]; } }
  }
  const decks = [0, 1].map(i => new Deck(i));
  function tempo(b, manual) { mix.bpm = clamp(b, 50, 220); if (manual !== undefined) mix.manual = manual; cross(); decks.forEach(d => { if (!d.tr) return; d.rebase(); if (!d.next) return; if (d.wantAt != null) d.goAt(d.want, d.wantAt); else d.go(d.want); }); }

  window.Engine = { mix, decks, audio, now, lag, eq, filter, echo, cross, gain, swapBass, tempo, clamp, vol, trim, ear, phones, fresh, route, get ears() { return !!ears; }, get ctx() { return ac; }, get ch() { return ch; } };
})();
