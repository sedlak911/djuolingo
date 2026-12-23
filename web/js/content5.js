/* Advanced missions: long mixes, drops, loops and the final exam. */
(function () {
  'use strict';
  const C = window.CONTENT, { LESSONS, MISSIONS } = C, { startAt, swapped, bDrop, onTime, onBar, fit } = C.fn, { BEAT, BAR } = window.SimU;
  const now = () => window.SimU.audio().currentTime;

  /* ---- helpers ---- */
  const back = s => s.get('low2') < -.7 && s.get('low1') > -.25;
  const beatWord = n => { n = Math.abs(n); return n === 1 ? '1 dobu' : n < 5 ? `${n} doby` : `${n} dob`; };
  const miss = o => ({ fail: `O ${beatWord(o)} ${o > 0 ? 'pozdě' : 'brzo'}. Fráze by se nepotkaly.` });
  /* starting deck i, also with pad n, at the moment when the other deck is at out(s) (in seconds) */
  const startOn = (i, n, out) => ({
    event(s, e) { if (e.d !== i || (e.k !== 'hot' && e.k !== 'play')) return; const side = i ? 'pravý' : 'levý';
      if (e.k !== 'hot' || e.n !== n) return { fail: `Chci ${side} pad ${'ABCDEFGH'[n]}.` };
      const d = s.decks[i], o = Math.round(((s.decks[1 - i].pos() - out(s)) - (d.pos() - d.cues[n])) / BEAT); return o ? miss(o) : { ok: 'Přesně na jedničku!' }; },
    tick(s) { if (s.decks[1 - i].pos() > out(s) + 1.2 * BAR) return { fail: 'Fráze ti utekla. Zkus to znovu.' }; },
    count: s => (out(s) - s.decks[1 - i].pos()) / BAR });
  /* after a checkpoint in the middle of a mission the playing deck starts again by itself */
  const resume = i => s => { const d = s.decks[i]; if (!d.playing) d.start(d.p0); };
  const drop2Cue = (s, i) => { s.decks[i].cues[6] = s.decks[i].track.m.drop2 * BAR; };

  /* clock for missions where the track position jumps or runs in a loop */
  let T = 0; const since = () => (now() - T) / BAR;
  const jump = (bars, n) => ({ count: () => bars - since(), hl: [`L.pad${n + 1}`],
    event(s, e) { if (e.d !== 0 || e.k !== 'hot') return; if (e.n !== n) return { fail: `Chci levý pad ${'ABCDEFGH'[n]}.` }; const o = Math.round((since() - bars) * 4); return o ? miss(o) : { ok: 'Sedí na jedničku.' }; },
    tick() { if (since() > bars + 1.2) return { fail: 'Skok nepřišel. Zkus to znovu.' }; } });
  let loopA = 0;

  const PLAYB = startAt(81, 17, 1);

  const NEW = {
    /* 1 */
    dlouhy: { anchor: 129, setup(s) { s.decks[0].p0 = s.at(0, 121); s.val('low2', -1); s.val('hi2', -.6); s.val('mid2', -.6); s.val('fader2', 0); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track.', sub: 'B je připravený: LOW dole, HI a MID napůl, SYNC svítí.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad A.', hl: ['R.pad1'], ...startAt(129, 1, 0) },
      { t: 'Zvedej fader 2 až nahoru.', sub: 'Máš na to 8 taktů.', hl: ['fader2'], count: s => 137 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'Na nule prohoď výšky: HI 1 doleva, HI 2 na střed.', sub: 'Levá ruka HI 1, pravá HI 2. Myší: klikni na jeden a hned na druhý.', hl: ['hi1', 'hi2'], ...onBar(0, 137, s => s.get('hi1') < -.7 && s.get('hi2') > -.2) },
      { t: 'Na nule prohoď basy: LOW 1 doleva, LOW 2 na střed.', sub: 'S myší klávesa X.', hl: ['low1', 'low2'], ...onBar(0, 145, swapped) },
      { t: 'Na nule prohoď středy: MID 1 doleva, MID 2 na střed.', hl: ['mid1', 'mid2'], ...onBar(0, 153, s => s.get('mid1') < -.7 && s.get('mid2') > -.2) },
      { t: 'Teď stahuj fader 1 až dolů.', sub: 'Z A už skoro nic nezbylo.', hl: ['fader1'], count: s => 161 - s.bar(0), ok: s => s.get('fader1') < .06 },
      { t: 'Nesahej na nic a počkej si na drop.', hl: [], count: s => 33 - s.bar(1), ok: s => s.bar(1) >= 33.5, say: 'Celý EQ blend. Nikdo nepozná, kde skončil jeden track a začal druhý.' }] },

    /* 2 */
    twodrops: { anchor: 97, setup(s) { s.decks[0].p0 = s.at(0, 75); s.val('low2', -1); s.val('fader2', 0); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track. Dneska dva drop swapy po sobě.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad B.', hl: ['R.pad2'], ...startAt(81, 17, 1) },
      { t: 'Zvedej fader 2 nahoru.', hl: ['fader2'], count: s => 97 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'Na nule: fader 1 dolů a LOW 2 na střed!', sub: 'Levá fader 1, pravá LOW 2.', hl: ['fader1', 'low2'], ...onBar(0, 97, bDrop, 'První drop swap sedí.') },
      { t: 'Teď připrav A na cestu zpátky. Nejdřív ho zastav.', sub: 'PLAY vlevo. Hraje už jen B.', hl: ['L.play'], check: 1, enter: resume(1), ok: s => !s.decks[0].playing },
      { t: 'LOW 1 úplně doleva.', hl: ['low1'], ok: s => s.get('low1') < -.85 },
      { t: 'SYNC na levém decku.', sub: 'Teď přichází A, takže SYNC patří na něj.', hl: ['L.sync'], ok: s => s.decks[0].sync },
      { t: 'Na nule zmáčkni levý pad B.', sub: '16 taktů do dropu A i do konce dropu B.', hl: ['L.pad2'], ...startOn(0, 1, s => s.at(1, 33) + 16 * BAR) },
      { t: 'Zvedej fader 1 nahoru.', hl: ['fader1'], count: s => 65 - s.bar(1), ok: s => s.get('fader1') > .9 },
      { t: 'Na nule: LOW 1 na střed a fader 2 dolů!', sub: 'Levá LOW 1, pravá fader 2.', hl: ['low1', 'fader2'], ...onBar(1, 65, s => s.get('fader2') < .1 && s.get('low1') > -.25), say: 'Tam a zpátky. Tohle už je kus setu.' }] },

    /* 3 */
    tripleswap: { anchor: 97, setup(s) { s.decks[0].p0 = s.at(0, 93); s.val('low2', -1); s.decks[1].sync = true; }, steps: [
      { t: 'Uber TRIM 1 i TRIM 2 kousek doleva.', sub: 'Dva dropy jsou nahlas.', hl: ['trim1', 'trim2'], ok: s => s.get('trim1') < -.08 && s.get('trim2') < -.08 },
      { t: 'Pusť levý track.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad C.', sub: 'Oba dropy naráz. Basa zatím jen z A.', hl: ['R.pad3'], ...startAt(97, 33, 2) },
      { t: 'Na nule předej basu do B.', sub: 'S myší klávesa X.', hl: ['low1', 'low2'], ...onBar(0, 105, swapped) },
      { t: 'Na nule ji vrať do A.', hl: ['low1', 'low2'], ...onBar(0, 113, back) },
      { t: 'Na nule střih: fader 1 dolů a LOW 2 na střed!', sub: 'Levá fader 1, pravá LOW 2.', hl: ['fader1', 'low2'], ...onBar(0, 121, bDrop), say: 'Double drop, dvě předání basy a čistý střih.' }] },

    /* 4 */
    filterswap: { anchor: 97, setup(s) { s.decks[0].p0 = s.at(0, 75); s.val('low2', -1); s.val('fader2', 0); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track. Jde do build-upu.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad B.', hl: ['R.pad2'], ...startAt(81, 17, 1) },
      { t: 'Zvedej fader 2 nahoru.', sub: 'Máš na to 8 taktů.', hl: ['fader2'], count: s => 89 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'Pomalu toč CFX 1 doprava.', sub: 'A se ztenčuje. Táhni knoflík myší nahoru.', hl: ['cfx1'], count: s => 96 - s.bar(0), ok: s => s.get('cfx1') > .55 },
      { t: 'Na nule: fader 1 dolů a LOW 2 na střed!', sub: 'Levá fader 1, pravá LOW 2.', hl: ['fader1', 'low2'], ...onBar(0, 97, bDrop) },
      { t: 'Ukliď: CFX 1 na střed.', sub: 'Dvojklik na knoflík.', hl: ['cfx1'], ok: s => Math.abs(s.get('cfx1')) < .07, say: 'Drop z B vyzní o to víc, že A předtím zeslábl.' }] },

    /* 5 */
    roll: { anchor: 33, setup(s) { s.decks[0].p0 = s.at(0, 27); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track. Na konci build-upu uděláš loop roll.', sub: 'B čeká na dropu a fader má nahoře.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni vlevo 4 BEAT/EXIT.', sub: 'Dva takty před dropem.', hl: ['L.beat4'], count: s => 31 - s.bar(0),
        event(s, e) { const d = s.decks[0]; if (e.k !== 'loop' || e.d !== 0 || !d.loop) return; const o = Math.round((d.loop.a - s.at(0, 31)) / BEAT); if (o) return miss(o); T = now() - (d.pos() - d.loop.a); return { ok: 'Loop sedí.' }; },
        tick(s) { if (!s.decks[0].loop && s.bar(0) > 31.6) return { fail: 'Loop nepřišel. Zkus to znovu.' }; } },
      { t: 'Na nule zkrať loop: CALL ◄.', sub: 'Ze 4 dob na 2.', hl: ['L.callL'], ...onTime(since, 1, s => !!s.decks[0].loop && s.decks[0].loop.b - s.decks[0].loop.a < 2.5 * BEAT, 'Dvě doby.', .3, .4) },
      { t: 'Na nule ještě jednou CALL ◄.', sub: 'Jedna doba. Jde to rychle.', hl: ['L.callL'], ...onTime(since, 1.5, s => !!s.decks[0].loop && s.decks[0].loop.b - s.decks[0].loop.a < 1.5 * BEAT, 'Jedna doba.', .25, .35) },
      { t: 'Na nule zmáčkni pravý pad C.', sub: 'Drop z B.', hl: ['R.pad3'], count: () => 2 - since(),
        event(s, e) { if (e.d !== 1 || e.k !== 'hot') return; if (e.n !== 2) return { fail: 'Chci pravý pad C.' }; const o = Math.round((since() - 2) * 4); return o ? miss(o) : { ok: 'Drop!' }; },
        tick() { if (since() > 3) return { fail: 'Drop utekl. Zkus to znovu.' }; } },
      { t: 'Hned fader 1 dolů!', hl: ['fader1'], ok: s => s.get('fader1') < .1, tick: () => since() > 4 ? { fail: 'Loop hrál přes drop moc dlouho.' } : null, say: 'Loop roll do cizího dropu. Tohle lidi slyší.' }] },

    /* 6 */
    layer: { anchor: 129, setup(s) { s.decks[0].p0 = s.at(0, 109); s.val('low2', -1); s.val('fader2', 0); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track. Intro z B si dneska natáhneš.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad A.', sub: 'A má ještě 16 taktů dropu.', hl: ['R.pad1'], ...startAt(113, 1, 0) },
      { t: 'Zvedej fader 2 nahoru. LOW 2 nech dole.', hl: ['fader2'], count: s => 121 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'Na nule zmáčkni vpravo 4 BEAT/EXIT.', sub: 'Přesně na jedničku.', hl: ['R.beat4'], count: s => 121 - s.bar(0),
        event(s, e) { const d = s.decks[1]; if (e.k !== 'loop' || e.d !== 1 || !d.loop) return; const o = Math.round(((s.decks[0].pos() - s.at(0, 121)) - (d.pos() - d.loop.a)) / BEAT); if (o) return miss(o); if (Math.abs(s.off()) > 60) return { fail: 'Loop chytil o chlup dřív a doby se rozjely. Zkus to znovu.' }; loopA = d.loop.a; return { ok: 'Takt z intra se točí dokola.' }; },
        tick(s) { if (!s.decks[1].loop && s.bar(0) > 121.6) return { fail: 'Loop nepřišel. Zkus to znovu.' }; } },
      { t: 'Na nule prohoď basy.', sub: 'A končí drop. S myší klávesa X.', hl: ['low1', 'low2'], ...onBar(0, 129, swapped) },
      { t: 'Na nule pusť loop: vpravo znovu 4 BEAT/EXIT.', sub: 'Zmáčkni hned po jedničce, ne před ní.', hl: ['R.beat4'], count: s => 137 - s.bar(0),
        event(s, e) { const d = s.decks[1]; if (e.k !== 'loop' || e.d !== 1 || d.loop) return; const o = Math.round(((s.decks[0].pos() - s.at(0, 137)) - (d.pos() - loopA)) / BEAT); return o ? miss(o) : { ok: 'Loop pryč. Drop z B teď vyjde na konec A.' }; },
        tick(s) { if (s.decks[1].loop && s.bar(0) > 138) return { fail: 'Loop běžel moc dlouho.' }; } },
      { t: 'Stahuj fader 1 dolů.', sub: 'Stihni to do dropu.', hl: ['fader1'], count: s => 161 - s.bar(0), ok: s => s.get('fader1') < .06 },
      { t: 'Počkej si na drop.', hl: [], count: s => 33 - s.bar(1), ok: s => s.bar(1) >= 33.5, say: 'Intro trvalo tak dlouho, jak bylo potřeba. Drop přišel na frázi.' }] },

    /* 7 */
    cuts: { anchor: 33, setup(s) { s.decks[0].p0 = s.at(0, 29); s.val('xf', -1); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track.', sub: 'Crossfader je úplně vlevo, takže B zatím neuslyšíš.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad C.', sub: 'Oba dropy poběží vedle sebe.', hl: ['R.pad3'], ...startAt(33, 33, 2) },
      { t: 'Na nule crossfader úplně doprava.', sub: 'Rychlým pohybem, ne pomalu.', hl: ['xf'], ...onBar(0, 37, s => s.get('xf') > .9, 'B!', .5, .5) },
      { t: 'Na nule doleva.', hl: ['xf'], ...onBar(0, 41, s => s.get('xf') < -.9, 'A!', .5, .5) },
      { t: 'Na nule doprava. Teď po dvou taktech.', hl: ['xf'], ...onBar(0, 43, s => s.get('xf') > .9, 'B!', .4, .5) },
      { t: 'Na nule doleva.', hl: ['xf'], ...onBar(0, 45, s => s.get('xf') < -.9, 'A!', .4, .5) },
      { t: 'Na nule doprava.', hl: ['xf'], ...onBar(0, 47, s => s.get('xf') > .9, 'B!', .4, .5) },
      { t: 'Na nule: fader 1 dolů a crossfader na střed.', sub: 'Levá fader 1, pravá crossfader. Dvojklik ho vrátí na střed.', hl: ['fader1', 'xf'], ...onBar(0, 49, s => s.get('fader1') < .1 && Math.abs(s.get('xf')) < .15, 'Čisto.', .5, 1), say: 'Střihy crossfaderem na frázi. A po sobě máš uklizeno.' }] },

    /* 8 */
    quickmix: { anchor: 33, setup(s) { s.decks[0].p0 = s.at(0, 45); s.decks[1].sync = true; drop2Cue(s, 0); drop2Cue(s, 1); }, steps: [
      { t: 'Pusť levý track. Každých 16 taktů bude hrát něco jiného.', sub: 'Na padu G máš u obou tracků druhý drop.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad C.', hl: ['R.pad3'], ...startAt(49, 33, 2) },
      { t: 'Hned fader 1 dolů!', hl: ['fader1'], ok: s => s.get('fader1') < .1, tick: s => s.bar(1) > 35 ? { fail: 'Dvě basy moc dlouho. Fader musí dolů hned.' } : null },
      { t: 'Připrav A. Zastav ho.', hl: ['L.play'], check: 1, enter: resume(1), ok: s => !s.decks[0].playing },
      { t: 'SYNC na levém decku.', hl: ['L.sync'], ok: s => s.decks[0].sync },
      { t: 'Fader 1 nahoru.', sub: 'A stojí, nikdo ho neslyší.', hl: ['fader1'], ok: s => s.get('fader1') > .9 },
      { t: 'Na nule zmáčkni levý pad G.', sub: 'Druhý drop z A.', hl: ['L.pad7'], ...startOn(0, 6, s => s.at(1, 33) + 16 * BAR) },
      { t: 'Hned fader 2 dolů!', hl: ['fader2'], ok: s => s.get('fader2') < .1, tick: s => s.decks[0].pos() > s.decks[0].cues[6] + 2 * BAR ? { fail: 'Dvě basy moc dlouho. Fader musí dolů hned.' } : null },
      { t: 'Připrav B. Zastav ho.', hl: ['R.play'], check: 1, enter: resume(0), ok: s => !s.decks[1].playing },
      { t: 'SYNC na pravém decku.', hl: ['R.sync'], ok: s => s.decks[1].sync },
      { t: 'Fader 2 nahoru.', hl: ['fader2'], ok: s => s.get('fader2') > .9 },
      { t: 'Na nule zmáčkni pravý pad G.', sub: 'Druhý drop z B.', hl: ['R.pad7'], ...startOn(1, 6, s => s.at(0, 97) + 16 * BAR) },
      { t: 'Hned fader 1 dolů!', hl: ['fader1'], ok: s => s.get('fader1') < .1, say: 'Čtyři dropy za necelou minutu a půl. To je rychlý mix.' }] },

    /* 9 */
    late: { anchor: 97, setup(s) { s.decks[0].p0 = s.at(0, 81); s.val('fader2', .9); s.val('low2', -1); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track.', sub: 'B se pustí sám, ale schválně špatně.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'B je pozadu o 6 dob. Zapni vpravo BEAT JUMP.', sub: 'Do dropu máš 16 taktů.', hl: ['R.mode3'], enter: s => { const d = s.decks[1]; d.start(d.cues[1] + (s.decks[0].pos() - s.at(0, 81)) - 6 * BEAT); }, ok: s => s.decks[1].mode === 3 },
      { t: 'Doskoč to. Které dva pady dají dohromady 6 dob?', sub: 'Liché skáčou zpátky, sudé dopředu.', hl: [], count: s => 93 - s.bar(0),
        ok: s => Math.round(((s.decks[0].pos() - s.at(0, 81)) - (s.decks[1].pos() - s.decks[1].cues[1])) / BEAT) === 0, tick: s => s.bar(0) > 93 ? { fail: 'Tohle už by před dropem nezachránil nikdo. Zkus to rychleji.' } : null, say: 'Zachráněno.' },
      { t: 'Vrať pady na HOT CUE.', hl: ['R.mode1'], ok: s => s.decks[1].mode === 1 },
      { t: 'Na nule: fader 1 dolů a LOW 2 na střed!', sub: 'Levá fader 1, pravá LOW 2.', hl: ['fader1', 'low2'], ...onBar(0, 97, bDrop), say: 'Chyba opravená a drop swap na čas. Venku nikdo nic neslyšel.' }] },

    /* 10 */
    nosync: { anchor: 129, setup(s) { s.decks[0].p0 = s.at(0, 121); s.decks[1].native = 172; s.val('low2', -1); s.val('fader2', 0); }, steps: [
      { t: 'SYNC dneska nezapínej. Dotáhni TEMPO vpravo na 174 BPM.', sub: 'Dokud B stojí, máš klid.', hl: ['R.tempo'], live: s => ({ v: (s.decks[1].bpm() - 174) / 3, txt: `${s.decks[1].bpm().toFixed(2)} BPM → chceš 174.00` }), ok: s => !s.decks[1].sync && Math.abs(s.decks[1].bpm() - 174) < .1, hold: .6 },
      { t: 'Pusť levý track.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad A.', hl: ['R.pad1'], count: s => 129 - s.bar(0),
        event(s, e) { if (e.d !== 1 || e.k !== 'hot') return; if (e.n !== 0) return { fail: 'Chci pravý pad A.' }; const d = s.decks[1], o = ((s.decks[0].pos() - s.at(0, 129)) - (d.pos() - d.cues[0])) / BEAT; return Math.abs(o) < .45 ? { ok: 'Fráze sedí. Teď doby.' } : miss(Math.round(o) || Math.sign(o)); },
        tick(s) { if (s.bar(0) > 130.2) return { fail: 'Fráze ti utekla. Zkus to znovu.' }; } },
      { t: 'Dorovnej doby jogem.', sub: 'Po směru B popožene, proti směru přibrzdí. Nebo klávesy , a .', hl: ['R.jog'], live: s => { const o = s.off(); return { v: o / 170, txt: Math.abs(o) < 14 ? 'Sedí!' : o > 0 ? 'B je napřed, přibrzdi' : 'B je pozadu, popožeň' }; }, ok: s => Math.abs(s.off()) < 14, hold: 1.5, tick: s => s.bar(0) > 141 ? { fail: 'Na srovnání už nezbyl čas. Zkus to znovu a rychleji.' } : null },
      { t: 'Zvedej fader 2 nahoru.', sub: 'Hlídej doby. Když utečou, popostrč.', hl: ['fader2'], live: s => { const o = s.off(); return { v: o / 170, txt: Math.abs(o) < 30 ? 'Drží' : o > 0 ? 'B utíká dopředu' : 'B zaostává' }; }, ok: s => s.get('fader2') > .9 && Math.abs(s.off()) < 30 },
      { t: 'Na nule prohoď basy.', sub: 'S myší klávesa X.', hl: ['low1', 'low2'], ...onBar(0, 145, swapped) },
      { t: 'Stahuj fader 1 dolů.', hl: ['fader1'], count: s => 161 - s.bar(0), ok: s => s.get('fader1') < .06, say: 'Celý transition bez SYNC.' }] },

    /* 11 */
    juggler: { anchor: 33, setup(s) { s.decks[0].p0 = s.at(0, 41); s.val('fader2', 0); drop2Cue(s, 0); }, steps: [
      { t: 'Pusť levý track.', sub: 'Budeš skákat mezi prvním a druhým dropem. Pad C je první, pad G druhý.', hl: ['L.play'], check: 1,
        event(s, e) { if (e.d !== 0) return; if (e.k === 'hot') return { fail: 'Začni tlačítkem PLAY.' }; if (e.k === 'play' && s.decks[0].playing) { T = now(); return { ok: 'Počítej po osmi.' }; } } },
      { t: 'Na nule zmáčkni levý pad G.', ...jump(8, 6) },
      { t: 'Na nule zpátky: pad C.', ...jump(16, 2) },
      { t: 'Teď po čtyřech. Na nule pad G.', ...jump(20, 6) },
      { t: 'Na nule pad C.', ...jump(24, 2), say: 'Dva dropy z jednoho tracku a ani jeden skok vedle.' }] },

    /* 12: B starts with CUE and PLAY, there are no hot cues on it */
    nopads: { anchor: 97, setup(s) { const b = s.decks[1]; s.decks[0].p0 = s.at(0, 75); b.cues = {}; b.p0 = s.at(1, 17) - 2.2 * BAR; b.sync = true; s.val('low2', -1); }, steps: [
      { t: 'Jogem dojeď na B na čáru „Build-up“.', sub: 'Je kousek před tebou. Odsud je to 16 taktů do dropu. Pady jsou dneska prázdné.', hl: ['R.jog'], ok: s => Math.abs(s.decks[1].p0 - s.at(1, 17)) < BEAT / 2, hold: .5 },
      { t: 'Zmáčkni vpravo CUE.', sub: 'Místo se uloží na nejbližší dobu.', hl: ['R.cue'], event(s, e) { if (e.d !== 1 || e.k !== 'cue') return; const o = Math.round((s.decks[1].cue - s.at(1, 17)) / BEAT); return o ? { note: `Vedle o ${beatWord(o)}. Popojeď jogem na čáru a zmáčkni CUE znovu.` } : { ok: 'CUE bod sedí.' }; } },
      { t: 'Podrž CUE a poslouchej.', sub: 'Hraje, jen dokud držíš. V klubu to máš jen ve sluchátkách.', hl: ['R.cue'], pre: 1, ok: s => s.decks[1].pre, hold: 1.5 },
      { t: 'Pusť CUE.', sub: 'Track se vrátí na značku a čeká.', hl: [], ok: s => !s.decks[1].playing },
      { t: 'Fader 2 dolů.', sub: 'LOW 2 je dole a SYNC svítí, to už umíš.', hl: ['fader2'], enter(s) { if (!s.decks[1].sync) { s.setMaster(0); s.decks[1].sync = true; } }, ok: s => s.get('fader2') < .04 },
      { t: 'Pusť levý track.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni vpravo PLAY.', sub: 'Oba tracky pak mají 16 taktů do dropu.', hl: ['R.play'], ...PLAYB, event(s, e) { return e.d === 1 && e.k === 'set' ? { note: 'Dneska bez padů. Spusť B tlačítkem PLAY.' } : e.d === 1 && e.k === 'hot' ? { fail: 'Dneska bez padů. Spusť B tlačítkem PLAY.' } : PLAYB.event(s, e); } },
      { t: 'Zvedej fader 2 nahoru.', hl: ['fader2'], count: s => 97 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'Na nule: fader 1 dolů a LOW 2 na střed!', sub: 'Levá fader 1, pravá LOW 2.', hl: ['fader1', 'low2'], ...onBar(0, 97, bDrop), say: 'Drop swap bez jediného padu. Tohle zahraješ na každém pultu.' }] },

    /* 13 */
    exam: { anchor: 97, setup(s) { s.decks[0].p0 = s.at(0, 75); }, steps: [
      { t: 'Zkouška: drop swap bez nápovědy. Připrav B.', sub: 'Víš, co udělat.', hl: [], ok: s => s.get('low2') < -.85 && s.get('fader2') < .04 && s.decks[1].sync },
      { t: 'Pusť A.', hl: [], check: 1, ok: s => s.decks[0].playing },
      { t: 'Pusť B ve správnou chvíli.', sub: 'Oba dropy musí vyjít naráz.', ...startAt(81, 17, 1), hl: [], count: undefined },
      { t: 'Zbytek je na tobě.', hl: [], ok: () => false, tick(s) { const b = s.bar(0), one = i => s.get('fader' + i) > .5 && s.get('low' + i) > -.5;
          if (b < 96.5 && one(1) && one(2)) return { fail: 'Hrály dvě basy.' };
          if (b > 97.75) return { fail: 'Drop utekl. Zkontroluj, co ti chybělo.' };
          if (bDrop(s) && s.get('fader2') > .9) return b < 96.5 ? { fail: 'Moc brzo. A odešel před dropem.' } : { ok: 'Přesně.' }; }, say: 'Zkouška hotová. Bez jediné nápovědy.' }] }
  };
  Object.assign(MISSIONS, NEW);

  const FIT = { dlouhy: [8, 31, 24], twodrops: [22, 0, 16], tripleswap: [4, 32, 8], filterswap: [22, 16, 16], roll: [6, 4, 16], cuts: [4, 24, 8], late: [16, 8, 20], nosync: [8, 31, 24], nopads: [22, 16, 20], exam: [22, 16, 16] };
  for (const id in NEW) fit(id, FIT[id]);

  /* ---- lessons ---- */
  const mis = m => ({ type: 'mission', m }), task = 'Projdi misi v simulátoru';
  const les = (id, name, goal, steps) => LESSONS.push({ id, name, goal, phase: 4, steps: steps.map(([h, p, m, why]) => ({ h, p, why, task, v: mis(m) })) });
  les('dlouhemixy', 'Dlouhé mixy', 'Udržíš dva tracky pohromadě celé minuty.', [
    ['Blend od začátku do konce', 'Výšky, basy, středy. Každých 8 taktů jedna výměna.', 'dlouhy', 'Sedne na liquid a melodické tracky. Vždycky jedna ruka bere z A a druhá přidává do B.'],
    ['Tam a zpátky', 'Dva drop swapy po sobě. Mezi nimi připravíš A znovu.', 'twodrops', 'Po prvním swapu se role otočí. SYNC, LOW i fader teď řešíš na levé straně.'],
    ['Celé bez SYNC', 'Nejdřív tempo, pak fráze, pak doby.', 'nosync', 'Tempo nastav dřív, než B pustíš. Jogem pak jen dorovnáváš.']]);
  les('dropy2', 'Dropy pro pokročilé', 'Do dropu umíš přijít třemi způsoby.', [
    ['Drop swap s filtrem', 'A se před dropem ztenčí, B pak udeří víc.', 'filterswap', 'Filtr toč plynule. A vrať ho na střed, jinak ti zůstane pro příště.'],
    ['Loop roll do dropu', 'Zkracuj loop na A a pusť drop z B.', 'roll', 'Zkracuj vždycky na první dobu. Jednou za set stačí.'],
    ['Double drop až do konce', 'Dvě předání basy a střih.', 'tripleswap', 'Basa hraje po celou dobu jen jedna.']]);
  les('padyaloopy', 'Loopy, pady, crossfader', 'Track si tvaruješ, jak potřebuješ.', [
    ['Natáhni intro', 'Loop na B drží bicí, dokud nejsi na správné frázi.', 'layer', 'Loop dlouhý celé takty frázi neposune uprostřed taktu. Pouštěj ho hned po jedničce.'],
    ['Skoky mezi dropy', 'Jeden track, dva dropy, čtyři skoky.', 'juggler', 'Pad udrží dobu, ale ne frázi. Tu hlídáš ty.'],
    ['Střihy crossfaderem', 'Dva dropy a jeden posuvník.', 'cuts', 'Crossfader úplně na straně pustí jen jeden track, takže se basy nepotkají.']]);
  les('zkousky', 'Pod tlakem', 'Chybu opravíš a transition dáš i bez nápovědy.', [
    ['Zachraň pozdní start', 'B je pozadu a drop se blíží.', 'late', '6 dob jsou dva skoky: 4 a 2.'],
    ['Rychlý mix', 'Každých 16 taktů jiný drop.', 'quickmix', 'Na přípravu máš 22 vteřin. Zastavit, SYNC, fader.'],
    ['Zkouška', 'Drop swap bez zvýraznění a bez odpočtu.', 'exam', 'Dívej se na čísla taktů ve waveformě.']]);

  C.TAIL();

  /* ---- path ---- */
  const press = (q, ids, why) => ({ k: 'press', q, ids: [].concat(ids), why }), ch = (q, opts, why) => ({ k: 'choice', q, opts, why }), order = (q, items, why) => ({ k: 'order', q, items, why });
  const pairs = (...items) => ({ k: 'pairs', q: 'Spoj, co patří k sobě', items }), set = (q, goal, why, start) => ({ k: 'set', q, goal, why, start: start || {} }), m = (id, q) => ({ k: 'mission', m: id, q }), node = (id, name, ex) => ({ id, name, ex });
  window.PATH.push(
    { name: 'Dlouhé mixy', sub: 'Vydrž dva tracky pohromadě', les: 'dlouhemixy', nodes: [
      node('v1a', 'EQ blend', [order('Seřaď výměny v EQ blendu', ['Fader B nahoru', 'HI', 'LOW', 'MID', 'Fader A dolů'], 'Od nejméně rušivého pásma přes basy po středy.'), set('Prohoď výšky', { hi1: -1, hi2: 0 }, 'Levá ubírá, pravá vrací.', { hi1: 0, hi2: -1 }), ch('Kolik bas hraje během blendu?', ['Jedna', 'Dvě', 'Obě napůl'], 'I napůl stažené basy se tlučou.'), m('dlouhy', 'Celý EQ blend od začátku do konce')]),
      node('v1b', 'Tam a zpátky', [ch('Po swapu hraje B. Na kterém decku zapneš SYNC?', ['Na tom, který přichází, tedy na A', 'Na B', 'Na žádném'], 'SYNC patří vždycky na příchozí track.'), order('Seřaď přípravu A po prvním swapu', ['Zastavit A', 'LOW 1 dolů', 'SYNC vlevo', 'Pad B vlevo'], 'Nejdřív ticho, pak nastavení, pak start.'), press('Zapni SYNC na levém decku', 'L.sync', 'Tentokrát vlevo.'), m('twodrops', 'Dva drop swapy po sobě')]),
      node('v1c', 'Bez SYNC', [order('Seřaď ruční transition', ['Srovnat tempo', 'Pustit B na frázi', 'Dorovnat jogem', 'Zvednout fader', 'Prohodit basy'], 'Tempo, fráze, doby, a teprve pak ven.'), ch('B pomalu ujíždí dopředu. Co opravíš trvale?', ['TEMPO o kousek dolů v BPM', 'Jen popostrčím jogem', 'Stáhnu LOW'], 'Jog opraví polohu, TEMPO rychlost.'), press('Popostrč pravý track', 'R.jog', 'Za boční kroužek.'), m('nosync', 'Celý transition bez SYNC')])] },
    { name: 'Dropy pro pokročilé', sub: 'Filtr, loop roll, double drop', les: 'dropy2', nodes: [
      node('v2a', 'S filtrem', [set('CFX 1 doprava', { cfx1: .9 }, 'Basy a středy z A mizí.'), ch('Kdy vrátíš CFX na střed?', ['Až je A stažený', 'Uprostřed build-upu', 'Nikdy'], 'Zapomenutý filtr tě dožene v dalším transitionu.'), m('filterswap', 'Ztenči A a udeř dropem z B')]),
      node('v2b', 'Loop roll', [press('Zapni vlevo loop', 'L.beat4', '4 doby.'), press('Zkrať ho na půlku', 'L.callL', 'Šipka doleva.'), order('Seřaď loop roll', ['Loop na 4 doby', 'Na 2 doby', 'Na 1 dobu', 'Drop z B a fader A dolů'], 'Zkracuje se, napětí roste.'), m('roll', 'Loop roll do dropu z B')]),
      node('v2c', 'Až do konce', [order('Seřaď tenhle double drop', ['TRIM dolů', 'Oba dropy naráz', 'Basa do B', 'Basa zpátky do A', 'Střih na B'], 'Po osmi taktech jedna změna.'), set('Střih: A pryč, B dostane basu', { fader1: 0, low2: 0 }, 'Dvě ruce naráz.', { fader1: 1, low2: -1 }), m('tripleswap', 'Double drop se dvěma předáními')])] },
    { name: 'Loopy a pady', sub: 'Tvaruj track za běhu', les: 'padyaloopy', nodes: [
      node('v3a', 'Dlouhé intro', [ch('Proč na B loopuješ intro?', ['Aby drop vyšel na správnou frázi', 'Aby byl hlasitější', 'Kvůli key'], 'Loop přidá celé takty.'), press('Zapni vpravo loop', 'R.beat4', 'Loop na příchozím tracku.'), m('layer', 'Natáhni intro a pusť ho na frázi')]),
      node('v3b', 'Skoky', [press('Zmáčkni vlevo pad G', 'L.pad7', 'Spodní řada, třetí zleva.'), press('Zmáčkni vlevo pad C', 'L.pad3', 'Horní řada, třetí zleva.'), ch('Zmáčkneš pad o dobu dřív. Co se stane?', ['Doby sedí, ale fráze je o dobu vedle', 'Nic', 'Track se zastaví'], 'Quantize drží dobu, ne takt.'), m('juggler', 'Skákej mezi dropy')]),
      node('v3c', 'Crossfader', [press('Sáhni na crossfader', 'xf', 'Vodorovný posuvník dole uprostřed.'), ch('Crossfader úplně vlevo. Co hraje?', ['Jen A', 'Jen B', 'Oba'], 'Strana crossfaderu říká, koho slyšíš.'), m('cuts', 'Střihy na frázi')])] },
    { name: 'Bez padů', sub: 'Když se tancuje i kolem pultu', les: 'bezpadu', nodes: [
      node('w1a', 'CUE a PLAY', [ch('Proč se v klubu nespoléhat jen na hot cues?', ['Tlačítka jsou malá a v pohybu se netrefíš', 'V klubu jsou zakázané', 'Kazí zvuk'], 'Fungují i tam, jen se na ně hůř trefuje.'), press('Ulož CUE bod na pravém decku', 'R.cue', 'Track musí stát.'), ch('Track stojí na CUE bodu a ty CUE podržíš. Co se stane?', ['Hraje, dokud držíš', 'CUE bod se smaže', 'Zapne se loop'], 'Takhle si start poslechneš ve sluchátkách.'), order('Seřaď start bez padů', ['Najít místo jogem', 'Uložit ho tlačítkem CUE', 'Poslechnout si ho', 'Na frázi zmáčknout PLAY'], 'První tři věci máš hotové dávno předem.'), press('Pusť pravý track z CUE bodu', 'R.play', 'Velké tlačítko, najdeš ho i poslepu.'), ch('Čím se liší memory cue od hot cue?', ['Track na ní zastaví a čeká', 'Hraje hlasitěji', 'Jde uložit jen jedna'], 'Hot cue po stisku hned hraje.')]),
      node('w1x', 'Drop swap bez padů', [m('nopads', 'Pusť B jen přes CUE a PLAY')])] },
    { name: 'Pod tlakem', sub: 'Rychlost, záchrana, zkouška', les: 'zkousky', nodes: [
      node('v4a', 'Záchrana', [pairs(['Pad 2', '1 doba dopředu'], ['Pad 4', '2 doby dopředu'], ['Pad 6', '4 doby dopředu'], ['Pad 8', '8 dob dopředu']), press('Přepni pravé pady na BEAT JUMP', 'R.mode3', 'Tlačítko nad pady.'), m('late', 'Oprav pozdní start před dropem')]),
      node('v4b', 'Rychlý mix', [order('Seřaď přípravu dalšího dropu', ['Zastavit tichý deck', 'SYNC na něm', 'Fader nahoru', 'Pad na frázi', 'Druhý fader dolů'], 'Připravuje se potichu.'), ch('Proč před zvednutím faderu deck zastavíš?', ['Jinak ho lidi uslyší', 'Aby šetřil baterii', 'Není to potřeba'], 'Tichý deck pořád běží.'), m('quickmix', 'Čtyři dropy rychle za sebou')]),
      node('v4x', 'Zkouška', [m('exam', 'Drop swap bez nápovědy')])] }
  );
  window.PATHNODES = window.PATH.flatMap((u, i) => u.nodes.map(n => (n.unit = i, n)));
})();
