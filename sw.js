const cache27='spectre-arena-051'
const root27=new URL('./',self.location.href).href
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const page=req.mode==='navigate'&&[root27,root27+'index.html'].includes(url.origin+url.pathname)
 if(page)e.respondWith((async()=>{
 const saved=await caches.match(root27+'offline-051',{cacheName:cache27}) || await caches.match(root27+'offline-050',{cacheName:'spectre-arena-050'})
 if(!saved)return fetch(req)
 if(!self.navigator.onLine)return saved
 try{
 const res=await fetch(req,{signal:AbortSignal.timeout(4500)})
 return res.ok&&!res.redirected?res:saved
 }catch{return saved}
 })())
})

