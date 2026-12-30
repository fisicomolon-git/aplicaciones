import * as T from './three.module.min.js';
import {X,Z,MEDIA,COLS,FILAS,LIM,nodos,calles,otro,calleCerca,camino,muros,postesCerca,sueloEn,enCampo,lugares,construye,lienzo,fusiona,matColor} from './pueblo.js';
import {cocheAutoescuela,cocheTrafico,persona} from './coche.js';

const $=q=>document.querySelector(q),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),mezcla=(a,b,t)=>a+(b-a)*t,al=a=>a[Math.floor(Math.random()*a.length)];
const angulo=a=>Math.atan2(Math.sin(a),Math.cos(a));
const guarda=(k,v)=>{try{localStorage.setItem('campina.'+k,v)}catch{}},lee=k=>{try{return localStorage.getItem('campina.'+k)}catch{return null}};
await Promise.all(['700','900'].map(p=>document.fonts.load(p+' 30px Overpass','ÑA'))).catch(()=>{});

/* ================= escena ================= */
const ren=new T.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});
const movil=matchMedia('(pointer:coarse)').matches;
let calidad=Math.min(devicePixelRatio||1,movil?1.5:2);
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const esc=new T.Scene();esc.fog=new T.Fog('#dbe6e4',170,560);
const cam=new T.PerspectiveCamera(62,1,.3,1100);esc.add(cam);
{const g=new T.SphereGeometry(900,24,16),c=[],a=new T.Color('#2f8fdc'),b=new T.Color('#dcecf2'),p=g.attributes.position,q=new T.Color();for(let i=0;i<p.count;i++){q.copy(b).lerp(a,Math.pow(lim(p.getY(i)/600,0,1),.6));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));m.position.set(195,0,160);m.renderOrder=-1;esc.add(m)}
esc.add(new T.HemisphereLight('#e6f1ff','#dcc6a0',2.7));
const sol=new T.DirectionalLight('#ffefcf',2.9);sol.castShadow=true;sol.shadow.mapSize.setScalar(movil?1024:2048);
Object.assign(sol.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:10,far:230});sol.shadow.bias=-.0006;sol.shadow.normalBias=.06;esc.add(sol,sol.target);
construye(esc);
const talla=()=>{const w=innerWidth,h=innerHeight;ren.setPixelRatio(calidad);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?74:62;cam.updateProjectionMatrix()};addEventListener('resize',talla);talla();

/* ================= sonido ================= */
let ac=null,motor,filtro,volMotor,chirrido,volMusica,maestro;let conMusica=lee('musica')!=='no',conSonido=lee('sonido')!=='no';
function audio(){if(ac){ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  maestro=ac.createGain();maestro.gain.value=conSonido?.8:0;maestro.connect(ac.destination);
  motor=ac.createOscillator();motor.type='sawtooth';const m2=ac.createOscillator();m2.type='square';m2.frequency.value=30;filtro=ac.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=300;volMotor=ac.createGain();volMotor.gain.value=0;motor.connect(filtro);m2.connect(filtro);filtro.connect(volMotor);volMotor.connect(maestro);motor.start();m2.start();motor.m2=m2;
  const n=ac.createBufferSource();n.buffer=ruido(1);n.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1900;f.Q.value=5;chirrido=ac.createGain();chirrido.gain.value=0;n.connect(f);f.connect(chirrido);chirrido.connect(maestro);n.start();
  volMusica=ac.createGain();volMusica.gain.value=conMusica?.5:0;volMusica.connect(maestro);sigNota=ac.currentTime+.1}
function ruido(s){const b=ac.createBuffer(1,ac.sampleRate*s,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function nota(f,t,d,v,tipo='triangle',dest=maestro,hasta){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(hasta)o.frequency.exponentialRampToValueAtTime(hasta,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.02)}
let bRuido;function golpe(t,d,v,f,dest=maestro){if(!ac)return;bRuido??=ruido(.6);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=bRuido;q.type='bandpass';q.frequency.value=f;q.Q.value=.9;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q);q.connect(g);g.connect(dest);s.start(t);s.stop(t+d)}
const son={check(){[660,880,1320].forEach((f,i)=>nota(f,ac?.currentTime+i*.07,.25,.22))},sube(){[523,659,784].forEach((f,i)=>nota(f,ac?.currentTime+i*.08,.2,.2))},llega(){[523,659,784,1047,1319].forEach((f,i)=>nota(f,ac?.currentTime+i*.09,.4,.22))},
  choque(v){if(ac){golpe(ac.currentTime,.3,.5*v,380);nota(90,ac.currentTime,.2,.4*v,'sine',maestro,40)}},claxon(){if(ac){const t=ac.currentTime;nota(415,t,.35,.13,'square');nota(523,t,.35,.13,'square')}},tic(){nota(1100,ac?.currentTime,.06,.16,'square')},fin(){[392,370,349,330].forEach((f,i)=>nota(f,ac?.currentTime+i*.2,.35,.2))}};
// Música propia: cadencia andaluza con palmas
let sigNota=0,pasoM=0;const H=t=>440*2**((t-69)/12),ACO=[[45,57,60,64],[43,55,59,62],[41,53,57,60],[40,52,56,59]],MEL=[76,0,77,76,74,72,0,71,74,0,76,74,72,71,0,69,72,0,74,72,71,69,0,68,71,68,71,74,0,76,77,76];
function musica(){if(!ac||!conMusica||est!=='juego'){if(ac)sigNota=Math.max(sigNota,ac.currentTime+.1);return}
  while(sigNota<ac.currentTime+.18){const c=ACO[Math.floor(pasoM/8)%4],k=pasoM%8,t=sigNota;if(k%4===0)nota(H(c[0]-(k?-7:0)),t,.3,.34,'triangle',volMusica);if(k%2===1||k===6)for(let i=1;i<4;i++)nota(H(c[i]+12),t+i*.008,.13,.09,'sawtooth',volMusica);
    if([0,2,3,5,6].includes(k))golpe(t,.05,.26,1500,volMusica);if(Math.floor(pasoM/32)%4>0){const m=MEL[pasoM%32];if(m)nota(H(m),t,.22,.15,'triangle',volMusica)}
    sigNota+=.142;pasoM++}}

/* ================= entrada ================= */
const tec={},tac={};const MAPA={ArrowUp:'gas',KeyW:'gas',ArrowDown:'freno',KeyS:'freno',ArrowLeft:'izq',KeyA:'izq',ArrowRight:'der',KeyD:'der',Space:'mano'};
addEventListener('keydown',e=>{const k=MAPA[e.code];if(k&&est==='juego'){tec[k]=1;e.preventDefault()}if(e.repeat)return;
  if(est==='juego'){if(e.code==='KeyH')claxon();if(e.code==='KeyC')vista=(vista+1)%3;if(e.code==='KeyR')recoloca();if(e.code==='KeyP'||e.code==='Escape')pausa(true)}else if(est==='pausa'&&(e.code==='KeyP'||e.code==='Escape'))pausa(false)});
addEventListener('keyup',e=>{const k=MAPA[e.code];if(k)tec[k]=0});
addEventListener('blur',()=>{for(const k in tec)tec[k]=0;if(est==='juego')pausa(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&est==='juego')pausa(true)});
const ponTactil=()=>{document.body.classList.add('tactil');$('#tactil').hidden=false;$('#ayudaTeclas').hidden=true};if(movil)ponTactil();addEventListener('touchstart',()=>{document.body.classList.remove('mando');$('#ayudaMando').hidden=true;ponTactil()},{passive:true});
for(const [i,k] of [['#tIzq','izq'],['#tDer','der'],['#tGas','gas'],['#tFreno','freno'],['#tMano','mano']]){const b=$(i),f=v=>e=>{e.preventDefault();tac[k]=v;b.classList.toggle('on',!!v);if(v)try{b.setPointerCapture(e.pointerId)}catch{}};b.addEventListener('pointerdown',f(1));for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,f(0))}
addEventListener('contextmenu',e=>e.preventDefault());
let robot=null;                    // las pruebas pueden conducir solas
function mandos(){if(robot)return robot();
  return{gas:Math.max(tec.gas||0,tac.gas||0,pad.gas),freno:Math.max(tec.freno||0,tac.freno||0,pad.freno),giro:lim((tec.izq||tac.izq||0)-(tec.der||tac.der||0)+pad.giro,-1,1),mano:!!(tec.mano||tac.mano||pad.mano)}}

/* ================= mando de juego ================= */
// Botones de la API Gamepad: 0 A/✕, 1 B/○, 2 X/□, 3 Y/△, 4 LB, 5 RB, 6 LT, 7 RT, 8 Select, 9 Start, 12-15 cruceta
const pad={gas:0,freno:0,giro:0,mano:false};let padId=-1,padAntes=null,padNav=0,padEspera=0;
const soltar=()=>Object.assign(pad,{gas:0,freno:0,giro:0,mano:false});
const pulsado=p=>p.buttons.map(b=>b.pressed||b.value>.5);
function leeMando(){
  const ps=[...(navigator.getGamepads?.()||[])].filter(p=>p?.connected);
  // manda el último que se ha tocado
  const activo=ps.find(p=>p.index!==padId&&pulsado(p).some(Boolean));if(activo&&(padId<0||!ps.some(p=>p.index===padId&&pulsado(p).some(Boolean)))){padId=activo.index;padAntes=null}
  const p=ps.find(q=>q.index===padId);if(!p){if(padId>=0){padId=-1;padAntes=null;soltar();if(est==='juego')pausa(true)}return}
  const b=pulsado(p),nuevo=i=>!!b[i]&&!!padAntes&&!padAntes[i],v=i=>p.buttons[i]?.value||0,ax=p.axes[0]||0,ay=p.axes[1]||0;
  if(b.some(Boolean)||Math.abs(ax)>.5){if(!document.body.classList.contains('mando')){document.body.classList.add('mando');document.body.classList.remove('tactil');$('#tactil').hidden=$('#ayudaTeclas').hidden=true;$('#ayudaMando').hidden=false}}
  const a=Math.max(0,Math.abs(ax)-.14)/.86;
  pad.gas=Math.max(v(7),v(0));pad.freno=Math.max(v(6),v(1));pad.mano=!!(b[5]||b[2]);pad.giro=lim(-Math.sign(ax)*Math.min(1,a)**1.35+(b[14]?1:0)-(b[15]?1:0),-1,1);
  if(est==='juego'){if(nuevo(9))pausa(true);else{if(nuevo(3))vista=(vista+1)%3;if(nuevo(4))claxon();if(nuevo(8))recoloca()}}
  else if(performance.now()>padEspera){const caja=['menu','pausa','fin'].map(q=>$('#'+q)).find(q=>!q.hidden),bs=caja?[...caja.querySelectorAll('button')]:[];
    const dir=b[12]||b[14]||ay<-.55||ax<-.55?-1:b[13]||b[15]||ay>.55||ax>.55?1:0;
    if(dir&&dir!==padNav&&bs.length){const k=bs.indexOf(document.activeElement);bs[k<0?0:(k+dir+bs.length)%bs.length].focus()}padNav=dir;
    if(est==='pausa'&&(nuevo(9)||nuevo(1)))pausa(false);else if(nuevo(0)||nuevo(9)){const k=bs.indexOf(document.activeElement);bs[Math.max(0,k)]?.click()}}
  padAntes=b}
function vibra(ms,fuerte,suave){if(padId<0||!document.body.classList.contains('mando'))return;try{navigator.getGamepads()[padId]?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:fuerte,weakMagnitude:suave})?.catch?.(()=>{})}catch{}}
// el navegador solo deja sonar tras un clic, un toque o una tecla
for(const n of ['pointerdown','keydown'])addEventListener(n,()=>ac?.resume());

