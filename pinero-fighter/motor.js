/* Reglas del combate, sin dibujar nada: se puede simular con node. Un paso = 1/60 s. */
(function (raiz) {
'use strict';
var DATOS = raiz.DATOS || require('./datos.js');
// botones
var IZ = 1, DE = 2, AR = 4, AB = 8, PF = 16, PG = 32, KF = 64, KG = 128, ES = 256, SU = 512, GOLPES = 1008;
var ANCHO = 640, VISTA = 384, VIDA = 1000, SUPER = 1000;
/* Golpes. d daño, t aturdimiento, b aturdimiento al cubrirse, p empuje, alt: 'm' se cubre de pie o agachado, 'b' solo agachado, 'a' solo de pie.
   der: derriba. can: se puede encadenar con un especial. */
var MOV = {
  pf:  {d: 34, t: 15, b: 10, p: 3.0, alt: 'm', can: 1, par: 6},
  pF:  {d: 82, t: 21, b: 14, p: 4.6, alt: 'm', can: 1, par: 10, fuerte: 1},
  kf:  {d: 42, t: 16, b: 11, p: 3.4, alt: 'm', can: 1, par: 7},
  kF:  {d: 92, t: 22, b: 15, p: 5.4, alt: 'm', par: 11, fuerte: 1},
  apf: {d: 30, t: 14, b: 10, p: 3.0, alt: 'm', can: 1, par: 6},
  apF: {d: 90, t: 22, b: 14, p: 3.0, alt: 'm', can: 1, par: 11, fuerte: 1, der: [1.6, 5.2]},
  akf: {d: 32, t: 14, b: 10, p: 3.2, alt: 'b', can: 1, par: 6},
  akF: {d: 74, t: 20, b: 14, p: 3.0, alt: 'b', par: 10, fuerte: 1, der: [1.4, 2.8]},
  sp:  {d: 66, t: 18, b: 12, p: 3.4, alt: 'a', par: 8, aire: 1},
  sk:  {d: 76, t: 20, b: 13, p: 3.8, alt: 'a', par: 9, aire: 1, fuerte: 1},
  lanza: {esp: 1}, super: {esp: 1}, agarra: {d: 120, agarre: 1},
  sube: null, avanza: null
};
/* alto y ag: estatura de pie y agachado; def: cuánto le duelen los golpes; at: fuerza; largo y zan: lo que compensa los brazos cortos.
   A las niñas no se las puede agarrar, y cuando pierden se sientan mareadas. */
var FICHA = {
  pedro:    {alto: 102, ag: 74, ala: 15, paso: 1.75, def: 1.011, at: 0.989, largo: 0, zan: 0},
  chary:    {alto: 98, ag: 72, ala: 14, paso: 1.9, def: 0.984, at: 1.013, largo: 2, zan: .4},
  juanantonio: {alto: 103, ag: 75, ala: 15, paso: 1.75, def: 0.955, at: 1.045, largo: 0, zan: 0},
  javier:   {alto: 101, ag: 73, ala: 14, paso: 1.95, def: 0.964, at: 1.036, largo: 0, zan: 0},
  sergio:   {alto: 103, ag: 75, ala: 15, paso: 1.85, def: 0.968, at: 1.031, largo: 0, zan: 0},
  raquel:   {alto: 97, ag: 71, ala: 14, paso: 1.9, def: 0.976, at: 1.024, largo: 2, zan: .4},
  francis:  {alto: 104, ag: 75, ala: 15, paso: 1.7, def: 1.024, at: 0.974, largo: 0, zan: 0},
  charo:    {alto: 93, ag: 69, ala: 14, paso: 1.8, def: 0.985, at: 1.014, largo: 4, zan: .7},
  abuelo:   {alto: 102, ag: 74, ala: 15, paso: 1.65, def: 1.014, at: 0.981, largo: 0, zan: 0},
  paula:    {alto: 91, ag: 68, ala: 13, paso: 2, def: 1.086, at: 0.917, largo: 7, zan: 1.2, nina: 1},
  mario:    {alto: 75, ag: 58, ala: 12, paso: 2.2, def: 1.008, at: 0.990, largo: 13, zan: 2.2, nina: 1},
  elfi:     {alto: 66, ag: 50, ala: 11, paso: 2.35, def: 1.014, at: 0.983, largo: 20, zan: 2.6, nina: 1},
  rebeca:   {alto: 87, ag: 65, ala: 13, paso: 2, def: 1.058, at: 0.943, largo: 7, zan: 1.1},
  juanma:   {alto: 104, ag: 75, ala: 15, paso: 1.75, def: 0.948, at: 1.053, largo: 0, zan: 0},
  peter:    {alto: 102, ag: 74, ala: 15, paso: 1.7, def: 0.963, at: 1.035, largo: 0, zan: 0},
  lola:     {alto: 97, ag: 71, ala: 14, paso: 1.85, def: 1.006, at: 0.994, largo: 2, zan: .4},
  cristina: {alto: 98, ag: 72, ala: 14, paso: 1.9, def: 1.012, at: 0.985, largo: 2, zan: .4},
  juanan:   {alto: 102, ag: 74, ala: 15, paso: 1.75, def: 0.936, at: 1.065, largo: 0, zan: 0},
  tere:     {alto: 99, ag: 72, ala: 14, paso: 2, def: .94, at: 1.07, largo: 2, zan: .4},
  diana:    {alto: 75, ag: 58, ala: 12, paso: 2.2, def: 1.014, at: 0.996, largo: 13, zan: 2.2, nina: 1},
  celia:    {alto: 77, ag: 59, ala: 12, paso: 2.2, def: 1.02, at: 0.98, largo: 13, zan: 2.2, nina: 1},
  alba:     {alto: 75, ag: 58, ala: 12, paso: 2.2, def: 1.05, at: 0.95, largo: 13, zan: 2.2, nina: 1},
  cintia:   {alto: 86, ag: 66, ala: 13, paso: 2, def: 1.048, at: 0.944, largo: 9, zan: 1.5, nina: 1},
  sara:     {alto: 75, ag: 58, ala: 12, paso: 2.2, def: 1.073, at: 0.938, largo: 13, zan: 2.2, nina: 1}
};
var ARR = {tipo: 'arriba', vx: 1.1, vy: 6.4, d: 116, t: 24, b: 18, p: 2, alt: 'm', par: 11, fuerte: 1, der: [1.6, 6.2], esp: 1, chip: 14, invul: 13, golpes: 1};
var CARRO = {tipo: 'quad', d: 88, t: 24, b: 17, p: 5, alt: 'm', par: 12, fuerte: 1, der: [3, 4], esp: 1, chip: 14, golpes: 1};
var VUELA = {tipo: 'vuela', d: 78, t: 24, b: 17, p: 5, alt: 'm', par: 12, fuerte: 1, der: [2.8, 3.8], esp: 1, chip: 14, golpes: 1};
var GIRA = {tipo: 'gira', gir: [46, 34, 88], d: 68, t: 22, b: 15, p: 3.4, alt: 'm', par: 8, fuerte: 1, der: [2.2, 3.4], esp: 1, chip: 9, golpes: 2, cada: 11};
function con(a, b) { return Object.assign({}, a, b); }
var ESP = {
  pedro:    {sube: con(ARR, {vy: 6.6, d: 126, der: [1.6, 6.4], chip: 16, invul: 14}), avanza: con(GIRA, {gir: [46, 36, 62], d: 72}), onda: {v: 3.7, r: 11, y: 70, d: 78}},
  chary:    {sube: con(ARR, {vx: 1.2, vy: 6.3, d: 112, invul: 12}), avanza: con(CARRO, {d: 92}), onda: {v: 4.1, r: 10, y: 68, d: 70}},
  // pincho de chorizo, carga y puño al cielo
  juanantonio: {sube: con(ARR, {vy: 6.5, d: 118}), avanza: con(CARRO, {v: 5, d: 86}), onda: {v: 4.3, r: 12, y: 67, d: 74}},
  // bola de nieve, tabla de snow y patada al cielo
  javier:   {sube: con(ARR, {vx: 1.2, vy: 6.3, d: 112, invul: 12}), avanza: con(CARRO, {v: 5.4, d: 84}), onda: {v: 3.8, r: 12, y: 68, d: 72}},
  // balonazo, barrida y chilena
  sergio:   {sube: con(ARR, {vx: 1.2, vy: 6.3, d: 112}), avanza: con(CARRO, {v: 4.9, d: 82}), onda: {v: 5, r: 11, y: 34, d: 66, sup: 50}},
  // pulsera, taconazo y olé
  raquel:   {sube: con(ARR, {vx: 1, vy: 6.3, d: 108, gir: [30, 20, 116]}), avanza: con(VUELA, {pie: 1}), onda: {v: 4.2, r: 12, y: 66, d: 68}},
  // robot, giratoria y cohete
  francis:  {sube: con(ARR, {vx: .8, vy: 6.8, d: 116}), avanza: con(GIRA, {gir: [46, 36, 62], d: 70}), onda: {v: 3.4, r: 13, y: 68, d: 76}},
  // zapatilla, carro de la compra y zapatillazo
  charo:    {sube: con(ARR, {vy: 6.4, d: 116}), avanza: con(CARRO, {v: 4.9, d: 86}), onda: {v: 4.8, r: 12, y: 62, d: 72, sup: 58}},
  // jamón, paño de cocina y jamonazo
  abuelo:   {sube: con(ARR, {vy: 6.4, d: 122}), avanza: con(GIRA, {gir: [50, 34, 80], d: 68}), onda: {v: 3.6, r: 14, y: 67, d: 80}},
  // cristal, rueda lateral y remolino de melena
  paula:    {sube: {tipo: 'remolino', gir: [36, 30, 88], d: 40, t: 22, b: 13, p: 1.8, alt: 'm', par: 7, fuerte: 1, der: [2.0, 5.0], esp: 1, chip: 6, invul: 0, golpes: 2, cada: 12}, avanza: {tipo: 'rueda', v: 3.6, vueltas: 0, d: 56, t: 22, b: 15, p: 3, alt: 'm', par: 8, fuerte: 1, der: [2, 3.6], esp: 1, chip: 9, golpes: 2, cada: 10, gir: [36, 6, 86]}, onda: {v: 4, r: 11, y: 62, d: 70, sup: 58}},
  // dinosaurio de peluche, al trote y estrella
  mario:    {sube: con(ARR, {vx: 1.4, vy: 6.1, gr: .24, d: 102, par: 10, chip: 12, invul: 12, der: [1.8, 6], gir: [34, 14, 78]}), avanza: con(CARRO, {v: 5.2, d: 82}), onda: {v: 3.8, r: 12, y: 54, d: 70, sup: 50}},
  // rollo de papel higiénico, cochecito de juguete y caja sorpresa
  elfi:     {sube: con(ARR, {vx: 1.4, vy: 6.4, gr: .25, d: 102, par: 10, chip: 12, invul: 12, der: [1.8, 6], gir: [32, 2, 64]}), avanza: con(CARRO, {v: 5.6, d: 80}), onda: {v: 4.2, r: 12, y: 46, d: 68, sup: 46}},
  // regalo, rueda de nieve y estrella
  rebeca:   {sube: con(ARR, {vx: 1, vy: 6.2, d: 106, gir: [36, 18, 96]}), avanza: {tipo: 'rueda', v: 3.9, vueltas: 1, bajo: 58, d: 60, t: 22, b: 15, p: 3, alt: 'm', par: 8, fuerte: 1, der: [2, 3.4], esp: 1, chip: 9, golpes: 2, cada: 12, gir: [28, 2, 58]}, onda: {v: 3.8, r: 11, y: 61, d: 72, cae: 1, sup: 56}},
  // campanada, carrera de rebajas y puño de las doce
  juanma:   {sube: con(ARR, {vy: 6.5, d: 120}), avanza: con(CARRO, {v: 4.9, d: 84}), onda: {v: 3.3, r: 14, y: 66, d: 74}},
  // corcho, corcho humano y espuma al cielo
  peter:    {sube: con(ARR, {vx: 1.2, vy: 6.3, d: 112}), avanza: VUELA, onda: {v: 5.4, r: 7, y: 68, d: 60, sup: 62}},
  // bola de Navidad, sevillana y olé
  lola:     {sube: con(ARR, {vx: 1, vy: 6.3, d: 108, gir: [30, 20, 116]}), avanza: con(GIRA, {}), onda: {v: 3.5, r: 13, y: 14, d: 70, sup: 30}},
  // las doce uvas, taconazo y melena al viento
  cristina: {sube: {tipo: 'remolino', gir: [44, 30, 100], d: 42, t: 22, b: 13, p: 1.2, alt: 'm', par: 7, fuerte: 1, der: [2.0, 5.0], esp: 1, chip: 7, invul: 5, golpes: 3, cada: 10}, avanza: con(VUELA, {pie: 1}), onda: {v: 4.2, r: 11, y: 66, d: 68}},
  // bola de nieve, trineo y cohete
  juanan:   {sube: con(ARR, {vx: .8, vy: 6.8, d: 116}), avanza: con(CARRO, {v: 5.4, d: 86}), onda: {v: 3.6, r: 12, y: 68, d: 74}},
  // pastillas, venda que rueda por el suelo (otra bala) y jeringazo
  tere:     {sube: con(ARR, {vy: 6.4, d: 114}), avanza: {tipo: 'tira', esp: 1}, onda: {v: 4.6, r: 9, y: 64, d: 66, sup: 60}, onda2: {v: 4.3, r: 11, y: 12, d: 76}},
  // pintalabios, brochazo y purpurina
  diana:    {sube: con(ARR, {vx: 1.4, vy: 6.1, gr: .24, d: 102, p: 2, par: 10, chip: 12, invul: 12, der: [1.8, 6], gir: [38, 16, 76]}), avanza: con(CARRO, {v: 5, d: 82}), onda: {v: 4, r: 10, y: 54, d: 70, sup: 50}},
  // bastón de caramelo, reno de palo y guirnalda de luces
  celia:    {sube: con(ARR, {vx: 1.4, vy: 6.1, gr: .24, d: 102, par: 10, chip: 12, invul: 12, der: [1.8, 6], gir: [38, 16, 76]}), avanza: con(CARRO, {v: 5.3, d: 82}), onda: {v: 4.1, r: 11, y: 54, d: 70, sup: 50}},
  // peluche, bufandazo y zarpazo
  alba:     {sube: con(ARR, {vx: 1.4, vy: 6.1, gr: .24, d: 102, par: 10, chip: 12, invul: 12, der: [1.8, 6], gir: [36, 20, 82]}), avanza: con(GIRA, {gir: [46, 28, 60], d: 64}), onda: {v: 3.6, r: 11, y: 54, d: 70, sup: 50}},
  // corazón, rueda lateral y estrella
  cintia:   {sube: con(ARR, {vx: 1, vy: 6.2, d: 104, der: [1.8, 6], invul: 12, gir: [34, 20, 96]}), avanza: {tipo: 'rueda', v: 3.6, vueltas: 0, d: 62, t: 22, b: 15, p: 3, alt: 'm', par: 8, fuerte: 1, der: [2, 3.6], esp: 1, chip: 9, golpes: 2, cada: 10, gir: [36, 6, 84]}, onda: {v: 3.5, r: 13, y: 58, d: 72, sup: 58}},
  // globo de agua, croqueta y helicóptero
  sara:     {sube: con(ARR, {vx: 1.5, vy: 6, gr: .24, d: 100, par: 10, der: [1.8, 6], chip: 12, invul: 12, gir: [38, 20, 70]}), avanza: {tipo: 'rueda', v: 4.2, vueltas: 1, bajo: 40, d: 60, t: 22, b: 15, p: 3, alt: 'm', par: 8, fuerte: 1, der: [2, 3.4], esp: 1, chip: 9, golpes: 2, cada: 12, gir: [22, 2, 40]}, onda: {v: 3.8, r: 11, y: 58, d: 70, cae: 1, sup: 52}}
};
function golpeDe(f, a) { return ESP[f.quien][a] || MOV[a]; }
function Luchador(i, quien) { this.i = i; this.quien = quien; this.gana = 0; this.sup = 0; this.nuevo(); }
Luchador.prototype.nuevo = function () {
  this.x = this.i ? 400 : 240; this.y = 0; this.vx = 0; this.vy = 0; this.emp = 0; this.dir = this.i ? -1 : 1;
  this.vida = VIDA; this.est = 'libre'; this.an = 'quieto'; this.k = 0; this.t = 0; this.pausa = 0; this.dado = 0; this.dt = 0; this.hist = []; this.ant = 0; this.guarda = 0; this.gt = 0; this.combo = 0; this.dcombo = 0; this.inv = 0; this.reb = 0; this.recien = 0; this.bt = 0; this.vuelta = 0; this.toca = 0; this.ab = 0; this.buf = 0; this.but = 0; this.presa = null;
};
Luchador.prototype.pon = function (an, k) { this.an = an; this.k = k || 0; this.t = 0; };
Luchador.prototype.cuadro = function () { var l = DATOS[this.quien].a[this.an]; return l[Math.min(this.k, l.length - 1)]; };
Luchador.prototype.aire = function () { return this.y > 0; };
Luchador.prototype.caja = function () { // donde se le puede dar
  if (this.inv > 0 || this.est === 'suelo' || this.est === 'levanta' || this.est === 'preso' || this.est === 'fin') return null;
  var a = this.an, F = FICHA[this.quien], h = F.alto, b = 0, w = F.ala, E = this.est === 'ataca' && ESP[this.quien][a];
  if (this.est === 'cae') { b = 22; h = Math.min(80, h - 6); w = 20; }
  else if (E && E.bajo) h = E.bajo;
  else if (this.y > 0) { b = 16; h += 2; if (E && E.tipo === 'vuela' && !E.pie) { b = 34; h = 66; w = 30; } }
  else if (this.ab) h = F.ag;
  var e = this.est === 'ataca' ? 8 : 0;
  return {x0: this.x - w - (this.dir < 0 ? e : 0), x1: this.x + w + (this.dir > 0 ? e : 0), y0: this.y + b, y1: this.y + h};
};
Luchador.prototype.pega = function () { // zona del golpe en este instante
  var c = this.cuadro(); if (this.est !== 'ataca' || c.length < 3 || c[2] === 'sale' || this.an === 'agarra') return null;
  var x = this.x, y = this.y, d = this.dir;
  if (c[2] === 'gira') { var G = golpeDe(this, this.an).gir; return {x0: x - G[0], x1: x + G[0], y0: y + G[1], y1: y + G[2]}; }
  if (c[2] === 'quad') return {x0: d > 0 ? x - 8 : x - 40, x1: d > 0 ? x + 40 : x + 8, y0: y + 4, y1: y + 60};
  var p = c[3], F = FICHA[this.quien], x0 = p[0] > 20 ? 8 : p[0] - 12, x1 = p[0] + 9 + (p[0] > 8 ? F.largo : 0); if (c[2] === 'cab') { x0 = 6; x1 = 58; }
  return {x0: d > 0 ? x + x0 : x - x1, x1: d > 0 ? x + x1 : x - x0, y0: y + p[1] - (this.an === 'sp' || this.an === 'sk' ? 19 : p[1] > 60 ? 17 : 11), y1: y + p[1] + 11};
};
function choca(a, b) { return a && b && a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1; }

function Combate(q1, q2, op) {
  this.f = [new Luchador(0, q1), new Luchador(1, q2)]; this.op = op || {}; this.ronda = 1; this.ev = []; this.inicio();
}
Combate.prototype.inicio = function () {
  this.f[0].nuevo(); this.f[1].nuevo(); this.balas = []; this.tiempo = 99 * 60; this.fase = 'intro'; this.ft = 0; this.para = 0; this.oscuro = 0; this.fin = null; this.lento = 0; this.cam = (ANCHO - VISTA) / 2;
  var s = this; this.f.forEach(function (f) { f.est = 'pose'; f.pon(s.ronda === 1 ? 'intro' : 'quieto'); });
};
Combate.prototype.di = function (t, o) { o = o || {}; o.t = t; this.ev.push(o); };
/* secuencias: 236+puño, 623+puño, 214+patada, mirando a la derecha */
function secuencia(f) {
  var h = f.hist, n = h.length, S = {}, i, u = [];
  for (i = Math.max(0, n - 22); i < n; i++) { var v = h[i]; if (!u.length || u[u.length - 1] !== v) u.push(v); }
  var s = u.join('');
  if (/6.?23$/.test(s)) S.sube = 1;
  if (/23?6[^4]?$/.test(s)) S.lanza = 1;
  if (/21?4[^6]?$/.test(s)) S.avanza = 1;
  return S;
}
function num(f, b) { var a = (b & DE ? 1 : 0) - (b & IZ ? 1 : 0); a *= f.dir; var v = (b & AR ? 1 : 0) - (b & AB ? 1 : 0); return 5 + a + 3 * v; }
Combate.prototype.empieza = function (f, a) {
  f.est = 'ataca'; f.pon(a); f.dado = 0; f.toca = 0; f.vuelta = 0; f.buf = 0; f.bt = 0; f.recien = JUNTOS;
  if (a !== 'sp' && a !== 'sk') f.vx = 0;
  f.ab = a.charAt(0) === 'a' && (a.length === 3) ? 1 : 0; if (MOV[a] && MOV[a].d && f.y === 0 && a !== 'agarra') f.emp += f.dir * FICHA[f.quien].zan;
  var g = golpeDe(f, a); if (g && g.invul) f.inv = g.invul;
  if (g && g.esp) { if (a !== 'super') f.sup = Math.min(SUPER, f.sup + 25); this.di('grito', {i: f.i, a: a}); }
  if (a === 'super') { f.sup = 0; this.oscuro = 34; f.inv = 40; this.di('super', {i: f.i, x: f.x, y: 60}); }
};
Combate.prototype.especial = function (f, a) {
  if ((a === 'lanza' || a === 'avanza' && ESP[f.quien].onda2) && this.balas.some(function (b) { return b.i === f.i; })) return false;
  if (a === 'super' && f.sup < SUPER) return false;
  this.empieza(f, a); return true;
};
Combate.prototype.ordena = function (f, r, b, nue) { // decide qué golpe sale; b = mantenidos, nue = recién pulsados
  var n = num(f, b), aire = f.y > 0, S;
  if (!nue) return false;
  if (aire) { if (f.est !== 'salto' || f.pegado) return false; if (nue & (PF | PG)) { f.pegado = 1; this.empieza(f, 'sp'); return true; } if (nue & (KF | KG)) { f.pegado = 1; this.empieza(f, 'sk'); return true; } return false; }
  var can = f.est === 'ataca', g = can && MOV[f.an];
  if (can && !(g && g.can && f.dado)) return false;
  if (((nue & SU) || ((b & PG) && (b & KG) && (nue & (PG | KG)))) && f.sup >= SUPER) return this.especial(f, 'super');
  S = secuencia(f);
  if (nue & (PF | PG)) { if (S.sube && this.especial(f, 'sube')) return true; if (S.lanza && this.especial(f, 'lanza')) return true; }
  if ((nue & (KF | KG)) && S.avanza && this.especial(f, 'avanza')) return true;
  if (nue & (ES | SU)) return this.especial(f, n <= 3 ? 'sube' : n % 3 === 0 || n % 3 === 1 ? 'avanza' : 'lanza');
  if (can) return false;
  if (n <= 3) { this.empieza(f, nue & PF ? 'apf' : nue & PG ? 'apF' : nue & KF ? 'akf' : 'akF'); return true; }
  if ((nue & PG) && n !== 5 && !FICHA[r.quien].nina && Math.abs(f.x - r.x) < 40 && r.y === 0 && (r.est === 'libre' || r.est === 'ataca')) { this.empieza(f, 'agarra'); return true; }
  this.empieza(f, nue & PF ? 'pf' : nue & PG ? 'pF' : nue & KF ? 'kf' : 'kF'); return true;
};
Combate.prototype.golpea = function (a, v, g, o) { // a pega a v con g; o = {x, y, bala}
  var b = v.but, n = num(v, b), atras = o.dir ? ((b & (o.dir > 0 ? DE : IZ)) !== 0) : false, abajo = (b & AB) !== 0, libre = (v.est === 'libre' || v.est === 'cubre') && v.y === 0, cub;
  if (this.op.entreno && v.i === 1 && this.op.cubre) { atras = true; abajo = g.alt === 'b'; }
  cub = libre && atras && !(g.alt === 'b' && !abajo) && !(g.alt === 'a' && abajo);
  olvida(v); a.dado = cub ? 1 : 2; this.para = Math.max(this.para, cub ? 6 : g.par); a.sup = Math.min(SUPER, a.sup + (cub ? g.d * .35 : g.d * .75));
  if (cub) {
    v.est = 'cubre'; v.gt = g.b; v.ab = abajo ? 1 : 0; v.pon(abajo ? 'cubre_ag' : 'cubre'); v.emp = o.dir * (g.p + 1); v.vx = 0; if (g.chip) v.vida = Math.max(1, v.vida - g.chip);
    this.di('cubre', {x: o.x, y: o.y, dir: o.dir}); return;
  }
  var sigue = v.est === 'dolor' || v.est === 'cae'; if (!sigue) { v.combo = 0; v.dcombo = 0; }
  v.combo++; var d = Math.round(g.d * FICHA[a.quien].at * FICHA[v.quien].def * Math.max(.35, 1 - .13 * (v.combo - 1))); if (v.est === 'ataca') { d = Math.round(d * 1.2); this.di('contra', {i: a.i}); }
  v.dcombo += d; v.vida = Math.max(0, v.vida - d); v.sup = Math.min(SUPER, v.sup + d * .45); if (this.op.entreno) { v.curar = 60; }
  this.di('golpe', {x: o.x, y: o.y, dir: o.dir, fuerte: g.fuerte || 0, i: v.i, combo: v.combo, esp: g.esp || 0}); if (v.combo > 1) this.di('combo', {i: a.i, n: v.combo, d: v.dcombo});
  v.dir = -o.dir; v.presa = null;
  var ko = v.vida <= 0;
  if (ko || g.der || v.y > 0) {
    var z = g.der || (ko ? [2.6, 4.4] : [1.7, 3.4]); if (ko) { z = [Math.max(2.4, z[0]), Math.max(4.4, z[1])]; }
    v.est = 'cae'; v.vx = o.dir * z[0]; v.vy = z[1] * (v.combo > 4 ? .75 : 1); v.y = Math.max(v.y, 1); v.reb = 0; v.emp = 0; v.pon('cae'); v.ab = 0;
    if (v.combo > 6) v.inv = 60;
  } else { v.est = 'dolor'; v.gt = g.t; v.emp = o.dir * g.p; v.vx = 0; v.pon(v.ab ? 'dolor_ag' : (o.y - v.y < 64 ? 'dolor_b' : 'dolor_a')); }
  if (ko) this.acaba(a, v);
};
Combate.prototype.acaba = function (g, p) { if (this.fase !== 'pelea' || this.op.entreno) return; this.fase = 'ko'; this.ft = 0; this.fin = {gana: g ? g.i : -1, tipo: 'ko'}; this.lento = 70; this.di('ko'); };
/* Pulsaciones guardadas: solo la última, y muy poco rato. No se guarda nada mientras le pegan, está en el suelo o se levanta,
   ni lo que se aprieta a la vez que el golpe que ya está saliendo (aporrear cinco botones da un golpe, no cinco). */
var GUARDA = 5, JUNTOS = 9;
function anota(f, nue) { var no = f.est === 'dolor' || f.est === 'cae' || f.est === 'suelo' || f.est === 'levanta' || f.est === 'preso' || f.est === 'cubre' || f.est === 'fin'; if (no) olvida(f); else if (nue && f.recien <= 0) { f.buf = nue; f.bt = GUARDA; } if (f.recien > 0) f.recien--; }
function olvida(f) { f.buf = 0; f.bt = 0; f.hist = []; }
Combate.prototype.mueve = function (f, r, b) {
  var nue = b & ~f.ant & GOLPES, n = num(f, b), an = DATOS[f.quien].a, c, g, j = this.fase === 'pelea';
  f.ant = b; f.but = b; f.hist.push(n); if (f.hist.length > 40) f.hist.shift();
  if (f.inv > 0) f.inv--;
  if (f.bt > 0) f.bt--; else f.buf = 0; anota(f, nue);
  // avanzar la animación
  f.t++; c = an[f.an][Math.min(f.k, an[f.an].length - 1)]; var cambia = false;
  if (f.t >= c[1]) { f.t = 0; f.k++; cambia = true; }
  var fin = f.k >= an[f.an].length;
  switch (f.est) {
  case 'pose': if (fin) { f.k = f.an === 'gana' ? 2 : f.an === 'quieto' ? 0 : an[f.an].length - 1; } break;
  case 'libre': case 'cubre':
    if (f.est === 'cubre') { if (--f.gt <= 0) { f.est = 'libre'; f.pon(f.ab ? 'agacha' : 'quieto', f.ab ? 1 : 0); } else { if (fin) f.k = an[f.an].length - 1; break; } }
    f.dir = f.x < r.x ? 1 : f.x > r.x ? -1 : f.dir; if (!j) b = 0, n = 5;
    if (j && f.buf && this.ordena(f, r, b, f.buf)) return;
    if (n >= 7) { f.est = 'presalto'; f.gt = 4; f.sx = n - 8; f.ab = 0; f.pon('salta'); f.vx = 0; break; }
    if (n <= 3) { f.vx = 0; if (!f.ab) { f.ab = 1; f.pon('agacha'); } if (f.k > 1) f.k = 1;
      if (this.amenaza(f, r) && n === 1) f.pon('cubre_ag'); else if (f.an === 'cubre_ag') f.pon('agacha', 1); break; }
    f.ab = 0;
    if (n === 4 && this.amenaza(f, r)) { f.vx = 0; if (f.an !== 'cubre') f.pon('cubre'); if (fin) f.k = 0; break; }
    if (n === 6 || n === 4) { f.vx = f.dir * FICHA[f.quien].paso * (n === 6 ? 1 : -.8); if (f.an !== 'anda') f.pon('anda'); f.atras = n === 4; } else { f.vx = 0; if (f.an !== 'quieto') f.pon('quieto'); }
    if (f.k >= an[f.an].length) f.k = 0; break;
  case 'presalto': if (--f.gt <= 0) { f.est = 'salto'; f.y = .1; f.vy = 6.1; f.vx = f.sx * f.dir * 2.15; f.pegado = 0; f.pon('salta', 1); this.di('salto', {x: f.x}); } break;
  case 'salto': if (fin) f.k = an[f.an].length - 1; if (j && f.buf) this.ordena(f, r, b, f.buf); break;
  case 'dolor': if (fin) f.k = an[f.an].length - 1; if (--f.gt <= 0) { f.est = 'libre'; f.combo = 0; f.pon(f.ab ? 'agacha' : 'quieto', f.ab ? 1 : 0); } break;
  case 'cae': if (fin) f.k = 1; if (f.vy < .5) f.k = 1; break;
  case 'suelo': if (fin) f.k = 1; if (--f.gt <= 0) { if (f.vida <= 0) { f.est = 'fin'; break; } f.est = 'levanta'; f.combo = 0; f.pon('levanta'); } break;
  case 'levanta': if (fin) { f.est = 'libre'; f.inv = 10; f.pon('quieto'); } break;
  case 'fin': f.k = an.suelo.length > 2 ? 2 + (this.ft >> 4 & 1) : 1; break;
  case 'preso': break;
  case 'ataca':
    if (j && f.buf && f.dado && f.y === 0 && this.ordena(f, r, b, f.buf)) return;
    g = golpeDe(f, f.an);
    if (cambia && !fin) {
      c = an[f.an][f.k];
      if (c[2] && an[f.an][f.k - 1][2] !== c[2] && c[2] !== 'sale') this.di('aire', {fuerte: g.fuerte});
      if (c[2] === 'sale') {
        var E = ESP[f.quien], a2 = f.an === 'avanza', o = a2 ? E.onda2 : E.onda, s = f.an === 'super';
        this.balas.push({i: f.i, quien: f.quien, x: f.x + f.dir * 46, y: s ? o.sup || 62 : o.y, dir: f.dir, vy: o.cae && !s ? 1.3 : 0, cae: s ? 0 : o.cae, v: s ? 4.4 : o.v, r: s ? 26 : o.r, d: s ? 74 : o.d, g: s ? 5 : 1, s: s ? 1 : 0, a: a2 ? 1 : 0, t: 0, esp: 0}); this.di('lanza', {i: f.i, s: s, a: a2, x: f.x + f.dir * 40, y: 66}); if (s) f.emp = -f.dir * 3;
      }
      if (f.an === 'agarra') {
        if (f.k === 1) { if (Math.abs(f.x - r.x) < 44 && r.y === 0 && r.est !== 'suelo' && r.est !== 'levanta' && r.est !== 'cae' && r.inv <= 0 && this.fase === 'pelea') { r.est = 'preso'; r.pon('dolor_a'); r.vx = r.emp = 0; olvida(r); r.dir = -f.dir; f.presa = r; this.di('agarre', {x: r.x, y: 70}); } }
        if (f.k === 2 && !f.presa) { f.pon('agarra', 4); }
        if (f.k === 3 && f.presa) { var v = f.presa; f.presa = null; v.combo = 0; v.est = 'libre'; v.x = f.x - f.dir * 14; v.y = 30; v.but = 0; this.golpea(f, v, {d: MOV.agarra.d, par: 10, der: [3.2, 3.2], fuerte: 1, alt: 'x'}, {x: v.x, y: 60, dir: -f.dir}); }
      }
      if (g.tipo === 'arriba' && f.k === 2) { f.y = Math.max(f.y, .1); f.vy = g.vy; f.vx = f.dir * g.vx; f.ab = 0; }
      if (g.tipo === 'quad') { if (f.k === 1) this.di('quad', {i: f.i}); if (f.k === 2) f.vx = f.dir * (g.v || 5.2); if (f.k === 7) { if (!f.dado && f.vuelta < 2) { f.k = 3; f.vuelta++; } else f.vx = f.dado ? -f.dir : f.dir * 2; } if (f.k === 8) f.vx = 0; }
      if (g.tipo === 'rueda') { if (f.k === 1) f.vx = f.dir * g.v; if (f.k === 9) { if (f.vuelta < g.vueltas && !(f.dado && f.gn >= g.golpes)) { f.k = 1; f.vuelta++; } else f.vx = 0; } }
      if (g.tipo === 'gira') { if (f.k === 1 && !f.vuelta) { f.y = .1; f.vy = 3.9; f.vx = f.dir * 3; } if (f.k === 7) { f.k = 1; f.vuelta++; } }
      if (g.tipo === 'vuela' && f.k === 2) { f.y = 2; f.vy = 1.7; f.vx = f.dir * 4.8; }
      if (g.tipo === 'remolino') { if (f.k === 7 && f.vuelta < 1) { f.k = 1; f.vuelta++; } f.vx = f.k >= 1 && f.k < 7 ? f.dir * 1.5 : 0; }
    }
    if (fin) { if (f.y > 0) { f.k = an[f.an].length - 1; break; } f.est = 'libre'; f.vx = 0; f.pon(f.ab ? 'agacha' : 'quieto', f.ab ? 1 : 0); }
    if (f.presa) { f.presa.x += (f.x + f.dir * (f.k > 1 ? 8 : 26) - f.presa.x) * .35; f.presa.y = f.k > 1 ? Math.min(30, f.presa.y + 5) : 0; }
    break;
  }
};
Combate.prototype.amenaza = function (f, r) { // ¿merece la pena enseñar la guardia?
  if (r.est === 'ataca' && Math.abs(f.x - r.x) < 105) return true;
  return this.balas.some(function (b) { return b.i !== f.i && Math.abs(b.x - f.x) < 90 && (f.x - b.x) * b.dir > 0; });
};
Combate.prototype.fisica = function (f) {
  if (f.est === 'preso') return;
  var gr = .29; if (f.est === 'ataca') { var g = ESP[f.quien][f.an]; if (g) gr = g.gr || {gira: .22, vuela: .12}[g.tipo] || .27; }
  f.x += f.vx + f.emp; f.emp *= .84; if (Math.abs(f.emp) < .08) f.emp = 0;
  if (f.y > 0) {
    f.vy -= gr; f.y += f.vy;
    if (f.y <= 0) {
      f.y = 0; f.vy = 0;
      if (f.est === 'salto' || (f.est === 'ataca' && (f.an === 'sp' || f.an === 'sk'))) { f.est = 'libre'; f.vx = 0; f.pon('agacha'); f.ab = 0; f.an = 'quieto'; this.di('polvo', {x: f.x}); }
      else if (f.est === 'cae') { this.di('suelo', {x: f.x}); if (!f.reb) { f.reb = 1; f.y = .5; f.vy = 2; f.vx *= .5; } else { f.est = 'suelo'; f.vx = 0; f.gt = 20; f.pon('suelo'); } }
      else if (f.est === 'ataca') { f.est = 'dolor'; f.gt = f.dado === 2 ? 8 : f.an === 'avanza' ? 24 : 19; f.combo = 0; f.ab = 1; f.vx = 0; f.pon('agacha'); this.di('polvo', {x: f.x}); }
    }
  }
};
Combate.prototype.paso = function (b0, b1) {
  this.ev.length = 0; var A = this.f[0], B = this.f[1], s = this, f = this.f, i; this.ft++;
  if (this.oscuro > 0) { this.oscuro--; A.ant = b0; B.ant = b1; return this.ev; }
  if (this.para > 0) { // parón del impacto: se guardan las pulsaciones
    this.para--; [b0, b1].forEach(function (b, i) { var q = f[i], n = b & ~q.ant & GOLPES; q.ant = b; q.hist.push(num(q, b)); anota(q, n); }); return this.ev;
  }
  if (this.lento > 0) { this.lento--; if (this.lento % 3) return this.ev; }
  if (this.fase !== 'pelea') { b0 = b1 = 0; }
  this.mueve(A, B, b0); this.mueve(B, A, b1); this.fisica(A); this.fisica(B);
  // que no se atraviesen
  var alt = Math.abs(A.y - B.y), solido = function (q) { return q.est !== 'suelo' && q.est !== 'fin' && q.est !== 'preso' && q.est !== 'cae' && q.est !== 'levanta'; };
  if (alt < 70 && solido(A) && solido(B)) { var d = B.x - A.x, m = 27 - Math.abs(d); if (m > 0) { var q = d === 0 ? (A.dir > 0 ? 1 : -1) : d > 0 ? 1 : -1; A.x -= q * m / 2; B.x += q * m / 2; } }
  var izq = this.cam + 16, der = this.cam + VISTA - 16; f.forEach(function (q, k) { var o = f[1 - k], x = q.x; q.x = Math.max(izq, Math.min(der, q.x)); if (x !== q.x && q.emp && q.y === 0 && o.est === 'ataca' && o.y === 0) o.x += (q.x - x) * .8; });
  if (alt < 70 && solido(A) && solido(B)) { var e = 27 - Math.abs(B.x - A.x); if (e > 0) { if (A.x <= izq + 1 || A.x >= der - 1) B.x += (B.x >= A.x ? 1 : -1) * e; else if (B.x <= izq + 1 || B.x >= der - 1) A.x += (A.x >= B.x ? 1 : -1) * e; } f.forEach(function (q) { q.x = Math.max(16, Math.min(ANCHO - 16, q.x)); }); }
  var c = Math.max(0, Math.min(ANCHO - VISTA, (A.x + B.x) / 2 - VISTA / 2)); this.cam += (c - this.cam) * .14; var mx = Math.max(A.x, B.x) - VISTA + 16, mn = Math.min(A.x, B.x) - 16; if (mx <= mn) this.cam = Math.max(mx, Math.min(mn, this.cam));
  // golpes cuerpo a cuerpo
  var L = []; f.forEach(function (a, i) { var v = f[1 - i], g = golpeDe(a, a.an), z = a.pega(); if (a.toca > 0) a.toca--; if (!z || !g || !v.caja()) return; if (a.dado && !(g.golpes && a.gn < g.golpes && a.toca <= 0)) return; var h = v.caja(); if (choca(z, h)) L.push([a, v, g, {x: (Math.max(z.x0, h.x0) + Math.min(z.x1, h.x1)) / 2, y: (Math.max(z.y0, h.y0) + Math.min(z.y1, h.y1)) / 2, dir: v.x === a.x ? a.dir : v.x > a.x ? 1 : -1}]); });
  if (this.fase === 'pelea') L.forEach(function (l) {
    var a = l[0], g = l[2]; if (!a.dado) a.gn = 0; a.gn++; a.toca = g.cada || 0; if (g.golpes > 1 && a.gn < g.golpes && g.tipo === 'remolino') g = Object.assign({}, g, {der: null, p: .6}); s.golpea(a, l[1], g, l[3]);
    if (g.tipo === 'quad') { a.pon('avanza', 7); a.vx = -a.dir; } else if (g.tipo === 'vuela') { a.vx = -a.dir * 1.3; a.vy = 2.6; } else if (!g.esp && a.y === 0 && (l[1].x <= izq + 2 || l[1].x >= der - 2)) a.emp = -l[3].dir * g.p * .7;
  });
  // ondas y ventoleras
  this.balas = this.balas.filter(function (b) {
    b.t++; if (b.esp > 0) { b.esp--; b.x += b.dir * .5; } else b.x += b.dir * b.v; if (b.cae) { b.vy -= .07; b.y += b.vy; if (b.y < 8) { s.di('plof', {x: b.x, y: 6, q: b.quien}); return false; } }
    var v = f[1 - b.i], h = v.caja(), z = {x0: b.x - b.r, x1: b.x + b.r, y0: b.y - b.r * 1, y1: b.y + b.r};
    if (v.est === 'ataca' && (ESP[v.quien][v.an] || {}).tipo === 'remolino' && !b.s && choca(z, v.pega())) { s.di('chocan', {x: b.x, y: b.y}); return false; }
    if (s.fase === 'pelea' && b.esp <= 0 && choca(z, h)) { b.g--; b.esp = 7; var ult = b.g <= 0; s.golpea(f[b.i], v, {d: b.d, t: 24, b: 16, p: b.s ? 2 : 4.4, alt: 'm', par: b.s ? 5 : 9, fuerte: 1, esp: 1, chip: b.s ? 9 : 12, der: b.s && ult ? [3.2, 5] : null}, {x: v.x - b.dir * 10, y: b.y, dir: b.dir}); if (ult) return false; }
    return b.x > s.cam - 40 && b.x < s.cam + VISTA + 40;
  });
  if (this.balas.length > 1) { var P = this.balas.filter(function (b) { return b.i === 0; })[0], Q = this.balas.filter(function (b) { return b.i === 1; })[0]; if (P && Q && Math.abs(P.x - Q.x) < P.r + Q.r && Math.abs(P.y - Q.y) < P.r + Q.r + 14) { s.di('chocan', {x: (P.x + Q.x) / 2, y: 68}); var p = P.g, q2 = Q.g; P.g -= q2; Q.g -= p; this.balas = this.balas.filter(function (b) { return b.g > 0; }); } }
  // marcha del asalto
  if (this.fase === 'intro' && this.ft >= (this.ronda === 1 ? 165 : 125)) { this.fase = 'pelea'; this.ft = 0; f.forEach(function (q) { q.est = 'libre'; q.pon('quieto'); }); this.di('empieza'); }
  else if (this.fase === 'pelea') {
    if (this.op.entreno) { f.forEach(function (q) { if (q.curar > 0 && q.est === 'libre') { if (--q.curar <= 0) { q.vida = VIDA; } } if (q.vida <= 0 && q.est === 'libre') q.vida = 1; q.sup = Math.max(q.sup, q.i === 0 ? SUPER : 0); }); f.forEach(function (q) { if (q.vida <= 0) q.vida = 1; }); }
    else if (--this.tiempo <= 0) { this.fase = 'ko'; this.ft = 0; this.fin = {gana: A.vida === B.vida ? -1 : A.vida > B.vida ? 0 : 1, tipo: 'tiempo'}; this.di('tiempo'); }
  } else if (this.fase === 'ko') {
    var quieto = f.every(function (q) { return q.est === 'fin' || q.est === 'libre' || q.est === 'pose'; });
    if ((this.ft > 150 && quieto) || this.ft > 420) {
      this.fase = 'gana'; this.ft = 0; var g = this.fin.gana; this.balas = []; if (g < 0) { A.gana++; B.gana++; } else f[g].gana++;
      f.forEach(function (q, k) { if (q.est === 'fin') return; q.est = 'pose'; q.vx = 0; q.y = 0; q.pon(k === g ? 'gana' : 'triste'); }); this.di('gana', {i: g, perfecto: g >= 0 && f[g].vida === VIDA});
    }
  } else if (this.fase === 'gana' && this.ft > 190) {
    var x = A.gana >= 2, y = B.gana >= 2; if (x && y && A.gana === B.gana) { A.gana = B.gana = 1; x = y = false; }
    if (x || y) { this.fase = 'acabado'; this.ganador = x ? 0 : 1; this.di('acabado'); } else { this.ronda = Math.min(3, this.ronda + 1); this.inicio(); this.di('ronda'); }
  }
  return this.ev;
};
/* Rival automático: mira la situación y pulsa los mismos botones que una persona. nivel 0-2 */
function Rival(i, nivel) { this.i = i; this.n = nivel; this.q = []; this.t = 20; this.man = 0; this.mt = 0; this.visto = null; this.cub = 0; }
Rival.prototype.piensa = function (C) {
  var f = C.f[this.i], r = C.f[1 - this.i], n = this.n, A = Math.random, d = Math.abs(f.x - r.x), ad = f.x < r.x ? DE : IZ, at = ad === DE ? IZ : DE, s = this;
  if (C.fase !== 'pelea') { this.q = []; this.man = 0; return 0; }
  if (this.q.length) return this.q.shift();
  function sec() { for (var k = 0; k < arguments.length; k += 2) for (var j = 0; j < arguments[k + 1]; j++) s.q.push(arguments[k]); return s.q.shift(); }
  var listo = f.est === 'libre' || f.est === 'cubre';
  // reaccionar: cada ataque del otro se decide una sola vez
  var cla = r.est === 'ataca' ? r.an + '/' + r.serie : null; if (r.est === 'ataca' && r.k === 0 && r.t <= 1) r.serie = (r.serie || 0) + 1;
  if (r.est === 'ataca' && d < 110 && this.visto !== r.serie) { this.visto = r.serie; this.cub = A() < [.22, .5, .78][n] ? 26 : 0; this.baja = /^ak/.test(r.an) ? A() < .75 : A() < .35; if (r.y > 0) this.baja = false; }
  var bala = C.balas.filter(function (b) { return b.i !== f.i && (f.x - b.x) * b.dir > 0; })[0];
  if (bala && bala !== this.bala) { this.bala = bala; this.plan = A() < [.35, .65, .9][n] ? (A() < .5 && !bala.s ? 'salta' : 'cubre') : ''; }
  if (bala && listo) { var db = Math.abs(bala.x - f.x); if (this.plan === 'salta' && db < 74 && db > 40) { this.plan = ''; return sec(AR | ad, 6, 0, 16, A() < .6 ? KG : 0, 3, 0, 8); } if (this.plan === 'cubre' && db < 85) return at; if (this.plan) return 0; }
  if (this.cub > 0) { this.cub--; if (r.est === 'ataca' || f.est === 'cubre') return at | (this.baja ? AB : 0); if (n > 0 && listo && d < 62) { this.cub = 0; return sec(A() < .5 ? PF : AB | KF, 3, 0, 2); } this.cub = 0; }
  // seguir el combo si ha acertado
  if (f.est === 'ataca' && f.dado === 2 && MOV[f.an] && MOV[f.an].can && f.serieC !== f.an) { f.serieC = f.an; if (A() < [.08, .4, .75][n]) { if (f.sup >= SUPER && A() < .6) return sec(SU, 3); return sec(A() < .4 ? ES : A() < .5 ? ES | ad : ES | AB, 3, 0, 4); } }
  if (f.est !== 'ataca') f.serieC = null;
  if (!listo) return this.man & 0;
  if (r.est === 'suelo' || r.est === 'levanta' || r.est === 'fin') { return d > 80 ? ad : d < 50 ? at : 0; }
  if (r.y > 30 && d < 74 && (r.est === 'salto' || r.est === 'ataca') && this.salt !== r.salt) { if (A() < [.03, .1, .22][n]) return sec(A() < .5 ? AB | ES : AB | PG, 4, 0, 6); }
  if (--this.t > 0) { return this.man; }
  this.t = Math.round([26, 15, 8][n] * (.6 + A() * .9)); var p = A(), ag = [.42, .66, .85][n];
  if (f.sup >= SUPER && d < 210 && d > 50 && r.est === 'libre' && A() < [.1, .22, .3][n]) { this.man = 0; return sec(SU, 3); }
  if (A() > ag) { this.man = A() < .45 ? 0 : A() < .6 ? at : ad; return this.man; }
  if (d > 170) { this.man = p < .55 ? ad : 0; if (p > .62 && p < .86) return sec(ES, 3); if (p > .93) return sec(AR | ad, 5); return this.man; }
  if (d > 78) { this.man = p < .6 ? ad : 0; if (p > .6 && p < .7) return sec(ES, 3); if (p > .7 && p < .81) return sec(ES | ad, 3); if (p > .81) return sec(AR | ad, 5, 0, 17, A() < .5 ? KG : PG, 3, 0, 4); return this.man; }
  this.man = 0;
  if (d < 38 && p < [.05, .13, .2][n]) return sec(ad | PG, 3);
  if (p < .28) return sec(PF, 3, 0, 5, PF, 3); if (p < .42) return sec(KF, 3); if (p < .55) return sec(PG, 3); if (p < .66) return sec(KG, 3); if (p < .8) return sec(AB, 3, AB | KF, 3, AB, 4, AB | (A() < .5 ? KG : PG), 3); if (p < .87) return sec(AB | ES, 3); this.man = at; return at;
};
var M = {FICHA: FICHA, ESP: function (q) { return ESP[q]; }, Combate: Combate, Rival: Rival, B: {IZ: IZ, DE: DE, AR: AR, AB: AB, PF: PF, PG: PG, KF: KF, KG: KG, ES: ES, SU: SU}, VIDA: VIDA, SUPER: SUPER, ANCHO: ANCHO, VISTA: VISTA, secuencia: secuencia};
if (typeof module !== 'undefined') module.exports = M; else raiz.MOTOR = M;
})(typeof window !== 'undefined' ? window : globalThis);
