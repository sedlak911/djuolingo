/* Set builder: tasks and their evaluation, no page here. Drawn by setlab.js.
   Track: 'Name|key|energy 1-5|vocal 0/1|style|outro in bars[|how many bars you play of it]', at most 8 in a pool so they fit on pads A to H. */
(function (root) {
  'use strict';
  const wrap = n => (n + 11) % 12 + 1;
  /* the same logic as relation() in widgets.js */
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

  /* ---------- Transition techniques (pads A to F) ---------- */
  const TECH = [
    ['bass', 'Bass swap'], ['eq', 'EQ blend'], ['drop', 'Drop swap'], ['double', 'Double drop'], ['filtr', 'Filter out'], ['echo', 'Echo out']
  ];
  const soft = t => t.style === 'liquid';
  /* What fits a pair and why. The order of conditions matters. */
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

  /* ---------- Rules: each returns a list of errors {code, text} ---------- */
  const err = (code, text) => ({ code, text });
  const RULES = {
    /* neighbours on the wheel; prev = the track that plays before your first one */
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
    /* styles only move forward over the bridge, one step at most */
    bridge: (p, s) => { const bad = s.filter(t => !p.includes(t.style)).map(t => err('bridgeStyle', `${t.n} (${t.style}) na tenhle most nepatří.`)); return bad.concat(pairs(s).filter(([a, b]) => p.includes(a.style) && p.includes(b.style)).filter(([a, b]) => { const d = p.indexOf(b.style) - p.indexOf(a.style); return d < 0 || d > 1; }).map(([a, b]) => err('bridge', `${a.style} → ${b.style} je skok nebo krok zpátky. Pořadí: ${p.join(', ')}.`))); },
    curve: (p, s) => s.map((t, i) => t.e === p[i] ? null : err('curve', `Místo ${i + 1} chce energii ${p[i]}. ${t.n} má ${t.e}.`)).filter(Boolean),
    fixed: (p, s, full, task) => p.filter(([i, id]) => (full || i < s.length) && (!s[i] || s[i].id !== id)).map(([i, id]) => err('fixed', `Na místě ${i + 1} musí zůstat ${task.pool[id].n}.`))
  };
  const pairs = s => s.slice(1).map((t, i) => [s[i], t]);
  const inR = (v, r) => v >= r[0] && v <= r[1];
  const range = r => r[0] === r[1] ? `${r[0]}` : `${r[0]} až ${r[1]}`;
  const mmss = bars => { const s = Math.round(bars * 240 / 174); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  /* rules that also look at the track before you (prev) */
  const WITH_PREV = { keys: 1, jump: 1, vocalAdj: 1 };

  /* ---------- Tasks ---------- */
  const TASKS = [
    { id: 'warmup', type: 'set', name: 'Rozjezd', brief: 'Klub se teprve plní. Slož 5 tracků, které pomalu zahřejou. Žádné bomby.', len: 5,
      rules: { keys: 1, jump: 1, startE: [1, 2], maxE: 3, rise: 0, grow: 1, outroFirst: 32, vocalMax: 1 },
      pool: pool(['Foggy Morning|4A|1|0|liquid|32', 'Slow Coffee|5A|2|0|liquid|32', 'Open Window|5B|2|1|liquid|32', 'Carpet|6A|2|0|roller|32', 'Street Lights|6A|3|0|roller|16', 'Whisper|4B|3|1|liquid|32', 'Hammer|5A|5|0|neurofunk|16', 'Entrance B|7A|3|0|roller|16']) },
    { id: 'peak', type: 'set', name: 'Hlavní čas', brief: 'Parket je plný. 5 tracků, vrchol až ke konci. Nic pod energií 3.', len: 5,
      rules: { keys: 1, jump: 1, minE: 3, startE: [3, 4], peakAt: [3, 4], endE: [4, 5], grow: 1, vocalAdj: 1 },
      pool: pool(['Pressure|8A|3|0|roller|32', 'Megaphone|8A|4|1|jump up|16', 'Turbine|9A|4|0|roller|32', 'Signal|7A|3|0|dancefloor|32', 'Avalanche|9A|5|0|jump up|16', 'Burning Map|10A|5|1|dancefloor|16', 'Cobweb|3A|4|0|neurofunk|16', 'Blanket|8A|2|0|liquid|32']) },
    { id: 'closing', type: 'set', name: 'Zavíračka', brief: 'Poslední čtvrthodina. 5 tracků z vrcholu dolů do klidu. Skonči něčím, co si ponesou domů.', len: 5,
      rules: { keys: 1, jump: 1, startE: [4, 5], fall: 0, endE: [1, 2], drop: 2, vocalMin: 1, vocalAdj: 1 },
      pool: pool(['Last Tram|3B|2|1|liquid|32', 'Sweater|4B|2|0|liquid|32', 'House Lights|2B|1|1|liquid|32', 'Fireworks|1B|5|0|dancefloor|16', 'Brakes|2B|4|0|roller|32', 'Golden Hour|3B|3|1|dancefloor|32', 'Goodbye Dancefloor|3A|3|0|liquid|32', 'Bulldozer|9A|5|0|neurofunk|16']) },
    { id: 'mini5', type: 'set', name: 'Pětiminutovka', brief: 'Máš přesně 5 minut (4:30 až 5:30). U tracku vidíš, kolik taktů z něj hraješ. Počet tracků si zvol.', len: [3, 6],
      rules: { keys: 1, jump: 1, lenBars: [196, 227], endE: [4, 5], grow: 1, vocalAdj: 1 },
      pool: pool(['Starting Gun|11A|2|0|roller|32|64', 'Shortcut|11A|3|0|jump up|16|48', 'Swing Set|12A|3|1|dancefloor|32|80', 'Sprint|12A|4|0|jump up|16|48', 'Marathon|10A|3|0|roller|32|96', 'Finish Line|1A|4|1|dancefloor|16|64', 'Photo Finish|1A|5|0|jump up|16|48', 'Side Road|5B|4|0|jungle|16|64']) },
    { id: 'handover', type: 'set', name: 'Převezmi pult', brief: 'Před tebou hraje jiný DJ: key 8A, energie 4, bez vokálu. Navaž na něj a za 4 tracky to někam dotáhni.', len: 4,
      prev: { n: 'Track před tebou', key: '8A', e: 4, v: false, style: 'roller', outro: 32 },
      rules: { keys: 1, jump: 1, startE: [3, 4], endE: [5, 5], peakAt: [2, 3], vocalAdj: 1 },
      pool: pool(['Relay|8A|4|0|roller|32', 'Serve|9A|3|0|roller|32', 'Second Wind|9A|4|1|dancefloor|16', 'Breakers|10A|4|0|jump up|16', 'Blast|10A|5|0|jump up|16', 'Comet|9B|5|1|dancefloor|16', 'Strange City|2A|4|0|neurofunk|16', 'Drifting Off|8B|1|1|liquid|32']) },
    { id: 'breather', type: 'set', name: 'Unavený parket', brief: 'Lidi jsou po dlouhém náporu hotoví. Hraje energie 5 (key 6A). Dej jim vydechnout a pak je znovu zvedni. 5 tracků.', len: 5,
      prev: { n: 'Hraje teď', key: '6A', e: 5, v: false, style: 'neurofunk', outro: 32 },
      rules: { keys: 1, jump: 2, curve: [3, 2, 3, 4, 5], vocalMin: 1, vocalAdj: 1 },
      pool: pool(['Deep Breath|6A|3|0|roller|32', 'Cold Water|6B|2|1|liquid|32', 'Park Bench|7A|2|0|liquid|32', 'Back in the Saddle|7A|3|1|dancefloor|32', 'Second Youth|8A|4|0|roller|32', 'Hands Up|8A|5|1|dancefloor|16', 'Bell Tower|9A|5|0|jump up|16', 'Locomotive|1A|4|0|neurofunk|16']) },
    { id: 'bridge', type: 'set', name: 'Most: liquid do neurofunku', brief: 'Začínáš v liquidu, skončit máš v neurofunku. Projdi přes roller. Žádné skoky stylu.', len: 5,
      rules: { keys: 1, jump: 1, firstStyle: 'liquid', lastStyle: 'neurofunk', bridge: ['liquid', 'roller', 'neurofunk'], rise: 0, vocalAdj: 1 },
      pool: pool(['Feathers|2A|2|1|liquid|32', 'Current|3A|2|0|liquid|32', 'Railway|3A|3|0|roller|32', 'Tunnel|4A|3|0|roller|32', 'Cogwheel|4A|4|0|neurofunk|16', 'Reactor|5A|5|0|neurofunk|16', 'Car Horn|4A|4|0|jump up|16', 'Laboratory|3A|4|0|neurofunk|16']) },
    { id: 'twovocals', type: 'set', name: 'Jen dva vokály', brief: '5 tracků, přesně tolik zpěvu, aby nepřekážel: právě 2 vokály a nikdy po sobě.', len: 5,
      rules: { keys: 1, jump: 1, vocalMin: 2, vocalMax: 2, vocalAdj: 1, grow: 1 },
      pool: pool(['Distant Echo|10B|2|1|liquid|32', 'Hook Line|10B|3|1|dancefloor|32', 'Megahit|11B|4|1|dancefloor|16', 'Choir|11B|4|1|jump up|16', 'No Words|10B|3|0|roller|32', 'Cobblestones|11B|3|0|roller|32', 'Quiet House|9B|2|0|liquid|32', 'Overpressure|12B|5|0|jump up|16']) },
    { id: 'mustplay', type: 'set', name: 'Pevné místo', brief: 'Lidi chtějí slyšet Town Square a to musí zaznít jako čtvrtý track. Postav cestu k němu a z něj.', len: 5,
      rules: { fixed: [[3, 0]], keys: 1, jump: 1, startE: [2, 3], vocalAdj: 1 },
      pool: pool(['Town Square|5A|5|1|dancefloor|16', 'Fountain|5A|3|0|roller|32', 'Town Hall|4A|2|0|liquid|32', 'Clockwork|4A|4|0|roller|32', 'Arcade|6A|4|0|jump up|16', 'Market|3A|3|1|dancefloor|32', 'Pigeons|6A|3|0|roller|32', 'Canals|11A|4|0|neurofunk|16']) },
    { id: 'b2b', type: 'set', name: 'B2B s kámošem', brief: 'Hrajete na střídačku. Kámoš vybral 2. a 4. track (Hornet a Hive). Ty doplň 1., 3. a 5.', len: 5,
      rules: { fixed: [[1, 0], [3, 1]], keys: 1, jump: 1, vocalAdj: 1, grow: 1 },
      pool: pool(['Hornet|7A|3|0|roller|32', 'Hive|8A|4|1|jump up|16', 'Honey|6A|2|0|liquid|32', 'Honeycomb|7A|3|0|roller|32', 'Stinger|8A|4|0|jump up|16', 'Swarm|8A|5|1|dancefloor|16', 'Drone|9A|5|0|jump up|16', 'Meadow|7B|2|1|liquid|32']) },
    { id: 'curve', type: 'set', name: 'Podle křivky', brief: 'Poskládej tracky tak, aby energie kopírovala nakreslenou křivku.', len: 6, graph: [2, 3, 4, 3, 4, 5],
      rules: { keys: 1, curve: [2, 3, 4, 3, 4, 5], vocalAdj: 1 },
      pool: pool(['Hill|1A|2|0|liquid|32', 'Valley|1A|3|1|roller|32', 'Ridge|2A|4|0|roller|32', 'Mountain Pass|2A|3|0|dancefloor|32', 'Cliffs|3A|4|1|jump up|16', 'Hilltop|3A|5|0|jump up|16', 'Lookout|2A|4|0|dancefloor|32', 'Abyss|8A|5|0|neurofunk|16']) },
    { id: 'longblends', type: 'set', name: 'Klidné ruce', brief: 'Zkoušíš hrát bez stresu: každý track, ze kterého odcházíš, musí mít outro aspoň 32 taktů. 5 tracků.', len: 5,
      rules: { keys: 1, jump: 1, outroAll: 32, grow: 2, vocalAdj: 1 },
      pool: pool(['Pond|12A|2|0|liquid|32', 'Pier|12A|3|0|roller|32', 'Rowboat|1A|3|1|liquid|32', 'Oars|1A|4|0|roller|32', 'Weir|2A|4|1|dancefloor|32', 'Waterfall|2A|5|0|jump up|16', 'Whirlpool|1A|4|0|jump up|8', 'Dam|7A|3|0|roller|64']) },

    { id: 'repair', type: 'fix', name: 'Oprav set', brief: 'Jeden track v tomhle setu kazí věc. Vyměň právě jeden za track ze zásobníku.',
      rules: { keys: 1, jump: 1, vocalAdj: 1, rise: 0 },
      pool: pool(['Gateway|4A|2|0|roller|32', 'Backyard|5A|3|0|roller|32', 'Stranger|11A|3|0|neurofunk|16', 'Stairs|6A|4|0|roller|32', 'Rooftop|7A|5|0|jump up|16']),
      bench: pool(['Railing|5A|3|0|roller|32', 'Hallway|6A|3|0|dancefloor|32', 'Cellar|5B|4|1|jump up|16', 'Attic|5A|4|0|roller|32', 'Chimney|2A|3|0|neurofunk|16', 'Balcony|5A|1|1|liquid|32', 'Alcove|4B|3|0|liquid|32', 'Antenna|6A|5|0|jump up|16']) },
    { id: 'wrongone', type: 'bad', name: 'Najdi špatný transition', brief: 'Jeden z pěti transitionů je špatně. Který? (pad A = mezi 1. a 2. trackem)', rules: { keys: 1, jump: 1, vocalAdj: 1 },
      rounds: [
        pool(['Compass|4A|2|0|liquid|32', 'Pocket Compass|5A|3|0|roller|32', 'Old Map|5A|3|1|dancefloor|32', 'Azimuth|10A|4|0|roller|32', 'North|10A|4|0|jump up|16', 'South|11A|5|0|jump up|16']),
        pool(['Pulley|8A|2|0|liquid|32', 'Rope|8B|2|0|liquid|32', 'Carabiner|9B|3|1|dancefloor|32', 'Piton|9B|4|1|dancefloor|16', 'Rock Face|10B|4|0|roller|32', 'Overhang|10B|5|0|jump up|16']),
        pool(['Wax|2A|1|0|liquid|32', 'Wick|2A|4|0|roller|32', 'Flame|3A|4|0|roller|32', 'Soot|4A|5|0|neurofunk|16', 'Ashes|4A|4|1|dancefloor|32', 'Smoke Signal|5A|3|0|roller|32']),
        pool(['Anchor|11B|3|0|roller|32', 'Lighthouse|12B|3|0|roller|32', 'High Tide|12B|4|0|jump up|16', 'Low Tide|1B|4|0|roller|32', 'Seagull|1B|3|1|liquid|32', 'Buoy|6B|2|0|liquid|32'])
      ] },
    { id: 'techniques', type: 'tech', name: 'Čím to spojíš?', brief: 'Pořadí je dané. Ke každé dvojici vyber transition. Koukej na key, outro, vokál a energii.',
      pool: pool(['First Light|6A|2|0|liquid|32', 'Dew|6A|2|1|liquid|32', 'Carousel|7A|4|0|roller|32', 'Shooting Range|7A|5|0|jump up|8', 'Rack and Pinion|9A|4|0|neurofunk|32', 'Cable Car|11A|4|1|dancefloor|16']) }
  ];

  /* ---------- Evaluation ----------
     answer by type:
       set  : array of track ids from the pool
       fix  : { pos: index in the set, id: index in the bench }
       bad  : { round: round number, at: index of the transition }
       tech : array of technique codes, one for each pair
     Returns { ok, errors: [{code, text}] }. */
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
    throw new Error('unknown type ' + task.type);
  }
  /* indexes of the wrong transitions in a round */
  function badAt(task, round) { return pairs(task.rounds[round]).map(([a, b], i) => runRules(task, [a, b], false).length ? i : -1).filter(i => i >= 0); }
  /* explanation after a right answer for type bad */
  function badWhy(task, round) { const s = task.rounds[round], i = badAt(task, round)[0]; return runRules(task, [s[i], s[i + 1]], false).map(e => e.text).join(' '); }
  /* running check of an unfinished set: only what can already be told */
  function checkPartial(task, ids) { return done(runRules(task, ids.map(i => task.pool[i]), false)); }

  /* finds a continuation that solves the task, or null */
  function solve(task, ids = []) {
    const [lo, hi] = [].concat(task.len, task.len).slice(0, 2); if (ids.length >= lo && check(task, ids).ok) return ids; if (ids.length >= hi) return null;
    for (let i = 0; i < task.pool.length; i++) { if (ids.includes(i)) continue; const n = ids.concat(i); if (hopeless(task, n)) continue; const r = solve(task, n); if (r) return r; } return null;
  }
  /* rules that another track can no longer fix */
  const FINAL = ['keys', 'jump', 'vocalAdj', 'vocalMax', 'startE', 'minE', 'maxE', 'rise', 'fall', 'outroFirst', 'firstStyle', 'bridge', 'curve'];
  function hopeless(task, ids) { const s = ids.map(i => task.pool[i]); return FINAL.some(k => k in task.rules && RULES[k](task.rules[k], task.prev && WITH_PREV[k] ? [task.prev, ...s] : s, false, task).length) || ('fixed' in task.rules && task.rules.fixed.some(([i, id]) => ids.indexOf(id) >= 0 ? ids.indexOf(id) !== i : ids.length > i)); }

  /* ---------- Random set: a path over the wheel following a curve, plus three extra tracks ---------- */
  const NAMES = ['Comet', 'Cellar', 'Wind', 'Concrete', 'Cable', 'Lantern', 'Ramp', 'Steel', 'Rain', 'Zone', 'Circle', 'Splinter', 'Ripple', 'Dust', 'Spike', 'Curtain', 'Arc', 'Sketch', 'Lake', 'Wire', 'Penny', 'Shaft', 'Dot', 'Chimney'];
  const CURVES = [[2, 3, 3, 4, 5], [3, 4, 5, 4, 3], [2, 3, 4, 5, 4], [3, 3, 4, 4, 5], [5, 4, 3, 4, 5], [4, 3, 2, 3, 4], [2, 3, 4, 3, 2]];
  function random(rnd = Math.random) {
    const pick = a => a[Math.floor(rnd() * a.length)], mix = a => a.map(x => [rnd(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), names = mix(NAMES), curve = pick(CURVES); let key = (1 + Math.floor(rnd() * 12)) + pick(['A', 'B']), v = false; const all = [], ks = []; for (let i = 1; i <= 12; i++) ks.push(i + 'A', i + 'B');
    const style = e => e < 3 ? 'liquid' : pick(e > 4 ? ['jump up', 'neurofunk'] : ['roller', 'dancefloor']), add = (k, e, vo) => all.push([names[all.length], k, e, vo ? 1 : 0, style(e), 32].join('|'));
    curve.forEach((e, i) => { if (i) key = pick(ks.filter(k => ['ok', 'same'].includes(relation(key, k)))); v = !v && rnd() < .35; add(key, e, v); });
    const far = ks.filter(k => all.every(t => relation(t.split('|')[1], k) === 'no')); add(pick(far), pick(curve), false); add(pick(far), pick(curve), true); add(key, pick(curve), true);
    return { id: 'random', type: 'set', name: 'Náhodný set', brief: 'Poskládej 5 tracků podle křivky. Pokaždé je to jiné.', len: 5, graph: curve, rules: { keys: 1, curve, vocalAdj: 1 }, pool: pool(mix(all)) };
  }
  root.SETS = { TASKS, TECH, relation, techFor, check, checkPartial, badAt, badWhy, solve, random, mmss };
})(typeof window !== 'undefined' ? window : globalThis);
