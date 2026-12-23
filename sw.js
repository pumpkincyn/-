// Cache ONLY the app shell, never health records, user photos, or external videos.
var BASE=self.registration.scope;
var PREFIX='senri-github-shell-'+new URL(BASE).pathname+'-';
var CACHE=PREFIX+'v2.8.1';
var CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(function(x){return new URL(x,BASE).href});
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k.indexOf(PREFIX)===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 var req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&(url.pathname===new URL(BASE).pathname||url.pathname===new URL('index.html',BASE).pathname)){
  e.respondWith(fetch(req).then(function(r){if(!r.ok)throw Error('unavailable');return r}).catch(function(){return caches.open(CACHE).then(function(c){return c.match(new URL('index.html',BASE).href)})}));return;
 }
 if(CORE.indexOf(req.url)!==-1)e.respondWith(caches.open(CACHE).then(function(c){return c.match(req)}).then(function(hit){return hit||fetch(req)}));
});
