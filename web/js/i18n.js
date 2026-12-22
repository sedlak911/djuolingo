/* Jazyk. Appka je napsaná česky; v angličtině se texty překládají při vložení do stránky podle slovníku en.js. Výchozí je angličtina. */
(function () {
  'use strict';
  let lang = 'en'; try { lang = localStorage.getItem('dj-lang') === 'cs' ? 'cs' : 'en'; } catch (e) {}
  const set = l => { try { localStorage.setItem('dj-lang', l); } catch (e) {} location.reload(); }; document.documentElement.lang = lang;
  window.I18N = { lang, set, miss: new Set() }; window.T = s => s; if (lang === 'cs') return;
  const D = window.EN, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), low = {}, PAT = [];
  for (const k in D) { low[k.trim()] = D[k].trim(); if (!/\{\d\}/.test(k)) continue; const ids = []; const re = esc(k.trim()).replace(/\\\{(\d)\\\}/g, (m, n) => { ids.push(n); return '(.*?)'; }); PAT.push({ re: new RegExp('^' + re + '$', 's'), ids, to: D[k].trim(), w: k.replace(/\{\d\}/g, '').length }); }
  PAT.sort((a, b) => b.w - a.w); const memo = new Map(), CZ = /[áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/;
  const one = s => { if (low[s] != null) return low[s]; const c = s.charAt(0).toUpperCase() + s.slice(1); if (c !== s && low[c] != null) return low[c].charAt(0).toLowerCase() + low[c].slice(1); for (const p of PAT) { if (p.w < 2) continue; const m = p.re.exec(s); if (!m) continue; const g = {}; p.ids.forEach((n, i) => { g[n] = part(m[i + 1]); }); return p.to.replace(/\{(\d)\}/g, (x, n) => g[n] ?? x); } return null; };
  /* kousek uvnitř věty: může zůstat, jak je (číslo, název songu) */
  const part = s => { const t = s.trim(); if (!t || /^[\d\s.,:%×+−/-]+$/.test(t)) return s; return s.replace(t, () => all(t) ?? t); };
  /* víc vět za sebou: nejdelší známý začátek, pak zbytek */
  const all = s => { const w = one(s); if (w != null) return w; const cut = []; const re = /[.!?…:,] +/g; let m; while ((m = re.exec(s))) cut.push(m.index + m[0].length); for (const i of cut.reverse()) { const q = s.slice(0, i).trim(), e = /[:,]$/.test(q) ? q.slice(-1) : ''; let a = one(q); if (a == null && e) { a = one(q.slice(0, -1)); if (a == null && !CZ.test(q)) a = q.slice(0, -1); if (a != null) a += e; } if (a == null) continue; const b = s.slice(i), r = all(b); if (r != null || !CZ.test(b)) return a + ' ' + (r ?? b); } return null; };
  const tr = window.T = s => { const t = s.trim(); if (!t || !/[a-zá-ž]/i.test(t)) return s; if (memo.has(s)) return memo.get(s); const r = all(t); if (r == null) window.I18N.miss.add(t); const o = r == null ? s : s.replace(t, () => r); if (memo.size > 4000) memo.clear(); memo.set(s, o); return o; };
  const AT = ['title', 'aria-label', 'placeholder', 'alt'], out = new WeakMap(), skip = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || !!e.closest('[data-raw],textarea,script,style'); };
  const text = n => { const v = n.nodeValue; if (out.get(n) === v || skip(n)) return; let r; const p = n.parentElement; if (v === 'P' && p && p.matches('.sng-d,.m-hl,.hndt')) r = 'R'; else r = tr(v); out.set(n, r); if (r !== v) n.nodeValue = r; };
  const attr = (e, a) => { const v = e.getAttribute(a); if (!v || skip(e)) return; const k = e['_t' + a]; if (k === v) return; const r = tr(v); e['_t' + a] = r; if (r !== v) e.setAttribute(a, r); };
  const walk = n => { if (n.nodeType === 3) { text(n); return; } if (n.nodeType !== 1) return; AT.forEach(a => attr(n, a)); if (n.dataset && n.dataset.hwt) n.dataset.hwt = tr(n.dataset.hwt); if (n.dataset && n.dataset.k && n.classList.contains('sng-m')) n.dataset.k = tr(n.dataset.k); n.childNodes.forEach(walk); };
  new MutationObserver(L => { for (const m of L) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attr(m.target, m.attributeName); } }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT }); walk(document.documentElement);
})();
