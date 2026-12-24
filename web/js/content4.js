/* Music basics, a taste of the drop, mixing in the breakdown and more techniques. Inserted into the existing lessons and path. */
(function () {
  'use strict';
  const C = window.CONTENT, { LESSONS, MISSIONS, RECIPES } = C, { startAt } = C.fn, { BEAT } = window.SimU, D = window.DEMO.RECIPES, B = window.BANK;

  /* ---- shared mission steps ---- */
  const swapped = s => s.get('low1') < -.7 && s.get('low2') > -.25, bDrop = s => s.get('fader1') < .1 && s.get('low2') > -.25;
  /* a step that has to come at the right moment: watches for late and early. ok: () => false is needed, otherwise the player would skip it. */
  const onTime = (clock, at, cond, okText, early = .5, late = .75) => ({ ok: () => false, count: s => at - clock(s), tick(s) {
    const t = clock(s); if (t > at + late) return { fail: 'Moc pozdě. Tahle změna patří na začátek fráze.' };
    if (cond(s)) return t < at - early ? { fail: 'Moc brzo. Tahle změna patří na začátek fráze.' } : { ok: okText || 'Přesně na frázi.' }; } });
  const onBar = (i, bar, cond, okText, early, late) => onTime(s => s.bar(i), bar, cond, okText, early, late);
  /* own songs: [bars before the anchor, bars after it, minimum bars before the drop of B]; without it the mission always runs on practice tracks */
  const fit = (id, f) => { const M = MISSIONS[id]; M.fit = (m, i) => { if (!f) return false; if (i) return m.drop - (m.intro || 0) >= f[2] && m.total - m.drop >= 32; const a = { 33: m.drop, 97: m.drop2, 129: m.out ?? m.outro }[M.anchor]; return a - f[0] >= 0 && a + f[1] <= m.total; }; };
  Object.assign(C.fn, { swapped, bDrop, onTime, onBar, fit });

  /* ---- plans ---- */
  const prep = 'LOW B úplně doleva, fader B dolů, SYNC zapnutý.';
  RECIPES.push(
    { id: 'tease', name: 'Teasing', when: 'Drop swap s ochutnávkou. Lidi na chvíli uslyší, co přijde.', bars: 24, t0: 1,
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [17, 1], [17, 0], [25, 0]] }, { n: 'Fader B', c: 'b', p: [[1, 0], [9, 0], [9, 1], [10, 1], [10, 0], [13, 0], [13, 1], [14, 1], [14, 0], [15, 0], [15, 1], [25, 1]] }, { n: 'LOW B', c: 'b', p: [[1, 0], [17, 0], [17, 1], [25, 1]] }],
      steps: [{ bar: 0, do: prep }, { bar: 1, do: '16 taktů před dropem A: hot cue B na decku B.' }, { bar: 9, do: 'Fader B nahoru na jeden takt a zase dolů.' }, { bar: 13, do: 'Ještě jednou. Víc než dvakrát ne.' }, { bar: 15, do: 'Fader B nahoru a nech ho.' }, { bar: 17, do: 'DROP! Fader A dolů, LOW B na střed.' }] },
    { id: 'half', name: 'Půlka dropu', when: 'Drop z A odehraje jen půlku a spadne rovnou do dropu z B.', bars: 24, t0: 1, go: 'A právě dropnul',
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [17, 1], [17, 0], [25, 0]] }, { n: 'Fader B', c: 'b', p: [[1, 0], [9, 0], [16, 1], [25, 1]] }, { n: 'LOW B', c: 'b', p: [[1, 0], [17, 0], [17, 1], [25, 1]] }],
      steps: [{ bar: 0, do: prep }, { bar: 1, do: 'První takt dropu A: hot cue B na decku B.' }, { bar: 9, do: 'Pomalu zvedej fader B, do taktu 16 ať je nahoře.' }, { bar: 17, do: 'Druhý drop! Fader A dolů, LOW B na střed.' }] },
    { id: 'pauza', name: 'V breakdownu', when: 'Dlouhý klidný transition. V breakdownu nehraje basa, takže je tam místo.', bars: 40, t0: 1, go: 'A začíná breakdown',
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [25, 1], [33, 0], [41, 0]] }, { n: 'Fader B', c: 'b', p: [[1, 0], [2, 0], [9, 1], [41, 1]] }, { n: 'MID A', c: 'a', p: [[1, 1], [11, 1], [11, .5], [41, .5]] }, { n: 'LOW B', c: 'b', p: [[1, 0], [17, 0], [17, 1], [41, 1]] }],
      steps: [{ bar: 0, do: prep }, { bar: 1, do: 'Začátek breakdownu A: pusť B od začátku.' }, { bar: 2, do: 'Pomalu zvedej fader B, do taktu 9 ať je nahoře.' }, { bar: 11, do: 'MID A na půlku, ať se neperou melodie.' }, { bar: 17, do: 'LOW B na střed. A basu nehraje.' }, { bar: 25, do: 'Pomalu stahuj fader A.' }, { bar: 33, do: 'Drop z B. A už je pryč.' }] },
    { id: 'dlouhy', name: 'Drop do dropu', when: 'B dropne v půlce dropu A a chvíli hrají spolu. Jemnější než double drop.', bars: 36, t0: 1, go: 'A právě dropnul',
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [30, 1], [33, 0], [37, 0]] }, { n: 'Fader B', c: 'b', p: [[1, 0], [9, 0], [16, 1], [37, 1]] }, { n: 'LOW A', c: 'a', p: [[1, 1], [25, 1], [25, 0], [37, 0]] }, { n: 'LOW B', c: 'b', p: [[1, 0], [25, 0], [25, 1], [37, 1]] }],
      steps: [{ bar: 0, do: 'LOW B úplně doleva. Oběma uber trochu TRIM.' }, { bar: 1, do: 'První takt dropu A: hot cue B na decku B.' }, { bar: 9, do: 'Pomalu zvedej fader B, do taktu 16 ať je nahoře.' }, { bar: 17, do: 'Drop z B. Basa hraje pořád jen z A.' }, { bar: 25, do: 'Prohoď basy: LOW A doleva, LOW B na střed.' }, { bar: 30, do: 'Fader A dolů, ještě než A spadne do breakdownu.' }] });
  const d16 = m => m.drop - 16, up = m => m.drop >= 16, sw = { fader1: [[17, 1], [17, 0]], low2: [[17, -1], [17, 0]] };
  Object.assign(D, {
    tease: { a: d16, b: d16, on: 1, fa: up, fb: up, v: { ...sw, fader2: [[9, 0], [9, 1], [10, 1], [10, 0], [13, 0], [13, 1], [14, 1], [14, 0], [15, 0], [15, 1]] } },
    half: { a: m => m.drop, b: d16, on: 1, fa: m => m.total - m.drop >= 24, fb: up, v: { ...sw, fader2: [[9, 0], [16, 1]] } },
    pauza: { a: m => m.drop2 - 32, b: m => m.drop - 32, on: 1, fa: m => m.drop2 && m.drop2 - m.drop >= 56, fb: m => m.drop - (m.intro || 0) >= 32, v: { fader1: [[25, 1], [33, 0]], fader2: [[2, 0], [9, 1]], mid1: [[11, 0], [11, -.5]], low2: [[17, -1], [17, 0]] } },
    dlouhy: { a: m => m.drop, b: d16, on: 1, fa: m => m.total - m.drop >= 40, fb: m => up(m) && m.total - m.drop >= 20, v: { trim1: [[1, -.15]], trim2: [[1, -.15]], fader1: [[30, 1], [33, 0]], fader2: [[9, 0], [16, 1]], low1: [[25, 0], [25, -1]], low2: [[25, -1], [25, 0]] } } });
  const pre = { p: ['low.b', 0, -1, 'LOW B úplně doleva'], l: ['fader.b', 1, 0, 'fader B dolů'], n: 'Tohle máš hotové dávno předem.' }, padB = { p: ['pad.B', 0, 1, 'pad B na decku B'] }, slow = { p: ['fader.b', 0, 1, 'fader B pomalu nahoru'], n: 'Máš na to 7 taktů.' }, drop = { l: ['fader.a', 1, 0, 'fader A dolů'], p: ['low.b', -1, 0, 'LOW B na střed'], n: 'Stejné ruce jako u drop swapu.' };
  Object.assign(window.MOMENT.ACT, {
    tease: { 0: pre, 1: padB, 9: { p: ['fader.b', 0, 1, 'fader B nahoru a za takt dolů'], n: 'Pokaždé na první dobu.' }, 13: { p: ['fader.b', 0, 1, 'fader B nahoru a za takt dolů'] }, 15: { p: ['fader.b', 0, 1, 'fader B nahoru a nech ho'] }, 17: drop },
    half: { 0: pre, 1: padB, 9: slow, 17: drop },
    pauza: { 0: pre, 1: { p: ['pad.A', 0, 1, 'pad A na decku B'] }, 2: slow, 11: { l: ['mid.a', 0, -.5, 'MID A na půlku'] }, 17: { p: ['low.b', -1, 0, 'LOW B na střed'], n: 'Hraje A v breakdownu basu? Tak ji prohoď naráz.' }, 25: { l: ['fader.a', 1, 0, 'fader A pomalu dolů'], n: 'Máš na to 8 taktů.' } },
    dlouhy: { 0: { p: ['low.b', 0, -1, 'LOW B úplně doleva'], n: 'TRIM uber na obou kanálech taky předem.' }, 1: padB, 9: slow, 25: { l: ['low.a', 0, -1, 'LOW A doleva'], p: ['low.b', -1, 0, 'LOW B na střed'] }, 30: { l: ['fader.a', 1, 0, 'fader A dolů'], n: 'Za 3 takty začíná A breakdown.' } } });

  /* ---- missions ---- */
  const setup = bar => s => { s.decks[0].p0 = s.at(0, bar); s.val('low2', -1); s.val('fader2', 0); s.decks[1].sync = true; }, on = s => s.get('fader2') > .85, off = s => s.get('fader2') < .12;
  const go = (t, sub) => ({ t, sub, hl: ['L.play'], check: 1, ok: s => s.decks[0].playing }), last = (bar, say) => ({ t: 'Na nule: fader 1 dolů a LOW 2 na střed!', sub: 'Levá fader 1, pravá LOW 2.', hl: ['fader1', 'low2'], ...onBar(0, bar, bDrop), say });
  Object.assign(MISSIONS, {
    tease: { anchor: 97, setup: setup(75), steps: [go('Pusť levý track. Dneska lidem dáš ochutnat.'),
      { t: 'Na nule zmáčkni pravý pad B.', sub: 'B poběží schovaný pod faderem.', hl: ['R.pad2'], ...startAt(81, 17, 1) },
      { t: 'Na nule fader 2 nahoru.', sub: 'Rychle, a jen na jeden takt.', hl: ['fader2'], ...onBar(0, 89, on, 'Ochutnávka!', .4, .5) }, { t: 'Na nule fader 2 zase dolů.', hl: ['fader2'], ...onBar(0, 90, off, 'Schovaný.', .4, .5) },
      { t: 'Ještě jednou nahoru.', hl: ['fader2'], ...onBar(0, 93, on, 'Už to tuší.', .4, .5) }, { t: 'A dolů.', hl: ['fader2'], ...onBar(0, 94, off, 'Schovaný.', .4, .5) },
      { t: 'Fader 2 nahoru a nech ho.', hl: ['fader2'], ...onBar(0, 95, on, 'Teď drop.', .4, .8) }, last(97, 'Slyšeli to dvakrát a stejně je to dostalo.')] },
    half: { anchor: 97, setup: setup(91), steps: [go('Pusť levý track. Drop z A zkrátíš na půlku.'),
      { t: 'Na nule zmáčkni pravý pad B.', sub: 'Přesně ve chvíli, kdy A dropne.', hl: ['R.pad2'], ...startAt(97, 17, 1) },
      { t: 'Pomalu zvedej fader 2.', sub: 'Do dalšího odpočtu ať je nahoře.', hl: ['fader2'], count: s => 113 - s.bar(0), ok: s => s.get('fader2') > .9 }, last(113, 'Dva dropy za sebou a mezi nimi žádná pauza.')] },
    pauza: { anchor: 97, setup: setup(61), steps: [go('Pusť levý track. Za chvíli spadne do breakdownu.'),
      { t: 'Na nule zmáčkni pravý pad A.', sub: 'Začátek breakdownu.', hl: ['R.pad1'], ...startAt(65, 1, 0) },
      { t: 'Pomalu zvedej fader 2.', sub: 'Máš na to 8 taktů.', hl: ['fader2'], count: s => 73 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'MID 1 stáhni na půlku.', sub: 'Melodie z B dostane místo.', hl: ['mid1'], count: s => 81 - s.bar(0), ok: s => s.get('mid1') < -.3 },
      { t: 'Na nule LOW 2 na střed.', sub: 'A teď basu nehraje, takže stačí jedna ruka.', hl: ['low2'], ...onBar(0, 81, s => s.get('low2') > -.25) },
      { t: 'Pomalu stahuj fader 1 až dolů.', sub: 'Stihni to do dropu.', hl: ['fader1'], count: s => 97 - s.bar(0), ok: s => s.get('fader1') < .06, tick: s => s.bar(0) > 97.5 ? { fail: 'Drop z A už naskočil. Fader stihni dřív.' } : null },
      { t: 'Počkej si na drop.', hl: [], count: s => 33 - s.bar(1), ok: s => s.bar(1) >= 33.5, say: 'Dlouhý transition bez jediné hádky.' }] } });
  fit('tease', [22, 16, 16]); fit('half', [6, 24, 16]); fit('pauza', null);

  /* ---- lessons ---- */
  C.PHASES.push(['Pro pokročilé', 'od 13. týdne']);
  const mis = m => ({ type: 'mission', m }), task = 'Projdi misi v simulátoru', big = (a, at, b, bt) => ({ type: 'big', a, at, b, bt }), cards = (...items) => ({ type: 'cards', items }), checks = (id, items) => ({ type: 'checks', id, items });
  LESSONS.splice(LESSONS.findIndex(l => l.id === 'cteni'), 0, { id: 'doba', name: 'Metronom', goal: 'Udržíš dobu, i když nic neklepe.', phase: 0, steps: [
    { h: 'Doba je tep hudby', p: 'Klepeš si nohou? To jsou doby. V DnB jich je 174 za minutu.', why: 'BPM znamená počet dob za minutu. Metronom je klikání v tomhle tempu.', v: { type: 'widget', name: 'metro', opt: { bpm: 100 } } },
    { h: 'První doba je jiná', p: 'Čtyři doby jsou takt. První kliká výš. Řekni si u ní nahlas „raz“.', why: 'Všechno důležité v DJingu se děje na první době. Drop, změna basy i nový track.', v: cards(['4 doby', 'jeden takt'], ['4 takty', 'krátká věta'], ['16 taktů', 'celá fráze'], ['32 taktů', 'typický drop']) },
    { h: 'Drž tempo sám', p: 'Každý druhý takt metronom ztichne. Ťukej dál, jako by hrál.', why: 'Tohle je nejlepší cvik na ruční srovnávání. Dvě minuty denně stačí.', v: { type: 'widget', name: 'metro', opt: { bpm: 100, gap: true } } }] });
  const les = (id, name, goal, steps) => LESSONS.push({ id, name, goal, phase: 4, steps });
  les('napeti', 'Napětí před dropem', 'Lidi budou vědět, že něco přijde. Jen ne kdy.', [
    { h: 'Malá ochutnávka', p: 'Na jeden takt pustíš B faderem a zase ho schováš.', why: 'B běží schovaný pod faderem, takže je pořád v rytmu. LOW B je celou dobu dole, basa hraje jen z A.', v: { type: 'plan', id: 'tease' } }, { h: 'Udělej to', p: 'Dvě ochutnávky a pak drop swap.', task, v: mis('tease') },
    { h: 'Půlka dropu stačí', p: 'Na začátku dropu A pustíš na B pad B. Za 16 taktů přepneš.', why: 'Pad B je 16 taktů před dropem. Proto oba tracky vyjdou přesně.', v: { type: 'plan', id: 'half' } }, { h: 'Zkus to', p: 'Stejné ruce jako drop swap, jen jiný začátek.', task, v: mis('half') },
    { h: 'Kolik je akorát', p: 'Překvapení funguje, jen když je vzácné.', v: big('Dobře', 'Dvě ochutnávky, každá jeden takt', 'Moc', 'Ťukáš pořád a drop už nikoho nepřekvapí') }]);
  les('breakdown', 'Míchání v breakdownu', 'Dlouhý klidný transition bez stresu.', [
    { h: 'Tady je místo', p: 'V breakdownu nehraje basa a ubydou bicí.', why: 'Máš málo věcí, co se můžou prát. Hlídáš hlavně melodii a vokál.', v: cards(['Key', 'Stejný nebo sousední'], ['Vokál', 'Jen jeden'], ['Basa', 'Když v breakdownu hraje, LOW B nech dole'], ['Čas', '32 taktů, žádný spěch']) },
    { h: 'Plán po taktech', p: 'B začíná introm na breakdownu A.', v: { type: 'plan', id: 'pauza' } }, { h: 'Udělej ho', p: 'Na konci spadne drop z B a A už je pryč.', task, v: mis('pauza') },
    { h: 'Drop do dropu', p: 'B dropne v půlce dropu A. Basy prohodíš až o 8 taktů později.', why: 'Chvíli hrají dva dropy, ale basa jen jedna. Skonči dřív, než A přejde do breakdownu.', v: { type: 'plan', id: 'dlouhy' } }]);
  C.TAIL = () => {
    les('scratch', 'Scratch a backspin', 'Jeden scratch a jeden efektní odchod.', [
      { h: 'Baby scratch', p: 'Vršek jogu dopředu a zpět do rytmu. Fader nech otevřený.', why: 'Simulátor neumí zvuk pozpátku, tohle zkoušej na pultu v rekordboxu.', v: { type: 'deck', hl: ['R.jog'] } },
      { h: 'Zkus to 5 minut', p: 'Jeden zvuk, jeden pohyb.', v: checks('baby', ['Pad má jeden jasný zvuk, třeba „hey“', 'Scratch po dobách, jeden takt', 'Dvakrát rychleji, jeden takt', 'Nahrál jsem se a poslechl si to']) },
      { h: 'Backspin', p: 'Na poslední dobu fráze roztoč jog dozadu a stáhni fader.', why: 'Když fader zapomeneš, track po puštění jogu zase naskočí.', v: { type: 'deck', hl: ['L.jog', 'fader1'] } }, { h: 'Jak často', p: 'Je to koření, ne jídlo.', v: big('Jednou', 'Když se tracky nehodí nebo na vrcholu', 'Pořád', 'Po třetím backspinu to nudí') }]);
    les('keyshift', 'Key shift', 'Špatný key už tě nezastaví.', [
      { h: 'Posuň track o tón', p: 'SHIFT a SAMPLER zapne na padech KEY SHIFT. Pad E je původní key, F je +1, G je +2.', why: 'Větší posun zní divně. Drž se do dvou půltónů a po transitionu to vrať padem E.', v: { type: 'deck', hl: ['R.shift', 'R.mode4', 'R.pad5', 'R.pad6', 'R.pad7'] } },
      { h: 'Počítej na wheelu', p: 'Písmeno zůstává, mění se číslo.', v: cards(['+1 půltón', 'číslo +7'], ['−1 půltón', 'číslo +5'], ['+2 půltóny', 'číslo +2'], ['−2 půltóny', 'číslo −2']) },
      { h: 'B je 2A, A je 4A', p: 'O kolik posuneš B?', task: 'Vyber odpověď', v: { type: 'quiz', opts: [['+2 půltóny', 1, '2 + 2 = 4. Sedí.'], ['+1 půltón', 0, 'To by bylo 9A.'], ['−2 půltóny', 0, 'To by bylo 12A.']] } }]);
    les('vokaly', 'Vokály a stems', 'Vokál z jednoho tracku nad druhým.', [
      { h: 'Acapella', p: 'Jen hlas. Pusť ho nad částí bez zpěvu.', why: 'U hlasu bez bicích se rekordbox v BPM často splete. Zkontroluj ho.', v: checks('aca', ['BPM je správně', 'Hot cue je na prvním slově', 'Key sedí', 'LOW na acapelle je dole']) },
      { h: 'Zapni stems', p: 'rekordbox umí track rozdělit na bicí, basu a zbytek.', why: 'Počítá to počítač, tak si doma vyzkoušej, že zvuk neseká.', v: { type: 'path', items: ['Preferences', 'Extensions', 'STEMS', 'Enable the STEMS function'] } },
      { h: 'Prohoď bicí', p: 'Nejdřív bicí, za 8 taktů basu, pak fader.', v: cards(['Takt 9', 'DRUMS A vypnout, DRUMS B zapnout'], ['Takt 17', 'BASS A vypnout, BASS B zapnout'], ['Takt 25', 'Fader A dolů'], ['Potom', 'Všechny stems zase zapnout']) }]);
    les('lidi', 'Lidi a změna tempa', 'Víš, co pustit dál.', [
      { h: 'Koukej na lidi', p: 'Zvedni hlavu aspoň jednou za track.', why: 'Plán setu je jen návrh.', v: { type: 'faq', items: [['Odcházejí od parketu', 'Změň náladu hned v dalším transitionu.'], ['Stojí a koukají', 'Pusť něco s jasným vokálem nebo melodií.'], ['Couvli, když jsi přidal', 'Nejspíš hrají dvě basy. LOW jednoho dolů.'], ['Někdo chce písničku', 'Ber to jako tip, ne rozkaz.']] } },
      { h: 'Ze 174 na 140', p: 'Dlouhý blend nejde. Udělej echo out a B pusť bez SYNC.', why: 'Kdybys nechal SYNC zapnutý, track ze 140 poletí na 174. Halftime track má pořád 174, jen působí pomaleji, a ten smícháš normálně.', v: { type: 'plan', id: 'echo' } }]);
    LESSONS.forEach((l, i) => { l.i = i; });
  };
  const en = LESSONS.find(l => l.id === 'energie'); en.steps.push({ h: 'Teď naostro', p: 'Patnáct úkolů a náhodné sety. Rozjezd, vrchol, zavíračka i cizí pult.', v: { type: 'link', label: 'Otevřít Stavbu setu', to: 'sets' } });

  /* ---- path ---- */
  const press = (q, ids, why) => ({ k: 'press', q, ids: [].concat(ids), why }), ch = (q, opts, why) => ({ k: 'choice', q, opts, why }), order = (q, items, why) => ({ k: 'order', q, items, why }), m = (id, q) => ({ k: 'mission', m: id, q }), bank = (t, lv) => ({ k: 'bank', t, lv }), lab = id => ({ k: 'setup', id, q: window.SETS.TASKS.find(t => t.id === id).name });
  const tap = (q, bpm, kick, o) => ({ k: 'rhythm', q, bpm, kick, snare: [], lane: 1, ...o }), node = (id, name, ...ex) => ({ id, name, ex, add: 1 }), all = [0, 4, 8, 12], P = window.PATH, after = (name, u) => P.splice(P.findIndex(x => x.name === name) + 1, 0, u);
  const u = (name, sub, les, ...nodes) => ({ name, sub, les, nodes });
  after('Výběr tracků', u('Stavba setu', 'Tracky, které na sebe navážou', 'energie', node('s1a', 'První set', ch('Čím set nejčastěji začíná?', ['Klidnějším trackem', 'Nejsilnějším trackem', 'Dvěma vokály'], 'Když začneš vrcholem, nemáš kam jít.'), bank('pick'), lab('warmup')), node('s1b', 'Najdi chybu', lab('wrongone'), bank('pick'), lab('repair')), node('s1c', 'Klidné ruce', bank('pick'), lab('longblends'))));
  P.unshift(u('Hudební základy', 'Doba, takt a tempo v ruce', 'doba',
    node('z1a', 'Doba', tap('Ťukej na každou dobu', 90, all), ch('Co říká BPM?', ['Kolik dob je za minutu', 'Jak je track nahlas', 'Kolik má taktů'], 'Větší číslo, rychlejší track.'), tap('Ťukej na každou dobu, teď rychleji', 120, all), ch('DnB má kolem 174 BPM. Kolik dob je to za vteřinu?', ['Skoro tři', 'Jedna', 'Deset'], '174 děleno 60 je 2,9.')),
    node('z1b', 'První doba', ch('Kolik dob má takt?', ['4', '3', '16'], 'Skoro veškerá taneční hudba počítá do čtyř.'), tap('Ťukni jen na první dobu', 110, [0]), order('Seřaď od nejkratšího', ['Doba', 'Takt', 'Fráze'], '4 doby jsou takt, 16 taktů je fráze.'), tap('Ťukni na druhou a čtvrtou dobu', 100, [4, 12])),
    node('z1c', 'Drž tempo', tap('Metronom ztichne, ty ťukej dál', 100, all, { mute: true }), ch('Metronom ztichl a ty nevíš, kde jsi. Co pomůže?', ['Počítat nahlas a klepat nohou', 'Zrychlit, ať to doženu', 'Přestat'], 'Tělo drží tempo líp než hlava.'), tap('Čtyři takty potichu', 120, all, { mute: true, play: 4 })),
    node('z1d', 'Kick a snare', { ...B.get('rhythm', 0) }, { ...B.get('rhythm', 1) }, ch('Kde bývá v DnB snare?', ['Na 2. a 4. době', 'Na 1. a 3. době', 'Jen na 1. době'], 'Kick na jedničku, snare na dvě a čtyři.'), { ...B.get('rhythm', 2) }, { ...B.get('rhythm', 3) }),
    { ...node('z1x', 'Potmě', { ...B.get('dark', 0) }, { ...B.get('rhythm', 3) }, { ...B.get('dark', 1) }), seq: 1 }));
  P.push(u('Vedení setu', 'Rozjezd, vrchol, zavíračka', 'energie', node('s2a', 'Hlavní čas', bank('situation'), bank('pick'), lab('peak')), node('s2b', 'Podle křivky', bank('pick'), lab('curve')), node('s2c', 'Převezmi pult', bank('situation'), lab('handover')), node('s2d', 'Unavený parket', bank('next'), lab('breather')), node('s2e', 'Čím to spojíš?', bank('situation'), lab('techniques')), node('s2x', 'Zavíračka', bank('pick'), lab('closing'))),
    u('Napětí', 'Ochutnávka a půlka dropu', 'napeti', node('t1a', 'Teasing', ch('Jaký LOW má B při ochutnávce?', ['Úplně dole', 'Na středu', 'Úplně nahoře'], 'Jinak zní dvě basy.'), ch('Kolik ochutnávek stačí?', ['Jedna nebo dvě', 'Osm', 'Každou dobu jedna'], 'Víc už nikoho nepřekvapí.'), bank('dark', 3), m('tease', 'Dvě ochutnávky a drop')), node('t1b', 'Půlka dropu', order('Seřaď půlku dropu', ['A dropne a ty pustíš pad B', 'Fader B pomalu nahoru', 'Fader A dolů a LOW B na střed'], '16 taktů od začátku do konce.'), bank('knob'), m('half', 'Z dropu rovnou do dropu')), node('t1c', 'V breakdownu', ch('Proč je breakdown dobré místo na míchání?', ['Hraje tam málo věcí a většinou žádná basa', 'Je tam největší energie', 'Lidi neposlouchají'], 'Zato si hlídej melodie a vokály.'), bank('wave'), m('pauza', 'Dlouhý transition v breakdownu'))));
  /* one or two more varied exercises for each older lesson, the mission stays last */
  const ADD = { u1b: ['copy'], u1c: ['memory'], u2a: [['dark', 1], 'rhythm'], u2b: [['dark', 2]], u3a: ['pick'], u3b: ['pick'], u4a: ['copy', 'wave'], u4b: ['wave', 'next'], u5a: ['memory', 'blitz'], u5b: ['memory', 'next'], u6a: ['knob', 'knob'], u6b: ['copy'], u6c: ['knob'], u7a: ['blitz'], u7b: ['situation'], u7c: ['situation'], u8a: ['copy', 'wave'], u8b: ['copy'], u9a: ['rhythm', 'blitz'] };
  P.forEach(x => x.nodes.forEach(n => { const l = n.ex, i = l[l.length - 1].k === 'mission' ? l.length - 1 : l.length; (ADD[n.id] || []).forEach((t, k) => l.splice(i + k, 0, bank(...[].concat(t)))); }));
})();
