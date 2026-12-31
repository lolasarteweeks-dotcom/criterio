// Avatar que gira: fotogramas de una vuelta (los de Lola o el maniquí) y la ropa ajustada encima. Todo pasa en el aparato.
const lona=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const med=l=>{const s=[...l].sort((a,b)=>a-b);return s[s.length>>1]??0};
const cat={arriba:['camiseta','top','camisa','jersey','sudadera','chaleco'],abajo:['vaquero','vaquero ancho','pantalón','pantalón ancho','chándal','falda corta','falda larga','short'],entero:['vestido','mono'],abrigo:['chaqueta','cazadora de cuero','blazer','abrigo','gabardina','plumas'],zapatos:['zapatilla','bota','botín','tacón','sandalia','mocasín','bailarina']};
const clase=t=>Object.keys(cat).find(c=>cat[c].includes(t))||t;
const ORDEN=['medias','zapatos','abajo','arriba','entero','cinturón','abrigo','pañuelo','joya','corbata','gafas','gorra','bolso'];
const fotos=new Map;
export async function imagen(u){if(!fotos.has(u))fotos.set(u,(async()=>{const i=new Image;i.src=u;await i.decode();return i})().catch(e=>{fotos.delete(u);throw e}));return fotos.get(u)}
// mide la prenda extendida: a qué altura empieza el hombro o la cadera y cuánto ocupa el cuerpo sin las mangas
const medidas=new Map;
async function mide(u){
  if(medidas.has(u))return medidas.get(u);const i=await imagen(u),h=200,w=Math.max(8,Math.round(200*i.naturalWidth/i.naturalHeight)),[,x]=lona(w,h);x.drawImage(i,0,0,w,h);const d=x.getImageData(0,0,w,h).data,f=[];
  for(let y=0;y<h;y++){let c=w>>1,a=-1;for(let k=0;k<w*.3;k++){if(d[(y*w+c+k)*4+3]>60){a=c+k;break}if(d[(y*w+c-k)*4+3]>60){a=c-k;break}}
    if(a<0){f.push(0);continue}let l=a,r=a;while(l>0&&d[(y*w+l-1)*4+3]>60)l--;while(r<w-1&&d[(y*w+r+1)*4+3]>60)r++;f.push((r-l+1)/w)}
  const bajo=f.slice(110,186).filter(Boolean),t=bajo.length?[...bajo].sort((a,b)=>a-b)[bajo.length>>2]:1;let hombro=f.findIndex(z=>z>=t*.92);if(hombro<0)hombro=0;
  const m={i,ar:i.naturalHeight/i.naturalWidth,t:Math.max(.2,t),hombro:hombro/h,cin:Math.max(.2,med(f.slice(3,14).filter(Boolean))),cad:Math.max(.25,Math.max(...f.slice(30,60)))};medidas.set(u,m);return m}
