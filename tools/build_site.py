# يبني ملفات الموقع (index.html, sw.js, version.json, manifest.json) في جذر الريبو من ملفات src/
# بيشتغل أوتوماتيك من GitHub Actions (site.yml) مع أي تعديل في src/ أو tools/
import json, datetime, os
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'
SRC=ROOT+'/src'
V=datetime.datetime.now(datetime.timezone.utc).strftime('%Y.%m.%d-%H%M')
API='https://script.google.com/macros/s/AKfycbzjWfw9wUj0lkUYTjaa3T2wmD79HbUObuZsZ26_wgtEA6jiM4Zrc1GA4PWrw_KcitI/exec'
h=open(SRC+'/app.html',encoding='utf-8').read()
h=h.replace('/*FIGJS*/',open(SRC+'/fig.js',encoding='utf-8').read()).replace('/*VIEW3D*/',open(SRC+'/view3d.js',encoding='utf-8').read())
h=h.replace('var B = __BOOT__;','var B = null;').replace("API_URL='__API_URL__'","API_URL='"+API+"'").replace("APP_VER='__APP_VER__'","APP_VER='"+V+"'")
assert '__API_URL__' not in h and '__APP_VER__' not in h
open(ROOT+'/index.html','w',encoding='utf-8').write(h)
open(ROOT+'/version.json','w').write(json.dumps({'v':V}))
open(ROOT+'/sw.js','w').write("""const C='mh-"""+V+"""';
self.addEventListener('install',e=>{ e.waitUntil(caches.open(C).then(c=>c.addAll(['./manifest.json','./icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET') return;
  if(u.origin===location.origin){ if(u.pathname.endsWith('version.json')) return;
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return r; }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html')).then(r=>r||caches.match('./')))); return; }
  if(u.hostname==='cdnjs.cloudflare.com'||u.hostname.indexOf('fonts.')===0){ e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{ const cp=res.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return res; }))); }
});
""")
json.dump({"name":"Mostafa Health","short_name":"Mostafa Health","lang":"ar","dir":"rtl","start_url":"./","scope":"./","display":"standalone",
 "background_color":"#0d1014","theme_color":"#0d1014","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(ROOT+'/manifest.json','w'),ensure_ascii=False,indent=1)
print('built',V)
