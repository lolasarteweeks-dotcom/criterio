// El estilista: combina la ropa que ya hay con reglas de color, corte, proporción y ocasión. No usa internet ni gasta nada.
const C={arriba:['camiseta','top','camisa','jersey','sudadera','chaleco'],abajo:['vaquero','vaquero ancho','pantalón','pantalón ancho','chándal','falda corta','falda larga','short'],entero:['vestido','mono'],abrigo:['chaqueta','cazadora de cuero','blazer','abrigo','gabardina','plumas'],zapatos:['zapatilla','bota','botín','tacón','sandalia','mocasín','bailarina'],bolso:['bolso']};
export const clase=t=>Object.keys(C).find(c=>C[c].includes(t))||'extra';
export const ESTILOS={casual:'Casual',trabajo:'Trabajo',arreglado:'Arreglado',fiesta:'Fiesta',deporte:'Cómodo'};
const NEUTRO=new Set(['negro','gris','blanco','beige','marrón']),FRIO=new Set(['gris','azul','morado','rosa']),CALIDO=new Set(['beige','marrón','verde','rojo','naranja','amarillo']);
const ANCHO=/ancho|larga|chándal/,SUELTO=/sudadera|jersey|camisa$/,CORTO=/short|falda corta/;
// colores que armonizan entre sí además de los neutros
const PARES=['azul|marrón','azul|beige','azul|blanco','verde|beige','verde|marrón','verde|negro','rojo|negro','rojo|gris','rojo|azul','rosa|gris','rosa|marrón','rosa|rojo','morado|gris','morado|negro','amarillo|azul','amarillo|gris','naranja|azul','naranja|marrón','rosa|azul','verde|rosa'];
const casa=(a,b)=>a===b||PARES.includes(a+'|'+b)||PARES.includes(b+'|'+a);
// silueta a partir de las medidas, para saber qué cortes favorecen
export function cuerpo(m){
  if(!m?.cintura||!m.cadera||!m.busto)return null;const r=m.cintura/Math.min(m.busto,m.cadera),d=m.cadera-m.busto,baja=m.alto&&m.alto<163;
  const forma=r>.87?'recta':d>8?'triángulo':d<-6?'triángulo invertido':'reloj de arena';
  return{forma,baja,consejos:[forma==='recta'?'Crea cintura: cinturón, prendas cruzadas o chaqueta corta.':forma==='triángulo'?'Lleva el interés arriba: hombro marcado, escote o color claro.':forma==='triángulo invertido'?'Equilibra con volumen abajo: pantalón ancho o falda con vuelo.':'Marca la cintura: tiro alto, arriba ceñido o por dentro.',...(baja?['Alarga la pierna: tiro alto, un solo color de cintura a pie y chaqueta corta.','Cuida los bajos: el pantalón ancho, casi hasta el suelo; las faldas, por encima de la rodilla o hasta el tobillo.']:[])]}}
