import * as T from './three.module.min.js';
import { creaHabitacion, SITIOS, LAMPARA } from './habitacion.js';

const $ = (id) => document.getElementById(id);
const OJOS = 1.6, MM_PX = 25.4 / 160;           // un píxel CSS de móvil mide unos 0,16 mm
const TAN = 1.15, LENTE = 39;                   // medio campo de visión (tangente) y mm de la lente a la pantalla
const V = (...a) => new T.Vector3(...a);

// ---------- ajustes ----------
const ajustes = { sep: 62, tam: 100, cur: 100 };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem('vr-ajustes') || '{}')); } catch { }
const unidades = { sep: ' mm', tam: ' %', cur: ' %' };
function guarda() {
  for (const k in unidades) { $(k).value = ajustes[k]; $('v' + k).textContent = ajustes[k] + unidades[k]; }
  try { localStorage.setItem('vr-ajustes', JSON.stringify(ajustes)); } catch { }
}
for (const k in unidades) $(k).addEventListener('input', () => { ajustes[k] = +$(k).value; guarda(); coloca(); });

// ---------- escena ----------
const rend = new T.WebGLRenderer({ canvas: $('lienzo'), antialias: true, powerPreference: 'high-performance' });
rend.shadowMap.enabled = true; rend.shadowMap.type = T.PCFSoftShadowMap;
const escena = new T.Scene(); escena.background = new T.Color('#0d1236');
const cuarto = creaHabitacion(escena);
rend.shadowMap.autoUpdate = false; rend.shadowMap.needsUpdate = true;   // la sombra se calcula una sola vez
const cam = new T.PerspectiveCamera(75, 1, .05, 40), ojo = new T.PerspectiveCamera(2 * Math.atan(TAN) * 180 / Math.PI, 1, .05, 40);
const cabeza = new T.Group(); escena.add(cabeza);
const base = V(SITIOS[0][0], OJOS, SITIOS[0][1]);

// ---------- dos ojos y corrección de la lente ----------
const objetivo = () => { const r = new T.WebGLRenderTarget(64, 64, { samples: 4 }); r.texture.colorSpace = T.SRGBColorSpace; return r; };
const pares = [objetivo(), objetivo()];
const lente = new T.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { izq: { value: pares[0].texture }, der: { value: pares[1].texture }, mm: { value: new T.Vector2(140, 65) }, sep: { value: 62 }, foco: { value: LENTE }, k: { value: new T.Vector2() }, tope: { value: TAN } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D izq,der;uniform vec2 mm,k;uniform float sep,foco,tope;
  void main(){
    vec2 p=(v-.5)*mm; float lado=p.x<0.?-1.:1.;
    vec2 r=(p-vec2(lado*sep*.5,0.))/foco; float d=dot(r,r);
    vec2 t=r*(1.+d*(k.x+k.y*d)); vec2 u=t/(2.*tope)+.5;
    vec3 c=lado<0.?texture2D(izq,u).rgb:texture2D(der,u).rgb;
    float b=max(abs(t.x),abs(t.y))/tope; c*=1.-smoothstep(.93,1.,b);
    c=mix(c,vec3(.55),(1.-smoothstep(.12,.3,abs(p.x)))*step(abs(p.y),mm.y*.36));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
});
const pase = new T.Scene(), camPase = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
{ const q = new T.Mesh(new T.PlaneGeometry(2, 2), lente); q.frustumCulled = false; pase.add(q); }

let modo = 'menu', calidad = 1;
function coloca() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, modo === 'gafas' ? 3 : 2);
  rend.setPixelRatio(dpr); rend.setSize(w, h, false);
  cam.aspect = w / h; cam.fov = w > h ? 65 : 80; cam.updateProjectionMatrix();
  const foco = LENTE * ajustes.tam / 100, u = lente.uniforms;
  u.mm.value.set(w * MM_PX, h * MM_PX); u.sep.value = ajustes.sep; u.foco.value = foco;
  u.k.value.set(.34, .55).multiplyScalar(ajustes.cur / 100);
  const lado = Math.round(T.MathUtils.clamp(2 * TAN * foco / MM_PX * dpr * calidad, 384, 1600));
  for (const r of pares) r.setSize(lado, lado);
  $('gira').hidden = !(modo === 'gafas' && h > w);
}
addEventListener('resize', coloca);

