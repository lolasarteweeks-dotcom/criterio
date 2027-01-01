// Avatar que gira: fotogramas de una vuelta (los de Lola o el maniquí) y la ropa ajustada encima. Todo pasa en el aparato.
const lona=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const med=l=>{const s=[...l].sort((a,b)=>a-b);return s[s.length>>1]??0};
const cat={arriba:['camiseta','top','camisa','jersey','sudadera','chaleco'],abajo:['vaquero','vaquero ancho','pantalón','pantalón ancho','chándal','falda corta','falda larga','short'],entero:['vestido','mono'],abrigo:['chaqueta','cazadora de cuero','blazer','abrigo','gabardina','plumas'],zapatos:['zapatilla','bota','botín','tacón','sandalia','mocasín','bailarina']};
const clase=t=>Object.keys(cat).find(c=>cat[c].includes(t))||t;
const ORDEN=['medias','zapatos','abajo','arriba','entero','cinturón','abrigo','pañuelo','joya','corbata','gafas','gorra','bolso'];
const fotos=new Map;
export async function imagen(u){if(!fotos.has(u))fotos.set(u,(async()=>{const i=new Image;i.src=u;await i.decode();return i})().catch(e=>{fotos.delete(u);throw e}));return fotos.get(u)}
const suave=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const lim=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
/* Despiece de la prenda extendida: torso y mangas, o cintura y perneras. Cada pieza es una tira de filas [x0,y0,x1,y1] sobre la foto,
   para poder colocar cada manga sobre su brazo y cada pernera sobre su pierna. */
