/* Service worker: de app werkt ook offline.
   De pagina zelf: eerst online proberen (dan krijg je altijd de nieuwste versie), anders de opgeslagen kopie.
   Lettertypen en iconen: uit de opslag, en op de achtergrond bijwerken.
   Bij een wijziging aan dit bestand: VERSIE ophogen. */
const VERSIE='cello-v1';
const BASIS=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSIE).then(c=>c.addAll(BASIS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSIE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const pagina=r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname));
  if(pagina){e.respondWith(fetch(r).then(res=>{const k=res.clone();if(res.ok)caches.open(VERSIE).then(c=>c.put(r,k));return res})
    .catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));return}
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(VERSIE).then(c=>c.match(r).then(x=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>x);return x||net})))}});