/* ================= coche del jugador ================= */
const C=cocheAutoescuela();esc.add(C.o);
const J={x:0,z:0,y:0,h:0,vx:0,vz:0,vy:0,giro:0,aire:0,suelo:0,derrape:0,golpeT:0,rodar:0,cab:0,lad:0};
let vista=0;
function colocaEn(x,z,h){Object.assign(J,{x,z,h,y:0,vx:0,vz:0,vy:0,giro:0,aire:0,suelo:0,derrape:0});camH=h;camPos.set(x-Math.sin(h)*8,4,z-Math.cos(h)*8)}
function recoloca(){const m=calleCerca(J.x,J.z),h=m.e.hor?(Math.sin(J.h)>0?Math.PI/2:-Math.PI/2):(Math.cos(J.h)>0?0:Math.PI);colocaEn(m.x-(Math.cos(h))*3,m.z+Math.sin(h)*3,h)}
const EJES=[1.25,-1.25],RAD=1.0;
function conduce(dt){
  const M=est==='juego'&&subiendo<=0?mandos():{gas:0,freno:1,giro:0,mano:true,quieto:1};
  const s=Math.sin(J.h),c=Math.cos(J.h);let vf=J.vx*s+J.vz*c,vl=J.vx*c-J.vz*s;const campo=enCampo(J.x,J.z),enAire=J.y>J.suelo+.12;
  const MAX=campo?21:33;
  if(!enAire){
    if(M.gas)vf+=M.gas*(vf<0?34:24*(1-Math.max(0,vf)/MAX)+(vf<9?7:0))*dt;
    if(M.freno){if(vf>.4)vf-=(M.quieto?40:36)*M.freno*dt;else if(!M.quieto)vf=Math.max(vf-14*M.freno*dt,-10);else vf=0}
    if(!M.gas&&!M.freno)vf-=Math.sign(vf)*Math.min(Math.abs(vf),(campo?9:5)*dt);
    if(M.mano&&!M.quieto)vf-=Math.sign(vf)*Math.min(Math.abs(vf),9*dt);
    if(vf>MAX)vf-=(vf-MAX)*3*dt;
    const vel=Math.abs(vf);J.giro=mezcla(J.giro,M.giro,1-Math.exp(-dt*(M.giro?8:12)));
    const tasa=J.giro*Math.min(vel/6,1)*(2.55-vel*.031)*(M.mano?1.5:1)*Math.sign(vf||1);J.h=angulo(J.h+tasa*dt);
    vl*=Math.exp(-dt*(M.mano?1.7:campo?4:Math.abs(vl)>5?3.6:7.5));
  }
  // el giro del morro no arrastra la velocidad: así aparece el derrape
  const S=enAire?s:s,Q=enAire?c:c;J.vx=S*vf+Q*vl;J.vz=Q*vf-S*vl;
  J.x+=J.vx*dt;J.z+=J.vz*dt;
  // rampas y saltos
  const g=sueloEn(J.x,J.z);if(g-J.y>.75){J.x-=J.vx*dt*1.5;J.z-=J.vz*dt*1.5;J.vx*=-.35;J.vz*=-.35;choca(6,'muro')}
  else{const antes=J.suelo;J.suelo=g;if(J.y>g+.02||(g<antes-.3)){J.vy-=24*dt;J.y+=J.vy*dt;if(J.y<=g){if(J.aire>.35&&est==='juego'){estilo(`¡Salto de ${J.aire.toFixed(1).replace('.',',')} s!`,Math.round(J.aire*100)*2);son.choque(.35)}J.y=g;J.vy=0;J.aire=0}else J.aire+=dt}
    else{J.vy=lim((g-J.y)/dt,0,8.5);J.y=g;J.aire=0}}
  // paredes
  for(const e of EJES)for(const m of muros){const px=J.x+Math.sin(J.h)*e,pz=J.z+Math.cos(J.h)*e,qx=lim(px,m.x0,m.x1),qz=lim(pz,m.z0,m.z1);let dx=px-qx,dz=pz-qz,d=Math.hypot(dx,dz);if(d>=RAD)continue;
    if(d<1e-4){const o=[[px-m.x0,-1,0],[m.x1-px,1,0],[pz-m.z0,0,-1],[m.z1-pz,0,1]].sort((a,b)=>a[0]-b[0])[0];dx=o[1];dz=o[2];d=-o[0]}else{dx/=d;dz/=d}
    rebota(dx,dz,RAD-d,e,'muro')}
  // árboles, farolas, bancos
  if(J.y<1.4)for(const e of EJES){const px=J.x+Math.sin(J.h)*e,pz=J.z+Math.cos(J.h)*e;postesCerca(px,pz,p=>{const dx=px-p.x,dz=pz-p.z,d=Math.hypot(dx,dz);if(d<RAD+p.r&&d>1e-4)rebota(dx/d,dz/d,RAD+p.r-d,e,p.tipo)})}
  // fin del campo
  const a=-LIM,bx=X[COLS]+LIM,bz=Z[FILAS]+LIM;if(J.x<a||J.x>bx){J.x=lim(J.x,a,bx);J.vx*=-.4}if(J.z<a||J.z>bz){J.z=lim(J.z,a,bz);J.vz*=-.4}
  J.golpeT-=dt;
  // derrapes
  const vlat=J.vx*Math.cos(J.h)-J.vz*Math.sin(J.h),vv=Math.hypot(J.vx,J.vz);J.patina=!enAire&&Math.abs(vlat)>4.2&&vv>8;
  if(J.patina){J.derrape+=dt;J.sinPat=0}else if(J.derrape){J.sinPat=(J.sinPat||0)+dt;if(J.sinPat>.25){if(J.derrape>.7&&est==='juego')estilo('¡Derrape de profesor!',Math.round(J.derrape*80));J.derrape=0}}
  J.v=vv;J.vf=J.vx*Math.sin(J.h)+J.vz*Math.cos(J.h);J.M=M;
}
function rebota(nx,nz,pen,eje,tipo){J.x+=nx*pen;J.z+=nz*pen;const vn=J.vx*nx+J.vz*nz;if(vn>=0)return;J.vx-=nx*vn*1.35;J.vz-=nz*vn*1.35;const f=-vn;
  // gira el morro para salir resbalando en vez de quedarse clavado
  const tx=-nz,tz=nx,sg=Math.sign(J.vx*tx+J.vz*tz)||1,ob=Math.atan2(tx*sg,tz*sg),dif=angulo(ob-J.h);if(eje>0&&Math.abs(dif)<1.3)J.h=angulo(J.h+dif*Math.min(.3,f*.02));if(f>5)choca(f,tipo)}
