/* The screen: controls for fingers, mouse and keyboard, waveforms and the sheets (tracks, beat, tempo, help). */
(function () {
  'use strict';
  const E = window.Engine, L = window.Library, G = window.Guide, B = window.Board, { mix, decks, clamp } = E, WPS = window.Analyser.WPS;

  /* ---- texts: [English, Czech] ---- */
  const TX = {
    title: ['DJUOLINGO mini: DJ on your phone', 'DJUOLINGO mini: mixuj na telefonu'],
    add: ['Add music', 'Přidat hudbu'], music: ['Music', 'Hudba'], help: ['Help', 'Nápověda'], close: ['Close', 'Zavřít'], back: ['DJUOLINGO home page', 'Hlavní stránka DJUOLINGO'],
    loading: ['Loading…', 'Načítám…'], failed: ['Tap to choose a track', 'Ťukni a vyber track'], pick: ['Change the track on deck {0}', 'Vyměnit track na decku {0}'],
    play: ['Play or stop deck {0}', 'Pustit nebo zastavit deck {0}'], swap: ['Swap the basses', 'Prohodit basy'], swapS: ['SWAP BASS', 'PROHODIT BASY'], filter: ['Filter {0}', 'Filtr {0}'], xf: ['Crossfader', 'Crossfader'], tempo: ['Tempo', 'Tempo'],
    in: ['{0} in {1} {2}', '{0} za {1} {2}'], bar1: ['bar', 'takt'], bar2: ['bars', 'takty'], bar5: ['bars', 'taktů'], intro: ['Intro', 'Intro'], build: ['Build', 'Build'], drop: ['Drop', 'Drop'], outro: ['Outro', 'Outro'], end: ['End', 'Konec'],
    h1: ['Press PLAY on A.', 'Zmáčkni PLAY na A.'], h2: ['Now PLAY on B. It finds the beat itself.', 'Teď PLAY na B. Na dobu naskočí samo.'], h3: ['Two basses fight. Press SWAP BASS.', 'Dvě basy se perou. Zmáčkni PROHODIT BASY.'], h4: ['Slide the crossfader to B.', 'Přejeď crossfaderem na B.'], h5: ['A transition! Tap a name to load a new track.', 'Máš transition! Další track: ťukni na název.'],
    waiting: ['Waiting for the beat…', 'Čeká na dobu…'], lib: ['Track for deck', 'Track na deck'], formats: ['MP3, M4A, WAV or FLAC. Songs stay on this device.', 'MP3, M4A, WAV nebo FLAC. Songy zůstanou v tomhle zařízení.'],
    how: ['How do I get songs onto my phone?', 'Jak dostanu songy do telefonu?'],
    how1: ['Put the files into iCloud Drive or Google Drive on your computer. On the phone they show up in the Files app, and Add music opens it.', 'V počítači dej soubory na iCloud Drive nebo Google Drive. V telefonu je najdeš v aplikaci Soubory a tu otevře Přidat hudbu.'],
    how2: ['Songs bought in Safari (Bandcamp, Beatport) are in Files under Downloads.', 'Songy koupené v Safari (Bandcamp, Beatport) jsou v Souborech ve složce Stahování.'],
    how3: ['Spotify and Apple Music don\'t work, they lock their songs.', 'Spotify a Apple Music nejdou, svoje songy zamykají.'],
    mine: ['My songs', 'Moje songy'], practice: ['Practice tracks', 'Cvičné tracky'], fix: ['Beat and jumps', 'Beat a skoky'], fromApp: ['from the trainer', 'z tréninku'], stretch: ['plays {0} % {1}', 'hraje o {0} % {1}'], faster: ['faster', 'rychleji'], slower: ['slower', 'pomaleji'],
    live: ['Deck {0} is playing. Tap again to replace it.', 'Deck {0} hraje. Ťukni znovu a vyměním ho.'], work: ['Listening to {0} of {1}: finding the beat…', 'Poslouchám {0} z {1}: hledám beat…'], done: ['Ready. Tap a song to load it.', 'Hotovo. Ťukni na song a nahraje se.'],
    e_format: ['{0}: this browser can\'t play the format. Try MP3 or WAV.', '{0}: tenhle formát prohlížeč neumí. Zkus MP3 nebo WAV.'], e_short: ['{0} is too short, it needs at least 30 seconds.', '{0} je moc krátký, potřebuju aspoň 30 sekund.'], e_long: ['{0} is too long, the limit is 12 minutes.', '{0} je moc dlouhý, vejde se nejvýš 12 minut.'], e_big: ['{0} is too big.', '{0} je moc velký.'], e_twice: ['{0} is already here.', '{0} už tu je.'], e_other: ['{0} could not be added.', '{0} se nepodařilo přidat.'], e_load: ['The track could not be loaded.', 'Track se nepodařilo načíst.'], unsaved: ['There is no space left, so the last songs stay only until you close the page.', 'Došlo místo, poslední songy vydrží jen do zavření stránky.'],
    beat: ['Beat of {0}', 'Beat: {0}'], beat1: ['The bright lines up there should sit on beat 1.', 'Silné čáry nahoře mají sedět na první době.'], tap: ['TAP', 'ŤUKEJ'], tapN: ['{0} more', 'ještě {0}'], tapH: ['Tap 8 times to the beat, start on 1.', 'Ťukni 8× do rytmu, začni na jedničce.'], tapW: ['Counting…', 'Počítám…'], tapP: ['Press PLAY first.', 'Nejdřív pusť track.'], half: ['Half', 'Půlka'], dbl: ['Double', 'Dvojnásobek'], one: ['Move beat 1', 'Posunout první dobu'], fine: ['Fine', 'Jemně'], jumps: ['Set a jump to where the track is now', 'Nastavit skok tam, kde track teď je'], set: ['{0} set.', '{0} nastaven.'], del: ['Delete song', 'Smazat song'], sure: ['Really delete?', 'Opravdu smazat?'],
    orig: ['Original tempo', 'Původní tempo'], tempoH: ['Both decks follow it.', 'Drží se ho oba decky.'],
    g1: ['Press PLAY on one deck, then on the other. They match the tempo and the beat by themselves.', 'Zmáčkni PLAY na jednom decku a pak na druhém. Tempo i doby si srovnají samy.'], g2: ['START, BUILD, DROP and OUTRO jump inside the track. The jump waits for the beat too.', 'START, BUILD, DROP a OUTRO skáčou v tracku. Skok si taky počká na dobu.'], g3: ['Tap BASS, MID or HIGH to turn it off and on, drag for something in between. Tap the filter to reset it.', 'Ťuknutím BASS, MID nebo HIGH vypneš a zapneš, tažením dáš něco mezi. Ťuknutí na filtr ho vrátí.'], g4: ['Hold ROLL or ECHO as long as you want to hear them.', 'ROLL a ECHO drž, dokud je chceš slyšet.'],
    keys: ['Keyboard', 'Klávesnice'], k_play: ['play A / B', 'play A / B'], k_pads: ['jumps', 'skoky'], k_fx: ['loop, roll, echo', 'loop, roll, echo'], k_eq: ['bass, mid, high', 'bass, mid, high'], k_filter: ['filter, hold', 'filtr, drž'], k_xf: ['crossfader', 'crossfader'], k_tempo: ['tempo', 'tempo'], k_load: ['change the track', 'vyměnit track'], k_go: ['the guide\'s button', 'tlačítko průvodce'], lang: ['Česky', 'English'], teach: ['Want to learn it properly? There are lessons for a computer.', 'Chceš se to naučit pořádně? Na počítači jsou lekce.'],
    in_phone: ['Add it to your home screen', 'Přidat na plochu'], in_pc: ['Install it on this computer', 'Nainstalovat do počítače'], in_why: ['It runs full screen and without internet.', 'Poběží přes celou obrazovku a bez internetu.'], in_btn: ['Install', 'Nainstalovat'], in_menu: ['In the browser menu choose Install or Add to Home Screen.', 'V menu prohlížeče vyber Nainstalovat nebo Přidat na plochu.'],
    in_1: ['Tap Share {0} in Safari. If you don\'t see it, it is under •••.', 'V Safari ťukni na Sdílet {0}. Když ho nevidíš, je pod •••.'], in_2: ['Choose Add to Home Screen.', 'Vyber Přidat na plochu.'], in_3: ['Open it from the home screen, the first time with internet. Add your songs there, songs from Safari don\'t move.', 'Otevři ho z plochy, poprvé s internetem. Songy přidej až tam, ze Safari se nepřenesou.'], in_ok: ['Ready to play without internet. With internet it updates by itself.', 'Připraveno hrát bez internetu. S internetem se samo aktualizuje.'],
    up: ['A new version is ready.', 'Je tu nová verze.'], up_b: ['Start it', 'Spustit'],
    ...G.TX, ...B.TX
  };
  let lang = 'en'; try { if (localStorage.getItem('dj-lang') === 'cs') lang = 'cs'; } catch (e) {}
  const t = (k, ...a) => TX[k][lang === 'cs' ? 1 : 0].replace(/\{(\d)\}/g, (m, n) => a[n]), AB = i => B.on ? String(i + 1) : i ? 'B' : 'A';          // the decks of a controller have numbers

  /* ---- building the page ---- */
  const h = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; }, $ = (q, r = document) => r.querySelector(q);
  const CUES = ['start', 'build', 'drop', 'outro'], COL = ['#f0396c', '#3aa7d8', '#7ac52a', '#a274f5'], EQ = ['low', 'mid', 'hi'], EQN = ['BASS', 'MID', 'HIGH'];
  const KEYS = [{ pads: ['Digit1', 'Digit2', 'Digit3', 'Digit4'], load: 'Digit5', play: 'KeyQ', loop: 'KeyW', roll: 'KeyE', echo: 'KeyR', eq: ['KeyA', 'KeyS', 'KeyD'], f: ['KeyZ', 'KeyX'] }, { pads: ['Digit7', 'Digit8', 'Digit9', 'Digit0'], load: 'Digit6', play: 'KeyP', loop: 'KeyO', roll: 'KeyI', echo: 'KeyU', eq: ['KeyJ', 'KeyK', 'KeyL'], f: ['KeyN', 'KeyM'] }];
  const app = $('#app'), ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M7 4.5v15l12.5-7.5z"/><path class="i-stop" d="M6 5h4.5v14H6zM13.5 5H18v14h-4.5z"/></svg>', swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h13.5M14.5 4l4 4-4 4M19 16.5H5.5M9.5 12.5l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>', share: '<svg class="share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-4 4 4M7.5 10.5H5.5v10h13v-10h-2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>', dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><g fill="var(--panel)" stroke="currentColor" stroke-width="2.2"><circle cx="9" cy="7" r="2.6"/><circle cx="15" cy="12" r="2.6"/><circle cx="8" cy="17" r="2.6"/></g></svg>' };
  const kbd = code => { const k = h('kbd'); k.dataset.c = code; return k; }, area = (e, a) => { e.style.gridArea = a; return e; }, label = (e, f) => { (e._l = f)(e); e.dataset.l = 1; return e; };
  const button = (cls, a, fn) => { const b = h('button', cls); b.type = 'button'; if (a) area(b, a); if (fn) b.onclick = fn; return b; };

  /* a button that acts the moment it is touched; hold: it gets false on release */
  function touch(b, on, off) {
    const up = () => { if (!b._d) return; b._d = false; b.classList.remove('down'); if (off) off(); };
    b.addEventListener('pointerdown', e => { if (e.button) return; b._d = true; b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (x) {} on(); }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    b.addEventListener('click', e => { if (e.detail === 0) { on(); if (off) setTimeout(off, 400); } }); return b;                  // Enter on a focused button and screen readers
  }
  /* a slider without a fixed handle: it follows the finger from wherever it was touched */
  function slide(el, { get, set, min = 0, max = 1, step = .1, axis = 'y', size, tap, name }) {
    let id = null, s0, v0, moved; const at = e => axis === 'y' ? -e.clientY : e.clientX; el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-valuemin', min * 100); el.setAttribute('aria-valuemax', max * 100); label(el, x => x.setAttribute('aria-label', name()));
    el.addEventListener('pointerdown', e => { if (id !== null || e.button) return; id = e.pointerId; s0 = at(e); v0 = get(); moved = false; el.classList.add('down'); try { el.setPointerCapture(id); } catch (x) {} });
    el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = at(e) - s0; if (!moved && Math.abs(d) < 5) return; if (!moved) { moved = true; s0 = at(e); return; } set(clamp(v0 + d / size() * (max - min), min, max)); });
    const up = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('down'); if (!moved && e.type === 'pointerup') tap(e); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); set(clamp(get() - Math.sign(e.deltaY) * (max - min) * .04, min, max)); }, { passive: false });
    el._key = d => set(clamp(get() + d * step, min, max)); el._tap = tap; return el;
  }

  const ui = { deck: [], hint: 0 };
  /* with the guide on, the right button waits for the phrase, otherwise just for the bar */
  const jump = (i, n) => { const d = decks[i]; if (!d.tr) return; if (!G.catch(i, n)) d.go(d.tr.cues[n]); ui.deck[i].hot = n; seen(i); }, playing = i => { const d = decks[i]; if (!d.tr) return; const n = G.catch(i, -1); if (n) ui.deck[i].hot = n - 1; else d.toggle(); seen(i); };
  function build() {
    const logo = h('a', 'logo'); logo.href = '../'; logo.innerHTML = '<img src="../app/img/sloth.svg" alt="" width="40" height="40"><span><i>D</i><i>J</i> mini</span>'; label(logo, e => e.setAttribute('aria-label', t('back'))); ui.sloth = $('img', logo);
    ui.bpm = button('chip bpm', '', openTempo); label(ui.bpm, e => e.setAttribute('aria-label', t('tempo'))); ui.bpmN = h('b', '', '174.0'); ui.bpm.append(ui.bpmN, ' BPM');
    const mus = button('chip add', '', () => openLib(free())); label(mus, e => e.textContent = '+ ' + t('music')); const q = button('chip q', '', openHelp); q.textContent = '?'; label(q, e => e.setAttribute('aria-label', t('help')));
    app.append(area(h('header', 'top', logo, ui.bpm, mus, q), 'top')); ui.cv = h('canvas'); ui.toast = h('p', 'toast'); ui.toast.setAttribute('role', 'status'); ui.toast.hidden = true; ui.wv = area(h('div', 'waves', ui.cv, ui.toast), 'wv'); app.append(ui.wv);
    const c = ui.coach = area(h('div', 'coach'), 'gd'); c.hidden = true; c.num = h('b'); c.unit = h('span'); c.txt = h('b'); c.sub = h('span'); c.txt.setAttribute('role', 'status'); c.lab = h('span'); c.go = button('sm', '', () => G.act()); c.go.append(c.lab, kbd('Enter')); c.append(c.box = h('div', 'count', c.num, c.unit), h('div', 'say', c.txt, c.sub), c.go); app.append(c);
    decks.forEach((d, i) => {
      const s = 'ab'[i], K = KEYS[i], u = ui.deck[i] = { pads: [], eq: {} };
      u.name = button('name d' + s, 'n' + s, () => openLib(i)); u.tt = h('b'); u.sub = h('span'); u.name.append(u.no = h('em'), h('div', '', u.tt, u.sub), kbd(K.load)); label(u.name, e => e.setAttribute('aria-label', t('pick', AB(i)))); app.append(u.name);
      const P = area(h('div', 'pads d' + s), 'p' + s); CUES.forEach((c, n) => { const b = touch(button('pad'), () => jump(i, n)); b.style.setProperty('--c', COL[n]); b.append(h('span', '', c.toUpperCase()), kbd(K.pads[n])); u.pads.push(b); P.append(b); }); app.append(P);
      const F = area(h('div', 'fx d' + s), 'f' + s); u.loop = touch(button('fxb'), () => d.loopBar(!d.loop)); u.roll = touch(button('fxb'), () => d.roll(true), () => d.roll(false)); u.echo = touch(button('fxb'), () => { E.audio(); E.echo(i, true); }, () => E.echo(i, false)); u.loop.append(h('span', '', 'LOOP'), kbd(K.loop)); u.roll.append(h('span', '', 'ROLL'), kbd(K.roll)); u.echo.append(h('span', '', 'ECHO'), kbd(K.echo)); F.append(...(i ? [u.echo, u.roll, u.loop] : [u.loop, u.roll, u.echo])); app.append(F);
      const Q = area(h('div', 'eq d' + s), 'e' + s); EQ.forEach((k, n) => { const p = h('div', 'pill', h('i'), h('span', '', EQN[n]), kbd(K.eq[n])); slide(p, { get: () => mix.eq[i][k], set: v => E.eq(i, k, v), size: () => Math.max(110, p.clientHeight), tap: () => E.eq(i, k, mix.eq[i][k] > .5 ? 0 : 1), name: () => `${EQN[n]} ${AB(i)}` }); u.eq[k] = p; Q.append(p); }); app.append(Q);
      const C = u.fl = area(h('div', 'filter d' + s, h('i'), h('span', '', 'FILTER'), kbd(K.f[0]), kbd(K.f[1])), 'c' + s); slide(C, { get: () => mix.filter[i], set: v => E.filter(i, Math.abs(v) < .07 ? 0 : v), min: -1, axis: 'x', size: () => C.clientWidth, tap: () => E.filter(i, 0), name: () => t('filter', AB(i)) }); app.append(C);
      u.play = touch(button('play d' + s, 'y' + s), () => playing(i)); u.play.innerHTML = ICON.play; u.play.append(h('b', '', 'AB'[i]), kbd(K.play)); label(u.play, e => e.setAttribute('aria-label', t('play', AB(i)))); app.append(u.play);
    });
    ui.swap = touch(button('swap', 'sw'), swap); ui.swap.innerHTML = ICON.swap; const sl = h('span'); label(sl, e => e.textContent = t('swapS')); ui.swap.append(sl, kbd('Space')); label(ui.swap, e => e.setAttribute('aria-label', t('swap'))); app.append(ui.swap);
    const th = ui.th = h('i'), xf = ui.xf = area(h('div', 'xf', h('b', '', 'A'), h('u'), th, h('b', '', 'B'), kbd('ArrowLeft'), kbd('ArrowRight')), 'xf'); slide(xf, { get: () => mix.xf, set: cross, min: -1, axis: 'x', size: () => xf.clientWidth - th.offsetWidth, tap: e => { const r = xf.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; glide(x < .35 ? -1 : x > .65 ? 1 : 0); }, name: () => t('xf') }); app.append(xf);
  }
  const cross = v => { E.cross(Math.abs(v) < .06 ? 0 : v); step(); }, swap = () => { E.swapBass(); if (ui.hint === 3) hint(4); };
  let gl = 0; function glide(v) { cancelAnimationFrame(gl); const a = mix.xf, t0 = performance.now(), f = n => { const k = Math.min(1, (n - t0) / 140); E.cross(a + (v - a) * k); if (k < 1) gl = requestAnimationFrame(f); else step(); }; gl = requestAnimationFrame(f); }

  /* ---- first steps: one line at a time, only until the first transition ---- */
  let known = false; try { known = !!localStorage.getItem('dj-mini-seen'); } catch (e) {}
  function hint(n) { if (known || G.on || B.on) return; ui.hint = n; clearTimeout(ui.tt); ui.toast.hidden = false; ui.toast.textContent = t('h' + n); [0, 1].forEach(i => ui.deck[i].play.classList.toggle('call', n === i + 1)); ui.swap.classList.toggle('call', n === 3); ui.xf.classList.toggle('call', n === 4); if (n === 5) { known = true; try { localStorage.setItem('dj-mini-seen', '1'); } catch (e) {} ui.tt = setTimeout(() => { ui.toast.hidden = true; ui.hint = 0; }, 6000); } }
  function seen(i) { awake(); if (known || G.on || B.on) return; const on = decks.filter(d => d.playing || d.waiting).length; if (on === 2) { if (ui.hint < 3) hint(3); } else if (on === 1 && ui.hint < 3) { if (i) { hint(1); ui.deck[1].play.classList.remove('call'); } else hint(2); } }
  function step() { if (ui.hint >= 3 && ui.hint < 5 && Math.abs(mix.xf) > .9) hint(5); }
  function say(s, ms = 3500) { clearTimeout(ui.tt); ui.toast.hidden = false; ui.toast.textContent = s; ui.tt = setTimeout(() => { ui.toast.hidden = true; if (!known && ui.hint) hint(ui.hint); }, ms); }
  /* ---- the guide: a line that says what to do next, and the control it is about lights up ---- */
  const past = [], near = s => Math.min(...[.5, 1, 2].map(m => Math.abs(Math.log2(mix.bpm / s.bpm / m)))), fits = (x, y) => { const p = /^(\d+)([AB])$/.exec(x || ''), q = /^(\d+)([AB])$/.exec(y || ''); if (!p || !q) return null; const d = Math.abs(p[1] - q[1]); return p[2] === q[2] ? d < 2 || d === 11 : d === 0; };
  function next(b) { const o = decks[1 - b].tr, here = decks.map(d => d.tr && d.tr.id); let best = null; for (const s of [...L.songs, ...L.practice]) { if (here.includes(s.id)) continue; const n = past.lastIndexOf(s.id), k = fits(o && o.key, s.key), far = near(s), w = (n < 0 ? 0 : Math.max(20, 100 - (past.length - n) * 4)) + (s.practice && L.songs.length ? 30 : 0) + far * 300 + (k === null ? 6 : k ? 0 : 15) + Math.random() * 6; if (!best || w < best.w) best = { w, id: s.id, title: s.title, why: k ? 'w_key' : far < .08 ? 'w_bpm' : 'w_far' }; } return best; }
  const lit = n => { if (n === 'xf') return ui.xf; if (n === 'swap') return ui.swap; if (n === 'go') return ui.coach.go; const m = /^([a-z]+)([01])(.*)$/.exec(n), u = ui.deck[+m[2]]; return m[1] === 'pad' ? u.pads[+m[3]] : m[1] === 'eq' ? u.eq[m[3]] : u[m[1]]; };
  let glow = ''; function mark(L) { const s = L.join(); if (s === glow) return; if (glow) glow.split(',').forEach(n => lit(n).classList.remove('call')); L.forEach(n => lit(n).classList.add('call')); glow = s; }
  function coach() {
    if (!G.on) { B.tick([]); return; } const n = G.tick(), deck = (k, a) => { const s = t(k, ...(B.on && !k.startsWith('h_') ? a.map(v => /^[12]$/.test(v) ? 'deck ' + v : v) : a)); return s[0].toUpperCase() + s.slice(1); }, c = ui.coach, w = v => v === 1 ? 1 : v < 5 ? 2 : 5, q = n.left, beats = q !== null && q <= 1, late = q !== null && q <= .01, count = q === null || late && !n.exact && !/^s_(go|early|armed)$/.test(n.id) ? null : late ? 0 : beats ? Math.ceil(q * 4) : Math.ceil(q - .02);
    on(c.box, 'none', count === null); on(c.box, 'hot', count !== null && beats); put(c.num, count === null ? '' : late ? t('now') : String(count)); put(c.unit, count === null || late ? '' : t(beats ? count === 1 ? 'bt1' : 'bt2' : 'bar' + w(count)));
    put(c.txt, deck(n.text, n.args)); on(c, 'note', n.note); put(c.sub, n.note ? t(n.note[0], '', '', n.note[1] ? t('n_' + n.note[1]) : '') : n.sub ? deck(n.sub, n.args) : ''); if (c.go.hidden !== !n.act) c.go.hidden = !n.act; if (n.act) put(c.lab, t(n.act)); mark(n.hl); B.tick(n.hl);
  }
  function guide(v) { try { localStorage.setItem('dj-mini-guide', v ? '1' : '0'); } catch (e) {} mark([]); if (v) { [ui.swap, ui.xf, ...ui.deck.map(u => u.play)].forEach(e => e.classList.remove('call')); ui.toast.hidden = true; ui.hint = 0; } G.set(v); ui.coach.hidden = !v; app.classList.toggle('guided', v); if (!v && !known && !decks.some(d => d.playing)) hint(1); }
  G.start({ t, next, load: (i, id) => load(i, id), busy: i => ui.deck[i].busy, done: () => { known = true; try { localStorage.setItem('dj-mini-seen', '1'); } catch (e) {} } });
  /* ---- a controller: the screen keeps only what is worth looking at ---- */
  let touchy = false; const wide = () => { const v = B.on && !touchy; app.classList.toggle('hw', v); };
  /* the browse knob walks through the list of tracks, LOAD takes the one it stands on; without the list it takes what the guide says */
  const browse = n => { if (!sheet || !sheet._lib) { const g = G.sug; openLib(g ? g.b : free()); sheet._walk(0, g && g.id); if (!n) return; } if (n) sheet._walk(n); else sheet._take(); }, pick = i => { const g = G.sug; if (sheet && sheet._lib) sheet._take(i); else if (g && g.b === i) load(i, g.id); else { openLib(i); sheet._walk(0); } };
  function state(s, old) {
    G.hw = B.on ? B.has : null; wide(); mark([]); if (sheet && sheet._board) sheet._board(); if (s === 'on' && old !== 'on') { clearTimeout(ui.tt); ui.hint = 0; ui.toast.hidden = true; ui.deck.forEach(u => u.play.classList.remove('call')); ui.xf.classList.remove('call'); ui.swap.classList.remove('call'); awake(); if (sheet && sheet._help) sheet.close(); setTimeout(() => { if (B.on) say(t(B.knows ? 'bd_on' : 'bd_hi', B.name), 6000); }, 700); }
    if (s !== 'on' && old === 'on') { touchy = false; wide(); say(t('bd_off'), 5000); }
  }
  /* a press on a controller is not a touch for the browser, so the very first sound may need one */
  const sound = () => { E.audio(); setTimeout(() => { if (E.ctx.state !== 'running') say(t('bd_tap'), 8000); }, 250); };
  /* the screen must not go dark in the middle of a mix */
  let lock = null; async function awake() { try { if (!lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) { lock = null; } } document.addEventListener('visibilitychange', () => { if (!document.hidden && decks.some(d => d.playing)) awake(); });

  /* ---- decks and tracks ---- */
  const loud = i => decks[i].playing && E.gain(i) > .05, free = () => loud(0) && !loud(1) ? 1 : loud(1) && !loud(0) ? 0 : !decks[0].playing ? 0 : 1, turn = [0, 0];
  async function load(i, id) { const u = ui.deck[i], n = ++turn[i], d = decks[i]; d.stop(); d.tr = null; u.busy = true; let tr = null; try { const o = decks[1 - i].tr; tr = o && o.id === id ? { ...o, cues: o.cues.slice() } : await L.load(id); } catch (e) { if (n === turn[i]) say(t('e_load')); } if (n !== turn[i]) return; u.busy = false; if (tr) { d.load(tr); past.push(id); u.ov = null; u.hot = null; if (!decks[1 - i].playing) { mix.manual = false; E.tempo(tr.bpm); } } }

  /* ---- waveforms ---- */
  const RGB = [['#ff9a3d', '#ffd2a3'], ['#6db4ff', '#c4e0ff']];
  function fit() { const r = Math.min(3, devicePixelRatio || 1), W = ui.wv.clientWidth, H = ui.wv.clientHeight; if (ui.W !== W || ui.H !== H || ui.r !== r) { Object.assign(ui, { W, H, r }); ui.cv.width = Math.round(W * r); ui.cv.height = Math.round(H * r); ui.deck.forEach(u => { u.ov = null; }); } }
  function overview(d, i, H) {
    const { W, r } = ui, c = h('canvas'), g = c.getContext('2d'), wf = d.tr.wf; c.width = Math.round(W * r); c.height = Math.round(H * r); g.scale(r, r); g.fillStyle = RGB[i][0];
    for (let x = 0; x < W; x += 2) { const a = Math.floor(x / W * wf.n), b = Math.max(a + 1, Math.floor((x + 2) / W * wf.n)); let v = 0; for (let k = a; k < b; k++) v += wf.L[k] * .7 + wf.M[k] * .5; const y = Math.min(1, v / (b - a) / 170) * (H - 2); g.fillRect(x, H - y, 1.4, y); } return c;
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function draw() {
    fit(); const { W, H, r } = ui, g = ui.cv.getContext('2d'), ov = H < 130 ? 12 : 18, half = H / 2, PX = W < 600 ? 72 : 120, cx = W / 2, heard = E.now() - E.lag(); g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#07130c'; g.fillRect(0, 0, W, H);
    decks.forEach((d, i) => {
      const y0 = i ? half + 1 : ov + 3, hh = half - ov - 4, mid = y0 + hh / 2, yo = i ? H - ov : 0; if (!d.tr) return; const p = d.pos(heard), wf = d.tr.wf, rate = d.rate, k = PX / rate, dim = .3 + .7 * E.gain(i);
      const px = q => cx + (q - p) * k, b0 = Math.max(0, Math.ceil(d.beats(p - cx / k))), b1 = Math.min(d.beats(d.tr.len), d.beats(p + cx / k));
      if (d.loop || d.slip) { const l = d.cur && d.cur.loop; if (l) { g.fillStyle = 'rgba(255,217,26,.16)'; g.fillRect(px(l.a), y0, (l.b - l.a) * k, hh); } }
      for (let b = b0; b <= b1; b++) { const one = b % 4 === 0; g.fillStyle = one ? 'rgba(242,249,238,.55)' : 'rgba(242,249,238,.16)'; g.fillRect(px(d.at(b)) - .5, y0, one ? 1.5 : 1, hh); }
      const S = 3 / PX, j0 = Math.floor((p - cx / k) / S), j1 = Math.ceil((p + cx / k) / S), w = Math.max(1, S * k * .68), e = mix.eq[i], a = hh / 2 - 1; g.globalAlpha = dim;
      [[wf.L, RGB[i][0], e.low, 1], [wf.M, RGB[i][1], e.mid, .72], [wf.H, '#fff', e.hi, .42]].forEach(([arr, col, on, sc]) => { g.fillStyle = col; g.beginPath(); for (let j = Math.max(0, j0); j <= j1; j++) { const s = Math.floor(j * S * WPS), z = Math.max(s + 1, Math.floor((j + 1) * S * WPS)); let v = 0; for (let q = s; q < z; q++) if (arr[q] > v) v = arr[q]; if (v < 3) continue; const y = Math.max(.6, v / 255 * a * sc * (.08 + .92 * on)); g.rect(px(j * S), mid - y, w, y * 2); } g.fill(); }); g.globalAlpha = 1;
      d.tr.cues.forEach((c, n) => { const x = px(c); if (x < -70 || x > W) return; g.fillStyle = COL[n]; g.fillRect(x - 1, y0, 2, hh); g.font = '900 11px Nunito, sans-serif'; const s = CUES[n].toUpperCase(), tw = g.measureText(s).width + 10, yy = i ? y0 + hh - 15 : y0; g.fillRect(x, yy, tw, 15); g.fillStyle = '#fff'; g.fillText(s, x + 5, yy + 11.5); });
      const u = ui.deck[i]; if (!u.ov) u.ov = overview(d, i, ov); g.globalAlpha = .4; g.drawImage(u.ov, 0, yo, W, ov); g.globalAlpha = 1; const f = p / d.tr.len * W; g.save(); g.beginPath(); g.rect(0, yo, f, ov); g.clip(); g.drawImage(u.ov, 0, yo, W, ov); g.restore(); d.tr.cues.forEach((c, n) => { g.fillStyle = COL[n]; g.fillRect(c / d.tr.len * W, yo, 3, ov); }); g.fillStyle = '#ffd91a'; g.fillRect(f - 1, yo, 2.5, ov);
    });
    g.fillStyle = '#ffd91a'; g.fillRect(cx - 1, ov + 3, 2, H - ov * 2 - 6);
  }
  /* touching the small overview moves a deck that nobody hears */
  function scrub() {
    let k = null; const at = e => { const r = ui.cv.getBoundingClientRect(), d = decks[k]; d.seek(clamp((e.clientX - r.left) / r.width, 0, 1) * d.tr.len); };
    ui.cv.addEventListener('pointerdown', e => { const r = ui.cv.getBoundingClientRect(), i = e.clientY - r.top > r.height / 2 ? 1 : 0, d = decks[i]; if (!d.tr || d.playing || d.waiting) return; const near = i ? r.bottom - e.clientY : e.clientY - r.top; if (near < 30) { k = i; at(e); } else k = null; drag = near < 30 ? null : { i, x: e.clientX, p: d.p0 }; ui.cv.setPointerCapture(e.pointerId); });
    let drag = null; ui.cv.addEventListener('pointermove', e => { if (k !== null) at(e); else if (drag) { const d = decks[drag.i]; if (!d.playing && d.tr) d.p0 = clamp(drag.p - (e.clientX - drag.x) / (ui.W < 600 ? 72 : 120) * d.rate, 0, d.tr.len - 1); } });
    const up = () => { if (drag) { const d = decks[drag.i]; if (d.tr && !d.playing) d.seek(d.p0); } k = drag = null; }; ui.cv.addEventListener('pointerup', up); ui.cv.addEventListener('pointercancel', up);
  }

  /* ---- one frame ---- */
  const put = (e, s) => { if (e._s !== s) { e._s = s; e.textContent = s; } }, on = (e, c, v) => { v = !!v; if (e['_' + c] !== v) { e['_' + c] = v; e.classList.toggle(c, v); } }, css = (e, k, v) => { if (e['$' + k] !== v) { e['$' + k] = v; e.style.setProperty(k, v); } }, val = (e, v) => { v = String(Math.round(v * 100)); if (e._v !== v) { e._v = v; e.setAttribute('aria-valuenow', v); } };
  function paint() {
    decks.forEach((d, i) => {
      const u = ui.deck[i], P = d.playing, w = d.waiting; put(u.no, AB(i)); put(u.tt, u.busy ? t('loading') : d.tr ? d.tr.title : t('failed')); on(u.name, 'empty', !d.tr); [u.play, ...u.pads, u.loop, u.roll].forEach(b => { if (b.disabled !== !d.tr) b.disabled = !d.tr; }); on(u.play, 'on', P); on(u.play, 'wait', w && !P);
      if (d.tr) { const bar = d.beats() / 4 / d.m, nx = d.tr.parts.find(x => x[1] > bar + .01), n = nx && Math.max(1, Math.ceil(nx[1] - bar - .01)); put(u.sub, w && !P ? t('waiting') : P && nx ? t('in', t(nx[0]), n, t(n === 1 ? 'bar1' : n < 5 ? 'bar2' : 'bar5')) : [d.tr.key, `${+(d.tr.bpm).toFixed(1)} BPM`].filter(Boolean).join(' · ')); on(u.name, 'soon', P && nx && n <= 4 && nx[0] !== 'end'); } else put(u.sub, '');
      u.pads.forEach((b, n) => on(b, 'wait', w && u.hot === n)); if (!w) u.hot = null; on(u.loop, 'on', d.loop); on(u.roll, 'on', d.slip); on(u.echo, 'on', mix.echo[i]);
      EQ.forEach(k => { const v = mix.eq[i][k]; css(u.eq[k], '--v', v.toFixed(3)); on(u.eq[k], 'off', v < .05); val(u.eq[k], v); }); css(u.fl, '--v', mix.filter[i].toFixed(3)); on(u.fl, 'on', mix.filter[i]); val(u.fl, mix.filter[i]);
    });
    css(ui.xf, '--v', mix.xf.toFixed(3)); val(ui.xf, mix.xf); put(ui.bpmN, mix.bpm.toFixed(1)); on(ui.bpm, 'on', mix.manual);
    const m = decks[0].playing ? decks[0] : decks[1].playing ? decks[1] : null, b = m && !calm.matches ? m.beats() : 0, f = b - Math.floor(b); css(ui.sloth, '--b', m ? Math.exp(-f * 5).toFixed(2) : '0');
  }
  function loop() { requestAnimationFrame(loop); decks.forEach(d => d.tr && d.tick()); held(); coach(); paint(); draw(); if (sheet && sheet._tick) sheet._tick(); }

  /* ---- sheets ---- */
  let sheet = null, stale = false;
  function open(cls, title, ...kids) {
    if (sheet) sheet.close(); const d = h('dialog', 'sheet ' + cls), x = button('x', '', () => d.close()); x.innerHTML = ICON.x; x.setAttribute('aria-label', t('close')); const H = h('h2'); H.append(title); d.append(h('div', 'sh-h', H, x), h('div', 'sh-b', ...kids)); d.addEventListener('close', () => { if (d._end) d._end(); d.remove(); if (sheet === d) sheet = null; }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); x.blur(); return sheet = d;
  }
  const picker = h('input'); picker.type = 'file'; picker.multiple = true; picker.accept = 'audio/*,.mp3,.m4a,.aac,.wav,.flac,.aif,.aiff,.ogg,.opus'; picker.hidden = true; picker.onchange = () => { const f = [...picker.files]; picker.value = ''; add(f); };
  let adding = null; const news = [];
  async function add(files) {
    if (!files.length) return; if (adding) { adding.list.push(...files); return; } const A = adding = { list: [...files], n: 0 }; news.length = 0; if (!sheet || !sheet._lib) openLib(free());
    while (A.n < A.list.length) { const f = A.list[A.n++]; refresh(); try { await L.add(f); } catch (e) { news.push(t(TX['e_' + e.message] ? 'e_' + e.message : 'e_other', f.name)); } }
    adding = null; if (!L.saved) news.push(t('unsaved')); refresh();
  }
  const refresh = () => { if (sheet && sheet._lib) sheet._lib(); };
  function openLib(i) {
    let sure = null, cur = null; const seg = h('div', 'seg'), A = [0, 1].map(k => { const b = button('d' + 'ab'[k], '', () => { i = k; sure = null; fill(); }); b.textContent = AB(k); seg.append(b); return b; }), state = h('p', 'state'), list = h('div', 'list'), plus = button('big', '', () => picker.click()); plus.textContent = '+ ' + t('add'); state.setAttribute('role', 'status');
    const how = h('details', 'how', h('summary', '', t('how')), h('p', '', t('how1')), h('p', '', t('how2')), h('p', '', t('how3'))), head = h('span', '', t('lib'), seg);
    const row = s => {
      const b = button('row' + (s.id === cur ? ' sel' : ''), '', () => take(s.id)), o = decks[1 - i], k = o.playing ? [.5, 1, 2].map(m => mix.bpm / s.bpm / m).sort((a, c) => Math.abs(Math.log(a)) - Math.abs(Math.log(c)))[0] : 1, far = Math.abs(k - 1) > .08;
      const sub = sure === s.id ? t('live', AB(i)) : [s.key, `${+(+s.bpm).toFixed(1)} BPM`, s.app ? t('fromApp') : null, far ? t('stretch', Math.round(Math.abs(k - 1) * 100), t(k > 1 ? 'faster' : 'slower')) : null].filter(Boolean).join(' · '); b.append(h('div', '', h('b', '', s.title), h('span', far || sure === s.id ? 'warn' : '', sub))); decks.forEach((d, n) => { if (d.tr && d.tr.id === s.id) b.append(h('em', 'd' + 'ab'[n], AB(n))); }); return b;
    };
    const take = id => { if (loud(i) && sure !== id) { sure = id; fill(); return; } const k = i; sheet.close(); load(k, id); };
    const fill = () => {
      A.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); state.textContent = adding ? t('work', adding.n, adding.list.length) : news.length ? news.join(' ') : ''; state.classList.toggle('busy', !!adding); state.classList.toggle('warn', !adding && news.length > 0); state.hidden = !state.textContent; const top = list.scrollTop; list.replaceChildren();
      if (L.songs.length) { list.append(h('h3', '', t('mine'))); L.songs.forEach(s => { const r = row(s), e = button('edit', '', () => edit(s)); e.innerHTML = ICON.dots; e.setAttribute('aria-label', `${t('fix')}: ${s.title}`); list.append(h('div', 'pair', r, e)); }); } list.append(h('h3', '', t('practice'))); L.practice.forEach(s => list.append(row(s))); list.scrollTop = top;
    };
    const d = open('lib', head, plus, h('p', 'mut', t('formats')), state, how, list); d._lib = fill; d._walk = (n, id) => { const all = [...L.songs, ...L.practice].map(s => s.id), k = all.indexOf(cur); if (document.activeElement) document.activeElement.blur(); cur = id || all[k < 0 ? 0 : clamp(k + n, 0, all.length - 1)]; sure = null; how.open = false; fill(); const r = $('.row.sel', list); if (r) r.scrollIntoView({ block: 'center' }); }; d._take = (k = i) => { if (k !== i) { i = k; sure = null; } if (!cur) { d._walk(0); return; } take(cur); };
    if (!L.songs.length && !B.on) how.open = matchMedia('(pointer: coarse)').matches; fill(); L.ready.then(() => { if (sheet === d) fill(); });
  }
  /* the beat of an own song: it has to be on a deck, so that it can be seen and heard */
  async function edit(s) {
    let i = decks.findIndex(d => d.tr && d.tr.id === s.id); if (i < 0) { i = free(); if (loud(i)) { say(t('live', AB(i))); sheet.close(); return; } sheet.close(); await load(i, s.id); if (!decks[i].tr) return; }
    const d = decks[i], bpm = h('b', 'num'), tap = touch(button('tap'), hit), note = h('p', 'mut', t('beat1')), act = (k, f) => { const b = button('sm', '', f); b.textContent = k; return b; }; tap.textContent = t('tap'); let hits = [], idle;
    const again = f => { f(); d.regrid(); show(); }, show = () => { bpm.textContent = `${+s.bpm.toFixed(2)} BPM`; ui.deck[i].ov = null; };
    async function hit() { if (tap.disabled) return; if (!d.playing) { note.textContent = t('tapP'); return; } clearTimeout(idle); idle = setTimeout(() => { hits = []; tap.textContent = t('tap'); note.textContent = t('tapH'); }, 2500); hits.push(d.pos(E.now() - E.lag())); if (hits.length < 8) { tap.textContent = t('tapN', 8 - hits.length); note.textContent = t('tapH'); return; }
      clearTimeout(idle); const n = hits.length, mx = (n - 1) / 2, my = hits.reduce((a, b) => a + b) / n; let a = 0, b = 0; hits.forEach((v, k) => { a += (k - mx) * (v - my); b += (k - mx) ** 2; }); const beat = a / b, one = my - mx * beat; hits = []; tap.disabled = true; tap.textContent = t('tapW'); let q = 60 / beat; while (q < 80) q *= 2; while (q > 190) q /= 2; try { await L.regrid(d.tr, { near: q, one }); d.regrid(); } catch (e) {} tap.disabled = false; tap.textContent = t('tap'); note.textContent = t('beat1'); show(); }
    const del = button('del', '', async () => { if (!del._a) { del._a = 1; del.textContent = t('sure'); return; } sheet.close(); decks.forEach((x, k) => { if (x.tr && x.tr.id === s.id) { x.stop(); x.tr = null; ui.deck[k].ov = null; } }); await L.remove(s); }); del.textContent = t('del');
    const jumps = h('div', 'four', ...CUES.map((c, n) => { const b = act(c.toUpperCase(), () => { L.setCue(d.tr, n, d.at(Math.round(d.beats()))); note.textContent = t('set', c.toUpperCase()); ui.deck[i].ov = null; }); b.style.setProperty('--c', COL[n]); b.classList.add('cue'); return b; }));
    open('low', t('beat', s.title), h('div', 'line', bpm, act('½ ' + t('half'), () => again(() => { if (s.bpm > 60) L.nudge(d.tr, { bpm: s.bpm / 2 }); })), act('2× ' + t('dbl'), () => again(() => { if (s.bpm < 130) L.nudge(d.tr, { bpm: s.bpm * 2 }); }))), tap, note, h('div', 'line', h('span', '', t('one')), act('‹ 1', () => again(() => L.nudge(d.tr, { by: -60 / s.bpm }))), act('1 ›', () => again(() => L.nudge(d.tr, { by: 60 / s.bpm })))), h('div', 'line', h('span', '', t('fine')), act('‹ 5 ms', () => again(() => L.nudge(d.tr, { by: -.005 }))), act('5 ms ›', () => again(() => L.nudge(d.tr, { by: .005 })))), h('p', 'mut', t('jumps')), jumps, ...(s.app ? [] : [del])); show();
  }
  function openTempo() {
    const base = () => { const d = decks[E.gain(0) >= E.gain(1) ? 0 : 1], x = d.playing ? d : decks.find(q => q.playing) || d; return x.tr ? x.tr.bpm * x.m : 174; }, B = base(), num = h('b', 'num big-n'), r = h('input', 'range'); r.type = 'range'; r.min = -10; r.max = 10; r.step = .1; r.setAttribute('aria-label', t('tempo')); const show = () => { num.textContent = mix.bpm.toFixed(1); r.value = (mix.bpm / B - 1) * 100; }; r.oninput = () => { E.tempo(B * (1 + r.value / 100), true); show(); };
    const mv = v => { const b = button('sm', '', () => { E.tempo(mix.bpm + v, true); show(); }); b.textContent = v < 0 ? '− 0.5' : '+ 0.5'; return b; }, o = button('sm wide', '', () => { E.tempo(base(), false); show(); }); o.textContent = t('orig'); open('low tempo', t('tempo'), h('div', 'line mid', mv(-.5), num, mv(.5)), r, h('p', 'mut', t('tempoH')), o); show();
  }
  /* the home screen: iPhones have no button for it, so there are steps; elsewhere the browser offers its own window */
  let offer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; if (sheet && sheet._help) openHelp(); }); addEventListener('appinstalled', () => { offer = null; if (sheet && sheet._help) openHelp(); });
  const apple = () => /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const midiweb = () => !!window.midiweb || apple() && B.supported() && !/Version\/.* Safari\//.test(navigator.userAgent);
  /* the part of the help about the controller, it follows what is plugged in */
  const STORE = 'https://apps.apple.com/app/midiweb-browser/id6757226617';
  function board() {
    const box = h('section', 'inst'), link = (k, u) => { const a = h('a', '', t(k)); a.href = u; if (/^https/.test(u)) { a.target = '_blank'; a.rel = 'noopener'; } return a; }, but = (k, f, cls = 'big') => { const b = button(cls, '', f); b.textContent = t(k); return b; };
    const fill = () => {
      const s = B.state, o = [h('h3', '', t('bd'))];
      if (s === 'on') o.push(h('p', 'ready', t('bd_on', B.name)), but(touchy ? 'bd_only' : 'bd_touch', () => { touchy = !touchy; wide(); sheet.close(); }, 'sm in'), h('p', 'mut', t(E.ears ? 'b_hp' : 'b_nohp')));
      else if (!B.supported()) { if (apple()) o.push(h('p', 'mut', t('bi_h')), h('ol', '', h('li', '', link('bi_1', STORE)), h('li', '', t('bi_2')), h('li', '', link('bi_3', 'midiweb://open-url?url=' + encodeURIComponent(location.origin + location.pathname + '#deck') + '&fullscreen=1')), h('li', '', t('bi_4'))), h('p', 'mut', t('bd_cab'))); else o.push(h('p', 'mut', t('bd_no'))); }
      else { o.push(h('p', 'mut', t('bd_h')), h('p', 'mut', t('bd_cab'))); if (s === 'wait') o.push(h('p', 'state busy', t('bd_wait'))); else { if (['none', 'busy', 'denied', 'other'].includes(s)) o.push(h('p', 'state warn', t('bd_' + s, B.name))); o.push(but('bd_go', () => B.connect())); } }
      box.replaceChildren(...o);
    }; fill(); box._fill = fill; return box;
  }
  function install() {
    const own = matchMedia('(display-mode: standalone)').matches || navigator.standalone, finger = matchMedia('(pointer: coarse)').matches, ios = apple(), ok = h('p', 'ready', t('in_ok')); ok.hidden = true;
    if (midiweb()) return [];                                                                                   // inside MIDIWeb, it has its own way to keep a page
    if (window.caches && isSecureContext) caches.keys().then(L => { ok.hidden = !L.some(k => k.startsWith('djuolingo-mini-')); }).catch(() => {}); if (own || !offer && !finger && !ios) return [ok];
    const box = h('section', 'inst', h('h3', '', t(finger || ios ? 'in_phone' : 'in_pc')), h('p', 'mut', t('in_why')));
    if (offer) { const b = button('big', '', async () => { const e = offer; offer = null; e.prompt(); await e.userChoice.catch(() => {}); if (sheet && sheet._help) openHelp(); }); b.textContent = t('in_btn'); box.append(b); }
    else if (ios) { const s = h('li'); s.innerHTML = t('in_1', ICON.share); box.append(h('ol', '', s, h('li', '', t('in_2')), h('li', '', t('in_3')))); } else box.append(h('p', '', t('in_menu')));
    return [box, ok];
  }
  function openHelp() {
    const sw = button('row sw', '', () => { const v = !G.on; sw.setAttribute('aria-checked', v); guide(v); const d = sheet; if (v) setTimeout(() => d.close(), 260); }); sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', G.on); sw.append(h('div', '', h('b', '', t('gd')), h('span', '', t('gdH'))), h('i'));
    const ol = h('ul', 'help', ...(B.on ? ['b1', 'b2', B.has('browse') && B.has('load1') && 'b3', 'b4', B.has('fxon') && 'b5'].filter(Boolean) : ['g1', 'g2', 'g3', 'g4']).map(k => h('li', '', t(k)))), more = [], bd = board(), nv = h('p', 'state'); nv.hidden = !stale; if (stale) { const b = button('sm in', '', () => location.reload()); b.textContent = t('up_b'); nv.append(t('up') + ' ', b); }
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) { const g = h('dl', 'keys'), R = [['k_play', KEYS[0].play, KEYS[1].play], ['k_pads', ...KEYS[0].pads, '', ...KEYS[1].pads], ['k_fx', 'KeyW', 'KeyE', 'KeyR', '', 'KeyO', 'KeyI', 'KeyU'], ['k_eq', ...KEYS[0].eq, '', ...KEYS[1].eq], ['k_filter', ...KEYS[0].f, '', ...KEYS[1].f], ['swap', 'Space'], ['k_xf', 'ArrowLeft', 'ArrowRight'], ['k_tempo', 'ArrowUp', 'ArrowDown'], ['k_load', KEYS[0].load, KEYS[1].load], ['k_go', 'Enter']]; R.forEach(([k, ...c]) => g.append(h('dt', '', ...c.map(x => x ? kbd(x) : ' ')), h('dd', '', t(k)))); more.push(h('h3', '', t('keys')), g); }
    const l = button('sm', '', () => { lang = lang === 'cs' ? 'en' : 'cs'; try { localStorage.setItem('dj-lang', lang); } catch (e) {} speak(); openHelp(); }); l.textContent = t('lang'); const a = h('a', '', t('teach')); a.href = '../'; const d = open('hlp', t('help'), nv, sw, ...(B.on ? [bd, ol] : [...install(), bd, ol]), ...more, h('p', 'mut', a), l); d._help = true; d._board = bd._fill; d._bd = bd; names();
  }

  /* ---- keyboard: the left hand has deck A, the right hand deck B ---- */
  const NAMES = { Space: 'SPACE', Enter: 'ENTER', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' }; let map = null; const names = () => document.querySelectorAll('kbd[data-c]').forEach(k => { const c = k.dataset.c; k.textContent = NAMES[c] || (/^Digit/.test(c) ? c[5] : (map && map.get(c) || c.slice(3)).toUpperCase()); });
  const down = new Set(), press = {}, release = {}; [0, 1].forEach(i => { const K = KEYS[i], u = () => ui.deck[i], B = (code, el, a, b) => { press[code] = () => { if (el().disabled) return; el().classList.add('down'); a(); }; release[code] = () => { el().classList.remove('down'); if (b) b(); }; }, d = decks[i];
    K.pads.forEach((c, n) => B(c, () => u().pads[n], () => jump(i, n))); B(K.play, () => u().play, () => playing(i)); B(K.loop, () => u().loop, () => d.loopBar(!d.loop)); B(K.roll, () => u().roll, () => d.roll(true), () => d.roll(false)); B(K.echo, () => u().echo, () => { E.audio(); E.echo(i, true); }, () => E.echo(i, false)); K.eq.forEach((c, n) => B(c, () => u().eq[EQ[n]], () => u().eq[EQ[n]]._tap())); press[K.load] = () => openLib(i); });
  press.Space = () => { ui.swap.classList.add('down'); swap(); }; release.Space = () => ui.swap.classList.remove('down');
  press.Enter = () => G.act();
  let kt = 0, stopAt = null; function held() { const n = performance.now(), dt = Math.min(.05, (n - kt) / 1000); kt = n; [0, 1].forEach(i => { const f = KEYS[i].f, v = (down.has(f[1]) ? 1 : 0) - (down.has(f[0]) ? 1 : 0); if (v) { E.filter(i, mix.filter[i] + v * dt * .8); held['f' + i] = true; } else if (held['f' + i]) { const q = mix.filter[i], s = dt * 4; E.filter(i, Math.abs(q) < s ? 0 : q - Math.sign(q) * s); if (!mix.filter[i]) held['f' + i] = false; } });
    const x = (down.has('ArrowRight') ? 1 : 0) - (down.has('ArrowLeft') ? 1 : 0); if (x && stopAt !== x) { const a = mix.xf, b = clamp(a + x * dt * 1.4, -1, 1); if (a && Math.sign(a) !== Math.sign(b)) { E.cross(0); stopAt = x; } else { E.cross(b); step(); } } if (!x) stopAt = null; const y = (down.has('ArrowUp') ? 1 : 0) - (down.has('ArrowDown') ? 1 : 0); if (y) E.tempo(mix.bpm + y * dt * 4, true); }
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const el = document.activeElement; if (sheet) { if (/^Arrow(Up|Down)$/.test(e.code) && sheet._lib) { const L = [...sheet.querySelectorAll('.row')], k = L.indexOf(el); L[clamp(k + (e.code === 'ArrowUp' ? -1 : 1), 0, L.length - 1)].focus(); e.preventDefault(); } return; }
    if (el && el._key && /^Arrow/.test(e.code)) { el._key(/Up|Right/.test(e.code) ? 1 : -1); e.preventDefault(); return; } if (el && el._tap && e.code === 'Enter') { el._tap({ clientX: innerWidth / 2 }); return; } if (e.code === 'Enter' && el && el.tagName === 'BUTTON') return; const f = press[e.code]; if (!f && !/^Arrow|^Key[ZXNM]$/.test(e.code)) return; e.preventDefault(); if (e.repeat || down.has(e.code)) return; down.add(e.code); if (f) f();
  });
  addEventListener('keyup', e => { if (!down.delete(e.code)) return; if (release[e.code]) release[e.code](); if (e.code === 'Space') e.preventDefault(); }); addEventListener('blur', () => { for (const c of down) if (release[c]) release[c](); down.clear(); });

  /* ---- start ---- */
  function speak() { document.documentElement.lang = lang; document.title = t('title'); document.querySelectorAll('[data-l]').forEach(e => e._l(e)); if (ui.hint) hint(ui.hint); }
  build(); document.body.append(picker); speak(); names(); scrub(); if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { map = m; names(); }).catch(() => {});
  app.addEventListener('mousedown', e => e.preventDefault()); app.addEventListener('contextmenu', e => e.preventDefault()); for (const e of ['gesturestart', 'dblclick']) document.addEventListener(e, x => x.preventDefault());
  addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); add([...e.dataTransfer.files].filter(f => /^audio|^$/.test(f.type) || /\.(mp3|m4a|aac|wav|flac|aiff?|ogg|opus)$/i.test(f.name))); });
  addEventListener('beforeunload', e => { if (decks.some(d => d.playing) && !matchMedia('(pointer: coarse)').matches) { e.preventDefault(); e.returnValue = ''; } });
  try { if (localStorage.getItem('dj-mini-guide') === '1') guide(true); } catch (e) {}
  B.start({ jump, playing, sound, say: k => say(t(k)), browse, pick, state });
  /* #deck is the link to send: it opens the help at the controller; inside MIDIWeb it connects right away */
  if (location.hash === '#deck') { history.replaceState(null, '', location.pathname); if (midiweb()) B.connect(); else { openHelp(); sheet._bd.scrollIntoView({ block: 'start' }); B.auto(); } } else B.auto();
  const PAIRS = ['AB', 'CE', 'FA', 'BC', 'DA', 'GE', 'HA', 'IE', 'JD', 'KF', 'LB'], n = new Date(), pair = PAIRS[Math.floor((n - n.getTimezoneOffset() * 6e4) / 864e5) % PAIRS.length]; ui.deck[1].busy = true; load(0, 'c:' + pair[0]).then(() => { if (!ui.hint) hint(1); if (!turn[1]) return load(1, 'c:' + pair[1]); }); /* a track picked in the meantime stays */ loop(); setInterval(() => { if (document.hidden) decks.forEach(d => d.tr && d.tick()); }, 500);
  /* updates: a new version downloads in the background. It starts with the next opening, or right away if nobody has touched anything yet or the app comes back after a longer while. */
  if ('serviceWorker' in navigator && isSecureContext) {
    let had = !!navigator.serviceWorker.controller; const sw = navigator.serviceWorker, idle = () => !decks.some(d => d.playing || d.waiting) && !adding; let reg = null, used = false, away = 0; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { used = true; }, { once: true, capture: true });
    sw.register('sw.js').then(r => { reg = r; }).catch(() => {}); sw.addEventListener('controllerchange', () => { if (!had) { had = true; return; } stale = true; if (!used && !B.on && !sheet && idle()) location.reload(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { away = Date.now(); return; } if (stale && idle() && Date.now() - away > 6e5) { location.reload(); return; } if (reg) reg.update().catch(() => {}); }); addEventListener('online', () => { if (reg) reg.update().catch(() => {}); });
  }
  window.Mini = { load, add, openLib, openHelp, edit, guide, lit, TX };
})();
