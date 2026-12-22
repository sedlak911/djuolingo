/* Ovládání bez myši. Tlačítko s data-hw="load1" zmáčkne LOAD 1 na pultu, load2 je LOAD 2, browse je otočný knoflík.
   Tyhle tři v simulátoru nic nedělají, takže se nepletou do hraní. */
(function () {
  'use strict';
  const MI = window.FLXMIDI, { h } = window.W, seen = e => !e.disabled && e.getClientRects().length > 0; let last = 0;
  MI.listeners.add((t, id, v, o) => {
    if (t === 'turn') { pick(v); return; } if (t === 'help') { window.HELPER.toggle(); return; } if (t === 'nav') { menu(v); return; }
    if (t !== 'press' || o.turn || !/^(load[12]|browse)$/.test(id) || performance.now() - last < 250) return;
    const b = [...document.querySelectorAll(`[data-hw="${id}"]`)].filter(seen).pop(); if (!b) return; last = performance.now();
    setTimeout(() => { if (b.isConnected && seen(b)) b.click(); });   // až zprávu dostanou všichni ostatní
  });
  /* SHIFT a otočný knoflík: další stránka z hlavního menu */
  let navT = 0; function menu(v) { if (performance.now() - navT < 220) return; navT = performance.now(); const L = [...document.querySelectorAll('#rail .mainnav a')], i = L.findIndex(a => a.classList.contains('cur')); location.hash = L[((i < 0 ? 0 : i + v) + L.length) % L.length].getAttribute('href'); }
  /* na cestě a ve Stavbě setu se knoflíkem vybírá */
  function pick(v) {
    const lab = [...document.querySelectorAll('.lab-t .lab-i')]; if (lab.length) { const c = lab.findIndex(b => b.dataset.hw), k = Math.max(0, Math.min(lab.length - 1, c + (c < 0 ? 1 : v))); lab.forEach(b => { delete b.dataset.hw; b.classList.remove('pick'); }); lab[k].dataset.hw = 'browse'; lab[k].classList.add('pick'); return; }
    const n = [...document.querySelectorAll('.path .nb')]; if (!n.length) return; const c = n.findIndex(b => b.dataset.hw), s = c >= 0 ? c : n.findIndex(b => b.parentNode.classList.contains('next')), k = Math.max(0, Math.min(n.length - 1, s + v));
    n.forEach(b => { delete b.dataset.hw; b.parentNode.classList.remove('pick'); }); n[k].dataset.hw = 'browse'; n[k].parentNode.classList.add('pick'); n[k].scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  /* prohlížeč pustí zvuk až po prvním kliknutí nebo klávese, zpráva z pultu mu nestačí */
  const tip = h('div', 'hw-tip', 'Klikni jednou kamkoli do okna, jinak prohlížeč nepustí zvuk. Pak už stačí pult.'); tip.setAttribute('role', 'status');
  const up = () => { const on = MI.state === 'on'; document.body.classList.toggle('hw', on); if (on && navigator.userActivation && !navigator.userActivation.hasBeenActive) document.body.append(tip); else tip.remove(); };
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { if (tip.isConnected) { tip.remove(); window.SimU.audio().resume(); } }, true));
  MI.stateFns.add(up); if (document.body) up(); else document.addEventListener('DOMContentLoaded', up);
})();