export const PALETAS={'Otoño':{si:['marrón','beige','verde','rojo','naranja','amarillo'],no:['rosa','gris'],t:'cálidos y profundos: chocolate, camel, oliva, teja, crema'},'Primavera':{si:['beige','amarillo','naranja','verde','blanco'],no:['negro','gris'],t:'cálidos y claros: crema, coral, verde vivo'},'Invierno':{si:['negro','blanco','rojo','azul','morado'],no:['beige','naranja'],t:'fríos e intensos: negro, blanco, rojo, azul'},'Verano':{si:['gris','azul','rosa','morado','blanco'],no:['naranja','negro'],t:'fríos y suaves: gris, azul, rosa empolvado'}};
const PIDE=[['deporte',/c[oó]mod|deporte|gym|gimnasio|casa|viaj|avi[oó]n/i],['trabajo',/trabaj|oficina|reuni[oó]n|entrevista|clase|escuela|universidad/i],['fiesta',/fiesta|noche|salir|concierto|discoteca|copas|cumple/i],['arreglado',/arregl|elegante|cena|evento|boda|cita|formal/i],['casual',/casual|diario|paseo|calle|compras|normal/i]];
// lo que escribe: ocasión, temperatura, colores y prendas que quiere o no quiere
export function entiende(t,tipos,colores){
  const s=(t||'').toLowerCase(),r={uso:PIDE.find(([,e])=>e.test(s))?.[0]||'',frio:/fr[ií]o|invierno|lluvia|llueve|abrig/.test(s)?true:/calor|verano|playa/.test(s)?false:null,quiere:[],evita:[]},raiz=x=>x.replace(/(es|s)$/,'');
  const NEG=/(?:^|\s)(?:sin|nada de|no quiero|no|evita)\s+(?:llevar\s+|ponerme\s+)?(?:el\s+|la\s+|los\s+|las\s+|un\s+|una\s+)?$/;
  const mira=(x,k)=>{const w=raiz(x).replace(/[oa]$/,''),m=new RegExp('(?<![a-záéíóúñ])'+w+'(?:o|a|os|as|es|s)?(?![a-záéíóúñ])','i').exec(s);if(!m)return;(NEG.test(s.slice(0,m.index))?r.evita:r.quiere).push([k,x])};
  for(const c of colores)mira(c,'color');for(const x of tipos)mira(x,'tipo');
  if(/falda/.test(s)&&!r.quiere.some(q=>/falda/.test(q[1]))&&!r.evita.some(q=>/falda/.test(q[1])))(NEG.test(s.slice(0,s.indexOf('falda')))?r.evita:r.quiere).push(['tipo','falda corta'],['tipo','falda larga']);
  if(/vaquero|jean/.test(s)&&!r.evita.some(q=>q[1]==='vaquero'))for(const x of['vaquero','vaquero ancho'])if(!r.quiere.some(q=>q[1]===x))r.quiere.push(['tipo',x]);
  if(/pantal/.test(s)&&!r.quiere.some(q=>q[1]==='pantalón ancho')&&!r.evita.some(q=>q[1]==='pantalón'))r.quiere.push(['tipo','pantalón ancho']);
  return r}
const mes=()=>new Date().getMonth(),EST=()=>['invierno','invierno','primavera','primavera','primavera','verano','verano','verano','otoño','otoño','otoño','invierno'][mes()];
/* ropa: [{id,tipo,color,uso,estacion,temp}] · ideas: [{id,l:[{t,c}],mio}] outfits que le gustan o que ya se ha hecho
   op: {uso,frio,quiere,evita,fija,medidas,paleta,vistos:Set de claves ya propuestas} → [{ids,por:[{k,t}],idea}] */
export function propone(ropa,ideas,op,cuantos=3){ // de uno en uno, para que no repitan prendas
  const sal=[],gasto={},vistos=new Set(op.vistos);for(let i=0;i<cuantos;i++){const r=uno(ropa,ideas,{...op,vistos,gasto});if(!r)break;r.ids.forEach((x,j)=>gasto[x]=(gasto[x]||0)+(j<(r.dos?2:1)?3:1.3));vistos.add(r.clave);sal.push(r)}return sal}
