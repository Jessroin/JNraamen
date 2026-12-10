const C='jnr-v127';
const STATIC_IMAGES=[
  './favicon.ico','./icon-192.png','./icon-512.png','./cover.webp','./logo.webp',
  './cover/bg.webp','./cover/tb.webp','./cover/rib.webp','./cover/backtop.webp','./cover/backlow.webp','./cover/hair.webp','./cover/bk5.webp','./cover/bk6.webp','./cover/body.webp','./cover/sd11.webp','./cover/sd12.webp','./cover/head.webp','./cover/blink1.webp','./cover/blink3.webp','./cover/blink4.webp','./cover/bang1.webp','./cover/bang2.webp','./cover/bang3.webp','./cover/band.webp','./cover/earl.webp','./cover/earr.webp','./cover/side1.webp','./cover/side2.webp','./cover/gloss.webp'
];
const isImage=r=>r.destination==='image'||/\.(?:avif|gif|ico|jpe?g|png|svg|webp)$/i.test(new URL(r.url).pathname);
const store=(cache,req,res)=>{if(res&&res.status!==206&&(res.ok||res.type==='opaque'))cache.put(req,res.clone())};
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C)
    .then(c=>Promise.allSettled(STATIC_IMAGES.map(u=>c.add(new Request(u,{cache:'reload'})))))
    .then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  if(isImage(r)){
    e.respondWith(caches.match(r).then(hit=>{
      if(hit)return hit;
      return fetch(r).then(res=>{if(res&&res.ok)e.waitUntil(caches.open(C).then(c=>store(c,r,res)));return res})
    }).catch(()=>new Response('',{status:504,statusText:'Image unavailable'})));
    return;
  }
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{
    if(res&&res.status!==206&&(res.ok||res.type==='opaque'))e.waitUntil(caches.open(C).then(c=>store(c,r,res)));
    return res
  }).catch(()=>caches.match(r).then(hit=>hit||caches.match('./index.html'))));
});
