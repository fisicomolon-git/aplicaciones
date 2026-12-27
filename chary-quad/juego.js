import * as T from "three";
import { NIVELES, LADO, CELDA, MITAD, creaMundo, altura, normal, creaQuad as creaFisica, coloca, avanza, rumbo, azar, creaAnimales, mueveAnimales, ESPECIES } from "./fisica.js";
import { creaQuad, creaFlecha, creaArco, cosasDe, animalDe } from "./modelos.js";

const $ = id => document.getElementById(id), CLAVE = "charyquad", CALMA = matchMedia("(prefers-reduced-motion:reduce)").matches;
let G = { nivel: 0, modo: "ruta", mudo: false, nombre: "", tablas: {} };
try { G = { ...G, ...JSON.parse(localStorage.getItem(CLAVE) || "{}") }; } catch {}
if (!NIVELES[G.nivel]) G.nivel = 0; if (G.modo !== "fin") G.modo = "ruta";
const graba = () => { try { localStorage.setItem(CLAVE, JSON.stringify(G)); } catch {} };
const num = n => Math.round(n).toLocaleString("es-ES", { useGrouping: "always" }), reloj = s => { s = Math.ceil(Math.max(0, s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("tactil");
addEventListener("touchstart", () => document.body.classList.add("tactil"), { once: true, passive: true });

// ---------- escena ----------
let ren;
try { ren = new T.WebGLRenderer({ canvas: $("lienzo"), antialias: devicePixelRatio < 2, powerPreference: "high-performance" }); }
catch (e) { $("intro").innerHTML = "<p>Este navegador no puede mostrar gráficos 3D. Prueba con otro o actualízalo.</p>"; throw e; }
let ppp = Math.min(devicePixelRatio || 1, 1.75);
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
const esc = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .1, 1100), sol = new T.DirectionalLight(0xffffff, 2.6), cielo = new T.HemisphereLight(0xffffff, 0x888888, 2.1);
sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .05;
esc.add(sol, sol.target, cielo);
const AIRE = {
  lomas: { alto: "#2F6DB5", bajo: "#D5E3E6", nubes: "#FFFFFF", sol: "#FFF0CC", dir: [.55, .62, .4], suelo: ["#66702F", "#C99A22", "#8E8748"], camino: "#A8834F", hierba: "#A79A3C", polvo: "#B79C6C", rebote: "#8A7B3C" },
  desierto: { alto: "#3E5E9E", bajo: "#FFCB94", nubes: "#FFE3C4", sol: "#FFDCA8", dir: [-.7, .42, .45], suelo: ["#DE9A58", "#C4602F", "#B4532C"], camino: "#F2C98C", hierba: "#A98B45", polvo: "#EDB97E", rebote: "#A8623A" },
  nieve: { alto: "#4A8ED0", bajo: "#E4EFF7", nubes: "#FFFFFF", sol: "#FFF6E6", dir: [.5, .55, -.5], suelo: ["#EDF4FA", "#FFFFFF", "#8696A8"], camino: "#BACBDA", hierba: "#A9B79A", polvo: "#FFFFFF", rebote: "#A9BED6" },
};
const cupula = new T.Mesh(new T.SphereGeometry(900, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, n: { value: new T.Color() }, s: { value: new T.Vector3() }, t: { value: 0 } },
  vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `uniform vec3 a,b,n,s;uniform float t;varying vec3 d;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(b,a,pow(smoothstep(0.,.62,y),.7));
  vec2 p=v.xz/(y+.16)*1.5+t*.006;float q=r(p)*.5+r(p*2.1+3.)*.27+r(p*4.3)*.15+r(p*8.7)*.08;c=mix(c,n,smoothstep(.5,.78,q)*smoothstep(.02,.2,y)*.9);
  c+=vec3(1.,.85,.6)*pow(max(dot(v,s),0.),220.)*.8;gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` }));
cupula.frustumCulled = false; esc.add(cupula);

const quad = creaQuad(), flecha = creaFlecha(), arco = creaArco(); esc.add(quad.grupo, flecha, arco.g);
quad.grupo.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
function texGrano() {
  const n = 256, cv = document.createElement("canvas"); cv.width = cv.height = n; const x = cv.getContext("2d"), r = azar(5); x.fillStyle = "#d8d8d8"; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 5200; i++) { const g = 150 + r() * 105 | 0, a = r() * 7, l = 2 + r() * 7, X = r() * n, Y = r() * n; x.strokeStyle = `rgba(${g},${g},${g},.5)`; x.lineWidth = .8 + r() * 1.4; for (const dx of [0, -n, n]) { x.beginPath(); x.moveTo(X + dx, Y); x.lineTo(X + dx + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); } }
  const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const matSuelo = new T.MeshLambertMaterial({ vertexColors: true, map: texGrano() });
