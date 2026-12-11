const CACHE = 'cypher-pages-v1';
const ASSETS = ['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./points.json'];
self.addEventListener('install', event => {event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))); self.skipWaiting();});
self.addEventListener('activate', event => {event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cypher-pages-')&&k!==CACHE).map(k=>caches.delete(k))))); self.clients.claim();});
self.addEventListener('fetch', event => {
  if(event.request.method!=='GET' || new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try {const r=await fetch(event.request);if(r.ok)await c.put(event.request,r.clone());return r;}
    catch(e){const r=await c.match(event.request,{ignoreSearch:true});if(r){if(new URL(event.request.url).pathname.endsWith('/points.json')){const h=new Headers(r.headers);h.set('X-Cypher-Offline','1');return new Response(await r.blob(),{status:r.status,headers:h});}return r;}if(event.request.mode==='navigate')return await c.match('./index.html');throw e;}
  })());
});