// ---------- orientación de la cabeza ----------
const mira = new T.Quaternion(), crudo = new T.Quaternion(), giro = new T.Quaternion(), EY = V(0, 1, 0);
let sensor = false, primero = true, guino = 0, cabeceo = 0;
const qA = new T.Quaternion(), eA = new T.Euler(), qX = new T.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), EZ = V(0, 0, 1), vA = V(), vB = V();
addEventListener('deviceorientation', (e) => {
  if (e.beta === null || e.gamma === null) return;
  const r = Math.PI / 180, ang = (screen.orientation ? screen.orientation.angle : window.orientation) || 0;
  crudo.setFromEuler(eA.set(e.beta * r, (e.alpha || 0) * r, -e.gamma * r, 'YXZ')).multiply(qX).multiply(qA.setFromAxisAngle(EZ, -ang * r));
  if (primero) {        // al empezar, lo que tienes delante es la ventana
    vA.set(0, 0, -1).applyQuaternion(crudo);
    if (Math.hypot(vA.x, vA.z) < .2) return;
    giro.setFromAxisAngle(EY, -Math.atan2(-vA.x, -vA.z)); primero = false; mira.copy(giro).multiply(crudo);
  }
  sensor = true;
});
function orienta(dt) {
  if (sensor && modo !== 'menu') {
    qA.copy(giro).multiply(crudo);
    if (modo === 'mono') qA.premultiply(qB.setFromAxisAngle(EY, guino));
    // el sensor viene redondeado a décimas de grado: se suaviza el temblor pequeño, no el giro real
    const a = mira.angleTo(qA) * 180 / Math.PI; mira.slerp(qA, T.MathUtils.clamp(.3 + a * .7, 0, 1) ** (1 / Math.max(1, dt * 60)));
  } else {
    if (modo === 'menu') { guino += dt * .05; cabeceo = -.05; }
    mira.setFromEuler(eA.set(cabeceo, guino, 0, 'YXZ'));
  }
}
const qB = new T.Quaternion();

// ---------- sonido ----------
let audio = null;
function nota(f, t, d, vol, sitio) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + t;
  o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(.0005, t0 + d);
  o.connect(g); let fin = g;
  if (sitio) {
    const p = audio.createPanner(); p.panningModel = 'HRTF'; p.refDistance = 1; p.rolloffFactor = .7;
    vA.copy(sitio).sub(cabeza.position).applyQuaternion(qB.copy(mira).invert());
    p.positionX ? (p.positionX.value = vA.x, p.positionY.value = vA.y, p.positionZ.value = vA.z) : p.setPosition(vA.x, vA.y, vA.z);
    g.connect(p); fin = p;
  }
  fin.connect(audio.destination); o.start(t0); o.stop(t0 + d + .05);
}

// ---------- carteles ----------
function cartel(w, h, px, pinta) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false })); o.renderOrder = 10;
  o.pinta = (...a) => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.textAlign = 'center'; x.textBaseline = 'middle'; pinta(x, c.width, c.height, ...a); t.needsUpdate = true; };
  return o;
}
const fondo = (x, w, h, r, color) => { x.fillStyle = color; x.beginPath(); x.roundRect ? x.roundRect(0, 0, w, h, r) : x.rect(0, 0, w, h); x.fill(); };
const letra = (n) => `650 ${n}px system-ui, sans-serif`;
const boton = (w, h, px) => cartel(w, h, px, (x, a, b, texto) => { fondo(x, a, b, 30, '#ffc94d'); x.fillStyle = '#221a08'; x.font = letra(b * .46); x.fillText(texto, a / 2, b * .53); });

const panel = new T.Group(); escena.add(panel);
const texto = cartel(1.5, .62, 1024, (x, w, h, a, b, c) => {
  fondo(x, w, h, 44, 'rgba(23,21,43,.93)'); x.fillStyle = '#fff'; x.font = letra(68); x.fillText(a, w / 2, h * .24);
  x.fillStyle = '#ddd6f0'; x.font = '500 43px system-ui, sans-serif'; x.fillText(b, w / 2, h * .53); x.fillText(c, w / 2, h * .74);
});
const bEmpieza = boton(.72, .18, 512), bMenos = boton(.18, .18, 128), bMas = boton(.18, .18, 128);
const sepTexto = cartel(.72, .14, 512, (x, w, h, a) => { fondo(x, w, h, 24, 'rgba(23,21,43,.93)'); x.fillStyle = '#fff'; x.font = letra(40); x.fillText(a, w / 2, h * .53); });
texto.position.y = .28; bEmpieza.position.y = -.2; sepTexto.position.y = -.47; bMenos.position.set(-.52, -.47, 0); bMas.position.set(.52, -.47, 0);
panel.add(texto, bEmpieza, sepTexto, bMenos, bMas); bMenos.pinta('−'); bMas.pinta('+');
const globo = cartel(.9, .17, 768, (x, w, h, a) => { fondo(x, w, h, 50, 'rgba(23,21,43,.93)'); x.fillStyle = '#ffdc80'; x.font = letra(62); x.font = letra(62 * Math.min(1, w * .9 / x.measureText(a).width)); x.fillText(a, w / 2, h * .53); });
globo.visible = false; globo.material.depthTest = false; globo.renderOrder = 12; escena.add(globo);
let finGlobo = 0;
function avisa(t, s = 2.2) { globo.pinta(t); globo.visible = true; finGlobo = reloj + s; globo.userData.nuevo = true; }

