// Terreno y física del quad. No depende de three.js, así que se puede simular sin navegador.
export const LADO = 289, CELDA = 2.5, MITAD = (LADO - 1) * CELDA / 2;
export const RADIO = .42, RUEDAS = [[.62, .05, .78], [-.62, .05, .78], [.62, .05, -.78], [-.62, .05, -.78]];
const MUELLE = .42, G = 13, BATALLA = 1.56, DT = 1 / 120;
export const VMAX = 25, VTURBO = 34;

export const NIVELES = [
  { id: "lomas", nombre: "Las lomas", semilla: 24, alto: 30, escala: 175, baches: 1.3, agarre: 1.3, ritmo: 10.5 },
  { id: "desierto", nombre: "El desierto", semilla: 53, alto: 24, escala: 120, baches: 1, agarre: 1.12, ritmo: 10.5 },
  { id: "nieve", nombre: "La nevada", semilla: 88, alto: 44, escala: 200, baches: .9, agarre: .78, ritmo: 9.5 },
];

export function azar(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function ruido(semilla) {
  const r = azar(semilla), tabla = Float32Array.from({ length: 4096 }, () => r() * 2 - 1);
  const v = (x, y) => tabla[(x & 63) + (y & 63) * 64];
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y); let u = x - i, w = y - j;
    u = u * u * u * (u * (u * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10);
    return (v(i, j) * (1 - u) + v(i + 1, j) * u) * (1 - w) + (v(i, j + 1) * (1 - u) + v(i + 1, j + 1) * u) * w;
  };
}

export function creaMundo(nivel) {
  const r = azar(nivel.semilla), n = ruido(nivel.semilla * 7 + 1), TOTAL = 14;
  // puntos de control: una vuelta que entra y sale del centro
  const puntos = [];
  for (let i = 0; i < TOTAL; i++) {
    const a = i / TOTAL * Math.PI * 2 + (r() - .5) * .22, d = (i % 2 ? 125 : 215) + r() * 45;
    puntos.push({ x: Math.sin(a) * d, z: Math.cos(a) * d });
  }
  // camino: curva de Catmull-Rom por todos los puntos
  const camino = [], P = i => puntos[(i + TOTAL) % TOTAL];
  for (let i = 0; i < TOTAL; i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    const k = Math.ceil(Math.hypot(c.x - b.x, c.z - b.z) / 2);
    for (let j = 0; j < k; j++) {
      const t = j / k, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      camino.push({ x: f("x"), z: f("z"), tramo: i, t });
    }
  }
  const M = camino.length;
  camino.forEach((c, i) => { const a = camino[(i + M - 1) % M], b = camino[(i + 1) % M], l = Math.hypot(b.x - a.x, b.z - a.z); c.tx = (b.x - a.x) / l; c.tz = (b.z - a.z) / l; });
  puntos.forEach((p, i) => { const c = camino.find(q => q.tramo === i); p.tx = c.tx; p.tz = c.tz; });

  // distancia al camino en cada vértice
  const lejos = new Float32Array(LADO * LADO).fill(99);
  for (const c of camino) {
    const ci = Math.round((c.x + MITAD) / CELDA), cj = Math.round((c.z + MITAD) / CELDA);
    for (let j = Math.max(0, cj - 8); j <= Math.min(LADO - 1, cj + 8); j++) for (let i = Math.max(0, ci - 8); i <= Math.min(LADO - 1, ci + 8); i++) {
      const d = Math.hypot(i * CELDA - MITAD - c.x, j * CELDA - MITAD - c.z), k = j * LADO + i; if (d < lejos[k]) lejos[k] = d;
    }
  }
  const alturas = new Float32Array(LADO * LADO);
  for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
    const x = i * CELDA - MITAD, z = j * CELDA - MITAD, k = j * LADO + i, e = nivel.escala;
    let h = nivel.alto * (n(x / e + 9, z / e + 3) * .72 + n(x / e * 2.1 + 40, z / e * 2.1) * .28);
    h += nivel.baches * n(x / 13, z / 13 + 20) * suave(3, 14, lejos[k]) + .25 * n(x / 8 + 7, z / 8);
    h += suave(285, 360, Math.hypot(x, z)) * 42;
    alturas[k] = h;
  }
  // montículos para saltar, a mitad de tramo y mirando hacia donde se corre
  const saltos = [];
  for (let i = 1; i < TOTAL; i++) if (i % 3) { const c = camino.find(q => q.tramo === i && q.t >= .5); saltos.push({ x: c.x, z: c.z, tx: c.tx, tz: c.tz, alto: 1.9 + r() * 1.1 }); }
  for (const s of saltos) for (let k = 0; k < alturas.length; k++) {
    const x = k % LADO * CELDA - MITAD - s.x, z = Math.floor(k / LADO) * CELDA - MITAD - s.z, u = x * s.tx + z * s.tz, v = Math.abs(x * s.tz - z * s.tx);
    if (u < -13 || u > 7 || v > 8) continue;
    alturas[k] += s.alto * (u < 0 ? suave(-15, 1, u) : 1 - suave(0, 7, u)) * (1 - suave(4.5, 8, v));
  }
  const m = { nivel, puntos, camino, saltos, lejos, alturas };
  // salida llana
  const s = puntos[0], h0 = altura(m, s.x, s.z);
  for (let k = 0; k < alturas.length; k++) { const d = Math.hypot(k % LADO * CELDA - MITAD - s.x, Math.floor(k / LADO) * CELDA - MITAD - s.z); if (d < 26) alturas[k] = h0 + (alturas[k] - h0) * suave(7, 26, d); }
  // obstáculos lejos del camino
  m.cosas = [];
  for (let i = 0; i < 1500 && m.cosas.length < 330; i++) {
    const a = r() * 7, d = Math.sqrt(r()) * 325, x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (lejos[indice(x, z)] < 10 || m.cosas.some(c => Math.hypot(c.x - x, c.z - z) < 5)) continue;
    const tipo = r() < .72 ? 0 : 1, t = .75 + r() * .7;
    m.cosas.push({ x, z, tipo, t, giro: r() * 7, r: tipo ? .95 * t : .38 * t });
  }
  return m;
}
const indice = (x, z) => Math.min(LADO - 1, Math.max(0, Math.round((z + MITAD) / CELDA))) * LADO + Math.min(LADO - 1, Math.max(0, Math.round((x + MITAD) / CELDA)));

