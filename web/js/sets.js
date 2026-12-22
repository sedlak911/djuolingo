/* Stavba setu: úkoly a jejich hodnocení, bez stránky. Kreslí je setlab.js.
   Track: 'Jméno|key|energie 1-5|vokál 0/1|styl|outro v taktech[|kolik taktů z něj hraješ]', v zásobníku nejvýš 8, ať jdou na pady A až H. */
(function (root) {
  'use strict';
  const wrap = n => (n + 11) % 12 + 1;
  /* stejná logika jako relation() ve widgets.js */
  function relation(a, b) {
    const n = parseInt(a, 10), m = parseInt(b, 10), l = a.slice(-1), k = b.slice(-1);
    if (a === b) return 'same';
    if (l === k && (m === wrap(n + 1) || m === wrap(n - 1))) return 'ok';
    if (n === m) return 'ok';
    if (l === k && m === wrap(n + 2)) return 'boost';
    return 'no';
  }
  const track = (s, i) => { const [n, key, e, v, st, o, len] = s.split('|'); return { id: i, n, key, e: +e, v: v === '1', style: st, outro: +o, len: len ? +len : 0 }; };
  const pool = list => list.map(track);

  /* ---------- Techniky transitionu (pady A až F) ---------- */
  const TECH = [
    ['bass', 'Bass swap'], ['eq', 'EQ blend'], ['drop', 'Drop swap'], ['double', 'Double drop'], ['filtr', 'Filter out'], ['echo', 'Echo out']
  ];
  const soft = t => t.style === 'liquid';
  /* Co se na dvojici hodí a proč. Pořadí podmínek je důležité. */
  function techFor(a, b) {
    const r = relation(a.key, b.key);
    if (r === 'no') return { ok: ['echo'], why: 'Keys se hádají. Echo out je nechá potkat jen na chvíli.' };
    if (a.outro <= 8) return { ok: ['echo', 'filtr'], why: 'A má krátké outro. Na dlouhý blend není čas.' };
    if (r === 'boost') return { ok: ['drop', 'filtr'], why: 'Skok o dvě výš se dělá rychle.' };
    if (a.v && b.v) return { ok: ['drop', 'filtr'], why: 'Dva vokály. Překryv drž co nejkratší.' };
    if (soft(a) && soft(b)) return { ok: ['eq', 'bass'], why: 'Dva liquidy. Dlouhý blend jim sluší.' };
    if (a.e >= 4 && b.e >= 4 && !a.v && !b.v && (a.style === 'roller' || b.style === 'roller')) return { ok: ['double', 'drop'], why: 'Dva silné tracky a jeden z nich je roller. Čas na dva dropy.' };
    if (b.e - a.e >= 2) return { ok: ['drop', 'filtr'], why: 'Energie jde hodně nahoru. B ať naskočí dropem.' };
    return { ok: ['bass', 'eq'], why: 'Nic tě netlačí. Klidný bass swap nebo blend.' };
  }

  /* ---------- Pravidla: každé vrací seznam chyb {code, text} ---------- */
  const err = (code, text) => ({ code, text });
  const RULES = {
    /* sousedé na wheelu; prev = track, který hraje před tvým prvním */
    keys: (p, s) => pairs(s).filter(([a, b]) => relation(a.key, b.key) === 'no').map(([a, b]) => err('keys', `${a.n} (${a.key}) a ${b.n} (${b.key}) se budou hádat. Hledej souseda na wheelu.`)),
    jump: (p, s) => pairs(s).filter(([a, b]) => Math.abs(a.e - b.e) > p).map(([a, b]) => err('jump', `${a.n} → ${b.n}: energie skočí z ${a.e} na ${b.e}. Dej mezi ně mezistupeň.`)),
    vocalAdj: (p, s) => pairs(s).filter(([a, b]) => a.v && b.v).map(([a, b]) => err('vocalAdj', `${a.n} a ${b.n} mají oba vokál. Dva hlasy po sobě se perou.`)),
    vocalMax: (p, s) => s.filter(t => t.v).length > p ? [err('vocalMax', `Vokály jsou tu ${s.filter(t => t.v).length}. Smíš nejvýš ${p}.`)] : [],
    vocalMin: (p, s) => s.filter(t => t.v).length < p ? [err('vocalMin', `Chybí vokál. Aspoň ${p}, ať si lidi mají co zazpívat.`)] : [],
    startE: (p, s) => s.length && !inR(s[0].e, p) ? [err('startE', `${s[0].n} má na začátek energii ${s[0].e}. Chceš ${range(p)}.`)] : [],
    endE: (p, s) => s.length && !inR(s[s.length - 1].e, p) ? [err('endE', `Na konec nech energii ${range(p)}. ${s[s.length - 1].n} má ${s[s.length - 1].e}.`)] : [],
    minE: (p, s) => s.filter(t => t.e < p).map(t => err('minE', `${t.n} je na tuhle chvíli moc klidný. Chceš aspoň ${p}.`)),
    maxE: (p, s) => s.filter(t => t.e > p).map(t => err('maxE', `${t.n} je moc brzo moc silný. Šetři ho na později.`)),
    rise: (p, s) => pairs(s).filter(([a, b]) => a.e - b.e > p).map(([a, b]) => err('rise', `${a.n} → ${b.n}: energie spadne z ${a.e} na ${b.e}. Teď má jít spíš nahoru.`)),
    fall: (p, s) => pairs(s).filter(([a, b]) => b.e - a.e > p).map(([a, b]) => err('fall', `${b.n} energii zase zvedá. Teď pomalu sjíždíš dolů.`)),
    grow: (p, s) => s.length > 1 && s[s.length - 1].e - s[0].e < p ? [err('grow', `Set se moc nehnul. Konec má být aspoň o ${p} výš než začátek.`)] : [],
    drop: (p, s) => s.length > 1 && s[0].e - s[s.length - 1].e < p ? [err('drop', `Na zavírání je to moc rovné. Skonči aspoň o ${p} níž, než začneš.`)] : [],
    peakAt: (p, s, full) => { if (!full) return []; const m = Math.max(...s.map(t => t.e)), at = s.findIndex(t => t.e === m); return p.includes(at) ? [] : [err('peakAt', `Vrchol přišel na místě ${at + 1}. Patří na místo ${p.map(i => i + 1).join(' nebo ')}.`)]; },
    outroAll: (p, s) => s.slice(0, -1).filter(t => t.outro < p).map(t => err('outroAll', `${t.n} má outro jen ${t.outro} taktů. Na tenhle set chceš aspoň ${p}.`)),
    outroFirst: (p, s) => s.length && s[0].outro < p ? [err('outroFirst', `Začni trackem s dlouhým outrem, aspoň ${p} taktů. Budeš mít klid na první transition.`)] : [],
    lenBars: (p, s, full) => { if (!full) return []; const n = s.reduce((a, t) => a + t.len, 0); return n < p[0] ? [err('lenShort', `Je to jen ${mmss(n)}. Přidej track.`)] : n > p[1] ? [err('lenLong', `Je to ${mmss(n)}. Přetáhl jsi, něco uber nebo vyměň.`)] : []; },
    firstStyle: (p, s) => s.length && s[0].style !== p ? [err('firstStyle', `Začni stylem ${p}. ${s[0].n} je ${s[0].style}.`)] : [],
    lastStyle: (p, s, full) => full && s[s.length - 1].style !== p ? [err('lastStyle', `Skončit máš v ${p}. ${s[s.length - 1].n} je ${s[s.length - 1].style}.`)] : [],
    /* styly jdou jen dopředu po mostě, o nejvýš jeden krok */
    bridge: (p, s) => { const bad = s.filter(t => !p.includes(t.style)).map(t => err('bridgeStyle', `${t.n} (${t.style}) na tenhle most nepatří.`)); return bad.concat(pairs(s).filter(([a, b]) => p.includes(a.style) && p.includes(b.style)).filter(([a, b]) => { const d = p.indexOf(b.style) - p.indexOf(a.style); return d < 0 || d > 1; }).map(([a, b]) => err('bridge', `${a.style} → ${b.style} je skok nebo krok zpátky. Pořadí: ${p.join(', ')}.`))); },
    curve: (p, s) => s.map((t, i) => t.e === p[i] ? null : err('curve', `Místo ${i + 1} chce energii ${p[i]}. ${t.n} má ${t.e}.`)).filter(Boolean),
    fixed: (p, s, full, task) => p.filter(([i, id]) => (full || i < s.length) && (!s[i] || s[i].id !== id)).map(([i, id]) => err('fixed', `Na místě ${i + 1} musí zůstat ${task.pool[id].n}.`))
  };
  const pairs = s => s.slice(1).map((t, i) => [s[i], t]);
  const inR = (v, r) => v >= r[0] && v <= r[1];
  const range = r => r[0] === r[1] ? `${r[0]}` : `${r[0]} až ${r[1]}`;
  const mmss = bars => { const s = Math.round(bars * 240 / 174); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  /* pravidla, která se dívají i na track před tebou (prev) */
  const WITH_PREV = { keys: 1, jump: 1, vocalAdj: 1 };

  /* ---------- Úkoly ---------- */
  const TASKS = [
    { id: 'rozjezd', type: 'set', name: 'Rozjezd', brief: 'Klub se teprve plní. Slož 5 tracků, které pomalu zahřejou. Žádné bomby.', len: 5,
      rules: { keys: 1, jump: 1, startE: [1, 2], maxE: 3, rise: 0, grow: 1, outroFirst: 32, vocalMax: 1 },
      pool: pool(['Mlžné ráno|4A|1|0|liquid|32', 'Pomalá káva|5A|2|0|liquid|32', 'Okno dokořán|5B|2|1|liquid|32', 'Koberec|6A|2|0|roller|32', 'Lampy|6A|3|0|roller|16', 'Šeptání|4B|3|1|liquid|32', 'Kladivo|5A|5|0|neurofunk|16', 'Vchod B|7A|3|0|roller|16']) },
    { id: 'vrchol', type: 'set', name: 'Hlavní čas', brief: 'Parket je plný. 5 tracků, vrchol až ke konci. Nic pod energií 3.', len: 5,
      rules: { keys: 1, jump: 1, minE: 3, startE: [3, 4], peakAt: [3, 4], endE: [4, 5], grow: 1, vocalAdj: 1 },
      pool: pool(['Tlak|8A|3|0|roller|32', 'Megafon|8A|4|1|jump up|16', 'Turbína|9A|4|0|roller|32', 'Signál|7A|3|0|dancefloor|32', 'Lavina|9A|5|0|jump up|16', 'Hořící mapa|10A|5|1|dancefloor|16', 'Pavučina|3A|4|0|neurofunk|16', 'Deka|8A|2|0|liquid|32']) },
    { id: 'zaver', type: 'set', name: 'Zavíračka', brief: 'Poslední čtvrthodina. 5 tracků z vrcholu dolů do klidu. Skonči něčím, co si ponesou domů.', len: 5,
      rules: { keys: 1, jump: 1, startE: [4, 5], fall: 0, endE: [1, 2], drop: 2, vocalMin: 1, vocalAdj: 1 },
      pool: pool(['Poslední tramvaj|3B|2|1|liquid|32', 'Svetr|4B|2|0|liquid|32', 'Rozsvícená světla|2B|1|1|liquid|32', 'Ohňostroj|1B|5|0|dancefloor|16', 'Brzdy|2B|4|0|roller|32', 'Zlatá hodina|3B|3|1|dancefloor|32', 'Sbohem parket|3A|3|0|liquid|32', 'Buldozer|9A|5|0|neurofunk|16']) },
    { id: 'mini5', type: 'set', name: 'Pětiminutovka', brief: 'Máš přesně 5 minut (4:30 až 5:30). U tracku vidíš, kolik taktů z něj hraješ. Počet tracků si zvol.', len: [3, 6],
      rules: { keys: 1, jump: 1, lenBars: [196, 227], endE: [4, 5], grow: 1, vocalAdj: 1 },
      pool: pool(['Start|11A|2|0|roller|32|64', 'Zkratka|11A|3|0|jump up|16|48', 'Houpačka|12A|3|1|dancefloor|32|80', 'Sprint|12A|4|0|jump up|16|48', 'Maraton|10A|3|0|roller|32|96', 'Cílová páska|1A|4|1|dancefloor|16|64', 'Fotofiniš|1A|5|0|jump up|16|48', 'Odbočka|5B|4|0|jungle|16|64']) },
    { id: 'stridani', type: 'set', name: 'Převezmi pult', brief: 'Před tebou hraje jiný DJ: key 8A, energie 4, bez vokálu. Navaž na něj a za 4 tracky to někam dotáhni.', len: 4,
      prev: { n: 'Track před tebou', key: '8A', e: 4, v: false, style: 'roller', outro: 32 },
      rules: { keys: 1, jump: 1, startE: [3, 4], endE: [5, 5], peakAt: [2, 3], vocalAdj: 1 },
      pool: pool(['Štafeta|8A|4|0|roller|32', 'Podání|9A|3|0|roller|32', 'Druhý dech|9A|4|1|dancefloor|16', 'Vlnobití|10A|4|0|jump up|16', 'Výbuch|10A|5|0|jump up|16', 'Kometa|9B|5|1|dancefloor|16', 'Cizí město|2A|4|0|neurofunk|16', 'Usínání|8B|1|1|liquid|32']) },
    { id: 'unava', type: 'set', name: 'Unavený parket', brief: 'Lidi jsou po dlouhém náporu hotoví. Hraje energie 5 (key 6A). Dej jim vydechnout a pak je znovu zvedni. 5 tracků.', len: 5,
      prev: { n: 'Hraje teď', key: '6A', e: 5, v: false, style: 'neurofunk', outro: 32 },
      rules: { keys: 1, jump: 2, curve: [3, 2, 3, 4, 5], vocalMin: 1, vocalAdj: 1 },
      pool: pool(['Nádech|6A|3|0|roller|32', 'Studená voda|6B|2|1|liquid|32', 'Lavička|7A|2|0|liquid|32', 'Zpátky v sedle|7A|3|1|dancefloor|32', 'Druhá míza|8A|4|0|roller|32', 'Ruce nahoru|8A|5|1|dancefloor|16', 'Zvon|9A|5|0|jump up|16', 'Mašina|1A|4|0|neurofunk|16']) },
    { id: 'most', type: 'set', name: 'Most: liquid do neurofunku', brief: 'Začínáš v liquidu, skončit máš v neurofunku. Projdi přes roller. Žádné skoky stylu.', len: 5,
      rules: { keys: 1, jump: 1, firstStyle: 'liquid', lastStyle: 'neurofunk', bridge: ['liquid', 'roller', 'neurofunk'], rise: 0, vocalAdj: 1 },
      pool: pool(['Peří|2A|2|1|liquid|32', 'Proud|3A|2|0|liquid|32', 'Kolej|3A|3|0|roller|32', 'Tunel|4A|3|0|roller|32', 'Ozubené kolo|4A|4|0|neurofunk|16', 'Reaktor|5A|5|0|neurofunk|16', 'Klakson|4A|4|0|jump up|16', 'Laboratoř|3A|4|0|neurofunk|16']) },
    { id: 'dvavokaly', type: 'set', name: 'Jen dva vokály', brief: '5 tracků, přesně tolik zpěvu, aby nepřekážel: právě 2 vokály a nikdy po sobě.', len: 5,
      rules: { keys: 1, jump: 1, vocalMin: 2, vocalMax: 2, vocalAdj: 1, grow: 1 },
      pool: pool(['Ozvěna jména|10B|2|1|liquid|32', 'Refrén|10B|3|1|dancefloor|32', 'Megahit|11B|4|1|dancefloor|16', 'Sbor|11B|4|1|jump up|16', 'Beze slov|10B|3|0|roller|32', 'Kostky|11B|3|0|roller|32', 'Tichý dům|9B|2|0|liquid|32', 'Přetlak|12B|5|0|jump up|16']) },
    { id: 'pevny', type: 'set', name: 'Pevné místo', brief: 'Lidi chtějí slyšet Náměstí a to musí zaznít jako čtvrtý track. Postav cestu k němu a z něj.', len: 5,
      rules: { fixed: [[3, 0]], keys: 1, jump: 1, startE: [2, 3], vocalAdj: 1 },
      pool: pool(['Náměstí|5A|5|1|dancefloor|16', 'Kašna|5A|3|0|roller|32', 'Radnice|4A|2|0|liquid|32', 'Orloj|4A|4|0|roller|32', 'Podloubí|6A|4|0|jump up|16', 'Trhy|3A|3|1|dancefloor|32', 'Holubi|6A|3|0|roller|32', 'Kanály|11A|4|0|neurofunk|16']) },
    { id: 'b2b', type: 'set', name: 'B2B s kámošem', brief: 'Hrajete na střídačku. Kámoš vybral 2. a 4. track (Sršeň a Úl). Ty doplň 1., 3. a 5.', len: 5,
      rules: { fixed: [[1, 0], [3, 1]], keys: 1, jump: 1, vocalAdj: 1, grow: 1 },
      pool: pool(['Sršeň|7A|3|0|roller|32', 'Úl|8A|4|1|jump up|16', 'Med|6A|2|0|liquid|32', 'Plástev|7A|3|0|roller|32', 'Žihadlo|8A|4|0|jump up|16', 'Roj|8A|5|1|dancefloor|16', 'Trubec|9A|5|0|jump up|16', 'Louka|7B|2|1|liquid|32']) },
    { id: 'krivka', type: 'set', name: 'Podle křivky', brief: 'Poskládej tracky tak, aby energie kopírovala nakreslenou křivku.', len: 6, graph: [2, 3, 4, 3, 4, 5],
      rules: { keys: 1, curve: [2, 3, 4, 3, 4, 5], vocalAdj: 1 },
      pool: pool(['Kopec|1A|2|0|liquid|32', 'Údolí|1A|3|1|roller|32', 'Hřeben|2A|4|0|roller|32', 'Sedlo|2A|3|0|dancefloor|32', 'Srázy|3A|4|1|jump up|16', 'Vrcholek|3A|5|0|jump up|16', 'Vyhlídka|2A|4|0|dancefloor|32', 'Propast|8A|5|0|neurofunk|16']) },
    { id: 'dlouhe', type: 'set', name: 'Klidné ruce', brief: 'Zkoušíš hrát bez stresu: každý track, ze kterého odcházíš, musí mít outro aspoň 32 taktů. 5 tracků.', len: 5,
      rules: { keys: 1, jump: 1, outroAll: 32, grow: 2, vocalAdj: 1 },
      pool: pool(['Rybník|12A|2|0|liquid|32', 'Molo|12A|3|0|roller|32', 'Loďka|1A|3|1|liquid|32', 'Vesla|1A|4|0|roller|32', 'Splav|2A|4|1|dancefloor|32', 'Vodopád|2A|5|0|jump up|16', 'Vír|1A|4|0|jump up|8', 'Hráz|7A|3|0|roller|64']) },

    { id: 'oprava', type: 'fix', name: 'Oprav set', brief: 'Jeden track v tomhle setu kazí věc. Vyměň právě jeden za track ze zásobníku.',
      rules: { keys: 1, jump: 1, vocalAdj: 1, rise: 0 },
      pool: pool(['Brána|4A|2|0|roller|32', 'Dvorek|5A|3|0|roller|32', 'Cizinec|11A|3|0|neurofunk|16', 'Schody|6A|4|0|roller|32', 'Střecha|7A|5|0|jump up|16']),
      bench: pool(['Zábradlí|5A|3|0|roller|32', 'Chodba|6A|3|0|dancefloor|32', 'Sklep|5B|4|1|jump up|16', 'Půda|5A|4|0|roller|32', 'Komín|2A|3|0|neurofunk|16', 'Balkon|5A|1|1|liquid|32', 'Výklenek|4B|3|0|liquid|32', 'Anténa|6A|5|0|jump up|16']) },
    { id: 'spatny', type: 'bad', name: 'Najdi špatný transition', brief: 'Jeden z pěti transitionů je špatně. Který? (pad A = mezi 1. a 2. trackem)', rules: { keys: 1, jump: 1, vocalAdj: 1 },
      rounds: [
        pool(['Kompas|4A|2|0|liquid|32', 'Buzola|5A|3|0|roller|32', 'Mapa|5A|3|1|dancefloor|32', 'Azimut|10A|4|0|roller|32', 'Sever|10A|4|0|jump up|16', 'Jih|11A|5|0|jump up|16']),
        pool(['Kladka|8A|2|0|liquid|32', 'Lano|8B|2|0|liquid|32', 'Karabina|9B|3|1|dancefloor|32', 'Skoba|9B|4|1|dancefloor|16', 'Stěna|10B|4|0|roller|32', 'Převis|10B|5|0|jump up|16']),
        pool(['Vosk|2A|1|0|liquid|32', 'Knot|2A|4|0|roller|32', 'Plamen|3A|4|0|roller|32', 'Saze|4A|5|0|neurofunk|16', 'Popel|4A|4|1|dancefloor|32', 'Kouřový signál|5A|3|0|roller|32']),
        pool(['Kotva|11B|3|0|roller|32', 'Maják|12B|3|0|roller|32', 'Příliv|12B|4|0|jump up|16', 'Odliv|1B|4|0|roller|32', 'Racek|1B|3|1|liquid|32', 'Bóje|6B|2|0|liquid|32'])
      ] },
    { id: 'technika', type: 'tech', name: 'Čím to spojíš?', brief: 'Pořadí je dané. Ke každé dvojici vyber transition. Koukej na key, outro, vokál a energii.',
      pool: pool(['Úsvit|6A|2|0|liquid|32', 'Rosa|6A|2|1|liquid|32', 'Kolotoč|7A|4|0|roller|32', 'Střelnice|7A|5|0|jump up|8', 'Ozubnice|9A|4|0|neurofunk|32', 'Lanovka|11A|4|1|dancefloor|16']) }
  ];

  /* ---------- Hodnocení ----------
     answer podle typu:
       set  : pole id tracků ze zásobníku
       fix  : { pos: index v setu, id: index v bench }
       bad  : { round: číslo kola, at: index transitionu }
       tech : pole kódů technik, jeden na každou dvojici
     Vrací { ok, errors: [{code, text}] }. */
  function runRules(task, seq, full) {
    let out = [];
    for (const k in task.rules) {
      const s = task.prev && WITH_PREV[k] ? [task.prev, ...seq] : seq;
      out = out.concat(RULES[k](task.rules[k], s, full, task));
    }
    return out;
  }
  const done = errors => ({ ok: !errors.length, errors });
  function check(task, answer) {
    if (task.type === 'set') {
      const [lo, hi] = [].concat(task.len, task.len).slice(0, 2);
      if (answer.length < lo || answer.length > hi || new Set(answer).size !== answer.length || answer.some(i => !task.pool[i])) return done([err('len', `Potřebuju ${range([lo, hi])} různých tracků.`)]);
      return done(runRules(task, answer.map(i => task.pool[i]), true));
    }
    if (task.type === 'fix') {
      const { pos, id } = answer; if (!task.pool[pos] || !task.bench[id]) return done([err('len', 'Vyber místo v setu a náhradní track.')]);
      const seq = task.pool.slice(); seq[pos] = task.bench[id]; return done(runRules(task, seq, true));
    }
    if (task.type === 'bad') {
      const seq = task.rounds[answer.round], bad = badAt(task, answer.round);
      if (bad.includes(answer.at)) return done([]);
      return done([err('notThis', `Tenhle transition je v pohodě. Zkontroluj ${seq[answer.at].n} a okolí: key, energii a vokál u každé dvojice.`)]);
    }
    if (task.type === 'tech') {
      const out = [];
      pairs(task.pool).forEach(([a, b], i) => { const t = techFor(a, b); if (!t.ok.includes(answer[i])) out.push(err('tech', `${a.n} → ${b.n}: ${t.why}`)); });
      return done(out);
    }
    throw new Error('neznámý typ ' + task.type);
  }
  /* indexy špatných transitionů v kole */
  function badAt(task, round) { return pairs(task.rounds[round]).map(([a, b], i) => runRules(task, [a, b], false).length ? i : -1).filter(i => i >= 0); }
  /* vysvětlení po správné odpovědi u typu bad */
  function badWhy(task, round) { const s = task.rounds[round], i = badAt(task, round)[0]; return runRules(task, [s[i], s[i + 1]], false).map(e => e.text).join(' '); }
  /* průběžná kontrola rozdělaného setu: jen to, co už jde poznat */
  function checkPartial(task, ids) { return done(runRules(task, ids.map(i => task.pool[i]), false)); }

  /* najde pokračování, které úkol splní, nebo null */
  function solve(task, ids = []) {
    const [lo, hi] = [].concat(task.len, task.len).slice(0, 2); if (ids.length >= lo && check(task, ids).ok) return ids; if (ids.length >= hi) return null;
    for (let i = 0; i < task.pool.length; i++) { if (ids.includes(i)) continue; const n = ids.concat(i); if (hopeless(task, n)) continue; const r = solve(task, n); if (r) return r; } return null;
  }
  /* pravidla, která se s dalším trackem už nespraví */
  const FINAL = ['keys', 'jump', 'vocalAdj', 'vocalMax', 'startE', 'minE', 'maxE', 'rise', 'fall', 'outroFirst', 'firstStyle', 'bridge', 'curve'];
  function hopeless(task, ids) { const s = ids.map(i => task.pool[i]); return FINAL.some(k => k in task.rules && RULES[k](task.rules[k], task.prev && WITH_PREV[k] ? [task.prev, ...s] : s, false, task).length) || ('fixed' in task.rules && task.rules.fixed.some(([i, id]) => ids.indexOf(id) >= 0 ? ids.indexOf(id) !== i : ids.length > i)); }

  /* ---------- Náhodný set: cesta po wheelu podle křivky a tři tracky navíc ---------- */
  const NAMES = ['Kometa', 'Sklep', 'Vítr', 'Beton', 'Kabel', 'Lampa', 'Rampa', 'Ocel', 'Déšť', 'Pásmo', 'Kruh', 'Tříska', 'Vlna', 'Prach', 'Hrot', 'Závěs', 'Oblouk', 'Skica', 'Jezero', 'Drát', 'Mince', 'Šachta', 'Tečka', 'Komín'];
  const CURVES = [[2, 3, 3, 4, 5], [3, 4, 5, 4, 3], [2, 3, 4, 5, 4], [3, 3, 4, 4, 5], [5, 4, 3, 4, 5], [4, 3, 2, 3, 4], [2, 3, 4, 3, 2]];
  function random(rnd = Math.random) {
    const pick = a => a[Math.floor(rnd() * a.length)], mix = a => a.map(x => [rnd(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), names = mix(NAMES), curve = pick(CURVES); let key = (1 + Math.floor(rnd() * 12)) + pick(['A', 'B']), v = false; const all = [], ks = []; for (let i = 1; i <= 12; i++) ks.push(i + 'A', i + 'B');
    const style = e => e < 3 ? 'liquid' : pick(e > 4 ? ['jump up', 'neurofunk'] : ['roller', 'dancefloor']), add = (k, e, vo) => all.push([names[all.length], k, e, vo ? 1 : 0, style(e), 32].join('|'));
    curve.forEach((e, i) => { if (i) key = pick(ks.filter(k => ['ok', 'same'].includes(relation(key, k)))); v = !v && rnd() < .35; add(key, e, v); });
    const far = ks.filter(k => all.every(t => relation(t.split('|')[1], k) === 'no')); add(pick(far), pick(curve), false); add(pick(far), pick(curve), true); add(key, pick(curve), true);
    return { id: 'nahodny', type: 'set', name: 'Náhodný set', brief: 'Poskládej 5 tracků podle křivky. Pokaždé je to jiné.', len: 5, graph: curve, rules: { keys: 1, curve, vocalAdj: 1 }, pool: pool(mix(all)) };
  }
  root.SETY = { TASKS, TECH, relation, techFor, check, checkPartial, badAt, badWhy, solve, random, mmss };
})(typeof window !== 'undefined' ? window : globalThis);
