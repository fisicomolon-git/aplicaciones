// La habitación: todo lo fijo va en una sola malla con colores por vértice (una llamada de dibujo por ojo).
import * as T from './three.module.min.js';

export const SITIOS = [[0.2, 0.5], [1.75, -1.45], [-0.95, -1.55], [1.65, 1.35]];
export const LAMPARA = new T.Vector3(-2.45, 1.55, -1.95);

function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pinta(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
// azar repetible, para que la habitación sea siempre igual
let semilla = 7;
const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

export function creaHabitacion(escena) {
  const pos = [], nor = [], col = [], c = new T.Color(), m = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion();
  const mete = (g, color, x, y, z, rx = 0, ry = 0, rz = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    m.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new T.Vector3(1, 1, 1));
    g.applyMatrix4(m); c.set(color);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  };
  const caja = (w, h, d, color, x, y, z, ry = 0, rx = 0, rz = 0) => mete(new T.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz);
  const cil = (r1, r2, h, color, x, y, z, rx = 0, rz = 0) => mete(new T.CylinderGeometry(r1, r2, h, 20), color, x, y, z, rx, 0, rz);
  const bola = (r, color, x, y, z) => mete(new T.SphereGeometry(r, 18, 12), color, x, y, z);
  // cojín: caja de bordes redondeados
  const blando = (w, h, d, r, color, x, y, z, ry = 0, rz = 0) => {
    const g = new T.BoxGeometry(w, h, d, 8, 8, 8), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), k = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      k.set(T.MathUtils.clamp(v.x, r - w / 2, w / 2 - r), T.MathUtils.clamp(v.y, r - h / 2, h / 2 - r), T.MathUtils.clamp(v.z, r - d / 2, d / 2 - r));
      v.sub(k).normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, k.x + v.x * r, k.y + v.y * r, k.z + v.z * r);
    }
    mete(g, color, x, y, z, 0, ry, rz);
  };
  const PARED = '#7fa39a', BLANCO = '#eee6d6', MADERA = '#9a6238', OSCURA = '#5d3a24';

  // paredes (con hueco para la ventana) y techo
  caja(6, .1, 5, '#e9e2d2', 0, 2.75, 0);
  caja(.1, 2.7, 5, PARED, -3.05, 1.35, 0); caja(.1, 2.7, 5, PARED, 3.05, 1.35, 0); caja(6, 2.7, .1, PARED, 0, 1.35, 2.55);
  caja(2, 2.7, .1, PARED, -2, 1.35, -2.55); caja(2, 2.7, .1, PARED, 2, 1.35, -2.55);
  caja(2, .9, .1, PARED, 0, .45, -2.55); caja(2, .5, .1, PARED, 0, 2.45, -2.55);
  for (const s of [-1, 1]) {
    caja(.03, .12, 5, BLANCO, s * 2.985, .06, 0); caja(.05, .07, 5, BLANCO, s * 2.975, 2.665, 0);
    caja(6, .07, .05, BLANCO, 0, 2.665, s * 2.475);
  }
  caja(6, .12, .03, BLANCO, 0, .06, -2.485); caja(4, .12, .03, BLANCO, -1, .06, 2.485); caja(.85, .12, .03, BLANCO, 2.57, .06, 2.485);

  // ventana
  for (const s of [-1, 1]) caja(.08, 1.4, .14, BLANCO, s * 1, 1.55, -2.52);
  caja(2.16, .08, .14, BLANCO, 0, 2.22, -2.52); caja(1.76, .06, .26, BLANCO, 0, .88, -2.45);
  caja(.05, 1.3, .06, BLANCO, 0, 1.55, -2.54); caja(2, .04, .05, BLANCO, 0, 1.7, -2.54);
  cil(.018, .018, 2.9, OSCURA, 0, 2.38, -2.36, 0, Math.PI / 2); bola(.04, OSCURA, -1.46, 2.38, -2.36); bola(.04, OSCURA, 1.46, 2.38, -2.36);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) cil(.05, .06, 2.2, i % 2 ? '#c4573f' : '#b64c37', s * (.95 + i * .085), 1.27, -2.37 + (i % 2) * .03);
  caja(1.5, .5, .1, BLANCO, 0, .42, -2.42); for (let i = 0; i < 12; i++) caja(.06, .46, .05, '#dcd3c1', -.66 + i * .12, .42, -2.36);

  // sofá, mirando al este
  blando(.95, .32, 2.1, .06, '#3f4f86', -2.48, .27, .35); blando(.26, .85, 2.1, .1, '#3f4f86', -2.84, .5, .35);
  for (const s of [-1, 1]) blando(.95, .58, .24, .09, '#374677', -2.48, .36, .35 + s * 1.07);
  for (const s of [-1, 1]) blando(.72, .2, .92, .08, '#4d5f9c', -2.38, .5, .35 + s * .47);
  blando(.16, .42, .42, .07, '#ffc94d', -2.55, .78, -.3, .2, .3); blando(.16, .4, .4, .07, '#c4573f', -2.56, .77, 1.02, -.25, .3);
  for (const a of [-2.85, -2.1]) for (const b of [-.6, 1.3]) cil(.025, .02, .12, OSCURA, a, .06, b);

  // mesa baja, libros y taza
  caja(.62, .045, 1.1, MADERA, -1.25, .43, .35); caja(.5, .025, .96, MADERA, -1.25, .24, .35);
  for (const a of [-1, 1]) for (const b of [-1, 1]) cil(.025, .018, .42, OSCURA, -1.25 + a * .26, .21, .35 + b * .48);
  caja(.2, .03, .28, '#2f6f73', -1.28, .468, .6, .2); caja(.18, .03, .25, '#d98b3a', -1.27, .498, .6, -.15);
  cil(.042, .036, .09, '#f4efe4', -1.15, .5, .12); mete(new T.TorusGeometry(.026, .008, 8, 14), '#f4efe4', -1.105, .5, .12); cil(.036, .036, .004, '#4a2c1a', -1.15, .543, .12);

  // lámpara de pie
  cil(.15, .16, .03, '#2b2b30', LAMPARA.x, .015, LAMPARA.z); cil(.013, .013, 1.45, '#2b2b30', LAMPARA.x, .74, LAMPARA.z);

  // mueble y tele, al este
  caja(.42, .42, 1.7, MADERA, 2.76, .31, .0); caja(.02, .34, .52, '#b17748', 2.545, .31, -.55); caja(.02, .34, .52, '#b17748', 2.545, .31, 0); caja(.02, .34, .52, '#b17748', 2.545, .31, .55);
  for (const z of [-.55, 0, .55]) bola(.014, '#e7c372', 2.525, .4, z);
  for (const a of [2.6, 2.92]) for (const b of [-.78, .78]) cil(.02, .015, .1, OSCURA, a, .05, b);
  caja(.05, .68, 1.18, '#17171b', 2.82, .93, 0); caja(.16, .02, .5, '#17171b', 2.8, .53, 0); caja(.03, .08, .1, '#17171b', 2.82, .57, 0);

  // planta, en la esquina noreste
  cil(.19, .14, .34, '#c9744a', 2.45, .17, -1.95); cil(.17, .17, .01, '#3b2618', 2.45, .335, -1.95);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4, inc = .28 + .5 * az(), l = .55 + .45 * az(), g = new T.SphereGeometry(1, 8, 6);
    g.scale(.065, l / 2, .012); g.translate(0, l / 2, 0); g.rotateX(inc); g.rotateY(a);
    mete(g, ['#3f8a4d', '#2f7441', '#57a05a'][i % 3], 2.45, .33, -1.95);
  }

  // estantería, al sur
  const ex = -1.25, ez = 2.32;
  caja(1.5, .04, .32, MADERA, ex, 2.0, ez); caja(1.5, 2, .02, OSCURA, ex, 1, 2.475);
  for (const s of [-1, 1]) caja(.04, 2, .32, MADERA, ex + s * .75, 1, ez);
  const lomos = ['#c4573f', '#2f6f73', '#d98b3a', '#3f4f86', '#e7dcc0', '#6c8f55', '#7c4a6b'];
  for (let n = 0; n < 5; n++) {
    const y = .08 + n * .39; caja(1.46, .03, .3, MADERA, ex, y, ez);
    let x = ex - .7; const hueco = n === 3 ? .1 : 9;
    while (x < ex + .62) {
      const w = .025 + az() * .03, h = .2 + az() * .1;
      if (Math.abs(x - ex - hueco) < .17) { x += .05; continue; }
      if (az() < .06) { x += .06; continue; }
      caja(w, h, .2, lomos[az() * 7 | 0], x + w / 2, y + .015 + h / 2, ez + .02); x += w + .003;
    }
  }
  bola(.11, '#3c7fb0', ex + .5, 2.16, ez); cil(.06, .08, .03, OSCURA, ex + .5, 2.035, ez);

  // puerta
  caja(.9, 2.05, .04, '#d9c9a8', 1.55, 1.025, 2.49); for (const y of [.55, 1.45]) caja(.62, .68, .02, '#cbb88f', 1.55, y, 2.465);
  for (const s of [-1, 1]) caja(.08, 2.1, .09, BLANCO, 1.55 + s * .49, 1.05, 2.47); caja(1.06, .08, .14, BLANCO, 1.55, 2.12, 2.45);
  cil(.012, .012, .06, '#d9b45a', 1.2, 1.02, 2.44, Math.PI / 2); caja(.12, .02, .02, '#d9b45a', 1.25, 1.02, 2.41);

  // baúl de juguetes abierto
  const bx = 2.58, bz = 2.05;
  caja(.6, .03, .46, '#8a3f5c', bx, .03, bz); for (const s of [-1, 1]) { caja(.6, .4, .03, '#a84d70', bx, .22, bz + s * .23); caja(.03, .4, .46, '#a84d70', bx + s * .3, .22, bz); }
  caja(.6, .03, .46, '#a84d70', bx, .62, bz + .27, 0, -1.35); bola(.1, '#ffc94d', bx + .16, .15, bz + .09); caja(.13, .13, .13, '#2f6f73', bx - .18, .12, bz + .1, .5);

  // plafón y cable del móvil de planetas
  cil(.2, .17, .07, '#fff3d6', .3, 2.67, .9); cil(.004, .004, .5, '#33333a', 0, 2.45, -1); 

  // marcos
  caja(.03, .62, .82, OSCURA, -2.985, 1.62, .35); caja(.03, .5, .4, OSCURA, 2.985, 1.75, 1.45);

  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const fija = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); fija.castShadow = fija.receiveShadow = true; escena.add(fija);

  const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), mat); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); escena.add(o); return o; };
  const suelo = lienzo(1024, 1024, (x, w, h) => {
    for (let f = 0; f < 8; f++) {
      let u = -az() * 400;
      while (u < w) {
        const l = 300 + az() * 350, t = az();
        x.fillStyle = `hsl(${25 + t * 6} ${38 + t * 8}% ${36 + t * 9}%)`; x.fillRect(u, f * 128, l, 128);
        x.strokeStyle = 'rgba(50,24,8,.13)'; x.lineWidth = 2;
        for (let i = 0; i < 9; i++) { const y = f * 128 + az() * 128; x.beginPath(); x.moveTo(u, y); x.bezierCurveTo(u + l / 3, y + az() * 12 - 6, u + l * .6, y + az() * 12 - 6, u + l, y); x.stroke(); }
        x.fillStyle = 'rgba(30,14,5,.55)'; x.fillRect(u, f * 128, 3, 128); u += l;
      }
      x.fillStyle = 'rgba(30,14,5,.55)'; x.fillRect(0, f * 128, w, 3);
    }
  });
  suelo.wrapS = suelo.wrapT = T.RepeatWrapping; suelo.repeat.set(3, 5 / 1.3); 
  plano(6, 5, new T.MeshLambertMaterial({ map: suelo }), 0, 0, 0, -Math.PI / 2).receiveShadow = true;
  const alfombra = lienzo(512, 512, (x) => {
    for (const [r, k] of [[256, '#e7dcc0'], [240, '#b64c37'], [200, '#e7dcc0'], [188, '#2f6f73'], [120, '#e7dcc0'], [108, '#d98b3a'], [50, '#e7dcc0']]) { x.fillStyle = k; x.beginPath(); x.arc(256, 256, r, 0, 7); x.fill(); }
    x.fillStyle = '#e7dcc0'; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; x.beginPath(); x.arc(256 + 154 * Math.cos(a), 256 + 154 * Math.sin(a), 9, 0, 7); x.fill(); }
  });
  const al = new T.Mesh(new T.CircleGeometry(1.25, 48), new T.MeshLambertMaterial({ map: alfombra })); al.rotation.x = -Math.PI / 2; al.position.set(-.35, .008, .4); al.receiveShadow = true; escena.add(al);

  // vista de la ventana: está lejos, así que con las gafas se nota la profundidad
  const noche = lienzo(1024, 512, (x, w, h) => {
    const d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#0d1236'); d.addColorStop(.7, '#3a3f7d'); d.addColorStop(1, '#8a6a95'); x.fillStyle = d; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,240,${.3 + az() * .7})`; x.fillRect(az() * w, az() * h * .6, 2, 2); }
    x.fillStyle = '#fff4cf'; x.beginPath(); x.arc(610, 120, 34, 0, 7); x.fill(); x.fillStyle = 'rgba(210,195,150,.5)'; for (const [a, b, r] of [[600, 112, 8], [622, 130, 6], [612, 138, 4]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
    x.fillStyle = '#232a58'; x.beginPath(); x.moveTo(0, 400); for (let i = 0; i <= 16; i++) x.lineTo(i * 64, 330 + 40 * Math.sin(i * 1.3) + az() * 20); x.lineTo(w, h); x.lineTo(0, h); x.fill();
    for (let u = 0; u < w;) { const l = 40 + az() * 50, t = 110 + az() * 130; x.fillStyle = '#12152f'; x.fillRect(u, h - t, l, t); x.fillStyle = '#ffd37a'; for (let a = u + 7; a < u + l - 8; a += 13) for (let b = h - t + 10; b < h; b += 17) if (az() < .4) x.fillRect(a, b, 6, 8); u += l + 3; }
  });
  plano(18, 9, new T.MeshBasicMaterial({ map: noche }), 0, 2.2, -10);

  const cuadro = lienzo(512, 384, (x, w, h) => {
    x.fillStyle = '#f0c987'; x.fillRect(0, 0, w, h); x.fillStyle = '#e2703f'; x.beginPath(); x.arc(350, 150, 62, 0, 7); x.fill();
    for (const [y, k, f] of [[190, '#c98b6b', 0], [240, '#7d6a80', 2], [300, '#3f4f86', 4]]) { x.fillStyle = k; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, y + 34 * Math.sin(i / 70 + f) + 14 * Math.sin(i / 31 + f)); x.lineTo(w, h); x.fill(); }
  });
  plano(.74, .54, new T.MeshLambertMaterial({ map: cuadro }), -2.965, 1.62, .35, 0, Math.PI / 2);
  const cohete = lienzo(256, 320, (x) => {
    x.fillStyle = '#232a58'; x.fillRect(0, 0, 256, 320); x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) x.fillRect(az() * 256, az() * 320, 2, 2);
    x.fillStyle = '#f4efe4'; x.beginPath(); x.moveTo(128, 50); x.quadraticCurveTo(190, 130, 160, 220); x.lineTo(96, 220); x.quadraticCurveTo(66, 130, 128, 50); x.fill();
    x.fillStyle = '#c4573f'; x.beginPath(); x.moveTo(96, 170); x.lineTo(60, 240); x.lineTo(100, 220); x.moveTo(160, 170); x.lineTo(196, 240); x.lineTo(156, 220); x.fill();
    x.fillStyle = '#4fa3c7'; x.beginPath(); x.arc(128, 135, 20, 0, 7); x.fill(); x.fillStyle = '#ffc94d'; x.beginPath(); x.moveTo(104, 224); x.lineTo(128, 290); x.lineTo(152, 224); x.fill();
  });
  plano(.34, .44, new T.MeshLambertMaterial({ map: cohete }), 2.965, 1.75, 1.45, 0, -Math.PI / 2);

  // luces
  const techo = new T.PointLight('#ffe2b5', 9, 0, 1.6); techo.position.set(.3, 2.5, .9); techo.castShadow = true; techo.shadow.mapSize.set(512, 512); techo.shadow.camera.near = .2; techo.shadow.camera.far = 8; techo.shadow.bias = -.004; techo.shadow.normalBias = .02; techo.shadow.radius = 3; escena.add(techo);
  const pie = new T.PointLight('#ffb066', 3.2, 0, 1.8); pie.position.set(LAMPARA.x + .1, 1.7, LAMPARA.z + .15); escena.add(pie);
  const luna = new T.PointLight('#7f97ff', 0, 0, 1.6); luna.position.set(.3, 1.9, -2.1); escena.add(luna);
  const amb = new T.HemisphereLight('#fff1dc', '#8a6a58', 1.15); escena.add(amb);
  const matPantalla = new T.MeshBasicMaterial({ color: '#ffdf9e', side: T.DoubleSide });
  const pantalla = new T.Mesh(new T.CylinderGeometry(.13, .21, .27, 28, 1, true), matPantalla); pantalla.position.copy(LAMPARA); escena.add(pantalla);

  // estrellas fosforescentes del techo
  const pts = []; for (let i = 0; i < 90; i++) pts.push((az() - .5) * 5.4, 2.69, (az() - .5) * 4.4);
  const gp = new T.BufferGeometry(); gp.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  const punto = lienzo(64, 64, (x) => { estrella2d(x, 32, 32, 28); x.fillStyle = '#fff'; x.fill(); });
  const fosfo = new T.Points(gp, new T.PointsMaterial({ map: punto, color: '#b9ffb0', size: .11, transparent: true, opacity: 0, depthWrite: false })); escena.add(fosfo);

  // móvil de planetas
  const movil = new T.Group(); movil.position.set(0, 2.1, -1); escena.add(movil);
  const sol = new T.Mesh(new T.SphereGeometry(.13, 24, 16), new T.MeshBasicMaterial({ color: '#ffc040' })); movil.add(sol);
  const planetas = [['#b9a08a', .03, .22, 1.1], ['#e0a45c', .045, .32, .8], ['#4f97d6', .05, .43, .62], ['#d2603f', .038, .53, .5], ['#d9b48a', .09, .68, .34], ['#e6cf9b', .072, .86, .25]].map(([k, r, d, v], i) => {
    const eje = new T.Group(); eje.rotation.y = i * 2.1; movil.add(eje);
    const p = new T.Mesh(new T.SphereGeometry(r, 20, 14), new T.MeshLambertMaterial({ color: k, emissive: k, emissiveIntensity: .18 })); p.position.set(d, -.05 * (i % 3), 0); eje.add(p);
    const b = new T.Mesh(new T.BoxGeometry(d, .004, .004), new T.MeshLambertMaterial({ color: '#33333a' })); b.position.set(d / 2, .16, 0); eje.add(b);
    const hilo = new T.Mesh(new T.BoxGeometry(.003, .16 + .05 * (i % 3), .003), b.material); hilo.position.set(d, .08 - .025 * (i % 3), 0); eje.add(hilo);
    if (i === 5) { const an = new T.Mesh(new T.RingGeometry(.095, .14, 32), new T.MeshLambertMaterial({ color: '#cdb07c', emissive: '#4a3b20', side: T.DoubleSide })); an.rotation.set(-1.25, .2, 0); p.add(an); }
    return [eje, v];
  });

  let luz = 1, meta = 1;
  return {
    solidos: [fija], movil,
    get encendida() { return meta === 1; },
    alterna(v = meta === 0) { meta = v ? 1 : 0; },
    mueve(dt) {
      for (const [eje, v] of planetas) eje.rotation.y += v * dt * .45;
      if (luz !== meta) {
        luz += T.MathUtils.clamp(meta - luz, -dt * 3, dt * 3);
        this.pinta();
      }
    },
    pinta() {
      techo.intensity = 9 * luz; pie.intensity = 3.2 * luz; luna.intensity = 1.6 * (1 - luz); amb.intensity = .16 + .99 * luz;
      matPantalla.color.set('#3a3144').lerp(new T.Color('#ffdf9e'), luz); fosfo.material.opacity = 1 - luz;
    }
  };
}

export function estrella2d(x, cx, cy, r) {
  x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .48 : r; x[i ? 'lineTo' : 'moveTo'](cx + k * Math.cos(a), cy + k * Math.sin(a)); }
  x.closePath();
}
