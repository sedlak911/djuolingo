/* Feedback: notes are written along the way, saved automatically and can be sent with the app version. */
(function () {
  'use strict';
  const { h } = window.W, KEY = 'dj-notes', N = window.NOTES = {}; let mem = '', box, ta, msg;
  N.get = () => { try { return localStorage.getItem(KEY) || mem; } catch (e) { return mem; } };
  N.set = t => { mem = t; try { localStorage.setItem(KEY, t); } catch (e) {} if (ta && ta.value !== t) ta.value = t; };
  const say = t => { msg.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { msg.textContent = ''; }, 6000); };
  const text = () => { const b = (navigator.userAgent.match(/(Edg|OPR|Firefox|Chrome)\/\d+/) || [window.T('jiný prohlížeč')])[0].replace('Edg/', 'Edge/').replace('/', ' '); return `DJUOLINGO v${window.VERSION}, ${b}, FLX4 ${window.T(window.FLXMIDI.state === 'on' ? 'připojený' : 'nepřipojený')}\n\n${N.get().trim()}\n`; };
  async function copy() { const t = text(); try { await navigator.clipboard.writeText(t); } catch (e) { const x = h('textarea'); x.value = t; box.append(x); x.select(); const ok = document.execCommand('copy'); x.remove(); if (!ok) { say('Nešlo to, ulož je do souboru.'); return; } } say('Zkopírováno, vlož to do zprávy.'); }
  function save() { const a = h('a'); a.href = URL.createObjectURL(new Blob([text().replace(/\n/g, '\r\n')], { type: 'text/plain' })); a.download = `DJUOLINGO feedback v${window.VERSION}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); say('Uloženo do Stažených souborů.'); }
  /* a new GitHub issue with the text filled in; a long text doesn't fit in the address, the rest goes to the clipboard */
  const MAX = 6000; N.issue = () => { const t = N.get().trim(), c = Array.from(text()); let b = c.join(''); while (encodeURIComponent(b).length > MAX) b = c.splice(-50) && c.join(''); return { cut: b !== text(), url: 'https://github.com/sedlak911/djuolingo/issues/new?title=' + encodeURIComponent(Array.from(t.split('\n')[0]).slice(0, 80).join('')) + '&body=' + encodeURIComponent(b) }; };
  async function issue() { if (!N.get().trim()) { say('Nejdřív něco napiš.'); return; } const { url, cut } = N.issue(); window.open(url, '_blank', 'noopener'); if (cut) { await copy(); say('Text je dlouhý. Celý máš ve schránce, vlož ho tam.'); } else say('Na GitHubu to zkontroluj a odešli. Bude to veřejné.'); }
  function build() {
    box = h('aside', 'notes'); box.hidden = true; const btn = (t, c, f) => { const b = h('button', 'btn ' + c, t); b.onclick = () => { if (f !== wipe) del.reset(); f(); }; return b; }, hd = h('div', 'notes-h'), l = h('label', '', 'Feedback'), row = h('div', 'notes-b'); ta = h('textarea'); ta.id = 'poznamky'; l.htmlFor = ta.id; ta.placeholder = 'Co nefunguje, co tahá za uši, co by se hodilo…'; ta.value = N.get(); ta.oninput = () => { N.set(ta.value); del.reset(); };
    const wipe = () => { if (!N.get()) return; if (del.dataset.a) { N.set(''); del.reset(); say('Vymazáno.'); } else { del.dataset.a = 1; del.textContent = 'Opravdu?'; } }, del = btn('Vymazat', '', wipe); del.reset = () => { delete del.dataset.a; del.textContent = 'Vymazat'; };
    msg = h('p', 'notes-m'); msg.setAttribute('role', 'status'); hd.append(l, btn('Zavřít', '', N.toggle)); row.append(btn('Na GitHub', 'pri', issue), btn('Kopírovat', '', copy), btn('Do souboru', '', save), del); box.append(hd, ta, row, msg); document.body.append(box); box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') N.toggle(); });
  }
  N.toggle = () => { if (!box) build(); box.hidden = !box.hidden; if (!box.hidden) { ta.value = N.get(); ta.focus(); } };
  N.button = c => { const b = h('button', 'btn ' + (c || ''), 'Feedback'); b.onclick = () => { b.blur(); N.toggle(); }; return b; };
  addEventListener('storage', e => { if (e.key === KEY && ta) ta.value = e.newValue || ''; });
  document.addEventListener('DOMContentLoaded', () => document.body.append(h('div', 'ver', 'v' + window.VERSION)));
})();
