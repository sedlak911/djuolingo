/* Přenos postupu souborem: do jiného prohlížeče nebo počítače.
   Soubor: "DJUO1\n", délka hlavičky (4 bajty), hlavička v JSON, za ní hudba jedna za druhou.
   Načtení postup slučuje, nikdy nic neubere. */
(function () {
  'use strict';
  const A = window.APP, S = A.S, GM = window.GAME.G, SO = window.Songs, U = window.SimU, MI = window.FLXMIDI, { h } = window.W, btn = A.btn, MAGIC = 'DJUO1\n', VER = 1;
  const F = ['id', 'name', 'bpm', 't0', 'total', 'drop', 'drop2', 'outro', 'dur', 'ok', 'intro', 'key', 'hot', 'rb', 'file', 'off'], num = (v, d = 0) => typeof v === 'number' && isFinite(v) ? v : d, obj = v => v && typeof v === 'object' ? v : {}, lekci = n => n === 1 ? 'lekce' : n > 1 && n < 5 ? 'lekce' : 'lekcí', songu = n => n === 1 ? 'song' : n > 1 && n < 5 ? 'songy' : 'songů';
  const X = window.SAVE = {};

  X.pack = async withSongs => {
    await SO.ready; const songs = withSongs ? SO.list : [];
    const head = { app: 'DJUOLINGO', v: VER, saved: new Date().toISOString(), progress: S, deck: SO.deck, sub: SO.sub, use: SO.use, vol: U.volume(), flip: MI.flip, notes: window.NOTES.get(), set: opt, songs: songs.map(s => ({ ...Object.fromEntries(F.map(k => [k, s[k]])), wave: [...s.wave], size: s.blob.size, type: s.blob.type })) };
    const j = new TextEncoder().encode(JSON.stringify(head)), n = new DataView(new ArrayBuffer(4)); n.setUint32(0, j.length); return new Blob([MAGIC, n, j, ...songs.map(s => s.blob)]);
  };

  async function read(file) {
    const bad = Error('Tohle není soubor s postupem z DJUOLINGO.'), m = MAGIC.length; if (file.size < m + 4 || await file.slice(0, m).text() !== MAGIC) throw bad; const n = new DataView(await file.slice(m, m + 4).arrayBuffer()).getUint32(0); let d; try { d = JSON.parse(await file.slice(m + 4, m + 4 + n).text()); } catch (e) { throw Error('Soubor je poškozený, ulož ho znovu.'); }
    if (!d || d.app !== 'DJUOLINGO') throw bad; if (d.v > VER) throw Error('Soubor je z novější verze. Stáhni si nejnovější DJUOLINGO.'); let at = m + 4 + n; const songs = Array.isArray(d.songs) ? d.songs : []; songs.forEach(s => { s.at = at; at += num(s.size); }); if (at !== file.size) throw Error('Soubor není celý, ulož ho znovu.'); return { d, songs };
  }

  /* z každého postupu to lepší */
  function merge(o) {
    const p = obj(o.progress);
    const ids = window.CONTENT.LESSONS.map(l => l.id), g = obj(p.game), has = (o, k) => Object.prototype.hasOwnProperty.call(obj(o), k), key = k => /^\w[\w.-]*$/.test(k) && k !== '__proto__'; const before = Object.keys(GM.stars).length;
    window.PATHNODES.forEach(({ id }) => { if (has(g.stars, id)) { const v = Math.max(1, Math.min(3, Math.round(num(g.stars[id], 1)))); GM.stars[id] = Math.max(GM.stars[id] || 0, v); } });
    ids.forEach(id => { if (obj(p.done)[id] === true) S.done[id] = true; if (has(p.step, id)) S.step[id] = Math.max(S.step[id] || 0, Math.floor(Math.max(0, num(p.step[id])))); });
    for (const k in obj(p.task)) if (key(k) && p.task[k] === true) S.task[k] = true; for (const k in obj(p.checks)) if (key(k) && Array.isArray(p.checks[k])) { const a = S.checks[k] = S.checks[k] || []; p.checks[k].slice(0, 60).forEach((v, i) => { a[i] = !!(a[i] || v); }); }
    for (const k in obj(g.weak)) if (key(k) && num(g.weak[k]) > 0) GM.weak[k] = Math.max(GM.weak[k] || 0, num(g.weak[k]));
    GM.xp = Math.max(GM.xp, Math.max(0, Math.round(num(g.xp)))); const t = s => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s || ''); return m ? +new Date(m[1], m[2] - 1, m[3]) : 0; }; const a = t(g.day), b = t(GM.day), st = Math.max(0, Math.round(num(g.streak))); if (a > b) { GM.day = g.day; GM.streak = st; } else if (a && a === b) GM.streak = Math.max(GM.streak, st);
    const my = window.NOTES.get().trim(), nw = typeof o.notes === 'string' ? o.notes.trim().slice(0, 1e5) : ''; if (nw && !my.includes(nw)) window.NOTES.set(my && !nw.includes(my) ? my + '\n\n' + nw : nw);
    A.save(); return Object.keys(GM.stars).length - before;
  }

  X.load = async file => {
    const { d, songs } = await read(file), fresh = k => { try { return localStorage.getItem(k) === null; } catch (e) { return false; } }, map = {}; await SO.ready; const plus = merge(d); let n = 0;
    for (const s of songs) {
      if (!/^s\w+$/.test(s.id) || !(num(s.bpm) >= 100 && s.bpm <= 200) || !(num(s.dur) > 0) || !(num(s.drop, -1) >= 0) || !(num(s.outro) > 0) || !Array.isArray(s.wave)) continue;
      const old = SO.list.find(x => x.id === s.id || (x.name === s.name && x.blob.size === s.size)); if (old) { map[s.id] = old.id; continue; }
      const o = Object.fromEntries(F.map(k => [k, s[k]])); o.name = String(s.name).slice(0, 200); o.t0 = num(s.t0); o.intro = Math.max(0, Math.min(Math.round(num(s.intro)), Math.max(0, s.drop - 8))); o.key = /^(1[0-2]|[1-9])[AB]$/.test(s.key) ? s.key : ''; o.rb = s.rb === true; o.file = typeof s.file === 'string' ? s.file.slice(0, 240) : undefined; o.off = Math.max(-.1, Math.min(.1, num(s.off))); o.hot = Object.fromEntries(Object.entries(obj(s.hot)).filter(([k, v]) => /^[0-7]$/.test(k) && num(v, -1) >= 0)); if (!Object.keys(o.hot).length) delete o.hot; o.wave = Uint8Array.from(s.wave); o.blob = new Blob([await file.slice(s.at, s.at + s.size).arrayBuffer()], { type: String(s.type || '') }); SO.list.push(o); await SO.save(o); map[s.id] = s.id; n++;
    }
    if (!SO.deck.some(Boolean) && Array.isArray(d.deck)) SO.setDeck([0, 1].map(i => { const c = d.deck[i]; return typeof c !== 'string' ? null : c.startsWith('c:') ? (window.Synth.TRACKS[c.slice(2)] ? c : null) : map[c] || null; }));
    if (fresh('dj-vol') && typeof d.vol === 'number') U.volume(num(d.vol, 35)); if (fresh('flx4-tempo') && d.flip === true) MI.setFlip(true); if (fresh(KEY) && d.set) ['sfx', 'calm'].forEach(k => { if (typeof d.set[k] === 'boolean') window.SET.set(k, d.set[k]); }); if (n) try { navigator.storage.persist(); } catch (e) {}
    for (const c in obj(d.sub)) if (window.Synth.TRACKS[c.slice(2)] && map[d.sub[c]] && !SO.sub[c]) SO.setSub(c, map[d.sub[c]]); for (const r in obj(d.use)) if (window.CONTENT.rec(r) && Array.isArray(d.use[r]) && !SO.use[r]) [0, 1].forEach(i => { const id = map[d.use[r][i]]; if (id) SO.setUse(r, i, id); });
    return { lessons: Object.keys(GM.stars).length, plus, songs: n, kept: SO.persistent };
  };

  /* ---- nastavení ---- */
  const KEY = 'dj-set', opt = { sfx: true, calm: false, lead: 4 }; try { Object.assign(opt, JSON.parse(localStorage.getItem(KEY))); } catch (e) {} const look = () => document.body.classList.toggle('calm', !!opt.calm); look();
  window.SET = { get: k => opt[k], set(k, v) { opt[k] = v; try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e) {} look(); } };
  function options(p) {
    const g = h('div', 'set-g'), row = (t, d, el) => { const r = h('div', 'set-r'), x = h('div'); x.append(h('b', '', t), h('span', '', d)); r.append(x, el); g.append(r); return el; };
    const pick = (items, cur, f) => { const s = h('div', 'fs-s'); items.forEach(([v, t]) => { const b = btn(t, '', () => { [...s.children].forEach(q => q.setAttribute('aria-pressed', q === b)); f(v); }); if (/^(cs|en)$/.test(v)) b.dataset.raw = 1; b.setAttribute('aria-pressed', v === cur); s.append(b); }); return s; }, yes = (cur, f) => pick([[true, 'Zapnuto'], [false, 'Vypnuto']], !!cur, f);
    row('Jazyk', 'Přepne celou appku. Názvy tracků zůstanou.', pick([['en', 'English'], ['cs', 'Čeština']], window.I18N.lang, l => { if (l !== window.I18N.lang) window.I18N.set(l); }));
    row('Zvuky cvičení', 'Cinknutí při správné a špatné odpovědi.', yes(opt.sfx, v => window.SET.set('sfx', v)));
    row('Méně animací', 'Klidnější obrazovka. Vlny a ukázky se hýbou dál.', yes(opt.calm, v => window.SET.set('calm', v)));
    row('Obrátit TEMPO', 'Zapni, když slider na obrazovce jezdí opačně než na pultu.', yes(MI.flip, v => MI.setFlip(v))); p.append(g);
  }

  window.PAGES.nastaveni = () => {
    const p = h('div', 'page wide sav'); p.append(h('h1', '', 'Nastavení')); options(p); p.append(h('h2', 'sav-h', 'Přenést postup'), h('p', 'lead', 'Novou verzi stačí otevřít ve stejném prohlížeči, postup v ní bude sám. Soubor potřebuješ pro jiný prohlížeč nebo jiný počítač.')); A.main.replaceChildren(p); let dead = false;
    const g = h('div', 'sav-g'), a = h('section', 'card'), b = h('section', 'card'); g.append(a, b); p.append(g);
    const n = Object.keys(GM.stars).length, note = h('p', 'sav-n'), lab = h('label', 'chk'), c = h('input'), ct = h('span'); c.type = 'checkbox'; c.checked = true; lab.append(c, ct); lab.hidden = true;
    const out = btn('Uložit do souboru', 'pri huge', async () => { out.disabled = true; try { const f = await X.pack(!lab.hidden && c.checked), d = new Date(), l = h('a'); l.href = URL.createObjectURL(f); l.download = `DJUOLINGO ${window.T('postup')} ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.djuo`; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 60000); note.textContent = 'Hotovo, soubor hledej ve Stažených souborech.'; note.className = 'sav-n good'; } catch (e) { note.textContent = 'Soubor se nepodařilo vytvořit. Zkus to bez songů.'; note.className = 'sav-n bad'; } out.disabled = false; }); note.setAttribute('role', 'status');
    a.append(h('h2', '', '1. Tady ulož'), h('p', '', `Máš ${n} ${lekci(n)} a ${GM.xp} XP.`), lab, out, note);
    SO.ready.then(() => { if (dead || !SO.list.length) return; const k = SO.list.length, mb = SO.list.reduce((q, s) => q + s.blob.size, 0) / 1e6; ct.textContent = `I s mými songy (${k} ${songu(k)}, ${mb < 10 ? mb.toFixed(1).replace('.', ',') : Math.round(mb)} MB)`; lab.hidden = false; });
    const file = h('input'), res = h('p', 'sav-n'); file.type = 'file'; file.accept = '.djuo'; file.hidden = true; res.setAttribute('role', 'status'); const inn = btn('Načíst soubor', 'huge', () => file.click()), take = async f => { if (!f || inn.disabled) return; inn.disabled = true; res.className = 'sav-n'; res.textContent = 'Načítám…'; try { const r = await X.load(f); if (dead) return; res.className = 'sav-n good'; res.textContent = `Hotovo! Máš ${r.lessons} ${lekci(r.lessons)} a ${GM.xp} XP${r.songs ? `, ${r.songs === 1 ? 'přibyl' : r.songs < 5 ? 'přibyly' : 'přibylo'} ${r.songs} ${songu(r.songs)}` : ''}.${r.kept ? '' : ' Songy si ale prohlížeč neumí zapamatovat, po zavření zmizí.'}`; if (!go.isConnected) b.append(go); } catch (e) { if (dead) return; res.className = 'sav-n bad'; res.textContent = e.message; } inn.disabled = false; }, go = btn('Jdeme trénovat', 'pri', () => A.go(''));
    file.onchange = () => { take(file.files[0]); file.value = ''; }; b.append(h('h2', '', '2. Jinde načti'), h('p', '', 'Otevři DJUOLINGO tam, kam postup chceš, a vyber uložený soubor. Co už tam máš, zůstane.'), file, inn, res);
    const over = e => e.preventDefault(), drop = e => { e.preventDefault(); take(e.dataTransfer.files[0]); }; addEventListener('dragover', over); addEventListener('drop', drop); return () => { dead = true; removeEventListener('dragover', over); removeEventListener('drop', drop); };
  };
})();
