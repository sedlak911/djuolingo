/* Rewards and coming back: daily tasks, achievements, ranks, tokens and review over days. No DOM here, the page is in club.js.
   The state lives in the saved progress (game.fun), so it is moved with the file too. Nothing earned is ever taken away. */
(function () {
  'use strict';
  const A = window.APP, G = window.GAME.G, NODES = window.PATHNODES, PATH = window.PATH;
  const F = G.fun = Object.assign({ got: 0, own: [], on: [], awards: {}, units: {}, stats: {}, days: {}, box: {}, met: {}, day: {} }, G.fun);
  const WAIT = [0, 1, 3, 7, 16, 35]; /* after how many days a thing comes back, by how many times in a row it was right */
  const PAY = { task: 1, tasks: 2, award: 3, unit: 5 };
  const now = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); }, stars = () => Object.keys(G.stars).length, missionNode = n => n.ex.some(e => e.k === 'mission');

  /* ranks by XP; one pass through the whole path is about 1300 XP */
  const RANKS = [[0, 'Posluchač'], [50, 'Nosič kabelů'], [150, 'Ložnicový DJ'], [300, 'DJ na domácí párty'], [500, 'Warm-up DJ'], [800, 'Rezident klubu'], [1200, 'Hlavní jméno večera'], [1800, 'Festivalový DJ'], [2800, 'Headliner'], [4500, 'Legenda']];
  function rank(xp = G.xp) { const i = RANKS.reduce((a, r, k) => xp >= r[0] ? k : a, 0), n = RANKS[i + 1]; return { i, name: RANKS[i][1], next: n && n[1], left: n ? n[0] - xp : 0, part: n ? (xp - RANKS[i][0]) / (n[0] - RANKS[i][0]) : 1 }; }

  /* daily tasks: k = what is counted, min = from how many finished lessons, to = where a tap leads */
  const TASKS = {
    lesson: { t: 'Dokonči jednu lekci', k: 'lessons', n: 1, min: 0 }, lesson2: { t: 'Dokonči dvě lekce', k: 'lessons', n: 2, min: 3 },
    right: { t: 'Odpověz desetkrát správně', k: 'right', n: 10, min: 0 }, right2: { t: 'Odpověz dvacetkrát správně', k: 'right', n: 20, min: 6 },
    row: { t: 'Pět správných odpovědí v řadě', k: 'combo', n: 5, min: 0 }, row2: { t: 'Osm správných odpovědí v řadě', k: 'combo', n: 8, min: 8 },
    clean: { t: 'Jedna lekce bez chyby', k: 'clean', n: 1, min: 1 },
    mix: { t: 'Zahraj Namíchaný trénink', k: 'mixes', n: 1, min: 3, to: 'play/mix' },
    review: { t: 'Zopakuj, co se ti vrací', k: 'reviews', n: 1, min: 1, to: 'play/review', ok: () => due().length >= 4 },
    set: { t: 'Slož jeden set', k: 'sets', n: 1, min: 6, to: 'sets' },
    free: { t: 'Udělej transition ve Freestyle', k: 'free', n: 1, min: 14, to: 'freestyle' }
  };
  /* three a day: the first is always a lesson, the other two are each of a different kind. They stay the same all day. */
  function today() {
    const d = now(); if (F.day.d === d) return F.day; const n = stars(), can = Object.keys(TASKS).filter(k => n >= TASKS[k].min && (!TASKS[k].ok || TASKS[k].ok())), mix = can.map((k, i) => [((d + 7) * 7919 + (i + 1) * 104729 * (d % 13 + 3)) % 9973, k]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ids = [mix.find(k => TASKS[k].k === 'lessons')];
    for (const k of mix) if (ids.length < 3 && !ids.some(q => TASKS[q].k === TASKS[k].k)) ids.push(k); F.day = { d, ids, paid: [] }; return F.day;
  }
  const tasks = () => { const t = today(); return t.ids.filter(k => TASKS[k]).map(id => { const q = TASKS[id], have = Math.min(q.n, t[q.k] || 0); return { id, t: q.t, to: q.to, have, want: q.n, done: have >= q.n }; }); };
  const bump = (k, by = 1) => { F.stats[k] = (F.stats[k] || 0) + by; const t = today(); t[k] = (t[k] || 0) + by; };

  /* achievements: k = what is counted (see facts), n = how many; 'all' = everything */
  const AWARDS = [
    ['first', 'První drop', 'Dokonči první lekci.', 'lessons', 1, 'g', 'star'], ['clean', 'Čistý mix', 'Projdi lekci bez jediné chyby.', 'clean', 1, 'g', 'star'], ['rewind', 'Rewind!', 'Dej na druhý pokus něco, co ti předtím nešlo.', 'fixed', 1, 'g', 'loop'], ['flow', 'Chytáš flow', 'Pět správných odpovědí v řadě.', 'combo', 5, 'g', 'bolt'], ['plugged', 'Zapojeno', 'Připoj svůj pult.', 'deck', 1, 'g', 'plug'],
    ['hands', 'Ruce na pultu', 'Dotáhni první misi.', 'missions', 1, 'g', 'disc'], ['hattrick', 'Hattrick', 'Splň všechny tři úkoly jednoho dne.', 'full', 1, 'g', 'check'], ['block', 'První blok', 'Dokonči celý blok lekcí.', 'units', 1, 'g', 'flag'], ['coat', 'Nový kabátek', 'Kup do klubu první věc.', 'own', 1, 'g', 'coin'], ['echo', 'Ozvěna', 'Dokonči první opakování.', 'reviews', 1, 'g', 'loop'],
    ['warmup', 'Zahřívačka', 'Hraj tři dny v řadě.', 'streak', 3, 'b', 'sun'], ['shuffle', 'Shuffle', 'Zahraj třikrát Namíchaný trénink.', 'mixes', 3, 'b', 'mix'], ['builder', 'Skladatel setu', 'Slož svůj první set.', 'sets', 1, 'b', 'wave'], ['free', 'Volná ruka', 'Udělej transition ve Freestyle.', 'free', 1, 'b', 'mix'], ['mine', 'Vlastní zvuk', 'Přidej svůj první song.', 'songs', 1, 'b', 'note'],
    ['comeback', 'Comeback', 'Vrať se po delší pauze.', 'back', 1, 'b', 'sun'], ['crew', 'Znáš celou partu', 'Klikni v klubu na všechna zvířátka.', 'met', 6, 'b', 'note'], ['fixer', 'Paličák', 'Dej deset věcí, které ti předtím nešly.', 'fixed', 10, 'b', 'loop'], ['tenmis', 'Deset misí', 'Dotáhni deset misí.', 'missions', 10, 'b', 'disc'], ['half', 'Půlka cesty', 'Dokonči polovinu lekcí.', 'lessons', Math.ceil(NODES.length / 2), 'b', 'flag'],
    ['week', 'Týden v klubu', 'Hraj sedm dní v řadě.', 'streak', 7, 'o', 'sun'], ['train', 'Vlak bez brzd', 'Patnáct správných odpovědí v řadě.', 'combo', 15, 'o', 'bolt'], ['drama', 'Dramaturg', 'Slož deset setů.', 'sets', 10, 'o', 'wave'], ['night', 'Celá noc', 'Udělej dvacet transitionů ve Freestyle.', 'free', 20, 'o', 'mix'], ['memory', 'Paměť jako slon', 'Dokonči deset opakování.', 'reviews', 10, 'o', 'loop'],
    ['jukebox', 'Jukebox', 'Splň třicet denních úkolů.', 'tasks', 30, 'o', 'check'], ['decor', 'Klub na míru', 'Kup do klubu osm věcí.', 'own', 8, 'o', 'coin'], ['month', 'Měsíc v kuse', 'Hraj třicet dní v řadě.', 'streak', 30, 'z', 'sun'], ['whole', 'Celá cesta', 'Dokonči všechny lekce.', 'lessons', 'all', 'z', 'flag'], ['platinum', 'Platinová deska', 'Získej tři hvězdy ve všech lekcích.', 'three', 'all', 'z', 'star']
  ].map(([id, name, text, k, n, tone, icon]) => ({ id, name, text, k, n: n === 'all' ? NODES.length : n, tone, icon }));
  function facts() { const s = F.stats, v = Object.values(G.stars); return { ...s, lessons: v.length, three: v.filter(x => x === 3).length, clean: Math.max(s.clean || 0, v.includes(3) ? 1 : 0), missions: Math.max(s.missions || 0, NODES.filter(n => missionNode(n) && G.stars[n.id] > 1).length), sets: Math.max(s.sets || 0, (A.S.checks.sety || []).filter(Boolean).length), streak: Math.max(s.best || 0, G.streak || 0), units: Object.keys(F.units).length, own: F.own.length, met: Object.keys(F.met).length, songs: window.Songs.list.length }; }
  const awards = () => { const f = facts(); return AWARDS.map(a => ({ ...a, on: F.awards[a.id], have: Math.min(a.n, f[a.k] || 0) })); };

  /* things for the club; slot = only one can be in one place */
  const SHOP = [
    { id: 'plant', name: 'Fíkus', price: 4, slot: 'corner' }, { id: 'beanie', name: 'Kulich', price: 6, slot: 'head' }, { id: 'bow', name: 'Motýlek', price: 6, slot: 'neck' }, { id: 'neonphones', name: 'Neonová sluchátka', price: 8, slot: 'phones' },
    { id: 'santa', name: 'Vánoční čepice', price: 8, slot: 'head' }, { id: 'shades', name: 'Sluneční brýle', price: 10, slot: 'eyes' }, { id: 'cap', name: 'Kšiltovka', price: 10, slot: 'head' }, { id: 'neon', name: 'Neonový nápis', price: 12, slot: 'wall' },
    { id: 'chain', name: 'Zlatý řetěz', price: 14, slot: 'neck' }, { id: 'ball', name: 'Disco koule', price: 16, slot: 'ceiling' }, { id: 'smoke', name: 'Kouřostroj', price: 18, slot: 'floor' }, { id: 'stack', name: 'Sound system', price: 20, slot: 'speakers' },
    { id: 'goldphones', name: 'Zlatá sluchátka', price: 24, slot: 'phones' }, { id: 'lasers', name: 'Lasery', price: 26, slot: 'lights' }, { id: 'openair', name: 'Open air pod hvězdami', price: 30, slot: 'back' }, { id: 'crowd', name: 'Plný parket', price: 35, slot: 'front' }];
  const item = id => SHOP.find(x => x.id === id), balance = () => Math.max(0, F.got - F.own.reduce((s, id) => s + (item(id) ? item(id).price : 0), 0));
  function wear(id, yes = !F.on.includes(id)) { const s = item(id).slot; F.on = F.on.filter(x => item(x) && item(x).slot !== s); if (yes) F.on.push(id); A.save(); }
  function buy(id) { const x = item(id); if (!x || F.own.includes(id) || balance() < x.price) return false; F.own.push(id); wear(id, true); return true; }

  /* review: what was right comes back later, what was wrong comes back tomorrow */
  const find = key => { const [n, i] = key.split('.'), q = NODES.find(x => x.id === n), e = q && q.ex[i]; return e && !/^(mission|bank|setup)$/.test(e.k) ? { e, key } : null; };
  function box(key, ok) { if (!find(key)) return; const b = F.box[key] || [0, 0], n = ok ? Math.min(5, b[0] + 1) : 1; F.box[key] = [n, now() + WAIT[n]]; }
  function due() { const d = now(); return Object.keys(F.box).filter(k => F.box[k][1] <= d && find(k)).sort((a, b) => F.box[a][1] - F.box[b][1] || F.box[a][0] - F.box[b][0]); }
  const tomorrow = () => Object.values(F.box).filter(b => b[1] <= now() + 1).length;
  /* for a review: what is due, otherwise the weakest places */
  const reviewList = n => { const d = due(); return (d.length ? d : Object.keys(F.box).filter(find).sort((a, b) => F.box[a][0] - F.box[b][0] || F.box[a][1] - F.box[b][1])).slice(0, n).map(find); };

  /* pays for what is newly done; returns a list for the screen */
  function settle() {
    const out = [], t = today(), pay = (n, x) => { F.got += n; out.push({ ...x, n }); }; F.stats.best = Math.max(F.stats.best || 0, G.streak || 0);
    PATH.forEach(u => { const id = u.nodes[0].id; if (!F.units[id] && u.nodes.every(n => G.stars[n.id])) { F.units[id] = now(); pay(PAY.unit, { k: 'unit', t: `Celý blok: ${u.name}` }); } });
    const L = tasks(); L.forEach(q => { if (q.done && !t.paid.includes(q.id)) { t.paid.push(q.id); F.stats.tasks = (F.stats.tasks || 0) + 1; pay(PAY.task, { k: 'task', t: q.t }); } }); if (!t.full && L.length && L.every(q => q.done)) { t.full = 1; F.stats.full = (F.stats.full || 0) + 1; pay(PAY.tasks, { k: 'tasks', t: 'Všechny dnešní úkoly' }); }
    awards().forEach(a => { if (!a.on && a.have >= a.n) { F.awards[a.id] = now(); pay(PAY.award, { k: 'award', t: a.name, a }); } });
    const r = rank(); if (F.rank != null && r.i > F.rank) out.push({ k: 'rank', t: r.name, n: 0 }); F.rank = Math.max(F.rank || 0, r.i); A.save(); return out;
  }

  let combo = 0;
  window.REW = {
    F, RANKS, SHOP, rank, tasks, awards, balance, buy, wear, item, due, box, reviewList, tomorrow, settle, now,
    begin() { combo = 0; }, combo: () => combo,
    /* a clean answer extends the row, a mistake ends it */
    answer(ok) { if (!ok) { combo = 0; return 0; } combo++; bump('right'); F.stats.combo = Math.max(F.stats.combo || 0, combo); const t = today(); t.combo = Math.max(t.combo || 0, combo); return combo; },
    fixed: () => bump('fixed'), mission: () => bump('missions'),
    finish({ kind, clean, xp, away }) { const d = now(); bump('lessons'); if (clean) bump('clean'); if (kind === 'mix') bump('mixes'); if (kind === 'review') bump('reviews'); if (away) bump('back'); F.days[d] = (F.days[d] || 0) + xp; return settle(); },
    /* something done outside a lesson: a set, Freestyle, the sloth, a connected controller */
    did(k, once) { if (once && F.stats[k]) return; bump(k); A.save(); if (!/^#play\//.test(location.hash)) window.CLUB.toast(settle()); },
    /* who already visits the club */
    crew: () => Object.keys(window.CREW).filter(k => window.CREW[k].rank <= rank().i),
    meet(k) { if (F.met[k]) return; F.met[k] = 1; A.save(); window.CLUB.toast(settle()); },
    week() { const d = now(), mon = d - (d + 3) % 7, last = G.day ? (() => { const [y, m, q] = G.day.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, q) / 864e5); })() : -1; return [0, 1, 2, 3, 4, 5, 6].map(i => ({ d: mon + i, on: !!F.days[mon + i] || last === mon + i, now: mon + i === d, past: mon + i < d })); },
    /* from another computer: the better of each, tokens are neither lost nor counted twice */
    merge(o) {
      const ob = v => v && typeof v === 'object' ? v : {}, num = v => typeof v === 'number' && isFinite(v) && v > 0 ? Math.min(Math.floor(v), 1e7) : 0; o = ob(o); F.got = Math.max(F.got, num(o.got));
      for (const k of ['back', 'best', 'clean', 'combo', 'deck', 'fixed', 'free', 'full', 'lessons', 'missions', 'mixes', 'reviews', 'right', 'sets', 'tasks']) { const v = Math.max(F.stats[k] || 0, num(ob(o.stats)[k])); if (v) F.stats[k] = v; }
      AWARDS.forEach(({ id }) => { const v = num(ob(o.awards)[id]); if (v) F.awards[id] = Math.min(F.awards[id] || v, v); }); PATH.forEach(u => { const id = u.nodes[0].id, v = num(ob(o.units)[id]); if (v && !F.units[id]) F.units[id] = v; });
      Object.keys(window.CREW).forEach(k => { if (num(ob(o.met)[k])) F.met[k] = 1; }); const li = v => Array.isArray(v) ? v.filter(x => typeof x === 'string' && item(x)) : []; li(o.own).forEach(x => { if (!F.own.includes(x)) F.own.push(x); }); F.got = Math.max(F.got, F.own.reduce((q, id) => q + item(id).price, 0)); if (!F.on.length) li(o.on).forEach(x => { if (F.own.includes(x)) wear(x, true); });
      for (const k in ob(o.days)) if (/^\d{5}$/.test(k)) F.days[k] = Math.max(F.days[k] || 0, num(o.days[k])); for (const k in ob(o.box)) { const b = o.box[k]; if (/^\w+\.\d+$/.test(k) && find(k) && Array.isArray(b)) { const n = Math.min(5, Math.max(1, num(b[0]))), t = num(b[1]); if (!F.box[k] || F.box[k][1] < t) F.box[k] = [n, Math.min(t, now() + WAIT[n])]; } } F.rank = null;
    }
  };

  /* older progress: whatever is already done counts at once */
  const fresh = !F.v; F.v = 1;
  window.REW.start = () => { if (fresh) { Object.keys(G.weak).forEach(k => { if (!F.box[k]) box(k, false); if (F.box[k]) F.box[k][1] = now(); }); F.rank = rank().i; } const o = settle(); return fresh && o.length ? [{ k: 'old', t: 'Tohle už umíš, tak je to tvoje', n: o.reduce((s, x) => s + x.n, 0), a: (o.find(x => x.a) || {}).a }] : o; };
})();
