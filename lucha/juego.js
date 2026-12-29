/* Pantallas, dibujo y mandos. Las reglas del combate están en motor.js */
(function () {
'use strict';
var W = 384, H = 216, SUELO = 198, B = MOTOR.B, lz = document.getElementById('lienzo'), vis = lz.getContext('2d'), base = document.createElement('canvas'); base.width = W; base.height = H; var g = base.getContext('2d'); g.imageSmoothingEnabled = false;
var $ = function (q) { return document.querySelector(q); }, $$ = function (q) { return [].slice.call(document.querySelectorAll(q)); };
var IMG = {}, blanco = {}, QUI = ['chary', 'cintia', 'sara', 'pedro', 'antonio'], LISTA = QUI.map(function (q) { return [q, q + '2', 'cara_' + q, 'cara_' + q + '2', 'r_' + q + '_t', 'r_' + q + '_s', 'r_gana_' + q].join(' '); }).join(' ').split(' ').concat('logo publico intro_calle circuito_cielo circuito_lejos circuito_medio circuito_suelo plaza_cielo plaza_lejos plaza_medio plaza_suelo lab_cielo lab_lejos lab_medio lab_suelo letra r_ronda1 r_ronda2 r_ronda3 r_luchar r_ko r_perfecto r_tiempo r_empate r_pausa r_vs'.split(' '));
var ESC = [{id: 'plaza', n: 'LA PLAZA DEL PUEBLO', mus: 'plaza'}, {id: 'lab', n: 'EL LABORATORIO', mus: 'lab'}, {id: 'circuito', n: 'EL CIRCUITO DE CHARY', mus: 'circuito'}], NIV = ['FÁCIL', 'NORMAL', 'DIFÍCIL'], CASA = {chary: 2, cintia: 0, sara: 2, pedro: 1, antonio: 0};
var FRASE = {chary: ['¡APARTA, QUE VOY EN QUAD!', '¡SOY LA REINA DEL CIRCUITO!', 'ESTE JUEGO LLEVA MI NOMBRE.'], cintia: ['¡TE HE GANADO CON EL CORAZÓN!', '¡PUEDO DAR VOLTERETAS TODO EL DÍA!', '¿OTRA VEZ? ¡VENGA!'], sara: ['¡SOY PEQUEÑA PERO MATONA!', '¡TE HE DEJADO EMPAPADO!', '¡CROQUETA, CROQUETA, CROQUETA!'], pedro: ['¡LA FÍSICA SIEMPRE GANA!', 'ACCIÓN, REACCIÓN... ¡Y AL SUELO!', 'NI SE ME HAN CAÍDO LAS GAFAS.'], antonio: ['¿PEINARME? ¡NI HABLAR!', '¡TE HA DADO UN BUEN AIRE!', 'ESTA BARBA NO SE TOCA.']};
var S = {niv: 1, mus: 1, fx: 1}; try { Object.assign(S, JSON.parse(localStorage.getItem('pedro-antonio') || '{}')); } catch (e) {} function guarda() { try { localStorage.setItem('pedro-antonio', JSON.stringify(S)); } catch (e) {} } SON.vol(S.mus, S.fx);
var tor = null, pan = 'carga', T = 0, tp = 0, zonas = [], cur = 0, C = null, riv = null, modo = 1, eli = [0, 4], ok = [0, 0], esc = 0, fx = [], tiembla = 0, flash = 0, cartel = null, combos = [null, null], vv = [1, 1], pausado = false, rastro = [[], []], frase = '', luces = [0, 0], cubreE = false, volver = 'menu', fund = 0, red = null, sinc = null, on = {}, menuOn = false, sala = '', dig = '', aviso = '';

/* ── mandos ── */
var tec = {}, tac = 0, puls = [];   // puls: acciones de menú
var K1 = {KeyW: B.AR, KeyA: B.IZ, KeyS: B.AB, KeyD: B.DE}, KF = {ArrowUp: B.AR, ArrowLeft: B.IZ, ArrowDown: B.AB, ArrowRight: B.DE};
var KU = {KeyU: B.PF, KeyI: B.PG, KeyJ: B.KF, KeyK: B.KG, KeyO: B.ES, KeyL: B.SU}, KP = {Numpad4: B.PF, Numpad5: B.PG, Numpad1: B.KF, Numpad2: B.KG, Numpad6: B.ES, Numpad3: B.SU}, KI = {KeyF: B.PF, KeyG: B.PG, KeyV: B.KF, KeyB: B.KG, KeyH: B.ES, KeyN: B.SU};
function lee() { var b = 0; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) if (tec[k]) b |= arguments[i][k]; return b; }
var MENU = {ArrowUp: 'ar', KeyW: 'ar', ArrowDown: 'ab', KeyS: 'ab', ArrowLeft: 'iz', KeyA: 'iz', ArrowRight: 'de', KeyD: 'de', Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', KeyU: 'ok', KeyF: 'ok', Escape: 'no', Backspace: 'no', KeyP: 'pausa'};
addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; SON.abre(); document.body.classList.remove('tactil'); if (/^(Arrow|Space|Numpad|Digit|Key|Enter|Escape|Backspace)/.test(e.code)) e.preventDefault(); if (e.repeat) return; tec[e.code] = 1; if (pan === 'codigo' && /^(Digit|Numpad)\d$/.test(e.code)) return pone(e.code.slice(-1)); if (pan === 'codigo' && e.code === 'Backspace') return pone('<'); var j = /^Arrow|Numpad/.test(e.code) ? 1 : 0; if (MENU[e.code]) puls.push([MENU[e.code], j]); });
addEventListener('keyup', function (e) { delete tec[e.code]; });
addEventListener('blur', function () { tec = {}; dedos = {}; tac = 0; pinta_mandos(); if (pan === 'pelea' && modo !== 5 && C && C.fase !== 'acabado') pausado = true; });
document.addEventListener('visibilitychange', function () { SON.duerme(document.hidden); if (!document.hidden && red) red.despierta(); });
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
function sprite(q, hoja, n, x, y, d, al) { var f = DATOS[q].f[n]; g.save(); if (al) g.globalAlpha = al; g.translate(Math.round(x), Math.round(y)); if (d < 0) g.scale(-1, 1); g.drawImage(hoja, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore(); }
function hojaDe(i, q) { return q[0] === q[1] && i === 1 ? q[i] + '2' : q[i]; }
function cara(n, k, x, y, d, a) { a = a || 96; g.save(); g.translate(Math.round(x), Math.round(y)); if (d < 0) { g.translate(96, 0); g.scale(-1, 1); } g.drawImage(IMG['cara_' + n], k * 96, 0, 96, a, 0, 0, 96, a); g.restore(); }
function caja(x, y, w, h, c, b) { R(b || '#fff', x, y, w, h); R('#140c26', x + 1, y + 1, w - 2, h - 2); R(c, x + 2, y + 2, w - 4, h - 4); }

/* ── escenario ── */
function escenario(id, cam, tt) {
  var x = Math.round(cam * .15), m = Math.round(cam * .85), i; g.drawImage(IMG[id + '_cielo'], -x, 0); g.drawImage(IMG[id + '_lejos'], -Math.round(cam * .4), 0);
  if (id === 'plaza') for (i = 0; i < 4; i++) { var px = (tt * (.35 + i * .04) + i * 90) % 520 - 60, py = 40 + i * 9 + Math.sin(tt / 40 + i) * 5, al = Math.floor(tt / 9 + i) % 2; R('#241c34', px, py, 2, 1); R('#241c34', px - 2, py - al, 2, 1); R('#241c34', px + 2, py - al, 2, 1); }
  g.drawImage(IMG[id + '_medio'], -m, 0);
  if (id === 'circuito') { for (i = 0; i < 5; i++) { var cq = (tt * (.5 + i * .13) + i * 131) % 460 - 30; g.globalAlpha = .5; R('#e8c8a0', cq, 172 + i * 3 % 8, 3 + i % 3, 1); g.globalAlpha = 1; } var zq = (tt * 2.2) % 1500; if (zq < 520) { var qx = 560 - zq - m * .6; R('#e01878', qx, 118, 14, 4); R('#1c1a28', qx, 121, 5, 5); R('#1c1a28', qx + 9, 121, 5, 5); R('#4878d8', qx + 5, 111, 5, 7); R('#f8f8f8', qx + 5, 108, 4, 4); } }
  else if (id === 'plaza') {
    // guirnaldas de bombillas
    [[-10, 212], [212, 426], [426, 640]].forEach(function (p, k) { for (var j = 0; j <= 26; j++) { var u = j / 26, bx = p[0] + (p[1] - p[0]) * u - m, by = 88 + 26 * 4 * u * (1 - u) * .8; if (bx < -4 || bx > W + 4) continue; R('#241c34', bx, by, 8, 1); if (j % 3 === 1) { var on = (Math.floor(tt / 22) + j) % 4 !== 0, c = ['#ffe070', '#ff8c9c', '#8ce0ff'][(j / 3 | 0) % 3]; R('#241c34', bx, by + 1, 2, 1); R(on ? c : '#6c4c74', bx, by + 2, 2, 3); if (on) { g.globalAlpha = .18; R(c, bx - 2, by, 6, 7); g.globalAlpha = 1; } } } });
    for (i = 0; i < 14; i++) { var q = (tt * .03 + i / 14) % 1, s = i % 2 ? 1 : -1; R(i % 3 ? '#a8d8f8' : '#fff', 438 - m + s * q * 13, 116 - 6 * Math.sin(q * 3.1) + q * q * 14, 1, 2); R('#a8d8f8', 438 - m + s * (12 + ((i * 7) % 3)), 130 + (tt * .8 + i * 9) % 26, 1, 3); }
  } else {
    if (tt % 97 < 26 || luces[0] > 0) { [206, 520].forEach(function (cx, k) { if (tt % 3 === 0 && k === 0 && tt % 97 === 0) SON.fx('rayo'); for (var r = 0; r < 2; r++) { var ax = cx - m, ay = 90, a = -Math.PI * (.12 + .76 * ((tt * 7 + r * 31 + k * 17) % 50) / 50), sx = ax, sy = ay; for (var j = 0; j < 9; j++) { var nx = sx + Math.cos(a) * 4 + Math.random() * 5 - 2.5, ny = sy + Math.sin(a) * 4 + Math.random() * 5 - 2.5; for (var w = 0; w < 5; w++) R(j < 5 ? '#e8f8ff' : '#88b0ff', sx + (nx - sx) * w / 5, sy + (ny - sy) * w / 5, 1, 1); sx = nx; sy = ny; } } }); }
    R('#0c2c28', 320 - m, 120, 21, 12); for (i = 0; i < 20; i++) R('#58f0a0', 320 - m + i, 126 + Math.round(4 * Math.sin((i + tt * .4) / 2.2) * Math.cos(tt / 50)), 1, 1);
    var pn = Math.sin(tt / 16); R('#c0c8e8', 268 - m, 112, 36, 1); R('#c0c8e8', 268 - m, 112, 1, 22); R('#c0c8e8', 303 - m, 112, 1, 22);   // péndulo de Newton
    for (i = 0; i < 5; i++) { var an = (i === 0 && pn < 0) || (i === 4 && pn > 0) ? pn * .9 : 0, ex = 278 + i * 4 - m + Math.sin(an) * 15, ey = 113 + Math.cos(an) * 15; for (var u2 = 0; u2 < 6; u2++) R('#6878a8', 278 + i * 4 - m + (ex - 278 - i * 4 + m) * u2 / 6, 113 + (ey - 113) * u2 / 6, 1, 1); R('#f0f4ff', ex - 1, ey - 1, 3, 3); R('#8890b8', ex, ey + 1, 2, 1); }
  }
  for (i = 0; i < 48; i++) { var f = .85 + i / 30 * .15; g.drawImage(IMG[id + '_suelo'], Math.round(cam * f), i, W, 1, 0, 168 + i, W, 1); }
}
/* ── ondas y ventoleras ── */
function bala(b, x, tt) {
  var r = b.r * (b.s ? 1.05 : 1), y = SUELO - b.y, i, a, c = b.quien === 'pedro' ? ['#ffffff', '#a8f0ff', '#48b8ff', '#2860e0'] : ['#ffffff', '#d8f8e8', '#88d8c0', '#488898'];
  if (b.quien === 'chary') { // rueda del quad
    for (var y1 = -r; y1 <= r; y1++) for (var x1 = -r; x1 <= r; x1++) { var d1 = Math.hypot(x1, y1), an = Math.atan2(y1, x1) + b.dir * -tt * .3, u1 = d1 / r; if (d1 > r - (Math.floor(an * 2.6 + 40) % 2 ? 0 : 1.6)) continue; R(u1 > .84 ? '#14121e' : u1 > .62 ? '#3a3850' : u1 > .52 ? '#14121e' : u1 < .14 ? '#ff88c0' : Math.sin(an * 5) > .1 ? '#e01878' : '#d8e0f4', x + x1, y + y1, 1, 1); }
    for (i = 0; i < 8; i++) R(['#d8b090', '#a87850', '#ffd040'][i % 3], x - b.dir * (r + (tt * 3 + i * 9) % 26), SUELO - (i * 5 + tt) % 11, 2, 2); return;
  }
  if (b.quien === 'cintia') { // corazón de lentejuelas
    var la = 1 + .08 * Math.sin(tt / 3), rr = r * 1.15 * la; for (var y2 = -r * 1.3; y2 <= r * 1.4; y2++) for (var x2 = -r * 1.4; x2 <= r * 1.4; x2++) { var X = x2 / rr, Y = -y2 / rr + .12, h2 = X * X + Y * Y - 1, v2 = h2 * h2 * h2 - X * X * Y * Y * Y; if (v2 < 0) { var br = (Math.floor(x2 / 2) * 7 + Math.floor(y2 / 2) * 5 + (tt >> 2)) % 6; R(v2 > -.06 ? '#e02880' : Math.abs(y2) < 2 && Math.abs(x2) < r * .8 ? '#ff60a8' : br === 0 ? '#ffffff' : br < 3 ? '#d8dcf0' : '#a8b0d0', x + x2, y + y2, 1, 1); } }
    for (i = 0; i < 6; i++) { var px = x - b.dir * (r + (tt * 2 + i * 8) % 30), py = y + Math.sin(i * 2 + tt / 6) * r; R('#ffb0d8', px - 1, py, 3, 1); R('#ffb0d8', px, py - 1, 1, 3); } return;
  }
  if (b.quien === 'sara') { // globo de agua, o pompa gigante en el súper
    for (var y3 = -r; y3 <= r; y3++) for (var x3 = -r; x3 <= r; x3++) { var w3 = r + Math.sin(Math.atan2(y3, x3) * 3 + tt / 3) * (b.s ? 1.6 : .8), d3 = Math.hypot(x3, y3) / w3; if (d3 > 1) continue; if (b.s) { if (d3 > .88) R(['#ffb0e0', '#b0f0ff', '#fff8b0'][(Math.floor(Math.atan2(y3, x3) * 3 + tt / 6) % 3 + 3) % 3], x + x3, y + y3, 1, 1); else { g.globalAlpha = .35; R('#98dcff', x + x3, y + y3, 1, 1); g.globalAlpha = 1; } } else R(d3 > .86 ? '#186078' : Math.hypot(x3 + r * .35, y3 + r * .4) < r * .24 ? '#ffffff' : y3 > r * .3 ? '#2098c0' : '#48d0f0', x + x3, y + y3, 1, 1); }
    if (b.s) { R('#ffffff', x - r * .5, y - r * .6, r * .3, 2); R('#ffffff', x - r * .6, y - r * .5, 2, r * .3); for (i = 0; i < 6; i++) R('#b0f0ff', x - b.dir * (r + (tt * 2 + i * 11) % 34), y + Math.sin(i * 2.4) * r, 2, 2); } else R('#186078', x - b.dir * (r + 1) - 1, y - 2, 3, 3); return;
  }
  if (b.quien === 'pedro') { // átomo de energía
    for (var yy = -r; yy <= r; yy++) for (var xx = -r; xx <= r; xx++) { var d = Math.hypot(xx, yy) / r + ((xx + yy + tt) % 3 === 0 ? .07 : 0); if (d < .82) R(d < .32 ? c[0] : d < .52 ? c[1] : d < .7 ? c[2] : c[3], x + xx, y + yy, 1, 1); }
    for (var o = 0; o < 3; o++) for (i = 0; i < 26; i++) { a = i / 26 * 6.283; var ex = Math.cos(a) * r * 1.35, ey = Math.sin(a) * r * .42, t = o * 1.047 + .4, q = i === Math.floor(tt * 1.3 + o * 9) % 26; R(q ? '#fff8a0' : c[1], x + ex * Math.cos(t) - ey * Math.sin(t) - (q ? 1 : 0), y + ex * Math.sin(t) + ey * Math.cos(t) - (q ? 1 : 0), q ? 3 : 1, q ? 3 : 1); }
    for (i = 0; i < 5; i++) R(c[2 + i % 2], x - b.dir * (r + 3 + (tt * 2 + i * 7) % 22), y + Math.sin(i * 2.3 + tt / 5) * r * .7, 3, 1);
  } else { // remolino de viento con hojas
    var h = r * 2.9; for (i = 0; i < h; i += 2) { var u = i / h, w = r * (.35 + .95 * (1 - u)), cx = x + Math.sin(tt / 4 + u * 5) * 3; w = r * (.4 + .9 * u); for (a = 0; a < 3; a++) { var p = (tt * .22 + a * 2.1 + u * 7) % 6.283, x1 = Math.cos(p) * w; R(Math.sin(p) > 0 ? c[a % 2] : c[3], cx + x1, y + r * 1.0 - i, 2 + w * .35 * Math.abs(Math.sin(p)), 1); } if (i % 4 === 0) { g.globalAlpha = .35; R(c[2], cx - w, y + r - i, w * 2, 1); g.globalAlpha = 1; } }
    for (i = 0; i < 6; i++) { a = tt * .16 + i * 1.05; R(['#d8a040', '#78b050', '#c06838'][i % 3], x + Math.cos(a) * r * 1.25, y + r - h * ((i * .17 + tt * .01) % 1), 2, 2); }
  }
}
/* ── chispas ── */
function chispa(tipo, x, y, dir, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 1 + Math.random() * 3.4; fx.push({k: 'p', x: x, y: y, vx: Math.cos(a) * v + dir * 1.2, vy: Math.sin(a) * v, t: 10 + Math.random() * 12, c: tipo === 'b' ? ['#fff', '#a0dcff', '#58a8f8'][i % 3] : tipo === 'd' ? ['#d8c0b0', '#b09890'][i % 2] : ['#fff', '#ffe070', '#ff9c30', '#f04840'][i % 4], g: tipo === 'd' ? 0 : .12, s: tipo === 'd' ? 2 : 1 + (i % 3 === 0 ? 1 : 0)}); } }
function estrella(x, y, r, c, t, T0) { var u = 1 - t / T0, q = r * (.5 + u * .7); for (var i = 0; i < 8; i++) { var a = i * .7854 + .2, l = i % 2 ? q * .55 : q; for (var j = u * l; j < l; j++) { var w = Math.max(1, (1 - j / l) * r * .28 * (1 - u) + .5); R(j < l * .5 ? '#fff' : c, x + Math.cos(a) * j - w / 2, y + Math.sin(a) * j - w / 2, w, w); } } if (u < .45) { var rr = r * .5; for (var yy = -Math.floor(rr); yy <= rr; yy++) { var ww = Math.sqrt(rr * rr - yy * yy); R('#fff', x - ww, y + yy, ww * 2, 1); } } }

