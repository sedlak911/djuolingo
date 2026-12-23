/* Bank of short exercises. In choices the first option is the right one. Drawn by exercises.js, added to the path by content5.js. */
(function (root) {
  'use strict';
  const T = (key, e, v, n) => ({ n, key, e, v: !!v });
  const q = (now, opts, why, sec) => ({ now, opts, ok: 0, why, sec: sec || 8 });
  const c = (ask, opts, why) => ({ q: ask, opts, ok: 0, why });

  root.EXERCISES = [
    { id: 'pick', name: 'Rychlá volba', items: [
      q(T('8A', 3, 0, 'Tramway'), [T('9A', 3, 0, 'Cable'), T('2A', 3, 0, 'Glass'), T('8A', 5, 0, 'Steam Hammer')], 'Cable je soused a energie sedí.'),
      q(T('4A', 2, 1, 'Teacup'), [T('5A', 2, 0, 'Umbrella'), T('4A', 2, 1, 'Voice'), T('11A', 2, 0, 'Castle')], 'Hraje vokál, tak ber track bez něj.'),
      q(T('6A', 4, 0, 'Concrete'), [T('6B', 4, 1, 'Elevator'), T('1A', 4, 0, 'Picket Fence'), T('6A', 1, 0, 'Duvet')], 'Stejné číslo, druhé písmeno sedí.'),
      q(T('12A', 4, 0, 'Spark'), [T('1A', 5, 0, 'Lightning'), T('3A', 4, 0, 'Rubber'), T('12A', 2, 0, 'Haze')], 'Po 12 jde na wheelu 1.'),
      q(T('1A', 3, 0, 'Pier'), [T('12A', 2, 0, 'Rowboat'), T('6A', 3, 0, 'Drill'), T('1A', 5, 0, 'Siren')], 'O jedna níž a energie jen o stupeň.'),
      q(T('10B', 3, 1, 'Hook Line'), [T('11B', 4, 0, 'Sprint'), T('10B', 3, 1, 'Choir'), T('5B', 3, 0, 'Stone')], 'Soused bez vokálu.', 7),
      q(T('3A', 5, 0, 'Reactor'), [T('3A', 4, 0, 'Turbine'), T('8A', 5, 0, 'Hammer'), T('2A', 2, 0, 'Blanket')], 'Stejný key je nejjistější.', 6),
      q(T('7B', 2, 0, 'Meadow'), [T('8B', 3, 0, 'Wind'), T('2B', 2, 0, 'Metal'), T('7B', 5, 0, 'Thunderstorm')], 'O jedna výš, energie o stupeň.', 6)
    ] },

    /* Picture of two waveforms, 32 bars. low/voc = [from, to] where the bass / vocal is, drop = bar of the drop,
       off = beat offset of B in beats, level = wave height (1 = normal, above 1 is clipped). */
    { id: 'wave', name: 'Najdi chybu na waveformě', items: [
      { a: { low: [1, 33] }, b: { low: [9, 33] }, opts: ['Dvě basy naráz', 'B je mimo doby', 'Vše je v pořádku', 'A je moc nahlas'], ok: 0, why: 'Modrá je nahoře i dole. Jeden LOW musí být dole.' },
      { a: { low: [1, 17] }, b: { low: [17, 33], off: 0.5 }, opts: ['B je mimo doby', 'Dvě basy naráz', 'Vše je v pořádku', 'Díra bez basy'], ok: 0, why: 'Čáry kicků se nepotkají. Popostrč B jogem.' },
      { a: { low: [1, 17] }, b: { low: [25, 33] }, opts: ['Díra bez basy', 'Dvě basy naráz', 'Dva vokály', 'Vše je v pořádku'], ok: 0, why: '8 taktů nehraje basa nikdo. Prohoď ji naráz.' },
      { a: { low: [1, 33], voc: [9, 25] }, b: { low: [33, 33], voc: [13, 29] }, opts: ['Dva vokály', 'Dvě basy naráz', 'B je mimo doby', 'Díra bez basy'], ok: 0, why: 'Vokály se překrývají. Pusť B o frázi později.' },
      { a: { low: [1, 17], drop: 17 }, b: { low: [21, 33], drop: 21 }, opts: ['Drop B nepřišel na začátek fráze', 'Dvě basy naráz', 'Dva vokály', 'Vše je v pořádku'], ok: 0, why: 'Fráze začínají na 1 a 17. Takt 21 je uprostřed.' },
      { a: { low: [1, 17] }, b: { low: [17, 33], level: 1.4 }, opts: ['B je moc nahlas', 'B je mimo doby', 'Díra bez basy', 'Vše je v pořádku'], ok: 0, why: 'Vlna B naráží do stropu. Uber TRIM.' },
      { a: { low: [1, 17] }, b: { low: [17, 33] }, opts: ['Vše je v pořádku', 'Dvě basy naráz', 'Díra bez basy', 'B je mimo doby'], ok: 0, why: 'Basa se předala na začátku fráze. Čistá práce.' },
      { a: { low: [1, 25], drop: 1 }, b: { low: [17, 33], drop: 17 }, opts: ['Dvě basy naráz', 'B je moc nahlas', 'Dva vokály', 'Vše je v pořádku'], ok: 0, why: 'Od taktu 17 do 25 hrají obě basy.' }
    ] },

    /* Press PLAY at the start of bar `target`. The counter shows the first `hear` bars, then it goes dark. With `music` the track keeps playing,
       otherwise it goes silent together with the counter. lv = 0 with music, 1 to 3 by the length of the silence (4, 8, 12 bars). */
    { id: 'dark', name: 'Počítej potmě', items: [
      { lv: 0, music: 1, track: 'A', from: 25, hear: 4, target: 33 },
      { lv: 0, music: 1, track: 'B', from: 21, hear: 4, target: 33 },
      { lv: 1, track: 'A', from: 25, hear: 4, target: 33 },
      { lv: 1, track: 'B', from: 21, hear: 8, target: 33 },
      { lv: 1, track: 'A', from: 57, hear: 4, target: 65 },
      { lv: 1, track: 'B', from: 85, hear: 8, target: 97 },
      { lv: 2, track: 'A', from: 113, hear: 8, target: 129 },
      { lv: 2, track: 'B', from: 1, hear: 8, target: 17 },
      { lv: 3, track: 'A', from: 81, hear: 4, target: 97 },
      { lv: 3, track: 'B', from: 17, hear: 4, target: 33 }
    ] },

    /* At bar `at` something changes on channel 1. Answer: touch the same control (and in the right direction). */
    { id: 'knob', name: 'Kdo to pohnul?', items: [
      { track: 'A', from: 33, at: 3, ctl: 'low1', to: -1, why: 'Zmizel kick a basa. To byl LOW.' },
      { track: 'B', from: 33, at: 3, ctl: 'mid1', to: -1, why: 'Zmizelo tělo snare a melodie. MID.' },
      { track: 'A', from: 97, at: 3, ctl: 'hi1', to: -1, why: 'Zmizely činely. HI.' },
      { track: 'B', from: 97, at: 3, ctl: 'cfx1', to: 0.9, why: 'Ubývaly basy. Filtr doprava.' },
      { track: 'A', from: 41, at: 3, ctl: 'cfx1', to: -0.9, why: 'Zavíraly se výšky. Filtr doleva.' },
      { track: 'B', from: 41, at: 3, ctl: 'fader1', to: 0.4, why: 'Ztišilo se všechno stejně. Fader.' },
      { track: 'B', from: 105, at: 3, ctl: 'fxon', to: 1, why: 'Zvuk se začal opakovat. Echo.' }
    ] },

    /* 1 bar = 16 steps (0 to 15). Kick = left pad A, snare = left pad B. */
    { id: 'rhythm', name: 'Dohraj rytmus', items: [
      { name: 'Jen kick', bpm: 100, kick: [0, 8], snare: [] },
      { name: 'Jen snare na 2 a 4', bpm: 100, kick: [], snare: [4, 12] },
      { name: 'Raz a dva', bpm: 100, kick: [0], snare: [4, 12] },
      { name: 'Základní DnB', bpm: 100, kick: [0, 10], snare: [4, 12] },
      { name: 'Dvojitý kick', bpm: 110, kick: [0, 2, 10], snare: [4, 12] },
      { name: 'Kick před snare', bpm: 110, kick: [0, 6, 10], snare: [4, 12] },
      { name: 'Rozsekaný snare', bpm: 120, kick: [0, 10], snare: [4, 12, 14] },
      { name: 'Základní, rychleji', bpm: 140, kick: [0, 10], snare: [4, 12] }
    ] },

    /* ok: true = true statement */
    { id: 'blitz', name: 'Blesk: pravda, nebo ne?', items: [
      { s: 'Dvě basy naráz zní čistě.', ok: false, why: 'Vzniká bahno. Jeden LOW dolů.' },
      { s: 'DnB fráze má často 16 taktů.', ok: true, why: 'Na svém tracku si to ale spočítej.' },
      { s: '8A a 9A spolu sedí.', ok: true, why: 'Jsou to sousedé.' },
      { s: 'CFX doprava nechá hlavně basy.', ok: false, why: 'Doprava zůstanou výšky.' },
      { s: 'BEAT SYNC se mačká na tracku, který přichází.', ok: true, why: 'Ten, co hraje, necháš být.' },
      { s: 'Snare bývá v DnB na 2. a 4. době.', ok: true, why: 'Kick na jedničku, snare na dvě a čtyři.' },
      { s: '87 BPM u DnB tracku je správně změřené.', ok: false, why: 'Je to polovina ze 174. Dej × 2.' },
      { s: 'SHIFT + pad hot cue smaže.', ok: true, why: 'Pozor na to.' },
      { s: 'TEMPO dolů track zpomalí.', ok: false, why: 'Dolů je rychleji.' },
      { s: 'Echo out spojí i tracky, co k sobě nejdou.', ok: true, why: 'Proto je to skvělá záchrana.' }
    ] },

    { id: 'situation', name: 'Co na to použít?', items: [
      c('Keys se hádají a musíš odejít teď.', ['Echo out', 'Dlouhý EQ blend', 'Double drop'], 'Krátký odchod schová i špatný key.'),
      c('Dva liquidy se sedícími keys a máš čas.', ['EQ blend', 'Echo out', 'Drop swap'], 'Dlouhý blend melodiím sluší.'),
      c('Chceš překvapit dropem z jiného tracku.', ['Drop swap', 'Filter out přes celý set', 'Loop na 4 doby'], 'Připravíš 16 taktů předem a prohodíš na dropu.'),
      c('A za chvíli skončí a B není nahraný.', ['4 BEAT loop v bicích', 'BEAT SYNC', 'Crossfader doleva'], 'Loop ti koupí čas.'),
      c('Dva jednoduché rollers se sedícími keys, lidi chtějí víc.', ['Double drop', 'Echo out', 'Zastavit a začít znovu'], 'Dva dropy, basa jen jedna.'),
      c('B hraje o takt vedle.', ['BEAT JUMP o 4 doby', 'Zvednout TRIM', 'Zapnout SAMPLER'], 'Skok posune track přesně.'),
      c('Chceš napětí na posledních 8 taktech A.', ['CFX pomalu doprava', 'HI na B úplně nahoru', 'Fader A hned dolů'], 'Basy mizí a napětí roste.'),
      c('Mícháš v intru a outru a chceš hlavní jistotu.', ['Bass swap', 'Scratch', 'Double drop'], 'Tohle je tvůj hlavní transition.')
    ] },

    { id: 'next', name: 'Co se stane teď?', items: [
      c('A hraje, ty zmáčkneš CUE.', ['Skočí na cue bod a zastaví', 'Uloží hot cue', 'Zrychlí'], 'Na tracku, co jde ven, ho nemačkej.'),
      c('Zapneš 4 BEAT loop a zmáčkneš CALL doleva.', ['Loop bude mít 2 doby', 'Loop bude mít 8 dob', 'Loop skončí'], 'Doleva půlí.'),
      c('Fader B je dole a zmáčkneš CUE kanálu 2.', ['B slyšíš jen ve sluchátkách', 'B začne hrát lidem', 'B se zastaví'], 'Tak si ho zkontroluješ předem.'),
      c('LOW 1 i LOW 2 necháš na středu a hrají oba dropy.', ['Basy se slijou a zahučí to', 'Bude to čistší', 'Zmizí výšky'], 'Jeden LOW patří dolů.'),
      c('Hot cue B je 16 taktů před dropem. Zmáčkneš ho, když A má 16 taktů do dropu.', ['Oba dropy přijdou naráz', 'Drop B přijde o 16 taktů dřív', 'B začne od intra'], 'Na tom stojí drop swap.'),
      c('Zmáčkneš SHIFT + CUE.', ['Track skočí na začátek', 'Smaže se cue bod', 'Zapne se loop'], 'Funguje na obou deckách.'),
      c('Echo je zapnuté a stáhneš fader A.', ['Ozvěna ještě chvíli dozní', 'Ticho hned', 'B se zpomalí'], 'Potom FX vypni.'),
      c('V BEAT JUMP zmáčkneš pad 6.', ['Skok o 4 doby dopředu', 'Skok o 4 doby zpátky', 'Loop na 6 dob'], 'Liché zpátky, sudé dopředu.')
    ] },

    /* The mixer picture shows `goal`. Controls that are not in goal are not checked. */
    { id: 'copy', name: 'Nastav to podle obrázku', items: [
      { name: 'B připravený', goal: { low2: -1, fader2: 0 }, start: { fader2: 1 }, why: 'Takhle začíná skoro každý transition.' },
      { name: 'Basa prohozená', goal: { low1: -1, low2: 0 }, start: { low2: -1 }, why: 'Hraje basa z B.' },
      { name: 'Začátek EQ blendu', goal: { low2: -1, hi2: -0.7, mid2: -0.7, fader2: 0 }, start: { fader2: 1 }, why: 'B přijde potichu a po kouskách.' },
      { name: 'Odchod filtrem', goal: { cfx1: 0.9, fader1: 1 }, start: {}, why: 'Z A zbydou jen výšky.' },
      { name: 'Před double dropem', goal: { trim1: -0.3, trim2: -0.3, low2: -1 }, start: {}, why: 'Dva dropy jsou nahlas, tak uber.' },
      { name: 'Dva vokály', goal: { mid1: -0.5 }, start: {}, why: 'Ubereš hlas odcházejícímu.' },
      { name: 'Jen B', goal: { fader1: 0, fader2: 1, low2: 0 }, start: { low2: -1, fader2: 0.5 }, why: 'Transition je hotový.' },
      { name: 'Uklizený pult', goal: { hi1: 0, mid1: 0, low1: 0, cfx1: 0 }, start: { hi1: -0.6, mid1: 0.5, low1: -1, cfx1: 0.8 }, why: 'Před dalším trackem vždycky vrať na střed.' }
    ] },

    /* layout: labels on pads 1 to 8. They disappear after `show` seconds. ask = labels to press, in this order. */
    { id: 'memory', name: 'Paměť padů', items: [
      { layout: ['Začátek', '16 před dropem', 'Drop', 'Outro'], ask: ['Drop'], show: 4 },
      { layout: ['Začátek', '16 před dropem', 'Drop', 'Outro'], ask: ['16 před dropem', 'Drop'], show: 4 },
      { layout: ['Intro', 'Vokál', 'Drop', 'Loop'], ask: ['Loop', 'Drop'], show: 4 },
      { layout: ['Kick', 'Snare', 'Vokál', 'Houkačka'], ask: ['Snare', 'Kick', 'Snare'], show: 4 },
      { layout: ['Začátek', '16 před dropem', 'Drop', 'Outro', 'Breakdown', '16 před druhým', 'Druhý drop', 'Loop'], ask: ['Druhý drop'], show: 6 },
      { layout: ['Začátek', '16 před dropem', 'Drop', 'Outro', 'Breakdown', '16 před druhým', 'Druhý drop', 'Loop'], ask: ['Breakdown', 'Loop'], show: 6 },
      { layout: ['Začátek', '16 před dropem', 'Drop', 'Outro', 'Breakdown', '16 před druhým', 'Druhý drop', 'Loop'], ask: ['16 před druhým', 'Druhý drop', 'Outro'], show: 8 },
      { layout: ['Loop', 'Outro', 'Drop', 'Začátek'], ask: ['Začátek', 'Drop', 'Outro', 'Loop'], show: 6 }
    ] }
  ];

  /* bank.draw('pick') returns the next exercise of that type, draw('dark', 1) only from that level; nothing repeats until all of them had a turn */
  const KIND = { pick: ['pick', 'Rychle: co pustíš dál?'], wave: ['wave', 'Co je tady špatně?'], dark: ['dark', ''], knob: ['knob', 'Kdo to pohnul?'], rhythm: ['rhythm', ''], blitz: ['blitz', 'Pravda, nebo ne?'], situation: ['choice', ''], next: ['choice', ''], copy: ['copy', ''], memory: ['mem', 'Zapamatuj si pady'] }, bags = {};
  const make = (id, it) => { const [k, q] = KIND[id], n = it.target - it.from; return { ...it, k, q: it.q || q || (k === 'dark' ? `Zmáčkni PLAY přesně za ${n} taktů` : k === 'copy' ? `Nastav to podle obrázku: ${it.name}` : it.name) }; };
  root.BANK = { types: Object.keys(KIND), get: (id, i) => make(id, root.EXERCISES.find(c => c.id === id).items[i]), draw(id, lv) {
    const all = root.EXERCISES.find(c => c.id === id).items; if (id === 'blitz') return make(id, { items: all.slice().sort(() => Math.random() - .5).slice(0, 6) }); const key = id + (lv ?? ''), b = bags[key] && bags[key].length ? bags[key] : bags[key] = all.map((_, i) => i).filter(i => lv == null || all[i].lv === lv); return make(id, all[b.splice(Math.floor(Math.random() * b.length), 1)[0]]); } };
})(typeof window !== 'undefined' ? window : globalThis);