// ---------- estrellas ----------
const forma = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .04 : .085; forma[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
const geoE = new T.ExtrudeGeometry(forma, { depth: .022, bevelSize: .008, bevelThickness: .01, bevelSegments: 2 }); geoE.center();
const brillo = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,215,110,.8)'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
const DONDE = [[2.72, .14, -1.3], [-2.6, .15, -1.15], [-1.15, 1.42, 2.27], [2.5, .2, 2.0], null, [1.55, 2.27, 2.42], [-1.3, 2.5, .9]];
const estrellas = DONDE.map((p, i) => {
  const o = new T.Group(), m = new T.Mesh(geoE, new T.MeshLambertMaterial({ color: '#ffc22e', emissive: '#c47a00', emissiveIntensity: .75 }));
  const s = new T.Sprite(new T.SpriteMaterial({ map: brillo, blending: T.AdditiveBlending, depthWrite: false, opacity: .55 })); s.scale.setScalar(.42); o.add(m, s);
  if (p) o.position.set(...p);
  if (i === 6) { m.material.color.set('#b9ffb0'); m.material.emissive.set('#63d65a'); }
  escena.add(o); o.userData = { i, m, oculta: i === 6 }; return o;
});

// ---------- círculos para moverse ----------
const geoC = new T.RingGeometry(.2, .27, 40), geoP = new T.CircleGeometry(.1, 32);
const circulos = SITIOS.map(([x, z]) => {
  const g = new T.Group(), mat = new T.MeshBasicMaterial({ color: '#8fe9ff', transparent: true, opacity: .8, depthWrite: false });
  g.add(new T.Mesh(geoC, mat), new T.Mesh(geoP, mat)); g.rotation.x = -Math.PI / 2; g.position.set(x, .02, z); g.userData = { mat, x, z }; escena.add(g); return g;
});

// ---------- mirilla ----------
const mirilla = new T.Group(); mirilla.renderOrder = 20; escena.add(mirilla);
const basico = (color, opacity) => new T.MeshBasicMaterial({ color, opacity, transparent: true, depthTest: false, depthWrite: false });
const punto = new T.Mesh(new T.CircleGeometry(.0045, 20), basico('#ffffff', .95)), pista = new T.Mesh(new T.RingGeometry(.019, .025, 48), basico('#000000', .45));
const aro = new T.Mesh(new T.RingGeometry(.018, .026, 64, 1, Math.PI / 2, -Math.PI * 2), basico('#ffc94d', 1)); aro.material.side = T.DoubleSide;
for (const o of [punto, pista, aro]) { o.renderOrder = 21; mirilla.add(o); }
const velo = new T.Mesh(new T.PlaneGeometry(3, 3), basico('#000000', 0)); velo.renderOrder = 30; velo.visible = false; escena.add(velo);

