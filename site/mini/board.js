/* A real DJ controller connected to the phone or the computer. The app's midi.js recognises it and says what was pressed (always with the names of the
   DDJ-FLX4), here it moves the two decks of mini. The beats still match by themselves, so SYNC is always on and the jogs are for looking for a place and for scratching. */
(function () {
  'use strict';
  const E = window.Engine, M = window.FLXMIDI, { mix, decks, clamp } = E, S = i => i ? 'R' : 'L';
  const TX = {
    bd: ['DJ controller', 'DJ pult'], bd_h: ['Plug in a DDJ-FLX4 or another controller and play on it. Only the waveforms stay on the screen.', 'Zapoj DDJ-FLX4 nebo jiný pult a hraj na něm. Na displeji zůstanou jen křivky.'], bd_cab: ['With a phone, the DDJ-FLX4 needs its own power: plug a USB charger into it.', 'S telefonem potřebuje DDJ-FLX4 vlastní napájení: zapoj do něj USB nabíječku.'],
    bd_go: ['Connect', 'Připojit'], bd_wait: ['Looking for it…', 'Hledám ho…'], bd_none: ['I can\'t see any controller. Check the cable and its power, it connects by itself then.', 'Žádný pult nevidím. Zkontroluj kabel a napájení, pak se připojí sám.'], bd_busy: ['Another app is using the controller. Close it (rekordbox, djay) and try again.', 'Pult má otevřený jiná aplikace. Zavři ji (rekordbox, djay) a zkus to znovu.'], bd_denied: ['The browser may not use MIDI devices. Allow it in the settings of this site.', 'Prohlížeč nesmí používat MIDI zařízení. Povol to v nastavení téhle stránky.'], bd_other: ['I don\'t know {0} yet.', '{0} zatím neznám.'], bd_no: ['This browser can\'t talk to controllers. Open mini in Chrome.', 'Tenhle prohlížeč s pulty nemluví. Otevři mini v Chromu.'],
    bd_on: ['{0} is connected.', '{0} je připojený.'], bd_hi: ['{0} is connected. Move every fader and knob once, so I know where they are.', '{0} je připojený. Pohni jednou každým faderem a knobem, ať vím, kde jsou.'], bd_off: ['The controller is gone, touch works again.', 'Pult se odpojil, zase funguje dotyk.'], bd_touch: ['Show the touch controls', 'Ukázat dotykové ovládání'], bd_only: ['Show only the waveforms', 'Ukázat jen křivky'], bd_tap: ['Tap the screen to turn the sound on.', 'Ťukni na displej a zapne se zvuk.'],
    bi_h: ['Safari can\'t see controllers. The free app MIDIWeb can and mini runs inside it.', 'Safari pult nevidí. Bezplatná aplikace MIDIWeb ano a mini běží v ní.'], bi_1: ['Get MIDIWeb', 'Stáhnout MIDIWeb'], bi_2: ['Plug in the controller. iPhone 14 and older need a Lightning to USB adapter.', 'Zapoj pult. iPhone 14 a starší potřebuje redukci z Lightningu na USB.'], bi_3: ['Open mini in MIDIWeb', 'Otevřít mini v MIDIWeb'], bi_4: ['Add your songs there again.', 'Songy přidej znovu až tam.'],
    b1: ['PLAY starts a deck and the beats match by themselves. SYNC is always on.', 'PLAY pustí deck a doby se srovnají samy. SYNC je pořád zapnutý.'], b2: ['Pads 1 to 4 are START, BUILD, DROP and OUTRO. Pads 5 and 6 are the second build and drop, hold 7 for ROLL and 8 for ECHO.', 'Pady 1 až 4 jsou START, BUILD, DROP a OUTRO. Pady 5 a 6 druhý build a drop, 7 drž pro ROLL a 8 pro ECHO.'], b3: ['Turn the browse knob to choose a track and press LOAD.', 'Otočným knoflíkem vyber track a zmáčkni LOAD.'], b4: ['Hold the top of a jog to scratch. The track then goes on in time.', 'Drž jog nahoře a scratchuj. Track pak pokračuje v rytmu.'], b5: ['BEAT FX is the echo, CFX the filter, both TEMPO sliders change the tempo of the mix.', 'BEAT FX je echo, CFX filtr a TEMPO na obou stranách mění tempo celého mixu.'],
    b_hp: ['Headphones: the CUE button above the fader.', 'Sluchátka: tlačítko CUE nad faderem.'], b_nohp: ['This device sends only one sound out, so the headphones can\'t play the next track separately.', 'Tohle zařízení posílá ven jen jeden zvuk, takže další track nejde poslouchat ve sluchátkách zvlášť.'],
    b_sync: ['SYNC is always on here.', 'SYNC je tu pořád zapnutý.'], b_push: ['No need to push, the beats hold by themselves.', 'Postrkovat nemusíš, doby drží samy.'], b_cue: ['CUE point set.', 'CUE bod je nastavený.']
  };

  let c, fx = false, fxch = null, pushed = false, blinks = ''; const mode = [1, 1], ear = [false, false], pre = [false, false];
  /* until the channel switch of BEAT FX moves, nobody knows where it stands: the deck that is leaving or is heard more gets the echo */
  let at = 0; const wet = i => fx && (at === 2 || at === i), guess = () => { const G = window.Guide, p = G.on && G.plan, v = i => decks[i].playing ? E.gain(i) : -1; return p ? p.a : v(0) >= v(1) ? 0 : 1; }, echo = () => { if (fxch !== null) at = fxch; else if (fx) at = guess(); [0, 1].forEach(i => E.echo(i, wet(i))); };
  /* what the connected controller has */
  const has = id => !M.map || Object.values(M.map.press || {}).includes(id) || Object.values(M.map.abs || {}).some(a => a.id === id) || id === 'browse' && !!M.map.turn;

  function value(id, v, o) {
    const m = /^(fader|trim|hi|mid|low|cfx)([12])$/.exec(id), i = m && m[2] - 1;
    if (m) { if (m[1] === 'fader') E.vol(i, v < .02 ? 0 : v); else if (m[1] === 'trim') E.trim(i, v); else if (m[1] === 'cfx') E.filter(i, Math.abs(v) < .06 ? 0 : v); else E.eq(i, m[1], v <= 0 ? 1 + v : 1 + v / 2); }
    else if (id === 'xf') E.cross(Math.abs(v) < .06 ? 0 : v); else if (id === 'hpmix') E.phones(v); else if (/tempo$/.test(id) && o.prev !== undefined) E.tempo(mix.bpm * (1 + (v - o.prev) * .06), true);
  }
  /* CUE like on the big decks: stops and goes back; on a standing deck it plays while held; elsewhere it sets the point */
  function cue(i, on, shift) {
    const d = decks[i]; if (!d.tr) return; if (!on) { if (pre[i]) { pre[i] = d.pre = false; d.stop(); d.p0 = d.cueAt; } return; }
    if (shift) d.cueAt = d.tr.cues[0]; if (shift || d.playing || d.waiting) { d.stop(); d.p0 = d.cueAt; return; }
    if (Math.abs(d.p0 - d.cueAt) < .003) { pre[i] = d.pre = true; d.preview(d.cueAt); c.sound(); } else { d.cueAt = d.p0 = Math.max(0, d.at(Math.round(d.beats(d.p0)))); c.say('b_cue'); }
  }
  function pad(i, n, bank, on) {
    const d = decks[i]; if (!d.tr) return;
    if (bank === 2) { if (on && d.playing) d.skip([-1, 1, -2, 2, -4, 4, -8, 8][n]); return; }                    // beat jump, here in bars
    if (bank === 6) { if (on) d.loopFor([.25, .5, 1, 2, 4, 8, 16, 32][n]); return; }                            // beat loop
    if (n === 6) { d.roll(on); return; } if (n === 7) { E.audio(); E.echo(i, on || wet(i)); return; } if (!on) return;
    if (n < 4) c.jump(i, n); else { const p = d.tr.m.drop2; if (p) d.go(Math.max(0, d.tr.t0 + (p - (n === 4 ? 16 : 0)) * 240 / d.tr.bpm)); } c.sound();
  }
  function input(type, id, v, o) {
    if (M.state !== 'on') return; if (type === 'value') { value(id, v, o); return; } if (type === 'switch') { fxch = v; echo(); return; } if (type === 'turn') { c.browse(v); return; } if (type === 'nav') { c.browse(v * 5); return; }
    const m = /^([LR])\.(.+)$/.exec(id), i = m && m[1] === 'R' ? 1 : 0, d = decks[i], k = m && m[2], on = type === 'press';
    if (type === 'touch') { if (v) d.grab(); else d.letgo(); return; }
    if (type === 'jog') { const s = v * 1.8 / (2 * Math.PI); if (!d.tr) return; if (d.hand || d.playing && o.top) { if (!d.hand) d.grab(true); d.drag(s); } else if (d.playing) { if (!pushed) { pushed = true; c.say('b_push'); } } else d.p0 = clamp(d.p0 + s * 2, 0, d.tr.len - 1); return; }
    if (type !== 'press' && type !== 'release') return; if (o.turn) return;
    if (k && k.startsWith('pad')) { pad(i, k.slice(3) - 1, o.bank, on); return; } if (k === 'cue') { cue(i, on, o.shift); return; } if (!on) return;
    if (k === 'play') { if (d.pre) { pre[i] = d.pre = false; d.regrid(); } else c.playing(i); c.sound(); } else if (k === 'sync') c.say('b_sync');
    else if (k === 'in' || k === 'out' || k === 'beat4') { if (d.loop) d.loopBar(false); else d.loopBar(true); } else if (k === 'callL' || k === 'callR') { if (d.loop) d.loopFor((d.loop.b - d.loop.a) / d.beat * (k === 'callL' ? .5 : 2)); }
    else if (k && k.startsWith('mode')) mode[i] = +k[4]; else if (id === 'fxon') { fx = !fx; E.audio(); echo(); } else if (id === 'browse') c.browse(0); else if (/^load[12]$/.test(id)) c.pick(id[4] - 1);
    else if (/^ch[12]$/.test(id)) { const n = id[2] - 1; ear[n] = !ear[n]; E.audio(); if (E.ears) E.ear(n, ear[n]); else { ear[n] = false; c.say('b_nohp'); } }
  }

  let was = 'off'; const B = window.Board = {
    TX, get on() { return M.state === 'on'; }, has, get name() { return M.name || ''; }, supported: M.supported, connect: M.connect,
    /* MIDIWeb always offers a virtual port, that is not a controller */
    get state() { return M.state === 'other' && /midiweb|network|session/i.test(M.name) ? 'none' : M.state; },
    /* does it know where the faders stand? Some controllers tell it themselves, the others only when something moves */
    get knows() { return ['fader1', 'fader2', 'xf'].every(k => M.phys[k] !== undefined); },
    /* connects by itself once it was allowed; where the browser can't tell, once it worked */
    async auto() { if (!M.supported()) return; let yes = false; try { yes = (await navigator.permissions.query({ name: 'midi', sysex: true })).state === 'granted'; } catch (e) { try { yes = localStorage.getItem('flx4-auto') === '1'; } catch (x) {} } if (yes) M.connect(); },
    start(x) {
      c = x; M.listeners.add(input); M.stateFns.add(s => { if (s === 'on' && was !== 'on') { fx = false; mode[0] = mode[1] = 1; ear[0] = ear[1] = false; blinks = ''; E.fresh(true); } if (s !== 'on' && was === 'on') { [0, 1].forEach(i => { E.vol(i, 1); E.trim(i, 0); for (const k of ['low', 'mid', 'hi']) E.eq(i, k, Math.min(1, mix.eq[i][k])); decks[i].letgo(); pre[i] = decks[i].pre = false; }); fx = false; echo(); E.fresh(false); } const o = was; was = s; c.state(s, o); });
    },
    /* lights: what plays, what waits and what the guide asks for */
    tick(hl) {
      if (M.state !== 'on') return; const bl = []; decks.forEach((d, i) => { const s = S(i); M.led(s + '.play', d.playing); M.led(s + '.cue', !!d.tr && !d.playing); M.led(s + '.sync', true); M.led(s + '.beat4', !!d.loop); [1, 2, 3, 4].forEach(n => M.led(s + '.mode' + n, mode[i] === n)); for (let n = 0; n < 8; n++) M.led(`${s}.pad${n + 1}`, !!d.tr); M.led('ch' + (i + 1), ear[i]); if (d.waiting && !d.playing) bl.push(s + '.play'); }); M.led('fxon', fx);
      for (const n of hl) { const m = /^(play|pad|loop|echo)([01])(\d?)$/.exec(n); if (m) bl.push(m[1] === 'echo' ? 'fxon' : `${S(+m[2])}.${m[1] === 'play' ? 'play' : m[1] === 'loop' ? 'beat4' : 'pad' + (+m[3] + 1)}`); } const s = bl.join(); if (s !== blinks) { blinks = s; M.blink(bl); }
    }
  };
})();
