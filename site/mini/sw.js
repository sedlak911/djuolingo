/* Keeps DJUOLINGO mini on the phone, so it runs without internet. tools/site.py writes a version made from the files into V:
   every version is stored as a whole, so files of two versions never meet. With 'dev' nothing is stored. */
const V = 'dev', NAME = 'djuolingo-mini-', FILES = ['./', 'mini.css', 'analyse.js', 'engine.js', 'library.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', '../app/js/synth.js', '../app/js/tracks2.js', '../app/css/fonts.css', '../app/img/sloth.svg'];
addEventListener('install', e => { skipWaiting(); if (V !== 'dev') e.waitUntil(caches.open(NAME + V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith(NAME) && k !== NAME + V).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (V === 'dev' || e.request.method !== 'GET' || !e.request.url.startsWith(location.origin)) return; e.respondWith(caches.open(NAME + V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