// ---------- juego ----------
let estado = 'inicio', aqui = 0, cuenta = 0, reloj = 0, t0 = 0, foco = null, carga = 0, salto = null, bloqueo = 0, siguienteSon = 3, pistaDada = false;
const cartelInicio = () => { texto.pinta('Encuentra 7 estrellas', 'Mira una estrella para cogerla.', 'Mira un círculo azul para moverte.'); bEmpieza.pinta('Empezar'); pintaSep(); };
const pintaSep = () => sepTexto.pinta(`Lentes: ${ajustes.sep} mm`);
function reinicia() {
  estado = 'inicio'; cuenta = 0; aqui = 0; pistaDada = false; foco = null; carga = 0; salto = null; cuarto.alterna(true);
  base.set(SITIOS[0][0], OJOS, SITIOS[0][1]); for (const e of estrellas) { e.userData.cogida = false; e.scale.setScalar(1); }
  panel.visible = true; panel.userData.quieto = false; globo.visible = false; cartelInicio();
}
function coge(e) {
  e.userData.cogida = true; cuenta++; const p = e.getWorldPosition(V());
  [659, 784, 988, 1319].forEach((f, i) => nota(f, i * .075, .5, .16, p));
  if (navigator.vibrate) navigator.vibrate(30);
  if (cuenta === 7) {
    estado = 'fin'; const s = Math.round(reloj - t0); panel.visible = true; panel.userData.quieto = false; bloqueo = reloj + 1.5;
    texto.pinta('¡Las siete!', `Has tardado ${s >= 60 ? Math.floor(s / 60) + ' min ' : ''}${s % 60} s`, 'La habitación es tuya. Mira lo que quieras.'); bEmpieza.pinta('Jugar otra vez');
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => nota(f, .35 + i * .11, .8, .14)); return;
  }
  if (cuenta === 6 && !estrellas[6].userData.cogida && !pistaDada) { pistaDada = true; avisa('La última solo brilla a oscuras', 5); } else avisa(`${cuenta} de 7`);
}
function ve(i) { salto = { i, t: 0 }; nota(330, 0, .18, .08); nota(440, .09, .2, .08); }

const blancos = [];
const nuevo = (obj, radio, espera, puede, hace, tapa = true) => blancos.push({ obj, radio, espera, puede, hace, tapa });
const conSep = () => panel.visible && estado === 'inicio' && modo === 'gafas';
const cambiaSep = (d) => { ajustes.sep = T.MathUtils.clamp(ajustes.sep + d, 52, 72); guarda(); coloca(); pintaSep(); nota(500 + d * 60, 0, .1, .08); };
nuevo(bEmpieza, .2, 1.6, () => panel.visible, () => { if (estado === 'fin') { reinicia(); } estado = 'juego'; t0 = reloj; panel.visible = false; nota(523, 0, .3, .12); nota(784, .1, .4, .12); }, false);
nuevo(bMenos, .11, .9, conSep, () => cambiaSep(-1), false); nuevo(bMas, .11, .9, conSep, () => cambiaSep(1), false);
for (const e of estrellas) nuevo(e, .15, 1.1, () => estado === 'juego' && !e.userData.cogida && e.visible, () => coge(e));
circulos.forEach((c, i) => nuevo(c, .3, 1.1, () => estado !== 'inicio' && i !== aqui, () => ve(i)));
const marca = new T.Object3D(); marca.position.copy(LAMPARA); escena.add(marca);
nuevo(marca, .22, 1.3, () => estado !== 'inicio', () => { cuarto.alterna(); nota(cuarto.encendida ? 900 : 600, 0, .05, .2, LAMPARA); }, false);

const rayo = new T.Raycaster(), dir = V();
function tapado(p) {
  vB.copy(p).sub(cabeza.position); const d = vB.length(); rayo.set(cabeza.position, vB.divideScalar(d)); rayo.far = d - .06;
  return rayo.intersectObjects(cuarto.solidos).length > 0;
}
function apunta(dt) {
  dir.set(0, 0, -1).applyQuaternion(mira);
  let mejor = null, mejorA = 9, dist = 2;
  if (!salto && reloj > bloqueo) for (const b of blancos) {
    if (!b.puede()) continue;
    b.obj.getWorldPosition(vA); vB.copy(vA).sub(cabeza.position); const d = vB.length(), a = dir.angleTo(vB);
    // lo que ya estás mirando tiene un poco más de margen, para que no se escape por el temblor
    const lim = Math.max(Math.atan(b.radio / d), .045) * (b === foco ? 1.25 : 1);
    if (a < lim && a / lim < mejorA && !(b.tapa && tapado(vA.clone()))) { mejor = b; mejorA = a / lim; dist = d; }
  }
  if (mejor !== foco) { foco = mejor; carga = 0; if (foco) nota(740, 0, .05, .05); }
  if (foco) { carga += dt / foco.espera; if (carga >= 1) pulsa(); }
  const objetivoD = foco ? Math.max(.6, dist - .08) : 2; mirilla.userData.d = T.MathUtils.lerp(mirilla.userData.d || 2, objetivoD, Math.min(1, dt * 12));
  const k = mirilla.userData.d; mirilla.position.copy(cabeza.position).addScaledVector(dir, k); mirilla.quaternion.copy(mira); mirilla.scale.setScalar(k);
  pista.visible = aro.visible = !!foco; aro.geometry.setDrawRange(0, Math.ceil(Math.min(1, carga) * 64) * 6);
}
function pulsa() { const b = foco; foco = null; carga = 0; bloqueo = reloj + .45; if (b) b.hace(); }