let mundo, paisaje, aire;
function montaMundo(i) {
  const nv = NIVELES[i]; if (mundo?.nivel === nv) return;
  if (paisaje) { esc.remove(paisaje); paisaje.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) { o.material.dispose(); o.dispose(); } }); }
  mundo = creaMundo(nv); aire = AIRE[nv.id]; paisaje = new T.Group(); esc.add(paisaje);
  const bajo = new T.Color(aire.bajo); esc.fog = new T.Fog(bajo, 90, 620); esc.background = null;
  const u = cupula.material.uniforms; u.a.value.set(aire.alto); u.b.value.set(aire.bajo); u.n.value.set(aire.nubes); u.s.value.set(...aire.dir).normalize();
  sol.color.set(aire.sol); cielo.color.set(aire.bajo); cielo.groundColor.set(aire.rebote);
  const N = LADO * LADO, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), col = new Float32Array(N * 3), r = azar(3);
  const [c0, c1, c2] = aire.suelo.map(c => new T.Color(c)), cc = new T.Color(aire.camino), c = new T.Color(), paso = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let k = 0; k < N; k++) {
    const x = k % LADO * CELDA - MITAD, z = Math.floor(k / LADO) * CELDA - MITAD, h = mundo.alturas[k], n = normal(mundo, x, z, 2.4);
    pos.set([x, h, z], k * 3); nor.set(n, k * 3); uv.set([x / 5, z / 5], k * 2);
    c.copy(c0).lerp(c1, paso(-nv.alto * .12, nv.alto * .42, h + r() * 2)).lerp(c2, paso(.86, .7, n[1]) * .8).lerp(cc, (1 - paso(2.6, 6.5, mundo.lejos[k] + r() * 1.4)) * .85).multiplyScalar(1.02 + r() * .1); c.toArray(col, k * 3);
  }
  const at = [["position", pos, 3], ["normal", nor, 3], ["uv", uv, 2], ["color", col, 3]].map(([q, a, n]) => [q, new T.BufferAttribute(a, n)]), TR = 48;
  for (let a = 0; a < LADO - 1; a += TR) for (let b = 0; b < LADO - 1; b += TR) {
    const ix = []; for (let j = b; j < b + TR; j++) for (let i = a; i < a + TR; i++) { const k = j * LADO + i; ix.push(k, k + LADO, k + 1, k + 1, k + LADO, k + LADO + 1); }
    const g = new T.BufferGeometry(); for (const [q, t] of at) g.setAttribute(q, t); g.setIndex(ix);
    const m = (b + TR / 2) * LADO + a + TR / 2; let lo = 1e9, hi = -1e9; for (const k of ix) { const h = mundo.alturas[k]; lo = Math.min(lo, h); hi = Math.max(hi, h); }
    g.boundingSphere = new T.Sphere(new T.Vector3(pos[m * 3], (lo + hi) / 2, pos[m * 3 + 2]), Math.hypot(TR * CELDA * .71, (hi - lo) / 2)); const o = new T.Mesh(g, matSuelo); o.receiveShadow = true; paisaje.add(o);
  }
  cosasDe(nv.id).forEach((geo, tipo) => {
    const l = mundo.cosas.filter(c => c.tipo === tipo), im = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ vertexColors: true }), l.length), o = new T.Object3D();
    l.forEach((c, i) => { o.position.set(c.x, altura(mundo, c.x, c.z) - .1, c.z); o.rotation.y = c.giro; o.scale.setScalar(c.t); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; im.frustumCulled = false; paisaje.add(im);
  });
  creaAnimales(mundo); montaAnimales(nv.id); montaHierba();
}
// rebaños: tres mallas repetidas (cuerpos, cabezas y patas)
let fauna; const TONOS = { lomas: ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFF3DC", "#8A7568"], desierto: ["#FFFFFF", "#FFE9CC", "#C99F7C", "#FFFFFF"], nieve: ["#FFFFFF", "#E6D2BE", "#FFFFFF"] };
const mA = new T.Matrix4(), mB = new T.Matrix4(), mC = new T.Matrix4(), qA = new T.Quaternion(), pA = new T.Vector3(), sA = new T.Vector3(), eA = new T.Euler();
function montaAnimales(id) {
  const f = animalDe(id), n = mundo.animales.length, hace = (g, n) => { const o = new T.InstancedMesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), n); o.castShadow = true; o.frustumCulled = false; paisaje.add(o); return o; }, c = new T.Color(), l = TONOS[id];
  fauna = { ...f, cu: hace(f.cuerpo, n), ca: hace(f.cabeza, n), pa: hace(f.pata, n * 4) };
  fauna.tonos = l.map(t => new T.Color(t)); c.set("#fff"); fauna.cu.setColorAt(0, c); fauna.ca.setColorAt(0, c); fauna.pa.setColorAt(0, c);
}
function dibujaAnimales() {
  const [px, py, pz] = fauna.patas, [cx, cy, cz] = fauna.cuello;
  let i = -1; const fx = F.p[0], fz = F.p[2]; cam.getWorldDirection(vB);
  for (const a of mundo.animales) {       // solo los que se pueden ver
    const x = a.p[0] - cam.position.x, z = a.p[2] - cam.position.z; if (Math.hypot(x, z) > 240 || x * vB.x + z * vB.z < -8 && Math.hypot(a.p[0] - fx, a.p[2] - fz) > 14) continue; i++;
    const tono = fauna.tonos[a.tono * fauna.tonos.length | 0]; fauna.cu.setColorAt(i, tono); fauna.ca.setColorAt(i, tono); for (let j = 0; j < 4; j++) fauna.pa.setColorAt(i * 4 + j, tono);
    const suelto = a.est === "rueda", ap = suelto || a.est === "tumbado"; mA.compose(pA.set(...a.p), qA.set(...a.q), sA.setScalar(a.tam)); fauna.cu.setMatrixAt(i, mA);
    mB.makeRotationFromEuler(eA.set(ap ? Math.sin(tM * 15 + i) * .35 * suelto - .1 : a.pasta * fauna.baja + Math.sin(tM * 5 + i) * .05 * a.pasta, 0, ap ? .15 : Math.sin(tM * .7 + i) * .06)).setPosition(cx, cy, cz); fauna.ca.setMatrixAt(i, mC.multiplyMatrices(mA, mB));
    for (let j = 0; j < 4; j++) { const s = j % 2 ? -1 : 1, d = j < 2 ? 1 : -1, g = ap ? Math.sin(tM * 24 + j * 1.7 + i) * (suelto ? .75 : .25) + d * -.2 : Math.sin(a.fase + (s * d > 0 ? 0 : Math.PI)) * Math.min(.6, a.vel * .5); mB.makeRotationFromEuler(eA.set(g, 0, ap ? s * .25 : 0)).setPosition(s * px, py, d * pz); fauna.pa.setMatrixAt(i * 4 + j, mC.multiplyMatrices(mA, mB)); }
  }
  fauna.cu.count = fauna.ca.count = i + 1; fauna.pa.count = (i + 1) * 4; for (const o of [fauna.cu, fauna.ca, fauna.pa]) o.instanceColor.needsUpdate = true;
  fauna.cu.instanceMatrix.needsUpdate = fauna.ca.instanceMatrix.needsUpdate = fauna.pa.instanceMatrix.needsUpdate = true;
}
// matas que acompañan al quad: dan sensación de velocidad sin dibujar todo el mapa
let matas; const NM = 900, AM = 110, sitios = (() => { const r = azar(77); return Array.from({ length: NM }, () => [r() * AM, r() * AM, .5 + r() * .8, r() * 7]); })(), om = new T.Object3D();
function montaHierba() {
  const v = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, x = Math.cos(a) * .16, z = Math.sin(a) * .16, px = Math.sin(a) * .06, pz = -Math.cos(a) * .06; v.push(x * .4 - px, -.05, z * .4 - pz, x * .4 + px, -.05, z * .4 + pz, x * 1.9, .42 + (i % 3) * .1, z * 1.9); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(v.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  matas = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: aire.hierba, side: T.DoubleSide }), NM); matas.frustumCulled = false; matas.ult = null; paisaje.add(matas);
}
function mueveHierba(x, z) {
  if (matas.ult && Math.hypot(matas.ult[0] - x, matas.ult[1] - z) < 4) return; matas.ult = [x, z];
  sitios.forEach(([a, b, s, g], i) => {
    const X = a + Math.round((x - a) / AM) * AM, Z = b + Math.round((z - b) / AM) * AM, d = Math.hypot(X - x, Z - z), k = Math.round((Z + MITAD) / CELDA) * LADO + Math.round((X + MITAD) / CELDA);
    const e = Math.abs(X) > 350 || Math.abs(Z) > 350 || mundo.lejos[k] < 4.5 ? 0 : s * Math.min(1, Math.max(0, (AM / 2 - d) / 12)) * (mundo.nivel.id === "lomas" ? 1.1 : .8);
    om.position.set(X, e ? altura(mundo, X, Z) : -99, Z); om.rotation.y = g; om.scale.setScalar(e || .0001); om.updateMatrix(); matas.setMatrixAt(i, om.matrix);
  }); matas.instanceMatrix.needsUpdate = true;
}
// polvo
const NP = 90, polvo = [], pPos = new Float32Array(NP * 3), pDat = new Float32Array(NP * 2), gp = new T.BufferGeometry(); let iP = 0;
gp.setAttribute("position", new T.BufferAttribute(pPos, 3)); gp.setAttribute("dat", new T.BufferAttribute(pDat, 2));
const matP = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new T.Color() }, h: { value: 800 } }, vertexShader: "attribute vec2 dat;varying float a;uniform float h;void main(){a=dat.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(dat.x*h/-p.z,220.);gl_Position=projectionMatrix*p;}", fragmentShader: "uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,a*smoothstep(1.,.2,d));\n#include <colorspace_fragment>\n}" });
const mp = new T.Points(gp, matP); mp.frustumCulled = false; esc.add(mp); for (let i = 0; i < NP; i++) polvo.push({ t: 9, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, s: 1 });
function echa(x, y, z, vx, vy, vz, s) { Object.assign(polvo[iP = (iP + 1) % NP], { t: 0, x, y, z, vx, vy, vz, s }); }