function choca(f,tipo){if(J.golpeT>0)return;J.golpeT=.9;son.choque(lim(f/16,.25,1));sacude=lim(f/22,.15,.8);if(est!=='juego')return;vibra(lim(f*16,120,380),lim(f/20,.2,1),.4);
  chispas(J.x+Math.sin(J.h)*1.9,J.z+Math.cos(J.h)*1.9);if(f>7&&lec){const grave=tipo==='coche'&&f>11;lec.faltas+=grave?2:1;total.faltas++;aviso(grave?'Falta grave':'Falta leve',tipo==='coche'?'Mantén la distancia de seguridad':al(['Eso era una pared','Los retrovisores están para algo','Anotado en la hoja de examen']),1.3,true);dice(al(lec.a.golpe))}}

/* ================= tráfico ================= */
const traf=[];
const PASO=MEDIA+3.2;
function punto(e,de,t,lado=3.1){const A=nodos[de],B=nodos[otro(e,de)],dx=(B.x-A.x)/e.l,dz=(B.z-A.z)/e.l;return{x:A.x+dx*t-dz*lado,z:A.z+dz*t+dx*lado,h:Math.atan2(dx,dz)}}
function nuevoTraf(i){const m=cocheTrafico(i);esc.add(m);const t={m,x:0,z:0,h:0,golpe:0,vx:0,vz:0,vg:0,v:0,vmax:8.5+(i%4)*1.1,parado:0,rozado:0};siembra(t);traf.push(t)}
function siembra(t){for(let k=0;k<30;k++){const e=al(calles);t.e=e;t.de=Math.random()<.5?e.a:e.b;t.t=PASO+Math.random()*(e.l-2*PASO);t.cur=null;const p=punto(e,t.de,t.t);if(Math.hypot(p.x-J.x,p.z-J.z)>50&&traf.every(o=>o===t||Math.hypot(o.x-p.x,o.z-p.z)>14)){Object.assign(t,p);t.v=t.vmax;return}}}
function elige(t){const n=otro(t.e,t.de),o=nodos[n].sal.filter(e=>e!==t.e);t.sig=al(o.length?o:nodos[n].sal);const a=punto(t.e,t.de,t.e.l-PASO),b=punto(t.sig,n,PASO),L=Math.hypot(a.x-b.x,a.z-b.z);t.cur={a,b,k:0,l:Math.max(L*1.08,2),n,c:{x:a.x+Math.sin(a.h)*L*.55,z:a.z+Math.cos(a.h)*L*.55}};if(Math.abs(angulo(a.h-b.h))<.1)t.cur.c={x:(a.x+b.x)/2,z:(a.z+b.z)/2}}
function mueveTrafico(dt){for(const t of traf){
  if(t.golpe>0){t.golpe-=dt;t.x+=t.vx*dt;t.z+=t.vz*dt;t.h+=t.vg*dt;const f=Math.exp(-dt*2.2);t.vx*=f;t.vz*=f;t.vg*=f;if(t.golpe<=0)t.vuelve=1;pinta(t);continue}
  // frena si hay algo delante
  let libre=1;const s=Math.sin(t.h),c=Math.cos(t.h),mira=(x,z,r)=>{const dx=x-t.x,dz=z-t.z,f=dx*s+dz*c,l=Math.abs(dx*c-dz*s);if(f>1&&f<r&&l<1.9)libre=Math.min(libre,lim((f-4.8)/7,0,1))};
  mira(J.x,J.z,11);if(t.parado<4)for(const o of traf)if(o!==t)mira(o.x,o.z,11);t.parado=libre<.1?t.parado+dt:t.parado>4?(t.parado+dt>6?0:t.parado+dt):0;
  t.v=mezcla(t.v,t.vmax*libre*(t.cur?.72:1),1-Math.exp(-dt*(libre<.5?8:2)));let p;
  if(t.cur){const q=t.cur;q.k+=t.v*dt/q.l;const k=Math.min(q.k,1),i=1-k;p={x:i*i*q.a.x+2*i*k*q.c.x+k*k*q.b.x,z:i*i*q.a.z+2*i*k*q.c.z+k*k*q.b.z};const dx=2*i*(q.c.x-q.a.x)+2*k*(q.b.x-q.c.x),dz=2*i*(q.c.z-q.a.z)+2*k*(q.b.z-q.c.z);p.h=Math.atan2(dx,dz);if(q.k>=1){t.e=t.sig;t.de=q.n;t.t=PASO;t.cur=null}}
  else{t.t+=t.v*dt;p=punto(t.e,t.de,t.t);if(t.t>=t.e.l-PASO)elige(t)}
  if(t.vuelve>0){t.vuelve-=dt*.8;const k=1-Math.max(0,t.vuelve);t.x=mezcla(t.x,p.x,k*.12+.01);t.z=mezcla(t.z,p.z,k*.12+.01);t.h+=angulo(p.h-t.h)*.08}else{t.x=p.x;t.z=p.z;t.h=p.h}pinta(t)}}
