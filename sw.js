const scopePath=new URL(self.registration.scope).pathname;
const PREFIX='az-football-offline-'+encodeURIComponent(scopePath)+'-';
const CACHE=PREFIX+'5e3de25af829d91c';
const ASSETS=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
async function isReady(){
 const cache=await caches.open(CACHE);
 const entries=await Promise.all(ASSETS.map(path=>cache.match(path)));
 return entries.every(Boolean);
}
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key))))
  .then(()=>self.clients.claim()));
});
self.addEventListener('message',event=>{
 if(event.data?.type==='OFFLINE_STATUS'&&event.ports[0]){
  event.waitUntil(isReady().then(ready=>event.ports[0].postMessage({ready})).catch(()=>event.ports[0].postMessage({ready:false})));
 }
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(scopePath))return;
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request).catch(async()=>{
   const cache=await caches.open(CACHE);
   return await cache.match('./index.html')||Response.error();
  }));
 }else{
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)));
 }
});
