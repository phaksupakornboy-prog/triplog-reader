const name='triplog-reader-v1'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.add('./index.html')
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.mode!=='navigate'||new URL(e.request.url).origin!==self.location.origin)return
 e.respondWith((async()=>{
 const cache=await caches.open(name)
 try{
 const r=await fetch('./index.html',{signal:AbortSignal.timeout(3000),cache:'no-cache'})
 if(!r.ok||!(await r.clone().text()).includes('<title>Triplog'))throw Error()
 await cache.put('./index.html',r.clone())
 return r
 }catch{return await cache.match('./index.html')||Response.error()}
 })())
})