const pinta=t=>{t.m.position.set(t.x,0,t.z);t.m.rotation.y=t.h};
function trafJugador(dt){for(const t of traf){const D=Math.hypot(t.x-J.x,t.z-J.z);t.rozado-=dt;if(D>7||J.y>1.3)continue;let tocado=false;
  for(const a of EJES)for(const b of EJES){const px=J.x+Math.sin(J.h)*a,pz=J.z+Math.cos(J.h)*a,qx=t.x+Math.sin(t.h)*b,qz=t.z+Math.cos(t.h)*b,dx=px-qx,dz=pz-qz,d=Math.hypot(dx,dz)||.01;if(d<RAD*2){tocado=true;const n={x:dx/d,z:dz/d},rx=J.vx-(t.golpe>0?t.vx:Math.sin(t.h)*t.v),rz=J.vz-(t.golpe>0?t.vz:Math.cos(t.h)*t.v),vn=rx*n.x+rz*n.z;J.x+=n.x*(RAD*2-d);J.z+=n.z*(RAD*2-d);
    if(vn<-2){J.vx-=n.x*vn*.75;J.vz-=n.z*vn*.75;t.vx=Math.sin(t.h)*t.v*.4+n.x*vn*.85;t.vz=Math.cos(t.h)*t.v*.4+n.z*vn*.85;t.vg=(Math.random()-.5)*-vn*.35;t.golpe=1.5;t.v=0;choca(-vn,'coche')}}}
  if(tocado)t.rozado=2;else if(D<3.1&&J.v>15&&t.rozado<=0&&est==='juego'){t.rozado=2.5;estilo('¡Por los pelos!',50)}}}

/* ================= peatones ================= */
const ASP=[{ropa:'#d8402f',pant:'#34506e'},{ropa:'#f0b429',pant:'#4a4a4a',largo:true},{ropa:'#3f8f6b',pant:'#2b2b38',canas:true},{ropa:'#7b5ea7',pant:'#7b5ea7',falda:true,canas:true,largo:true},{ropa:'#e9e4d4',pant:'#7a5a3a',piel:'#b97b52'},{ropa:'#2f74b5',pant:'#caa97a',largo:true,pelo:'#7a4a22'}].map(a=>persona(a,false).o.children[0]);
const gente=[];for(let i=0;i<34;i++){const m=ASP[i%6].clone();esc.add(m);const p={m,e:al(calles),t:0,s:Math.random()<.5?-1:1,d:Math.random()<.5?-1:1,v:1+Math.random()*.6,ox:0,oz:0,y:0,vy:0,f:Math.random()*9};p.t=12+Math.random()*(p.e.l-24);gente.push(p)}
function mueveGente(dt){for(const p of gente){const A=nodos[p.e.a],o=p.s*(MEDIA+1.7);p.t+=p.d*p.v*dt;if(p.t<9||p.t>p.e.l-9){p.d*=-1;p.t=lim(p.t,9,p.e.l-9)}
  let x=p.e.hor?A.x+p.t:A.x+o,z=p.e.hor?A.z+o:A.z+p.t;const dx=x+p.ox-J.x,dz=z+p.oz-J.z,d=Math.hypot(dx,dz);
  // siempre se apartan a tiempo de un brinco
  if(d<5.2&&J.v>3){if(p.y<=0){p.vy=5.2;if(Math.random()<.3&&est==='juego')dice(al(['¡Perdone usted!','¡Uy, casi!','Ese señor me ha dicho de todo.']))}const q=dt*13/(d||1);p.ox+=dx*q;p.oz+=dz*q}else{const k=Math.exp(-dt*1.2);p.ox*=k;p.oz*=k}
  p.vy-=16*dt;p.y=Math.max(0,p.y+p.vy*dt);p.f+=dt*9;p.m.visible=d<120;p.m.position.set(x+p.ox,.12+p.y+Math.abs(Math.sin(p.f))*.05,z+p.oz);p.m.rotation.set(0,p.e.hor?p.d*Math.PI/2:(p.d>0?0:Math.PI),Math.sin(p.f)*.05)}}

/* ================= alumnos ================= */
const ALU=[
 {n:'Paqui',a:{ropa:'#7b5ea7',pant:'#7b5ea7',falda:true,largo:true,canas:true},hola:'Cuarenta años esperando para sacármelo. ¡Tira!',bien:['¡Mira cómo voy, niña!','Esto se lo cuento yo a mi hermana.'],golpe:['¡Ay, la Virgen!','Eso ha sido el vecino, que aparca fatal.'],adios:'La semana que viene te traigo rosquillos.'},
 {n:'Kevin',a:{ropa:'#1f1f24',pant:'#3b4c63',pelo:'#c99a3d'},hola:'Yo ya sé conducir, ¿eh? Lo he visto en vídeos.',bien:['Facilísimo.','¿Puedo poner mi música?'],golpe:['En el vídeo no salía esto.','El coche se ha ido solo.'],adios:'Pues ya estaría.'},
 {n:'Lucía',a:{ropa:'#f0b429',pant:'#34506e',largo:true},hola:'Tengo el examen mañana y no he dormido.',bien:['Vale, vale, vale. ¡Bien!','Respiro. Estoy respirando.'],golpe:['¡Estoy suspensa!','¿Eso cuenta?'],adios:'¿Podemos repetirlo otras seis veces?'},
 {n:'Antonio',a:{ropa:'#3f8f6b',pant:'#5a4630',canas:true},hola:'Llevo el tractor desde los doce años.',bien:['Con el tractor voy más despacio.','Buen firme tiene esto.'],golpe:['El tractor ni se entera de estas cosas.','Eso con un martillazo sale.'],adios:'Pásate por aceite cuando quieras.'},
 {n:'Noelia',a:{ropa:'#e0567a',pant:'#2b2b38',largo:true,pelo:'#8a3f1f'},hola:'¡Venga, que llego tarde a trabajar!',bien:['¡Así, así!','Hoy sí que llego.'],golpe:['Ahora sí que llego tarde.','¡Pero bueno!'],adios:'¡Gracias! ¡Me voy corriendo!'},
 {n:'Manuel',a:{ropa:'#e9e4d4',pant:'#7a5a3a',piel:'#b97b52'},hola:'¿El embrague cuál era?',bien:['¡Ah, que era ese!','Ya le voy cogiendo el punto.'],golpe:['Ese no era el freno.','He pisado los tres a la vez.'],adios:'Mañana me explicas la marcha atrás.'},
 {n:'Irene',a:{ropa:'#2f74b5',pant:'#e6e0d0',largo:true,pelo:'#1c1512'},hola:'He sacado cero fallos en el teórico.',bien:['Artículo cumplido.','Velocidad… digamos que adecuada.'],golpe:['Eso es una falta. Lo pone en el manual.','Tomo nota.'],adios:'Te mando un resumen de la clase.'},
 {n:'Rafa',a:{ropa:'#d8402f',pant:'#444a52'},hola:'Es mi séptimo examen. El siete da suerte.',bien:['¡A la séptima va la vencida!','Esto pinta bien.'],golpe:['Así fue el cuarto.','Me suena esa pared.'],adios:'¡Hoy invito yo a caracoles!'}];
