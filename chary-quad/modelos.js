// Modelos 3D hechos con código: Chari, el quad, la flecha, los puntos de control y el paisaje.
import * as T from "three";
import { azar } from "./fisica.js";
const M4 = () => new T.Matrix4();
export function mat(p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) { return M4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...(typeof s === "number" ? [s, s, s] : s))); }
// junta piezas de colores en una sola malla; el color puede ser una función del centro de cada triángulo
export function junta(piezas, plano = true) {
  const pos = [], nor = [], col = [], c = new T.Color();
  for (const [geo, color, m, facetas = plano] of piezas) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); if (facetas) g.computeVertexNormals();
    const de = typeof color === "function" ? color : null, q = g.attributes.position; if (!de) c.set(color); for (const v of q.array) pos.push(v); for (const v of g.attributes.normal.array) nor.push(v); for (let i = 0; i < q.count; i++) {
      if (de && i % 3 === 0) c.set(de((q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3, (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3));
      col.push(c.r, c.g, c.b);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); return g;
}
export const MATE = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const BRILLO = new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 60, specular: 0x554048 });
const caja = (x, y, z) => new T.BoxGeometry(x, y, z), tubo = (r, h, n = 10, r2 = r) => new T.CylinderGeometry(r2, r, h, n), bola = (r, n = 14) => new T.SphereGeometry(r, n, Math.ceil(n * .7));
const malla = (g, m = MATE) => { const o = new T.Mesh(g, m); o.castShadow = true; return o; };
function perfil(pts, ancho, bisel = .05) {
  const s = new T.Shape(pts.map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, { depth: ancho, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 2 });
  g.translate(0, 0, -ancho / 2); g.rotateY(-Math.PI / 2); return g;
}

