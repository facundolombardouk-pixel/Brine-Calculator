// Al cambiar cualquier archivo, subí el número de versión
const CACHE='brine-v1';
const FILES=['./','index.html','styles.css','calc.js','app.js','manifest.json','fonts/manrope.woff2','icons/192.png','icons/512.png','icons/maskable-512.png','icons/apple-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('brine-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