const piezas=new Map;
const lisa=(f,r=7)=>f.map((q,i)=>{const o=q.slice();let n=0,a=0,b=0;const k=Math.min(r,i,f.length-1-i);for(let d=-k;d<=k;d++){a+=f[i+d][0];b+=f[i+d][2];n++}o[0]=a/n;o[2]=b/n;return o});
const bajo=f=>{if(f.length<20)return f;const m=med(f.slice(-Math.round(f.length*.25)).map(q=>q[2]-q[0]));let e=f.length;while(e>f.length*.9&&f[e-1][2]-f[e-1][0]<m*.86)e--;return f.slice(0,e)};
async function despieza(u,g,tipo){
  const key=u+g;if(piezas.has(key))return piezas.get(key);const im=await imagen(u),h=Math.min(g==='arriba'||tipo==='chaqueta'||tipo==='cazadora de cuero'||tipo==='blazer'?400:600,im.naturalHeight),w=Math.max(8,Math.round(h*im.naturalWidth/im.naturalHeight)),[,x]=lona(w,h);x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);const D=x.getImageData(0,0,w,h).data,on=(X,Y)=>X>=0&&Y>=0&&X<w&&Y<h&&D[((Y|0)*w+(X|0))*4+3]>70;
  let y0=h,y1=0;const runs=[];let sx=0,sn=0;for(let y=0;y<h;y++){const R=[];let l=-1;for(let X=0;X<=w;X++){const o=X<w&&on(X,y);if(o&&l<0)l=X;if(!o&&l>=0){if(X-l>w*.012)R.push([l,X-1]);l=-1}}runs.push(R);if(R.length){y0=Math.min(y0,y);y1=y;for(const[a,b]of R){sx+=(a+b)/2*(b-a);sn+=b-a}}}
  const H=y1-y0+1,fila=f=>lim(Math.round(y0+f*H),0,h-1),base={D,w,h,y0,y1,H};let cx=sn?sx/sn:w/2;
  const central=(y,c=cx)=>{const R=runs[y];if(!R?.length)return null;return R.find(([a,b])=>a<=c&&b>=c)||null};
  let r;
  if(g==='abajo'&&!/falda/.test(tipo)){ // entrepierna: primera fila con hueco en medio que ya no se cierra
    let cr=-1;for(let y=fila(.97);y>=fila(.18);y--){const R=runs[y].filter(([a,b])=>b-a>w*.06);if(R.length>=2&&R[0][1]<cx&&R.at(-1)[0]>cx)cr=y;else if(cr>0&&cr-y>H*.03)break}
    const corto=tipo==='short';if(cr<0||cr>fila(corto?.9:.62))cr=fila(corto?.62:.37);const cin=runs.slice(y0,y0+Math.ceil(H*.05)).flat().length?null:null;
    const arr=[],iz=[],de=[],todo=[];for(let y=y0;y<=y1;y++){const R=runs[y];if(!R.length)continue;const a=R[0][0],b=R.at(-1)[1];todo.push([a,y,b,y]);if(y<cr)arr.push([a,y,b,y]);else{const L=R.filter(q=>(q[0]+q[1])/2<cx),Z=R.filter(q=>(q[0]+q[1])/2>=cx);if(R.length>1&&L.length&&Z.length){iz.push([L[0][0],y,L.at(-1)[1],y]);de.push([Z[0][0],y,Z.at(-1)[1],y])}else if(R.length===1&&a<cx-2&&b>cx+2){iz.push([a,y,cx,y]);de.push([cx,y,b,y])}else(((a+b)/2<cx)?iz:de).push([a,y,b,y])}}
    const tl=lisa(todo,5),ic=tl.findIndex(q=>q[1]>=cr);r={...base,t1:tl.slice(0,ic+1),t2:tl.slice(ic),arr:lisa(arr),iz:lisa(bajo(iz),9),de:lisa(bajo(de),9),cr,cadera:med(arr.slice(-Math.max(3,Math.round(arr.length*.35))).map(q=>q[2]-q[0]))/2||w*.4}}
  else if(g==='abajo'){const arr=[];for(let y=y0;y<=y1;y++){const R=runs[y];if(R.length)arr.push([R[0][0],y,R.at(-1)[1],y])}r={...base,arr,iz:[],de:[],cr:y1,cadera:med(arr.slice(Math.round(H*.2),Math.round(H*.45)).map(q=>q[2]-q[0]))/2||w*.4}}
  else{ // torso y mangas
    const c2=[];for(let y=fila(.45);y<fila(.95);y++){const R=central(y);if(R)c2.push((R[0]+R[1])/2)}if(c2.length)cx=lerp(cx,med(c2),.5);
    const an=y=>{const l=[];for(let d=-3;d<=3;d++){const q=central(lim(y+d,0,h-1));if(q)l.push(q[1]-q[0])}return l.length?med(l):0};
    let ym=fila(.6),mn=1e9;for(let y=fila(.34);y<fila(.94);y++){const q=an(y);if(q>w*.16&&q<mn*.985){mn=q;ym=y}}if(mn>1e8)mn=w*.6;
    let ap=-1;for(let y=ym;y>fila(.06);y--)if(an(y)>mn*1.17){ap=y;break}
    let hom=y0;for(let y=y0;y<fila(.4);y++){const q=runs[y];if(q.length&&q.at(-1)[1]-q[0][0]>=mn*.86){hom=y;break}}
    const torso=[],mz=new Uint8Array(w*h);let area=[0,0];
    let e0=null;if(ap>0){for(let y=ap;y<=ym;y++){const q=central(y);if(q&&q[1]-q[0]<=mn*1.12){e0=q;ap=y;break}}if(!e0||ap<hom+H*.05){ap=-1;e0=null}}
    let pega=false;if(ap<0&&/blazer|abrigo|gabardina|chaqueta|cazadora|plumas|jersey|sudadera|camisa$/.test(tipo)){const t=med(runs.slice(fila(.45),fila(.8)).filter(r=>r.length).map(r=>r.at(-1)[1]-r[0][0]));if(t/H>.66){e0=[cx-t*.3,cx+t*.3];ap=hom+Math.round(H*.26);mn=t*.6;pega=true}} // mangas pegadas al cuerpo en la foto
    for(let y=y0;y<=y1;y++){const R=runs[y];if(!R.length)continue;if(ap<0){const q=/top|vestido|mono|chaleco/.test(tipo)?[R[0][0],R.at(-1)[1]]:central(y)||[R[0][0],R.at(-1)[1]];torso.push([q[0],y,q[1],y]);continue}
      let a,b;if(y>ap&&!pega){const q=central(y);if(!q)continue;[a,b]=q}else if(y>ap){a=Math.max(R[0][0],e0[0]);b=Math.min(R.at(-1)[1],e0[1])}else{const t=lim((ap-y)/Math.max(1,ap-hom),0,1),enc=(e0[1]-e0[0])*.045*t;a=Math.max(R[0][0],e0[0]+enc);b=Math.min(R.at(-1)[1],e0[1]-enc);const q=central(y);if(q&&y<hom){a=Math.max(a,R[0][0]);b=Math.min(b,R.at(-1)[1])}}
      if(b-a<3)continue;torso.push([a,y,b,y]);for(const[p,q]of R)for(let X=p;X<=q;X++)if(X<a-1){mz[y*w+X]=1;area[0]++}else if(X>b+1){mz[y*w+X]=2;area[1]++}}
    const esc=(e0?e0[1]-e0[0]:mn),mang=[null,null];
    if(ap>0)for(const k of[0,1]){if(area[k]<esc*esc*.05)continue;const S0=[k?e0[1]:e0[0],hom+(ap-hom)*.42];const P=[];for(let y=y0;y<=y1;y+=2)for(let X=0;X<w;X+=2)if(mz[y*w+X]===k+1)P.push([X,y,Math.hypot(X-S0[0],y-S0[1])]);if(P.length<12)continue;P.sort((a,b)=>b[2]-a[2]);const q=P.slice(0,Math.max(6,P.length*.07|0)),C=[q.reduce((s,p)=>s+p[0],0)/q.length,q.reduce((s,p)=>s+p[1],0)/q.length],L=Math.hypot(C[0]-S0[0],C[1]-S0[1])*1.06;if(L<esc*.1)continue;
      const dx=(C[0]-S0[0])/L*1.06,dy=(C[1]-S0[1])/L*1.06,px=-dy,py=dx,N=Math.max(12,Math.round(L)),t=[];let cc=0;
      for(let i=0;i<N;i++){const X=S0[0]+dx*(i+.5)/N*L,Y=S0[1]+dy*(i+.5)/N*L,m=v=>{const a=Math.round(X+px*v),b=Math.round(Y+py*v);return a>=0&&b>=0&&a<w&&b<h&&mz[b*w+a]===k+1};let v0=null;for(let d=0;d<esc*.5;d++){if(m(cc+d)){v0=cc+d;break}if(m(cc-d)){v0=cc-d;break}}if(v0===null)continue;let a=v0,b=v0,hu=0;while(b-v0<esc*.7){if(m(b+1)){b++;hu=0}else if(++hu>2)break;else b++}b-=hu?Math.min(hu,b-v0):0;hu=0;while(v0-a<esc*.7){if(m(a-1)){a--;hu=0}else if(++hu>2)break;else a--}a+=hu?Math.min(hu,v0-a):0;if(b-a<2)continue;cc=lerp(cc,(a+b)/2,.2);t.push([a,b,X,Y])}
      if(t.length<8)continue;const su=t.map((q,i)=>{let a=0,b=0,n=0;const ve=Math.max(4,Math.round(t.length*.09));for(let d=-ve;d<=ve;d++){const z=t[i+d];if(z){a+=z[0];b+=z[1];n++}}return[a/n,b/n,q[2],q[3]]}),ri=su.map(([a,b,X,Y])=>{const A=[X+px*a,Y+py*a],B=[X+px*b,Y+py*b];return A[0]<=B[0]?[...A,...B]:[...B,...A]});
      mang[k]={f:ri,L}}
    for(const k of[0,1])if(!mang[k]&&mang[1-k]&&!/top|vestido/.test(tipo))mang[k]={f:mang[1-k].f.map(([a,b,c,d])=>[c,d,a,b]),L:mang[1-k].L};
    let anc=esc;if(ap<0&&/vestido|mono|top/.test(tipo)){const l=torso.filter(q=>q[1]>=fila(.1)&&q[1]<=fila(tipo==='top'?.5:.3)).map(q=>q[2]-q[0]);if(l.length)anc=Math.max(...l)}
    let tir=0;if(ap<0&&/vestido|mono|top|chaleco/.test(tipo)&&torso.length>20){const an2=q=>q[2]-q[0],arb=torso.filter(q=>q[1]<=fila(tipo==='vestido'||tipo==='mono'?.3:.5)),mx=Math.max(...arb.map(an2)),wt=med(arb.filter(q=>q[1]>=fila(.01)&&q[1]<=fila(.045)).map(an2));let d=y0;while(d<fila(.6)&&!on(cx,d))d++;if(wt<mx*.86||(d-y0)/H>.12){tir=Math.max(4,arb.findIndex(q=>an2(q)>=mx*.965));anc=an2(torso[tir])}}
    const ih=torso.findIndex(q=>q[1]>=hom),lo=ih>4?[...torso.slice(0,ih),...lisa(torso.slice(ih))]:lisa(torso);r={...base,tir,torso:bajo(tir?lisa(torso,3):lo),mang,t:mn,ancho:anc,hom,cuello:y0}}
  r.im=im;r.ar=im.naturalHeight/im.naturalWidth;piezas.set(key,r);return r}
