/* DJUOLINGO: the path and its exercises. The first option of a choice is always the right one, the order gets shuffled. */
(function () {
  'use strict';
  const press = (q, ids, why, hint) => ({ k: 'press', q, ids: [].concat(ids), why, hint }), seq = (q, ids, why) => ({ k: 'seq', q, ids, why }), set = (q, goal, why, start) => ({ k: 'set', q, goal, why, start: start || {} });
  const ch = (q, opts, why, img) => ({ k: 'choice', q, opts, why, img }), pairs = (...items) => ({ k: 'pairs', q: 'Spoj, co patří k sobě', items }), order = (q, items, why) => ({ k: 'order', q, items, why });
  const ear = type => ({ k: 'ear', type }), key = () => ({ k: 'key' }), beat = (q, id, bar) => ({ k: 'beat', q, id, bar }), mis = (m, q) => ({ k: 'mission', m, q }), spot = (q, img, w, h, answers, why) => ({ k: 'spot', q, img, w, h, answers, why });
  const node = (id, name, ex) => ({ id, name, ex });

  window.PATH = [
    { name: 'Ruce na pult', sub: 'Najdeš všechno bez hledání', les: 'pult', nodes: [
      node('u1a', 'Přehrávání', [
        press('Pusť levý track', 'L.play', 'PLAY/PAUSE spouští i zastavuje.'), press('Pusť pravý track', 'R.play', 'Pravý deck, stejné místo.'), press('Vrať levý track na CUE bod', 'L.cue', 'Při hraní CUE skočí na uložený bod a zastaví.'),
        ch('Track hraje a ty zmáčkneš CUE. Co se stane?', ['Skočí na CUE bod a zastaví', 'Uloží hot cue', 'Zrychlí', 'Nic'], 'Proto CUE nemačkej na tracku, co jde ven.'), press('Popostrč pravý track', 'R.jog', 'Za hranu kolečka. Shora by to scratchovalo.'), seq('Skoč vlevo na úplný začátek tracku', ['L.shift', 'L.cue'], 'SHIFT + CUE = začátek tracku.'),
        press('Srovnej tempo pravého decku automaticky', 'R.sync', 'BEAT SYNC se mačká na tracku, který přichází.')]),
      node('u1b', 'Mixážák', [
        set('Stáhni basy na kanálu 2', { low2: -1 }, 'LOW úplně doleva = bez kicku a basy.'), set('Ztlum kanál 1', { fader1: 0 }, 'Fader dole = ticho.', { fader1: 1 }), press('Pošli kanál 2 do sluchátek', 'ch2', 'CUE nad faderem. Slyšíš ho, i když je fader dole.'),
        pairs(['LOW', 'kick a basa'], ['MID', 'vokál a snare'], ['HI', 'činely'], ['TRIM', 'vstupní hlasitost']), set('Vrať všechno na kanálu 1 na střed', { hi1: 0, mid1: 0, low1: 0 }, 'Na středu EQ nic nemění.', { hi1: -.7, mid1: .5, low1: -1 }),
        ch('Kde necháš crossfader při dlouhém transitionu?', ['Uprostřed', 'Úplně vlevo', 'Úplně vpravo'], 'Uprostřed hrají oba kanály naplno a mícháš fadery.'), set('Připrav kanál 2: LOW dolů, fader dolů', { low2: -1, fader2: 0 }, 'Takhle začíná skoro každý transition.', { fader2: 1 })]),
      node('u1c', 'Pady', [
        press('Přepni levé pady na hot cues', 'L.mode1', 'HOT CUE je režim, ve kterém budeš skoro pořád.'), press('Zmáčkni vlevo pad C', 'L.pad3', 'A, B, C, D je horní řada zleva.'), press('Zmáčkni vpravo pad A', 'R.pad1', 'První pad vlevo nahoře.'),
        seq('Smaž vlevo hot cue B', ['L.shift', 'L.pad2'], 'SHIFT + pad maže.'), ch('Pad nesvítí. Co udělá stisk?', ['Uloží hot cue', 'Smaže hot cue', 'Spustí track', 'Zapne loop'], 'Prázdný pad ukládá, svítící spouští.'), press('Zapni vlevo loop na 4 doby', 'L.beat4', 'Druhý stisk loop pustí.'), press('Zkrať vlevo loop na půlku', 'L.callL', 'Šipka doleva zkracuje, doprava prodlužuje.')]),
      node('u1x', 'Čtyři hot cues', [mis('cues', 'Ulož čtyři hot cues do levého tracku')])] },

    { name: 'Rytmus', sub: 'Doby, takty, fráze', les: 'cteni', nodes: [
      node('u2a', 'Počítání', [
        ch('Kolik dob má jeden takt?', ['4', '8', '16', '2'], 'Počítej: raz, dva, tři, čtyři.'), ch('Kolik taktů má typická DnB fráze?', ['16', '4', '10', '50'], 'Často 16. Na svém tracku si to vždycky spočítej.'), ch('Kde bývá v DnB snare?', ['Na 2. a 4. době', 'Na 1. a 3. době', 'Jen na 1. době'], 'Kick na jedničku, snare na dvě a čtyři.'),
        ch('16 taktů při 174 BPM trvá zhruba…', ['22 vteřin', '5 vteřin', '2 minuty'], 'Na přípravu dalšího kroku máš víc času, než se zdá.'), order('Seřaď od nejkratšího', ['Doba', 'Takt', 'Fráze', 'Celý drop'], 'Drop mívá víc frází.'), beat('Zmáčkni levý PLAY, když začne nová fráze', 'L.play', 29)]),
      node('u2b', 'Stavba tracku', [
        order('Seřaď, jak jdou za sebou', ['Intro', 'Build-up', 'Drop', 'Breakdown', 'Outro'], 'Mezi breakdownem a outrem bývá ještě jeden build-up a drop.'), spot('Klikni na drop', 'avalanche', 905, 95, [[284, 48, 86, 42], [566, 48, 88, 42], [754, 48, 90, 42]], 'Nejvyšší blok s modrou i bílou.'),
        pairs(['Modrá', 'basa'], ['Oranžová', 'středy'], ['Bílá', 'výšky'], ['Bez modré', 'breakdown']), ch('Kde se nejlíp míchá?', ['V intru a outru', 'Uprostřed dropu', 'Kdekoli'], 'Hrají tam hlavně bicí, nic se nepere.'), beat('Na začátku fráze zmáčkni pravý pad A', 'R.pad1', 45), ch('Drop má začít…', ['na první dobu fráze', 'kdykoli', 'na třetí dobu'], 'Proto se začátky frází hlídají.')]),
      node('u2c', 'Trefa na frázi', [beat('Na začátku fráze zmáčkni levý pad C', 'L.pad3', 13), beat('Na začátku fráze zmáčkni pravý PLAY', 'R.play', 77), beat('Na začátku fráze zmáčkni levý pad D', 'L.pad4', 125), ch('Zmáčkl jsi pad o dobu dřív. Co s tím?', ['Beat jump o dobu zpátky', 'Nic, to nejde poznat', 'Zesílit basy'], 'V režimu BEAT JUMP skočíš o přesný počet dob.')]),
      node('u2x', 'SYNC naživo', [mis('sync', 'Uslyš rozdíl se SYNC a bez něj')])] },

    { name: 'Výběr tracků', sub: 'Co k sobě pasuje', les: 'vyber', nodes: [
      node('u3a', 'Camelot', [ch('Která dvojice sedí nejlíp?', ['8A a 8A', '8A a 3B', '8A a 2A'], 'Stejný key je nejjistější.'), key(), key(), ch('Co znamená 5A vedle 5B?', ['Sedí, jen se změní nálada', 'Vůbec nesedí', 'Jiné BPM'], 'A je moll, B je dur.'), key(), ch('Po 12A jde o jedna výš…', ['1A', '13A', '12B'], 'Camelot wheel jde dokola.')]),
      node('u3b', 'BPM a beatgrid', [
        ch('Rekordbox ukazuje u DnB tracku 87 BPM. Co s tím?', ['V GRID EDIT dát × 2', 'Nechat to být', 'Track smazat'], '87 je přesně polovina ze 174.'), spot('Klikni na špatně změřený track', 'list', 1025, 211, [[0, 105, 1025, 15]], 'Runaway má 87 místo 174.'), ch('SYNC zní rozjetě. Co zkontroluješ první?', ['Beatgrid', 'Master level', 'Sluchátka'], 'SYNC slepě věří beatgridu.'),
        pairs(['174 BPM', 'DnB'], ['128 BPM', 'house'], ['87 BPM', 'DnB špatně změřené'], ['Beatgrid', 'čáry na dobách']), ch('Track A má vokál. Jaký B vybereš?', ['Bez vokálu', 'Taky s vokálem', 'Je to jedno'], 'Dva hlasy naráz se perou.')]),
      node('u3c', 'Oči a uši', [ear('drift'), ch('Snare z A a B zní jako dvě rychle za sebou. Co to je?', ['Tracky nejsou srovnané', 'Moc basy', 'Špatný key'], 'Popostrč jeden z nich.'), ear('drift'), key(), ear('drift')])] },

    { name: 'Bass swap', sub: 'Tvůj hlavní transition', les: 'prechod', nodes: [
      node('u4a', 'Příprava', [
        order('Seřaď přípravu tracku B', ['Nahrát track', 'LOW 2 a fader 2 dolů', 'Zapnout SYNC', 'Pustit na začátku fráze'], 'Všechno nachystané, a teprve pak PLAY.'), set('Připrav B: LOW 2 a fader 2 dolů', { low2: -1, fader2: 0 }, 'Dvě basy se nikdy nepotkají.', { fader2: 1 }), press('SYNC na tracku, který přichází (vpravo)', 'R.sync', 'Track, co hraje, zůstává MASTER.'),
        ch('Proč má B na začátku stažený LOW?', ['Aby nehrály dvě basy', 'Aby byl rychlejší', 'Kvůli key'], 'Dvě basy = bahno a kick zmizí.'), ch('Kdy pustíš B?', ['Když A začne outro', 'V půlce dropu', 'Až A skončí'], 'Outro A přes intro B.')]),
      node('u4b', 'Prohození', [
        set('Bass swap! Basa z A do B', { low1: -1, low2: 0 }, 'Obě ruce naráz.', { low1: 0, low2: -1 }), set('A zpátky do B: znovu prohoď', { low1: 0, low2: -1 }, 'Zase naráz, ať není díra.', { low1: -1, low2: 0 }), set('Transition končí: fader 1 dolů', { fader1: 0 }, 'Hraje jen B.', { fader1: 1, fader2: 1, low1: -1 }),
        order('Seřaď celý transition', ['Pustit B na začátku outra', 'Zvednout fader B', 'Prohodit basy', 'Stáhnout fader A'], 'Zhruba 32 taktů od začátku do konce.'), ch('V mixu to hučí a kick není slyšet. Co je špatně?', ['Hrají dvě basy', 'Moc výšek', 'Špatný track'], 'Jeden LOW musí být vždycky úplně vlevo.')]),
      node('u4x', 'Celý transition', [mis('blend', 'Smíchej A do B')])] },

    { name: 'Drop swap', sub: 'Hot cues v akci', les: 'dropswap', nodes: [
      node('u5a', 'Kde co je', [
        pairs(['Pad A', 'začátek'], ['Pad B', '16 taktů před dropem'], ['Pad C', 'drop'], ['Pad D', 'outro']), press('Skoč vpravo 16 taktů před drop', 'R.pad2', 'Pad B.'), press('Skoč vlevo rovnou na drop', 'L.pad3', 'Pad C.'), press('Skoč vlevo na outro', 'L.pad4', 'Pad D. Ideální na trénink.'),
        ch('Kdy na decku B zmáčkneš pad B?', ['Když má A taky 16 taktů do dropu', 'Přesně na dropu A', 'Kdykoli v intru'], 'Oba dropy pak vyjdou na stejnou dobu.')]),
      node('u5b', 'Na dropu', [set('DROP! Fader 1 dolů, LOW 2 na střed', { fader1: 0, low2: 0 }, 'A zmizí, B dostane basu.', { fader1: 1, fader2: 1, low2: -1 }), order('Seřaď drop swap', ['Pad B na decku B', 'Zvednout fader B', 'Počkat na drop', 'Fader A dolů, LOW B nahoru'], 'Máš na to 16 taktů.'), beat('Na začátku fráze zmáčkni pravý pad B', 'R.pad2', 77), ch('Nahradí hot cues počítání frází?', ['Ne, jen tě pustí ze správného místa', 'Ano', 'Jen v DnB'], 'Kdy pad zmáčknout, musíš pořád spočítat.')]),
      node('u5x', 'Drop swap', [mis('dropswap', 'Pošli je do dropu, který nečekali')])] },

    { name: 'EQ a filtr', sub: 'Uslyšíš, co přebývá', les: 'eq', nodes: [
      node('u6a', 'Co chybí?', [ear('eq'), ear('eq'), ch('Dva vokály se perou. Co uděláš?', ['Stáhnu MID na jednom', 'Přidám HI', 'Zvednu TRIM'], 'Vokál sedí ve středech.'), ear('eq'), ch('Něco v mixu přebývá. Co je lepší?', ['Ubrat to na jednom tracku', 'Přidat to na druhém'], 'Ubírání drží hlasitost pod kontrolou.')]),
      node('u6b', 'Prohlídka EQ', [mis('eqtour', 'Projdi LOW, MID a HI')]),
      node('u6c', 'Filtr', [set('CFX 1 doprava: nech jen výšky', { cfx1: .9 }, 'Doprava mizí basy.'), set('CFX 1 zpátky na střed', { cfx1: 0 }, 'Zapomenutý filtr je klasická chyba.', { cfx1: .9 }), ch('CFX úplně doleva. Co uslyšíš?', ['Jen basy', 'Jen činely', 'Ticho'], 'Doleva se zavírají výšky.'), mis('filtr', 'Odejdi z A filtrem')])] },

    { name: 'Loops a efekty', sub: 'Záchrana i ozdoba', les: 'smycky', nodes: [
      node('u7a', 'Loops', [press('Track vlevo končí! Zapni loop', 'L.beat4', '4 doby bicích ti koupí čas.'), press('Zkrať ho na 2 doby', 'L.callL', 'CALL doleva = půlka.'), press('Prodluž ho zpátky', 'L.callR', 'CALL doprava = dvojnásobek.'), ch('Kde loop zní nejlíp?', ['Tam, kde hrají jen bicí', 'Uprostřed vokálu', 'Na konci dropu'], 'Vokál dokola začne rychle otravovat.'), mis('looprescue', 'Zachraň konec tracku')]),
      node('u7b', 'Echo out', [press('Zapni BEAT FX', 'fxon', 'Velké tlačítko vpravo dole v mixážáku.'), order('Seřaď echo out', ['Vybrat ECHO a kanál A', 'Poslední takt: FX zapnout', 'Fader A dolů, pustit B', 'FX vypnout'], 'Ozvěna dozní sama.'), ch('Kdy se echo out hodí nejvíc?', ['Když tracky k sobě nejdou', 'V každém transitionu', 'Nikdy'], 'Umí spojit i různá tempa a keys.'), mis('echo', 'Echo out na čas')]),
      node('u7c', 'Záchranka', [ch('Mix se rozjel. Co první?', ['Fader B dolů, A hraje dál', 'Zastavit oba', 'Zesílit'], 'Jeden čistý track je lepší než dva rozjeté.'), press('Přepni pravé pady na BEAT JUMP', 'R.mode3', 'Liché pady zpátky, sudé dopředu.'), press('Skoč vpravo o 4 doby dopředu', 'R.pad6', 'Pad 6 = +4 doby.'), mis('beatjump', 'Oprav track puštěný o takt pozdě')])] },

    { name: 'Double drop', sub: 'Dva dropy naráz', les: 'doubledrop', nodes: [
      node('u8a', 'Pravidla', [ch('Kolik bas hraje při double dropu?', ['Jedna', 'Dvě', 'Žádná'], 'Druhý LOW je celou dobu dole.'), set('Uber TRIM na obou kanálech', { trim1: -.3, trim2: -.3 }, 'Stačí trochu. Dva dropy jsou nahlas.', {}), ch('Jaká dvojice se hodí?', ['Jeden jednoduchý a jeden výrazný drop', 'Dva složité', 'Dva s vokálem'], 'Jinak se přetlačují.'), key(), order('Seřaď double drop', ['TRIM trochu dolů', 'Pad B, 16 taktů před dropem', 'Oba dropy naráz', 'Prohodit basy', 'Stáhnout A'], 'Stejný začátek jako drop swap.')]),
      node('u8b', 'Hra s basami', [set('Předej basu do B', { low1: -1, low2: 0 }, 'Naráz.', { low1: 0, low2: -1 }), mis('basy', 'Tři bass swapy za sebou')]),
      node('u8x', 'Double drop', [mis('double', 'Oba dropy naráz')])] },

    { name: 'Bez SYNC', sub: 'Jen ty a uši', les: 'rucne', nodes: [
      node('u9a', 'Kdo utíká?', [ear('drift'), ch('B je napřed. Co uděláš?', ['Přibrzdím ho jogem', 'Popoženu ho', 'Zvednu fader'], 'Strč za hranu kolečka proti směru.'), ch('Srovnáš to jogem, ale za chvíli zase ujede. Co je špatně?', ['Tempo', 'Key', 'Hlasitost'], 'Jog opraví polohu, TEMPO rychlost.'), ear('drift'), press('Zrychli pravý track', 'R.tempo', 'TEMPO dolů = rychleji.'), ear('drift')]),
      node('u9b', 'S pomocí očí', [mis('manual', 'Srovnej to ručně')]), node('u9x', 'Naslepo', [mis('byear', 'Srovnej to jen ušima')])] }
  ];
  window.PATHNODES = window.PATH.flatMap((u, i) => u.nodes.map(n => (n.unit = i, n)));
})();