// altura exacta sobre los mismos triángulos que se dibujan
export function altura(m, x, z) {
  let u = (x + MITAD) / CELDA, v = (z + MITAD) / CELDA;
  u = Math.min(LADO - 1.001, Math.max(0, u)); v = Math.min(LADO - 1.001, Math.max(0, v));
  const i = Math.floor(u), j = Math.floor(v), k = j * LADO + i, a = m.alturas; u -= i; v -= j;
  return u + v <= 1 ? a[k] + (a[k + 1] - a[k]) * u + (a[k + LADO] - a[k]) * v
    : a[k + LADO + 1] + (a[k + LADO] - a[k + LADO + 1]) * (1 - u) + (a[k + 1] - a[k + LADO + 1]) * (1 - v);
}
export function normal(m, x, z, e = 1.2) {
  const a = altura(m, x - e, z) - altura(m, x + e, z), b = altura(m, x, z - e) - altura(m, x, z + e), l = Math.hypot(a, 2 * e, b);
  return [a / l, 2 * e / l, b / l];
}

const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unidad = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function gira(q, v) { const u = [q[0], q[1], q[2]], t = cruz(u, v).map(x => x * 2); return mas(mas(v, t, q[3]), cruz(u, t)); }
const deshace = (q, v) => gira([-q[0], -q[1], -q[2], q[3]], v);
const porQ = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];