/* pinta un fotograma: av={w,h,sw,f:[{img,a,k}]} ; ropa=[{tipo,src,dy,dw}] */
export async function pinta(cv,av,n,ropa,vivo=()=>true){
  const F=av.f[n],b=await imagen(F.img),p=[...ropa].sort((a,b)=>ORDEN.indexOf(clase(a.tipo))-ORDEN.indexOf(clase(b.tipo))),M=await Promise.all(p.map(q=>mide(q.src).catch(()=>null)));if(!vivo())return;
  const W=cv.width,H=cv.height,[c,x]=lona(W,H);x.imageSmoothingQuality='high';x.drawImage(b,0,0,W,H);
  const P=k=>F.k[k],mid=(a,b)=>[(P(a)[0]+P(b)[0])/2,(P(a)[1]+P(b)[1])/2],S=mid('SL','SR'),C=mid('HL','HR'),A=mid('AL','AR'),K=mid('KL','KR'),O=mid('EL','ER'),T=C[1]-S[1],sw=av.sw,co=Math.cos(F.a),se=Math.sin(F.a);
  // cada fila de la prenda es uno o varios tubos ovalados (cuerpo, mangas, perneras) que giran con el cuerpo; por detrás se ve la misma tela
  const Q=x.getImageData(0,0,W,H),D=Q.data;
  const enrolla=(m,cx,y,w,h,prof,piernas)=>{const gw=Math.max(4,Math.round(w*H)),gh=Math.max(4,Math.round(h*H)),y0=Math.round(y*H),ox=cx*H,[,z]=lona(gw,gh);z.imageSmoothingQuality='high';z.drawImage(m.i,0,0,gw,gh);const G=z.getImageData(0,0,gw,gh).data,g1=Math.abs(se),bo=1-.07*Math.min(1,g1*4),tex=t=>{t=Math.atan2(Math.sin(t),Math.cos(t));const s=Math.sin(t);if(g1<.02)return s;const l=Math.abs(t)>Math.PI/2?Math.sign(t)*(2-Math.abs(t)/(Math.PI/2)):t/(Math.PI/2);return s*(1-g1)+l*g1},hueco=Math.max(2,gw*.018),tope=prof*H/2;
    for(let r=0;r<gh;r++){const yy=y0+r;if(yy<0||yy>=H)continue;const R=[];let l=-1,u=-1;for(let c=0;c<gw;c++)if(G[(r*gw+c)*4+3]>24){if(l<0)l=c;else if(c-u>hueco){R.push([l,u+1]);l=c}u=c}if(l>=0)R.push([l,u+1]);
      const L=R.map(([a,b])=>{const A=(b-a)/2;return{o:(a+b)/2-gw/2,m:(a+b)/2,a:A,b:Math.min(piernas?(R.length>1?A*1.12:A*.68):A*.8,tope)}}).sort((a,b)=>a.o*se-b.o*se).reverse();
      for(const t of L){const rr=Math.hypot(t.a*co,t.b*se),fi=Math.atan2(t.b*se,t.a*co),c0=ox+t.o*co;for(let X=Math.max(0,Math.ceil(c0-rr));X<=Math.min(W-1,c0+rr);X++){const q=Math.asin(Math.max(-1,Math.min(1,(X-c0)/rr))),us=Math.min(gw-1.001,Math.max(0,t.m+t.a*bo*tex(q-fi)-.5)),c=us|0,k=us-c,e=(r*gw+c)*4,al=(G[e+3]*(1-k)+G[e+7]*k)/255;if(!(al>.02))continue;
        const v=1-.34*Math.abs(se)*(1-Math.cos(q)),d=(yy*W+X)*4,ba=D[d+3]/255,oa=al+ba*(1-al);for(let n=0;n<3;n++)D[d+n]=((G[e+n]*(1-k)+G[e+4+n]*k)*v*al+D[d+n]*ba*(1-al))/oa;D[d+3]=oa*255}}}};
  const plano=(m,X,Y,w,h)=>{x.putImageData(Q,0,0);x.drawImage(m.i,X*H,Y*H,w*H,h*H);D.set(x.getImageData(0,0,W,H).data)};
  p.forEach((q,j)=>{const m=M[j];if(!m)return;const g=clase(q.tipo),dy=(q.dy||0)*T,z=q.dw||1;let w,h,y;
    if(g==='arriba'||g==='abrigo'||g==='entero'){const amp=g==='abrigo'?1.36:g==='entero'?1.12:/sudadera|jersey/.test(q.tipo)?1.28:/top|chaleco/.test(q.tipo)?1.1:1.2;w=sw*amp/m.t*z;h=w*m.ar;
      if(g==='entero'){const min=(K[1]-S[1])*.85;if(h<min)h=min}y=m.hombro<.3?S[1]-T*.1-m.hombro*h:S[1]-T*.12;enrolla(m,(S[0]+C[0])/2,y+dy,w,h,sw*amp*.74)}
    else if(g==='abajo'){y=C[1]-T*.36;w=sw*1.2/m.cad*z*(/ancho|larga/.test(q.tipo)?1.06:1);h=w*m.ar;const largo=(av.pie??A[1]+.03)-y;if(/pantal|vaquero|chándal/.test(q.tipo))h=largo*(/chándal/.test(q.tipo)?.965:.985);else if(q.tipo==='falda larga')h=Math.min(Math.max(h,largo*.7),largo*.96);else h=Math.min(h,largo*.62);
      enrolla(m,C[0],y+dy,w,h,/falda/.test(q.tipo)?w*.8:sw*.95,!/falda/.test(q.tipo))}
    else if(g==='zapatos'){w=sw*(m.ar>1?.75:1.15)*z;h=w*m.ar;y=(av.pie??A[1]+.03)-h+.008;const q0=(A[0]+(P('TL')&&P('TR')?mid('TL','TR')[0]:A[0]))/2;enrolla(m,q0,y+dy,w,h,sw*.62)}
    else if(q.tipo==='bolso'){const l=co>=0?'WL':'WR',k=P(l);w=sw*(m.ar>1.3?.62:.85)*z;h=w*m.ar;plano(m,k[0]-w/2,k[1]-h*.12+dy,w,h)}
    else if(q.tipo==='cinturón'){w=sw*1.02*z;h=Math.min(w*m.ar,T*.2);enrolla(m,C[0],C[1]-T*.36+dy,w,h,w*.7)}
    else if(q.tipo==='gafas'){if(co<.15)return;w=sw*.5*z;h=w*m.ar;enrolla(m,O[0],O[1]-h*.62+dy,w,h,w*.9)}
    else if(q.tipo==='gorra'){w=sw*.58*z;h=w*m.ar*.72;enrolla(m,O[0],O[1]-h*.98+dy,w,h,w)}
    else if(q.tipo==='pañuelo'){w=sw*.72*z;h=w*m.ar;enrolla(m,S[0],S[1]-T*.3+dy,w,h,w*.7)}
    else if(q.tipo==='medias'){w=sw*.95*z;h=A[1]-C[1];enrolla(m,C[0],C[1]+dy,w,h,w*.7)}
    else{w=sw*.4*z;h=w*m.ar;if(co>0)enrolla(m,S[0],S[1]-T*.06+dy,w,h,w*.6)}});
  cv.getContext('2d').putImageData(Q,0,0)}
