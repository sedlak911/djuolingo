/* How to control the app with the controller only. The #controls page and the same overview on top of everything (SHIFT and a press of the rotary knob, or the ? key). */
(function () {
  'use strict';
  const { h } = window.W, A = window.APP;
  const S = [
    ['anywhere', 'Všude', [['LOAD 2', 'pokračovat'], ['LOAD 1', 'znovu nebo zpátky'], ['Knoflík', 'otoč = vyber, stiskni = potvrď'], ['SHIFT + otočit knoflík', 'další stránka z menu'], ['SHIFT + stisk knoflíku', 'tahle nápověda']]],
    ['play', 'Cvičení', [['Pady A až H', 'vyber odpověď'], ['PLAY', 'pustit ukázku, pak pokračovat'], ['Jogy', 'míříš na obrázek, PLAY potvrdí'], ['Stisk knoflíku', 'přeskočit misi'], ['LOAD 1', 'začít misi znovu']]],
    ['sets', 'Stavba setu', [['Pady A až H', 'přidat track'], ['Stejný pad znovu', 'odebrat ho'], ['LOAD 1', 'vrátit poslední'], ['PLAY', 'hotovo'], ['Pravý a levý pad', 'co vyměnit a za co']]],
    ['freestyle', 'Freestyle', [['Knoflík', 'otoč = seznam tracků'], ['LOAD 1 a LOAD 2', 'nahrát track na deck'], ['Stisk knoflíku', 'přeskočit čekání'], ['Všechno ostatní', 'jako v rekordboxu']]]];
  const here = () => { const r = location.hash.slice(1).split('/')[0]; return r === 'play' ? 'play' : r === 'sets' ? 'sets' : r === 'freestyle' ? 'freestyle' : 'anywhere'; };
  const grid = cur => { const g = h('div', 'hlp-g'); S.forEach(([id, n, L]) => { const d = h('section', 'hlp-s' + (id === cur ? ' cur' : '')); d.append(h('h2', '', n)); L.forEach(([a, b]) => { const p = h('p'); p.append(h('b', '', a), h('span', '', b)); d.append(p); }); g.append(d); }); return g; };
  let box; const close = () => { if (box) box.remove(); box = null; };
  window.HELPER = { toggle() { if (box) { close(); return; } box = h('div', 'hlp'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Ovládání pultem'); const c = h('div', 'hlp-c'), t = h('div', 'sng-h'); t.append(h('h1', '', 'Ovládání pultem'), A.btn('Zavřít', '', close)); c.append(t, grid(here())); box.append(c); box.onclick = e => { if (e.target === box) close(); }; document.body.append(box); }, close };
  addEventListener('hashchange', close); addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) window.HELPER.toggle(); });
  window.PAGES.controls = () => { const p = h('div', 'page wide'); p.append(h('h1', '', 'Ovládání pultem'), h('p', 'lead', 'Myš potřebuješ jen na začátku: jedno kliknutí zapne v prohlížeči zvuk.'), grid('')); A.main.replaceChildren(p); return () => {}; };
})();