export function creaQuad() { return { p: [0, 0, 0], v: [0, 0, 0], q: [0, 0, 0, 1], w: [0, 0, 0], giro: 0, susp: [.27, .27, .27, .27], rueda: [0, 0, 0, 0], apoyos: 4, aire: 0, volteo: 0, volcado: 0, turbo: .5, usa: false, vel: 0, derrape: 0, golpe: 0, hecho: null, resto: 0 }; }
export function coloca(m, c, x, z, rumbo) {
  const n = normal(m, x, z), a = unidad([n[2], 0, -n[0]]), g = Math.acos(Math.min(1, n[1])), s = Math.sin(g / 2);
  c.q = porQ([a[0] * s, a[1] * s, a[2] * s, Math.cos(g / 2)], [0, Math.sin(rumbo / 2), 0, Math.cos(rumbo / 2)]);
  c.p = [x, altura(m, x, z) + .72, z]; c.v = [0, 0, 0]; c.w = [0, 0, 0]; c.giro = 0; c.aire = c.volteo = c.volcado = 0; c.hecho = null;
}
export const rumbo = c => { const f = gira(c.q, [0, 0, 1]); return Math.atan2(f[0], f[2]); };

const INERCIA = [.5, .55, .4], CUERPO = [[0, 1.25, -.15], [.4, .7, .3], [-.4, .7, .3], [0, .1, 1.1], [0, .35, -1.1]];
// man: { gas, freno, giro (-1..1, + izquierda), turbo }
export function avanza(m, c, man, dt) { c.resto = Math.min(c.resto + dt, .1); while (c.resto >= DT) { c.resto -= DT; paso(m, c, man); } }
function paso(m, c, man) {
  const arriba = gira(c.q, [0, 1, 0]), frente = gira(c.q, [0, 0, 1]), vf = punto(c.v, frente), rapido = Math.hypot(...c.v), mu = m.nivel.agarre;
  let F = [0, -G, 0], T = [0, 0, 0]; const suma = (f, r) => { F = mas(F, f); T = mas(T, cruz(r, f)); };
  const tope = Math.min(.5, 1.05 * mu * G * BATALLA / Math.max(1, vf * vf));
  c.giro += (man.giro * tope - c.giro) * Math.min(1, DT * 9);
  c.usa = !!(man.turbo && c.turbo > 0 && man.gas); if (c.usa) c.turbo = Math.max(0, c.turbo - DT / 2.4);
  const vmax = c.usa ? VTURBO : VMAX; let apoyos = 0, resbala = 0, suelo = [0, 0, 0];
  RUEDAS.forEach((w, i) => {
    const a = gira(c.q, w), A = mas(c.p, a), n = normal(m, A[0], A[2]), cos = punto(arriba, n);
    let d = 9; if (cos > .25) d = (A[1] - altura(m, A[0], A[2])) * n[1] / cos;
    const aprieta = MUELLE + RADIO - d;
    if (aprieta <= 0) { c.susp[i] += (MUELLE - c.susp[i]) * .1; c.rueda[i] += (man.gas ? 30 : Math.max(0, vf) / RADIO) * DT; return; }
    apoyos++; suelo = mas(suelo, n); c.susp[i] = Math.max(.06, d - RADIO);
    const r = mas(a, arriba, -Math.max(0, d)), vc = mas(c.v, cruz(c.w, r));
    const N = Math.min(60, Math.max(0, 22 * aprieta + (aprieta > .34 ? 130 * (aprieta - .34) : 0) - 3.2 * punto(vc, n)));
    suma(n.map(x => x * N), r);
    const g = i < 2 ? c.giro : 0, dir = gira(c.q, [Math.sin(g), 0, Math.cos(g)]), al = unidad(mas(dir, n, -punto(dir, n))), lado = cruz(n, al);
    const vl = punto(vc, lado), va = punto(vc, al), max = mu * (i < 2 ? 1.12 : .98) * N;
    const fl = Math.max(-max, Math.min(max, -vl * 5)); resbala = Math.max(resbala, Math.abs(vl));
    let fa = -va * .035;
    if (man.gas) fa += (c.usa ? 5.8 : 3.7) * Math.max(0, 1 - va / vmax) + (va < 8 ? .8 : 0); else if (!man.freno) fa -= va * .09;
    if (man.freno) fa += va > .6 ? -3.6 : -1.7 * Math.max(0, 1 + va / 7);
    if (!man.gas && !man.freno) fa -= Math.max(-.8, Math.min(.8, va * 1.5));
    fa = Math.max(-max * 1.1, Math.min(max * 1.1, fa));
    suma(mas(lado.map(x => x * fl), al, fa), mas(r, arriba, .5));      // brazo corto: que no vuelque a la primera curva
    c.rueda[i] += va / RADIO * DT;
  });
  c.golpe = 0; let toca = false;
  for (const b of CUERPO) {
    const r = gira(c.q, b), x = mas(c.p, r), n = normal(m, x[0], x[2]), d = (altura(m, x[0], x[2]) - x[1]) * n[1]; if (d <= 0) continue;
    toca = true; const vc = mas(c.v, cruz(c.w, r)), vn = punto(vc, n), f = Math.min(160, Math.max(0, 160 * d - 9 * vn)); c.golpe = Math.max(c.golpe, -vn);
    suma(mas(n.map(q => q * f), mas(vc, n, -vn), -1.1), r);
  }
  const antes = c.apoyos; c.apoyos = apoyos;
  if (apoyos) {
    T = mas(T, cruz(arriba, unidad(suelo)), 5); T = mas(T, c.w, -.55);
    if (!antes && c.aire > .45) c.hecho = { aire: c.aire, vueltas: arriba[1] > .3 ? Math.round(Math.abs(c.volteo) / 6.283) : 0 };
    if (apoyos > 1) c.aire = c.volteo = 0;
  } else {
    c.aire += DT; const wl = deshace(c.q, c.w); c.volteo += wl[0] * DT;
    if (man.freno && !toca) T = mas(T, gira(c.q, [(-6.4 - wl[0]) * 5, 0, 0]));   // echarse atrás: mortal
    else { T = mas(T, cruz(arriba, [0, 1, 0]), 4.5); T = mas(T, c.w, -.9); }
    T = mas(T, [0, man.giro * 1.6, 0]);
  }
  F = mas(F, c.v, -.012 * rapido * .3);
  c.v = mas(c.v, F, DT); const tl = deshace(c.q, T); c.w = mas(c.w, gira(c.q, tl.map((x, i) => x / INERCIA[i])), DT);
  const lw = Math.hypot(...c.w); if (lw > 9) c.w = c.w.map(x => x * 9 / lw);
  c.p = mas(c.p, c.v, DT); const dq = porQ([c.w[0] * DT / 2, c.w[1] * DT / 2, c.w[2] * DT / 2, 0], c.q); c.q = c.q.map((x, i) => x + dq[i]); const l = Math.hypot(...c.q); c.q = c.q.map(x => x / l);
  for (const o of m.cosas) {
    const x = c.p[0] - o.x, z = c.p[2] - o.z, d = Math.hypot(x, z), R = o.r + .75; if (d >= R || d < .001) continue;
    if (c.p[1] > altura(m, o.x, o.z) + (o.tipo ? 1.5 * o.t : 5 * o.t)) continue;
    const nx = x / d, nz = z / d, vn = c.v[0] * nx + c.v[2] * nz; c.p[0] += nx * (R - d); c.p[2] += nz * (R - d);
    if (vn < 0) { c.v[0] -= vn * 1.35 * nx; c.v[2] -= vn * 1.35 * nz; c.golpe = Math.max(c.golpe, -vn); }
  }
  const R = Math.hypot(c.p[0], c.p[2]); if (R > 345) { const nx = c.p[0] / R, nz = c.p[2] / R, vn = c.v[0] * nx + c.v[2] * nz; c.p[0] = nx * 345; c.p[2] = nz * 345; if (vn > 0) { c.v[0] -= vn * nx; c.v[2] -= vn * nz; } }
  c.volcado = arriba[1] < .35 && (toca || apoyos) ? c.volcado + DT : 0;
  c.vel = vf; c.derrape = apoyos ? resbala : 0;
}
