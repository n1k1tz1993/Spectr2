const cache27='spectre-arena-095a'
const root27=new URL('./',self.location.href).href
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const page=req.mode==='navigate'&&[root27,root27+'index.html'].includes(url.origin+url.pathname)
 if(page)e.respondWith((async()=>{
 const saved=await caches.match(root27+'offline-095a',{cacheName:cache27}) || await caches.match(root27+'offline-095',{cacheName:'spectre-arena-095'}) || await caches.match(root27+'offline-094f',{cacheName:'spectre-arena-094f'}) || await caches.match(root27+'offline-094d',{cacheName:'spectre-arena-094d'}) || await caches.match(root27+'offline-094c',{cacheName:'spectre-arena-094c'}) || await caches.match(root27+'offline-094b',{cacheName:'spectre-arena-094b'}) || await caches.match(root27+'offline-094',{cacheName:'spectre-arena-094'}) || await caches.match(root27+'offline-093',{cacheName:'spectre-arena-093'}) || await caches.match(root27+'offline-092',{cacheName:'spectre-arena-092'}) || await caches.match(root27+'offline-091',{cacheName:'spectre-arena-091'}) || await caches.match(root27+'offline-090',{cacheName:'spectre-arena-090'}) || await caches.match(root27+'offline-089',{cacheName:'spectre-arena-089'}) || await caches.match(root27+'offline-088',{cacheName:'spectre-arena-088'}) || await caches.match(root27+'offline-087',{cacheName:'spectre-arena-087'}) || await caches.match(root27+'offline-086',{cacheName:'spectre-arena-086'}) || await caches.match(root27+'offline-085',{cacheName:'spectre-arena-085'}) || await caches.match(root27+'offline-084',{cacheName:'spectre-arena-084'}) || await caches.match(root27+'offline-083',{cacheName:'spectre-arena-083'}) || await caches.match(root27+'offline-082',{cacheName:'spectre-arena-082'}) || await caches.match(root27+'offline-081',{cacheName:'spectre-arena-081'}) || await caches.match(root27+'offline-080',{cacheName:'spectre-arena-080'}) || await caches.match(root27+'offline-079',{cacheName:'spectre-arena-079'}) || await caches.match(root27+'offline-078',{cacheName:'spectre-arena-078'}) || await caches.match(root27+'offline-077',{cacheName:'spectre-arena-077'}) || await caches.match(root27+'offline-076',{cacheName:'spectre-arena-076'}) || await caches.match(root27+'offline-075',{cacheName:'spectre-arena-075'}) || await caches.match(root27+'offline-074',{cacheName:'spectre-arena-074'}) || await caches.match(root27+'offline-073',{cacheName:'spectre-arena-073'}) || await caches.match(root27+'offline-072',{cacheName:'spectre-arena-072'})
 if(!saved)return fetch(req)
 if(!self.navigator.onLine)return saved
 try{
 const res=await fetch(req,{signal:AbortSignal.timeout(4500)})
 return res.ok&&!res.redirected?res:saved
 }catch{return saved}
 })())
})

