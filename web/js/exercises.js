/* More exercise types for game.js. Each one gets ctx with what it needs and answers through good, miss or no. */
window.EXTRA = c => {
  'use strict';
  const { h, btn, body, MI, U, board, acts, padOpts, padHot, shuffle, plural, sfx, miss, no } = c, live = () => c.q(), space = id => /^space$|\.play$/.test(id), on = () => MI.state === 'on';
  /* drums from the synth, made once */
  let kit; const drums = () => { if (kit) return kit; const ac = U.audio(), K = window.Synth.kit, mk = (...ch) => { const b = ac.createBuffer(ch.length, ch[0].length, 44100); ch.forEach((x, i) => b.copyToChannel(x, i)); return b; }; return kit = [mk(K.kick(false)), mk(...K.snare(K.rng(3), K.DR.liquid.snare))]; };
  const hitS = (lane, at, g = .8) => { const ac = U.audio(), s = ac.createBufferSource(), v = ac.createGain(); v.gain.value = g; s.buffer = drums()[lane]; s.connect(v); v.connect(ac.vol); s.start(at); return s; };
  const click = (at, hi, g = .3) => { const ac = U.audio(), o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = hi ? 1900 : 1200; v.gain.setValueAtTime(g, at); v.gain.exponentialRampToValueAtTime(.001, at + .05); o.connect(v); v.connect(ac.vol); o.start(at); o.stop(at + .06); return o; };
  const kill = ns => { ns.forEach(n => { try { n.stop(); } catch (e) {} n.disconnect(); }); ns.length = 0; }, key = b => window.KEYS.hint(b, 'mezerník'), play = (t, f) => key(btn(on() ? `${t} (PLAY)` : t, 'pri huge', f));
  /* PLAY starts it, after that you answer */
  async function tracks(b, from, to) { const t = b.textContent; b.textContent = 'Chvilku…'; const d = await U.duo(null, from, to); b.textContent = t; return d; }

  return {
    /* rhythm: listen and tap. lane = a single row (metronome), mute = the click is silent while tapping */
    rhythm(e) {
      const L = e.listen || 2, N = e.play || 2, st = 60 / e.bpm / 4, one = !e.snare.length || !e.kick.length, rows = one ? [e.kick.length ? 0 : 1] : [0, 1], pat = [e.kick, e.snare], nm = ['Kick', 'Snare'];
      const say = h('p', 'rh-s', 'Dva takty poslouchej, pak hraj ty.'), grid = h('div', 'rh'), cells = []; rows.forEach(r => { const row = h('div', 'rh-r r' + r); row.append(h('b', '', e.lane ? 'Klik' : nm[r])); const cs = []; for (let i = 0; i < 16; i++) { const x = h('i', pat[r].includes(i) ? 'on' : ''); if (i % 4 === 0) x.classList.add('b'); cs.push(x); row.append(x); } cells[r] = cs; grid.append(row); });
      const go = play('Začít', () => run()), pads = h('div', 'rh-p'); rows.forEach((r, i) => { const b = h('button', 'op'); b.dataset.pad = i; const l = h('b', '', 'AB'[i]); l.style.background = U.CUE_COL[i]; b.append(l, h('span', '', e.lane ? 'Ťuk' : nm[r])); b.onpointerdown = ev => { ev.preventDefault(); tap(i); }; pads.append(b); }); pads.hidden = true; body.append(say, grid, go, pads);
      let ns = [], t0 = 0, raf = 0, hits = [], going = false; const stop = () => { cancelAnimationFrame(raf); kill(ns); going = false; }; c.off(stop);
      function run() { if (going || !live()) return; const ac = U.audio(); ac.resume(); drums(); going = true; hits = []; go.hidden = true; pads.hidden = false; grid.querySelectorAll('.hit,.bad').forEach(x => x.classList.remove('hit', 'bad')); t0 = ac.currentTime + .15; for (let b = 0; b < L + N; b++) { for (let q = 0; q < 4; q++) if (b < L || !e.mute) ns.push(click(t0 + (b * 16 + q * 4) * st, !q, e.lane ? .5 : .25)); if (b < L && !e.lane) rows.forEach(r => pat[r].forEach(s => ns.push(hitS(r, t0 + (b * 16 + s) * st)))); } draw(); }
      function draw() { raf = requestAnimationFrame(draw); const x = (U.audio().currentTime - t0) / st, b = Math.floor(x / 16); grid.querySelectorAll('.now').forEach(i => i.classList.remove('now')); if (x >= 0 && b < L + N) rows.forEach(r => cells[r][Math.floor(x) % 16].classList.add('now')); const mine = b >= L; grid.classList.toggle('mine', mine); const t = mine ? 'Teď ty!' : b === L - 1 ? `Připrav se: ${4 - Math.floor(x % 16 / 4)}` : 'Poslouchej'; if (say.dataset.t !== t) { say.dataset.t = t; say.textContent = t; } if (x > (L + N) * 16 + 1) { stop(); judge(); } }
      function tap(i) { if (!live()) return; if (!going) { run(); return; } const r = rows[Math.min(i, rows.length - 1)], ac = U.audio(), x = ac.currentTime - t0; if (!e.lane) hitS(r, ac.currentTime); if (x < (L * 16 - 2) * st) return; hits.push([x, r]); cells[r][((Math.round(x / st) % 16) + 16) % 16].classList.add('hit'); }
      function judge() {
        const want = []; for (let b = L; b < L + N; b++) rows.forEach(r => pat[r].forEach(s => want.push([(b * 16 + s) * st, r]))); const near = (w, o) => { let k = -1, m = 9; hits.forEach((x, i) => { const d = Math.abs(x[0] - o - w[0]); if (x[1] === w[1] && d < m) { m = d; k = i; } }); return [k, m]; };
        /* the constant delay of the sound card and the hand is subtracted, only regularity is judged */
        const ds = want.map(w => { const [k, m] = near(w, 0); return m < Math.min(.22, 60 / e.bpm * .45) ? hits[k][0] - w[0] : null; }).filter(x => x != null).sort((a, b) => a - b), off = ds.length ? Math.max(-.16, Math.min(.16, ds[ds.length >> 1])) : 0, used = new Set(); let ok = 0, sum = 0; want.forEach(w => { const [k, m] = near(w, off); if (k >= 0 && !used.has(k) && m < Math.min(.12, 60 / e.bpm * .3)) { used.add(k); ok++; sum += m; } }); const more = hits.length - used.size, ms = Math.round(sum / Math.max(1, ok) * 1000);
        if (ok >= want.length * .8 && more <= Math.max(1, want.length * .15)) { c.good(`Trefil jsi ${ok} z ${want.length}, v průměru ${ms} ms vedle.`); return; }
        const t = !hits.length ? 'Neslyšel jsem žádné ťuknutí.' : more > want.length * .15 && ok >= want.length * .8 ? 'Ťukáš víc, než máš.' : `Sedělo ${ok} z ${want.length}.`; miss(); sfx('no'); say.dataset.t = ''; say.textContent = t + ' Zkus to znovu, klidně si počítej nahlas.'; go.textContent = on() ? 'Znovu (PLAY)' : 'Znovu'; go.hidden = false; pads.hidden = true; if (++tries > 2) { const b = btn('Nechat na později', '', () => c.later()); if (!body.querySelector('.rh-l')) { b.classList.add('rh-l'); body.append(b); } }
      }
      let tries = 0; c.hot((t, id) => { if (t !== 'press') return; const m = id.match(/pad(\d)$/); if (m) { if ((+m[1] - 1) % 4 < 2) tap((+m[1] - 1) % 4); } else if (id === 'space') tap(0); else if (/play$/.test(id) && !going) run(); }); MI.blink(['L.play']);
    },

    /* counting in the dark: the counter goes out, with e.music the track keeps playing. After two misses the counter stays on, after three the exercise can be left. */
    dark(e) {
      const n = e.target - e.from, intro = e.music ? `Hudba hraje celou dobu. Počítadlo po ${e.hear} taktech zhasne, dál počítáš ty.` : `Prvních ${e.hear} ${plural(e.hear, 'takt', 'takty', 'taktů')} uslyšíš, zbytek počítáš v hlavě.`;
      const big = h('div', 'pbig', '–'), say = h('p', 'rh-s', intro), go = play('Pustit hudbu', () => run()), now = key(btn('Teď!', 'pri huge', () => hit())), skip = btn('Nechat na později', '', () => { stop(); c.later(); }); now.hidden = skip.hidden = true; body.append(say, big, go, now, skip);
      let ns = [], t0 = 0, raf = 0, tm = 0, busy = false, going = false, g, dead = false, tries = 0, missed = -1e9; const stop = () => { going = false; cancelAnimationFrame(raf); clearTimeout(tm); kill(ns); }; c.off(() => { dead = true; stop(); }); const at = () => (U.audio().currentTime - t0) / U.BAR, show = t => { if (big.dataset.t !== t) { big.dataset.t = t; big.textContent = t; } };
      async function run() {
        if (busy || going || !live() || performance.now() - missed < 350) return; busy = true; stop(); const ac = U.audio(); ac.resume(); const d = await tracks(go, e.from, e.target); busy = false; if (dead || !live()) return;
        going = true; go.hidden = skip.hidden = true; now.hidden = false; say.textContent = tries > 1 ? `Počítadlo svítí celou dobu. Zmáčkni PLAY, jakmile ukáže ${n + 1}.` : intro;
        const s = ac.createBufferSource(); g = ac.createGain(); s.buffer = d[e.track].buf; s.connect(g); g.connect(ac.vol); t0 = ac.currentTime + .06; g.gain.setValueAtTime(.7, t0); if (!e.music) { g.gain.setValueAtTime(.7, t0 + e.hear * U.BAR - .02); g.gain.linearRampToValueAtTime(0, t0 + e.hear * U.BAR + .02); } s.start(t0, d[e.track].at(e.from)); ns.push(s); draw();
      }
      function draw() { raf = requestAnimationFrame(draw); const b = at(); show(tries > 1 || b < e.hear ? String(Math.min(n + 1, Math.max(1, Math.floor(b) + 1))) : '?'); if (b > n + 2) { stop(); fail('Uteklo ti to.', 'Počítej nahlas: jedna, dva, tři, čtyři, dva, dva, tři, čtyři. První číslo je takt.'); } }
      /* with music the drop can be heard, so late counts less than early: whoever waits for it is late */
      function hit() {
        if (!live() || !going) return; const o = (at() - n) * 4, a = Math.abs(o), dark = at() > e.hear; going = false; cancelAnimationFrame(raf);
        if (dark) { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(.7, U.audio().currentTime, .03); tm = setTimeout(stop, 2500); } else stop();
        if (e.music ? o > -1 && o < .5 : a < .6) { c.good(a < .2 ? e.music ? 'Úplně přesně. Takty máš v hlavě.' : 'Úplně přesně. Bez jediného zvuku.' : a < .5 ? 'Tohle je pod půl doby. Q by to srovnalo.' : o < 0 ? 'Kousek brzo, ale takty máš spočítané správně.' : 'Kousek pozdě, ale takty máš spočítané správně.'); return; }
        const r = Math.max(1, Math.round(a)); fail(`O ${r} ${plural(r, 'dobu', 'doby', 'dob')} ${o < 0 ? 'brzo' : 'pozdě'}.`, 'Počítej nahlas a klepej si nohou. Ta čas drží líp než hlava.');
      }
      function fail(t, tip) { miss(); sfx('no'); tries++; missed = performance.now(); show('–'); say.textContent = t + ' ' + (tries > 1 ? 'Teď ti počítadlo nechám svítit.' : tip); go.textContent = on() ? 'Znovu (PLAY)' : 'Znovu'; go.hidden = false; now.hidden = true; skip.hidden = tries < 3; }
      c.hot((t, id) => { if (t === 'press' && space(id)) going ? hit() : run(); }); MI.blink(['L.play']);
    },

    /* what changed? touch it */
    knob(e) {
      const go = play('Pustit ukázku', () => run()), top = h('div', 'row'), say = h('p', 'rh-s', 'Něco se změní. Sáhni na ovladač, který to udělal.'); top.append(go, say); body.append(top); let x, tm, busy = false, dead = false, heard = false; const stop = () => { clearInterval(tm); if (x) { x.src.stop(); x.out.disconnect(); x = null; } }; c.off(() => { dead = true; stop(); });
      const f = board({ live: on(), on: acts(id => { if (!live() || !heard || (/play$/.test(id) && e.ctl !== id)) return; const k = id.replace(/2$/, '1').replace(/^R\./, 'L.'); if (k === e.ctl) { f.flash(id, true); stop(); c.good(e.why); return; } if (!/^(trim|hi|mid|low|cfx|fader)\d$|^fxon$/.test(id)) return; f.flash(id, false); miss(); sfx('no'); note.textContent = `To je ${window.FLX4info(id)[0]}. Pusť si to znovu.`; if (++bad > 1) f.highlight([e.ctl]); }) }); let bad = 0; const note = h('p', 'fb bad'); body.append(note); f.svg.parentNode.classList.add('low');
      async function run() { if (busy) return; busy = true; stop(); const ac = U.audio(); ac.resume(); const d = await tracks(go, e.from, e.from + e.at + 5); busy = false; if (dead || !live()) return; x = window.Sim.mixer(); const t = ac.currentTime + .08; x.apply('fader1', 1); x.out.gain.value = .75; x.src = ac.createBufferSource(); x.src.buffer = d[e.track].buf; x.src.connect(x.ch[0].in); x.src.start(t, d[e.track].at(e.from)); let done = false; tm = setInterval(() => { const b = (ac.currentTime - t) / U.BAR + 1; if (!done && b >= e.at) { done = heard = true; if (e.ctl === 'fxon') { x.fx.on = true; x.setFx(); } else x.apply(e.ctl, e.to); } if (b > e.at + 5) stop(); }, 20); }
      go.addEventListener('click', () => { note.textContent = ''; }); c.also((t, id) => { if (t === 'press' && space(id)) run(); }); MI.blink(['L.play']);
    },

    /* the next track against the clock */
    pick(e) {
      const nm = t => `${t.n}: ${t.key}, energie ${t.e}${t.v ? ', vokál' : ''}`, idx = shuffle(e.opts.map((_, i) => i)), line = h('div', 'tline'), fill = h('i'), sec = e.sec + 7, t0 = performance.now(); line.append(fill); body.append(h('p', 'now-p', `Hraje ${nm(e.now)}`), line); const box = h('div', 'ops'); body.append(box);
      const iv = setInterval(() => { if (!live()) { clearInterval(iv); return; } const p = (performance.now() - t0) / 1000 / sec; fill.style.width = Math.max(0, 1 - p) * 100 + '%'; if (p >= 1) { clearInterval(iv); box.children[idx.indexOf(0)].classList.add('good'); no('Čas vypršel.', `Sedl by ${e.opts[0].n}. ${e.why}`); } }, 100); c.off(() => clearInterval(iv));
      const pick = i => { if (!live() || i >= idx.length) return; const ok = idx[i] === 0; box.children[i].classList.add(ok ? 'good' : 'bad'); if (!ok) box.children[idx.indexOf(0)].classList.add('good'); ok ? c.good(e.why) : no(`Správně je: ${e.opts[0].n}`, e.why); }; padOpts(box, idx.map(i => nm(e.opts[i])), pick); padHot(pick);
    },

    /* a mistake on the waveform: 32 bars, two decks */
    wave(e) {
      const cv = h('canvas', 'wv'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Dvě waveformy pod sebou'); body.append(cv); const W = 1040, H = 190; cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d'); g.scale(2, 2); g.fillStyle = '#07130c'; g.fillRect(0, 0, W, H);
      const X = 34, w = (W - X) / 128; [e.a, e.b].forEach((d, k) => { const y = 14 + k * 92, base = y + 66, off = (d.off || 0) * w; g.fillStyle = k ? '#6db4ff' : '#ff9a3d'; g.font = '900 20px Nunito'; g.fillText('AB'[k], 8, y + 42);
        for (let i = 0; i < 128; i++) { const bar = i / 4 + 1, low = d.low && bar >= d.low[0] && bar < d.low[1], v = Math.min(66, (d.level || 1) * (low ? 52 : 24) * (i % 2 ? .72 : 1)), x = X + i * w + off; if (x > W - 2) continue; g.fillStyle = '#ffa51f'; g.fillRect(x, base - v, w - 1.5, v); if (low) { g.fillStyle = '#2f7dff'; g.fillRect(x, base - v * .7, w - 1.5, v * .7); } g.fillStyle = '#fff'; g.fillRect(x, base - Math.min(14, v * .3), w - 1.5, Math.min(14, v * .3)); if (i % 4 === 0) { g.fillStyle = '#ff5a4a'; g.fillRect(x - 1, base - 66, 2, i % 64 === 0 ? 70 : 8); } }
        if (d.level > 1) { g.fillStyle = '#ff5a4a'; g.fillRect(X, base - 67, W - X, 2); } if (d.voc) { const a = X + (d.voc[0] - 1) * 4 * w, b = X + (d.voc[1] - 1) * 4 * w; g.fillStyle = '#c98bff'; g.fillRect(a, base + 4, b - a, 12); g.fillStyle = '#1a0a26'; g.font = '800 11px Nunito'; g.fillText(window.T('vokál'), a + 6, base + 14); } if (d.drop) { const x = X + (d.drop - 1) * 4 * w; g.fillStyle = '#ffd91a'; g.fillRect(x, y - 8, 3, 78); g.font = '900 13px Nunito'; g.fillText('DROP', x + 7, y + 2); } });
      body.append(h('p', 'mut', 'Modrá je basa. Červené čárky jsou takty, dlouhá značí frázi.')); c.T.choice({ opts: e.opts, why: e.why });
    },

    /* a series of yes or no sentences */
    blitz(e) {
      let i = 0, ok = 0, wait = false; const dots = h('div', 'mk-d'), s = h('p', 'bl'), why = h('p', 'bl-w'), box = h('div', 'ops two'); e.items.forEach(() => dots.append(h('i'))); body.append(dots, s, why, box);
      const show = () => { wait = false; s.textContent = e.items[i].s; why.textContent = ''; [...dots.children].forEach((d, k) => d.classList.toggle('cur', k === i)); }, next = () => { if (++i < e.items.length) { show(); return; } ok >= e.items.length - 1 ? c.good(`${ok} z ${e.items.length}. Tohle máš v hlavě.`) : no(`${ok} z ${e.items.length}.`, 'Zkusíme to ještě jednou, teď už víš proč.'); };
      const pick = k => { if (!live() || k > 1) return; if (wait) { next(); return; } const it = e.items[i], good = it.ok === !k; dots.children[i].classList.add(good ? 'past' : 'miss'); sfx(good ? 'step' : 'no'); if (good) { ok++; next(); return; } wait = true; why.textContent = `${it.why} Pokračuj kterýmkoli padem.`; }; padOpts(box, ['Pravda', 'Není pravda'], pick); padHot(pick); show();
    },

    /* pad memory */
    mem(e) {
      const say = h('p', 'rh-s', 'Koukej, za chvíli popisky zmizí.'), g = h('div', 'mem'); let k = 0, open = true, tm; for (let i = 0; i < 8; i++) { const b = h('button', 'mem-p'), t = e.layout[i]; b.append(h('b', '', 'ABCDEFGH'[i]), h('span', '', t || '')); b.disabled = !t; if (t) { b.dataset.pad = i; b.style.setProperty('--c', U.CUE_COL[i]); } b.onclick = () => pick(i); g.append(b); } body.append(say, g);
      const hide = () => { open = false; g.classList.add('hid'); say.textContent = `Zmáčkni: ${e.ask[k]}`; }; tm = setTimeout(hide, e.show * 1000 + 1500); c.off(() => clearTimeout(tm)); if (on()) for (let i = 0; i < 8; i++) MI.led('L.pad' + (i + 1), !!e.layout[i]);
      function pick(i) { if (!live() || !e.layout[i]) return; if (open) { clearTimeout(tm); hide(); return; } const b = g.children[i]; if (e.layout[i] === e.ask[k]) { b.classList.add('good'); setTimeout(() => b.classList.remove('good'), 400); if (++k === e.ask.length) { g.classList.remove('hid'); c.good('Ruka si to pamatuje dřív než hlava. Proto cues všude stejně.'); return; } sfx('step'); say.textContent = `Zmáčkni: ${e.ask[k]}`; return; } miss(); sfx('no'); b.classList.add('bad'); g.classList.remove('hid'); clearTimeout(tm); open = true; tm = setTimeout(() => { b.classList.remove('bad'); hide(); }, 1300); } padHot(pick);
    },

    /* set the mixer like the picture */
    copy(e) {
      const row = h('div', 'copy'), pic = h('div', 'copy-p'); row.append(pic); body.append(row); const p = new window.FLX4(pic, { tipDelay: 1e9 }); const [cx, cy, cw, ch] = p.crop(Object.keys(e.goal || {})); p.svg.setAttribute('viewBox', [cx, cy, cw, ch].join(' ')); if (p.board.draw) { p.svg.style.aspectRatio = `${cw}/${ch}`; pic.style.setProperty('--cr', (cw / ch * .96).toFixed(3)); if (cw / ch > .75) pic.style.setProperty('--cw', '36%'); } p.svg.setAttribute('aria-hidden', 'true'); const all = { fader1: 1, fader2: 1, ...e.start, ...e.goal }; for (const k in all) p.set(k, all[k]); p.svg.style.pointerEvents = 'none';
      c.T.set({ ...e, blind: true, host: row, q: '' });
    },

    /* a task from the set builder */
    setup(e) { const t = e.id === 'random' ? window.SETS.random() : window.SETS.TASKS.find(x => x.id === e.id), d = h('div', 'lab-h'); body.append(d); const lab = window.SETLAB(d, t, { bad() { miss(); sfx('no'); }, done(why) { c.good(why); } }); c.hot((ty, id) => { if (ty === 'press' && live()) lab.press(id); }); }
  };
};
