// Waveforms of the practice tracks for My songs: writes web/js/waves.js. Run it again after any change in synth.js or tracks2.js.
const S = require('../web/js/tracks2.js'), fs = require('fs'), path = require('path'), N = 1400, out = {};
for (const id in S.TRACKS) {
  const [l, r] = S.render(id), w = S.analyse(l.map((v, i) => (v + r[i]) / 2)), b = Buffer.alloc(N * 2);
  [w.L, w.M].forEach((x, k) => { for (let i = 0; i < N; i++) { const s = Math.floor(i / N * w.n), e = Math.max(s + 1, Math.floor((i + 1) / N * w.n)); let v = 0; for (let j = s; j < e; j++) v += x[j]; b[k * N + i] = Math.min(255, Math.round(v / (e - s) * 150)); } });
  out[id] = b.toString('base64');
}
const lines = Object.entries(out).map(([id, s]) => `    ${id}: '${s}'`).join(',\n');
fs.writeFileSync(path.join(__dirname, '../web/js/waves.js'), `/* Waveforms of the practice tracks, made by tools/waves.js. Do not edit by hand. */
(function () {
  'use strict';
  const D = {
${lines}
  };
  /* low and mid band, the same shape as SimU.analyse returns */
  window.WAVES = id => { const s = atob(D[id]), n = s.length / 2, L = new Float32Array(n), M = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = s.charCodeAt(i) / 150; M[i] = s.charCodeAt(n + i) / 150; } return { L, M, n }; };
})();
`);