ALU.forEach(a=>{a.m=persona(a.a);a.golpe??=[];});
const anilloG=new T.CylinderGeometry(4.6,4.6,1.7,40,1,true),degr=lienzo(4,64,(g)=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(255,255,255,.95)');g.fillStyle=q;g.fillRect(0,0,4,64)});
function anillo(col){const g=new T.Group(),m=new T.Mesh(anilloG,new T.MeshBasicMaterial({color:col,map:degr,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));m.position.y=.9;const d=new T.Mesh(new T.CircleGeometry(4.6,40),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.28,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.y=.17;g.add(m,d);esc.add(g);return g}
const TIPO=[{n:'corta',c:'#3ddc62',cps:2,base:300},{n:'media',c:'#ffc53d',cps:3,base:550},{n:'larga',c:'#ff5a3c',cps:5,base:950}];
const esperan=[];
function sitio(e,s,t=.5){const A=nodos[e.a],d=e.l*t;const X0=o=>e.hor?A.x+d:A.x+s*o,Z0=o=>e.hor?A.z+s*o:A.z+d;return{e,ax:X0(MEDIA+1.5),az:Z0(MEDIA+1.5),x:X0(3.4),z:Z0(3.4),h:e.hor?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2)}}
function dentro(e){const c=nodos[e.a];return e.hor?(c.z>1?-1:1):(c.x>1?-1:1)}   // acera del lado del pueblo
function ponAlumno(cerca){const libres=ALU.filter(a=>!esperan.some(w=>w.a===a)&&lec?.a!==a&&ultimo!==a);if(!libres.length)return;const a=al(libres);let e,k=0;
  do{e=al(calles);k++;const d=Math.hypot(e.x-J.x,e.z-J.z);if(k<200&&(e.l<44||(cerca?d<28||d>95:d<55)||esperan.some(w=>Math.hypot(w.s.x-e.x,w.s.z-e.z)<60)))continue;break}while(k<260);
  const t=TIPO[cerca?0:Math.floor(Math.random()*3)],s=sitio(e,dentro(e)),w={a,t,s,an:anillo(t.c)};w.an.position.set(s.x,0,s.z);a.m.o.position.set(s.ax,.12,s.az);a.m.o.rotation.y=s.h;a.m.o.visible=true;esc.add(a.m.o);esperan.push(w)}
function quita(w){esc.remove(w.an);w.a.m.o.visible=false;esperan.splice(esperan.indexOf(w),1)}

/* ================= clase: ruta, checkpoints y destino ================= */
let lec=null,ultimo=null,subiendo=0,tras=null,est='carga',modo='reloj',reloj=0,puntos=0,total={},sacude=0;
const texBan=lienzo(1024,128,(g,w,h)=>{g.fillStyle='#0b7a3b';g.fillRect(0,0,w,h);for(let i=0;i<16;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#fff':'#14201a';if(i<4)g.fillRect(i*32,j*32,32,32);else if(i>11)g.fillRect(w-(16-i)*32,j*32,32,32)}g.fillStyle='#fff';g.font='900 92px Overpass,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('CHECKPOINT',w/2,h/2+8)});
function arco(){const g=new T.Group(),b=new T.Mesh(fusiona([[new T.CylinderGeometry(.24,.3,6.2,10),'#fff',-MEDIA-.4,3.1,0],[new T.CylinderGeometry(.24,.3,6.2,10),'#fff',MEDIA+.4,3.1,0],...[.8,2.4,4].flatMap(y=>[-1,1].map(s=>[new T.CylinderGeometry(.31,.31,.75,10),'#0b7a3b',s*(MEDIA+.4),y,0]))]),matColor);b.castShadow=true;
  const m=new T.MeshBasicMaterial({map:texBan});for(const r of [0,Math.PI]){const p=new T.Mesh(new T.PlaneGeometry(MEDIA*2+.8,1.75),m);p.position.set(0,5.6,r?-.06:.06);p.rotation.y=r;g.add(p)}
  const c=new T.Mesh(new T.PlaneGeometry(MEDIA*2+.4,4.8),new T.MeshBasicMaterial({color:'#7dffa4',map:degr,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));c.position.y=2.4;g.add(b,c);g.luz=c;g.visible=false;esc.add(g);return g}
const arcos=[arco(),arco()];const meta=anillo('#38b6ff');meta.visible=false;
function preparaRuta(w){const e0=w.s.e,t=w.t;let mejor=null;
  for(let k=0;k<60;k++){const L=al(lugares),d=L.calle;if(d===e0)continue;
    for(const a of [e0.a,e0.b])for(const b of [d.a,d.b]){const r=camino(a,b,1.1,e0);if(!r||r.calles.includes(d))continue;const n=r.calles.length,dif=Math.abs(n-(t.cps*1.55+.5))+Math.random()*.4;if(n>=t.cps&&(!mejor||dif<mejor.dif))mejor={dif,r,L,b}}}
  const {r,L,b}=mejor,n=r.calles.length,cps=[];for(let i=0;i<t.cps;i++){const j=t.cps===1?0:Math.round(i*(n-1)/(t.cps-1));cps.push(r.calles[j])}
  const uni=[...new Set(cps)],s=sitio(L.calle,dentro(L.calle));
  // distancias reales para repartir el tiempo
  let ant={x:w.s.x,z:w.s.z},acum=0,j=0;const pts=[];r.calles.forEach(e=>{acum+=Math.abs(e.x-ant.x)+Math.abs(e.z-ant.z);ant=e;if(e===uni[j]){pts.push({e,x:e.x,z:e.z,d:acum});acum=0;j++}});acum+=Math.abs(s.x-ant.x)+Math.abs(s.z-ant.z);
  return{a:w.a,t,L,s,cps:pts,i:0,dFin:acum,ruta:r,faltas:0,estilo:0,largo:r.largo,t0:0}}
const ritmo=()=>Math.min(26,13+total.alumnos*1.0);   // cada alumno deja un poco menos de margen
function sube(w){subiendo=1.0;const p=w.a.m.o;tras=()=>{lec=preparaRuta(w);quita(w);C.alumno.visible=true;son.sube();dice(lec.a.hola,lec.a.n);const g=Math.round(lec.cps[0].d/ritmo()+2.5);suma(g);aviso(lec.L.n,`${lec.cps.length} checkpoints y destino`,2);ponGuia();pintaDestino()};tras.p=p;tras.x=p.position.x;tras.z=p.position.z}
function ponGuia(){arcos.forEach((a,k)=>{const c=lec?.cps[lec.i+k];a.visible=!!c;if(c){a.position.set(c.x,0,c.z);a.rotation.y=c.e.hor?Math.PI/2:0;a.luz.material.opacity=k?.14:.5}});meta.visible=!!lec&&lec.i>=lec.cps.length-1;if(lec)meta.position.set(lec.s.x,0,lec.s.z)}
function pasaCheck(){const c=lec.cps[lec.i];lec.i++;son.check();vibra(110,0,.45);puntos+=100;const sig=lec.cps[lec.i],d=sig?sig.d:lec.dFin,g=Math.round(d/ritmo()+1);suma(g);aviso(sig?`Checkpoint ${lec.i} de ${lec.cps.length}`:'¡Último checkpoint!',sig?'':`Para en: ${lec.L.n}`,1.2);if(Math.random()<.6)dice(al(lec.a.bien));ponGuia();pintaDestino();void c}
function entrega(){subiendo=.9;const L=lec,f=L.faltas,nota=f===0?'¡Clase perfecta!':f<3?'¡Buena clase!':'Hay que repasar…',base=L.t.base,bono=f===0?300:f<3?100:0,rap=modo==='reloj'?Math.round(Math.max(0,reloj))*2:0,g=base+bono+rap;puntos+=g;total.alumnos++;if(!f)total.perfectas++;son.llega();aviso(nota,`+${g} puntos, ${f===0?'sin faltas':f===1?'1 punto de falta':f+' puntos de falta'}`,2);dice(L.a.adios);suma(5);ultimo=L.a;
  lec=null;C.alumno.visible=false;ponGuia();const p=L.a.m.o;p.visible=true;p.position.set(L.s.ax,.12,L.s.az);p.rotation.y=L.s.h;tras=null;setTimeout(()=>{if(!esperan.some(w=>w.a===L.a)&&lec?.a!==L.a)p.visible=false},4500);while(esperan.length<6&&esperan.length<ALU.length-1)ponAlumno(esperan.every(w=>Math.hypot(w.s.x-J.x,w.s.z-J.z)>110));pintaDestino()}
function suma(s){if(modo!=='reloj')return;reloj+=s;const m=$('#mas');m.textContent=`+${s} s`;m.classList.remove('ver');void m.offsetWidth;m.classList.add('ver')}
function estilo(t,p){puntos+=p;total.estilo+=p;aviso(t,`+${p}`,.95)}

/* ================= textos en pantalla ================= */
function aviso(t,sub='',s=1.6,mal=false){const a=$('#aviso');a.textContent=t;if(sub){const q=document.createElement('small');q.textContent=sub;a.append(q)}a.style.setProperty('--t',s+'s');a.classList.toggle('mal',mal);a.classList.remove('ver');void a.offsetWidth;a.classList.add('ver')}
let bocT;function dice(t,n){if(!t)return;const quien=n||lec?.a.n||ultimo?.n;if(!quien)return;$('#bocadillo b').textContent=quien+':';$('#bocadillo span').textContent=t;$('#bocadillo').classList.add('ver');clearTimeout(bocT);bocT=setTimeout(()=>$('#bocadillo').classList.remove('ver'),3200)}
function objetivo(){if(lec){const c=lec.cps[lec.i];return c?{x:c.x,z:c.z}:{x:lec.s.x,z:lec.s.z}}let m=null,d=1e9;for(const w of esperan){const q=Math.hypot(w.s.x-J.x,w.s.z-J.z);if(q<d){d=q;m=w}}return m&&{x:m.s.x,z:m.s.z,w:m}}
let ultDest='';function pintaDestino(){const o=objetivo();if(!o)return;const d=Math.round(Math.hypot(o.x-J.x,o.z-J.z)/5)*5;let a,b;if(lec){a=lec.L.n;b=lec.i<lec.cps.length?`Checkpoint ${lec.i+1} de ${lec.cps.length}, a ${d} m`:`Para dentro del círculo, a ${d} m`}else{a=`Recoge a ${o.w.a.n}`;b=`Clase ${o.w.t.n}, a ${d} m`}if(a+b===ultDest)return;ultDest=a+b;$('#destino b').textContent=a;$('#destino small').textContent=b}

/* flecha guía, siempre delante de la cámara */
const fl=(()=>{const s=new T.Shape();s.moveTo(0,.75);s.lineTo(.55,.08);s.lineTo(.22,.08);s.lineTo(.22,-.6);s.lineTo(-.22,-.6);s.lineTo(-.22,.08);s.lineTo(-.55,.08);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});g.rotateX(Math.PI/2);
  const m=new T.Mesh(g,[new T.MeshPhongMaterial({color:'#17b352',emissive:'#0a6a30',fog:false}),new T.MeshPhongMaterial({color:'#fff',emissive:'#666',fog:false})]);m.renderOrder=20;m.material.forEach(q=>q.transparent=true);const o=new T.Group(),z=new T.Mesh(new T.PlaneGeometry(.01,.01),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,depthTest:false}));z.renderOrder=19;z.frustumCulled=false;z.onBeforeRender=r=>r.clearDepth();o.add(m,z);esc.add(o);return o})();

/* minimapa */
const mc=$('#mapa'),mg=mc.getContext('2d'),fondo=document.createElement('canvas');fondo.width=mc.width;fondo.height=mc.height;
const ME=Math.min(mc.width/(X[COLS]+44),mc.height/(Z[FILAS]+44)),mx=x=>(x+22)*ME,mz=z=>(z+22)*ME;
{const g=fondo.getContext('2d');g.fillStyle='#a9a869';g.fillRect(0,0,mc.width,mc.height);g.fillStyle='#e9e2cf';g.fillRect(mx(-6),mz(-6),(X[COLS]+12)*ME,(Z[FILAS]+12)*ME);g.fillStyle='#cdbb98';for(const m of muros)g.fillRect(mx(m.x0),mz(m.z0),(m.x1-m.x0)*ME,(m.z1-m.z0)*ME);g.strokeStyle='#5f5e60';g.lineWidth=10*ME*1.2;g.lineCap='round';for(const e of calles){g.beginPath();g.moveTo(mx(nodos[e.a].x),mz(nodos[e.a].z));g.lineTo(mx(nodos[e.b].x),mz(nodos[e.b].z));g.stroke()}}
function minimapa(){mg.drawImage(fondo,0,0);const p=(x,z,r,c)=>{mg.fillStyle=c;mg.strokeStyle='#14201a';mg.lineWidth=2.5;mg.beginPath();mg.arc(mx(x),mz(z),r,0,7);mg.fill();mg.stroke()};
  if(lec){mg.strokeStyle='#3ddc62';mg.lineWidth=5;mg.beginPath();let ini=0;const c=lec.cps[lec.i];if(c)ini=lec.ruta.calles.indexOf(c.e);else ini=lec.ruta.calles.length;mg.moveTo(mx(c?c.x:J.x),mz(c?c.z:J.z));for(let i=ini+1;i<lec.ruta.nodos.length;i++)mg.lineTo(mx(lec.ruta.nodos[i].x??nodos[lec.ruta.nodos[i]].x),mz(nodos[lec.ruta.nodos[i]].z));mg.lineTo(mx(lec.s.x),mz(lec.s.z));mg.stroke();
    lec.cps.forEach((c,i)=>{if(i>=lec.i)p(c.x,c.z,i===lec.i?10:6,i===lec.i?'#3ddc62':'#fff')});p(lec.s.x,lec.s.z,9,'#38b6ff')}
  else for(const w of esperan)p(w.s.x,w.s.z,9,w.t.c);
  mg.save();mg.translate(mx(J.x),mz(J.z));mg.rotate(Math.PI-J.h);mg.fillStyle='#fff';mg.strokeStyle='#0b7a3b';mg.lineWidth=4;mg.beginPath();mg.moveTo(0,-14);mg.lineTo(10,11);mg.lineTo(0,5);mg.lineTo(-10,11);mg.closePath();mg.fill();mg.stroke();mg.restore()}

/* humo y chispas */
const NP=90,pp=new Float32Array(NP*3).fill(-99),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));const pc=new Float32Array(NP*3).fill(1);pg.setAttribute('color',new T.BufferAttribute(pc,3));
const puf=lienzo(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
const nube=new T.Points(pg,new T.PointsMaterial({size:1.5,map:puf,vertexColors:true,transparent:true,depthWrite:false}));nube.frustumCulled=false;esc.add(nube);const pv=Array.from({length:NP},()=>({t:0,x:0,y:0,z:0}));let ip=0;
function humo(x,y,z,vx,vy,vz,t,c){const i=ip=(ip+1)%NP;pp.set([x,y,z],i*3);pc.set(c,i*3);pv[i]={t,x:vx,y:vy,z:vz}}
function chispas(x,z){for(let i=0;i<10;i++)humo(x,.7,z,(Math.random()-.5)*7,Math.random()*4,(Math.random()-.5)*7,.45,[1,.8,.35])}
function mueveHumo(dt){for(let i=0;i<NP;i++){const p=pv[i];if(p.t<=0)continue;p.t-=dt;if(p.t<=0){pp[i*3+1]=-99;continue}pp[i*3]+=p.x*dt;pp[i*3+1]+=p.y*dt;pp[i*3+2]+=p.z*dt}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true}

/* ================= paso del juego ================= */
let tHumo=0,tPint=0,segPrev=0;
const claxon=()=>{audio();son.claxon();for(const p of gente)if(Math.hypot(p.m.position.x-J.x,p.m.position.z-J.z)<14&&p.y<=0)p.vy=3.5};
function paso(dt){
  conduce(dt);mueveTrafico(dt);trafJugador(dt);mueveGente(dt);
  if(subiendo>0){subiendo-=dt;if(tras){const k=lim(1-subiendo,0,1),p=tras.p;p.position.x=mezcla(tras.x,J.x,k);p.position.z=mezcla(tras.z,J.z,k);p.position.y=.12+Math.sin(k*Math.PI)*.8}if(subiendo<=0&&tras){const f=tras;tras=null;f()}}
  else if(est==='juego'){
    if(lec){const c=lec.cps[lec.i];if(c){const dx=Math.abs(J.x-c.x),dz=Math.abs(J.z-c.z);if((c.e.hor?dx:dz)<2.6&&(c.e.hor?dz:dx)<MEDIA+1.6)pasaCheck()}else if(Math.hypot(J.x-lec.s.x,J.z-lec.s.z)<4.9&&J.v<4)entrega()}
    else for(const w of esperan)if(Math.hypot(J.x-w.s.x,J.z-w.s.z)<4.9&&J.v<4){sube(w);break}
    total.t+=dt;if(modo==='reloj'){reloj-=dt;const s=Math.ceil(reloj);if(s!==segPrev){segPrev=s;if(s<=5&&s>0)son.tic()}if(reloj<=0){reloj=0;fin()}}}
  tHumo-=dt;if((J.patina||(J.M?.gas&&J.v<7&&J.v>.5)||(enCampo(J.x,J.z)&&J.v>6))&&J.y<.3&&tHumo<=0){tHumo=.035;const s=Math.random()<.5?1:-1,cs=Math.cos(J.h),sn=Math.sin(J.h);humo(J.x-sn*1.4+cs*.8*s,.3,J.z-cs*1.4-sn*.8*s,(Math.random()-.5),1+Math.random(),(Math.random()-.5),.7,enCampo(J.x,J.z)?[.8,.68,.45]:[.95,.95,.95])}
  mueveHumo(dt);
}
const camPos=new T.Vector3(150,5,120),miraA=new T.Vector3();let camH=0,tMenu=0;
function pinceles(dt,ahora){
  C.o.position.set(J.x,J.y+(enCampo(J.x,J.z)&&J.v>3?Math.abs(Math.sin(ahora*.025))*.05:0),J.z);C.o.rotation.order='YXZ';C.o.rotation.y=J.h;
  const incl=J.y>0?(J.aire?lim(-J.vy*.03,-.25,.3):-Math.atan2(sueloEn(J.x+Math.sin(J.h)*1.2,J.z+Math.cos(J.h)*1.2)-sueloEn(J.x-Math.sin(J.h)*1.2,J.z-Math.cos(J.h)*1.2),2.4)):0;C.o.rotation.x=mezcla(C.o.rotation.x,lim(incl,-.5,.4),.2);
  const ac_=((J.vf||0)-(J.vfa||0))/Math.max(dt,.001);J.vfa=J.vf||0;J.cab=mezcla(J.cab,lim(-ac_*.0022,-.05,.07),.12);J.lad=mezcla(J.lad,lim(J.giro*(J.v||0)*.0042,-.1,.1),.12);C.caja.rotation.set(J.cab,0,J.lad);
  J.rodar+=(J.vf||0)*dt/.33;C.ruedas.forEach((r,i)=>{if(i<2)r.rotation.y=J.giro*.45;r.children[0].rotation.x=J.rodar});C.volante.rotation.z=-J.giro*1.6;C.freno.visible=!!(J.M?.freno&&J.vf>.5);
  for(const w of esperan){w.a.m.brazo.rotation.z=-.35+Math.sin(ahora*.011)*.45;w.an.children[0].scale.setScalar(1+Math.sin(ahora*.005)*.04)}meta.children[0].scale.setScalar(1+Math.sin(ahora*.005)*.04);
  // cámara
  if(est==='menu'){tMenu+=dt*.16;const r=innerWidth<innerHeight?9:7.6;const a=.6+Math.sin(tMenu)*.75;cam.position.set(J.x+Math.sin(J.h+a)*r,2.5,J.z+Math.cos(J.h+a)*r);const lado=innerWidth>innerHeight?(innerHeight<480?2.9:2.3):0;miraA.set(J.x-Math.cos(J.h+a)*lado,innerWidth>innerHeight?1.3:-.6,J.z+Math.sin(J.h+a)*lado);cam.lookAt(miraA)}
  else{const atras=J.vf<-2&&0;camH+=angulo(J.h+(atras?Math.PI:0)-camH)*(1-Math.exp(-dt*5.5));const D=[7.4,10.5,.1][vista],A=[3.1,5,1.5][vista],v=J.v||0;
    if(vista===2){camPos.set(J.x+Math.sin(J.h)*1.25,J.y+1.3,J.z+Math.cos(J.h)*1.25);cam.position.copy(camPos);cam.lookAt(J.x+Math.sin(J.h)*12,J.y+1,J.z+Math.cos(J.h)*12)}
    else{let k=1;const sx=Math.sin(camH),cx=Math.cos(camH),d=D+v*.05;for(let i=3;i<=10;i++){const x=J.x-sx*d*i/10,z=J.z-cx*d*i/10;if(muros.some(m=>x>m.x0-.5&&x<m.x1+.5&&z>m.z0-.5&&z<m.z1+.5)){k=Math.max(.3,(i-1)/10);break}}
      const p=new T.Vector3(J.x-sx*d*k,J.y*.7+A+(1-k)*2.4,J.z-cx*d*k);camPos.lerp(p,1-Math.exp(-dt*14));cam.position.copy(camPos);if(sacude>0){sacude-=dt*2.2;cam.position.x+=(Math.random()-.5)*Math.max(0,sacude)*.5;cam.position.y+=(Math.random()-.5)*Math.max(0,sacude)*.5}
      cam.lookAt(J.x+Math.sin(J.h)*3.6,J.y+1.45,J.z+Math.cos(J.h)*3.6)}}
  sol.position.set(J.x+62,88,J.z+52);sol.target.position.set(J.x,0,J.z);
  const o=est==='juego'?objetivo():null;fl.visible=!!o;if(o){cam.updateMatrixWorld();const alto=cam.aspect<1?2.9:2.72;const q=new T.Vector3(0,alto*(cam.fov/62)*(cam.aspect<1?.92:1),-5.6).applyMatrix4(cam.matrixWorld);fl.position.copy(q);const di=cam.getWorldDirection(new T.Vector3());fl.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),1.2)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI+Math.atan2(o.x-J.x,o.z-J.z)-Math.atan2(di.x,di.z)));fl.scale.setScalar((cam.aspect<1?.62:.8)*(1+Math.sin(ahora*.008)*.05))}
  if(ac){const v=J.v||0,act=est==='juego',m=(v%11)/11*.55+v/33*.6;volMotor.gain.setTargetAtTime(act?.07+(J.M?.gas?.05:0):0,ac.currentTime,.06);motor.frequency.setTargetAtTime(48+m*95,ac.currentTime,.05);motor.m2.frequency.setTargetAtTime(24+m*47,ac.currentTime,.05);filtro.frequency.setTargetAtTime(260+m*900,ac.currentTime,.05);chirrido.gain.setTargetAtTime(act&&J.patina?.13:0,ac.currentTime,.05)}
  if(est==='juego'&&(tPint-=dt)<=0){tPint=.07;minimapa();pintaDestino();$('#vel span').textContent=Math.round((J.v||0)*3.6);$('#puntos .val').textContent=puntos.toLocaleString('es-ES');if(modo==='reloj'){$('#seg').textContent=Math.ceil(reloj);$('#reloj').classList.toggle('prisa',reloj<8)}}
}

