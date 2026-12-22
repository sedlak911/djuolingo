// Tasks of the set builder: each can be solved, but hardly ever by chance.  node tools/test/sets.mjs
import fs from 'fs'; import vm from 'vm';
const g = {}; g.window = g; vm.runInNewContext(fs.readFileSync(new URL('../../web/js/sets.js', import.meta.url), 'utf8'), g); const S = g.SETS; let bad = 0; const say = (n, ok, x) => { if (!ok) bad++; console.log(`${ok ? 'OK   ' : 'FAIL '} ${n}: ${x}`); };
const perms = (n, k) => { const o = []; const f = a => { if (a.length === k) { o.push(a); return; } for (let i = 0; i < n; i++) if (!a.includes(i)) f(a.concat(i)); }; f([]); return o; };
for (const t of S.TASKS) {
  if (t.type === 'set') { const [lo, hi] = [].concat(t.len, t.len); let ok = 0, all = 0; for (let k = lo; k <= hi; k++) for (const a of perms(t.pool.length, k)) { all++; if (S.check(t, a).ok) ok++; } const s = S.solve(t); say(t.id, ok >= 3 && ok / all < .08 && s && S.check(t, s).ok, `${ok} of ${all}, hint ${s}`); }
  if (t.type === 'fix') { let ok = 0; t.pool.forEach((_, pos) => t.bench.forEach((_, id) => { if (S.check(t, { pos, id }).ok) ok++; })); say(t.id, ok >= 1 && ok < 6, ok + ' fixes'); }
  if (t.type === 'bad') t.rounds.forEach((r, i) => say(`${t.id} ${i}`, S.badAt(t, i).length === 1, `${S.badAt(t, i)} ${S.badWhy(t, i)}`));
  if (t.type === 'tech') say(t.id, t.pool.slice(1).every((b, i) => S.techFor(t.pool[i], b).ok.length < 4), t.pool.slice(1).map((b, i) => S.techFor(t.pool[i], b).ok.join('/')).join(' '));
}
let r = 0, mn = 1e9; for (let i = 0; i < 300; i++) { const t = S.random(), s = S.solve(t); if (s && S.check(t, s).ok && new Set(t.pool.map(x => x.n)).size === 8) r++; if (i < 20) { let n = 0; for (const a of perms(8, 5)) if (S.check(t, a).ok) n++; mn = Math.min(mn, n); } } say('random', r === 300 && mn >= 1, `${r} of 300 can be solved, fewest solutions ${mn}`); process.exit(bad ? 1 : 0);
