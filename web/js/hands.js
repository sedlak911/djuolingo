/* Ovládání bez myši. Tlačítko s data-hw="load1" zmáčkne LOAD 1 na pultu, load2 je LOAD 2, browse je otočný knoflík.
   Tyhle tři v simulátoru nic nedělají, takže se nepletou do hraní. */
(function () {
  'use strict';
  const MI = window.FLXMIDI, { h } = window.W, seen = e => !e.disabled && e.getClientRects().length > 0; let last = 0;
  MI.listeners.add((t, id, v, o) => {
    if (t === 'turn') { pick(v); return; }
    if (t !== 'press' || o.turn || !/^(load[12]|browse)$/.test(id) || performance.now() - last < 250) return;
    const b = [...document.querySelectorAll(`[data-hw="${id}"]`)].filter(seen).pop(); if (!b) return; last = performance.now();
    setTimeout(() => { if (b.isConnected && seen(b)) b.click(); });   // až zprávu dostanou všichni ostatní
  });
  /* na cestě se knoflíkem vybírá lekce */
  function pick(v) {
    const n = [...document.querySelectorAll('.path .nb')]; if (!n.length) return; const c = n.findIndex(b => b.dataset.hw), s = c >= 0 ? c : n.findIndex(b => b.parentNode.classList.contains('next')), k = Math.max(0, Math.min(n.length - 1, s + v));
    n.forEach(b => { delete b.dataset.hw; b.parentNode.classList.remove('pick'); }); n[k].dataset.hw = 'browse'; n[k].parentNode.classList.add('pick'); n[k].scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  /* prohlížeč pustí zvuk až po prvním kliknutí nebo klávese, zpráva z pultu mu nestačí */
  const tip = h('div', 'hw-tip', 'Klikni jednou kamkoli do okna, jinak prohlížeč nepustí zvuk. Pak už stačí pult.'); tip.setAttribute('role', 'status');
  const up = () => { const on = MI.state === 'on'; document.body.classList.toggle('hw', on); if (on && navigator.userActivation && !navigator.userActivation.hasBeenActive) document.body.append(tip); else tip.remove(); };
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { if (tip.isConnected) { tip.remove(); window.SimU.audio().resume(); } }, true));
  MI.stateFns.add(up); if (document.body) up(); else document.addEventListener('DOMContentLoaded', up);
})();