/* ================= pantallas ================= */
function ver(p){for(const s of ['menu','pausa','fin'])$('#'+s).hidden=s!==p;$('#hud').hidden=p==='menu'||p==='fin';padEspera=performance.now()+(p==='fin'?900:200)}
function limpia(){[...esperan].forEach(quita);lec=null;tras=null;subiendo=0;C.alumno.visible=false;ALU.forEach(a=>a.m.o.visible=false);ponGuia()}
function salida(){const A=calles.find(e=>e.hor&&e.a===2*(COLS+1)+2);colocaEn(A.x-6,A.z+3,Math.PI/2)}   // en la puerta de la autoescuela
function empieza(m){audio();modo=m;limpia();salida();puntos=0;reloj=45;segPrev=0;ultimo=null;total={alumnos:0,perfectas:0,faltas:0,estilo:0,t:0};ponAlumno(true);for(let i=0;i<5;i++)ponAlumno(false);$('#reloj').hidden=$('#mas').hidden=m!=='reloj';$('#btnPausa').style.top=m==='reloj'?'':'16px';est='juego';ver('');ultDest='';$('#bocadillo').classList.remove('ver');pintaDestino();aviso('¡En marcha!','Sigue la flecha hasta el primer alumno',2);document.activeElement?.blur()}
function menu(){limpia();salida();est='menu';ver('menu');const r=+lee('record')||0;$('#record').textContent=r?`Tu mejor jornada: ${r.toLocaleString('es-ES')} puntos`:''}
function pausa(si){if(si&&est!=='juego'||!si&&est!=='pausa')return;est=si?'pausa':'juego';ver(si?'pausa':'');for(const k in tac)tac[k]=0;if(si)$('#seguir').focus()}
function fin(){est='fin';son.fin();const r=+lee('record')||0,nuevo=modo==='reloj'&&puntos>r;if(nuevo)guarda('record',puntos);const n=total.alumnos,ok=n>=3;const q=$('.nota');q.textContent=ok?'APTO':'NO APTO';q.classList.toggle('mal',!ok);
  $('#finTexto').textContent=nuevo&&r?'¡Nuevo récord!':n===0?'Hoy no ha llegado nadie a su destino. Mañana será otro día.':n<3?'Con tres alumnos en su destino te dan el apto.':n<6?'Buen día de trabajo por el pueblo.':'En el pueblo no se habla de otra cosa.';
  const f=[['Puntos',puntos.toLocaleString('es-ES')],['Alumnos en su destino',n],['Clases sin faltas',total.perfectas],['Golpes con alumno a bordo',total.faltas],['Mejor jornada',Math.max(r,modo==='reloj'?puntos:0).toLocaleString('es-ES')]];const t=$('#finTabla');t.replaceChildren(...f.map(([a,b])=>{const tr=document.createElement('tr');for(const x of [a,b]){const d=document.createElement('td');d.textContent=x;tr.append(d)}return tr}));ver('fin');$('#otra').focus()}
