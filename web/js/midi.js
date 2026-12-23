/* Connection to a real controller over Web MIDI (Chrome, Edge). The FLX4 is described here, others are in controllers.js, or the user teaches them to the app (learn.js).
   Messages from another controller are translated to the control ids of the FLX4; boards.js draws the controller that is connected.
   The message numbers follow the publicly documented MIDI interface of the FLX4. */
(function () {
  'use strict';
  const M = window.FLXMIDI = { state: 'off', name: '', phys: {}, view: null, last: '', listeners: new Set(), stateFns: new Set(), flip: false };
  let acc, inp, out, alive, blinkT, blinkOn = false, blinkIds = [], leds = {}, msb = {}, lsbT = {}, sh = { L: false, R: false }, fx = { 1: false, 2: false };
  try { M.flip = localStorage.getItem('flx4-tempo') === '1'; } catch (e) {}
  M.setFlip = v => { M.flip = v; try { localStorage.setItem('flx4-tempo', v ? '1' : '0'); } catch (e) {} };
  const setState = s => { M.state = s; M.stateFns.forEach(f => f(s)); };

  const BTN = { 0x0B: 'play', 0x0C: 'cue', 0x58: 'sync', 0x10: 'in', 0x11: 'out', 0x4D: 'beat4', 0x51: 'callL', 0x53: 'callR', 0x1B: 'mode1', 0x1E: 'mode2', 0x20: 'mode3', 0x22: 'mode4' };
  const BTNS = { 0x0E: 'play', 0x48: 'cue', 0x60: 'sync', 0x4C: 'in', 0x4E: 'out', 0x50: 'beat4', 0x3E: 'callL', 0x3D: 'callR', 0x69: 'mode1', 0x6B: 'mode2', 0x6D: 'mode3', 0x6F: 'mode4' };
  const FXB = { 0x63: 'fxsel', 0x64: 'fxsel', 0x4A: 'beatL', 0x4B: 'beatR', 0x47: 'fxon', 0x43: 'fxon' };
  const CC = { 0: { 0: 'L.tempo', 4: 'trim1', 7: 'hi1', 11: 'mid1', 15: 'low1', 19: 'fader1' }, 1: { 0: 'R.tempo', 4: 'trim2', 7: 'hi2', 11: 'mid2', 15: 'low2', 19: 'fader2' }, 4: { 2: 'depth' }, 6: { 12: 'hpmix', 23: 'cfx1', 24: 'cfx2', 31: 'xf' } };

  function emit(type, id, v, o) {
    M.last = id; if (M.view && !M.view.svg.isConnected) M.view = null;
    const vw = M.view; M.listeners.forEach(f => f(type, id, v, o || {})); if (vw && vw === M.view) vw.external(type, id, v, o || {});
  }
  function value(id, full) { let v = /^fader/.test(id) ? full / 16383 : full / 8192 - 1; if (id === 'depth') v = full / 8192 - 1; if (/tempo$/.test(id) && M.flip) v = -v; v = Math.max(-1, Math.min(1, v)); if (Math.abs(v) < .012 && !/^fader/.test(id)) v = 0; const old = M.phys[id]; M.phys[id] = v; if (old === undefined || Math.abs(old - v) > .0005) emit('value', id, v, { first: old === undefined, prev: old }); }

  const knob = o => { if (sh.L || sh.R || (o && o.shift)) emit('help'); else return true; };
  const turn = (dir, shifted) => { if (shifted || sh.L || sh.R) { emit('nav', 'browse', dir); return; } emit('turn', 'browse', dir); emit('press', 'browse', null, { turn: true }); emit('release', 'browse'); };
  /* another controller: map = { press, shift, abs, pads, jog, touch, turn, led, fxch, four }, keys are "status:number" in hex; four = it has decks 3 and 4, which the app does not use */
  const hex = v => v.toString(16).toUpperCase().padStart(2, '0'), rel = (m, x) => (m === 'center64' ? x - 64 : x < 64 ? x : x - 128);
  function other(map, d) {
    const st = d[0] & 0xF0, x = d[2]; if (st === 0x90 || st === 0x80) {
      const on = st === 0x90 && x > 0, k = `${hex(0x90 | d[0] & 0x0F)}:${hex(d[1])}`, t = on ? 'press' : 'release'; if (map.touch && map.touch[k]) { emit('touch', map.touch[k] + '.jog', on); return; }
      if (map.fxch && k in map.fxch) { if (on) emit('switch', 'fxch', map.fxch[k]); return; } if (map.four && on && (d[0] & 0x0F) > 1 && (d[0] & 0x0F) < 4 && (d[1] === 0x0B || d[1] === 0x0C || d[1] === 0x58)) { emit('deck34'); return; }
      for (const [s, base, S, bank, shifted] of map.pads || []) if (s === k.slice(0, 2) && d[1] >= base && d[1] < base + 8) { emit(t, `${S}.pad${d[1] - base + 1}`, null, { shift: !!shifted || sh[S], bank }); return; }
      const id = map.press[k], sid = !id && map.shift && map.shift[k]; if (id || sid) { const i = id || sid, m = /^([LR])\.shift$/.exec(i); if (m) { sh[m[1]] = on; emit(t, i, null, { held: true }); return; } if (i === 'browse' && on && !knob({ shift: !!sid })) return; emit(t, i, null, { shift: !!sid || /^[LR]/.test(i) && sh[i[0]], bank: 0 }); return; }
      return;
    }
    if (st !== 0xB0) return; const k = `${hex(d[0])}:${hex(d[1])}`; if (map.turn && (map.turn.cc === k || map.turn.shift === k)) { const v = rel(map.turn.mode, x) * (map.turn.dir || 1); if (v) turn(v > 0 ? 1 : -1, map.turn.shift === k); return; }
    const j = map.jog && map.jog[k]; if (j) { emit('jog', j.s + '.jog', rel(j.mode, x) * (j.dir || 1) * Math.PI * 2 / (j.ticks || 720) * (j.fast ? 6 : 1), { top: !!j.top }); return; }
    const a = map.abs[k]; if (a) { const id = a.id, put = v => value(id, a.invert ? 16383 - v : v); msb[id] = x; clearTimeout(lsbT[id]); if (a.lsb) lsbT[id] = setTimeout(() => put(Math.round(x / 127 * 16383)), 12); else put(Math.round(x / 127 * 16383)); return; }
    const l = map.lsb && map.lsb[k]; if (l && msb[l] !== undefined) { clearTimeout(lsbT[l]); const v = (msb[l] << 7) + x, inv = Object.values(map.abs).find(q => q.id === l).invert; value(l, inv ? 16383 - v : v); }
  }
  M.raw = null;
  M.handle = function (d) {
    if (M.raw) { M.raw(d); return; } if (M.map) { other(M.map, d); return; }
    const st = d[0] & 0xF0, ch = d[0] & 0x0F, n = d[1], x = d[2];
    if (st === 0x90 || st === 0x80) {
      const on = st === 0x90 && x > 0, t = on ? 'press' : 'release';
      if (ch < 2) { const S = ch ? 'R' : 'L';
        if (n === 0x3F) { sh[S] = on; emit(on ? 'press' : 'release', S + '.shift', null, { held: true }); return; }
        if (n === 0x54 || n === 0x68) { emit(t, 'ch' + (ch + 1)); return; }
        if (n === 0x5C) { if (on) emit('master', S + '.sync'); return; }
        if (n === 0x36 || n === 0x67) { emit('touch', S + '.jog', on); return; }
        if (BTN[n]) emit(t, `${S}.${BTN[n]}`, null, { shift: false }); else if (BTNS[n]) emit(t, `${S}.${BTNS[n]}`, null, { shift: true }); return; }
      if (ch >= 7 && ch <= 10) { emit(t, `${ch < 9 ? 'L' : 'R'}.pad${(n & 7) + 1}`, null, { shift: ch === 8 || ch === 10, bank: n >> 4 }); return; }
      if (ch === 4 || ch === 5) {
        if (n === 0x10 || n === 0x11 || n === 0x14) { if (n === 0x14) fx[1] = fx[2] = on; else fx[n - 0x0F] = on; const v = fx[1] && fx[2] ? 2 : fx[2] ? 1 : fx[1] ? 0 : null; if (v != null) emit('switch', 'fxch', v); return; }
        if (FXB[n]) emit(t, FXB[n], null, { shift: n === 0x64 || n === 0x43 }); return; }
      if (ch === 6) { const id = { 0x41: 'browse', 0x42: 'browse', 0x46: 'load1', 0x47: 'load2' }[n]; if (id && (id !== 'browse' || !on || knob({ shift: n === 0x42 }))) emit(t, id); }
      return;
    }
    if (st !== 0xB0) return;
    if (ch < 2 && (n === 0x21 || n === 0x22 || n === 0x23 || n === 0x29)) { emit('jog', (ch ? 'R' : 'L') + '.jog', (x - 64) * Math.PI * 2 / 720 * (n === 0x29 ? 6 : 1), { top: n === 0x22 }); return; }
    if (ch === 6 && (n === 0x40 || n === 0x64)) { turn(x < 64 ? 1 : -1, n === 0x64); return; }
    const map = CC[ch]; if (!map) return;
    if (map[n]) { const id = map[n]; msb[id] = x; clearTimeout(lsbT[id]); lsbT[id] = setTimeout(() => value(id, Math.round(x / 127 * 16383)), 12); }
    else if (map[n - 32]) { const id = map[n - 32]; if (msb[id] === undefined) return; clearTimeout(lsbT[id]); value(id, (msb[id] << 7) + x); }
  };

  /* ---- lights on the controller ---- */
  let LED = {}; const LED4 = LED; ['L', 'R'].forEach((S, c) => { for (const n in BTN) if (![0x51, 0x53].includes(+n)) LED[`${S}.${BTN[n]}`] = [0x90 + c, +n]; for (let i = 0; i < 8; i++) LED[`${S}.pad${i + 1}`] = [c ? 0x99 : 0x97, i]; }); LED.ch1 = [0x90, 0x54]; LED.ch2 = [0x91, 0x54]; LED.fxon = [0x94, 0x47];
  const tx = a => { try { if (out && M.state === 'on') out.send(a); } catch (e) {} };
  M.led = (id, on) => { if (!LED[id]) return; on = !!on; if (leds[id] === on) return; leds[id] = on; if (!blinkIds.includes(id)) tx([...LED[id], on ? 127 : 0]); };
  M.blink = ids => { blinkIds.forEach(id => { if (!ids.includes(id)) tx([...LED[id], leds[id] ? 127 : 0]); }); blinkIds = ids.filter(id => LED[id]); };
  M.dark = () => { M.blink([]); for (const id in LED) { leds[id] = false; tx([...LED[id], 0]); } };

  /* ---- connection ---- */
  M.supported = () => !!navigator.requestMIDIAccess;
  async function pick() {
    if (!acc) return;
    const all = m => [...m.values()].filter(p => p.state !== 'disconnected' && !/through|loopback|synth/i.test(p.name || '')), four = p => /FLX4/i.test(p.name || ''), own = M.learned(), prof = p => own.find(q => q.name === p.name) || (four(p) ? null : (window.CONTROLLERS || []).find(q => new RegExp(q.match, 'i').test(p.name || ''))), ins = all(acc.inputs);
    const i = ins.find(four) || ins.find(prof), map = i ? prof(i) || null : null, f = m => all(m).find(p => p.name === i.name) || all(m).find(p => four(i) ? four(p) : map && map.match && new RegExp(map.match, 'i').test(p.name)); M.other = i ? null : ins[0] || null;
    if (!i && M.other) { if (inp) inp.onmidimessage = null; inp = out = null; M.map = null; stop(); M.name = M.other.name; setState('other'); return; }
    if (!i) { if (inp) inp.onmidimessage = null; inp = out = null; stop(); setState('none'); return; }
    if (inp && inp.id === i.id && M.state === 'on' && M.map === map) return;
    try { await i.open(); } catch (e) { inp = null; setState('busy'); return; }
    inp = i; out = f(acc.outputs) || null; if (out) { try { await out.open(); } catch (e) { out = null; } } M.name = i.name; M.map = map; LED = map ? map.led || {} : LED4; sh = { L: false, R: false }; M.phys = {}; leds = {}; inp.onmidimessage = e => M.handle(e.data); setState('on');
    stop(); if (map && map.init) map.init.forEach(a => { if (a[0] !== 0xF0 || acc.sysexEnabled) tx(a); }); const ping = () => { if (!map && acc.sysexEnabled) tx([0xF0, 0x00, 0x40, 0x05, 0x00, 0x00, 0x04, 0x05, 0x00, 0x50, 0x02, 0xF7]); }; ping(); alive = setInterval(ping, 200);
    blinkT = setInterval(() => { blinkOn = !blinkOn; blinkIds.forEach(id => tx([...LED[id], blinkOn ? 127 : 0])); }, 260);
  }
  /* learned controllers: [{ name, press, abs, … }] */
  M.learned = () => { try { return JSON.parse(localStorage.getItem('dj-midi')) || []; } catch (e) { return []; } };
  M.learn = map => { const L = M.learned().filter(q => q.name !== map.name).concat(map); try { localStorage.setItem('dj-midi', JSON.stringify(L)); } catch (e) {} return pick(); };
  M.unlearn = name => { try { localStorage.setItem('dj-midi', JSON.stringify(M.learned().filter(q => q.name !== name))); } catch (e) {} return pick(); };
  /* while learning, listen to raw messages; returns a function that ends it */
  M.listen = async f => { const p = M.state === 'on' ? null : M.other; if (p) { try { await p.open(); } catch (e) { return null; } p.onmidimessage = e => M.handle(e.data); } M.raw = f; return () => { M.raw = null; if (p && inp !== p) p.onmidimessage = null; }; };
  function stop() { clearInterval(alive); clearInterval(blinkT); }
  M.connect = async function () {
    if (!M.supported()) { setState('unsupported'); return; } setState('wait');
    try { try { acc = await navigator.requestMIDIAccess({ sysex: true }); } catch (e) { acc = await navigator.requestMIDIAccess(); } } catch (e) { setState('denied'); return; }
    acc.onstatechange = () => pick(); await pick(); if (M.state === 'on') try { localStorage.setItem('flx4-auto', '1'); } catch (e) {}
  };
  M.fake = map => { M.phys = {}; M.map = map || null; M.name = map ? map.name : 'test'; setState('on'); };
  addEventListener('pagehide', () => { if (M.state === 'on') M.dark(); });
  // The second time it connects by itself, if it already has permission.
  M.auto = async () => { try { if (localStorage.getItem('flx4-auto') !== '1' || !M.supported()) return; const p = await navigator.permissions.query({ name: 'midi', sysex: true }); if (p.state === 'granted') M.connect(); } catch (e) {} };
})();
