// الأحدث من النت، ولو مفيش نت من النسخة المحفوظة
const files = ['./','index.html','style.css','data.js','app.js','manifest.json'];
self.addEventListener('install', e => e.waitUntil(caches.open('v1').then(c => c.addAll(files))));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
