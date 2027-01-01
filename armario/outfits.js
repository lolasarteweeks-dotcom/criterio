// Saca los outfits distintos de unas fotos o de los fotogramas de un vídeo y les quita el fondo. Todo pasa en el aparato.
const lona=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return[c,c.getContext('2d',{willReadFrequently:true})]};
const med=l=>{const s=[...l].sort((a,b)=>a-b);return s[s.length>>1]??0},lim=(x,a,b)=>Math.min(b,Math.max(a,x));
const UMBRAL=globalThis.__u||.35;let motor;const carga=()=>motor||=(async()=>{const u=new URL('quita-fondo/pose/',location.href).href,m=await import(u+'vision_bundle.mjs'),w={wasmLoaderPath:u+'vision_wasm_internal.js',wasmBinaryPath:u+'vision_wasm_internal.wasm'};
  const[p,s]=[await m.PoseLandmarker.createFromOptions(w,{baseOptions:{modelAssetPath:u+'pose.task',delegate:'CPU'},runningMode:'IMAGE',numPoses:5,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5}),await m.ImageSegmenter.createFromOptions(w,{baseOptions:{modelAssetPath:u+'persona.tflite',delegate:'CPU'},runningMode:'IMAGE',outputCategoryMask:false,outputConfidenceMasks:true})];return{p,s}})().catch(e=>{motor=null;throw e});
const m2=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
// quién sale en el fotograma: caja y puntos de cada persona que se ve casi entera
function gente(p,c,solo){
  const W=c.width,H=c.height,r=p.detect(c).landmarks||[],l=[];
  for(const q of r){const P=i=>[q[i].x*W,q[i].y*H],ve=i=>q[i].visibility>.5&&q[i].x>-.03&&q[i].x<1.03&&q[i].y>-.03&&q[i].y<1.03;
    const S=[(P(11)[0]+P(12)[0])/2,(P(11)[1]+P(12)[1])/2],C=[(P(23)[0]+P(24)[0])/2,(P(23)[1]+P(24)[1])/2],T=Math.hypot(C[0]-S[0],C[1]-S[1]);
    if(!(T>H*.09)||!ve(11)&&!ve(12)||!ve(23)&&!ve(24)||C[1]-S[1]<T*.8)continue;
    const rod=ve(25)||ve(26),tob=ve(27)||ve(28),cara=ve(0)||ve(7)||ve(8);if(!rod)continue;
    const K0=[(P(25)[0]+P(26)[0])/2,(P(25)[1]+P(26)[1])/2],A=[27,28,29,30,31,32].filter(ve).map(P),xs=q.filter((z,i)=>ve(i)).map(z=>z.x*W),pies=tob?Math.max(...A.map(a=>a[1]))+T*.12:H;
    // de pie y recta: los dos pies en el suelo, sin cruzar ni levantar nada, y el cuerpo derecho
    const ab=x=>Math.abs(x)/T,pa=ve(27)&&ve(28),Am=pa?m2(P(27),P(28)):null,br=Math.max(0,...[15,16].filter(ve).map(i=>(S[1]+T*.15-P(i)[1])/T)),lej=Math.max(0,...[15,16].filter(ve).map(i=>ab(P(i)[0]-C[0])-.75));
    const derecha=lim(1-(pa?ab(P(27)[1]-P(28)[1])*2.4+ab(Am[0]-C[0])*.8+Math.max(0,ab(P(27)[0]-P(28)[0])-.55)*.8+Math.max(0,1.25-(Am[1]-C[1])/T)*1.2:.55)-ab(P(25)[1]-P(26)[1])*1.8-ab(S[0]-C[0])*1.3-br*.7-lej*.6,-.4,1);
    const K=[(P(25)[0]+P(26)[0])/2,(P(25)[1]+P(26)[1])/2],recto=lim((K[1]-C[1])/T,0,1);
    const x0=Math.max(0,Math.min(...xs)-T*.55),x1=Math.min(W,Math.max(...xs)+T*.55),y0=Math.max(0,S[1]-T*1.0),y1=Math.min(H,pies+T*.12);
    const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],ca=m(P(7),P(8)),pi=i=>ve(i)?P(i):null;const Hs=[[ca,ca,.5],[ca,S,.36],[S,C,.62],[P(11),P(12),.34],[P(23),P(24),.42]];for(const[a,b,r]of[[11,13,.32],[13,15,.3],[12,14,.32],[14,16,.3],[23,25,.42],[24,26,.42],[25,27,.42],[26,28,.42],[27,31,.24],[28,32,.24],[27,29,.24],[28,30,.24]])if(pi(a)&&pi(b))Hs.push([P(a),P(b),r]);
    if(tob)Hs.push([C,K0,.5],[K0,m(P(27),P(28)),.45]);else Hs.push([C,K0,.5],[K0,[K0[0],H],.45]);
    l.push({H:Hs,izq:Math.min(...xs)-T*.3,der:Math.max(...xs)+T*.3,x0,y0,w:x1-x0,h:y1-y0,T,S,C,K,A:tob?[(P(27)[0]+P(28)[0])/2,(P(27)[1]+P(28)[1])/2]:null,tob,cara,recto,derecha,eje:pa?Math.atan2(Am[0]-S[0],Am[1]-S[1])*180/Math.PI:0,frente:Math.min(1,Math.hypot(P(11)[0]-P(12)[0],0)/T/.62)})}
  l.sort((a,b)=>b.T-a.T);const g=l.filter(p=>p.T>l[0].T*.55).slice(0,solo?1:5);
  for(const a of g)for(const b of g){if(a===b||a.y0>b.y0+b.h||b.y0>a.y0+a.h)continue;const m=(a.C[0]+a.S[0]+b.C[0]+b.S[0])/4,j=a.T*.06;if(b.C[0]>a.C[0]&&a.x0+a.w>m+j)a.w=Math.max(a.T*.5,m+j-a.x0);else if(b.C[0]<a.C[0]&&a.x0<m-j){a.w-=m-j-a.x0;a.x0=m-j}}
  for(const a of g)a.otros=l.filter(b=>b!==a);return g}