function juega(dt) {
  reloj += dt; cuarto.mueve(dt);
  // cuello: los ojos están por delante y por encima del punto de giro
  cabeza.position.copy(base).add(vA.set(0, .075, -.08).applyQuaternion(mira)); cabeza.position.y -= .075;
  estrellas.forEach((e, i) => {
    const u = e.userData; u.m.rotation.y = reloj * 1.4 + i;
    if (i === 4) { const a = reloj * .22 + 2; e.position.set(Math.cos(a) * 1.02, 1.98 + .04 * Math.sin(reloj), -1 + Math.sin(a) * 1.02); }
    if (u.cogida) e.scale.setScalar(Math.max(.001, e.scale.x - dt * 3));
    e.visible = modo !== 'menu' && e.scale.x > .01 && (!u.oculta || !cuarto.encendida);
  });
  circulos.forEach((c, i) => { c.visible = estado !== 'inicio' && i !== aqui; c.userData.mat.opacity = .6 + .25 * Math.sin(reloj * 2.5 + i); });
  if (panel.visible) {
    dir.set(0, 0, -1).applyQuaternion(mira); const a = Math.atan2(-dir.x, -dir.z), p = panel.userData;
    if (p.a === undefined || !p.quieto) { p.a = a; p.quieto = true; }
    let d = Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a)); if (Math.abs(d) > .75) p.sigue = true; if (Math.abs(d) < .08) p.sigue = false;
    if (p.sigue) p.a += d * Math.min(1, dt * 3);
    panel.position.set(cabeza.position.x - Math.sin(p.a) * 1.7, OJOS, cabeza.position.z - Math.cos(p.a) * 1.7); panel.rotation.y = p.a;
    sepTexto.visible = bMenos.visible = bMas.visible = conSep();
  }
  panel.visible = panel.visible && modo !== 'menu';
  if (globo.visible) {
    if (reloj > finGlobo) globo.visible = false;
    vA.set(0, -.3, -1.5).applyQuaternion(mira).add(cabeza.position); globo.userData.nuevo ? globo.position.copy(vA) : globo.position.lerp(vA, Math.min(1, dt * 4)); globo.userData.nuevo = false; globo.quaternion.copy(mira);
  }
  if (salto) {
    salto.t += dt; if (salto.t > .18 && aqui !== salto.i) { aqui = salto.i; base.set(SITIOS[aqui][0], OJOS, SITIOS[aqui][1]); }
    velo.material.opacity = salto.t < .18 ? salto.t / .18 : 1 - (salto.t - .25) / .25; velo.material.opacity = T.MathUtils.clamp(velo.material.opacity, 0, 1); if (salto.t > .5) salto = null;
  }
  velo.visible = !!salto; velo.position.copy(cabeza.position).add(vA.set(0, 0, -.3).applyQuaternion(mira)); velo.quaternion.copy(mira);
  // de vez en cuando una estrella tintinea desde donde está: con auriculares se oye de qué lado viene
  if (estado === 'juego' && reloj > siguienteSon) { siguienteSon = reloj + 4; const q = estrellas.filter((e) => e.visible && !e.userData.cogida); if (q.length) { const p = q[Math.random() * q.length | 0].getWorldPosition(V()); nota(1760, 0, .5, .07, p); nota(2217, .12, .6, .06, p); } }
  if (modo !== 'menu') apunta(dt); else { mirilla.visible = false; return; }
  mirilla.visible = true;
}

// ---------- bucle ----------
let antes = 0, lentos = 0, medidos = 0;
function dibuja() {
  if (modo === 'gafas') {
    [-1, 1].forEach((s, i) => {
      ojo.position.copy(cabeza.position).add(vA.set(s * .0315, 0, 0).applyQuaternion(mira)); ojo.quaternion.copy(mira);
      rend.setRenderTarget(pares[i]); rend.render(escena, ojo);
    });
    rend.setRenderTarget(null); rend.render(pase, camPase);
  } else { cam.position.copy(cabeza.position); cam.quaternion.copy(mira); rend.render(escena, cam); }
}
function paso(t) {
  const real = (t - antes) / 1000, dt = Math.min(.05, Math.max(0, real)); antes = t;
  // si el móvil no llega a unos 45 imágenes por segundo, se baja un poco la nitidez
  if (modo === 'gafas' && real < .3) { medidos++; if (real > .022) lentos++; if (medidos >= 90) { if (lentos > 45 && calidad > .6) { calidad -= .15; coloca(); } medidos = lentos = 0; } }
  orienta(dt); juega(dt); dibuja();
}

