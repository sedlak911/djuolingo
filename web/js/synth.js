/* Practice DnB tracks composed in code. Plain JS, no samples, nobody else's music.
   The same code runs in the browser (simulator) and in Node (MP3 export). */
(function synth(root) {
  'use strict';
  const SR = 44100, BPM = 174, BEAT = SR * 60 / BPM, BAR = BEAT * 4, STEP = BEAT / 4, TAU = Math.PI * 2;

  // All tracks share one structure (in bars), so the missions fit them
  const SECTIONS = [
    { id: 'intro', name: 'Intro', bars: 16 }, { id: 'build', name: 'Build-up', bars: 16 }, { id: 'drop', name: 'Drop 1', bars: 32 }, { id: 'break', name: 'Breakdown', bars: 16 },
    { id: 'build', name: 'Build-up 2', bars: 16 }, { id: 'drop', name: 'Drop 2', bars: 32 }, { id: 'outro', name: 'Outro', bars: 32 }
  ];
  let acc = 0; SECTIONS.forEach(s => { s.start = acc; acc += s.bars; }); const BARS = acc;

  /* chords: [bass, notes] every two bars. bass and lead: [step 0–127 in eight bars or 0–31 in two, length, note]
     bass is an offset from the chord's bass note, lead is a MIDI note. */
  const TRACKS = {
    A: { title: 'Midnight', style: 'liquid', key: '4A', seed: 7, keys: 'ep', pad: 900, lead: 'bell', bassType: 'sub', drum: 'liquid',
      chords: [[29, [56, 60, 63, 67]], [37, [56, 60, 61, 65]], [32, [55, 60, 63, 67]], [27, [55, 58, 61, 65]]],
      comp: [[0, 5], [6, 3], [12, 6], [22, 4], [28, 3]], bass: [[0, 5, 0], [6, 3, 0], [10, 5, 0], [16, 5, 0], [22, 3, 7], [26, 5, 0]],
      tune: [[0, 3, 72], [3, 3, 75], [6, 6, 72], [14, 3, 70], [18, 8, 68], [32, 3, 72], [35, 3, 70], [38, 6, 68], [46, 10, 65], [64, 3, 72], [67, 3, 75], [70, 6, 79], [78, 3, 77], [82, 8, 75], [96, 3, 75], [99, 3, 72], [102, 6, 70], [110, 12, 67]] },
    B: { title: 'Daybreak', style: 'atmosférický', key: '5A', seed: 21, keys: 'ep', pad: 1150, lead: 'pluck', bassType: 'sub', drum: 'crisp',
      chords: [[36, [58, 62, 63, 67]], [32, [58, 60, 63, 67]], [29, [56, 60, 63, 67]], [31, [58, 62, 65, 67]]],
      comp: [[0, 10], [16, 10]], bass: [[0, 9, 0], [10, 5, 0], [16, 9, 0], [26, 3, 7], [29, 3, 12]], tune: 'arp' },
    C: { title: 'Neon', style: 'dancefloor', key: '6A', seed: 33, keys: 'stab', pad: 1000, lead: 'soft', bassType: 'warm', drum: 'punch',
      chords: [[31, [58, 62, 65, 67]], [39, [58, 62, 65, 67]], [34, [57, 62, 65, 69]], [29, [57, 60, 65, 69]]],
      comp: [[0, 3], [3, 3], [6, 4], [12, 3], [16, 3], [19, 3], [22, 4], [28, 3]], bass: [[0, 6, 0], [6, 4, 0], [10, 6, 0], [16, 6, 0], [22, 4, 0], [26, 3, 12], [29, 3, 0]],
      tune: [[0, 6, 74], [6, 4, 72], [10, 6, 70], [18, 10, 67], [32, 6, 74], [38, 4, 72], [42, 6, 70], [50, 10, 74], [64, 6, 77], [70, 4, 74], [74, 6, 72], [82, 10, 70], [96, 6, 72], [102, 4, 70], [106, 6, 69], [114, 12, 72]] },
    D: { title: 'Basement', style: 'deep roller', key: '3A', seed: 48, keys: 'dub', pad: 650, lead: 'none', bassType: 'round', drum: 'roller',
      chords: [[34, [56, 60, 61, 65]], [34, [56, 60, 61, 65]], [30, [56, 58, 61, 65]], [32, [56, 60, 63, 65]]],
      comp: [[6, 3], [22, 3]], bass: [[0, 3, 0], [4, 2, 0], [7, 3, 0], [12, 3, 0], [16, 3, 0], [20, 2, 0], [23, 3, 0], [28, 3, -5]],
      tune: [[14, 3, 72], [46, 3, 70], [78, 3, 68], [110, 3, 70], [118, 3, 65]] },
    E: { title: 'Rust', style: 'temnější', key: '7A', seed: 59, keys: 'dub', pad: 600, lead: 'none', bassType: 'reese', drum: 'punch',
      chords: [[38, [57, 60, 65, 69]], [38, [57, 62, 65, 69]], [34, [57, 62, 65, 69]], [36, [55, 60, 64, 67]]],
      comp: [[12, 3], [28, 3]], bass: [[0, 4, 0], [5, 3, 0], [10, 5, 0], [16, 4, 0], [21, 3, 0], [24, 3, 7], [28, 4, 0]],
      tune: [[0, 4, 69], [30, 2, 70], [32, 4, 69], [64, 4, 74], [94, 2, 72], [96, 4, 69]] },
    F: { title: 'Summer', style: 'soulful', key: '4B', seed: 71, keys: 'ep', pad: 1250, lead: 'soft', bassType: 'round', drum: 'liquid',
      chords: [[32, [55, 58, 60, 63]], [29, [56, 60, 63, 67]], [37, [56, 60, 63, 65]], [27, [55, 58, 61, 65]]],
      comp: [[0, 3], [4, 2], [10, 5], [16, 3], [20, 2], [26, 5]], bass: [[0, 4, 0], [6, 3, 0], [10, 4, 0], [16, 4, 0], [22, 3, 7], [26, 3, 0], [29, 3, -5]],
      tune: [[2, 3, 72], [6, 4, 75], [12, 8, 77], [34, 3, 75], [38, 4, 72], [44, 10, 70], [66, 3, 72], [70, 4, 75], [76, 8, 80], [98, 3, 77], [102, 4, 75], [108, 14, 72]] }
  };
  for (const id in TRACKS) { const t = TRACKS[id]; t.id = id; }

  const hz = m => 440 * Math.pow(2, (m - 69) / 12), rng = seed => { let s = seed * 7919 + 1; return () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }; };
  const st = n => [new Float32Array(n), new Float32Array(n)], N8 = Math.round(BAR * 8), SW = STEP * .07, at8 = s => Math.round(s * STEP + (s % 2 ? SW : 0));

  /* ---- basic sounds ---- */
  function bq(x, type, f, q = .7, gain = 0) { // biquad, overwrites x
    const w = TAU * f / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q), A = Math.pow(10, gain / 40); let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; } else if (type === 'bp') { b0 = a; b1 = 0; b2 = -a; } else { b0 = 1 + a * A; b1 = -2 * c; b2 = 1 - a * A; a0 = 1 + a / A; a1 = -2 * c; a2 = 1 - a / A; }
    if (type !== 'pk') { a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; } b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } return x;
  }
  const noise = (n, r) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = r(); return o; };
  function kick(p) { const n = SR * .3 | 0, o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (48 + 95 * Math.exp(-t * 34) + 120 * Math.exp(-t * 160)) / SR; o[i] = Math.sin(ph * TAU) * Math.exp(-t * (p ? 11 : 9)) * Math.min(1, (n - i) / 900); } for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] * 1.5) * .8; return o; }
  function snare(r, k) { // body, soft noise, short room
    const n = SR * .5 | 0, a = bq(bq(noise(n, r), 'hp', k.lo), 'lp', k.hi), L = new Float32Array(n), R = new Float32Array(n), rm = [bq(bq(noise(n, r), 'hp', 500), 'lp', 4200), bq(bq(noise(n, r), 'hp', 500), 'lp', 4200)];
    for (let i = 0; i < n; i++) { const t = i / SR, b = (Math.sin(TAU * (k.f * t + 1.4 * (1 - Math.exp(-t * 55)))) * .62 + Math.sin(TAU * k.f * 1.78 * t) * .2) * Math.exp(-t * 21), s = a[i] * k.n * 1.7 * Math.min(1, i / 25) * Math.exp(-t * k.d), e = Math.min(1, i / 700) * Math.exp(-t * 11) * k.room; L[i] = b + s + rm[0][i] * e; R[i] = b + s + rm[1][i] * e; } return [L, R];
  }
  function hat(r, d, lo) { const n = SR * Math.min(.4, 5 / d) | 0, o = bq(bq(noise(n, r), 'hp', lo), 'lp', 10500); for (let i = 0; i < n; i++) o[i] *= Math.min(1, i / 30) * Math.exp(-i / SR * d); return o; }
  function crash(r) { const n = SR * 3 | 0, L = bq(bq(noise(n, r), 'hp', 2200), 'lp', 7500), R = bq(bq(noise(n, r), 'hp', 2200), 'lp', 7500); for (let i = 0; i < n; i++) { const e = Math.min(1, i / 300) * Math.exp(-i / SR * 1.7); L[i] *= e; R[i] *= e; } return [L, R]; }
  const put = (b, x, at, g, pan = 0, wrap) => { at = Math.round(at); const two = Array.isArray(x), l = two ? x[0] : x, r = two ? x[1] : x, N = b[0].length, gl = g * (1 - Math.max(0, pan)), gr = g * (1 + Math.min(0, pan)), n = wrap ? l.length : Math.min(l.length, N - at); for (let i = 0; i < n; i++) { let k = at + i; if (k >= N) k -= N; b[0][k] += l[i] * gl; b[1][k] += r[i] * gr; } };

  /* reverb and echo around the whole eight-bar loop, so that it joins up */
  function reverb(b, wet, damp = .35, fb = .8) {
    const T = [[1557, 1617, 1491, 1422, 1277, 1356], [1580, 1640, 1514, 1445, 1300, 1379]], N = b[0].length, inp = new Float32Array(N); for (let i = 0; i < N; i++) inp[i] = (b[0][i] + b[1][i]) * .5; bq(inp, 'hp', 220); const out = st(N);
    T.forEach((tt, c) => { const o = out[c]; tt.forEach(d0 => { const d = Math.round(d0 * 1.6), z = new Float32Array(d); let p = 0, lp = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const y = z[p]; lp += (y - lp) * (1 - damp); z[p] = inp[i] + lp * fb; if (++p === d) p = 0; if (k) o[i] += y; } }); [556, 441].forEach(d => { const z = new Float32Array(d); let p = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const y = z[p], v = o[i]; z[p] = v + y * .5; if (++p === d) p = 0; if (k) o[i] = y - v * .5; } }); for (let i = 0; i < N; i++) b[c][i] += o[i] * wet * .17; }); return b;
  }
  function echo(b, steps, fb, wet) { const N = b[0].length, d = Math.round(steps * STEP), z = [new Float32Array(d), new Float32Array(d)]; let p = 0, a = 0, c = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const l = z[0][p], r = z[1][p]; a += (l - a) * .3; c += (r - c) * .3; const m = (b[0][i] + b[1][i]) * .5; z[0][p] = m + c * fb; z[1][p] = a * .95; if (++p === d) p = 0; if (k) { z[0].o = z[0].o || st(N); z[0].o[0][i] = a * wet; z[0].o[1][i] = c * wet; } } const o = z[0].o; for (let i = 0; i < N; i++) { b[0][i] += o[0][i]; b[1][i] += o[1][i]; } return b; }

  /* ---- instruments (one note into the loop) ---- */
  function tone(b, at, len, m, g, kind, pan) {
    const f = hz(m), rel = { ep: .35, bell: .9, pluck: .5, soft: .22, stab: .12, dub: .25 }[kind], n = Math.round(len + SR * rel), o = new Float32Array(n), hold = Math.round(len); let p1 = 0, p2 = 0, l1 = 0, l2 = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; let v; const R = i < hold ? 1 : Math.exp(-(i - hold) / SR * 4.6 / rel), at0 = Math.min(1, i / (kind === 'soft' ? 900 : 130));
      if (kind === 'ep') v = Math.sin(TAU * f * t + (.25 + 1.15 * Math.exp(-t * 7)) * Math.sin(TAU * f * t) + .22 * Math.exp(-t * 22) * Math.sin(TAU * f * 7 * t)) * Math.exp(-t * 1.5);
      else if (kind === 'bell') v = (Math.sin(TAU * f * t) + .32 * Math.sin(TAU * f * 2 * t) * Math.exp(-t * 4) + .1 * Math.sin(TAU * f * 4 * t) * Math.exp(-t * 14)) * Math.exp(-t * 2.6);
      else if (kind === 'pluck') v = (Math.sin(TAU * f * t) + .4 * Math.sin(TAU * f * 2 * t) * Math.exp(-t * 9) + .16 * Math.sin(TAU * f * 3 * t) * Math.exp(-t * 16)) * Math.exp(-t * 6.5);
      else if (kind === 'soft') { const vib = .012 * Math.min(1, t * 2.5) * Math.sin(TAU * 5.2 * t); v = Math.sin(TAU * f * t + vib * 8) + .28 * Math.sin(TAU * f * 2 * t + vib * 16) + .1 * Math.sin(TAU * f * 3 * t); }
      else { p1 = (p1 + f * 1.004 / SR) % 1; p2 = (p2 + f * .996 / SR) % 1; const c = kind === 'dub' ? .02 + .11 * Math.exp(-t * 13) : .035 + .16 * Math.exp(-t * 9); l1 += (p1 + p2 - 1 - l1) * c; l2 += (l1 - l2) * c; v = l2 * 1.5; }
      o[i] = v * at0 * R; }
    put(b, o, at, g, pan, true);
  }
  function padLoop(t) {
    const b = st(N8), len = Math.round(BAR * 2), n = len + SR * .8 | 0; t.chords.forEach(([, ns], c) => { for (let s = 0; s < 2; s++) { const o = new Float32Array(n); ns.forEach((m, j) => { [-.0045, .0055].forEach((d, q) => { const w = hz(m + (j === 0 ? 0 : 0)) * (1 + d * (s ? -1 : 1) * (1 + j * .1)) / SR; let p = ((j * .37 + q * .61 + s * .23) % 1); for (let i = 0; i < n; i++) { p += w; if (p >= 1) p -= 1; o[i] += p * 2 - 1; } }); });
      let l1 = 0, l2 = 0; for (let i = 0; i < n; i++) { const k = TAU * t.pad * (1 + .3 * Math.sin(TAU * i / (BAR * 4) + s)) / SR; l1 += (o[i] - l1) * k; l2 += (l1 - l2) * k; o[i] = l2 * .07 * Math.min(1, i / (SR * .4)) * (i > len ? Math.pow(1 - (i - len) / (n - len), 2) : 1); } const e = st(0); e[0] = s ? new Float32Array(n) : o; e[1] = s ? o : new Float32Array(n); put(b, e, c * len, 1, 0, true); } }); b.forEach(x => bq(x, 'hp', 170)); return reverb(b, .55);
  }
  function keysLoop(t) { const b = st(N8), K = t.keys, g = { ep: .115, stab: .15, dub: .2 }[K]; t.chords.forEach(([, ns], c) => t.comp.forEach(([s, l], k) => ns.forEach((m, j) => tone(b, at8(c * 32 + s) + (K === 'ep' ? j * 90 : 0), l * STEP * .92, m, g * (k ? .8 : 1), K, (j / (ns.length - 1) - .5) * .9)))); b.forEach(x => bq(x, 'hp', 190)); if (K === 'dub') echo(b, 3, .55, .5); return reverb(b, K === 'dub' ? .6 : .32); }
  function leadLoop(t) {
    const b = st(N8), kind = t.lead === 'none' ? 'bell' : t.lead, g = { bell: .17, pluck: .15, soft: .12 }[kind]; if (t.tune === 'arp') t.chords.forEach(([, ns], c) => { const u = [ns[0] + 12, ns[2] + 12, ns[3] + 12, ns[1] + 12, ns[3] + 12, ns[2] + 12]; for (let s = 0, k = 0; s < 32; s += 3, k++) if (k % 11 !== 10) tone(b, at8(c * 32 + s), STEP * 2, u[k % 6], g * (k % 3 ? .7 : 1), kind, k % 2 ? .45 : -.45); }); else t.tune.forEach(([s, l, m]) => tone(b, at8(s), l * STEP * .95, m, g, kind, 0)); echo(b, 3, .5, .42); return reverb(b, .5);
  }
  function bassLoop(t, v2) { // the sub is clean and centred, the colour only lightly on top
    const o = new Float32Array(N8), T = t.bassType, mid = new Float32Array(N8); t.chords.forEach(([root], c) => t.bass.forEach(([s, l, d], k) => { let m = root + (v2 && k === t.bass.length - 2 ? (d === 7 ? 12 : 7) : d); while (m > 46) m -= 12; const f = hz(m), at = at8(c * 32 + s), n = Math.round(l * STEP * .93); let p = 0, a = 0, q = 0, e = 0, l1 = 0, l2 = 0, l3 = 0; for (let i = 0; i < n; i++) { const E = Math.min(1, i / 320, (n - i) / 900), x = i / SR; p += f / SR; const s0 = Math.sin(TAU * p), j = (at + i) % N8; o[j] += (s0 + .16 * Math.sin(2 * TAU * p)) * E;
      if (T === 'sub') continue; a = (a + f * 2.012 / SR) % 1; q = (q + f * 1.988 / SR) % 1; e = (e + f * 1.003 / SR) % 1; const saw = a + q + e * 1.2 - 1.6, lf = T === 'reese' ? 260 + 700 * Math.pow(.5 - .5 * Math.cos(TAU * (at + i) / BEAT / (k % 2 ? 1 : 2)), 2) : T === 'warm' ? 260 + 650 * Math.exp(-x * 9) : 190 + 260 * Math.exp(-x * 14), kf = TAU * lf / SR; l1 += (saw - l1) * kf; l2 += (l1 - l2) * kf; l3 += (l2 - l3) * kf; mid[j] += Math.tanh(l3 * 1.5) * E; } })); if (T !== 'sub') { bq(mid, 'hp', 110); const g = { warm: .6, round: .62, reese: .85 }[T]; for (let i = 0; i < N8; i++) o[i] += mid[i] * g; } return [o, o];
  }
  const DR = { liquid: { snare: { f: 205, lo: 1300, hi: 7200, n: .5, d: 20, room: .16 }, kicks: [0, 10], ghost: [[7, .12], [9, .1], [15, .09]], hats: .11, shake: .05 }, crisp: { snare: { f: 225, lo: 1700, hi: 8200, n: .48, d: 24, room: .12 }, kicks: [0, 10], ghost: [[7, .1], [14, .08]], hats: .12, shake: .055 }, punch: { snare: { f: 190, lo: 1100, hi: 7000, n: .55, d: 18, room: .14 }, kicks: [0, 10], ghost: [[9, .1]], hats: .12, shake: .03 }, roller: { snare: { f: 210, lo: 1400, hi: 6200, n: .42, d: 26, room: .2 }, kicks: [0, 10], ghost: [[3, .07], [6, .1], [9, .12], [15, .1]], hats: .1, shake: .07 } };

  /* ---- the whole track, returns [left, right] ---- */
  function render(id) {
    const t = TRACKS[id], r = rng(t.seed), D = DR[t.drum], N = Math.ceil(BARS * BAR) + SR, out = st(N), K = kick(t.drum === 'punch'), S = snare(r, D.snare), G = bq(snare(r, { ...D.snare, room: 0 })[0], 'lp', 3500), H = hat(r, 70, 6500), O = hat(r, 17, 6000), X = hat(r, 95, 4500), CR = crash(r);
    const pad = padLoop(t), keys = keysLoop(t), lead = leadLoop(t), b1 = bassLoop(t), b2 = bassLoop(t, true), duck = new Float32Array(Math.ceil(BAR) + 2).fill(1); [...D.kicks, 4, 12].forEach(s => { const dep = s === 4 || s === 12 ? .25 : .5, a = Math.round(s * STEP); for (let i = a; i < duck.length; i++) duck[i] = Math.min(duck[i], 1 - dep * Math.exp(-(i - a) / SR * 11) * Math.min(1, (i - a) / 60 + .3)); });
    const lz = [0, 0, 0, 0];
    for (const sec of SECTIONS) for (let b = 0; b < sec.bars; b++) {
      const bar = sec.start + b, at = bar * BAR, k = sec.id, u = b / sec.bars, late = b >= sec.bars / 2, ph = b % 16, last = b === sec.bars - 1, two = sec.name.endsWith('2'), hit = (x, s, g, p) => put(out, x, at + s * STEP + (s % 2 ? SW : 0), g, p);
      if (k === 'drop' || k === 'intro' || k === 'outro') {
        const g = k === 'drop' ? .74 : .62; D.kicks.forEach(s => hit(K, s, g)); if (k === 'drop' && b % 8 === 7) hit(K, 13, g * .6);
        if (k === 'drop' || (k === 'intro') === late) { hit(S, 4, g * .72); hit(S, 12, g * .72); if (k === 'drop') D.ghost.forEach(([s, v]) => hit(G, s, v)); }
        const hg = D.hats * 2.3 * (k === 'drop' ? 1 : .8); for (let s = 0; s < 16; s += 2) hit(H, s, hg * (s % 4 ? 1 : .55) * (1 + r() * .12), s % 8 < 4 ? .2 : -.2); for (let s = 1; s < 16; s += 2) hit(X, s, D.shake * 2.2 * (1 + r() * .2), -.35);
        if (k === 'drop' ? b % 32 >= 16 : k === 'intro' ? late : !late) for (const s of [2, 6, 10, 14]) hit(O, s, D.hats * 1.1, .15);
        if (ph === 15) [10, 12, 13, 14, 15].forEach((s, i) => s === 12 || hit(G, s, .14 + i * .05, i % 2 ? .3 : -.3));
      }
      if (k === 'build') { if (late) for (let s = 0; s < 16; s += b < 14 ? 4 : 2) if (!last || s < 8) hit(G, s, .05 + .2 * (b - 8) / 8); if (b < 12) for (let s = 2; s < 16; s += 4) hit(H, s, D.hats * 1.2, .2); }
      if (ph === 0 && bar > 0) put(out, CR, at, k === 'drop' ? .34 : .18);
      if (k === 'drop' && b === 0) { const n = SR * 1.4 | 0, bm = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { p += (34 + 30 * Math.exp(-i / SR * 5)) / SR; bm[i] = Math.sin(TAU * p) * Math.exp(-i / SR * 3.2); } put(out, bm, at, .26); }
      // music: volumes and filter opening by section
      const V = { intro: late ? [.45, .35, 0, 0] : [.25, 0, 0, 0], build: [.8, .75, late || two ? .7 : 0, 0], drop: [.4, .8, late || two ? .85 : 0, .34], break: [.95, .7, .8, 0], outro: late ? [0, 0, 0, 0] : [.35 * (1 - u * 2), .3 * (1 - u * 2), 0, 0] }[k], cut = { intro: [500, 1300], build: [900, 9000], drop: [16000, 16000], break: [3500, 5000], outro: [1400, 500] }[k], bs = two ? b2 : b1;
      const o = Math.round(at), n = Math.round((bar + 1) * BAR) - o, lp = Math.round((bar % 8) * BAR), hasD = k === 'drop', gap = k === 'build' && last;
      for (let i = 0; i < n; i++) {
        const j = (lp + i) % N8, dk = hasD ? duck[i] : 1, f = i / n, c = Math.min(1, TAU * (cut[0] * Math.pow(cut[1] / cut[0], (b + f) / sec.bars)) / SR), fade = gap ? 1 - .75 * f : 1; for (let q = 0; q < 2; q++) { const m = (pad[q][j] * V[0] + keys[q][j] * V[1] + lead[q][j] * V[2]) * dk * fade; lz[q] += (m - lz[q]) * c; lz[q + 2] += (lz[q] - lz[q + 2]) * c; out[q][o + i] += (hasD ? m * 1.7 : lz[q + 2] * 2.1) + bs[q][j] * V[3] * dk; }
      }
      if (k === 'build' && late) { let z = [0, 0, 0, 0]; for (let i = 0; i < n; i++) { const c = (b - 8 + i / n) / 8, kf = .02 + .3 * c * c; for (let q = 0; q < 2; q++) { const w = r(); z[q] += (w - z[q]) * kf; z[q + 2] += (z[q] - z[q + 2]) * .03; out[q][o + i] += (z[q] - z[q + 2]) * .1 * c * c * (last ? 1 - i / n * .5 : 1); } } }
    }
    // gentle master: take away the harsh band, round off the peaks
    let pk = 0; out.forEach(x => { bq(x, 'hp', 28); bq(x, 'pk', 3600, .8, -1); bq(x, 'lp', 14500); }); let e = 0; const a = Math.round(33 * BAR), z = Math.round(60 * BAR); for (let i = a; i < z; i += 7) e += out[0][i] ** 2 + out[1][i] ** 2; const g = .2 / Math.sqrt(e / ((z - a) / 7) / 2); out.forEach(x => { for (let i = 0; i < N; i++) { x[i] = Math.tanh(x[i] * g * 1.1) * .92; const v = Math.abs(x[i]); if (v > pk) pk = v; } }); return out;
  }
  /* waveform of a mono track in three bands, BPS samples per second */
  const BPS = 150;
  function analyse(x) {
    const step = SR / BPS, n = Math.floor(x.length / step), L = new Float32Array(n), M = new Float32Array(n), H = new Float32Array(n);
    let a = 0, b = 0, c = 0;
    for (let i = 0; i < n; i++) { let l = 0, m = 0, h = 0; const s = Math.floor(i * step), e = Math.floor((i + 1) * step);
      for (let k = s; k < e; k++) { const v = x[k]; a += (v - a) * .022; b += (a - b) * .03; c += (v - c) * .3; const lo = a, hi = v - c, mi = c - a; l = Math.max(l, Math.abs(lo)); m = Math.max(m, Math.abs(mi)); h = Math.max(h, Math.abs(hi)); }
      L[i] = l * 1.7; M[i] = m * 1.15; H[i] = h * 1.3; }
    return { L, M, H, n };
  }
  /* src: the source of the engine, sim.js starts a worker from it (a page opened from disk cannot load a worker file) */
  const api = { src: [synth], BPS, analyse, SR, BPM, BEAT, BAR, BARS, SECTIONS, TRACKS, render, kit: { hz, rng, st, N8, SW, at8, bq, noise, kick, snare, hat, crash, put, reverb, echo, tone, padLoop, keysLoop, leadLoop, bassLoop, DR } }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Synth = api;
})(this);
