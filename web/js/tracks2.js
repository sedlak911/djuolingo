/* Six more practice tracks (G to L). Instruments come from synth.js, it adds its own drums, basses and a voice. */
(function more(root) {
  'use strict';
  const S = typeof module !== 'undefined' && module.exports ? require('./synth.js') : root.Synth;
  const { SR, BPM, BEAT, BAR, BARS, SECTIONS } = S, STEP = BEAT / 4, TAU = Math.PI * 2;

  const { hz, rng, st, N8, SW, at8, bq, noise, kick, snare, hat, crash, put, reverb, echo, tone, padLoop, keysLoop, leadLoop, bassLoop, DR } = S.kit;

  /* same data shape as in synth.js; in addition drum is a name from KIT and vox = [step, length, note, vowel from, vowel to] */
  const NEW = {
    G: { title: 'Coil', style: 'jump up', key: '6A', seed: 83, keys: 'stab', pad: 800, lead: 'none', bassType: 'bounce', drum: 'bounce',
      chords: [[31, [55, 58, 62, 65]], [31, [55, 58, 62, 67]], [27, [55, 58, 62, 63]], [29, [57, 60, 63, 65]]],
      comp: [[14, 2], [30, 2]], bass: [[2, 2, 0], [6, 2, 0], [8, 2, 12], [13, 3, 0], [18, 2, 0], [22, 2, 0], [24, 2, 10], [27, 2, 7], [30, 2, 0]],
      tune: [[28, 2, 79], [92, 2, 77], [124, 2, 74]] },
    H: { title: 'Turbine', style: 'neurofunk', key: '4A', seed: 97, keys: 'dub', pad: 550, lead: 'none', bassType: 'neuro', drum: 'neuro',
      chords: [[29, [56, 60, 63, 65]], [29, [56, 60, 62, 65]], [37, [56, 60, 61, 65]], [39, [55, 58, 61, 63]]],
      comp: [[20, 2]], bass: [[0, 6, 0], [6, 3, 0], [11, 3, 12], [14, 5, 0], [20, 4, 0], [24, 2, 3], [27, 5, 0]],
      tune: [[62, 2, 68], [126, 2, 67]] },
    I: { title: 'Vines', style: 'jungle', key: '7A', seed: 109, keys: 'dub', pad: 850, lead: 'bell', bassType: 'jungle', drum: 'jungle',
      chords: [[38, [57, 60, 62, 65]], [34, [57, 58, 62, 65]], [38, [57, 60, 64, 65]], [36, [55, 60, 62, 64]]],
      comp: [[3, 2], [10, 2], [22, 3]], bass: [[0, 10, 0], [11, 5, 0], [16, 8, 0], [26, 6, 7]],
      tune: [[8, 3, 69], [11, 3, 67], [14, 8, 62], [72, 3, 65], [75, 3, 67], [78, 10, 69]] },
    J: { title: 'Haze', style: 'minimal deep', key: '3A', seed: 127, keys: 'dub', pad: 700, lead: 'pluck', bassType: 'haze', drum: 'haze',
      chords: [[34, [56, 61, 65, 68]], [34, [56, 61, 65, 68]], [30, [58, 61, 65, 66]], [32, [56, 60, 63, 68]]],
      comp: [[6, 2], [19, 2]], bass: [[0, 7, 0], [10, 4, 0], [16, 12, 0], [29, 3, 7]],
      tune: [[6, 1, 65], [38, 1, 65], [45, 1, 68], [70, 1, 65], [102, 1, 61], [109, 1, 63]] },
    K: { title: 'Afterglow', style: 'vokální liquid', key: '5B', seed: 139, keys: 'ep', pad: 1100, lead: 'vox', bassType: 'round', drum: 'afterglow',
      chords: [[27, [55, 58, 62, 65]], [36, [55, 58, 60, 63]], [32, [55, 56, 60, 63]], [34, [53, 58, 62, 65]]],
      comp: [[0, 6], [7, 4], [16, 6], [23, 3], [27, 4]], bass: [[0, 6, 0], [10, 4, 0], [16, 6, 0], [23, 3, 12], [26, 5, 0]],
      voices: [[0, 1]], vg: .16, vox: [[4, 6, 70, 'u', 'a'], [12, 4, 74, 'a', 'a'], [18, 11, 72, 'a', 'o'], [36, 4, 67, 'o', 'o'], [42, 4, 70, 'o', 'a'], [48, 13, 75, 'a', 'e'], [68, 6, 72, 'e', 'a'], [76, 4, 75, 'a', 'a'], [82, 4, 77, 'a', 'o'], [88, 7, 72, 'o', 'u'], [100, 8, 70, 'a', 'o'], [110, 4, 65, 'o', 'o'], [116, 11, 67, 'o', 'u']] },
    L: { title: 'Horizon', style: 'halftime hymna', key: '5A', seed: 151, keys: 'brass', pad: 950, lead: 'vox', bassType: 'anthem', drum: 'half',
      chords: [[36, [55, 60, 63, 67]], [32, [56, 60, 63, 68]], [27, [55, 58, 63, 67]], [34, [53, 58, 62, 65]]],
      comp: [[0, 10], [12, 3], [16, 12]], bass: [[0, 7, 0], [10, 5, 0], [16, 7, 0], [24, 3, 12], [28, 4, 0]],
      voices: [[0, 1], [-12, .7], [.12, .7], [-.1, .7]], vg: .12, vox: [[0, 10, 67, 'o', 'o'], [12, 3, 70, 'o', 'o'], [16, 13, 72, 'o', 'a'], [32, 10, 68, 'o', 'o'], [44, 3, 67, 'o', 'o'], [48, 13, 63, 'o', 'u'], [64, 10, 70, 'o', 'o'], [76, 3, 72, 'o', 'o'], [80, 13, 75, 'a', 'o'], [96, 8, 74, 'o', 'a'], [106, 6, 72, 'a', 'o'], [114, 13, 70, 'o', 'u']] }
  };
  for (const id in NEW) NEW[id].id = id;

  /* ---- drums: bars = bar by bar around [kicks, snares, ghosts [step, volume, higher snare?]] ---- */
  const KIT = {
    bounce: { snare: { f: 200, lo: 1000, hi: 6500, n: .55, d: 19, room: .1 }, hats: .08, shake: .022, open: .07, bars: [[[0, 10], [4, 12], []], [[0, 10], [4, 12], [[15, .1]]]] },
    neuro: { snare: { f: 228, lo: 1500, hi: 6800, n: .5, d: 24, room: .09 }, hats: .085, shake: .045, open: .07, bars: [[[0, 10], [4, 12], [[7, .08]]], [[0, 10, 11], [4, 12], [[9, .1], [15, .07]]]] },
    jungle: { snare: { f: 215, lo: 1200, hi: 6800, n: .5, d: 22, room: .16 }, hats: .075, shake: .03, open: .08, bars: [
      [[0, 2, 10, 11], [4, 12], [[7, .22, 1], [9, .2, 1], [15, .16, 1]]], [[0, 2, 11], [4, 12], [[7, .2, 1], [9, .25, 1], [14, .12]]],
      [[0, 2, 10], [4, 14], [[7, .22, 1], [9, .18, 1], [12, .2]]], [[0, 3, 10], [4, 12], [[1, .14, 1], [7, .25, 1], [11, .3, 1], [13, .2, 1], [15, .28, 1]]]] },
    haze: { snare: { f: 310, lo: 1500, hi: 5200, n: .28, d: 38, room: .22 }, hats: .06, shake: .028, open: .05, sparse: true, bars: [[[0, 10], [4, 12], []], [[0, 10], [4, 12], [[15, .07]]], [[0, 10], [4, 12], []], [[0, 7, 10], [4, 12], [[14, .06]]]] },
    afterglow: { snare: { f: 200, lo: 1300, hi: 6800, n: .48, d: 20, room: .2 }, hats: .095, shake: .05, open: .08, bars: [[[0, 10], [4, 12], [[7, .1], [9, .08], [15, .08]]], [[0, 10], [4, 12], [[7, .1], [14, .09]]]] },
    half: { snare: { f: 172, lo: 900, hi: 6200, n: .55, d: 13, room: .32 }, hats: .09, shake: .03, open: .07, bars: [[[0, 11], [8], [[14, .08]]], [[0, 7, 11], [8], [[15, .1]]]] }
  };

  /* ---- new basses; the sub is always a clean sine in the centre ---- */
  function newBass(t, v2) {
    const o = new Float32Array(N8), mid = new Float32Array(N8), T = t.bassType;
    t.chords.forEach(([root], c) => t.bass.forEach(([s, l, d], k) => {
      let m = root + (v2 && k === t.bass.length - 2 ? (d === 7 ? 12 : 7) : d); while (m > 46) m -= 12; const f = hz(m), at = at8(c * 32 + s), n = Math.round(l * STEP * .93);
      let p = 0, ps = 0, a = 0, q = 0, e = 0, lo = 0, bp = 0, z1 = 0, z2 = 0;
      for (let i = 0; i < n; i++) {
        const x = i / SR, E = Math.min(1, i / (T === 'haze' ? 900 : 320), (n - i) / 900), j = (at + i) % N8, beat = (at + i) / BEAT;
        const bend = T === 'bounce' ? 1 + .45 * Math.exp(-x * 45) : T === 'jungle' ? 1 - .2 * Math.exp(-x * 30) : 1; ps += f * bend / SR; p += f / SR;
        const dec = T === 'jungle' ? .45 + .55 * Math.exp(-x * 2.2) : T === 'haze' ? .7 : 1; o[j] += (Math.sin(TAU * ps) + (T === 'haze' ? .14 : T === 'jungle' ? .22 : .14) * Math.sin(2 * TAU * ps)) * E * dec;
        if (T === 'bounce') { // "donk": FM at the octave, the index falls fast
          const I = .5 + 2.4 * Math.exp(-x * 11) + (k % 3 === 2 ? 1.1 * (.5 - .5 * Math.cos(TAU * beat * 2)) : 0), v = Math.sin(TAU * 2 * ps + I * Math.sin(TAU * 2 * ps) + .5 * I * Math.sin(TAU * 4 * ps)); z1 += (v - z1) * .17; z2 += (z1 - z2) * .17; mid[j] += z2 * E * (.6 + .4 * Math.exp(-x * 7));
        } else if (T === 'neuro') { // three saws through a moving band-pass, then soft distortion
          a = (a + f * 2.02 / SR) % 1; q = (q + f * 1.985 / SR) % 1; e = (e + f * 3.004 / SR) % 1; const rate = [1, 2, 1.5, 3, 1, 4, 2][k % 7], lfo = .5 - .5 * Math.cos(TAU * beat * rate * (c === 3 ? 1.5 : 1)), cut = 210 + 950 * lfo * lfo, F = 2 * Math.sin(Math.PI * cut / SR), saw = a + q + e * .6 - 1.3;
          lo += F * bp; const hi = saw - lo - .34 * bp; bp += F * hi; const v = Math.tanh((bp * 1.3 + lo * .5) * 1.7); z1 += (v - z1) * .2; z2 += (z1 - z2) * .2; mid[j] += z2 * E;
        } else if (T === 'anthem') { // wide reese, the filter opens slowly
          a = (a + f * 2.009 / SR) % 1; q = (q + f * 1.991 / SR) % 1; e = (e + f * 1.002 / SR) % 1; const kf = TAU * (230 + 520 * Math.min(1, x * 2.2)) / SR, saw = a + q + e - 1.5; lo += (saw - lo) * kf; z1 += (lo - z1) * kf; z2 += (z1 - z2) * kf; mid[j] += Math.tanh(z2 * 1.8) * E;
        }
      }
    }));
    if (T === 'bounce' || T === 'neuro' || T === 'anthem') { bq(mid, 'hp', 110); bq(mid, 'lp', 2600); const g = { bounce: .62, neuro: .8, anthem: .7 }[T]; for (let i = 0; i < N8; i++) o[i] += mid[i] * g; }
    return [o, o];
  }

  /* ---- singing voice: a sum of harmonics whose strength follows the formants of vowels ---- */
  const VOW = { a: [760, 1150, 2700], o: [470, 820, 2650], u: [360, 720, 2450], e: [520, 1650, 2550] };
  function sing(b, at, len, m, from, va, vb, g, pan, r, detune) {
    const n = Math.round(len + SR * .18), o = new Float32Array(n), f1 = hz(m + detune), f0 = from == null ? f1 * .97 : hz(from + detune), H = 40, amp = new Float32Array(H), next = new Float32Array(H), BL = 128; let ph = r() * .5 + .5, K = 0, nz = 0, nz2 = 0;
    const shape = i => { const x = Math.min(1, i / Math.max(1, len)), w = Math.min(1, Math.max(0, (x - .15) / .6)), F = VOW[va].map((v, j) => v + (VOW[vb][j] - v) * w); next.fill(0); K = Math.min(H, Math.floor(4200 / f1)); let sum = 0; for (let k = 1; k <= K; k++) { let a = .04; F.forEach((c, j) => { const d = (k * f1 - c) / [85, 110, 170][j]; a += [1, .55, .14][j] / (1 + d * d); }); next[k - 1] = a / Math.pow(k, .9); sum += next[k - 1] * next[k - 1]; } const norm = 1 / Math.sqrt(sum); for (let k = 0; k < K; k++) next[k] *= norm; };
    shape(0); amp.set(next);
    for (let s = 0; s < n; s += BL) {
      shape(s + BL); const end = Math.min(n, s + BL);
      for (let i = s; i < end; i++) {
        const t = i / SR, u = (i - s) / BL, vib = 1 + .011 * Math.min(1, Math.max(0, t - .18) * 4) * Math.sin(TAU * 5.4 * t + detune * 9), f = (f1 + (f0 - f1) * Math.exp(-t * 38)) * vib; ph += f / SR; if (ph >= 1) ph -= 1;
        const x = TAU * ph, c = 2 * Math.cos(x); let s1 = Math.sin(x), s0 = 0, v = 0; for (let k = 0; k < K; k++) { v += s1 * (amp[k] + (next[k] - amp[k]) * u); const s2 = c * s1 - s0; s0 = s1; s1 = s2; }
        const w = r(); nz += (w - nz) * .25; nz2 += (nz - nz2) * .05; const env = Math.min(1, i / 1800) * (i < len ? 1 - .15 * i / len : .85 * Math.exp(-(i - len) / SR * 26));
        o[i] = (v * .8 + (nz - nz2) * .12) * env;
      }
      amp.set(next);
    }
    put(b, o, at, g, pan, true);
  }
  function voxLoop(t) {
    const b = st(N8), r = rng(t.seed + 5); let prev = null;
    t.vox.forEach(([s, l, m, va, vb]) => { t.voices.forEach(([off, v], i) => { const oct = Math.round(off / 12) * 12, det = off - oct; sing(b, at8(s) + i * 260, l * STEP * .95, m + oct, prev == null ? null : prev + oct, va, vb, t.vg * v, t.voices.length > 2 && i > 1 ? (i % 2 ? .55 : -.55) : 0, r, det); }); prev = m; });
    b.forEach(x => { bq(x, 'hp', 220); bq(x, 'lp', 5200); }); echo(b, 6, .38, .3); return reverb(b, .55);
  }

  /* soft "brass" for the anthem: three saws and a filter that opens a little at the attack */
  function brassLoop(t) {
    const b = st(N8); t.chords.forEach(([, ns], c) => t.comp.forEach(([s, l]) => ns.forEach((m, j) => { const hold = Math.round(l * STEP * .92), n = hold + SR * .25 | 0, o = new Float32Array(n), f = hz(m); let a = .1 * j, q = .37, e = .71, l1 = 0, l2 = 0; for (let i = 0; i < n; i++) { a = (a + f / SR) % 1; q = (q + f * 1.006 / SR) % 1; e = (e + f * .994 / SR) % 1; const k = TAU * (320 + 950 * Math.min(1, i / (SR * .09)) * Math.exp(-i / SR * 1.6)) / SR; l1 += (a + q + e - 1.5 - l1) * k; l2 += (l1 - l2) * k; o[i] = l2 * Math.min(1, i / 700) * (i < hold ? 1 : Math.exp(-(i - hold) / SR * 18)); } put(b, o, at8(c * 32 + s), .11, (j / 3 - .5) * .9, true); })));
    b.forEach(x => bq(x, 'hp', 190)); return reverb(b, .45);
  }

  /* ---- the whole track; built like render in synth.js, with different drums, bass and voice ---- */
  function renderNew(id) {
    const t = NEW[id], r = rng(t.seed), D = KIT[t.drum], N = Math.ceil(BARS * BAR) + SR, out = st(N), K = kick(t.drum === 'bounce' || t.drum === 'neuro'), Sn = snare(r, D.snare), G = bq(snare(r, { ...D.snare, room: 0 })[0], 'lp', 3500), G2 = bq(snare(r, { ...D.snare, f: D.snare.f * 1.35, d: 30, room: 0 })[0], 'lp', 4800), H = hat(r, 70, 6200), O = hat(r, 17, 5800), X = hat(r, 95, 4300), CR = crash(r);
    const pad = padLoop(t), keys = t.keys === 'brass' ? brassLoop(t) : keysLoop(t), lead = t.lead === 'vox' ? voxLoop(t) : leadLoop(t), mk = ['round', 'sub', 'warm', 'reese'].includes(t.bassType) ? bassLoop : newBass, b1 = mk(t), b2 = mk(t, true);
    const ducks = D.bars.map(([ks, ss]) => { const d = new Float32Array(Math.ceil(BAR) + 2).fill(1); [...ks.map(s => [s, .5]), ...ss.map(s => [s, .25])].forEach(([s, dep]) => { const a = Math.round(s * STEP); for (let i = a; i < d.length; i++) d[i] = Math.min(d[i], 1 - dep * Math.exp(-(i - a) / SR * 11) * Math.min(1, (i - a) / 60 + .3)); }); return d; });
    const lz = [0, 0, 0, 0];
    for (const sec of SECTIONS) for (let b = 0; b < sec.bars; b++) {
      const bar = sec.start + b, at = bar * BAR, k = sec.id, late = b >= sec.bars / 2, ph = b % 16, last = b === sec.bars - 1, two = sec.name.endsWith('2'), hit = (x, s, g, p) => put(out, x, at + s * STEP + (s % 2 ? Math.round(STEP * .07) : 0), g, p);
      const pat = bar % D.bars.length, [ks, ss, gh] = D.bars[pat], duck = ducks[pat];
      if (k === 'drop' || k === 'intro' || k === 'outro') {
        const g = k === 'drop' ? .74 : .62; ks.forEach(s => hit(K, s, g)); if (k === 'drop' && b % 8 === 7) hit(K, 13, g * .6);
        if (k === 'drop' || (k === 'intro') === late) { ss.forEach(s => hit(Sn, s, g * .72)); if (k === 'drop') gh.forEach(([s, v, hi]) => hit(hi ? G2 : G, s, v)); }
        const hg = D.hats * 2.3 * (k === 'drop' ? 1 : .8); for (let s = D.sparse ? 2 : 0; s < 16; s += D.sparse ? 4 : 2) hit(H, s, hg * (s % 4 && !D.sparse ? 1 : .55) * (1 + r() * .12), s % 8 < 4 ? .2 : -.2); for (let s = 1; s < 16; s += 2) hit(X, s, D.shake * 2.2 * (1 + r() * .2), -.35);
        if (k === 'drop' ? b % 32 >= 16 : k === 'intro' ? late : !late) for (const s of [2, 6, 10, 14]) hit(O, s, D.open, .15);
        if (ph === 15) [10, 12, 13, 14, 15].forEach((s, i) => s === 12 || hit(G, s, .12 + i * .04, i % 2 ? .3 : -.3));
      }
      if (k === 'build') { if (late) for (let s = 0; s < 16; s += b < 14 ? 4 : 2) if (!last || s < 8) hit(G, s, .05 + .2 * (b - 8) / 8); if (b < 12) for (let s = 2; s < 16; s += 4) hit(H, s, D.hats * 1.2, .2); }
      if (ph === 0 && bar > 0) put(out, CR, at, k === 'drop' ? .28 : .15);
      if (k === 'drop' && b === 0) { const n = SR * 1.4 | 0, bm = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { p += (34 + 30 * Math.exp(-i / SR * 5)) / SR; bm[i] = Math.sin(TAU * p) * Math.exp(-i / SR * 3.2); } put(out, bm, at, .26); }
      const V = { intro: late ? [.45, .35, 0, 0] : [.25, 0, 0, 0], build: [.8, .75, late || two ? .7 : 0, 0], drop: [.4, .8, t.lead === 'vox' ? .8 : late || two ? .85 : 0, .34], break: [.95, .7, .8, 0], outro: late ? [0, 0, 0, 0] : [.35 * (1 - b / sec.bars * 2), .3 * (1 - b / sec.bars * 2), 0, 0] }[k], cut = { intro: [500, 1300], build: [900, 9000], drop: [16000, 16000], break: [3500, 5000], outro: [1400, 500] }[k], bs = two ? b2 : b1;
      const o = Math.round(at), n = Math.round((bar + 1) * BAR) - o, lp = Math.round((bar % 8) * BAR), hasD = k === 'drop', gap = k === 'build' && last;
      for (let i = 0; i < n; i++) {
        const j = (lp + i) % N8, dk = hasD ? duck[i] : 1, f = i / n, c = Math.min(1, TAU * (cut[0] * Math.pow(cut[1] / cut[0], (b + f) / sec.bars)) / SR), fade = gap ? 1 - .75 * f : 1; for (let q = 0; q < 2; q++) { const m = (pad[q][j] * V[0] + keys[q][j] * V[1] + lead[q][j] * V[2]) * dk * fade; lz[q] += (m - lz[q]) * c; lz[q + 2] += (lz[q] - lz[q + 2]) * c; out[q][o + i] += (hasD ? m * 1.7 : lz[q + 2] * 2.1) + bs[q][j] * V[3] * dk; }
      }
      if (k === 'build' && late) { let z = [0, 0, 0, 0]; for (let i = 0; i < n; i++) { const c = (b - 8 + i / n) / 8, kf = .02 + .3 * c * c; for (let q = 0; q < 2; q++) { const w = r(); z[q] += (w - z[q]) * kf; z[q + 2] += (z[q] - z[q + 2]) * .03; out[q][o + i] += (z[q] - z[q + 2]) * .1 * c * c * (last ? 1 - i / n * .5 : 1); } } }
    }
    out.forEach(x => { bq(x, 'hp', 28); bq(x, 'pk', 3600, .8, -1); bq(x, 'lp', 14500); }); let e = 0; const a = Math.round(33 * BAR), z = Math.round(60 * BAR); for (let i = a; i < z; i += 7) e += out[0][i] ** 2 + out[1][i] ** 2; const g = .2 / Math.sqrt(e / ((z - a) / 7) / 2); out.forEach(x => { for (let i = 0; i < N; i++) x[i] = Math.tanh(x[i] * g * 1.1) * .92; }); return out;
  }

  /* plugging into the engine: new tracks into TRACKS and a render that knows them */
  S.src.push(more); const old = S.render; Object.assign(S.TRACKS, NEW); S.render = id => NEW[id] ? renderNew(id) : old(id);
  if (typeof module !== 'undefined' && module.exports) module.exports = S;
})(this);
