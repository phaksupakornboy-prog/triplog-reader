const name='triplog-reader-837f3757cf'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 const r=await fetch('./index.html',{cache:'reload'})
 if(!r.ok||!(await r.clone().text()).includes('id="reader"'))throw Error('Incomplete shell')
 await cache.put('./index.html',r)
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const k of await caches.keys())if(k.startsWith('triplog-reader-')&&k!==name)await caches.delete(k)
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const index=['','index.html'].includes(url.pathname.slice(new URL(self.registration.scope).pathname.length))
 e.respondWith((async()=>{
 const cache=await caches.open(name)
 return await cache.match(index?'./index.html':e.request,{ignoreSearch:true})||fetch(e.request)
 })())
})
self.addEventListener('message',e=>{
 if(e.data?.type!=='prepare')return
 e.waitUntil((async()=>{
 try{
 const cache=await caches.open(name)
 const files=e.data.files.filter(x=>/^\/(fonts\/[a-z]+\.woff2|photos\/[a-z0-9-]+\.jpg|c[qd]\.webp|favicon\.svg)$/.test(x))
 const download=async()=>{while(files.length){
 const path='.'+files.shift()
 if(!await cache.match(path))await cache.add(path)
 }}
 await Promise.all([download(),download(),download(),download()])
 e.ports[0].postMessage(!!(await cache.match('./index.html')))
 }catch{e.ports[0].postMessage(false)}
 })())
})