// ---------- partida ----------
const F = creaFisica(), man = { gas: false, freno: false, giro: 0, turbo: false };
let est = "intro", J = null, tM = 0, giroM = 0, tCuenta = 0, camP = new T.Vector3(), camR = 0, fov = 62, tPolvo = 0;
const clave = () => NIVELES[G.nivel].id + "-" + G.modo;
function alSalir() { const s = mundo.puntos[0]; creaAnimales(mundo); coloca(mundo, F, s.x, s.z, Math.atan2(s.tx, s.tz)); F.turbo = .5; camR = rumbo(F); }
function ponPunto(ant) {
  const P = mundo.puntos, a = ant ?? P[0];
  if (G.modo === "ruta") J.obj = P[(J.hechos + 1) % P.length];
  else { const l = P.filter(p => p !== a && p !== J.obj && Math.hypot(p.x - a.x, p.z - a.z) > 85).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)); const p = { ...l[Math.random() * Math.min(5, l.length) | 0] }; const d = Math.hypot(p.x - a.x, p.z - a.z); p.tx = (p.x - a.x) / d; p.tz = (p.z - a.z) / d; J.obj = p; }
  J.largo = Math.hypot(J.obj.x - a.x, J.obj.z - a.z); J.tTramo = 0; arco.pon(J.obj, (x, z) => altura(mundo, x, z)); arco.g.visible = true;
  arco.texto(G.modo === "ruta" && J.hechos === P.length - 1 ? "META" : "PUNTO " + (J.hechos + 1));
  $("cual").textContent = G.modo === "ruta" ? `Punto ${J.hechos + 1} de ${P.length}` : `Punto ${J.hechos + 1}`;
}
function empieza() {
  audio(); montaMundo(G.nivel); alSalir(); J = { t: 28, tot: 0, pts: 0, hechos: 0, salto: 0, mortales: 0, choques: 0, serie: 0, tSerie: -9, acaba: 0 }; ponPunto(); est = "cuenta"; tCuenta = 3.2; J.n = 4; capa(null);
  camP.set(F.p[0] - Math.sin(camR) * 6, F.p[1] + 2.6, F.p[2] - Math.cos(camR) * 6); suelta(); pinta(true); $("letrero").className = "fuego";
}
function suma(n) { J.pts += n; }
function letrero(tx, fijo) { const e = $("letrero"); e.textContent = tx; e.className = "fuego"; void e.offsetWidth; e.classList.add(fijo ? "fijo" : "on"); }
function pasaPunto() {
  const r = J.largo / J.tTramo, pr = r > 15.5 ? ["¡Físico molón!", 300] : r > 12 ? ["¡Genial!", 200] : ["¡Bien!", 100], extra = Math.max(5, Math.round(J.largo / mundo.nivel.ritmo * (G.modo === "fin" ? Math.max(.62, 1 - J.hechos * .02) : 1)) - 1);
  J.hechos++; suma(pr[1]); F.turbo = Math.min(1, F.turbo + .34); for (let i = 0; i < 24; i++) echa(J.obj.x + (Math.random() - .5) * 9, F.p[1] + Math.random() * 3, J.obj.z + (Math.random() - .5) * 9, (Math.random() - .5) * 6, 2 + Math.random() * 4, (Math.random() - .5) * 6, .5);
  if (G.modo === "ruta" && J.hechos === mundo.puntos.length) { J.meta = true; J.sobra = J.t; suma(Math.ceil(J.t) * 50); letrero("¡Meta!"); son("meta"); acaba(); return; }
  J.t += extra; letrero(`${pr[0]} +${extra} s`); son("punto"); ponPunto({ x: J.obj.x, z: J.obj.z });
}
// cada animal volteado quita un segundo; los seguidos se cuentan juntos en el letrero
function atropella(l) {
  for (const a of l) for (let i = 0; i < 8; i++) echa(a.p[0], a.p[1], a.p[2], a.v[0] * .4 + (Math.random() - .5) * 5, 1 + Math.random() * 3, a.v[2] * .4 + (Math.random() - .5) * 5, .5);
  son("golpe"); son("animal"); if (est !== "juega") return;
  J.t = Math.max(.01, J.t - l.length); J.choques += l.length; J.serie = tM - J.tSerie < 1.3 ? J.serie + l.length : l.length; J.tSerie = tM; const e = ESPECIES[mundo.nivel.id];
  letrero(`${J.serie > 1 ? `¡${J.serie} ${e.varios}!` : `¡${mundo.nivel.id === "lomas" ? "Beee" : "Cuidado"}!`} −${J.serie} s`); const r = $("reloj"); r.classList.remove("resta"); void r.offsetWidth; r.classList.add("resta");
}
function acaba() { est = "acaba"; J.acaba = 2.4; arco.g.visible = false; }
function termina() {
  est = "fin"; J.pts = Math.round(J.pts); const k = clave(), l = G.tablas[k] ||= [], yo = { n: G.nombre || "Chary", p: J.pts }; if (J.pts) l.push(yo); l.sort((a, b) => b.p - a.p); l.length = Math.min(l.length, 5); graba();
  $("tituloFin").textContent = l[0] === yo && l.length > 1 ? "¡Récord!" : J.meta ? "¡Meta!" : "¡Tiempo!"; $("puntosFin").textContent = num(J.pts);
  $("datosFin").replaceChildren(...[`Puntos de control: ${J.hechos}`, `Tiempo: ${Math.floor(J.tot / 60)}:${String(Math.floor(J.tot % 60)).padStart(2, "0")}`, J.meta && `Te sobraron ${Math.ceil(J.sobra)} s`, `Mejor salto: ${J.salto.toFixed(1).replace(".", ",")} s`, J.mortales && `Mortales: ${J.mortales}`, J.choques && `${ESPECIES[mundo.nivel.id].varios.replace(/^./, c => c.toUpperCase())} por los aires: ${J.choques}`].filter(Boolean).map(t => Object.assign(document.createElement("span"), { textContent: t })));
  $("tabla").replaceChildren(...l.map((e, i) => {
    const li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span"), c = document.createElement("span"); a.textContent = i + 1; c.textContent = num(e.p);
    if (e === yo) { li.className = "yo"; const x = document.createElement("input"); x.value = G.nombre; x.placeholder = "Escribe tu nombre"; x.maxLength = 14; x.ariaLabel = "Tu nombre"; x.oninput = () => { G.nombre = x.value.trim(); yo.n = G.nombre || "Chary"; graba(); }; x.onkeydown = ev => { ev.stopPropagation(); if (ev.key === "Enter") x.blur(); }; b.append(x); } else b.textContent = e.n;
    li.append(a, b, c); return li;
  })); capa("fin");
}
function recoloca() { if (est !== "juega") return; const r = rumbo(F); let x = F.p[0], z = F.p[2]; for (const o of mundo.cosas) { const d = Math.hypot(x - o.x, z - o.z); if (d < o.r + 2) { x = o.x + (x - o.x || .1) / (d || 1) * (o.r + 2.2); z = o.z + (z - o.z) / (d || 1) * (o.r + 2.2); } } coloca(mundo, F, x, z, r); son("pon"); }

