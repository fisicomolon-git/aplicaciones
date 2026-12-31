/* Juego online: conexión directa entre dos dispositivos (PeerJS) y sincronía de los combates.
   Cada dispositivo calcula el combate entero. Solo viajan los botones: mientras no llegan los del rival se supone que
   sigue pulsando lo mismo, y si no era así se vuelve atrás y se recalcula (por eso el retraso apenas se nota). */
(function (raiz) {
'use strict';
var DEL = 2, MAXR = 12, TARDE = {ko: 1, tiempo: 1, gana: 1, ronda: 1, acabado: 1, empieza: 1};
function foto(C) {
  var o = {}, k; for (k in C) if (C.hasOwnProperty(k) && k !== 'f' && k !== 'ev' && k !== 'op') o[k] = C[k];
  o.fin = C.fin ? Object.assign({}, C.fin) : null; o.balas = C.balas.map(function (b) { return Object.assign({}, b); });
  o.f = C.f.map(function (q) { var p = Object.assign({}, q); p.hist = q.hist.slice(); p.presa = q.presa ? q.presa.i + 1 : 0; delete p.flash; return p; }); return o;
}
function vuelve(C, o) {
  var k; for (k in C) if (C.hasOwnProperty(k) && k !== 'f' && k !== 'ev' && k !== 'op' && !(k in o)) delete C[k];
  for (k in o) if (k !== 'f') C[k] = o[k]; C.fin = o.fin ? Object.assign({}, o.fin) : null; C.balas = o.balas.map(function (b) { return Object.assign({}, b); });
  C.f.forEach(function (q, i) { var p = o.f[i], k; for (k in q) if (q.hasOwnProperty(k) && k !== 'flash' && !(k in p)) delete q[k]; for (k in p) q[k] = p[k]; q.hist = p.hist.slice(); q.presa = p.presa ? C.f[p.presa - 1] : null; });
}
function huella(o) { var s = [o.fase, o.ft, o.tiempo, o.ronda, o.balas.map(function (b) { return b.x + '/' + b.g; })].concat(o.f.map(function (q) { return [q.x, q.y, q.vx, q.emp, q.vida, q.sup, q.est, q.an, q.k, q.t, q.gana]; })).join('|'), h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }
function Sinc(C, yo) {
  this.C = C; this.yo = yo; this.cur = 0; this.mios = []; this.suyos = []; for (var i = 0; i < DEL; i++) { this.mios.push(0); this.suyos.push(0); }
  this.ack = DEL; this.scur = 0; this.sv = 0; this.fotos = {}; this.usado = {}; this.evs = {}; this.dichos = {}; this.sucio = -1; this.conf = 0; this.parado = 0; this.freno = 0; this.pend = 0; this.hue = {}; this.uh = null; this.roto = false; this.atras = 0;
}
Sinc.prototype.recibe = function (p) {
  for (var i = 0; i < p.b.length; i++) { var n = p.a + i; if (n !== this.suyos.length) continue; this.suyos.push(p.b[i]); if (n < this.cur && this.usado[n] !== p.b[i] && (this.sucio < 0 || n < this.sucio)) this.sucio = n; }
  this.ack = Math.max(this.ack, p.k); if (p.c >= this.scur) { this.scur = p.c; this.sv = p.v; }
  if (p.h) { var m = this.hue[p.h[0]]; if (m !== undefined && m !== p.h[1]) this.roto = true; }
};
Sinc.prototype.manda = function () { return {t: 'b', a: this.ack, b: this.mios.slice(this.ack), k: this.suyos.length, c: this.cur, v: this.cur - this.scur, h: this.uh}; };
Sinc.prototype.simula = function (n, sal) {
  var r = n < this.suyos.length ? this.suyos[n] : this.suyos[this.suyos.length - 1], m = this.mios[n], s = this; this.fotos[n] = foto(this.C); this.usado[n] = r;
  var ev = this.C.paso(this.yo ? r : m, this.yo ? m : r).map(function (e) { return Object.assign({}, e); }); this.evs[n] = ev;
  ev.forEach(function (e) { if (TARDE[e.t]) return; var k = e.t + (e.i === undefined ? '' : e.i); for (var j = n - 4; j <= n + 4; j++) if (j !== n && s.dichos[j] && s.dichos[j][k] && !(s.evs[j] || []).some(function (x) { return x.t === e.t && x.i === e.i; })) return; var d = s.dichos[n] || (s.dichos[n] = {}); if (d[k]) return; d[k] = 1; sal.push(e); });
};
Sinc.prototype.paso = function (b) { // un paso de juego; devuelve los sucesos que hay que contar
  var sal = [], n, s = this; this.pend |= b & ~15;
  if (this.sucio >= 0) { this.atras = this.cur - this.sucio; vuelve(this.C, this.fotos[this.sucio]); for (n = this.sucio; n < this.cur; n++) this.simula(n, sal); this.sucio = -1; } else this.atras = 0;
  var adel = (this.cur - this.scur - this.sv) / 2, espera = this.cur - this.suyos.length >= MAXR;
  if (espera) this.parado++; else this.parado = 0;
  if (!espera && !(adel >= 1 && ++this.freno >= (adel > 4 ? 2 : 6))) { this.mios.push(b | this.pend); this.pend = 0; this.simula(this.cur, sal); this.cur++; } else if (!espera) this.freno = 0;
  var c = Math.min(this.suyos.length, this.cur);
  for (; this.conf < c; this.conf++) { n = this.conf; if (n % 60 === 0) { this.hue[n] = huella(this.fotos[n]); this.uh = [n, this.hue[n]]; } (this.evs[n] || []).forEach(function (e) { if (TARDE[e.t]) sal.push(e); }); delete this.fotos[n]; delete this.usado[n]; delete this.evs[n - 9]; delete this.dichos[n - 9]; }
  return sal;
};

/* ── conexión ── */
function Red(avisa) { this.avisa = avisa; this.peer = null; this.con = null; this.yo = 0; this.cod = ''; this.abierta = false; this.fallos = 0; this.vivo = true; this.ult = 0; this.lat = 0; var s = this; this.reloj = setInterval(function () { s.tic(); }, 1000); }
var PRE = 'fin-de-ano-fighter-';
function carga(ok, mal) { if (raiz.Peer) return ok(); var e = document.createElement('script'); e.src = 'peerjs.min.js?v=3'; e.onload = ok; e.onerror = function () { e.remove(); mal(); }; document.head.appendChild(e); }
Red.prototype.crea = function () { this.yo = 0; this.abre(function () { var c = ''; while (c.length < 5) c += Math.floor(Math.random() * 10); return c; }); };
Red.prototype.une = function (cod) { this.yo = 1; this.cod = cod; this.abre(null); };
Red.prototype.abre = function (nuevo) {
  var s = this; carga(function () {
    if (!s.vivo) return; if (nuevo) s.cod = nuevo(); var o = raiz.PEERCFG || {}, p = s.peer = nuevo ? new raiz.Peer(PRE + s.cod, o) : new raiz.Peer(o); s.lista = false;
    p.on('open', function () { if (s.peer !== p) return; s.lista = true; s.avisa('lista'); if (s.yo && !s.abierta && !s.con) s.llama(); });
    p.on('connection', function (c) { if (s.yo || s.abierta) { c.on('open', function () { c.send({t: 'llena'}); setTimeout(function () { c.close(); }, 500); }); return; } s.engancha(c); });
    p.on('disconnected', function () { if (s.vivo && !s.abierta && s.peer === p && !p.destroyed) setTimeout(function () { s.despierta(); }, 1200); });
    p.on('error', function (e) {
      if (s.peer !== p || !s.vivo || s.abierta) return;
      if (e.type === 'unavailable-id' && nuevo) { p.destroy(); s.abre(nuevo); }
      else if (e.type === 'peer-unavailable') { s.con = null; s.avisa('nadie'); clearTimeout(s.rel); s.rel = setTimeout(function () { s.llama(); }, 2500); }
      else if (e.type === 'browser-incompatible') s.avisa('mal', 'ESTE NAVEGADOR NO PERMITE JUGAR ONLINE.');
      else if (!s.lista) { if (p.destroyed || ++s.fallos > 3) s.avisa('mal', 'NO CONSIGO CONECTAR. COMPRUEBA TU INTERNET.'); }
    });
  }, function () { if (s.vivo) s.avisa('mal', 'NO CONSIGO CONECTAR. COMPRUEBA TU INTERNET.'); });
};
Red.prototype.despierta = function () { var p = this.peer; if (this.vivo && !this.abierta && p && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (e) {} };
Red.prototype.llama = function () { var s = this; if (!this.vivo || this.abierta || !this.peer || this.peer.destroyed) return; if (this.peer.disconnected) { this.despierta(); clearTimeout(this.rel); this.rel = setTimeout(function () { s.llama(); }, 2500); return; } var c = this.peer.connect(PRE + this.cod, {serialization: 'json', reliable: false}); if (c) this.engancha(c); };
Red.prototype.engancha = function (c) {
  var s = this; if (this.con && this.con !== c) try { this.con.close(); } catch (e) {} this.con = c; clearTimeout(this.tope);
  this.tope = setTimeout(function () { if (s.con !== c || s.abierta || !s.vivo) return; s.con = null; try { c.close(); } catch (e) {} if (s.yo) { if (++s.nored >= 2) s.avisa('mal', 'VUESTRAS REDES NO SE DEJAN CONECTAR. PROBAD CON LA MISMA WIFI.'); else s.llama(); } }, 14000);
  c.on('open', function () { if (s.con !== c || !s.vivo) return; clearTimeout(s.tope); clearTimeout(s.rel); s.abierta = true; s.ult = Date.now(); s.envia({t: 'hola', v: 4}); s.avisa('abierta'); });
  c.on('data', function (m) { if (s.con !== c || !s.vivo) return; s.ult = Date.now(); if (m.t === 'p') return s.envia({t: 'q', d: m.d}); if (m.t === 'q') { s.lat = Math.round(performance.now() - m.d); return; } s.avisa('dato', m); });
  c.on('close', function () { if (s.con === c && s.abierta && s.vivo) s.avisa('corte'); });
  c.on('error', function () {});
};
Red.prototype.nored = 0;
Red.prototype.envia = function (m) { if (this.abierta && this.con && this.con.open) try { this.con.send(m); } catch (e) {} };
Red.prototype.tic = function () { if (!this.abierta) return; this.envia({t: 'p', d: performance.now()}); if (Date.now() - this.ult > 20000) this.avisa('corte'); };
Red.prototype.cierra = function () { if (!this.vivo) return; this.envia({t: 'adios'}); this.vivo = false; clearInterval(this.reloj); clearTimeout(this.rel); clearTimeout(this.tope); var p = this.peer; if (p) setTimeout(function () { p.destroy(); }, 300); };
raiz.RED = {Red: Red, Sinc: Sinc};
if (typeof module !== 'undefined') module.exports = raiz.RED;
})(typeof window !== 'undefined' ? window : globalThis);
