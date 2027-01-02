// Criterio: sirve la página sin conexión y trae las imágenes del repositorio privado. Aquí no hay claves ni imágenes escritas.
const LOCAL=self.location.hostname==='localhost',API=(LOCAL?self.location.origin+'/api':'https://api.github.com')+'/repos/'+(LOCAL?'prueba':self.location.hostname.split('.')[0])+'/criterio-datos/contents/';
const FIJO='criterio-fijo-4',IMG='criterio-img',MAX=2200,BASE=new URL('./',self.location).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(FIJO).then(c=>c.addAll(['./','manifest.webmanifest','icono-180.png','icono-512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(x=>x.startsWith('criterio-fijo-')&&x!==FIJO).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const nada=s=>new Response('',{status:s});
async function archivo(req,ruta){
  const c=await caches.open(IMG),u=new URL(BASE+'f/'+ruta,self.location).href;let r=await c.match(u);
  if(!r){
    const k=await(await caches.open('criterio-clave')).match('/clave');if(!k)return nada(401);
    let q;try{q=await fetch(API+ruta,{cache:'no-store',headers:{Accept:'application/vnd.github.raw+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+await k.text()}})}catch{return nada(503)}
    if(!q.ok)return nada(q.status);
    r=new Response(await q.blob(),{headers:{'Content-Type':ruta.endsWith('.mp4')?'video/mp4':'image/jpeg'}});
    try{await c.put(u,r.clone());const l=await c.keys();if(l.length>MAX)await Promise.all(l.slice(0,60).map(x=>c.delete(x)))}catch{}
  }
  const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'');if(!m)return r;
  const b=await r.blob(),a=+m[1],z=Math.min(m[2]?+m[2]:b.size-1,b.size-1); // Safari pide los vídeos por trozos
  if(a>z)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+b.size}});
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type'),'Accept-Ranges':'bytes','Content-Range':`bytes ${a}-${z}/${b.size}`,'Content-Length':String(z-a+1)}});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(u.origin!==self.location.origin||!u.pathname.startsWith(BASE)||e.request.method!=='GET')return;
  const p=u.pathname.slice(BASE.length);
  if(/^f\/(img|vid)\/[\w.-]+$/.test(p))return e.respondWith(archivo(e.request,p.slice(2)));
  if(p.startsWith('api/')||p.startsWith('armario/')||p.startsWith('atajo/'))return; // el armario es otra página, con su propio sw.js
  // la página: primero la red, para que las versiones nuevas lleguen solas
  e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(FIJO).then(c=>c.put(e.request.mode==='navigate'?'./':e.request,k)))}return r}).catch(async()=>await caches.match(e.request.mode==='navigate'?BASE:e.request,{cacheName:FIJO})||nada(503)));
});