// el cuerpo fila a fila: medio ancho de frente, fondo de perfil y las dos piernas
const cuerpos=new WeakMap,pe0=k=>Math.min(1,(k.AL[1]+k.AR[1])/2+.01);
async function mideCuerpo(av){
  if(cuerpos.has(av))return cuerpos.get(av);const N=500,lee=async F=>{const im=await imagen(F.b||F.img),W=Math.round(N*av.w/av.h),[,x]=lona(W,N);x.drawImage(im,0,0,W,N);const d=x.getImageData(0,0,W,N).data,R=[];for(let y=0;y<N;y++){const r=[];let l=-1;for(let X=0;X<=W;X++){const o=X<W&&d[(y*W+X)*4+3]>110;if(o&&l<0)l=X;if(!o&&l>=0){r.push([l/N,X/N]);l=-1}}R.push(r)}return R};
  const fr=av.f.reduce((a,f)=>Math.cos(f.a)>Math.cos(a.a)?f:a),pe=av.f.reduce((a,f)=>Math.abs(Math.sin(f.a))>Math.abs(Math.sin(a.a))?f:a),A=await lee(fr),k=fr.k,cx=(k.HL[0]+k.HR[0])/2,sh=Math.abs(k.SL[0]-k.SR[0])/2,Yh=(k.SL[1]+k.SR[1])/2,Yc=(k.HL[1]+k.HR[1])/2,Yr=(k.KL[1]+k.KR[1])/2;
  const P=av.f.length>3&&Math.abs(Math.sin(pe.a))>.9?await lee(pe):null,pc=P?(pe.k.HL[0]+pe.k.HR[0])/2:0,an=[],fo=[],pi=[];
  let en=Yc+(Yr-Yc)*.2;for(let y=Math.round(Yc*N);y<Yr*N;y++){const r=A[y].filter(q=>q[1]-q[0]>.012&&q[1]>cx-sh*1.25&&q[0]<cx+sh*1.25);if(r.length>=2&&!r.some(q=>q[0]<cx&&q[1]>cx)){en=y/N;break}}
  for(let y=0;y<N;y++){const Y=y/N,c=A[y].find(q=>q[0]<=cx&&q[1]>=cx);let a=c?Math.min(cx-c[0],c[1]-cx):0;if(Y<Yc*.985&&Y>Yh-.02)a=Math.min(a||sh*.8,sh*1.02);an.push(a);
    const L=A[y].filter(q=>q[1]>cx-sh*1.3&&q[0]<cx+sh*1.3&&(q[1]-q[0])>.01);pi.push(Y>en&&L.length>=2?Math.min(.06,(L[0][1]-L[0][0]+L.at(-1)[1]-L.at(-1)[0])/4):0);
    const q=P?.[y].filter(q=>q[1]>pc-.1&&q[0]<pc+.1);fo.push(q?.length?(q.at(-1)[1]-q[0][0])/2:0)}
  const at=(l,y)=>{const i=lim(Math.round(y*N),0,N-1);return l[i]};for(let y=1;y<N;y++){if(!an[y]&&y/N>Yh&&y/N<en)an[y]=an[y-1];if(!pi[y]&&y/N>en)pi[y]=pi[y-1]||.03}
  const sua=(l,r,d=0,h=N)=>{const o=l.slice();for(let y=d;y<h;y++){let a=0,n=0;for(let k=-r;k<=r;k++){const v=y+k>=d&&y+k<h?o[y+k]:0;if(v){a+=v;n++}}if(n)l[y]=a/n}};const e=Math.round(en*N);sua(an,7,Math.round(Yh*N),e);sua(fo,7);for(let y=e;y<e+14&&y<N;y++)pi[y]=0;let pv=pi[Math.min(N-1,e+16)]||.045;for(let y=Math.min(N-1,e+15);y>=e;y--)pi[y]=pv=Math.min(.062,pv+.0006);sua(pi,9,e,Math.round(pe0(k)*N));
  for(let y=e-1;y<N;y++)an[y]=an[e-2];let cu=Math.round(Yh*N);for(let y=Math.round(Yh*N);y>Math.round((Yh-(Yc-Yh)*.55)*N);y--)if(an[y]&&an[y]<an[cu])cu=y;
  const pier=Y=>{const[a,b]=Y<Yr?['H','K']:['K','A'],t=lim((Y-k[a+'L'][1])/(k[b+'L'][1]-k[a+'L'][1]),0,1);return Math.abs(lerp(k[a+'L'][0],k[b+'L'][0],t)-lerp(k[a+'R'][0],k[b+'R'][0],t))/2};
  const r={cx,sh,en,Yh,Yc,cuello:cu/N,sil:Y=>{const a=at(an,Y),l=pier(Y)+(at(pi,Y)||.03);return Y<en-.02?a:lerp(a,Math.min(a,l),lim((Y-en+.02)/.06,0,1))},an:y=>at(an,y),fo:y=>at(fo,y)||at(an,y)*.72,pi:y=>at(pi,y)||.03};cuerpos.set(av,r);return r}