// separa persona, ropa y piel dentro de su caja
function separa(s,c,g,lado){
  const z=Math.min(1,lado/Math.max(g.w,g.h)),[k,x]=lona(g.w*z,g.h*z);x.imageSmoothingQuality='high';x.drawImage(c,g.x0,g.y0,g.w,g.h,0,0,k.width,k.height);
  const r=s.segment(k),m=r.confidenceMasks.map(q=>{const a=q.getAsFloat32Array().slice();return{a,w:q.width,h:q.height}});r.close?.();return{k,x,z,m}}
// la huella del look: colores de la ropa arriba y abajo y cuánta pierna y brazo se ve
function huella(s,c,g){
  const{k,x,z,m}=separa(s,c,g,256),W=k.width,H=k.height,d=x.getImageData(0,0,W,H).data,N=6*3*3,u=[new Float32Array(N),new Float32Array(N)],t=[0,0],pi=[0,0],R=m[4].w/W,Q=m[4].h/H;
  const y=v=>(v-g.y0)*z,cy=y(g.C[1]),sy=y(g.S[1]),ay=g.A?y(g.A[1]):H,mx=(g.C[0]-g.x0)*z,an=g.T*z*.62;
  for(let j=Math.max(0,sy|0);j<Math.min(H,ay);j++)for(let i=Math.max(0,(mx-an)|0);i<Math.min(W,mx+an);i++){const o=(j*Q|0)*m[4].w+(i*R|0),b=j<cy-g.T*z*.06?0:1;if(m[2].a[o]>.5)pi[b]++;if(!(m[4].a[o]>.5))continue;
      const e=(j*W+i)*4,r=d[e]/255,G=d[e+1]/255,B=d[e+2]/255,l=.3*r+.59*G+.11*B,cb=(B-l)*1.6,cr=(r-l)*1.6,f=(v,n,a,b)=>{const q=lim((v-a)/(b-a)*n-.5,0,n-1);return[q|0,q-(q|0)]},[l0,l1]=f(Math.sqrt(l),6,.1,1),[b0,b1]=f(cb,3,-.3,.3),[r0,r1]=f(cr,3,-.3,.3);
      for(let n=0;n<8;n++){const p=(n&1?l1:1-l1)*(n&2?b1:1-b1)*(n&4?r1:1-r1);if(p)u[b][Math.min(5,l0+(n&1))*9+Math.min(2,b0+(n>>1&1))*3+Math.min(2,r0+(n>>2))]+=p}t[b]++}
  return{u:u.map((h,b)=>h.map(v=>v/(t[b]||1))),piel:pi.map((p,b)=>p/(p+t[b]||1)),ropa:(t[0]+t[1])/(W*H),t}}
