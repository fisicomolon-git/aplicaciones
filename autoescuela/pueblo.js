// El pueblo: calles, casas, plaza, parque, campos y objetos con los que se choca.
import * as T from './three.module.min.js';

export const X=[0,58,110,172,226,284,334,390], Z=[0,54,104,162,212,268,320];
export const MEDIA=6.5;           // media anchura de la calzada
const ACERA=2.5, CALLEJON=3;
// Cada letra es una manzana. Dos casillas con la misma letra se unen: con un callejón o en un solo espacio.
const PLANO=['abccdeG','afAghhi','jkPPlIm','nnPPopm','SqrDDst','uuEvFFw'];
const ENTERAS='PDF';
export const FILAS=PLANO.length, COLS=PLANO[0].length;
export const azar=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(1914);
const de=a=>a[Math.floor(azar()*a.length)];
const letra=(c,r)=>PLANO[r]?.[c]??'.';

/* ---------- red de calles ---------- */
export const nodos=[], calles=[];
const id=(c,r)=>r*(COLS+1)+c;
for(let r=0;r<=FILAS;r++)for(let c=0;c<=COLS;c++)nodos.push({id:id(c,r),x:X[c],z:Z[r],sal:[]});
const une=(a,b)=>{const A=nodos[a],B=nodos[b],e={id:calles.length,a,b,l:Math.hypot(A.x-B.x,A.z-B.z),x:(A.x+B.x)/2,z:(A.z+B.z)/2,hor:A.z===B.z};calles.push(e);A.sal.push(e);B.sal.push(e)};
for(let r=0;r<=FILAS;r++)for(let c=0;c<COLS;c++){const a=letra(c,r-1),b=letra(c,r);if(a==='.'||a!==b)une(id(c,r),id(c+1,r))}
for(let r=0;r<FILAS;r++)for(let c=0;c<=COLS;c++){const a=letra(c-1,r),b=letra(c,r);if(a==='.'||a!==b)une(id(c,r),id(c,r+1))}
export const otro=(e,n)=>e.a===n?e.b:e.a;
export function calleCerca(x,z){let m=null,d=1e9;for(const e of calles){const A=nodos[e.a],B=nodos[e.b];
  const px=Math.min(Math.max(x,A.x),B.x),pz=Math.min(Math.max(z,A.z),B.z),q=Math.hypot(x-px,z-pz);if(q<d){d=q;m={e,d,x:px,z:pz}}}return m}
// Camino más corto entre nodos; con «ruido» sale una ruta distinta cada vez.
export function camino(desde,hasta,ruido=0,evita=null){
  const D=nodos.map(()=>1e9),P=[],V=[],R=calles.map(()=>1+azar()*ruido);D[desde]=0;
  for(;;){let u=-1;for(const n of nodos)if(!V[n.id]&&D[n.id]<1e9&&(u<0||D[n.id]<D[u]))u=n.id;if(u<0||u===hasta)break;V[u]=1;
    for(const e of nodos[u].sal){if(e===evita)continue;const v=otro(e,u),d=D[u]+e.l*R[e.id];if(d<D[v]){D[v]=d;P[v]={u,e}}}}
  if(D[hasta]>=1e9)return null;
  const es=[],ns=[hasta];let l=0;for(let n=hasta;n!==desde;n=P[n].u){es.unshift(P[n].e);ns.unshift(P[n].u);l+=P[n].e.l}
  return{calles:es,nodos:ns,largo:l};
}

/* ---------- colisiones ---------- */
export const muros=[];            // {x0,x1,z0,z1}
const rejilla=new Map(), G=16, clave=(x,z)=>Math.floor(x/G)*1000+Math.floor(z/G);
export function poste(x,z,r,tipo='poste'){const k=clave(x,z);if(!rejilla.has(k))rejilla.set(k,[]);rejilla.get(k).push({x,z,r,tipo})}
export function postesCerca(x,z,f){for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=rejilla.get(clave(x+i*G,z+j*G));if(l)l.forEach(f)}}
export const rampas=[];           // {x,z,h,l,w,alto}
export function sueloEn(x,z){let y=0;for(const q of rampas){const dx=x-q.x,dz=z-q.z,s=Math.sin(q.h),c=Math.cos(q.h),t=(dx*s+dz*c)/q.l+.5,w=dx*c-dz*s;
  if(t>=0&&t<=1&&Math.abs(w)<q.w/2)y=Math.max(y,t*q.alto)}return y}
export const LIM=48;              // campo transitable alrededor del pueblo
export const enCampo=(x,z)=>x<-MEDIA-1||z<-MEDIA-1||x>X[COLS]+MEDIA+1||z>Z[FILAS]+MEDIA+1;

