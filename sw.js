const CACHE='budget-2026-12-18.3';
const FILES=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./chunks/pdflib.js','./chunks/brands.js','./chunks/icons.js','./chunks/logos.js'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('budget-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==location.origin)return;
  const nav=req.mode==='navigate';
  if(!nav&&!FILES.some(f=>new URL(f,self.registration.scope).pathname===u.pathname))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE),key=nav?'./index.html':u.pathname;
    try{
      const response=await fetch(req);
      if(!response.ok)return response;
      if(nav||!response.headers.get('content-type')?.includes('text/html')){
        try{await cache.put(key,response.clone())}catch{}
      }
      return response;
    }catch{return await cache.match(key)||Response.error()}
  })());
});
