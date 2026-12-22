/* Najde v kódu české texty bez anglického protějšku. Nezáleží na tom, jestli se test na stránku s nimi vůbec dostane.
   Česky je text, ve kterém je slovo známé jen z české strany slovníku, nebo písmeno s háčkem či čárkou. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const slova = s => (s.toLowerCase().match(/\p{L}{2,}/gu) || []);
/* řetězce ze zdrojáku; ${...} v šabloně se změní na {0}, {1}… a prohledá se zvlášť */
export function texty(src) {
  const out = []; let i = 0, line = 1, prev = '';
  const str = q => { let s = '', at = line; i++; while (i < src.length && src[i] !== q) { if (src[i] === '\\') { const c = src[i + 1]; if (c === 'u') { s += String.fromCharCode(parseInt(src.slice(i + 2, i + 6), 16)); i += 6; continue; } s += c === 'n' ? '\n' : c === 't' ? '\t' : c; i += 2; continue; } if (src[i] === '\n') line++; s += src[i++]; } i++; out.push([s, at]); };
  const tpl = () => { let s = '', n = 0; const at = line; i++; while (i < src.length && src[i] !== '`') { if (src[i] === '\\') { s += src[i + 1] === 'n' ? '\n' : src[i + 1]; i += 2; continue; } if (src[i] === '$' && src[i + 1] === '{') { s += `{${n++}}`; i += 2; code('}'); i++; continue; } if (src[i] === '\n') line++; s += src[i++]; } i++; out.push([s, at]); };
  function code(end) {
    let d = 0; prev = '';
    while (i < src.length) {
      const c = src[i]; if (c === '\n') { line++; i++; continue; } if (/\s/.test(c)) { i++; continue; } if (end && c === end && !d) return;
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2) + 2; line += src.slice(i, e).split('\n').length - 1; i = e; continue; }
      if (c === '"' || c === "'") { str(c); prev = 'x'; continue; } if (c === '`') { tpl(); prev = 'x'; continue; }
      if (c === '/' && (!prev || /[(,=:[!&|?{};+\-*%<>~^]/.test(prev) || /\b(return|typeof|case)$/.test(src.slice(Math.max(0, i - 12), i).trimEnd()))) { let k = 0; i++; while (src[i] !== '/' || k) { if (src[i] === '\\') i++; else if (src[i] === '[') k = 1; else if (src[i] === ']') k = 0; i++; } i++; while (/[a-z]/.test(src[i])) i++; prev = 'x'; continue; }
      if (c === '{') d++; if (c === '}') d--; prev = c; i++;
    }
  }
  code(); return out;
}
export function slovnik(web = 'web') {
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(web, 'js/en.js'), 'utf8'), { window: w }); const D = w.EN, en = new Set(Object.values(D).flatMap(slova)), cs = new Set(Object.keys(D).flatMap(slova).filter(x => !en.has(x)));
  return { D, cs, cesky: s => /[ěščřžůďťňáíéýúó]/i.test(s) || slova(s).some(x => cs.has(x)) };
}
/* stejný překladač jako v appce, jen bez stránky */
export function prekladac(web = 'web') {
  const w = { EN: slovnik(web).D }, doc = { documentElement: { nodeType: 0 } };
  vm.runInNewContext(fs.readFileSync(path.join(web, 'js/i18n.js'), 'utf8'), { window: w, document: doc, localStorage: { getItem: () => 'en' }, location: {}, MutationObserver: class { observe() {} } }); return w;
}
/* co se nepřekládá: názvy tracků, značky pro kód a hlášky jen pro vývoj */
const NECHAT = new Set(['Čeština', '+ěščřžýá', 'ses-b mi', 'ses-b end', 'neznámý typ {0}', 'neznámý typ', ...'sety metronom pomoc role hra vyber vlna rytmus blesk dal pult seznam cue-po cue-barvy filtr dvojice efekty skok naslepo styly energie rozbor klub pauza lidi rozjezd oprava vrchol dropy2 hra/ hra/mix ses ses-t ses-b ses-f ses-hw verze dur sety/ mlha hymna'.split(' ')]);
const zdroje = web => Object.fromEntries(fs.readdirSync(path.join(web, 'js')).filter(f => f.endsWith('.js') && !['en.js', 'i18n.js'].includes(f)).map(f => [f, fs.readFileSync(path.join(web, 'js', f), 'utf8')]));
export function nazvy(web = 'web', src = zdroje(web)) { // jmena tracku, zustavaji ceska
  const N = new Set(); for (const f in src) { for (const m of src[f].matchAll(/T\('\d+[AB]', *\d+, *\d+, *'([^']+)'|title: *'([^']+)'/g)) N.add(m[1] || m[2]); const n = /const NAMES = \[([^\]]*)\]/.exec(src[f]); if (n) for (const m of n[1].matchAll(/'([^']+)'/g)) N.add(m[1]); } return N;
}
export function chybi(web = 'web') {
  const S = slovnik(web), w = prekladac(web), out = [], src = zdroje(web), jmena = nazvy(web, src);
  for (const f in src) for (const [cely, line] of texty(src[f])) for (const s of cely.split(/<[^>]*>?/)) {
    const t = s.trim(); if (!/\p{L}{2}/u.test(t) || NECHAT.has(t) || jmena.has(t) || /^[^|]+\|\d+[AB]\|/.test(t) || !S.cesky(t) || S.D[t] != null) continue;
    const r = w.T(t.replace(/\{\d\}/g, '7')); if (S.cesky(r)) out.push({ f, line, s: t, r });
  }
  for (const m of Object.values(src).join('\n').matchAll(/([^'|\n`]+)\|\d+[AB]\|\d/g)) jmena.add(m[1].trim()); for (const n of jmena) { const r = w.T(n + ': 9A'); if (!r.startsWith(n + ':')) out.push({ f: 'en.js', line: 0, s: 'název tracku se nemá překládat: ' + n, r }); }
  for (const f of fs.readdirSync(path.join(web, 'css'))) if (f.endsWith('.css')) { const c = fs.readFileSync(path.join(web, 'css', f), 'utf8'); for (const m of c.matchAll(/([^{}]*)\{[^{}]*content:\s*'([^']*\p{L}{2}[^']*)'/gu)) if (S.cesky(m[2]) && !c.includes('html[lang=en] ' + m[1].slice(m[1].lastIndexOf('.hw')).trim())) out.push({ f, line: c.slice(0, m.index).split('\n').length, s: m[2], r: m[2] }); }
  return out;
}
if (process.argv[1]?.endsWith('cestina.mjs')) for (const x of chybi()) console.log(`${x.f}:${x.line} ${x.s.slice(0, 200)}${x.r !== x.s ? '  =>  ' + x.r.slice(0, 160) : ''}`);
