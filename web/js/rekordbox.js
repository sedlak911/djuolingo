/* A rekordbox collection (File > Export Collection in xml format): BPM, grid, key and hot cues for songs with the same file name. */
(function () {
  'use strict';
  const G = window.Songs, KEY = 'dj-rb', RB = window.RB = { list: [] }; try { RB.list = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const CAM = { 'G#m': '1A', Abm: '1A', B: '1B', 'D#m': '2A', Ebm: '2A', 'F#': '2B', Gb: '2B', 'A#m': '3A', Bbm: '3A', Db: '3B', 'C#': '3B', Fm: '4A', Ab: '4B', 'G#': '4B', Cm: '5A', Eb: '5B', 'D#': '5B', Gm: '6A', Bb: '6B', 'A#': '6B', Dm: '7A', F: '7B', Am: '8A', C: '8B', Em: '9A', G: '9B', Bm: '10A', D: '10B', 'F#m': '11A', Gbm: '11A', A: '11B', 'C#m': '12A', Dbm: '12A', E: '12B' };
  const key = t => { t = (t || '').trim(); const m = /^0?(1[0-2]|[1-9])\s*([ABab])$/.exec(t); return m ? m[1] + m[2].toUpperCase() : CAM[t.replace(/\s*(min|minor)$/i, 'm').replace(/\s*(maj|major)$/i, '')] || ''; };
  const base = p => p.split(/[\\/]/).pop(), stem = n => n.replace(/\.[^.]+$/, '').normalize('NFC').toLowerCase().trim(), n = v => { const x = parseFloat(v); return isFinite(x) ? x : null; };
  const INFO = ['Artist', 'Album', 'Genre', 'Year', 'Comments', 'Rating', 'Label', 'Remixer', 'Composer', 'Grouping', 'Mix', 'Colour', 'Tonality'];
  RB.parse = text => {
    const d = new DOMParser().parseFromString(text, 'text/xml'); if (d.querySelector('parsererror') || !d.querySelector('DJ_PLAYLISTS')) throw Error('Tohle není kolekce z rekordboxu.'); const out = [];
    d.querySelectorAll('COLLECTION > TRACK').forEach(e => {
      let loc = e.getAttribute('Location') || ''; try { loc = decodeURIComponent(loc); } catch (x) {} loc = loc.replace(/^file:\/\/(localhost)?\//i, ''); if (!loc) return; const dur = n(e.getAttribute('TotalTime')) || 0, T = [...e.querySelectorAll('TEMPO')].map(t => ({ at: n(t.getAttribute('Inizio')), bpm: n(t.getAttribute('Bpm')), b: n(t.getAttribute('Battito')) || 1 })).filter(t => t.at != null && t.bpm > 0); let best = null; T.forEach((t, i) => { const len = (T[i + 1] ? T[i + 1].at : Math.max(dur, t.at + 1)) - t.at; if (!best || len > best.len) best = { ...t, len }; });
      const cues = [...e.querySelectorAll('POSITION_MARK')].map(p => ({ n: parseInt(p.getAttribute('Num'), 10), at: n(p.getAttribute('Start')), name: p.getAttribute('Name') || '', ...(p.getAttribute('End') ? { e: n(p.getAttribute('End')) } : {}), ...(p.hasAttribute('Red') ? { c: ['Red', 'Green', 'Blue'].map(k => n(p.getAttribute(k)) || 0) } : {}) })).filter(c => c.at != null && c.n >= -1 && c.n < 8); const x = {}; INFO.forEach(k => { const v = e.getAttribute(k); if (v && v !== '0') x[k] = v; }); out.push({ f: base(loc), dir: loc.slice(0, Math.max(0, loc.length - base(loc).length - 1)), title: e.getAttribute('Name') || '', key: key(e.getAttribute('Tonality')), g: best && { at: best.at, bpm: best.bpm, b: best.b }, c: cues, x, ...(T.length > 1 ? { T } : {}) });
    }); if (!out.length) throw Error('V kolekci nejsou žádné tracky.'); return out;
  };
  RB.load = text => { RB.list = RB.parse(text); try { localStorage.setItem(KEY, JSON.stringify(RB.list)); } catch (e) {} return RB.list; };
  RB.find = s => RB.list.find(t => stem(t.f) === stem(s.name + '.x'));
  RB.apply = async s => {
    const t = RB.find(s); if (!t) return false; let off = 0;
    if (t.key) { s.key = t.key; s.kd = false; }
    if (t.g) {
      let bpm = t.g.bpm, d0 = t.g.at - (t.g.b - 1) * 60 / bpm; while (bpm < 120) bpm *= 2; while (bpm > 200) bpm /= 2; const bt = 60 / bpm, bar = bt * 4;
      /* rekordbox and the browser may read an MP3 a few tens of ms apart: the offset is found from the drums */
      if (Math.abs(bpm - s.bpm) < .12) { const q = (s.t0 - d0) / bt, f = (q - Math.round(q)) * bt; if (Math.abs(f) < .06) off = f; }
      d0 += off; let t0 = d0 - Math.round((d0 - s.t0) / bar) * bar; while (t0 < -.02) t0 += bar; s.bpm = Math.round(bpm * 100) / 100; s.t0 = Math.max(0, t0); await G.regrid(s);
    }
    const hot = {}, B = 240 / s.bpm, as = c => Math.round((c.at + off - s.t0) / B); t.c.forEach(c => { if (c.n >= 0) hot[c.n] = Math.max(0, c.at + off - s.t0); }); if (Object.keys(hot).length) s.hot = hot; else delete s.hot;
    /* named cues also tell the structure */
    const total = Math.floor((s.dur - s.t0) / B), named = re => { const c = t.c.find(c => re.test(c.name)); return c ? as(c) : null; }, d1 = named(/^\s*(1(st|\.)?\s*)?drop\s*1?\s*$/i), d2 = named(/drop\s*2|2(nd|\.)?\s*drop/i), o = named(/outro|mix\s*out/i), i = named(/intro|mix\s*in/i); const w = { drop: d1 ?? s.drop, drop2: d2 ?? s.drop2, outro: o ?? s.outro, intro: i ?? s.intro ?? 0 }; if (w.drop2 != null && w.drop2 < w.drop + 4) w.drop2 = null; if (w.drop >= 1 && w.outro >= (w.drop2 || w.drop) + 4 && w.outro < total) { Object.assign(s, w); s.intro = Math.max(0, Math.min(s.intro, s.drop - 8)); }
    s.rb = true; s.off = off; await G.save(s); return true;
  };
  /* export: XML that rekordbox can load. Whatever came from rekordbox (names, memory cues, loops, colours) goes back unchanged. */
  const esc = t => String(t).replace(/[\u0000-\u001f]/g, ' ').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), at = o => Object.entries(o).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
  const EXT = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/flac': 'flac', 'audio/x-flac': 'flac', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aiff': 'aiff', 'audio/x-aiff': 'aiff' };
  RB.file = s => s.file || `${s.name}.${EXT[s.blob.type] || 'mp3'}`;
  RB.path = (s, dir) => { const t = RB.find(s); if (t && t.dir) return `${t.dir}/${t.f}`; dir = (dir || '').trim().replace(/^"|"$/g, '').replace(/\\/g, '/').replace(/\/+$/, ''); return /^([A-Za-z]:|\/)/.test(dir) ? `${dir}/${RB.file(s)}` : ''; };
  const NAMES = { 0: 'Intro', 1: '16 před dropem', 2: 'Drop', 3: 'Outro', 5: '16 před dropem 2', 6: 'Drop 2' };
  RB.export = (songs, dir) => {
    const COL = window.SimU.CUE_COL, out = [], sec = v => Math.max(0, v).toFixed(3); songs.forEach(s => {
      const p = RB.path(s, dir); if (!p) return; const t = RB.find(s), off = s.off || 0, B = 240 / s.bpm, t0 = s.t0 - off, marks = [], std = { 0: s.intro || 0, 1: Math.max(0, s.drop - 16), 2: s.drop, 3: s.outro, ...(s.drop2 ? { 5: Math.max(0, s.drop2 - 16), 6: s.drop2 } : {}) }, old = t && s.rb ? t.c : [];
      const add = (n, x, name, c, end) => { c = c || (n >= 0 ? [1, 3, 5].map(i => parseInt(COL[n].slice(i, i + 2), 16)) : null); marks.push(`<POSITION_MARK${at({ Name: name || '', Type: end != null ? 4 : 0, Start: sec(x), ...(end != null ? { End: sec(end) } : {}), Num: n, ...(c ? { Red: c[0], Green: c[1], Blue: c[2] } : {}) })}/>`); };
      const hot = {}; for (const k in s.hot || {}) hot[k] = s.hot[k] + t0; for (let n = 0; n < 8; n++) { const o = old.find(c => c.n === n); if (hot[n] != null) { const same = o && Math.abs(o.at - hot[n]) < .03; add(n, same ? o.at : hot[n], same ? o.name : NAMES[n] && Math.abs(hot[n] - t0 - std[n] * B) < .05 ? window.T(NAMES[n]) : '', same ? o.c : null, same ? o.e : null); } else if (std[n] != null && !Object.values(hot).some(x => Math.abs(x - t0 - std[n] * B) < .05)) add(n, t0 + std[n] * B, window.T(NAMES[n])); } old.filter(c => c.n < 0).forEach(c => add(-1, c.at, c.name, c.c, c.e));
      const tempo = t && s.rb && t.T ? t.T.map(q => [q.at, q.bpm, q.b]) : [[t0, s.bpm, 1]], i = p.lastIndexOf('/');
      out.push(`<TRACK${at({ TrackID: out.length + 1, Name: t && t.title || s.name, ...(t && t.x || {}), ...(!(t && t.x && t.x.Tonality) && s.key && !s.kd ? { Tonality: s.key } : {}), TotalTime: Math.round(s.dur), AverageBpm: s.bpm.toFixed(2), Location: 'file://localhost/' + p.replace(/^\//, '').split('/').map((q, k) => k ? encodeURIComponent(q) : encodeURIComponent(q).replace('%3A', ':')).join('/') })}>\n${tempo.map(([a, b, c]) => `<TEMPO${at({ Inizio: sec(a), Bpm: b.toFixed(2), Metro: '4/4', Battito: c })}/>`).concat(marks).join('\n')}\n</TRACK>`);
    });
    return { n: out.length, xml: `<?xml version="1.0" encoding="UTF-8"?>\n<DJ_PLAYLISTS Version="1.0.0">\n<PRODUCT${at({ Name: 'DJUOLINGO', Version: window.VERSION, Company: '' })}/>\n<COLLECTION Entries="${out.length}">\n${out.join('\n')}\n</COLLECTION>\n<PLAYLISTS>\n<NODE Type="0" Name="ROOT" Count="1">\n<NODE Name="DJUOLINGO" Type="1" KeyType="0" Entries="${out.length}">\n${out.map((_, i) => `<TRACK Key="${i + 1}"/>`).join('\n')}\n</NODE>\n</NODE>\n</PLAYLISTS>\n</DJ_PLAYLISTS>\n` };
  };
  /* the most common folder, so that songs are easy to find */
  RB.dir = () => { const c = {}; let b = ''; RB.list.forEach(t => { c[t.dir] = (c[t.dir] || 0) + 1; if (!b || c[t.dir] > c[b]) b = t.dir; }); return b.replace(/\//g, '\\'); };
})();
