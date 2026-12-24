/* How to control the app without a mouse, with the controller or the keyboard. The #controls page and the same overview on top of everything (SHIFT and a press of the rotary knob, or the ? key). */
(function () {
  'use strict';
  const { h } = window.W, A = window.APP;
  const S = [
    ['anywhere', 'Všude', [['LOAD 2', 'pokračovat'], ['LOAD 1', 'znovu nebo zpátky'], ['Knoflík', 'otoč = vyber, stiskni = potvrď'], ['SHIFT + otočit knoflík', 'další stránka z menu'], ['SHIFT + stisk knoflíku', 'tahle nápověda']]],
    ['play', 'Cvičení', [['Pady A až H', 'vyber odpověď'], ['PLAY', 'pustit ukázku, pak pokračovat'], ['Jogy', 'míříš na obrázek, PLAY potvrdí'], ['Stisk knoflíku', 'přeskočit misi'], ['LOAD 1', 'začít misi znovu']]],
    ['sets', 'Stavba setu', [['Pady A až H', 'přidat track'], ['Stejný pad znovu', 'odebrat ho'], ['LOAD 1', 'vrátit poslední'], ['PLAY', 'hotovo'], ['Pravý a levý pad', 'co vyměnit a za co']]],
    ['freestyle', 'Freestyle', [['Knoflík', 'otoč = seznam tracků'], ['LOAD 1 a LOAD 2', 'nahrát track na deck'], ['Stisk knoflíku', 'přeskočit čekání'], ['Všechno ostatní', 'jako v rekordboxu']]]];
  const K = [
    ['anywhere', 'Všude', [['Enter', 'pokračovat'], ['Tab', 'na další tlačítko'], ['?', 'tahle nápověda'], ['Esc', 'zavřít nápovědu']]],
    ['play', 'Cvičení', [['A až H', 'vyber odpověď, ťukej do rytmu'], ['Mezerník', 'pustit hudbu, pak ťuknout'], ['Šipky', 'míříš na pult nebo na obrázek'], ['Enter', 'potvrdit'], ['Nahoru a dolů', 'otočit vybraným knoflíkem']]],
    ['sets', 'Stavba setu', [['A až H', 'přidat track'], ['Stejné písmeno znovu', 'odebrat ho'], ['Backspace', 'vrátit poslední'], ['Enter', 'hotovo']]],
    ['freestyle', 'Mise a Freestyle', [['Q a P', 'PLAY vlevo a vpravo'], ['W a O', 'SYNC vlevo a vpravo'], ['1–4 a 7–0', 'hot cues vlevo a vpravo'], ['X', 'prohodit basy'], ['Čárka a tečka', 'posunout B'], ['Šipky', 'do stran vybereš, nahoru a dolů otočíš']]]];
  K.splice(3, 0, ['songs', 'Moje songy', [['Nahoru a dolů', 'vybrat song'], [`L a ${window.I18N.lang === 'cs' ? 'P' : 'R'}`, 'dát ho na levý nebo pravý deck'], ['Mezerník', 'pustit a zastavit'], ['Doleva a doprava', 'posunout značku'], ['+ a −', 'přiblížit a oddálit'], ['Delete', 'odebrat, podruhé potvrdit']]]);
  const TITLE = 'Ovládání bez myši', mission = () => { const c = window.GAME.cur(); return !!document.querySelector('.les.m') || !!(c && c.e && c.e.k === 'mission'); };
  const here = () => { const r = location.hash.slice(1).split('/')[0]; return r === 'play' ? 'play' : r === 'sets' ? 'sets' : r === 'freestyle' ? 'freestyle' : r === 'songs' ? 'songs' : 'anywhere'; };
  const grid = (cur, kb) => { const g = h('div', 'hlp-g' + (kb ? ' kb' : '')); if (kb && mission()) cur = 'freestyle'; (kb ? K : S).forEach(([id, n, L]) => { const d = h('section', 'hlp-s' + (id === cur ? ' cur' : '')); d.append(h('h2', '', n)); L.forEach(([a, b]) => { const p = h('p'); p.append(h('b', '', a), h('span', '', b)); d.append(p); }); g.append(d); }); return g; };
  /* the controller or the keyboard, first the one in use */
  const both = cur => { const d = h('div'), t = h('div', 'tabs'), bs = ['Pult', 'Klávesnice'].map((n, i) => { const b = A.btn(n, 'tab', () => show(i)); t.append(b); return b; }), show = i => { bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); d.replaceChildren(t, grid(cur, i === 1)); }; show(window.FLXMIDI.state === 'on' ? 0 : 1); return d; };
  let box; const close = () => { if (box) box.remove(); box = null; };
  window.HELPER = { toggle() { if (box) { close(); return; } box = h('div', 'hlp'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TITLE); const c = h('div', 'hlp-c'), t = h('div', 'sng-h'); t.append(h('h1', '', TITLE), A.btn('Zavřít', '', close)); c.append(t, both(here())); box.append(c); box.onclick = e => { if (e.target === box) close(); }; document.body.append(box); }, close };
  addEventListener('hashchange', close); addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) window.HELPER.toggle(); });
  window.PAGES.controls = () => { const p = h('div', 'page wide'); p.append(h('h1', '', TITLE), h('p', 'lead', 'S pultem klikni jednou myší nebo zmáčkni klávesu, ať prohlížeč pustí zvuk.'), both('')); A.main.replaceChildren(p); return () => {}; };
})();
