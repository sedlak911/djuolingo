/* Learning an unknown controller: the app says what to move and remembers which MIDI message it sent. */
(function () {
  'use strict';
  const { h } = window.W, A = window.APP, MI = window.FLXMIDI, { btn } = A, hx = v => v.toString(16).toUpperCase().padStart(2, '0');
  const two = (id, t) => ['L', 'R'].map((s, i) => [`${s}.${id}`, 'b', `${t} ${i ? 'vpravo' : 'vlevo'}`]), ch = (id, t) => [1, 2].map(n => [id + n, 'k', `${t} ${n}`]);
  const pads = s => 'ABCD'.split('').map((l, i) => [`${s}.pad${i + 1}`, 'b', `Pad ${l} ${s === 'R' ? 'vpravo' : 'vlevo'}`]);
  const STEPS = [...two('play', 'PLAY'), ...pads('L'), ...pads('R'), ['fader1', 'f', 'Fader 1'], ['fader2', 'f', 'Fader 2'], ...ch('low', 'LOW'), ...two('sync', 'SYNC'), ...ch('mid', 'MID'), ...ch('hi', 'HI'), ...ch('trim', 'TRIM'), ...ch('cfx', 'Filtr'),
    ['load1', 'b', 'LOAD 1'], ['load2', 'b', 'LOAD 2'], ['turn', 'r', 'Otočný knoflík na výběr tracků'], ['browse', 'b', 'Stiskni otočný knoflík'], ['L.jog', 'j', 'Kraj levého jogu'], ['R.jog', 'j', 'Kraj pravého jogu'], ['L.tempo', 't', 'TEMPO vlevo'], ['R.tempo', 't', 'TEMPO vpravo'], ['xf', 'k', 'Crossfader'], ...two('cue', 'CUE'), ...two('shift', 'SHIFT'), ...two('beat4', 'Loop na 4 doby'), ['fxon', 'b', 'Zapnutí efektu'], ...two('mode1', 'Režim HOT CUE'), ...two('mode3', 'Režim BEAT JUMP')];
  const SAY = { b: 'Jednou zmáčkni.', k: 'Otoč úplně doleva a pak úplně doprava.', f: 'Stáhni úplně dolů a pak vytáhni úplně nahoru.', t: 'Posuň úplně k sobě a pak úplně od sebe.', r: 'Otoč o kousek po směru hodin.', j: 'Otoč o kousek po směru hodin.' };
  window.LEARN = async (host, done) => {
    const map = { name: MI.name, learned: true, press: {}, abs: {}, lsb: {}, jog: {}, led: {} }; let i = 0, cc = {}, seen = new Set(), wait = false; const n = h('p', 'mk-n'), t = h('h2'), s = h('p', 'lead'), bar = h('div', 'tline'), fill = h('i'), msg = h('p', 'sng-n'), row = h('div', 'row'); msg.setAttribute('role', 'status'); bar.append(fill); host.replaceChildren(n, t, s, bar, msg, row);
    const end = await MI.listen(d => got(d)); if (!end) { t.textContent = 'Pult teď drží jiný program. Zavři rekordbox a zkus to znovu.'; return () => {}; }
    const fin = async () => { end(); await MI.learn(map); done(); }; const skip = btn('Tohle nemám', '', () => { if (!wait) next(); }), back = btn('Zpátky', '', () => { if (!i || wait) return; i--; drop(STEPS[i][0]); show(); }), save = btn('Uložit a hrát', 'pri', fin); row.append(skip, back, save);
    const drop = id => { for (const k of ['press', 'abs', 'lsb']) for (const m in map[k]) if ((map[k][m].id || map[k][m]) === id) { delete map[k][m]; if (k !== 'lsb') seen.delete(m); } for (const m in map.jog) if (map.jog[m].s + '.jog' === id) { delete map.jog[m]; seen.delete(m); } if (id === 'turn' && map.turn) { seen.delete(map.turn.cc); delete map.turn; } };
    function show() { cc = {}; wait = false; n.textContent = `${i + 1} z ${STEPS.length}`; t.textContent = STEPS[i][2]; s.textContent = SAY[STEPS[i][1]]; fill.style.width = i / STEPS.length * 100 + '%'; msg.textContent = i === 14 ? 'Základ máme. Klidně ulož a zbytek douč jindy.' : ''; save.disabled = i < 12; back.disabled = !i; }
    function next() { if (++i >= STEPS.length) { fin(); return; } show(); }
    const ok = () => { wait = true; msg.textContent = 'Mám to!'; setTimeout(next, 450); };
    function got(d) {
      if (wait) return; const [id, k] = STEPS[i], st = d[0] & 0xF0, key = `${hx(st === 0x80 ? d[0] | 0x10 : d[0])}:${hx(d[1])}`; if (k === 'b') { if (st !== 0x90 || !d[2]) return; if (seen.has(key)) { msg.textContent = 'Tohle už znám pod jiným jménem. Zkus jiné tlačítko.'; return; } seen.add(key); map.press[key] = id; if (/play|sync|pad|fxon|cue|beat4/.test(id)) map.led[id] = [parseInt(key.slice(0, 2), 16), d[1]]; ok(); return; }
      if (st !== 0xB0 || seen.has(key)) return; const c = cc[key] = cc[key] || { lo: 127, hi: 0, n: 0, sum: 0 }; c.lo = Math.min(c.lo, d[2]); c.hi = Math.max(c.hi, d[2]); c.n++; c.last = d[2];
      if (k === 'r' || k === 'j') { if (c.n < (k === 'r' ? 1 : 6)) return; const mode = c.lo > 32 && c.hi < 96 ? 'center64' : 'twos', v = mode === 'center64' ? c.last - 64 : c.last < 64 ? c.last : c.last - 128; if (!v) return; seen.add(key); if (k === 'r') map.turn = { cc: key, mode, dir: v > 0 ? 1 : -1 }; else map.jog[key] = { s: id[0], mode, dir: v > 0 ? 1 : -1, ticks: 720 }; ok(); return; }
      if (c.hi - c.lo < 100 || (c.last > 12 && c.last < 115)) return; const no = d[1], hiKey = no >= 32 && no < 64 ? `${hx(d[0])}:${hx(no - 32)}` : null, main = hiKey && cc[hiKey] ? hiKey : key, low = `${main.slice(0, 3)}${hx(parseInt(main.slice(3), 16) + 32)}`, m = cc[main]; if (m.hi - m.lo < 100 || (m.last > 12 && m.last < 115)) return;
      if (map.abs[main]) return; map.abs[main] = { id, invert: k === 't' ? m.last >= 64 : m.last < 64, lsb: parseInt(main.slice(3), 16) < 32 && !!cc[low] }; seen.add(main); if (map.abs[main].lsb) { map.lsb[low] = id; seen.add(low); } ok();
    }
    show(); return end;
  };
})();