const dist=(a,b)=>{let s=0;for(const p of[0,1]){let d=0;for(let i=0;i<a.u[p].length;i++)d+=Math.abs(a.u[p][i]-b.u[p][i]);s+=d/2*(p?1:1.1)}return s/2+Math.abs(a.piel[1]-b.piel[1])*.45+Math.abs(a.piel[0]-b.piel[0])*.25};
function nitidez(c,g){const[k,x]=lona(160,160*g.h/g.w);x.drawImage(c,g.x0,g.y0,g.w,g.h,0,0,k.width,k.height);const d=x.getImageData(0,0,k.width,k.height).data;let s=0,n=0;for(let y=1;y<k.height-1;y++)for(let i=1;i<k.width-1;i++){const o=(y*k.width+i)*4+1;s+=Math.abs(4*d[o]-d[o-4]-d[o+4]-d[o-k.width*4]-d[o+k.width*4]);n++}return s/n}
// recorte final: dos pasadas (entero y por mitades) para que el borde salga limpio
function corta(s,c,g){
  const e=Math.min(1,1200/g.h),[o,x]=lona(g.w*e,g.h*e);x.imageSmoothingQuality='high';x.drawImage(c,g.x0,g.y0,g.w,g.h,0,0,o.width,o.height);const W=o.width,H=o.height,M=new Float32Array(W*H),P=new Float32Array(W*H),C5=new Float32Array(W*H);
  const pasa=(y0,h,peso)=>{const{m}=separa(s,c,{x0:g.x0,y0:g.y0+y0*g.h,w:g.w,h:h*g.h},512),w=m[0].w,hh=m[0].h,a=m[0].a,a5=m[5].a,t=Math.round(y0*H),n=Math.round(h*H);for(let j=0;j<n&&t+j<H;j++){const v=(j+.5)/n*hh-.5,j0=lim(v|0,0,hh-1),j1=Math.min(hh-1,j0+1),q=lim(v-j0,0,1),p=peso*(h===1?1:Math.min(1,Math.min(j+1+(y0===0?n:0),n-j+(y0+h>.999?n:0))/(n*.25)));for(let i=0;i<W;i++){const u=(i+.5)/W*w-.5,i0=lim(u|0,0,w-1),i1=Math.min(w-1,i0+1),r=lim(u-i0,0,1),f=(a[j0*w+i0]*(1-r)+a[j0*w+i1]*r)*(1-q)+(a[j1*w+i0]*(1-r)+a[j1*w+i1]*r)*q,k=(t+j)*W+i;M[k]+=(1-f)*p;C5[k]+=a5[Math.round(lim(v,0,hh-1))*w+Math.round(lim(u,0,w-1))]*p;P[k]+=p}}};
  pasa(0,1,1);if(g.h>g.w*1.25){pasa(0,.56,1.3);pasa(.44,.56,1.3)}
  const px=x.getImageData(0,0,W,H),D=px.data,al=new Uint8Array(W*H);for(let i=0;i<W*H;i++){const y=lim((M[i]/P[i]-.38)/.3,0,1);al[i]=255*y*y*(3-2*y)}
  // se queda lo cercano al cuerpo de esta persona; lo que está más lejos solo si es un complemento (bolso, gafas…), y nunca lo que toca a otra persona
  const rn=90,rh=Math.max(1,Math.round(rn*H/W)),B=new Uint8Array(rn*rh),T=g.T,cerca=(q,X,Y)=>{let m=9;for(const[a,b,r]of q.H){const u=b[0]-a[0],v=b[1]-a[1],t=lim(((X-a[0])*u+(Y-a[1])*v)/(u*u+v*v||1),0,1),d=Math.hypot(X-a[0]-t*u,Y-a[1]-t*v)/(q.T*r);if(d<m)m=d}return m};
  for(let j=0;j<rh;j++)for(let i=0;i<rn;i++){const X=g.x0+(i+.5)/rn*g.w,Y=g.y0+(j+.5)/rh*g.h,d=cerca(g,X,Y);B[j*rn+i]=(g.otros||[]).some(o=>cerca(o,X,Y)<d)?0:d<1?2:1}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,z=B[Math.min(rh-1,j*rh/H|0)*rn+(i*rn/W|0)];if(al[k]&&z<2&&!(z&&C5[k]/P[k]>.4))al[k]=0}
  // solo la mancha de esta persona: fuera trozos sueltos y vecinos
  const v=new Int32Array(W*H),pila=[];let n=0,mejor=0,mx=0;const cen=(Math.round((g.C[1]-g.y0)*e)*W+Math.round((g.C[0]-g.x0)*e))|0;const tam=[0],sx=[0];
  for(let i=0;i<W*H;i++)if(al[i]>90&&!v[i]){n++;let t=0,sm=0;pila.push(i);v[i]=n;while(pila.length){const q=pila.pop(),a=q%W;t++;sm+=a;for(const r of[a?q-1:-1,a<W-1?q+1:-1,q-W,q+W])if(r>=0&&r<W*H&&al[r]>90&&!v[r]){v[r]=n;pila.push(r)}}tam.push(t);sx.push(sm/t/e+g.x0);if(t>mx){mx=t;mejor=n}}
  if(v[cen]&&tam[v[cen]]>mx*.4)mejor=v[cen];let x0=W,y0=H,x1=0,y1=0,t=0;
  const va=i=>i===mejor||i&&tam[i]>mx*.02&&sx[i]>g.izq&&sx[i]<g.der,cer=new Uint8Array(W*H);for(let j=0;j<H;j++){let u=-9;for(let i=0;i<W;i++){if(va(v[j*W+i]))u=i;if(i-u<4)cer[j*W+i]=1}u=W+9;for(let i=W-1;i>=0;i--){if(va(v[j*W+i]))u=i;if(u-i<4)cer[j*W+i]=1}}for(let i=0;i<W;i++)for(const[a,b,c]of[[0,H,1],[H-1,-1,-1]]){let u=-9;for(let j=a,n=0;j!==b;j+=c,n++){if(va(v[j*W+i]))u=n;if(n-u<4)cer[j*W+i]=1}}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,ok=v[k]?va(v[k]):cer[k];if(!ok)al[k]=0;D[k*4+3]=al[k];if(al[k]>60){t++;if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}
  if(t<W*H*.05)return null;x.putImageData(px,0,0);const[f,fx]=lona(x1-x0+1,y1-y0+1);fx.drawImage(o,-x0,-y0);f.caja=[g.x0+x0/e,g.y0+y0/e,f.width/e,f.height/e];return f}
