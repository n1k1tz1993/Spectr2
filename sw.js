// Scope-specific cache: never remove the original Spectr caches.
const PREFIX = 'spectr2-' + new URL(self.registration.scope).pathname + '-';
const CACHE = PREFIX + 'shell-v87';
const FILES = ['./expedition/intermission.webp','./expedition/effects64.png','./expedition/bureau.png','./expedition/district.png',...['moscow','berlin','seoul','newyork','beijing'].map(k=>'./expedition/'+k+'.png'),"./expedition/podium.png","./expedition/powers.png",'./expedition/suite.webp','./expedition/penthouse.webp','./expedition/logistics.webp',...["0","1","2","team_0","team_1"].map(k=>"./expedition/belt_"+k+".webp"),'./expedition/supplies.webp',...['bus','arrival','hall','snacks','dishes'].map(k=>'./expedition/assets/v8/story/'+k+'.webp'),...['coats2','katanas2','coats','heavy','pole','blades','swords','knives','katanas','rings'].map(k=>'./expedition/assets/v8/gear/'+k+'.webp'),...['renegade','spectre','hunter','agent','agent-f','wolf','bear','lynx','cultist','cult-spectre','cult-leader','renegade-leader','seven','satori','leaders','seven-extra','satori-extra','leaders-extra','seven-faces','cast-faces','arb-0','arb-1','arb-2','arb-3','arb-4'].map(f=>'./expedition/assets/v8/gm/'+f+'.webp'),'./expedition/intro.css?v=8.30', ...['badges','arbiters','leagues','weapons','locker','cup'].map(f=>'./expedition/assets/v8/intro/'+f+'.webp'), './expedition/dialogue.css','./expedition/dialogue.js?v=8.29','./dialogue.html', './expedition/assets/fonts/RussoOne-Regular.ttf', './', './index.html', './manifest.webmanifest?v=8.68','./icon-192.png','./icon-512.png','./icon-mask.png','./apple-touch-icon.png', './expedition/world.js?v=8.51', './expedition/tournaments.js?v=8.68', './expedition/portraits.js?v=8.41', './expedition/engine.js?v=8.68', './expedition/visuals.js?v=8.68', './expedition/ui.js?v=8.68', './expedition/style.css?v=8.40', './expedition/assets/v8/ranks.webp', './expedition/layout.css?v=8.68', './expedition/assets/v8/arenas/daily.webp', './expedition/assets/v8/arenas/league.webp', './expedition/assets/v8/arenas/world.webp', './expedition/assets/v8/arenas/forest.webp', ...Array.from({length:14},(_,i)=>'./expedition/assets/v8/faces/'+i+'.webp'+(i>=9?'?v=825':'')), './expedition/assets/fighters.png', './expedition/assets/scenes.png', './data/teams.json', ...'room city computer fridge wardrobe bag bureau shop club home cafe park bank casino archive map trophy forest items'.split(' ').map(n=>'./expedition/assets/v8/street/'+n+'.webp')];
const core = FILES.filter(p=>p==='./'||p==='./index.html'||p.includes('manifest.webmanifest')||/\.(?:js|css)(?:\?|$)/.test(p)||p.startsWith('./icon-'));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(core.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const rest=FILES.filter(p=>!core.includes(p));
 for(let i=0;i<rest.length;i+=8)await Promise.allSettled(rest.slice(i,i+8).map(path=>cache.add(path)));
})()));
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(async response => {
    if (response.ok && (FILES.some(p => new URL(p, self.registration.scope).href === url.href) || (url.pathname.startsWith(new URL('./expedition/assets/v8/', self.registration.scope).pathname) || url.pathname.startsWith(new URL('./img/elite/', self.registration.scope).pathname) || url.pathname.startsWith(new URL('./img/team/', self.registration.scope).pathname)))) {
      const cache = await caches.open(CACHE); await cache.put(e.request, response.clone()).catch(()=>{});
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(e.request) || (e.request.mode === 'navigate' ? await cache.match('./index.html') : null) || new Response('Offline', {status:503});
  }));
});
