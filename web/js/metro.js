/* Metronome: the W.metro widget (in a lesson and on the #metronome page). Tapping measures how steadily you keep the tempo. */
(function () {
  'use strict';
  const U = window.SimU, A = window.APP, MI = window.FLXMIDI, { h } = window.W, { btn } = A;
  window.W.metro = (host, opt = {}) => {
    let bpm = opt.bpm || 174, gap = !!opt.gap, on = false, tm = 0, raf = 0, q = [], n = 0, next = 0, taps = [], err = [], ns = []; host.classList.add('met');
    const num = h('div', 'met-n'), nb = h('b', '', bpm), dots = h('div', 'cnt4'), sl = h('input'), row = h('div', 'row'), msg = h('p', 'met-m', 'Pusť metronom a ťukej do rytmu.'), st = h('div', 'fs-s'); for (let i = 0; i < 4; i++) dots.append(h('i')); num.append(nb, h('span', '', 'BPM')); sl.type = 'range'; sl.min = 60; sl.max = 200; sl.setAttribute('aria-label', 'Tempo'); msg.setAttribute('role', 'status');
    const set = v => { bpm = Math.max(60, Math.min(200, Math.round(v))); nb.textContent = bpm; sl.value = bpm; sl.style.setProperty('--v', (bpm - 60) / 1.4 + '%'); err = []; }; sl.oninput = () => set(+sl.value);
    const go = btn('Pustit', 'pri huge', () => on ? stop() : start()), tap = btn('Ťuk', 'huge met-t', () => {}); tap.onpointerdown = e => { e.preventDefault(); hit(); }; tap.onkeydown = e => { if (/^(Enter| )$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) hit(); } };
    [90, 120, 174].forEach(v => st.append(btn(String(v), '', () => set(v)))); const g = btn('Každý druhý takt ticho', 'tog', () => { gap = !gap; g.setAttribute('aria-pressed', gap); err = []; }); g.setAttribute('aria-pressed', gap); row.append(go, tap); const r2 = h('div', 'row'); r2.append(st, g); host.append(num, dots, sl, row, msg, r2); set(bpm);
    function click(t, hi, quiet) { q.push([t, n % 4, quiet]); if (quiet) return; const ac = U.audio(), o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = hi ? 1900 : 1200; v.gain.setValueAtTime(.45, t); v.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(v); v.connect(ac.vol); o.start(t); o.stop(t + .06); ns.push(o); if (ns.length > 40) ns.splice(0, 20); }
    function start() { const ac = U.audio(); ac.resume(); on = true; n = 0; q = []; err = []; next = ac.currentTime + .12; go.textContent = 'Zastavit'; go.classList.remove('pri'); const f = () => { while (next < ac.currentTime + .15) { click(next, n % 4 === 0, gap && Math.floor(n / 4) % 2 === 1); n++; next += 60 / bpm; } }; tm = setInterval(f, 25); f(); draw(); }
    function stop() { on = false; clearInterval(tm); cancelAnimationFrame(raf); ns.forEach(o => { try { o.stop(); } catch (e) {} }); ns = []; go.textContent = 'Pustit'; go.classList.add('pri'); [...dots.children].forEach(x => x.className = ''); }
    function draw() { raf = requestAnimationFrame(draw); const t = U.audio().currentTime, l = q.filter(x => x[0] <= t).pop(); if (q.length > 12) q = q.slice(-12); if (l) [...dots.children].forEach((x, i) => { x.className = i === l[1] ? (l[2] ? 'mut' : 'on') : ''; }); }
    function hit() {
      const t = U.audio().currentTime; tap.classList.remove('bump'); void tap.offsetWidth; tap.classList.add('bump');
      if (!on) { taps = taps.filter(x => t - x < 2.5).concat(t).slice(-8); if (taps.length > 3) { set(60 * (taps.length - 1) / (t - taps[0])); msg.textContent = `Ťukáš ${bpm} BPM.`; } else msg.textContent = 'Ťukej dál, změřím ti tempo.'; return; }
      const d = q.concat([[next]]).map(x => t - x[0]).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; err = err.concat(d).slice(-16); if (err.length < 4) { msg.textContent = 'Ťukej dál…'; return; } const av = err.reduce((a, b) => a + b, 0) / err.length, sp = Math.round(Math.sqrt(err.reduce((a, b) => a + (b - av) ** 2, 0) / err.length) * 1000); msg.textContent = sp < 18 ? `Držíš tempo skvěle, kolísáš o ${sp} ms.` : sp < 40 ? `Dobrý, kolísáš o ${sp} ms.` : `Kolísáš o ${sp} ms. Zkus pomaleji a počítej nahlas.`; if (err.length === 16 && sp < 40 && opt.done) opt.done();
    }
    const l = (t, id) => { if (t !== 'press') return; if (/play$/.test(id)) on ? stop() : start(); if (/pad\d$/.test(id)) hit(); }, key = e => { if (e.code !== 'Space' || /INPUT|TEXTAREA/.test(e.target.tagName) || (e.target.tagName === 'BUTTON' && !(on && e.target === go))) return; /* after a click on Start, Space taps and doesn't stop it */ e.preventDefault(); if (!e.repeat) hit(); }; MI.listeners.add(l); addEventListener('keydown', key);
    return () => { stop(); MI.listeners.delete(l); removeEventListener('keydown', key); };
  };
  window.PAGES.metronome = () => { const p = h('div', 'page'), d = h('div'); p.append(h('h1', '', 'Metronom'), h('p', 'lead', 'Ťukej mezerníkem, myší nebo padem. Bez metronomu ti změřím tempo songu, který posloucháš.'), d); A.main.replaceChildren(p); return window.W.metro(d); };
})();
