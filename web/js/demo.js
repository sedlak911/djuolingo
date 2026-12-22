/* Transition demo with sound: the real mixer from the simulator, the plan turns the knobs. */
(function () {
  'use strict';
  const U = window.SimU, BAR = U.BAR, SO = window.Songs, OFF = -.7, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* end of track A: from the outro, with a shorter outro a few eight-bar blocks earlier */
  const tail = m => { let t = m.outro; while (m.total - t < 32) t -= 8; return t; }, cut = { a: m => m.outro - 8, b: m => m.drop, on: 9, fa: m => m.outro - 8 >= m.drop, fb: m => m.total - m.drop >= 12 };
  /* a, b = bar where the track starts; on = bar of the plan where B is started; fa, fb = does the song fit? v = control curves */
  const D = {
    basy: { a: tail, b: m => m.intro || 0, on: 1, fa: m => tail(m) >= m.drop, fb: m => m.drop - (m.intro || 0) >= 16, v: { fader1: [[25, 1], [33, 0]], fader2: [[1, 0], [16, 1]], low1: [[17, 0], [17, -1]], low2: [[17, -1], [17, 0]] } },
    eq3: { v: { fader1: [[27, 1], [33, 0]], fader2: [[1, 0], [9, 1]], hi1: [[9, 0], [9, OFF]], hi2: [[9, OFF], [9, 0]], low1: [[17, 0], [17, -1]], low2: [[17, -1], [17, 0]], mid1: [[25, 0], [25, OFF]], mid2: [[25, OFF], [25, 0]] } },
    drop: { a: m => m.drop - 16, b: m => m.drop - 16, on: 1, fa: m => m.drop >= 16, fb: m => m.drop >= 16, v: { fader1: [[17, 1], [17, 0]], fader2: [[2, 0], [13, 1]], low2: [[17, -1], [17, 0]] } },
    double: { a: m => m.drop - 16, b: m => m.drop - 16, on: 1, fa: m => m.drop >= 16 && m.total - m.drop >= 28, fb: m => m.drop >= 16 && m.total - m.drop >= 28, v: { trim1: [[1, -.15]], trim2: [[1, -.15]], fader1: [[41, 1], [41, 0]], fader2: [[2, 0], [13, 1]], low1: [[33, 0], [33, -1]], low2: [[33, -1], [33, 0]] } },
    strih: { ...cut, v: { fader1: [[9, 1], [9, 0]] } },
    echo: { ...cut, v: { fader1: [[9, 1], [9, 0]], fx: [[8, 0], [8, 1], [11, 1], [11, 0]] } },
    filtr: { ...cut, v: { cfx1: [[1, 0], [9, 1], [11, 1], [11, 0]], fader1: [[9, 1], [9, 0]] } }
  }; D.eq3 = { ...D.basy, ...D.eq3 };
  const REST = { trim1: 0, trim2: 0, hi1: 0, hi2: 0, mid1: 0, mid2: 0, low1: 0, low2: 0, cfx1: 0, cfx2: 0, fader1: 1, fader2: 1, fx: 0 };
  const at = (p, b) => { let q = p[0]; if (b < q[0]) return q[1]; for (const n of p) { if (n[0] <= b) q = n; else return q[1] + (n[1] - q[1]) * (b - q[0]) / (n[0] - q[0]); } return q[1]; };
  /* where everything should be at bar b */
  const vals = (id, b) => { const o = { ...REST }, v = D[id].v; for (const k in v) o[k] = at(v[k], b); return o; };
  let cur = null;
  class Demo {
    constructor(r, ui) { this.r = r; this.d = D[r.id]; this.ui = ui; this.on = false; }
    async load() {
      const t = [null, null]; this.swap = [];
      for (const i of [0, 1]) { await SO.ready; if (!SO.side(i, this.r.id)) continue; this.ui.text('Připravuju tvůj song…'); const s = await SO.get(i, this.r.id); if (!s) continue; if ((i ? this.d.fb : this.d.fa)(s.m)) t[i] = s; else this.swap.push(s.title); }
      const tr = await U.load(this.ui.text, t.map(q => !q)); t.forEach((q, i) => { if (!q) t[i] = i ? tr.B : tr.A; });
      this.t = t; this.from = [this.d.a(t[0].m), this.d.b(t[1].m)];
    }
    async play(b) {
      if (cur && cur !== this) cur.stop(); cur = this; const run = this.run = {}; const ac = U.audio(); ac.resume(); this.on = true;
      try { if (!this.t) await this.load(); } catch (e) { this.stop(); this.ui.text('Zvuk se nepodařilo zapnout.'); return; }
      if (this.run !== run) return; this.cut(); const x = this.x = window.Sim.mixer(), t = ac.currentTime + .08; this.x.b0 = b; x.t0 = t; const v = vals(this.r.id, b); for (const k in v) this.put(k, v[k]); x.out.gain.setValueAtTime(0, ac.currentTime); x.out.gain.setValueAtTime(0, t); x.out.gain.linearRampToValueAtTime(.75, t + .05);
      x.src = this.t.map((q, i) => { const s = ac.createBufferSource(), on = i ? this.d.on : 1, late = b - on; s.buffer = q.buf; s.connect(x.ch[i].in); s.start(t + Math.max(0, -late) * BAR, Math.max(0, (this.from[i] + Math.max(0, late)) * BAR)); return s; });
      this.tm = setInterval(() => this.tick(), 20); this.tick();
    }
    put(k, v) { const x = this.x; if (x.now[k] === v) return; x.now[k] = v; if (k === 'fx') { x.fx.on = !!v; x.setFx(); } else x.apply(k, v); }
    bar() { return this.x ? this.x.b0 + Math.max(0, U.audio().currentTime - this.x.t0) / BAR : 1; }
    tick() { const b = this.bar(); if (b >= this.r.bars + 1) { this.stop(); return; } const v = vals(this.r.id, b); for (const k in v) this.put(k, v[k]); }
    cut() { clearInterval(this.tm); const x = this.x; if (!x) return; this.x = null; const n = U.audio().currentTime; x.out.gain.cancelScheduledValues(n); x.out.gain.setTargetAtTime(0, n, .02); setTimeout(() => { x.src.forEach(s => { try { s.stop(); } catch (e) {} }); x.out.disconnect(); }, 160); }
    stop() { if (!this.on) return; this.on = false; this.run = null; this.cut(); if (cur === this) cur = null; this.ui.end(); }
  }
  Demo.vals = vals; Demo.RECIPES = D; window.DEMO = Demo;
})();
