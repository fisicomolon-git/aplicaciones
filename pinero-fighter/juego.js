/* Pantallas, dibujo y mandos. Las reglas del combate están en motor.js */
(function () {
'use strict';
var W = 384, H = 216, SUELO = 198, B = MOTOR.B, lz = document.getElementById('lienzo'), vis = lz.getContext('2d'), base = document.createElement('canvas'); base.width = W; base.height = H; var g = base.getContext('2d'); g.imageSmoothingEnabled = false;
var $ = function (q) { return document.querySelector(q); }, $$ = function (q) { return [].slice.call(document.querySelectorAll(q)); };
var IMG = {}, blanco = {}, QUI = ['chary', 'pedro', 'juanantonio', 'raquel', 'francis', 'sergio', 'javier', 'paula', 'cintia', 'sara', 'mario', 'charo', 'abuelo', 'elfi'], TIRAN = ['juanantonio', 'paula', 'sergio', 'mario', 'raquel', 'francis', 'charo', 'abuelo', 'elfi'], NQ = QUI.length, LISTA = QUI.map(function (q) { return [q, q + '2', 'cara_' + q, 'cara_' + q + '2', 'r_' + q + '_t', 'r_' + q + '_s', 'r_gana_' + q].join(' '); }).join(' ').split(' ').concat(TIRAN.map(function (q) { return 'tiro_' + q + '1'; }), TIRAN.map(function (q) { return 'tiro_' + q + '2'; }), 'logo publico intro_calle villa_cielo villa_lejos villa_medio villa_suelo nochevieja_cielo nochevieja_lejos nochevieja_medio nochevieja_suelo letra r_ronda1 r_ronda2 r_ronda3 r_luchar r_ko r_perfecto r_tiempo r_empate r_pausa r_vs'.split(' '));
var ESC = [{id: 'villa', n: 'VILLAHUECOS', mus: 'quiosco'}, {id: 'nochevieja', n: 'NOCHEVIEJA EN VILLAHUECOS', mus: 'fiestas'}], NE = ESC.length, NIV = ['FÁCIL', 'NORMAL', 'DIFÍCIL'], CASA = {chary: 0, pedro: 1, cintia: 0, sara: 1, juanantonio: 0, raquel: 1, francis: 0, sergio: 0, javier: 1, paula: 1, mario: 0, charo: 1, abuelo: 0, elfi: 1}, LARGO = {juanantonio: 'JUAN ANTONIO', charo: 'ABUELA CHARO', abuelo: 'ABUELO PEDRO'};
function nom(q) { return LARGO[q] || q; }
/* el torneo dura todo el día 31: rivales, escenario y hora de cada combate */
var ORDEN = ['mario', 'sara', 'paula', 'cintia', 'javier', 'raquel', 'sergio', 'francis', 'juanantonio', 'pedro', 'chary', 'elfi', 'charo', 'abuelo'], DIA = [[0, '10:00'], [0, '11:00'], [0, '12:00'], [0, '13:00'], [0, '14:30'], [0, '16:00'], [0, '17:00'], [0, '18:00'], [1, '19:00'], [1, '20:30'], [1, '22:00'], [1, '23:00'], [1, '23:59']];
var FRASE = {elfi: ['¿YO? ¡SI SOLO SOY UN MUÑECO!', '¡TRAVESURA CUMPLIDA!', '¡A DORMIR, QUE TENGO FAENA!'], juanantonio: ['¡AL PUNTO Y SIN QUEMARSE!', '¡OTRA RONDA DE CHORIZO!', 'EN MI BARBACOA MANDO YO.'], raquel: ['¡OLÉ, OLÉ Y OLÉ!', '¡Y SIN DESPEINARME!', 'LA PULSERA ME LA DEVUELVES.'], francis: ['VICTORIA CALCULADA AL 100 %.', '¡Y EN ZAPATILLAS DE CASA!', 'ERROR 404: RIVAL NO ENCONTRADO.'], sergio: ['¡GOL POR TODA LA ESCUADRA!', '¡TARJETA ROJA PARA TI!', '¿JUGAMOS LA VUELTA?'], javier: ['¡MENUDA BAJADA!', 'TE HAS QUEDADO HELADO.', '¡PISTA NEGRA SUPERADA!'], paula: ['EL CRISTAL YA LO SABÍA.', '¡CUIDADO CON MI MELENA!', '¿TE HAS MAREADO?'], mario: ['¡MI DINO TIENE HAMBRE!', '¡GRRRR! ¡HE GANADO!', '¡SOY EL MÁS FUERTE DEL MUNDO!'], charo: ['¡A QUE VOY YO Y LA ENCUENTRO!', '¡Y AHORA, A PONER LA MESA!', '¡LA ZAPATILLA NUNCA FALLA!'], abuelo: ['¡CORTADO BIEN FINITO!', '¿QUIÉN QUIERE JAMÓN?', '¡AÚN ESTOY HECHO UN CHAVAL!'], chary: ['¡APROBADO EL PRÁCTICO!', '¡INTERMITENTE, ESPEJO Y TORTAZO!', '¡TE PONGO LA L POR NOVEL!'], pedro: ['¡LA FÍSICA SIEMPRE GANA!', 'ACCIÓN, REACCIÓN... ¡Y AL SUELO!', 'NI SE ME HAN CAÍDO LAS GAFAS.'], cintia: ['¡TE HE GANADO CON EL CORAZÓN!', '¡PUEDO DAR VOLTERETAS TODO EL AÑO!', '¿OTRA VEZ? ¡VENGA!'], sara: ['¡SOY PEQUEÑA PERO MATONA!', '¡AGUA VA! ¡Y FELIZ AÑO!', '¡CROQUETA, CROQUETA, CROQUETA!']};
var S = {niv: 1, mus: 1, fx: 1}; try { Object.assign(S, JSON.parse(localStorage.getItem('pinero-fighter') || '{}')); } catch (e) {} function guarda() { try { localStorage.setItem('pinero-fighter', JSON.stringify(S)); } catch (e) {} } if (!S.son) { S.son = 1; S.fx = 1; guarda(); } SON.vol(S.mus, S.fx); // los efectos vuelven a encenderse una vez
var tor = null, pan = 'carga', T = 0, tp = 0, zonas = [], cur = 0, C = null, riv = null, modo = 1, eli = [0, 1], ok = [0, 0], esc = 0, fx = [], tiembla = 0, flash = 0, cartel = null, combos = [null, null], vv = [1, 1], pausado = false, rastro = [[], []], frase = '', luces = [0, 0], cubreE = false, volver = 'menu', fund = 0, red = null, sinc = null, on = {}, menuOn = false, sala = '', dig = '', aviso = '';

/* ── mandos ── */
var tec = {}, tac = 0, puls = [];   // puls: acciones de menú
var K1 = {KeyW: B.AR, KeyA: B.IZ, KeyS: B.AB, KeyD: B.DE}, KF = {ArrowUp: B.AR, ArrowLeft: B.IZ, ArrowDown: B.AB, ArrowRight: B.DE};
var KU = {KeyU: B.PF, KeyI: B.PG, KeyJ: B.KF, KeyK: B.KG, KeyO: B.ES, KeyL: B.SU}, KP = {Numpad4: B.PF, Numpad5: B.PG, Numpad1: B.KF, Numpad2: B.KG, Numpad6: B.ES, Numpad3: B.SU}, KI = {KeyF: B.PF, KeyG: B.PG, KeyV: B.KF, KeyB: B.KG, KeyH: B.ES, KeyN: B.SU};
function lee() { var b = 0; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) if (tec[k]) b |= arguments[i][k]; return b; }
var MENU = {ArrowUp: 'ar', KeyW: 'ar', ArrowDown: 'ab', KeyS: 'ab', ArrowLeft: 'iz', KeyA: 'iz', ArrowRight: 'de', KeyD: 'de', Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', KeyU: 'ok', KeyF: 'ok', Escape: 'no', Backspace: 'no', KeyP: 'pausa'};
addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; SON.abre(); document.body.classList.remove('tactil'); if (/^(Arrow|Space|Numpad|Digit|Key|Enter|Escape|Backspace)/.test(e.code)) e.preventDefault(); if (e.repeat) return; tec[e.code] = 1; if (pan === 'codigo' && /^(Digit|Numpad)\d$/.test(e.code)) return pone(e.code.slice(-1)); if (pan === 'codigo' && e.code === 'Backspace') return pone('<'); var j = /^Arrow|Numpad/.test(e.code) ? 1 : 0; if (MENU[e.code]) puls.push([MENU[e.code], j]); });
addEventListener('keyup', function (e) { delete tec[e.code]; });
addEventListener('blur', function () { tec = {}; dedos = {}; tac = 0; pinta_mandos(); if (pan === 'pelea' && modo !== 5 && C && C.fase !== 'acabado') pausado = true; });
document.addEventListener('visibilitychange', function () { SON.duerme(document.hidden); if (document.hidden) oculto = Date.now(); else if (red) red.vuelve(Date.now() - oculto); }); var oculto = 0;
function guarda(o) { try { if (o) sessionStorage.setItem(PRES, JSON.stringify(o)); else sessionStorage.removeItem(PRES); } catch (e) {} }
var PRES = 'sala-abierta' + location.pathname, mia = null; try { mia = JSON.parse(sessionStorage.getItem(PRES)); if (mia && Date.now() - mia.t > 18e5) mia = null; } catch (e) {} // si el móvil descarga la página mientras se manda el código, la sala se vuelve a abrir igual
addEventListener('hashchange', function () { if (/sala=\d{5}/.test(location.hash)) location.reload(); });
var gpa = [{}, {}];
function mandoPad(i) {
  var l = navigator.getGamepads ? [].filter.call(navigator.getGamepads(), function (p) { return p && p.connected; }) : [], p = l[i]; if (!p) return 0; var b = 0, q = function (n) { return p.buttons[n] && p.buttons[n].pressed; }, x = p.axes[0] || 0, y = p.axes[1] || 0;
  if (q(14) || x < -.45) b |= B.IZ; if (q(15) || x > .45) b |= B.DE; if (q(12) || y < -.55) b |= B.AR; if (q(13) || y > .55) b |= B.AB; if (q(2)) b |= B.PF; if (q(3)) b |= B.PG; if (q(0)) b |= B.KF; if (q(1)) b |= B.KG; if (q(5) || q(4)) b |= B.ES; if (q(7) || q(6)) b |= B.SU;
  var m = {iz: b & B.IZ, de: b & B.DE, ar: b & B.AR, ab: b & B.AB, ok: q(0), no: q(1), pausa: q(9)}; for (var k in m) { if (m[k] && !gpa[i][k]) { puls.push([k === 'no' && pan === 'pelea' && !pausado && !menuOn ? 'nada' : k, i]); SON.abre(); } gpa[i][k] = m[k]; } return b;
}
// táctil: cruceta que sigue el dedo y botones
var cruz = $('#cruz'), dedos = {};
function dir(e) { var r = cruz.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; if (Math.hypot(x, y) < .22) return 0; var a = Math.round(Math.atan2(y, x) / (Math.PI / 4)); return {'0': B.DE, '1': B.DE | B.AB, '2': B.AB, '3': B.AB | B.IZ, '4': B.IZ, '-4': B.IZ, '-3': B.IZ | B.AR, '-2': B.AR, '-1': B.AR | B.DE}[a]; }
function junta() { tac = 0; for (var k in dedos) tac |= dedos[k]; pinta_mandos(); }
function pinta_mandos() { $$('.bot').forEach(function (b) { b.classList.toggle('act', !!(tac & +b.dataset.b)); }); $$('#cruz [data-d]').forEach(function (p) { p.classList.toggle('act', !!(tac & +p.dataset.d)); }); }
function botonEn(e) { var el = document.elementFromPoint(e.clientX, e.clientY); return el && el.classList.contains('bot') ? +el.dataset.b : 0; }
$('#mandos').addEventListener('pointerdown', function (e) { SON.abre(); e.preventDefault(); if (e.target.id === 'parar') { puls.push(['pausa', 0]); return; } if (cruz.contains(e.target)) { dedos[e.pointerId] = dir(e); cruz.setPointerCapture(e.pointerId); } else { var b = botonEn(e); if (!b) return; dedos[e.pointerId] = b; if (e.target.releasePointerCapture) try { e.target.releasePointerCapture(e.pointerId); } catch (x) {} } junta(); });
addEventListener('pointermove', function (e) { if (!(e.pointerId in dedos)) return; if (dedos[e.pointerId] < 16) dedos[e.pointerId] = dir(e); else return; junta(); }); // un dedo que resbala no aprieta el botón de al lado
['touchend', 'touchcancel'].forEach(function (n) { addEventListener(n, function (e) { if (!e.touches.length && Object.keys(dedos).length) { dedos = {}; junta(); } }, {passive: true}); });
['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function (e) { if (e.pointerId in dedos) { delete dedos[e.pointerId]; junta(); } }); });
addEventListener('contextmenu', function (e) { e.preventDefault(); });
lz.addEventListener('pointerdown', function (e) { SON.abre(); if (e.pointerType === 'touch') document.body.classList.add('tactil'), mide(); var r = lz.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; for (var i = zonas.length - 1; i >= 0; i--) { var z = zonas[i]; if (x >= z[0] && y >= z[1] && x < z[0] + z[2] && y < z[1] + z[3]) { z[4](x, y); return; } } });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('tactil');
/* Lienzo ligero: si la escala es exacta (una tele de 1080p) o el aparato va justo, se pinta en pequeño y lo agranda el navegador.
   Así no se acumulan fotogramas atrasados, que se notan como si los botones respondieran tarde. */
var esca = 0, ligero = /\bTV\b|AFT|BRAVIA|SmartTV|Tizen|Web0S/i.test(navigator.userAgent), lentos = 0;
function vigila(dt) { if (ligero || document.hidden) return; if (dt > 24 && dt < 400) lentos++; else if (lentos > 0) lentos -= .5; if (lentos > 40) { ligero = true; mide(); } }
function mide() { var tact = document.body.classList.contains('tactil'), w = innerWidth, h = innerHeight, s = Math.min(w / W, h / H), n = Math.max(1, Math.ceil(s * (devicePixelRatio || 1) - .01)); var ex = s * (devicePixelRatio || 1); n = ligero || Math.abs(ex - Math.round(ex)) < .004 ? 1 : Math.min(n, 8); if (n !== esca) { esca = n; lz.width = W * n; lz.height = H * n; } lz.style.width = Math.floor(W * s) + 'px'; lz.style.height = Math.floor(H * s) + 'px'; var q = lz.getBoundingClientRect(), b = $('#parar').style; b.left = q.left + q.width / 2 + 'px'; b.top = q.top + 20 * s - 6 + 'px'; b = $('#enlace').style; b.left = q.left + q.width / 2 + 'px'; b.top = q.top + 146 * s + 'px'; b.fontSize = Math.max(13, 9 * s) + 'px'; }
addEventListener('resize', mide); mide();

/* ── dibujo básico ── */
var tintas = {};
function letra(c) { if (!tintas[c]) { var a = document.createElement('canvas'); a.width = IMG.letra.width; a.height = IMG.letra.height; var x = a.getContext('2d'); x.drawImage(IMG.letra, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, a.width, a.height); tintas[c] = a; } return tintas[c]; }
function txt(s, x, y, c, al, som) { s = String(s).toUpperCase(); var n = s.length * 8; x = Math.round(al === 1 ? x - n / 2 : al === 2 ? x - n : x); y = Math.round(y); (som === 0 ? [[0, c]] : [[1, '#140c26'], [0, c]]).forEach(function (p) { var im = letra(p[1]); for (var i = 0; i < s.length; i++) { var k = LETRAS.indexOf(s.charAt(i)); if (k > 0) g.drawImage(im, k % 16 * 8, (k >> 4) * 10, 8, 10, x + i * 8 + p[0], y - 2 + p[0], 8, 10); } }); }
function im(n, x, y, e) { var i = IMG[n]; e = e || 1; g.drawImage(i, Math.round(x - i.width * e / 2), Math.round(y - i.height * e / 2), Math.round(i.width * e), Math.round(i.height * e)); }
function R(c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function sprite(q, hoja, n, x, y, d, al) { var f = DATOS[q].f[n]; g.save(); if (al) g.globalAlpha = al; g.translate(Math.round(x), Math.round(y)); if (d < 0) g.scale(-1, 1); g.drawImage(hoja, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore(); var pl = d < 0 && DATOS[q].l && DATOS[q].l[n]; if (pl) pl.forEach(function (e) { placa(Math.round(x) - e[0], Math.round(y) - e[1], 9, 0); }); }
function hojaDe(i, q) { return q[0] === q[1] && i === 1 ? q[i] + '2' : q[i]; }
function cara(n, k, x, y, d, a) { a = a || 96; g.save(); g.translate(Math.round(x), Math.round(y)); if (d < 0) { g.translate(96, 0); g.scale(-1, 1); } g.drawImage(IMG['cara_' + n], k * 96, 0, 96, a, 0, 0, 96, a); g.restore(); }
function caja(x, y, w, h, c, b) { R(b || '#fff', x, y, w, h); R('#140c26', x + 1, y + 1, w - 2, h - 2); R(c, x + 2, y + 2, w - 4, h - 4); }

/* ── escenario ── */
function chorro(x, y, h, tt, k, c) { for (var i = 0; i < 9; i++) { var q = (tt * .035 + i / 9 + k * .31) % 1, s = i % 2 ? 1 : -1; R(i % 3 ? c : '#fff', x + s * q * 5, y - h * 4 * q * (1 - q) - 1, 1, 2); } }
/* fuegos artificiales sin azar, para que siempre salgan igual en el mismo paso */
var TINTA = [['#fff8d0', '#ffc840', '#f07020'], ['#ffe8f4', '#ff70b8', '#b82888'], ['#e8fff0', '#58e0a0', '#208860'], ['#e8f4ff', '#60b0ff', '#2858c8'], ['#fff0f0', '#ff7060', '#a82838']];
function fuegos(tt, n, x0, w, y0, h) {
  for (var k = 0; k < n; k++) {
    var per = 130 + k * 17, t0 = tt + k * 53, v = Math.floor(t0 / per), t = t0 % per, z = (v * 7919 + k * 104729) % 9973, x = x0 + z % w, y = y0 + (z * 31 >> 3) % h, c = TINTA[(z + k) % 5], i, rad = 24 + z % 16;
    if (t < 34) { var u = t / 34; for (i = 0; i < 5; i++) R(i ? c[1] : '#fff', x + Math.sin((t + i) * .5), y + 80 * (1 - u) * (1 - u) + i * 3, 1, 2); continue; }
    t -= 34; if (t > 62) continue; var q = 1 - Math.pow(1 - t / 62, 3), m = 26; if (t < 4) R('#fff', x - 3, y - 3, 7, 7);
    for (i = 0; i < m; i++) { var a = i / m * 6.283 + z, l = rad * q * (i % 2 ? 1 : .68), gy = t * t * .004; for (var j = 0; j < 4; j++) { var e = l * (1 - j * .1 * (1 - t / 80)); if (t > 40 && (i + j + t) % 3 === 0) continue; R(c[Math.min(2, j + (t > 44 ? 1 : 0))], x + Math.cos(a) * e, y + Math.sin(a) * e + gy, j ? 1 : 2, j ? 1 : 2); } }
  }
}
function confeti(tt, n, v) { for (var i = 0; i < n; i++) R(['#f04840', '#ffd040', '#48b8ff', '#58d078', '#ff70c0'][i % 5], (i * 53 + Math.sin(tt / 20 + i) * 9) % W, (i * 37 + tt * (v + i % 4 * .2)) % 176, 2, 1 + (tt / 8 + i | 0) % 2); }
function pajaros(tt) { for (var i = 0; i < 4; i++) { var px = (tt * (.35 + i * .04) + i * 90) % 520 - 60, py = 40 + i * 9 + Math.sin(tt / 40 + i) * 5, al = Math.floor(tt / 9 + i) % 2; R('#38405c', px, py, 2, 1); R('#38405c', px - 2, py - al, 2, 1); R('#38405c', px + 2, py - al, 2, 1); } }
function escenario(id, cam, tt) {
  var x = Math.round(cam * .15), m = Math.round(cam * .85), i, q, bx, by, fiesta = C && pan === 'pelea' && (C.fase === 'ko' || C.fase === 'gana') || pan === 'campeon'; g.drawImage(IMG[id + '_cielo'], -x, 0);
  var noche = id === 'nochevieja'; if (noche) fuegos(tt, fiesta ? 7 : 2, 10, 364, 16, 50);
  g.drawImage(IMG[id + '_lejos'], -Math.round(cam * .4), 0); if (!noche) pajaros(tt);
  g.drawImage(IMG[id + '_medio'], -m, 0);
  for (i = 0; i < 9; i++) { q = (tt * .006 + i / 9) % 1; bx = 92 - m + Math.sin(q * 5 + i) * 5 * q + q * 14; var hu = 3 + q * 8; if (bx < -14 || bx > W + 14) continue; g.globalAlpha = (1 - q) * (noche ? .3 : .55); R(noche ? '#a8a0c8' : '#ffffff', bx - hu / 2, 68 - q * 60 - hu / 2, hu, hu); R(noche ? '#a8a0c8' : '#ffffff', bx - hu / 2 - 1, 68 - q * 60 - hu / 4, hu + 2, hu / 2); g.globalAlpha = 1; } // humo de la barbacoa
  for (i = 0; i < 12; i++) if (((tt >> 3) + i * 5) % 9 < 5) R(['#ffe070', '#ff8030', '#ffb040'][(i + (tt >> 3)) % 3], 76 + i * 2.8 - m, 131 - (i * 7 + (tt >> 3)) % 4, 2, 2);
  for (i = 0; i < 26; i++) { var fy = 156 + i % 9, fx2 = 204 + (i * 53 + Math.floor(tt / 10) * (i % 2 ? 1 : -1)) % 226; if (((tt >> 4) + i) % 4 && !(fx2 > 252 && fx2 < 288 && fy < 164)) R(noche ? '#d8ffff' : '#e8fcff', fx2 - m, fy, 5 + i % 4, 1); }
  if (noche) for (i = 0; i < 44; i++) if (((tt >> 4) + i) % 4 === 0) R('#ffffff', [148 + i * 6.7][0] - m, 100, 2, 2);
  if (noche) confeti(tt, fiesta ? 60 : 10, .5);
  for (i = 0; i < 48; i++) { var f = .85 + i / 30 * .15; g.drawImage(IMG[id + '_suelo'], Math.round(cam * f), i, W, 1, 0, 168 + i, W, 1); }
}
/* ── ondas y ventoleras ── */
function disco(x, y, r, f) { for (var b = -Math.ceil(r); b <= r; b++) for (var a = -Math.ceil(r); a <= r; a++) { var d = Math.hypot(a, b) / r; if (d <= 1) { var c = f(a, b, d); if (c) R(c, x + a, y + b, 1, 1); } } }
function uva(x, y, r) { disco(x, y, r, function (a, b, d) { return d > .82 ? '#2c5c18' : Math.hypot(a + r * .35, b + r * .35) < r * .3 ? '#f8ffd0' : a + b > r * .5 ? '#78a828' : '#b0d848'; }); }
function bola_nieve(x, y, r, tt) { disco(x, y, r, function (a, b, d) { return d > .9 ? '#7c9cd0' : a + b > r * .7 ? '#a8c4ec' : a + b > r * .2 || (a * 7 + b * 5 + (tt >> 1)) % 13 === 0 ? '#d4e6fc' : '#ffffff'; }); }
/* pintalabios: el pequeño da vueltas; el gigante del súper va recto y se pinta por bandas */
function labial(x, y, r, an, d) {
  var L = r * 1.9, c = Math.cos(an), s = Math.sin(an), a, q;
  if (!an) { for (a = Math.round(-L); a <= L; a++) { var w = Math.round(r * (a < -r * .1 ? .62 : a < r * .55 ? .54 : .44)), z = a < -r * .1 ? ['#100818', '#6c4c80', '#2a1630'] : a < r * .55 ? ['#8c5010', '#fff0a0', '#f0b830'] : ['#80083c', '#ff78a8', '#e01858'], h = a > r * 1.1 ? Math.round(Math.max(1, 2 * w - (a - r * 1.1) * 1.1)) : 2 * w, X = x + d * a; R(z[0], X, y - w, 1, h); if (h > 2) { R(z[2], X, y - w + 1, 1, h - 2); R(z[1], X, y - w + 1, 1, Math.min(h - 2, w * .6)); } } R('#100818', x - d * L, y - r * .62, 1, r * 1.24); return; }
  for (q = -Math.ceil(L); q <= L; q++) for (a = -Math.ceil(L); a <= L; a++) { var U = a * c + q * s, V = q * c - a * s, t = U < -r * .1 ? 0 : U < r * .55 ? 1 : 2, g2 = r * [.66, .56, .46][t]; if (Math.abs(U) > L || Math.abs(V) > g2 || U > r * 1.1 && U - r * 1.1 > g2 - V) continue; R(Math.abs(V) > g2 - 1 || U < 1 - L ? ['#100818', '#8c5010', '#80083c'][t] : V < -g2 * .3 ? ['#6c4c80', '#fff0a0', '#ff78a8'][t] : ['#2a1630', '#f0b830', '#e01858'][t], x + a, y + q, 1, 1); }
}
function capsula(x, y, L, w, an, d, c1, c2) { var c = Math.cos(an) * d, s = Math.sin(an), M7 = Math.ceil(L + 1); for (var q = -M7; q <= M7; q++) for (var p = -M7; p <= M7; p++) { var U = p * c + q * s, V = q * c * d - p * s * d, e = Math.hypot(Math.max(0, Math.abs(U) - L + w), V); if (e > w) continue; R(e > w - 1 ? '#40203c' : V < -w * .35 && V > -w * .7 && w > 4 ? '#ffffff' : U > 0 ? c1 : V > w * .4 ? '#c4c8dc' : c2, x + p, y + q, 1, 1); } }
function placa(x, y, r, an) { // la L de conductor novel, siempre legible
  var c = Math.cos(an), s = Math.sin(an), M8 = Math.ceil(r * 1.5); x = Math.round(x); y = Math.round(y);
  for (var q = -M8; q <= M8; q++) for (var p = -M8; p <= M8; p++) { var U = (p * c + q * s) / r, V = (q * c - p * s) / r, A = Math.max(Math.abs(U), Math.abs(V)); if (A > 1 + 1.2 / r) continue; R(A > 1 ? '#0c1420' : A > .86 ? '#ffffff' : U > -.44 && U < -.1 && V > -.6 && V < .6 || U > -.44 && U < .5 && V > .28 && V < .6 ? '#ffffff' : V < -.6 ? '#28a068' : '#148060', x + p, y + q, 1, 1); }
}
/* lo que tira la familia: dibujos sueltos que giran o se mecen, con su estela */
var ESTELA = {elfi: ['#ffffff', '#e4e8f4', '#ffd860'], juanantonio: ['#fff0a0', '#ff9030', '#e03818'], paula: ['#ffffff', '#c8b0ff', '#7c58e8'], sergio: ['#ffffff', '#c8d8e8', '#78a050'], mario: ['#a0f0dc', '#ffffff', '#24a088'], raquel: ['#ffb0a0', '#ffffff', '#e05c44'], francis: ['#80fcf8', '#ffffff', '#20a8e0'], charo: ['#ffffff', '#ff90c0', '#ac2c40'], abuelo: ['#ffe8b8', '#ff9c8c', '#d08838']}, MECE = {francis: .12, paula: .1, mario: .2};
function tiro(b, x, y, r, tt) {
  var i, im2 = IMG['tiro_' + b.quien + (b.s ? 2 : 1)], c = ESTELA[b.quien], m = MECE[b.quien], an = b.s || m ? Math.sin(tt * .16) * (m || .22) : tt * .26, n = b.s ? 22 : 11;
  for (i = 0; i < n; i++) { var p = (tt * 2.4 + i * 7) % (b.s ? 56 : 34), X = x - b.dir * (r * 1.1 + p), Y = y + Math.sin(i * 2.3 + tt / 7) * r * (.85 - p * .008), z = i % 3 === 0 ? 1 : 0; R(c[i % 3], X - z, Y, 1 + 2 * z, 1); if (z) R(c[i % 3], X, Y - 1, 1, 3); else R(c[i % 3], X, Y, 2, 2); }
  if (b.quien === 'juanantonio') for (i = 0; i < 12; i++) R(c[(i + (tt >> 2)) % 3], x + Math.cos(i * 2.4 + tt * .3) * r * (b.s ? .9 : 1.1), y - (tt * 1.6 + i * 5) % (r * 1.6) + r * .4, 2, 2);
  if (b.quien === 'elfi') for (i = 0; i < Math.min(b.t * b.v + 8, b.s ? 110 : 74); i++) { var yp = y - r * .7 + Math.sin(i * .16 - tt * .2) * (2 + i * .07), hp = b.s ? 9 : 5; R('#a4a8c0', x - b.dir * i, yp + hp, 1, 1); R(i % 12 === 0 ? '#bcc0d4' : Math.cos(i * .16 - tt * .2) > .3 ? '#e4e8f4' : '#ffffff', x - b.dir * i, yp, 1, hp); } // el papel, desenrollándose
  if (b.quien === 'juanantonio' && b.s) an += 1.571 * .8;
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(b.dir, 1); g.rotate(an); g.drawImage(im2, -(im2.width >> 1), -(im2.height >> 1)); g.restore();
}
function bala(b, x, tt) {
  var r = b.r * (b.s ? 1.05 : 1), y = SUELO - b.y, i, a, c = ['#ffffff', '#a8f0ff', '#48b8ff', '#2860e0'];
  if (ESTELA[b.quien]) return tiro(b, x, y, r, tt);
  if (b.quien === 'chary') { placa(x, y, r, b.s ? Math.sin(tt * .16) * .16 : b.dir * tt * .22); for (i = 0; i < (b.s ? 16 : 7); i++) { a = (tt * 2.4 + i * 8) % (b.s ? 50 : 32); R(['#ffffff', '#60e8a0', '#188050'][i % 3], x - b.dir * (r * 1.3 + a), y + Math.sin(i * 2.3 + tt / 7) * r * .8, 5 - i % 3, 1); } return; }
  if (b.quien === 'tere') {
    if (b.a) { // rollo de venda que rueda y se va desenrollando
      var la7 = Math.min(b.t * b.v + 30, 96); for (i = 0; i < la7; i++) { var y7 = SUELO - 2 - Math.max(0, Math.sin(i * .22 + tt * .12)) * 2 * (i / la7); R('#a8b0cc', x - b.dir * i, y7 + 1, 1, 2); R(i % 9 === 0 ? '#d0d8ec' : '#ffffff', x - b.dir * i, y7 - 1, 1, 2); }
      disco(x, y, r, function (a, q, d) { var an = Math.atan2(q, a) - b.dir * tt * .3, sp = (d * 3.4 - an / 6.283 + 20) % 1; return d > .92 ? '#7c84a8' : d < .2 ? '#e03048' : d < .32 ? '#ffffff' : sp < .26 ? '#b4bcd8' : '#ffffff'; }); return;
    }
    if (b.s) { capsula(x, y, r * 1.5, r * .62, b.dir * Math.sin(tt * .12) * .35, b.dir, '#e02840', '#ffffff'); for (i = 0; i < 9; i++) { var p8 = (tt * 2.4 + i * 9) % 60; capsula(x - b.dir * (r * 1.7 + p8), y + Math.sin(i * 2.4 + tt / 8) * r * .8, 4, 2, i + tt * .2, 1, ['#e02840', '#58c8ff', '#ffd040'][i % 3], '#ffffff'); } }
    else for (i = 0; i < 3; i++) { a = i * 2.094 + b.dir * tt * .16; capsula(x + Math.cos(a) * 8, y + Math.sin(a) * 7, 6.5, 3.3, i * 1.3 + b.dir * tt * .25, 1, ['#e02840', '#38a8f0', '#ffc030'][i], '#ffffff'); }
    return;
  }
  if (b.quien === 'diana') { labial(x, y, b.s ? 23 : 9.5, b.s ? 0 : b.dir * (tt * .24 + .01), b.dir); for (i = 0; i < (b.s ? 20 : 9); i++) { var pd = (tt * 2.2 + i * 7) % (b.s ? 52 : 32), xd = x - b.dir * (r * 1.7 + pd), yd = y + Math.sin(i * 2.3 + tt / 7) * r * .8; R(['#ff90c0', '#ffffff', '#ffe070'][i % 3], xd - 1, yd, 3, 1); R(['#ff90c0', '#ffffff', '#ffe070'][i % 3], xd, yd - 1, 1, 3); } return; }
  if (b.quien === 'celia') { // bastón de caramelo que gira; gigante en el súper
    var Lc = r * 1.75, wc = r * (b.s ? .3 : .34), hc = r * .55, ac = b.dir * tt * (b.s ? .16 : .3), cc = Math.cos(ac), sc = Math.sin(ac), Rc = Math.ceil(Lc * 1.15); for (var qv = -Rc; qv <= Rc; qv++) for (var qu = -Rc; qu <= Rc; qu++) { var U = qu * cc + qv * sc, V = qv * cc - qu * sc + hc, dc, lc; if (U < Lc * .5) { if (V > hc) { dc = Math.hypot(Math.min(0, U - Lc * .32), V - 2 * hc); lc = Lc * .5 + 3.14 * hc; } else { dc = Math.hypot(Math.min(0, U + Lc), V); lc = U; } } else { dc = Math.abs(Math.hypot(U - Lc * .5, V - hc) - hc); lc = Lc * .5 + Math.atan2(U - Lc * .5, hc - V) * hc; } if (dc > wc) continue; var rj = ((lc + V * .5) / (wc * 1.9) + 40) % 2 < 1; R(dc > wc - 1 ? (rj ? '#7c0c20' : '#a8889c') : rj ? (dc < wc * .35 ? '#ff7070' : '#e02840') : dc < wc * .35 ? '#ffffff' : '#f0e4ec', x + qu, y + qv, 1, 1); }
    for (i = 0; i < (b.s ? 16 : 7); i++) { var pc = x - b.dir * (r * 1.4 + (tt * 2.2 + i * 7) % 34), qc = y + Math.sin(i * 2.3 + tt / 7) * r; R(['#ff8090', '#ffffff', '#60d890'][i % 3], pc - 1, qc, 3, 1); R(['#ff8090', '#ffffff', '#60d890'][i % 3], pc, qc - 1, 1, 3); } return;
  }
  if (b.quien === 'alba') { // gatito de peluche
    var ga = b.s ? Math.sin(tt * .15) * .2 : b.dir * tt * .16, cg1 = Math.cos(ga), sg1 = Math.sin(ga), Rg = Math.ceil(r * 1.4); for (var gv = -Rg; gv <= Rg; gv++) for (var gu = -Rg; gu <= Rg; gu++) { var X6 = (gu * cg1 + gv * sg1) / r, Y6 = (gv * cg1 - gu * sg1) / r, A6 = Math.abs(X6), d6 = Math.hypot(X6, Y6 * 1.1), or6 = Y6 < -.45 && Y6 > -1.32 && Math.abs(A6 - .62) < (Y6 + 1.36) * .42, bo6 = 1.1 / r; if (d6 > 1 && !or6) continue; R(d6 > 1 - bo6 && !(or6 && Y6 > -.95 + bo6) ? (or6 && Math.abs(A6 - .62) < (Y6 + 1.36) * .2 ? '#ff90b8' : '#a86080') : Math.hypot(A6 - .4, Y6 + .02) < .15 ? (X6 * (X6 > 0 ? 1 : -1) < .38 && Y6 < 0 ? '#ffffff' : '#241428') : Math.hypot(X6, Y6 - .26) < .11 ? '#d04878' : Math.hypot(A6 - .66, Y6 - .3) < .17 ? '#ff90b0' : A6 < .3 && Math.abs(Y6 - .38 - .1 * Math.sin(A6 / .3 * 3.14)) < bo6 * .6 ? '#8c3c5c' : X6 + Y6 > .98 ? '#e0a0b8' : X6 + Y6 < -.92 ? '#fff0f4' : '#f8c8d8', x + gu, y + gv, 1, 1); }
    for (i = 0; i < (b.s ? 14 : 7); i++) { var pg = x - b.dir * (r * 1.2 + (tt * 2 + i * 8) % 34), hg = y + Math.sin(i * 2.4 + tt / 7) * r * .8; R('#ffb0d0', pg - 1, hg, 2, 2); R('#ffe0ec', pg + 1, hg - 2, 1, 1); } return;
  }
  if (b.quien === 'cintia') { // corazón de lentejuelas
    var la = 1 + .08 * Math.sin(tt / 3), rr = r * 1.15 * la; for (var y2 = -r * 1.3; y2 <= r * 1.4; y2++) for (var x2 = -r * 1.4; x2 <= r * 1.4; x2++) { var X = x2 / rr, Y = -y2 / rr + .12, h2 = X * X + Y * Y - 1, v2 = h2 * h2 * h2 - X * X * Y * Y * Y; if (v2 < 0) { var br = (Math.floor(x2 / 2) * 7 + Math.floor(y2 / 2) * 5 + (tt >> 2)) % 6; R(v2 > -.06 ? '#e02880' : Math.abs(y2) < 2 && Math.abs(x2) < r * .8 ? '#ff60a8' : br === 0 ? '#ffffff' : br < 3 ? '#d8dcf0' : '#a8b0d0', x + x2, y + y2, 1, 1); } }
    for (i = 0; i < 6; i++) { var px = x - b.dir * (r + (tt * 2 + i * 8) % 30), py = y + Math.sin(i * 2 + tt / 6) * r; R('#ffb0d8', px - 1, py, 3, 1); R('#ffb0d8', px, py - 1, 1, 3); } return;
  }
  if (b.quien === 'sara') { // globo de agua, o pompa gigante en el súper
    for (var y3 = -r; y3 <= r; y3++) for (var x3 = -r; x3 <= r; x3++) { var w3 = r + Math.sin(Math.atan2(y3, x3) * 3 + tt / 3) * (b.s ? 1.6 : .8), d3 = Math.hypot(x3, y3) / w3; if (d3 > 1) continue; if (b.s) { if (d3 > .88) R(['#ffb0e0', '#b0f0ff', '#fff8b0'][(Math.floor(Math.atan2(y3, x3) * 3 + tt / 6) % 3 + 3) % 3], x + x3, y + y3, 1, 1); else { g.globalAlpha = .35; R('#98dcff', x + x3, y + y3, 1, 1); g.globalAlpha = 1; } } else R(d3 > .86 ? '#186078' : Math.hypot(x3 + r * .35, y3 + r * .4) < r * .24 ? '#ffffff' : y3 > r * .3 ? '#2098c0' : '#48d0f0', x + x3, y + y3, 1, 1); }
    if (b.s) { R('#ffffff', x - r * .5, y - r * .6, r * .3, 2); R('#ffffff', x - r * .6, y - r * .5, 2, r * .3); for (i = 0; i < 6; i++) R('#b0f0ff', x - b.dir * (r + (tt * 2 + i * 11) % 34), y + Math.sin(i * 2.4) * r, 2, 2); } else R('#186078', x - b.dir * (r + 1) - 1, y - 2, 3, 3); return;
  }
  if (b.quien === 'rebeca') { // regalo dando vueltas
    var an = b.dir * tt * (b.s ? .1 : .16), cs = Math.cos(an), sn = Math.sin(an), l = r * .86, R2 = Math.ceil(l * 1.42); for (var v = -R2; v <= R2; v++) for (var u = -R2; u <= R2; u++) { var X = u * cs + v * sn, Y = v * cs - u * sn, A = Math.abs(X), D = Math.abs(Y), an1 = l * .2; if (A > l || D > l) { if (Y < -l && Y > -l * 1.38 && A < l * .62 && A > l * .08) R(Y < -l * 1.28 || A > l * .52 ? '#8c5008' : '#ffd850', x + u, y + v, 1, 1); continue; } R(A > l - 1 || D > l - 1 ? '#5c0c1c' : A < an1 || D < an1 ? (A < an1 && D < an1 ? '#fff4b0' : '#ffc830') : Y < -l * .5 ? '#ff7068' : X + Y > l * .7 ? '#a81830' : '#e03040', x + u, y + v, 1, 1); }
    for (i = 0; i < 6; i++) { var ex = x - b.dir * (r + (tt * 2 + i * 8) % 30), ey = y + Math.sin(i * 2 + tt / 6) * r; R('#fff0a0', ex - 1, ey, 3, 1); R('#fff0a0', ex, ey - 1, 1, 3); } return;
  }
  if (b.quien === 'juanma') { // campana y ondas de sonido
    var bal = Math.sin(tt * .35) * .35; for (var v1 = -r; v1 <= r; v1++) { var w1 = v1 < -r * .7 ? r * .28 : v1 < r * .45 ? r * (.42 + .22 * (v1 + r * .7) / r) : v1 < r * .72 ? r * .98 : r * .26; if (v1 >= -r * .7 && v1 < -r * .5) w1 = r * .34; var dx = -bal * v1; for (var u2 = -w1; u2 <= w1; u2++) { var k = u2 / w1; R(Math.abs(k) > .9 || v1 >= r * .4 && v1 < r * .48 ? '#7c4408' : v1 > r * .72 ? '#a86018' : k < -.35 && k > -.62 ? '#fffbd0' : k > .35 ? '#d08818' : '#ffc838', x + u2 + dx, y + v1, 1, 1); } }
    for (i = 0; i < 3; i++) { var ro = r * 1.15 + (tt * .8 + i * 7) % 21; g.globalAlpha = .75 * (1 - (ro - r * 1.15) / 21); for (a = -7; a <= 7; a++) { R('#fff0a0', x + b.dir * Math.cos(a * .11) * ro, y + Math.sin(a * .11) * ro, 2, 2); } g.globalAlpha = 1; } return;
  }
  if (b.quien === 'peter') { // corcho con su espuma
    var ck = b.s ? 1.05 : 1.35, L1 = r * ck, gi = b.s ? Math.sin(tt * .2) * .25 : b.dir * tt * .3, c1 = Math.cos(gi), s1 = Math.sin(gi), R3 = Math.ceil(L1 * 1.2); for (var v3 = -R3; v3 <= R3; v3++) for (var u3 = -R3; u3 <= R3; u3++) { var X3 = (u3 * c1 + v3 * s1) * b.dir, Y3 = v3 * c1 - u3 * s1, an3 = X3 > L1 * .3 ? .78 : X3 > L1 * .2 ? .5 : .6 - .06 * X3 / L1; if (Math.abs(X3) > L1 * .95 || Math.abs(Y3) > L1 * an3) continue; var bo = Math.abs(X3) > L1 * .95 - 1 || Math.abs(Y3) > L1 * an3 - 1; R(bo ? '#5c3414' : Y3 > L1 * .28 ? '#b07838' : Math.abs((X3 * 5 | 0) + (Y3 * 3 | 0)) % 11 === 0 ? '#8c5828' : Y3 < -L1 * .25 ? '#f8d8a0' : '#dca860', x + u3, y + v3, 1, 1); }
    for (i = 0; i < (b.s ? 22 : 12); i++) { var es = (tt * 2.4 + i * 5) % (b.s ? 60 : 38); R(i % 3 ? '#fff8d8' : '#ffe890', x - b.dir * (r * 1.2 + es), y + Math.sin(i * 2.4 + tt / 7) * (r * .5 + es * .16), i % 2 + 1 + (b.s ? 1 : 0), i % 2 + 1 + (b.s ? 1 : 0)); } return;
  }
  if (b.quien === 'lola') { // bola del árbol, rodando
    var gl = b.dir * tt * .26, cl = Math.cos(gl), sl = Math.sin(gl); R('#e8a828', x + sl * r - 3, y - cl * r - 3, 6, 6); R('#fff098', x + sl * r - 2, y - cl * r - 2, 2, 2);
    disco(x, y, r, function (a, q, d) { var Y4 = q * cl - a * sl, X4 = a * cl + q * sl; return d > .93 ? '#5c0820' : Math.hypot(a + r * .4, q + r * .42) < r * .2 ? '#fff' : Math.abs(Y4) < r * .24 ? (Math.abs(Y4) > r * .17 ? '#c88010' : Math.floor(X4 / r * 4 + 20) % 2 ? '#fff4b0' : '#ffc830') : a + q > r * .55 ? '#a01040' : '#e8285c'; });
    for (i = 0; i < 8; i++) { var p4 = x - b.dir * (r + (tt * 2.4 + i * 9) % 32), q4 = SUELO - 2 - (i * 7 + tt) % 20; R(['#ffe070', '#fff', '#ff90b0'][i % 3], p4, q4, i % 3 ? 1 : 2, i % 3 ? 1 : 2); } return;
  }
  if (b.quien === 'cristina') { // uvas: tres, o las doce en el súper
    if (b.s) { for (i = 0; i < 12; i++) { a = i / 12 * 6.283 + b.dir * tt * .09; uva(x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78, r * .24); } txt('12', x, y - 4, tt % 8 < 4 ? '#ffe070' : '#fff', 1); }
    else for (i = 0; i < 3; i++) { a = i * 2.094 + b.dir * tt * .2; uva(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5); }
    for (i = 0; i < 6; i++) R(i % 2 ? '#d8f070' : '#88b838', x - b.dir * (r + (tt * 2.2 + i * 9) % 30), y + Math.sin(i * 2.3 + tt / 6) * r * .8, 2, 2); return;
  }
  if (b.quien === 'juanan' || b.quien === 'javier') { bola_nieve(x, y, r, tt); for (i = 0; i < (b.s ? 18 : 9); i++) { var pn = (tt * 2 + i * 7) % 36; R(i % 2 ? '#fff' : '#b8d8ff', x - b.dir * (r + pn), y + Math.sin(i * 2.7 + tt / 8) * r * .8 + pn * .2, i % 3 ? 1 : 2, i % 3 ? 1 : 2); } return; }
  if (b.quien === 'pedro') { // átomo de energía
    for (var yy = -r; yy <= r; yy++) for (var xx = -r; xx <= r; xx++) { var d = Math.hypot(xx, yy) / r + ((xx + yy + tt) % 3 === 0 ? .07 : 0); if (d < .82) R(d < .32 ? c[0] : d < .52 ? c[1] : d < .7 ? c[2] : c[3], x + xx, y + yy, 1, 1); }
    for (var o = 0; o < 3; o++) for (i = 0; i < 26; i++) { a = i / 26 * 6.283; var ex = Math.cos(a) * r * 1.35, ey = Math.sin(a) * r * .42, t = o * 1.047 + .4, q = i === Math.floor(tt * 1.3 + o * 9) % 26; R(q ? '#fff8a0' : c[1], x + ex * Math.cos(t) - ey * Math.sin(t) - (q ? 1 : 0), y + ex * Math.sin(t) + ey * Math.cos(t) - (q ? 1 : 0), q ? 3 : 1, q ? 3 : 1); }
    for (i = 0; i < 5; i++) R(c[2 + i % 2], x - b.dir * (r + 3 + (tt * 2 + i * 7) % 22), y + Math.sin(i * 2.3 + tt / 5) * r * .7, 3, 1);
  }
}
/* marcas que suben al acertar: labios de Diana y huella de gato de Alba */
var envuelto = [0, 0], MARCA = {elfi: ['#241420', '#6c4c5c', '...........', '..###.###..', '.#########.', '###########', '##..###..##', '#....#....#', '...........'], tere: ['#e02840', '#ffffff', '..#######..', '..###.###..', '#####.#####', '###.....###', '#####.#####', '..###.###..', '..#######..'], diana: ['#e8286c', '#ff90b8', '..##...##..', '.####.####.', '###########', '##..###..##', '#.........#', '##.......##', '.####.####.', '..#######..', '....###....'], alba: ['#f070a0', '#ffc0d8', '...##.##...', '...##.##...', '##.##.##.##', '##.......##', '...#####...', '..#######..', '..#######..', '...##.##...']};
function marca(q, x, y, t) { if (t < 12 && t % 4 < 2) return; var m = MARCA[q]; m.slice(2).forEach(function (l, j) { for (var i = 0; i < 11; i++) if (l[i] === '#') R(j < 3 && i % 5 === 2 ? m[1] : m[0], x - 5 + i, y - 4 + j, 1, 1); }); }
/* ── chispas ── */
function chispa(tipo, x, y, dir, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 1 + Math.random() * 3.4; fx.push({k: 'p', x: x, y: y, vx: Math.cos(a) * v + dir * 1.2, vy: Math.sin(a) * v, t: 10 + Math.random() * 12, c: tipo === 'b' ? ['#fff', '#a0dcff', '#58a8f8'][i % 3] : tipo === 'd' ? ['#d8c0b0', '#b09890'][i % 2] : ['#fff', '#ffe070', '#ff9c30', '#f04840'][i % 4], g: tipo === 'd' ? 0 : .12, s: tipo === 'd' ? 2 : 1 + (i % 3 === 0 ? 1 : 0)}); } }
function estrella(x, y, r, c, t, T0) { var u = 1 - t / T0, q = r * (.5 + u * .7); for (var i = 0; i < 8; i++) { var a = i * .7854 + .2, l = i % 2 ? q * .55 : q; for (var j = u * l; j < l; j++) { var w = Math.max(1, (1 - j / l) * r * .28 * (1 - u) + .5); R(j < l * .5 ? '#fff' : c, x + Math.cos(a) * j - w / 2, y + Math.sin(a) * j - w / 2, w, w); } } if (u < .45) { var rr = r * .5; for (var yy = -Math.floor(rr); yy <= rr; yy++) { var ww = Math.sqrt(rr * rr - yy * yy); R('#fff', x - ww, y + yy, ww * 2, 1); } } }

/* ── sucesos del combate ── */
function di(t) { $('#aviso').textContent = t; }
function sucesos(ev) {
  ev.forEach(function (e) {
    switch (e.t) {
    case 'golpe': SON.fx(e.fuerte ? 'golpef' : 'golpe'); fx.push({k: 'e', x: e.x, y: SUELO - e.y, r: e.fuerte ? 20 : 12, c: e.esp ? '#58c8ff' : '#ffc040', t: e.fuerte ? 12 : 9, T: e.fuerte ? 12 : 9}); chispa('h', e.x, SUELO - e.y, e.dir, e.fuerte ? 16 : 8); if (e.fuerte) tiembla = 8; C.f[e.i].flash = 3; if (e.esp && (C.f[1 - e.i].quien === 'tere' && e.y < 34 || C.f[1 - e.i].quien === 'elfi' && !/avanza|sube/.test(C.f[1 - e.i].an))) envuelto[e.i] = 46; if (e.esp && MARCA[C.f[1 - e.i].quien]) fx.push({k: 'b', q: C.f[1 - e.i].quien, x: e.x, y: SUELO - e.y, t: 40}); luces[0] = e.fuerte ? 14 : luces[0]; break;
    case 'cubre': SON.fx('cubre'); fx.push({k: 'e', x: e.x, y: SUELO - e.y, r: 9, c: '#58a8f8', t: 8, T: 8}); chispa('b', e.x, SUELO - e.y, e.dir, 6); break;
    case 'aire': SON.fx(e.fuerte ? 'airef' : 'aire'); break;
    case 'combo': combos[e.i] = {n: e.n, d: e.d, t: 80}; break;
    case 'contra': combos[e.i] = {n: 0, d: 0, t: 50}; break;
    case 'grito': if (e.a !== 'lanza' && e.a !== 'super') SON.fx({alba: 'miau', elfi: e.a === 'sube' ? 'muelle' : 'sube'}[C.f[e.i].quien] || 'sube'); break;
    case 'super': SON.fx('super'); break;
    case 'lanza': SON.fx(e.a ? 'venda' : {elfi: 'venda', juanantonio: 'chisporroteo', paula: 'cristal', javier: 'nieve', sergio: 'balon', mario: 'dino', raquel: 'magia', francis: 'robot', charo: 'airef', abuelo: 'viento', chary: 'airef', tere: 'pastillas', rebeca: 'globo', juanma: 'gong', peter: 'corcho', lola: 'magia', cristina: 'uvas', pedro: 'onda', juanan: 'nieve', diana: 'labial', celia: 'baston', alba: 'miau', cintia: 'magia', sara: 'globo'}[C.f[e.i].quien]); chispa('b', e.x, SUELO - e.y, 0, 10); break;
    case 'quad': SON.fx({elfi: 'bocina', juanantonio: 'carrera', javier: 'nieve', sergio: 'viento', mario: 'dino', charo: 'carrera', chary: 'motor', juanan: 'cascabel', juanma: 'carrera', diana: 'brocha', celia: 'cascabel'}[C.f[e.i].quien]); break; case 'plof': SON.fx('plof'); for (var n = 0; n < 16; n++) fx.push({k: 'p', x: e.x, y: SUELO - 3, vx: Math.random() * 4 - 2, vy: -1 - Math.random() * 2.6, t: 16 + Math.random() * 10, c: (e.q === 'sara' ? ['#58c8ff', '#a8f0ff', '#fff', '#3888e8'] : ['#e03040', '#ffc830', '#fff', '#58c868'])[n % 4], g: .2, s: 2}); break;
    case 'chocan': SON.fx('chocan'); fx.push({k: 'e', x: e.x, y: SUELO - e.y, r: 26, c: '#c888ff', t: 16, T: 16}); chispa('b', e.x, SUELO - e.y, 0, 20); break;
    case 'salto': SON.fx('salto'); break; case 'polvo': chispa('d', e.x, SUELO, 0, 5); break; case 'suelo': SON.fx('suelo'); chispa('d', e.x, SUELO, 0, 10); tiembla = Math.max(tiembla, 5); break;
    case 'agarre': SON.fx('cubre'); break;
    case 'empieza': cartel = {n: 'r_luchar', t: 50}; SON.fx('campana'); di('¡A luchar!'); break;
    case 'ko': SON.fx('ko'); flash = 10; tiembla = 18; cartel = {n: 'r_ko', t: 130}; di('K.O.'); break;
    case 'tiempo': SON.fx('campana'); cartel = {n: 'r_tiempo', t: 110}; break;
    case 'gana': cartel = {n: e.i < 0 ? 'r_empate' : 'r_gana_' + C.f[e.i].quien, t: 175, per: e.perfecto}; di(e.i < 0 ? 'Empate' : 'Gana ' + nom(C.f[e.i].quien)); break;
    case 'ronda': combos = [null, null]; vv = [1, 1]; fx = []; break;
    case 'acabado': ve('final'); break;
    }
  });
}
/* ── pantallas ── */
function ve(p) { if (p === 'elegir') tor = null; pan = p; tp = 0; cur = 0; pausado = false; fund = 12; menuOn = false; document.body.classList.toggle('enpelea', p === 'pelea'); document.body.classList.toggle('ensala', p === 'sala'); dedos = {}; tac = 0; puls = [];
  if (p === 'titulo' || p === 'menu' || p === 'elegir' || p === 'online' || p === 'elegiron') SON.musica('menu'); if (p === 'intro') SON.musica('intro'); if (p === 'campeon') { SON.musica('gana'); di('Torneo ganado'); } if (p === 'elegir') { ok = [0, 0]; eli = [0, 1]; } if (p === 'pelea') SON.musica(ESC[esc].mus); if (p === 'final') { SON.musica('gana'); var f = FRASE[C.f[C.ganador].quien]; frase = f[Math.floor(Math.random() * f.length)]; di('Gana ' + nom(C.f[C.ganador].quien) + '. ' + frase); } if (p === 'vs') { SON.musica(null); SON.fx('super'); } }
function empieza() { C = new MOTOR.Combate(QUI[eli[0]], QUI[eli[1]], {entreno: modo === 3, cubre: cubreE}); if (modo === 5) empiezaOn(); riv = modo === 1 || modo === 4 ? new MOTOR.Rival(1, modo === 1 && tor && tor.n === tor.l.length - 1 ? Math.min(2, S.niv + 1) : S.niv) : null; fx = []; combos = [null, null]; vv = [1, 1]; cartel = null; rastro = [[], []]; if (modo === 3) { C.fase = 'pelea'; C.f.forEach(function (f) { f.est = 'libre'; f.pon('quieto'); }); } ve('pelea'); }
function lista(L, x, y, dy, centro) { L.forEach(function (o, i) { var s = i === cur, t = typeof o[0] === 'function' ? o[0]() : o[0], n = t.length * 8; if (s) { R('#f04840', x - (centro ? n / 2 : 0) - 14, y + i * dy - 4, n + 28, 15); R('#c02040', x - (centro ? n / 2 : 0) - 14, y + i * dy + 9, n + 28, 2); } txt(t, x, y + i * dy, s ? '#fff' : /: NO$/.test(t) ? '#ff7868' : '#c8bce8', centro ? 1 : 0); zonas.push([x - 90, y + i * dy - 6, 180, dy, function () { cur = i; SON.fx('ok'); o[1](0); }]); }); }
function mueveLista(L) { puls.forEach(function (p) { if (p[0] === 'ar') { cur = (cur + L.length - 1) % L.length; SON.fx('mueve'); } else if (p[0] === 'ab') { cur = (cur + 1) % L.length; SON.fx('mueve'); } else if (p[0] === 'ok') { SON.fx('ok'); L[cur][1](0); } else if ((p[0] === 'iz' || p[0] === 'de') && L[cur][2]) { SON.fx('mueve'); L[cur][1](p[0] === 'iz' ? -1 : 1); } }); puls = []; }
var MEN = [['TORNEO', function () { modo = 1; ve('elegir'); }], ['COMBATE LIBRE', function () { modo = 4; ve('elegir'); }], ['2 JUGADORES', function () { modo = 2; ve('elegir'); }], ['2 JUGADORES ONLINE', function () { ve('online'); }], ['ENTRENAMIENTO', function () { modo = 3; ve('elegir'); }], ['CONTROLES Y GOLPES', function () { volver = 'menu'; ve('ayuda'); }], [function () { return 'DIFICULTAD: ' + NIV[S.niv]; }, function (d) { S.niv = (S.niv + (d || 1) + 3) % 3; guarda(); }, 1], [function () { return 'MÚSICA: ' + (S.mus ? 'SÍ' : 'NO'); }, function () { S.mus = 1 - S.mus; SON.vol(S.mus, S.fx); guarda(); }, 1], [function () { return 'EFECTOS: ' + (S.fx ? 'SÍ' : 'NO'); }, function () { S.fx = 1 - S.fx; SON.vol(S.mus, S.fx); guarda(); if (S.fx) SON.fx('golpef'); }, 1]];
var PAU = [['SEGUIR', function () { pausado = false; cur = 0; }], ['CONTROLES Y GOLPES', function () { volver = 'pelea'; pan = 'ayuda'; pag = 0; document.body.classList.remove('enpelea'); }], [function () { return modo === 3 ? 'EL RIVAL SE CUBRE: ' + (cubreE ? 'SÍ' : 'NO') : 'EMPEZAR DE NUEVO'; }, function () { if (modo === 3) { cubreE = !cubreE; C.op.cubre = cubreE; } else empieza(); }], ['SALIR AL MENÚ', function () { ve('menu'); }]];
var SIG = [['SIGUIENTE RIVAL', function () { if (++tor.n >= tor.l.length) return ve('campeon'); rivalTorneo(); ve('vs'); }], ['MENÚ', function () { ve('menu'); }]];
function rivalTorneo() { eli[1] = QUI.indexOf(tor.l[tor.n]); esc = DIA[tor.n][0]; }
var FIN = [['REVANCHA', function () { empieza(); }], ['CAMBIAR DE LUCHADOR', function () { ve('elegir'); }], ['MENÚ', function () { ve('menu'); }]], pag = 0;
function nieva(n) { for (var i = 0; i < n; i++) R(i % 3 ? '#a8c0f0' : '#ffffff', (i * 61 + Math.sin(T / 40 + i) * 12 + T * .12) % W, (i * 43 + T * (.35 + i % 4 * .14)) % H, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
function fondoMenu() { for (var y = 0; y < H; y += 4) { var k = y / H; R('rgb(' + [14 + 50 * k, 18 + 14 * k, 54 + 44 * k].map(Math.round) + ')', 0, y, W, 4); } g.globalAlpha = .12; for (var i = -4; i < 16; i++) { var x = i * 44 + (T * .4) % 44; for (var j = 0; j < H; j += 4) R(i % 2 ? '#ff5868' : '#58e0a0', x + j * .5 - 40, j, 16, 4); } g.globalAlpha = 1; nieva(46); }
var ESPE = {elfi: ['PAPEL HIGIÉNICO', 'COCHECITO', 'CAJA SORPRESA'], juanantonio: ['PINCHO DE CHORIZO', 'CARGA', 'PUÑO AL CIELO'], raquel: ['PULSERA GIGANTE', 'TACONAZO', 'OLÉ'], francis: ['ROBOT', 'PATADA GIRATORIA', 'COHETE'], sergio: ['BALONAZO', 'BARRIDA', 'CHILENA'], javier: ['BOLA DE NIEVE', 'TABLA DE SNOW', 'PATADA AL CIELO'], paula: ['CRISTAL MÁGICO', 'RUEDA LATERAL', 'MELENA AL VIENTO'], mario: ['DINO DE PELUCHE', 'AL TROTE', 'ESTRELLA'], charo: ['LA ZAPATILLA', 'CARRO DE LA COMPRA', 'ZAPATILLAZO'], abuelo: ['JAMÓN', 'PAÑO DE COCINA', 'JAMONAZO'], rebeca: ['REGALO', 'RUEDA DE NIEVE', 'ESTRELLA'], juanma: ['CAMPANADA', 'REBAJAS', 'PUÑO DE LAS 12'], peter: ['CORCHO', 'CORCHO HUMANO', 'PATADA DE CAVA'], lola: ['BOLA DEL ÁRBOL', 'SEVILLANA', 'OLÉ'], cristina: ['UVAS', 'TACONAZO', 'MELENA AL VIENTO'], tere: ['PASTILLAS', 'VENDA RODANTE', 'JERINGAZO'], juanan: ['BOLA DE NIEVE', 'TRINEO', 'COHETE'], diana: ['PINTALABIOS', 'BROCHAZO', 'PURPURINA'], celia: ['BASTÓN DE CARAMELO', 'RENO DE PALO', 'GUIRNALDA DE LUCES'], alba: ['GATITO DE PELUCHE', 'BUFANDAZO', 'ZARPAZO'], pedro: ['ÁTOMO', 'PATADA GIRATORIA', 'PUÑO COHETE'], chary: ['L DE NOVEL', 'QUAD', 'PATADA AL CIELO'], cintia: ['CORAZÓN', 'RUEDA LATERAL', 'ESTRELLA'], sara: ['GLOBO DE AGUA', 'CROQUETA', 'HELICÓPTERO']};
var ULT = 1 + Math.ceil(NQ / 5);   // última página de la ayuda
var NF = NQ > 7 ? Math.ceil(NQ / 2) : NQ;   // la selección va en dos filas
function fila(sel, otro, toca) { QUI.forEach(function (q, k) { var f = k < NF ? 0 : 1, n = f ? NQ - NF : NF, x = 192 - n * 20 + (k - f * NF) * 40 + 4, y = (NF === NQ ? 154 : 138) + f * 34, s = sel === k; caja(x, y, 33, 33, s ? '#8c2c50' : '#34285c', s ? '#ffe070' : '#8c70d8'); g.drawImage(IMG['cara_' + q], 18, 6, 58, 58, x + 2, y + 2, 29, 29); if (otro === k) R('#58c8ff', x + 2, y + 28, 29, 3); zonas.push([x - 4, y, 40, 34, function () { toca(k); }]); }); }
function salta(k, p) { return p === 'iz' ? (k + NQ - 1) % NQ : p === 'de' ? (k + 1) % NQ : p === 'ab' || p === 'ar' ? NF === NQ ? k : (k < NF ? Math.min(NQ - 1, k + NF) : k - NF) : k; }
function rotulo(q, x, i) { g.globalAlpha = .7; R('#140c26', x + 2, 111, 100, 13); g.globalAlpha = 1; txt(nom(q), x + 52, 114, '#fff', 1); }
var P = {
  carga: function () { R('#140c26', 0, 0, W, H); var n = LISTA.filter(function (k) { return IMG[k] && IMG[k].width; }).length; R('#4c3c74', 92, 104, 200, 8); R('#ffd048', 94, 106, 196 * n / LISTA.length, 4); },
  entrada: function () { R('#0c0818', 0, 0, W, H); if (T % 50 < 34) txt(document.body.classList.contains('tactil') ? 'TOCA LA PANTALLA' : 'PULSA UNA TECLA', 192, 104, '#ffe070', 1); zonas.push([0, 0, W, H, function () { entra(); }]); if (puls.length || Object.keys(tec).length) { entra(); } if (sala) txt('TE HAN INVITADO A LUCHAR', 192, 80, '#fff', 1); puls = []; },
  intro: intro,
  titulo: function () {
    g.drawImage(IMG.intro_calle, 0, -T0Y); var e = tp < 14 ? 1 + (14 - tp) * .45 : 1, dy = tp >= 14 && tp < 26 ? Math.round(Math.sin(tp * 2.2) * (26 - tp) * .35) : 0; if (tp === 14) SON.fx('ko');
    fuegos(tp + 60, 5, 20, 344, 30, 70); im('logo', 192, 88 + dy, e); if (tp >= 14 && tp < 22) { g.globalAlpha = (22 - tp) / 9; R('#fff', 0, 0, W, H); g.globalAlpha = 1; }
    if (tp > 34) { if (T % 50 < 34) txt(document.body.classList.contains('tactil') ? 'TOCA PARA EMPEZAR' : 'PULSA INTRO', 192, 180, '#ffe070', 1); txt('© FISICOMOLON', 192, 202, '#c8bce8', 1); }
    zonas.push([0, 0, W, H, function () { SON.fx('ok'); ve('menu'); }]); if (tp > 8 && puls.some(function (p) { return p[0] === 'ok'; })) { SON.fx('ok'); ve('menu'); } puls = []; if (tp > 1500) ve('intro');
  },
  menu: function () { fondoMenu(); var k = Math.floor(T / 200) % NQ; cara(QUI[k], 0, -8, 120, 1); cara(QUI[(k + 3) % NQ], 0, 296, 120, -1); g.drawImage(IMG.logo, 192 - 55, 3, 110, Math.round(110 * IMG.logo.height / IMG.logo.width)); lista(MEN, 192, 72, 15, true); if (puls.some(function (p) { return p[0] === 'no'; })) return ve('titulo'); mueveLista(MEN); },
  ayuda: function () {
    fondoMenu(); caja(6, 6, 372, 204, '#241840', '#8c70d8'); var tt = ['CONTROLES', 'GOLPES ESPECIALES'][pag] || 'EL ESPECIAL DE CADA UNO'; txt(tt, 192, 15, '#ffe070', 1); var y = 32;
    function f(a, b, c) { txt(a, 14, y, c || '#fff'); if (b) txt(b, 370, y, '#a0dcff', 2); y += 12; }
    if (!pag) { txt('1 JUGADOR', 14, y, '#ff8860'); txt('2 JUGADORES', 370, y, '#ff8860', 2); y += 14; f('MOVER    FLECHAS O WASD', '1:WASD 2:FLECHAS'); f('PUÑO     U  FUERTE  I', '1:F G  2:U I'); f('PATADA   J  FUERTE  K', '1:V B  2:J K'); f('ESPECIAL O  SÚPER   L', '1:H N  2:O L'); f('PAUSA    P', '2:TECL. NUMÉRICO'); y += 5;
      f('CUBRIRSE: MANTÉN ATRÁS.', '', '#d8ccf8'); f('POR ABAJO, ABAJO Y ATRÁS.', '', '#d8ccf8'); f('TAMBIÉN FUNCIONAN DOS MANDOS', '', '#d8ccf8'); f('DE CONSOLA Y, EN EL MÓVIL,', '', '#d8ccf8'); f('LOS BOTONES DE LA PANTALLA.', '', '#d8ccf8'); }
    else if (pag === 1) { f('ESPECIAL', '↓ → + PUÑO', '#ffb070'); f(' LANZA ALGO DE LEJOS'); y += 4; f('ESPECIAL + ADELANTE', '↓ ← + PATADA', '#ffb070'); f(' SE ABALANZA SOBRE EL RIVAL'); y += 4; f('ESPECIAL + ABAJO', '→ ↓ + PUÑO', '#ffb070'); f(' GOLPE HACIA ARRIBA'); y += 4; f('SÚPER: CON LA BARRA LLENA', '', '#ffb070'); f('AGARRAR: CERCA, → + PUÑO FUERTE', '', '#ffb070'); f(' LANZA AL RIVAL HACIA ATRÁS'); f(' (A LOS PEQUES NO SE LES AGARRA)'); f('COMBO: GOLPE Y ESPECIAL SEGUIDOS', '', '#d8ccf8'); }
    else QUI.map(function (q) { return ESPE[q]; }).slice(pag * 5 - 10, pag * 5 - 5).forEach(function (q, i) { var n = QUI[pag * 5 - 10 + i], Y = 30 + i * 33; caja(12, Y - 2, 32, 32, '#34285c', '#8c70d8'); g.drawImage(IMG['cara_' + n], 18, 6, 56, 56, 14, Y, 28, 28); nom(n).split(' ').forEach(function (w, k, l) { txt(w, 54, Y + (l.length > 1 ? 5 + k * 10 : 10), '#ffb070'); }); ['SOLO', '+ ADEL.', '+ ABAJO'].forEach(function (t, k) { txt(t, 128, Y + k * 10, '#a0dcff'); txt(q[k], 196, Y + k * 10, '#fff'); }); });
    txt(pag === ULT ? 'VOLVER' : 'SIGUIENTE →', 192, 197, T % 50 < 34 ? '#ffe070' : '#fff', 1);
    function sig() { SON.fx('ok'); if (pag < ULT) pag++; else { pag = 0; if (volver === 'pelea') { pan = 'pelea'; document.body.classList.add('enpelea'); pausado = true; cur = 0; } else ve('menu'); } } zonas.push([0, 0, W, H, sig]);
    var q = puls; puls = []; q.slice(0, 1).forEach(function (p) { if (p[0] === 'ok' || p[0] === 'no' || (p[0] === 'de' && pag < ULT)) { if (p[0] === 'no') pag = ULT; sig(); } else if (p[0] === 'iz') pag = Math.max(0, pag - 1); });
  },
  elegir: function () {
    fondoMenu(); var solo = modo === 1, et = ok[0] && ok[1], act = ok[0] ? 1 : 0, tt = et ? 'ELIGE ESCENARIO' : act ? (modo === 2 ? 'JUGADOR 2, ELIGE' : 'ELIGE RIVAL') : solo ? 'ELIGE PARA EL TORNEO' : modo === 2 ? 'JUGADOR 1, ELIGE' : 'ELIGE LUCHADOR'; txt(tt, 200, 8, '#ffe070', 1);
    function marcoCara(i, x) { caja(x, 22, 104, 104, i ? '#5c1c34' : '#1c2c6c', !et && act === i && T % 20 < 12 ? '#ffe070' : '#fff'); var q = [QUI[eli[0]], QUI[eli[1]]], h = hojaDe(i, q); g.save(); g.beginPath(); g.rect(x + 2, 24, 100, 100); g.clip(); cara(h, ok[i] ? 1 : 0, x + 4, 28, i ? -1 : 1); g.restore(); rotulo(q[i], x); if (!solo) txt(i ? (modo === 4 ? 'RIVAL' : modo === 3 ? 'MUÑECO' : 'JUGADOR 2') : 'JUGADOR 1', x + 52, 128, i ? '#ff8860' : '#58a8f8', 1); }
    if (solo) { marcoCara(0, 40); var qs = QUI[eli[0]]; g.save(); var aq = DATOS[qs].a, L = ['quieto', 'lanza', 'quieto', 'avanza', 'quieto', 'sube'], tq = tp % 720, na = aq[L[Math.floor(tq / 120)]], t2 = tq % 120, k2 = 0; if (na === aq.quieto) t2 %= 42; while (k2 < na.length - 1 && t2 >= na[k2][1]) t2 -= na[k2++][1]; if (t2 > 20 && na !== aq.quieto) { na = aq.quieto; k2 = Math.floor(T / 7) % 6; } g.globalAlpha = .4; R('#140c26', 226, 128, 60, 6); g.restore(); sprite(qs, IMG[qs], na[k2][0], 256, 132, 1); }
    else { marcoCara(0, 14); marcoCara(1, 266); }
    if (!et) { if (!solo) im('r_vs', 192, 74); fila(eli[act], -1, function (k) { if (eli[act] === k) elige(); else { eli[act] = k; SON.fx('mueve'); } }); txt(document.body.classList.contains('tactil') ? 'TOCA OTRA VEZ PARA ELEGIR' : 'FLECHAS E INTRO', 192, 207, '#c8bce8', 1); }
    else { g.save(); g.beginPath(); g.rect(130, 34, 124, 78); g.clip(); g.drawImage(esq[esc], 126, 32, 142, 80); g.restore(); g.strokeStyle = '#ffe070'; g.lineWidth = 2; g.strokeRect(130, 34, 124, 78); txt(ESC[esc].n, 192, 160, '#fff', 1); txt('←', 150, 118, '#ffe070', 1); txt('→', 234, 118, '#ffe070', 1); zonas.push([124, 30, 66, 100, function () { esc = (esc + NE - 1) % NE; SON.fx('mueve'); }], [190, 30, 66, 100, function () { esc = (esc + 1) % NE; SON.fx('mueve'); }]); boton('¡A LUCHAR!', 192, 182, elige); }
    puls.forEach(function (p) { if (pan !== 'elegir') return; var d = p[0] === 'iz' ? -1 : p[0] === 'de' ? 1 : 0; if (d) { if (ok[0] && ok[1]) esc = (esc + d + NE) % NE; else { var i = ok[0] ? 1 : 0; eli[i] = salta(eli[i], p[0]); } SON.fx('mueve'); } else if ((p[0] === 'ar' || p[0] === 'ab') && !(ok[0] && ok[1])) { var i2 = ok[0] ? 1 : 0; eli[i2] = salta(eli[i2], p[0]); SON.fx('mueve'); } else if (p[0] === 'ok') elige(); else if (p[0] === 'no') { SON.fx('atras'); if (ok[1]) ok[1] = 0; else if (ok[0]) ok = [0, 0]; else ve('menu'); } }); puls = [];
    zonas.push([0, 0, 76, 22, function () { SON.fx('atras'); if (ok[1]) ok[1] = 0; else if (ok[0]) ok = [0, 0]; else ve('menu'); }]); txt('← VOLVER', 6, 8, '#c8bce8');
  },
  vs: function () { R('#140c26', 0, 0, W, H); var e = Math.max(0, 16 - tp) * 14, q = [QUI[eli[0]], QUI[eli[1]]]; for (var y = 0; y < H; y += 2) { var k = 192 + (108 - y) * .35; R(y % 8 < 4 ? '#24409c' : '#1c3484', -e, y, k, 2); R(y % 8 < 4 ? '#a02840' : '#882038', k + e, y, W, 2); } g.save(); g.imageSmoothingEnabled = false; g.drawImage(IMG['cara_' + hojaDe(0, q)], 0, 0, 96, 96, 4 - e, 32, 192, 192); g.translate(W, 0); g.scale(-1, 1); g.drawImage(IMG['cara_' + hojaDe(1, q)], 0, 0, 96, 96, 4 - e, 24, 192, 192); g.restore(); im('r_' + q[0] + '_t', 6 + IMG['r_' + q[0] + '_t'].width / 2 - e, 22); im('r_' + q[1] + '_t', 378 - IMG['r_' + q[1] + '_t'].width / 2 + e, 194); if (tor) { txt('COMBATE ' + (tor.n + 1) + ' DE ' + tor.l.length, 378, 8, '#ffe070', 2); txt('SON LAS ' + DIA[tor.n][1], 6, 202, '#ffe070'); }; if (tp > 16) im('r_vs', 192, 108, Math.max(1, 3 - (tp - 16) * .25)); zonas.push([0, 0, W, H, function () { if (tp > 20) empieza(); }]); if (tp > 140 || (tp > 20 && puls.some(function (p) { return p[0] === 'ok'; }))) empieza(); puls = []; },
  pelea: function () { pelea(); if (pausado) { g.globalAlpha = .72; R('#140c26', 0, 0, W, H); g.globalAlpha = 1; zonas = []; im('r_pausa', 192, 48); lista(PAU, 192, 88, 22, true); mueveLista(PAU); } else if (menuOn) { g.globalAlpha = .88; R('#140c26', 60, 60, 264, 84); g.globalAlpha = 1; zonas = []; txt('EL COMBATE SIGUE EN MARCHA', 192, 72, '#ffe070', 1); lista(PAO, 192, 98, 24, true); mueveLista(PAO); } },
  final: function () {
    fondoMenu(); var a = C.ganador, q = [C.f[0].quien, C.f[1].quien]; caja(24, 22, 104, 104, a ? '#5c1c34' : '#1c2c6c', '#ffe070'); g.save(); g.beginPath(); g.rect(26, 24, 100, 100); g.clip(); cara(hojaDe(a, q), 1, 28, 28, 1); g.restore(); g.save(); g.globalAlpha = .8; caja(296, 62, 64, 64, '#34285c', '#8c70d8'); g.beginPath(); g.rect(298, 64, 60, 60); g.clip(); cara(hojaDe(1 - a, q), 2, 280, 62, -1); g.restore();
    var ng = IMG['r_' + q[a] + '_s']; txt('GANA', 140, 32, '#ffe070'); g.drawImage(ng, 178, 34 - (ng.height >> 1)); var L = [], l = ''; frase.split(' ').forEach(function (w) { if ((l + ' ' + w).length > 18) { L.push(l); l = w; } else l = l ? l + ' ' + w : w; }); L.push(l); L.forEach(function (s, i) { txt(s.slice(0, Math.max(0, Math.floor(tp / 2) - i * 14)), 140, 64 + i * 13, '#fff'); }); var LF = modo === 5 ? FIO : modo === 1 && a === 0 ? SIG : FIN; if (modo === 5 && (on.rev[0] || on.rev[1])) txt(on.rev[0] ? 'ESPERANDO A TU RIVAL...' : '¡TU RIVAL QUIERE LA REVANCHA!', 192, 132, '#ffe070', 1); lista(LF, 192, 150, 20, true); mueveLista(LF);
  },
  campeon: campeon
};
/* ── dos jugadores online ── */
function entra() { if (sala) { var c = sala; sala = ''; une(c); } else ve('intro'); }
function deja() { guarda(null); if (red) { red.cierra(); red = null; } sinc = null; if (/sala=/.test(location.hash)) history.replaceState(null, '', location.pathname); }
function corta(t) { if (!red) return; deja(); aviso = t; ve('corte'); SON.fx('atras'); di(t); }
function conecta() { deja(); modo = 5; tor = null; aviso = ''; on = {ep: 0}; var r = red = new RED.Red(function (q, m) { if (red === r) llega(q, m); }); return r; }
function creaSala(o) { var m = o && o.c ? o : {}; conecta().crea(m.c, m.k); ve('sala'); }
function une(c) { dig = c; conecta().une(c); ve('uniendo'); }
function llega(q, m) {
  if (q === 'lista') { aviso = ''; if (!red.yo) guarda({c: red.cod, k: red.token, t: Date.now()}); if (pan === 'sala') di('Código de partida ' + red.cod.split('').join(' ')); }
  else if (q === 'nadie') aviso = 'nadie';
  else if (q === 'mal') corta(m);
  else if (q === 'corte') corta('SE HA CORTADO LA CONEXIÓN CON TU RIVAL.');
  else if (q === 'abierta') { guarda(null); SON.fx('ok'); eligeOn(1); di('Rival conectado'); }
  else if (q === 'dato') {
    if (m.t === 'hola') { if (m.v !== 7) corta('TENÉIS VERSIONES DISTINTAS. RECARGAD LA PÁGINA LOS DOS.'); }
    else if (m.t === 'llena') corta('EN ESA PARTIDA YA HAY DOS JUGADORES.');
    else if (m.t === 'adios') corta('TU RIVAL HA SALIDO DE LA PARTIDA.');
    else if (m.t === 's') { if (m.ep > on.ep) eligeOn(m.ep); if (m.ep === on.ep && m.n > on.sn) { on.sn = m.n; if (m.ok && !on.ok[1]) SON.fx('ok'); on.e[1] = m.e; on.ok[1] = m.ok; } }
    else if (m.t === 'va') { if (m.ep >= on.ep && red.yo) { on.ep = m.ep; esc = m.esc; eli = m.eli; ve('vs'); } }
    else if (m.t === 'rev') { if (m.ep === on.ep) { on.rev[1] = 1; if (on.rev[0]) otra(); } }
    else if (m.t === 'b') { if (sinc && m.ep === on.ep) sinc.recibe(m); else if (m.ep === on.ep + 1 && pan === 'final' && on.rev[0]) { on.rev[1] = 1; otra(); } }
  }
}
function eligeOn(ep) { var a = on.e ? on.e[0] : red.yo ? 1 : 0; on = {ep: ep, e: [a, on.e ? on.e[1] : red.yo ? 0 : 1], ok: [0, 0], sn: 0, n: 0, rev: [0, 0]}; sinc = null; ve('elegiron'); cuenta(); }
function cuenta() { red.envia({t: 's', ep: on.ep, n: ++on.n, e: on.e[0], ok: on.ok[0]}); }
function mueveOn(k) { if (on.ok[0]) return; on.e[0] = (k + NQ) % NQ; SON.fx('mueve'); cuenta(); }
function okOn() { SON.fx('ok'); if (!on.ok[0]) { on.ok[0] = 1; esc = CASA[QUI[on.e[0]]]; return cuenta(); } if (on.ok[1] && !red.yo) { eli = [on.e[0], on.e[1]]; red.envia({t: 'va', ep: on.ep, eli: eli, esc: esc}); ve('vs'); } }
function otra() { on.ep++; empieza(); }
function empiezaOn() { on.rev = [0, 0]; on.quieto = 0; sinc = new RED.Sinc(C, red.yo, red.lejos); }
function mandaOn() { var m = sinc.manda(); m.ep = on.ep; red.envia(m); }
function vivoOn(b) {
  var ev = sinc.paso(menuOn ? 0 : b); mandaOn(); sucesos(ev); if (!red) return;
  if (sinc && sinc.roto) { eligeOn(on.ep + 1); aviso = 'SE HA PERDIDO LA SINCRONÍA. EMPEZAD OTRA VEZ.'; } else if (sinc && sinc.parado > 1200) corta('TU RIVAL HA DEJADO DE RESPONDER.');
}
function pone(d) { if (d === '<') dig = dig.slice(0, -1); else if (dig.length < 5) dig += d; SON.fx('mueve'); if (dig.length === 5) { SON.fx('ok'); une(dig); } }
function parte(t, y, c, a) { var l = ''; t.split(' ').concat('').forEach(function (w, i, L) { if (i === L.length - 1 || (l + ' ' + w).length > (a || 40)) { txt(l, 192, y, c, 1); y += 13; l = w; } else l = l ? l + ' ' + w : w; }); return y; }
function atras(f) { zonas.push([0, 0, 80, 26, f]); txt('← VOLVER', 6, 8, '#c8bce8'); if (puls.some(function (p) { return p[0] === 'no'; })) { puls = []; f(); return true; } }
function sal() { SON.fx('atras'); deja(); ve('online'); }
var ONL = [['CREAR PARTIDA', creaSala], ['TENGO UN CÓDIGO', function () { dig = ''; ve('codigo'); }], ['VOLVER', function () { ve('menu'); }]];
var PAO = [['SEGUIR', function () { menuOn = false; cur = 0; }], ['SALIR DE LA PARTIDA', function () { deja(); ve('menu'); }]];
var FIO = [['REVANCHA', function () { if (on.rev[0]) return; on.rev[0] = 1; red.envia({t: 'rev', ep: on.ep}); if (on.rev[1]) otra(); }], ['CAMBIAR DE LUCHADOR', function () { eligeOn(on.ep + 1); }], ['SALIR', function () { deja(); ve('menu'); }]];
P.online = function () { fondoMenu(); g.drawImage(IMG.logo, 130, 2, 124, Math.round(124 * IMG.logo.height / IMG.logo.width)); txt('2 JUGADORES ONLINE', 192, 78, '#ffe070', 1); lista(ONL, 192, 100, 22, true); parte('UNO CREA LA PARTIDA Y LE MANDA EL ENLACE O EL CÓDIGO AL OTRO.', 176, '#c8bce8', 42); if (puls.some(function (p) { return p[0] === 'no'; })) return ve('menu'); mueveLista(ONL); };
P.sala = function () {
  fondoMenu(); if (atras(sal)) return; puls = []; txt('CÓDIGO DE LA PARTIDA', 192, 30, '#ffe070', 1);
  if (!red.lista) { txt('CONECTANDO' + '...'.slice(0, T / 20 % 4), 192, 80, '#fff', 1); $('#enlace').hidden = true; return; } $('#enlace').hidden = false;
  for (var i = 0; i < 5; i++) { caja(92 + i * 41, 46, 36, 48, '#241840', '#ffe070'); grande(red.cod.charAt(i), 110 + i * 41, 58, 3); }
  parte('MÁNDALE ESTE ENLACE A TU RIVAL. AL ABRIRLO EMPEZARÉIS A ELEGIR LUCHADOR.', 108, '#fff', 40); txt('ESPERANDO A TU RIVAL' + '...'.slice(0, T / 20 % 4), 192, 186, '#ffb070', 1); txt('NO CIERRES ESTA PÁGINA', 192, 201, '#c8bce8', 1);
};
function grande(s, x, y, e) { var a = letra('#fff'), k = LETRAS.indexOf(s); if (k > 0) g.drawImage(a, k % 16 * 8, (k >> 4) * 10, 8, 10, x - 4 * e, y - e, 8 * e, 10 * e); }
P.codigo = function () {
  fondoMenu(); if (atras(function () { SON.fx('atras'); ve('online'); })) return; puls = []; txt('CÓDIGO DE LA PARTIDA', 192, 26, '#ffe070', 1);
  for (var i = 0; i < 5; i++) { caja(117 + i * 31, 40, 26, 34, '#241840', i === dig.length && T % 40 < 24 ? '#ffe070' : '#8c70d8'); if (dig[i]) grande(dig[i], 130 + i * 31, 49, 2); }
  '123456789<0'.split('').forEach(function (d, i) { var x = 132 + i % 3 * 42, y = 84 + Math.floor(i / 3) * 31; caja(x, y, 36, 26, '#3c2c70', '#c8bce8'); grande(d === '<' ? '←' : d, x + 18, y + 5, 2); zonas.push([x - 3, y - 2, 42, 31, function () { pone(d); }]); });
};
P.uniendo = function () { fondoMenu(); if (atras(sal)) return; puls = []; txt('PARTIDA ' + dig, 192, 60, '#ffe070', 1); txt((red.con ? 'CONECTANDO CON TU RIVAL' : 'BUSCANDO LA PARTIDA') + '...'.slice(0, T / 20 % 4), 192, 92, '#fff', 1); if (aviso === 'nadie') parte('TODAVÍA NO LA ENCUENTRO. COMPROBAD EL CÓDIGO Y QUE EL OTRO JUGADOR TENGA EL JUEGO ABIERTO. SIGO INTENTÁNDOLO.', 122, '#ffb070', 38); };
P.corte = function () { fondoMenu(); parte(aviso, 74, '#fff', 34); boton('VOLVER', 192, 140, function () { SON.fx('ok'); ve('online'); }); if (puls.some(function (p) { return p[0] === 'ok' || p[0] === 'no'; })) { SON.fx('ok'); ve('online'); } puls = []; };
P.elegiron = function () {
  fondoMenu(); var yo = red.yo, et = on.ok[0] && on.ok[1]; if (atras(function () { if (on.ok[0] && !et) { SON.fx('atras'); on.ok[0] = 0; cuenta(); } else { deja(); SON.fx('atras'); ve('online'); } })) return;
  txt(et ? (yo ? 'TU RIVAL ELIGE ESCENARIO' : 'ELIGE ESCENARIO') : on.ok[0] ? 'ESPERANDO A TU RIVAL' : 'ELIGE LUCHADOR', 208, 8, '#ffe070', 1);
  [0, 1].forEach(function (i) { var m = i === yo ? 0 : 1, x = i ? 266 : 14, q = [QUI[on.e[yo]], QUI[on.e[1 - yo]]]; caja(x, 22, 104, 104, i ? '#5c1c34' : '#1c2c6c', !on.ok[m] && T % 20 < 12 ? '#ffe070' : '#fff'); g.save(); g.beginPath(); g.rect(x + 2, 24, 100, 100); g.clip(); cara(hojaDe(i, q), on.ok[m] ? 1 : 0, x + 4, 28, i ? -1 : 1); g.restore(); rotulo(q[i], x); txt(m ? 'TU RIVAL' : 'TÚ', x + 52, 128, i ? '#ff8860' : '#58a8f8', 1); if (on.ok[m]) txt('¡LISTO!', x + 52, 28, '#ffe070', 1); });
  if (!et) { im('r_vs', 192, 74); fila(on.e[0], on.e[1], function (k) { if (on.e[0] === k) { if (!on.ok[0]) okOn(); } else mueveOn(k); }); txt(aviso && T % 400 < 300 && aviso !== 'nadie' ? aviso : document.body.classList.contains('tactil') ? 'TOCA OTRA VEZ PARA ELEGIR' : 'FLECHAS E INTRO', 192, 207, '#c8bce8', 1); }
  else if (yo) txt('EN UN MOMENTO EMPEZÁIS' + '...'.slice(0, T / 20 % 4), 192, 174, '#fff', 1);
  else { g.save(); g.beginPath(); g.rect(130, 34, 124, 78); g.clip(); g.drawImage(esq[esc], 126, 32, 142, 80); g.restore(); g.strokeStyle = '#ffe070'; g.lineWidth = 2; g.strokeRect(130, 34, 124, 78); txt(ESC[esc].n, 192, 160, '#fff', 1); txt('←', 150, 118, '#ffe070', 1); txt('→', 234, 118, '#ffe070', 1); zonas.push([124, 30, 66, 100, function () { esc = (esc + NE - 1) % NE; SON.fx('mueve'); }], [190, 30, 66, 100, function () { esc = (esc + 1) % NE; SON.fx('mueve'); }]); boton('¡A LUCHAR!', 192, 182, okOn); }
  puls.slice().forEach(function (p) { if (pan !== 'elegiron') return; var d = p[0] === 'iz' ? -1 : p[0] === 'de' ? 1 : 0; if (d) { if (et && !yo) { esc = (esc + d + NE) % NE; SON.fx('mueve'); } else mueveOn(on.e[0] + d); } else if ((p[0] === 'ar' || p[0] === 'ab') && !et) mueveOn(salta(on.e[0], p[0])); else if (p[0] === 'ok' && (!on.ok[0] || et && !yo)) okOn(); }); puls = [];
};
$('#enlace').addEventListener('click', function () {
  if (!red || !red.lista) return; SON.abre(); var b = this, u = location.origin + location.pathname + '#sala=' + red.cod, hecho = function (t) { b.textContent = t; setTimeout(function () { b.textContent = nomEnlace; }, 2200); };
  if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({title: 'Piñero Fighter', text: '¡Te reto a un combate en Piñero Fighter! Código: ' + red.cod, url: u}).catch(function () {});
  else (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { hecho('¡COPIADO!'); }, function () { hecho('USA EL CÓDIGO'); });
}); var nomEnlace = navigator.share && matchMedia('(pointer:coarse)').matches ? 'ENVIAR ENLACE' : 'COPIAR ENLACE'; $('#enlace').textContent = nomEnlace;
sala = (/sala=(\d{5})/.exec(location.hash) || [])[1] || '';
var T0Y = 4, FOTO = [];
function deAnim(q, a, t, ciclo) { var l = DATOS[q].a[a], n = l.reduce(function (s, e) { return s + e[1]; }, 0), k = 0; if (ciclo) t %= n; while (k < l.length - 1 && t >= l[k][1]) t -= l[k++][1]; return l[k][0]; }
/* Intro: Chary y Pedro pelean en Villahuecos, la cámara sube por el abeto mientras se enciende, dan las doce y arriba espera el logotipo */
function abeto(k, T9) { // k: de 0 a 1, cuánto se ha encendido desde abajo
  for (var i = 0; i < 270; i++) { var u = i / 270, y = 566 - u * 222, w = ((y - 334) / 17 + 1.2) * 7, a = i * .47, x = 192 + Math.sin(a) * w * .92; if (Math.cos(a) < -.25 || u > k) continue; y += Math.cos(a) * 5; var c = ['#ffe070', '#ff5870', '#60d0ff', '#80ff98', '#ff90e0'][i % 5], on = ((T9 >> 3) + i * 3) % 7; if (on < 3) { g.globalAlpha = .4; R(c, x - 2, y - 1, 6, 4); R(c, x - 1, y - 2, 4, 6); g.globalAlpha = 1; } R(on ? c : '#fff', x, y, 2, 2); }
}
function lucero(y, r, on) { for (var q = -r; q <= r; q++) for (var p = -r; p <= r; p++) { var d = Math.hypot(p, q) / r, a = Math.atan2(p, -q), m = Math.abs(((a / 6.283 * 5 + 10.5) % 1) - .5) * 2, l = 1 - .56 * m; if (d < l) R(on ? (d < l * .5 ? '#ffffff' : d < l * .8 ? '#fff0a0' : '#ffc830') : (d < l * .7 ? '#8c6838' : '#5c4030'), 192 + p, y + q, 1, 1); } }
function intro() {
  var t = tp, I0 = 130, i; R('#0c0818', 0, 0, W, H); zonas.push([0, 0, W, H, function () { ve('titulo'); }]); if (t > 6 && puls.length) { puls = []; return ve('titulo'); } puls = [];
  if (t < I0) { var al = Math.min(1, t / 25, (I0 - t) / 20); g.globalAlpha = Math.max(0, al); txt('PRODUCCIONES FISICOMOLON', 192, 92, '#ffe070', 1); txt('PRESENTA', 192, 112, '#fff', 1); g.globalAlpha = 1; return; }
  t -= I0; var G = 178, IMP = G + 11, SUB = IMP + 46, REL = SUB + 76, DOCE = REL + 62, ARR = DOCE + 34, FINAL = ARR + 92, sua = function (a) { a = Math.max(0, Math.min(1, a)); return a * a * (3 - 2 * a); }, cy = 484 + (248 - 484) * sua((t - SUB) / 76) + (T0Y - 248) * sua((t - ARR) / 86), s = 0, golpe = t >= IMP && t < IMP + 14, tt = t < IMP ? t : Math.max(IMP, t - 14);
  if (t >= FINAL) return ve('titulo'); if (t === IMP) { SON.fx('golpef'); } if (t === G - 40) SON.fx('airef'); if (t === SUB) SON.fx('sube'); if (t > REL && t < DOCE && (t - REL) % 10 === 5) SON.fx('tic'); if (t === DOCE || t === DOCE + 17 || t === DOCE + 34 || t === DOCE + 51) SON.fx('gong'); if (golpe) s = Math.round(Math.sin(t * 3) * 3);
  g.save(); g.translate(s, Math.round(-cy)); g.drawImage(IMG.intro_calle, 0, 0); var Y = 484;
  if (t > DOCE) { fuegos(t - DOCE + 20, 6, 20, 344, 40, 200); fuegos(t - DOCE + 60, 3, 20, 120, 300, 90); fuegos(t - DOCE + 80, 3, 260, 110, 300, 90); }
  abeto(sua((t - SUB) / (REL - SUB + 20)), t); if (t >= DOCE) { g.globalAlpha = .35 + .15 * Math.sin(t / 3); for (i = 0; i < 12; i++) { var ra = i * .5236 + t * .012, l9 = 22 + (i % 2) * 16; for (var h9 = 16; h9 < l9 + 12; h9 += 2) R('#ffe890', 192 + Math.sin(ra) * h9, 326 - Math.cos(ra) * h9, 2, 2); } g.globalAlpha = 1; } lucero(326, 15, t >= DOCE || t > REL && (t - REL) % 10 < 5); if (t > REL && t < DOCE) txt('' + Math.ceil((DOCE - t) / 10.4), 192, 290, '#ffe070', 1);
  if (cy > 300) {
    for (i = 0; i < 13; i++) { var n = (i * 5 + 3) % 8, sube = Math.floor((t + i * 9) / (t > G - 50 ? 9 : 17)) % 2; g.drawImage(IMG.publico, (n * 2 + sube) * 72, 0, 72, 100, i * 32 - 36, Y + 92 - sube * 2 + (i % 2) * 4, 72, 100); }
    // Chary y Pedro
    var ax = 246, cx = 140, na, nc, ay = 0, k; if (tt < 90) { ax += Math.max(0, 60 - tt) * 1.2; cx -= Math.max(0, 60 - tt) * 1.2; na = deAnim('pedro', tt < 60 ? 'anda' : 'quieto', tt, 1); nc = deAnim('chary', tt < 60 ? 'anda' : 'quieto', tt, 1); }
    else { na = tt < G - 46 ? deAnim('pedro', 'quieto', tt, 1) : deAnim('pedro', 'pF', tt - G + 46); nc = tt < G - 44 ? deAnim('chary', 'quieto', tt, 1) : tt < G - 10 ? DATOS.chary.a.agacha[1][0] : deAnim('chary', 'apF', tt - G + 10); cx += tt < G - 46 ? 0 : Math.min(30, (tt - G + 46) * .9); ax -= tt < G - 46 ? 0 : Math.min(24, (tt - G + 46) * .8);
      if (tt >= IMP) { k = tt - IMP; na = DATOS.pedro.a.cae[k < 8 ? 0 : 1][0]; ax += k * 2.4; ay = 6 + k * 4.4 - k * k * .115; if (ay < 0) { ay = 0; na = DATOS.pedro.a.suelo[1][0]; ax = 222 + 38 * 2.4; } } }
    g.globalAlpha = .4; R('#0c0818', cx - 26, Y + 197, 52, 5); R('#0c0818', ax - 26, Y + 197, 52, 5); g.globalAlpha = 1;
    sprite('pedro', golpe && t % 4 < 2 ? blanco.pedro : IMG.pedro, na, ax, Y + 200 - ay, -1); sprite('chary', IMG.chary, nc, cx, Y + 200, 1);
    if (golpe || (t >= IMP && t < IMP + 20)) estrella(218, Y + 112, 30, '#ffc040', Math.max(1, 20 - (t - IMP)), 20);
    for (i = 0; i < 6; i++) { var sb = Math.floor((t + i * 13) / 12) % 2; g.drawImage(IMG.publico, ((i * 3 % 8) * 2 + sb) * 72, 0, 72, 100, [-34, 4, -8, 342, 304, 330][i], Y + 158 - sb * 3 + i % 3 * 6, 72, 100); }
  }
  g.restore(); if (t < 24) { g.globalAlpha = 1 - t / 24; R('#0c0818', 0, 0, W, H); g.globalAlpha = 1; } var fl = t >= DOCE ? t - DOCE : t - IMP; if (fl >= 0 && fl < 6) { g.globalAlpha = 1 - fl / 6; R('#fff', 0, 0, W, H); g.globalAlpha = 1; }
  if (t < G - 40) { R('#0c0818', 0, 0, W, 16); R('#0c0818', 0, 200 + 8, W, 8); }
}
function campeon() {
  escenario('nochevieja', 128, T); g.globalAlpha = .7; R('#140c26', 0, 0, W, 66); g.globalAlpha = 1; var yo = QUI[eli[0]], ot = QUI.filter(function (q) { return q !== yo; });
  ot.sort(function (a, b) { return MOTOR.FICHA[b].alto - MOTOR.FICHA[a].alto; }); // los altos, detrás
  [(NQ < 6 ? 84 : 44), (NQ < 6 ? 300 : 104), (NQ < 6 ? 128 : 280), 340, 148, 18, 366, 70, 314, 102, 282, 134, 250].forEach(function (x, k) { var yc = k < 5 ? 182 : 196; g.globalAlpha = .35; R('#140c26', x - 20, yc - 2, 40, 5); g.globalAlpha = 1; ot[k] && sprite(ot[k], IMG[ot[k]], deAnim(ot[k], (T >> 7) % 13 === k ? 'gana' : 'quieto', T % 128 + k * 11, 1), x, yc, x < 192 ? 1 : -1); });
  R('#140c26', 151, 178, 82, 30); R('#ffd020', 152, 179, 80, 28); R('#fff098', 152, 179, 80, 3); R('#c88010', 152, 202, 80, 5); txt('1', 192, 189, '#fff', 1); var l = DATOS[yo].a.gana, z = [2, 3, 4][Math.floor(T / 9) % 4 % 3]; sprite(yo, IMG[yo], l[Math.min(z, l.length - 1)][0], 192, 180, 1);
  im('r_' + yo + '_t', 192, 20); txt('¡GANA EL TORNEO!', 192, 42, '#ffe070', 1); txt('¡FELIZ 2027!', 192, 55, T % 40 < 28 ? '#fff' : '#ff90b0', 1); if (tp > 60) { boton('MENÚ', 340, 52, function () { SON.fx('ok'); ve('menu'); }); if (puls.some(function (p) { return p[0] === 'ok' || p[0] === 'no'; })) { SON.fx('ok'); ve('menu'); } } puls = [];
}
function boton(t, x, y, f) { var n = t.length * 8 + 24; R('#c02040', x - n / 2, y + 10, n, 4); R(T % 50 < 34 ? '#f04840' : '#f86850', x - n / 2, y - 6, n, 17); txt(t, x, y - 1, '#fff', 1); zonas.push([x - n / 2 - 8, y - 12, n + 16, 30, f]); }
function elige() { SON.fx('ok'); if (modo === 1) { var yo = QUI[eli[0]]; tor = {n: 0, l: ORDEN.filter(function (q) { return q !== yo; })}; rivalTorneo(); return ve('vs'); } if (!ok[0]) { ok[0] = 1; } else if (!ok[1]) { ok[1] = 1; esc = CASA[QUI[eli[1]]]; } else ve(modo === 3 ? (empieza(), 'pelea') : 'vs'); }
var esq = [];
function barra(i) { // vida, nombre y asaltos
  var f = C.f[i], v = f.vida / MOTOR.VIDA, w = 142, x = i ? 218 : 24, h = 9; vv[i] = f.est === 'dolor' || f.est === 'cae' ? vv[i] : Math.max(v, vv[i] - .008); if (v > vv[i]) vv[i] = v;
  R('#fff', x - 2, 12, w + 4, h + 4); R('#140c26', x - 1, 13, w + 2, h + 2); R('#5c0c1c', x, 14, w, h); var a = Math.ceil(w * vv[i]), b = Math.ceil(w * v), c = v < .25 && T % 16 < 8 ? '#ff7850' : '#ffd020'; R('#f8f0e0', i ? x : x + w - a, 14, a, h); R(c, i ? x : x + w - b, 14, b, h); R('#fff098', i ? x : x + w - b, 14, b, 2); R('#e09010', i ? x : x + w - b, 14 + h - 2, b, 2);
  g.globalAlpha = .55; R('#140c26', i ? 357 - nom(f.quien).length * 8 : 22, 26, nom(f.quien).length * 8 + 5, 11); g.globalAlpha = 1;
  txt(nom(f.quien), i ? 360 : 24, 28, '#fff', i ? 2 : 0); if (modo !== 3) for (var k = 0; k < 2; k++) { var px = i ? 220 + k * 11 : 156 - k * 11; R('#fff', px, 27, 9, 9); R('#140c26', px + 1, 28, 7, 7); if (f.gana > k) { R('#ffd020', px + 2, 29, 5, 5); R('#fff098', px + 2, 29, 5, 1); } }
  var s = f.sup / MOTOR.SUPER, sx = i ? 262 : 10, sw = 112; R('#fff', sx - 1, 203, sw + 2, 8); R('#140c26', sx, 204, sw, 6); var n = Math.floor((sw - 2) * s); R(s >= 1 ? (T % 10 < 5 ? '#ffe070' : '#ff70c0') : '#48b8ff', i ? sx + sw - 1 - n : sx + 1, 205, n, 4); R(s >= 1 ? '#fff' : '#a8f0ff', i ? sx + sw - 1 - n : sx + 1, 205, n, 1); if (s >= 1) txt('SÚPER', i ? 372 : 12, 193, T % 20 < 12 ? '#ffe070' : '#fff', i ? 2 : 0);
}
var COMO = {'javier.avanza': 'juanan', 'francis.sube': 'juanan', 'mario.sube': 'rebeca', 'raquel.sube': 'lola', 'paula.sube': 'cristina', 'abuelo.avanza': 'alba', 'juanantonio.avanza': 'juanma', 'charo.avanza': 'juanma', 'sergio.avanza': 'juanan'}; // efectos que comparten
function adorno(f, x, y, delante) { // lo que acompaña a los especiales, por detrás y por delante del luchador
  if (f.est !== 'ataca') return; var qa = COMO[f.quien + '.' + f.an] || f.quien; var i, a, d = f.dir, t = f.k * 4 + f.t, on = f.k > 0 && f.cuadro()[2];
  if (qa === 'rebeca' && f.an === 'avanza' && on) { if (!delante) bola_nieve(x, y - 29, 30, T); else for (i = 0; i < 9; i++) { a = i * .7 + d * T * .22; R(i % 2 ? '#fff' : '#d4e6fc', x + Math.cos(a) * 26 - 3, y - 29 + Math.sin(a) * 26 - 2, 7, 5); } if (delante) for (i = 0; i < 8; i++) R('#fff', x - d * (24 + (T * 3 + i * 7) % 26), SUELO - (T * 2 + i * 5) % 14, 2, 2); }
  if (f.quien === 'elfi' && f.an === 'sube' && !delante) { // caja sorpresa con su muelle
    var hm = SUELO - y, bx = x - 11; R('#140c26', bx - 1, SUELO - 15, 24, 16); R('#d02838', bx, SUELO - 14, 22, 14); R('#ff7060', bx, SUELO - 14, 22, 2); R('#ffd850', bx + 9, SUELO - 14, 4, 14); R('#ffd850', bx, SUELO - 8, 22, 3); if (f.k > 1) { R('#140c26', bx - 9, SUELO - 17, 10, 4); R('#e04048', bx - 8, SUELO - 16, 8, 2); }
    for (i = 14; i < hm + 5; i++) { a = Math.sin((i - 14) * Math.max(.16, .9 - hm * .006)) * 7; R('#5c6488', x + a - 1, SUELO - i, 4, 1); R(Math.cos((i - 14) * Math.max(.16, .9 - hm * .006)) > 0 ? '#ffffff' : '#b0b8d8', x + a, SUELO - i, 2, 1); } }
  if (!delante) return;
  if (qa === 'juanan' && f.an === 'avanza' && on) for (i = 0; i < 14; i++) R(i % 3 ? '#fff' : '#b8d8ff', x - d * (18 + (T * 4 + i * 7) % 44), SUELO - (T * 3 + i * 11) % (18 - i % 6), i % 2 + 1, i % 2 + 1);
  if (qa === 'juanan' && f.an === 'sube' && f.k > 1) for (i = 0; i < 18; i++) R(['#fff8b0', '#ffc040', '#f06030'][i % 3], x + Math.sin(i * 2.1 + T) * 5, y + 2 + (T * 4 + i * 6) % 34, 2, 2);
  if (qa === 'celia' && f.an === 'avanza' && on) for (i = 0; i < 16; i++) R(['#ffffff', '#ffe070', '#b8e0ff'][i % 3], x - d * (12 + (T * 4 + i * 7) % 46), SUELO - (T * 3 + i * 11) % (20 - i % 6), i % 2 + 1, i % 2 + 1);
  if (qa === 'celia' && f.an === 'sube' && f.k > 0) for (i = 0; i < 46; i++) { a = i * .3 + T * .28; var lx = x + Math.cos(a) * (36 + Math.sin(i * .2) * 6), ly = y + 2 - i * 1.8; if (Math.sin(a) < -.75) continue; if (i % 3) R('#58d080', lx, ly, 2, 1); else { var cl6 = ['#ff5060', '#ffe070', '#58c8ff', '#70e890'][(i / 3 + (T >> 3)) % 4]; R(cl6, lx - 2, ly - 2, 4, 5); R('#ffffff', lx, ly - 1, 1, 1); } }
  if (qa === 'alba' && f.an === 'avanza' && f.k > 0) for (i = 0; i < 16; i++) { a = i * .4 + T * .35; R(i % 2 ? '#ffc8dc' : '#ff90b8', x + Math.cos(a) * (34 + i % 4 * 3), y - 46 + Math.sin(a) * 8 + i % 5 * 2, 2, i % 3 ? 1 : 2); }
  if (qa === 'alba' && f.an === 'sube' && f.k > 1 && f.k < 7) for (i = 0; i < 3; i++) for (var z6 = 0; z6 < 22; z6++) { var h6 = (T * 3 + 4) % 30; if (z6 > h6 || z6 < h6 - 18) continue; R(z6 % 5 ? '#ffffff' : '#ff90b8', x + d * (18 + i * 7 + Math.sin(z6 / 22 * 3.14) * 9), y - 72 + z6 * 2, z6 > 5 && z6 < 17 ? 2 : 1, 2); }
  if (qa === 'tere' && f.an === 'sube' && f.k > 1) for (i = 0; i < 14; i++) { a = (T * 2 + i * 9) % 40; R(i % 3 ? '#98e8ff' : '#ffffff', x + d * 8 + Math.sin(i * 2.7) * (3 + a * .5), y - 132 + a * a * .05, i % 2 + 1, 2); }
  if (qa === 'diana' && f.an === 'avanza' && f.k > 0) for (i = 0; i < 34; i++) { a = (T * 2 + i * 13) % 40; var gp = 2 + (i % 3) + (a < 14 ? 1 : 0); R(['#ffb0d0', '#ffe4ee', '#f070a0'][i % 3], x + d * (52 - a * 2.1) + Math.sin(i * 3.1) * 6, y - 52 + Math.sin(i * 1.7 + T / 6) * (9 + a * .45), gp, gp - (i % 2)); }
  if (qa === 'diana' && f.an === 'sube' && f.k > 0) for (i = 0; i < 30; i++) { a = i * .42 + T * .3; var bx = x + Math.cos(a) * (28 + i % 5 * 3), by = y - 42 + Math.sin(a * .7 + i) * (34 + i % 6), cb = ['#ffe070', '#ff70b0', '#ffffff', '#70d8ff'][i % 4]; R(cb, bx - 1, by, 3, 1); R(cb, bx, by - 1, 1, 3); if (i % 2) R(cb, bx - Math.sin(a) * 5, by + 8, 2, 2); }
  if (qa === 'peter' && (f.an === 'sube' && f.k > 1 || f.an === 'avanza' && f.k > 2 && f.k < 4)) for (i = 0; i < 20; i++) R(i % 3 ? '#fff8d8' : '#ffe080', f.an === 'sube' ? x + d * (24 - (i * 5 % 22)) : x - d * (28 + (T * 4 + i * 6) % 40), f.an === 'sube' ? y - 78 + (T * 3 + i * 7) % 60 : y - 48 + Math.sin(i * 1.9 + T / 3) * 9, i % 2 + 1, i % 2 + 1);
  if (qa === 'lola' && f.k > 0 && (f.an === 'avanza' || f.an === 'sube')) for (i = 0; i < 9; i++) { a = i * .7 + T * .3; var fx1 = x + Math.cos(a) * 34, fy1 = y - 52 + Math.sin(a * .7 + i) * 30; R(i % 2 ? '#e02848' : '#ff7088', fx1 - 1, fy1, 3, 1); R(i % 2 ? '#e02848' : '#ff7088', fx1, fy1 - 1, 1, 3); }
  if (qa === 'cristina' && f.an === 'sube' && on) for (i = 0; i < 40; i++) { a = i * .157 * (i % 2 ? 1 : 1.02) + T * .4; if (i % 5 < 2) continue; R(i % 2 ? '#fff0c0' : '#e0a050', x + Math.cos(a) * 40, y - 74 + (i % 4) * 14 + Math.sin(a) * 6, 2, 1); }
  if (qa === 'rebeca' && f.an === 'sube' && f.k > 0) for (i = 0; i < 10; i++) { a = i * .628 + T * .12; R(i % 2 ? '#fff8c0' : '#ffd040', x + Math.cos(a) * 42 - 1, y - 58 + Math.sin(a) * 46, 3, 1); R('#ffd040', x + Math.cos(a) * 42, y - 59 + Math.sin(a) * 46, 1, 3); }
  if (qa === 'juanma' && f.an === 'avanza' && on) for (i = 0; i < 7; i++) { a = (T * 5 + i * 13) % 50; R(i % 2 ? '#ff5060' : '#fff', x - d * (16 + a), y - 20 - i * 9, 14 - i % 3 * 3, 1); }
  if (qa === 'juanma' && f.an === 'sube' && f.k > 1) for (i = 0; i < 12; i++) { a = i * .5236 - 1.571; if (i <= (T >> 1) % 13) R('#ffe070', x + d * 9 + Math.cos(a) * 18 - 1, y - 112 + Math.sin(a) * 18, 3, 3); }
}
function mareo(f, x) { for (var i = 0; i < 4; i++) { var a = T * .1 + i * 1.57, X = x - f.dir * 4 + Math.cos(a) * 15, Y = SUELO - (f.quien === 'cintia' || f.quien === 'paula' ? 64 : f.quien === 'sara' ? 56 : 60) + Math.sin(a) * 4; R('#ffe070', X - 2, Y, 5, 1); R('#ffe070', X, Y - 2, 1, 5); R('#fff', X, Y, 1, 1); } }
function dibujaPelea() {
  var cam = C.cam, dx = 0, dy = 0, t = C.f; if (tiembla > 0) { dx = Math.round((Math.random() - .5) * tiembla * .7); dy = Math.round((Math.random() - .5) * tiembla * .6); }
  g.save(); g.translate(dx, dy); escenario(ESC[esc].id, cam, T); if (C.oscuro > 0) { g.globalAlpha = .72; R('#0c0824', -9, -9, W + 18, H + 18); g.globalAlpha = 1; }
  t.forEach(function (f) { var w = Math.max(10, 26 - f.y * .12); g.globalAlpha = .36; R('#140c26', f.x - cam - w, 196, w * 2, 5); R('#140c26', f.x - cam - w + 4, 195, w * 2 - 8, 7); g.globalAlpha = 1; });
  var or = t[0].est === 'ataca' && t[1].est !== 'ataca' ? [1, 0] : [0, 1]; if (t[1].est === 'preso') or = [0, 1]; if (t[0].est === 'preso') or = [1, 0];
  or.forEach(function (i) { var f = t[i], q = [t[0].quien, t[1].quien], h = hojaDe(i, q), n = f.cuadro()[0], x = f.x - cam, y = SUELO - f.y, r = rastro[i], es = f.est === 'ataca' && (f.an === 'sube' || f.an === 'avanza' || f.an === 'super');
    if (!pausado && C.oscuro <= 0) { r.push([n, f.x, y, f.dir, es]); if (r.length > 9) r.shift(); } if (es) [2, 5].forEach(function (k) { var o = r[k]; if (o && o[4]) sprite(f.quien, IMG[h], o[0], o[1] - cam, o[2], o[3], .3); });
    if (C.oscuro > 0 && f.an === 'super') { for (var k = 0; k < 18; k++) { var a = k * .349 + T * .02, l = 30 + (T * 5 + k * 37) % 70; for (var j = 0; j < 10; j++) R(k % 2 ? '#ffe070' : '#58c8ff', x + Math.cos(a) * (l + j * 2), y - 60 + Math.sin(a) * (l + j * 2), 2, 2); } }
    adorno(f, x, y, 0);
    var tb = f.est === 'dolor' && C.para > 0 ? (T % 4 < 2 ? 1 : -1) * 2 : 0; if (f.est === 'levanta' || f.inv <= 0 || T % 4 < 3 || f.est === 'ataca') sprite(f.quien, f.flash > 0 ? blanco[h] : IMG[h], n, x + tb, y, f.dir); if (f.flash > 0 && !pausado) f.flash--; adorno(f, x, y, 1); if (envuelto[i] > 0) { if (!pausado) envuelto[i]--; if (f.est === 'dolor' || f.est === 'libre') for (var w7 = 0; w7 < 5; w7++) { var h7 = MOTOR.FICHA[f.quien].alto * (.2 + w7 * .13), s7 = 11 + w7 % 2; for (var x7 = -s7; x7 <= s7; x7++) { var z7 = y - h7 + x7 * (w7 % 2 ? .22 : -.18); R('#ffffff', x + x7, z7, 1, 3); R('#a8b0cc', x + x7, z7 + 3, 1, 1); } } } if (MOTOR.FICHA[f.quien].nina && (f.est === 'suelo' || f.est === 'fin') && f.k > 0 && f.quien !== 'elfi') mareo(f, x); });
  C.balas.forEach(function (b) { bala(b, b.x - cam, T); });
  fx.forEach(function (p) { if (p.k === 'p') R(p.c, p.x - cam, p.y, p.s, p.s); else if (p.k === 'b') marca(p.q, p.x - cam, p.y - (40 - p.t) * .5, p.t); else estrella(p.x - cam, p.y, p.r, p.c, p.t, p.T); }); g.restore();
  if (flash > 0) { g.globalAlpha = flash / 12; R('#fff', 0, 0, W, H); g.globalAlpha = 1; }
  barra(0); barra(1); R('#fff', 176, 8, 32, 21); R('#140c26', 177, 9, 30, 19); if (modo === 3) txt('--', 192, 15, '#fff', 1, 0); else { var s = Math.ceil(C.tiempo / 60); txt((s < 10 ? '0' : '') + s, 192, 15, s < 11 && T % 30 < 15 ? '#f04840' : '#ffe070', 1, 0); }
  if (document.body.classList.contains('tactil')) txt('II', 192, 32, '#fff', 1);
  combos.forEach(function (c, i) { if (!c) return; var x = i ? 372 : 12; if (c.n > 1) { txt(c.n + ' GOLPES', x, 50, T % 8 < 5 ? '#ffe070' : '#fff', i ? 2 : 0); txt(c.d + ' DE DAÑO', x, 61, '#fff', i ? 2 : 0); } else if (!c.n) txt('¡CONTRA!', x, 50, '#ff8860', i ? 2 : 0); });
  if (C.fase === 'intro') { var a0 = C.ronda === 1 ? 70 : 24; if (C.ft > a0 && C.ft < a0 + 78) im('r_ronda' + C.ronda, 192, 92, Math.max(1, 2.2 - (C.ft - a0) * .14)); }
  if (cartel) { var L0 = cartel.t0 || (cartel.t0 = cartel.t), u = L0 - cartel.t; im(cartel.n, 192, cartel.n === 'r_ko' ? 96 : /gana|empate/.test(cartel.n) ? 52 : 92, Math.max(1, 2.4 - u * .16)); if (cartel.per && u > 20) im('r_perfecto', 192, 78); }
  if (modo === 5 && red && sinc) {
    var yo5 = C.f[red.yo], a5 = MOTOR.FICHA[yo5.quien].alto; if (C.fase === 'pelea' ? C.ft > 45 && C.ft < 210 : C.fase === 'intro' && C.ft < (C.ronda === 1 ? 70 : 24)) { txt('TÚ', yo5.x - cam, SUELO - yo5.y - a5 - 24, '#58c8ff', 1); txt('↓', yo5.x - cam, SUELO - yo5.y - a5 - 13, '#58c8ff', 1); }
    if (red.lat) txt(red.lat + ' MS', 192, 201, red.lat > 180 ? '#ff8860' : '#c8bce8', 1); if (sinc.parado > 45) { R('#140c26', 92, 100, 200, 20); txt('ESPERANDO A TU RIVAL...', 192, 106, '#fff', 1); }
  }
  if (modo === 3) txt('ENTRENAMIENTO', 192, 193, '#c8bce8', 1);
}
function vivo() { // lo que avanza con cada paso de juego
  if (modo === 5 && pan === 'pelea' && sinc) { var bo = lee(K1, KF, KU, KP) | mandoPad(0) | tac; if ((bo & 3) === 3) bo &= ~3; vivoOn(bo); if (pan === 'pelea') efectos(); return; }
  if (pan !== 'pelea' || pausado) return; var p1 = mandoPad(0), p2 = mandoPad(1), b0, b1;
  if (modo === 2) { b0 = lee(K1, KI) | p1 | tac; b1 = lee(KF, KU, KP) | p2; } else { b0 = lee(K1, KF, KU, KP) | p1 | tac; b1 = riv ? riv.piensa(C) : 0; }
  if ((b0 & 3) === 3) b0 &= ~3; if ((b1 & 3) === 3) b1 &= ~3; sucesos(C.paso(b0, b1)); if (pan !== 'pelea') return; efectos();
}
function efectos() {
  fx = fx.filter(function (p) { p.t--; if (p.k === 'p') { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .93; p.vy *= .96; } return p.t > 0; }); if (tiembla > 0) tiembla--; if (flash > 0) flash--; if (luces[0] > 0) luces[0]--; if (cartel && --cartel.t <= 0) cartel = null; combos.forEach(function (c, i) { if (c && --c.t <= 0) combos[i] = null; });
}
function pelea() { if (!pausado && !menuOn) { var p = puls.some(function (q) { return q[0] === 'pausa' || q[0] === 'no'; }); puls = []; if (p) { if (modo === 5) menuOn = true; else pausado = true; cur = 0; SON.fx('atras'); } } dibujaPelea(); }
function paso() { T++; tp++; if (pan === 'pelea' && !pausado) vivo(); else { mandoPad(0); mandoPad(1); if (modo === 5 && pan === 'final' && red && sinc && T % 4 === 0) mandaOn(); } if (fund > 0) fund--; }
function pinta() { zonas = []; g.globalAlpha = 1; P[pan](); if (fund > 0) { g.globalAlpha = fund / 12; R('#140c26', 0, 0, W, H); g.globalAlpha = 1; } vis.imageSmoothingEnabled = false; vis.drawImage(base, 0, 0, lz.width, lz.height); }
var ant = 0, acu = 0; function bucle(t) { requestAnimationFrame(bucle); vigila(t - ant); acu += Math.min(120, t - ant); ant = t; var n = 0; while (acu >= 16.6 && n < 7) { acu -= 16.667; paso(); n++; } if (acu < 0 || n === 7) acu = 0; if (n) pinta(); }
LISTA.forEach(function (n) { var i = new Image(); i.onload = function () { IMG[n] = i; if (LISTA.every(function (k) { return IMG[k]; })) listo(); }; i.src = 'img/' + n + '.png?v=3'; });
function listo() {
  QUI.concat(QUI.map(function (q) { return q + '2'; })).forEach(function (n) { var a = document.createElement('canvas'); a.width = IMG[n].width; a.height = IMG[n].height; var x = a.getContext('2d'); x.drawImage(IMG[n], 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, a.width, a.height); blanco[n] = a; });
  ESC.forEach(function (e, i) { escenario(e.id, 128, 40); var a = document.createElement('canvas'); a.width = 142; a.height = 80; var x = a.getContext('2d'); x.drawImage(base, 0, 0, 142, 80); esq[i] = a; }); if (mia && !sala) creaSala(mia); else ve('entrada');
}
if (/prueba/.test(location.hash)) window.JUEGO = {estado: function () { return {pan: pan, cur: cur, modo: modo, C: C, esc: esc, pausado: pausado, tac: tac, tp: tp, tor: tor, eli: eli, ok: ok, red: red, on: on, sinc: sinc}; }, pasos: function (n) { while (n--) paso(); pinta(); }, ve: ve, pon: function (m, a, b, e) { ve('elegir'); modo = m; eli = [a, b]; esc = e; empieza(); }};
requestAnimationFrame(bucle);
})();
