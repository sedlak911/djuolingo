/* Propojení se skutečným DDJ-FLX4 přes Web MIDI (Chrome, Edge).
   Čísla zpráv odpovídají veřejně popsanému MIDI rozhraní FLX4. */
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

  M.handle = function (d) {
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
      if (ch === 6) { const id = { 0x41: 'browse', 0x42: 'browse', 0x46: 'load1', 0x47: 'load2' }[n]; if (id) emit(t, id); }
      return;
    }
    if (st !== 0xB0) return;
    if (ch < 2 && (n === 0x21 || n === 0x22 || n === 0x23 || n === 0x29)) { emit('jog', (ch ? 'R' : 'L') + '.jog', (x - 64) * Math.PI * 2 / 720 * (n === 0x29 ? 6 : 1), { top: n === 0x22 }); return; }
    if (ch === 6 && n === 0x40) { emit('turn', 'browse', x < 64 ? 1 : -1); emit('press', 'browse', null, { turn: true }); emit('release', 'browse'); return; }
    const map = CC[ch]; if (!map) return;
    if (map[n]) { const id = map[n]; msb[id] = x; clearTimeout(lsbT[id]); lsbT[id] = setTimeout(() => value(id, Math.round(x / 127 * 16383)), 12); }
    else if (map[n - 32]) { const id = map[n - 32]; if (msb[id] === undefined) return; clearTimeout(lsbT[id]); value(id, (msb[id] << 7) + x); }
  };

  /* ---- světla na pultu ---- */
  const LED = {}; ['L', 'R'].forEach((S, c) => { for (const n in BTN) if (![0x51, 0x53].includes(+n)) LED[`${S}.${BTN[n]}`] = [0x90 + c, +n]; for (let i = 0; i < 8; i++) LED[`${S}.pad${i + 1}`] = [c ? 0x99 : 0x97, i]; }); LED.ch1 = [0x90, 0x54]; LED.ch2 = [0x91, 0x54]; LED.fxon = [0x94, 0x47];
  const tx = a => { try { if (out && M.state === 'on') out.send(a); } catch (e) {} };
  M.led = (id, on) => { if (!LED[id]) return; on = !!on; if (leds[id] === on) return; leds[id] = on; if (!blinkIds.includes(id)) tx([...LED[id], on ? 127 : 0]); };
  M.blink = ids => { blinkIds.forEach(id => { if (!ids.includes(id)) tx([...LED[id], leds[id] ? 127 : 0]); }); blinkIds = ids.filter(id => LED[id]); };
  M.dark = () => { M.blink([]); for (const id in LED) { leds[id] = false; tx([...LED[id], 0]); } };

  /* ---- připojení ---- */
  M.supported = () => !!navigator.requestMIDIAccess;
  async function pick() {
    const f = m => [...m.values()].find(p => /FLX4/i.test(p.name || '') && p.state !== 'disconnected'); const i = f(acc.inputs);
    if (!i) { if (inp) inp.onmidimessage = null; inp = out = null; stop(); setState('none'); return; }
    if (inp && inp.id === i.id && M.state === 'on') return;
    try { await i.open(); } catch (e) { inp = null; setState('busy'); return; }
    inp = i; out = f(acc.outputs) || null; if (out) { try { await out.open(); } catch (e) { out = null; } } M.name = i.name; M.phys = {}; leds = {}; inp.onmidimessage = e => M.handle(e.data); setState('on');
    stop(); const ping = () => { if (acc.sysexEnabled) tx([0xF0, 0x00, 0x40, 0x05, 0x00, 0x00, 0x04, 0x05, 0x00, 0x50, 0x02, 0xF7]); }; ping(); alive = setInterval(ping, 200);
    blinkT = setInterval(() => { blinkOn = !blinkOn; blinkIds.forEach(id => tx([...LED[id], blinkOn ? 127 : 0])); }, 260);
  }
  function stop() { clearInterval(alive); clearInterval(blinkT); }
  M.connect = async function () {
    if (!M.supported()) { setState('unsupported'); return; } setState('wait');
    try { try { acc = await navigator.requestMIDIAccess({ sysex: true }); } catch (e) { acc = await navigator.requestMIDIAccess(); } } catch (e) { setState('denied'); return; }
    acc.onstatechange = () => pick(); await pick(); if (M.state === 'on') try { localStorage.setItem('flx4-auto', '1'); } catch (e) {}
  };
  M.fake = () => { M.phys = {}; M.name = 'test'; setState('on'); };
  addEventListener('pagehide', () => { if (M.state === 'on') M.dark(); });
  // Podruhé se připojí sám, když už má povolení.
  M.auto = async () => { try { if (localStorage.getItem('flx4-auto') !== '1' || !M.supported()) return; const p = await navigator.permissions.query({ name: 'midi', sysex: true }); if (p.state === 'granted') M.connect(); } catch (e) {} };
})();