/* ---------- utilidades de geometría ---------- */
export function lienzo(w,h,f,op={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(op.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...op.rep)}return t}
const _c=new T.Color();
// Junta piezas [geometría, color, x,y,z, rx,ry,rz, sx,sy,sz] en una sola malla con color por vértice.
export function fusiona(piezas){const p=[],n=[],c=[];
  for(const [g0,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1] of piezas){const g=g0.index?g0.toNonIndexed():g0.clone();
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));
    _c.set(col);const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));c.push(_c.r,_c.g,_c.b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
export const matColor=new T.MeshLambertMaterial({vertexColors:true});
const caja=new T.BoxGeometry(1,1,1), cil=new T.CylinderGeometry(1,1,1,10), bola=new T.IcosahedronGeometry(1,1);
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler();
const mat4=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>_m.compose(new T.Vector3(x,y,z),_q.setFromEuler(_e.set(0,ry,0)),new T.Vector3(sx,sy,sz)).clone();
function instancias(esc,geo,mat,lista,{sombra=true,recibe=true}={}){if(!lista.length)return;const m=new T.InstancedMesh(geo,mat,lista.length);
  lista.forEach((l,i)=>{m.setMatrixAt(i,l.m);if(l.c!==undefined)m.setColorAt(i,_c.set(l.c))});m.castShadow=sombra;m.receiveShadow=recibe;m.frustumCulled=false;esc.add(m);return m}

/* ---------- fachadas dibujadas ---------- */
const ZOC=['#c98a2b','#8c3b2e','#3d6f9e','#7a7f73','#b5532f','#5b7f4d'];
const cal=(g,w,h,zoc)=>{g.fillStyle='#fffdf6';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(150,130,95,${Math.random()*.05})`;g.fillRect(Math.random()*w,Math.random()*h,30,16)}
  if(zoc){g.fillStyle=zoc;g.fillRect(0,h*.86,w,h*.14);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,h*.86,w,3)}};
function ventana(g,x,y,w,h,reja,marco,macetas){g.fillStyle=marco;g.fillRect(x-6,y-6,w+12,h+12);g.fillStyle='#35525e';g.fillRect(x,y,w,h);
  g.fillStyle='#7f9f8f';g.fillRect(x,y,w,h*.32);g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1;for(let i=1;i<6;i++){g.beginPath();g.moveTo(x,y+i*h*.055);g.lineTo(x+w,y+i*h*.055);g.stroke()}
  g.fillStyle='#fff';g.fillRect(x+w/2-2,y+h*.32,4,h*.68);
  if(reja){g.strokeStyle='#1d2620';g.lineWidth=3;for(let i=0;i<=5;i++){g.beginPath();g.moveTo(x+i*w/5,y-3);g.lineTo(x+i*w/5,y+h+3);g.stroke()}g.beginPath();g.moveTo(x-4,y+h*.5);g.lineTo(x+w+4,y+h*.5);g.stroke()}
  if(macetas)for(let i=0;i<3;i++){const px=x+w*(.18+i*.32);g.fillStyle='#b4552e';g.fillRect(px-7,y+h-4,14,12);g.fillStyle='#3f7a35';g.beginPath();g.arc(px,y+h-10,10,0,7);g.fill();g.fillStyle=['#d8243c','#e8506e','#d8243c'][i];for(let k=0;k<4;k++){g.beginPath();g.arc(px-7+k*5,y+h-13+(k%2)*6,3.4,0,7);g.fill()}}}
function balcon(g,x,y,w,h,marco){ventana(g,x,y,w,h,false,marco,false);g.strokeStyle='#1d2620';g.lineWidth=3;const b=y+h*.55;g.strokeRect(x-14,b,w+28,h*.45+4);for(let i=1;i<9;i++){g.beginPath();g.moveTo(x-14+i*(w+28)/9,b);g.lineTo(x-14+i*(w+28)/9,y+h+4);g.stroke()}g.fillStyle='#ddd6c4';g.fillRect(x-18,y+h+2,w+36,7)}
function puerta(g,x,y,w,h,col){g.fillStyle='#d9cba8';g.fillRect(x-9,y-9,w+18,h+9);g.fillStyle=col;g.fillRect(x,y,w,h);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;for(let i=0;i<2;i++)for(let j=0;j<3;j++)g.strokeRect(x+7+i*w/2,y+9+j*h/3,w/2-14,h/3-16);g.fillStyle='#e8c25a';g.beginPath();g.arc(x+w/2+7,y+h*.55,4,0,7);g.fill()}
const letrero=(g,t,x,y,w,h,f,c,tam)=>{g.fillStyle=f;g.fillRect(x,y,w,h);g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';let s=tam;do{g.font=`900 ${s}px Overpass,sans-serif`;s-=2}while(g.measureText(t).width>w-16&&s>8);g.fillText(t,x+w/2,y+h/2+s*.08)};
function casa(i){return lienzo(384,320,(g,w,h)=>{const z=ZOC[i%ZOC.length],m=['#fff','#d9a441','#c9785a','#eee'][i%4],p=['#5a3420','#2f5a3c','#6e4526','#24425e'][i%4];cal(g,w,h,z);
  if(i%3===0){puerta(g,155,175,74,145,p);ventana(g,40,190,72,84,true,m,true);ventana(g,272,190,72,84,true,m,false);ventana(g,40,50,62,82,false,m,false);balcon(g,160,46,64,92,m);ventana(g,282,50,62,82,false,m,true)}
  else if(i%3===1){puerta(g,48,178,70,142,p);ventana(g,176,190,60,82,true,m,false);ventana(g,284,190,60,82,true,m,true);balcon(g,60,48,62,92,m);balcon(g,250,48,62,92,m)}
  else{g.fillStyle='#8a9a94';g.fillRect(210,172,134,148);g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=2;for(let k=0;k<10;k++){g.beginPath();g.moveTo(210,186+k*14);g.lineTo(344,186+k*14);g.stroke()}puerta(g,64,178,70,142,p);ventana(g,66,54,64,80,false,m,true);ventana(g,240,54,64,80,false,m,true)}})}
function tienda(t,fondo,col){return lienzo(384,320,(g,w,h)=>{cal(g,w,h,'#8b8778');letrero(g,t,18,146,348,38,fondo,col,30);g.fillStyle='#29424a';g.fillRect(26,198,200,100);g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.moveTo(60,198);g.lineTo(100,198);g.lineTo(60,298);g.lineTo(26,298);g.fill();
  for(let i=0;i<9;i++){g.fillStyle=i%2?'#fff':fondo;g.fillRect(18+i*38.7,184,38.7,22)}g.fillStyle='#3b5963';g.fillRect(262,208,82,112);g.fillStyle='#fff';g.fillRect(301,208,4,112);ventana(g,56,40,66,80,false,'#ddd',false);balcon(g,248,34,66,86,'#ddd')})}
const lateral=lienzo(128,128,(g,w,h)=>cal(g,w,h,'#a79a84'));
const teja=lienzo(128,128,(g,w,h)=>{g.fillStyle='#a5563a';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){const q=g.createLinearGradient(i*16,0,i*16+16,0);q.addColorStop(0,'#7e3b28');q.addColorStop(.45,'#d08a62');q.addColorStop(1,'#8a442d');g.fillStyle=q;g.fillRect(i*16,0,16,h)}g.fillStyle='rgba(60,20,10,.32)';for(let j=0;j<6;j++)g.fillRect(0,j*21.3,w,3)},{rep:[1,1]});
function tejado(){const v=[],u=[],q=(a,b,c,d,U)=>{for(const [p,t] of [[a,U[0]],[b,U[1]],[c,U[2]],[a,U[0]],[c,U[2]],[d,U[3]]]){v.push(...p);u.push(...t)}};
  const A=[-.5,0,.5],B=[.5,0,.5],C=[.5,1,0],D=[-.5,1,0],E=[-.5,0,-.5],F=[.5,0,-.5],U=[[0,0],[3,0],[3,1],[0,1]];q(A,B,C,D,U);q(F,E,D,C,U);const n=v.length/3;
  for(const p of [B,F,C,E,A,D]){v.push(...p);u.push(0,.9)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.addGroup(0,n,0);g.addGroup(n,6,1);g.computeVertexNormals();return g}

/* ---------- edificios con nombre: son los destinos ---------- */
const HITO={
  A:{n:'Autoescuela La Campiña',lado:'s',w:26,h:8,f:'cal',t:'LA CAMPIÑA',s:'AUTOESCUELA',c:'#0b7a3b'},
  G:{n:'Gasolinera del cruce',lado:'s',w:24,h:5.5,f:'#e7e2d2',t:'GASOLINERA',s:'',c:'#c8451f'},
  I:{n:'Instituto',lado:'w',w:32,h:9,f:'#d98f5c',t:'INSTITUTO',s:'',c:'#1457a8'},
  S:{n:'Centro de salud',lado:'e',w:28,h:7,f:'cal',t:'CENTRO DE SALUD',s:'',c:'#1c7f86'},
  D:{n:'Palacio Ducal',lado:'n',w:62,h:11,f:'#b9543c',t:'',s:'',c:'#7a2f22'},
  E:{n:'Centro de exámenes',lado:'n',w:30,h:8,f:'#cfd6d6',t:'CENTRO DE EXÁMENES',s:'JEFATURA DE TRÁFICO',c:'#1457a8'},
  q:{n:'Mercado de abastos',lado:'n',w:26,h:7.5,f:'#e8c879',t:'MERCADO',s:'',c:'#8c3b2e'},
  w:{n:'Cooperativa del aceite',lado:'w',w:32,h:10,f:'cal',t:'COOPERATIVA',s:'ACEITE DE OLIVA',c:'#6d7422'},
  c:{n:'Bar de la esquina',lado:'n',w:20,h:7,f:'cal',t:'BAR',s:'TAPAS · CARACOLES',c:'#a52a2a'},
  j:{n:'Polideportivo',lado:'w',w:32,h:9,f:'#7fa7bd',t:'POLIDEPORTIVO',s:'',c:'#173f63'},
  t:{n:'Estación de autobuses',lado:'s',w:30,h:6.5,f:'#dcd2bd',t:'ESTACIÓN DE AUTOBUSES',s:'',c:'#1457a8'}};
function fachadaHito(k,o){return lienzo(1024,Math.max(224,Math.round(1024*o.h/o.w)),(g,w,h)=>{if(o.f==='cal')cal(g,w,h,o.c);else{g.fillStyle=o.f;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,h*.9,w,h*.1)}
  if(k==='D'){g.fillStyle='#eadfc4';for(let i=0;i<=12;i++)if(i!==6)g.fillRect(i*w/12-5,0,10,h);g.fillRect(0,h*.47,w,7);g.fillRect(0,0,w,9);
    for(let i=0;i<12;i++)if(i!==5&&i!==6)for(const y of [.13,.6])ventana(g,(i+.5)*w/12-16,h*y,32,h*.26,y>.5,'#eadfc4',false);
    g.fillStyle='#eadfc4';g.fillRect(w/2-66,h*.2,132,h*.8);g.fillStyle='#3a2015';g.beginPath();g.arc(w/2,h*.62,40,Math.PI,0);g.lineTo(w/2+40,h);g.lineTo(w/2-40,h);g.fill();g.fillStyle='#b9543c';g.fillRect(w/2-15,h*.25,30,24);return}
  const n=Math.round(o.w/4.2),dos=o.h>7.4,sy=h*(dos?.4:.12),sh=h*(o.s?.17:.2);
  for(let i=0;i<n;i++){const x=(i+.5)*w/n;if(dos)ventana(g,x-26,h*.1,52,h*.22,false,'#fff',false);if(Math.abs(x-w/2)>w*.13)ventana(g,x-34,h*.68,68,h*.2,false,'#fff',false)}
  g.fillStyle='#2b444d';g.fillRect(w/2-78,h*.66,156,h*.34);g.fillStyle='#fff';g.fillRect(w/2-3,h*.66,6,h*.34);g.fillRect(w/2-84,h*.64,168,8);
  if(k==='A'){letrero(g,o.t,190,sy-12,w-240,sh*1.15,'#fff',o.c,76);letrero(g,o.s,190,sy+sh*1.15-14,w-240,sh*.5,'#0b7a3b','#fff',38);
    g.fillStyle='#fff';g.fillRect(50,sy-12,132,sh*1.65);g.fillStyle='#0b7a3b';g.fillRect(58,sy-4,116,sh*1.65-16);g.fillStyle='#fff';g.fillRect(92,sy+6,20,sh);g.fillRect(92,sy+sh-12,54,18)}
  else{letrero(g,o.t,w*.13,sy,w*.74,sh,o.c,'#fff',74);if(o.s)letrero(g,o.s,w*.24,sy+sh+3,w*.52,sh*.52,'#fff',o.c,32)}})}
export const lugares=[];           // {n, calle}

export function construye(esc){
  const casas=Array.from({length:14},()=>[]),tejas=[],chim=[],acera=[],arbol=[],naranjo=[],farola=[],raya=[],cebra=[],banco=[],azotea=[];
  const mCal=new T.MeshLambertMaterial({map:lateral}),mBlanco=new T.MeshLambertMaterial({color:'#efe9da'}),mTeja=new T.MeshLambertMaterial({map:teja});
  const losa=lienzo(128,128,(g)=>{g.fillStyle='#c9c0ae';g.fillRect(0,0,128,128);g.strokeStyle='#ada48f';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,128);g.moveTo(0,i*32);g.lineTo(128,i*32);g.stroke()}});losa.wrapS=losa.wrapT=T.RepeatWrapping;
  const mLosa=new T.MeshLambertMaterial({map:losa}),mBord=new T.MeshLambertMaterial({color:'#a9a294'});
  const plano=(x0,x1,z0,z1,y,mat,rep)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);if(rep){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(x1-x0)/rep,u.getY(i)*(z1-z0)/rep)}
    const m=new T.Mesh(g,mat);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;esc.add(m);return m};

  /* campo y asfalto */
  const hierba=lienzo(256,256,(g)=>{g.fillStyle='#b9ab62';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){g.fillStyle=de(['#c9b86f','#a69a52','#93934c','#d2c27e']);g.fillRect(azar()*256,azar()*256,2,5)}});hierba.wrapS=hierba.wrapT=T.RepeatWrapping;
  plano(-900,1300,-900,1230,-.06,new T.MeshLambertMaterial({map:hierba}),18);
  const asf=lienzo(256,256,(g)=>{g.fillStyle='#6d6b6c';g.fillRect(0,0,256,256);for(let i=0;i<4200;i++){g.fillStyle=de(['#716f70','#686667','#6f6d6e','#656364']);g.fillRect(azar()*256,azar()*256,2,2)}});asf.wrapS=asf.wrapT=T.RepeatWrapping;
  plano(-MEDIA,X[COLS]+MEDIA,-MEDIA,Z[FILAS]+MEDIA,0,new T.MeshLambertMaterial({map:asf}),7);

  /* rayas y pasos de peatones */
  for(const e of calles){const A=nodos[e.a],n=Math.floor((e.l-26)/6);for(let i=0;i<=n;i++){const t=13+i*(e.l-26)/n;raya.push({m:mat4(e.hor?A.x+t:A.x,.015,e.hor?A.z:A.z+t,0,e.hor?2.6:.16,1,e.hor?.16:2.6)})}
    for(const t of [MEDIA+1.8,e.l-MEDIA-1.8])for(let i=-5;i<=5;i++)cebra.push({m:mat4(e.hor?A.x+t:A.x+i*1.1,.02,e.hor?A.z+i*1.1:A.z+t,0,e.hor?2.4:.58,1,e.hor?.58:2.4)})}
  const pl=new T.PlaneGeometry(1,1);pl.rotateX(-Math.PI/2);const blanco=new T.MeshLambertMaterial({color:'#f2f0e6'});
  instancias(esc,pl,blanco,raya,{sombra:false});instancias(esc,pl,blanco,cebra,{sombra:false});

  /* manzanas */
  const hechas=new Set();
  const unaCasa=(x,z,ry,w,d)=>{const h=5.6+azar()*2.4,k=azar()<.2?9+Math.floor(azar()*5):Math.floor(azar()*9),col=de(['#fff','#fff','#fff','#fdf6e6','#f8efe0','#fbe9c8','#f6dccb']);
    casas[k].push({m:mat4(x,h/2,z,ry,w,h,d),c:col});
    if(azar()<.8)tejas.push({m:mat4(x,h,z,ry,w+.12,1.7+azar()*.6,d+1.1),c:de(['#fff','#f3ddd0','#ffe9dc','#e6cfc2'])});
    else azotea.push({m:mat4(x,h+.35,z,ry,w,.7,d),c:col});
    if(azar()<.5){const a=(azar()-.5)*w*.6;chim.push({m:mat4(x+Math.cos(ry)*a-Math.sin(ry)*1.6,h+1.5,z-Math.sin(ry)*a-Math.cos(ry)*1.6,ry,.7,2.2,.7)})}};
  const fila=(a,b,fijo,ry,hor,prof)=>{let p=a;while(b-p>4){let w=Math.min(b-p,7.5+azar()*3.5);if(b-p-w<5)w=b-p>12?(b-p)/2:b-p;const m=p+w/2;unaCasa(hor?m:fijo,hor?fijo:m,ry,w,prof);p+=w}};
  for(let r=0;r<FILAS;r++)for(let c=0;c<COLS;c++){const L=letra(c,r);if(hechas.has(L)&&ENTERAS.includes(L))continue;
    let c2=c,r2=r;if(ENTERAS.includes(L)){hechas.add(L);while(letra(c2+1,r)===L)c2++;while(letra(c,r2+1)===L)r2++}
    const mismo=(a,b)=>letra(a,b)===L;const iz=c2===c&&mismo(c-1,r),dr=c2===c&&mismo(c+1,r),ar=r2===r&&mismo(c,r-1),ab=r2===r&&mismo(c,r+1);
    const x0=X[c]+(iz?0:MEDIA),x1=X[c2+1]-(dr?0:MEDIA),z0=Z[r]+(ar?0:MEDIA),z1=Z[r2+1]-(ab?0:MEDIA);
    acera.push([x0,x1,z0,z1]);
    if(L==='P'){plaza(x0,x1,z0,z1);continue}if(L==='F'){campoFutbol(x0,x1,z0,z1);continue}
    const a0=x0+(iz?CALLEJON:ACERA),a1=x1-(dr?CALLEJON:ACERA),b0=z0+(ar?CALLEJON:ACERA),b1=z1-(ab?CALLEJON:ACERA);
    if(L==='h'&&c===5||L==='d'){parque(x0,x1,z0,z1);if(L==='d')rampa((x0+x1)/2,(z0+z1)/2,0);continue}
    muros.push({x0:a0,x1:a1,z0:b0,z1:b1});
    const H=HITO[L],P=9,usa=H&&!(L==='c'&&c!==2)?H:null;
    const lados={n:[a0,a1,b0+P/2,Math.PI,true],s:[a0,a1,b1-P/2,0,true],w:[b0+P,b1-P,a0+P/2,-Math.PI/2,false],e:[b0+P,b1-P,a1-P/2,Math.PI/2,false]};
    for(const s in lados){const [a,b,f,ry,hor]=lados[s];
      if(usa&&usa.lado===s){const m=(a+b)/2,w=Math.min(usa.w,b-a),ent=.25;fila(a,m-w/2,f,ry,hor,P);fila(m+w/2,b,f,ry,hor,P);
        const fx=hor?m:f+(s==='e'?ent:-ent),fz=hor?f+(s==='s'?ent:-ent):m;
        const mat=new T.MeshLambertMaterial({map:fachadaHito(L,usa)}),lis=usa.f==='cal'?mCal:new T.MeshLambertMaterial({color:usa.f});
        const e=new T.Mesh(caja,[lis,lis,mBlanco,mBlanco,mat,lis]);e.position.set(fx,usa.h/2,fz);e.rotation.y=ry;e.scale.set(w,usa.h,P);e.castShadow=e.receiveShadow=true;esc.add(e);
        const cor=new T.Mesh(caja,mBlanco);cor.position.set(fx,usa.h+.2,fz);cor.rotation.y=ry;cor.scale.set(w+.5,.4,P+.5);cor.castShadow=true;esc.add(cor);
        if(L==='D')for(let i=-1;i<2;i+=2){const t=new T.Mesh(caja,lis);t.position.set(fx+i*(w/2-4),usa.h+1.6,fz);t.scale.set(8,3.2,P);t.castShadow=true;esc.add(t);tejas.push({m:mat4(fx+i*(w/2-4),usa.h+3.2,fz,0,9,2,P+1)})}
        const ce=calleCerca(s==='w'?X[c]:s==='e'?X[c2+1]:(X[c]+X[c+1])/2,s==='n'?Z[r]:s==='s'?Z[r2+1]:(Z[r]+Z[r+1])/2);lugares.push({n:usa.n,calle:ce.e});
      }else fila(a,b,f,ry,hor,P)}
    if(a1-a0>28&&b1-b0>28)for(let i=0;i<2;i++)arbol.push({m:mat4(a0+14+azar()*(a1-a0-28),0,b0+14+azar()*(b1-b0-28),azar()*6,1.2,1.3,1.2)});
  }
  for(const [a,b,c,d] of acera){const m=new T.Mesh(caja,mBord);m.position.set((a+b)/2,.05,(c+d)/2);m.scale.set(b-a,.12,d-c);m.receiveShadow=true;esc.add(m);plano(a+.25,b-.25,c+.25,d-.25,.12,mLosa,2.4)}

  /* farolas en las aceras */
  for(const e of calles)for(const t of [.3,.72]){const s=t<.5?1:-1,A=nodos[e.a],o=MEDIA+.7,x=e.hor?A.x+e.l*t:A.x+s*o,z=e.hor?A.z+s*o:A.z+e.l*t;farola.push({m:mat4(x,0,z,e.hor?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2))});poste(x,z,.18)}

  function rampa(x,z,h,alto=1.9,l=8,w=6){rampas.push({x,z,h,l,w,alto});const s=new T.Shape();s.moveTo(-l/2,0);s.lineTo(l/2,0);s.lineTo(l/2,alto);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);
    const t=lienzo(128,128,(q)=>{q.fillStyle='#e9e5d8';q.fillRect(0,0,128,128);q.fillStyle='#0b7a3b';for(let i=-1;i<4;i++){q.beginPath();q.moveTo(0,i*42+42);q.lineTo(64,i*42);q.lineTo(128,i*42+42);q.lineTo(128,i*42+62);q.lineTo(64,i*42+20);q.lineTo(0,i*42+62);q.fill()}});
    const m=new T.Mesh(g,mBord);m.position.set(x,.02,z);m.rotation.y=h;m.castShadow=m.receiveShadow=true;esc.add(m);
    const p=new T.Mesh(new T.PlaneGeometry(w-.3,Math.hypot(l,alto)),new T.MeshLambertMaterial({map:t}));p.rotation.set(-Math.PI/2-Math.atan2(alto,l),0,0);p.rotation.order='YXZ';p.rotation.y=h+Math.PI;p.rotation.x=-Math.PI/2+Math.atan2(alto,l);p.position.set(x,alto/2+.05,z);p.receiveShadow=true;esc.add(p)}

  function plaza(x0,x1,z0,z1){const mx=(x0+x1)/2;
    const dib=lienzo(512,512,(g)=>{g.fillStyle='#d9c49a';g.fillRect(0,0,512,512);g.strokeStyle='#b98f5c';g.lineWidth=8;for(let r=40;r<360;r+=52){g.beginPath();g.arc(256,256,r,0,7);g.stroke()}for(let i=0;i<16;i++){g.beginPath();g.moveTo(256,256);g.lineTo(256+400*Math.cos(i*Math.PI/8),256+400*Math.sin(i*Math.PI/8));g.stroke()}});
    plano(x0+5,x1-5,z0+34,z1-5,.135,new T.MeshLambertMaterial({map:dib}));
    /* iglesia */
    const ix=mx-4,iz=z0+17;
    const fi=lienzo(512,384,(g,w,h)=>{g.fillStyle='#fbf3dd';g.fillRect(0,0,w,h);g.fillStyle='#c4703c';for(const x of [0,120,372,492])g.fillRect(x,0,20,h);g.fillRect(0,0,w,14);g.fillStyle='#c4703c';g.beginPath();g.arc(256,230,76,Math.PI,0);g.lineTo(332,h);g.lineTo(180,h);g.fill();g.fillStyle='#4a2a18';g.beginPath();g.arc(256,238,56,Math.PI,0);g.lineTo(312,h);g.lineTo(200,h);g.fill();g.fillStyle='#35525e';g.strokeStyle='#c4703c';g.lineWidth=12;g.beginPath();g.arc(256,86,36,0,7);g.fill();g.stroke()});
    const lat=lienzo(512,256,(g,w,h)=>{g.fillStyle='#fbf3dd';g.fillRect(0,0,w,h);g.fillStyle='#c4703c';g.fillRect(0,h*.88,w,h*.12);g.fillRect(0,0,w,10);for(let i=0;i<=4;i++)g.fillRect(i*w/4-9,0,18,h);for(let i=0;i<4;i++){const x=(i+.5)*w/4;g.fillStyle='#e2c58e';g.beginPath();g.arc(x,92,27,Math.PI,0);g.lineTo(x+27,160);g.lineTo(x-27,160);g.fill();g.fillStyle='#35525e';g.beginPath();g.arc(x,94,19,Math.PI,0);g.lineTo(x+19,153);g.lineTo(x-19,153);g.fill()}});
    const mLat=new T.MeshLambertMaterial({map:lat}),li=new T.MeshLambertMaterial({color:'#fbf3dd'}),nave=new T.Mesh(caja,[mLat,mLat,li,li,new T.MeshLambertMaterial({map:fi}),li]);nave.position.set(ix,6.5,iz);nave.scale.set(18,13,24);nave.castShadow=nave.receiveShadow=true;esc.add(nave);
    const tj=new T.Mesh(tejado(),[mTeja,li]);tj.position.set(ix,13,iz);tj.rotation.y=Math.PI/2;tj.scale.set(24.6,4.5,19.4);tj.castShadow=true;esc.add(tj);
    const tm=new T.Mesh(fusiona([[caja,'#fbf3dd',0,9.5,0,0,0,0,7,19,7],[caja,'#c4703c',0,19.2,0,0,0,0,8,.7,8],[caja,'#fbf3dd',0,22,0,0,0,0,6,5,6],[caja,'#3a2a22',0,22,0,0,0,0,2,3.4,6.1],[caja,'#3a2a22',0,22,0,0,0,0,6.1,3.4,2],[caja,'#c4703c',0,24.7,0,0,0,0,7,.6,7],[new T.ConeGeometry(4.2,5,8),'#2f6f8c',0,27.4,0],[bola,'#d6b04a',0,30.1,0,0,0,0,.45,.45,.45],[caja,'#33302b',0,31.4,0,0,0,0,.16,2,.16],[caja,'#33302b',0,31.7,0,0,0,0,1,.16,.16]]),matColor);
    tm.position.set(ix+13,0,iz+7);tm.castShadow=tm.receiveShadow=true;esc.add(tm);
    muros.push({x0:ix-9,x1:ix+9,z0:iz-12,z1:iz+12},{x0:ix+9,x1:ix+16.5,z0:iz+3.5,z1:iz+10.5});
    /* fuente */
    const fx=mx,fz=(z0+34+z1-5)/2;const f=new T.Mesh(fusiona([[new T.CylinderGeometry(4.4,4.7,1,20),'#d8cfba',0,.5,0],[new T.CylinderGeometry(3.9,3.9,.1,20),'#5fb3c9',0,1.0,0],[cil,'#d8cfba',0,1.6,0,0,0,0,.45,2.2,.45],[new T.CylinderGeometry(1.9,.5,.5,16),'#d8cfba',0,2.8,0],[cil,'#8fd3e2',0,3.07,0,0,0,0,1.6,.06,1.6],[bola,'#bfe8f0',0,3.5,0,0,0,0,.35,.8,.35]]),matColor);f.position.set(fx,.1,fz);f.castShadow=true;esc.add(f);poste(fx,fz,4.6,'fuente');
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.26,x=fx+Math.cos(a)*(x1-x0)*.38,z=fz+Math.sin(a)*(z1-z0-40)*.36;naranjo.push({m:mat4(x,.1,z,azar()*6)});poste(x,z,.35)}
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2,x=fx+Math.cos(a)*9,z=fz+Math.sin(a)*9;if(i%2){banco.push({m:mat4(x,.12,z,-a+Math.PI/2)});poste(x,z,.9,'banco')}}
    rampa(x0+14,z1-22,Math.PI/2);
    lugares.push({n:'Plaza de la iglesia',calle:calleCerca(X[2]+5,Z[4]).e});lugares.push({n:'Iglesia',calle:calleCerca(X[3]+20,Z[2]).e});
  }
  function parque(x0,x1,z0,z1){plano(x0+2.5,x1-2.5,z0+2.5,z1-2.5,.14,new T.MeshLambertMaterial({color:'#7da64a'}));
    const mx=(x0+x1)/2,mz=(z0+z1)/2;plano(mx-4,mx+4,z0,z1,.15,new T.MeshLambertMaterial({color:'#dcc592'}));plano(x0,x1,mz-4,mz+4,.15,new T.MeshLambertMaterial({color:'#dcc592'}));
    for(let i=0;i<14;i++){const x=x0+4+azar()*(x1-x0-8),z=z0+4+azar()*(z1-z0-8);if(Math.abs(x-mx)<6||Math.abs(z-mz)<6)continue;arbol.push({m:mat4(x,.1,z,azar()*6,1.2,1.1+azar()*.5,1.2)});poste(x,z,.4)}
    lugares.push({n:z0<Z[1]?'Parque de arriba':'Parque de los columpios',calle:calleCerca((x0+x1)/2,Z[1]).e})}
  function campoFutbol(x0,x1,z0,z1){const t=lienzo(1024,480,(g,w,h)=>{for(let i=0;i<12;i++){g.fillStyle=i%2?'#5fa045':'#6bad4e';g.fillRect(i*w/12,0,w/12+1,h)}g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(20,20,w-40,h-40);g.beginPath();g.moveTo(w/2,20);g.lineTo(w/2,h-20);g.stroke();g.beginPath();g.arc(w/2,h/2,62,0,7);g.stroke();g.strokeRect(20,h/2-100,110,200);g.strokeRect(w-130,h/2-100,110,200)});
    plano(x0+4,x1-4,z0+3,z1-3,.14,new T.MeshLambertMaterial({map:t}));const mz=(z0+z1)/2;
    for(const [x,s] of [[x0+6,-1],[x1-6,1]]){const g=new T.Mesh(fusiona([[cil,'#fff',0,1.3,-3.6,0,0,0,.09,2.6,.09],[cil,'#fff',0,1.3,3.6,0,0,0,.09,2.6,.09],[cil,'#fff',0,2.6,0,Math.PI/2,0,0,.09,7.2,.09],[caja,'#e4e4e4',s*1.5,1.2,0,0,0,0,.05,2.3,7.2]]),matColor);g.position.set(x,.1,mz);g.castShadow=true;esc.add(g);poste(x,mz-3.6,.15);poste(x,mz+3.6,.15)}
    rampa((x0+x1)/2-14,mz,Math.PI/2,2.1,9);lugares.push({n:'Campo de fútbol',calle:calleCerca(X[4]+20,Z[5]).e})}

  /* campos de alrededor: olivos, girasoles y trigo */
  const W=X[COLS],H=Z[FILAS],olivo=[],girasol=[];
  for(let x=-130;x<W+130;x+=11)for(let z=-130;z<H+130;z+=11){const fuera=Math.max(-x,-z,x-W,z-H);if(fuera<18)continue;
    if(x<-16&&z>30&&z<H-30){if(x>-75)for(let k=0;k<14;k++)girasol.push({m:mat4(x+(k%7)*1.6,-.05,z+(k>6?5.5:0),azar()*.6-.3+Math.PI/2,1,.85+azar()*.35,1)});continue}
    const ox=x+azar()*1.5,oz=z+azar()*1.5;olivo.push({m:mat4(ox,-.05,oz,azar()*6,1,.85+azar()*.4,1)});if(fuera<LIM+6)poste(ox,oz,.55,'olivo')}
  rampa(-14,Z[1]-20,0);rampa(W+14,Z[3]+12,Math.PI);rampa(X[3],-14,Math.PI/2);rampa(X[4],H+14,-Math.PI/2);
  instancias(esc,fusiona([[new T.CylinderGeometry(.3,.5,1.6,6),'#6b5a45',0,.8,0,0,0,.12],[bola,'#7d8c56',.2,2.5,0,0,0,0,1.8,1.35,1.7],[bola,'#8b9a62',-.9,2.1,.6,0,0,0,1.1,.9,1.1],[bola,'#6f7e4b',.7,2.0,-.8,0,0,0,1.1,.9,1.1]]),matColor,olivo);
  instancias(esc,fusiona([[cil,'#58803a',0,.7,0,0,0,0,.05,1.4,.05],[new T.CylinderGeometry(.42,.42,.08,8),'#f5b914',0,1.45,0,Math.PI/2.3,0,0],[new T.CylinderGeometry(.2,.2,.12,7),'#5b3417',0,1.46,.02,Math.PI/2.3,0,0]]),matColor,girasol,{sombra:false});

  /* colinas y cortijos lejanos */
  for(let i=0;i<26;i++){const a=i/26*Math.PI*2,R=430+azar()*160,m=new T.Mesh(new T.SphereGeometry(1,20,10),new T.MeshLambertMaterial({color:de(['#b8ab5f','#98a05a','#c7b468','#8a9656'])}));m.position.set(W/2+Math.cos(a)*R,-14,H/2+Math.sin(a)*R);m.scale.set(110+azar()*70,26+azar()*34,90+azar()*60);esc.add(m)}

  /* entrada al pueblo */
  {const g=new T.Group(),[t,fuera]=[0,1].map(sale=>lienzo(512,160,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);q.strokeStyle='#111';q.lineWidth=8;q.strokeRect(10,10,w-20,h-20);q.fillStyle='#111';q.textAlign='center';q.textBaseline='middle';q.font='900 62px Overpass,sans-serif';q.fillText('FERNÁN NÚÑEZ',w/2,h/2+6);if(sale){q.strokeStyle='#cf1f2b';q.lineWidth=16;q.beginPath();q.moveTo(24,h-22);q.lineTo(w-24,22);q.stroke()}}));
   for(const [x,z,ry] of [[-10.5,Z[2]-9,0],[W+10.5,Z[4]+9,Math.PI]]){const s=new T.Group();for(const [tx,k] of [[t,1],[fuera,-1]]){const p=new T.Mesh(new T.PlaneGeometry(5,1.56),new T.MeshLambertMaterial({map:tx}));p.position.set(0,2.5,k*.02);p.rotation.y=k>0?0:Math.PI;s.add(p)}const q=new T.Mesh(fusiona([[cil,'#999',-2,1.2,-.08,0,0,0,.07,2.6,.07],[cil,'#999',2,1.2,-.08,0,0,0,.07,2.6,.07]]),matColor);s.add(q);s.position.set(x,0,z);s.rotation.y=ry;g.add(s)}esc.add(g)}

  /* volcado de instancias */
  const TI=[['BAR EL OLIVO','#7a2a22','#fff'],['PANADERÍA','#c98a2b','#fff'],['FARMACIA','#15803d','#fff'],['PELUQUERÍA','#7b3f78','#fff'],['ULTRAMARINOS','#1f4e79','#fff']];
  casas.forEach((l,i)=>{const f=new T.MeshLambertMaterial({map:i<9?casa(i):tienda(...TI[i-9])});instancias(esc,caja,[mCal,mCal,mBlanco,mBlanco,f,mCal],l)});
  instancias(esc,tejado(),[mTeja,mCal],tejas);instancias(esc,caja,mBlanco,azotea);
  instancias(esc,fusiona([[caja,'#f7f2e6',0,0,0],[caja,'#a5563a',0,.55,0,0,0,0,1.3,.12,1.3]]),matColor,chim);
  instancias(esc,fusiona([[new T.CylinderGeometry(.16,.24,2.6,6),'#77573a',0,1.3,0],[bola,'#4f8436',0,3.6,0,0,0,0,1.7,1.6,1.7],[bola,'#649a43',.8,3.1,.5,0,0,0,1.1,1,1.1],[bola,'#437330',-.7,3.2,-.6,0,0,0,1.1,1,1.1]]),matColor,arbol);
  const nar=[[new T.CylinderGeometry(.12,.17,2,6),'#77573a',0,1,0],[bola,'#3c7a34',0,2.7,0,0,0,0,1.35,1.2,1.35]];for(let i=0;i<14;i++){const a=i*2.4,y=-.7+i/10,r=Math.sqrt(Math.max(0,1-y*y));nar.push([bola,'#f28a1c',Math.cos(a)*r*1.3,2.7+y*1.15,Math.sin(a)*r*1.3,0,0,0,.16,.16,.16])}
  instancias(esc,fusiona(nar),matColor,naranjo);
  instancias(esc,fusiona([[new T.CylinderGeometry(.06,.1,4.6,6),'#23332b',0,2.3,0],[caja,'#23332b',0,4.55,.45,0,0,0,.07,.07,.95],[caja,'#fff1c2',0,4.25,.85,0,0,0,.32,.45,.32],[new T.ConeGeometry(.32,.25,4),'#23332b',0,4.6,.85,0,Math.PI/4,0]]),matColor,farola);
  instancias(esc,fusiona([[caja,'#7a4c2a',0,.5,0,0,0,0,1.8,.1,.5],[caja,'#7a4c2a',0,.9,-.25,0,0,0,1.8,.5,.08],[caja,'#23332b',-.7,.25,0,0,0,0,.1,.5,.5],[caja,'#23332b',.7,.25,0,0,0,0,.1,.5,.5]]),matColor,banco);
}
