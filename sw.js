// 올핏 판서 오프라인 캐시: 늘 인터넷 새 판 먼저(캐시 안 씀), 인터넷이 안 될 때만 저장본
const C='allfit-board-20261221g';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const same=new URL(e.request.url).origin===location.origin;
 e.respondWith(fetch(same?new Request(e.request,{cache:'no-store'}):e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
