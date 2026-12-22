// Primero la red (para ver siempre lo último) y, sin cobertura, lo guardado.
const CACHE='marchena-market-v24';
const FILES=['./','index.html','assets/app.css','assets/app.js','assets/data.js','assets/copiloto.js','noticias.json','assets/vendor/qrcode.js','assets/vendor/jsQR.js','assets/img/qr.svg',...['faro','burro','carta','orbita'].map(n=>`assets/img/cine-${n}.svg`),
 'assets/fonts/atkinson-hyperlegible-400.woff2','assets/fonts/atkinson-hyperlegible-700.woff2','assets/fonts/bricolage-grotesque-700.woff2',
 ...['bar','toast','pasteleria','carniceria','fruteria','peluqueria','libreria','zapateria','optica','gimnasio','taller','regalos','pan','guitar','market','flores','barberia','ferreteria','supermercado','fontaneria','restaurante','electricista'].map(n=>`assets/img/${n}.jpg`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)));
});
