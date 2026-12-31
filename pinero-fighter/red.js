/* Juego online: conexión directa entre dos dispositivos (PeerJS) y sincronía de los combates.
   Cada dispositivo calcula el combate entero. Solo viajan los botones: mientras no llegan los del rival se supone que
   sigue pulsando lo mismo, y si no era así se vuelve atrás y se recalcula (por eso el retraso apenas se nota). */
(function (raiz) {
'use strict';
var MAXR = 12, TARDE = {ko: 1, tiempo: 1, gana: 1, ronda: 1, acabado: 1, empieza: 1};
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
function Sinc(C, yo, lejos) { // lejos: por el puente se tarda más; se da más margen (igual en los dos)
  var DEL = lejos ? 5 : 2; this.maxr = lejos ? 18 : MAXR;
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
  var adel = (this.cur - this.scur - this.sv) / 2, espera = this.cur - this.suyos.length >= this.maxr;
  if (espera) this.parado++; else this.parado = 0;
  if (!espera && !(adel >= 1 && ++this.freno >= (adel > 4 ? 2 : 6))) { this.mios.push(b | this.pend); this.pend = 0; this.simula(this.cur, sal); this.cur++; } else if (!espera) this.freno = 0;
  var c = Math.min(this.suyos.length, this.cur);
  for (; this.conf < c; this.conf++) { n = this.conf; if (n % 60 === 0) { this.hue[n] = huella(this.fotos[n]); this.uh = [n, this.hue[n]]; } (this.evs[n] || []).forEach(function (e) { if (TARDE[e.t]) sal.push(e); }); delete this.fotos[n]; delete this.usado[n]; delete this.evs[n - 9]; delete this.dichos[n - 9]; }
  return sal;
};

/* ── puente ── Cuando los dos aparatos no se dejan conectar directamente (hay routers que aíslan a los de su propia wifi), los
   botones pasan por un servidor público de mensajes (MQTT sobre WebSocket). Solo viajan el código de la partida y los botones. */
var PUENTES = []; // sin servidores: el puente queda apagado hasta que Pedro lo apruebe
function Mqtt(url, tema, dato) { this.url = url; this.tema = tema; this.dato = dato; this.vivo = true; this.listo = false; this.abre(); var s = this; this.reloj = setInterval(function () { if (s.listo) s.pon([0xc0, 0]); }, 20000); }
function cad(t) { var b = new TextEncoder().encode(t); return [b.length >> 8, b.length & 255].concat(Array.from(b)); }
function paq(tipo, c) { var n = c.length, l = []; do { l.push(n % 128 | (n > 127 ? 128 : 0)); n = n >> 7; } while (n); return [tipo].concat(l, c); }
Mqtt.prototype.pon = function (b) { try { if (this.ws && this.ws.readyState === 1) this.ws.send(new Uint8Array(b)); } catch (e) {} };
Mqtt.prototype.abre = function () {
  var s = this, w, buf = []; if (!this.vivo) return; clearTimeout(this.otra); this.listo = false; if (this.ws) { var v = this.ws; this.ws = null; try { v.close(); } catch (e) {} }
  try { w = this.ws = new WebSocket(this.url, 'mqtt'); } catch (e) { return; } w.binaryType = 'arraybuffer';
  w.onopen = function () { if (s.ws === w) s.pon(paq(0x10, cad('MQTT').concat([4, 2, 0, 60], cad('pf' + Math.random().toString(36).slice(2, 14))))); };
  w.onclose = function () { if (s.ws !== w) return; s.listo = false; s.ws = null; if (s.vivo) s.otra = setTimeout(function () { s.abre(); }, 1500); };
  w.onmessage = function (e) {
    if (s.ws !== w) return; buf = buf.concat(Array.from(new Uint8Array(e.data)));
    for (;;) { var n = 0, k = 1, m = 1; for (;;) { if (k >= buf.length || k > 4) return; n += (buf[k] & 127) * m; m *= 128; if (!(buf[k++] & 128)) break; } if (buf.length < k + n) return; var c = buf.slice(k, k + n), t = buf[0] >> 4; buf = buf.slice(k + n);
      if (t === 2) { if (c[1]) { w.close(); return; } s.pon(paq(0x82, [0, 1].concat(cad(s.tema), [0]))); } else if (t === 9) s.listo = true;
      else if (t === 3) { var j = null; try { j = JSON.parse(new TextDecoder().decode(new Uint8Array(c.slice(2 + c[0] * 256 + c[1])))); } catch (x) {} if (j) s.dato(j); } }
  };
};
Mqtt.prototype.envia = function (tema, m) { if (this.listo) this.pon(paq(0x30, cad(tema).concat(Array.from(new TextEncoder().encode(JSON.stringify(m)))))); };
Mqtt.prototype.fin = function () { this.vivo = false; clearInterval(this.reloj); clearTimeout(this.otra); if (this.ws) try { this.ws.close(); } catch (e) {} };

/* ── conexión ── */
function Red(avisa) { this.avisa = avisa; this.peer = null; this.con = null; this.yo = 0; this.cod = ''; this.abierta = false; this.fallos = 0; this.vivo = true; this.ult = 0; this.lat = 0; var s = this; this.reloj = setInterval(function () { s.tic(); }, 1000); }
var PRE = 'pinero-fighter-';
function carga(ok, mal) { if (raiz.Peer) return ok(); var e = document.createElement('script'); e.src = 'peerjs.min.js?v=3'; e.onload = ok; e.onerror = function () { e.remove(); mal(); }; document.head.appendChild(e); }
Red.prototype.crea = function (cod, token) { this.yo = 0; this.token = token || Math.random().toString(36).slice(2); this.abre(cod ? function () { return cod; } : function () { var c = ''; while (c.length < 5) c += Math.floor(Math.random() * 10); return c; }, cod); };
Red.prototype.une = function (cod) { this.yo = 1; this.cod = cod; this.abre(null); };
Red.prototype.quita = function () { clearInterval(this.pide); clearTimeout(this.sin); (this.pu || []).forEach(function (m) { m.fin(); }); this.pu = []; };
Red.prototype.tiende = function () { // se prepara el puente a la vez que la conexión directa, y solo se cruza si esa no sale
  var s = this, base = PRE + this.cod, id = this.id = this.id || Math.random().toString(36).slice(2, 12), t0 = Date.now(); this.quita();
  this.pu = (raiz.PUENTES || PUENTES).map(function (u) { var m = new Mqtt(u, base + (s.yo ? '/1/' + id : '/0'), function (j) { s.cruza(m, base, j); }); return m; });
  if (this.yo) this.pide = setInterval(function () { if (!s.vivo || s.abierta) return clearInterval(s.pide); var d = Date.now() - t0; s.pu.forEach(function (m, i) { if (d > 5000 + i * 2000) m.envia(base + '/0', {de: id, t: 'pide'}); }); }, 1000);
  else (function mira() { s.sin = setTimeout(function () { if (!s.vivo || s.abierta || s.lista) return; if (s.pu.some(function (m) { return m.listo; })) { s.lista = true; s.avisa('lista'); } else mira(); }, 4000); })();
};
Red.prototype.cruza = function (m, base, j) {
  var s = this, c = this.con; if (!this.vivo) return;
  if (j.t === 'm') { if (c && c.puente === m && (this.yo || j.de === c.id)) this.oye(j.m); return; }
  if (this.yo) { if (this.abierta) return; if (j.t === 'vale') { m.envia(base + '/0', {de: this.id, t: 'cruzo'}); this.porPuente(m, base + '/0', this.id); } else if (j.t === 'llena') this.avisa('dato', {t: 'llena'}); return; }
  if (j.t === 'pide') { if (!this.abierta) { this.vale = j.de; m.envia(base + '/1/' + j.de, {t: 'vale'}); } else if (c && c.puente && c.id !== j.de) m.envia(base + '/1/' + j.de, {t: 'llena'}); }
  else if (j.t === 'cruzo') { if (j.de !== this.vale || this.abierta && (c && c.puente || Date.now() - this.desde > 8000)) return m.envia(base + '/1/' + j.de, {t: 'llena'}); this.porPuente(m, base + '/1/' + j.de, j.de); }
};
Red.prototype.porPuente = function (m, tema, id) {
  var v = this.con, n = 0, s = this; this.con = {puente: m, id: id, get open() { return m.listo; }, send: function (x) { if (x.t === 'b' && n++ % 3) return; m.envia(tema, {de: s.id, t: 'm', m: x}); }, close: function () {}}; if (v) try { v.close(); } catch (e) {} this.lejos = true; this.abrio();
};
Red.prototype.abrio = function () { clearTimeout(this.tope); clearTimeout(this.rel); clearInterval(this.pide); this.abierta = true; this.desde = this.ult = Date.now(); this.envia({t: 'hola', v: 7}); this.avisa('abierta'); };
Red.prototype.oye = function (m) { this.ult = Date.now(); if (m.t === 'p') return this.envia({t: 'q', d: m.d}); if (m.t === 'q') { this.lat = Math.round(performance.now() - m.d); return; } this.avisa('dato', m); };
Red.prototype.vuelve = function (ms) { // al volver de otra aplicación (WhatsApp) las conexiones pueden estar muertas sin saberlo
  if (!this.vivo) return; if (ms > 8000) { (this.pu || []).forEach(function (m) { m.abre(); }); var p = this.peer; if (!this.abierta && p && p.open && !p.destroyed) try { p.disconnect(); } catch (e) {} } this.despierta();
};
Red.prototype.falla = function (t) { if (this.vivo && !this.abierta && !(this.pu || []).some(function (m) { return m.listo; })) this.avisa('mal', t); };
Red.prototype.abre = function (nuevo, fijo) {
  var s = this; if (nuevo) s.cod = nuevo(); s.lista = false; s.tiende(); carga(function () {
    if (!s.vivo) return; var o = Object.assign({config: {iceServers: [{urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478']}], sdpSemantics: 'unified-plan'}}, s.token ? {token: s.token} : {}, raiz.PEERCFG), p = s.peer = nuevo ? new raiz.Peer(PRE + s.cod, o) : new raiz.Peer(o);
    p.on('open', function () { if (s.peer !== p) return; if (!s.lista) { s.lista = true; s.avisa('lista'); } if (s.yo && !s.abierta && !s.con) s.llama(); });
    p.on('connection', function (c) { if (s.yo || s.abierta) { c.on('open', function () { c.send({t: 'llena'}); setTimeout(function () { c.close(); }, 500); }); return; } s.engancha(c); });
    p.on('disconnected', function () { if (s.vivo && !s.abierta && s.peer === p && !p.destroyed) setTimeout(function () { s.despierta(); }, 1200); });
    p.on('error', function (e) {
      if (s.peer !== p || !s.vivo || s.abierta) return;
      if (e.type === 'unavailable-id' && nuevo) { if (s.lista) return; p.destroy(); if (fijo) setTimeout(function () { if (s.vivo && !s.abierta) s.abre(nuevo, fijo); }, 3000); else s.abre(nuevo); }
      else if (e.type === 'peer-unavailable') { s.con = null; s.avisa('nadie'); clearTimeout(s.rel); s.rel = setTimeout(function () { s.llama(); }, 2500); }
      else if (e.type === 'browser-incompatible') s.falla('ESTE NAVEGADOR NO PERMITE JUGAR ONLINE.');
      else if (!s.lista) { if (p.destroyed || ++s.fallos > 3) s.falla('NO CONSIGO CONECTAR. COMPRUEBA TU INTERNET.'); }
    });
  }, function () { setTimeout(function () { s.falla('NO CONSIGO CONECTAR. COMPRUEBA TU INTERNET.'); }, 5000); });
};
Red.prototype.despierta = function () { var p = this.peer; if (this.vivo && !this.abierta && p && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (e) {} };
Red.prototype.llama = function () { var s = this; if (!this.vivo || this.abierta || !this.peer || this.peer.destroyed) return; if (this.peer.disconnected) { this.despierta(); clearTimeout(this.rel); this.rel = setTimeout(function () { s.llama(); }, 2500); return; } var c = this.peer.connect(PRE + this.cod, {serialization: 'json', reliable: false}); if (c) this.engancha(c); };
Red.prototype.engancha = function (c) {
  var s = this; if (this.con && this.con !== c) try { this.con.close(); } catch (e) {} this.con = c; clearTimeout(this.tope);
  this.tope = setTimeout(function () { if (s.con !== c || s.abierta || !s.vivo) return; s.con = null; try { c.close(); } catch (e) {} if (s.yo) { if (++s.nored >= 3) s.avisa('mal', 'NO CONSIGO UNIROS. QUE LOS DOS RECARGUEN LA PÁGINA Y PROBAD CON UN CÓDIGO NUEVO.'); else s.llama(); } }, 14000);
  c.on('open', function () { if (s.con !== c || !s.vivo) return; if (s.abierta) return; s.abrio(); });
  c.on('data', function (m) { if (s.con !== c || !s.vivo) return; s.oye(m); });
  c.on('close', function () { if (s.con === c && s.abierta && s.vivo) s.avisa('corte'); });
  c.on('error', function () {});
};
Red.prototype.nored = 0;
Red.prototype.envia = function (m) { if (this.abierta && this.con && this.con.open) try { this.con.send(m); } catch (e) {} };
Red.prototype.tic = function () { if (!this.abierta) return; this.envia({t: 'p', d: performance.now()}); if (Date.now() - this.ult > 20000) this.avisa('corte'); };
Red.prototype.cierra = function () { if (!this.vivo) return; this.envia({t: 'adios'}); this.vivo = false; clearInterval(this.reloj); clearTimeout(this.rel); clearTimeout(this.tope); var p = this.peer, z = this; setTimeout(function () { z.quita(); }, 300); if (p) setTimeout(function () { p.destroy(); }, 300); };
raiz.RED = {Red: Red, Sinc: Sinc};
if (typeof module !== 'undefined') module.exports = raiz.RED;
})(typeof window !== 'undefined' ? window : globalThis);
