/* Simulátor: dva decky, mixážák, sync, hot cues. Zvuk přes WebAudio, tracky generuje synth.js. */
(function () {
  'use strict';
  const S = window.Synth, SR = S.SR, BEAT = 60 / S.BPM, BAR = BEAT * 4, LEN = S.BARS * BAR;
  const CUE_COL = ['#f0396c', '#3aa7d8', '#7ac52a', '#a274f5', '#f0396c', '#3aa7d8', '#7ac52a', '#a274f5'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const bars = b => (b - 1) * BAR;                     // takt číslo b -> sekundy
  const barTxt = p => { const n = Math.floor(p / BEAT + .02); return `${Math.floor(n / 4) + 1}.${n % 4 + 1}`; };
  const PPS = 150, BPS = 150;                          // vzorky waveformy za sekundu

  let AC;                                              // sdílené mezi instancemi
  let VOL = 35; try { const q = localStorage.getItem('dj-vol'); if (q !== null && isFinite(q)) VOL = +q; } catch (e) {}
  const gainOf = () => (VOL / 100) ** 2;
  function audio() { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SR }); AC.vol = AC.createGain(); AC.vol.gain.value = gainOf(); AC.vol.connect(AC.destination); } return AC; }
  /* hlasitost celé aplikace, 0 až 100 */
  function volume(v) { if (v !== undefined) { VOL = clamp(+v, 0, 100); try { localStorage.setItem('dj-vol', VOL); } catch (e) {} if (AC) AC.vol.gain.setTargetAtTime(gainOf(), AC.currentTime, .02); } return VOL; }
  function analyse(x) {
    const step = SR / BPS, n = Math.floor(x.length / step), L = new Float32Array(n), M = new Float32Array(n), H = new Float32Array(n);
    let a = 0, b = 0, c = 0;
    for (let i = 0; i < n; i++) { let l = 0, m = 0, h = 0; const s = Math.floor(i * step), e = Math.floor((i + 1) * step);
      for (let k = s; k < e; k++) { const v = x[k]; a += (v - a) * .022; b += (a - b) * .03; c += (v - c) * .3; const lo = a, hi = v - c, mi = c - a; l = Math.max(l, Math.abs(lo)); m = Math.max(m, Math.abs(mi)); h = Math.max(h, Math.abs(hi)); }
      L[i] = l * 1.7; M[i] = m * 1.15; H[i] = h * 1.3; }
    return { L, M, H, n };
  }
  /* cvičné tracky se skládají až ve chvíli, kdy jsou potřeba; v paměti zůstanou nejvýš tři */
  const made = new Map();
  async function track(id, onText) {
    let t = made.get(id); if (t) { made.delete(id); made.set(id, t); return t; }
    if (onText) onText(`Skládám track ${S.TRACKS[id].title}…`); await new Promise(r => setTimeout(r, 30));
    const [l, r] = S.render(id), buf = audio().createBuffer(2, l.length, SR); buf.copyToChannel(l, 0); buf.copyToChannel(r, 1); const mid = l.map((v, i) => (v + r[i]) / 2);
    t = { ...S.TRACKS[id], buf, wf: analyse(mid), len: LEN, sections: S.SECTIONS, m: { drop: 32, drop2: 96, outro: 128, total: 160 }, cues: { 0: 0, 1: bars(17), 2: bars(33), 3: bars(129) } };
    made.set(id, t); if (made.size > 3) made.delete(made.keys().next().value); return t;
  }
  async function load(onText) { const [a, b] = window.Songs.pair(); return { A: await track(a, onText), B: await track(b, onText) }; }

  class Deck {
    constructor(sim, i) { this.sim = sim; this.i = i; this.p0 = 0; this.t0 = 0; this.playing = false; this.tempo = 0; this.native = 174; this.sync = false; this.bend = 0; this.cue = 0; this.cues = {}; this.mode = 1; this.loop = null; this.range = 6; this.turn = 0; this.push = 0; this.hand = false; }
    baseRate() { if (this.sync && this.sim.master !== this.i) return this.sim.decks[this.sim.master].rate(true); return this.native / 174 * (1 + this.tempo / 100); }
    rate(noBend) { return this.baseRate() * (noBend ? 1 : 1 + this.bend); }
    bpm() { return this.rate(true) * 174; }
    /* ruka na vršku jogu: track stojí a jde s rukou, po puštění hraje dál */
    grab() { if (!this.playing || this.hand) return; this.p0 = this.pos(); this.hand = true; this.hv = 0; this.push = this.bend = 0; if (this.src) this.src.playbackRate.setTargetAtTime(0, AC.currentTime, .01); }
    letgo() { if (!this.hand) return; this.hand = false; const m = this.sim.decks[1 - this.i]; const f = m.phase() * BEAT; this.start(this.sync && m.playing && this.sim.master !== this.i ? this.snap(this.p0 - f) + f : this.p0); }
    /* otočení o v radiánů, jedna otáčka = 1,8 s jako na skutečném jogu */
    jog(v, top) {
      const sec = v * 1.8 / (2 * Math.PI), old = this.p0; let moved = 0;
      if (this.playing && top && !this.hand) { this.grab(); this.auto = true; }
      if (this.playing && !this.hand) this.push = clamp(this.push + v * .035, -.25, .25);
      else { this.p0 = clamp(this.p0 + sec, 0, this.track.len - 1); moved = this.p0 - old; if (this.hand) { this.hv += moved; this.ht = AC.currentTime; } }
      this.turn = (this.turn + (sec - moved) / 1.8 * 360) % 360;
    }
    tick() {
      const now = AC.currentTime, dt = Math.min(.3, now - (this.lt ?? now)); this.lt = now; if (dt <= 0) return;
      if (this.hand) { if (this.src) this.src.playbackRate.setTargetAtTime(Math.min(3, Math.abs(this.hv) / dt), now, .012); this.hv = 0; if (this.auto && now - this.ht > .25) this.letgo(); return; }
      if (!this.playing) { this.push = this.bend = 0; return; }
      this.push -= this.bend * dt; const b = Math.abs(this.push) < .0002 ? 0 : clamp(this.push / Math.max(.08, dt), -.06, .06); if (b !== this.bend) { this.rebase(); this.bend = b; this.rebase(); }
    }
    pos() { if (!this.playing || this.hand) return this.p0; let p = this.p0 + (AC.currentTime - this.t0) * this.r; if (this.loop && p >= this.loop.b) p = this.loop.a + (p - this.loop.a) % (this.loop.b - this.loop.a); return Math.min(p, this.track.len); }
    rebase() { if (this.hand) return; this.p0 = this.pos(); this.t0 = AC.currentTime; this.r = this.rate(); if (this.src) this.src.playbackRate.setValueAtTime(this.r, AC.currentTime); }
    kill() { if (this.src) { const s = this.src, g = this.sg; g.gain.setTargetAtTime(0, AC.currentTime, .004); try { s.stop(AC.currentTime + .03); } catch (e) {} this.src = null; } }
    start(p) {
      this.kill(); this.hand = this.auto = false; this.r = this.rate(); const s = this.src = AC.createBufferSource(), g = this.sg = AC.createGain(); s.buffer = this.track.buf; s.playbackRate.value = this.r; s.connect(g); g.connect(this.sim.ch[this.i].in);
      let at = AC.currentTime; if (p < 0) { at += -p / this.r; } if (this.loop) { s.loop = true; s.loopStart = this.loop.a; s.loopEnd = this.loop.b; }
      s.start(at, Math.max(0, p)); this.p0 = p; this.t0 = AC.currentTime; this.playing = true; this.sim.fixMaster(this.i);
    }
    phase() { const b = this.pos() / BEAT; const f = b - Math.floor(b); return f < .5 ? f : f - 1; }
    aligned(p) { const m = this.sim.decks[1 - this.i]; if (this.playing) return p + this.phase() * BEAT; if (this.sync && m.playing) return p + m.phase() * BEAT; return p; }
    play() { if (this.playing) { this.p0 = this.pos(); this.playing = this.hand = this.auto = false; this.kill(); this.sim.fixMaster(); } else this.start(this.aligned(this.sync ? this.snap(this.p0) : this.p0)); }
    snap(p) { return Math.max(0, Math.round(p / BEAT) * BEAT); }
    seek(p) { p = clamp(p, 0, this.track.len - 1); if (this.playing) this.start(p); else this.p0 = p; }
    setLoop(l) { const p = this.pos(); this.loop = l; if (this.playing) this.start(p); }
  }

  class Sim {
    constructor(host, opt = {}) {
      this.host = host; this.opt = opt; this.master = 0; this.shift = {}; this.fx = { on: false, ch: 0, beats: 1 }; this.events = [];
      host.classList.add('sim');
      host.innerHTML = `<div class="sim-top"><canvas class="wf" aria-label="Přiblížené waveformy obou tracků"></canvas></div>
        <div class="sim-ov">${[0, 1].map(i => `<div class="ov" data-d="${i}"><div class="ov-h"><b></b><span class="bpm"></span><span class="key"></span><span class="tag sy">SYNC</span><span class="tag ma">MASTER</span><span class="cnt"></span></div><canvas></canvas></div>`).join('')}</div>
        <div class="sim-hw"></div><div class="sim-msg" role="status"></div>`;
      this.load = document.createElement('button'); this.load.className = 'sim-load'; this.load.innerHTML = '<b>Zapnout simulátor</b><span>Dva DnB tracky, zvuk pojede z tvého počítače.</span>'; host.appendChild(this.load);
      this.hw = new window.FLX4(host.querySelector('.sim-hw'), { live: true, takeover: true, on: (t, id, v, o) => this.input(t, id, v, o), tipDelay: 700 });
      this.load.onclick = () => this.boot();
      this.need = document.createElement('div'); this.need.className = 'sim-need'; this.need.hidden = true; host.querySelector('.sim-hw').append(this.need);
      this.keyH = e => this.key(e); addEventListener('keydown', this.keyH);
      this.setup = opt.setup;
    }
    async boot() {
      if (this.ready || this.booting) return; this.booting = true;
      try { audio(); AC.resume(); const lab = this.load.querySelector('b'); this.tr = await load(t => lab.textContent = t); const G = window.Songs; this.own = [null, null]; if (G) for (const i of [0, 1]) { if (G.deck[i]) lab.textContent = 'Připravuju tvůj song…'; this.own[i] = await G.get(i); } }
      catch (e) { this.load.querySelector('b').textContent = 'Zvuk se nepodařilo zapnout. Zkus stránku otevřít v Chromu nebo Edge.'; this.booting = false; return; }
      if (this.dead) return; this.load.remove(); this.graph(); this.reset(); this.ready = true; if (this.opt.onReady) this.opt.onReady(this); const loop = () => { if (this.dead) return; this.raf = requestAnimationFrame(loop); this.frame(); }; loop();
      this.bg = setInterval(() => { if (document.hidden) this.logic(); }, 250);
    }
    graph() {
      const ac = AC; this.out = ac.createGain(); this.out.gain.value = .75; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.ratio.value = 16; lim.attack.value = .002; lim.release.value = .12; this.out.connect(lim); lim.connect(ac.vol);
      this.dl = ac.createDelay(4); this.fb = ac.createGain(); this.fb.gain.value = .6; this.dl.connect(this.fb); this.fb.connect(this.dl); this.dl.connect(this.out);
      this.ch = [0, 1].map(() => {
        const c = { in: ac.createGain(), low: ac.createBiquadFilter(), low2: ac.createBiquadFilter(), mid: ac.createBiquadFilter(), hi: ac.createBiquadFilter(), lp: ac.createBiquadFilter(), hp: ac.createBiquadFilter(), fd: ac.createGain(), xf: ac.createGain(), send: ac.createGain(), an: ac.createAnalyser() };
        c.low.type = c.low2.type = 'lowshelf'; c.low.frequency.value = 180; c.low2.frequency.value = 130; c.mid.type = 'peaking'; c.mid.frequency.value = 1000; c.mid.Q.value = .6; c.hi.type = 'highshelf'; c.hi.frequency.value = 3500; c.lp.type = 'lowpass'; c.lp.frequency.value = 20000; c.hp.type = 'highpass'; c.hp.frequency.value = 10; c.send.gain.value = 0; c.an.fftSize = 512;
        [c.in, c.low, c.low2, c.mid, c.hi, c.lp, c.hp, c.an, c.fd, c.xf, this.out].reduce((a, b) => (a.connect(b), b)); c.xf.connect(c.send); c.send.connect(this.dl); c.arr = new Float32Array(512); return c;
      });
    }
    /* samotný mixážák bez obrazovky, pro ukázky */
    static mixer() { audio(); const x = Object.create(Sim.prototype); x.hw = { set() {} }; x.fx = { on: false, ch: 0, beats: 1 }; x.now = {}; x.graph(); x.setFx(); return x; }
    reset() {
      if (this.decks) this.decks.forEach(d => d.kill());
      this.decks = [0, 1].map(i => new Deck(this, i)); this.swapped = []; [0, 1].forEach(i => { const o = this.own[i], fit = o && (!this.opt.fit || this.opt.fit(o.m, i)); if (o && !fit) this.swapped.push(o.title); this.decks[i].track = fit ? o : i ? this.tr.B : this.tr.A; }); this.master = 0; this.shift = {}; this.events = [];
      ['trim', 'hi', 'mid', 'low', 'cfx'].forEach(k => [1, 2].forEach(n => this.val(k + n, 0))); this.val('fader1', 1); this.val('fader2', 1); this.val('xf', 0); this.val('L.tempo', 0); this.val('R.tempo', 0); this.fx = { on: false, ch: 0, beats: 1 }; this.setFx();
      this.stdCues(); if (this.setup) this.setup(this);
    }
    /* jiný track do decku */
    put(i, track, cues) { const d = this.decks[i]; if (d.playing) d.play(); d.kill(); d.track = track; d.p0 = d.cue = d.tempo = d.turn = 0; d.loop = null; d.native = 174; d.cues = { ...cues }; this.hw.set((i ? 'R' : 'L') + '.tempo', 0); this.log({ k: 'load', d: i }); }
    stdCues(which = [0, 1]) { which.forEach(i => this.decks[i].cues = { ...this.decks[i].track.cues }); }
    /* Mise počítají v taktech cvičného tracku. Tady se přepočtou na skutečný song. */
    real(i, b) { const m = this.decks[i].track.m; return { 1: (i && m.intro || 0) + 1, 17: Math.max(1, m.drop - 15), 33: m.drop + 1, 97: m.drop2 + 1, 129: m.outro + 1, 161: m.total + 1 }[b]; }
    at(i, b) { const a = i ? null : this.opt.anchor; if (a) return bars(this.real(0, a) + b - a); return bars(this.real(i, b) ?? b); }
    bar(i) { const a = i ? 33 : this.opt.anchor || 1; return this.decks[i].pos() / BAR + 1 - this.real(i, a) + a; }
    fixMaster(i) { const o = this.decks; if (!o[this.master].playing) { const p = o.findIndex(d => d.playing); if (p >= 0 && p !== this.master) this.setMaster(p); } }
    setMaster(i) { const keep = this.decks.map(d => d.bpm()); this.master = i; const d = this.decks[i]; if (d.sync) { d.sync = false; this.setTempo(i, (keep[i] / d.native - 1) * 100); } this.decks.forEach(x => x.playing && x.rebase()); }
    setTempo(i, t) { const d = this.decks[i]; d.tempo = t; this.hw.set((i ? 'R' : 'L') + '.tempo', clamp(t / d.range, -1, 1)); this.decks.forEach(x => x.playing && x.rebase()); }
    val(id, v) { this.hw.set(id, v); this.apply(id, v); }
    get(id) { return this.hw.vals[id]; }
    apply(id, v) {
      const m = id.match(/^(trim|hi|mid|low|cfx|fader)([12])$/), t = AC.currentTime, to = (p, x) => p.setTargetAtTime(x, t, .012);
      if (m) { const c = this.ch[m[2] - 1]; const db = v < 0 ? v * 26 : v * 6;
        if (m[1] === 'low') { to(c.low.gain, db * (v < 0 ? .8 : 1)); to(c.low2.gain, v < 0 ? db * .8 : 0); } if (m[1] === 'mid') to(c.mid.gain, db); if (m[1] === 'hi') to(c.hi.gain, db);
        if (m[1] === 'trim') to(c.in.gain, v < 0 ? 1 + v : 1 + v * 1.8); if (m[1] === 'fader') to(c.fd.gain, v * v); if (m[1] === 'cfx') { const a = Math.abs(v) < .06 ? 0 : v; to(c.lp.frequency, a < 0 ? 20000 * Math.pow(.006, -a) : 20000); to(c.hp.frequency, a > 0 ? 20 * Math.pow(250, a) : 10); } }
      if (id === 'xf') { to(this.ch[0].xf.gain, v > 0 ? 1 - v : 1); to(this.ch[1].xf.gain, v < 0 ? 1 + v : 1); }
      if (id === 'master') to(this.out.gain, .75 * (1 + v));
      if (/tempo$/.test(id)) { const i = id[0] === 'R' ? 1 : 0, d = this.decks && this.decks[i]; if (d) { if (d.sync && this.master !== i) this.msg('SYNC je zapnutý, tempo řídí on. Vypni ho a pak hýbej sliderem.'); d.tempo = v * d.range; this.decks.forEach(x => x.playing && x.rebase()); } }
    }
    setFx() { if (!this.ch) return; const f = this.fx; this.dl.delayTime.setTargetAtTime(BEAT * f.beats, AC.currentTime, .01); this.ch.forEach((c, i) => c.send.gain.setTargetAtTime(f.on && (f.ch === 2 || f.ch === i) ? .8 : 0, AC.currentTime, .01)); this.hw.set('fxch', f.ch); }
    msg(t) { const m = this.host.querySelector('.sim-msg'); m.textContent = t; m.classList.add('show'); clearTimeout(this.mt); this.mt = setTimeout(() => m.classList.remove('show'), 3200); }
    log(ev) { ev.t = AC.currentTime; this.events.push(ev); if (this.onEvent) this.onEvent(ev); }
    swapBass() { const a = this.get('low1'), b = this.get('low2'); if (a < -.5) { this.val('low1', 0); this.val('low2', -1); } else { this.val('low1', -1); this.val('low2', 0); } this.log({ k: 'swap' }); }
    input(type, id, v, o) {
      if (!this.ready) { if (type === 'press') this.boot(); return; }
      if (o && this.onHard) this.onHard();
      if (AC.state !== 'running') AC.resume();
      if (type === 'value') { this.apply(id, v); this.log({ k: 'val', id, v }); return; }
      if (type === 'tap') { const m = id.match(/^(hi|mid|low)[12]$/); if (m) { this.val(id, this.get(id) < -.5 ? 0 : -1); this.log({ k: 'val', id }); } else if (/^fader/.test(id)) { this.val(id, this.get(id) > .5 ? 0 : 1); this.log({ k: 'val', id }); } return; }
      if (type === 'reset') { if (/^(trim|hi|mid|low|cfx|xf|master)|tempo/.test(id)) this.val(id, 0); return; }
      const side = id[1] === '.' ? id[0] : null, i = side === 'R' ? 1 : 0, d = this.decks[i], k = side ? id.slice(2) : id;
      if (type === 'switch') { this.fx.ch = v; this.setFx(); return; }
      if (type === 'master') { this.setMaster(i); return; }
      if (type === 'release' && k === 'shift' && o && o.held) { this.shift[side] = false; return; }
      if (type === 'touch') { d.auto = false; if (v) { if (d.playing) this.msg('Ruka na vršku track zastaví. K popostrčení ber boční kroužek.'); d.grab(); } else d.letgo(); return; }
      if (type === 'jog') { const push = d.playing && !(o && o.top) && !d.hand; d.jog(v, o && o.top); if (push) this.log({ k: 'nudge', d: i }); return; }
      if (type !== 'press') return;
      if (side) {
        const sh = o && o.shift != null ? o.shift : this.shift[side];
        if (k === 'shift') { this.shift[side] = o && o.held ? true : !this.shift[side]; return; }
        if (o && o.bank != null && k.startsWith('pad')) { if (o.bank === 0) d.mode = 1; else if (o.bank === 2) d.mode = 3; else { this.msg('Pady na pultu jsou v jiném režimu. Zmáčkni HOT CUE.'); return; } }
        if (k === 'play') { d.play(); this.log({ k: 'play', d: i }); }
        else if (k === 'cue') { if (sh) { d.seek(0); if (d.playing) d.play(); } else if (d.playing) { d.play(); d.p0 = d.cue; } else { d.cue = d.snap(d.p0); d.p0 = d.cue; this.msg(`CUE bod uložen na ${barTxt(d.cue)}.`); } this.log({ k: 'cue', d: i }); }
        else if (k === 'sync') { if (sh) { d.range = { 6: 10, 10: 16, 16: 100, 100: 6 }[d.range]; this.msg(`Rozsah tempa ±${d.range === 100 ? 'WIDE' : d.range + ' %'}`); this.hw.set(side + '.tempo', clamp(d.tempo / d.range, -1, 1)); } else this.toggleSync(i); this.log({ k: 'sync', d: i }); }
        else if (k.startsWith('mode')) { const n = +k[4]; if (n === 1 || n === 3) d.mode = n; else this.msg('Tenhle režim padů simulátor neumí. V transitionu ho nepotřebuješ.'); }
        else if (k.startsWith('pad')) this.pad(d, +k.slice(3) - 1, sh);
        else if (k === 'beat4') { if (d.loop) d.setLoop(null); else { const a = d.snap(d.pos()); d.setLoop({ a, b: a + BAR }); if (d.pos() < a && d.playing) d.start(a); } this.log({ k: 'loop', d: i }); }
        else if (k === 'callL' || k === 'callR') { if (d.loop) { const l = (d.loop.b - d.loop.a) * (k === 'callL' ? .5 : 2); if (l >= BEAT / 4 && l <= BAR * 8) d.setLoop({ a: d.loop.a, b: d.loop.a + l }); } }
        if (sh && k !== 'shift' && !o) this.shift[side] = false;
      } else if (k === 'fxon') { this.fx.on = !this.fx.on; this.setFx(); this.log({ k: 'fx' }); }
      else if (k === 'fxch') { this.fx.ch = (this.fx.ch + 1) % 3; this.setFx(); }
      else if (k === 'beatL' || k === 'beatR') { this.fx.beats = clamp(this.fx.beats * (k === 'beatL' ? .5 : 2), .25, 4); this.setFx(); this.msg(`Echo ${this.fx.beats === .5 ? '1/2' : this.fx.beats === .25 ? '1/4' : this.fx.beats} beat`); }
      else if (k === 'fxsel') this.msg('V simulátoru je jen ECHO.');
      else if (o && /^(load|browse)/.test(k)) return;      // na pultu ovládají Znovu a Pokračovat
      else if (/^(ch[12]|mcue|smart|load|browse|mic|hp|depth)/.test(k)) this.msg('Tohle v simulátoru nic nedělá, na pultu ano. Najetím myší zjistíš co.');
    }
    toggleSync(i) {
      const d = this.decks[i], m = this.decks[1 - i];
      if (d.sync) { const b = d.bpm(); d.sync = false; this.setTempo(i, (b / d.native - 1) * 100); return; }
      if (this.master === i) { if (m.playing || !d.playing) this.setMaster(1 - i); else { this.msg('Tenhle deck je MASTER. SYNC zmáčkni na tom druhém.'); return; } }
      d.sync = true; if (d.playing) d.start(m.playing ? d.snap(d.pos()) + m.phase() * BEAT : d.pos());
    }
    pad(d, n, sh) {
      if (d.mode === 3) { const j = [-1, 1, -2, 2, -4, 4, -8, 8][n] * BEAT; d.seek(d.pos() + j); return; }
      if (sh) { delete d.cues[n]; this.log({ k: 'del', d: d.i, n }); return; }
      if (d.cues[n] == null) { d.cues[n] = d.snap(d.pos()); this.log({ k: 'set', d: d.i, n, p: d.cues[n] }); this.msg(`Hot cue ${'ABCDEFGH'[n]} uložen na ${barTxt(d.cues[n])}.`); return; }
      d.loop = null; d.start(d.aligned(d.cues[n])); this.log({ k: 'hot', d: d.i, n });
    }
    key(e) {
      if (!this.ready || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase(), P = id => { this.input('press', id); };
      const map = { q: 'L.play', p: 'R.play', w: 'L.sync', o: 'R.sync', 1: 'L.pad1', 2: 'L.pad2', 3: 'L.pad3', 4: 'L.pad4', 7: 'R.pad1', 8: 'R.pad2', 9: 'R.pad3', 0: 'R.pad4' };
      const cz = { '+': 1, 'ě': 2, 'š': 3, 'č': 4, 'ý': 7, 'á': 8, 'í': 9, 'é': 0 }; const kk = map[k] != null ? k : cz[k];
      if (e.repeat && k !== ',' && k !== '.') return;
      if (map[kk]) { P(map[kk]); e.preventDefault(); } else if (k === 'x') this.swapBass(); else if (k === ',') this.input('jog', 'R.jog', -.06); else if (k === '.') this.input('jog', 'R.jog', .06);
    }
    /* co na skutečném pultu nestojí tak, jako na obrazovce */
    mismatch() { const m = window.FLXMIDI; if (!m || m.state !== 'on') return []; return Object.keys(m.phys).filter(id => { if (!/^(trim|hi|mid|low|cfx|fader)[12]$|^xf$|tempo$/.test(id)) return false; if (/tempo/.test(id) && this.decks[id[0] === 'R' ? 1 : 0].sync) return false; return Math.abs(m.phys[id] - this.hw.vals[id]) > (/tempo/.test(id) ? .05 : .09); }); }
    off() { const [a, b] = this.decks; let o = (b.pos() - a.pos()) / BEAT; o -= Math.round(o); return o * BEAT * 1000; } // ms, + = B napřed
    logic() { this.decks.forEach(d => { d.tick(); if (d.playing && d.pos() >= d.track.len - .05) { d.playing = false; d.kill(); d.p0 = d.track.len - .1; this.fixMaster(); } }); if (this.onTick) this.onTick(this); }
    frame() {
      this.logic(); const now = AC.currentTime; if (!this.nt || now - this.nt > .25) { this.nt = now; const mm = this.mismatch(); this.need.hidden = !mm.length; if (mm.length) this.need.textContent = 'Na pultu srovnej podle obrázku: ' + mm.slice(0, 4).map(id => window.FLX4info(id)[0]).join(', ') + (mm.length > 4 ? ` a ${mm.length - 4} další` : ''); }
      this.decks.forEach((d, i) => {
        const s = i ? 'R' : 'L', h = this.hw; h.light(s + '.play', d.playing); h.light(s + '.sync', d.sync); h.light(s + '.shift', this.shift[s]); h.light(s + '.beat4', d.loop); h.light(s + '.mode1', d.mode === 1); h.light(s + '.mode3', d.mode === 3); h.parts[s + '.jog']._rot((d.pos() / 1.8 * 360 + d.turn) % 360);
        for (let n = 0; n < 8; n++) { if (d.mode === 3) h.pad(`${s}.pad${n + 1}`, ['‹1', '1›', '‹2', '2›', '‹4', '4›', '‹8', '8›'][n], '#2c4a6b'); else h.pad(`${s}.pad${n + 1}`, d.cues[n] != null ? 'ABCDEFGH'[n] : '', d.cues[n] != null ? CUE_COL[n] : ''); }
        const c = this.ch[i]; c.an.getFloatTimeDomainData(c.arr); let pk = 0; for (const v of c.arr) pk = Math.max(pk, Math.abs(v)); c.pk = Math.max(pk, (c.pk || 0) * .9); h.meter(i, c.pk * .95);
        this.overview(d, i); const mm = window.FLXMIDI; if (mm && mm.state === 'on') { mm.led(s + '.play', d.playing); mm.led(s + '.sync', d.sync); mm.led(s + '.beat4', d.loop); mm.led(s + '.mode1', d.mode === 1); mm.led(s + '.mode3', d.mode === 3); for (let n = 0; n < 8; n++) mm.led(`${s}.pad${n + 1}`, d.cues[n] != null); if (!i) mm.led('fxon', this.fx.on); }
      });
      this.hw.light('fxon', this.fx.on); this.hw.svg.classList.toggle('blink', now % .5 < .25); this.waves();
    }
    waves() {
      const cv = this.host.querySelector('.wf'), W = cv.clientWidth, Hh = cv.clientHeight, r = devicePixelRatio || 1; if (cv.width !== Math.round(W * r)) { cv.width = Math.round(W * r); cv.height = Math.round(Hh * r); }
      const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, Hh); const h = Hh / 2, cx = W / 2;
      this.decks.forEach((d, i) => {
        const y = h * i + h / 2, p = d.pos(), wf = d.track.wf, a = h / 2 - 6;
        const dim = .35 + .65 * Math.min(1, this.get('fader' + (i + 1)) * 1.2); g.globalAlpha = dim;
        const lowK = 1 + Math.min(0, this.get('low' + (i + 1))) * .92;
        [['L', '#0a5bea', lowK], ['M', '#ffa51f', 1], ['H', '#fff', 1]].forEach(([b, col, kf]) => { g.fillStyle = col; g.beginPath(); const arr = wf[b]; const i0 = Math.floor((p - cx / PPS) * BPS); const sub = (p * BPS) % 1; for (let x = 0; x <= W; x++) { const v = arr[i0 + x]; if (v > .01) { const q = Math.min(1, v) * a * kf; g.rect(x - sub, y - q, 1.05, q * 2); } } g.fill(); });
        g.globalAlpha = 1;
        const b0 = Math.ceil((p - cx / PPS) / BEAT), b1 = Math.floor((p + cx / PPS) / BEAT);
        for (let b = Math.max(0, b0); b <= Math.min(b1, d.track.len / BEAT); b++) { const x = cx + (b * BEAT - p) * PPS, down = b % 4 === 0; g.fillStyle = down ? '#ff3b30' : '#8b8b8b'; g.fillRect(x - .5, h * i + 2, down ? 2 : 1, down ? 9 : 5); g.fillRect(x - .5, h * (i + 1) - (down ? 11 : 7), down ? 2 : 1, down ? 9 : 5); if (down) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, h * i + 10, 1, h - 20); } }
        d.track.sections.forEach(s => { const x = cx + (s.start * BAR - p) * PPS; if (x > -90 && x < W) { g.fillStyle = '#fff'; g.fillRect(x - 1, h * i, 2, h); g.font = '600 13px Barlow, sans-serif'; g.fillText(window.T(s.name), x + 24, h * (i + 1) - 6); } });
        for (const n in d.cues) { const x = cx + (d.cues[n] - p) * PPS; if (x > -20 && x < W) { g.fillStyle = CUE_COL[n]; g.fillRect(x - 1, h * i, 2, h); g.fillRect(x, h * i, 17, 16); g.fillStyle = '#fff'; g.font = '700 12px Barlow, sans-serif'; g.fillText('ABCDEFGH'[n], x + 5, h * i + 12); } }
        g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(cx - 74, h * i + 4, 66, 22); g.fillStyle = i ? '#6db4ff' : '#ffb066'; g.font = '700 17px Barlow, sans-serif'; g.textAlign = 'right'; g.fillText(barTxt(p), cx - 14, h * i + 20); g.textAlign = 'left';
      });
      g.fillStyle = '#ff3b30'; g.fillRect(cx - 1, 0, 2, Hh); g.fillStyle = '#3a3b3d'; g.fillRect(0, h - .5, W, 1);
    }
    overview(d, i) {
      const box = this.host.querySelectorAll('.ov')[i], cv = box.querySelector('canvas'), W = cv.clientWidth, H = cv.clientHeight, r = devicePixelRatio || 1;
      if (d.ovW !== W || d.ovT !== d.track) {
        d.ovW = W; d.ovT = d.track; cv.width = W * r; cv.height = H * r; const o = d.ovC = document.createElement('canvas'); o.width = W * r; o.height = H * r; const g = o.getContext('2d'); g.scale(r, r); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const wf = d.track.wf;
        for (let x = 0; x < W; x++) { const s = Math.floor(x / W * wf.n), e = Math.max(s + 1, Math.floor((x + 1) / W * wf.n)); let l = 0, m = 0, hh = 0; for (let k = s; k < e; k++) { l += wf.L[k]; m += wf.M[k]; hh += wf.H[k]; } const n = e - s; l = l / n * H * 1.5; m = m / n * H * 1.2; hh = hh / n * H * 1.6; g.fillStyle = '#0a5bea'; g.fillRect(x, H - l, 1, l); g.fillStyle = '#ffa51f'; g.fillRect(x, H - l - m * .7, 1, m * .7); g.fillStyle = '#fff'; g.fillRect(x, H - l - m * .7 - hh * .6, 1, hh * .6); }
        cv.onpointerdown = e => { if (d.playing) { this.msg('Za hraní je posun zamčený, stejně jako v rekordboxu. Nejdřív dej pauzu.'); return; } const b = cv.getBoundingClientRect(); const mv = ev => d.seek(clamp((ev.clientX - b.left) / b.width, 0, 1) * d.track.len); mv(e); const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); this.log({ k: 'seek', d: i }); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); };
        box.querySelector('b').textContent = d.track.title; box.querySelector('.key').textContent = d.track.key;
      }
      const g = cv.getContext('2d'), p = d.pos(), px = p / d.track.len * W; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(d.ovC, 0, 0); g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, px, H);
      for (const n in d.cues) { const x = d.cues[n] / d.track.len * W; g.fillStyle = CUE_COL[n]; g.fillRect(x, 0, 2, H); g.fillRect(x, 0, 12, 12); g.fillStyle = '#fff'; g.font = '700 10px Barlow, sans-serif'; g.fillText('ABCDEFGH'[n], x + 3, 9.5); }
      g.fillStyle = '#ff3b30'; g.fillRect(px - 1, 0, 2, H);
      const tx = (q, t) => { const e = box.querySelector(q); if (e.dataset.t !== t) { e.dataset.t = t; e.textContent = t; } }; tx('.bpm', d.bpm().toFixed(2) + ' BPM'); box.querySelector('.sy').classList.toggle('on', d.sync); box.querySelector('.ma').classList.toggle('on', this.master === i);
      const bar = Math.floor(p / BAR + .005), SC = d.track.sections, s = SC.find(s => bar < s.start + s.bars) || SC.at(-1), left = s.start + s.bars - bar, nx = SC[SC.indexOf(s) + 1]; tx('.cnt', `${s.name}, ${nx ? nx.name.toLowerCase() : 'konec'} za ${left} ${left === 1 ? 'takt' : left < 5 ? 'takty' : 'taktů'}`);
    }
    destroy() { this.dead = true; cancelAnimationFrame(this.raf); clearInterval(this.bg); removeEventListener('keydown', this.keyH); if (this.decks) this.decks.forEach(d => { d.kill(); d.playing = false; }); if (this.out) setTimeout(() => this.out.disconnect(), 60); this.host.innerHTML = ''; this.host.classList.remove('sim'); }
  }
  window.Sim = Sim; window.SimU = { volume, analyse, BEAT, BAR, LEN, bars, barTxt, CUE_COL, load, track, audio };
})();