function paso(dt) {
  tM += dt; const dados = mueveAnimales(mundo, F, dt); if (dados.length) atropella(dados);
  if (est === "menu" || est === "intro" || est === "fin") { giroM += dt * .16; avanza(mundo, F, QUIETO, dt); return; }
  if (est === "cuenta") { tCuenta -= dt; const n = Math.ceil(tCuenta - .2); if (n < J.n) { J.n = n; if (n > 0) { letrero(n, true); son("tic"); } else { letrero("¡Dale, Chary!"); son("ya"); est = "juega"; } } avanza(mundo, F, QUIETO, dt); return; }
  if (est !== "juega" && est !== "acaba") return;
  leeMando(); const m = est === "acaba" ? FRENA : man; avanza(mundo, F, m, dt);
  if (F.hecho) { const h = F.hecho; F.hecho = null; if (est === "juega") {
    J.salto = Math.max(J.salto, h.aire); const p = Math.round(h.aire * 10) * 10 + h.vueltas * 500; suma(p); F.turbo = Math.min(1, F.turbo + h.aire * .12 + h.vueltas * .3); if (h.vueltas) { J.mortales += h.vueltas; letrero(h.vueltas > 1 ? `¡${h.vueltas} mortales! +${num(p)}` : `¡Mortal! +${num(p)}`); son("mortal"); } else if (h.aire > .85) { letrero(`¡Vuela, Chary! +${num(p)}`); son("salto"); }
    } for (let i = 0; i < 10; i++) echa(F.p[0] + (Math.random() - .5) * 2, F.p[1] - .5, F.p[2] + (Math.random() - .5) * 2, (Math.random() - .5) * 5, 1 + Math.random() * 2, (Math.random() - .5) * 5, .7); }
  if (F.golpe > 5 && tM - (J.tg || 0) > .4) { J.tg = tM; son("golpe"); }
  if (F.volcado > 1.3 && est === "juega") { recoloca(); letrero("¡Arriba, Chary!"); }
  tPolvo += dt * Math.min(1, Math.abs(F.vel) / 12 + F.derrape * .2) * (CALMA ? 14 : 34); while (tPolvo > 1) { tPolvo--; if (F.apoyos > 1 && Math.abs(F.vel) + F.derrape > 4) { const r = rumbo(F), s = Math.random() < .5 ? .6 : -.6; echa(F.p[0] - Math.sin(r) * .95 + Math.cos(r) * s, F.p[1] - .5, F.p[2] - Math.cos(r) * .95 - Math.sin(r) * s, F.v[0] * .25 + Math.random() - .5, .8 + Math.random() * 1.4, F.v[2] * .25 + Math.random() - .5, .35 + Math.random() * .4); } }
  if (est === "acaba") { if ((J.acaba -= dt) <= 0) termina(); return; }
  J.tot += dt; J.tTramo += dt; const a = Math.ceil(J.t); J.t -= dt; if (J.t < 6 && Math.ceil(J.t) < a && J.t > 0) son("tic");
  if (Math.hypot(F.p[0] - J.obj.x, F.p[2] - J.obj.z) < 7.2) pasaPunto();
  else if (J.t <= 0) { J.t = 0; letrero("¡Tiempo!"); son("fin"); acaba(); }
}
const QUIETO = { gas: false, freno: false, giro: 0, turbo: false }, FRENA = { gas: false, freno: false, giro: 0, turbo: false };