/* ── sucesos del combate ── */
function di(t) { $('#aviso').textContent = t; }
function sucesos(ev) {
  ev.forEach(function (e) {
    switch (e.t) {
    case 'golpe': SON.fx(e.fuerte ? 'golpef' : 'golpe'); fx.push({k: 'e', x: e.x, y: SUELO - e.y, r: e.fuerte ? 20 : 12, c: e.esp ? '#58c8ff' : '#ffc040', t: e.fuerte ? 12 : 9, T: e.fuerte ? 12 : 9}); chispa('h', e.x, SUELO - e.y, e.dir, e.fuerte ? 16 : 8); if (e.fuerte) tiembla = 8; C.f[e.i].flash = 3; luces[0] = e.fuerte ? 14 : luces[0]; break;
    case 'cubre': SON.fx('cubre'); fx.push({k: 'e', x: e.x, y: SUELO - e.y, r: 9, c: '#58a8f8', t: 8, T: 8}); chispa('b', e.x, SUELO - e.y, e.dir, 6); break;
    case 'aire': SON.fx(e.fuerte ? 'airef' : 'aire'); break;
    case 'combo': combos[e.i] = {n: e.n, d: e.d, t: 80}; break;
    case 'contra': combos[e.i] = {n: 0, d: 0, t: 50}; break;
    case 'grito': if (e.a !== 'lanza' && e.a !== 'super') SON.fx('sube'); break;
    case 'super': SON.fx('super'); break;
    case 'lanza': SON.fx({chary: 'rueda', cintia: 'magia', sara: 'globo', pedro: 'onda', antonio: 'viento'}[C.f[e.i].quien]); chispa('b', e.x, SUELO - e.y, 0, 10); break;
    case 'quad': SON.fx('motor'); break; case 'plof': SON.fx('plof'); for (var n = 0; n < 16; n++) fx.push({k: 'p', x: e.x, y: SUELO - 3, vx: Math.random() * 4 - 2, vy: -1 - Math.random() * 2.6, t: 16 + Math.random() * 10, c: ['#48d0f0', '#b0f0ff', '#fff'][n % 3], g: .2, s: 2}); break;
    case 'chocan': SON.fx('chocan'); fx.push({k: 'e', x: e.x, y: SUELO - e.y, r: 26, c: '#c888ff', t: 16, T: 16}); chispa('b', e.x, SUELO - e.y, 0, 20); break;
    case 'salto': SON.fx('salto'); break; case 'polvo': chispa('d', e.x, SUELO, 0, 5); break; case 'suelo': SON.fx('suelo'); chispa('d', e.x, SUELO, 0, 10); tiembla = Math.max(tiembla, 5); break;
    case 'agarre': SON.fx('cubre'); break;
    case 'empieza': cartel = {n: 'r_luchar', t: 50}; SON.fx('campana'); di('¡A luchar!'); break;
    case 'ko': SON.fx('ko'); flash = 10; tiembla = 18; cartel = {n: 'r_ko', t: 130}; di('K.O.'); break;
    case 'tiempo': SON.fx('campana'); cartel = {n: 'r_tiempo', t: 110}; break;
    case 'gana': cartel = {n: e.i < 0 ? 'r_empate' : 'r_gana_' + C.f[e.i].quien, t: 175, per: e.perfecto}; di(e.i < 0 ? 'Empate' : 'Gana ' + C.f[e.i].quien); break;
    case 'ronda': combos = [null, null]; vv = [1, 1]; fx = []; break;
    case 'acabado': ve('final'); break;
    }
  });
}
/* ── pantallas ── */
function ve(p) { if (p === 'elegir') tor = null; pan = p; tp = 0; cur = 0; pausado = false; fund = 12; menuOn = false; document.body.classList.toggle('enpelea', p === 'pelea'); document.body.classList.toggle('ensala', p === 'sala'); dedos = {}; tac = 0; puls = [];
  if (p === 'titulo' || p === 'menu' || p === 'elegir' || p === 'online' || p === 'elegiron') SON.musica('menu'); if (p === 'intro') SON.musica('intro'); if (p === 'campeon') { SON.musica('gana'); di('Torneo ganado'); } if (p === 'elegir') { ok = [0, 0]; eli = [0, 4]; } if (p === 'pelea') SON.musica(ESC[esc].mus); if (p === 'final') { SON.musica('gana'); var f = FRASE[C.f[C.ganador].quien]; frase = f[Math.floor(Math.random() * f.length)]; di('Gana ' + C.f[C.ganador].quien + '. ' + frase); } if (p === 'vs') { SON.musica(null); SON.fx('super'); } }
