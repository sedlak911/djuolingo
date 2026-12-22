// Renders the practice tracks into build/*.pcm (stereo), then run tools/mp3.py
const S = require('../web/js/tracks2.js'), fs = require('fs'); fs.mkdirSync('build', { recursive: true }); const list = [];
for (const id in S.TRACKS) {
  const t = S.TRACKS[id], [l, r] = S.render(id), b = Buffer.alloc(l.length * 4); for (let i = 0; i < l.length; i++) { b.writeInt16LE(l[i] * 32767 | 0, i * 4); b.writeInt16LE(r[i] * 32767 | 0, i * 4 + 2); }
  fs.writeFileSync(`build/${id}.pcm`, b); list.push({ id, title: t.title, style: t.style, key: t.key }); console.log(id, t.title, (l.length / S.SR).toFixed(1) + ' s');
}
fs.writeFileSync('build/tracks.json', JSON.stringify(list));
