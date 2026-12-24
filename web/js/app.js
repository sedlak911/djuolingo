/* Navigation, lessons, visuals and the mission runner. */
(function () {
  'use strict';
  const { LESSONS, RECIPES, rec, MISSIONS, HELP, GLOSS, SOURCES, PHASES, WEEKS } = window.CONTENT, { h } = window.W, U = window.SimU;
  const rail = document.getElementById('rail'), main = document.getElementById('main');
  const MAIN = [['', 'Trénink'], ['controller', 'Můj pult'], ['songs', 'Moje songy'], ['sets', 'Stavba setu'], ['freestyle', 'Freestyle'], ['club', 'Můj klub']], TOOLS = [['cheatsheet', 'Tahák'], ['metronome', 'Metronom'], ['controls', 'Ovládání'], ['camelot', 'Camelot'], ['plan12', '12 týdnů'], ['glossary', 'Slovníček'], ['settings', 'Nastavení'], ['help', 'Nefunguje to'], ['news', 'Co je nového']];

  /* ---- saved progress ---- */
  const KEY = 'dnb-navod-1'; let S = { done: {}, step: {}, task: {}, checks: {} };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  let kill = [], booted = false; const clean = keep => { if (!keep && window.GAME) window.GAME.stop(); kill.forEach(f => f()); kill = []; };
  const go = r => { location.hash = r; };
  const btn = (t, c, f) => { const b = h('button', 'btn ' + (c || ''), t); b.onclick = f; return b; };

  /* the same button on the controller too, see hands.js */
  const hw = (b, id, t) => { b.dataset.hw = id; b.dataset.hwt = t || { load1: 'LOAD 1', load2: 'LOAD 2', browse: 'stiskni knoflík' }[id]; return b; };

  /* one volume for music and exercise sounds */
  function volume() {
    const w = h('div', 'vol'), b = h('button', 'vol-b'), r = h('input'), n = h('span', 'vol-n'); r.type = 'range'; r.min = 0; r.max = 100; r.setAttribute('aria-label', 'Hlasitost'); let last = U.volume() || 35;
    const up = () => { const v = U.volume(); r.value = v; r.style.setProperty('--v', v + '%'); n.textContent = v; b.setAttribute('aria-label', v ? 'Ztlumit' : 'Zapnout zvuk'); b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="${v ? (v > 50 ? 'M16 8q3 4 0 8M19 5q5 7 0 14' : 'M16 8q3 4 0 8') : 'M16 9l6 6M22 9l-6 6'}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>`; };
    r.oninput = () => { U.volume(r.value); if (+r.value) last = +r.value; up(); }; b.onclick = () => { U.volume(U.volume() ? 0 : last); up(); }; up(); w.append(b, r, n); return w;
  }
  function drawRail(cur) {
    rail.replaceChildren(); const home = h('a', 'brand', ''); home.href = '#'; home.setAttribute('aria-label', 'DJUOLINGO, trénink'); home.append(window.sloth('idle'), window.djLogo()); rail.append(home); const mu = h('ul', 'mainnav'); MAIN.forEach(([id, n]) => { const li = h('li'), a = h('a', (cur || '') === id ? 'cur' : '', n); a.href = '#' + id; if (id === 'controller' && window.FLXMIDI.state === 'on') a.append(h('em', 'dot on')); if (id === 'club') a.append(window.CLUB.pill(window.REW.balance())); li.append(a); mu.append(li); }); rail.append(mu, h('h2', 'rail-h', 'Teorie'));
    const first = LESSONS.find(l => !S.done[l.id]), cl = LESSONS.find(l => l.id === cur), open = cl ? cl.phase : -1, box = h('div', 'groups');
    PHASES.forEach(([n, w], p) => { const ls = LESSONS.filter(l => l.phase === p), d = h('details'), s = h('summary'); d.name = 'phase'; d.open = p === open; s.append(h('b', '', n), h('span', '', `${ls.filter(l => S.done[l.id]).length}/${ls.length}`)); s.title = w; d.append(s); const ol = h('ol');
      ls.forEach((l, i) => { const li = h('li'), a = h('a', (cur === l.id ? 'cur ' : '') + (S.done[l.id] ? 'done' : '')); a.href = `#${l.id}/${(S.done[l.id] ? 0 : S.step[l.id] || 0) + 1}`; a.append(h('i', '', S.done[l.id] ? '✓' : i + 1), h('span', '', l.name)); if (cur === l.id) a.setAttribute('aria-current', 'page'); li.append(a); ol.append(li); }); d.append(ol); box.append(d); }); rail.append(box);
    const tb = h('details', 'tb'), ts = h('summary'); tb.name = 'phase'; tb.open = open < 0; ts.append(h('b', '', 'Pomůcky')); const ul = h('ul', 'tools'); tb.append(ts, ul); TOOLS.forEach(([id, n]) => { const li = h('li'), a = h('a', cur === id ? 'cur' : '', n); a.href = '#' + id; if (id === 'news' && window.NEWS.fresh()) a.append(h('em', 'dot on')); li.append(a); ul.append(li); }); box.append(tb); rail.append(window.NOTES.button('nt'), volume()); const now = box.querySelector('ol .cur'); if (now) box.scrollTop = now.offsetTop - box.offsetTop - box.clientHeight / 2; // a low window scrolls only the lessons
  }

  /* ---- visuals ---- */
  const V = {
    shot(host, v, done) {
      const f = h('div', 'shot'), box = h('div', 'shot-i'), im = new Image(); im.src = `img/${v.img}.jpg`; im.alt = 'Snímek z rekordboxu'; im.width = v.w; im.height = v.h; box.append(im); box.style.aspectRatio = `${v.w}/${v.h}`; f.style.maxWidth = (v.max || Math.min(1320, v.w * 1.75)) + 'px'; f.append(box);
      const hvh = 58; f.style.width = `min(100%, ${(hvh * v.w / v.h).toFixed(1)}vh)`;
      const place = (e, [x, y, w, hh]) => { e.style.cssText = `left:${x / v.w * 100}%;top:${y / v.h * 100}%;width:${w / v.w * 100}%;height:${hh / v.h * 100}%`; };
      const lg = h('ul', 'legend'); (v.spots || []).forEach(s => { const e = h('div', 'spot' + (s[1] < 15 ? ' r' : '')); place(e, s); e.append(h('b', '', s[4])); box.append(e); const li = h('li'); li.append(h('b', '', s[4]), h('span', '', s[5])); lg.append(li); }); if (lg.children.length) f.append(lg);
      if (v.answers) {
        const msg = h('p', 'fb', ''); msg.setAttribute('role', 'status'); f.append(msg); let miss = 0, ok = false; box.classList.add('ask');
        const show = () => v.answers.forEach(a => { const e = h('div', 'spot ans'); place(e, a); box.append(e); });
        box.addEventListener('click', e => { if (ok) return; const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * v.w, y = (e.clientY - r.top) / r.height * v.h; if (v.answers.some(a => x >= a[0] - 5 && x <= a[0] + a[2] + 5 && y >= a[1] - 4 && y <= a[1] + a[3] + 4)) { ok = true; box.classList.remove('ask'); box.querySelectorAll('.hint').forEach(n => n.remove()); show(); msg.textContent = v.good; msg.className = 'fb good'; done(); } else { miss++; msg.textContent = v.bad; msg.className = 'fb bad'; if (miss === 2) v.answers.forEach(a => { const n = h('div', 'spot hint'); place(n, a); box.append(n); }); } });
      }
      host.append(f);
    },
    deck(host, v, done) {
      const f = h('div', 'deckv'); host.append(f);
      const d = new window.FLX4(f, { live: !v.click, on(t, id) { if (t === 'press' && v.click && v.click.includes(id)) { d.light(id, true); d.flash(id, true); note.textContent = 'Přesně. Druhou rukou teď zmáčkneš další tlačítko.'; note.className = 'fb good'; done(); } } });
      for (const k in v.set || {}) d.set(k, v.set[k]); d.highlight(v.hl || v.click || []); const note = h('p', 'fb', v.note || ''); host.append(note);
    },
    cables(host) {
      const d = h('div', 'cables'); d.innerHTML = `<svg viewBox="0 0 1000 500" role="img" aria-label="Zapojení: notebook přes USB do FLX4, bedny do MASTER, sluchátka vpředu">
      <g class="cb"><path d="M740 160H800"/><path d="M330 120H280V60H170"/><path d="M330 150H240V330H170"/><path d="M480 300V400"/></g>
      <g class="cd"><rect x="330" y="90" width="410" height="210" rx="14"/><circle cx="410" cy="188" r="52"/><circle cx="660" cy="188" r="52"/><path d="M490 90V300M580 90V300"/><rect x="800" y="110" width="170" height="104" rx="8"/><path d="M785 224H985"/><rect x="70" y="10" width="100" height="140" rx="6"/><circle cx="120" cy="102" r="30"/><circle cx="120" cy="40" r="12"/><rect x="70" y="270" width="100" height="140" rx="6"/><circle cx="120" cy="362" r="30"/><circle cx="120" cy="300" r="12"/><path d="M446 440v-12a34 34 0 0 1 68 0v12"/><rect x="436" y="430" width="18" height="34" rx="6"/><rect x="506" y="430" width="18" height="34" rx="6"/></g>
      <g class="ct"><text x="885" y="170" text-anchor="middle">Počítač</text><text x="535" y="202" text-anchor="middle">FLX4</text><text x="120" y="182" text-anchor="middle">Bedna</text><text x="120" y="442" text-anchor="middle">Bedna</text><text x="756" y="80">1  USB (vzadu)</text><text x="256" y="360">2  MASTER (vzadu)</text><text x="546" y="446">3  PHONES (vpředu)</text></g></svg>`; host.append(d);
    },
    path(host, v) { const d = h('ol', 'mpath'); v.items.forEach(x => d.append(h('li', '', x))); host.append(d); },
    widget(host, v, done) { const d = h('div'); host.append(d); kill.push(window.W[v.name](d, { ...v.opt, done })); },
    quiz(host, v, done) { const d = h('div', 'quiz'), m = h('p', 'fb', ''); m.setAttribute('role', 'status'); v.opts.forEach(([t, ok, why], i) => { const b = btn(t, 'opt', () => { b.classList.add(ok ? 'good' : 'bad'); m.textContent = why; m.className = 'fb ' + (ok ? 'good' : 'bad'); if (ok) done(); }); window.W.letter(b, i); d.append(b); }); host.append(d, m); },
    pair(host, v, done) { const d = h('div', 'pair'), m = h('p', 'fb', ''); m.setAttribute('role', 'status'); v.opts.forEach(([img, ok, why], i0) => { const b = h('button', 'pic'), i = new Image(); i.src = `img/${img}.jpg`; i.alt = 'Dva decky v rekordboxu nad sebou'; b.append(i); b.onclick = () => { b.classList.add(ok ? 'good' : 'bad'); m.textContent = why; m.className = 'fb ' + (ok ? 'good' : 'bad'); if (ok) done(); }; window.W.letter(b, i0); d.append(b); }); host.append(d, m); },
    pairshow(host, v) { const d = h('div', 'pshow'); [v.a, v.b].forEach(([img, cap], k) => { const f = h('figure'), i = new Image(); i.src = `img/${img}.jpg`; i.alt = cap; const b = h('div', 'shot-i'); b.append(i); if (k && v.spotB) { const s = h('div', 'spot ans'), [x, y, w, hh] = v.spotB; s.style.cssText = `left:${x / 9.6}%;top:${y / 4.19}%;width:${w / 9.6}%;height:${hh / 4.19}%`; b.append(s); } f.append(b, h('figcaption', '', cap)); d.append(f); }); host.append(d); },
    checks(host, v) { const d = h('div', 'checks'), st = S.checks[v.id] = S.checks[v.id] || []; v.items.forEach((t, i) => { const l = h('label'), c = h('input'); c.type = 'checkbox'; c.checked = !!st[i]; c.id = `c-${v.id}-${i}`; c.onchange = () => { st[i] = c.checked; save(); }; l.append(c, h('span', '', t)); d.append(l); }); host.append(d); },
    big(host, v) { const d = h('div', 'bigv'); [[v.a, v.at], [v.b, v.bt]].forEach(([a, b]) => { const c = h('div'); c.append(h('h3', '', a), h('p', '', b)); d.append(c); }); host.append(d); },
    faq(host, v) { const d = h('div', 'faq'); v.items.forEach(([q, a]) => { const e = h('details'); e.name = 'faq'; e.append(h('summary', '', q), h('p', '', a)); d.append(e); }); host.append(d); },
    cards(host, v) { const d = h('div', 'cards n' + v.items.length); v.items.forEach(([a, b]) => { const c = h('div'); c.append(h('h3', '', a), h('p', '', b)); d.append(c); }); host.append(d); },
    curve(host) { const d = h('div', 'curve'), N = [['Warm-up', 2], ['Warm-up', 3], ['Build-up', 3], ['Build-up', 4], ['Peak', 5], ['Peak', 5], ['Oddech', 3], ['Druhý peak', 5], ['Konec', 4], ['Konec', 2]]; N.forEach(([n, e], i) => { const c = h('div'); const b = h('i'); b.style.height = e * 20 + '%'; c.append(b, h('span', '', i && N[i - 1][0] === n ? '' : n)); d.append(c); }); host.append(d, h('p', 'fb', 'Jeden sloupec = zhruba tři minuty půlhodinového setu.')); },
    link(host, v) { host.append(btn(v.label, 'pri huge', () => go(v.to))); },
    plan(host, v) { if (v.pre) { const u = h('ul', 'pre'); v.pre.forEach(t => u.append(h('li', '', t))); host.append(u); } const d = h('div'); host.append(d); kill.push(window.W.plan(d, rec(v.id))); },
    cuemap(host) {
      V.shot(host, { img: 'four-cues', w: 784, h: 204, max: 1200 }, () => {}); const g = h('ul', 'cuemap');
      [['A', 'Začátek', 'První doba tracku. Odsud pouštíš.'], ['B', '16 taktů před dropem', 'Zkratka pro rychlý vstup.'], ['C', 'Drop', 'Ať vidíš, kam míříš.'], ['D', 'Začátek outra', 'Tady začni pouštět další track.']].forEach(([l, n, t], i) => { const li = h('li'), b = h('b', '', l); b.style.background = U.CUE_COL[i]; const x = h('div'); x.append(h('strong', '', n), h('span', '', t)); li.append(b, x); g.append(li); }); host.append(g);
    },
    phrases(host) {
      const d = h('div', 'phr'), P = [['Intro', 16, 'n'], ['Build-up', 16, 'm'], ['Drop', 32, 'x'], ['Breakdown', 16, 'n']]; const row = (n, c) => { const r = h('div', 'phr-r ' + c); r.append(h('span', 'phr-n', n)); const t = h('div', 'phr-t'), s = h('div', 'phr-s'); P.forEach(([a, w, k]) => { const e = h('div', 'phr-b ' + k, a); e.style.width = w / 112 * 100 + '%'; s.append(e); }); t.append(s); r.append(t); return [r, s]; };
      const [a, as] = row('Track A', 'a'), [b, bs] = row('Track B', 'b'); as.style.left = 16 / 112 * 100 + '%'; const rg = h('input'); rg.type = 'range'; rg.min = 0; rg.max = 32; rg.step = 1; rg.value = 7; rg.id = 'phr'; const lab = h('label', '', 'Posuň track B'); lab.htmlFor = 'phr'; const m = h('p', 'fb', '');
      const up = () => { const o = rg.value - 16; bs.style.left = rg.value / 112 * 100 + '%'; m.textContent = o === 0 ? 'Fráze i dropy se potkaly. Takhle to chceš.' : `Doby sedí, ale drop B přijde o ${Math.abs(o)} ${Math.abs(o) === 1 ? 'takt' : Math.abs(o) < 5 ? 'takty' : 'taktů'} ${o < 0 ? 'dřív' : 'později'}.`; m.className = 'fb ' + (o === 0 ? 'good' : 'bad'); }; rg.oninput = up; up(); d.append(a, b, lab, rg, m); host.append(d);
    },
    mission(host, v, done) { mission(host, MISSIONS[v.m], done); }
  };

  /* ---- missions ---- */
  /* with a controller connected, leave out tips for mouse and keyboard */
  const hands = s => window.FLXMIDI.state !== 'on' ? s : s.replace(/ \((klávesa )?X\)/g, '').split(/(?<=[.!?]) /).filter(x => !/myš|kláves|Dvojklik/i.test(x)).join(' ');
  const barWord = n => n === 1 ? 'takt' : n < 5 ? 'takty' : 'taktů';
  function mission(host, M, done, opt = {}) {
    const bar = h('div', 'mis'), num = h('span', 'mis-n'), tx = h('div', 'mis-t'), t = h('b'), sub = h('span'), cnt = h('div', 'mis-c'), again = hw(btn('Znovu', '', () => restart()), 'load1'); tx.append(t, sub); bar.append(num, tx, cnt, again); const box = h('div'); host.append(bar, box); host.classList.add('has-sim'); bar.setAttribute('aria-live', 'polite');
    let i = 0, hold = 0, last = 0, snap = null, state = 'wait', finished = false;
    t.textContent = 'Zapni simulátor.'; sub.textContent = 'Zvuk pojede z počítače. Hlasitost si stáhneš posuvníkem s reproduktorem.'; num.textContent = `0/${M.steps.length}`; again.hidden = true;
    const sim = new window.Sim(box, { setup: M.setup, anchor: M.anchor, fit: M.fit, onReady(s) { booted = true; if (s.swapped.length) setTimeout(() => s.msg(`${s.swapped[0]} se na tuhle misi nehodí, hraje cvičný track.`), 400); again.hidden = false; state = 'run'; s.onEvent = ev; s.onTick = tick; enter(0); } }); kill.push(() => sim.destroy()); if (booted) sim.boot();
    function take() { const ks = ['trim1', 'trim2', 'hi1', 'hi2', 'mid1', 'mid2', 'low1', 'low2', 'cfx1', 'cfx2', 'fader1', 'fader2', 'xf']; return { v: ks.map(k => [k, sim.get(k)]), d: sim.decks.map(d => ({ p0: d.pos(), sync: d.sync, tempo: d.tempo, cues: { ...d.cues } })), i }; }
    function put(q) { sim.decks.forEach((d, k) => { if (d.playing) d.play(); d.loop = null; Object.assign(d, q.d[k], { cues: { ...q.d[k].cues } }); }); sim.master = 0; sim.fx.on = false; sim.setFx(); q.v.forEach(([k, x]) => sim.val(k, x)); }
    function restart() { state = 'run'; again.textContent = 'Znovu'; again.classList.remove('pri'); bar.classList.remove('fail', 'win'); snap = null; sim.reset(); enter(0); }
    function enter(n) { i = n; hold = 0; const s = M.steps[i]; if (s.check) snap = take(); if (s.enter) s.enter(sim); num.textContent = `${i + 1}/${M.steps.length}`; t.textContent = hands(s.t); sub.textContent = hands(s.sub || ''); cnt.className = 'mis-c'; cnt.textContent = ''; sim.hw.highlight(s.hl || []); }
    function next(note) { const s = M.steps[i]; if (note || s.say) sim.msg(note || s.say); if (i + 1 >= M.steps.length) { state = 'win'; bar.classList.add('win'); num.textContent = '✓'; t.textContent = s.say || (M === MISSIONS.cues ? 'Máš čtyři hot cues. Udělej si je v každém tracku.' : 'Hotovo!'); sub.textContent = 'Můžeš si dál hrát, nebo jít na další krok.'; cnt.textContent = ''; sim.hw.highlight([]); if (!finished) { finished = true; done(); } return; } bar.classList.remove('tick'); void bar.offsetWidth; bar.classList.add('tick'); enter(i + 1); }
    function fail(why) { state = 'fail'; bar.classList.add('fail'); t.textContent = why; sub.textContent = 'Vracím tě kousek zpátky, příprava zůstala.'; cnt.textContent = ''; sim.decks.forEach(d => d.playing && d.play()); again.textContent = 'Zkusit znovu'; again.classList.add('pri'); sim.hw.highlight([]); again.onclick = () => { bar.classList.remove('fail'); again.textContent = 'Znovu'; again.classList.remove('pri'); again.onclick = restart; state = 'run'; if (snap) { put(snap); enter(snap.i); } else restart(); }; again.focus({ preventScroll: true }); }
    again.onclick = restart;
    function res(r) { if (!r) return; if (r.ok) next(r.ok); else if (r.fail) fail(r.fail); else if (r.note) { sub.textContent = r.note; bar.classList.remove('nudge'); void bar.offsetWidth; bar.classList.add('nudge'); } }
    function ev(e) { if (state !== 'run') return; const s = M.steps[i]; if (s.event) res(s.event(sim, e)); }
    function tick() {
      const now = performance.now(), dt = Math.min(.3, (now - last) / 1000); last = now; if (state !== 'run') return; const s = M.steps[i];
      if (s.count) { const c = s.count(sim); let a, b; if (!sim.decks[0].playing && !sim.decks[1].playing) { a = ''; b = 'Pauza'; } else if (c > 1) { a = Math.ceil(c - .001); b = barWord(a) + ' zbývá'; } else if (c > 0) { a = Math.ceil(c * 4 - .001); b = 'poslední takt'; } else { a = '0'; b = 'teď'; } cnt.innerHTML = ''; cnt.append(h('b', '', a), h('span', '', b)); cnt.classList.toggle('soon', c <= 1); }
      if (s.live) { const l = s.live(sim); cnt.innerHTML = ''; const m = h('div', 'needle'), p = h('i'); p.style.left = 50 + Math.max(-1, Math.min(1, l.v)) * 46 + '%'; m.append(p); cnt.append(m, h('span', '', l.txt)); cnt.classList.add('wide'); }
      if (s.tick) { const r = s.tick(sim); if (r) { res(r); return; } }
      if (s.late && sim.bar(0) > s.late + 1.5 && !s.ok(sim)) { fail('Moc pozdě. Tahle změna patří přesně na začátek fráze.'); return; }
      if (!s.pre && sim.decks.some(d => d.pre)) { hold = 0; return; } // holding CUE is only listening, the step waits
      if (s.event && !s.ok) return; const ok = s.ok ? s.ok(sim) : sim.decks.some(d => d.playing); if (!ok) { hold = 0; return; } hold += dt; if (hold < (s.hold || 0)) return;
      if (s.late) { const e = Math.round(s.late - (sim.bar(0))); next(e >= 2 ? `Fungovalo by to, ale bylo to o ${e} ${barWord(e)} brzo.` : 'Výborně, přesně na frázi.'); return; } next();
    }
  }

  /* ---- pages ---- */
  function lesson(l, n) {
    const st = l.steps[n], key = `${l.id}.${n}`, li = LESSONS.indexOf(l), last = n === l.steps.length - 1; S.step[l.id] = n; save();
    const wrap = h('div', 'les ' + (st.v.type === 'mission' ? 'm' : '')), side = h('section', 'txt'), vis = h('section', 'vis'), nav = h('footer', 'nav');
    const head = h('div', 'lh'); head.append(h('span', '', `${PHASES[l.phase][0]}, lekce ${LESSONS.filter(x => x.phase === l.phase).indexOf(l) + 1}: ${l.name}`)); side.append(head, h('h1', '', st.h), h('p', 'lead', st.p));
    if (n === 0) side.append(h('p', 'goal', `Po téhle lekci: ${l.goal}`));
    let tk; if (st.task) { tk = h('p', 'task', st.task); if (S.task[key]) tk.classList.add('ok'); side.append(tk); }
    if (st.why) { const d = h('details', 'why'); d.append(h('summary', '', 'Víc do detailu'), h('p', '', st.why)); side.append(d); }
    const nx = btn('', 'pri nx', () => { if (last) { S.done[l.id] = true; save(); const q = LESSONS[li + 1]; go(q ? `${q.id}/1` : ''); } else go(`${l.id}/${n + 2}`); }); const lab = () => { const ok = !st.task || S.task[key]; nx.textContent = !ok ? 'Přeskočit' : last ? (LESSONS[li + 1] ? `Hotovo, další lekce` : 'Hotovo') : 'Další'; nx.classList.toggle('pri', !!ok); }; lab();
    const dn = () => { S.task[key] = true; save(); if (tk) tk.classList.add('ok'); lab(); };
    const pr = btn('Zpět', '', () => { if (n) go(`${l.id}/${n}`); else if (li) go(`${LESSONS[li - 1].id}/${LESSONS[li - 1].steps.length}`); else go(''); });
    hw(nx, 'load2'); if (st.v.type !== 'mission') hw(pr, 'load1');
    const dots = h('div', 'dots'); l.steps.forEach((_, k) => { const b = h('a', k === n ? 'cur' : k < n ? 'past' : ''); b.href = `#${l.id}/${k + 1}`; b.setAttribute('aria-label', `Krok ${k + 1}`); dots.append(b); }); const mid = h('div', 'mid'); mid.append(h('span', '', `Krok ${n + 1} z ${l.steps.length}`), dots); nav.append(pr, mid, nx);
    wrap.append(side, vis, nav); main.replaceChildren(wrap); V[st.v.type](vis, st.v, dn); drawRail(l.id);
  }
  const page = (cls, title, sub) => { const p = h('div', 'page ' + cls); p.append(h('h1', '', title)); if (sub) p.append(h('p', 'lead', sub)); main.replaceChildren(p); return p; };
  const P = {
    home() { window.GAME.map(main); drawRail(''); },
    plan12() { const p = page('wide', 'Plán na 12 týdnů', 'Půl hodiny čtyřikrát týdně bohatě stačí. Když týden vynecháš, prostě pokračuj.'), g = h('div', 'weeks'), st = S.checks.weeks = S.checks.weeks || []; const R = [[0, 2], [2, 5], [5, 9], [9, 12]]; PHASES.slice(0, 4).forEach(([n], k) => { const c = h('section'); c.append(h('h2', '', n)); for (let i = R[k][0]; i < R[k][1]; i++) { const r = h('div', 'wk'), l = h('label'), x = h('input'); x.type = 'checkbox'; x.checked = !!st[i]; x.onchange = () => { st[i] = x.checked; save(); }; l.append(x, h('b', '', `Týden ${i + 1}`)); const a = h('a', '', WEEKS[i][0]); a.href = `#${WEEKS[i][1]}/1`; r.append(l, a); c.append(r); } g.append(c); }); p.append(g); drawRail('plan12'); },
    freestyle() { const f = window.PAGES.freestyle(() => { booted = true; }); kill.push(() => f.stop()); if (booted) f.sim.boot(); drawRail('freestyle'); },
    cheatsheet(sub) {
      const p = page('cheat', 'Tahák'), tabs = h('div', 'tabs'), body = h('div'); p.append(tabs, body); const show = r => { clean(); [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === r.id)); body.replaceChildren(h('p', 'lead', r.when)); const d = h('div'); body.append(d); kill.push(window.W.plan(d, r)); };
      RECIPES.forEach(r => { const b = btn(r.name, 'tab', () => show(r)); b.dataset.id = r.id; tabs.append(b); }); show(RECIPES.find(r => r.id === sub) || RECIPES[0]);
      const u = h('ul', 'rules'); ['Pouštěj na první dobu fráze', 'Hraje jen jedna basa', 'SYNC na tracku, který přichází', 'Crossfader nech uprostřed'].forEach(t => u.append(h('li', '', t))); p.append(u); drawRail('cheatsheet');
    },
    camelot() { const p = page('', 'Camelot wheel', 'Klikni na key tracku, který hraje. Uvidíš, co pustit po něm.'), d = h('div'); p.append(d); window.W.wheel(d); drawRail('camelot'); },
    help() { const p = page('', 'Nefunguje to', 'Klikni na problém a projdi seznam odshora.'), d = h('div', 'faq'); HELP.forEach(([q, a]) => { const e = h('details'); e.name = 'faq'; e.append(h('summary', '', q)); const o = h('ol'); a.forEach(x => o.append(h('li', '', x))); e.append(o); d.append(e); }); p.append(d); drawRail('help'); },
    glossary() { const p = page('', 'Slovníček'), d = h('dl', 'gloss'); GLOSS.forEach(([a, b]) => { const x = h('div'); x.append(h('dt', '', a), h('dd', '', b)); d.append(x); }); const s = h('details', 'src'); s.append(h('summary', '', 'Z čeho návod vychází')); const u = h('ul'); SOURCES.forEach(([n, l]) => { const li = h('li'), a = h('a', '', n); a.href = l; a.target = '_blank'; a.rel = 'noopener'; li.append(a); u.append(li); }); s.append(u, h('p', '', 'Snímky jsou z rekordbox 7.3. Postup ovládání jsme v něm vyzkoušeli bez připojeného FLX4, funkce tlačítek na pultu jsou podle manuálu. Neoficiální fanouškovský návod, nesouvisí s AlphaTheta ani s Duolingo.')); p.append(d, s); drawRail('glossary'); }
  };
  P.play = id => window.GAME.play(main, id); ['controller', 'songs', 'settings'].forEach(k => P[k] = () => { kill.push(window.PAGES[k]()); drawRail(k); }); ['sets', 'metronome', 'news', 'controls', 'club'].forEach(k => P[k] = id => { kill.push(window.PAGES[k](id)); drawRail(k); });
  window.APP = { hw, volume, S, save, btn, go, main, clean, mission, shot: V.shot };
  /* links from versions before 1.7 */
  const OLD = { pripojit: 'controller', songy: 'songs', sety: 'sets', tahak: 'cheatsheet', metronom: 'metronome', ovladani: 'controls', kolo: 'camelot', slovnik: 'glossary', nastaveni: 'settings', pomoc: 'help', novinky: 'news', postup: 'settings', hra: 'play', simulator: 'freestyle' };
  function route() { const was = location.hash.slice(1).split('/'); if (OLD[was[0]]) { was[0] = OLD[was[0]]; location.replace('#' + was.join('/')); return; } clean(); document.body.classList.toggle('focus', /^#play\//.test(location.hash)); const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/'); const l = LESSONS.find(x => x.id === a); if (l) lesson(l, Math.max(0, Math.min(l.steps.length - 1, (parseInt(b) || 1) - 1))); else (P[a] || P.home)(b); scrollTo(0, 0); }
  addEventListener('hashchange', route);
  addEventListener('keydown', e => { if (e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA/.test(e.target.tagName) || e.target.closest('svg')) return; const f = document.querySelector('.nav'); if (!f || (f.closest('.les.m') && !document.querySelector('.sim-load'))) return; /* in a running mission the arrows belong to the controller */ if (e.key === 'ArrowRight') f.lastElementChild.click(); if (e.key === 'ArrowLeft') f.firstElementChild.click(); });
  document.addEventListener('DOMContentLoaded', () => { document.getElementById('zip').remove(); window.FLXMIDI.stateFns.add(() => { const c = location.hash.slice(1).split('/')[0]; if (c !== 'play') drawRail(c); if (!c) route(); }); route(); window.FLXMIDI.auto(); });
})();
