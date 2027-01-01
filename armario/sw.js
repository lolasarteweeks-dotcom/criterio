// Armario: página sin conexión e imágenes del repositorio privado. Aquí no hay claves ni imágenes escritas.
const LOCAL=self.location.hostname==='localhost',API=(LOCAL?self.location.origin+'/api':'https://api.github.com')+'/repos/'+(LOCAL?'prueba':self.location.hostname.split('.')[0])+'/criterio-datos/contents/';
const FIJO='armario-fijo-1',ML='armario-quita-fondo-1',BASE=new URL('./',self.location).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(FIJO).then(c=>c.addAll(['./','manifest.webmanifest','icono-180.png','icono-512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(x=>x.startsWith('armario-')&&![FIJO,ML,'armario-ropa'].includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const nada=s=>new Response('',{status:s});
async function imagen(tipo,nombre){
  // las de inspiración son las de Criterio: se comparte su misma copia para no bajarlas dos veces
  const ins=tipo==='img',c=await caches.open(ins?'criterio-img':'armario-ropa'),u=new URL((ins?BASE+'../f/img/':BASE+'f/ropa/')+nombre,self.location).href;
  const r=await c.match(u);if(r)return r;
  const k=await(await caches.open('criterio-clave')).match('/clave');if(!k)return nada(401);
  let q;try{q=await fetch(API+(ins?'img/':'armario/ropa/')+nombre,{cache:'no-store',headers:{Accept:'application/vnd.github.raw+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+await k.text()}})}catch{return nada(503)}
  if(!q.ok)return nada(q.status);
  const n=new Response(await q.blob(),{headers:{'Content-Type':nombre.endsWith('.png')?'image/png':nombre.endsWith('.webp')?'image/webp':/\.(mp4|mov)$/.test(nombre)?'video/mp4':'image/jpeg'}});
  try{await c.put(u,n.clone())}catch{}
  return n;
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(u.origin!==self.location.origin||!u.pathname.startsWith(BASE)||e.request.method!=='GET')return;
  const p=u.pathname.slice(BASE.length),m=/^f\/(img|ropa)\/([\w.-]+)$/.exec(p);
  if(m)return e.respondWith(imagen(m[1],m[2]));
  if(p.startsWith('quita-fondo/'))return e.respondWith((async()=>{const c=await caches.open(ML),g=await c.match(e.request.url);if(g)return g;const r=await fetch(e.request);if(r.ok)try{await c.put(e.request.url,r.clone())}catch{}return r})());
  const nav=e.request.mode==='navigate';
  e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(FIJO).then(c=>c.put(nav?'./':e.request,k)))}return r}).catch(async()=>await caches.match(nav?BASE:e.request,{cacheName:FIJO})||nada(503)));
});
