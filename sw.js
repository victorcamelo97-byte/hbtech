const V="hbtech-20261230042935";
const FILES=["./","index.html","manifest.json","icon-180.png","icon-192.png","icon-512.png","logo-hbtech.png","estudo.js","panic.js","placa.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="hbtech-lib"&&k!=="hbtech-fotos").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.hostname==="cdn.jsdelivr.net"&&u.pathname.indexOf("/npm/@supabase/supabase-js@2.120.1/")===0){e.respondWith(caches.open("hbtech-lib").then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res});return m||f})));return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(r,{cache:"no-store"}).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))))});
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():""}}
 e.waitUntil(self.registration.showNotification(d.title||"HBTECH",{body:d.body||"",tag:d.tag||"hbtech",icon:"icon-192.png",badge:"icon-192.png",data:{url:d.url||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.indexOf(self.registration.scope)===0&&"focus" in c){c.postMessage({abrir:"envio"});return c.focus()}}return self.clients.openWindow(url)}))});
