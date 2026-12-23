/* Control without a mouse. A button with data-hw="load1" is pressed by LOAD 1 on the controller, load2 is LOAD 2, browse is the rotary knob.
   These three do nothing in the simulator, so they don't get in the way of playing. */
(function () {
  'use strict';
  const MI = window.FLXMIDI, { h } = window.W, seen = e => !e.disabled && e.getClientRects().length > 0; let last = 0;
  MI.listeners.add((t, id, v, o) => {
    if (t === 'turn') { pick(v); return; } if (t === 'help') { window.HELPER.toggle(); return; } if (t === 'nav') { menu(v); return; }
    if (t !== 'press' || o.turn || !/^(load[12]|browse)$/.test(id) || performance.now() - last < 250) return;
    const b = [...document.querySelectorAll(`[data-hw="${id}"]`)].filter(seen).pop(); if (!b) return; last = performance.now();
    setTimeout(() => { if (b.isConnected && seen(b)) b.click(); });   // after everybody else got the message
  });
  /* SHIFT and the rotary knob: next page of the main menu */
  let navT = 0; function menu(v) { if (performance.now() - navT < 220) return; navT = performance.now(); const L = [...document.querySelectorAll('#rail .mainnav a')], i = L.findIndex(a => a.classList.contains('cur')); location.hash = L[((i < 0 ? 0 : i + v) + L.length) % L.length].getAttribute('href'); }
  /* on the path and in the set builder the knob picks */
  function pick(v) {
    const lab = [...document.querySelectorAll('.lab-t .lab-i,.shop .shop-i')]; if (lab.length) { const c = lab.findIndex(b => b.dataset.hw), k = Math.max(0, Math.min(lab.length - 1, c + (c < 0 ? 1 : v))); lab.forEach(b => { delete b.dataset.hw; b.classList.remove('pick'); }); lab[k].dataset.hw = 'browse'; lab[k].classList.add('pick'); return; }
    const n = [...document.querySelectorAll('.path .nb')]; if (!n.length) return; const c = n.findIndex(b => b.dataset.hw), s = c >= 0 ? c : n.findIndex(b => b.parentNode.classList.contains('next')), k = Math.max(0, Math.min(n.length - 1, s + v));
    n.forEach(b => { delete b.dataset.hw; b.parentNode.classList.remove('pick'); }); n[k].dataset.hw = 'browse'; n[k].parentNode.classList.add('pick'); n[k].scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  /* the browser allows sound only after the first click or key, a message from the controller is not enough */
  const tip = h('div', 'hw-tip', 'Klikni jednou kamkoli do okna, jinak prohlížeč nepustí zvuk. Pak už stačí pult.'); tip.setAttribute('role', 'status');
  const up = () => { const on = MI.state === 'on'; document.body.classList.toggle('hw', on); if (on && navigator.userActivation && !navigator.userActivation.hasBeenActive) document.body.append(tip); else tip.remove(); };
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { if (tip.isConnected) { tip.remove(); window.SimU.audio().resume(); } }, true));
  /* controllers for four decks: lessons use deck 1 and 2 only */
  const four = h('div', 'hw-tip', 'Pult je přepnutý na deck 3 nebo 4. Přepni ho na deck 1 a 2.'); four.setAttribute('role', 'status'); let fourT; MI.listeners.add(t => { if (t === 'deck34') { document.body.append(four); clearTimeout(fourT); fourT = setTimeout(() => four.remove(), 5000); } else if (t === 'press') four.remove(); });
  MI.stateFns.add(up); if (document.body) up(); else document.addEventListener('DOMContentLoaded', up);
})();