function uno(ropa,ideas,op){
  const est=EST(),frio=op.frio??(est==='invierno'||est==='otoño'),uso=op.uso||'casual',cu=cuerpo(op.medidas),pal=PALETAS[op.paleta],fija=new Set(op.fija||[]);
  const no=p=>(op.evita||[]).some(([k,x])=>p[k]===x),si=(op.quiere||[]),color=si.filter(q=>q[0]==='color').map(q=>q[1]),tipo=si.filter(q=>q[0]==='tipo').map(q=>q[1]);
  const est1=op.frio===true?['invierno','otoño']:op.frio===false?['verano','primavera']:[est];
  const base=p=>{if(fija.has(p.id))return 6;let n=0;const u=p.uso||[];n+=!u.length?0:u.includes(uso)?1.4:uso==='arreglado'&&u.includes('fiesta')||uso==='trabajo'&&u.includes('arreglado')?.5:-1.6;
    if(p.estacion?.length)n+=p.estacion.some(e=>est1.includes(e))?.5:-1.3;if(p.temp)n+=p.temp===(frio?'invierno':'verano')?.3:-1.1;
    if(frio&&/short|sandalia/.test(p.tipo))n-=1.6;if(!frio&&/plumas|abrigo|jersey|bota$/.test(p.tipo))n-=1.6;
    if(color.includes(p.color))n+=1.5;if(tipo.includes(p.tipo))n+=3;
    if(uso==='deporte'&&/chándal|sudadera|zapatilla|camiseta/.test(p.tipo))n+=1;if(uso==='trabajo'&&/blazer|camisa|mocasín|pantalón/.test(p.tipo))n+=.7;if(uso==='trabajo'&&/chándal|short|sudadera|gorra/.test(p.tipo))n-=1.5;if(uso==='fiesta'&&/top|falda|vestido|cuero|tacón/.test(p.tipo))n+=.6;if(/fiesta|arreglado/.test(uso)&&/chándal|sudadera|gorra/.test(p.tipo))n-=1.4;
    if(/fiesta|arreglado/.test(uso)&&p.tipo==='gafas')n-=1.5;if(pal&&/arriba|abrigo|entero/.test(clase(p.tipo)))n+=pal.si.includes(p.color)?.55:pal.no.includes(p.color)?-.3:0;return n};
  const G={};for(const p of ropa)if(!no(p)||fija.has(p.id))(G[clase(p.tipo)]||=[]).push({...p,b:base(p)+Math.random()*.9-(fija.has(p.id)?0:op.gasto[p.id]||0)});
  const fijo=k=>(G[k]||[]).filter(p=>fija.has(p.id)),top=(k,n)=>{const f=fijo(k);return f.length?f.slice(0,1):(G[k]||[]).sort((a,b)=>b.b-a.b).slice(0,n)};
  const pareja=(a,b)=>a.color==='estampado'&&b.color==='estampado'?-2.2:a.color==='estampado'||b.color==='estampado'?(NEUTRO.has(a.color)||NEUTRO.has(b.color)?.5:-.6):a.color===b.color?.75:NEUTRO.has(a.color)&&NEUTRO.has(b.color)?.6:NEUTRO.has(a.color)||NEUTRO.has(b.color)?.55:casa(a.color,b.color)?.7:-1.2;
  const idea=l=>{let m={n:0};for(const d of ideas){if(d.l.length<2)continue;let s=0;for(const x of d.l)s+=l.some(p=>p.tipo===x.t&&p.color===x.c)?1:l.some(p=>clase(p.tipo)===clase(x.t)&&p.color===x.c)?.55:0;const n=s/d.l.length;if(n>m.n)m={n,d}}return m};
  const forma=(a,b,o)=>{let n=0;if(a&&b){const an=ANCHO.test(b.tipo),su=SUELTO.test(a.tipo);if(an&&!su)n+=.8;else if(an&&su)n-=.35;else if(!an&&su)n+=.5;if(cu?.baja&&a.color===b.color)n+=.3}
    if(cu?.baja&&o){if(/abrigo|gabardina/.test(o.tipo)&&b&&/larga/.test(b.tipo))n-=.5;if(/chaqueta|cazadora|blazer/.test(o.tipo))n+=.25}if(b&&CORTO.test(b.tipo)&&o&&/abrigo|gabardina|blazer/.test(o.tipo))n+=.3;return n};
  const S=[],cuerpos=[];const ent=fijo('arriba').length||fijo('abajo').length?[]:top('entero',5),en=!fijo('entero').length;
  if(en)for(const a of top('arriba',22))for(const b of top('abajo',22))cuerpos.push([a,b,a.b+b.b+pareja(a,b)*1.5+forma(a,b)]);
  for(const e of ent)cuerpos.push([e,null,e.b*2+.9]);cuerpos.sort((x,y)=>y[2]-x[2]);
  for(const[a,b,n0]of cuerpos.slice(0,70)){
    const suma=(k,l,n)=>{let m=null,mn=-9;for(const p of top(k,n)){const v=p.b*.7+l.reduce((s,q)=>s+pareja(p,q),0)/l.length*1.3+(k==='abrigo'?forma(null,b||a,p):0)+(k==='zapatos'&&cu?.baja&&b&&b.color===p.color?.5:0);if(v>mn){mn=v;m=p}}return[m,mn]};
    const l=b?[a,b]:[a];let n=n0;const[z,zn]=suma('zapatos',l,8);if(z&&(zn>-.5||fija.has(z.id))){l.push(z);n+=zn*.6}
    if(frio||fijo('abrigo').length||/trabajo/.test(uso)){const[o,on]=suma('abrigo',l,10);if(o&&(on>-.3||fija.has(o.id))){l.push(o);n+=on*.7}}
    const[w,wn]=suma('bolso',l,6);if(w&&wn>0){l.push(w);n+=wn*.3}
    const ex=(G.extra||[]).filter(p=>p.b>.6).sort((x,y)=>y.b-x.b);for(const p of ex){if(l.length>6||l.some(q=>q.tipo===p.tipo))break;if(l.every(q=>pareja(p,q)>-.5)){l.push(p);break}}
    const col=new Set(l.filter(p=>!NEUTRO.has(p.color)&&p.color!=='azul'&&clase(p.tipo)!=='extra').map(p=>p.color));if(col.size>1)n-=col.size*.9;if(new Set(l.map(p=>p.color)).size>4)n-=.8;
    const i=idea(l);n+=i.n>.5?i.n*2.2*(i.d.mio?.8:1):0;const clave=(b?[a.id,b.id]:[a.id]).join('+');if(op.vistos?.has(clave))n-=5;S.push({l,n,i,clave})}
  const s=S.sort((x,y)=>y.n-x.n)[0];if(!s)return null;const ok=s.i.n>.5;
  return{ids:s.l.map(p=>p.id),dos:s.clave.includes('+'),clave:s.clave,idea:ok?s.i.d.id:'',mio:ok&&!!s.i.d.mio,por:explica(s.l,{cu,pal,frio,uso})}}
