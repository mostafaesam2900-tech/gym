<<<<<<< Updated upstream
const C='mh2-2026.12.22-2330', F=["./", "manifest.json", "icon-192.png", "assets/three.min.js", "assets/plex-arabic-400.woff2", "assets/plex-arabic-600.woff2", "assets/plex-arabic-700.woff2", "assets/plex-latin-400.woff2", "assets/plex-latin-600.woff2", "assets/plex-latin-700.woff2"];
=======
const C='mh2-2026.12.22-2346', F=["./", "manifest.json", "icon-192.png", "assets/three.min.js", "assets/plex-arabic-400.woff2", "assets/plex-arabic-600.woff2", "assets/plex-arabic-700.woff2", "assets/plex-latin-400.woff2", "assets/plex-latin-600.woff2", "assets/plex-latin-700.woff2"];
>>>>>>> Stashed changes
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^mh2?-/.test(x)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json')) return;
  if(u.pathname.includes('/assets/')){ e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))); return; }
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{ if(r.ok){ const c=r.clone(); caches.open(C).then(x=>x.put(key,c)); } return r; }).catch(()=>caches.match(key))); });
