/* Continued: weeks 3 to 12. */
(function () {
  'use strict';
  const C = window.CONTENT, { LESSONS, RECIPES, MISSIONS } = C, { startAt, barOf } = C.fn, { bars, BEAT, BAR } = window.SimU;
  const big = (a, at, b, bt) => ({ type: 'big', a, at, b, bt }), deck = (hl, note, set) => ({ type: 'deck', hl, note, set }), cards = items => ({ type: 'cards', items }), faq = items => ({ type: 'faq', items }), checks = (id, items) => ({ type: 'checks', id, items }), mis = m => ({ type: 'mission', m }), plan = id => ({ type: 'plan', id });
  const SIM = 'Projdi misi v simulátoru';

  /* ---- plans ---- */
  RECIPES.push(
    { id: 'eq3', name: 'EQ blend', when: 'Jemnější verze bass swapu. Prohazuješ pásma postupně. Hodí se na liquid a melodické věci.', bars: 32, t0: 1,
      rows: [{ n: 'Fader B', c: 'b', p: [[1, 0], [9, 1], [33, 1]] }, { n: 'HI', c: 'b', p: [[1, 0], [9, 0], [9, 1], [33, 1]] }, { n: 'LOW', c: 'b', p: [[1, 0], [17, 0], [17, 1], [33, 1]] }, { n: 'MID', c: 'b', p: [[1, 0], [25, 0], [25, 1], [33, 1]] }],
      steps: [{ bar: 0, do: 'Na B stáhni LOW úplně, HI a MID zhruba na půlku.' }, { bar: 1, do: 'Pusť B a zvedej jeho fader.' }, { bar: 9, do: 'Prohoď HI: na A dolů, na B na střed.' }, { bar: 17, do: 'Prohoď LOW. Naráz.' }, { bar: 25, do: 'Prohoď MID.' }, { bar: 27, do: 'Teprve teď stahuj fader A.' }, { bar: 33, do: 'Hraje jen B, jeho EQ je celé na středu.' }] },
    { id: 'filtr', name: 'Filter out', when: 'A se ztenčí a zmizí, B naskočí plnou silou.', bars: 16, t0: 1, go: 'A začíná posledních 8 taktů fráze',
      rows: [{ n: 'CFX A', c: 'a', p: [[1, 0], [9, 1], [11, 1], [11, 0], [17, 0]] }, { n: 'Fader A', c: 'a', p: [[1, 1], [9, 1], [9, 0], [17, 0]] }, { n: 'B hraje', c: 'b', p: [[1, 0], [9, 0], [9, 1], [17, 1]] }],
      steps: [{ bar: 0, do: 'B stojí na hot cue C (drop) nebo A (začátek), fader B už nahoře.' }, { bar: 1, do: 'CFX na A toč pomalu doprava, máš na to 8 taktů.' }, { bar: 9, do: 'Pusť B a hned fader A dolů.' }, { bar: 11, do: 'CFX na A vrať na střed.' }] },
    { id: 'double', name: 'Double drop', when: 'Dva dropy naráz. Keys musí sedět a basa hraje jen jedna.', bars: 44, t0: 1,
      rows: [{ n: 'Fader A', c: 'a', p: [[1, 1], [41, 1], [41, 0], [45, 0]] }, { n: 'Fader B', c: 'b', p: [[1, 0], [13, 1], [45, 1]] }, { n: 'LOW A', c: 'a', p: [[1, 1], [33, 1], [33, 0], [45, 0]] }, { n: 'LOW B', c: 'b', p: [[1, 0], [33, 0], [33, 1], [45, 1]] }],
      steps: [{ bar: 0, do: 'LOW B úplně doleva. Oběma uber trochu TRIM.' }, { bar: 1, do: '16 taktů před dropem A: hot cue B na decku B.' }, { bar: 2, do: 'Zvedej fader B, do taktu 13 ať je nahoře.' }, { bar: 17, do: 'DOUBLE DROP. Hrají oba, basa jen z A.' }, { bar: 33, do: 'Prohoď basy: LOW A doleva, LOW B na střed.' }, { bar: 41, do: 'Fader A dolů, ještě než B skončí drop.' }] });

  /* ---- missions ---- */
  const swapped = s => s.get('low1') < -.7 && s.get('low2') > -.25, back = s => s.get('low2') < -.7 && s.get('low1') > -.25;
  Object.assign(MISSIONS, {
    looprescue: { anchor: 161, setup(s) { s.decks[0].p0 = s.at(0, 151); s.val('low2', -1); s.val('fader2', 0); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track. Za chvíli úplně skončí.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni vlevo 4 BEAT/EXIT.', sub: 'Loop chytí 4 doby bicích a track nedojede.', hl: ['L.beat4'], count: s => 157 - s.bar(0), ok: s => !!s.decks[0].loop, tick: s => s.bar(0) > 160.6 ? { fail: 'Track dohrál a je ticho. Loop zapni dřív.' } : null },
      { t: 'Teď máš času, kolik chceš.', sub: 'Poslechni si, jak se 4 doby opakují.', hold: 5 },
      { t: 'Pusť B, až loop začne znovu: pravý pad A.', sub: 'Zmáčkni ho, když odpočet přejde z 1 na 4.', hl: ['R.pad1'], count: s => { const l = s.decks[0].loop; return l ? (l.b - s.decks[0].pos()) / BAR : 1; }, event(s, e) { if (e.d !== 1 || e.k !== 'hot') return; const l = s.decks[0].loop; if (e.n !== 0) return { fail: 'Chceš pad A.' }; if (!l) return { ok: 'Dobrý.' }; const b = Math.round((s.decks[0].pos() - l.a) / BEAT) % 4; return b === 0 ? { ok: 'Přesně na začátek loopu!' } : { fail: `Trefil ses na ${b + 1}. dobu, chceš první.` }; } },
      { t: 'Fader 2 nahoru.', hl: ['fader2'], ok: s => s.get('fader2') > .9 },
      { t: 'Prohoď basy (klávesa X).', hl: ['low1', 'low2'], ok: swapped },
      { t: 'Fader 1 dolů. Loop zmizí sám.', hl: ['fader1'], ok: s => s.get('fader1') < .06, say: 'Loop ti koupil čas. Už tě konec tracku nepřekvapí.' }] },

    eqtour: { anchor: 33, setup(s) { s.decks[0].p0 = s.at(0, 33); s.val('fader2', 0); }, steps: [
      { t: 'Pusť levý track. Hraje drop.', hl: ['L.play'], ok: s => s.decks[0].playing },
      { t: 'LOW 1 úplně doleva a poslouchej.', sub: 'Zmizí kick a basa. Zbyde plechový zvuk.', hl: ['low1'], ok: s => s.get('low1') < -.85, hold: 4 },
      { t: 'LOW zpátky na střed, MID 1 doleva.', sub: 'Zmizí tělo snare a melodie.', hl: ['low1', 'mid1'], ok: s => s.get('low1') > -.2 && s.get('mid1') < -.85, hold: 4 },
      { t: 'MID zpátky, HI 1 doleva.', sub: 'Zmizí činely. Zvuk je najednou tlumený.', hl: ['mid1', 'hi1'], ok: s => s.get('mid1') > -.2 && s.get('hi1') < -.85, hold: 4 },
      { t: 'HI zpátky na střed.', sub: 'Dvojklik na knoflík ho vrátí přesně.', hl: ['hi1'], ok: s => s.get('hi1') > -.2, say: 'Teď víš, co který knoflík bere.' }] },

    filtr: { anchor: 129, setup(s) { s.decks[0].p0 = s.at(0, 119); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track. Drop končí za 10 taktů.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Pomalu toč CFX 1 doprava.', sub: 'Basy mizí a roste napětí. Táhni knoflík myší nahoru.', hl: ['cfx1'], count: s => 129 - s.bar(0), ok: s => s.get('cfx1') > .55 },
      { t: 'Na nule zmáčkni pravý pad C.', sub: 'B začne rovnou dropem.', hl: ['R.pad3'], ...startAt(129, 33, 2) },
      { t: 'Hned fader 1 dolů!', hl: ['fader1'], ok: s => s.get('fader1') < .1 },
      { t: 'Ukliď po sobě: CFX 1 na střed.', sub: 'Dvojklik. Zapomenutý filtr je klasická chyba.', hl: ['cfx1'], ok: s => Math.abs(s.get('cfx1')) < .07, say: 'Čistý filter out.' }] },

    double: { anchor: 97, setup(s) { s.decks[0].p0 = s.at(0, 75); s.val('low2', -1); s.val('fader2', 0); s.decks[1].sync = true; }, steps: [
      { t: 'Uber TRIM 1 i TRIM 2 kousek doleva.', sub: 'Dva dropy najednou jsou nahlas. Tohle hlídá, aby zvuk nelezl do červené.', hl: ['trim1', 'trim2'], ok: s => s.get('trim1') < -.08 && s.get('trim2') < -.08 },
      { t: 'Pusť levý track.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad B.', sub: '16 taktů do dropu na obou stranách.', hl: ['R.pad2'], ...startAt(81, 17, 1) },
      { t: 'Fader 2 nahoru, LOW 2 nech dole.', hl: ['fader2'], count: s => 97 - s.bar(0), ok: s => s.get('fader2') > .9 },
      { t: 'Ruce pryč. Oba dropy přijdou naráz.', hl: [], count: s => 97 - s.bar(0), ok: s => s.bar(0) > 97.3 },
      { t: 'Na nule prohoď basy (klávesa X).', sub: 'Do té doby si to užij.', hl: ['low1', 'low2'], count: s => 113 - s.bar(0), ok: swapped, late: 113 },
      { t: 'Na nule fader 1 dolů.', sub: 'Drop z B má ještě 8 taktů, dohraje sám.', hl: ['fader1'], count: s => 121 - s.bar(0), ok: s => s.get('fader1') < .1, late: 121, say: 'Double drop. A basa celou dobu jen jedna.' }] },

    basy: { anchor: 97, setup(s) { s.decks[0].p0 = s.at(0, 93); s.val('low2', -1); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zmáčkni pravý pad C.', sub: 'Oba dropy naráz, basa zatím z A.', hl: ['R.pad3'], ...startAt(97, 33, 2) },
      { t: 'Na nule předej basu do B (X).', hl: ['low1', 'low2'], count: s => 105 - s.bar(0), ok: swapped, late: 105 },
      { t: 'Na nule ji vrať do A (X).', hl: ['low1', 'low2'], count: s => 113 - s.bar(0), ok: back, late: 113 },
      { t: 'A naposledy do B (X).', hl: ['low1', 'low2'], count: s => 121 - s.bar(0), ok: swapped, late: 121 },
      { t: 'Fader 1 dolů, zůstává B.', hl: ['fader1'], count: s => 129 - s.bar(0), ok: s => s.get('fader1') < .1, say: 'Tracky si povídaly. Tomuhle se říká otázka a odpověď.' }] },

    echo: { anchor: 129, setup(s) { s.decks[0].p0 = s.at(0, 122); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track.', sub: 'V BEAT FX je připravené ECHO na kanál 1.', hl: ['L.play'], check: 1, ok: s => s.decks[0].playing },
      { t: 'Na nule zapni BEAT FX.', sub: 'Velké tlačítko ON/OFF vpravo dole v mixážáku.', hl: ['fxon'], count: s => 128 - s.bar(0), ok: s => s.fx.on, tick: s => s.bar(0) > 129 ? { fail: 'Echo nestihlo naskočit. Patří na poslední takt.' } : null },
      { t: 'Na nule zmáčkni pravý pad C.', hl: ['R.pad3'], ...startAt(129, 33, 2) },
      { t: 'Hned fader 1 dolů!', sub: 'Echo dozní samo.', hl: ['fader1'], ok: s => s.get('fader1') < .1 },
      { t: 'Vypni BEAT FX.', hl: ['fxon'], ok: s => !s.fx.on, say: 'Echo out jako z praxe.' }] },

    beatjump: { anchor: 33, setup(s) { s.decks[0].p0 = s.at(0, 33); s.val('fader2', .9); s.val('low2', -1); s.decks[1].sync = true; }, steps: [
      { t: 'Pusť levý track.', hl: ['L.play'], ok: s => s.decks[0].playing },
      { t: 'B už běží, ale přesně o 4 doby pozadu. Zapni vpravo BEAT JUMP.', sub: 'Přesně tohle se stane, když pustíš track o takt pozdě.', hl: ['R.mode3'], enter: s => { s.decks[1].start(s.decks[0].pos() - 4 * BEAT); }, ok: s => s.decks[1].mode === 3 },
      { t: 'Skoč o 4 doby dopředu: pad 6.', sub: 'Liché pady skáčou zpátky, sudé dopředu.', hl: ['R.pad6'], ok: s => Math.round((s.decks[0].pos() - s.decks[1].pos()) / BEAT) === 0 },
      { t: 'Vrať pady na HOT CUE.', sub: 'Na tohle se zapomíná.', hl: ['R.mode1'], ok: s => s.decks[1].mode === 1, say: 'Chyba o takt zmizela a nikdo nic nepoznal.' }] },

    byear: { anchor: 33, setup(s) { s.host.classList.add('blind'); s.decks[1].native = 172; s.decks[1].cues = { 0: s.at(1, 33) }; s.decks[0].p0 = s.at(0, 33); s.val('fader2', .9); s.val('low2', -1); }, steps: [
      { t: 'Waveformy jsou rozmazané schválně. Pusť oba tracky.', sub: 'Levý přes PLAY, pravý padem A.', hl: ['L.play', 'R.pad1'], ok: s => s.decks[0].playing && s.decks[1].playing },
      { t: 'Dotáhni TEMPO vpravo na 174 BPM.', hl: ['R.tempo'], ok: s => Math.abs(s.decks[1].bpm() - 174) < .1, hold: .6 },
      { t: 'Srovnej jogem tak, aby snare zněla jako jedna.', sub: 'Strč na jednu stranu. Je to horší? Tak na druhou. Až to sedí 3 vteřiny, máš hotovo.', hl: ['R.jog'], enter: s => { if (Math.abs(s.off()) < 40) { const d = s.decks[1]; d.start(d.pos() + .08); } }, ok: s => Math.abs(s.off()) < 16, hold: 3, say: 'Ušima. Bez obrázku. Tohle umí málokdo po dvou měsících.' }] }
  });

  /* When the player's own song fits a mission: [bars before the anchor, bars after it, minimum bars before the drop of B] */
  const FIT = { sync: [0, 32, 1], manual: [0, 32, 1], byear: [0, 32, 1], eqtour: [0, 24, 0], beatjump: [0, 32, 0], blend: [8, 31, 24], dropswap: [22, 16, 16], filtr: [10, 8, 8], double: [22, 28, 16], basy: [4, 32, 8], echo: [7, 8, 8] };
  for (const id in MISSIONS) MISSIONS[id].fit = (m, i) => { if (id === 'cues') return i || (m.drop >= 24 && m.outro > m.drop + 16); const f = FIT[id]; if (!f) return false; if (i) return m.drop - (m.intro || 0) >= f[2] && m.total - m.drop >= 32; const a = { 33: m.drop, 97: m.drop2, 129: m.out ?? m.outro }[MISSIONS[id].anchor]; return a - f[0] >= 0 && a + f[1] <= m.total; };
  /* ---- lessons ---- */
  const add = (phase, list) => list.forEach(l => LESSONS.push({ ...l, phase }));
  add(1, [
    { id: 'smycky', name: 'Loops', goal: 'Konec tracku tě už nezaskočí.', steps: [
      { h: 'Loop kupuje čas', p: '4 BEAT/EXIT zacyklí 4 doby. Šipky vedle ho zkrátí nebo prodlouží.', why: 'Nejlíp fungují loopy tam, kde hrají jen bicí. Loop s vokálem nebo melodií začne brzo otravovat. Před zapnutím měj Q (Quantize), jinak loop škobrtá.', v: deck(['L.beat4', 'L.callL', 'L.callR'], 'Druhý stisk 4 BEAT/EXIT loop pustí.') },
      { h: 'Zachraň konec tracku', p: 'A dohrává a ty ještě nejsi připravený.', task: SIM, v: mis('looprescue') },
      { h: 'Loop roll před dropem', p: 'Loop zkracuj: 4 doby, 2, 1, půl. Na drop ho pusť.', why: 'Každý krok drž 2 takty, poslední jen 1. Dělej to na snare nebo na konci build-upu. Jednou za set stačí.', v: deck(['L.callL', 'L.beat4'], 'CALL ◄ zkracuje na půlku. 4 BEAT/EXIT ho ukončí.') },
      { h: 'Ulož si loop na pad', p: 'Zapni loop a zmáčkni prázdný pad. Příště na ni skočíš jedním stiskem.', why: 'Hodí se na bicí v intru nebo outru: máš záchranu vždycky po ruce. Dej ho třeba na pad H, ať je všude na stejném místě.', v: deck(['L.beat4', 'L.pad8']) }] },

    { id: 'eq', name: 'EQ do hloubky', goal: 'Uslyšíš, co v mixu přebývá.', steps: [
      { h: 'Co který knoflík bere', p: 'Jeden po druhém. Poslouchej, co zmizí.', task: SIM, v: mis('eqtour') },
      { h: 'Co chybí?', p: 'Pustím drop s jedním staženým knoflíkem. Poznej který.', task: 'Uhodni čtyřikrát správně', why: 'Na sluchátkách nebo bednách s basy to půjde líp než z notebooku.', v: { type: 'widget', name: 'eqquiz' } },
      { h: 'Ubírej, nepřidávej', p: 'Když se něco tluče, stáhni to na jednom tracku. Nezvedej druhý.', why: 'Přidávání nad střed zvyšuje hlasitost a rychle se dostaneš do červené. Dva tracky s plnými středy zní zmateně, i když basy hraje jen jeden.', v: cards([['Dvě basy', 'LOW jednoho úplně doleva.'], ['Dva vokály', 'MID odcházejícího zhruba na půlku. Nebo pusť B o frázi později.'], ['Ostré činely', 'HI jednoho tracku mírně dolů.'], ['Pořád divné', 'Vrať vše na střed a zkrať transition.']]) },
      { h: 'EQ blend', p: 'Neprohazuješ všechno naráz. Nejdřív výšky, pak basy, nakonec středy.', v: plan('eq3') }] },

    { id: 'filtr', name: 'Filtr', goal: 'Další odchod, který vždycky funguje.', steps: [
      { h: 'Jeden knoflík, dva směry', p: 'CFX doleva nechá jen basy. Doprava jen výšky.', why: 'Funguje jen s vypnutým SMART CFX. Při zapnutém dělá knoflík kombinovaný efekt a chová se jinak.', v: deck(['cfx1', 'cfx2']) },
      { h: 'Odejdi filtrem', p: 'A ztenčíš, B naskočí dropem.', task: SIM, v: mis('filtr') },
      { h: 'Kdy filtr použít', p: 'Málo, ale na konci fráze.', v: big('Jo', 'Posledních 8 taktů A, nebo jemný příchod B', 'Ne', 'V každém transitionu, nebo na obou trackách zároveň') }] },

    { id: 'sluchatka', name: 'Sluchátka a hlasitost', goal: 'Uslyšíš chybu dřív než ostatní.', steps: [
      { h: 'Slyš track dřív než oni', p: 'CUE na kanálu 2, jeho fader dole. B je teď jen ve sluchátkách.', why: 'Knoflíkem MIX si namícháš poměr: doleva jen B, na střed B i to, co hraje ven. Spousta DJů má jedno ucho ve sluchátku a druhé volné.', v: deck(['ch2', 'hpmix', 'hplevel', 'fader2'], null, { fader1: 1 }) },
      { h: 'Srovnej hlasitost předem', p: 'Fader nahoře, TRIM nastav tak, aby drop svítil do oranžové. Nikdy do červené.', why: 'Tracky jsou různě nahlas. Když to srovnáš TRIMem ve sluchátkách, faderem pak už jen mícháš. Kontroluj na dropu, ne v intru.', v: deck(['trim1', 'trim2'], 'Zelená je v pohodě, oranžová na dropu taky. Červená = uber.') },
      { h: 'Než zvedneš fader', p: 'Pět vteřin kontroly.', v: checks('fader', ['Slyším B ve sluchátkách a sedí na A', 'LOW B je dole', 'B je podobně nahlas jako A', 'Vím, za kolik taktů začne fráze']) },
      { h: 'Šetři uši', p: 'Když po hraní píská v uších, bylo to moc nahlas.', why: 'Sluchátka nezvedej kvůli bednám, radši uber bedny. Na akce a do zkušebny se vyplatí špunty pro hudebníky, které neberou jen výšky.', v: big('Doma', 'Bedny tak nahlas, aby šlo normálně mluvit', 'Pauza', 'Po hodině aspoň 10 minut ticha') }] },

    { id: 'knihovna', name: 'Pořádek v hudbě', goal: 'Další track najdeš za deset vteřin.', steps: [
      { h: 'Radši 40 tracků, které znáš', p: 'Než 1000, které neznáš.', why: 'U tracku, který znáš, nemusíš počítat, kdy přijde drop. Každý týden přidej pár nových a pár vyhoď.', v: cards([['Rozjezd', 'Klidnější, dlouhá intra'], ['Hlavní', 'Jisté tracky, které vždycky fungují'], ['Vrchol', 'Nejsilnější dropy, šetři je'], ['Zkouším', 'Nové, ještě bez hot cues']]) },
      { h: 'Nový track za tři minuty', p: 'Vždycky stejně, ve stejném pořadí.', v: checks('novy', ['Poslechnout celý', 'Zkontrolovat BPM a beatgrid metronomem', 'Hot cues A, B, C, D', 'Do komentáře délku outra a „vokál“, pokud tam je', 'Zařadit do playlistu']) },
      { h: 'My Tag: vlastní tagy', p: 'Tagy přidáš v panelu My Tag vpravo od seznamu. Pak podle nich filtruješ.', why: 'Filtr je vlevo od vyhledávání. Umí i BPM a key podle tracku, který právě hraje. Stačí pár tagů, jinak je přestaneš používat.', v: cards([['Energie', '1 až 5'], ['Styl', 'liquid, roller, jump up, neuro'], ['Vokál', 'ano, ne'], ['Outro', '16, 32, 64 taktů']]) },
      { h: 'Kde hledat další track', p: 'Když nevíš, co dál.', v: faq([['RELATED TRACKS', 'Rekordbox nabídne tracky podobné tomu, co hraje. Podmínky si nastavíš, třeba BPM a key.'], ['HISTORY', 'Seznam toho, co jsi hrál. Povedený set z něj uložíš jako playlist.'], ['Matching', 'Když ti dva tracky sednou, ulož si je jako dvojici. Příště ji rekordbox připomene.'], ['Tracklisty', 'Podívej se, co po sobě hrají DJové, které posloucháš. Dvojice, která sedí jim, sedne i tobě.']]) }] }
  ]);

  add(2, [
    { id: 'doubledrop', name: 'Double drop', goal: 'Dva dropy naráz, a zní to čistě.', steps: [
      { h: 'Když se potkají dva dropy', p: 'Příprava je stejná jako u drop swapu. Jen A nestáhneš.', why: 'Funguje, když jeden track dělá jednoduchý rytmus a druhý má výrazný zvuk. Dva složité dropy se přetlačují.', v: plan('double') },
      { h: 'Udělej ho', p: 'Pozor na basy.', task: 'Dokonči double drop', v: mis('double') },
      { h: 'Jak najít dvojici', p: 'Zkoušej doma, na akci hraj ověřené.', v: checks('dvojice', ['Keys jsou stejné nebo sousední', 'Vokál má nejvýš jeden', 'Jeden drop je jednoduchý, druhý výrazný', 'Oba dropy jsou stejně dlouhé, nebo vím, kdy který končí', 'Dvojici mám uloženou v playlistu']) }] },

    { id: 'basyhra', name: 'Hra s basami', goal: 'Dva dropy si budou odpovídat.', steps: [
      { h: 'Otázka a odpověď', p: 'Hrají oba dropy a ty každých 8 taktů předáš basu druhému.', why: 'Většina dropů se mění po 8 nebo 16 taktech, takže předání zní, jako by to tak někdo složil. Kratší úseky než 4 takty zní většinou chaoticky.', v: big('Drž', '8 taktů basa z A, 8 taktů z B', 'Hlídej', 'Nikdy ani chvíli dvě basy. Radši na zlomek žádnou.') },
      { h: 'Předávej basu', p: 'Tři bass swapy za sebou.', task: SIM, v: mis('basy') }] },

    { id: 'efekty', name: 'Efekty', goal: 'Jeden efekt ve správnou chvíli.', steps: [
      { h: 'Pět kroků shora dolů', p: 'Kanál, efekt, délka, síla, zapnout.', why: 'LEVEL/DEPTH začni na půlce. SHIFT + ON/OFF efekt vypne přes Release FX, takže odejde s efektem místo useknutí.', v: deck(['fxch', 'fxsel', 'beatL', 'beatR', 'depth', 'fxon']) },
      { h: 'Čtyři, které stačí', p: 'Zbytek zkoušej doma pro zábavu.', v: cards([['Echo', 'Odchod tracku. 1 beat, zapnout na poslední takt.'], ['Reverb', 'Rozmaže zvuk do prostoru. Na konec breakdownu nebo vokál.'], ['Roll', 'Opakuje kousek zvuku. Na poslední takt před dropem.'], ['Filter', 'Plynulé ztenčení. Podobné jako CFX, ale v rytmu.']]) },
      { h: 'Echo out', p: 'Nejužitečnější efekt v praxi.', task: SIM, v: mis('echo') },
      { h: 'Pady na efekty', p: 'PAD FX1: efekt hraje, dokud pad držíš. Pustíš a je pryč.', why: 'Pro začátek lepší než BEAT FX, protože ho nejde zapomenout zapnutý. Který pad dělá co, uvidíš v rekordboxu pod deckem. Potom se vrať na HOT CUE.', v: deck(['L.mode2', 'L.pad1', 'L.pad2', 'L.pad3', 'L.pad4']) },
      { h: 'Pravidlo jednoho efektu', p: 'Efekt má být slyšet proto, že před ním nebyl žádný.', v: big('Dobře', 'Poslední takt fráze, pak pryč', 'Špatně', 'Přes celý drop, nebo tři najednou') }] },

    { id: 'cuetriky', name: 'Pady pro pokročilé', goal: 'Opravíš chybu dřív, než ji někdo uslyší.', steps: [
      { h: 'Osm cues místo čtyř', p: 'A až D už máš. Přidej druhou řadu.', why: 'Spodní řada je zase jen doporučení. Důležité je mít ji v každém tracku stejně.', v: cards([['E: breakdown', 'Kam skočit, když chceš zklidnit'], ['F: 16 před druhým dropem', 'Vstup rovnou do druhé půlky'], ['G: druhý drop', 'Bývá jiný než první'], ['H: záchranný loop', '4 doby čistých bicích']]) },
      { h: 'Oprav se skokem', p: 'BEAT JUMP posune track o přesný počet dob a rytmus neztratí.', task: SIM, v: mis('beatjump') },
      { h: 'Zkrať track', p: 'Z konce prvního dropu skoč padem F rovnou před druhý drop. Vynecháš celý breakdown.', why: 'Skákej vždycky na první dobu fráze a se zapnutým Q. Když se bojíš, že to bude slyšet, dej na poslední takt echo.', v: deck(['L.pad6'], 'Pad F = 16 taktů před druhým dropem.') },
      { h: 'Hraj na pady', p: 'Dej cues na kick, snare a vokál a vyťukej vlastní rytmus.', why: 'Říká se tomu cue drumming. Začni v intru, kde hraje jen pár zvuků, a drž se jednoduchého: kick na 1, snare na 2 a 4. Zkus to ve Freestyle.', v: { type: 'link', to: 'freestyle', label: 'Otevřít Freestyle' } }] },

    { id: 'usi', name: 'Mixování ušima', goal: 'Poznáš, který track utíká.', steps: [
      { h: 'Kdo je napřed?', p: 'Dej si sluchátka. Klikni na A a pak na B, ať víš, jak který zní.', task: 'Uhodni čtyřikrát správně', v: { type: 'widget', name: 'drift' } },
      { h: 'Srovnej to naslepo', p: 'Waveformy nevidíš.', task: SIM, v: mis('byear') },
      { h: 'Pět minut denně', p: 'Stačí na začátku každého tréninku.', v: checks('nas', ['SYNC vypnutý na obou deckách', 'Srovnám tempo podle čísla', 'Srovnám doby jogem, oči mimo obrazovku', 'Udržím to 32 taktů', 'Zkusil jsem to s pěti různými dvojicemi']) }] },

    { id: 'zachrana', name: 'Když se to rozsype', goal: 'Každou chybu ustojíš.', steps: [
      { h: 'Klid. Hraj jeden track.', p: 'Rozjelo se to? Fader jednoho tracku dolů a jedeš dál.', why: 'Lidi si pamatují ticho a paniku, ne jeden nepovedený transition. Nech ten track, který hrál první, má navázáno.', v: big('Nejdřív', 'Fader B dolů, A hraje dál', 'Potom', 'V klidu znovu srovnat ve sluchátkách') },
      { h: 'První pomoc', p: 'Klikni na situaci.', v: faq([['A za chvíli skončí', '4 BEAT/EXIT v bicích. Máš čas.'], ['Pustil jsem B o takt vedle', 'BEAT JUMP: pad 5 zpátky, pad 6 dopředu o 4 doby.'], ['Koktá to', 'Fader B dolů. SYNC vypnout a zapnout, zkontrolovat, že obě BPM jsou stejná.'], ['Keys se hádají', 'Stáhni MID na B a zkrať transition. Nebo echo out.'], ['Omylem jsem zastavil track, co hrál', 'Pusť druhý, hned od dropu. Vypadá to jako záměr.'], ['Je ticho', 'Fadery nahoru, crossfader na střed, pak PLAY. V tomhle pořadí.']]) },
      { h: 'Trénuj i průšvihy', p: 'Jednou týdně si schválně udělej potíž.', v: checks('prusvih', ['Pustit B o takt pozdě a opravit skokem', 'Nechat A skoro dohrát a zachránit loopem', 'Vybrat další track do 30 vteřin', 'Smíchat dva tracky, které k sobě nejdou, přes echo out']) }] }
  ]);

  add(3, [
    { id: 'styly', name: 'Styly DnB', goal: 'Víš, který transition sedne na který styl.', steps: [
      { h: 'Každý styl chce jiné ruce', p: 'Hranice nejsou ostré, ber to jako první tip.', v: cards([['Liquid', 'Melodie a vokály. Dlouhý EQ blend, hlídej key.'], ['Rollers', 'Jednoduchý rytmus, co běží. Ideální na double drop a hru s basami.'], ['Jump up', 'Výrazné basy, krátké fráze. Phrase cuts a drop swapy.'], ['Neurofunk', 'Hutný a složitý zvuk. Kratší transitiony, basy jen jedny.'], ['Jungle', 'Rozsekané breaky. Míchej na bicí, dva breaky naráz snadno zní jako chaos.'], ['Dancefloor', 'Velké melodie a jasná stavba. Nejlepší na učení frází.']]) },
      { h: 'Jak změnit styl v setu', p: 'Skokem v breakdownu, ne uprostřed dropu.', why: 'Najdi track, který má kousek z obou, a dej ho mezi ně. Nebo použij echo out a začni nový styl od intra.', v: big('Plynule', 'liquid → roller → jump up', 'Natvrdo', 'Echo out a nový styl od začátku') }] },

    { id: 'energie', name: 'Stavba setu', goal: 'Set, který někam vede.', steps: [
      { h: 'Energie není hlasitost', p: 'Set má začátek, vrchol a oddech. Ne vrchol pořád.', why: 'Když jede všechno na maximum, po čtvrthodině to nikoho nebaví. Vrchol vynikne jen tehdy, když před ním bylo míň.', v: { type: 'curve' } },
      { h: 'Poskládej set', p: 'Vyber šest tracků za sebou. U každého hned uvidíš, jestli naváže.', task: 'Slož šest tracků, ať aspoň čtyři transitiony sedí', v: { type: 'widget', name: 'setb' } },
      { h: 'Připrav si víc, než zahraješ', p: 'Na půl hodiny zhruba 15 tracků a dalších 10 v záloze.', why: 'Je to náš odhad: v DnB jeden track zní často kolem dvou minut. Neplánuj každý transition natvrdo, měj připravené jen dvojice, které spolu fungují.', v: checks('set', ['Začátek: klidný track s dlouhým intrem', 'Tři jisté dvojice', 'Jeden double drop, který umím', 'Dva tracky na zklidnění', 'Poslední track, na který se těším']) }] },

    { id: 'nahravka', name: 'Nahrávka a rozbor', goal: 'Víš, co přesně zlepšit.', steps: [
      { h: 'Nahraj 30 minut bez zastavení', p: 'Chyby nech být a jeď dál. O to tady jde.', why: 'Tracky ze Spotify v rekordboxu nahrávat nejde, použij vlastní soubory.', v: { type: 'shot', img: 'recording', w: 620, h: 140, spots: [[258, 19, 20, 18, '1', 'Panel nahrávání']] } },
      { h: 'Poslouchej až druhý den', p: 'Se seznamem v ruce, ne od pultu.', v: checks('rozbor', ['Transitiony začínají na frázi', 'Nikdy nehrají dvě basy', 'Hlasitost neskáče', 'Žádný transition se netáhne', 'Set se někam vyvíjí', 'Zapsal jsem si jednu věc na příští týden']) },
      { h: 'Jedna věc na týden', p: 'Vyber nejčastější chybu a trénuj jen ji.', v: faq([['Chodím mimo frázi', 'Lekce Čtení tracku a 10× phrase cut.'], ['Basy se perou', 'Mise Bass swap, dokud to nejde bez přemýšlení.'], ['Nevím, co pustit', 'Pořádek v hudbě. Méně tracků, víc tagů.'], ['Zní to nudně', 'Drop swap, hra s basami, větší rozdíly v energii.'], ['Hlasitost skáče', 'TRIM nastavuj ve sluchátkách na dropu.']]) }] },

    { id: 'bezpadu', name: 'Bez padů', goal: 'Pustíš track přesně, i když se na malé tlačítko nedá trefit.', steps: [
      { h: 'Když se kolem tebe tancuje', p: 'V klubu bývají hot cues na malých tlačítkách. V pohybu se snadno klepneš vedle.', why: 'Na klubových přehrávačích CDJ nejsou velké pady jako na FLX4, jen řádka malých tlačítek. Tip je od Jimmyho: lidi tancují i kolem něj a on s nimi, takže se na ně nespoléhá. Je to jeden způsob, ne pravidlo. Hot cues fungují i v klubu a na začátku se s nimi učí líp.', v: big('Doma', 'Velké pady, klid a světlo', 'V klubu', 'Malá tlačítka, tma a lidi kolem') },
      { h: 'CUE, PLAY a jog', p: 'Jog najde místo, CUE si ho zapamatuje, PLAY ho pustí.', why: 'CUE podržené na uloženém místě track přehrává, po puštění se vrátí a čeká. Když při držení zmáčkneš PLAY, hraje dál. Pozor: na tracku, co jde ven, CUE zastaví hudbu.', v: deck(['R.jog', 'R.cue', 'R.play'], 'CUE i PLAY jsou velké, na CDJ vlevo dole. Najdeš je i poslepu.') },
      { h: 'Drop swap bez padů', p: 'Místo padu B si 16 taktů před dropem uložíš CUE.', task: SIM, why: 'CUE bod je na každém decku jen jeden. Připrav ho vždycky předtím, než ho budeš potřebovat.', v: mis('nopads') },
      { h: 'Připrav si memory cues', p: 'Záložky z rekordboxu. Track na nich zastaví a čeká na tebe.', why: 'V rekordboxu si je ulož doma a na flashce se přenesou. Na FLX4 je uložíš přes SHIFT + CUE/LOOP CALL ►, šipkami mezi nimi skáčeš. Nemusíš pak v klubu hledat místo jogem.', v: cards([['Hot cue', 'Skočí a hned hraje'], ['Memory cue', 'Skočí a čeká na PLAY'], ['Kam je dát', 'Začátek a 16 taktů před drop'], ['Hot cues nemaž', 'Hodí se doma i jako záloha']]) }] },

    { id: 'klub', name: 'Cizí pult a klub', goal: 'Neztratíš se na cizím vybavení.', steps: [
      { h: 'Klub jede z flashky', p: 'Místo notebooku tam bývají přehrávače CDJ. Hudbu na ně připravíš v režimu EXPORT.', why: 'FLX4 flashky nečte, ten potřebuje počítač. Flashku naformátuj na FAT32, tu přečtou i starší CDJ. Formátování ji smaže. Exportuj z aktuálního rekordboxu, protože nejnovější přehrávače používají nový formát knihovny OneLibrary.', v: { type: 'path', items: ['EXPORT', 'Vložit flashku', 'Pravý klik na playlist', 'Export na zařízení'] } },
      { h: 'Co bude jinak', p: 'Princip stejný, tlačítka jinde.', v: cards([['Hot cues', 'Přenesou se, ale tlačítka jsou malá. Starší přehrávače jich mají míň nebo je musíš nejdřív vyvolat.'], ['Jog', 'Na CDJ je mechanický. Postrkuj krátce a rázně.'], ['SYNC', 'Je, ale nemusí být zapnutý. Tady se hodí ruční srovnání.'], ['Mixážák', 'Často čtyři kanály. Zjisti, který deck je na kterém.'], ['Tempo', 'Slider je delší a přesnější.']]) },
      { h: 'Do batohu', p: 'Zkontroluj den předem.', v: checks('batoh', ['Dvě stejné flashky', 'Vlastní sluchátka a redukce na velký jack', 'Špunty do uší', 'Playlist na set a záložní playlist', 'Flashku jsem vyzkoušel na jiném počítači nebo přehrávači']) },
      { h: 'Slušnost za pultem', p: 'Přijď dřív, nesahej na hlasitost předchozího a nehraj hned vrchol.', why: 'Poslouchej posledních pár tracků před tebou a navaž na jejich energii. Nech další DJ doznít tvůj poslední track.', v: big('Rozjezd', 'Drž energii nízko, lidi teprve chodí', 'Hlavní čas', 'Teď vytáhni, co máš nejlepší') }] },

    { id: 'dal', name: 'Kam dál', goal: 'Víš, co tě čeká po třech měsících.', steps: [
      { h: 'Umíš mixovat, když', p: 'Buď k sobě upřímný.', v: checks('umim', ['Zahraju 30 minut bez zastavení', 'Většina transitionů padne na frázi', 'Umím čtyři různé transitiony', 'Srovnám dva tracky bez SYNC', 'Zachráním rozjetý mix', 'Mám 40 připravených tracků, které znám']) },
      { h: 'Co zkusit potom', p: 'Vyber jedno. Ne všechno.', v: cards([['Stems', 'Oddělí vokál, bicí a basu. U Spotify nejdou.'], ['Scratch', 'Začni jen jedním: baby scratch.'], ['Tři tracky naráz', 'Potřebuješ pult se čtyřmi kanály.'], ['Vlastní úpravy', 'Zkrátit intro nebo udělat vlastní mashup.']]) },
      { h: 'Pusť to ven', p: 'Pošli set kamarádům, zahraj na domácí párty, najdi open decks.', why: 'Na SoundCloudu může mix zmizet kvůli autorským právům, Mixcloud je na DJ mixy stavěný. Sdílej tam, kde to pravidla dovolují.', v: { type: 'link', to: 'plan12', label: 'Otevřít plán na 12 týdnů' } }] }
  ]);

  C.PHASES = [['Základy', 'týden 1–2'], ['Jistota', 'týden 3–5'], ['Styl', 'týden 6–9'], ['Celý set', 'týden 10–12']];
  C.WEEKS = [
    ['Zapojit, poznat pult, počítat fráze', 'zapojeni'], ['Bass swap a drop swap, každý 20×', 'prechod'], ['Loops a EQ. Cues v 10 trackách', 'smycky'], ['Filtr, sluchátka, hlasitost', 'filtr'],
    ['Playlisty a tagy. Nahrát 20 minut', 'knihovna'], ['Double drop se třemi dvojicemi', 'doubledrop'], ['Hra s basami, 5 minut denně bez SYNC', 'basyhra'], ['Efekty a pady pro pokročilé', 'efekty'],
    ['Ušima naslepo a trénink průšvihů', 'usi'], ['Styly a stavba setu', 'styly'], ['Nahrát 30 minut, rozebrat, opravit', 'nahravka'], ['Zahrát před lidmi, klidně třemi', 'dal']];
})();