// ---------- entrar y salir ----------
let despierta = null;
const mantiene = async () => { try { despierta = await navigator.wakeLock.request('screen'); } catch { } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && modo !== 'menu') mantiene(); });
async function entra(m) {
  $('aviso').hidden = true;
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { }
  // el permiso del iPhone hay que pedirlo antes que nada, con la pulsación todavía reciente
  const D = window.DeviceOrientationEvent;
  if (D && D.requestPermission) {
    let r = 'denied'; try { r = await D.requestPermission(); } catch { }
    if (r !== 'granted' && m === 'gafas') { $('aviso').textContent = 'Hace falta el permiso de movimiento para girar la vista. En iPhone, cierra la pestaña, ábrela de nuevo y pulsa «Permitir». En Android, activa los sensores de movimiento en los ajustes del sitio (el icono junto a la dirección).'; $('aviso').hidden = false; return; }
  }
  const el = document.documentElement, movil = matchMedia('(pointer:coarse)').matches;
  if (m === 'gafas' || movil) {
    // algunos navegadores no contestan nunca: no se espera más de un segundo
    const espera = (f) => Promise.race([(async () => f())().catch(() => { }), new Promise((r) => setTimeout(r, 1000))]);
    await espera(() => (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }));
    if (m === 'gafas') await espera(() => screen.orientation.lock('landscape'));
  }
  mantiene(); modo = m; primero = true; sensor = false; guino = cabeceo = 0; mirilla.userData.d = 2; calidad = 1; medidos = lentos = 0;
  document.body.classList.toggle('mono', m === 'mono'); $('menu').hidden = true; $('salir').hidden = false;
  reinicia(); coloca(); bloqueo = reloj + .8;
  if (m === 'gafas') setTimeout(() => { if (modo === 'gafas' && !sensor) { sale(); $('aviso').textContent = 'Este dispositivo no envía el giro de la cabeza. Abre la página en un móvil, con Chrome o Safari, o entra sin gafas.'; $('aviso').hidden = false; } }, 4000);
}
function sale() {
  if (modo === 'menu') return;
  modo = 'menu'; $('menu').hidden = false; $('salir').hidden = true; document.body.classList.remove('mono'); globo.visible = false; cuarto.alterna(true); estado = 'inicio'; base.set(SITIOS[0][0], OJOS, SITIOS[0][1]); salto = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
  if (despierta) { despierta.release().catch(() => { }); despierta = null; } coloca();
}
$('gafas').addEventListener('click', () => entra('gafas')); $('sin').addEventListener('click', () => entra('mono')); $('salir').addEventListener('click', sale);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) sale(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') sale(); else if (e.key === ' ' && modo !== 'menu') { e.preventDefault(); if (foco) pulsa(); } });

// arrastrar gira la vista sin gafas; un toque corto (el botón de algunas gafas) acepta lo que miras
let dedo = null;
$('lienzo').addEventListener('pointerdown', (e) => { dedo = { x: e.clientX, y: e.clientY, m: 0 }; });
addEventListener('pointermove', (e) => {
  if (!dedo) return; const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y; dedo.x = e.clientX; dedo.y = e.clientY; dedo.m += Math.abs(dx) + Math.abs(dy);
  if (modo === 'mono') { guino += dx * .004; cabeceo = T.MathUtils.clamp(cabeceo + dy * .004, -1.45, 1.45); }
});
addEventListener('pointerup', () => { if (dedo && dedo.m < 10 && modo !== 'menu' && foco) pulsa(); dedo = null; });
addEventListener('pointercancel', () => { dedo = null; });

const iphone = /iPhone|iPod/.test(navigator.userAgent);
$('iphone').hidden = !iphone || navigator.standalone === true;
guarda(); reinicia(); coloca(); cuarto.pinta();
rend.setAnimationLoop(paso);

if (location.hash === '#prueba') window.prueba = { T, estrellas, circulos, SITIOS, cabeza, mira, base, tapado, cuarto, marca, get estado() { return { estado, cuenta, aqui, modo, foco: blancos.indexOf(foco), carga, calidad }; } };
