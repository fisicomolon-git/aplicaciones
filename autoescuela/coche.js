// El coche de la autoescuela, el tráfico y la gente.
import * as T from './three.module.min.js';
import {fusiona,matColor,lienzo} from './pueblo.js';
const caja=new T.BoxGeometry(1,1,1),cil=new T.CylinderGeometry(1,1,1,14),bola=new T.SphereGeometry(1,12,9);
const forma=(p,agujeros=[])=>{const s=new T.Shape(p.map(q=>new T.Vector2(...q)));for(const a of agujeros)s.holes.push(new T.Path(a.map(q=>new T.Vector2(...q))));return s};
// Extruye un perfil lateral (x = hacia delante, y = arriba) a lo ancho del coche.
function perfil(s,ancho,bisel=.06){const g=new T.ExtrudeGeometry(s,{depth:ancho-2*bisel,bevelEnabled:bisel>0,bevelSize:bisel,bevelThickness:bisel,bevelSegments:3,curveSegments:14});g.translate(0,0,-(ancho-2*bisel)/2);g.rotateY(-Math.PI/2);return g}
function bajos(){const s=new T.Shape();s.moveTo(-1.98,.32);s.lineTo(-1.7,.27);s.absarc(-1.28,.33,.42,Math.PI,0,true);s.lineTo(.86,.27);s.absarc(1.28,.33,.42,Math.PI,0,true);s.lineTo(1.9,.27);s.lineTo(2.03,.4);s.quadraticCurveTo(2.06,.68,1.86,.78);s.quadraticCurveTo(1.45,.92,.98,.98);s.lineTo(-1.9,1.0);s.quadraticCurveTo(-2.06,.9,-2.04,.6);s.closePath();return s}
const CAB=[[-1.92,.95],[-1.62,1.4],[-1.42,1.5],[.05,1.52],[.3,1.46],[1.05,.95]];
const GLASEADO=perfil(forma(CAB),1.46,.05);
const MARCO=()=>perfil(forma([[-1.98,.93],[-1.66,1.42],[-1.45,1.54],[.08,1.56],[.34,1.49],[1.12,.93]],[[[-1.62,1.0],[-1.42,1.38],[-1.3,1.45],[-.5,1.46],[-.5,1.0]],[[-.38,1.0],[-.38,1.46],[.02,1.46],[.24,1.4],[.84,1.0]]]),.05,0);
const TECHO=perfil(forma([[-1.66,1.42],[-1.45,1.52],[.08,1.54],[.34,1.47],[.1,1.6],[-1.5,1.59]]),1.52,.03);

const V='#0a7a38';
const texto=(g,t,x,y,s,c,ancho,al='center')=>{g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';do{g.font=`900 ${s}px Overpass,sans-serif`;s-=2}while(g.measureText(t).width>ancho&&s>8);g.fillText(t,x,y+s*.07)};
const laL=(g,x,y,w,h)=>{g.fillStyle='#fff';g.fillRect(x,y,w,h);const b=w*.06;g.fillStyle=V;g.fillRect(x+b,y+b,w-2*b,h-2*b);g.fillStyle='#fff';g.fillRect(x+w*.3,y+h*.16,w*.16,h*.68);g.fillRect(x+w*.3,y+h*.68,w*.44,h*.16)};
function pegatina(w,h,tw,th,dibuja){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:lienzo(tw,th,dibuja),transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));return m}