let ultPts = -1, ultT = "", vis = 0;
function pinta(ya) {
  if (!J) return; if (J.pts !== ultPts || ya) $("pts").textContent = num(ultPts = J.pts); const t = reloj(J.t); if (t !== ultT || ya) { $("reloj").textContent = ultT = t; $("reloj").classList.toggle("poco", J.t < 6 && est === "juega"); }
  const v = Math.abs(F.vel) * 3.6; vis += (v - vis) * .2; $("aguja")?.setAttribute("transform", `rotate(${-135 + Math.min(140, vis) / 140 * 270})`); const k = $("kmh"); if (k) k.textContent = Math.round(vis); $("turbo").style.setProperty("--t", F.turbo.toFixed(2));
}
function esfera() {
  let s = '<circle r="100" fill="#8D9096"/><circle r="95" fill="#FFF8E8"/><g fill="#D81E12">'; const llama = "M0 0C-16 -14 -15 -34 -4 -50C-3 -38 3 -36 4 -28C10 -38 6 -52 14 -66C14 -48 24 -40 22 -24C28 -28 29 -34 28 -42C38 -26 32 -8 20 0Z";
  for (const [x, y, k, c] of [[-30, 89, .95, "#D81E12"], [0, 93, 1.25, "#D81E12"], [27, 89, .8, "#D81E12"], [-25, 89, .6, "#FF8A1C"], [8, 92, .8, "#FF8A1C"], [30, 88, .45, "#FF8A1C"], [-21, 89, .3, "#FFD23A"], [14, 91, .42, "#FFD23A"]]) s += `<path transform="translate(${x} ${y}) scale(${k})" fill="${c}" d="${llama}"/>`; s += "</g>";
  for (let i = 0; i <= 28; i++) { const g = -135 + i * 270 / 28, m = i % 4 === 0; s += `<path transform="rotate(${g})" d="M0-92v${m ? 13 : 7}" stroke="#1C0F14" stroke-width="${m ? 4 : 2}"/>`; if (m) { const a = (g - 90) * Math.PI / 180; s += `<text x="${Math.cos(a) * 65}" y="${Math.sin(a) * 65 + 7}" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="20" fill="#1C0F14">${i * 5}</text>`; } }
  $("esfera").innerHTML = s + '<rect x="-27" y="38" width="54" height="30" rx="5" fill="#111"/><text id="kmh" y="61" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="25" fill="#fff">0</text><g id="aguja" transform="rotate(-135)"><path d="M-5 14L0-80L5 14Z" fill="#E3131B" stroke="#7C0A0E"/></g><circle r="10" fill="#2A2A30"/>';
}