const espera=(el,ev,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('video')),ms);el.addEventListener(ev,()=>{clearTimeout(t);ok()},{once:true});el.addEventListener('error',()=>{clearTimeout(t);no(new Error('video'))},{once:true})});
// los fotogramas de un vídeo, de uno en uno; cierra() lo suelta
export async function abreVideo(f){
  const u=URL.createObjectURL(f),v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';const cierra=()=>{v.removeAttribute('src');v.load();URL.revokeObjectURL(u)};
  try{const p=espera(v,'loadeddata',30000);v.src=u;v.load();await p;try{await v.play();v.pause()}catch{}let d=v.duration;if(!Number.isFinite(d)){const q=espera(v,'durationchange',8000);v.currentTime=1e7;await q;d=v.duration}
    const n=Math.round(lim(d*3,4,110)),e=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight));
    return{cierra,tomas:Array.from({length:n},(_,i)=>async()=>{const q=espera(v,'seeked',12000);v.currentTime=Math.min(d-.04,.03+i*d/n);await q;const[c,x]=lona(v.videoWidth*e,v.videoHeight*e);x.drawImage(v,0,0,c.width,c.height);return c})}}catch(e){cierra();throw e}}
/* tomas: lienzos en orden, o funciones que los dan (así un vídeo no llena la memoria). video: mezcla los que se repiten y descarta los que solo aparecen un instante.
   Devuelve [{corte,foto}] en el orden en que salen; corte es null si no hay nadie claro. */
