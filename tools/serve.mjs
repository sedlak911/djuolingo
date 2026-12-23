// The website on this computer, without building it: node tools/serve.mjs [port]. The app is served from web/ as app/, the same as on GitHub Pages.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp3: 'audio/mpeg', txt: 'text/plain', webmanifest: 'application/manifest+json' };
export const serve = (port, edit = (f, d) => d) => new Promise((ok, no) => {
  const s = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const root = path.resolve(p.startsWith('/app/') ? 'web' : 'site'), f = path.join(root, p.replace(/^\/app\//, '/'));
    if (!f.startsWith(root + path.sep)) { r.writeHead(403).end(); return; } if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { r.writeHead(302, { location: p + '/' }).end(); return; }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404).end('Not found'); return; } r.writeHead(200, { 'content-type': (TYPE[f.split('.').pop()] || 'application/octet-stream') + (/\.(html|js|css|txt)$/.test(f) ? '; charset=utf-8' : ''), 'cache-control': 'no-store' }).end(edit(f, d)); });
  }); s.on('error', no); s.listen(port, '127.0.0.1', () => ok(s));
});
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const port = +process.argv[2] || +process.env.PORT || 4180; await serve(port); console.log(`http://localhost:${port}/  http://localhost:${port}/mini/`); }
