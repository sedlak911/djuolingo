/* Content of the course. Edit the texts here, the rest of the app adapts. Ids of lessons and plans are stored in people's saved progress, so they never change. */
(function () {
  'use strict';
  const { bars, BEAT, BAR } = window.SimU;
  const barOf = d => d.pos() / BAR + 1;

  /* ===== Transition plans (cheat sheet + lessons) ===== */
  const RECIPES = [
    { id: 'basy', name: 'Bass swap', when: 'Tvůj hlavní transition. Konec tracku A přes začátek tracku B.', bars: 32, t0: 1,
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [25, 1], [33, 0]] }, { n: 'Fader B', c: 'b', p: [[1, 0], [17, 1], [33, 1]] }, { n: 'LOW A', c: 'a', p: [[1, 1], [17, 1], [17, 0], [33, 0]] }, { n: 'LOW B', c: 'b', p: [[1, 0], [17, 0], [17, 1], [33, 1]] }],
      steps: [{ bar: 0, do: 'LOW B úplně doleva, fader B dolů, SYNC zapnutý.' }, { bar: 1, do: 'A začíná outro: pusť B od začátku. Pomalu zvedej fader B.' }, { bar: 17, do: 'Naráz: LOW A doleva, LOW B na střed.' }, { bar: 25, do: 'Stahuj fader A dolů.' }, { bar: 33, do: 'Hraje jen B.' }] },
    { id: 'drop', name: 'Drop swap přes hot cue', when: 'A jde do dropu, ale spadne to do dropu z B. Tady hot cues fakt pomůžou.', bars: 24, t0: 1,
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [17, 1], [17, 0], [25, 0]] }, { n: 'Fader B', c: 'b', p: [[1, 0], [13, 1], [25, 1]] }, { n: 'LOW B', c: 'b', p: [[1, 0], [17, 0], [17, 1], [25, 1]] }],
      steps: [{ bar: 0, do: 'LOW B úplně doleva, fader B dolů, SYNC zapnutý.' }, { bar: 1, do: '16 taktů před dropem A: zmáčkni hot cue B na decku B.' }, { bar: 2, do: 'Zvedej fader B, do taktu 13 ať je nahoře.' }, { bar: 17, do: 'DROP! Fader A dolů, LOW B na střed. Nic víc.' }, { bar: 21, do: 'Hraje jen B.' }] },
    { id: 'strih', name: 'Phrase cut', when: 'Rychlá změna. Hodí se na jump up a tvrdší věci.', bars: 16, t0: 1, go: 'A začíná posledních 8 taktů fráze',
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [9, 1], [9, 0], [17, 0]] }, { n: 'B hraje', c: 'b', p: [[1, 0], [9, 0], [9, 1], [17, 1]] }],
      steps: [{ bar: 0, do: 'B stojí na hot cue, EQ na střed a fader B už nahoře.' }, { bar: 1, do: 'Počítej 8 taktů do konce fráze.' }, { bar: 9, do: 'Pusť B a hned fader A dolů.' }] },
    { id: 'echo', name: 'Echo out', when: 'Záchrana, když se tracky nehodí tempem nebo key.', bars: 12, t0: 1, go: 'A začíná posledních 8 taktů fráze',
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [9, 1], [9, 0], [13, 0]] }, { n: 'Echo na A', c: 'a', p: [[1, 0], [8, 0], [8, 1], [11, 1], [11, 0], [13, 0]] }, { n: 'B hraje', c: 'b', p: [[1, 0], [9, 0], [9, 1], [13, 1]] }],
      steps: [{ bar: 0, do: 'BEAT FX: ECHO na kanál A. B stojí na hot cue, fader B už nahoře.' }, { bar: 1, do: 'Počítej 8 taktů do konce fráze.' }, { bar: 8, do: 'BEAT FX zapnout. A se začne ozývat.' }, { bar: 9, do: 'Pusť B a hned fader A dolů. Echo dozní samo.' }, { bar: 11, do: 'BEAT FX vypnout.' }] }
  ];
  const rec = id => RECIPES.find(r => r.id === id);

  /* ===== Simulator missions ===== */
  const prep = s => { s.val('low2', -1); s.val('fader2', 0); };
  const judge = (s, ev, aBar, bBar) => Math.round(((s.decks[0].pos() - s.at(0, aBar)) - (s.decks[1].pos() - s.at(1, bBar))) / BEAT);
  const beatWord = n => { n = Math.abs(n); return n === 1 ? '1 dobu' : n < 5 ? `${n} doby` : `${n} dob`; };
  const startAt = (aBar, bBar, n) => ({ event(s, ev, m) { if (ev.d === 1 && (ev.k === 'hot' || ev.k === 'play')) { const o = judge(s, ev, aBar, bBar); if (ev.k === 'hot' && ev.n !== n) return { fail: `Tohle byl pad ${'ABCDEFGH'[ev.n]}. Chceš pad ${'ABCDEFGH'[n]}.` }; if (Math.abs(o) < 1) return { ok: 'Přesně na jedničku!' }; return { fail: `O ${beatWord(o)} ${o > 0 ? 'pozdě' : 'brzo'}. Fráze by se nepotkaly.` }; } },
    tick(s) { if (s.bar(0) > aBar + 1.2) return { fail: 'Fráze ti utekla. To se stává všem, dej to znovu.' }; }, count: s => aBar - s.bar(0) });

  const MISSIONS = {
    sync: { anchor: 33, setup(s) { s.decks[1].native = 172; s.decks[1].cues = { 0: s.at(1, 33) }; s.decks[0].p0 = s.at(0, 33); s.val('fader2', .9); s.val('low2', -1); }, steps: [
      { t: 'Pusť levý track.', hl: ['L.play'], ok: s => s.decks[0].playing },
      { t: 'Pusť pravý track padem A. SYNC zatím nech být.', hl: ['R.pad1'], ok: s => s.decks[1].playing },
      { t: 'Poslouchej. Slyšíš, jak bicí „koktají“?', sub: 'Pravý track má 172 BPM, levý 174. Rozjíždí se to.', enter: s => { if (Math.abs(s.off()) < 60) { const d = s.decks[1]; d.start(d.pos() - .1); } }, hold: 5 },
      { t: 'Zmáčkni BEAT SYNC na pravém decku.', hl: ['R.sync'], ok: s => s.decks[1].sync, say: 'Slyšíš ten rozdíl? Čáry ve waveformě teď lícují.' },
      { t: 'Dívej se nahoru: červené značky jsou přesně pod sebou.', sub: 'Tohle chceš vidět při každém transitionu.', hold: 6 }] },

    manual: { anchor: 33, setup(s) { s.decks[1].native = 172; s.decks[1].cues = { 0: s.at(1, 33) }; s.decks[0].p0 = s.at(0, 33); s.val('fader2', .9); s.val('low2', -1); }, steps: [
      { t: 'Pusť levý track a pak pravý (pad A).', hl: ['L.play', 'R.pad1'], ok: s => s.decks[0].playing && s.decks[1].playing },
      { t: 'Srovnej BPM: táhni TEMPO vpravo pomalu dolů.', sub: 'Dolů je rychleji. Doladíš kolečkem myši nad sliderem.', hl: ['R.tempo'], live: s => { const d = s.decks[1].bpm() - 174; return { v: d / 3, txt: `${s.decks[1].bpm().toFixed(2)} BPM → chceš 174.00` }; }, ok: s => Math.abs(s.decks[1].bpm() - 174) < .1, hold: .6 },
      { t: 'Tempo sedí. Teď dorovnej doby jogem.', sub: 'Toč pravým jogem: po směru hodin B popožene, proti směru přibrzdí. Nebo klávesy , a .', hl: ['R.jog'], enter: s => { if (Math.abs(s.off()) < 30) { const d = s.decks[1]; d.start(d.pos() - .07); } }, live: s => { const o = s.off(); return { v: o / 170, txt: Math.abs(o) < 14 ? 'Sedí!' : o > 0 ? 'B je napřed, přibrzdi' : 'B je pozadu, popožeň' }; }, ok: s => Math.abs(s.off()) < 14, hold: 1.5, say: 'Srovnal jsi to ručně. Přesně tohle dělá SYNC za tebe.' }] },

    cues: { setup(s) { s.decks[0].cues = {}; s.decks[0].p0 = 0; s.val('fader2', 0); }, steps: [
      cueStep(0, 1, 'Track stojí na začátku. Zmáčkni levý pad 1.', 'Prázdný pad = uložit. Hotovo, máš hot cue A.'),
      cueStep(2, 33, 'Najdi první drop a ulož ho na pad 3.', 'V malé waveformě klikni, kde se to modře zvedne. Pak jogem dojeď na bílou čáru „Drop 1“.'),
      cueStep(1, 17, 'Pad 2 patří 16 taktů před drop. Tady začíná „Build-up“.', 'Klikni zhruba doprostřed mezi začátek a drop, pak dojeď jogem na čáru „Build-up“.'),
      cueStep(3, 129, 'Poslední: pad 4 na začátek outra.', 'Místo vpravo, kde skončí druhý vysoký blok. Čára „Outro“.')] },

    blend: { anchor: 129, setup(s) { s.decks[0].p0 = s.at(0, 121); s.val('fader2', 1); }, steps: [
      { t: 'Příprava: LOW na kanálu 2 úplně doleva.', sub: 'Klikni na knoflík, nebo ho stáhni myší. Dvě basy najednou = bahno.', hl: ['low2'], ok: s => s.get('low2') < -.85 },
      { t: 'Fader 2 dolů.', hl: ['fader2'], ok: s => s.get('fader2') < .04 },
      { t: 'SYNC na pravém decku.', hl: ['R.sync'], ok: s => s.decks[1].sync },
      { t: 'Připravený? Pusť levý track.', sub: 'Naskočíš 8 taktů před outrem.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad A.', sub: 'V tu chvíli začíná outro. Počítej do čtyř.', hl: ['R.pad1'], ...startAt(129, 1, 0) },
      { t: 'Pomalu zvedej fader 2 až nahoru.', sub: 'Nespěchej, máš na to 16 taktů.', hl: ['fader2'], count: s => 145 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'Na nule prohoď basy: LOW 1 doleva, LOW 2 na střed.', sub: 'Na pultu to uděláš oběma rukama naráz. S myší zmáčkni klávesu X.', hl: ['low1', 'low2'], count: s => 145 - s.bar(0), ok: s => s.get('low1') < -.7 && s.get('low2') > -.25, late: 145 },
      { t: 'Teď stahuj fader 1 až dolů.', sub: 'Do konce outra je času dost.', hl: ['fader1'], count: s => 161 - s.bar(0), ok: s => s.get('fader1') < .06 },
      { t: 'Nesahej na nic a počkej si na drop.', hl: [], count: s => 33 - s.bar(1), ok: s => s.bar(1) >= 34 || s.decks[1].pos() > 50 * BAR, say: 'Tvůj první DnB transition. Přesně takhle to uděláš i v rekordboxu.' }] },

    dropswap: { anchor: 97, setup(s) { s.decks[0].p0 = s.at(0, 75); prep(s); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track. Jde do druhého build-upu.', sub: 'LOW 2 i fader 2 jsou dole a SYNC svítí, to už umíš.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad B.', sub: 'Oba tracky teď mají přesně 16 taktů do dropu.', hl: ['R.pad2'], ...startAt(81, 17, 1) },
      { t: 'Zvedej fader 2 až nahoru.', hl: ['fader2'], count: s => 97 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'Na nule: fader 1 dolů a LOW 2 na střed!', sub: 'Levá ruka fader 1, pravá LOW 2. LOW 1 nech být, basa zmizí s faderem. Myší nejdřív klikni na LOW 2, hned potom na fader 1.', hl: ['fader1', 'low2'], count: s => 97 - s.bar(0), ok: s => s.get('fader1') < .1 && s.get('low2') > -.25, late: 97 },
      { t: 'Užij si drop.', hl: [], hold: 6, say: 'Drop swap hotový. Hot cue za tebe odpočítala vzdálenost do dropu.' }] }
  };
  function cueStep(n, bar, t, sub) {
    const L = 'ABCDEFGH'[n];
    return { t, sub, hl: [`L.pad${n + 1}`], event(s, ev) { if (ev.k !== 'set' || ev.d !== 0) return; const o = Math.round((ev.p - s.at(0, bar)) / BEAT); if (ev.n !== n) { delete s.decks[0].cues[ev.n]; return { note: `To byl pad ${ev.n + 1}. Tenhle bod dej na pad ${n + 1}.` }; } if (Math.abs(o) < 1) return { ok: `Cue ${L} sedí.` }; delete s.decks[0].cues[n]; return { note: `Vedle o ${Math.abs(o) > 16 ? Math.round(Math.abs(o) / 4) + ' taktů' : beatWord(o)}, je to moc ${o > 0 ? 'vzadu' : 'vpředu'}. Smazal jsem ho, popojeď a zkus to znovu.` }; } };
  }

  /* ===== Lessons ===== */
  const shot = (img, w, h, spots, extra) => ({ type: 'shot', img, w, h, spots, ...extra });
  const LESSONS = [
    { id: 'zapojeni', name: 'Zapojení a zvuk', goal: 'Z beden něco hraje.', steps: [
      { h: 'Tři kabely a jede to', p: 'USB do počítače, bedny do zadního MASTER, sluchátka dopředu.', why: 'FLX4 má vlastní zvukovku, takže bedny patří do něj, ne do počítače. Připoj ho přímo do počítače, ne přes hub. Sluchátka by měla mít aspoň 32 Ω.', v: { type: 'cables' } },
      { h: 'Přepni na PERFORMANCE', p: 'Vlevo nahoře v rekordboxu. Vedle zvol 2Deck Horizontal.', why: 'EXPORT je na přípravu flashek pro kluby. S připojeným FLX4 máš PERFORMANCE zadarmo, i když u účtu svítí Free plan.', v: shot('layout', 440, 160, [[10, 6, 112, 22, '1', 'PERFORMANCE'], [150, 30, 140, 22, '2', '2Deck Horizontal']], { max: 1000 }) },
      { h: 'Řekni rekordboxu, kam hrát', p: 'File → Preferences → Audio. Vyber DDJ-FLX4.', why: 'Ve většině případů se nastaví sám. Zkontroluj, že MASTER jde do výstupu MASTER a sluchátka do PHONES. Volba PC MASTER OUT pustí zvuk i do reproduktorů počítače.', v: { type: 'path', items: ['File', 'Preferences', 'Audio', 'DDJ-FLX4'] } },
      { h: 'Zkouška zvuku', p: 'Tyhle čtyři věci musí být otevřené, jinak neslyšíš nic.', why: 'EQ a CFX nech na středu. SMART FADER a SMART CFX nech při učení vypnuté, jinak pult dělá věci za tebe a ty nevíš proč.', v: { type: 'deck', hl: ['trim1', 'fader1', 'xf', 'master'], set: { fader1: 1, fader2: 1 }, note: 'TRIM na střed, fader nahoru, crossfader na střed, MASTER LEVEL nahoru.' } }] },

    { id: 'pult', name: 'Poznej pult', goal: 'Najdeš naslepo osm nejdůležitějších prvků.', steps: [
      { h: 'Stačí ti osm věcí', p: 'Zbytek teď klidně ignoruj. Najeď myší na cokoli a uvidíš, co to dělá.', why: 'Levý deck ovládá levý track, pravý pravý. Uprostřed je mixážák: co je v něm vlevo, patří levému decku.', v: { type: 'deck', hl: ['L.play', 'L.cue', 'L.sync', 'L.pad1', 'L.tempo', 'low1', 'fader1', 'L.jog'] } },
      { h: 'Najdi to', p: 'Klikej na nákres podle zadání.', task: 'Najdi všech 8 prvků', v: { type: 'widget', name: 'find', opt: { list: [['Pusť levý track', ['L.play']], ['Basy na pravém kanálu', ['low2']], ['Hlasitost levého kanálu', ['fader1']], ['Srovnej tempo pravého decku automaticky', ['R.sync']], ['Zpomal nebo zrychli levý track', ['L.tempo']], ['Přepni pady vpravo na hot cues', ['R.mode1']], ['Jemně popostrč pravý track', ['R.jog']], ['Pošli kanál 2 do sluchátek', ['ch2']]] } } },
      { h: 'SHIFT mění význam', p: 'Drž SHIFT a zmáčkni něco dalšího. Funkce je napsaná v rámečku pod tlačítkem.', why: 'Dvě kombinace si zapamatuj hned: SHIFT + pad smaže hot cue. SHIFT + BEAT SYNC přepíná rozsah tempo slideru.', task: 'Klikni na levý SHIFT', v: { type: 'deck', click: ['L.shift'] } }] },

    { id: 'cteni', name: 'Čtení tracku', goal: 'Poznáš drop očima a frázi ušima.', steps: [
      { h: 'Barvy ti řeknou, co hraje', p: 'Modrá je basa, oranžová středy, bílá výšky.', why: 'Tohle je nastavení 3BAND. Když máš barvy jiné: Preferences → View → Color → Waveform color.', v: shot('four-cues', 784, 204, [[60, 40, 95, 42, '1', 'Slabé = intro a build-up'], [159, 40, 152, 42, '2', 'Modrá stěna = drop'], [313, 40, 154, 42, '3', 'Bez modré = breakdown'], [622, 40, 156, 42, '4', 'Řídké = outro']]) },
      { h: 'Najdi drop', p: 'Tohle je skutečný track: Avalanche od Hybrid Minds.', task: 'Klikni na některý drop', why: 'Drop je nejvyšší blok, kde se naráz objeví modrá i bílá. Místo těsně před ním je build-up.', v: shot('avalanche', 905, 95, [], { answers: [[284, 48, 86, 42], [566, 48, 88, 42], [754, 48, 90, 42]], bad: 'Tady drop není. Hledej nejvyšší blok s modrou i bílou.', good: 'Jo! Tady to spadne. V tracku jsou celkem tři.' }) },
      { h: 'DnB se počítá po šestnácti', p: '4 doby = 1 takt. 16 taktů = 1 fráze. Změny přichází na začátku fráze.', why: 'Při 174 BPM trvá 16 taktů zhruba 22 sekund. Každý track je jiný: někde má intro 16 taktů, jinde 32 nebo 64. Proto to vždycky spočítej na svém tracku.', task: 'Tref tři začátky fráze', v: { type: 'widget', name: 'phrase' } }] },

    { id: 'vyber', name: 'Výběr songů', goal: 'Vybereš dva tracky, které k sobě pasují.', steps: [
      { h: 'Nahraj hudbu do rekordboxu', p: 'File → Import → Import Track. Nebo soubory přetáhni do seznamu.', why: 'V téhle složce máš i šest cvičných tracků (složka practice-tracks). Naimportuj je a můžeš trénovat přesně to, co je v simulátoru.', v: shot('import', 600, 330, [[2, 22, 42, 22, '1', 'File'], [2, 47, 225, 24, '2', 'Import'], [231, 47, 132, 24, '3', 'Import Track']], { max: 1050 }) },
      { h: 'Zapni analýzu key', p: 'Preferences → Analysis. Zaškrtni KEY a Phrase.', why: 'V rekordboxu 7.3 jsme to našli vypnuté. Bez toho zůstane sloupec Key prázdný. Už nahrané tracky: pravý klik → Analyze Track. Pozor, nová analýza přepíše ručně opravený beatgrid.', task: 'Klikni na KEY', v: shot('analysis', 802, 492, [], { answers: [[268, 318, 90, 24]], show: 'KEY', good: 'Přesně. Phrase hned pod tím zapni taky.', bad: 'Hledej zaškrtávátko KEY pod nadpisem Track Analysis Setting.' }) },
      { h: 'Přepni keys na čísla', p: 'Preferences → View → Key display format → Alphanumeric.', why: 'Místo „Fm“ uvidíš „4A“. S čísly nepotřebuješ umět hudební teorii.', task: 'Klikni na Alphanumeric', v: shot('key', 802, 432, [[9, 121, 145, 32, '1', 'View']], { answers: [[212, 366, 122, 26]], show: 'Alphanumeric', good: 'Teď máš u tracků 4A, 5A a podobně.', bad: 'Hledej vpravo nadpis Key display format.' }) },
      { h: 'Camelot wheel', p: 'Pasuje stejné číslo, sousední číslo, nebo druhé písmeno. Klikni a zkoušej.', why: 'Key rozhoduje hlavně tam, kde se potkají melodie, vokály nebo basy. Když se překrývají jen bicí, skoro na něm nezáleží. Ber ho jako pomůcku, ne jako zákon.', v: { type: 'widget', name: 'wheel' } },
      { h: 'Co pustíš po 4A?', p: 'Oba tracky mají 174 BPM.', task: 'Vyber track', v: { type: 'quiz', opts: [['11B, 174 BPM', 0, '11B je na druhé straně kola. Melodie by se hádaly.'], ['5A, 174 BPM', 1, '5A je hned vedle 4A. Bezpečná volba.'], ['9A, 128 BPM', 0, 'Tady nesedí key ani tempo. 128 je house.']] } },
      { h: 'Pozor na poloviční BPM', p: 'V seznamu je jeden DnB track špatně změřený.', task: 'Klikni na něj', why: 'Rekordbox občas naměří 87 místo 174. Oprava: ve spodní části decku otevři panel GRID EDIT a zmáčkni × 2. Nebo v Preferences → Analysis zvedni BPM Range tak, aby v něm bylo 174 a nebylo 87, a track analyzuj znovu.', v: shot('list', 1025, 211, [], { answers: [[0, 105, 1025, 15]], good: 'Runaway: 87 je přesně polovina ze 174.', bad: 'Hledej číslo ve sloupci BPM, které je polovina ze 174.' }) },
      { h: 'Čtyři otázky před transitionem', p: 'Čtyřikrát ano = můžeš míchat.', why: 'Na začátku ber dvojice ze stejného stylu (liquid k liquidu, jump up k jump upu). A pro učení si pár tracků kup, třeba na Beatportu nebo Bandcampu: Spotify potřebuje Premium a internet, mix s ním v rekordboxu nenahraješ a ruční analýza u něj nejde.', v: { type: 'checks', id: 'vyber', items: ['Je rozdíl do 3 BPM?', 'Sousedí keys na Camelot wheelu?', 'Má jeden čisté outro a druhý čisté intro (jen bicí)?', 'Nezpívají oba zároveň?'] } }] },

    { id: 'sync', name: 'SYNC', goal: 'Tracky ti poběží společně jedním tlačítkem.', steps: [
      { h: 'SYNC srovná tempo i doby', p: 'Zmáčkni ho na tracku, který přichází. Ne na tom, co hraje.', why: 'Track, který hraje, je MASTER a udává tempo. Když ho zastavíš, MASTER se sám přesune na druhý deck. Ručně ho nastavíš podržením BEAT SYNC přes 1 sekundu.', v: { type: 'mission', m: 'sync' }, task: 'Projdi misi v simulátoru' },
      { h: 'Která je srovnaná?', p: 'Dívej se na červené značky taktů nad sebou.', task: 'Klikni na správnou', v: { type: 'pair', opts: [['sync-bad', 0, 'Tady jsou značky vedle sebe. Zní to jako kůň na schodech.'], ['sync-good', 1, 'Značky lícují a svítí BEAT SYNC.']] } },
      { h: 'Když SYNC zní blbě', p: 'Skoro vždycky je špatně beatgrid, ne SYNC.', why: 'SYNC slepě věří beatgridu. Bílé čáry musí sedět na úderech a červená na první době. Když je beatgrid posunutý: zastav track, srovnej první úder na střed a tlačítkem s červenou čárkou řekni „tady je jednička“.', v: shot('grid', 905, 245, [[0, 182, 28, 62, '1', 'Otevře GRID EDIT'], [98, 142, 50, 26, '2', 'Tady je první doba'], [153, 142, 220, 26, '3', 'Posun beatgridu'], [153, 204, 50, 26, '4', '× 2: oprava 87 → 174'], [373, 204, 52, 26, '5', 'Metronom pro kontrolu']]) },
      { h: 'SYNC neumí fráze', p: 'Srovná doby, ale kdy track pustíš, je na tobě.', why: 'Tracky můžou jet na milimetr spolu a stejně to bude znít divně, protože jeden má drop uprostřed fráze druhého. Proto ses učil počítat do šestnácti.', v: { type: 'phrases' } }] },

    { id: 'hotcue', name: 'Hot cues', goal: 'Budeš mít čtyři hot cues v každém tracku.', steps: [
      { h: 'Hot cue je záložka', p: 'Prázdný pad ji uloží. Svítící pad na ni skočí a hraje.', why: 'Není to totéž co tlačítko CUE. To drží jen jeden dočasný bod a po stisku se vrátí a zastaví. Hot cues zůstanou v tracku uložené.', v: { type: 'pairshow', a: ['cue-before', 'Stojím u dropu, pad C je prázdný'], b: ['cue-after', 'Zmáčkl jsem pad C a hot cue je tam'], spotB: [36, 342, 312, 20] } },
      { h: 'Nejdřív zapni Q', p: 'Quantize. Cue se pak samo přichytí na nejbližší dobu.', why: 'Bez Q se snadno trefíš o kousek vedle a skok bude škobrtat. Q ale věří beatgridu, takže když je špatně beatgrid, bude špatně i cue.', task: 'Klikni na Q', v: shot('cue-after', 960, 419, [], { answers: [[917, 328, 36, 22]], show: 'Q', good: 'Modrá = zapnuto.', bad: 'Je úplně vpravo vedle kolečka s BPM.' }) },
      { h: 'Kam je dát', p: 'V každém tracku stejně. Ruce si to pak pamatují.', why: 'Tohle rozložení je naše doporučení složené z několika návodů, žádná norma. Když má track delší build-up, dej B 32 taktů před drop. Důležité je, abys vždycky věděl, kolik taktů od B do dropu zbývá.', v: { type: 'cuemap' } },
      { h: 'Nastav si je', p: 'Levý deck, čtyři hot cues.', task: 'Projdi misi v simulátoru', v: { type: 'mission', m: 'cues' } },
      { h: 'Smazat, přebarvit, pojmenovat', p: 'SHIFT + pad smaže. Pravý klik na pad v rekordboxu nabídne barvy a popisek.', v: shot('cue-colors', 480, 231, [[182, 58, 134, 22, '1', 'Add comments = popisek'], [200, 94, 98, 94, '2', 'Barvy']], { max: 1000 }) }] },

    { id: 'prechod', name: 'První transition', goal: 'Smícháš dva tracky bez hot cue triků.', steps: [
      { h: 'Bass swap', p: 'B přijde bez basů. V půlce basy prohodíš. A odejde.', why: 'Dvě basy naráz jsou nejčastější chyba v DnB: zvuk se zakalí a kick zmizí. Proto platí: v každou chvíli hraje jen jedna basa.', v: { type: 'plan', id: 'basy' } },
      { h: 'Udělej ho', p: 'Simulátor tě povede krok po kroku. Klidně ho pokaz.', task: 'Dokonči celý transition', v: { type: 'mission', m: 'blend' } },
      { h: 'Teď na opravdovém pultu', p: 'Připrav rekordbox podle seznamu. Až pustíš B, zmáčkni Start níž a jeď podle plánu.', why: 'Nemáš po ruce vhodné tracky? Naimportuj si ty ze složky practice-tracks. Mají outro i intro přesně na 32 taktů. U vlastních tracků si délku outra spočítej, bývá kratší.', v: { type: 'plan', id: 'basy', pre: ['A hraje, B je nahraný a stojí na hot cue A', 'LOW B úplně vlevo, fader B dole', 'SYNC na B svítí', 'Sleduju, kdy A přejde do outra'] } },
      { h: 'Znělo to divně?', p: 'Klikni, co slyšíš.', v: { type: 'faq', items: [['Bahno, hučí to', 'Hrají dvě basy. LOW jednoho tracku musí být vždycky úplně vlevo.'], ['Koktá to', 'Nesedí doby. Je na B zapnutý SYNC? Pokud ano, zkontroluj beatgrid.'], ['Drop přišel v půlce ničeho', 'Pustil jsi B mimo začátek fráze. Počítej do šestnácti.'], ['Zní to falešně', 'Keys nesedí, nebo se překrývají dvě melodie. Zkrať transition nebo vyber jiný track.'], ['Najednou prázdno', 'A skončilo dřív, než B začalo hrát naplno. Pusť B o frázi dřív.']] } }] },

    { id: 'dropswap', name: 'Drop swap', goal: 'Pošleš lidi do dropu, který nečekali.', steps: [
      { h: 'Má to vůbec smysl?', p: 'Ano. Ale cue transition neudělá za tebe, jen tě pustí ze správného místa.', why: 'Jednotný názor jsme nenašli. Návody doporučují hot cues jako značky a startovní body. Zároveň varují, že bez počítání frází a se špatným beatgridem nepomůžou a že double drop má přijít až po obyčejných transitionech. Proto tahle lekce přichází až teď.', v: { type: 'big', a: 'K čemu jo', at: 'Start z přesného místa, přeskočení dlouhého intra, značka „tady odejít“', b: 'K čemu ne', bt: 'Náhrada za počítání, SYNC a práci s basy' } },
      { h: 'Trik: stejná vzdálenost do dropu', p: 'Pad B je 16 taktů před dropem. Zmáčkni ho, když má i A přesně 16 taktů do dropu.', why: 'Oba build-upy teď běží vedle sebe a oba dropy vyjdou na stejnou dobu. V tu chvíli A stáhneš a spadne to do B.', v: { type: 'plan', id: 'drop' } },
      { h: 'Udělej drop swap', p: 'Tentokrát rychleji. Máš 16 taktů.', task: 'Dokonči drop swap', v: { type: 'mission', m: 'dropswap' } },
      { h: 'K čemu dalšímu jsou dobré', p: 'Klikni a podívej se.', v: { type: 'faq', items: [['Přeskočit dlouhé intro', 'Pusť B rovnou z padu B. Do dropu zbývá 16 taktů místo minuty.'], ['Záchranný loop', 'Dochází ti A? Zmáčkni 4 BEAT/EXIT v místě, kde hrají jen bicí, a máš čas navíc. Loop si můžeš uložit i na prázdný pad.'], ['Zkrátit breakdown', 'Z breakdownu skoč padem rovnou na druhý build-up. Vždycky na první dobu fráze.'], ['Cvičení', 'Pad D tě hodí rovnou na outro. Transition si zopakuješ desetkrát bez čekání.'], ['Hraní na pady', 'Vokál nebo stab na padu můžeš vyťukávat do rytmu. Zábava na později.']] } }] },

    { id: 'dalsi', name: 'Další transitiony', goal: 'Máš v kapse záchranu i rychlou změnu.', steps: [
      { h: 'Phrase cut', p: 'Žádné prolínání. Na první dobu nové fráze prostě přepneš.', why: 'Zní nejlíp, když B začíná bicími nebo něčím výrazným. Je to i dobrý trénink: buď se trefíš, nebo je to hned slyšet.', v: { type: 'plan', id: 'strih' } },
      { h: 'Echo out', p: 'A zmizí v echu a B začne načisto. Sedne i na tracky, které k sobě nejdou.', why: 'Na FLX4 napravo v části BEAT FX: vyber kanál, FX SELECT klikej, dokud rekordbox neukáže ECHO, délku nech na 1 beat a zapni ON/OFF.', v: { type: 'plan', id: 'echo' } },
      { h: 'Kde je BEAT FX', p: 'Jdi shora dolů: kanál, efekt, délka, síla, zapnout.', v: { type: 'deck', hl: ['fxch', 'fxsel', 'beatL', 'beatR', 'depth', 'fxon'] } },
      { h: 'Double drop nech na později', p: 'Dva dropy naráz. Má vlastní lekci v části Styl.', why: 'Příprava je stejná jako u drop swapu, jen se dva dropy potkají naplno. Bez jistých basů z toho bude hluk.', v: { type: 'big', a: 'Připravený, když', at: 'Pět drop swapů za sebou bez chyby', b: 'Do té doby', bt: 'Bass swap a drop swap ti vystačí na celý set' } }] },

    { id: 'rucne', name: 'Ruční srovnání', goal: 'Zvládneš to i bez SYNC.', steps: [
      { h: 'Dva kroky: rychlost a poloha', p: 'TEMPO srovná rychlost. Jog srovná polohu.', why: 'Když se tracky pořád rozjíždí, je špatně tempo. Když jedou stejně, ale vedle sebe, stačí popostrčit jogem.', v: { type: 'deck', hl: ['R.tempo', 'R.jog'], note: 'TEMPO dolů = rychleji. Jog strkej za boční kroužek, ne shora.' } },
      { h: 'Zkus si to', p: 'Pravý track má 172 BPM. Dostaň ho na 174 a srovnej.', task: 'Projdi misi v simulátoru', v: { type: 'mission', m: 'manual' } },
      { h: 'Jak na to jen ušima', p: 'Poslouchej snare na druhé a čtvrté době.', why: 'Když nepoznáš, jestli je B napřed nebo pozadu, strč jogem na jednu stranu. Zhoršilo se to? Tak na druhou. Na pultu dej B jen do sluchátek (CUE u kanálu) a pusť ho ven, až sedí.', v: { type: 'checks', id: 'usi', items: ['B slyším jen ve sluchátkách (CUE na jeho kanálu, fader dole)', 'Snare z A a B splývá do jednoho úderu', 'Splývá i po 16 taktech', 'Teprve teď zvedám fader'] } },
      { h: 'Musím to umět?', p: 'Na první mixy ne. Na SYNC klidně zůstaň.', why: 'Názory učitelů se liší, ale většina se shodne na tomhle: SYNC je v pořádku, jen na něm nezůstaň viset. Ruční srovnání ti zachrání kůži u tracků se špatným beatgridem a na cizím vybavení. Rozumný postup: SYNC a fráze teď, ruční srovnání 5 minut na začátku každého tréninku.', v: { type: 'big', a: 'Teď', at: 'SYNC + fráze + basy', b: 'Později', bt: '5 minut ručně na rozehřátí' } }] },

    { id: 'plan', name: 'První týden', goal: 'Víš, co dělat zítra.', steps: [
      { h: 'Jeden týden, malé kousky', p: 'Odškrtávej. Vynechaný den nevadí, pokračuj dalším.', why: 'Pořád stejné dva tracky jsou výhoda. Učíš se ruce, ne playlist.', v: { type: 'checks', id: 'tyden', items: ['Den 1: dva tracky, zkontrolovat beatgrid, nastavit 4 cues, počítat fráze nahlas', 'Den 2: 10× phrase cut, 10× echo out', 'Den 3: jen bass swap, 10 minut dokola', 'Den 4: celý transition s bass swapem', 'Den 5: drop swap', 'Den 6: nahrát 20 minut mixu a druhý den si ho pustit'] } },
      { h: 'Nahraj se', p: 'V rekordboxu klikni nahoře na kolečko a pak REC.', why: 'Při hraní chyby neslyšíš, z nahrávky ano. Se Spotify nahrávání v rekordboxu nejde, použij vlastní soubory. Hlídej, ať ukazatel hlasitosti nesvítí červeně.', v: shot('recording', 620, 140, [[258, 19, 20, 18, '1', 'Panel nahrávání']]) },
      { h: 'Základy máš', p: 'Otevři si Tahák na druhý monitor a hraj podle něj. Až ti bass swap půjde bez přemýšlení, pokračuj lekcí Loops.', v: { type: 'link', to: 'cheatsheet', label: 'Otevřít Tahák' } }] }
  ];

  const HELP = [
    ['DJUOLINGO nevidí můj pult', ['Otevři START.html v Chromu nebo Edge, Firefox to neumí.', 'Zavři rekordbox. Pult většinou zvládne jen jeden program naráz.', 'Vytáhni a zapoj USB, pak dej Můj pult a Připojit.', 'Prohlížeč se ptal na MIDI a dal jsi Blokovat? Povol ho ikonou vlevo od adresy.']],
    ['Trénuju na pultu, ale z beden nic nejde', ['Ve Windows klikni dole vpravo na reproduktor a vyber DDJ-FLX4.', 'Zkontroluj hlasitost vlevo dole v DJUOLINGO.', 'MASTER LEVEL na pultu nahoru.']],
    ['Knoflík na pultu nereaguje v misi', ['Na pultu stojí jinak než na obrazovce. Žlutá čárka ukazuje, kde ho máš.', 'Otoč ho přes polohu na obrázku, tam se chytne. Rekordbox to dělá stejně.']],
    ['Neslyším vůbec nic', ['Preferences → Audio: je vybraný DDJ-FLX4?', 'Fader kanálu nahoře, crossfader uprostřed', 'TRIM na střed, MASTER LEVEL nahoru', 'LOW, MID, HI a CFX na středu', 'Bedny jsou v zásuvkách MASTER vzadu na FLX4 a jsou zapnuté']],
    ['Neslyším ve sluchátkách', ['Svítí CUE na kanálu, který chceš slyšet?', 'Sluchátka MIX otoč doleva k CUE', 'Sluchátka LEVEL nahoru', 'Sluchátka jsou ve zdířce vpředu']],
    ['SYNC zní rozjetě', ['Mají oba tracky stejné BPM? 87 oprav na 174 tlačítkem × 2', 'Sedí bílé čáry na úderech? Když ne, oprav beatgrid v GRID EDIT', 'Je Q nastavené aspoň na 1 beat? Zlomky SYNC vypínají', 'Není SYNC zapnutý omylem na tom tracku, co už hraje?']],
    ['TEMPO nic nedělá', ['Vypni BEAT SYNC, jinak tempo řídí on', 'Po vypnutí SYNC projeď sliderem přes aktuální hodnotu, pak se může chytit', 'SHIFT + BEAT SYNC přepíná rozsah: ±6, ±10, ±16, WIDE']],
    ['Pady dělají něco jiného', ['Zmáčkni HOT CUE nad pady, asi jsi v jiném režimu', 'Svítí tlačítko HOT CUE? Pak jsi zpátky']],
    ['Hot cue skáče vedle', ['Je zapnuté Q?', 'Zkontroluj beatgrid', 'Smaž cue (SHIFT + pad) a ulož ho znovu']],
    ['Pult míchá sám od sebe', ['Vypni SMART FADER', 'Vypni SMART CFX']],
    ['Nevidím key', ['Preferences → Analysis: zapni KEY', 'Pravý klik na track → Analyze Track → OK', 'Přidej sloupec: pravý klik na hlavičku seznamu → KEY', 'U tracků ze Spotify ruční analýza nejde']]
  ];
  const GLOSS = [
    ['Beat (doba)', 'Jedno „tuc“. V DnB jich je 174 za minutu.'], ['Takt (bar)', '4 doby.'], ['Fráze', 'Blok, po kterém se v hudbě něco změní. V DnB většinou 16 taktů.'], ['Intro / outro', 'Začátek a konec tracku, často jen bicí. Dělané na míchání.'], ['Build-up', 'Napětí před dropem.'], ['Drop', 'Místo, kde naskočí basa a bicí naplno.'], ['Breakdown (break)', 'Klidná část bez basy.'], ['BPM', 'Rychlost, počet dob za minutu.'],
    ['Beatgrid', 'Mřížka. Čáry, které rekordboxu říkají, kde jsou doby.'], ['SYNC', 'Srovná tempo a doby s druhým deckem.'], ['MASTER', 'Deck, podle kterého se SYNC řídí.'], ['Quantize (Q)', 'Přichytí cue a loopy na beatgrid.'], ['Hot cue', 'Uložená záložka na padu.'], ['Memory cue', 'Uložený bod, na který se dá jen dojít, nespustí se hned.'], ['Loop', 'Smyčka. Kousek tracku pořád dokola.'], ['EQ', 'Knoflíky LOW, MID, HI: basy, středy, výšky.'],
    ['Fader', 'Posuvník hlasitosti kanálu.'], ['Crossfader', 'Vodorovný posuvník mezi decky.'], ['Jog', 'Velké kolečko.'], ['Key (tónina)', 'V jaké stupnici track hraje. Píše se třeba 4A.'], ['Master Tempo (MT)', 'Drží výšku tónu, i když změníš tempo. Nech zapnuté.'], ['Release FX', 'Efekt, který ukončí jiný efekt, aby se neusekl.'], ['Beat jump', 'Skok o přesný počet dob.'], ['Stems', 'Track rozdělený na vokál, bicí a zbytek.'], ['Drop swap', 'Drop tracku A nahradíš dropem tracku B.'], ['Double drop', 'Oba dropy naráz.'], ['Redlining', 'Ukazatel v červené. Zvuk se kazí, uber TRIM.']
  ];
  const SOURCES = [
    ['MIDI zprávy DDJ-FLX4: otevřené mapování projektu Mixxx', 'https://github.com/mixxxdj/mixxx/tree/main/res/controllers'],
    ['Manuál DDJ-FLX4 (AlphaTheta)', 'https://docs.pioneerdj.com/Manuals/DDJ_FLX4_DRI1804A_manual/'], ['Manuál rekordbox 7', 'https://cdn.rekordbox.com/files/20260807093645/rekordbox7.2.18_manual_EN.pdf'], ['rekordbox: Hardware Unlock', 'https://rekordbox.com/en/support/hardware-unlock'], ['rekordbox: streamovací služby', 'https://rekordbox.com/en/support/faq/streaming-7/'],
    ['Crossfader: jak mixovat DnB', 'https://wearecrossfader.co.uk/blog/howtomixdnb/'], ['Crossfader: hot cues', 'https://wearecrossfader.co.uk/blog/hot-cues-complete-guide/'], ['Pirate: How to mix drum and bass', 'https://pirate.com/en/blog/how-to-mix-drum-and-bass'], ['Digital DJ Tips: pět transitionů', 'https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/'], ['Digital DJ Tips: hot cues', 'https://www.digitaldjtips.com/how-to-set-hot-cues/'], ['Crossfader: jak trénovat', 'https://wearecrossfader.co.uk/blog/dj-practice-guide/'], ['Roland: stavba setu', 'https://articles.roland.com/crafting-a-great-dj-set/'], ['Red Bull: podžánry DnB', 'https://redbull.com/nz-en/an-expert-guide-to-drum-n-bass-sub-genres'], ['Musicianwave: double drop', 'https://www.musicianwave.com/what-is-a-double-drop/'], ['rekordbox: OneLibrary', 'https://rekordbox.com/en/support/faq/onelibrary-7'], ['Pirate: příprava flashky', 'https://support.pirate.com/hc/en-gb/articles/4420241649553'], ['Digital DJ Tips: život po SYNC', 'https://www.digitaldjtips.com/how-to-move-past-select-sync-djing/'],
    ['DJ TechTools: proč rozumět frázím', 'https://djtechtools.com/2014/11/16/how-to-dj-101-why-you-must-understand-phrasing/'], ['DJ.Studio: mixování DnB', 'https://dj.studio/blog/mix-drum-and-bass'], ['DJ Najade: double drop', 'https://djnajade.com/how-to-do-a-double-drop/'], ['Mixed In Key: Camelot wheel', 'https://mixedinkey.com/camelot-wheel/'], ['W3C: srozumitelný web pro lidi s ADHD', 'https://www.w3.org/TR/coga-usable/']
  ];
  LESSONS.forEach(l => l.phase = 0);
  window.CONTENT = { fn: { startAt, barOf }, LESSONS, RECIPES, rec, MISSIONS, HELP, GLOSS, SOURCES };
})();
