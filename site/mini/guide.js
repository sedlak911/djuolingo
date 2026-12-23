/* The guide: tells what to do next, one thing at a time. It reads the markers of both tracks (start, build, drop, outro), finds the next place
   for a transition and leads through it. Nothing can be broken: whatever is missed, it just finds another place.
   Everything counts in bars of the mix on the timeline of the playing deck. */
(function () {
  'use strict';
  const E = window.Engine, { mix, decks } = E, AB = i => G.hw ? String(i + 1) : i ? 'B' : 'A', PAD = ['START', 'BUILD', 'DROP', 'OUTRO'];

  /* {0} the playing deck, {1} the coming one */
  const TX = {
    gd: ['Guide', 'Průvodce'], gdH: ['Tells you what to do and when.', 'Říká ti, co a kdy udělat.'], now: ['NOW', 'TEĎ'], bt1: ['beat', 'doba'], bt2: ['beats', 'doby'],
    n_cut: ['Phrase cut', 'Phrase cut'], n_echo: ['Echo out', 'Echo out'], n_filter: ['Filter out', 'Filter out'], n_drop: ['Drop swap', 'Drop swap'], n_blend: ['Bass swap', 'Bass swap'], n_double: ['Double drop', 'Double drop'],
    d_cut: ['One cut and {1} is playing.', 'Jeden střih a hraje {1}.'], d_echo: ['{0} fades away in an echo.', '{0} zmizí v ozvěně.'], d_filter: ['The filter eats {0}, then {1} drops.', 'Filtr sebere {0} a pak dropne {1}.'], d_drop: ['{1} takes over right on the drop.', '{1} to převezme přesně na dropu.'], d_blend: ['{1} comes in quietly, then the basses swap.', '{1} přijde potichu, pak prohodíš basy.'], d_double: ['Both drops land at once.', 'Oba dropy dopadnou naráz.'],
    s_start: ['Press PLAY on {0}.', 'Zmáčkni PLAY na {0}.'], s_startS: ['The guide takes it from there.', 'Dál ti průvodce řekne, co dělat.'],
    s_mute: ['Slide the crossfader to {0}.', 'Přejeď crossfaderem na {0}.'], s_muteS: ['{0} plays, but nobody hears it.', '{0} hraje, ale není slyšet.'],
    s_loop: ['Turn off LOOP on {0}.', 'Vypni LOOP na {0}.'], s_loopS: ['The track stands still in it.', 'Track se v něm nehne z místa.'],
    s_load: ['Next on {1}: {2}', 'Další na {1}: {2}'], s_pick: ['Tap {1} and choose a track.', 'Ťukni na {1} a vyber track.'], load: ['Load', 'Nahrát'], skip: ['Skip', 'Přeskočit'], w_key: ['The keys fit together.', 'Tóniny k sobě sedí.'], w_bpm: ['The tempo is close.', 'Tempo je blízko.'], w_far: ['It will be a change.', 'Bude to změna.'],
    s_eq: ['Turn {2} on {1} back on.', 'Zapni zpátky {2} na {1}.'], s_flt: ['Tap FILTER on {1}, it is still on.', 'Ťukni na FILTER u {1}, je zapnutý.'],
    s_bass: ['Turn off BASS on {1}.', 'Vypni BASS na {1}.'], s_bassS: ['Two basses at once fight.', 'Dvě basy naráz se perou.'], s_side: ['Crossfader all the way to {0}.', 'Crossfader úplně na {0}.'], s_sideS: ['{1} will start unheard.', '{1} se rozjede potichu.'],
    s_next: ['Coming up: {2}', 'Teď přijde: {2}'], s_go: ['Press {2} on {1}.', 'Zmáčkni {2} na {1}.'], s_goS: ['It waits for zero by itself.', 'Na nulu si počká samo.'], s_early: ['Too early. Press {2} on {1} again.', 'Moc brzo. Zmáčkni {2} na {1} znovu.'], s_armed: ['Good. {1} starts on zero.', 'Dobrý. {1} se rozjede na nule.'],
    s_mid: ['Slowly slide the crossfader to the middle.', 'Pomalu posuň crossfader na střed.'], s_midS: ['{1} comes in without its bass.', '{1} přichází bez basů.'], s_swap: ['On zero press SWAP BASS.', 'Na nule zmáčkni PROHODIT BASY.'], s_swapS: ['The new phrase brings the new bass.', 'S novou frází přijde nová basa.'],
    s_out: ['Slowly slide the crossfader to {1}.', 'Pomalu přejeď crossfaderem na {1}.'], s_outS: ['{0} leaves, nobody notices.', '{0} odejde a nikdo si nevšimne.'], s_cut: ['On zero: crossfader to {1}!', 'Na nule crossfader na {1}!'], s_cutS: ['Tap its {1} end, that is the fastest.', 'Nejrychlejší je ťuknout na konec u {1}.'], s_fast: ['Now the crossfader to {1}!', 'Teď crossfader na {1}!'],
    s_hold: ['Hold ECHO on {0} and keep it.', 'Podrž ECHO na {0} a nepouštěj.'], s_rel: ['Let go of ECHO.', 'Pusť ECHO.'], s_hands: ['Hands off. Wait for the drop.', 'Ruce pryč. Čekej na drop.'], s_up: ['Slowly push FILTER on {0} to the right.', 'Pomalu posouvej FILTER na {0} doprava.'], s_upS: ['The bass goes away, the tension grows.', 'Basy mizí a roste napětí.'],
    s_stop: ['Stop {0}.', 'Zastav {0}.'], s_stopS: ['Nobody hears it any more.', 'Už ho není slyšet.'], s_end: ['{0} is ending. Press DROP on {1}!', '{0} končí. Zmáčkni DROP na {1}!'],
    r_ok: ['Right on time!', 'Přesně!'], r_early: ['A bit early, never mind.', 'Trochu brzo, nevadí.'], r_late: ['A bit late, never mind.', 'Trochu pozdě, nevadí.'], r_done: ['{2}: done!', '{2}: máš to!'], r_miss: ['Never mind, there is another place.', 'Nevadí, zkusíme další místo.'],
    /* the same steps on a real controller: channel faders, LOW, CFX and BEAT FX */
    h_mute: ['Fader {0} up.', 'Fader {0} nahoru.'], h_load: ['Press LOAD {1}: {2}', 'Zmáčkni LOAD {1}: {2}'], h_pick: ['Pick a track with the knob, then LOAD {1}.', 'Knoflíkem vyber track a zmáčkni LOAD {1}.'], h_eq: ['{2} {1} to the middle.', '{2} {1} na střed.'], h_flt: ['CFX {1} to the middle.', 'CFX {1} na střed.'], h_bass: ['LOW {1} all the way left.', 'LOW {1} úplně doleva.'], h_side: ['Fader {1} all the way down.', 'Fader {1} úplně dolů.'], s_ready: ['Fader {1} all the way up.', 'Fader {1} úplně nahoru.'], s_readyS: ['The track stands, so nobody hears it.', 'Track stojí, takže ho nikdo neuslyší.'], s_center: ['Crossfader to the middle.', 'Crossfader na střed.'],
    h_go: ['Press pad {2} on deck {1}.', 'Zmáčkni pad {2} na decku {1}.'], h_early: ['Too early. Press pad {2} on deck {1} again.', 'Moc brzo. Zmáčkni znovu pad {2} na decku {1}.'], h_mid: ['Slowly raise fader {1}.', 'Pomalu zvedej fader {1}.'], h_swap: ['On zero: LOW {0} left, LOW {1} to the middle.', 'Na nule: LOW {0} doleva, LOW {1} na střed.'], h_swapS: ['Both hands at once.', 'Obě ruce naráz.'], h_out: ['Slowly lower fader {0}.', 'Pomalu stahuj fader {0}.'], h_cut: ['On zero: fader {0} down!', 'Na nule fader {0} dolů!'], h_cutS: ['Deck {1} plays full from its drop.', 'Deck {1} hraje naplno od dropu.'], h_loop: ['Turn off the loop on deck {0}.', 'Vypni loop na decku {0}.'], h_fast: ['Now fader {0} down!', 'Teď fader {0} dolů!'],
    h_hold: ['Turn on BEAT FX, set to channel {0}.', 'Zapni BEAT FX, přepnutý na kanál {0}.'], h_rel: ['Turn BEAT FX off.', 'Vypni BEAT FX.'], h_up: ['Slowly turn CFX {0} to the right.', 'Pomalu toč CFX {0} doprava.'], h_pad8: ['Hold pad 8 on deck {0} and keep it.', 'Podrž pad 8 na decku {0} a nepouštěj.'], h_pad8r: ['Let go of pad 8.', 'Pusť pad 8.'], h_end: ['Deck {0} is ending. Press pad 3 on deck {1}!', 'Deck {0} končí. Zmáčkni pad 3 na decku {1}!'], h_start: ['Press PLAY on deck {0}.', 'Zmáčkni PLAY na decku {0}.'], h_stop: ['Stop deck {0}.', 'Zastav deck {0}.']
  };

  const heard = () => E.now() - E.lag(), bar = (d, p = d.pos(heard())) => d.beats(p) / 4;
  const marks = d => { const c = d.tr.cues.map(p => Math.round(bar(d, p))), m = d.tr.m; return { start: c[0], build: c[1], drop: c[2], outro: c[3], drop2: m.drop2 ? m.drop2 * d.m : null, end: Math.min(bar(d, d.tr.len), m.total * d.m) }; };

  /* t: the bar where the other deck starts, pad: from which jump, mid: the basses swap, end: the old track is gone */
  const cuts = a => { const o = []; for (let t = a.drop + 16; t < a.outro; t += 16) o.push(t); o.push(a.outro); for (let t = a.outro + 8; t < a.end - 2; t += 8) o.push(t); return o.map(t => ({ t, pad: 2 })); };
  const PLANS = {
    cut: cuts, echo: cuts, filter: cuts,
    drop: (a, q) => q.drop - q.build < 8 ? [] : [a.drop, a.drop2, a.outro].filter(Boolean).map(d => ({ t: d - (q.drop - q.build), pad: 1, mid: d, end: d + 1 })),
    blend(a, q) { const o = []; for (let t = a.outro; a.end - t >= 16; t += 8) { const n = Math.min(32, Math.floor((a.end - t) / 8) * 8); if (q.drop - q.start >= n / 2) o.push({ t, pad: 0, mid: t + n / 2, end: t + n }); } return o; },
    double: (a, q) => q.drop - q.build < 8 ? [] : [a.drop, a.drop2].filter(d => d && a.outro - d >= 24).map(d => ({ t: d - (q.drop - q.build), pad: 1, d, mid: d + 16, end: d + 24 }))
  };
  const EASY = Object.keys({ cut: 1, blend: 1, echo: 1, drop: 1, filter: 1, double: 1 }), LEAD = { cut: 6, echo: 6, filter: 10, drop: 7, blend: 7, double: 7 }, PACE = 16;

  let a = null, k, p, list, i, live, fin, set, tidy, since = 0, last = '', only = null, ctx, sug = null, note = null; const times = {}, used = [null, null];
  const reset = () => { k = p = list = null; i = 0; live = fin = set = false; }, tell = (key, ms = 2600) => { note = { key, k, until: performance.now() + ms }; };
  const toB = () => mix.xf * (a ? -1 : 1), gone = () => G.hw ? mix.vol[a] < .08 || toB() > .9 : toB() > .9, half = () => G.hw ? mix.vol[1 - a] > .85 : toB() > -.12, bass = d => mix.eq[d].low > .5;

  /* what follows after the other deck was started (at: when, exact: on zero, from: not sooner) */
  function steps() {
    const b = 1 - a, mid = { id: 's_mid', sub: 's_midS', from: p.t, at: (p.d || p.mid) - 1, hl: ['xf'], ok: half }, swap = { id: 's_swap', sub: 's_swapS', at: p.mid, exact: true, hl: ['swap'], ok: () => !bass(a) && bass(b) }, end = (id, at, exact, sub) => ({ id, sub, at, exact, hl: ['xf'], ok: gone });
    return { blend: () => [mid, swap, end('s_out', p.end, false, 's_outS')], drop: () => [mid, swap, end('s_fast', p.end)],
      double: () => [mid, { id: 's_hands', at: p.d, hl: [], ok: n => n >= p.d }, swap, end('s_out', p.end, false, 's_outS')],
      cut: () => [end('s_cut', p.t, true, 's_cutS')], filter: () => [end('s_cut', p.t, true, 's_cutS')],
      echo: () => [{ id: 's_hold', from: p.t - 2, at: p.t, hl: ['echo' + a], ok: n => mix.echo[a] || n > p.t + .5 }, end('s_cut', p.t, true, 's_cutS')] }[k]();
  }
  /* the nearest usable place; what was not tried yet and is easy goes first */
  function choose(now) {
    const b = 1 - a, A = marks(decks[a]), B = marks(decks[b]); let best = null;
    for (const q of only ? [only] : EASY.filter(q => q !== 'filter' || !G.hw || G.hw('cfx1'))) for (const x of PLANS[q](A, B)) { const w = x.t + EASY.indexOf(q) * 12 + (times[q] || 0) * 60 + (q === last ? 40 : 0) + (x.t < since + PACE ? 500 : 0); if (x.t >= 0 && x.t - now >= LEAD[q] && x.t < A.end - 1 && (!best || w < best.w)) best = { q, x, w }; }
    if (!best) { const t = Math.ceil((now + 3) / 4) * 4; if (t > A.end - 1) return false; best = { q: 'cut', x: { t, pad: 2 } }; }
    k = best.q; p = best.x; list = steps(); i = 0; live = false; return true;
  }
  /* the mixer before the other deck starts */
  function prep(armed) {
    const b = 1 - a, e = mix.eq[b], full = p.pad === 2;
    if (e.mid < .5) return ['s_eq', '', ['eq' + b + 'mid'], 'MID']; if (e.hi < .5) return ['s_eq', '', ['eq' + b + 'hi'], 'HIGH']; if (Math.abs(mix.filter[b]) > .15) return ['s_flt', '', ['fl' + b]];
    if (full && !bass(b)) return ['s_eq', '', ['eq' + b + 'low'], 'BASS']; if (!full && bass(b)) return ['s_bass', 's_bassS', ['eq' + b + 'low']]; if (armed) return null; if (!G.hw) return toB() > -.9 ? ['s_side', 's_sideS', ['xf']] : null;
    if (Math.abs(mix.xf) > .3) return ['s_center', '', ['xf']]; return full && mix.vol[b] < .85 ? ['s_ready', 's_readyS', []] : !full && mix.vol[b] > .08 ? ['s_side', 's_sideS', []] : null;
  }

  /* what a smaller controller does not have is done in another way */
  const NEED = { h_load: 'load1', h_pick: 'browse', h_hold: 'fxon', h_rel: 'fxon' }, ELSE = { h_hold: 'h_pad8', h_rel: 'h_pad8r' };
  const own = k => { const n = k.replace(/^s_/, 'h_'); return !G.hw || n === k || !TX[n] ? k : NEED[n] && !G.hw(NEED[n]) ? ELSE[n] || k : n; };
  const say = (id, sub, hl = [], x = {}) => ({ id, text: own(id), sub: sub && own(sub), hl, args: [AB(a || 0), AB(1 - (a || 0)), x.arg], left: null, ...x });
  function think() {
    const on = decks.map(d => d.playing && !d.pre);
    if (a !== null && !on[a]) { reset(); tidy = true; a = on[1 - a] ? 1 - a : null; if (a !== null) since = bar(decks[a]); }
    if (a === null) { reset(); tidy = false; if (!on[0] && !on[1]) { const s = decks[0].tr || !decks[1].tr ? 0 : 1; return say('s_start', 's_startS', ['play' + s], { args: [AB(s)] }); } a = on[0] && on[1] ? (E.gain(0) >= E.gain(1) ? 0 : 1) : on[0] ? 0 : 1; since = bar(decks[a]); }
    const b = 1 - a, A = decks[a], B = decks[b], now = bar(A), armed = !!p && B.waiting && B.wantAt === p.t * 4; used[a] = A.tr; if (armed) set = true;

    /* the old deck can't be heard any more: tidy up and stop it */
    if (on[b] && E.gain(a) < .06 && E.gain(b) > .5) { if (!fin) { fin = true; tidy = true; if (k && (live || set)) { times[k] = (times[k] || 0) + 1; last = k; tell('r_done', 4000); ctx.done(); } } if (mix.echo[a]) return say('s_rel', '', ['echo' + a]); const x = clean(b, [AB(a), AB(b)]); if (x) return x; return say('s_stop', 's_stopS', ['play' + a]); }
    fin = false; if (tidy && !live) { const x = clean(a, [AB(b), AB(a)]); if (x) return x; tidy = false; }
    if (E.gain(a) < .5 && !live && !armed) return G.hw && mix.vol[a] > .5 ? say('s_center', '', ['xf']) : say('s_mute', 's_muteS', ['xf']);
    if (A.loop && !live) return say('s_loop', 's_loopS', ['loop' + a]);
    if (ctx.busy(b)) return say('loading'); if (!B.tr) return say('s_pick', '', ['name' + b]);
    if (used[b] === B.tr && !on[b]) { if (!sug || sug.b !== b) sug = { b, ...ctx.next(b) }; return say('s_load', sug.why, ['go'], { arg: sug.title, act: 'load' }); } sug = null;
    if (!on[b]) B.m = B.fit();
    if (!p && !choose(now)) return say('s_end', '', ['pad' + b + 2]);

    if (!live) {
      const left = p.t - now, off = on[b] ? (bar(B) - bar(B, B.tr.cues[p.pad])) - (now - p.t) : 9;
      if (Math.abs(off) < .3 && left < .3) live = true;
      else if (left < -.3) { reset(); tell('r_miss'); return think(); }
      else {
        const x = prep(armed); if (x) return say(x[0], x[1], x[2], { arg: x[3] === 'BASS' && G.hw ? 'LOW' : x[3] === 'HIGH' && G.hw ? 'HI' : x[3], left });
        if (k === 'filter' && left > 2.5 && left <= 8 && mix.filter[a] < .6) return say('s_up', 's_upS', ['fl' + a], { left });
        if (!armed) { if (left > 4) return say('s_next', 'd_' + k, [], { arg: ctx.t('n_' + k), left, act: left > (k === 'filter' ? 14 : 10) && !on[b] ? 'skip' : null }); return say(on[b] ? 's_early' : 's_go', 's_goS', ['pad' + b + p.pad], { arg: G.hw ? p.pad + 1 : PAD[p.pad], left }); }
        if (list[i].from !== undefined ? now < list[i].from : !list[i].exact) return say('s_armed', 'd_' + k, [], { left });
      }
    }
    if (live && !on[b]) { reset(); return think(); }
    for (; i < list.length && list[i].ok(now); i++) if (list[i].exact) { const d = (now - list[i].at) * 4; tell(d < -1.3 ? 'r_early' : d > 1.3 ? 'r_late' : 'r_ok'); }
    const s = list[i]; if (!s) return live ? say('s_out', 's_outS', ['xf']) : say('s_armed', 'd_' + k, [], { left: p.t - now }); const left = s.at - now;
    return say(s.id, s.sub, s.exact && left > 1 ? [] : s.hl, { left, exact: s.exact });
  }
  /* the deck that stays has to sound whole */
  function clean(d, args) { const e = mix.eq[d], q = [['low', 'BASS'], ['mid', 'MID'], ['hi', 'HIGH']].find(x => e[x[0]] < .5); return q ? say('s_eq', '', ['eq' + d + q[0]], { args: [...args, G.hw ? { BASS: 'LOW', MID: 'MID', HIGH: 'HI' }[q[1]] : q[1]] }) : Math.abs(mix.filter[d]) > .15 ? say('s_flt', '', ['fl' + d], { args }) : null; }

  const G = window.Guide = {
    TX, on: false, hw: null, now: null, /* hw: a function that says what the connected controller has */ get sug() { return G.on ? sug : null; }, get plan() { return p && { k, ...p, live, a }; }, get times() { return times; }, set only(v) { only = v; reset(); },
    start(c) { ctx = c; }, set(v) { G.on = v; a = null; tidy = false; note = null; reset(); },
    tick() { const n = think(); if (note && performance.now() < note.until) n.note = [note.key, note.k]; else note = null; return G.now = n; },
    /* the right button pressed up to four bars early waits for the phrase; PLAY counts as well */
    catch(d, n) { if (!G.on || a === null || d !== 1 - a || !p || live || (n >= 0 ? n !== p.pad : decks[d].playing || decks[d].waiting) || !decks[d].tr || !decks[a].playing) return false; const left = p.t - decks[a].beats() / 4; if (left < .02 || left > 4.1) return false; decks[d].goAt(decks[d].tr.cues[p.pad], p.t * 4); return p.pad + 1; },
    act() { const n = G.now; if (!n || !n.act) return; if (n.act === 'load') { ctx.load(sug.b, sug.id); return; } const by = Math.floor(p.t - bar(decks[a]) - (k === 'filter' ? 12 : 8)); if (by > 0) decks[a].skip(by); }
  };
})();