export async function maniqui(){const j=await(await fetch('maniqui/maniqui.json')).json();return{w:j.w,h:j.h,sw:.2*7.8/7.9,pie:.985,f:j.f.map((f,i)=>({...f,img:`maniqui/${String(i).padStart(2,'0')}.webp`}))}}

/* ---------- crear el suyo desde un vídeo girando (o una foto de frente) ---------- */
const PT={N:0,EL:7,ER:8,SL:11,SR:12,WL:15,WR:16,HL:23,HR:24,KL:25,KR:26,AL:27,AR:28,TL:31,TR:32};
let ojo;const pose=()=>ojo||=(async()=>{const u=new URL('quita-fondo/pose/',location.href).href,m=await import(u+'vision_bundle.mjs');
  return m.PoseLandmarker.createFromOptions({wasmLoaderPath:u+'vision_wasm_internal.js',wasmBinaryPath:u+'vision_wasm_internal.wasm'},{baseOptions:{modelAssetPath:u+'pose.task',delegate:'CPU'},runningMode:'IMAGE',numPoses:1,minPoseDetectionConfidence:.4})})().catch(e=>{ojo=null;throw e});
const espera=(el,ev,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('video')),ms);el.addEventListener(ev,()=>{clearTimeout(t);ok()},{once:true});el.addEventListener('error',()=>{clearTimeout(t);no(new Error('video'))},{once:true})});
export async function crea(file,mascara,di){
  const tomas=[],mete=(o,w,h)=>{const e=Math.min(1,1100/Math.max(w,h)),[c,x]=lona(Math.round(w*e),Math.round(h*e));x.drawImage(o,0,0,c.width,c.height);tomas.push(c)};
  const u=URL.createObjectURL(file);try{
    if(file.type.startsWith('video/')||/\.(mov|mp4|m4v|webm)$/i.test(file.name)){di('Abriendo el vídeo…');const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';const p=espera(v,'loadeddata',30000);v.src=u;v.load();await p;try{await v.play();v.pause()}catch{}
      let d=v.duration;if(!Number.isFinite(d)){const q=espera(v,'durationchange',8000);v.currentTime=1e7;await q;d=v.duration}const n=20;
      for(let i=0;i<n;i++){di(`Leyendo tu vuelta: ${i+1} de ${n}`);const q=espera(v,'seeked',12000);v.currentTime=Math.min(d-.05,.05+i*(d-.1)/(n-1));await q;mete(v,v.videoWidth,v.videoHeight)}v.removeAttribute('src');v.load()}
    else{const i=new Image;i.src=u;await i.decode();mete(i,i.naturalWidth,i.naturalHeight)}
  }finally{URL.revokeObjectURL(u)}
  di('Buscando tu postura…');const L=await pose();let F=[];
  for(const c of tomas){const r=L.detect(c),q=r.landmarks?.[0],m=r.worldLandmarks?.[0];if(!q||q[27].y>1.02||q[0].y<0)continue;const k={};for(const[n,i]of Object.entries(PT))k[n]=[q[i].x*c.width,q[i].y*c.height];F.push({c,k,a:Math.atan2(-(m[12].z-m[11].z),m[11].x-m[12].x)})}
  if(!F.length||(tomas.length>1&&F.length<8))throw new Error('entera');
  // empieza de frente y gira seguido: se busca la vuelta que mejor explica lo que se estrechan los hombros
  if(F.length>1){let dir=0;for(let i=1;i<F.length;i++){const d=Math.atan2(Math.sin(F[i].a-F[i-1].a),Math.cos(F[i].a-F[i-1].a));if(Math.abs(d)<1)dir+=d}
    const n=F.length-1,o=F.map(f=>Math.abs(f.k.SL[0]-f.k.SR[0])),mx=[...o].sort((a,b)=>b-a)[2],r=o.map(z=>Math.min(1,z/mx)),s=dir<0?-1:1;let me=1e9,fi=0,To=2*Math.PI;
    for(let f0=-.5;f0<=.51;f0+=.1)for(let T=.9*Math.PI;T<=2.3*Math.PI;T+=.05*Math.PI){let e=0;for(let i=0;i<=n;i++)e+=(r[i]-Math.abs(Math.cos(f0+T*i/n)))**2;if(e<me){me=e;fi=f0;To=T}}
    F.forEach((f,i)=>{const m=fi+To*i/n,q=Math.acos(r[i]);let c=m,d=9;for(const z of[q,-q,Math.PI-q,Math.PI+q,2*Math.PI-q,2*Math.PI+q])if(Math.abs(z-m)<d){d=Math.abs(z-m);c=z}f.a=s*(d<.7?.5*m+.5*c:m)})}
  else F[0].a=0;
  const alto=med(F.map(f=>(f.k.AL[1]+f.k.AR[1])/2-(f.k.EL[1]+f.k.ER[1])/2)),HH=900,WW=520,e=HH*.845/alto,sal=[];
  for(const[i,f]of F.entries()){di(`Recortando tu figura: ${i+1} de ${F.length}`);await mascara(f.c);const cx=(f.k.HL[0]+f.k.HR[0]+f.k.SL[0]+f.k.SR[0])/4,py=(f.k.AL[1]+f.k.AR[1])/2,[c,x]=lona(WW,HH);x.imageSmoothingQuality='high';x.setTransform(e,0,0,e,WW/2-cx*e,HH*.945-py*e);x.drawImage(f.c,0,0);
    const k={};for(const[n,p]of Object.entries(f.k))k[n]=[+((WW/2+(p[0]-cx)*e)/HH).toFixed(4),+((HH*.945+(p[1]-py)*e)/HH).toFixed(4)];
    const b=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('imagen')),'image/webp',.86));sal.push({b,a:+f.a.toFixed(4),k})}
  const fr=sal.filter(f=>Math.abs(Math.cos(f.a))>.85),sw=Math.max(.12,med((fr.length?fr:sal).map(f=>Math.abs(f.k.SL[0]-f.k.SR[0])/Math.max(.85,Math.abs(Math.cos(f.a))))));
  return{w:WW,h:HH,sw:+(sw*1.02).toFixed(4),pie:.985,f:sal}}