export function creaQuad() {
  const grupo = new T.Group(), ROSA = "#EE3F7E", ROSA2 = "#C4215E", GRIS = "#9AA0A8", NEGRO = "#24242A", H = Math.PI / 2;
  const p = [
    [perfil([[1.12, .2], [.72, .45], [.36, .56], [.05, .47], [-.3, .4], [-.78, .44], [-1.2, .6], [-.95, .34], [-.4, .2], [.1, .16], [.7, .12]], .26, .07), ROSA],
    [perfil([[.98, .1], [.55, .22], [.1, .16], [-.35, .2], [-.3, .02], [.3, -.02]], .5, .03), ROSA2],
    [caja(.32, .16, 1.3), NEGRO, mat([0, -.02, 0])], [caja(.44, .28, .5), "#55585F", mat([0, .1, 0])],
    [caja(.36, .09, .78), NEGRO, mat([0, .5, -.42], [.07, 0, 0])],
    [caja(.5, .06, .06), GRIS, mat([0, .12, 1.2])], [caja(.06, .22, .3), GRIS, mat([.2, .08, 1.05])], [caja(.06, .22, .3), GRIS, mat([-.2, .08, 1.05])],
    [tubo(.025, .5, 8), GRIS, mat([0, .68, .36], [-.45, 0, 0])], [tubo(.026, .78, 8), GRIS, mat([0, .87, .27], [0, 0, H])],
    [tubo(.042, .17, 8), NEGRO, mat([.36, .87, .27], [0, 0, H])], [tubo(.042, .17, 8), NEGRO, mat([-.36, .87, .27], [0, 0, H])],
    [tubo(.06, .5, 10, .08), GRIS, mat([.27, .28, -.92], [-H - .15, 0, 0])], [tubo(.045, .02, 10), "#111", mat([.27, .32, -1.18], [-H - .15, 0, 0])],
    [caja(.24, .1, .03), "#C81018", mat([0, .5, -1.16], [.35, 0, 0])],
  ];
  for (const s of [1, -1]) {
    p.push([bola(.085, 10), "#FFF6D0", mat([s * .19, .33, .93], [0, 0, 0], [1, .8, .8])], [caja(.2, .04, .5), GRIS, mat([s * .36, -.13, 0])]);
    for (const [z, a, l] of [[.78, .85, 1.5], [-.78, .6, 1.65]]) {
      p.push([new T.CylinderGeometry(.56, .56, .4, 7, 1, true, a, l), ROSA, mat([s * .6, -.08, z], [0, 0, H])]);
      p.push([caja(.34, .07, .32), ROSA2, mat([s * .28, .35, z], [0, 0, s * .16])]);
    }
  }
  grupo.add(malla(junta(p), BRILLO));
  // suspensión y ruedas
  const g = [[tubo(.4, .3, 20), "#26262B", mat([0, 0, 0], [0, 0, H])], [tubo(.24, .325, 14), "#B9BEC6", mat([0, 0, 0], [0, 0, H])], [tubo(.17, .335, 14), "#5C6068", mat([0, 0, 0], [0, 0, H])], [tubo(.07, .35, 8), "#E4E8EC", mat([0, 0, 0], [0, 0, H])]];
  for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; g.push([caja(.15, .06, .055), "#34343B", mat([i % 2 ? .075 : -.075, Math.cos(a) * .4, Math.sin(a) * .4], [a, 0, 0])]); }
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; g.push([caja(.34, .17, .035), "#E4E8EC", mat([0, Math.cos(a) * .13, Math.sin(a) * .13], [a, 0, 0])]); }
  const geoR = junta(g), ruedas = [], brazos = [], geoB = junta([[tubo(.045, 1, 7), GRIS]]);
  for (let i = 0; i < 4; i++) { const e = new T.Group(), r = malla(geoR); e.rotation.order = "YXZ"; e.add(r); grupo.add(e); ruedas.push(e); const b = malla(geoB); grupo.add(b); brazos.push(b); }

  // Chary: pelo oscuro rizado y recogido, chaleco rosa brillante con ribete fucsia, camisa blanca, vaqueros y zapatillas de casa
  const chari = new T.Group(), PIEL = "#EBB594", PELO = "#2E1B16", FUCSIA = "#D3127F", CAMISA = "#FAF8F6", VAQUERO = "#27355C", z1 = azar(12); chari.position.set(0, .6, -.3); grupo.add(chari);
  const chaleco = (x, y, z) => {
    if (z > 0 && y > .37) { const d = Math.abs(x) - (y - .37) * .62; if (d < -.05) return PIEL; if (d < -.016) return CAMISA; if (d < .014) return FUCSIA; }
    return y < .125 ? FUCSIA : y > .535 ? CAMISA : ["#C465AE", "#D07ABB", "#B4579F", "#E3A2D2"][z1() * 4 | 0];
  };
  const torso = new T.LatheGeometry(new T.SplineCurve([[.178, .05], [.172, .12], [.15, .22], [.166, .32], [.186, .4], [.192, .46], [.16, .52], [.075, .56]].map(q => new T.Vector2(...q))).getPoints(90), 110);
  chari.add(malla(junta([
    [bola(.2), VAQUERO, mat([0, .03, -.02], [0, 0, 0], [1, .72, 1.02])], [torso, chaleco, mat([0, 0, 0], [0, 0, 0], [1, 1, .74])],
    ...[1, -1].flatMap(s => [[bola(.075), CAMISA, mat([s * .175, .475, 0])], [caja(.1, .018, .085), CAMISA, mat([s * .07, .553, .075], [.75, s * .5, s * -.5])], [caja(.05, .06, .13), CAMISA, mat([s * .066, .56, -.02], [0, 0, s * .35])]]),
  ], false)));
  const cabeza = new T.Group(); cabeza.position.set(0, .57, .01); cabeza.scale.setScalar(1.3); chari.add(cabeza);
  const rizos = (n, cx, cy, cz, rx, ry, rz, r0) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, h = 1 - 2 * (i + .5) / n, k = Math.sqrt(1 - h * h); return [bola(r0 * (.8 + z1() * .45), 7), z1() < .3 ? "#472B22" : PELO, mat([cx + Math.cos(a) * k * rx, cy + h * ry, cz + Math.sin(a) * k * rz])]; });
  const cara = [
    [tubo(.048, .13, 12), PIEL, mat([0, 0, 0])], [bola(.125, 22), PIEL, mat([0, .155, .012], [0, 0, 0], [.92, 1.1, .98])], [bola(.07, 14), PIEL, mat([0, .075, .045], [0, 0, 0], [1.02, .75, 1])],
    [bola(.133, 20), PELO, mat([0, .195, -.03], [0, 0, 0], [.98, 1, .98])], ...rizos(22, 0, .335, -.05, .065, .045, .06, .03),
    [bola(.017, 9), "#E5A584", mat([0, .125, .136], [0, 0, 0], [1, .9, 1])],
    [new T.TorusGeometry(.044, .006, 8, 18, 1.7), "#C2475A", mat([0, .13, .122], [.12, 0, Math.PI + .72])],
  ];
  for (const s of [1, -1]) cara.push(
    [bola(.024, 12), "#FFFFFF", mat([s * .045, .163, .113], [0, s * .3, 0], [1, .85, .6])], [bola(.0145, 10), "#4A2B1C", mat([s * .044, .163, .124], [0, 0, 0], [1, 1, .6])], [bola(.005, 6), "#FFFFFF", mat([s * .044 + .005, .169, .133])],
    [caja(.05, .008, .012), "#2B1712", mat([s * .047, .183, .122], [0, s * .35, 0])], [caja(.03, .0085, .01), PELO, mat([s * .036, .209, .121], [0, s * .3, s * .06])], [caja(.028, .007, .01), PELO, mat([s * .062, .2085, .112], [0, s * .55, s * -.22])],
    [bola(.026, 14), "#EDA48F", mat([s * .066, .121, .092], [0, s * .6, 0], [1, .72, .6])], [bola(.026, 9), PIEL, mat([s * .117, .145, .005], [0, 0, 0], [.5, 1, .8])]);
  cabeza.add(malla(junta(cara, false)));
  // rizos sueltos con vida propia: caen por detrás y por su izquierda
  const coleta = new T.Group(); coleta.position.set(.03, .29, -.12); cabeza.add(coleta);
  coleta.add(malla(junta([...rizos(16, .03, -.05, -.02, .06, .075, .04, .03), ...rizos(14, .07, -.16, -.005, .04, .08, .035, .024), ...rizos(4, .085, -.255, .005, .016, .03, .016, .016)], false)));
  const hueso = (r, r2, c) => malla(junta([[tubo(r, 1, 10, r2), c], [bola(r, 10), c, mat([0, -.5, 0], [0, 0, 0], [1, .001, 1])]], false));
  const nudo = (r, c) => malla(junta([[bola(r, 10), c]], false));
  const PASTEL = ["#FFE07A", "#FFB07C", "#9FE0D0", "#FFC2D8", "#C9B8F2", "#D8EE8C"];
  const zapatilla = () => malla(junta([[bola(.1, 12), "#F2604A", mat([0, -.055, .07], [0, 0, 0], [.92, .3, 1.65])],
    ...Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, h = (i + .5) / 46, k = Math.sqrt(1 - h * h); return [bola(.034, 6), PASTEL[i * 7 % 6], mat([Math.cos(a) * k * .08, -.035 + h * .085, .08 + Math.sin(a) * k * .135])]; }),
    ...Array.from({ length: 5 }, (_, i) => [bola(.024, 7), "#F0329A", mat([Math.cos(i * 1.257) * .03, .078, .12 + Math.sin(i * 1.257) * .03], [.3, 0, 0], [1, .5, 1])]), [bola(.015, 7), "#8E1450", mat([0, .092, .12])]], false));
  const huesos = [];
  for (const s of [1, -1]) huesos.push(
    { s, tipo: "brazo", a: hueso(.058, .05, CAMISA), b: hueso(.05, .04, CAMISA), n: nudo(.053, CAMISA), f: nudo(.05, PIEL) },
    { s, tipo: "pierna", a: hueso(.1, .078, VAQUERO), b: hueso(.078, .055, VAQUERO), n: nudo(.08, VAQUERO), f: zapatilla() });
  for (const h of huesos) grupo.add(h.a, h.b, h.n, h.f);
  const Y = new T.Vector3(0, 1, 0), v = new T.Vector3();
  function estira(o, a, b) { v.subVectors(b, a); const l = v.length(); o.position.addVectors(a, b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(Y, v.divideScalar(l)); o.scale.set(1, l, 1); }
  let lat = 0, lev = 0, ade = 0, col = 0; const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), E1 = new T.Vector3(), E2 = new T.Vector3();
  function mueve(c, dt, man) {
    const k = Math.min(1, dt * 8);
    lat += (c.giro * Math.min(1, Math.abs(c.vel) / 9) * 1.5 - lat) * k; lev += ((c.apoyos < 2 ? .2 : 0) + Math.min(.05, Math.abs(c.vel) * .003) * Math.sin(performance.now() * .03) - lev) * k; ade += ((man.turbo && c.usa ? .3 : man.freno ? -.12 : .1) - ade) * k; col += (Math.min(1.1, Math.max(0, c.vel) / 20) - c.v[1] * .05 - col) * k;
    chari.position.set(lat * .16, .6 + Math.max(0, lev), -.3 + lev * .4); chari.rotation.set(.2 + ade, 0, -lat * .45); cabeza.rotation.set(-.2 - ade * .7, lat * .8, lat * .3); coleta.rotation.x = col + Math.sin(performance.now() * .014) * .08;
    chari.updateMatrix();
    for (const h of huesos) {
      if (h.tipo === "brazo") { A.set(h.s * .2, .45, 0).applyMatrix4(chari.matrix); B.set(h.s * .36, .9, .25); E1.addVectors(A, B).multiplyScalar(.5); E1.x += h.s * .11; E1.y -= .07; }
      else { A.set(h.s * .11, .02, .03).applyMatrix4(chari.matrix); B.set(h.s * .36, -.03, -.02); E1.addVectors(A, B).multiplyScalar(.5); E1.x += h.s * .1; E1.z += .33 - lev * .5; E1.y += .14; }
      estira(h.a, A, E1); estira(h.b, E1, B); h.n.position.copy(E1); h.f.position.copy(B);
    }
    ruedas.forEach((r, i) => {
      const s = i % 2 ? -1 : 1, z = i < 2 ? .78 : -.78; r.position.set(s * .64, .05 - c.susp[i], z); r.rotation.y = i < 2 ? c.giro : 0; r.rotation.x = c.rueda[i] % 6.2832;
      A.set(s * .12, -.02, z * .9); E2.copy(r.position); E2.x -= s * .1; estira(brazos[i], A, E2);
    });
  }
  return { grupo, mueve };
}