export function cocheAutoescuela(){
  const o=new T.Group(),caja0=new T.Group();o.add(caja0);
  const blanco=new T.MeshPhongMaterial({color:'#fbfbf8',shininess:70,specular:'#555'}),cristal=new T.MeshPhongMaterial({color:'#25333a',transparent:true,opacity:.62,shininess:120,specular:'#aaa',depthWrite:false});
  const pon=(g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;caja0.add(q);return q};
  pon(perfil(bajos(),1.78),blanco);pon(GLASEADO,cristal).castShadow=false;pon(TECHO,blanco);
  for(const s of [-1,1])pon(MARCO(),blanco,s*.735);
  // detalles: faros, pilotos, rejilla, manillas, parachoques, asientos
  pon(fusiona([[caja,'#1c1f1e',0,.36,2.03,0,0,0,1.2,.16,.08],[caja,'#2a2d2c',0,.62,2.05,0,0,0,.72,.1,.06],
    [bola,'#aeb8bb',-.62,.69,1.93,0,-.25,0,.22,.12,.1],[bola,'#aeb8bb',.62,.69,1.93,0,.25,0,.22,.12,.1],[bola,'#fffbe6',-.62,.69,1.965,0,-.25,0,.17,.085,.1],[bola,'#fffbe6',.62,.69,1.965,0,.25,0,.17,.085,.1],
    [caja,'#c4141f',-.74,.8,-2.03,0,0,0,.24,.26,.09],[caja,'#c4141f',.74,.8,-2.03,0,0,0,.24,.26,.09],[caja,'#e88a1a',-.74,.63,-2.04,0,0,0,.22,.07,.08],[caja,'#e88a1a',.74,.63,-2.04,0,0,0,.22,.07,.08],
    [caja,'#1c1f1e',0,.33,-2.03,0,0,0,1.4,.12,.08],[caja,'#2a2d2c',0,.3,0,0,0,0,1.5,.2,3.4],
    [caja,'#cfd2cf',.9,.86,-.3,0,0,0,.03,.04,.2],[caja,'#cfd2cf',-.9,.86,-.3,0,0,0,.03,.04,.2],
    [caja,'#3b4447',-.36,1.05,-.45,-.15,0,0,.46,.6,.14],[caja,'#3b4447',.36,1.05,-.45,-.15,0,0,.46,.6,.14],[caja,'#3b4447',0,1.0,-1.3,-.2,0,0,1.3,.45,.14],[caja,'#1c1f1e',0,.98,.75,0,0,0,1.35,.1,.35]]),matColor);
  // rótulos verdes
  const lado=(g,w,h)=>{texto(g,'LA CAMPIÑA',w/2,h*.36,150,V,w-20);g.fillStyle=V;g.fillRect(20,h*.62,w-40,h*.3);texto(g,'AUTOESCUELA',w/2,h*.77,64,'#fff',w-90)};
  for(const s of [-1,1]){const p=pegatina(1.62,.5,768,237,lado);p.position.set(s*.899,.66,-.02);p.rotation.y=s*Math.PI/2;caja0.add(p)}
  const atras=pegatina(1.16,.27,768,180,(g,w,h)=>texto(g,'LA CAMPIÑA',w/2,h*.56,126,V,w-10));atras.position.set(0,.84,-2.115);atras.rotation.y=Math.PI;caja0.add(atras);
  const capo=pegatina(1.1,.42,512,196,(g,w,h)=>{texto(g,'LA CAMPIÑA',w/2,h*.35,90,V,w-20);texto(g,'AUTOESCUELA',w/2,h*.75,46,V,w-90)});capo.position.set(0,.975,1.42);capo.rotation.set(-Math.PI/2+.24,0,0);caja0.add(capo);
  const mat=(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1457a8';g.fillRect(0,0,w*.1,h);g.strokeStyle='#222';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4);texto(g,'1914 LCP',w*.55,h/2,70,'#111',w*.82)};
  for(const s of [-1,1]){const p=pegatina(.56,.13,320,74,mat);p.position.set(0,s>0?.47:.55,s>0?2.13:-2.13);p.rotation.y=s>0?0:Math.PI;caja0.add(p)}
  const ele=pegatina(.27,.33,128,156,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);laL(g,0,0,w,h*.8);texto(g,'LA CAMPIÑA',w/2,h*.9,22,'#111',w-8)});ele.position.set(-.48,1.19,-1.86);ele.rotation.order='YXZ';ele.rotation.y=Math.PI;ele.rotation.x=-.57;caja0.add(ele);
  // peineta del techo
  const pe=new T.Shape();pe.moveTo(-.68,0);pe.lineTo(.68,0);pe.lineTo(.68,.24);pe.quadraticCurveTo(.5,.5,0,.54);pe.quadraticCurveTo(-.5,.5,-.68,.24);pe.closePath();
  const pg=new T.ExtrudeGeometry(pe,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});pg.translate(0,0,-.05);pon(pg,new T.MeshPhongMaterial({color:'#ffffff',emissive:'#3a3a36'}),0,1.68,-.42);
  pon(fusiona([[caja,'#23332b',-.5,0,0,0,0,0,.1,.12,.3],[caja,'#23332b',.5,0,0,0,0,0,.1,.12,.3],[caja,'#23332b',0,-.03,0,0,0,0,1.5,.05,.12]]),matColor,0,1.65,-.42);
  for(const s of [-1,1]){const p=pegatina(1.32,.5,1024,388,(g,w,h)=>{laL(g,w*.42,2,w*.16,h*.36);texto(g,'LA CAMPIÑA',w/2,h*.55,190,V,w-70);texto(g,'AUTOESCUELA',w/2,h*.86,84,V,w-240)});p.position.set(0,1.94,-.42+s*.085);p.rotation.y=s>0?0:Math.PI;caja0.add(p)}
  // dobles espejos a cada lado
  const esp=[];for(const s of [-1,1]){esp.push([caja,'#fbfbf8',s*1.04,1.0,.72,0,0,0,.25,.18,.11],[caja,'#9fc6d6',s*1.04,1.0,.66,0,0,0,.21,.14,.02],[caja,'#1c1f1e',s*.88,.99,.76,0,0,0,.22,.06,.07],
    [caja,'#1c1f1e',s*1.04,1.12,.74,0,0,0,.04,.1,.04],[caja,'#fbfbf8',s*1.05,1.24,.74,0,s*.14,0,.21,.15,.1],[caja,'#9fc6d6',s*1.05,1.24,.68,0,s*.14,0,.17,.11,.02])}
  pon(fusiona(esp),matColor);
  // profesor a la derecha (x negativo) y alumno al volante
  const cabeza=(pelo,cam)=>fusiona([[bola,'#e9b48c',0,1.27,0,0,0,0,.13,.16,.14],[bola,pelo,0,1.32,-.03,0,0,0,.145,.145,.145],[bola,cam,0,1.0,-.04,0,0,0,.23,.2,.15]]);
  pon(cabeza('#4a3626','#0a7a38'),matColor,-.36,0,-.2);
  const al=pon(cabeza('#20160f','#d8402f'),matColor,.36,0,-.2);al.visible=false;
  const vol=pon(new T.TorusGeometry(.17,.025,6,16),new T.MeshLambertMaterial({color:'#111'}),.36,1.02,.28);vol.rotation.x=-.4;
  // ruedas
  const rg=fusiona([[cil,'#191b1b',0,0,0,0,0,Math.PI/2,.33,.22,.33],[cil,'#c8ccca',0,0,0,0,0,Math.PI/2,.21,.23,.21],[caja,'#6d7371',0,0,0,0,0,0,.235,.36,.06],[caja,'#6d7371',0,0,0,0,0,0,.235,.06,.36]]);
  const ruedas=[];for(const [x,z] of [[.8,1.28],[-.8,1.28],[.8,-1.28],[-.8,-1.28]]){const g=new T.Group(),m=new T.Mesh(rg,matColor);m.castShadow=true;g.add(m);g.position.set(x,.33,z);o.add(g);ruedas.push(g)}
  const freno=new T.Mesh(fusiona([[caja,'#ff3b30',-.74,.8,-2.045,0,0,0,.25,.27,.1],[caja,'#ff3b30',.74,.8,-2.045,0,0,0,.25,.27,.1]]),new T.MeshBasicMaterial({vertexColors:true}));freno.visible=false;caja0.add(freno);
  return{o,caja:caja0,ruedas,alumno:al,freno,volante:vol};
}
const COL=['#c23a32','#2d6aa8','#e0b13c','#8a9096','#3e7d54','#26333b','#d97f3e'];
const cg=new Map();
export function cocheTrafico(i){const k=i%COL.length,fur=i%6===5,cl=k+(fur?'f':'');if(!cg.has(cl)){const c=COL[k],p=[[perfil(bajos(),1.76),c]];
    if(fur)p.push([caja,'#f1efe6',0,1.35,-.55,0,0,0,1.72,1.3,2.8],[GLASEADO,'#22303a',0,0,.12]);else p.push([GLASEADO,'#22303a'],[TECHO,c]);
    p.push([caja,'#fff6d2',-.66,.68,1.98,.3,0,0,.34,.16,.12],[caja,'#fff6d2',.66,.68,1.98,.3,0,0,.34,.16,.12],[caja,'#c4141f',-.74,.8,-2.03,0,0,0,.24,.24,.09],[caja,'#c4141f',.74,.8,-2.03,0,0,0,.24,.24,.09],[caja,'#fff',0,.5,-2.08,0,0,0,.5,.12,.05],[caja,'#1c1f1e',0,.4,2.03,0,0,0,1.2,.16,.08]);
    for(const [x,z] of [[.8,1.28],[-.8,1.28],[.8,-1.28],[-.8,-1.28]])p.push([cil,'#191b1b',x,.33,z,0,0,Math.PI/2,.33,.22,.33],[cil,'#c8ccca',x,.33,z,0,0,Math.PI/2,.19,.23,.19]);cg.set(cl,fusiona(p))}
  const m=new T.Mesh(cg.get(cl),matColor);m.castShadow=true;return m}