const vA = new T.Vector3(), vB = new T.Vector3(), qI = new T.Quaternion();
function dibuja(dt) {
  quad.grupo.position.set(...F.p); quad.grupo.quaternion.set(...F.q); quad.mueve(F, dt, man);
  const enMenu = est === "menu" || est === "intro" || est === "fin", W = innerWidth, H = innerHeight;
  if (enMenu) {
    const a = rumbo(F) + .75 + Math.sin(giroM) * .7, v = W < H, d = v ? 5.4 : 5; camP.set(F.p[0] + Math.sin(a) * d, F.p[1] + 1.25, F.p[2] + Math.cos(a) * d); camP.y = Math.max(camP.y, altura(mundo, camP.x, camP.z) + .5);
    cam.position.copy(camP); const lado = v ? 0 : H < 480 ? 1.75 : 1.25; vA.set(F.p[0] - Math.cos(a) * lado, F.p[1] + (v ? -.75 : .45), F.p[2] + Math.sin(a) * lado); cam.lookAt(vA); fov = v ? 62 : 52; flecha.visible = false; arco.g.visible = false;
  } else {
    const vh = Math.hypot(F.v[0], F.v[2]); let ob = rumbo(F); if (F.apoyos === 0 || vh > 6 && F.vel > 0) ob = vh > 2 ? Math.atan2(F.v[0], F.v[2]) : camR;
    let e = ob - camR; e = Math.atan2(Math.sin(e), Math.cos(e)); camR += e * Math.min(1, dt * 4.2);
    const v = W < H, d = (v ? 6.6 : 5.2) + vh * .06; vA.set(F.p[0] - Math.sin(camR) * d, F.p[1] + 2.35, F.p[2] - Math.cos(camR) * d); camP.x = vA.x; camP.z = vA.z; camP.y += (vA.y - camP.y) * Math.min(1, dt * 7); camP.y = Math.max(camP.y, altura(mundo, camP.x, camP.z) + 1.1, F.p[1] + .6);
    cam.position.copy(camP); if (!CALMA && F.usa) { cam.position.x += (Math.random() - .5) * .04; cam.position.y += (Math.random() - .5) * .04; }
    vB.set(F.p[0] + Math.sin(camR) * 3, F.p[1] + 1.15, F.p[2] + Math.cos(camR) * 3); cam.lookAt(vB); fov += ((v ? 74 : 62) + (CALMA ? 0 : Math.min(12, vh * .4) + (F.usa ? 7 : 0)) - fov) * Math.min(1, dt * 4);
    flecha.visible = est !== "acaba"; if (J?.obj) { flecha.position.set(F.p[0], F.p[1] + 2.15 + Math.sin(tM * 4) * .06, F.p[2]); const y = altura(mundo, J.obj.x, J.obj.z) - F.p[1], h = Math.hypot(J.obj.x - F.p[0], J.obj.z - F.p[2]); flecha.rotation.set(-Math.atan2(y, h) * .6, Math.atan2(J.obj.x - F.p[0], J.obj.z - F.p[2]), 0, "YXZ"); flecha.quaternion.premultiply(qI.setFromAxisAngle(vA.set(-Math.cos(camR), 0, Math.sin(camR)), .5)); }
  }
  cam.fov = fov; cam.updateProjectionMatrix(); cupula.position.copy(cam.position); cupula.material.uniforms.t.value = tM; arco.haz.material.uniforms.t.value = tM;
  vA.set(...aire.dir).normalize(); sol.target.position.set(...F.p); dibujaAnimales(); sol.position.copy(sol.target.position).addScaledVector(vA, 45); mueveHierba(F.p[0], F.p[2]);
  polvo.forEach((p, i) => { p.t += dt; const v = p.t / .9; if (v < 1) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= dt * 1.5; } pPos.set([p.x, v < 1 ? p.y : -999, p.z], i * 3); pDat.set([p.s * (1 + v * 2.2), v < 1 ? (1 - v) * .5 : 0], i * 2); });
  gp.attributes.position.needsUpdate = gp.attributes.dat.needsUpdate = true; matP.uniforms.c.value.set(aire.polvo); matP.uniforms.h.value = ren.domElement.height / 2 / Math.tan(fov * Math.PI / 360);
  ren.render(esc, cam);
}
function mide() { ren.setPixelRatio(ppp); ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; }
addEventListener("resize", mide);

