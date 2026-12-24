/* Small interactive pieces: the Camelot wheel, phrase counting, find it on the controller, the transition plan. */
(function () {
  'use strict';
  const U = window.SimU, h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  /* ---------- Camelot wheel ---------- */
  const KEYS = { '1A': 'As moll', '1B': 'H dur', '2A': 'Es moll', '2B': 'Fis dur', '3A': 'B moll', '3B': 'Des dur', '4A': 'F moll', '4B': 'As dur', '5A': 'C moll', '5B': 'Es dur', '6A': 'G moll', '6B': 'B dur', '7A': 'D moll', '7B': 'F dur', '8A': 'A moll', '8B': 'C dur', '9A': 'E moll', '9B': 'G dur', '10A': 'H moll', '10B': 'D dur', '11A': 'Fis moll', '11B': 'A dur', '12A': 'Cis moll', '12B': 'E dur' };
  const wrap = n => (n + 11) % 12 + 1;
  function relation(from, to) {
    const n = parseInt(from), m = parseInt(to), l = from.slice(-1), k = to.slice(-1);
    if (from === to) return ['same', 'Stejný key. Nejjistější volba.'];
    if (l === k && (m === wrap(n + 1) || m === wrap(n - 1))) return ['ok', 'Soused na wheelu. Bezpečné.'];
    if (n === m) return ['ok', 'Stejné číslo, druhé písmeno. Sedí, jen se změní nálada.'];
    if (l === k && m === wrap(n + 2)) return ['boost', 'O dvě výš: skok v energii. Dělej rychle, ne dlouhý transition.'];
    return ['no', 'Tohle spolu nejspíš bude falešné. Nech na krátký cut, nebo vyber jiný track.'];
  }
  function wheel(host, opt = {}) {
    host.classList.add('wheel'); let cur = opt.start || '4A';
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '-210 -210 420 420'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Camelot wheel'); host.append(s);
    const side = h('div', 'wheel-side'); host.append(side); const seg = {};
    const pt = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
    for (let n = 1; n <= 12; n++) for (const L of ['A', 'B']) {
      const a0 = (n - .5) / 12 * 2 * Math.PI, a1 = (n + .5) / 12 * 2 * Math.PI, [r0, r1] = L === 'A' ? [78, 137] : [141, 203], g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path'), q = [pt(r0, a0), pt(r1, a0), pt(r1, a1), pt(r0, a1)];
      p.setAttribute('d', `M${q[0]}L${q[1]}A${r1} ${r1} 0 0 1 ${q[2]}L${q[3]}A${r0} ${r0} 0 0 0 ${q[0]}Z`); g.append(p); const c = pt((r0 + r1) / 2, n / 12 * 2 * Math.PI), t = document.createElementNS(NS, 'text'); t.setAttribute('x', c[0]); t.setAttribute('y', c[1] + 6); t.textContent = n + L; g.append(t);
      g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', n + L); g.addEventListener('click', () => pick(n + L)); g.addEventListener('keydown', e => { if (e.key === 'Enter') pick(n + L); }); seg[n + L] = g; s.append(g);
    }
    function pick(k) {
      cur = k; for (const x in seg) seg[x].setAttribute('class', x === cur ? 'cur' : relation(cur, x)[0]);
      side.replaceChildren(h('p', 'big', `Hraje ${cur}`), h('p', 'mut', KEYS[cur]));
      const n = parseInt(cur), L = cur.slice(-1), o = L === 'A' ? 'B' : 'A';
      [[cur, 'stejný', 'same'], [wrap(n - 1) + L, 'o jedna níž', 'ok'], [wrap(n + 1) + L, 'o jedna výš', 'ok'], [n + o, 'druhé písmeno', 'ok'], [wrap(n + 2) + L, 'skok energie, jen krátce', 'boost']].forEach(([a, b, c]) => { const r = h('div', 'wr ' + c); r.append(h('b', '', a), h('span', '', b)); side.append(r); });
      if (opt.onPick) opt.onPick(k);
    }
    pick(cur); return () => {};
  }

  /* ---------- Phrase counting ---------- */
  function phrase(host, opt = {}) {
    host.classList.add('phrase'); let src, g, t0, raf, dead = false, hits = 0, pressed = new Set(); const FROM = 25, MARKS = [33, 49, 65];
    const go = h('button', 'btn pri', 'Pustit track'), grid = h('div', 'pgrid'), big = h('div', 'pbig', '1'), now = h('button', 'btn huge', 'Nová fráze!'), msg = h('p', 'pmsg', 'Pusť track a sleduj, jak se plní 16 taktů.');
    const cells = [...Array(16)].map((_, i) => { const c = h('div', 'pc'); for (let k = 0; k < 4; k++) c.append(h('i')); c.append(h('span', '', i + 1)); grid.append(c); return c; }); now.disabled = true;
    const row = h('div', 'prow'); row.append(go, now); host.append(big, grid, row, msg);
    const pos = () => U.bars(FROM) + (U.audio().currentTime - t0);
    function stop() { cancelAnimationFrame(raf); if (src) { try { src.stop(); } catch (e) {} src = null; } go.textContent = 'Pustit znovu'; now.disabled = true; }
    async function start() {
      if (src) { stop(); return; } go.disabled = true; const ac = U.audio(); ac.resume(); const d = await U.duo(t => msg.textContent = t, FROM, 66); go.disabled = false; if (dead) return; hits = 0; pressed = new Set();
      src = ac.createBufferSource(); g = ac.createGain(); g.gain.value = .7; src.buffer = d.A.buf; src.connect(g); g.connect(ac.vol); t0 = ac.currentTime + .05; src.start(t0, d.A.at(FROM)); go.textContent = 'Zastavit'; now.disabled = false; msg.textContent = 'Zmáčkni tlačítko (nebo mezerník) přesně ve chvíli, kdy začne nová fráze.'; tick();
    }
    function tick() { if (!src || dead) return; raf = requestAnimationFrame(tick); const b = Math.max(0, pos()) / U.BEAT, bar = Math.floor(b / 4), beat = Math.floor(b) % 4, i = bar % 16; big.textContent = `${i + 1}`; cells.forEach((c, k) => { c.classList.toggle('full', k < i); c.classList.toggle('now', k === i); [...c.children].forEach((x, q) => q < 4 && x.classList.toggle('on', k < i || (k === i && q <= beat))); }); if (bar + 1 > 67) { stop(); if (hits < 3) msg.textContent = `Trefil jsi ${hits} ze 3. Dej to ještě jednou, počítej nahlas.`; } }
    function tap() { if (!src) return; const b = pos() / U.BEAT, near = MARKS.reduce((a, m) => Math.abs((m - 1) * 4 - b) < Math.abs((a - 1) * 4 - b) ? m : a), diff = b - (near - 1) * 4; if (pressed.has(near) && Math.abs(diff) < 6) return;
      if (Math.abs(diff) < 1.1) { hits++; pressed.add(near); msg.textContent = hits >= 3 ? 'Tři ze tří. Tohle je základ každého transitionu.' : `Trefa! ${near === 33 ? 'Přišel drop.' : near === 49 ? 'Drop pokračuje, ale začala nová fráze.' : ''} (${hits}/3)`; if (hits >= 3 && opt.done) opt.done(); }
      else { const n = Math.abs(Math.round(diff)); msg.textContent = n > 16 ? 'Ještě ne. Počkej, až se zaplní všech 16 políček.' : diff < 0 ? `O ${n} ${n < 5 ? 'doby' : 'dob'} brzo.` : `O ${n} ${n < 5 ? 'doby' : 'dob'} pozdě.`; } }
    go.onclick = start; now.onclick = tap; const key = e => { if (e.code === 'Space' && src) { e.preventDefault(); if (!e.repeat) tap(); } }; addEventListener('keydown', key);
    return () => { dead = true; stop(); removeEventListener('keydown', key); };
  }

  /* ---------- Find it on the controller ---------- */
  function find(host, opt = {}) {
    host.classList.add('find'); const Q = opt.list, bar = h('div', 'find-q'), box = h('div', 'find-hw'); host.append(bar, box); let i = 0, miss = 0, base = {}, jt = 0;
    const f = new window.FLX4(box, { tipDelay: 1e9, on: (t, id, v) => { if (t === 'value' && window.FLXMIDI.state === 'on') { base[id] = base[id] ?? v; if (Math.abs(v - base[id]) < .2) return; base = {}; t = 'press'; } if (t === 'jog') { if (performance.now() - jt < 700) return; jt = performance.now(); t = 'press'; } if (t !== 'press' || i >= Q.length || (/shift$/.test(id) && !Q[i][1].includes(id))) return; const ok = Q[i][1].includes(id); f.flash(id, ok); if (ok) { i++; miss = 0; f.highlight([]); show(); } else { miss++; const n = window.FLX4info(id)[0]; note.textContent = `To je ${n}.`; if (miss >= 2) f.highlight(Q[i][1]); } } });
    const q = h('b'), note = h('span'), cnt = h('em'); bar.append(cnt, q, note);
    function show() { note.textContent = ''; if (i >= Q.length) { cnt.textContent = ''; q.textContent = 'Hotovo, pult znáš.'; if (opt.done) opt.done(); return; } cnt.textContent = `${i + 1}/${Q.length}`; q.textContent = Q[i][0]; }
    show(); return () => {};
  }

  /* ---------- Transition plan: a timeline that can run along with you ---------- */
  function plan(host, r, opt = {}) {
    host.classList.add('plan'); const N = r.bars, W = 1000, rows = r.rows, RH = 46, NS = 'http://www.w3.org/2000/svg';
    const head = h('div', 'plan-now'), do1 = h('b', '', r.steps[0].do), nxt = h('span', '', ''), ctl = h('div', 'plan-ctl'), btn = h('button', 'btn pri', r.go || 'Teď jsem pustil B'), bl = h('label', '', 'BPM '), bi = h('input'); bi.type = 'number'; bi.value = 174; bi.min = 80; bi.max = 200; bi.id = 'bpm-' + r.id; bl.append(bi); const dm = h('button', 'btn pri', 'Přehrát ukázku'); ctl.append(dm, btn, bl); btn.classList.remove('pri'); const tx = h('div', 'plan-tx'); tx.append(do1, nxt); head.append(tx, ctl);
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `-110 -26 ${W + 124} ${rows.length * (RH + 8) + 30}`); const E = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; s.append(e); return e; };
    const X = b => (b - 1) / N * W;
    for (let b = 1; b <= N + 1; b += 4) { E('text', { x: X(b), y: -9, class: 'pl-n', 'text-anchor': 'middle' }, b > N ? '' : b); }
    rows.forEach((w, i) => { const y = i * (RH + 8), Y = v => y + RH - v * (RH - 4); E('rect', { x: 0, y, width: W, height: RH, class: 'pl-bg' }); E('text', { x: -12, y: y + RH / 2 + 5, class: 'pl-l', 'text-anchor': 'end' }, w.n); E('path', { d: `M0 ${y + RH}` + w.p.map(([b, v]) => `L${X(b)} ${Y(v)}`).join('') + `L${W} ${y + RH}Z`, class: 'pl-' + w.c }); });
    const Hh = rows.length * (RH + 8) - 8; for (let b = 1; b <= N; b += 4) E('path', { d: `M${X(b)} 0V${Hh}`, class: (b - 1) % 16 ? 'pl-g' : 'pl-g2' });
    r.steps.forEach((st, i) => { if (st.bar > 1 && st.bar <= N) { E('path', { d: `M${X(st.bar)} -4V${Hh + 4}`, class: 'pl-m' }); } });
    const ph = E('path', { d: `M0 -6V${Hh + 6}`, class: 'pl-ph' }); host.append(head, s);
    const ol = h('ol', 'plan-ol'); const lis = r.steps.map(st => { const l = h('li'); l.append(h('b', '', st.lab || (st.bar < 1 ? 'Předtím' : `Takt ${st.bar}`)), h('span', '', st.do)); ol.append(l); return l; }); const low = h('div', 'plan-b'); low.append(ol); host.append(low); const mo = window.MOMENT(low, r.id); let sel = mo && mo.best; const pick = (b, run) => { if (!mo) return; mo.show(b, run); lis.forEach((l, i) => l.classList.toggle('sel', r.steps[i].bar === b)); }; if (mo) lis.forEach((l, i) => { const b = r.steps[i].bar; l.tabIndex = 0; l.setAttribute('role', 'button'); l.classList.add('can'); l.onclick = () => { if (demo.on) { demo.play(Math.max(start0, Math.min(N - 1, b - 2))); return; } if (mo.has(b)) { sel = b; pick(b); } }; l.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); l.onclick(); } }; });
    let t0 = null, raf, dead = false; const draw = b => { ph.setAttribute('transform', `translate(${X(Math.max(1, Math.min(b, N + 1)))} 0)`); let c = 0; r.steps.forEach((st, i) => { if (b >= st.bar) c = i; }); lis.forEach((l, i) => { l.classList.toggle('cur', t0 != null && i === c); l.classList.toggle('past', t0 != null && i < c); }); if (t0 != null) { do1.textContent = r.steps[c].do; const n = r.steps[c + 1]; if (n) { const left = Math.ceil(n.bar - b); nxt.textContent = `Za ${left} ${left === 1 ? 'takt' : left < 5 ? 'takty' : 'taktů'}: ${n.do}`; nxt.classList.toggle('soon', left <= 4); const s = r.steps[c].bar, fresh = b - s < 1 || !mo || !mo.has(s) ? b - s < 1 : left > 4; const q = !fresh && left <= 4 && mo && mo.has(n.bar) ? n.bar : s; pick(q, true); mo && mo.drive(window.DEMO.vals(r.id, b), (q - b) * 4, b >= q && b - q < .75 && mo.has(q) && q > 0); } else { nxt.textContent = ''; const s = r.steps[c].bar; pick(s, true); mo && mo.drive(window.DEMO.vals(r.id, b), 0, b - s < .75 && mo.has(s)); } } else pick(sel); };
    const start0 = r.t0 || 1; const reset = () => { cancelAnimationFrame(raf); t0 = null; btn.textContent = r.go || 'Teď jsem pustil B'; do1.textContent = 'Poslechni si, jak to zní.'; nxt.textContent = `Hraješ v rekordboxu? Ve správnou chvíli zmáčkni „${r.go || 'Teď jsem pustil B'}“.`; nxt.classList.remove('soon'); dm.textContent = 'Přehrát ukázku'; dm.disabled = btn.disabled = false; draw(start0); };
    const demo = new window.DEMO(r, { text: t => { if (!dead) do1.textContent = t; }, end: () => { if (!dead) reset(); } }), nm = h('p', 'plan-tr'); tx.append(nm); nm.hidden = true;
    const follow = () => { if (!demo.on || dead) return; if (demo.x) { draw(demo.bar()); const n = `Hraje A: ${demo.t[0].title}, B: ${demo.t[1].title}${demo.swap.length ? `. ${demo.swap.join(' a ')} se na tuhle ukázku nehodí.` : ''}`; if (nm.dataset.t !== n) { nm.dataset.t = n; nm.textContent = n; } nm.hidden = false; btn.disabled = true; } raf = requestAnimationFrame(follow); };
    dm.onclick = () => { if (demo.on) { demo.stop(); return; } if (t0 != null) reset(); t0 = 1; dm.textContent = 'Zastavit'; nxt.textContent = 'Kliknutím na krok tam ukázka skočí.'; demo.play(start0); follow(); };
    const run = () => { const b = start0 + (performance.now() - t0) / 1000 * (+bi.value || 174) / 240; draw(b); if (b > N + 1.5) { reset(); return; } raf = requestAnimationFrame(run); };
    btn.onclick = () => { if (t0 != null) { reset(); return; } dm.disabled = true; nm.hidden = true; t0 = performance.now(); btn.textContent = 'Zastavit'; run(); }; reset(); if (host.dataset) host.demo = demo; return () => { dead = true; cancelAnimationFrame(raf); demo.stop(); };
  }

  /* ---------- Listening quizzes ---------- */
  function ear(host, o) {
    host.classList.add('ear'); let nodes = [], dead = false, ans = null, okn = 0, off = 0, busy = false; const NEED = 4;
    const sc = h('p', 'ear-s', `0 ze ${NEED}`), play = h('button', 'btn pri huge', 'Pustit ukázku'), row = h('div', 'ear-o'), msg = h('p', 'fb', o.intro); msg.setAttribute('role', 'status'); play.dataset.key = 'space'; play.dataset.kbt = 'mezerník';
    const bs = o.opts.map(([k, t], i) => { const b = h('button', 'btn opt', t); b.disabled = true; b.onclick = () => { if (ans == null) return; const g = k === ans; if (g) okn++; sc.textContent = `${Math.min(okn, NEED)} ze ${NEED}`; msg.textContent = (g ? 'Správně. ' : `Ne, správně je: ${o.opts.find(x => x[0] === ans)[1]}. `) + o.why[ans]; msg.className = 'fb ' + (g ? 'good' : 'bad'); ans = null; bs.forEach(x => x.disabled = true); play.textContent = okn >= NEED ? 'Ještě jednu' : 'Další ukázka'; if (okn === NEED && o.done) o.done(); }; letter(b, i, o.solo); row.append(b); return b; }); const who = o.solo && sides(solo); if (who) host.append(who.el); host.append(sc, play, row, msg);
    async function solo(i) { if (busy) return; busy = true; stop(); const ac = U.audio(); ac.resume(); const d = await U.duo(t => msg.textContent = t, 33, 39, o.sure); busy = false; if (dead) return; msg.textContent = ans == null ? o.intro : o.ask; msg.className = 'fb'; nodes = o.solo(ac, d, i); who.on(i, nodes[0]); }
    const stop = () => { if (who) who.on(-1); nodes.forEach(n => { try { n.stop(); } catch (e) {} n.disconnect(); }); nodes = []; };
    play.onclick = async () => { if (busy) return; busy = true; stop(); const ac = U.audio(); ac.resume(); const d = await U.duo(t => msg.textContent = t, 33, 39, o.sure); busy = false; if (dead) return; if (ans == null) { ans = o.opts[Math.floor(Math.random() * o.opts.length)][0]; off = o.make ? o.make(ans) : 0; } nodes = o.start(ac, d, ans, off); bs.forEach(x => x.disabled = false); play.textContent = 'Pustit znovu'; msg.textContent = o.ask; msg.className = 'fb'; };
    return () => { dead = true; stop(); };
  }
  /* the letter on an answer and the keys that press it; numbers where A and B are tracks */
  const letter = (b, i, num) => { b.dataset.key = num ? i + 1 : 'abcdefgh'[i] + ' ' + (i + 1); b.prepend(h('b', 'ltr', num ? i + 1 : 'ABCDEFGH'[i])); return b; };
  const srcAt = (ac, buf, at, len, t, dest, g = .6) => { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf; v.gain.value = g; s.connect(v); v.connect(dest); s.start(t, at, len); return s; };
  /* which track is which: A on the left, B on the right, a click plays it alone. The one we ask about has a frame. */
  function sides(play) {
    const el = h('div', 'sides'), bs = [['A', 'v levém uchu', 'Pustit jen A'], ['B', 'v pravém uchu', 'Pustit jen B']].map(([l, w, t], i) => { const b = h('button', 'side ' + 'ab'[i]); b.dataset.side = l; b.dataset.key = 'ab'[i]; b.append(h('b', '', l), h('span', '', w), h('i', '', t)); b.onclick = () => play(i); el.append(b); return b; });
    return { el, on(i, node) { bs.forEach((b, k) => b.classList.toggle('on', k === i)); if (node) node.addEventListener('ended', () => bs[i].classList.remove('on')); } };
  }
  const EAR = {};
  EAR.eq = { intro: 'Nejdřív uslyšíš 2 takty celé, potom 4 takty s jedním staženým knoflíkem.', ask: 'Co po dvou taktech zmizelo?', opts: [['low', 'LOW'], ['mid', 'MID'], ['hi', 'HI']], why: { low: 'Zmizel kick a basa.', mid: 'Zmizelo tělo snare a melodie.', hi: 'Zmizely činely, zvuk se zatlumil.' },
    start(ac, d, a) { const f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), t = ac.currentTime + .05; [f, f2].forEach(x => { x.type = { low: 'lowshelf', mid: 'peaking', hi: 'highshelf' }[a]; x.frequency.value = { low: 180, mid: 1000, hi: 3500 }[a]; x.Q.value = .5; x.gain.setValueAtTime(0, t); x.gain.setValueAtTime(-22, t + 2 * U.BAR); }); f.connect(f2); f2.connect(ac.vol); const x = d[Math.random() < .5 ? 'A' : 'B']; return [srcAt(ac, x.buf, x.at(33), 6 * U.BAR, t, f)]; } };
  EAR.drift = { sure: true, intro: 'Soustřeď se na snare. Jeden úder, nebo dva těsně za sebou?', ask: 'Jak je na tom B (vpravo)?', opts: [['ahead', 'B je napřed'], ['ok', 'Sedí'], ['behind', 'B je pozadu']], why: { ahead: 'Snare vpravo přišla dřív. Přibrzdi ho jogem.', ok: 'Obě snare splynuly v jednu.', behind: 'Snare vpravo přišla později. Popožeň ho jogem.' }, make: a => a === 'ok' ? 0 : (a === 'ahead' ? 1 : -1) * (.05 + Math.random() * .035),
    solo(ac, d, i) { const n = ac.createStereoPanner(); n.pan.value = i ? .9 : -.9; n.connect(ac.vol); return [srcAt(ac, d['AB'[i]].buf, d['AB'[i]].at(33), 4 * U.BAR, ac.currentTime + .05, n)]; },
    start(ac, d, a, off) { const t = ac.currentTime + .05, mk = p => { const n = ac.createStereoPanner(), l = ac.createBiquadFilter(); l.type = 'highpass'; l.frequency.value = 160; n.pan.value = p; l.connect(n); n.connect(ac.vol); return l; }; return [srcAt(ac, d.A.buf, d.A.at(33), 6 * U.BAR, t, mk(-.9)), srcAt(ac, d.B.buf, d.B.at(33) + off, 6 * U.BAR, t, mk(.9))]; } };
  const eqquiz = (host, opt) => ear(host, { ...EAR.eq, ...opt }), drift = (host, opt) => ear(host, { ...EAR.drift, ...opt });

  /* ---------- Set puzzle ---------- */
  function setb(host, opt = {}) {
    host.classList.add('setb'); const T = [['Morning Train', '4A', 2, 1], ['Haze', '5A', 3, 0], ['Elevator', '6B', 3, 1], ['Concrete', '6A', 4, 0], ['Sirens', '7A', 5, 0], ['Smoke', '4B', 2, 0], ['Taxi', '7B', 4, 1], ['Underpass', '8A', 5, 0], ['Lookout Tower', '5B', 1, 0], ['Panel', '11A', 4, 0]]; let set = [];
    const line = h('div', 'sb-l'), pool = h('div', 'sb-p'), msg = h('p', 'fb', 'Klikni na první track. Začni klidně.'), un = h('button', 'btn', 'Vrátit poslední'); msg.setAttribute('role', 'status'); un.onclick = () => { set.pop(); draw(); }; host.append(line, pool, msg, un);
    const judge = (a, b) => { const bad = [], r = relation(a[1], b[1]); if (r[0] === 'no') bad.push(`${a[1]} a ${b[1]} se budou hádat`); if (Math.abs(a[2] - b[2]) > 2) bad.push('energie skáče moc'); if (a[3] && b[3]) bad.push('dva vokály po sobě, hlídej překryv'); return bad; };
    const card = (t, c) => { const b = h(c === 'slot' ? 'div' : 'button', 'sb-c'); b.append(h('b', '', t[0]), h('span', '', `${t[1]}${t[3] ? ', vokál' : ''}`)); const e = h('i'); e.title = `Energie ${t[2]} z 5`; for (let i = 1; i <= 5; i++) e.append(h('u', i <= t[2] ? 'on' : '')); b.append(e); return b; };
    function draw() { line.replaceChildren(); pool.replaceChildren(); let good = 0; for (let i = 0; i < 6; i++) { const t = set[i], col = h('div', 'sb-col'); if (t) { const b = card(t, 'slot'); if (i) { const q = judge(set[i - 1], t); if (!q.length) good++; b.classList.add(q.length ? 'no' : 'yes'); } col.append(b); } else col.append(h('div', 'sb-e', i + 1)); line.append(col); }
      T.forEach(t => { const b = card(t); b.disabled = set.includes(t) || set.length > 5; b.onclick = () => { set.push(t); draw(); }; pool.append(b); }); un.disabled = !set.length; if (!set.length) { msg.textContent = 'Klikni na první track. Začni klidně.'; msg.className = 'fb'; return; } if (set.length === 1) { msg.textContent = 'Teď druhý.'; msg.className = 'fb'; return; }
      const q = judge(set[set.length - 2], set[set.length - 1]); msg.textContent = q.length ? q.join(', ') + '.' : 'Tohle naváže.'; msg.className = 'fb ' + (q.length ? 'bad' : 'good');
      if (set.length === 6) { const pk = set.findIndex(t => t[2] === Math.max(...set.map(x => x[2]))); const win = good >= 4; msg.textContent = `${good} z 5 transitionů sedí. ` + (win ? (pk < 2 ? 'Jen vrchol přišel hned na začátku, zkus ho posunout dál.' : 'Tohle bych si poslechl.') : 'Vrať pár tracků a zkus jinou cestu.'); msg.className = 'fb ' + (win ? 'good' : 'bad'); if (win && opt.done) opt.done(); } }
    draw(); return () => {};
  }
  window.W = { EAR, sides, letter, wheel, phrase, find, plan, eqquiz, drift, setb, relation, h };
})();
