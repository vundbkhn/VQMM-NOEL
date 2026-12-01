// Merden VQMM - cache version must match APP_VERSION in index.html
const VERSION='1.2.0',CACHE='merden-vqmm-'+VERSION;
const ASSETS=['./','index.html','manifest.webmanifest','bg.jpg','hub.png','pointer.png','mascot.png','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(async c=>{await Promise.all(ASSETS.map(async a=>{try{const r=await fetch(a,{cache:'reload'});if(r.ok)await c.put(a,r)}catch(_){}})}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
