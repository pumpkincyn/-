// Cache ONLY the app shell, never health records, user photos, or external videos.
const BASE=self.registration.scope;
const PREFIX='senri-github-shell-'+new URL(BASE).pathname+'-';
const CACHE=PREFIX+'v2.5.1';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(x=>new URL(x,BASE).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&(url.pathname===new URL(BASE).pathname||url.pathname===new URL('index.html',BASE).pathname)){
   e.respondWith(fetch(req).then(r=>{if(!r.ok)throw Error('unavailable');return r}).catch(()=>caches.open(CACHE).then(c=>c.match(new URL('index.html',BASE).href))));return;
 }
 if(CORE.includes(req.url))e.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(hit=>hit||fetch(req)));
});
