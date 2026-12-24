/* Marker guide for your own song: plays every place and asks whether it fits. Missions, demos and Freestyle all run on the markers. */
(function () {
  'use strict';
  const A = window.APP, U = window.SimU, G = window.Songs, { h } = window.W, { btn, hw } = A;
  const MK = [['intro', 'Intro', '#8be63f'], ['drop', 'Drop', '#ff9a3d'], ['drop2', 'Drop 2', '#ff9a3d'], ['outro', 'Outro', '#6db4ff']];
  const Q = [
    { k: 'beat', t: 'Slyšíš vysoký klik na první dobu?', s: 'Patří na kick, od kterého bys začal počítat: 1, 2, 3, 4. V lupě je to červená čára.' },
    { k: 'intro', t: 'Začínají na cinknutí bicí?', s: 'Tady track pustíš, když ho mícháš od začátku. Když bicí hrají hned, nech to na taktu 1.' },
    { k: 'drop', t: 'Přišel drop přesně na cinknutí?', s: 'Drop je místo, kde naskočí basa naplno. V lupě vyskočí modrá přesně u vlajky.' },
    { k: 'drop2', t: 'Přišel na cinknutí druhý drop?', s: 'Většina DnB tracků ho má po dalším build-upu.', no: 'Našel jsem jen jeden drop. Má song i druhý?' },
    { k: 'outro', t: 'Začíná na cinknutí outro?', s: 'Drop skončil a hrají hlavně bicí. Tady budeš míchat ven.' }];
  window.MARKS = (box, s, ctx) => {
    let ns = [], raf = 0, on = false, step = s.ok ? -1 : 0, heard = false, dead = false, run = 0, pos = null; s.intro = s.intro || 0;
    const bar = () => 240 / s.bpm, total = () => Math.floor((s.dur - s.t0) / bar() + .05), save = () => { clearTimeout(save.t); save.t = setTimeout(() => G.save(s), 300); };
    const hd = h('div', 'sng-h'), del = btn('Odebrat', '', () => { if (del.dataset.a) { stop(); G.remove(s); ctx.gone(); } else { del.dataset.a = 1; del.textContent = 'Opravdu odebrat?'; } }), nm = h('h2', '', s.name); nm.dataset.raw = 1; del.dataset.del = 1; window.KEYS.hint(del, 'Delete');
    /* the key is an estimate from the sound, or it comes from rekordbox; it can be corrected here */
    const kl = h('label', 'sng-k', 'Key'), ks = h('select'); const ke = h('em', '', 'odhad'), kd = () => { ks.value = s.key || ''; ke.hidden = !s.kd; }; kl.title = 'Key odhaduju ze zvuku, můžu se splést. Najdeš ho i v rekordboxu ve sloupci Key.'; ks.append(new Option('neznám', '')); for (let i = 1; i <= 12; i++) for (const l of 'AB') ks.append(new Option(i + l, i + l)); kd(); ks.onchange = () => { s.key = ks.value; s.kd = false; kd(); G.save(s); ctx.ok(); }; kl.append(ks, ke); hd.append(nm, kl, del);
    const wv = h('div', 'sng-w'), cv = h('canvas'), head = h('i', 'sng-p'), mk = {}, wz = h('div', 'mk'); wv.append(cv, head); head.hidden = true;
    /* the magnifier around the marker: dimmed before it, full colour after it, so a jump of the bass is seen right at the flag. Red lines are first beats, like in rekordbox.
       A click moves the marker to that bar; with the question about the first beat it moves the grid to that beat. Zoom with + and −, the wheel or the keys. */
    const ZS = [16, 8, 4, 2, 1], zw = h('div', 'mk-z'), zc = h('canvas'), zf = h('span', 'mk-zf'), zp = h('i', 'sng-p'), zt = h('b', 'mk-zt'), zb = h('div', 'mk-zb'), zoom = { mark: 2, beat: 4 }; let zk = null, zq = 0;
    const kind = () => zk === 'beat' ? 'beat' : 'mark', Z = () => ZS[zoom[kind()]], mid = k => k === 'beat' ? s.drop : s[k], look = d => { const n = zoom[kind()] + d; if (!zk || !ZS[n]) return; zoom[kind()] = n; lens(zk); };
    [['−', -1, 'Oddálit'], ['+', 1, 'Přiblížit']].forEach(([t, d, n]) => { const b = btn(t, '', () => look(d)); b.setAttribute('aria-label', n); b.title = n; b.dataset.zoom = (d > 0 ? '+' : '') + d; zb.append(b); });
    zw.append(zc, zf, zp, zt, zb); zw.hidden = zp.hidden = true; zt.setAttribute('aria-hidden', 'true'); box.append(hd, wv, zw, wz); zc.addEventListener('wheel', e => { e.preventDefault(); look(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    zc.onclick = e => { const R = zc.getBoundingClientRect(), d = ((e.clientX - R.left) / R.width * 2 - 1) * Z(); if (zk === 'beat') grid(((Math.round(d * 4) % 4) + 4) % 4 * bar() / 4); else { put(zk, s[zk] + d); if (step >= 0) again(); } };
    /* moves the first beat, always within the first bar */
    const grid = d => { let v = s.t0 + d; if (v < 0) v += bar(); if (v >= bar() && d > 0 && s.t0 < bar()) v -= bar(); s.t0 = v; save(); if (zk) lens(zk); again(); };
    async function lens(k) {
      zk = k && mid(k) != null ? k : null; zw.hidden = !zk; if (!zk) return; const me = ++zq, at = mid(k), [, n, col] = MK.find(q => q[0] === k) || [0, '1', '#ff5a5a'], w = zc.clientWidth, H = zc.clientHeight, r = devicePixelRatio || 1, g = zc.getContext('2d'), z = Z(), P = w / (2 * z); if (!w) return;
      zf.textContent = n; zf.style.background = col; [...zb.children].forEach(b => { b.disabled = !ZS[zoom[kind()] + +b.dataset.zoom]; });
      const base = () => { zc.width = w * r; zc.height = H * r; g.scale(r, r); g.fillStyle = '#07130c'; g.fillRect(0, 0, w, H); if (k !== 'beat') { g.globalAlpha = .16; g.fillStyle = col; g.fillRect(w / 2, 0, w / 2, H); g.globalAlpha = 1; } };
      if (zc.dataset.id !== s.id + k) { base(); zc.dataset.id = s.id + k; } let b; try { b = await G.decode(s); } catch (e) { return; } if (dead || me !== zq || !zc.isConnected) return;
      const d = b.getChannelData(0), sr = b.sampleRate, a = (s.t0 + (at - z) * bar()) * sr, q = 2 * z * bar() * sr / w, kl = 1 - Math.exp(-2 * Math.PI * 140 / sr), L = new Float32Array(Math.ceil(w)), M = new Float32Array(L.length); let l1 = 0, l2 = 0, ml = 1e-6, mm = 1e-6;
      for (let x = 0; x < L.length; x++) { let l = 0, m = 0, c = 0; for (let i = Math.max(0, Math.floor(a + x * q)), e = Math.min(d.length, Math.floor(a + (x + 1) * q)); i < e; i++) { const v = d[i]; l1 += (v - l1) * kl; l2 += (l1 - l2) * kl; l += l2 * l2; m += (v - l2) * (v - l2); c++; } L[x] = c ? Math.sqrt(l / c) : 0; M[x] = c ? Math.sqrt(m / c) : 0; ml = Math.max(ml, L[x]); mm = Math.max(mm, M[x]); }
      base(); for (let x = 0; x < L.length; x++) { g.globalAlpha = x < w / 2 && k !== 'beat' ? .45 : 1; const l = L[x] / ml * (H - 30), m = M[x] / mm * (H - 30) * .8; g.fillStyle = '#ffa51f'; g.fillRect(x, H - m, 1, m); g.fillStyle = '#2f7dff'; g.fillRect(x, H - l, 1, l); }
      g.globalAlpha = 1; g.font = '800 13px Nunito, sans-serif'; for (let i = 1; i < 2 * z * 4; i++) { const x = Math.round(i * P / 4), n = at - z + i / 4; if (n < 0 || (i === z * 4 && k !== 'beat')) continue; if (i % 4) { if (P < 60) continue; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, 0, 1, 9); g.fillRect(x, H - 9, 1, 9); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, 9, 1, H - 18); continue; } g.fillStyle = '#ff4646'; g.fillRect(x - 1, 0, 2, H); if (i !== z * 4 && (P > 60 || n % 4 === 0)) { g.fillStyle = '#fff'; g.fillText(String(n + 1), x + 6, 14); } }
      if (k !== 'beat') { g.fillStyle = '#fff'; g.fillRect(Math.round(w / 2) - 1, 0, 3, H); }
    }
    /* while it plays: bars left, then beats 4 3 2 1, then the name of the marker and the flag blinks */
    function count() {
      if (!zk || pos == null) return; const m = s.t0 + mid(zk) * bar(), left = (m - pos) / bar(), f = .5 - left / (2 * Z()), n = Math.ceil(left - .001); zp.hidden = f < 0 || f > 1; zp.style.left = f * 100 + '%'; if (zk === 'beat') return;
      const t = left > 1 ? `${n} ${n < 5 ? 'takty' : 'taktů'}` : left > 0 ? String(Math.ceil(left * 4 - .001)) : left > -2 ? MK.find(q => q[0] === zk)[1] + '!' : '', hit = left <= 0 && left > -1; if (zt.dataset.t !== t) { zt.dataset.t = t; zt.textContent = t; } zw.classList.toggle('hit', hit); mk[zk].classList.toggle('hit', hit);
    }
    /* the order of the markers has to hold: intro, drop, drop 2, outro */
    const put = (k, v) => { v = Math.round(v); if (k === 'intro') v = Math.max(0, Math.min(v, s.drop - 8)); if (k === 'drop') v = Math.max(1, Math.min(v, (s.drop2 || s.outro) - 4)); if (k === 'drop2') v = Math.max(s.drop + 4, Math.min(v, s.outro - 4)); if (k === 'outro') v = Math.max((s.drop2 || s.drop) + 4, Math.min(v, total() - 1)); s[k] = v; if (s.intro > s.drop - 8) s.intro = Math.max(0, s.drop - 8); save(); paint(); };
    MK.forEach(([k, n, c]) => { const b = h('button', 'sng-m', n); b.dataset.k = n; b.style.background = c; mk[k] = b; wv.append(b); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); const R = cv.getBoundingClientRect(); b.onpointermove = ev => put(k, ((ev.clientX - R.left) / R.width * s.dur - s.t0) / bar()); b.onpointerup = () => { b.onpointermove = null; const i = Q.findIndex(q => q.k === k); if (step === i) again(); }; }; b.onkeydown = e => { if (e.key === 'ArrowLeft') put(k, s[k] - 1); if (e.key === 'ArrowRight') put(k, s[k] + 1); }; });
    cv.onclick = e => { const R = cv.getBoundingClientRect(); play(Math.max(0, (e.clientX - R.left) / R.width * s.dur), 32 * bar()); };
    function paint() {
      if (!cv.isConnected) return; const w = cv.clientWidth, H = cv.clientHeight, r = devicePixelRatio || 1; cv.width = w * r; cv.height = H * r; const g = cv.getContext('2d'); g.scale(r, r); g.fillStyle = '#07130c'; g.fillRect(0, 0, w, H); const n = s.wave.length / 2;
      for (let x = 0; x < w; x++) { const i = Math.floor(x / w * n), l = s.wave[i * 2] / 255 * H * .8, a = s.wave[i * 2 + 1] / 255 * H * .8; g.fillStyle = '#ffa51f'; g.fillRect(x, H - a, 1, a); g.fillStyle = '#2f7dff'; g.fillRect(x, H - Math.min(l, a), 1, Math.min(l, a)); }
      MK.forEach(([k]) => { mk[k].hidden = s[k] == null; mk[k].classList.toggle('cur', step >= 0 && Q[step].k === k); if (s[k] != null) mk[k].style.left = (s.t0 + s[k] * bar()) / s.dur * 100 + '%'; }); if (zk) lens(zk); const w2 = wz.querySelector('.mk-w'); if (w2 && step > 0 && s[Q[step].k] != null) w2.textContent = `Takt ${s[Q[step].k] + 1}`;
    }
    function stop() { run++; cancelAnimationFrame(raf); ns.forEach(n => { try { n.stop(); } catch (e) {} }); ns = []; on = false; pos = null; head.hidden = zp.hidden = true; zt.textContent = zt.dataset.t = ''; zw.classList.remove('hit'); for (const k in mk) mk[k].classList.remove('hit'); const b = wz.querySelector('.mk-p'); if (b) b.textContent = step < 0 ? 'Poslechnout' : heard ? 'Pustit znovu' : 'Pustit'; }
    /* from and len in seconds of the song; tick(from, to) returns clicks [time, pitch, volume] */
    async function play(from, len, ticks = [], end) {
      stop(); const me = ++run, ac = U.audio(); ac.resume(); let b; try { b = await G.decode(s); } catch (e) { const q = wz.querySelector('.mk-s'); if (q) q.textContent = 'Song se nepodařilo načíst.'; return; } if (dead || me !== run) return; on = true; const t = ac.currentTime + .1, src = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .6; src.buffer = b; src.connect(g); g.connect(ac.vol); src.start(t, from, len); ns.push(src);
      ticks.forEach(([x, f, v]) => { if (x < from - .01 || x > from + len) return; const at = t + x - from, o = ac.createOscillator(), q = ac.createGain(), d = f > 2200 ? .35 : .05; o.frequency.value = f; q.gain.setValueAtTime(v, at); q.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(q); q.connect(ac.vol); o.start(at); o.stop(at + d + .01); ns.push(o); });
      const pb = wz.querySelector('.mk-p'); if (pb) pb.textContent = 'Zastavit'; head.hidden = false; const loop = () => { raf = requestAnimationFrame(loop); pos = from + Math.max(0, ac.currentTime - t); head.style.left = pos / s.dur * 100 + '%'; count(); if (pos > from + len) { stop(); if (end) end(); } }; loop();
    }
    const beats = (a, b) => { const o = [], bt = bar() / 4; for (let k = Math.ceil((a - s.t0) / bt - .01); k * bt + s.t0 < b; k++) o.push([s.t0 + k * bt, ((k % 4) + 4) % 4 === 0 ? 2000 : 1100, .5]); return o; };
    /* clicks all the way to the marker: bars higher, the last four beats louder, the marker rings */
    const lead = () => window.SET.get('lead') || 4, into = (f, m) => { const o = [[m, 2600, .6]], bt = bar() / 4; for (let i = 1; m - i * bt >= f - .01; i++) o.push([m - i * bt, i % 4 ? 1100 : 1500, i < 5 ? .38 : .2]); return o; };
    /* Listen: goes through all markers one after another */
    function tour(i = 0) { const L = MK.filter(([k]) => s[k] != null), tx = wz.querySelector('.mk-s'), M = L[i]; lens(M && M[0]); paint(); if (!M) return; MK.forEach(([k]) => mk[k].classList.toggle('cur', k === M[0])); const m = s.t0 + s[M[0]] * bar(), f = Math.max(0, m - 4 * bar()); if (tx) tx.textContent = `Teď: ${M[1]}, takt ${s[M[0]] + 1}. Cinkne přesně na značce.`; play(f, m - f + 4 * bar(), into(f, m), () => tour(i + 1)); }
    function again() {
      const k = Q[step].k; heard = true; paint(); if (k === 'beat') { const f = Math.max(0, s.t0 + Math.max(0, s.drop - lead()) * bar()), n = (lead() + 8) * bar(); play(f, n, beats(f, f + n)); return; }
      if (s[k] == null) return; const m = s.t0 + s[k] * bar(), f = Math.max(0, m - lead() * bar()); play(f, m - f + 6 * bar(), into(f, m));
    }
    const next = () => { stop(); if (step === Q.length - 1) { step = -1; s.ok = true; G.save(s); ctx.ok(); view(); return; } step++; view(); if (s[Q[step].k] != null) again(); };
    const play1 = b => { b.dataset.key = 'space'; return window.KEYS.hint(b, 'mezerník'); }, by = (b, n) => { b.dataset.mv = n; return b; };
    function view() {
      heard = step > 0; wz.replaceChildren(); lens(step < 0 ? null : Q[step].k); if (step < 0) { sum(); paint(); return; } const q = Q[step], none = q.k === 'drop2' && s.drop2 == null, dots = h('div', 'mk-d'); Q.forEach((x, i) => dots.append(h('i', i < step ? 'past' : i === step ? 'cur' : ''))); const tp = h('div', 'mk-t'); tp.append(h('span', 'mk-n', `${step + 1} z ${Q.length}`), dots);
      const r1 = h('div', 'row'), r2 = h('div', 'mk-f'); wz.append(tp, h('h3', '', none ? q.no : q.t), h('p', 'mk-s', none ? 'Klikni do vlny a poslechni si zbytek songu.' : q.s), r1, r2);
      const pl = hw(btn(heard ? 'Pustit znovu' : 'Pustit', 'mk-p huge' + (heard ? '' : ' pri'), () => { if (on) { stop(); return; } again(); pl.classList.remove('pri'); ok.classList.add('pri'); }), 'load1'), ok = hw(btn(none ? 'Nemá' : step ? 'Sedí' : 'Sedí, dál', 'huge' + (heard || none ? ' pri' : ''), next), 'load2');
      if (none) { r1.append(ok, btn('Má, ukážu kde', 'huge', () => { s.drop2 = 0; put('drop2', Math.min(s.drop + 64, s.outro - 4)); view(); again(); })); return; }
      r1.append(play1(pl), ok); if (q.k === 'drop2') r1.append(btn('Druhý drop nemá', '', () => { s.drop2 = null; save(); next(); }));
      const ld = h('div', 'mk-l'), ls = h('div', 'fs-s'); [4, 8, 16, 32].forEach(n => { const b = btn(String(n), '', () => { window.SET.set('lead', n); [...ls.children].forEach(x => x.setAttribute('aria-pressed', x === b)); again(); }); b.setAttribute('aria-pressed', lead() === n); ls.append(b); }); ld.append(h('span', '', 'Pustit o kolik taktů dřív:'), ls); wz.append(ld);
      if (q.k === 'beat') {
        const bpm = h('input'), bl = h('label', '', 'BPM'); bpm.type = 'number'; bpm.step = '.01'; bpm.min = 120; bpm.max = 200; bpm.value = s.bpm; bpm.id = 'sbpm'; bl.htmlFor = 'sbpm'; const mv = d => () => grid(d);
        bpm.onchange = () => { const v = parseFloat(bpm.value); if (v >= 120 && v <= 200) { s.t0 %= 240 / v; s.bpm = v; save(); lens(zk); again(); } bpm.value = s.bpm; }; r2.append(h('span', '', 'Vysoký klik je na jiné době:'), btn('Posunout o dobu', '', () => mv(bar() / 4)()), h('span', '', 'Klik je vedle bicích:'), by(btn('Dřív', '', mv(-.01)), -1), by(btn('Později', '', mv(.01)), 1), bl, bpm);
      } else {
        const mv = d => by(btn((d > 0 ? '+' : '−') + Math.abs(d), '', () => { put(q.k, s[q.k] + d); again(); }), d), tap = btn('Teď!', 'mk-x', () => { if (pos == null) { again(); return; } put(q.k, (pos - .12 - s.t0) / bar()); again(); }); r2.append(h('span', '', 'Nesedí? Klikni v lupě na správný takt, nebo posuň:'), mv(-8), mv(-1), h('b', 'mk-w', ''), mv(1), mv(8), h('span', '', 'nebo klikni do vlny a v tu chvíli zmáčkni'), tap);
      } paint();
    }
    /* in which cheat sheets the song plays, and on which side */
    function uses() {
      const d = h('details', 'mk-u'), g = h('div', 'mk-ug'), D = window.DEMO.RECIPES, m = { intro: s.intro || 0, drop: s.drop, drop2: s.drop2 || s.drop, outro: s.outro, total: total() }; d.append(h('summary', '', 'Vybrat taháky, ve kterých hraje'), g); d.open = Object.values(G.use).some(u => u.includes(s.id)); window.CONTENT.RECIPES.forEach(r => { const x = h('div', 'mk-ur'); x.append(h('span', '', r.name)); ['L', 'P'].forEach((t, i) => { const q = h('button', 'sng-d d' + i, t), ok = !!(i ? D[r.id].fb : D[r.id].fa)(m); q.disabled = !ok; q.title = ok ? (i ? 'Hraje jako B' : 'Hraje jako A') : 'Na tohle má song málo taktů'; q.setAttribute('aria-label', `${r.name}: ${q.title}`); const up = () => q.setAttribute('aria-pressed', !!(G.use[r.id] && G.use[r.id][i] === s.id)); up(); q.onclick = () => { G.setUse(r.id, i, s.id); [...g.querySelectorAll('.sng-d')].forEach(b => b.up()); }; q.up = up; x.append(q); }); g.append(x); }); return d;
    }
    function sum() {
      const todo = G.list.find(x => !x.ok && x !== s), i = G.deck.indexOf(s.id), m = [s.intro ? `intro na taktu ${s.intro + 1}` : '', `drop na taktu ${s.drop + 1}`, s.drop2 ? `druhý na ${s.drop2 + 1}` : '', `outro na ${s.outro + 1}`].filter(Boolean).join(', '); wz.append(h('h3', '', 'Song je připravený'), h('p', 'mk-s', `${s.bpm} BPM, ${m}. ${i < 0 ? 'Aby hrál místo cvičného, dej mu vlevo L nebo P.' : `V misích a ukázkách hraje ${i ? 'vpravo jako B' : 'vlevo jako A'}.`}`)); const r = h('div', 'row');
      if (todo) r.append(hw(btn('Další song', 'pri huge', () => ctx.go(todo.id)), 'load2')); r.append(play1(btn('Poslechnout', 'mk-p ' + (todo ? 'huge' : 'pri huge'), () => { if (on) { stop(); paint(); return; } heard = false; tour(); })), btn('Tahák', 'huge', () => { const r = Object.keys(G.use).find(k => G.use[k].includes(s.id)); if (!r && G.deck.indexOf(s.id) < 0) G.assign(1, s.id); A.go('cheatsheet/' + (r || 'drop')); }), btn('Freestyle', 'huge', () => A.go('freestyle')), btn('Projít značky znovu', '', () => { step = 0; view(); })); if (i < 0 && G.plan().some(p => p[1] === s)) r.append(btn('Nahradit cvičné tracky', '', () => ctx.go('>all'))); wz.append(r, uses(), h('p', 'mut', s.rb ? 'Grid a cues jsou z rekordboxu. Klikni do vlny a poslechni si kterékoli místo.' : 'Klikni do vlny a poslechni si kterékoli místo. Značky můžeš chytit a posunout.'));
    }
    view(); requestAnimationFrame(paint); return { stop: () => stop(), key: kd, kill() { stop(); dead = true; } };
  };
})();