export function creaFlecha() {
  const s = new T.Shape([[-.72, -.2], [.1, -.2], [.1, -.5], [.85, 0], [.1, .5], [.1, .2], [-.72, .2]].map(p => new T.Vector2(...p)));
  const g = new T.ExtrudeGeometry(s, { depth: .22, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }); g.translate(0, 0, -.11); g.rotateX(Math.PI / 2); g.rotateY(-Math.PI / 2);
  return new T.Mesh(g, new T.MeshPhongMaterial({ color: 0xF0121A, emissive: 0x6A0408, flatShading: true, shininess: 40 }));
}

export function creaArco() {
  const g = new T.Group(), cv = document.createElement("canvas"); cv.width = 1024; cv.height = 160; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const postes = [1, -1].map(s => { const p = []; for (let i = 0; i < 10; i++) p.push([tubo(.24, .8, 12), i % 2 ? "#FFFFFF" : "#E3131B", mat([0, i * .8 - 1.6, 0])]); const m = malla(junta(p)); m.position.x = s * 5.6; g.add(m); return m; });
  const pancarta = new T.Group(), caras = new T.MeshLambertMaterial({ map: tex }), borde = new T.MeshLambertMaterial({ color: 0x3A0B06 });
  const b = new T.Mesh(caja(11.6, 1.8, .2), [borde, borde, borde, borde, caras, caras]); b.castShadow = true; pancarta.add(b); g.add(pancarta);
  const haz = new T.Mesh(new T.CylinderGeometry(6.5, 6.5, 60, 28, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float t;varying vec2 u;void main(){float a=pow(1.-u.y,2.2)*(.38+.12*sin(u.x*50.+t*3.));gl_FragColor=vec4(1.,.36,.08,a);}" }));
  haz.position.y = 28; g.add(haz);
  function texto(tx) {
    const x = cv.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, "#FFE24A"); gr.addColorStop(1, "#F08A12"); x.fillStyle = gr; x.fillRect(0, 0, 1024, 160);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) for (const o of [0, 864]) { x.fillStyle = (i + j) % 2 ? "#fff" : "#1C0F14"; if (j < 4) x.fillRect(o + j * 40, i * 27, 40, 27); }
    x.font = '110px Bungee,"Arial Black",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 14; x.lineJoin = "round"; x.strokeStyle = "#fff"; x.strokeText(tx, 512, 88, 660); x.fillStyle = "#C90F16"; x.fillText(tx, 512, 88, 660); tex.needsUpdate = true;
  }
  return { g, haz, texto, pon(p, alto) { g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(p.tx, p.tz); let top = -1e9; postes.forEach((m, i) => { const s = i ? -5.6 : 5.6, y = alto(p.x + Math.cos(g.rotation.y) * s, p.z - Math.sin(g.rotation.y) * s); m.position.y = y; top = Math.max(top, y); }); top = Math.max(top, alto(p.x, p.z)); pancarta.position.y = top + 5.1; postes.forEach(m => { m.scale.y = 1; m.position.y = top - .6; }); haz.position.y = alto(p.x, p.z) + 26; } };
}