export function persona({piel='#e2ab82',pelo='#3a2618',ropa='#d8402f',pant='#34506e',largo=false,falda=false,canas=false},conBrazo=true){
  const o=new T.Group(),p=[[cil,pant,-.11,.4,0,0,0,0,.09,.8,.1],[cil,pant,.11,.4,0,0,0,0,.09,.8,.1],[caja,'#2b2320',-.11,.05,.05,0,0,0,.15,.1,.3],[caja,'#2b2320',.11,.05,.05,0,0,0,.15,.1,.3],
    [new T.CylinderGeometry(.2,.24,.64,10),ropa,0,1.1,0],[bola,ropa,0,1.4,0,0,0,0,.215,.12,.17],[cil,piel,0,1.5,0,0,0,0,.07,.12,.07],[bola,piel,0,1.7,0,0,0,0,.17,.2,.18],[bola,canas?'#d6d2cb':pelo,0,1.77,-.04,0,0,0,.19,.17,.19],
    [cil,ropa,-.29,1.14,0,0,0,-.16,.06,.54,.06],[bola,piel,-.34,.85,0,0,0,0,.07,.07,.07],[bola,'#1b1512',-.065,1.71,.165,0,0,0,.022,.028,.02],[bola,'#1b1512',.065,1.71,.165,0,0,0,.022,.028,.02]];
  if(largo)p.push([bola,canas?'#d6d2cb':pelo,0,1.6,-.12,0,0,0,.17,.27,.1]);if(falda)p.push([new T.CylinderGeometry(.2,.36,.5,10),pant,0,.72,0]);
  if(!conBrazo)p.push([cil,ropa,.29,1.14,0,0,0,.16,.06,.54,.06],[bola,piel,.34,.85,0,0,0,0,.07,.07,.07]);
  const m=new T.Mesh(fusiona(p),matColor);m.castShadow=true;o.add(m);let brazo=null;
  if(conBrazo){brazo=new T.Mesh(fusiona([[cil,ropa,0,.27,0,0,0,0,.06,.54,.06],[bola,piel,0,.58,0,0,0,0,.075,.075,.075]]),matColor);brazo.position.set(.24,1.38,0);o.add(brazo)}
  return{o,brazo}}