$('#jugar').onclick=()=>empieza('reloj');$('#libre').onclick=()=>empieza('libre');$('#otra').onclick=()=>empieza(modo);$('#aMenu').onclick=menu;$('#seguir').onclick=()=>pausa(false);$('#btnPausa').onclick=()=>pausa(true);$('#salir').onclick=()=>{est='juego';fin()};
const rot=()=>{$('#bMusica').textContent='Música: '+(conMusica?'sí':'no');$('#bSonido').textContent='Sonido: '+(conSonido?'sí':'no')};rot();
$('#bMusica').onclick=()=>{conMusica=!conMusica;guarda('musica',conMusica?'si':'no');if(volMusica)volMusica.gain.value=conMusica?.5:0;rot()};$('#bSonido').onclick=()=>{conSonido=!conSonido;guarda('sonido',conSonido?'si':'no');if(maestro)maestro.gain.value=conSonido?.8:0;rot()};

/* ================= bucle ================= */
let prev=0,acu=0,lento=0,cuadros=0,parado=false;const P=1/60;
function cuadro(t){if(!parado)requestAnimationFrame(cuadro);const dt=Math.min((t-prev)/1000||P,.1);prev=t;leeMando();
  if(est==='juego'||est==='fin'||est==='menu'){acu+=dt;while(acu>=P){paso(P);acu-=P}}
  musica();pinceles(dt,t);ren.render(esc,cam);
  // si el equipo va justo, baja la resolución y después quita sombras
  if(est==='juego'&&document.visibilityState==='visible'){cuadros++;lento+=dt;if(cuadros===90){if(lento/90>.028){if(calidad>.8){calidad=Math.max(.75,calidad*.75);talla()}else if(sol.castShadow)sol.castShadow=false}cuadros=0;lento=0}}}
for(let i=0;i<20;i++)nuevoTraf(i);
menu();$('#carga').remove();requestAnimationFrame(cuadro);
export const pruebas={J,traf,esperan,nodos,calles,camino,calleCerca,objetivo,empieza,paso,leeMando,mandos,dibuja:(t=0,n=1)=>{while(n--)pinceles(P,t);ren.render(esc,cam)},para:()=>{parado=true},robot:f=>{robot=f},get lec(){return lec},get reloj(){return reloj},set reloj(v){reloj=v},get puntos(){return puntos},get total(){return total},get est(){return est},colocaEn,cam,ren,esc};
