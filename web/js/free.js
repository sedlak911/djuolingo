/* Freestyle: two decks and any tracks, alone or with the guide.
   The guide reads the track's markers (drop, outro), finds the next place for a transition and leads step by step. You can't break it, it just tries the next phrase. */
(function () {
  'use strict';
  const A = window.APP, U = window.SimU, SO = window.Songs, MI = window.FLXMIDI, { h, relation } = window.W, { btn, hw } = A, BAR = U.BAR, BEAT = U.BEAT, KEY = 'dj-free';
  const TECH = { auto: 'Průvodce vybere', blend: 'Bass swap', drop: 'Drop swap', strih: 'Phrase cut', filtr: 'Filter out', echo: 'Echo out', double: 'Double drop' }, barWord = n => n === 1 ? 'takt' : n < 5 ? 'takty' : 'taktů', S = i => i ? 'R' : 'L', onSide = i => i ? 'vpravo' : 'vlevo';
  const PACE = { 0: 'Rychle', 32: 'Klidně', 64: 'Pomalu' }; let set = { guide: true, tech: 'auto', pace: 32 }; try { set = Object.assign(set, JSON.parse(localStorage.getItem(KEY))); } catch (e) {} if (!TECH[set.tech]) set.tech = 'auto'; if (!PACE[set.pace]) set.pace = 32; const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} };

  /* cues in Freestyle: your own, otherwise A to D plus F and G at the second drop */
  const cues = t => { if (t.my && Object.keys(t.my).length) return { ...t.my }; const c = { ...t.cues }; if (t.m.drop2 > t.m.drop) { c[5] = Math.max(0, t.m.drop2 - 16) * BAR; c[6] = t.m.drop2 * BAR; } return c; };
  /* a pad that jumps to the given bar; if there is none, a free one is used */
  const padAt = (d, bar) => { const p = bar * BAR; for (const n in d.cues) if (Math.abs(d.cues[n] - p) < BEAT * .3) return +n; let n = 0; while (n < 7 && d.cues[n] != null) n++; d.cues[n] = p; return n; };

  /* where a transition fits: the bar in A where B is started, and what follows */
  const PLANS = {
    blend(a, b, m, q) { const o = []; for (let t = m.outro; m.total - t >= 16; t += 8) { const len = Math.min(32, Math.floor((m.total - t) / 8) * 8); if (q.drop - (q.intro || 0) >= len / 2) o.push({ t, from: q.intro || 0, mid: t + len / 2, end: t + len }); } return o; },
    drop: (a, b, m, q) => q.drop < 16 ? [] : [m.drop, m.drop2, m.outro].map(d => ({ t: d - 16, from: q.drop - 16, mid: d })),
    double: (a, b, m, q) => q.drop < 16 ? [] : [m.drop, m.drop2].filter(d => m.outro - d >= 24).map(d => ({ t: d - 16, from: q.drop - 16, d, mid: d + 16, end: d + 24 })),
    strih(a, b, m, q) { const o = []; for (let t = m.drop + 16; t <= m.outro; t += 16) o.push({ t, from: q.drop }); if (!o.length || o[o.length - 1].t !== m.outro) o.push({ t: m.outro, from: q.drop }); for (let t = m.outro + 8; t < m.total - 2; t += 8) o.push({ t, from: q.drop }); return o; }
  };
  PLANS.filtr = PLANS.echo = PLANS.strih;
  const LEAD = { blend: 4, drop: 4, double: 4, strih: 3, filtr: 9, echo: 4 };

  function steps(k, p, a, b) {
    const x = a + 1, y = b + 1, f = 'fader', low = 'low', play = { launch: true, t: 'Na nule zmáčkni', due: p.t };
    const up = due => ({ v: { [f + y]: 1 }, t: `Pomalu zvedej fader ${y}.`, due }), swap = due => ({ v: { [low + x]: -1, [low + y]: 0 }, t: `Na nule prohoď basy: LOW ${x} doleva, LOW ${y} na střed.`, sub: 'Obě ruce naráz.', due, exact: true }), out = (due, now) => ({ v: { [f + x]: 0 }, t: now ? `Hned fader ${x} dolů!` : `Stahuj fader ${x} až dolů.`, due });
    return { blend: () => [play, up(p.mid), swap(p.mid), out(p.end)],
      drop: () => [play, up(p.mid - 1), { v: { [f + x]: 0, [low + y]: 0 }, t: `Na nule: fader ${x} dolů a LOW ${y} na střed!`, sub: `LOW ${x} nech být, basa zmizí s faderem.`, due: p.mid, exact: true }],
      double: () => [play, up(p.d - 1), { until: p.d, t: 'Ruce pryč. Oba dropy přijdou naráz.', due: p.d }, swap(p.mid), out(p.end)],
      strih: () => [play, out(p.t, true)],
      filtr: () => [{ v: { ['cfx' + x]: 1 }, t: `Pomalu toč CFX ${x} doprava.`, sub: 'Basy mizí a roste napětí.', due: p.t, from: p.t - 8 }, play, out(p.t, true), { v: { ['cfx' + x]: 0 }, t: `Ukliď po sobě: CFX ${x} na střed.` }],
      echo: () => [{ fx: true, t: 'Na nule zapni BEAT FX.', sub: 'Velké tlačítko ON/OFF vpravo v mixážáku.', due: p.t - 1, exact: true }, play, out(p.t, true), { fx: false, t: 'Vypni BEAT FX.', sub: 'Echo už doznělo.' }] }[k]();
  }

  class Guide {
    constructor(sim, ui) { this.s = sim; this.ui = ui; this.count = 0; this.last = ''; this.clear(); }
    clear() { this.k = null; this.p = null; this.list = []; this.i = 0; this.stay = false; this.a = null; }
    bar(i) { return this.s.decks[i].pos() / BAR; }
    good(id, v) { const x = this.s.get(id); return /^fader/.test(id) ? (v ? x > .88 : x < .08) : v < 0 ? x < -.75 : v > 0 ? x > .55 : Math.abs(x) < (/^cfx/.test(id) ? .08 : .25); }
    ok(st) { const s = this.s; if (st.v) return Object.keys(st.v).every(id => this.good(id, st.v[id])); if (st.fx != null) return s.fx.on === st.fx; if (st.ch != null) return s.fx.ch === st.ch || s.fx.ch === 2; if (st.sync != null) return s.decks[st.sync].sync; if (st.stop != null) return !s.decks[st.stop].playing; if (st.until != null) return this.bar(this.a) >= st.until; return false; }
    hl(st) { if (st.v) return Object.keys(st.v).filter(id => !this.good(id, st.v[id])); if (st.fx != null) return ['fxon']; if (st.ch != null) return ['fxch']; if (st.sync != null) return [S(st.sync) + '.sync']; if (st.stop != null) return [S(st.stop) + '.play']; if (st.launch) return [`${S(1 - this.a)}.pad${this.pad + 1}`]; return []; }
    /* the nearest usable place */
    choose() {
      const a = this.a, b = 1 - a, m = this.s.decks[a].track.m, q = this.s.decks[b].track.m, now = this.bar(a), ks = set.tech === 'auto' ? Object.keys(PLANS) : [set.tech], min = (this.since || 0) + set.pace; let best = null; const w = (k, p) => p.t + (k === this.last ? 40 : 0) + (ks.length > 1 && k === 'double' ? 8 : 0) + (p.t < min ? 500 : 0); /* the track should play for a while, swap it earlier only when there is no other way */
      for (const k of ks) for (const p of PLANS[k](a, b, m, q)) if (p.t - now >= LEAD[k] && p.t >= 0 && (!best || w(k, p) < best.w)) best = { k, p, w: w(k, p) };
      if (!best) { const t = Math.ceil((now + 3) / 4) * 4; if (t >= m.total) return false; best = { k: 'strih', p: { t, from: q.drop }, hurry: true }; }
      this.k = best.k; this.p = best.p; this.hurry = !!best.hurry; this.list = steps(best.k, best.p, a, b); this.i = 0; this.rdy = false; this.pad = padAt(this.s.decks[b], best.p.from); return true;
    }
    /* what has to be ready before B starts */
    prep() {
      const b = 1 - this.a, y = b + 1, hot = ['strih', 'filtr', 'echo'].includes(this.k), want = [
        { v: { ['trim' + y]: 0, ['hi' + y]: 0, ['mid' + y]: 0, ['cfx' + y]: 0 }, t: `Srovnej kanál ${y} na střed.`, sub: 'TRIM, HI, MID a CFX.' },
        { v: { ['low' + y]: hot ? 0 : -1 }, t: hot ? `LOW ${y} na střed.` : `LOW ${y} úplně doleva.`, sub: hot ? 'B naskočí rovnou s basou.' : 'Dvě basy najednou nechceš.' },
        { v: { ['fader' + y]: hot ? 1 : 0 }, t: hot ? `Fader ${y} už teď nahoru.` : `Fader ${y} dolů.`, sub: hot ? 'Track stojí, takže ho nikdo neuslyší. Potom budeš mít o věc míň.' : '' },
        { v: { xf: 0 }, t: 'Crossfader na střed.' }, { sync: b, t: `SYNC ${onSide(b)}.`, sub: 'Drží stejné tempo a doby.' }];
      if (this.k === 'echo') want.push({ ch: this.a, t: `Přepínač BEAT FX dej na kanál ${this.a + 1}.` }, ...(this.rdy ? [] : [{ fx: false, t: 'BEAT FX zatím vypni.' }]));
      const q = want.find(st => !this.ok(st)); if (!q) this.rdy = true; return q;
    }
    left() { const st = this.list[this.i]; return st && st.due != null && this.a != null ? st.due - this.bar(this.a) : null; }
    skip() { const n = Math.floor(this.p.t - this.bar(this.a) - (this.k === 'filtr' ? 12 : 8)); if (n > 0) this.s.decks[this.a].seek(this.s.decks[this.a].pos() + n * BAR); }
    say(t, sub, hl, x = {}) { this.now = { t, sub, hl, ...x }; this.ui.show(this.now); }
    tick() {
      const D = this.s.decks, on = D.map(d => d.playing && !d.pre); if (this.a != null && !on[this.a]) { const b = 1 - this.a; const done = this.fin; this.clear(); this.fin = false; if (on[b]) this.a = b; if (!done) this.note = ''; }
      if (this.a == null) { if (on[0] && on[1]) this.a = this.s.get('fader1') >= this.s.get('fader2') ? 0 : 1; else if (on[0] || on[1]) this.a = on[0] ? 0 : 1; else { this.say('Pusť track, kterým chceš začít.', 'PLAY vlevo nebo vpravo.', ['L.play', 'R.play'], { start: true }); return; } const x = this.a + 1; if (this.s.get('fader' + x) < .5) { this.need = x; } }
      const a = this.a, b = 1 - a, x = a + 1; if (this.main !== a) { this.main = a; this.since = this.bar(a); }
      if (this.fin) { if (on[a]) { this.say(`Zastav deck ${x}.`, 'Už ho není slyšet.', [S(a) + '.play'], { stop: a, note: this.note }); return; } }
      if (this.need) { if (this.s.get('fader' + this.need) > .88) this.need = null; else { this.say(`Fader ${x} nahoru.`, 'Track hraje, ale není slyšet.', ['fader' + x], { v: { ['fader' + x]: 1 } }); return; } }
      if (D[b].used && !this.stay && !on[b]) { const t = this.ui.next(b); this.say(`Nahraj ${onSide(b)} další track.`, `${t.title}. ${t.why}`, [`load${b + 1}`], { load: b, next: t, note: this.note }); return; }
      if (this.tech !== set.tech) { this.tech = set.tech; if (!on[b] || !this.live) this.p = null; }
      if (!this.p && !(on[b] && this.live)) { if (!this.choose()) { this.say('Track dohrává.', `Pusť ${onSide(b)} cokoli, ať není ticho.`, [S(b) + '.play']); return; } }
      let st = this.list[this.i]; const now = this.bar(a);
      if (!this.live) {
        if (on[b]) { // B is already running: on time, or off?
          const off = ((D[b].pos() / BAR - this.p.from) - (now - this.p.t)) * 4; const li = this.list.findIndex(q => q.launch);
          if (Math.abs(off) < .6 && this.i >= li) { this.live = true; this.i = li + 1; this.note = Math.abs(off) < .3 ? 'Přesně na frázi!' : 'Dobrý, sedí to.'; return; }
          const n = Math.max(1, Math.round(Math.abs(off))); this.say(`Zastav deck ${b + 1}, je mimo frázi.`, n <= 64 ? `Pustil jsi ho o ${n} ${n === 1 ? 'dobu' : n < 5 ? 'doby' : 'dob'} ${off > 0 ? 'dřív' : 'později'}. Zkusíme další místo.` : 'Zkusíme další místo.', [S(b) + '.play'], { stop: b }); this.p = null; this.bad = true; if (!this.choose()) this.clear(); return;
        }
        if (now > this.p.t + .3) { this.p = null; this.note = 'Tahle fráze utekla, nevadí. Bude další.'; return; }
        const q = this.prep(); if (q && this.i === 0) { this.say(q.t, q.sub, this.hl(q), { ...q, note: this.note, wait: this.p.t - now }); return; }
        if (st.from != null && now < st.from) { this.say(`Za chvíli: ${st.t.charAt(0).toLowerCase() + st.t.slice(1)}`, 'Zatím poslouchej a počítej.', [], { count: st.from - now, note: this.note, wait: this.p.t - now }); return; }
      }
      if (!st) { this.count++; this.last = this.k; D[a].used = true; this.live = false; this.fin = true; this.ui.done(this.k, this.count); return; }
      if (st.launch) { this.say(`${st.t} ${onSide(b)} pad ${'ABCDEFGH'[this.pad]}.`, { blend: 'Začíná outro a B naskočí od začátku.', drop: '16 taktů do dropu na obou stranách.', double: '16 taktů do dropu na obou stranách.' }[this.k] || 'B začne rovnou dropem.', this.hl(st), { ...st, count: this.p.t - now, note: this.note, wait: this.p.t - now }); return; }
      if (this.ok(st) && (st.due == null || !st.until || now >= st.until)) { const e = st.due != null ? st.due - now : 0; this.note = st.exact ? (e > 1.2 ? `O ${Math.round(e)} ${barWord(Math.round(e))} dřív, než bylo potřeba.` : e < -1 ? `O ${Math.max(1, Math.round(-e))} ${barWord(Math.max(1, Math.round(-e)))} později. Příště připrav ruce předem.` : 'Přesně!') : this.note; this.i++; return; }
      this.say(st.t, st.sub || '', this.hl(st), { ...st, count: st.due != null ? st.due - now : null, note: this.note, late: st.due != null && now > st.due + .5 });
    }
  }

  window.PAGES.freestyle = booted => {
    const w = h('div', 'free fs'), hd = h('div', 'free-h'), bar = h('div', 'mis fs-g'), host = h('div'), list = h('aside', 'fs-l'); w.append(hd, bar, host, list); A.main.replaceChildren(w); list.hidden = true; let dead = false, sim, G, seen = '', pick = 0, busy = [false, false], openT;
    const seg = h('div', 'fs-s'), solo = btn('Sám', '', () => mode(false)), led = btn('S průvodcem', '', () => mode(true)), sel = h('select'), sl = h('label', 'fs-t'); seg.append(solo, led); for (const k in TECH) { const o = h('option', '', TECH[k]); o.value = k; sel.append(o); } sel.value = set.tech; sel.onchange = () => { set.tech = sel.value; keep(); sel.blur(); }; sl.append(h('span', '', 'Transition'), sel);
    const keys = h('p', 'keys'); [['Q', 'P', 'play vlevo / vpravo'], ['W', 'O', 'SYNC'], ['1–4', '7–0', 'hot cues'], ['X', '', 'prohodit basy'], [',', '.', 'posunout B']].forEach(([a, b, t]) => { const s = h('span'); s.append(h('kbd', '', a)); if (b) s.append(h('kbd', '', b)); s.append(t); keys.append(s); });
    const pace = h('select'), pl = h('label', 'fs-t'); for (const k in PACE) { const o = h('option', '', PACE[k]); o.value = k; pace.append(o); } pace.value = set.pace; pace.onchange = () => { set.pace = +pace.value; keep(); pace.blur(); if (G && !G.live && G.i === 0) G.p = null; }; pl.append(h('span', '', 'Střídat'), pace);
    const q = h('button', 'fs-q'), rb = btn('Nahrávat', 'fs-rb', () => rec()), out = h('aside', 'fs-l fs-o'); q.title = 'Co bude dál'; q.onclick = () => open(list.hidden); out.hidden = true; w.append(out);
    const tr = btn('Tracky', '', () => open(list.hidden)), rs = btn('Od začátku', '', () => { if (!sim.ready) return; sim.reset(); fresh(); }); hd.append(h('h1', '', 'Freestyle'), seg, sl, pl, q, keys, rb, tr, rs);
    const num = h('span', 'mis-n'), tx = h('div', 'mis-t'), t = h('b'), sub = h('span'), cnt = h('div', 'mis-c'), act = h('div', 'fs-a'); tx.append(t, sub); bar.append(num, tx, cnt, act); bar.setAttribute('aria-live', 'polite');
    const jump = hw(btn('Přeskočit čekání', '', () => { if (G && G.p && !G.live) G.skip(); }), 'browse'), put = btn('Nahrát', 'pri', () => { const n = G && G.now; if (n && n.load != null) load(n.load, n.next.id); }), other = btn('Jiný', '', () => swap(0)), same = btn('Nech ho tam', '', () => { if (G) G.stay = true; }); act.append(jump, put, other, same);
    const all = () => [...SO.list.map(s => ({ id: s.id, title: s.name, key: s.key || '', info: `${s.bpm} BPM`, own: true })), ...Object.values(window.Synth.TRACKS).map(q => ({ id: 'c:' + q.id, title: q.title, key: q.key, info: q.style })).filter(q => !SO.sub[q.id])], idOf = d => { const q = d.track; return window.Synth.TRACKS[q.id] ? 'c:' + q.id : q.id; };
    let used = [], plan = [], no = [];
    /* Up next: the key should fit, styles alternate and nothing repeats too soon. Any suggestion can be swapped. */
    const root = () => { const D = sim.decks, a = G ? G.a : null; return a == null ? D[1].track : D[1 - a].used && !G.stay ? D[a].track : D[1 - a].track; };
    const why = (c, x) => !c.key || !x.key ? 'Key neznám, poslechni si ho předem.' : relation(c.key, x.key)[0] === 'ok' ? `Key sedí: ${c.key} → ${x.key}.` : `Key ${c.key} → ${x.key} neladí, míchej krátce.`;
    const best = (c, skip) => { const sc = x => (c.key && x.key ? (relation(c.key, x.key)[0] === 'ok' ? 0 : 2) : 1) + (c.info && c.info === x.info && !x.own ? .5 : 0) - (x.own ? .3 : 0) + (used.includes(x.id) ? 3 + used.lastIndexOf(x.id) / 100 : 0); return all().filter(x => !skip.includes(x.id)).sort((a, b) => sc(a) - sc(b))[0]; };
    function fill() { const on = sim.decks.map(idOf), r = root(); plan = plan.filter(x => !on.includes(x.id)); while (plan.length < 4) { const c = plan[plan.length - 1] || { key: r.key, info: r.style }, x = best(c, [...on, ...no, ...plan.map(p => p.id)]); if (!x) break; plan.push(x); } plan.forEach((x, i) => { x.why = why(i ? plan[i - 1] : r, x); }); q.textContent = plan.length ? `Dál: ${plan.slice(0, 2).map(x => x.title).join(', ')}` : ''; }
    function swap(k) { const x = plan[k]; if (!x) return; const on = sim.decks.map(idOf), c = k ? plan[k - 1] : root(); no.push(x.id); let y = best(c, [...on, ...no, ...plan.slice(0, k).map(p => p.id)]); if (!y) { no = [x.id]; y = best(c, [...on, ...no, ...plan.slice(0, k).map(p => p.id)]); } plan = plan.slice(0, k); if (y) plan.push(y); fill(); seen = ''; if (!list.hidden) draw(); }
    /* set recording: taken before the volume, so muting doesn't spoil it */
    let R = null; const two = n => String(n).padStart(2, '0'), mmss = s => `${Math.floor(s / 60)}:${two(Math.floor(s % 60))}`;
    function rec() {
      if (R) { R.m.stop(); return; } if (!sim.ready) { sim.msg('Nejdřív zapni simulátor.'); return; } const type = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus'].find(x => window.MediaRecorder && MediaRecorder.isTypeSupported(x)); if (!type) { sim.msg('Tenhle prohlížeč neumí nahrávat. Zkus Chrome nebo Edge.'); return; }
      const ac = U.audio(), dst = ac.createMediaStreamDestination(), m = new MediaRecorder(dst.stream, { mimeType: type, audioBitsPerSecond: 192000 }), r = R = { m, t0: ac.currentTime, log: [], parts: [] }; sim.lim.connect(dst); sim.decks.forEach(d => { d.heard = false; }); m.ondataavailable = e => { if (e.data.size) r.parts.push(e.data); };
      m.onstop = () => { try { sim.lim.disconnect(dst); } catch (e) {} R = null; rb.textContent = 'Nahrávat'; rb.classList.remove('on'); const d = new Date(), f = new File(r.parts, `DJUOLINGO set ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}${two(d.getMinutes())}.${type.includes('mp4') ? 'm4a' : 'webm'}`, { type: type.split(';')[0] }); if (dead) give(f); else result(f, r.log); };
      m.start(4000); rb.classList.add('on'); out.hidden = true; sim.msg('Nahrávám. Stejným tlačítkem to ukončíš.');
    }
    const give = f => { const a = h('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
    function result(f, log) {
      open(false); const au = h('audio'), box = h('div', 'fs-i'), row = h('div', 'row'); let saved = false; au.controls = true; au.volume = Math.min(1, U.volume() / 100); au.src = URL.createObjectURL(f); au.onloadedmetadata = () => { if (au.duration === Infinity) { au.currentTime = 1e7; au.ontimeupdate = () => { au.ontimeupdate = null; au.currentTime = 0; }; } }; au.onplay = () => sim.decks.forEach(d => { if (d.playing) d.play(); });
      log.forEach(([s, n]) => { const b = h('button', 'fs-r'), t = h('b', '', n); t.dataset.raw = 1; b.append(h('span', '', mmss(s)), t); b.onclick = () => { au.currentTime = Math.max(0, s - 8); au.play(); }; box.append(b); });
      const no = btn('Zahodit', '', () => { if (!saved && !no.dataset.a) { no.dataset.a = 1; no.textContent = 'Opravdu?'; return; } au.pause(); URL.revokeObjectURL(au.src); out.hidden = true; }); row.append(btn('Uložit do počítače', 'pri', () => { saved = true; give(f); no.textContent = 'Zavřít'; }), no); const top = h('div'); top.append(h('h2', '', 'Tvůj set'), au, h('p', 'mut', 'Klikni na track a poslechneš si přechod do něj.')); out.replaceChildren(top, box, row); out.hidden = false;
    }
    const heard = () => { if (!R) return; const s = U.audio().currentTime - R.t0, t = `Ukončit ${mmss(s)}`; if (rb.dataset.t !== t) { rb.dataset.t = t; rb.textContent = t; } sim.decks.forEach((d, i) => { if (d.playing && !d.heard && sim.get('fader' + (i + 1)) > .3) { d.heard = true; R.log.push([s, d.track.title]); } }); };
    const leave = e => { if (R) { e.preventDefault(); e.returnValue = ''; } }; addEventListener('beforeunload', leave);
    const ui = {
      next() { if (!plan.length) fill(); return plan[0]; },
      show(n) {
        const name = G.k && !n.start && n.load == null ? TECH[G.k] : G.count ? `${G.count}×` : ''; const k = [n.t, n.sub, n.note, name].join('|'); if (k !== seen) { seen = k; num.textContent = name; t.textContent = n.t; sub.textContent = [n.note, n.sub].filter(Boolean).join(' '); bar.classList.toggle('good', !!n.note && /^(Přesně|Dobrý)/.test(n.note)); }
        sim.hw.highlight(n.hl || []); let a = '', b = ''; if (n.count != null) { const c = n.count; if (c > 1) { a = Math.ceil(c - .001); b = barWord(a); } else if (c > 0) { a = Math.ceil(c * 4 - .001); b = 'poslední takt'; } else { a = '0'; b = 'teď'; } } if (cnt.dataset.k !== a + b) { cnt.dataset.k = a + b; cnt.replaceChildren(); if (b) cnt.append(h('b', '', a), h('span', '', b)); } cnt.classList.toggle('soon', n.count != null && n.count <= 1); bar.classList.toggle('late', !!n.late);
        jump.hidden = !(n.wait > 14) || G.live || !list.hidden; put.hidden = other.hidden = same.hidden = n.load == null; if (n.load != null) { const q = `Nahrát ${n.next.title.slice(0, 18)}`; if (put.dataset.t !== q) { put.dataset.t = q; put.textContent = q; } }
      },
      done(k, c) { window.REW.did('free'); sim.msg(`${TECH[k]} hotový. ${c === 1 ? 'První transition!' : `Už ${c} za sebou.`}`); }
    };
    function mode(g) { set.guide = g; keep(); w.classList.toggle('solo', !g); solo.setAttribute('aria-pressed', !g); led.setAttribute('aria-pressed', g); if (sim && sim.ready) { sim.hw.highlight([]); G.clear(); G.live = G.fin = false; seen = ''; } } 
    function fresh() { sim.decks.forEach(d => { d.cues = cues(d.track); d.used = false; }); G = new Guide(sim, ui); seen = ''; window.FREE.guide = G; used = sim.decks.map(idOf); plan = []; no = []; fill(); }
    async function load(i, id) {
      if (!sim.ready || busy[i]) return; const d = sim.decks[i]; if (d.playing && sim.get('fader' + (i + 1)) > .05) { sim.msg(`Deck ${i + 1} hraje. Nejdřív mu stáhni fader.`); return; } busy[i] = true; sim.msg('Nahrávám…'); let T; try { const s = SO.list.find(q => q.id === id); T = s ? await SO.track(s) : await U.track(id.slice(2)); } catch (e) {} busy[i] = false; if (dead) return; if (!T) { sim.msg('Tenhle song se nepodařilo načíst.'); return; }
      sim.put(i, T, cues(T)); used = used.filter(q => q !== id).concat(id); d.used = d.heard = false; plan = plan[0] && plan[0].id === id ? plan.slice(1) : []; no = []; if (G) { G.stay = false; if (!G.live) G.p = null; } sim.msg(`${T.title} je na decku ${i + 1}.`); fill(); draw();
    }
    function draw() { const L = all(); pick = Math.max(0, Math.min(L.length - 1, pick)); const on = sim && sim.ready ? sim.decks.map(idOf) : []; list.replaceChildren(); const nx = h('div', 'fs-n'); if (set.guide && plan.length) { nx.append(h('h2', '', 'Dál zahraj')); plan.forEach((x, k) => { const r = h('div', 'fs-r'), n = h('div'), nm = h('b', '', `${k + 1}. ${x.title}`); nm.dataset.raw = 1; n.append(nm, h('span', '', x.why)); r.append(n, btn('Jiný', '', () => swap(k))); nx.append(r); }); } nx.append(h('h2', '', 'Tracky')); list.append(nx); const box = h('div', 'fs-i'); L.forEach((q, k) => { const r = h('div', 'fs-r' + (k === pick ? ' cur' : '')), n = h('div'), nm = h('b', '', q.title); if (q.own) nm.dataset.raw = 1; n.append(nm, h('span', '', [q.key, q.info].filter(Boolean).join(', '))); r.append(n); [0, 1].forEach(i => { const b = btn(i ? 'P' : 'L', 'sng-d d' + i, () => load(i, q.id)); b.className = 'sng-d d' + i; b.title = i ? 'Nahrát vpravo' : 'Nahrát vlevo'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', on[i] === q.id); r.append(b); }); box.append(r); }); list.append(box); const m = btn('Přidat vlastní songy', '', () => A.go('songs')); list.append(m); const c = box.querySelector('.cur'); if (c && !list.hidden) c.scrollIntoView({ block: 'nearest' }); }
    function open(v) { list.hidden = !v; if (v) draw(); clearTimeout(openT); }
    const listen = (ty, id, v, o) => { if (!sim.ready) return; if (ty === 'turn') { if (list.hidden) open(true); else { pick += v; draw(); } clearTimeout(openT); openT = setTimeout(() => open(false), 6000); return; } if (ty !== 'press' || o.turn) return; const m = /^load([12])$/.exec(id); if (m) { const i = +m[1] - 1, n = G && G.now, sug = set.guide && list.hidden && n && n.load === i ? n.next.id : null; load(i, sug || (list.hidden ? ui.next(i).id : all()[pick].id)); open(false); } else if (id === 'browse' && !list.hidden) open(false); }; MI.listeners.add(listen);
    num.textContent = ''; t.textContent = 'Zapni zvuk a jdeme na to.'; sub.textContent = 'Průvodce ti bude říkat, co a kdy udělat. Nic nepokazíš.'; [jump, put, other, same].forEach(b => { b.hidden = true; }); mode(set.guide);
    sim = new window.Sim(host, { onReady(s) { booted(); fresh(); s.onTick = () => { heard(); if (set.guide && G) G.tick(); }; s.onEvent = e => { if (e.k !== 'set' && e.k !== 'del') return; const d = s.decks[e.d], q = SO.list.find(x => x.id === d.track.id); if (q) SO.setHot(q, d.cues, d.track); }; } }); window.FREE = { load, rec, swap, get plan() { return plan; }, get sim() { return sim; } }; SO.ready.then(() => { if (!dead && !list.hidden) draw(); });
    return { sim, stop() { dead = true; if (R) R.m.stop(); removeEventListener('beforeunload', leave); clearTimeout(openT); MI.listeners.delete(listen); sim.destroy(); } };
  };
})();