// ---------- sonido ----------
let ac, vol, motor, tCompas = 0, compas = 0;
function audio() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; if (ac) { if (ac.state !== "running") ac.resume(); return; }
  ac = new A(); vol = ac.createGain(); vol.gain.value = G.mudo ? 0 : .5; vol.connect(ac.destination);
  const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; g.gain.value = 0; lg.gain.value = .02; l.connect(lg).connect(g.gain); o.connect(f); o2.connect(f); f.connect(g).connect(vol); o.start(); o2.start(); l.start(); motor = { o, o2, f, g, l };
  const b = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ac.ruido = b; tCompas = ac.currentTime + .1;
}
function nota(f, cu, du, v = .2, tipo = "square", f2) { if (!ac || ac.state !== "running") return; const o = ac.createOscillator(), g = ac.createGain(), a = Math.max(ac.currentTime, cu); o.type = tipo; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + du); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .008); g.gain.exponentialRampToValueAtTime(.001, a + du); o.connect(g).connect(vol); o.start(a); o.stop(a + du + .03); }
function caja(cu, du, v, hz, tipo = "highpass") { if (!ac || ac.state !== "running") return; const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), a = Math.max(ac.currentTime, cu); s.buffer = ac.ruido; f.type = tipo; f.frequency.value = hz; g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.001, a + du); s.connect(f).connect(g).connect(vol); s.start(a); s.stop(a + du); }
function son(q) {
  if (!ac) return; const t = ac.currentTime, a = (l, p, v, ti) => l.forEach((f, i) => nota(f, t + i * p, .22, v, ti));
  if (q === "animal") balido(); if (q === "tic") nota(620, t, .12, .2); if (q === "ya") nota(1240, t, .45, .22); if (q === "punto") a([659, 880, 1319], .07, .18); if (q === "meta") a([523, 659, 784, 1047, 1319, 1568], .1, .2);
  if (q === "fin") a([440, 370, 294, 220], .17, .2, "sawtooth"); if (q === "salto") nota(400, t, .3, .16, "triangle", 1100); if (q === "mortal") a([784, 988, 1175, 1568], .06, .18); if (q === "pon") nota(300, t, .18, .15, "triangle", 600); if (q === "golpe") { caja(t, .22, .6, 380, "lowpass"); nota(110, t, .2, .35, "triangle", 45); }
}
// balido: una voz temblorosa, más grave en llamas y renos
function balido() {
  if (!ac || ac.state !== "running") return; const id = mundo.nivel.id, t = ac.currentTime + .04, f = (id === "lomas" ? 430 : id === "desierto" ? 300 : 170) * (.9 + Math.random() * .25), du = id === "nieve" ? .35 : .6, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), b = ac.createBiquadFilter(), g = ac.createGain();
  o.type = "sawtooth"; o.frequency.setValueAtTime(f * .9, t); o.frequency.linearRampToValueAtTime(f * 1.08, t + du * .3); o.frequency.linearRampToValueAtTime(f * .8, t + du); l.frequency.value = id === "nieve" ? 24 : 11; lg.gain.value = f * .07; l.connect(lg).connect(o.frequency);
  b.type = "bandpass"; b.frequency.value = f * 2.6; b.Q.value = 1.1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .05); g.gain.setValueAtTime(.34, t + du * .6); g.gain.linearRampToValueAtTime(0, t + du); o.connect(b).connect(g).connect(vol); o.start(t); l.start(t); o.stop(t + du); l.stop(t + du);
}
// rock surfero: bajo, batería y una guitarra sencilla
const BAJO = [40, 40, 43, 45], RIFF = [64, 0, 67, 64, 0, 62, 64, 0, 71, 69, 67, 0, 64, 62, 59, 0], hz = m => 440 * 2 ** ((m - 69) / 12);
function musica() {
  if (!ac || ac.state !== "running") return; if (tCompas < ac.currentTime - .5) tCompas = ac.currentTime + .05; if (est === "pausa") { tCompas = ac.currentTime + .05; return; }
  while (tCompas < ac.currentTime + .25) { const s = compas % 16, b = Math.floor(compas / 16) % 4, r = BAJO[b], c = 60 / 158 / 2, L = est === "juega" ? 1 : .7; if (s % 2 === 0 || s % 8 === 7) nota(hz(r + (s % 8 === 6 ? 7 : 0)), tCompas, c * 1.7, .15 * L, "triangle"); if (s % 4 === 0) nota(130, tCompas, .12, .32 * L, "sine", 45); if (s % 8 === 4 || s === 14) caja(tCompas, .12, .13 * L, 1600); caja(tCompas, .035, .045 * L, 7000);
    const n = RIFF[s]; if (n && Math.floor(compas / 64) % 2 === 0) nota(hz(n + r - 40), tCompas, c * 1.5, .038 * L, "sawtooth"); compas++; tCompas += c; }
}
function suenaMotor() { if (!motor) return; const on = est === "juega" || est === "cuenta" || est === "acaba", v = Math.abs(F.vel), m = (v % 8.5) / 8.5, f = 42 + v * 2.2 + m * 34 + (man.gas && !F.apoyos ? 45 : 0) + (F.usa ? 25 : 0), t = ac.currentTime; motor.o.frequency.setTargetAtTime(f, t, .05); motor.o2.frequency.setTargetAtTime(f / 2, t, .05); motor.l.frequency.setTargetAtTime(f / 4, t, .05); motor.f.frequency.setTargetAtTime(260 + v * 26 + (man.gas ? 420 : 0), t, .06); motor.g.gain.setTargetAtTime(on ? man.gas ? .1 : .055 : 0, t, .08); }
function pintaSon() { $("bSon").textContent = G.mudo ? "Activar sonido" : "Quitar sonido"; if (vol) vol.gain.value = G.mudo ? 0 : .5; }
function mudo() { G.mudo = !G.mudo; graba(); audio(); pintaSon(); }

