const V="hbtech-20261229214016";
const FILES=["./","index.html","manifest.json","icon-180.png","icon-192.png","icon-512.png","logo-hbtech.png","estudo.js","panic.js","placa.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="hbtech-lib"&&k!=="hbtech-fotos").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.hostname==="cdn.jsdelivr.net"&&u.pathname.indexOf("/npm/@supabase/supabase-js@2.120.1/")===0){e.respondWith(caches.open("hbtech-lib").then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res});return m||f})));return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(r,{cache:"no-store"}).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))))});