function empieza() { C = new MOTOR.Combate(QUI[eli[0]], QUI[eli[1]], {entreno: modo === 3, cubre: cubreE}); if (modo === 5) empiezaOn(); riv = modo === 1 || modo === 4 ? new MOTOR.Rival(1, modo === 1 && tor && tor.n === 3 ? Math.min(2, S.niv + 1) : S.niv) : null; fx = []; combos = [null, null]; vv = [1, 1]; cartel = null; rastro = [[], []]; if (modo === 3) { C.fase = 'pelea'; C.f.forEach(function (f) { f.est = 'libre'; f.pon('quieto'); }); } ve('pelea'); }
function lista(L, x, y, dy, centro) { L.forEach(function (o, i) { var s = i === cur, t = typeof o[0] === 'function' ? o[0]() : o[0], n = t.length * 8; if (s) { R('#f04840', x - (centro ? n / 2 : 0) - 14, y + i * dy - 4, n + 28, 15); R('#c02040', x - (centro ? n / 2 : 0) - 14, y + i * dy + 9, n + 28, 2); } txt(t, x, y + i * dy, s ? '#fff' : '#c8bce8', centro ? 1 : 0); zonas.push([x - 90, y + i * dy - 6, 180, dy, function () { cur = i; SON.fx('ok'); o[1](0); }]); }); }
function mueveLista(L) { puls.forEach(function (p) { if (p[0] === 'ar') { cur = (cur + L.length - 1) % L.length; SON.fx('mueve'); } else if (p[0] === 'ab') { cur = (cur + 1) % L.length; SON.fx('mueve'); } else if (p[0] === 'ok') { SON.fx('ok'); L[cur][1](0); } else if ((p[0] === 'iz' || p[0] === 'de') && L[cur][2]) { SON.fx('mueve'); L[cur][1](p[0] === 'iz' ? -1 : 1); } }); puls = []; }
var MEN = [['TORNEO', function () { modo = 1; ve('elegir'); }], ['COMBATE LIBRE', function () { modo = 4; ve('elegir'); }], ['2 JUGADORES', function () { modo = 2; ve('elegir'); }], ['2 JUGADORES ONLINE', function () { ve('online'); }], ['ENTRENAMIENTO', function () { modo = 3; ve('elegir'); }], ['CONTROLES Y GOLPES', function () { volver = 'menu'; ve('ayuda'); }], [function () { return 'DIFICULTAD: ' + NIV[S.niv]; }, function (d) { S.niv = (S.niv + (d || 1) + 3) % 3; guarda(); }, 1], [function () { return 'MÚSICA: ' + (S.mus ? 'SÍ' : 'NO'); }, function () { S.mus = 1 - S.mus; SON.vol(S.mus, S.fx); guarda(); }, 1], [function () { return 'EFECTOS: ' + (S.fx ? 'SÍ' : 'NO'); }, function () { S.fx = 1 - S.fx; SON.vol(S.mus, S.fx); guarda(); }, 1]];
var PAU = [['SEGUIR', function () { pausado = false; cur = 0; }], ['CONTROLES Y GOLPES', function () { volver = 'pelea'; pan = 'ayuda'; pag = 0; document.body.classList.remove('enpelea'); }], [function () { return modo === 3 ? 'EL RIVAL SE CUBRE: ' + (cubreE ? 'SÍ' : 'NO') : 'EMPEZAR DE NUEVO'; }, function () { if (modo === 3) { cubreE = !cubreE; C.op.cubre = cubreE; } else empieza(); }], ['SALIR AL MENÚ', function () { ve('menu'); }]];
var SIG = [['SIGUIENTE RIVAL', function () { if (++tor.n > 3) return ve('campeon'); rivalTorneo(); ve('vs'); }], ['MENÚ', function () { ve('menu'); }]];
function rivalTorneo() { eli[1] = QUI.indexOf(tor.l[tor.n]); esc = CASA[tor.l[tor.n]]; }
var FIN = [['REVANCHA', function () { empieza(); }], ['CAMBIAR DE LUCHADOR', function () { ve('elegir'); }], ['MENÚ', function () { ve('menu'); }]], pag = 0;
function fondoMenu() { for (var y = 0; y < H; y += 4) { var k = y / H; R('rgb(' + [24 + 60 * k, 14 + 14 * k, 52 + 50 * k].map(Math.round) + ')', 0, y, W, 4); } g.globalAlpha = .13; for (var i = -4; i < 16; i++) { var x = i * 44 + (T * .4) % 44; for (var j = 0; j < H; j += 4) R('#ff70a0', x + j * .5 - 40, j, 16, 4); } g.globalAlpha = 1; }
var P = {
  carga: function () { R('#140c26', 0, 0, W, H); var n = LISTA.filter(function (k) { return IMG[k] && IMG[k].width; }).length; R('#4c3c74', 92, 104, 200, 8); R('#ffd048', 94, 106, 196 * n / LISTA.length, 4); },
  entrada: function () { R('#0c0818', 0, 0, W, H); if (T % 50 < 34) txt(document.body.classList.contains('tactil') ? 'TOCA LA PANTALLA' : 'PULSA UNA TECLA', 192, 104, '#ffe070', 1); zonas.push([0, 0, W, H, function () { entra(); }]); if (puls.length || Object.keys(tec).length) { entra(); } if (sala) txt('TE HAN INVITADO A LUCHAR', 192, 80, '#fff', 1); puls = []; },
  intro: intro,
  titulo: function () {
    g.drawImage(IMG.intro_calle, 0, -T0Y); var e = tp < 14 ? 1 + (14 - tp) * .45 : 1, dy = tp >= 14 && tp < 26 ? Math.round(Math.sin(tp * 2.2) * (26 - tp) * .35) : 0; if (tp === 14) SON.fx('ko');
    im('logo', 192, 88 + dy, e); if (tp >= 14 && tp < 22) { g.globalAlpha = (22 - tp) / 9; R('#fff', 0, 0, W, H); g.globalAlpha = 1; }
    if (tp > 34) { if (T % 50 < 34) txt(document.body.classList.contains('tactil') ? 'TOCA PARA EMPEZAR' : 'PULSA INTRO', 192, 180, '#ffe070', 1); txt('© FISICOMOLON', 192, 202, '#c8bce8', 1); }
    zonas.push([0, 0, W, H, function () { SON.fx('ok'); ve('menu'); }]); if (tp > 8 && puls.some(function (p) { return p[0] === 'ok'; })) { SON.fx('ok'); ve('menu'); } puls = []; if (tp > 1500) ve('intro');
  },
  menu: function () { fondoMenu(); var k = Math.floor(T / 200) % 5; cara(QUI[k], 0, -8, 120, 1); cara(QUI[(k + 2) % 5], 0, 296, 120, -1); g.drawImage(IMG.logo, 192 - 62, 2, 124, Math.round(124 * IMG.logo.height / IMG.logo.width)); lista(MEN, 192, 72, 15, true); if (puls.some(function (p) { return p[0] === 'no'; })) return ve('titulo'); mueveLista(MEN); },
  ayuda: function () {
    fondoMenu(); caja(6, 6, 372, 204, '#241840', '#8c70d8'); var tt = ['CONTROLES', 'GOLPES ESPECIALES', 'EL ESPECIAL DE CADA UNO'][pag]; txt(tt, 192, 15, '#ffe070', 1); var y = 32;
    function f(a, b, c) { txt(a, 14, y, c || '#fff'); if (b) txt(b, 370, y, '#a0dcff', 2); y += 12; }
    if (!pag) { txt('1 JUGADOR', 14, y, '#ff8860'); txt('2 JUGADORES', 370, y, '#ff8860', 2); y += 14; f('MOVER    FLECHAS O WASD', '1:WASD 2:FLECHAS'); f('PUÑO     U  FUERTE  I', '1:F G  2:U I'); f('PATADA   J  FUERTE  K', '1:V B  2:J K'); f('ESPECIAL O  SÚPER   L', '1:H N  2:O L'); f('PAUSA    P', '2:TECL. NUMÉRICO'); y += 5;
      f('CUBRIRSE: MANTÉN ATRÁS.', '', '#d8ccf8'); f('POR ABAJO, ABAJO Y ATRÁS.', '', '#d8ccf8'); f('TAMBIÉN FUNCIONAN DOS MANDOS', '', '#d8ccf8'); f('DE CONSOLA Y, EN EL MÓVIL,', '', '#d8ccf8'); f('LOS BOTONES DE LA PANTALLA.', '', '#d8ccf8'); }
    else if (pag === 1) { f('ESPECIAL', '↓ → + PUÑO', '#ffb070'); f(' LANZA ALGO DE LEJOS'); y += 4; f('ESPECIAL + ADELANTE', '↓ ← + PATADA', '#ffb070'); f(' SE ABALANZA SOBRE EL RIVAL'); y += 4; f('ESPECIAL + ABAJO', '→ ↓ + PUÑO', '#ffb070'); f(' GOLPE HACIA ARRIBA'); y += 4; f('SÚPER: CON LA BARRA LLENA', '', '#ffb070'); f('AGARRAR: CERCA, → + PUÑO FUERTE', '', '#ffb070'); f(' (A LAS NIÑAS NO SE LAS AGARRA)'); f('COMBO: GOLPE Y ESPECIAL SEGUIDOS', '', '#d8ccf8'); }
    else [['CHARY', 'RUEDA', 'QUAD', 'PATADA AL CIELO'], ['CINTIA', 'CORAZÓN', 'RUEDA LATERAL', 'ESTRELLA'], ['SARA', 'GLOBO DE AGUA', 'CROQUETA', 'HELICÓPTERO'], ['PEDRO', 'ONDA', 'PATADA GIRATORIA', 'PUÑO COHETE'], ['ANTONIO', 'VENTOLERA', 'CABEZAZO VOLADOR', 'REMOLINO']].forEach(function (q, i) { var Y = 31 + i * 32; g.drawImage(IMG['cara_' + QUI[i]], 14, 2, 66, 66, 12, Y - 3, 30, 30); txt(q[0], 48, Y, '#ffb070'); txt('SOLO', 120, Y, '#a0dcff'); txt(q[1], 218, Y, '#fff'); txt('+ ADELANTE', 120, Y + 10, '#a0dcff'); txt(q[2], 218, Y + 10, '#fff'); txt('+ ABAJO', 120, Y + 20, '#a0dcff'); txt(q[3], 218, Y + 20, '#fff'); });
    txt(pag === 2 ? 'VOLVER' : 'SIGUIENTE →', 192, 197, T % 50 < 34 ? '#ffe070' : '#fff', 1);
    function sig() { SON.fx('ok'); if (pag < 2) pag++; else { pag = 0; if (volver === 'pelea') { pan = 'pelea'; document.body.classList.add('enpelea'); pausado = true; cur = 0; } else ve('menu'); } } zonas.push([0, 0, W, H, sig]);
    var q = puls; puls = []; q.slice(0, 1).forEach(function (p) { if (p[0] === 'ok' || p[0] === 'no' || (p[0] === 'de' && pag < 2)) { if (p[0] === 'no') pag = 2; sig(); } else if (p[0] === 'iz') pag = Math.max(0, pag - 1); });
  },
  elegir: function () {
    fondoMenu(); var solo = modo === 1, et = ok[0] && ok[1], act = ok[0] ? 1 : 0, tt = et ? 'ELIGE ESCENARIO' : act ? (modo === 2 ? 'JUGADOR 2, ELIGE' : 'ELIGE RIVAL') : solo ? 'ELIGE PARA EL TORNEO' : modo === 2 ? 'JUGADOR 1, ELIGE' : 'ELIGE LUCHADOR'; txt(tt, 200, 8, '#ffe070', 1);
    function marcoCara(i, x) { caja(x, 22, 104, 104, i ? '#5c1c34' : '#1c2c6c', !et && act === i && T % 20 < 12 ? '#ffe070' : '#fff'); var q = [QUI[eli[0]], QUI[eli[1]]], h = hojaDe(i, q); g.save(); g.beginPath(); g.rect(x + 2, 24, 100, 100); g.clip(); cara(h, ok[i] ? 1 : 0, x + 4, 28, i ? -1 : 1); g.restore(); txt(q[i], x + 52, 130, '#fff', 1); if (!solo) txt(i ? (modo === 4 ? 'RIVAL' : modo === 3 ? 'MUÑECO' : 'JUGADOR 2') : 'JUGADOR 1', x + 52, 142, i ? '#ff8860' : '#58a8f8', 1); }
    if (solo) { marcoCara(0, 40); var qs = QUI[eli[0]]; g.save(); var aq = DATOS[qs].a, L = ['quieto', 'lanza', 'quieto', 'avanza', 'quieto', 'sube'], tq = tp % 720, na = aq[L[Math.floor(tq / 120)]], t2 = tq % 120, k2 = 0; if (na === aq.quieto) t2 %= 42; while (k2 < na.length - 1 && t2 >= na[k2][1]) t2 -= na[k2++][1]; if (t2 > 20 && na !== aq.quieto) { na = aq.quieto; k2 = Math.floor(T / 7) % 6; } g.globalAlpha = .4; R('#140c26', 226, 132, 60, 6); g.restore(); sprite(qs, IMG[qs], na[k2][0], 256, 136, 1); }
    else { marcoCara(0, 14); marcoCara(1, 266); }
    if (!et) { if (!solo) im('r_vs', 192, 74); QUI.forEach(function (q, k) { var x = 88 + k * 42, s = eli[act] === k; caja(x, 152, 40, 40, s ? '#8c2c50' : '#34285c', s ? '#ffe070' : '#8c70d8'); g.drawImage(IMG['cara_' + q], 14, 4, 66, 66, x + 2, 154, 36, 36); zonas.push([x, 148, 42, 48, function () { if (eli[act] === k) elige(); else { eli[act] = k; SON.fx('mueve'); } }]); }); txt(document.body.classList.contains('tactil') ? 'TOCA OTRA VEZ PARA ELEGIR' : '← → Y INTRO', 192, 200, '#c8bce8', 1); }
    else { g.save(); g.beginPath(); g.rect(130, 34, 124, 78); g.clip(); g.drawImage(esq[esc], 126, 32, 142, 80); g.restore(); g.strokeStyle = '#ffe070'; g.lineWidth = 2; g.strokeRect(130, 34, 124, 78); txt(ESC[esc].n, 192, 160, '#fff', 1); txt('←', 150, 118, '#ffe070', 1); txt('→', 234, 118, '#ffe070', 1); zonas.push([124, 30, 66, 100, function () { esc = (esc + 2) % 3; SON.fx('mueve'); }], [190, 30, 66, 100, function () { esc = (esc + 1) % 3; SON.fx('mueve'); }]); boton('¡A LUCHAR!', 192, 182, elige); }
    puls.forEach(function (p) { if (pan !== 'elegir') return; var d = p[0] === 'iz' ? -1 : p[0] === 'de' ? 1 : 0; if (d) { if (ok[0] && ok[1]) esc = (esc + d + 3) % 3; else { var i = ok[0] ? 1 : 0; eli[i] = (eli[i] + d + 5) % 5; } SON.fx('mueve'); } else if (p[0] === 'ok') elige(); else if (p[0] === 'no') { SON.fx('atras'); if (ok[1]) ok[1] = 0; else if (ok[0]) ok = [0, 0]; else ve('menu'); } }); puls = [];
    zonas.push([0, 0, 76, 22, function () { SON.fx('atras'); if (ok[1]) ok[1] = 0; else if (ok[0]) ok = [0, 0]; else ve('menu'); }]); txt('← VOLVER', 6, 8, '#c8bce8');
  },
  vs: function () { R('#140c26', 0, 0, W, H); var e = Math.max(0, 16 - tp) * 14, q = [QUI[eli[0]], QUI[eli[1]]]; for (var y = 0; y < H; y += 2) { var k = 192 + (108 - y) * .35; R(y % 8 < 4 ? '#24409c' : '#1c3484', -e, y, k, 2); R(y % 8 < 4 ? '#a02840' : '#882038', k + e, y, W, 2); } g.save(); g.imageSmoothingEnabled = false; g.drawImage(IMG['cara_' + hojaDe(0, q)], 0, 0, 96, 96, 4 - e, 32, 192, 192); g.translate(W, 0); g.scale(-1, 1); g.drawImage(IMG['cara_' + hojaDe(1, q)], 0, 0, 96, 96, 4 - e, 24, 192, 192); g.restore(); im('r_' + q[0] + '_t', 6 + IMG['r_' + q[0] + '_t'].width / 2 - e, 22); im('r_' + q[1] + '_t', 378 - IMG['r_' + q[1] + '_t'].width / 2 + e, 194); if (tor) txt('COMBATE ' + (tor.n + 1) + ' DE 4', 378, 8, '#ffe070', 2); if (tp > 16) im('r_vs', 192, 108, Math.max(1, 3 - (tp - 16) * .25)); zonas.push([0, 0, W, H, function () { if (tp > 20) empieza(); }]); if (tp > 140 || (tp > 20 && puls.some(function (p) { return p[0] === 'ok'; }))) empieza(); puls = []; },
  pelea: function () { pelea(); if (pausado) { g.globalAlpha = .72; R('#140c26', 0, 0, W, H); g.globalAlpha = 1; zonas = []; im('r_pausa', 192, 48); lista(PAU, 192, 88, 22, true); mueveLista(PAU); } else if (menuOn) { g.globalAlpha = .88; R('#140c26', 60, 60, 264, 84); g.globalAlpha = 1; zonas = []; txt('EL COMBATE SIGUE EN MARCHA', 192, 72, '#ffe070', 1); lista(PAO, 192, 98, 24, true); mueveLista(PAO); } },
  final: function () {
    fondoMenu(); var a = C.ganador, q = [C.f[0].quien, C.f[1].quien]; caja(24, 22, 104, 104, a ? '#5c1c34' : '#1c2c6c', '#ffe070'); g.save(); g.beginPath(); g.rect(26, 24, 100, 100); g.clip(); cara(hojaDe(a, q), 1, 28, 28, 1); g.restore(); g.save(); g.globalAlpha = .8; caja(296, 62, 64, 64, '#34285c', '#8c70d8'); g.beginPath(); g.rect(298, 64, 60, 60); g.clip(); cara(hojaDe(1 - a, q), 2, 280, 62, -1); g.restore();
    var ng = IMG['r_' + q[a] + '_s']; txt('GANA', 140, 32, '#ffe070'); g.drawImage(ng, 178, 34 - (ng.height >> 1)); var L = [], l = ''; frase.split(' ').forEach(function (w) { if ((l + ' ' + w).length > 18) { L.push(l); l = w; } else l = l ? l + ' ' + w : w; }); L.push(l); L.forEach(function (s, i) { txt(s.slice(0, Math.max(0, Math.floor(tp / 2) - i * 14)), 140, 64 + i * 13, '#fff'); }); var LF = modo === 5 ? FIO : modo === 1 && a === 0 ? SIG : FIN; if (modo === 5 && (on.rev[0] || on.rev[1])) txt(on.rev[0] ? 'ESPERANDO A TU RIVAL...' : '¡TU RIVAL QUIERE LA REVANCHA!', 192, 132, '#ffe070', 1); lista(LF, 192, 150, 20, true); mueveLista(LF);
  },
  campeon: campeon
};
/* ── dos jugadores online ── */
function entra() { if (sala) { var c = sala; sala = ''; une(c); } else ve('intro'); }
function deja() { if (red) { red.cierra(); red = null; } sinc = null; if (/sala=/.test(location.hash)) history.replaceState(null, '', location.pathname); }
function corta(t) { if (!red) return; deja(); aviso = t; ve('corte'); SON.fx('atras'); di(t); }
function conecta() { deja(); modo = 5; tor = null; aviso = ''; on = {ep: 0}; var r = red = new RED.Red(function (q, m) { if (red === r) llega(q, m); }); return r; }
function creaSala() { conecta().crea(); ve('sala'); }
function une(c) { dig = c; conecta().une(c); ve('uniendo'); }
function llega(q, m) {
  if (q === 'lista') { aviso = ''; if (pan === 'sala') di('Código de partida ' + red.cod.split('').join(' ')); }
  else if (q === 'nadie') aviso = 'nadie';
  else if (q === 'mal') corta(m);
  else if (q === 'corte') corta('SE HA CORTADO LA CONEXIÓN CON TU RIVAL.');
  else if (q === 'abierta') { SON.fx('ok'); eligeOn(1); di('Rival conectado'); }
  else if (q === 'dato') {
    if (m.t === 'hola') { if (m.v !== 4) corta('TENÉIS VERSIONES DISTINTAS. RECARGAD LA PÁGINA LOS DOS.'); }
    else if (m.t === 'llena') corta('EN ESA PARTIDA YA HAY DOS JUGADORES.');
    else if (m.t === 'adios') corta('TU RIVAL HA SALIDO DE LA PARTIDA.');
    else if (m.t === 's') { if (m.ep > on.ep) eligeOn(m.ep); if (m.ep === on.ep && m.n > on.sn) { on.sn = m.n; if (m.ok && !on.ok[1]) SON.fx('ok'); on.e[1] = m.e; on.ok[1] = m.ok; } }
    else if (m.t === 'va') { if (m.ep >= on.ep && red.yo) { on.ep = m.ep; esc = m.esc; eli = m.eli; ve('vs'); } }
    else if (m.t === 'rev') { if (m.ep === on.ep) { on.rev[1] = 1; if (on.rev[0]) otra(); } }
    else if (m.t === 'b') { if (sinc && m.ep === on.ep) sinc.recibe(m); else if (m.ep === on.ep + 1 && pan === 'final' && on.rev[0]) { on.rev[1] = 1; otra(); } }
  }
}
function eligeOn(ep) { var a = on.e ? on.e[0] : red.yo ? 4 : 0; on = {ep: ep, e: [a, on.e ? on.e[1] : red.yo ? 0 : 4], ok: [0, 0], sn: 0, n: 0, rev: [0, 0]}; sinc = null; ve('elegiron'); cuenta(); }
function cuenta() { red.envia({t: 's', ep: on.ep, n: ++on.n, e: on.e[0], ok: on.ok[0]}); }
function mueveOn(k) { if (on.ok[0]) return; on.e[0] = (k + 5) % 5; SON.fx('mueve'); cuenta(); }
function okOn() { SON.fx('ok'); if (!on.ok[0]) { on.ok[0] = 1; esc = CASA[QUI[on.e[0]]]; return cuenta(); } if (on.ok[1] && !red.yo) { eli = [on.e[0], on.e[1]]; red.envia({t: 'va', ep: on.ep, eli: eli, esc: esc}); ve('vs'); } }
function otra() { on.ep++; empieza(); }
function empiezaOn() { on.rev = [0, 0]; on.quieto = 0; sinc = new RED.Sinc(C, red.yo); }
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
  [0, 1].forEach(function (i) { var m = i === yo ? 0 : 1, x = i ? 266 : 14, q = [QUI[on.e[yo]], QUI[on.e[1 - yo]]]; caja(x, 22, 104, 104, i ? '#5c1c34' : '#1c2c6c', !on.ok[m] && T % 20 < 12 ? '#ffe070' : '#fff'); g.save(); g.beginPath(); g.rect(x + 2, 24, 100, 100); g.clip(); cara(hojaDe(i, q), on.ok[m] ? 1 : 0, x + 4, 28, i ? -1 : 1); g.restore(); txt(q[i], x + 52, 130, '#fff', 1); txt(m ? 'TU RIVAL' : 'TÚ', x + 52, 142, i ? '#ff8860' : '#58a8f8', 1); if (on.ok[m]) txt('¡LISTO!', x + 52, 112, '#ffe070', 1); });
  if (!et) { im('r_vs', 192, 74); QUI.forEach(function (q, k) { var x = 88 + k * 42, s = on.e[0] === k; caja(x, 152, 40, 40, s ? '#8c2c50' : '#34285c', s ? '#ffe070' : '#8c70d8'); g.drawImage(IMG['cara_' + q], 14, 4, 66, 66, x + 2, 154, 36, 36); if (on.e[1] === k) R('#58c8ff', x + 4, 193, 32, 3); zonas.push([x, 148, 42, 48, function () { if (on.e[0] === k) { if (!on.ok[0]) okOn(); } else mueveOn(k); }]); }); txt(aviso && T % 400 < 300 && aviso !== 'nadie' ? aviso : document.body.classList.contains('tactil') ? 'TOCA OTRA VEZ PARA ELEGIR' : '← → Y INTRO', 192, 201, '#c8bce8', 1); }
  else if (yo) txt('EN UN MOMENTO EMPEZÁIS' + '...'.slice(0, T / 20 % 4), 192, 174, '#fff', 1);
  else { g.save(); g.beginPath(); g.rect(130, 34, 124, 78); g.clip(); g.drawImage(esq[esc], 126, 32, 142, 80); g.restore(); g.strokeStyle = '#ffe070'; g.lineWidth = 2; g.strokeRect(130, 34, 124, 78); txt(ESC[esc].n, 192, 160, '#fff', 1); txt('←', 150, 118, '#ffe070', 1); txt('→', 234, 118, '#ffe070', 1); zonas.push([124, 30, 66, 100, function () { esc = (esc + 2) % 3; SON.fx('mueve'); }], [190, 30, 66, 100, function () { esc = (esc + 1) % 3; SON.fx('mueve'); }]); boton('¡A LUCHAR!', 192, 182, okOn); }
  puls.slice().forEach(function (p) { if (pan !== 'elegiron') return; var d = p[0] === 'iz' ? -1 : p[0] === 'de' ? 1 : 0; if (d) { if (et && !yo) { esc = (esc + d + 3) % 3; SON.fx('mueve'); } else mueveOn(on.e[0] + d); } else if (p[0] === 'ok' && (!on.ok[0] || et && !yo)) okOn(); }); puls = [];
};
$('#enlace').addEventListener('click', function () {
  if (!red || !red.lista) return; SON.abre(); var b = this, u = location.origin + location.pathname + '#sala=' + red.cod, hecho = function (t) { b.textContent = t; setTimeout(function () { b.textContent = nomEnlace; }, 2200); };
  if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({title: 'Chary Fighter', text: '¡Te reto a un combate en Chary Fighter! Código: ' + red.cod, url: u}).catch(function () {});
  else (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { hecho('¡COPIADO!'); }, function () { hecho('USA EL CÓDIGO'); });
}); var nomEnlace = navigator.share && matchMedia('(pointer:coarse)').matches ? 'ENVIAR ENLACE' : 'COPIAR ENLACE'; $('#enlace').textContent = nomEnlace;
sala = (/sala=(\d{5})/.exec(location.hash) || [])[1] || '';
var T0Y = 24, FOTO = [];
function deAnim(q, a, t, ciclo) { var l = DATOS[q].a[a], n = l.reduce(function (s, e) { return s + e[1]; }, 0), k = 0; if (ciclo) t %= n; while (k < l.length - 1 && t >= l[k][1]) t -= l[k++][1]; return l[k][0]; }
/* Intro: presentación, pelea en la calle con público y la cámara sube por el edificio hasta el logotipo */
function intro() {
  var t = tp, I0 = 130, i; R('#0c0818', 0, 0, W, H); zonas.push([0, 0, W, H, function () { ve('titulo'); }]); if (t > 6 && puls.length) { puls = []; return ve('titulo'); } puls = [];
  if (t < I0) { var al = Math.min(1, t / 25, (I0 - t) / 20); g.globalAlpha = Math.max(0, al); txt('PRODUCCIONES FISICOMOLON', 192, 92, '#ffe070', 1); txt('PRESENTA', 192, 112, '#fff', 1); g.globalAlpha = 1; return; }
  t -= I0; var G = 178, IMP = G + 11, SUB = IMP + 46, FINAL = SUB + 118, u = Math.max(0, Math.min(1, (t - SUB) / 112)), cy = 484 + (T0Y - 484) * (u * u * (3 - 2 * u)), s = 0, golpe = t >= IMP && t < IMP + 14, tt = t < IMP ? t : Math.max(IMP, t - 14);
  if (t >= FINAL) return ve('titulo'); if (t === IMP) { SON.fx('golpef'); } if (t === G - 40) SON.fx('airef'); if (t === SUB) SON.fx('sube'); if (golpe) s = Math.round(Math.sin(t * 3) * 3);
  g.save(); g.translate(s, Math.round(-cy)); g.drawImage(IMG.intro_calle, 0, 0); var Y = 484;
  if (u < .6) {
    for (i = 0; i < 13; i++) { var n = (i * 5 + 3) % 8, sube = Math.floor((t + i * 9) / (t > G - 50 ? 9 : 17)) % 2; g.drawImage(IMG.publico, (n * 2 + sube) * 72, 0, 72, 100, i * 32 - 36, Y + 82 - sube * 2 + (i % 2) * 4, 72, 100); }
    // Chary y Antonio
    var ax = 246, cx = 140, na, nc, ay = 0, k; if (tt < 90) { ax += Math.max(0, 60 - tt) * 1.2; cx -= Math.max(0, 60 - tt) * 1.2; na = deAnim('antonio', tt < 60 ? 'anda' : 'quieto', tt, 1); nc = deAnim('chary', tt < 60 ? 'anda' : 'quieto', tt, 1); }
    else { na = tt < G - 46 ? deAnim('antonio', 'quieto', tt, 1) : deAnim('antonio', 'pF', tt - G + 46); nc = tt < G - 44 ? deAnim('chary', 'quieto', tt, 1) : tt < G - 10 ? DATOS.chary.a.agacha[1][0] : deAnim('chary', 'apF', tt - G + 10); cx += tt < G - 46 ? 0 : Math.min(30, (tt - G + 46) * .9); ax -= tt < G - 46 ? 0 : Math.min(24, (tt - G + 46) * .8);
      if (tt >= IMP) { k = tt - IMP; na = DATOS.antonio.a.cae[k < 8 ? 0 : 1][0]; ax += k * 2.4; ay = 6 + k * 4.4 - k * k * .115; if (ay < 0) { ay = 0; na = DATOS.antonio.a.suelo[1][0]; ax = 222 + 38 * 2.4; } } }
    g.globalAlpha = .4; R('#0c0818', cx - 26, Y + 197, 52, 5); R('#0c0818', ax - 26, Y + 197, 52, 5); g.globalAlpha = 1;
    sprite('antonio', golpe && t % 4 < 2 ? blanco.antonio : IMG.antonio, na, ax, Y + 200 - ay, -1); sprite('chary', IMG.chary, nc, cx, Y + 200, 1);
    if (golpe || (t >= IMP && t < IMP + 20)) estrella(218, Y + 112, 30, '#ff60b0', Math.max(1, 20 - (t - IMP)), 20);
    for (i = 0; i < 6; i++) { var sb = Math.floor((t + i * 13) / 12) % 2; g.drawImage(IMG.publico, ((i * 3 % 8) * 2 + sb) * 72, 0, 72, 100, [-34, 4, -8, 342, 304, 330][i], Y + 158 - sb * 3 + i % 3 * 6, 72, 100); }
  }
  g.restore(); if (t < 24) { g.globalAlpha = 1 - t / 24; R('#0c0818', 0, 0, W, H); g.globalAlpha = 1; } if (t >= IMP && t < IMP + 6) { g.globalAlpha = 1 - (t - IMP) / 6; R('#fff', 0, 0, W, H); g.globalAlpha = 1; }
  if (t < G - 40) { R('#0c0818', 0, 0, W, 16); R('#0c0818', 0, 200 + 8, W, 8); }
}
function campeon() {
  escenario('circuito', 128, T); g.globalAlpha = .7; R('#140c26', 0, 0, W, 62); g.globalAlpha = 1; var yo = QUI[eli[0]], ot = QUI.filter(function (q) { return q !== yo; }), i; g.globalAlpha = .35; R('#140c26', 0, 0, W, 66); g.globalAlpha = 1;
  [44, 104, 280, 340].forEach(function (x, k) { g.globalAlpha = .35; R('#140c26', x - 24, 190, 48, 5); g.globalAlpha = 1; sprite(ot[k], IMG[ot[k]], deAnim(ot[k], 'quieto', T + k * 11, 1), x, 192, k < 2 ? 1 : -1); });
  R('#140c26', 151, 178, 82, 30); R('#ffd020', 152, 179, 80, 28); R('#fff098', 152, 179, 80, 3); R('#c88010', 152, 202, 80, 5); txt('1', 192, 189, '#fff', 1); var l = DATOS[yo].a.gana, z = [2, 3, 4][Math.floor(T / 9) % 4 % 3]; sprite(yo, IMG[yo], l[Math.min(z, l.length - 1)][0], 192, 180, 1);
  for (i = 0; i < 46; i++) R(['#f04840', '#ffd040', '#48b8ff', '#58d078', '#ff70c0'][i % 5], (i * 53 + Math.sin(T / 20 + i) * 9) % W, (i * 37 + T * (.7 + i % 4 * .25)) % H, 2, 3 - T / 8 % 2);
  im('r_' + yo + '_t', 192, 22); txt('¡GANA EL TORNEO!', 192, 46, '#ffe070', 1); if (tp > 60) { boton('MENÚ', 330, 56, function () { SON.fx('ok'); ve('menu'); }); if (puls.some(function (p) { return p[0] === 'ok' || p[0] === 'no'; })) { SON.fx('ok'); ve('menu'); } } puls = [];
}
function boton(t, x, y, f) { var n = t.length * 8 + 24; R('#c02040', x - n / 2, y + 10, n, 4); R(T % 50 < 34 ? '#f04840' : '#f86850', x - n / 2, y - 6, n, 17); txt(t, x, y - 1, '#fff', 1); zonas.push([x - n / 2 - 8, y - 12, n + 16, 30, f]); }
function elige() { SON.fx('ok'); if (modo === 1) { var yo = QUI[eli[0]]; tor = {n: 0, l: ['sara', 'antonio', 'cintia', 'pedro', 'chary'].filter(function (q) { return q !== yo; })}; rivalTorneo(); return ve('vs'); } if (!ok[0]) { ok[0] = 1; } else if (!ok[1]) { ok[1] = 1; esc = CASA[QUI[eli[1]]]; } else ve(modo === 3 ? (empieza(), 'pelea') : 'vs'); }
var esq = [];
function barra(i) { // vida, nombre y asaltos
  var f = C.f[i], v = f.vida / MOTOR.VIDA, w = 142, x = i ? 218 : 24, h = 9; vv[i] = f.est === 'dolor' || f.est === 'cae' ? vv[i] : Math.max(v, vv[i] - .008); if (v > vv[i]) vv[i] = v;
  R('#fff', x - 2, 12, w + 4, h + 4); R('#140c26', x - 1, 13, w + 2, h + 2); R('#5c0c1c', x, 14, w, h); var a = Math.ceil(w * vv[i]), b = Math.ceil(w * v), c = v < .25 && T % 16 < 8 ? '#ff7850' : '#ffd020'; R('#f8f0e0', i ? x : x + w - a, 14, a, h); R(c, i ? x : x + w - b, 14, b, h); R('#fff098', i ? x : x + w - b, 14, b, 2); R('#e09010', i ? x : x + w - b, 14 + h - 2, b, 2);
  txt(f.quien, i ? 360 : 24, 28, '#fff', i ? 2 : 0); if (modo !== 3) for (var k = 0; k < 2; k++) { var px = i ? 220 + k * 11 : 156 - k * 11; R('#fff', px, 27, 9, 9); R('#140c26', px + 1, 28, 7, 7); if (f.gana > k) { R('#ffd020', px + 2, 29, 5, 5); R('#fff098', px + 2, 29, 5, 1); } }
  var s = f.sup / MOTOR.SUPER, sx = i ? 262 : 10, sw = 112; R('#fff', sx - 1, 203, sw + 2, 8); R('#140c26', sx, 204, sw, 6); var n = Math.floor((sw - 2) * s); R(s >= 1 ? (T % 10 < 5 ? '#ffe070' : '#ff70c0') : '#48b8ff', i ? sx + sw - 1 - n : sx + 1, 205, n, 4); R(s >= 1 ? '#fff' : '#a8f0ff', i ? sx + sw - 1 - n : sx + 1, 205, n, 1); if (s >= 1) txt('SÚPER', i ? 372 : 12, 193, T % 20 < 12 ? '#ffe070' : '#fff', i ? 2 : 0);
}
function dibujaPelea() {
  var cam = C.cam, dx = 0, dy = 0, t = C.f; if (tiembla > 0) { dx = Math.round((Math.random() - .5) * tiembla * .7); dy = Math.round((Math.random() - .5) * tiembla * .6); }
  g.save(); g.translate(dx, dy); escenario(ESC[esc].id, cam, T); if (C.oscuro > 0) { g.globalAlpha = .72; R('#0c0824', -9, -9, W + 18, H + 18); g.globalAlpha = 1; }
  t.forEach(function (f) { var w = Math.max(10, 26 - f.y * .12); g.globalAlpha = .36; R('#140c26', f.x - cam - w, 196, w * 2, 5); R('#140c26', f.x - cam - w + 4, 195, w * 2 - 8, 7); g.globalAlpha = 1; });
  var or = t[0].est === 'ataca' && t[1].est !== 'ataca' ? [1, 0] : [0, 1]; if (t[1].est === 'preso') or = [0, 1]; if (t[0].est === 'preso') or = [1, 0];
  or.forEach(function (i) { var f = t[i], q = [t[0].quien, t[1].quien], h = hojaDe(i, q), n = f.cuadro()[0], x = f.x - cam, y = SUELO - f.y, r = rastro[i], es = f.est === 'ataca' && (f.an === 'sube' || f.an === 'avanza' || f.an === 'super');
    if (!pausado && C.oscuro <= 0) { r.push([n, f.x, y, f.dir, es]); if (r.length > 9) r.shift(); } if (es) [2, 5].forEach(function (k) { var o = r[k]; if (o && o[4]) sprite(f.quien, IMG[h], o[0], o[1] - cam, o[2], o[3], .3); });
    if (C.oscuro > 0 && f.an === 'super') { for (var k = 0; k < 18; k++) { var a = k * .349 + T * .02, l = 30 + (T * 5 + k * 37) % 70; for (var j = 0; j < 10; j++) R(k % 2 ? '#ffe070' : '#58c8ff', x + Math.cos(a) * (l + j * 2), y - 60 + Math.sin(a) * (l + j * 2), 2, 2); } }
    if (MOTOR.FICHA[f.quien].nina && (f.est === 'suelo' || f.est === 'fin') && f.k > 0) for (var e5 = 0; e5 < 4; e5++) { var a5 = T * .1 + e5 * 1.57, x5 = x - f.dir * 4 + Math.cos(a5) * 15, y5 = SUELO - (f.quien === 'sara' ? 56 : 64) + Math.sin(a5) * 4; R('#ffe070', x5 - 2, y5, 5, 1); R('#ffe070', x5, y5 - 2, 1, 5); R('#fff', x5, y5, 1, 1); }
    var tb = f.est === 'dolor' && C.para > 0 ? (T % 4 < 2 ? 1 : -1) * 2 : 0; if (f.est === 'levanta' || f.inv <= 0 || T % 4 < 3 || f.est === 'ataca') sprite(f.quien, f.flash > 0 ? blanco[h] : IMG[h], n, x + tb, y, f.dir); if (f.flash > 0 && !pausado) f.flash--; });
  C.balas.forEach(function (b) { bala(b, b.x - cam, T); });
  fx.forEach(function (p) { if (p.k === 'p') R(p.c, p.x - cam, p.y, p.s, p.s); else estrella(p.x - cam, p.y, p.r, p.c, p.t, p.T); }); g.restore();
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
LISTA.forEach(function (n) { var i = new Image(); i.onload = function () { IMG[n] = i; if (LISTA.every(function (k) { return IMG[k]; })) listo(); }; i.src = 'img/' + n + '.png?v=2'; });
function listo() {
  QUI.concat(QUI.map(function (q) { return q + '2'; })).forEach(function (n) { var a = document.createElement('canvas'); a.width = IMG[n].width; a.height = IMG[n].height; var x = a.getContext('2d'); x.drawImage(IMG[n], 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, a.width, a.height); blanco[n] = a; });
  ESC.forEach(function (e, i) { escenario(e.id, 128, 40); var a = document.createElement('canvas'); a.width = 142; a.height = 80; var x = a.getContext('2d'); x.drawImage(base, 0, 0, 142, 80); esq[i] = a; }); ve('entrada');
}
if (/prueba/.test(location.hash)) window.JUEGO = {estado: function () { return {pan: pan, cur: cur, modo: modo, C: C, esc: esc, pausado: pausado, tac: tac, tp: tp, tor: tor, eli: eli, ok: ok, red: red, on: on, sinc: sinc}; }, pasos: function (n) { while (n--) paso(); pinta(); }, ve: ve, pon: function (m, a, b, e) { ve('elegir'); modo = m; eli = [a, b]; esc = e; empieza(); }};
requestAnimationFrame(bucle);
})();