// ---------- mandos ----------
const tec = new Set(), TEC = { ArrowUp: "gas", KeyW: "gas", ArrowDown: "freno", KeyS: "freno", ArrowLeft: "izq", KeyA: "izq", ArrowRight: "der", KeyD: "der", Space: "turbo", ShiftLeft: "turbo", ShiftRight: "turbo" }, tac = {};
function suelta() { tec.clear(); for (const k in tac) tac[k] = 0; document.querySelectorAll(".m.on").forEach(b => b.classList.remove("on")); }
let palo = {};
function leeMando() {
  palo = {}; for (const p of navigator.getGamepads?.() || []) if (p?.connected) { const x = p.axes[0] || 0, b = i => p.buttons[i]?.pressed; palo = { gas: b(7) || b(0) || b(12), freno: b(6) || b(1) || b(13), turbo: b(2) || b(5), x: b(14) ? -1 : b(15) ? 1 : Math.abs(x) > .15 ? x : 0 }; break; }
  const q = k => tec.has(k) || !!tac[k]; man.gas = q("gas") || q("turbo") || !!palo.gas || !!palo.turbo; man.freno = q("freno") || !!palo.freno; man.turbo = q("turbo") || !!palo.turbo; man.giro = Math.max(-1, Math.min(1, (q("izq") ? 1 : 0) - (q("der") ? 1 : 0) - (palo.x || 0))); if (man.freno && F.apoyos) man.gas = false;
}
addEventListener("keydown", e => {
  if (est === "intro") { e.preventDefault(); finIntro(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; const juega = est === "juega" || est === "cuenta";
  if (e.code === "KeyM" && !e.repeat) mudo(); if ((e.code === "Escape" || e.code === "KeyP") && !e.repeat) { if (juega) pausa(); else if (est === "pausa") sigue(); return; }
  if (!juega) return; if (e.code === "KeyR" && !e.repeat) recoloca(); const k = TEC[e.code]; if (k) { tec.add(k); e.preventDefault(); }
});
addEventListener("keyup", e => { const k = TEC[e.code]; if (k) tec.delete(k); });
for (const [id, k] of [["mGas", "gas"], ["mFreno", "freno"], ["mTurbo", "turbo"]]) { const b = $(id), f = v => e => { e.preventDefault(); tac[k] = v; b.classList.toggle("on", !!v); }; b.addEventListener("pointerdown", e => { try { b.setPointerCapture(e.pointerId); } catch {} f(1)(e); }); for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(q, f(0)); }
const cruz = $("cruz"), dedos = new Map(), leeCruz = () => { const c = cruz.getBoundingClientRect(), m = c.left + c.width / 2; tac.izq = tac.der = 0; for (const x of dedos.values()) tac[x < m ? "izq" : "der"] = 1; $("mIzq").classList.toggle("on", !!tac.izq); $("mDer").classList.toggle("on", !!tac.der); };
cruz.style.pointerEvents = "auto"; cruz.style.touchAction = "none"; cruz.addEventListener("pointerdown", e => { e.preventDefault(); try { cruz.setPointerCapture(e.pointerId); } catch {} dedos.set(e.pointerId, e.clientX); leeCruz(); }); cruz.addEventListener("pointermove", e => { if (dedos.has(e.pointerId)) { dedos.set(e.pointerId, e.clientX); leeCruz(); } }); for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) cruz.addEventListener(q, e => { dedos.delete(e.pointerId); leeCruz(); });
addEventListener("contextmenu", e => { if (est === "juega" || est === "cuenta") e.preventDefault(); });

// ---------- pantallas ----------
let antes = "juega";
function capa(id) { for (const c of ["menu", "pausa", "fin"]) $(c).hidden = c !== id; $("hud").hidden = !!id; $("mandos").classList.toggle("on", !id); if (id) $(id).querySelector(".pral").focus({ preventScroll: true }); else document.activeElement?.blur(); }
function pausa() { if (est !== "juega" && est !== "cuenta") return; antes = est; est = "pausa"; suelta(); pintaSon(); capa("pausa"); }
function sigue() { audio(); est = antes; suelta(); capa(null); }
function menu() { est = "menu"; J = null; montaMundo(G.nivel); alSalir(); suelta(); Object.assign(man, QUIETO); capa("menu"); pintaMenu(); }
function pintaMenu() {
  $("niveles").replaceChildren(...NIVELES.map((n, i) => { const b = document.createElement("button"), r = G.tablas[n.id + "-" + G.modo]?.[0]; b.append(n.nombre); if (r) b.append(Object.assign(document.createElement("small"), { textContent: `${r.n}, ${num(r.p)}` })); b.ariaPressed = i === G.nivel; b.onclick = () => { G.nivel = i; graba(); audio(); montaMundo(i); alSalir(); pintaMenu(); $("niveles").children[i].focus({ preventScroll: true }); }; return b; }));
  for (const b of $("modos").children) b.ariaPressed = b.dataset.m === G.modo;
}
for (const b of $("modos").children) b.onclick = () => { G.modo = b.dataset.m; graba(); pintaMenu(); };
$("bJugar").onclick = $("bOtra").onclick = $("bRep").onclick = empieza; $("bSigue").onclick = sigue; $("bPausa").onclick = pausa; $("bCol").onclick = recoloca; $("bSon").onclick = mudo; document.querySelectorAll(".bMenu").forEach(b => b.onclick = menu);
addEventListener("blur", pausa); document.addEventListener("visibilitychange", () => { if (document.hidden) { pausa(); ac?.suspend(); } else if (ac) ac.resume(); });
function finIntro() { if (est !== "intro") return; menu(); $("intro").classList.add("fuera"); setTimeout(() => $("intro").remove(), 600); }
$("intro").onclick = finIntro; setTimeout(finIntro, CALMA ? 1200 : 2600);

esfera(); mide(); montaMundo(G.nivel); alSalir();
let ult = 0, lento = 0, cuadros = 0;
function bucle(a) {
  requestAnimationFrame(bucle); const real = (a - ult) / 1000, dt = Math.min(.05, real || 0); ult = a;
  if (est === "pausa") { musica(); suenaMotor(); return; }
  paso(dt); dibuja(dt); if (!$("hud").hidden) pinta(); musica(); suenaMotor();
  if (est === "juega" && real < .3) { lento += real; if (++cuadros === 90) { if (lento / 90 > .026) { if (ppp > 1) ppp = Math.max(1, ppp - .4); else if (sol.castShadow) sol.castShadow = false; else ppp = Math.max(.7, ppp - .15); mide(); } lento = cuadros = 0; } }
}
requestAnimationFrame(bucle);
if (location.hash === "#prueba") window.CQ = { ren, F, man, mundo: () => mundo, J: () => J, est: () => est, paso, dibuja, pinta, tec };