// árboles, cactus, pinos y piedras según el escenario
export function cosasDe(id) {
  const roca = c => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .17 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4 + y * 2); p.setXYZ(i, x * k, y * k * .8, z * k); } return [g, c, mat([0, .42, 0])]; };
  if (id === "desierto") return [junta([
    [tubo(.36, 3.6, 9, .3), "#4F7D45", mat([0, 1.6, 0])], [bola(.3, 9), "#4F7D45", mat([0, 3.4, 0])],
    [tubo(.2, .9, 8), "#4F7D45", mat([.6, 1.7, 0], [0, 0, 1.57])], [tubo(.2, 1.1, 8, .17), "#4F7D45", mat([1, 2.2, 0])], [bola(.2, 8), "#5E8F50", mat([1, 2.75, 0])],
    [tubo(.18, .8, 8), "#4F7D45", mat([-.55, 1.15, 0], [0, 0, 1.57])], [tubo(.18, .9, 8, .15), "#4F7D45", mat([-.9, 1.55, 0])], [bola(.18, 8), "#5E8F50", mat([-.9, 2, 0])], [bola(.14, 7), "#F06A8A", mat([.06, 3.7, 0])]]), junta([roca("#B4623A")])];
  if (id === "nieve") return [junta([[tubo(.24, 1.4, 7), "#5A3B2A", mat([0, .5, 0])],
    ...[[1.9, 2.2, 1.9], [1.5, 1.9, 3.2], [1.05, 1.7, 4.4]].flatMap(([r, h, y]) => [[new T.ConeGeometry(r, h, 9), "#2F5E4E", mat([0, y, 0])], [new T.ConeGeometry(r * .8, h * .8, 9), "#F4F9FC", mat([0, y + h * .16, 0])]])]), junta([roca("#7D8B9C"), [new T.IcosahedronGeometry(.8, 1), "#F4F9FC", mat([0, .82, 0], [0, 0, 0], [1, .5, 1])]])];
  const copa = (r, c, p) => { const g = new T.IcosahedronGeometry(r, 1); return [g, c, mat(p, [r, p[0], 0], [1, .82, 1])]; };
  return [junta([[tubo(.3, 2.6, 7, .2), "#6B4A2E", mat([0, 1, 0], [0, 0, .06])], [tubo(.13, 1.5, 6, .09), "#6B4A2E", mat([.4, 2.3, 0], [0, 0, -.8])],
    copa(1.5, "#66752F", [0, 3.5, 0]), copa(1.05, "#7C8A38", [1.1, 3.1, .4]), copa(1.1, "#586628", [-1, 3, -.3]), copa(.8, "#8C9A42", [.1, 4.4, .3])]), junta([roca("#8C8271")])];
}

