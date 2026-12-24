/* Own songs: analysis of BPM and structure, storage in the browser, conversion to 174 BPM for the simulator.
   The files are not sent anywhere, they stay in this computer. */
(function () {
  'use strict';
  const SR = 44100, REF = 174;

  /* ---- analysis (pure computation, no browser) ---- */
  function envelopes(x, sr) {
    const hop = 128, n = Math.floor(x.length / hop), low = new Float32Array(n), mid = new Float32Array(n), all = new Float32Array(n); const kl = 1 - Math.exp(-2 * Math.PI * 140 / sr), km = 1 - Math.exp(-2 * Math.PI * 1800 / sr), kh = 1 - Math.exp(-2 * Math.PI * 180 / sr); let a = 0, a2 = 0, b = 0, c = 0;
    for (let i = 0; i < n; i++) { let l = 0, m = 0, t = 0; for (let k = i * hop, e = k + hop; k < e; k++) { const v = x[k]; a += (v - a) * kl; a2 += (a - a2) * kl; b += (v - b) * km; c += (b - c) * kh; const mv = b - c; l += a2 * a2; m += mv * mv; t += v * v; } low[i] = Math.sqrt(l / hop); mid[i] = Math.sqrt(m / hop); all[i] = Math.sqrt(t / hop); }
    return { low, mid, all, n, fps: sr / hop };
  }
  function flux(e) { const o = new Float32Array(e.length); for (let i = 3; i < e.length; i++) o[i] = Math.max(0, e[i] - Math.max(e[i - 1], e[i - 2], e[i - 3]) * .98 - .002); return o; }
  function fold(f, T, bins) { const h = new Float64Array(bins); for (let i = 0; i < f.length; i++) if (f[i]) { const p = i / T; h[Math.floor((p - Math.floor(p)) * bins)] += f[i]; } return h; }
  const peak = h => { let bi = 0, bv = 0; const n = h.length; for (let i = 0; i < n; i++) { const v = h[(i + n - 1) % n] * .5 + h[i] + h[(i + 1) % n] * .5; if (v > bv) { bv = v; bi = i; } } return [bv, bi]; };
  function analyse(x, sr) {
    const E = envelopes(x, sr), fl = flux(E.low), fm = flux(E.mid), f = fl.map((v, i) => v + fm[i] * .8), fps = E.fps, per = b => 60 / b * fps; let best = [0, REF];
    const sc = (b, n) => peak(fold(f, per(b), n))[0]; for (let b = 160; b <= 184; b += .1) { const s = sc(b, 40); if (s > best[0]) best = [s, b]; }
    let fine = [0, best[1]]; for (let b = best[1] - .15; b <= best[1] + .15; b += .01) { const s = sc(b, 80); if (s > fine[0]) fine = [s, b]; } let bpm = fine[1]; for (const r of [Math.round(bpm), Math.round(bpm * 2) / 2]) if (Math.abs(r - bpm) < .06 && sc(r, 80) > fine[0] * .9) { bpm = r; break; } bpm = Math.round(bpm * 100) / 100;
    // first beat of the bar: kick on 1, snare on 2 and 4
    const T = per(bpm), B = 64, hl = fold(fl, T * 4, B * 4), hm = fold(fm, T * 4, B * 4), ph = peak(fold(f, T, B))[1]; const at = (h, b) => { let s = 0; for (let k = -2; k <= 2; k++) s += h[(ph + b * B + k + B * 4) % (B * 4)]; return s; }; const sl = [0, 1, 2, 3].map(b => at(hl, b)), sm = [0, 1, 2, 3].map(b => at(hm, b)), ml = Math.max(...sl) || 1, mm = Math.max(...sm) || 1; let r = 0, rv = -9;
    for (let k = 0; k < 4; k++) { const v = sl[k] / ml * 1.3 + sm[(k + 1) % 4] / mm + sm[(k + 3) % 4] / mm - sm[k] / mm - sm[(k + 2) % 4] / mm; if (v > rv) { rv = v; r = k; } }
    const bar = 240 / bpm; let t0 = (ph + .5 + r * B) / B * T / fps; const mx = E.all.reduce((q, v) => Math.max(q, v), 0); let s0 = 0; while (s0 < E.n && E.all[s0] < mx * .02) s0++; const snd = s0 / fps; while (t0 - bar > snd - .06 && t0 - bar >= 0) t0 -= bar; while (t0 < snd - .06) t0 += bar;
    const NW = 1400, wave = new Uint8Array(NW * 2), ma = mx || 1, ml2 = E.low.reduce((q, v) => Math.max(q, v), 0) || 1; for (let i = 0; i < NW; i++) { let l = 0, a = 0; const s = Math.floor(i / NW * E.n), e = Math.max(s + 1, Math.floor((i + 1) / NW * E.n)); for (let k = s; k < e; k++) { l += E.low[k]; a += E.all[k]; } wave[i * 2] = Math.min(255, l / (e - s) / ml2 * 380); wave[i * 2 + 1] = Math.min(255, a / (e - s) / ma * 380); }
    return { bpm, t0: Math.max(0, t0), wave, ...structure(E, bpm, t0) };
  }
  function structure(E, bpm, t0) {
    const bar = 240 / bpm * E.fps, total = Math.floor((E.n - t0 * E.fps) / bar + .1), lo = []; for (let b = 0; b < total; b++) { let s = 0; const a = Math.floor(t0 * E.fps + b * bar), e = Math.min(E.n, Math.floor(a + bar)); for (let i = a; i < e; i++) s += E.low[i] + E.all[i] * .3; lo.push(s / Math.max(1, e - a)); }
    const av = (a, b) => { let s = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(total, b); i++) { s += lo[i]; n++; } return n ? s / n : 0; }, up = b => (av(b, b + 8) - av(b - 8, b)) * (b % 16 === 0 ? 1.12 : b % 8 === 0 ? 1.06 : b % 4 === 0 ? 1 : .8); let mx = 0; for (let b = 8; b < total - 8; b++) mx = Math.max(mx, up(b)); const drops = [];
    for (let b = 8; b < total - 8; b++) { const u = up(b); if (u > mx * .55 && u >= Math.max(up(b - 1), up(b + 1), up(b - 2), up(b + 2), up(b - 3), up(b + 3)) && (!drops.length || b - drops[drops.length - 1] >= 24)) drops.push(b); }
    const drop = drops[0] ?? Math.min(32, Math.max(1, total - 33)), last = drops.length ? drops[drops.length - 1] : drop, drop2 = drops.length > 1 ? last : null; let outro = null, dv = 0; for (let b = last + 12; b <= total - 4; b++) { const v = -up(b); if (v > dv * 1.05) { dv = v; outro = b; } } if (outro == null || dv < mx * .25) outro = Math.max(last + 8, total - 32); let intro = 0; const full = av(drop, drop + 8); for (let b = 0; b <= drop - 16; b += 4) if (av(b, b + 4) > full * .14) { intro = b; break; } return { total, drop, drop2, outro, intro };
  }

  /* ---- key: which tones sound the longest, compared with the profile of every key (Krumhansl and Kessler, minor adjusted to natural minor). An estimate, the owner can correct it. ---- */
  const MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], MIN = [6.33, 2.4, 3.52, 5.38, 2.4, 3.8, 2.4, 4.9, 3.8, 2.5, 3.9, 2.5];
  function keyOf(x, sr) {
    const D = Math.max(1, Math.round(sr / 11025)), fs = sr / D, m = Math.floor(x.length / D) - 2, N = 8192, y = new Float32Array(Math.max(0, m)); if (m < N * 2) return null; for (let i = 0; i < m; i++) { let s = 0; for (let k = 0; k < D * 2; k++) s += x[i * D + k] * (k < D ? k + 1 : D * 2 - k); y[i] = s; }
    const bits = Math.log2(N), rev = new Uint16Array(N), win = new Float32Array(N), cs = new Float32Array(N / 2), sn = new Float32Array(N / 2); for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i >> b & 1) r |= 1 << bits - 1 - b; rev[i] = r; win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N); } for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = -Math.sin(2 * Math.PI * i / N); }
    const B = 120, tone = new Float64Array(B), bass = new Float64Array(B), re = new Float32Array(N), im = new Float32Array(N), mag = new Float32Array(N / 2), hop = Math.max(N / 2, Math.floor((m - N) / 700)), lo = Math.floor(38 * N / fs), hi = Math.floor(1800 * N / fs);
    for (let a = 0; a + N <= m; a += hop) {
      for (let i = 0; i < N; i++) { re[rev[i]] = y[a + i] * win[i]; im[i] = 0; }
      for (let L = 2; L <= N; L <<= 1) { const H = L >> 1, st = N / L; for (let i = 0; i < N; i += L) for (let k = 0; k < H; k++) { const c = cs[k * st], s = sn[k * st], p = i + k, q = p + H, u = re[q] * c - im[q] * s, v = re[q] * s + im[q] * c; re[q] = re[p] - u; im[q] = im[p] - v; re[p] += u; im[p] += v; } }
      let mx = 0; for (let i = lo - 8; i < hi + 8; i++) mag[i] = Math.hypot(re[i], im[i]); const pk = []; for (let i = lo; i < hi; i++) { const v = mag[i]; if (v <= mag[i - 1] || v < mag[i + 1]) continue; let s = 0; for (let k = -8; k <= 8; k++) s += mag[i + k]; if (v < s / 17 * 2.2) continue; const p = .5 * (mag[i - 1] - mag[i + 1]) / (mag[i - 1] - 2 * v + mag[i + 1]), f = (i + p) * fs / N; pk.push([f, v]); mx = Math.max(mx, v); }
      /* overtones 3, 5, 6 and 7 of a lower tone count less, they are other notes */
      for (const [f, v] of pk) { if (v < mx * .01) continue; let own = 1; for (const [g, u] of pk) { if (g >= f * .6) break; const q = f / g, n = Math.round(q); if (u > v * .7 && (n === 3 || n === 5 || n === 6 || n === 7) && Math.abs(q / n - 1) < .012) { own = .25; break; } } const b = ((Math.round(Math.log2(f / 440) * B) % B) + B) % B; (f < 130 ? bass : tone)[b] += Math.sqrt(v / mx) * own; }
    }
    /* songs are not always tuned to 440 Hz */
    let off = 0, best = -1; for (let o = -5; o < 5; o++) { let s = 0; for (let k = 0; k < 12; k++) for (let d = -1; d <= 1; d++) { const i = (k * 10 + o + d + B) % B; s += tone[i] + bass[i]; } if (s > best) { best = s; off = o; } }
    const fold12 = h => { const c = new Array(12).fill(0); for (let k = 0; k < 12; k++) for (let d = -3; d <= 3; d++) c[(k + 9) % 12] += h[(k * 10 + off + d + B) % B] * (1 - Math.abs(d) / 5); const s = c.reduce((p, v) => p + v, 0) || 1; return c.map(v => v / s); }, T = fold12(tone), W = fold12(bass); const c = T.map((v, i) => v + W[i] * .8);
    const corr = (pr, r) => { const ma = c.reduce((p, v) => p + v, 0) / 12, mb = pr.reduce((p, v) => p + v, 0) / 12; let s = 0, p = 0, q = 0; for (let i = 0; i < 12; i++) { const u = c[(i + r) % 12] - ma, v = pr[i] - mb; s += u * v; p += u * u; q += v * v; } return s / Math.sqrt(p * q + 1e-12); };
    const R = []; for (let r = 0; r < 12; r++) { R.push([corr(MIN, r) + .1, ((8 + 7 * (r + 3)) % 12 || 12) + 'A']); R.push([corr(MAJ, r), ((8 + 7 * r) % 12 || 12) + 'B']); } return R.sort((p, q) => q[0] - p[0])[0][1];
  }

  /* ---- storage ---- */
  let db; const mem = new Map(); const idb = () => db || (db = new Promise((ok, no) => { const r = indexedDB.open('djuolingo', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const tx = async (m, f) => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('songs', m), q = f(t.objectStore('songs')); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error); }); };
  let deck = [null, null]; try { deck = JSON.parse(localStorage.getItem('dj-deck')) || deck; } catch (e) {}
  /* c:A to c:L are practice tracks, other ids are own songs */
  const own = d => !!d && !d.startsWith('c:');
  const G = window.Songs = { list: [], persistent: true, deck, raw: new Map(), cache: new Map() };
  G.init = async () => { try { G.list = (await tx('readonly', s => s.getAll())) || []; } catch (e) { G.persistent = false; } if (!G.list.length && !mem.size) G.deck = G.deck.map(d => own(d) ? null : d); };
  G.ready = G.init();
  G.save = async s => { G.cache.delete(s.id); if (G.persistent) try { await tx('readwrite', o => o.put(s)); } catch (e) { G.persistent = false; } };
  G.remove = async s => { G.list = G.list.filter(x => x !== s); G.raw.delete(s.id); G.cache.delete(s.id); G.deck = G.deck.map(d => d === s.id ? null : d); keep(); G.forget(s.id); if (G.persistent) try { await tx('readwrite', o => o.delete(s.id)); } catch (e) {} };
  const keep = () => { try { localStorage.setItem('dj-deck', JSON.stringify(G.deck)); } catch (e) {} };
  G.assign = (i, id) => { G.deck[i] = G.deck[i] === id ? null : id; if (G.deck[1 - i] === id && G.deck[i] === id) G.deck[1 - i] = null; keep(); };
  G.setDeck = d => { G.deck = d; keep(); };
  G.decode = async s => { if (G.raw.has(s.id)) return G.raw.get(s.id); const b = await window.SimU.audio().decodeAudioData(await s.blob.arrayBuffer()); if (G.raw.size > 1) G.raw.delete(G.raw.keys().next().value); G.raw.set(s.id, b); return b; };
  const mono = b => { const o = new Float32Array(b.length), n = Math.min(2, b.numberOfChannels); for (let c = 0; c < n; c++) { const d = b.getChannelData(c); for (let i = 0; i < o.length; i++) o[i] += d[i] / n; } return o; }; G.mono = mono;
  G.add = async file => {
    if (file.size > 250e6) throw Error('Soubor je moc velký.'); const s = { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: file.name.replace(/\.[^.]+$/, ''), file: file.name, blob: new Blob([await file.arrayBuffer()], { type: file.type }) }; let b; try { b = await G.decode(s); } catch (e) { throw Error('Tenhle formát prohlížeč neumí. Zkus MP3, WAV nebo FLAC.'); }
    if (b.duration < 60) { G.raw.delete(s.id); throw Error('Song je moc krátký, potřebuju aspoň minutu.'); } if (b.duration > 720) { G.raw.delete(s.id); throw Error('Song je moc dlouhý, vejde se nejvýš 12 minut.'); } await new Promise(r => setTimeout(r, 30)); const x = mono(b); Object.assign(s, analyse(x, b.sampleRate)); tone(s, x, b.sampleRate); s.dur = b.duration; s.ok = false; G.list.push(s); await G.save(s); return s;
  };
  /* kd: true = the key is an estimate, false = given by the owner or rekordbox, missing = not tried yet (songs added before the app could do it) */
  const tone = (s, x, sr) => { s.key = keyOf(x, sr) || ''; s.kd = !!s.key; };
  G.guess = async s => { if (s.key || s.kd !== undefined) return false; try { const b = G.raw.get(s.id) || await window.SimU.audio().decodeAudioData(await s.blob.arrayBuffer()), x = mono(b); if (s.key || s.kd !== undefined) return false; tone(s, x, b.sampleRate); await G.save(s); return true; } catch (e) { return false; } };
  /* a new grid (from rekordbox): the structure is computed again */
  G.regrid = async s => { const b = await G.decode(s); Object.assign(s, structure(envelopes(mono(b), b.sampleRate), s.bpm, s.t0)); };
  /* conversion: the grid starts exactly at zero and the song runs at 174 BPM */
  G.track = async s => {
    if (G.cache.has(s.id)) return G.cache.get(s.id); const b = await G.decode(s), k = s.bpm / REF, bar = 240 / REF, len = Math.floor((b.duration - s.t0) * k * SR), ch = Math.min(2, b.numberOfChannels), oc = new OfflineAudioContext(ch, len, SR), q = oc.createBufferSource(), g = oc.createGain(); q.buffer = b; q.playbackRate.value = REF / s.bpm;
    const m = mono(b), a = Math.floor((s.t0 + s.drop * 240 / s.bpm) * b.sampleRate), e = Math.min(m.length, a + b.sampleRate * 15); let p = 0; for (let i = a; i < e; i += 3) p += m[i] * m[i]; g.gain.value = Math.max(.3, Math.min(3, .2 / Math.sqrt(p / Math.max(1, (e - a) / 3) + 1e-9))); q.connect(g); g.connect(oc.destination); q.start(0, s.t0); const buf = await oc.startRendering();
    const T = { id: s.id, ok: s.ok, title: s.name.slice(0, 34), key: s.key || '', my: hot(s), buf, wf: window.SimU.analyse(mono(buf)), ...G.shape(s, buf.duration) }; if (G.cache.size > 1) G.cache.delete(G.cache.keys().next().value); G.cache.set(s.id, T); return T;
  };
  /* own cues: in the song in seconds from the first beat, in the track converted to 174 BPM */
  const hot = s => s.hot ? Object.fromEntries(Object.entries(s.hot).map(([n, p]) => [n, p * s.bpm / REF])) : null;
  G.setHot = (s, cues, track) => { s.hot = Object.fromEntries(Object.entries(cues).map(([n, p]) => [n, p * REF / s.bpm])); if (track) track.my = { ...cues }; const c = G.cache.get(s.id); clearTimeout(G.ht); G.ht = setTimeout(async () => { await G.save(s); if (c) G.cache.set(s.id, c); }, 400); };
  /* out: where mixing out starts, the outro, or a few phrases earlier when fewer than 32 bars are left there */
  const out = (m, total) => { const last = m.drop2 || m.drop; let t = m.outro; while (total - t < 32) t -= 8; return t >= last ? t : total - last >= 32 ? last : m.outro; };
  G.shape = (s, len) => { const bar = 240 / REF, total = Math.floor(len / bar + .05), pre = Math.max(0, s.drop - 16), intro = s.intro || 0, sec = [], put = (n, a, b) => { if (b > a) sec.push({ name: n, start: a, bars: b - a }); }; put('Začátek', 0, intro); put('Intro', intro, pre); put('Build-up', pre, s.drop); if (s.drop2) { put('Drop 1', s.drop, Math.max(s.drop + 1, s.drop2 - 16)); put('Build-up 2', Math.max(s.drop + 1, s.drop2 - 16), s.drop2); put('Drop 2', s.drop2, s.outro); } else put('Drop 1', s.drop, s.outro); put('Outro', s.outro, Math.max(total, s.outro + 1)); return { len, sections: sec, m: { intro, drop: s.drop, drop2: s.drop2 || s.drop, outro: s.outro, out: out(s, total), total }, cues: { 0: intro * bar, 1: pre * bar, 2: s.drop * bar, 3: s.outro * bar } }; };
  /* which practice tracks play: the chosen ones, otherwise the pair changes every day. The two of a pair fit together. */
  const PAIRS = ['AB', 'CE', 'FA', 'BC', 'DA', 'GE', 'HA', 'IE', 'JD', 'KF', 'LB'], MATE = { A: 'B', B: 'A', C: 'E', D: 'A', E: 'C', F: 'A', G: 'E', H: 'A', I: 'E', J: 'D', K: 'F', L: 'B' };
  G.own = own; G.pair = () => { const c = G.deck.map(d => d && !own(d) ? d.slice(2) : null), n = new Date(), free = PAIRS.filter(p => !G.sub['c:' + p[0]] && !G.sub['c:' + p[1]]), both = PAIRS.filter(p => G.sub['c:' + p[0]] && G.sub['c:' + p[1]]), L = both.length ? both : free.length ? free : PAIRS, day = L[Math.floor((n - n.getTimezoneOffset() * 6e4) / 864e5) % L.length]; return [0, 1].map(i => c[i] || (c[1 - i] ? MATE[c[1 - i]] : day[i])); };
  /* sub: practice track that is off -> own song instead of it; use: cheat sheet -> [own song left, right] */
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }; G.sub = read('dj-sub'); G.use = read('dj-use');
  G.setSub = (c, id) => { if (id) { G.sub[c] = id; G.deck = G.deck.map(d => d === c ? id : d); if (G.deck[0] && G.deck[0] === G.deck[1]) G.deck[1] = null; keep(); } else delete G.sub[c]; write('dj-sub', G.sub); };
  G.setUse = (r, i, id) => { const u = G.use[r] = (G.use[r] || [null, null]).slice(); if (u[i] === id) u[i] = null; else { u[i] = id; if (u[1 - i] === id) u[1 - i] = null; } if (!u[0] && !u[1]) delete G.use[r]; write('dj-use', G.use); };
  G.forget = id => { for (const c in G.sub) if (G.sub[c] === id) delete G.sub[c]; for (const r in G.use) { G.use[r] = G.use[r].map(x => x === id ? null : x); if (!G.use[r].some(Boolean)) delete G.use[r]; } write('dj-sub', G.sub); write('dj-use', G.use); };
  /* what a song lacks to stand in for a practice track. A short outro is fine, mixing out starts earlier then (see out). A single drop is enough when it comes late, a mission that needs two takes the practice track. */
  G.lacks = s => { const total = Math.floor((s.dur - s.t0) * s.bpm / 240 + .05); return [!s.ok && 'potvrdit značky', s.drop - (s.intro || 0) < 16 && '16 taktů před dropem', !s.drop2 && s.drop < 24 && 'druhý drop', total - (s.drop2 || s.drop) < 32 && 'aspoň 32 taktů od posledního dropu do konce'].filter(Boolean); };
  /* replace practice tracks in one go: whole pairs first, so two of the owner's songs meet every day */
  const ORDER = [...'ABCEKFJDGHIL'];
  G.plan = () => {
    const sub = { ...G.sub }, used = Object.values(sub), L = G.list.filter(s => !G.lacks(s).length && !used.includes(s.id)), out = [], by = id => G.list.find(s => s.id === id), fit = (a, b) => a.key && b.key ? { same: 2, ok: 2, boost: 1, no: 0 }[window.SETS.relation(a.key, b.key)] : 1;
    for (const t of ORDER) { const c = 'c:' + t, m = by(sub['c:' + MATE[t]]); if (sub[c] || !L.length) continue; let k = 0; if (m) L.forEach((s, i) => { if (fit(m, s) > fit(m, L[k])) k = i; }); const s = L.splice(k, 1)[0]; sub[c] = s.id; out.push([c, s]); } return out;
  };
  /* the choice from before is kept, so it can be taken back */
  G.replaceAll = () => { const P = G.plan(); if (!P.length) return 0; if (!Object.keys(read('dj-before')).length) write('dj-before', { sub: { ...G.sub }, deck: G.deck.slice() }); P.forEach(([c, s]) => { G.sub[c] = s.id; }); write('dj-sub', G.sub); G.deck = PAIRS.some(p => G.sub['c:' + p[0]] && G.sub['c:' + p[1]]) ? [null, null] : [P[0][1].id, null]; keep(); return P.length; };
  G.restoreAll = () => { const b = read('dj-before'), has = id => G.list.some(s => s.id === id); G.sub = Object.fromEntries(Object.entries(b.sub || {}).filter(([, id]) => has(id))); G.deck = (b.deck || G.deck).map(d => own(d) && !has(d) ? null : d); keep(); write('dj-sub', G.sub); try { localStorage.removeItem('dj-before'); } catch (e) {} };
  /* do two songs fit together? BPM up to 3 apart and the same or a neighbouring key: yes, bpm, key, or ? when the key is not known */
  G.fits = (a, b) => Math.abs(a.bpm - b.bpm) > 3 ? 'bpm' : !a.key || !b.key ? '?' : /^(same|ok)$/.test(window.SETS.relation(a.key, b.key)) ? 'yes' : 'key';
  const info = id => { const s = own(id) && G.list.find(x => x.id === id), t = id && !own(id) && window.Synth.TRACKS[id.slice(2)]; return s ? { name: s.name, bpm: s.bpm, key: s.key || '' } : t ? { name: t.title, bpm: REF, key: t.key } : null; };
  /* tracks that work together: all 174 BPM in F minor (4A), according to Beatport or Tunebat, December 2026 */
  G.TIPS = ['Sub Focus & Wilkinson: Illuminate (Extended Mix)', 'Chase & Status, Bou: Baddadan (Extended Mix)', 'Sub Focus: Rock It (Wilkinson Remix)', 'Sub Focus & Wilkinson: Enter Night', 'Wilkinson: Take You Higher'];
  /* keys that go with this one, with the names shops use */
  G.around = k => { const n = parseInt(k), l = k.slice(-1), w = x => (x + 11) % 12 + 1, N = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], name = q => { const i = parseInt(q), a = q.slice(-1) === 'A'; return N[(((i - 8) * 7 + (a ? 9 : 0)) % 12 + 12) % 12] + (a ? ' Minor' : ' Major'); }; return [k, w(n - 1) + l, w(n + 1) + l, n + (l === 'A' ? 'B' : 'A')].map(q => `${q} (${name(q)})`); };
  /* what plays on the decks, and what plays with a practice track (sub: the songs that stand in) */
  G.sides = () => [0, 1].map(i => info(G.side(i) || 'c:' + G.pair()[i])); G.mate = (c, sub = G.sub) => { const m = 'c:' + MATE[c.slice(2)]; return info(sub[m]) || info(m); };
  /* which own song plays on deck i, or in cheat sheet r */
  G.side = (i, r) => { const has = x => G.list.some(s => s.id === x) ? x : null; return has(r && G.use[r] && G.use[r][i]) || (own(G.deck[i]) ? has(G.deck[i]) : has(G.sub['c:' + G.pair()[i]])); };
  G.get = async (i, r) => { await G.ready; const id = G.side(i, r), s = id && !(i && G.side(0, r) === id) && G.list.find(x => x.id === id); if (!s) return null; try { return await G.track(s); } catch (e) { return null; } };
  G.analyse = analyse; G.keyOf = keyOf;
})();