const min=s=>s.charAt(0).toUpperCase()+s.slice(1),y=l=>l.length>1?l.slice(0,-1).join(', ')+(/^i|^hi/.test(l.at(-1))?' e ':' y ')+l.at(-1):l[0];
function explica(l,{cu,pal,frio,uso}){
  const a=l.find(p=>clase(p.tipo)==='arriba'),b=l.find(p=>clase(p.tipo)==='abajo'),e=l.find(p=>clase(p.tipo)==='entero'),o=l.find(p=>clase(p.tipo)==='abrigo'),z=l.find(p=>clase(p.tipo)==='zapatos'),r=[],cs=[...new Set(l.filter(p=>clase(p.tipo)!=='extra').map(p=>p.color))],viv=cs.filter(c=>!NEUTRO.has(c)&&c!=='estampado');
  r.push({k:'Color',t:cs.includes('estampado')?'El estampado manda y el resto lo deja respirar.':cs.length===1?`Todo en ${cs[0]}: una sola línea, limpia y larga.`:!viv.length?`${min(y(cs))}: neutros que no compiten.`:viv.length===1?`El ${viv[0]} es el acento sobre ${y(cs.filter(c=>c!==viv[0]))}.`:`${min(y(viv))} se llevan bien; lo demás, neutro.`});
  if(pal){const c=[a,e,o].filter(Boolean).find(p=>pal.si.includes(p.color));if(c)r[0].t+=` El ${c.color} cerca de la cara te favorece.`}
  if(a&&b){const an=ANCHO.test(b.tipo),su=SUELTO.test(a.tipo);r.push({k:'Corte',t:an&&!su?'Ceñido arriba y volumen abajo: la proporción está equilibrada.':an&&su?'Todo amplio: métete un lado por dentro para que se vea la cintura.':su?'Volumen arriba y línea fina abajo.':CORTO.test(b.tipo)?'Pierna a la vista y arriba sencillo.':'Línea ajustada; una capa encima le da forma.'})}
  else if(e)r.push({k:'Corte',t:'Una sola pieza: resuelto, y la línea no se corta.'});
  if(cu){let t='';if(cu.baja&&b&&z&&b.color===z.color)t=`Zapato y ${b.tipo.split(' ')[0]} del mismo color: la pierna parece más larga.`;else if(cu.baja&&a&&b&&a.color===b.color)t='Un solo color de arriba abajo te alarga.';else if(cu.forma==='reloj de arena'&&b)t=/camisa|camiseta|jersey/.test(a?.tipo||'')?'Por dentro y a la cintura, para marcar tu forma.':'Tiro alto, para marcar la cintura.';else if(e)t='Un cinturón fino marca tu cintura.';else t=cu.consejos[0];r.push({k:'Tu cuerpo',t})}
  if(!z)r.push({k:'Te falta',t:uso==='fiesta'||uso==='arreglado'?'Un zapato fino: un botín o un tacón negro lo cierran.':'Zapatos que le vayan: no tengo ninguno tuyo que encaje.'});else if(frio&&!o)r.push({k:'Te falta',t:'Una capa de abrigo que encaje.'});
  return r}
