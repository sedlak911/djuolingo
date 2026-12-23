/* Analysis of an own song: BPM, the first beat, structure and the waveform. Pure computation, it runs in a worker and in Node.
   It follows web/js/songs.js, but takes any music with a steady beat, not just drum and bass. */
(function analyser(root) {
  'use strict';
  /* exactly one octave, so every song has one answer: 87 BPM comes out as 174 */
  const LO = 92, HI = 184, HOP = 128, WPS = 150;

  function envelopes(x, sr) {
    const n = Math.floor(x.length / HOP), low = new Float32Array(n), mid = new Float32Array(n), snr = new Float32Array(n), all = new Float32Array(n), k = f => 1 - Math.exp(-2 * Math.PI * f / sr), kl = k(140), km = k(1800), kh = k(180), k1 = k(7000), k2 = k(2200); let a = 0, a2 = 0, b = 0, c = 0, d = 0, g = 0;
    for (let i = 0; i < n; i++) { let l = 0, m = 0, q = 0, t = 0; for (let j = i * HOP, e = j + HOP; j < e; j++) { const v = x[j]; a += (v - a) * kl; a2 += (a - a2) * kl; b += (v - b) * km; c += (b - c) * kh; d += (v - d) * k1; g += (d - g) * k2; const mv = b - c, sv = d - g; l += a2 * a2; m += mv * mv; q += sv * sv; t += v * v; } low[i] = Math.sqrt(l / HOP); mid[i] = Math.sqrt(m / HOP); snr[i] = Math.sqrt(q / HOP); all[i] = Math.sqrt(t / HOP); }
    return { low, mid, snr, all, n, fps: sr / HOP };
  }
  /* rises of loudness, scaled so that quiet and loud songs behave the same */
  function flux(e) { const o = new Float32Array(e.length); let s = 0; for (let i = 3; i < e.length; i++) s += o[i] = Math.max(0, e[i] - Math.max(e[i - 1], e[i - 2], e[i - 3]) * .98 - .002); s = s / e.length || 1; for (let i = 0; i < o.length; i++) o[i] /= s; return o; }
  function fold(f, T, bins, from = 0, to = f.length) { const h = new Float64Array(bins); for (let i = from; i < to; i++) if (f[i]) { const p = i / T; h[Math.floor((p - Math.floor(p)) * bins)] += f[i]; } return h; }
  const peak = h => { let bi = 0, bv = 0; const n = h.length; for (let i = 0; i < n; i++) { const v = h[(i + n - 1) % n] * .5 + h[i] + h[(i + 1) % n] * .5; if (v > bv) { bv = v; bi = i; } } return [bv, bi]; };

  /* near: the user tapped this tempo, search only around it */
  function tempo(f, fps, near) {
    const per = b => 60 / b * fps, bins = b => Math.round(6000 / b), W = Math.round(fps * 24), lo = near ? near * .96 : LO, hi = near ? near * 1.04 : HI, L = [];
    /* in pieces of 24 s, because a small error of BPM adds up over a whole song */
    const pieces = fn => { let s = 0; for (let i = 0; i + W / 2 < f.length; i += W) s += fn(i, Math.min(f.length, i + W)); return s; };
    for (let b = lo; b < hi; b += .2) { const T = per(b), n = bins(b); L.push([pieces((i, e) => { const h = fold(f, T, n, i, e); let t = 0; for (const v of h) t += v; return peak(h)[0] - 2 * t / n; }), b]); }
    const tops = L.filter(([v], i) => v > 0 && v >= (L[i - 1] || [0])[0] && v >= (L[i + 1] || [0])[0]).sort((a, b) => b[0] - a[0]).slice(0, near ? 3 : 10); if (!tops.length) return near || 174;
    const sc = (b, n) => peak(fold(f, per(b), n))[0], fine = c => { let top = [0, c]; for (const [w, st, n] of [[.24, .02, 40], [.04, .004, 80]]) { const m = top[1]; top = [0, m]; for (let b = m - w; b <= m + w; b += st) { const s = sc(b, n); if (s > top[0]) top = [s, b]; } } return top; };
    /* at the right tempo four beats make the same bar again and again, at 3/4 or 5/4 of it they don't */
    const bar = b => pieces((i, e) => { const n = bins(b) * 4, h = fold(f, per(b) * 4, n, i, e); let t = 0, q = 0; for (let k = 0; k < n; k++) { const v = h[k] + (h[(k + 1) % n] + h[(k + n - 1) % n]) * .5; t += v; q += v * v; } return t ? q / t / t * n : 0; });
    let best = null; for (const [v, b] of tops) { if (v < tops[0][0] * .4) continue; const F = fine(b), s = bar(F[1]) * Math.sqrt(v); if (!best || s > best.s) best = { s, b: F[1], v: F[0] }; } const c = best.b;
    for (const r of [Math.round(c), Math.round(c * 2) / 2]) if (Math.abs(r - c) < .06 && sc(r, 80) > best.v * .9) return r; return Math.round(c * 1000) / 1000;
  }

  /* first beat of the bar: kick on 1, snare on 2 and 4 (or just on 3), and new parts of a song start on 1 */
  function grid(E, fl, fm, bpm, one) {
    const T = 60 / bpm * E.fps, B = 64, W = B * 4, sm = h => h.map((v, i) => { let s = 0; for (let k = -2; k <= 2; k++) s += h[(i + k + W) % W]; return s; }), low = sm(fold(fl, T * 4, W)), mid = sm(fold(flux(E.snr), T * 4, W)), raw = fold(fl.map((v, i) => v + fm[i] * .8), T, B), ml = low.reduce((a, b) => Math.max(a, b), 0) || 1, mm = mid.reduce((a, b) => Math.max(a, b), 0) || 1;
    const beat = raw.map((v, i) => raw[(i + B - 1) % B] * .5 + v + raw[(i + 1) % B] * .5), mb = Math.max(...beat) || 1, L = (p, k) => low[(p + k * B) % W] / ml, M = (p, k) => mid[(p + k * B) % W] / mm; let best = null;
    for (let ph = 0; ph < B; ph++) {
      const v0 = beat[ph]; if (v0 < mb * .4 || v0 < beat[(ph + 1) % B] || v0 < beat[(ph + B - 1) % B]) continue;
      const off = (ph + .5) / B * T, N = Math.floor((E.n - off) / T), en = new Float64Array(N + 1); for (let b = 0; b < N; b++) { let s = 0; const a = Math.floor(off + b * T), e = Math.floor(a + T); for (let i = a; i < e; i++) s += E.low[i] * 2 + E.all[i]; en[b + 1] = en[b] + s; }
      const nov = [0, 0, 0, 0], all = [], got = []; for (let b = 8; b + 8 <= N; b++) all.push([Math.abs(en[b + 8] - 2 * en[b] + en[b - 8]), b]); all.sort((a, b) => b[0] - a[0]); for (const [v, b] of all) { if (got.length === 8) break; if (got.some(g => Math.abs(g - b) < 8)) continue; got.push(b); nov[b % 4] += v; } const mn = Math.max(...nov) || 1;
      for (let k = 0; k < 4; k++) { const p = ph + k * B, back = M(p, 1) + M(p, 3) - M(p, 0) - M(p, 2), half = 1.6 * M(p, 2) - M(p, 0) - M(p, 1) - M(p, 3), v = v0 / mb * 1.2 + L(p, 0) * 1.3 + Math.max(back, half) + nov[k] / mn * .8; if (!best || v > best.v) best = { v, off, r: k }; }
    }
    const { off } = best || { off: 0 }; let r = best ? best.r : 0; if (one != null) r = ((Math.round((one * E.fps - off) / T) % 4) + 4) % 4;
    const bar = 240 / bpm; let t0 = (off + r * T) / E.fps; const mx = E.all.reduce((q, v) => Math.max(q, v), 0); let s0 = 0; while (s0 < E.n && E.all[s0] < mx * .02) s0++; const snd = s0 / E.fps; while (t0 - bar > snd - .06 && t0 - bar >= -.01) t0 -= bar; while (t0 < snd - .06) t0 += bar; return Math.max(0, t0);
  }

  /* bars where things happen: the first drop, the second one, the outro */
  function structure(E, bpm, t0) {
    const bar = 240 / bpm * E.fps, total = Math.max(1, Math.floor((E.n - t0 * E.fps) / bar + .1)), lo = []; for (let b = 0; b < total; b++) { let s = 0; const a = Math.floor(t0 * E.fps + b * bar), e = Math.min(E.n, Math.floor(a + bar)); for (let i = a; i < e; i++) s += E.low[i] + E.all[i] * .3; lo.push(s / Math.max(1, e - a)); }
    const av = (a, b) => { let s = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(total, b); i++) { s += lo[i]; n++; } return n ? s / n : 0; }, up = b => (av(b, b + 8) - av(b - 8, b)) * (b % 16 === 0 ? 1.12 : b % 8 === 0 ? 1.06 : b % 4 === 0 ? 1 : .8); let mx = 0; for (let b = 8; b < total - 8; b++) mx = Math.max(mx, up(b)); const drops = [];
    for (let b = 8; b < total - 8; b++) { const u = up(b); if (u > mx * .55 && u >= Math.max(up(b - 1), up(b + 1), up(b - 2), up(b + 2), up(b - 3), up(b + 3)) && (!drops.length || b - drops[drops.length - 1] >= 24)) drops.push(b); }
    const drop = drops[0] ?? Math.min(32, Math.max(0, total - 33)), last = drops.length ? drops[drops.length - 1] : drop, drop2 = drops.length > 1 ? last : null; let outro = null, dv = 0; for (let b = last + 12; b <= total - 4; b++) { const v = -up(b); if (v > dv * 1.05) { dv = v; outro = b; } } if (outro == null || dv < mx * .25) outro = Math.max(last + 8, total - 32); outro = Math.max(0, Math.min(outro, total - 1)); let intro = 0; const full = av(drop, drop + 8); for (let b = 0; b <= drop - 16; b += 4) if (av(b, b + 4) > full * .14) { intro = b; break; } return { total, intro, drop, drop2, outro };
  }

  /* three bands, WPS values per second, 0 to 255 */
  function wave(x, sr) {
    const st = sr / WPS, n = Math.floor(x.length / st), L = new Float32Array(n), M = new Float32Array(n), H = new Float32Array(n), mx = [1e-6, 1e-6, 1e-6]; let a = 0, b = 0, c = 0;
    for (let i = 0; i < n; i++) { let l = 0, m = 0, h = 0; for (let k = Math.floor(i * st), e = Math.floor((i + 1) * st); k < e; k++) { const v = x[k]; a += (v - a) * .022; b += (a - b) * .03; c += (v - c) * .3; l = Math.max(l, Math.abs(a)); m = Math.max(m, Math.abs(c - a)); h = Math.max(h, Math.abs(v - c)); } L[i] = l; M[i] = m; H[i] = h; mx[0] = Math.max(mx[0], l); mx[1] = Math.max(mx[1], m); mx[2] = Math.max(mx[2], h); }
    const q = (A, k) => Uint8Array.from(A, v => Math.min(255, v / k * 255)), top = Math.max(mx[0], mx[1] * .8); return { L: q(L, top), M: q(M, top * 1.25), H: q(H, Math.max(mx[2], top * .6)), n };
  }
  /* loudness of the drop, so that every song plays about the same */
  function level(x, sr, at) { const a = Math.min(Math.floor(at * sr), Math.max(0, x.length - sr * 15)), e = Math.min(x.length, a + sr * 15); let p = 0, n = 0; for (let i = a; i < e; i += 3) { p += x[i] * x[i]; n++; } return Math.max(.3, Math.min(3, .2 / Math.sqrt(p / Math.max(1, n) + 1e-9))); }

  function analyse(x, sr, opt = {}) {
    const E = envelopes(x, sr), fl = flux(E.low), fm = flux(E.mid), bpm = opt.bpm || tempo(fl.map((v, i) => v + fm[i] * .8), E.fps, opt.near), t0 = opt.t0 ?? grid(E, fl, fm, bpm, opt.one), m = structure(E, bpm, t0);
    return { bpm, t0, m, gain: level(x, sr, t0 + m.drop * 240 / bpm), wf: opt.quick ? null : wave(x, sr) };
  }
  const api = { analyse, wave, WPS, src: analyser }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Analyser = api;
})(this);
