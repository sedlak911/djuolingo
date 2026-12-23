/* Tracks: twelve practice tracks composed by the app's synth.js, and the person's own songs. Songs are analysed here and never leave the device. */
(function () {
  'use strict';
  const S = window.Synth, SR = 44100;

  /* ---- heavy work in a worker, so the music and the page keep going ---- */
  let url;
  function work(job, move = []) {
    url = url || URL.createObjectURL(new Blob([[...S.src, window.Analyser.src].map(f => `(${f})(self);`).join('\n'), `
      onmessage = e => { const { make, x, sr, opt } = e.data;
        if (!make) { postMessage(Analyser.analyse(x, sr, opt)); return; }
        const [l, r] = Synth.render(make), m = new Float32Array(l.length); for (let i = 0; i < m.length; i++) m[i] = (l[i] + r[i]) / 2;
        postMessage({ l, r, wf: Analyser.wave(m, Synth.SR) }, [l.buffer, r.buffer]); };`], { type: 'text/javascript' }));
    return new Promise((ok, no) => { const w = new Worker(url), end = (f, v) => { w.terminate(); f(v); }; w.onmessage = e => end(ok, e.data); w.onerror = e => { e.preventDefault(); end(no, Error(e.message)); }; w.postMessage(job, move); });
  }
  /* decoding needs no permission to play, so it can run before the first touch */
  const decode = ab => new Promise((ok, no) => { const p = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, SR).decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });
  const mono = b => { const o = new Float32Array(b.length), n = Math.min(2, b.numberOfChannels); for (let c = 0; c < n; c++) { const d = b.getChannelData(c); for (let i = 0; i < o.length; i++) o[i] += d[i] / n; } return o; };
  const analyse = (buf, opt) => { const x = mono(buf); return work({ x, sr: buf.sampleRate, opt }, [x.buffer]); };

  /* ---- storage: a database of its own. The list and the files are apart, so that opening the list does not read every file. ---- */
  let db; const idb = () => db || (db = new Promise((ok, no) => { const r = indexedDB.open('djuolingo-mini', 1); r.onupgradeneeded = () => { r.result.createObjectStore('meta', { keyPath: 'id' }); r.result.createObjectStore('data', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const tx = async (stores, mode, f) => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction(stores, mode), q = f(t); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
  /* songs from the big app in the same browser, only for reading */
  async function fromApp() {
    if (!indexedDB.databases || !(await indexedDB.databases()).some(d => d.name === 'djuolingo')) return [];
    return new Promise(ok => { const r = indexedDB.open('djuolingo'); r.onerror = () => ok([]); r.onsuccess = () => { const d = r.result; if (!d.objectStoreNames.contains('songs')) { d.close(); ok([]); return; } const q = d.transaction('songs').objectStore('songs').getAll(); q.onsuccess = () => { d.close(); ok(q.result || []); }; q.onerror = () => { d.close(); ok([]); }; }; });
  }

  const mem = new Map();                                 // files of songs that did not fit into the storage
  const L = window.Library = { songs: [], saved: true };
  L.practice = Object.values(S.TRACKS).map(t => ({ id: 'c:' + t.id, title: t.title, key: t.key, style: t.style, bpm: S.BPM, practice: true }));
  L.ready = (async () => {
    try { L.songs = (await tx(['meta'], 'readonly', t => t.objectStore('meta').getAll())).sort((a, b) => b.added - a.added); } catch (e) { L.saved = false; }
    try { L.songs.push(...(await fromApp()).filter(s => s.blob && s.bpm).map(s => ({ id: 'app:' + s.id, title: s.name, key: s.key || '', bpm: s.bpm, t0: s.t0, m: { total: s.total, intro: s.intro || 0, drop: s.drop, drop2: s.drop2, outro: s.outro }, app: s.blob }))); } catch (e) {}
  })();

  /* cues Start, Build, Drop, Outro, in seconds of the song */
  const cues = (s, len) => { const bar = 240 / s.bpm, at = b => Math.max(0, Math.min(len - 1, s.t0 + b * bar)), c = [s.m.intro, Math.max(s.m.intro, s.m.drop - 16), s.m.drop, s.m.outro].map(at); if (s.own) s.own.forEach((v, i) => { if (v != null) c[i] = Math.min(v, len - 1); }); return c; };
  const parts = m => [['intro', m.intro], ['build', Math.max(0, m.drop - 16)], ['drop', m.drop], ...(m.drop2 && m.drop2 !== m.drop ? [['build', Math.max(m.drop + 1, m.drop2 - 16)], ['drop', m.drop2]] : []), ['outro', m.outro], ['end', m.total]];
  const shape = (s, buf, x) => ({ id: s.id, title: s.title, key: s.key, song: s.practice ? null : s, buf, len: buf.duration, bpm: s.bpm, t0: s.t0 || 0, m: s.m, wf: x.wf, gain: x.gain || 1, cues: cues(s, buf.duration), parts: parts(s.m) });
  L.reshape = t => { const s = t.song; Object.assign(t, { bpm: s.bpm, t0: s.t0, m: s.m, cues: cues(s, t.len), parts: parts(s.m) }); };

  L.load = async id => {
    const p = L.practice.find(t => t.id === id); if (p) { const { l, r, wf } = await work({ make: id.slice(2) }), buf = new AudioBuffer({ length: l.length, numberOfChannels: 2, sampleRate: S.SR }); buf.copyToChannel(l, 0); buf.copyToChannel(r, 1); return shape({ ...p, t0: 0, m: { total: 160, intro: 0, drop: 32, drop2: 96, outro: 128 } }, buf, { wf }); }
    const s = L.songs.find(x => x.id === id); if (s.app) { const buf = await decode(await s.app.arrayBuffer()); return shape(s, buf, await analyse(buf, { bpm: s.bpm, t0: s.t0 })); }
    const d = mem.get(id) || await tx(['data'], 'readonly', t => t.objectStore('data').get(id)); return shape(s, await decode(d.file.slice(0)), { wf: d.wf, gain: s.gain });
  };
  const keep = s => tx(['meta'], 'readwrite', t => t.objectStore('meta').put(s)).catch(() => {});
  L.save = s => s.app || mem.has(s.id) ? null : keep(s);
  /* throws 'format', 'short', 'long', 'big' or 'twice' */
  L.add = async file => {
    if (file.size > 250e6) throw Error('big'); if (L.songs.some(s => s.file === file.name && s.size === file.size)) throw Error('twice');
    let b; try { b = await decode(await file.arrayBuffer()); } catch (e) { throw Error('format'); } if (b.duration < 30) throw Error('short'); if (b.duration > 720) throw Error('long');
    const a = await analyse(b), s = { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: file.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim(), key: '', file: file.name, size: file.size, added: Date.now(), dur: b.duration, bpm: a.bpm, t0: a.t0, m: a.m, gain: a.gain }, d = { id: s.id, file: await file.arrayBuffer(), wf: a.wf };
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); await tx(['meta', 'data'], 'readwrite', t => { t.objectStore('meta').put(s); t.objectStore('data').put(d); }); } catch (e) { mem.set(s.id, d); L.saved = false; }
    L.songs.unshift(s); return s;
  };
  L.remove = async s => { L.songs = L.songs.filter(x => x !== s); mem.delete(s.id); if (!s.app) try { await tx(['meta', 'data'], 'readwrite', t => { t.objectStore('meta').delete(s.id); t.objectStore('data').delete(s.id); }); } catch (e) {} };
  /* a new grid: the tempo around the tapped one, or a given BPM and first beat */
  L.regrid = async (t, opt) => { const a = await analyse(t.buf, { ...opt, quick: true }), s = t.song; Object.assign(s, { bpm: a.bpm, t0: a.t0, m: a.m }); L.reshape(t); L.save(s); };
  /* the same grid moved or with half or double the tempo, without a new analysis */
  L.nudge = (t, { bpm = t.song.bpm, by = 0 }) => { const s = t.song, k = bpm / s.bpm; s.bpm = bpm; if (k !== 1) { s.m = Object.fromEntries(Object.entries(s.m).map(([n, v]) => [n, v == null ? v : Math.round(v * k)])); } s.t0 += by; if (s.t0 < 0) { s.t0 += 240 / bpm; for (const n in s.m) if (s.m[n]) s.m[n]--; } L.reshape(t); L.save(s); };
  L.setCue = (t, i, p) => { const s = t.song; s.own = s.own || [null, null, null, null]; s.own[i] = p; L.reshape(t); L.save(s); };
})();
