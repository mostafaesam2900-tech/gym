# يبني النسخة الجديدة في next/ من next/src
import json,datetime,os,re,shutil,hashlib
N=os.path.dirname(os.path.abspath(__file__)); rd=lambda p: open(N+'/'+p,encoding='utf-8').read()
V=datetime.datetime.now(datetime.timezone.utc).strftime('%Y.%m.%d-%H%M')
API=re.search(r"API='([^']+)'",rd('../tools/build_site.py')).group(1)
fonts=''.join("@font-face{font-family:Plex;font-weight:%s;font-display:swap;src:url(assets/plex-%s-%s.woff2) format('woff2')%s}"%(w,s,w,';unicode-range:U+0600-06FF,U+0750-077F,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF' if s=='arabic' else ';unicode-range:U+0000-00FF,U+2000-200B,U+2010-206F,U+2190-2193,U+2212') for w in('400','600','700') for s in('arabic','latin'))
h=rd('src/app.html')
for a,b in(('/*FONTS*/',fonts),('/*FIGJS*/',rd('../src/fig.js')),('/*VIEW3D*/',rd('src/view3d.js')),('__API_URL__',API),('__APP_VER__',V)): assert h.count(a)==1,a; h=h.replace(a,b)
open(N+'/index.html','w',encoding='utf-8').write(h)
for i in('icon-192.png','icon-512.png'): shutil.copy(N+'/../'+i,N+'/'+i)
json.dump({"name":"Mostafa Health","short_name":"Mostafa Health","lang":"ar","dir":"rtl","id":"./","start_url":"./","scope":"./","display":"standalone","background_color":"#f2f3f5","theme_color":"#f2f3f5","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(N+'/manifest.json','w'),ensure_ascii=False,indent=1)
files=['./','manifest.json','icon-192.png','assets/three.min.js']+['assets/plex-%s-%s.woff2'%(s,w) for s in('arabic','latin') for w in(400,600,700)]
open(N+'/sw.js','w').write("""const C='mh2-%s', F=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mh2-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(u.pathname.includes('/assets/')){ e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))); return; }
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{ if(r.ok){ const c=r.clone(); caches.open(C).then(x=>x.put(key,c)); } return r; }).catch(()=>caches.match(key))); });
"""%(V,json.dumps(files)))
print('built',V,len(h))