const HOLGURA={top:1.03,chaleco:1.1,camiseta:1.12,camisa:1.16,jersey:1.18,sudadera:1.2,vestido:1.04,mono:1.06,chaqueta:1.24,'cazadora de cuero':1.22,blazer:1.2,abrigo:1.25,gabardina:1.24,plumas:1.34};
/* pinta un fotograma: av={w,h,sw,f:[{img,a,k}]} ; ropa=[{tipo,src,dy,dw}] */
export async function pinta(cv,av,n,ropa,vivo=()=>true){
  const F=av.f[n],b=await imagen(F.b&&ropa.some(q=>/abajo|entero/.test(clase(q.tipo)))?F.b:F.img),B=await mideCuerpo(av),p=[...ropa].sort((a,b)=>ORDEN.indexOf(clase(a.tipo))-ORDEN.indexOf(clase(b.tipo))),M=await Promise.all(p.map(q=>despieza(q.src,clase(q.tipo),q.tipo).catch(e=>{console.warn(e);return null})));if(!vivo())return;
  const W=cv.width,H=cv.height,[c,x]=lona(W,H);x.imageSmoothingQuality='high';x.drawImage(b,0,0,W,H);
  const P=k=>F.k[k],mid=(a,b)=>[(P(a)[0]+P(b)[0])/2,(P(a)[1]+P(b)[1])/2],S=mid('SL','SR'),C=mid('HL','HR'),A=mid('AL','AR'),O=mid('EL','ER'),T=C[1]-S[1],sw=av.sw,co=Math.cos(F.a),se=Math.sin(F.a),pie=av.pie??A[1]+.03;
  let bz=null;if(F.c){const[,z]=lona(W,H);z.drawImage(await imagen(F.c),0,0,W,H);bz=z.getImageData(0,0,W,H).data}let bajo0=null;if(F.h){const[,z]=lona(W,H);z.drawImage(await imagen(F.h),0,0,W,H);bajo0=z.getImageData(0,0,W,H).data}if(!vivo())return;
  const tira0=bajo0&&p.some((q,j)=>M[j]&&/arriba|entero|abrigo/.test(clase(q.tipo)));
  const Q=x.getImageData(0,0,W,H),D=Q.data,piel=new Uint8ClampedArray(D),g1=Math.abs(se),bo=1-.05*Math.min(1,g1*4),tex=t=>{t=Math.atan2(Math.sin(t),Math.cos(t));const s=Math.sin(t);if(g1<.02)return s;const l=Math.abs(t)>Math.PI/2?Math.sign(t)*(2-Math.abs(t)/(Math.PI/2)):t/(Math.PI/2);return s*(1-g1)+l*g1};
  // la tira del cuello de la camiseta de la foto no asoma por encima de la prenda: ahí va la piel de al lado
  if(tira0){const puesta=[],h=(X,y)=>{for(const[i,j]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const o=((y+j)*W+X+i)*4+3;if(bajo0[o]>12)return 1}return 0};for(let X=4;X<W-4;X++){const fin=Math.round((S[1]+T*(.02+.24*Math.min(1,(X/H-S[0])**2/B.sh**2)))*H);for(let y=4;y<fin;y++){if(!h(X,y)||piel[(y*W+X)*4+3]<20)continue;let a=y-1,b=y;while(b<H*.5&&h(X,b))b++;const lum=o=>piel[o]+piel[o+1]+piel[o+2],ok=Y=>{const o=(Y*W+X)*4;return piel[o+3]>230&&lum(o)>150&&lum(o)<640};const A=ok(a-1),Z=b<fin+T*.2*H&&ok(b+2);if(!(A||Z)){ // sin piel arriba ni abajo: la de al lado
      let q=0;for(let d=4;d<W*.12&&!q;d++)for(const s of[1,-1]){const o=y*W+X+s*d;if(!h(X+s*d,y)&&piel[o*4+3]>230&&lum(o*4)>150&&lum(o*4)<640){q=o;break}}if(q){const d=(y*W+X)*4;for(let n=0;n<3;n++)D[d+n]=piel[q*4+n];bajo0[d+3]=0;puesta.push(y*W+X)}continue}
    for(let k=y;k<Math.min(b,fin);k++){const d=(k*W+X)*4,f=A&&Z?(k-y)/(b-y):A?0:1,o=((a-1)*W+X)*4,e=((b+2)*W+X)*4;for(let n=0;n<3;n++)D[d+n]=lerp(A?piel[o+n]:0,Z?piel[e+n]:0,f);bajo0[d+3]=0;puesta.push(k*W+X)}y=b}}
    const R=Math.round(H*.012),si=new Set(puesta);for(let v=0;v<3;v++){const n0=puesta.map(o=>{const r=[0,0,0];let q=0;for(let j=-R;j<=R;j+=2)for(let i=-R;i<=R;i+=2){const e=o+j*W+i,l=D[e*4]+D[e*4+1]+D[e*4+2];if(D[e*4+3]>230&&(si.has(e)||l>150&&l<640&&bajo0[e*4+3]<12&&piel[e*4]>piel[e*4+2]+12)){r[0]+=D[e*4];r[1]+=D[e*4+1];r[2]+=D[e*4+2];q++}}return q?r.map(a=>a/q):null});puesta.forEach((o,i)=>{if(n0[i])for(let n=0;n<3;n++)D[o*4+n]=n0[i][n]})}}
  let marca=null; // alfa de la prenda que se está poniendo, para su sombra
  const eje=(y,lado)=>{const[a,b]=y<P('K'+lado)[1]?[P('H'+lado),P('K'+lado)]:[P('K'+lado),P('A'+lado)];return lerp(a[0],b[0],lim((y-a[1])/Math.max(.01,b[1]-a[1]),0,1.2))},centro=y=>lerp(S[0],C[0],lim((y-S[1])/T,0,1));
  /* un tubo de tela: filas de la foto f[i] colocadas entre y0 e y1; da(y,t,i) → [centro, medio ancho de frente, medio fondo] */
  const tubo=(m,f,ya,yb,da,luz=1)=>{const n=f.length;if(n<2||yb<=ya)return;const G=m.D,gw=m.w,gh=m.h;
    for(let yy=Math.max(0,Math.ceil(ya*H));yy<Math.min(H,yb*H);yy++){const t=(yy/H-ya)/(yb-ya),z=t*(n-1),i=z|0,q0=f[i],q1=f[Math.min(n-1,i+1)],s=z-i,x0=lerp(q0[0],q1[0],s),v0=lerp(q0[1],q1[1],s),x1=lerp(q0[2],q1[2],s),v1=lerp(q0[3],q1[3],s),r=da(yy/H,t,i);if(!r)continue;const[cx,ra,rb]=r,a=ra*H,d0=rb*H,rr=Math.hypot(a*co,d0*se),fi=Math.atan2(d0*se,a*co),c0=cx*H;if(rr<1)continue;
      for(let X=Math.max(0,Math.ceil(c0-rr));X<=Math.min(W-1,c0+rr);X++){const q=Math.asin(lim((X-c0)/rr,-1,1)),u=.5+.5*bo*tex(q-fi),sx=lim(lerp(x0,x1,u),0,gw-1.001),sy=lim(lerp(v0,v1,u),0,gh-1.001),ix=sx|0,iy=sy|0,kx=sx-ix,ky=sy-iy,e=(iy*gw+ix)*4,w0=(1-kx)*(1-ky),w1=kx*(1-ky),w2=(1-kx)*ky,w3=kx*ky,g=gw*4,a0=G[e+3]*w0,a1=G[e+7]*w1,a2=G[e+g+3]*w2,a3=G[e+g+7]*w3,at=a0+a1+a2+a3;if(at<6)continue;
        // borde suave del tubo y volumen: luz arriba a la izquierda, sombra hacia los lados
        const al=at/255*Math.min(1,(rr-Math.abs(X-c0))+.6),no=Math.sin(q),vol=luz*(1.03-.2*Math.pow(Math.abs(no),2.6)-.07*no-.1*g1*(1-Math.cos(q))),o=yy*W+X,d=o*4,ba=D[d+3]/255,oa=al+ba*(1-al);
        for(let k=0;k<3;k++){const v=(G[e+k]*a0+G[e+4+k]*a1+G[e+g+k]*a2+G[e+g+4+k]*a3)/at*vol;D[d+k]=(v*al+D[d+k]*ba*(1-al))/oa}D[d+3]=oa*255;if(marca[o]<al*255)marca[o]=al*255}}};
  // sombra de contacto: la prenda oscurece un poco lo que tiene debajo, solo fuera de ella
  const sombra=(antes,f=.34)=>{const R=Math.round(H*.011),dy=Math.round(H*.006),s=new Float32Array(W*H),t=new Float32Array(W*H);for(let y=0;y<H;y++){let v=0;for(let X=-R;X<W;X++){v+=X+R<W?marca[y*W+X+R]:0;if(X-R-1>=0)v-=marca[y*W+X-R-1];if(X>=0)s[y*W+X]=v/(2*R+1)}}for(let X=0;X<W;X++){let v=0;for(let y=-R;y<H;y++){v+=y+R<H?s[(y+R)*W+X]:0;if(y-R-1>=0)v-=s[(y-R-1)*W+X];if(y>=0)t[y*W+X]=v/(2*R+1)}}
    for(let y=dy;y<H;y++)for(let X=0;X<W;X++){const o=y*W+X,k=t[o-dy*W]/255*(1-marca[o]/255)*f;if(k>.004&&antes[o*4+3])for(let n=0;n<3;n++)D[o*4+n]*=1-k}};
  // de lado, el brazo que queda delante se vuelve a ver por encima del cuerpo de la prenda
  const brazo=(desde,lado)=>{if(bz){for(let yy=Math.round(desde*H);yy<H;yy++)for(let X=0;X<W;X++){const d=(yy*W+X)*4,k=bz[d+3]/255*Math.min(1,(yy-desde*H)/3+.3);if(k>.02){for(let n=0;n<3;n++)D[d+n]=lerp(D[d+n],bz[d+n],k);D[d+3]=Math.max(D[d+3],k*255)}}return}const a=P('S'+lado),b=P('W'+lado),R=.0225*H,fin=b[1]+.085;for(let yy=Math.round(desde*H);yy<Math.min(H,fin*H);yy++){const t=(yy/H-a[1])/(b[1]-a[1]),c0=lerp(a[0],b[0],Math.min(t,1.15))*H;for(let X=Math.max(0,Math.ceil(c0-R));X<=Math.min(W-1,c0+R);X++){const e=(yy-desde*H)/R,k=e<1&&(1-e)**2+((X-c0)/R)**2>1?0:lim((R-Math.abs(X-c0))/3,0,1),d=(yy*W+X)*4;if(piel[d+3]>40)for(let n=0;n<3;n++)D[d+n]=lerp(D[d+n],piel[d+n],k)}}};
  const plano=(m,X,Y,w,h,esp)=>{x.putImageData(Q,0,0);x.save();x.shadowColor='rgba(0,0,0,.28)';x.shadowBlur=H*.008;x.shadowOffsetY=H*.004;if(esp){x.translate((X+w)*H,0);x.scale(-1,1);x.drawImage(m.im,0,Y*H,w*H,h*H)}else x.drawImage(m.im,X*H,Y*H,w*H,h*H);x.restore();D.set(x.getImageData(0,0,W,H).data)};
  const entera=m=>{const f=[];for(let y=0;y<m.h;y++)f.push([0,y,m.w-1,y]);return f},simple=(m,cx,y,w,h,fondo)=>tubo(m,entera(m),y,y+h,()=>[cx,w/2,fondo/2]);
  p.forEach((q,j)=>{const m=M[j];if(!m)return;const g=clase(q.tipo),dy=(q.dy||0)*T,z=q.dw||1,antes=new Uint8ClampedArray(D);marca=new Uint8Array(W*H);let w,h,y;
    if((g==='arriba'||g==='abrigo'||g==='entero')&&m.torso?.length>20){
      const ho=HOLGURA[q.tipo]||1.12,pecho=B.an(S[1]+T*.34)||B.sh,es=pecho*ho*z/(m.ancho/2),falda=g==='entero',f=m.torso,i0=f.findIndex(r=>r[1]>=m.hom),sinM=!m.mang.some(Boolean),pal=g!=='abrigo'&&sinM&&!m.tir&&(m.hom-m.y0)<m.H*.05,ys=(pal?S[1]+T*.13:S[1]-T*(g==='abrigo'?.125:.1))+dy,lf=lim(T/pecho/2.4,1,1.38),lg=(g==='entero'||/abrigo|gabardina/.test(q.tipo)?1.12:1)*lf,tira=m.ancho/2*es<pecho*.7;
      // lo que sube del hombro (cuello, capucha) no pasa de la base de la cabeza
      const y0=Math.max(B.cuello-.006+(g==='abrigo'?.004:0),ys-Math.max(0,(f[i0]?.[1]||0)-f[0][1])*es*.92),n0=Math.max(0,i0),ab=f.slice(n0);let yb=ys+(ab.at(-1)[1]-ab[0][1])*es*lg;
      if(falda){const min=P('KL')[1]-T*.18;if(yb<min)yb=min;yb=Math.min(yb,pie-.02)}else if(g==='arriba')yb=Math.min(yb,C[1]+T*.42);else yb=Math.min(yb,pie-.07);if(m.im&&tira&&g==='arriba')yb=Math.max(yb,S[1]+T*.5);
      const yp=S[1]+T*.34,suelta=av.foto&&!sinM&&g!=='entero',aire=(ho-1)*.8+1,de=g==='abrigo'?.007:g==='arriba'&&ho>1.05?.004:0,da=fi=>(Y,t,i)=>{const r=fi[i],gw=(r[2]-r[0])/2*es,bx=B.an(Y),t1=lim((Y-S[1]+T*.12)/(T*.14),0,1),k=t1*t1*(3-2*t1);
        const r0=fi!==ab?Math.min(gw,B.sh*.9):sinM?Math.min(gw,B.sh*1.04):Math.min(bx*1.05+de+.002,B.sh*1.1),li=av.foto&&Y>yp?lerp(B.sil(yp),B.sil(C[1]),lim((Y-yp)/(C[1]-yp),0,1))*(Y>C[1]?1.03:.985):0,bs=li?(suelta&&Y<C[1]?li:Math.min(B.sil(Y),li)):B.sil(Y),tope=Y<B.en?bs*1.45+.02:Math.max(B.an(C[1]),cad0)*(falda?1.75:1.5),min=(bs*Math.min(aire,1.14)+de)*(sinM?lerp(.8,1,lim((Y-S[1])/(T*.3),0,1)):1),r1=Math.max(min,Math.min(gw,tope));
        const ra=lerp(r0,r1,k),fb=lerp(Math.min(ra*.8,B.fo(Y)*1.05+.006),Math.max(B.fo(Y)*Math.min(1.16,aire)+de,Math.min(ra*.66,B.fo(C[1])*1.5)),k);return[centro(Y),ra,Math.min(fb,ra*1.05)]},cad0=B.an(C[1]);
      const ms=[['R',m.mang[0]],['L',m.mang[1]]].filter(v=>v[1]),atras=co<0,prof=l=>(l==='L'?1:-1)*se,manga=([l,v])=>{const s0=P('S'+l),w0=P('W'+l),La=Math.hypot(w0[0]-s0[0],w0[1]-s0[1]),larga=v.L*es*lf>La*.66||g==='abrigo'||/sudadera/.test(q.tipo),ln=larga?La*(g==='abrigo'?1.05:1.01):Math.max(v.L*es*lf,La*.17),a=[lerp(s0[0],centro(s0[1]),.25),s0[1]-T*.125+dy],k=ln/La,fin=[lerp(s0[0],w0[0],k),lerp(s0[1],w0[1],k)+dy],cap=T*.16,gm=med(v.f.map(r=>Math.hypot(r[2]-r[0],r[3]-r[1])/2*es))||.03,G0=g==='abrigo'?(/plumas/.test(q.tipo)?[.056,.046]:[.046,.035]):/sudadera/.test(q.tipo)?[.044,.032]:/jersey|camisa$/.test(q.tipo)?[.04,.03]:/camiseta/.test(q.tipo)?[.038,.028]:[.034,.025],Lb=Math.max(La,ln);
          tubo(m,v.f,a[1],fin[1],(Y,t,i)=>{const r=v.f[i],gw=Math.hypot(r[2]-r[0],r[3]-r[1])/2*es,ra=lerp(G0[0],G0[1],t*La/Lb)*lim(gw/gm,.86,1.22),e=Y-a[1]<cap?Math.sqrt(lim((Y-a[1])/cap,0.05,1)):1;return[lerp(a[0],fin[0],t),ra*e,ra*e*.95]},1);return fin[1]};
      const lejos=ms.filter(v=>g1>.3?prof(v[0])>0:true),cerca=ms.filter(v=>!lejos.includes(v));for(const v of lejos)manga(v);
      if(m.tir&&sinM){ // tirantes y sisas: cuelgan del hombro con su forma, y el cuerpo empieza bajo el brazo
        const k=m.tir,f1=f.slice(0,k+1),f2=f.slice(k),yu=S[1]+T*.25+dy,cX=lim(Math.round((centro(S[1])+Math.min((f[3][2]-f[3][0])/2*es*.88,B.sh*.8)*Math.max(.35,Math.abs(co)))*H),0,W-1);let yt=Math.round((S[1]-T*.3)*H);while(yt<(S[1]+T*.1)*H&&piel[(yt*W+cX)*4+3]<128)yt++;yt=Math.max(yt/H-.004,S[1]-T*((f[3][2]-f[3][0])/2*es>.05?.1:.22))+dy;
        const largo=Math.min((f2.at(-1)[1]-f2[0][1])*es*lg,falda?1:C[1]+T*.42-yu),yf=falda?lim(yu+largo,P('KL')[1]-T*.18,pie-.02):yu+largo;
        tubo(m,f1,yt,yu+.001,(Y,t,i)=>{const r=f1[i],ra=Math.min((r[2]-r[0])/2*es,lerp(B.sh*.86,B.an(yu)*1.06,t*t));return[centro(Y),ra,Math.min(B.fo(Y)*1.04+.004,ra*1.05)]});tubo(m,f2,yu,yf,da(f2))}
      else{if(n0>3&&ys-y0>.004&&!sinM)tubo(m,f.slice(0,n0+1),y0,ys+.002,da(f));tubo(m,ab,ys,yb,da(ab))}
      if(g1>.3){const l=prof('L')<0?'L':'R',v=cerca[0];const e=v?0:P('S'+l)[1]+(bz?-.03:T*.02);if(!v)brazo(e,l);else{const Y0=P('S'+l)[1],La=P('W'+l)[1]-Y0;if(v[1].L*es*lf<La*.66&&g!=='abrigo'&&!/sudadera/.test(q.tipo))brazo(Y0+Math.max(v[1].L*es*lf,La*.17)*.9,l);manga(v)}}
      // el hombro queda cubierto: la tela sube hasta el borde del cuerpo
      if(!sinM)for(let X=0;X<W;X++){const u=Math.abs(X/H-centro(S[1]));if(u<.045||u>B.sh*(av.foto?1.35:1.2))continue;const top=av.foto?(u>B.sh*.6?.05:.03):u>B.sh*.72?.03:.012;let y=Math.round((S[1]-T*.2)*H),t=-1;const fi=Math.round((S[1]+T*.1)*H);for(;y<fi;y++)if(marca[y*W+X]>225){t=y;break}if(t<0)continue;let a=t;while(a>t-top*H&&antes[((a-1)*W+X)*4+3]>40)a--;if(antes[((a-1)*W+X)*4+3]>40)continue;const b=Math.min(1,(u-.045)/.022);a=Math.round(t-(t-a)*b);for(let k=a;k<t+6;k++){const d=(k*W+X)*4,f=Math.min(1,D[d+3]/255),e=Math.min(H-1,2*t+12-k)*W+X,o=(marca[e]>225?e:Math.min(H-1,t+6)*W+X)*4;for(let n=0;n<3;n++)D[d+n]=D[o+n];D[d+3]=Math.max(D[d+3],f*255);marca[k*W+X]=255}}
      // lo que asoma de la camiseta de la foto toma el color de la prenda
      if(bajo0&&(g==='arriba'||g==='entero')){if(!m.medio){let r=0,v=0,a=0,n=0;for(let k=0;k<m.D.length;k+=52)if(m.D[k+3]>200){r+=m.D[k];v+=m.D[k+1];a+=m.D[k+2];n++}m.medio=n?[r/n,v/n,a/n]:[255,255,255]}for(let o=0;o<W*H;o++){const t=bajo0[o*4+3]/255;if(t<.05||marca[o]>250)continue;const d=o*4,l=Math.min(1.08,(piel[d]+piel[d+1]+piel[d+2])/3/215),k=t*(1-marca[o]/255);for(let n=0;n<3;n++)D[d+n]=lerp(D[d+n],m.medio[n]*l,k)}bajo0=null}
      sombra(antes)}
    else if(g==='abajo'&&m.arr?.length>3){
      const larga=/pantal|vaquero|chándal/.test(q.tipo),fal=/falda/.test(q.tipo),cad=Math.max(B.an(C[1]),B.an(C[1]+T*.08)),es=cad*1.035*z/m.cadera,cin=Y=>av.foto?Math.min(B.an(Y),cad*lerp(.82,1,suave((Y-C[1]+T*.37)/(T*.37)))):B.an(Y),silB=Y=>Y<C[1]?Math.min(B.sil(Y),cin(Y)):B.sil(Y);y=C[1]-T*(av.foto?.31:.37)+dy;const alto=m.H*es;
      if(fal){h=q.tipo==='falda larga'?lim(alto,(pie-y)*.7,(pie-y)*.95):lim(alto,(C[1]-y)*1.35,(pie-y)*.62);tubo(m,m.arr,y,y+h,(Y,t,i)=>{const r=m.arr[i],gw=(r[2]-r[0])/2*es,bx=silB(Y)*1.03,ra=Math.max(bx,Y<C[1]?Math.min(gw,bx*1.06):gw);return[centro(Y),ra,Math.max(B.fo(Y)*1.06,Y>C[1]?ra*.72:0)]})}
      else{const yc=B.en+T*.015+dy,fin=larga?y+(pie-y)*(/chándal/.test(q.tipo)?.965:.988):Math.min(yc+(m.y1-m.cr)*es,P('KL')[1]+T*.25);
        const L=[['R',m.iz],['L',m.de]].sort((a,b)=>(b[0]==='L'?1:-1)*se-(a[0]==='L'?1:-1)*se);
        if(Math.abs(co)>.8&&m.t2?.length>6){ // de frente y de espaldas, la foto entera: así no se pierde su corte
          const am=(Y,t,i,f)=>{const r=f[i],gw=(r[2]-r[0])/2*es,bx=silB(Y)*1.035,cap=cad*(/ancho|chándal/.test(q.tipo)?1.75:1.3);return[centro(Y),Math.max(bx,Math.min(gw,Y<C[1]?bx*1.08:cap)),Math.max(B.fo(Y)*1.06,Y>C[1]?gw*.5:0)]};
          tubo(m,m.t1,y,yc+.001,(Y,t,i)=>am(Y,t,i,m.t1));const f2=Math.max(fin,yc+.03);tubo(m,m.t2,yc,f2,(Y,t,i)=>am(Y,t,i,m.t2));
          // entre las perneras no se ve la pierna: está dentro del pantalón
          if(larga)for(let yy=Math.ceil((yc+.004)*H);yy<Math.min(H,f2*H);yy++){let l=-1,r=-1;for(let X=0;X<W;X++)if(marca[yy*W+X]>200){if(l<0)l=X;r=X}for(let X=l;X<=r&&l>=0;X++){const o=yy*W+X;if(marca[o]<250){const d=o*4;D[d+3]=Math.min(D[d+3],marca[o])}}}}
        else{for(const[l,f]of L)tubo(m,f,yc-.004,Math.max(fin,yc+.03),(Y,t,i)=>{const r=f[i],s=l==='L'?1:-1,gw=(r[2]-r[0])/2*es,pr=B.pi(Y),c1=lerp(B.an(B.en-.006)*1.04,cad*1.035,Math.min(1,t*5)),ra=Math.max(pr*1.09,lerp(c1*.53,Math.min(gw*(/ancho|chándal/.test(q.tipo)?.86:.8),cad*.95),Math.min(1,t*3.2))),fr=Math.abs(eje(Y,'L')-eje(Y,'R'))/2,ob=Math.abs(co)>.3?fr/Math.abs(co):.04,o=Math.max(ob,ra*.97,lerp(c1-ra,0,Math.min(1,t*5)));return[eje(Y,l)+s*(o-ob)*co,ra,lerp(B.fo(B.en-.01)*1.05,Math.max(pr*1.15,ra*.86),suave(t*1.5))]},g1>.5&&(l==='L'?1:-1)*se>0?.9:1);
        tubo(m,m.arr,y,yc+.004,(Y,t,i)=>{const r=m.arr[i],gw=(r[2]-r[0])/2*es,bx=B.an(Math.min(Y,B.en-.004));return[centro(Y),Math.max(bx*1.035,Math.min(gw,bx*1.1)),B.fo(Y)*1.05]})}}
      if(g1>.3)brazo(y,(se>0?'R':'L'));sombra(antes)}
    else if(g==='zapatos'){ // de una sola zapatilla de perfil se hacen dos, con la punta hacia fuera
      if(m.ar<.78&&Math.abs(co)>.5){let iz=0,de=0;for(let Y=0;Y<m.h;Y+=3)for(let X=0;X<m.w;X+=3)if(m.D[(Y*m.w+X)*4+3]>90){if(X<m.w*.3)iz++;else if(X>m.w*.7)de++}const talonIzq=iz>=de;w=sw*.5*z;h=w*m.ar;y=pie-h+.012+dy;for(const l of['L','R']){const fx=P('A'+l)[0],s=fx>A[0]?1:-1,pd=s>0;plano(m,fx-(pd?w*.3:w*.7),y,w,h,pd!==talonIzq)}}
      else{w=Math.min(sw*(m.ar>1?.6:.85),.085/m.ar)*z;h=w*m.ar;y=pie-h+.01;plano(m,A[0]-w/2+.0,y+dy,w,h)}}
    else if(q.tipo==='bolso'){const l=co>=0?'WL':'WR',k=P(l);w=sw*(m.ar>1.3?.62:.85)*z;h=w*m.ar;plano(m,k[0]-w/2,k[1]-h*.06+dy,w,h)}
    else if(q.tipo==='cinturón'){w=B.an(C[1]-T*.3)*2.12*z;h=Math.min(w*m.ar,T*.16);simple(m,C[0],C[1]-T*.36+dy,w,h,B.fo(C[1]-T*.3)*2.12);sombra(antes)}
    else if(q.tipo==='gafas'){if(co<.15)return;w=sw*.5*z;h=w*m.ar;simple(m,O[0],O[1]-h*.62+dy,w,h,w*.9)}
    else if(q.tipo==='gorra'){w=sw*.58*z;h=w*m.ar*.72;simple(m,O[0],Math.max(.003,O[1]-h*.9)+dy,w,h,w)}
    else if(q.tipo==='pañuelo'){w=sw*.62*z;h=w*m.ar;simple(m,S[0],S[1]-T*.27+dy,w,h,w*.75);sombra(antes)}
    else if(q.tipo==='medias'){w=sw*.95*z;h=A[1]-C[1];simple(m,C[0],C[1]+dy,w,h,w*.7)}
    else{w=sw*.4*z;h=w*m.ar;if(co>0){simple(m,S[0],S[1]-T*.06+dy,w,h,w*.6);sombra(antes,.2)}}});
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