// animales: cuerpo, cabeza (con su eje en el cuello) y pata, mirando hacia +z y con el centro del cuerpo en el origen
export function animalDe(id) {
  const r = azar(9), ojos = (x, y, z, t = .028) => [1, -1].flatMap(s => [[bola(t, 7), "#FFFFFF", mat([s * x, y, z])], [bola(t * .62, 6), "#17120F", mat([s * (x + t * .55), y, z + t * .5])]]);
  if (id === "lomas") {
    const lana = Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, h = 1 - 2 * (i + .5) / 34, k = Math.sqrt(1 - h * h); return [new T.IcosahedronGeometry(.15 + r() * .05, 1), i % 3 ? "#F6F0E4" : "#E9E0D0", mat([Math.cos(a) * k * .27, h * .24, Math.sin(a) * k * .42])]; });
    return { cuerpo: junta([[bola(.3), "#E9E0D0", mat([0, 0, 0], [0, 0, 0], [1, .9, 1.45])], ...lana, [bola(.1, 8), "#F6F0E4", mat([0, .05, -.58])]]), cuello: [0, .12, .45], baja: 1.05, pata: junta([[tubo(.045, .46, 7, .055), "#3B302C", mat([0, -.23, 0])]]), patas: [.17, -.24, .27],
      cabeza: junta([[bola(.13, 12), "#3B302C", mat([0, .08, .14], [.5, 0, 0], [.85, .95, 1.35])], ...ojos(.095, .13, .17), ...[1, -1].map(s => [bola(.07, 8), "#3B302C", mat([s * .17, .13, .05], [0, 0, s * -.35], [1.3, .4, .7])]),
        ...Array.from({ length: 7 }, (_, i) => [new T.IcosahedronGeometry(.075, 1), "#F6F0E4", mat([Math.cos(i * .9) * .07, .2 + (i % 2) * .02, .05 + Math.sin(i * .9) * .06])])], false) };
  }
  if (id === "desierto") {
    const manta = (x, y, z) => y < -.02 ? "#7A1F3D" : ["#D8262C", "#F6B021", "#1E8C86", "#F6EAD2"][Math.floor((z + 2) * 13) % 4];
    return { cuerpo: junta([[bola(.32, 16), "#E3C196", mat([0, 0, 0], [0, 0, 0], [.95, .95, 1.6])], [bola(.24, 12), "#EED3AE", mat([0, .08, .36])], [bola(.12, 9), "#EED3AE", mat([0, .14, -.52], [-.5, 0, 0], [.8, 1.2, .8])], [new T.CylinderGeometry(.325, .325, .46, 20, 14, true, Math.PI - 1.75, 3.5), manta, mat([0, .012, -.04], [Math.PI / 2, 0, 0])]], false), cuello: [0, .14, .42], baja: 1.5, pata: junta([[tubo(.05, .78, 8, .085), "#E3C196", mat([0, -.39, 0])], [caja(.1, .06, .13), "#5B4030", mat([0, -.76, .01])]]), patas: [.17, -.24, .32],
      cabeza: junta([[tubo(.13, .62, 10, .095), "#EED3AE", mat([0, .28, .05], [.14, 0, 0])], [bola(.12, 12), "#E3C196", mat([0, .62, .13], [0, 0, 0], [.9, .95, 1.1])], [bola(.075, 10), "#F5E3C8", mat([0, .59, .26], [0, 0, 0], [.9, .8, 1.1])], [bola(.02, 6), "#4A332A", mat([0, .62, .335], [0, 0, 0], [1.4, .8, .6])], ...ojos(.085, .655, .19), ...[1, -1].map(s => [bola(.045, 8), "#E3C196", mat([s * .065, .78, .08], [0, 0, s * -.15], [.7, 2.1, .6])]), ...[0, 1, 2].map(i => [bola(.05, 7), "#EED3AE", mat([(i - 1) * .04, .73, .15])]), [new T.TorusGeometry(.115, .02, 6, 16), "#D8262C", mat([0, .42, .07], [Math.PI / 2 + .14, 0, 0])]], false) };
  }
  const asta = s => [[[.05, .5, .1], [.17, .72, .0]], [[.17, .72, 0], [.24, .98, .06]], [[.17, .72, 0], [.3, .8, .12]], [[.21, .86, .03], [.34, .98, -.05]], [[.1, .6, .05], [.12, .72, .2]]].map(([a, b]) => {
    const A = new T.Vector3(a[0] * s, a[1], a[2]), B = new T.Vector3(b[0] * s, b[1], b[2]), d = B.clone().sub(A), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
    return [tubo(.022, d.length() + .02, 6, .016), "#E2CBA4", new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new T.Vector3(1, 1, 1))]; });
  return { cuerpo: junta([[bola(.3, 16), "#7C5538", mat([0, 0, 0], [0, 0, 0], [.95, 1, 1.7])], [bola(.25, 12), "#D9C6AC", mat([0, .02, .4], [0, 0, 0], [.95, 1.05, .8])], [bola(.09, 8), "#F4EBDD", mat([0, .12, -.52], [-.4, 0, 0], [.8, 1.3, .8])]], false), cuello: [0, .12, .42], baja: 1.35, pata: junta([[tubo(.035, .74, 7, .07), "#5E3F2A", mat([0, -.37, 0])], [caja(.08, .07, .11), "#241A15", mat([0, -.73, .01])]]), patas: [.16, -.22, .34],
    cabeza: junta([[tubo(.15, .42, 10, .1), "#D9C6AC", mat([0, .17, .08], [.45, 0, 0])], [bola(.115, 12), "#7C5538", mat([0, .4, .2], [.25, 0, 0], [.9, .95, 1.25])], [bola(.075, 10), "#A88462", mat([0, .355, .34], [.25, 0, 0], [.9, .85, 1.2])], [bola(.038, 8), "#D8262C", mat([0, .37, .43])], ...ojos(.085, .44, .25), ...[1, -1].map(s => [bola(.05, 8), "#7C5538", mat([s * .15, .46, .1], [0, 0, s * -.4], [1.6, .6, .5])]), ...asta(1), ...asta(-1)], false) };
}
