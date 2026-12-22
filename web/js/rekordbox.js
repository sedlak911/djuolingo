/* Kolekce z rekordboxu (File > Export Collection in xml format): BPM, grid, key a hot cues k songům se stejným souborem. */
(function () {
  'use strict';
  const G = window.Songs, KEY = 'dj-rb', RB = window.RB = { list: [] }; try { RB.list = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const CAM = { 'G#m': '1A', Abm: '1A', B: '1B', 'D#m': '2A', Ebm: '2A', 'F#': '2B', Gb: '2B', 'A#m': '3A', Bbm: '3A', Db: '3B', 'C#': '3B', Fm: '4A', Ab: '4B', 'G#': '4B', Cm: '5A', Eb: '5B', 'D#': '5B', Gm: '6A', Bb: '6B', 'A#': '6B', Dm: '7A', F: '7B', Am: '8A', C: '8B', Em: '9A', G: '9B', Bm: '10A', D: '10B', 'F#m': '11A', Gbm: '11A', A: '11B', 'C#m': '12A', Dbm: '12A', E: '12B' };
  const key = t => { t = (t || '').trim(); const m = /^0?(1[0-2]|[1-9])\s*([ABab])$/.exec(t); return m ? m[1] + m[2].toUpperCase() : CAM[t.replace(/\s*(min|minor)$/i, 'm').replace(/\s*(maj|major)$/i, '')] || ''; };
  const base = p => p.split(/[\\/]/).pop(), stem = n => n.replace(/\.[^.]+$/, '').normalize('NFC').toLowerCase().trim(), n = v => { const x = parseFloat(v); return isFinite(x) ? x : null; };
  RB.parse = text => {
    const d = new DOMParser().parseFromString(text, 'text/xml'); if (d.querySelector('parsererror') || !d.querySelector('DJ_PLAYLISTS')) throw Error('Tohle není kolekce z rekordboxu.'); const out = [];
    d.querySelectorAll('COLLECTION > TRACK').forEach(e => {
      let loc = e.getAttribute('Location') || ''; try { loc = decodeURIComponent(loc); } catch (x) {} loc = loc.replace(/^file:\/\/(localhost)?\//i, ''); if (!loc) return; const dur = n(e.getAttribute('TotalTime')) || 0, T = [...e.querySelectorAll('TEMPO')].map(t => ({ at: n(t.getAttribute('Inizio')), bpm: n(t.getAttribute('Bpm')), b: n(t.getAttribute('Battito')) || 1 })).filter(t => t.at != null && t.bpm > 0); let best = null; T.forEach((t, i) => { const len = (T[i + 1] ? T[i + 1].at : Math.max(dur, t.at + 1)) - t.at; if (!best || len > best.len) best = { ...t, len }; });
      const cues = [...e.querySelectorAll('POSITION_MARK')].map(p => ({ n: parseInt(p.getAttribute('Num'), 10), at: n(p.getAttribute('Start')), name: p.getAttribute('Name') || '' })).filter(c => c.at != null && c.n >= -1 && c.n < 8); out.push({ f: base(loc), dir: loc.slice(0, Math.max(0, loc.length - base(loc).length - 1)), title: e.getAttribute('Name') || '', key: key(e.getAttribute('Tonality')), g: best && { at: best.at, bpm: best.bpm, b: best.b }, c: cues });
    }); if (!out.length) throw Error('V kolekci nejsou žádné tracky.'); return out;
  };
  RB.load = text => { RB.list = RB.parse(text); try { localStorage.setItem(KEY, JSON.stringify(RB.list)); } catch (e) {} return RB.list; };
  RB.find = s => RB.list.find(t => stem(t.f) === stem(s.name + '.x'));
  RB.apply = async s => {
    const t = RB.find(s); if (!t) return false; let off = 0;
    if (t.key) s.key = t.key;
    if (t.g) {
      let bpm = t.g.bpm, d0 = t.g.at - (t.g.b - 1) * 60 / bpm; while (bpm < 120) bpm *= 2; while (bpm > 200) bpm /= 2; const bt = 60 / bpm, bar = bt * 4;
      /* rekordbox a prohlížeč mohou MP3 číst o pár desítek ms jinak: posun se pozná z bicích */
      if (Math.abs(bpm - s.bpm) < .12) { const q = (s.t0 - d0) / bt, f = (q - Math.round(q)) * bt; if (Math.abs(f) < .06) off = f; }
      d0 += off; let t0 = d0 - Math.round((d0 - s.t0) / bar) * bar; while (t0 < -.02) t0 += bar; s.bpm = Math.round(bpm * 100) / 100; s.t0 = Math.max(0, t0); await G.regrid(s);
    }
    const hot = {}, B = 240 / s.bpm, as = c => Math.round((c.at + off - s.t0) / B); t.c.forEach(c => { if (c.n >= 0) hot[c.n] = Math.max(0, c.at + off - s.t0); }); if (Object.keys(hot).length) s.hot = hot; else delete s.hot;
    /* pojmenované cues řeknou i stavbu */
    const total = Math.floor((s.dur - s.t0) / B), named = re => { const c = t.c.find(c => re.test(c.name)); return c ? as(c) : null; }, d1 = named(/^\s*(1(st|\.)?\s*)?drop\s*1?\s*$/i), d2 = named(/drop\s*2|2(nd|\.)?\s*drop/i), o = named(/outro|mix\s*out/i), i = named(/intro|mix\s*in/i); const w = { drop: d1 ?? s.drop, drop2: d2 ?? s.drop2, outro: o ?? s.outro, intro: i ?? s.intro ?? 0 }; if (w.drop2 != null && w.drop2 < w.drop + 4) w.drop2 = null; if (w.drop >= 1 && w.outro >= (w.drop2 || w.drop) + 4 && w.outro < total) { Object.assign(s, w); s.intro = Math.max(0, Math.min(s.intro, s.drop - 8)); }
    s.rb = true; await G.save(s); return true;
  };
  /* nejčastější složka, ať se songy dobře hledají */
  RB.dir = () => { const c = {}; let b = ''; RB.list.forEach(t => { c[t.dir] = (c[t.dir] || 0) + 1; if (!b || c[t.dir] > c[b]) b = t.dir; }); return b.replace(/\//g, '\\'); };
})();
