/* Reglas del juego, sin dibujar nada: se puede simular con node. Un paso = 1/60 s.
   x: a lo largo de la calle; z: profundidad (0 al fondo, FONDO delante); y: altura. Los jugadores van en una lista, así que ampliar a más es subir MAXJ. */
(function (raiz) {
'use strict';
var DATOS = raiz.DATOS || require('./datos.js');
var IZ = 1, DE = 2, AR = 4, AB = 8, GO = 16, SA = 32, ES = 64, SU = 128, CO = 256, BOT = 240;
var VISTA = 384, FONDO = 56, MAXJ = 2, G = .3;
var FICHA = { // paso: velocidad; at: fuerza; vida; alto en píxeles; largo: compensa los brazos cortos; combo: golpes seguidos
  pedro:  {vida: 120, paso: 1.35, at: 1.2,  ala: 11, alto: 84, largo: 0, combo: ['pf', 'pf', 'kf', 'pF']},
  chary:  {vida: 108, paso: 1.55, at: 1.05, ala: 10, alto: 80, largo: 2, combo: ['pf', 'pf', 'kf', 'kF']},
  cintia: {vida: 100, paso: 1.75, at: .92,  ala: 10, alto: 70, largo: 7, combo: ['pf', 'pf', 'kf', 'kF']},
  sara:   {vida: 95,  paso: 1.95, at: .85,  ala: 9,  alto: 58, largo: 11, combo: ['pf', 'pf', 'pf', 'kF']}
};
/* d daño, der [vx, vy] derriba, gir radio a los dos lados, cada: vuelve a golpear pasados esos pasos */
var MOV = {
  pf: {d: 5, p: 1.2}, kf: {d: 6, p: 1.4}, pF: {d: 11, der: [3, 3.4], f: 1}, kF: {d: 11, der: [3.2, 3.6], f: 1},
  sp: {d: 9, der: [2.2, 2.8], f: 1}, sk: {d: 10, der: [2.8, 3], f: 1}, embiste: {d: 11, der: [3.6, 3.2], f: 1},
  rodilla: {d: 6, f: 1}, arma: {d: 13, der: [3.4, 3.4], f: 1}
};
var ESP = {
  pedro:  {sube: {vx: .9, vy: 5.4, gir: 34, d: 15}, avanza: {v: 2.6, gir: 40, d: 8, cada: 9, n: 3}},
  chary:  {sube: {vx: 1, vy: 5.4, gir: 34, d: 14}, avanza: {v: 4.4, gir: 34, d: 11, cada: 12, n: 2}},
  cintia: {sube: {vx: 1, vy: 5.2, gir: 36, d: 13}, avanza: {v: 3.6, gir: 32, d: 8, cada: 10, n: 2}},
  sara:   {sube: {vx: 1.4, vy: 5, gir: 36, d: 12}, avanza: {v: 4.2, gir: 26, d: 8, cada: 9, n: 2}}
};
/* Malos. at: ataques [animación, distancia a la que lo usa, peso]; ag: se le puede agarrar; ing: ingenio (pasos entre decisiones); */
var MALO = {
  elfo:  {vida: 26, paso: .95, d: 5, ala: 10, alto: 74, ag: 1, pts: 200, at: [['pf', 34, 4], ['kf', 38, 2], ['sk', 90, 1]], n: ['PINCHO', 'CRESTÓN', 'TACHUELAS', 'CHISPAS']},
  elfa:  {vida: 24, paso: 1.3, d: 6, ala: 9, alto: 70, ag: 1, pts: 300, at: [['kf', 38, 3], ['kF', 44, 2], ['patin', 80, 2], ['sk', 95, 2]], n: ['PURPURINA', 'ESCARCHA', 'VENTISCA']},
  gordo: {vida: 62, paso: .62, d: 9, ala: 17, alto: 84, ag: 0, pts: 600, at: [['pF', 44, 3], ['carga', 150, 2]], n: ['BUÑUELO', 'MANTECÓN', 'DON POLVORÓN']},
  lanza: {vida: 20, paso: 1.1, d: 5, ala: 9, alto: 68, ag: 1, pts: 300, lejos: 1, at: [['tira', 200, 5], ['kf', 34, 3]], n: ['BOLITA', 'PETARDO']},
  // jefes
  polvoron: {fig: 'polvoron', vida: 250, paso: .8, d: 11, ala: 18, alto: 100, jefe: 1, pts: 5000, at: [['pF', 46, 3], ['carga', 190, 2], ['panza', 160, 3]], n: 'DON POLVORÓN'},
  reina: {fig: 'reina', vida: 270, paso: 1.35, d: 9, ala: 11, alto: 92, jefe: 1, pts: 6000, at: [['kF', 52, 3], ['patin', 110, 3], ['gira', 60, 2], ['tira', 220, 2]], llama: ['elfa1', 'elfa2'], n: 'LA REINA CASCABEL'},
  nieve: {fig: 'nieve', vida: 320, paso: .8, d: 11, ala: 18, alto: 104, jefe: 1, pts: 7000, at: [['pF', 50, 3], ['rueda', 260, 3], ['tira', 240, 3]], n: 'CARÁMBANO'},
  casca: {fig: 'casca', vida: 350, paso: .95, d: 12, ala: 14, alto: 118, jefe: 1, pts: 8000, at: [['arma', 74, 4], ['kF', 58, 2], ['dispara', 260, 3]], llama: ['elfo3'], n: 'SARGENTO NUEZ'},
  grinch: {fig: 'grinch', vida: 460, paso: 1.3, d: 11, ala: 13, alto: 100, jefe: 1, pts: 20000, at: [['pF', 46, 2], ['kF', 54, 2], ['gira', 64, 2], ['sk', 120, 3], ['tira', 240, 3]], llama: ['elfo1', 'elfa1'], n: 'EL GRINCH'},
  trineo: {fig: null, vida: 260, paso: 0, d: 0, ala: 52, alto: 60, quieto: 1, pts: 5000, at: [], n: 'EL TRINEO DEL GRINCH'}
};
var AT = { // golpes de los malos que no son como los de los jugadores; mul: multiplica su daño
  pf: {mul: 1}, kf: {mul: 1.1}, pF: {mul: 1.4, der: [3, 3.2], f: 1}, kF: {mul: 1.4, der: [3, 3.2], f: 1}, sk: {mul: 1.4, der: [2.6, 2.8], f: 1}, patin: {mul: 1.2, der: [2, 3], f: 1}, arma: {mul: 1.5, der: [3.2, 3.2], f: 1},
  carga: {mul: 1.4, der: [3.8, 3.4], f: 1, gir: 0}, panza: {mul: 1.7, der: [2.6, 3.4], f: 1, gir: 40}, gira: {mul: 1.2, der: [3, 3.4], f: 1, gir: 46, cada: 30}, rueda: {mul: 1.3, der: [3, 4], f: 1, gir: 28}, tira: {}, dispara: {}
};
var COMIDA = {polvoron: 15, turron: 25, chocolate: 35, roscon: 55, pavo: 100}, PUNTOS = {cascabel: 500, estrella: 1000};

/* Fases. Oleadas: posición de la cámara y grupos separados por | (el siguiente sale cuando queda uno o ninguno).
   Letra: e elfo, a elfa, g gordo, l lanzador; número: color; lado: > < o ^ (cae del cielo); *: con bastón. Objetos: [x, z, qué, dentro] */
var FASES = [
  {n: 'LA CALLE', lar: 1920, mus: 'calle', jefe: 'polvoron', reg: 'rg_sara', de: 'SARA', ol: [[60, 'e0> e0>'], [330, 'e0> e1< e0>|e2>*'], [640, 'l0> e1> e0<|a0> e0>'], [980, 'e1> e2> l0>|a0< a0>|e0< e1>'], [1290, 'g0>|e2> e0< a0>']],
   ob: [[250, 8, 'caja', 'polvoron'], [420, 40, 'cubo', 'cascabel'], [560, 6, 'mun', 'monton'], [820, 12, 'barril', 'turron'], [900, 44, 'caja2', 'baston'], [1180, 10, 'cubo', 'estrella'], [1250, 40, 'mun', 'chocolate'], [1500, 8, 'caja', 'roscon'], [1700, 44, 'mun', 'monton'], [1860, 10, 'caja2', 'turron']]},
  {n: 'EL MERCADILLO', lar: 1960, mus: 'mercado', jefe: 'reina', reg: 'rg_cintia', de: 'CINTIA', ol: [[80, 'e1> a0> e1<'], [350, 'a0> a1< l0>|e2>* e1<'], [640, 'g0> l1>|a1> e0^ e0^'], [960, 'e2>* e3< a0>|g1> a1<|l0> l0<'], [1290, 'e3^ e3^ e1^|g0> a0<|a1> a1<']],
   ob: [[230, 44, 'barril', 'cascabel'], [410, 8, 'caja', 'turron'], [600, 42, 'caja2', 'baston'], [800, 8, 'barril', 'chocolate'], [1060, 42, 'caja', 'estrella'], [1200, 8, 'caja2', 'monton'], [1420, 42, 'barril', 'roscon'], [1660, 8, 'caja', 'baston'], [1880, 44, 'caja2', 'pavo']]},
  {n: 'EL LAGO HELADO', lar: 1960, mus: 'lago', jefe: 'nieve', reg: 'rg_chary', de: 'CHARY', hielo: 1, bonus: 1, ol: [[70, 'l0> l0< a1>'], [340, 'a2> a2< e3>|g1> l1>'], [650, 'e2>* e2<* a2>|a1^ a1^'], [970, 'g0> g1<|l1> l1< e3>'], [1300, 'a2> a2< a1^|e3>* e1< e3>|g1> l0<']],
   ob: [[220, 10, 'mun', 'monton'], [380, 44, 'mun', 'turron'], [620, 8, 'barril', 'chocolate'], [840, 44, 'mun', 'baston'], [1100, 10, 'mun', 'roscon'], [1290, 42, 'barril', 'estrella'], [1500, 8, 'mun', 'monton'], [1720, 44, 'mun', 'pavo'], [1880, 8, 'barril', 'osito']]},
  {n: 'LA FÁBRICA', lar: 1960, mus: 'fabrica', jefe: 'casca', reg: 'rg_pedro', de: 'PEDRO', tren: 1, ol: [[70, 'e3> e3< e2>*'], [340, 'g1> e1> l1>|a2< a2>'], [650, 'l1> l1< g0>|e3>* e3<* a1>'], [980, 'g1> g1<|a2> a2< l0>|e3^ e3^ e3^'], [1300, 'g0> g1> l1<|a1> a2< e2>*|e3> e3< e3^']],
   ob: [[200, 44, 'barril', 'turron'], [420, 8, 'caja', 'baston'], [620, 44, 'barril', 'cascabel'], [820, 8, 'caja2', 'chocolate'], [1080, 44, 'barril', 'roscon'], [1240, 8, 'caja', 'estrella'], [1420, 44, 'caja2', 'baston'], [1640, 8, 'barril', 'pavo'], [1870, 44, 'caja', 'monton']]},
  {n: 'LA GUARIDA', lar: 1960, mus: 'guarida', jefe: 'grinch', reg: 'rg_estrella', de: 'TODOS', hielos: 1, ol: [[70, 'e3> a2< e3>|g1>'], [340, 'l1> l1< a2> a2<|e3>* e3<*'], [650, 'g1> g0< l0>|a2^ a2^ a1^'], [980, 'g1> e3> e3<|l1> l1< a2>|g0> g1<'], [1290, 'a2> a2< e3^ e3^|g1> g1< l1>|e3>* e3<* e2>*']],
   ob: [[210, 8, 'caja', 'turron'], [400, 44, 'barril', 'monton'], [600, 8, 'caja2', 'chocolate'], [820, 44, 'caja', 'baston'], [1050, 8, 'barril', 'roscon'], [1240, 44, 'caja2', 'estrella'], [1400, 8, 'caja', 'turron'], [1560, 44, 'barril', 'osito'], [1860, 8, 'caja2', 'pavo'], [1900, 44, 'caja', 'baston']]}
];
var NIVEL = [{d: .7, v: .9, at: 0, vidas: 5, cre: 99, esp: 1.4}, {d: 1.1, v: 1.2, at: 1, vidas: 3, cre: 5, esp: .8}, {d: 1.7, v: 1.5, at: 2, vidas: 3, cre: 3, esp: .5}];
function lim(v, a, b) { return v < a ? a : v > b ? b : v; }

function Partida(op) { // op: {quien: [nombres], niv, fase}
  this.niv = op.niv === undefined ? 1 : op.niv; this.N = NIVEL[this.niv]; this.sem = op.sem || 7; this.js = []; this.cre = this.N.cre; this.bonus = false; this.reloj = 0;
  for (var i = 0; i < MAXJ; i++) this.js.push(null); op.quien.forEach(function (q, k) { if (q) this.js[k] = this.jugador(k, q); }, this); this.monta(op.fase || 0);
}
var P = Partida.prototype;
P.azar = function () { this.sem = (this.sem * 1103515245 + 12345) & 0x7fffffff; return this.sem / 0x7fffffff; };
P.ev = function (t, o) { o = o || {}; o.t = t; this.evs.push(o); };
P.jugador = function (i, q) { var f = FICHA[q]; return {j: 1, i: i, quien: q, fig: q, ala: f.ala, alto: f.alto, vida: f.vida, max: f.vida, magia: 50, vidas: this.N.vidas, pts: 0, sig: 30000, x: 60, z: 28, y: 0, vx: 0, vy: 0, vz: 0, dir: 1, est: 'libre', an: 'quieto', k: 0, ft: 0, inv: 0, bot: 0, ant: 0, buf: 0, bufT: 0, nc: 0, tc: 0, combo: 0, comboT: 0, roce: 0, arma: null, tap: 0, tapT: 0, corre: false, malosos: 0, toques: 0, tq: 0, esp: 0}; };
P.monta = function (n) {
  this.fase = n; this.F = FASES[n]; this.cam = 0; this.lock = false; this.oi = 0; this.grupo = null; this.ms = []; this.obj = []; this.cosas = []; this.pro = []; this.evs = []; this.para = 0; this.T = 0; this.modo = 'juego'; this.ft = 0; this.jefe = null; this.vamos = 0; this.peligro = 300; this.dicho = false; this.bonus = false;
  this.F.ob.forEach(function (o) { this.obj.push({x: o[0], z: o[1], q: o[2], dentro: o[3], vida: 1, t: 0}); }, this);
  this.vivos().forEach(function (p, k) { this.coloca(p, 40 + k * 26, 20 + k * 18); }, this);
};
P.montaBonus = function () { this.bonus = true; this.reloj = 25 * 60; this.modo = 'juego'; this.cam = 760; this.lock = true; this.oi = 99; this.ms = []; this.obj = []; this.cosas = []; this.pro = []; this.ft = 0; this.para = 0; this.jefe = null; this.vamos = 0; this.vivos().forEach(function (p, k) { this.coloca(p, this.cam + 50 + k * 26, 20 + k * 18); }, this); var t = this.malo('trineo', 0, this.cam + 230, 26); t.dir = 1; this.jefe = t; this.ms.push(t); };
P.coloca = function (p, x, z) { p.x = x; p.z = z; p.y = 0; p.vx = p.vy = p.vz = 0; p.dir = 1; p.inv = 60; p.arma = null; p.preso = null; p.buf = 0; if (p.vida <= 0) { p.vida = p.max; } this.libre(p); };
P.vivos = function () { return this.js.filter(function (p) { return p && p.est !== 'fuera'; }); };
P.pie = function () { return this.js.filter(function (p) { return p && p.est !== 'fuera' && p.est !== 'fin' && p.vida > 0; }); };
P.entra = function (i, q) { if (this.js[i]) return; var p = this.jugador(i, q); this.js[i] = p; p.x = this.cam + 60 + i * 60; p.z = 28; this.aparece(p); this.ev('entra', {i: i}); };
P.sigue = function (i) { var p = this.js[i]; if (!p || p.est !== 'fuera' || this.cre <= 0) return false; this.cre--; p.vidas = this.N.vidas; p.vida = p.max; p.magia = 100; p.pts = Math.floor(p.pts / 2); this.aparece(p); return true; };
P.aparece = function (p) { p.x = lim(p.x, this.cam + 40, this.cam + VISTA - 40); p.y = 150; p.vy = 0; p.vx = 0; p.vz = 0; p.inv = 150; p.vida = p.max; p.magia = Math.max(p.magia, 50); p.arma = null; p.preso = null; p.est = 'salta'; p.baja = 1; this.pon(p, 'salta', 3); this.ev('vuelve', {i: p.i}); };
P.malo = function (tipo, v, x, z) { var m = MALO[tipo], jg = Math.max(1, this.vivos().length), vi = Math.round(m.vida * this.N.v * (m.jefe ? 1 + (jg - 1) * .6 : 1 + (jg - 1) * .2) * (m.jefe ? 1 : 1 + v * .12) * (1 + this.fase * .06)); return {j: 0, tipo: tipo, m: m, fig: m.fig === undefined ? tipo : m.fig, v: m.v || v, n: typeof m.n === 'string' ? m.n : m.n[v], ala: m.ala, alto: m.alto, vida: vi, max: vi, x: x, z: z, y: 0, vx: 0, vy: 0, vz: 0, dir: -1, est: 'libre', an: 'quieto', k: 0, ft: 0, inv: 0, mente: 'ronda', mt: 20 + Math.floor(this.azar() * 60), ob: null, oz: this.azar() * FONDO, ox: 80 + this.azar() * 40, lado: 1, arma: null, toques: 0, tq: 0, enfr: 0, fas: 1}; };
// animación
P.pon = function (f, a, k) { if (f.fig === null) return; if (!DATOS[f.fig].a[a]) a = 'quieto'; f.an = a; f.k = k || 0; f.ft = 0; };
P.cuadro = function (f) { return DATOS[f.fig].a[f.an][f.k]; };
P.avanza = function (f, vuelta) { if (f.fig === null) return false; var A = DATOS[f.fig].a[f.an]; if (++f.ft >= A[f.k][1]) { f.ft = 0; if (f.k < A.length - 1) { f.k++; f.entra1 = 1; return false; } if (vuelta) f.k = 0; else f.ft = A[f.k][1]; return true; } return false; };
P.anda = function (f, a) { if (f.an !== a) this.pon(f, a); else this.avanza(f, true); };
P.libre = function (f) { f.est = 'libre'; f.gol = null; f.vx = f.vz = 0; this.pon(f, f.arma && f.arma.t === 'baston' ? 'quieto_a' : 'quieto'); };
// ── golpes ──
P.duele = function (a, t, d, g, dir, x, y) { // a quien pega (o null), t quien recibe
  if (t.inv > 0 || t.est === 'fin' || t.est === 'fuera' || t.est === 'suelo' || (t.vida <= 0)) return false;
  if (!t.j && (t.est === 'cae' || t.est === 'lanzado' || t.est === 'levanta')) return false; // a un enemigo que cae no se le puede volver a dar hasta que está de pie
  d = Math.max(1, Math.round(d)); var fu = !!g.f; t.vida -= d; t.flash = 4; t.dirg = dir; this.ev('golpe', {x: x === undefined ? t.x : x, y: y === undefined ? t.y + t.alto * .6 : y, z: t.z, f: fu, dir: dir, j: t.j});
  this.para = Math.max(this.para, fu ? 6 : 3); if (t.preso) { this.suelta(t); } if (t.por) { t.por.preso = null; if (t.por.est === 'sujeta') this.libre(t.por); t.por = null; }
  if (a && a.j) { a.combo++; a.comboT = 100; a.magia = Math.min(100, a.magia + (g.esp ? 0 : fu ? 3 : 2)); this.suma(a, d * 10); a.ult = t; a.ultT = 150; }
  if (t.j) { t.magia = Math.min(100, t.magia + 3); t.buf = 0; t.bufT = 0; t.combo = 0; }
  t.toques = t.tq > 0 ? t.toques + 1 : 1; t.tq = 50;
  if (t.fig === null) { if (t.vida <= 0) this.muere(a, t); return true; }
  var jefe = t.m && t.m.jefe, cae = g.der || t.vida <= 0 || t.y > 0, dura = !t.j && (jefe || t.tipo === 'gordo');
  if (jefe && t.vida > 0) { cae = (g.der && (t.toques >= 4 || g.esp || this.azar() < .3)) || t.toques >= 6; if (!cae && t.est === 'ataca') { return true; } }
  else if (t.tipo === 'gordo' && t.vida > 0 && t.est === 'ataca' && !g.der) return true;
  if (t.j && !cae && t.toques >= 4) cae = true;
  if (cae) this.tumba(t, dir, g.der || [2.4, 2.8]);
  else { t.est = 'dolor'; t.vx = dir * (g.p || 1.4) * (dura ? .5 : 1); t.vz = 0; t.gol = null; this.pon(t, t.toques % 2 ? 'dolor_a' : 'dolor_b'); t.dolorT = dura ? 14 : 20; }
  return true;
};
P.tumba = function (t, dir, v) { t.est = 'cae'; t.gol = null; t.vx = dir * v[0]; t.vy = v[1]; t.vz = 0; t.y = Math.max(t.y, 1); t.toques = 0; t.dir = -dir; this.pon(t, 'cae'); if (t.arma) { this.deja(t); } if (t.vida <= 0) { t.vida = 0; t.vx *= 1.3; t.vy += .8; this.ev(t.j ? 'grito' : 'ay', {i: t.i, q: t.quien || t.tipo}); if (t.m && t.m.jefe) { this.para = 24; this.ev('kojefe', {x: t.x}); } } };
P.deja = function (t) { var a = t.arma; t.arma = null; if (a && a.n > 1 && (a.c = (a.c || 0) + 1) < 4) this.cosas.push({q: a.t === 'nieve' ? 'monton' : a.t, x: t.x, z: t.z, y: 20, vy: 2, n: a.n, c: a.c, t: 0}); };
P.suelta = function (p) { var e = p.preso; p.preso = null; if (e) { e.por = null; if (e.est === 'preso') { this.libre(e); e.mente = 'huye'; e.mt = 30; } } if (p.est === 'sujeta') this.libre(p); };
P.muere = function (a, t) { t.est = 'fin'; t.ft = 0; t.vida = 0; if (t.tipo === 'trineo') this.ev('explota', {x: t.x, y: 30, z: t.z}); };
P.suma = function (p, n) { p.pts += n; if (p.pts >= p.sig) { p.sig += 50000; p.vidas++; this.ev('vida', {i: p.i, x: p.x, z: p.z}); } };
P.alcanza = function (a, t, al, gir) { if (Math.abs(t.z - a.z) > (gir ? 15 : 12) + (t.fig === null ? 12 : 0)) return false; if (Math.abs(t.y - a.y) > 52) return false; var dx = (t.x - a.x) * a.dir; return gir ? Math.abs(dx) < gir + t.ala : dx > -6 && dx < al + t.ala; };
P.pega = function (a, d, g, al) { // busca a quién alcanza el golpe
  var S = this, dio = false, L = a.j ? this.ms : this.js, dn = a.j ? d * FICHA[a.quien].at : d * this.N.d;
  L.forEach(function (t) { if (!t || a.dados.indexOf(t) >= 0 || t === a.preso && a.an !== 'rodilla') return; if (!S.alcanza(a, t, al, g.gir)) return; var dir = g.gir ? (t.x >= a.x ? 1 : -1) : a.dir; if (S.duele(a, t, dn, g, dir, t.x - dir * t.ala * .6, a.y + (g.py || 45))) { a.dados.push(t); dio = true; } });
  this.obj.forEach(function (o) { if (o.vida > 0 && a.dados.indexOf(o) < 0 && (a.j || g.gir) && Math.abs(o.z - a.z) < 15 && Math.abs(a.y) < 40) { var dx = (o.x - a.x) * a.dir; if (g.gir ? Math.abs(dx) < g.gir + 12 : dx > -8 && dx < al + 13) { S.rompe(o, a); a.dados.push(o); dio = true; } } });
  if (dio && a.arma && a.an === 'arma' && a.arma.t === 'baston' && --a.arma.n <= 0) { a.arma = null; this.ev('rompearma', {x: a.x + a.dir * 30, y: 40, z: a.z}); } return dio;
};
P.rompe = function (o, a) { o.vida = 0; this.para = Math.max(this.para, 3); this.ev('rompe', {x: o.x, z: o.z, y: 14, q: o.q}); if (a && a.j) this.suma(a, 100); this.cosas.push({q: o.dentro, x: o.x, z: o.z, y: 8, vy: 3, t: 0}); };
P.ataca = function (f, an, g) { f.est = 'ataca'; f.gol = g; f.dados = []; f.sono = 0; f.cadaT = 0; f.vz = 0; this.pon(f, an); };
// ── jugadores ──
P.paso1 = function (p) {
  var b = p.bot, nue = b & ~p.ant & BOT, F = FICHA[p.quien], S = this, hx = (b & DE ? 1 : 0) - (b & IZ ? 1 : 0), hz = (b & AB ? 1 : 0) - (b & AR ? 1 : 0); 
  if (nue) { p.buf = nue & SU ? SU : nue & ES ? ES : nue & SA ? SA : GO; p.bufT = p.est === 'ataca' ? 14 : 7; } if (p.bufT > 0 && --p.bufT === 0) p.buf = 0;
  if (p.tapT > 0) p.tapT--; [IZ, DE].forEach(function (k) { if ((b & k) && !(p.ant & k)) { if (p.tap === k && p.tapT > 0 && p.est === 'libre') p.corre = true; p.tap = k; p.tapT = 16; } }); if (!hx || (p.est !== 'libre' && p.est !== 'salta')) p.corre = false; if ((b & CO) && hx && p.est === 'libre') p.corre = true;
  p.ant = b; if (p.inv > 0) p.inv--; if (p.flash > 0) p.flash--; if (p.tq > 0) p.tq--; if (p.comboT > 0 && --p.comboT === 0) p.combo = 0; if (p.ultT > 0) p.ultT--; if (p.tc > 0) p.tc--; p.magia = Math.min(100, p.magia + .035);
  var usa = function (k) { if (p.buf === k) { p.buf = 0; p.bufT = 0; return true; } return false; };
  switch (p.est) {
  case 'libre':
    if (usa(SU)) { if (p.magia >= 100) { p.magia = 0; p.inv = 100; this.ataca(p, 'super', {super: 1}); this.ev('super', {i: p.i}); return; } this.ev('nomagia', {i: p.i}); }
    if (usa(ES)) return this.especial(p, hx);
    if (usa(SA)) { p.est = 'salta'; p.vy = 5.1; p.vx = hx * (p.corre ? 3 : F.paso * 1.05); p.vz = hz * .7; p.baja = 0; p.saltoC = p.corre; this.pon(p, 'salta', 1); this.ev('salto', {x: p.x, z: p.z}); return; }
    if (usa(GO)) { if (hx && !p.corre) p.dir = hx; return this.golpea(p); }
    var v = p.corre ? F.paso * 1.9 : F.paso; if (hx) p.dir = hx; var hi = this.F.hielo && !this.bonus, tx = hx * v, tz = hz * F.paso * .72; if (hx && hz && !p.corre) { tx *= .82; tz *= .9; }
    p.vx = hi ? p.vx + (tx - p.vx) * .075 : tx; p.vz = hi ? p.vz + (tz - p.vz) * .14 : tz; var ar = p.arma && p.arma.t === 'baston' ? '_a' : '';
    this.anda(p, hx || hz ? (p.corre ? 'corre' : 'anda' + ar) : 'quieto' + ar); if (p.corre && this.T % 12 === 0) this.ev('polvo', {x: p.x, z: p.z});
    if (hx && !p.arma && !p.corre) { var e = this.ms.filter(function (m) { return m.m.ag && m.y === 0 && (m.est === 'libre' || m.est === 'dolor') && m.inv <= 0 && Math.abs(m.z - p.z) < 8 && (m.x - p.x) * p.dir > 4 && (m.x - p.x) * p.dir < 21; })[0]; if (e) { if (++p.roce > 7) { p.roce = 0; p.est = 'sujeta'; p.preso = e; p.sujT = 100; p.rod = 0; p.vx = p.vz = 0; e.est = 'preso'; e.por = p; e.gol = null; e.dir = -p.dir; e.mente = 'ronda'; this.pon(p, 'sujeta'); this.pon(e, 'dolor_b'); this.ev('agarra', {x: p.x, z: p.z}); } } else p.roce = 0; }
    break;
  case 'sujeta':
    var q = p.preso; if (!q || q.est !== 'preso') { p.preso = null; return this.libre(p); }
    q.x = p.x + p.dir * 24; q.z = p.z - .5; q.y = 0; if (--p.sujT <= 0) return this.suelta(p);
    if (usa(SA) || (p.buf === GO && (hx && (p.rod || hx !== p.dir) || p.rod >= 3))) { p.buf = 0; if (hx) p.dir = hx === p.dir ? p.dir : -p.dir; p.est = 'ataca'; p.gol = {tira: 1}; p.dados = []; this.pon(p, 'tira_ag', 0); if (hx && hx !== q.dirp) q.dirp = 0; return; }
    if (usa(GO)) { p.rod++; this.ataca(p, 'rodilla', MOV.rodilla); return; } if (p.buf === ES) { this.suelta(p); return this.especial(p, 0); }
    break;
  case 'ataca': this.enAtaque(p, hx); break;
  case 'salta':
    if (p.y > 0 || p.vy > 0) { p.vy -= G; p.y += p.vy; if (!p.gol && usa(GO) && !p.baja) { this.airea(p, Math.abs(p.vx) > .4 ? 'sk' : 'sp', MOV[Math.abs(p.vx) > .4 ? 'sk' : 'sp']); } if (p.baja) p.vx = hx * 1.2; else if (hx && !p.gol) p.vx += hx * .05; p.vx = lim(p.vx, -3.2, 3.2); this.avanza(p); if (p.gol) this.golpeFrame(p); }
    if (p.y <= 0 && p.vy <= 0) { p.y = 0; if (p.baja) { p.baja = 0; this.ev('suelo', {x: p.x, z: p.z}); this.ms.forEach(function (m) { if (Math.abs(m.x - p.x) < 80 && m.est !== 'fin' && m.fig && !m.m.jefe) S.duele(null, m, 2, {der: [3, 3]}, m.x > p.x ? 1 : -1); }); } this.ev('polvo', {x: p.x, z: p.z}); this.libre(p); }
    break;
  case 'coge': p.vx = p.vz = 0; if (this.avanza(p)) this.libre(p); break;
  case 'gana': p.vx = p.vz = 0; this.avanza(p); if (p.k >= 3 && p.ft >= 14) { p.ft = 0; p.k = p.k === 3 ? 4 : 3; } break;
  default: this.comun(p);
  }
};
P.airea = function (f, an, g) { f.gol = g; f.dados = []; f.sono = 0; this.pon(f, an); };
P.golpea = function (p) {
  var S = this, c = this.cosas.filter(function (o) { return (o.q === 'baston' || o.q === 'monton') && o.y <= 0 && Math.abs(o.x - p.x) < 24 && Math.abs(o.z - p.z) < 13; })[0];
  if (c && !p.arma) { p.arma = c.q === 'baston' ? {t: 'baston', n: c.n || 12, c: c.c} : {t: 'nieve', n: c.n || 6, c: c.c}; this.cosas.splice(this.cosas.indexOf(c), 1); p.est = 'coge'; p.vx = p.vz = 0; this.pon(p, 'coge'); this.ev('coge', {x: p.x, z: p.z}); return; }
  if (p.corre) { this.ataca(p, 'embiste', MOV.embiste); p.corre = false; return; }
  if (p.arma) return p.arma.t === 'baston' ? this.ataca(p, 'arma', MOV.arma) : this.ataca(p, 'tira', {tiraN: 1});
  var L = FICHA[p.quien].combo, n = p.tc > 0 ? p.nc : 0; this.ataca(p, L[n], MOV[L[n]]); p.vx = p.dir * .8; p.pasoC = n;
};
P.especial = function (p, hx) {
  if (p.magia >= 25) p.magia -= 25; else if (p.vida > 9) { p.vida -= 7; } else { this.ev('nomagia', {i: p.i}); return; }
  if (hx) p.dir = hx; var a = hx ? 'avanza' : 'sube', e = ESP[p.quien][a]; this.ataca(p, a, {d: e.d, der: a === 'sube' ? [2.6, 4.4] : [2.6, 3.4], f: 1, gir: e.gir, esp: 1, cada: e.cada, py: 40}); p.vx = 0; p.inv = Math.max(p.inv, a === 'sube' ? 34 : 26); this.ev('especial', {i: p.i, a: a, q: p.quien});
};
P.enAtaque = function (p, hx) {
  var g = p.gol, c = this.cuadro(p), F = FICHA[p.quien];
  if (g.super) { p.vx = p.vz = 0; if (c[2] === 'sale' && !p.sono) { p.sono = 1; this.ev('supersale', {i: p.i, x: p.x + p.dir * 30, y: 44, z: p.z, dir: p.dir, q: p.quien}); this.pro.push({t: 'magia', q: p.quien, x: p.x + p.dir * 30, y: 24, z: p.z, vx: p.dir * 5, vy: 0, g: 0, r: 20, d: 0, de: 'j', due: p, vidaT: 90}); var S = this; this.ms.forEach(function (m) { if (m.x > S.cam - 30 && m.x < S.cam + VISTA + 30 && m.vida > 0) { m.inv = 0; S.duele(p, m, 46 * F.at, {der: [3.4, 4.6], f: 1, esp: 1}, m.x > p.x ? 1 : -1); } }); this.obj.forEach(function (o) { if (o.vida > 0 && o.x > S.cam && o.x < S.cam + VISTA) S.rompe(o, p); }); } if (this.avanza(p)) this.libre(p); return; }
  if (g.tira) { p.vx = p.vz = 0; var q = p.preso; if (q) { q.x = p.x + p.dir * (p.k < 1 ? 14 : 24); q.z = p.z; q.y = p.k < 1 ? 14 : 20; } if (p.k >= 1 && q) { p.preso = null; q.por = null; q.y = 24; q.vy = 3; q.vx = p.dir * 5; q.vz = 0; q.est = 'lanzado'; q.lz = p; q.dados = []; q.dir = -p.dir; this.pon(q, 'cae'); this.ev('lanza', {x: p.x, z: p.z}); } if (this.avanza(p)) this.libre(p); return; }
  if (g.tiraN) { p.vx = p.vz = 0; if (c[2] === 'sale' && !p.sono) { p.sono = 1; this.ev('aire', {}); this.pro.push({t: 'nieve', x: p.x + p.dir * 22, y: p.alto * .62, z: p.z, vx: p.dir * 5.2, vy: .6, g: .05, r: 5, d: 9 * F.at, de: 'j', due: p, der: 0, f: 1}); if (--p.arma.n <= 0) p.arma = null; } if (this.avanza(p)) this.libre(p); return; }
  if (g.esp) {
    var e = ESP[p.quien][p.an];
    if (p.an === 'sube') { if (p.k >= 1 && !p.alzo) { p.alzo = 1; p.vy = e.vy; p.vx = p.dir * e.vx; p.y = .1; } if (p.alzo) { p.vy -= G; p.y += p.vy; if (p.y <= 0 && p.vy < 0) { p.y = 0; p.alzo = 0; this.ev('suelo', {x: p.x, z: p.z, s: 1}); return this.libre(p); } } this.avanza(p); if (p.k >= 1 && p.k < 6) this.pega(p, e.d, g, 0); return; }
    var A = DATOS[p.fig].a[p.an], act = p.k > 0 && p.k < A.length - 1; p.vx = act ? p.dir * e.v : 0; if (act) { this.pega(p, e.d, g, 0); if (++p.cadaT >= e.cada) { p.cadaT = 0; p.dados = []; } if (p.quien === 'chary' && this.T % 5 === 0) this.ev('polvo', {x: p.x - p.dir * 16, z: p.z}); }
    if (this.avanza(p)) { p.vueltas = (p.vueltas || 0) + 1; if (p.vueltas < (p.quien === 'chary' || p.quien === 'pedro' || p.quien === 'cintia' ? 1 : 1)) { p.k = 1; p.ft = 0; } else { p.vueltas = 0; this.libre(p); } } return;
  }
  if (p.an === 'embiste') { p.vx = p.k === 1 ? p.dir * 3.5 : p.vx * .8; } else p.vx *= .8;
  if (p.an === 'rodilla' && p.preso) { var r = p.preso; r.x = p.x + p.dir * 24; r.z = p.z - .5; }
  this.golpeFrame(p); var fin = this.avanza(p), cc = p.pasoC !== undefined && FICHA[p.quien].combo[p.pasoC] === p.an;
  if (cc && p.dados.length && c[2] && p.buf === GO && p.k > 0 && this.cuadro(p)[2] !== c[2]) { p.buf = 0; if (hx) p.dir = hx; p.nc = (p.pasoC + 1) % 4; p.tc = 20; return this.golpea(p); }
  if (fin) { if (p.an === 'rodilla' && p.preso && p.preso.est === 'preso') { p.est = 'sujeta'; p.gol = null; this.pon(p, 'sujeta'); return; } if (cc) { p.nc = p.dados.length ? (p.pasoC + 1) % 4 : 0; p.tc = 22; } this.libre(p); }
};
P.golpeFrame = function (p) { // golpes con punto de contacto en el dibujo
  var c = this.cuadro(p), g = p.gol; if (!c[2] || !g || !g.d) return; if (!p.sono) { p.sono = 1; this.ev('aire', {f: g.f}); }
  var al = Math.max(24, c[3] ? c[3][0] + (p.j ? FICHA[p.quien].largo : 0) : 30) + (p.an === 'arma' ? 34 : 6), gg = {f: g.f, der: g.der, p: g.p, gir: g.gir, py: c[3] ? lim(c[3][1], 20, 80) : 45};
  if (p.an === 'rodilla') { var e = p.preso; if (e && p.dados.indexOf(e) < 0) { p.dados.push(e); var vi = e.vida - Math.round(g.d * FICHA[p.quien].at); if (vi <= 0) { this.duele(p, e, g.d * FICHA[p.quien].at, {der: [2.6, 3], f: 1}, p.dir); p.preso = null; } else { e.vida = vi; e.flash = 4; this.para = 4; p.combo++; p.comboT = 100; p.magia = Math.min(100, p.magia + 2); this.suma(p, 60); p.ult = e; p.ultT = 150; this.pon(e, p.rod % 2 ? 'dolor_a' : 'dolor_b'); this.ev('golpe', {x: e.x, y: 40, z: e.z, f: 1, dir: p.dir}); } } return; }
  this.pega(p, g.d, gg, al);
};
// estados comunes de caída y dolor
P.comun = function (f) {
  var S = this;
  switch (f.est) {
  case 'dolor': f.vx *= .84; f.vz = 0; this.avanza(f); if (--f.dolorT <= 0) { this.libre(f); if (!f.j) { f.mente = this.azar() < .5 ? 'huye' : 'ronda'; f.mt = 20 + this.azar() * 30; } } break;
  case 'preso': f.vx = f.vz = 0; if (!f.por || f.por.preso !== f) { f.por = null; this.libre(f); } break;
  case 'cae': case 'lanzado':
    f.vy -= G; f.y += f.vy; this.avanza(f);
    if (f.est === 'lanzado') { this.ms.forEach(function (m) { if (m !== f && f.dados.indexOf(m) < 0 && Math.abs(m.x - f.x) < 24 + m.ala && Math.abs(m.z - f.z) < 16 && m.y < 40) { f.dados.push(m); S.duele(f.lz, m, 11, {der: [2.8, 3], f: 1}, f.vx > 0 ? 1 : -1); } }); this.obj.forEach(function (o) { if (o.vida > 0 && Math.abs(o.x - f.x) < 26 && Math.abs(o.z - f.z) < 16) S.rompe(o, f.lz); }); }
    if (f.y <= 0 && f.vy < 0) { f.y = 0; if (f.est === 'lanzado') { var lz = f.lz; f.est = 'cae'; f.vida -= Math.round(13 * FICHA[lz.quien].at); f.flash = 4; lz.ult = f; lz.ultT = 150; this.suma(lz, 150); if (f.vida <= 0) f.vida = 0; } f.rebota = !f.rebota; this.ev('suelo', {x: f.x, z: f.z}); if (f.rebota) { f.vy = 1.7; f.vx *= .5; f.y = .1; } else { f.est = 'suelo'; f.vx *= .4; f.sueT = f.vida <= 0 ? 60 : f.j ? 24 : 34; this.pon(f, 'suelo'); } } break;
  case 'suelo': f.vx *= this.F.hielo ? .96 : .8; f.vz = 0; this.avanza(f); if (--f.sueT <= 0) { if (f.vida <= 0) { f.est = 'fin'; f.finT = 0; if (f.j) { f.vidas--; } else { this.derrota(f); } } else { f.est = 'levanta'; f.inv = Math.max(f.inv, f.j ? 80 : f.m.jefe ? 75 : 20); this.pon(f, 'levanta'); } } break;
  case 'levanta': f.vx = f.vz = 0; if (this.avanza(f)) { this.libre(f); if (!f.j) { f.mente = f.m.jefe ? 'ataca' : 'ronda'; f.mt = f.m.jefe ? 200 : 30; if (f.m.jefe) { f.plan = null; f.pre = 1; if (f.x < this.cam + 70 || f.x > this.cam + VISTA - 70) { f.mente = 'cruza'; f.mt = 45; f.cx = f.x < this.cam + VISTA / 2 ? 1 : -1; } } } } break;
  case 'fin': f.finT++; if (f.j && f.finT > 50) { if (f.vidas > 0) this.aparece(f); else { f.est = 'fuera'; f.fueraT = 0; this.ev('fuera', {i: f.i}); } } break;
  }
};
P.derrota = function (m) { m.quita = 1; var p = m.ultimo, S = this; this.js.forEach(function (j) { if (j && j.ult === m) S.suma(j, m.m.pts); }); this.ev('puf', {x: m.x, z: m.z, q: m.tipo}); if (m.m.jefe) this.finJefe(m); else if (this.azar() < .1) this.cosas.push({q: this.azar() < .6 ? 'polvoron' : 'cascabel', x: m.x, z: m.z, y: 10, vy: 2.5, t: 0}); };
P.finJefe = function (m) { this.ms.forEach(function (o) { if (o !== m && o.est !== 'fin') { o.vida = 0; this.tumba(o, o.x > m.x ? 1 : -1, [2, 3]); } }, this); this.modo = 'regalo'; this.ft = 0; this.cosas.push({q: this.F.reg, x: lim(m.x, this.cam + 60, this.cam + VISTA - 60), z: 30, y: 90, vy: 0, t: 0, reg: 1}); this.ev('jefefuera'); };
// ── malos ──
P.cerca = function (m) { var L = this.pie(), b = null, d = 1e9; L.forEach(function (p) { var k = Math.abs(p.x - m.x) + Math.abs(p.z - m.z) * 1.5 + (m.ob === p ? -40 : 0) + (p.inv > 0 ? 40 : 0); if (k < d) { d = k; b = p; } }); return b; };
P.paso2 = function (m) {
  if (m.inv > 0) m.inv--; if (m.flash > 0) m.flash--; if (m.tq > 0) m.tq--; if (m.enfr > 0) m.enfr--; if (m.espera > 0) { m.espera--; return; }
  if (m.fig === null) { if (m.est === 'fin' && ++m.ft > 50) { m.quita = 1; this.ev('puf', {x: m.x, z: m.z}); } return; }
  if (m.est === 'libre') return this.piensa(m);
  if (m.est === 'ataca') return this.ataqueMalo(m);
  if (m.est === 'salta') { m.vy -= G; m.y += m.vy; this.avanza(m); if (m.gol) this.golpeFrame(m); if (m.y <= 0) { m.y = 0; this.ev('polvo', {x: m.x, z: m.z}); this.libre(m); m.mente = 'huye'; m.mt = 25; } return; }
  this.comun(m);
};
P.piensa = function (m) {
  var p = m.ob = this.cerca(m), M = m.m, j = M.jefe, A = '';
  if (m.arma) A = '_a'; if (!p || this.modo !== 'juego') { m.vx = m.vz = 0; this.anda(m, 'quieto' + A); if (!p && j && DATOS[m.fig].a.rie) this.anda(m, 'rie'); return; }
  var dx = p.x - m.x, ax = Math.abs(dx), dz = p.z - m.z; m.dir = dx >= 0 ? 1 : -1; m.mt--;
  if (j) { // los jefes se enfadan y llaman a los suyos
    if (m.vida < m.max * .5 && m.fas === 1) { m.fas = 2; m.inv = 50; this.ev('enfado', {x: m.x, q: m.tipo}); if (m.tipo === 'grinch') m.v = 1; if (M.llama) this.refuerzo(M.llama); }
    if (M.llama && m.fas === 2 && m.vida < m.max * .22) { m.fas = 3; this.refuerzo(M.llama); }
  }
  var vel = M.paso * (m.fas > 1 ? 1.3 : 1) * (this.niv === 0 ? .85 : 1), tx, tz;
  if (m.mente === 'ronda' && m.mt <= 0) {
    var at = this.ms.filter(function (o) { return o.mente === 'ataca' && o !== m && o.est !== 'fin'; }).length, cupo = this.N.at + this.pie().length + (this.fase > 0 ? 1 : 0) + (this.fase > 2 ? 1 : 0);
    if (j || at < cupo) { m.mente = 'ataca'; m.mt = 200; m.plan = null; } else { m.mt = 25 + this.azar() * 40; m.oz = this.azar() * FONDO; m.ox = 60 + this.azar() * 70; if (this.azar() < .35) m.lado = -m.lado; }
  } else if (m.mente === 'huye' && m.mt <= 0) { m.mente = 'ronda'; m.mt = (j ? 14 : 30 + this.azar() * 50) * this.N.esp; m.oz = this.azar() * FONDO; m.ox = 60 + this.azar() * 70; }
  if (m.mente === 'cruza') { m.inv = Math.max(m.inv, 2); m.vx = m.cx * 3.4; m.vz = 0; m.dir = m.cx; this.anda(m, 'anda'); if (m.mt <= 0) { m.mente = 'ataca'; m.mt = 160; m.plan = null; } return; }
  if (m.mente === 'ataca') {
    if (!m.plan) { var L = M.at.filter(function (a) { return !(m.arma && a[0] === 'pf'); }), w = 0; if (m.arma) L = [['arma', 66, 5], ['kf', 38, 1]]; L.forEach(function (a) { w += a[2] * (a[1] > ax + 40 || a[1] > 100 ? 1 : ax < 70 ? 1.6 : 1); }); var r = this.azar() * w; for (var i = 0; i < L.length; i++) { r -= L[i][2] * (L[i][1] > ax + 40 || L[i][1] > 100 ? 1 : ax < 70 ? 1.6 : 1); if (r <= 0 || i === L.length - 1) { m.plan = L[i]; break; } } }
    var al = m.plan[1], mn = al > 70 ? 46 : 0, qx = lim(ax, mn, al - 8 + p.ala * .5); tx = p.x - m.dir * qx; tz = p.z;
    if (Math.abs(dz) < 7 && ax <= al + p.ala * .5 && ax >= mn - 6 && m.x > this.cam + 6 && m.x < this.cam + VISTA - 6 && (p.y < 30 || al > 100)) { if (p.inv > 30 && !j) { m.mente = 'ronda'; m.mt = 30; return; } if (m.pre === undefined) m.pre = Math.round((j ? 4 : 9 + this.azar() * 14) * this.N.esp); if (--m.pre <= 0) { m.pre = undefined; return this.empiezaMalo(m, m.plan[0], p); } m.vx = m.vz = 0; this.anda(m, 'quieto' + A); return; }
    if (m.mt <= 0) { m.mente = 'huye'; m.mt = 40; }
  } else if (m.mente === 'huye') { tx = p.x - m.dir * (M.lejos ? 170 : 110); tz = m.oz; }
  else { tx = p.x - m.dir * m.lado * (M.lejos ? 140 : m.ox); tz = m.oz; if (m.lado < 0 && ax < 40) tz = p.z > 28 ? 4 : 52; }
  tx = lim(tx, this.cam + 14, this.cam + VISTA - 14); var ex = tx - m.x, ez = tz - m.z, le = Math.hypot(ex, ez); if (m.x < this.cam - 4 || m.x > this.cam + VISTA + 4) vel *= 1.5;
  if (le < 3) { m.vx = m.vz = 0; this.anda(m, 'quieto' + A); } else { m.vx = ex / le * Math.min(vel, le); m.vz = ez / le * Math.min(vel * .75, le); if (Math.abs(ez) > 2 && m.mente === 'ataca') m.vz = (ez > 0 ? 1 : -1) * vel * .7; this.anda(m, 'anda' + A); }
  // que no se amontonen
  this.ms.forEach(function (o) { if (o !== m && o.est === 'libre' && Math.abs(o.x - m.x) < 18 && Math.abs(o.z - m.z) < 7) { m.vz += m.z > o.z || (m.z === o.z && m.x > o.x) ? .3 : -.3; } });
};
P.refuerzo = function (L) { var S = this; L.concat(this.vivos().length > 1 ? L : []).forEach(function (s, i) { var m = S.malo(s.slice(0, -1), +s.slice(-1), S.cam + (i % 2 ? -24 : VISTA + 24), 14 + i * 12); m.espera = i * 30; S.ms.push(m); }); };
P.empiezaMalo = function (m, a, p) {
  m.ops = {x: p.x, z: p.z}; var t = AT[a]; if (a === 'sk') { m.est = 'salta'; var d = Math.abs(p.x - m.x); m.vy = 4.6; m.vx = m.dir * lim(d / 28, 1.4, 3.6); m.vz = lim((p.z - m.z) / 28, -.8, .8); this.airea(m, 'sk', {d: m.m.d * t.mul, der: t.der, f: 1}); return; }
  this.ataca(m, a, {d: m.m.d * (t.mul || 0), der: t.der, f: t.f, p: 1.4, gir: t.gir, cada: t.cada, a: a}); m.vx = 0; m.vuel = 0; m.sale = 0; if (m.m.jefe && a !== 'pF' && a !== 'kF' && a !== 'arma') this.ev('aviso', {x: m.x, z: m.z, alto: m.alto});
};
P.ataqueMalo = function (m) {
  var g = m.gol, a = m.an, c = this.cuadro(m), S = this, A = DATOS[m.fig].a[a], fin = function () { S.libre(m); m.mente = 'huye'; m.mt = (m.m.jefe ? (m.fas > 1 ? 16 : 34) : 40 + S.azar() * 40) * S.N.esp; };
  if (a === 'tira' || a === 'dispara') { m.vx = m.vz = 0; if (c[2] === 'sale' && !m.sale) { m.sale = 1; this.proyecta(m); } if (this.avanza(m)) { if (a === 'dispara' && ++m.vuel < (m.fas > 1 ? 4 : 3)) { m.k = 0; m.ft = 8; m.sale = 0; var q = this.cerca(m); if (q) { m.dir = q.x > m.x ? 1 : -1; m.vz = 0; m.z += lim(q.z - m.z, -9, 9); } } else fin(); } return; }
  if (a === 'carga') { if (m.k >= 1 && m.k <= 4) { m.vx = m.dir * (m.m.jefe ? 3.8 : 3); this.pega(m, g.d, {der: g.der, f: 1, py: 44}, 30); if (m.k === 4 && m.ft >= 3 && ++m.vuel < 6) { m.k = 1; m.ft = 0; } if (this.T % 8 === 0) this.ev('polvo', {x: m.x, z: m.z}); if ((m.x < this.cam + 14 && m.dir < 0) || (m.x > this.cam + VISTA - 14 && m.dir > 0)) { m.vx = 0; if (m.k < 5) { this.pon(m, 'carga', 5); if (m.m.jefe) this.ev('temblor', {}); } } } else m.vx *= .8; if (this.avanza(m)) fin(); return; }
  if (a === 'panza') { if (m.k === 1 && !m.vuel) { m.vuel = 1; m.vy = 6.4; m.y = .1; m.vx = lim((m.ops.x - m.x) / 43, -3.4, 3.4); m.vz = lim((m.ops.z - m.z) / 43, -1, 1); this.ev('salto', {}); } if (m.vuel === 1) { m.vy -= G; m.y += m.vy; if (m.vy < 0 && m.k < 2) this.pon(m, 'panza', 2); if (m.y <= 0 && m.vy < 0) { m.y = 0; m.vuel = 2; m.vx = m.vz = 0; this.ev('temblor', {x: m.x, z: m.z}); m.dados = []; this.pega(m, g.d, {gir: 42, der: g.der, f: 1, py: 20}, 0); this.pon(m, 'panza', 3); return; } } if (this.avanza(m) && m.k === 3) fin(); return; }
  if (a === 'patin') { m.vx = m.k === 1 ? m.dir * 3.6 : m.vx * .8; if (m.k === 1) this.pega(m, g.d, {der: g.der, f: 1, py: 12}, 32); if (this.avanza(m)) fin(); return; }
  if (a === 'gira') { if (m.k >= 1) { var q2 = this.cerca(m); m.vx = q2 ? lim((q2.x - m.x) / 16, -1.9, 1.9) : 0; m.vz = q2 ? lim((q2.z - m.z) / 16, -.9, .9) : 0; this.pega(m, g.d, {gir: g.gir, der: g.der, f: 1, py: 60}, 0); if (this.T % 9 === 0) this.ev('aire', {}); } if (this.avanza(m)) { if (++m.vuel < (m.fas > 1 ? 7 : 5)) { m.k = 1; m.ft = 0; if (m.vuel % 2 === 0) m.dados = []; } else fin(); } return; }
  if (a === 'rueda') { if (m.k >= 1 && m.k <= 8) { m.vx = m.dir * (m.fas > 1 ? 4.4 : 3.6); var q3 = this.cerca(m); if (q3) m.vz = lim((q3.z - m.z) / 20, -.6, .6); this.pega(m, g.d, {gir: g.gir, der: g.der, f: 1, py: 24}, 0); if ((m.x < this.cam + 16 && m.dir < 0) || (m.x > this.cam + VISTA - 16 && m.dir > 0)) { m.dir = -m.dir; m.dados = []; this.ev('temblor', {}); if (++m.vuel >= (m.fas > 1 ? 4 : 2)) { m.vx = 0; this.pon(m, 'rueda', 9); return; } } if (m.k === 8 && m.ft >= 2) { m.k = 1; m.ft = 0; return; } } else { m.vx *= .8; m.vz = 0; } if (this.avanza(m)) fin(); return; }
  m.vx *= .8; m.vz = 0; if (c[2] && !m.sono && (a === 'pF' || a === 'kF' || a === 'arma')) m.vx = m.dir * 1.6; this.golpeFrame(m); if (this.avanza(m)) { if (a === 'pf' && m.dados.length && this.azar() < .6 && ++m.vuel < 3) { m.gol = null; this.ataca(m, this.azar() < .5 ? 'pf' : 'pF', m.vuel ? {d: m.m.d * 1.3, der: AT.pF.der, f: 1} : {d: m.m.d, p: 1.4}); return; } fin(); }
};
P.proyecta = function (m) {
  var p = this.cerca(m) || m.ops, x = m.x + m.dir * 24, d = Math.abs(p.x - m.x), S = this, mete = function (o) { o.de = 'm'; o.due = m; S.pro.push(o); }; this.ev('aire', {});
  if (m.tipo === 'nieve') { mete({t: 'bolon', x: x, y: 14, z: m.z, vx: m.dir * 2.9, vy: 0, g: 0, r: 15, d: m.m.d * 1.2, der: [3, 3.4], f: 1, pasa: 1}); if (m.fas > 1) [-1, 1].forEach(function (k) { mete({t: 'bolon', x: x, y: 14, z: m.z, vx: m.dir * 2.6, vz: k * .5, vy: 0, g: 0, r: 15, d: m.m.d, der: [3, 3.4], f: 1, pasa: 1}); }); }
  else if (m.tipo === 'casca') mete({t: 'nuez', x: x + m.dir * 14, y: 56, z: m.z, vx: m.dir * 4.4, vy: 0, g: 0, r: 5, d: m.m.d * .8, f: 1});
  else if (m.tipo === 'lanza' && m.v === 0) mete({t: 'nieve', x: x, y: 46, z: m.z, vx: m.dir * 3.4, vy: .7, g: .045, r: 5, d: m.m.d});
  else { var n = m.m.jefe ? (m.fas > 1 ? 3 : 2) : 1; for (var i = 0; i < n; i++) mete({t: 'bomba', x: x, y: 56, z: m.z, vx: m.dir * lim(d / 44 + (i - (n - 1) / 2) * .9, .8, 4.4), vz: lim((p.z - m.z) / 44 + (n > 1 ? (i - 1) * .35 : 0), -.8, .8), vy: 4.4, g: .24, r: 6, d: 0, bomba: 46 + i * 8}); }
};
P.paso3 = function () { // lo que vuela
  var S = this;
  this.pro.forEach(function (o) {
    o.x += o.vx; o.z += o.vz || 0; o.vy -= o.g; o.y += o.vy; if (o.vidaT !== undefined && --o.vidaT <= 0) o.quita = 1; if (o.x < S.cam - 60 || o.x > S.cam + VISTA + 60) o.quita = 1; if (o.z < -4 || o.z > FONDO + 4) o.vz = -(o.vz || 0);
    if (o.t === 'hielo') { if (o.esp > 0) { o.esp--; o.y = 170; o.vy = 0; return; } if (o.y <= 0) { o.quita = 1; S.ev('hieloroto', {x: o.x, z: o.z}); S.js.concat(S.ms).forEach(function (t) { if (t && Math.abs(t.x - o.x) < 13 + t.ala && Math.abs(t.z - o.z) < 13 && t.y < 40) S.duele(null, t, t.j ? 9 * S.N.d : 12, {der: [2, 2.6], f: 1}, t.x > o.x ? 1 : -1); }); } return; }
    if (o.t === 'tren') { if (o.esp > 0) { o.esp--; o.x -= o.vx; o.quita = 0; return; } if (o.x < S.cam - 110 || o.x > S.cam + VISTA + 110) o.quita = 1; else o.quita = 0; S.js.concat(S.ms).forEach(function (t) { if (t && t.fig && o.dados.indexOf(t) < 0 && Math.abs(t.x - o.x) < 34 && Math.abs(t.z - o.z) < 11 && t.y < 20) { o.dados.push(t); S.duele(null, t, t.j ? 11 * S.N.d : 16, {der: [3.4, 4], f: 1}, o.vx > 0 ? 1 : -1); } }); return; }
    if (o.bomba !== undefined) { if (o.y <= 0) { o.y = 0; o.vy = -o.vy * .35; o.vx *= .5; o.vz = (o.vz || 0) * .5; if (Math.abs(o.vy) < .6) { o.vy = 0; o.g = 0; o.vx *= .8; } } if (--o.bomba <= 0) { o.quita = 1; S.ev('explota', {x: o.x, y: o.y + 8, z: o.z}); S.js.concat(S.ms).forEach(function (t) { if (t && t.fig && Math.abs(t.x - o.x) < 34 + t.ala && Math.abs(t.z - o.z) < 20 && t.y < 50) S.duele(t.j ? null : null, t, t.j ? 13 * S.N.d : 15, {der: [3, 4], f: 1}, t.x > o.x ? 1 : -1); }); } return; }
    if (o.t === 'magia') return; if (o.y <= 0 && o.g) { o.quita = 1; S.ev('plof', {x: o.x, y: 2, z: o.z, q: o.t}); return; }
    (o.de === 'j' ? S.ms : S.js).forEach(function (t) { if (!t || o.quita || (o.ya && o.ya.indexOf(t) >= 0)) return; if (Math.abs(t.x - o.x) < o.r + t.ala && Math.abs(t.z - o.z) < 11 + (o.pasa ? 4 : 0) && o.y + o.r > t.y && o.y - o.r < t.y + t.alto) { if (S.duele(o.due, t, o.d * (o.de === 'm' ? S.N.d : 1), {der: o.der || 0, f: o.f, p: 2}, o.vx > 0 ? 1 : -1, o.x, o.y)) { if (o.pasa) (o.ya = o.ya || []).push(t); else o.quita = 1; S.ev('plof', {x: o.x, y: o.y, z: o.z, q: o.t}); } } });
    if (o.de === 'j' && !o.quita) S.obj.forEach(function (b) { if (b.vida > 0 && Math.abs(b.x - o.x) < 14 && Math.abs(b.z - o.z) < 12 && o.y < 40) { S.rompe(b, o.due); o.quita = 1; } });
    if (o.de === 'm' && o.pasa && !o.quita) S.js.forEach(function (p) { if (p && p.est === 'ataca' && p.gol && p.gol.f && Math.abs(p.x - o.x) < 46 && Math.abs(p.z - o.z) < 12 && S.cuadro(p)[2]) { o.quita = 1; S.ev('plof', {x: o.x, y: o.y, z: o.z, q: 'bolon'}); } });
  }); this.pro = this.pro.filter(function (o) { return !o.quita; });
  this.cosas.forEach(function (c) { c.t++; if (c.y > 0 || c.vy > 0) { c.vy -= .22; c.y += c.vy; if (c.y <= 0) { c.y = 0; if (c.vy < -1.4) c.vy = -c.vy * .4; else c.vy = 0; if (c.reg && c.vy) S.ev('suelo', {x: c.x, z: c.z}); } } if (c.t < 16 || c.y > 14) return;
    S.pie().forEach(function (p) { if (c.quita || Math.abs(p.x - c.x) > (c.reg ? 30 : 18) || Math.abs(p.z - c.z) > (c.reg ? 24 : 11) || p.y > 24 || (p.est !== 'libre' && p.est !== 'salta')) return;
      if (c.reg) { if (p.est !== 'libre') return; c.quita = 1; S.modo = 'ganada'; S.ft = 0; S.alza = p; p.est = 'alza'; p.vx = p.vz = 0; S.pon(p, 'alza'); S.pie().forEach(function (o) { if (o !== p) { o.est = 'gana'; o.y = 0; o.vx = o.vz = 0; S.pon(o, 'gana'); } }); S.ev('regalo', {q: c.q}); return; }
      if (COMIDA[c.q]) { if (p.vida >= p.max && c.t < 900) { if (p.est === 'libre' && c.q !== 'pavo' && c.t > 200) { /* se deja para cuando haga falta */ } return; } c.quita = 1; p.vida = Math.min(p.max, p.vida + COMIDA[c.q]); S.suma(p, 100); S.ev('come', {x: p.x, z: p.z, n: COMIDA[c.q], alto: p.alto}); }
      else if (PUNTOS[c.q]) { c.quita = 1; S.suma(p, PUNTOS[c.q]); S.ev('punto', {x: p.x, z: p.z, n: PUNTOS[c.q], alto: p.alto}); }
      else if (c.q === 'osito') { c.quita = 1; p.vidas++; S.ev('vida', {i: p.i, x: p.x, z: p.z}); } }); });
  this.cosas = this.cosas.filter(function (c) { return !c.quita && c.x > S.cam - 60; });
};
// ── oleadas y cámara ──
P.saca = function (s) { var S = this; s.split(' ').forEach(function (k, i) { var t = {e: 'elfo', a: 'elfa', g: 'gordo', l: 'lanza'}[k[0]], la = k[2], x = la === '>' ? S.cam + VISTA + 22 + i * 10 : la === '<' ? S.cam - 22 - i * 10 : S.cam + 110 + ((i * 97 + S.oi * 41) % 200), m = S.malo(t, +k[1], x, 8 + (i * 19 + S.oi * 7) % 44); m.espera = i * 16; if (la === '^') { m.y = 170 + i * 30; m.vy = 0; m.est = 'salta'; S.pon(m, 'salta', 3); m.espera = i * 12; } if (k[3] === '*') { m.arma = {t: 'baston', n: 12}; S.pon(m, 'quieto_a'); } S.ms.push(m); });
  if (this.vivos().length > 1 && this.niv > 0) { var ex = this.malo('elfo', this.fase % 4, this.cam - 30, 28); ex.espera = 60; this.ms.push(ex); } };
P.director = function () {
  var F = this.F, viv = this.ms.filter(function (m) { return m.est !== 'fin'; }).length, S = this;
  if (this.lock) { if (this.grupo && this.grupo.length && viv <= 1 && !this.jefe) this.saca(this.grupo.shift()); else if (this.grupo && !this.grupo.length && viv === 0 && !this.jefe) { this.lock = false; this.grupo = null; this.vamos = 150; this.ev('vamos'); } }
  else if (this.oi < F.ol.length && this.cam >= F.ol[this.oi][0]) { this.lock = true; this.vamos = 0; this.grupo = F.ol[this.oi][1].split('|'); this.oi++; this.saca(this.grupo.shift()); }
  else if (this.oi === F.ol.length && this.cam >= F.lar - VISTA - 1) { this.lock = true; this.vamos = 0; this.oi++; this.jefe = this.malo(F.jefe, 0, this.cam + VISTA + 30, 28); this.jefe.espera = 20; this.jefe.mt = 90; this.ms.push(this.jefe); this.ev('jefe', {q: F.jefe}); }
  if (!this.lock) { var L = this.pie(); if (L.length) { var mx = 0, mi = 1e9; L.forEach(function (p) { mx = Math.max(mx, p.x); mi = Math.min(mi, p.x); }); var ob = Math.min((mx + mi) / 2 - 160, mi - 14, F.lar - VISTA); if (this.oi < F.ol.length) ob = Math.min(ob, F.ol[this.oi][0]); if (ob > this.cam) this.cam += Math.min(3.4, (ob - this.cam) * .12 + .1); this.cam = Math.min(this.cam, F.lar - VISTA); } }
  if (this.vamos > 0) this.vamos--;
  if ((F.hielos || F.tren) && this.modo === 'juego' && viv && --this.peligro <= 0) { var p = this.cerca({x: this.cam + 192, z: 28}); this.peligro = (F.tren ? 520 : 230) + this.azar() * 200; if (p) { if (F.hielos) this.pro.push({t: 'hielo', x: lim(p.x + (this.azar() - .5) * 90, this.cam + 20, this.cam + VISTA - 20), z: lim(p.z + (this.azar() - .5) * 24, 2, FONDO - 2), y: 170, vx: 0, vy: 0, g: .32, r: 8, d: 0, esp: 55}); else { var d = this.azar() < .5 ? 1 : -1; this.pro.push({t: 'tren', x: d > 0 ? this.cam - 60 : this.cam + VISTA + 60, z: p.z, y: 0, vx: d * 4, vy: 0, g: 0, r: 12, d: 0, esp: 80, dados: []}); this.ev('tren'); } } }
};
P.mueve = function (f) { f.x += f.vx; f.z = lim(f.z + f.vz, 0, FONDO); if (f.j) f.x = lim(f.x, this.cam + 12, this.cam + VISTA - 12); else if (f.est !== 'libre' && f.est !== 'salta') { if (f.x < this.cam + 8 && f.vx < 0) { f.x = Math.min(f.x - f.vx, this.cam + 8); f.vx = f.est === 'cae' ? -f.vx * .4 : 0; } if (f.x > this.cam + VISTA - 8 && f.vx > 0) { f.x = Math.max(f.x - f.vx, this.cam + VISTA - 8); f.vx = f.est === 'cae' ? -f.vx * .4 : 0; } } };
P.paso = function (bs) {
  this.evs = []; this.T++; var S = this; this.js.forEach(function (p, i) { if (p) p.bot = bs[i] || 0; });
  if (this.para > 0) { this.para--; this.js.forEach(function (p) { if (!p) return; var n = p.bot & ~p.ant & BOT; if (n) { p.buf = n & SU ? SU : n & ES ? ES : n & SA ? SA : GO; p.bufT = 14; } p.ant = p.bot; }); return this.evs; }
  this.ft++;
  var sup = this.js.filter(function (p) { return p && p.est === 'ataca' && p.gol && p.gol.super && !p.sono; }); this.oscuro = sup.length > 0;
  if (this.oscuro) { sup.forEach(function (p) { S.paso1(p); }); return this.evs; }
  this.js.forEach(function (p) { if (!p) return; if (p.est === 'fuera') { p.fueraT++; p.ant = p.bot; return; } if (p.est === 'alza') return; S.paso1(p); if (p.est !== 'fin' && p.est !== 'fuera') S.mueve(p); });
  this.ms.forEach(function (m) { S.paso2(m); if (!(m.espera > 0)) S.mueve(m); }); this.ms = this.ms.filter(function (m) { return !m.quita; }); this.obj = this.obj.filter(function (o) { return o.vida > 0 && o.x > S.cam - 60; }); this.paso3();
  if (this.bonus) { if (this.modo === 'juego') { this.reloj--; if (!this.jefe || this.jefe.est === 'fin') { this.modo = 'bonusfin'; this.ft = 0; this.logro = true; this.vivos().forEach(function (p) { S.suma(p, 5000 + Math.floor(S.reloj / 60) * 200); }); this.ev('bonus', {si: 1}); } else if (this.reloj <= 0) { this.modo = 'bonusfin'; this.ft = 0; this.logro = false; this.ev('bonus', {si: 0}); } if (this.modo !== 'juego') this.pie().forEach(function (p) { p.est = 'gana'; p.y = 0; S.pon(p, S.logro ? 'gana' : 'quieto'); }); } return this.evs; }
  if (this.modo === 'juego') this.director();
  if (this.modo === 'juego' && this.js.every(function (p) { return !p || (p.est === 'fuera' && (S.cre <= 0 || p.fueraT > 600)); })) { this.modo = 'perdida'; this.ev('perdida'); }
  return this.evs;
};
var API = {Partida: Partida, FICHA: FICHA, MALO: MALO, FASES: FASES, COMIDA: COMIDA, VISTA: VISTA, FONDO: FONDO, MAXJ: MAXJ, B: {IZ: IZ, DE: DE, AR: AR, AB: AB, GO: GO, SA: SA, ES: ES, SU: SU, CO: CO}};
raiz.MOTOR = API; if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