export async function outfits(tomas,{video=false,di=()=>{},tope=14,letras=[],quiero=[]}={}){
  di('Preparando…');const{p,s}=await carga(),V=[];const respira=()=>new Promise(z=>setTimeout(z));
  const toma=async i=>typeof tomas[i]==='function'?tomas[i]():tomas[i];
  for(let i=0;i<tomas.length;i++){if(video&&i%5===0)di(`Buscando outfits: ${Math.round(100*i/tomas.length)} %`);await respira();let c;try{c=await toma(i)}catch(e){console.warn(e);continue}
    let G;try{G=gente(p,c)}catch(e){console.warn(e);continue}
    for(const g of G){const h=huella(s,c,g);if(h.ropa<.05||h.t[0]<80)continue;const ni=nitidez(c,g);
      const le=(letras[i]||[]).some(b=>{const x=b[0]*c.width,y=b[1]*c.height,w=b[2]*c.width;return x<g.x0+g.w*.8&&x+w>g.x0+g.w*.2&&y>g.S[1]-g.T*.3&&y<g.y0+g.h});V.push({...h,g,i,ni,le,q:(g.tob?1:.35)+(g.cara?.35:0)+.5*g.frente+.5*g.recto+.5*Math.min(1,g.h/c.height/.8)})}}
  if(!V.length)return[];const mn=med(V.map(v=>v.ni))||1;for(const v of V)v.q+=.5*Math.min(1.4,v.ni/mn);
  let L;if(!video)L=V.map(v=>[v]);else{
    // se van juntando los grupos más parecidos hasta que los que quedan son looks distintos
    L=V.map(v=>[v]);const n=L.length,X=V.map(a=>V.map(b=>dist(a,b)+(a.i===b.i?.6:Math.abs(a.i-b.i)<5?-.08:0))),D=X.map(r=>r.slice()),vivo=V.map(()=>true);
    for(;;){let m=UMBRAL,a=-1,b=-1;for(let i=0;i<n;i++)if(vivo[i])for(let j=i+1;j<n;j++)if(vivo[j]&&D[i][j]<m){m=D[i][j];a=i;b=j}if(a<0)break;const na=L[a].length,nb=L[b].length;for(let k=0;k<n;k++)if(vivo[k]&&k!==a&&k!==b)D[a][k]=D[k][a]=(D[a][k]*na+D[b][k]*nb)/(na+nb);L[a].push(...L[b]);vivo[b]=false}
    L=L.filter((g,i)=>vivo[i]);const min=V.length>20?2:1;L=L.filter(g=>g.length>=min);if(!L.length)L=[V]}
  // de cada look, el fotograma en el que se ve mejor: de pie, recta, nítida y sin letras encima
  const mejor=g=>{const e=g.length>4?g.map(a=>g.reduce((s,b)=>s+dist(a,b),0)/g.length):g.map(()=>0),l=med(e)*1.3+.01;return g.filter((a,i)=>e[i]<=l).reduce((a,b)=>nota(b)>nota(a)?b:a)},nota=v=>v.q+1.9*v.g.derecha+(v.g.tob?.5:0)-(v.le?.45:0)-(video&&v.ni<mn*.6?.5:0);
  if(quiero.length){ // se rehacen unos outfits ya guardados: el mismo look, mejor fotograma
    const R=[];for(const[k,u]of quiero.entries()){const c=await u(),g=gente(p,c,true)[0];if(!g)continue;const h=huella(s,c,g),d=V.map(v=>({v,d:dist(h,v)})),m=Math.min(...d.map(x=>x.d));if(m<.3)R.push({v:mejor(d.filter(x=>x.d<Math.max(m+.07,.16)).map(x=>x.v)),n:9,k})}
    const sal=[];for(const{v,k}of R){const c=await toma(v.i),q=corta(s,c,v.g);if(q)sal.push({corte:q,foto:c,i:v.i,k,g:v.g})}return sal}
  let S=L.map(g=>({v:mejor(g),n:g.length,q:Math.max(...g.map(v=>v.q))}));const qm=Math.max(...S.map(x=>x.q));if(video)S=S.filter(x=>x.q>qm-.58);
  S=S.sort((a,b)=>b.n-a.n).slice(0,tope).sort((a,b)=>a.v.i-b.v.i||a.v.g.x0-b.v.g.x0);const sal=[];
  for(const[i,{v,n}]of S.entries()){di(`Quitando el fondo: ${i+1} de ${S.length}`);await respira();const c=await toma(v.i),k=corta(s,c,v.g);if(k)sal.push({corte:k,foto:c,i:v.i,n,q:v.q,g:v.g,derecha:v.g.derecha})}
  return sal}
