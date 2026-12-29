/* Bronca en Navidad: pantallas, dibujo y mandos. Las reglas están en motor.js */
(function () {
'use strict';
var W = 384, H = 216, PISO = 155, SUE = 198, B = MOTOR.B, lz = document.getElementById('lienzo'), vis = lz.getContext('2d'), base = document.createElement('canvas'); base.width = W; base.height = H; var g = base.getContext('2d'); g.imageSmoothingEnabled = false;
var $ = function (q) { return document.querySelector(q); }, $$ = function (q) { return [].slice.call(document.querySelectorAll(q)); };
var QUI = ['pedro', 'chary', 'cintia', 'sara'], FIG = QUI.concat('elfo elfa gordo lanza nieve casca grinch noel reina polvoron'.split(' ')), IMG = {}, LISTA = FIG.concat(FIG.map(function (q) { return 'cara_' + q; }), 'logo letra salon dormitorio cosas'.split(' '), 'fase1 fase2 fase3 fase4 fase5 superada fin vamos jefe pausa regalo trineo feliz apor elige listo pedro chary cintia sara'.split(' ').map(function (n) { return 'r_' + n; }));
for (var fi = 1; fi < 6; fi++) LISTA.push('f' + fi + '_cielo', 'f' + fi + '_lejos', 'f' + fi + '_medio');
var S = {niv: 1, mus: 1, fx: 1, fase: 0, rec: 0}; try { Object.assign(S, JSON.parse(localStorage.getItem('bronca-navidad') || '{}')); } catch (e) {} function guarda() { try { localStorage.setItem('bronca-navidad', JSON.stringify(S)); } catch (e) {} } SON.vol(S.mus, S.fx);
var NIV = ['FÁCIL', 'NORMAL', 'DIFÍCIL'], NOM = {pedro: 'PEDRO', chary: 'CHARY', cintia: 'CINTIA', sara: 'SARA'};
var pan = 'carga', T = 0, tp = 0, cur = 0, zonas = [], C = null, nj = 1, eli = [1, 0], ok = [0, 0], fx = [], num = [], tiembla = 0, flash = 0, cartel = null, pausado = false, dial = null, fund = 0, fase = 0, volver = 'menu', pag = 0, rastro = {}, copo = [], esperaP2 = false;
for (var ci = 0; ci < 60; ci++) copo.push([Math.random() * W, Math.random() * H, .3 + Math.random() * .8, Math.random() * 6]);

/* ── mandos ── */
var tec = {}, tac = 0, puls = [], toque = {}, toqueT = 0;   // toque: pulsaciones cortísimas que caben entre dos pasos
var K1 = {KeyW: B.AR, KeyA: B.IZ, KeyS: B.AB, KeyD: B.DE, KeyF: B.GO, KeyG: B.SA, Space: B.SA, KeyH: B.ES, KeyT: B.SU, ShiftLeft: B.CO}, K2 = {ArrowUp: B.AR, ArrowLeft: B.IZ, ArrowDown: B.AB, ArrowRight: B.DE, KeyJ: B.GO, KeyK: B.SA, KeyL: B.ES, KeyI: B.SU, Numpad1: B.GO, Numpad2: B.SA, Numpad3: B.ES, Numpad5: B.SU, Numpad0: B.SA, ShiftRight: B.CO}, KX = {KeyZ: B.GO, KeyX: B.SA, KeyC: B.ES, KeyV: B.SU};
function lee() { var b = 0; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) if (tec[k] || toque[k]) b |= arguments[i][k]; return b; }
var MENU = {ArrowUp: 'ar', KeyW: 'ar', ArrowDown: 'ab', KeyS: 'ab', ArrowLeft: 'iz', KeyA: 'iz', ArrowRight: 'de', KeyD: 'de', Enter: 'ok', NumpadEnter: 'ok', Numpad1: 'ok', Space: 'ok', KeyF: 'ok', KeyJ: 'ok', KeyZ: 'ok', Escape: 'no', Backspace: 'no', KeyP: 'pausa'};
addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; SON.abre(); document.body.classList.remove('tactil'); if (/^(Arrow|Space|Numpad|Digit|Key|Enter|Escape|Backspace|Shift)/.test(e.code)) e.preventDefault(); if (e.repeat) return; tec[e.code] = 1; toque[e.code] = 1; if (e.code === 'Digit2') puls.push(['dos', 1]); var j = /^(Arrow|Numpad|Enter|KeyJ)/.test(e.code) ? 1 : 0; if (MENU[e.code]) puls.push([MENU[e.code], j]); });
addEventListener('keyup', function (e) { delete tec[e.code]; });
addEventListener('blur', function () { tec = {}; dedos = {}; tac = 0; pinta_mandos(); if (pan === 'juego' && C && C.modo === 'juego') pausado = true; });
document.addEventListener('visibilitychange', function () { SON.duerme(document.hidden); });
var gpa = [{}, {}], dosPads = false;
function mandoPad(i) {
  var l = navigator.getGamepads ? [].filter.call(navigator.getGamepads(), function (p) { return p && p.connected; }) : [], p = l[i]; dosPads = l.length > 1; if (!p) { gpa[i] = {}; return 0; } var b = 0, q = function (n) { return p.buttons[n] && p.buttons[n].pressed; }, x = p.axes[0] || 0, y = p.axes[1] || 0;
  if (p.mapping !== 'standard' && p.axes.length >= 8) { x = Math.abs(p.axes[6]) > .5 ? p.axes[6] : x; y = Math.abs(p.axes[7]) > .5 ? p.axes[7] : y; }
  if (q(14) || x < -.45) b |= B.IZ; if (q(15) || x > .45) b |= B.DE; if (q(12) || y < -.5) b |= B.AR; if (q(13) || y > .5) b |= B.AB; if (q(2)) b |= B.GO; if (q(0)) b |= B.SA; if (q(1)) b |= B.ES; if (q(3) || q(5) || q(7)) b |= B.SU; if (q(4) || q(6)) b |= B.CO;
  var m = {iz: b & B.IZ, de: b & B.DE, ar: b & B.AR, ab: b & B.AB, ok: q(0), ok2: q(2), no: q(1), pausa: q(9)}; for (var k in m) { if (m[k] && !gpa[i][k]) { puls.push([k === 'ok2' ? 'ok' : k === 'no' && pan === 'juego' && !pausado ? 'nada' : k, i, 1]); SON.abre(); } gpa[i][k] = m[k]; } return b;
}
// táctil: cruceta que sigue el dedo y botones
var cruz = $('#cruz'), dedos = {};
function dir(e) { var r = cruz.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; if (Math.hypot(x, y) < .22) return 0; var a = Math.round(Math.atan2(y, x) / (Math.PI / 4)); return {'0': B.DE, '1': B.DE | B.AB, '2': B.AB, '3': B.AB | B.IZ, '4': B.IZ, '-4': B.IZ, '-3': B.IZ | B.AR, '-2': B.AR, '-1': B.AR | B.DE}[a]; }
function junta() { tac = 0; for (var k in dedos) tac |= dedos[k]; pinta_mandos(); }
function pinta_mandos() { $$('.bot').forEach(function (b) { b.classList.toggle('act', !!(tac & +b.dataset.b)); }); $$('#cruz [data-d]').forEach(function (p) { p.classList.toggle('act', !!(tac & +p.dataset.d)); }); }
function botonEn(e) { var el = document.elementFromPoint(e.clientX, e.clientY); return el && el.classList.contains('bot') ? +el.dataset.b : 0; }
$('#mandos').addEventListener('pointerdown', function (e) { SON.abre(); e.preventDefault(); if (e.target.id === 'parar') { puls.push(['pausa', 0]); return; } if (cruz.contains(e.target)) { dedos[e.pointerId] = dir(e); cruz.setPointerCapture(e.pointerId); } else { var b = botonEn(e); if (!b) return; dedos[e.pointerId] = b; toqueT |= b; if (e.target.releasePointerCapture) try { e.target.releasePointerCapture(e.pointerId); } catch (x) {} } junta(); });
addEventListener('pointermove', function (e) { if (!(e.pointerId in dedos)) return; if (dedos[e.pointerId] < 16) dedos[e.pointerId] = dir(e); else return; junta(); }); // un dedo que resbala no aprieta el botón de al lado
['touchend', 'touchcancel'].forEach(function (n) { addEventListener(n, function (e) { if (!e.touches.length && Object.keys(dedos).length) { dedos = {}; junta(); } }, {passive: true}); });
['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function (e) { if (e.pointerId in dedos) { delete dedos[e.pointerId]; junta(); } }); });
addEventListener('contextmenu', function (e) { e.preventDefault(); });
lz.addEventListener('pointerdown', function (e) { SON.abre(); if (e.pointerType === 'touch') document.body.classList.add('tactil'), mide(); var r = lz.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; for (var i = zonas.length - 1; i >= 0; i--) { var z = zonas[i]; if (x >= z[0] && y >= z[1] && x < z[0] + z[2] && y < z[1] + z[3]) { z[4](x, y); return; } } });
if (matchMedia('(pointer:coarse)').matches && !/\bTV\b|AFT|BRAVIA/i.test(navigator.userAgent)) document.body.classList.add('tactil');
/* Lienzo ligero: si la escala es exacta o el aparato va justo (una tele), se pinta en pequeño y lo agranda el navegador */
var esca = 0, ligero = /\bTV\b|AFT|BRAVIA|SmartTV|Tizen|Web0S/i.test(navigator.userAgent), lentos = 0;
function vigila(dt) { if (ligero || document.hidden) return; if (dt > 24 && dt < 400) lentos++; else if (lentos > 0) lentos -= .5; if (lentos > 40) { ligero = true; mide(); } }
function mide() { var w = innerWidth, h = innerHeight, s = Math.min(w / W, h / H), ex = s * (devicePixelRatio || 1), n = ligero || Math.abs(ex - Math.round(ex)) < .004 ? 1 : Math.min(Math.max(1, Math.ceil(ex - .01)), 8); if (n !== esca) { esca = n; lz.width = W * n; lz.height = H * n; } lz.style.width = Math.floor(W * s) + 'px'; lz.style.height = Math.floor(H * s) + 'px'; var q = lz.getBoundingClientRect(), b = $('#parar').style; b.left = q.left + q.width / 2 + 'px'; b.top = q.top + 2 * s + 'px'; }
addEventListener('resize', mide); mide();

/* ── dibujo básico ── */
var tintas = {};
function letra(c) { if (!tintas[c]) { var a = document.createElement('canvas'); a.width = IMG.letra.width; a.height = IMG.letra.height; var x = a.getContext('2d'); x.drawImage(IMG.letra, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, a.width, a.height); tintas[c] = a; } return tintas[c]; }
function txt(s, x, y, c, al, som) { s = String(s).toUpperCase(); var n = s.length * 8; x = Math.round(al === 1 ? x - n / 2 : al === 2 ? x - n : x); y = Math.round(y); (som === 0 ? [[0, c]] : [[1, '#140c26'], [0, c]]).forEach(function (p) { var im = letra(p[1]); for (var i = 0; i < s.length; i++) { var k = LETRAS.indexOf(s.charAt(i)); if (k > 0) g.drawImage(im, k % 16 * 8, (k >> 4) * 10, 8, 10, x + i * 8 + p[0], y - 2 + p[0], 8, 10); } }); }
function im(n, x, y, e) { var i = IMG[n]; e = e || 1; g.drawImage(i, Math.round(x - i.width * e / 2), Math.round(y - i.height * e / 2), Math.round(i.width * e), Math.round(i.height * e)); }
function R(c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function cosa(n, x, y, d) { var c = COSAS[n]; if (!c) return; x = Math.round(x); y = Math.round(y); if (d < 0) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(IMG.cosas, c[0], c[1], c[2], c[3], -Math.round(c[2] / 2), y - c[3], c[2], c[3]); g.restore(); } else g.drawImage(IMG.cosas, c[0], c[1], c[2], c[3], x - Math.round(c[2] / 2), y - c[3], c[2], c[3]); }
// colores alternativos: se cambian una vez y se guardan
var hojas = {};
function hoja(q, v) {
  if (!v || !DATOS[q].v[v - 1]) return IMG[q]; var k = q + v; if (hojas[k]) return hojas[k]; var m = DATOS[q].v[v - 1], t = {}; for (var h in m) { var a = parseInt(h, 16), b = parseInt(m[h], 16); t[a] = b; }
  var c = document.createElement('canvas'); c.width = IMG[q].width; c.height = IMG[q].height; var x = c.getContext('2d'); x.drawImage(IMG[q], 0, 0); var d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (var i = 0; i < p.length; i += 4) if (p[i + 3]) { var n = t[p[i] << 16 | p[i + 1] << 8 | p[i + 2]]; if (n !== undefined) { p[i] = n >> 16; p[i + 1] = n >> 8 & 255; p[i + 2] = n & 255; } } x.putImageData(d, 0, 0); return hojas[k] = c;
}
var blan = document.createElement('canvas'); blan.width = 260; blan.height = 210; var bx = blan.getContext('2d');
function sprite(q, v, n, x, y, d, al, bl) {
  var f = DATOS[q].f[n], h = hoja(q, v), sx = f[0], sy = f[1]; if (bl) { bx.globalCompositeOperation = 'source-over'; bx.clearRect(0, 0, 260, 210); bx.drawImage(h, sx, sy, f[2], f[3], 0, 0, f[2], f[3]); bx.globalCompositeOperation = 'source-in'; bx.fillStyle = bl; bx.fillRect(0, 0, 260, 210); h = blan; sx = sy = 0; }
  if (al) g.globalAlpha = al; if (d < 0) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(-1, 1); g.drawImage(h, sx, sy, f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore(); } else g.drawImage(h, sx, sy, f[2], f[3], Math.round(x) - f[4], Math.round(y) - f[5], f[2], f[3]); if (al) g.globalAlpha = 1;
}
function anim(q, a, t, x, y, d, v, al, bl) { var A = DATOS[q].a[a], s = 0, i; for (i = 0; i < A.length; i++) s += Math.min(A[i][1], 30); t = t % s; for (i = 0; i < A.length; i++) { t -= Math.min(A[i][1], 30); if (t < 0) break; } sprite(q, v || 0, A[Math.min(i, A.length - 1)][0], x, y, d || 1, al, bl); }
function cara(n, k, x, y, d) { g.save(); g.translate(Math.round(x), Math.round(y)); if (d < 0) { g.translate(96, 0); g.scale(-1, 1); } g.drawImage(IMG['cara_' + n], k * 96, 0, 96, 96, 0, 0, 96, 96); g.restore(); }
function icono(q, v, x, y) { var f = DATOS[q].f[DATOS[q].a.recto[0][0]]; g.drawImage(hoja(q, v), f[0] + Math.max(0, f[4] - 11), f[1], 22, 20, x, y, 22, 20); }
function caja(x, y, w, h, c, b) { R(b || '#fff', x, y, w, h); R('#140c26', x + 1, y + 1, w - 2, h - 2); R(c, x + 2, y + 2, w - 4, h - 4); }
function sombra(x, y, w, a) { g.globalAlpha = a || .34; R('#140c26', x - w, y - 1, w * 2, 4); R('#140c26', x - w + 4, y - 2, w * 2 - 8, 6); g.globalAlpha = 1; }
function nieva(n, dx) { for (var i = 0; i < n; i++) { var c = copo[i], x = ((c[0] - (dx || 0) * c[2] + Math.sin(T / 40 + c[3]) * 8 - T * .25 * c[2]) % W + W) % W, y = (c[1] + T * c[2]) % H; R(c[2] > .75 ? '#ffffff' : '#c8dcf8', x, y, c[2] > .85 ? 2 : 1, c[2] > .85 ? 2 : 1); } }
var BOM = ['#ff5068', '#ffe070', '#60d8ff', '#70f090'];
function luces(L, cam, nn) { for (var i = 0; i < L.length; i++) { var l = L[i], x = l[0] - cam; if (x < -6 || x > W + 6) continue; if (l[2] >= 8) { var k = (T >> 2) + i * 3, col = l[2] === 9 ? ['#d8ffb0', '#60e850', '#208838'] : ['#fff8c0', '#ffb030', '#e85020']; for (var j = 0; j < 3; j++) { var hh = [10, 8, 5][j] - (k + j) % 3, ww = [3, 4, 2][j]; if (j === 0) { R(col[2], x - 3, l[1] - 7 + (k % 3), 7, 7); R(col[2], x - 1, l[1] - 11 + (k % 4), 3, 5); } else if (j === 1) R(col[1], x - 2, l[1] - 5 + (k % 2), 5, 6); else R(col[0], x - 1, l[1] - 2, 3, 3); } g.globalAlpha = .1; R(col[1], x - 12, l[1] - 14, 24, 24); g.globalAlpha = 1; } else if (((T >> 4) + l[2] + i) % 4 !== 0) { R(BOM[l[2] % 4], x, l[1], 2, 2); g.globalAlpha = .2; R(BOM[l[2] % 4], x - 2, l[1] - 2, 6, 6); g.globalAlpha = 1; } } }
function fondo(n, cam) { var k = 'f' + (n + 1); g.drawImage(IMG[k + '_cielo'], Math.round(cam * .1), 0, W, H, 0, 0, W, H); g.drawImage(IMG[k + '_lejos'], Math.round(cam * .4), 0, W, H, 0, 0, W, H); g.drawImage(IMG[k + '_medio'], cam, 0, W, H, 0, 0, W, H); luces(LUCES[n + 1], cam); }
function chispa(x, y, n, cs, v, gr) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, w = (.4 + Math.random()) * v; fx.push({k: 'p', x: x, y: y, vx: Math.cos(a) * w, vy: Math.sin(a) * w - (gr ? v * .5 : 0), t: 12 + Math.random() * 14, c: cs[i % cs.length], g: gr || .06, s: i % 3 ? 2 : 1}); } }
function estrella(x, y, r, c, t, T0) { var u = 1 - t / T0, q = r * (.5 + u * .7); for (var i = 0; i < 8; i++) { var a = i * .7854 + .2, l = i % 2 ? q * .55 : q; for (var j = u * l; j < l; j++) { var w = Math.max(1, (1 - j / l) * r * .28 * (1 - u) + .5); R(j < l * .5 ? '#fff' : c, x + Math.cos(a) * j - w / 2, y + Math.sin(a) * j - w / 2, w, w); } } if (u < .45) { var rr = r * .5; for (var yy = -Math.floor(rr); yy <= rr; yy++) { var ww = Math.sqrt(rr * rr - yy * yy); R('#fff', x - ww, y + yy, ww * 2, 1); } } }
function bala(b, x, tt) {
  var r = b.r * (b.s ? 1.05 : 1), y = SUE - b.y, i, a, c = b.quien === 'pedro' ? ['#ffffff', '#a8f0ff', '#48b8ff', '#2860e0'] : ['#ffffff', '#d8f8e8', '#88d8c0', '#488898'];
  if (b.quien === 'chary') { // rueda del quad
    for (var y1 = -r; y1 <= r; y1++) for (var x1 = -r; x1 <= r; x1++) { var d1 = Math.hypot(x1, y1), an = Math.atan2(y1, x1) + b.dir * -tt * .3, u1 = d1 / r; if (d1 > r - (Math.floor(an * 2.6 + 40) % 2 ? 0 : 1.6)) continue; R(u1 > .84 ? '#14121e' : u1 > .62 ? '#3a3850' : u1 > .52 ? '#14121e' : u1 < .14 ? '#ff88c0' : Math.sin(an * 5) > .1 ? '#e01878' : '#d8e0f4', x + x1, y + y1, 1, 1); }
    for (i = 0; i < 8; i++) R(['#d8b090', '#a87850', '#ffd040'][i % 3], x - b.dir * (r + (tt * 3 + i * 9) % 26), SUE - (i * 5 + tt) % 11, 2, 2); return;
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
/* ── sucesos ── */
function di(t) { $('#aviso').textContent = t; }
var DICE = { // lo que dicen los jefes al aparecer
  polvoron: ['¿BUSCÁIS LOS REGALOS?', 'PRIMERO TENDRÉIS QUE PASAR', 'POR ENCIMA DE MI BARRIGA.'], reina: ['¡EN MI MERCADILLO SOLO', 'SUENA MI MÚSICA!', 'BAILAD, BAILAD, PARDILLOS.'], nieve: ['QUÉ FRÍO, ¿EH?', 'PUES VAIS A ACABAR', 'HECHOS UNA BOLA DE NIEVE.'], casca: ['¡ALTO AHÍ! ¡FIRMES!', 'LOS JUGUETES SON DEL GRINCH.', '¡Y YO CASCO NUECES Y CABEZAS!'], grinch: ['¡JA, JA, JA! HABÉIS LLEGADO.', 'PERO LOS REGALOS SON MÍOS,', 'MÍOS Y MÍOS. ¡AL ATAQUE!']
};
var TROZO = {caja: ['#d83848', '#ffd860', '#9c1c38'], caja2: ['#3c78d8', '#fff4e0', '#244c9c'], barril: ['#a86838', '#784428', '#5c6484'], cubo: ['#7c88a8', '#c0cce4', '#56607f'], mun: ['#ffffff', '#d4e4fc', '#3c68c8']}, NIE = ['#ffffff', '#d8e8ff', '#a8c4ec'];
function Y(z, y) { return PISO + z - (y || 0); }
function sucesos(ev) {
  ev.forEach(function (e) {
    switch (e.t) {
    case 'golpe': SON.fx(e.f ? 'golpef' : 'golpe'); fx.push({k: 'e', x: e.x, y: Y(e.z, e.y), r: e.f ? 17 : 11, c: e.j ? '#ff8860' : '#ffc040', t: e.f ? 11 : 8, T: e.f ? 11 : 8}); chispa(e.x, Y(e.z, e.y), e.f ? 8 : 4, ['#fff', '#ffe070', '#ff9c30'], 2.4); if (e.f) tiembla = Math.max(tiembla, 4); break;
    case 'aire': SON.fx(e.f ? 'airef' : 'aire'); break; case 'salto': SON.fx('salto'); break; case 'agarra': SON.fx('cubre'); break; case 'lanza': SON.fx('airef'); break;
    case 'polvo': chispa(e.x, Y(e.z), 3, NIE, .8); break; case 'suelo': SON.fx('suelo'); chispa(e.x, Y(e.z), 7, NIE, 1.4, .08); tiembla = Math.max(tiembla, 3); break;
    case 'temblor': SON.fx('golpef'); tiembla = 14; if (e.x) for (var i = 0; i < 20; i++) chispa(e.x + (i - 10) * 5, Y(e.z), 1, NIE, 2, .1); break;
    case 'rompe': SON.fx('rompe'); chispa(e.x, Y(e.z, 14), 18, TROZO[e.q] || NIE, 2.6, .16); break; case 'rompearma': SON.fx('cristal'); chispa(e.x, Y(e.z, 40), 12, ['#e02840', '#fff'], 2, .16); break;
    case 'plof': SON.fx(e.q === 'nuez' ? 'cubre' : 'plof'); chispa(e.x, Y(e.z, e.y), e.q === 'bolon' ? 18 : 8, e.q === 'nuez' ? ['#a86838', '#f0c080'] : NIE, 2, .12); break;
    case 'explota': SON.fx('explota'); fx.push({k: 'e', x: e.x, y: Y(e.z, e.y), r: 38, c: '#ff7030', t: 16, T: 16}); chispa(e.x, Y(e.z, e.y), 26, ['#fff', '#ffe070', '#ff7030', '#e02840'], 4, .1); tiembla = 12; break;
    case 'hieloroto': SON.fx('cristal'); chispa(e.x, Y(e.z, 4), 14, ['#e8f8ff', '#a8d8f8', '#68a8e0'], 2.6, .18); break; case 'tren': SON.fx('tren'); break;
    case 'puf': chispa(e.x, Y(e.z, 8), 14, ['#fff', '#ffe070', '#d8c8f0'], 2); SON.fx('atras'); break; case 'ay': SON.fx('ay'); break; case 'grito': SON.fx('sorpresa'); break;
    case 'coge': SON.fx('coge'); break; case 'come': SON.fx('come'); num.push({x: e.x, y: Y(e.z, e.alto + 8), s: '+' + e.n + ' VIDA', c: '#80f090', t: 50}); break; case 'punto': SON.fx('punto'); num.push({x: e.x, y: Y(e.z, e.alto + 8), s: '+' + e.n, c: '#ffe070', t: 50}); break;
    case 'vida': SON.fx('vida'); num.push({x: e.x, y: Y(e.z, 90), s: '¡VIDA EXTRA!', c: '#ff88c0', t: 80}); break; case 'nomagia': SON.fx('atras'); break;
    case 'especial': SON.fx(e.a === 'avanza' && e.q === 'chary' ? 'motor' : e.a === 'avanza' ? 'viento' : 'sube'); break; case 'super': SON.fx('super'); break; case 'supersale': SON.fx('chocan'); SON.fx({pedro: 'onda', chary: 'rueda', cintia: 'magia', sara: 'globo'}[e.q]); flash = 12; tiembla = 20; break;
    case 'aviso': SON.fx('aviso'); num.push({x: e.x, y: Y(e.z, e.alto + 14), s: '!', c: '#ff5068', t: 26}); break; case 'enfado': SON.fx('risa'); tiembla = 16; flash = 6; num.push({x: e.x, y: 60, s: '¡GRRR!', c: '#ff5068', t: 70}); break;
    case 'vamos': SON.fx('vamos'); break; case 'jefe': cartel = {n: 'r_jefe', t: 80, t0: 80}; SON.musica('jefe'); SON.fx('campana'); setDial(e.q); break;
    case 'kojefe': SON.fx('ko'); flash = 10; tiembla = 18; break; case 'jefefuera': SON.musica(null); break;
    case 'regalo': SON.musica('gana'); SON.fx('vida'); cartel = {n: 'r_regalo', t: 150, t0: 150, y: 40}; di('Regalo recuperado'); break;
    case 'bonus': SON.fx(e.si ? 'vida' : 'campana'); break; case 'vuelve': SON.fx('sube'); break; case 'entra': SON.fx('vida'); break; case 'fuera': SON.fx('atras'); break;
    case 'perdida': ve('fin'); break;
    }
  });
}
function setDial(q) { dial = {q: q, l: DICE[q], n: MOTOR.MALO[q].n, t: 0}; }
/* ── pantallas ── */
function ve(p) {
  pan = p; tp = 0; cur = 0; pausado = false; fund = 14; puls = []; dedos = {}; tac = 0; toque = {}; toqueT = 0; document.body.classList.toggle('enpelea', p === 'juego');
  if (p === 'titulo' || p === 'menu' || p === 'elegir') SON.musica('menu'); if (p === 'elegir') ok = [0, 0]; if (p === 'intro') SON.musica('noche'); if (p === 'fin') { SON.musica(null); SON.fx('ko'); di('Fin del juego'); } if (p === 'tarjeta') { SON.musica(null); SON.fx('campana'); di('Fase ' + (fase + 1)); } if (p === 'final') SON.musica('intriga');
}
function lista(L, x, y, dy) { L.forEach(function (o, i) { var s = i === cur, t = typeof o[0] === 'function' ? o[0]() : o[0], n = t.length * 8; if (s) { R('#e02840', x - n / 2 - 14, y + i * dy - 4, n + 28, 15); R('#98142c', x - n / 2 - 14, y + i * dy + 9, n + 28, 2); } txt(t, x, y + i * dy, s ? '#fff' : '#d8d0f0', 1); zonas.push([x - 100, y + i * dy - 6, 200, dy, function () { cur = i; SON.fx('ok'); o[1](0); }]); }); }
function mueveLista(L) { var P = puls; puls = []; P.forEach(function (p) { if (p[0] === 'ar') { cur = (cur + L.length - 1) % L.length; SON.fx('mueve'); } else if (p[0] === 'ab') { cur = (cur + 1) % L.length; SON.fx('mueve'); } else if (p[0] === 'ok') { SON.fx('ok'); if (L[cur]) L[cur][1](0); } else if ((p[0] === 'iz' || p[0] === 'de') && L[cur] && L[cur][2]) { SON.fx('mueve'); L[cur][1](p[0] === 'iz' ? -1 : 1); } }); }
var aj = [[function () { return 'DIFICULTAD: ' + NIV[S.niv]; }, function (d) { S.niv = (S.niv + (d || 1) + 3) % 3; guarda(); }, 1], [function () { return 'MÚSICA: ' + (S.mus ? 'SÍ' : 'NO'); }, function () { S.mus = 1 - S.mus; SON.vol(S.mus, S.fx); guarda(); }, 1], [function () { return 'EFECTOS: ' + (S.fx ? 'SÍ' : 'NO'); }, function () { S.fx = 1 - S.fx; SON.vol(S.mus, S.fx); guarda(); }, 1]];
var ini = 0;
function men() { var m = [['1 JUGADOR', function () { nj = 1; ve('elegir'); }], ['2 JUGADORES', function () { nj = 2; ve('elegir'); }]]; if (S.fase > 0) m.push([function () { return 'EMPEZAR EN: FASE ' + (ini + 1); }, function (d) { ini = (ini + (d || 1) + S.fase + 1) % (S.fase + 1); }, 1]); return m.concat([['CONTROLES', function () { volver = 'menu'; ve('ayuda'); }], ['VER LA HISTORIA', function () { ve('intro'); }]], aj); }
var PAU = [['SEGUIR', function () { pausado = false; cur = 0; }], ['CONTROLES', function () { volver = 'juego'; pan = 'ayuda'; pag = 0; document.body.classList.remove('enpelea'); }], aj[1], aj[2], ['SALIR AL MENÚ', function () { ve('menu'); }]];
function fondoMenu() { fondo(0, Math.floor(600 + 400 * Math.sin(T / 900))); g.globalAlpha = .66; R('#140c2e', 0, 0, W, H); g.globalAlpha = 1; nieva(50); }
function arranca() { hojas = {}; fase = ini; C = new MOTOR.Partida({quien: nj === 2 ? [QUI[eli[0]], QUI[eli[1]]] : [QUI[eli[0]]], niv: S.niv, fase: fase}); ve('tarjeta'); }
function entraFase() { hojas = {}; fx = []; num = []; rastro = {}; cartel = {n: 'r_apor', t: 90, t0: 90}; dial = null; if (C.fase !== fase || C.modo !== 'juego') C.monta(fase); pan = 'juego'; ve('juego'); SON.musica(MOTOR.FASES[fase].mus); C.ms.concat(); }
function tras() { // qué viene después de una fase
  if (C.bonus) { C.bonus = false; } else if (C.F.bonus) { C.montaBonus(); fx = []; num = []; cartel = {n: 'r_trineo', t: 110, t0: 110}; ve('juego'); SON.musica('jefe'); return; }
  if (fase >= 4) { S.fase = 4; mejor(); ve('final'); return; } fase++; S.fase = Math.max(S.fase, fase); mejor(); ve('tarjeta');
}
function mejor() { var m = Math.max.apply(null, C.js.map(function (p) { return p ? p.pts : 0; })); if (m > S.rec) S.rec = m; guarda(); }
function rotulo(L, y, c) { R('#0c0820', 0, y - 6, W, L.length * 13 + 9); var n = Math.floor(tp0 * .7); L.forEach(function (s, i) { var t = s.slice(0, Math.max(0, n)); n -= s.length; txt(t, W / 2 - s.length * 4, y + i * 13, c || '#fff', 0); }); }
var tp0 = 0;
/* ── la historia ── */
function salon(luz, reg) { g.drawImage(IMG.salon, 0, 0); if (!luz) { g.globalAlpha = .8; [[152, 26, 32, 30], [187, 26, 32, 30], [152, 59, 32, 26], [187, 59, 32, 26]].forEach(function (q) { R('#a8d8fc', q[0], q[1], q[2], q[3]); }); g.globalAlpha = 1; } luces(LUCES[0], 0); if (reg) REG.forEach(function (r, i) { if (reg > i) cosa(r[0], r[1], r[2]); }); if (luz) { g.globalAlpha = luz; R('#0c1040', 0, 0, W, H); g.globalAlpha = 1; luces(LUCES[0].filter(function (l) { return l[2] < 8 || l[0] < 130; }), 0); } }
var REG = [['rg_pedro', 262, 172], ['rg_chary', 362, 176], ['rg_cintia', 284, 188], ['rg_sara', 344, 196], ['rg_p1', 312, 200], ['rg_p2', 240, 190]];
function gente(a, y, xs, d, t) { ['pedro', 'chary', 'cintia', 'sara'].forEach(function (q, i) { var x = xs[i]; if (x < -60 || x > W + 60) return; sombra(x, y[i], 14); anim(q, a, (t === undefined ? T : t) + i * 9, x, y[i], d[i] || 1); }); }
var ESCENA = [
  [330, function (t) { var x = t < 150 ? 76 + t * 1.15 : 248; salon(.34, t < 190 ? 0 : Math.min(6, 1 + Math.floor((t - 190) / 16))); if (t < 300) { sombra(t < 285 ? x : x, 188, 18); if (t < 150) anim('noel', 'sigilo', t, x, 188, 1); else if (t < 180) anim('noel', 'saco', t, x, 188, 1); else anim('noel', 'deja', t, x, 188, 1); } else { sombra(248, 188, 18); anim('noel', 'recto', t, 248, 188, 1); } if (t > 180 && t < 290 && t % 16 === 0) SON.fx('magia'); }, ['ES NOCHEBUENA. PAPÁ NOEL DEJA', 'LOS REGALOS BAJO EL ÁRBOL...']],
  [250, function (t) { g.drawImage(IMG.dormitorio, 0, 0); [[70, 92], [72, 150], [304, 92], [306, 150]].forEach(function (p, i) { for (var k = 0; k < 3; k++) { var u = ((t + i * 23 + k * 30) % 90) / 90; g.globalAlpha = 1 - u; txt('Z', p[0] + u * 14 + Math.sin(u * 7) * 3, p[1] - u * 24, '#fff'); g.globalAlpha = 1; } }); }, ['...MIENTRAS PEDRO, CHARY, CINTIA', 'Y SARA DUERMEN A PIERNA SUELTA.']],
  [400, function (t) { var va = t < 130, x = va ? -40 + t * 2 : t < 230 ? 220 : 220 - (t - 230) * 2.1, n = t < 140 ? 6 : Math.max(0, 6 - Math.floor((t - 140) / 13)); salon(.5, n); sombra(x, 192, 16); if (va) anim('grinch', 'anda', t, x, 192, 1); else if (t < 230) anim('grinch', t % 26 < 13 ? 'alza' : 'deja' in DATOS.grinch.a ? 'deja' : 'tira', t, x, 192, 1); else anim('grinch', 'sigilo', t, x, 192, -1); if (t >= 140 && t < 215 && t % 13 === 0) SON.fx('coge'); if (t === 236 || t === 300) SON.fx('risa'); if (t < 130 && t % 22 === 0) SON.fx('pasos'); }, ['PERO DE MADRUGADA', 'ALGUIEN MÁS ENTRA EN CASA...'], 'intriga'],
  [250, function (t) { salon(0, 0); var v = Math.min(1, t / 60), xs = [[-90, 80], [-50, 128], [-20, 176], [-120, 222]].map(function (p) { return p[0] + (p[1] - p[0]) * v; }), ys = [180, 178, 194, 200]; cosa('nota', 296, 190); if (t < 60) gente('corre', ys, xs, [1, 1, 1, 1], t * 1.2); else { gente(t < 80 ? 'recto' : 'sorpresa', ys, xs, [1, 1, 1, 1], t < 80 ? t : Math.min(t - 80, 17)); if (t > 90) xs.forEach(function (x, i) { txt('!', x + 4, ys[i] - [96, 92, 82, 70][i] - (t % 20 < 10 ? 1 : 0), '#ff5068', 1); }); } if (t === 84) SON.fx('sorpresa'); }, ['¡25 DE DICIEMBRE! ¡A ABRIR REGALOS!', 'UN MOMENTO... ¿DÓNDE ESTÁN?'], 'menu'],
  [420, function (t) { R('#241440', 0, 0, W, H); nieva(30); var y = Math.max(12, 120 - t * 6); R('#0c0820', 40, y + 4, 224, 158); R('#f8f0d8', 36, y, 224, 158); R('#e0d0a8', 36, y + 152, 224, 6); for (var i = 0; i < 9; i++) R('#e4d8bc', 46, y + 22 + i * 14, 204, 1); var L = ['QUERIDOS PARDILLOS:', '', 'ME HE LLEVADO TODOS', 'VUESTROS REGALOS.', '¡FELIZ NADA!', 'JA, JA, JA, JA.', '', 'FIRMADO: EL GRINCH', 'P.D.: Y EL TURRÓN.'], n = Math.floor((t - 24) * .55); L.forEach(function (s, k) { var u = s.slice(0, Math.max(0, n)); n -= s.length; txt(u, 48, y + 12 + k * 14, k === 7 ? '#308020' : k === 5 ? '#c02040' : '#403058', 0, 0); }); if (t > 30 && t < 250 && t % 6 === 0) SON.fx('bocadillo'); cara('grinch', t % 24 < 12 ? 1 : 2, 280, 96, -1); if (t > 170 && t % 90 === 0) SON.fx('risa'); }, null, 'intriga'],
  [260, function (t) { salon(0, 0); var xs = [70, 130, 190, 246], ys = [184, 182, 196, 202]; gente(t < 120 ? 'quieto' : 'gana', ys, xs, [1, 1, 1, 1], t); if (t > 110) im('r_apor', 192, 62, Math.max(1, 2.4 - (t - 110) * .14)); if (t === 116) SON.fx('chocan'); }, ['¡ESTO NO SE VA A QUEDAR ASÍ!'], 'calle']
];
function finalSalon(t) { salon(0, 6); cosa('rg_estrella', 224, 200); var xs = [58, 104, 150, 192], ys = [184, 182, 196, 202]; gente('gana', ys, xs, [1, 1, 1, 1], T); sombra(250, 194, 15); anim('grinch', 'gana', T, 250, 194, -1); for (var i = 0; i < 40; i++) R(BOM[i % 4], (i * 53 + Math.sin(T / 20 + i) * 6) % W, (T * (.6 + i % 5 * .16) + i * 37) % H, 2, 3); }
var FINAL = [
  [300, function (t) { fondo(4, 1560); var xs = [70, 112, 152, 190], ys = [172, 180, 192, 200]; gente('quieto', ys, xs, [1, 1, 1, 1]); sombra(270, 192, 16); anim('grinch', 'triste', t, 270, 192, -1); }, ['¡VALE, VALE, ME RINDO!', 'ES QUE... A MÍ NADIE ME HA', 'REGALADO NUNCA NADA.'], 'noche'],
  [330, function (t) { fondo(4, 1560); var xs = [70, 112, 152, 190 + Math.min(44, t * .8)], ys = [172, 180, 192, 200]; gente('recto', ys, xs.slice(0, 3).concat([-99]), [1, 1, 1, 1]); sombra(270, 192, 16); sombra(xs[3], 200, 12); if (t < 56) { anim('sara', 'anda', t, xs[3], 200); } else if (t < 130) { anim('sara', 'alza', t, xs[3], 200); } else anim('sara', 'feliz', t, xs[3], 200); if (t >= 40 && t < 130) cosa('rg_grinch', xs[3] + 6, 200 - 66 - Math.max(0, 6 - Math.abs(t - 60) * .3)); anim('grinch', t < 130 ? 'recto' : 'alza', t, 270, 192, -1); if (t >= 130) { cosa('rg_grinch', 243, 144); if (t === 131) SON.fx('magia'); } }, ['SARA SE LO PIENSA UN MOMENTO', 'Y LE DA UNO DE LOS SUYOS.', '¿PARA... PARA MÍ?'], 'noche'],
  [400, function (t) { finalSalon(t); }, ['Y AQUEL AÑO FUERON', 'UNO MÁS A LA MESA.'], 'gana']
];
var esn = 0, est = 0;
function escenas(L, fin, saltar) {
  var e = L[esn]; if (est === 0 && e[3]) SON.musica(e[3]); est++; tp0 = est; g.save(); g.translate(0, e[2] ? -13 * e[2].length - 14 : 0); e[1](est); g.restore(); if (e[2]) { R('#0c0820', 0, H - 13 * e[2].length - 14, W, 60); rotulo(e[2], H - 13 * e[2].length - 6); } if (est < 12) { g.globalAlpha = 1 - est / 12; R('#140c26', 0, 0, W, H); g.globalAlpha = 1; }
  var va = puls.some(function (p) { return p[0] === 'ok'; }), no = puls.some(function (p) { return p[0] === 'no' || p[0] === 'pausa'; }); puls = []; zonas.push([0, 0, W, H, function () { va = false; est = 9999; }]);
  if (saltar && est % 60 < 40) txt(document.body.classList.contains('tactil') ? 'TOCA PARA PASAR' : 'ESC: SALTAR', W - 6, 4, '#c8bce8', 2); if (no && saltar) { esn = 0; est = 0; return fin(); } if (va && est > 14 || est > e[0]) { est = 0; if (++esn >= L.length) { esn = 0; fin(); } }
}
var P = {
  carga: function () { R('#140c26', 0, 0, W, H); var n = LISTA.filter(function (k) { return IMG[k]; }).length; R('#4c3c74', 92, 104, 200, 8); R('#e02840', 94, 106, 196 * n / LISTA.length, 4); },
  entrada: function () { R('#0c0820', 0, 0, W, H); nieva(50); if (T % 50 < 34) txt(document.body.classList.contains('tactil') ? 'TOCA LA PANTALLA' : 'PULSA UNA TECLA O UN BOTÓN', 192, 104, '#ffe070', 1); var f = function () { SON.abre(); esn = est = 0; ve('intro'); }; zonas.push([0, 0, W, H, f]); if (puls.length || Object.keys(tec).length) f(); puls = []; },
  intro: function () { escenas(ESCENA, function () { ve('titulo'); }, true); },
  titulo: function () { fondo(0, 0); g.globalAlpha = .45; R('#140c2e', 0, 0, W, H); g.globalAlpha = 1; nieva(60); var e = tp < 14 ? 1 + (14 - tp) * .4 : 1, dy = tp >= 14 && tp < 26 ? Math.round(Math.sin(tp * 2.2) * (26 - tp) * .3) : 0; if (tp === 14) SON.fx('ko'); im('logo', 192, 82 + dy, e); if (tp > 30) { var k = (T * 1.6) % 760 - 80; sombra(k + 130, 192, 14); anim('grinch', 'sigilo', T, k + 130, 192, 1); QUI.forEach(function (q, i) { var x = k - i * 34; if (x > -50 && x < W + 50) { sombra(x, 192, 12); anim(q, 'corre', T + i * 5, x, 192, 1); } }); if (T % 50 < 34) txt(document.body.classList.contains('tactil') ? 'TOCA PARA EMPEZAR' : 'PULSA INTRO', 192, 200, '#ffe070', 1); }
    var f = function () { SON.fx('ok'); ve('menu'); }; zonas.push([0, 0, W, H, f]); if (tp > 8 && puls.some(function (p) { return p[0] === 'ok' || p[0] === 'pausa'; })) f(); puls = []; if (tp > 1500) { esn = est = 0; ve('intro'); } },
  menu: function () { fondoMenu(); g.drawImage(IMG.logo, 192 - 65, 3, 130, 60); var k = Math.floor(T / 240) % 4; cara(QUI[k], 0, -10, 120, 1); cara(['grinch', 'reina', 'nieve', 'casca'][k], 1, 298, 120, -1); var M = men(); if (cur >= M.length) cur = 0; lista(M, 192, 74, 15); if (S.rec) txt('RÉCORD ' + S.rec, 192, 203, '#ffe070', 1); if (puls.some(function (p) { return p[0] === 'no'; })) return ve('titulo'); mueveLista(M); },
  ayuda: function () { fondoMenu(); txt('CONTROLES', 192, 8, '#ffe070', 1); var t = document.body.classList.contains('tactil');
    var L = pag === 0 ? [['', 'JUG. 1', 'JUG. 2', 'MANDO'], ['MOVER', 'W A S D', 'FLECHAS', 'CRUCETA'], ['GOLPE', 'F', 'J / NUM 1', 'X'], ['SALTO', 'G', 'K / NUM 2', 'A'], ['ESPECIAL', 'H', 'L / NUM 3', 'B'], ['SÚPER', 'T', 'I / NUM 5', 'Y'], ['CORRER', '2 VECES', '2 VECES', 'LB'], ['PAUSA', 'P', 'P', 'START']] : null;
    if (L) { L.forEach(function (r, i) { r.forEach(function (s, k) { txt(s, [16, 104, 196, 296][k], 30 + i * 15, i === 0 ? '#ff88a0' : k ? '#fff' : '#80e8a0'); }); }); txt('CON UN SOLO JUGADOR VALE CUALQUIER', 192, 156, '#c8bce8', 1); txt('TECLA, Y TAMBIÉN Z X C V.', 192, 168, '#c8bce8', 1); }
    else ['GOLPE VARIAS VECES: COMBO', 'CORRE + GOLPE: PATADA VOLADORA', 'SALTO + GOLPE: ATAQUE AÉREO', 'ACÉRCATE A UN ELFO: LO AGARRAS', '  LUEGO GOLPE: RODILLAZO', '  Y DIRECCIÓN + GOLPE: LO LANZAS', 'ESPECIAL: GOLPE EN GIRO', 'DIRECCIÓN + ESPECIAL: EMBESTIDA', 'SÚPER: CON LA BARRA VERDE LLENA', 'GOLPE SOBRE UN BASTÓN O NIEVE:', '  LO COGES COMO ARMA'].forEach(function (s, i) { txt(s, 60, 26 + i * 14, s[0] === ' ' ? '#80e8a0' : '#fff'); });
    txt((pag + 1) + '/2', 372, 8, '#c8bce8', 2); if (T % 60 < 42) txt(t ? 'TOCA PARA SEGUIR' : 'PULSA PARA SEGUIR', 192, 194, '#ffe070', 1); var f = function () { SON.fx('ok'); if (++pag > 1) { pag = 0; if (volver === 'juego') { pan = 'juego'; document.body.classList.add('enpelea'); cur = 0; } else ve('menu'); } }; zonas.push([0, 0, W, H, f]); if (puls.some(function (p) { return p[0] === 'ok' || p[0] === 'no' || p[0] === 'pausa'; })) f(); puls = []; },
  elegir: function () {
    fondoMenu(); im('r_elige', 192, 18); var F = MOTOR.FICHA;
    QUI.forEach(function (q, i) { var x = 8 + i * 93, a = eli[0] === i, b = nj === 2 && eli[1] === i; caja(x, 34, 89, 152, '#241844', a && b ? (T % 16 < 8 ? '#60d8ff' : '#ff88a0') : a ? '#60d8ff' : b ? '#ff88a0' : '#6c5c98'); g.save(); g.beginPath(); g.rect(x + 2, 36, 85, 78); g.clip(); R(a || b ? '#3c2c74' : '#2c2054', x + 2, 36, 85, 78); cara(q, (a && ok[0]) || (b && ok[1]) ? 1 : 0, x - 4, 20, 1); g.restore(); im('r_' + q, x + 44, 122);
      [['FUERZA', (F[q].at - .7) / .5], ['RAPIDEZ', (F[q].paso - 1.1) / .85], ['VIDA', (F[q].vida - 75) / 45]].forEach(function (s, k) { txt(s[0], x + 6, 136 + k * 16, '#c8bce8', 0, 0); R('#140c26', x + 6, 145 + k * 16, 77, 4); R(['#ff6878', '#60d8ff', '#70f090'][k], x + 6, 145 + k * 16, 77 * Math.min(1, s[1]), 4); });
      if (a) txt(ok[0] ? '¡LISTO!' : nj === 2 ? 'J1' : '↓', x + 5, 39, '#60d8ff'); if (b) txt(ok[1] ? '¡LISTO!' : 'J2', x + 5, a ? 50 : 39, '#ff88a0');
      zonas.push([x, 34, 89, 152, function () { var j = nj === 2 && ok[0] ? 1 : 0; if (eli[j] === i) { ok[j] = 1; SON.fx('ok'); } else { eli[j] = i; SON.fx('mueve'); } }]); });
    txt(nj === 2 ? 'J1: WASD Y F      J2: FLECHAS E INTRO' : 'ELIGE Y PULSA GOLPE', 192, 198, '#ffe070', 1);
    if (puls.some(function (p) { return p[0] === 'no'; })) { if (ok[0] || ok[1]) { ok = [0, 0]; puls = []; } else return ve('menu'); }
    puls.forEach(function (p) { var j = nj === 1 ? 0 : p[1], u = eli[j]; if (ok[j]) return; if (p[0] === 'iz' || p[0] === 'de') { eli[j] = (u + (p[0] === 'iz' ? 3 : 1)) % 4; SON.fx('mueve'); } if (p[0] === 'ok' && tp > 8) { ok[j] = 1; SON.fx('ok'); okT = T; } }); puls = []; if (ok[0] && (nj === 1 || ok[1]) && T - okT > 40) arranca();
  },
  tarjeta: function () { R('#0c0820', 0, 0, W, H); nieva(50); var u = Math.min(1, tp / 14); im('r_fase' + (fase + 1), 192, 34, Math.max(1, 2 - u)); txt(MOTOR.FASES[fase].n, 192, 60, '#ffe070', 1); R('#e8f0ff', 0, 190, W, 2); R('#a8c0e8', 0, 192, W, 36); cosa(MOTOR.FASES[fase].reg, 192, 124); var x = tp * 2.2 - 30; sombra(x + 150, 204, 14); anim('grinch', 'sigilo', T, x + 150, 204, 1); C.vivos().forEach(function (p, i) { sombra(x - i * 40, 204, 12); anim(p.quien, 'corre', T + i * 7, x - i * 40, 204, 1, tono(p)); }); txt('REGALO DE ' + MOTOR.FASES[fase].de, 192, 75, '#fff', 1); if (tp > 200 || (tp > 25 && puls.some(function (p) { return p[0] === 'ok'; }))) entraFase(); puls = []; zonas.push([0, 0, W, H, function () { if (tp > 25) entraFase(); }]); },
  juego: juego,
  fin: function () { R('#0c0820', 0, 0, W, H); nieva(40); im('r_fin', 192, 30); sombra(192, 162, 16); anim('grinch', 'rie', T, 192, 162, T % 120 < 60 ? 1 : -1); if (tp % 100 === 10) SON.fx('risa'); var L = [['VOLVER A INTENTARLO', function () { var q = C.js.map(function (p) { return p && p.quien; }); C = new MOTOR.Partida({quien: q, niv: S.niv, fase: fase}); ve('tarjeta'); }], ['MENÚ', function () { ini = Math.min(ini, S.fase); ve('menu'); }]]; lista(L, 192, 178, 16); mueveLista(L); },
  final: function () { escenas(FINAL, function () { ve('creditos'); SON.musica('gana'); }, false); },
  creditos: function () { finalSalon(tp); g.globalAlpha = .5; R('#140c2e', 0, 0, W, 112); g.globalAlpha = 1; im('r_feliz', 192, 26); var L = C ? C.js.filter(Boolean).map(function (p) { return NOM[p.quien] + ': ' + p.pts + ' PUNTOS'; }) : []; L = L.concat(['UN JUEGO DE FISICOMOLON', '¡GRACIAS POR JUGAR!']); L.forEach(function (s, i) { txt(s, 192, 50 + i * 14, i < L.length - 2 ? '#ffe070' : '#fff', 1); }); if (tp > 60) { var f = function () { ve('titulo'); }; zonas.push([0, 0, W, H, f]); if (puls.some(function (p) { return p[0] === 'ok'; })) f(); } puls = []; }
};
var okT = 0;
/* ── el juego ── */
function tono(p) { return C.js[0] && C.js[1] && C.js[0].quien === C.js[1].quien && p.i === 1 ? 1 : 0; }
function barraJ(i) {
  var p = C.js[i], x = i ? 206 : 6; if (!p) { if (C.modo === 'juego' && (C.T < 700 || dosPads) && T % 80 < 50 && !document.body.classList.contains('tactil')) { txt('JUGADOR 2:', 292, 8, '#ff88a0', 1); txt('PULSA 2 O START', 292, 20, '#ff88a0', 1); } return; }
  caja(x, 5, 26, 24, i ? '#6c2848' : '#28507c'); icono(p.quien, tono(p), x + 2, 7);
  if (p.est === 'fuera') { if (C.cre > 0 && p.fueraT < 600) { txt('¿SEGUIR? ' + Math.ceil((600 - p.fueraT) / 60), x + 30, 8, T % 30 < 20 ? '#fff' : '#ff5068'); txt('PULSA GOLPE (' + (C.cre > 20 ? '-' : C.cre) + ')', x + 30, 19, '#ffe070'); } else txt('FIN DEL JUEGO', x + 30, 12, '#ff5068'); return; }
  txt(NOM[p.quien], x + 30, 6, '#fff'); txt(p.pts, x + 172, 6, '#ffe070', 2); var v = Math.max(0, p.vida / p.max); p.vv = p.vv === undefined ? v : p.vv > v ? Math.max(v, p.vv - .01) : v; R('#fff', x + 29, 15, 104, 8); R('#140c26', x + 30, 16, 102, 6); R('#fff', x + 31, 17, 100 * p.vv, 4); R(v < .28 ? (T % 16 < 8 ? '#ff5068' : '#a01838') : '#ffc828', x + 31, 17, 100 * v, 4); R(v < .28 ? '#ff98a0' : '#fff0a0', x + 31, 17, 100 * v, 1); txt('X' + p.vidas, x + 138, 16, '#fff');
  var m = p.magia / 100; R('#140c26', x + 29, 24, 104, 5); R(m >= 1 ? (T % 10 < 5 ? '#d8ffb0' : '#60e850') : '#2c8c50', x + 30, 25, 102 * m, 3); [25, 50, 75].forEach(function (k) { R('#140c26', x + 30 + 1.02 * k, 25, 1, 3); }); if (m >= 1) txt('SÚPER', x + 138, 25, T % 20 < 12 ? '#80f070' : '#fff');
  if (p.arma) { if (p.arma.t === 'nieve') { cosa('nieve', x + 8, 43); txt(p.arma.n, x + 16, 34, '#fff'); } else cosa('baston', x + 24, 60); }
  if (p.ultT > 0 && p.ult && !(p.ult.m && p.ult.m.jefe) && p.ult.fig) { var e = p.ult; txt(e.n, x + 30, 32, '#ff98a0'); R('#140c26', x + 29, 41, 64, 5); R('#e02840', x + 30, 42, 62 * Math.max(0, e.vida / e.max), 3); }
  if (p.combo > 2) txt(p.combo + ' GOLPES', x + 52, 52, T % 8 < 5 ? '#ffe070' : '#fff');
}
function pintaF(f, cam) {
  var x = f.x - cam, y = Y(f.z, f.y), v = f.j ? tono(f) : f.v; if (f.espera > 0 && f.est !== 'salta') return;
  if (f.fig === null) { var e = f.vida > f.max * .66 ? 0 : f.vida > f.max * .33 ? 1 : 2; if (f.est === 'fin') { e = 2; if (T % 4 < 2) return; } cosa('trineo' + e, x + (f.flash > 0 ? (T % 4 < 2 ? 2 : -2) : 0), y + 4); return; }
  if (f.est === 'fuera' || (f.est === 'fin' && T % 6 < 3)) return; if (f.est === 'suelo' && f.vida <= 0 && f.sueT < 34 && T % 6 < 3 && !f.j) return;
  var n = DATOS[f.fig].a[f.an][f.k][0], esp = f.j && f.est === 'ataca' && f.gol && f.gol.esp, r = rastro[f.i], fu = f.m && f.m.jefe && f.fas > 1;
  if (f.j) { r = rastro[f.i] = rastro[f.i] || []; if (!pausado) { r.push([n, f.x, y, f.dir, esp]); if (r.length > 8) r.shift(); } if (esp) [1, 4].forEach(function (k) { var o = r[k]; if (o && o[4]) sprite(f.fig, v, o[0], o[1] - cam, o[2], o[3], .3); }); }
  var tb = (f.est === 'dolor' || f.est === 'preso') && C.para > 0 ? (T % 4 < 2 ? 1 : -1) * 2 : 0; if (f.j && f.inv > 0 && f.est !== 'ataca' && T % 6 < 2) return; if (f.arma && !f.j && 0) tb = 0;
  if (fu && T % 5 === 0 && f.vida > 0 && !pausado) fx.push({k: 'p', x: f.x + Math.random() * 30 - 15, y: y - Math.random() * f.alto, vx: 0, vy: -1, t: 16, c: ['#ff7030', '#ffe070'][T % 2], g: 0, s: 2}); sprite(f.fig, v, n, x + tb, y, f.dir, 0, f.flash > 2 ? '#fff' : 0);
  if (f.vida <= 0 && f.est === 'suelo' || (f.j && f.est === 'suelo')) for (var i = 0; i < 3; i++) { var a = T * .12 + i * 2.1, sx = x + f.dir * -20 + Math.cos(a) * 13, sy = y - (f.fig === 'sara' || f.fig === 'cintia' ? 50 : 24) + Math.sin(a) * 4; if (f.fig === 'sara' || f.fig === 'cintia') sx = x + Math.cos(a) * 13; R('#ffe070', sx - 2, sy, 5, 1); R('#ffe070', sx, sy - 2, 1, 5); }
}
function tren(o, cam) { var x = o.x - cam, y = Y(o.z), d = o.vx > 0 ? 1 : -1; if (o.esp > 0) { if (T % 16 < 9) { for (var i = 0; i < W; i += 16) R('#ff5068', i, y, 9, 2); txt('!', d > 0 ? 10 : W - 10, y - 14, '#ff5068', 1); } return; } sombra(x, y, 34); [[0, '#e02840', '#98142c'], [-26, '#2c9c50', '#186834'], [-50, '#3c78d8', '#244c9c']].forEach(function (c, k) { var cx = x + c[0] * d + d * 20; R('#140c26', cx - 12, y - 20, 24, 18); R(c[1], cx - 11, y - 19, 22, 13); R(c[2], cx - 11, y - 9, 22, 4); if (!k) { R('#140c26', cx + d * 5 - 3, y - 28, 7, 9); R('#ffd040', cx + d * 5 - 2, y - 27, 5, 7); R('#ffd040', cx + d * 10 - 1, y - 15, 3, 4); } else { R('#ffe8a0', cx - 7, y - 24, 6, 5); R('#ff88c0', cx + 1, y - 25, 6, 6); } [-7, 5].forEach(function (w) { R('#140c26', cx + w - 3, y - 6, 7, 7); R('#ffd040', cx + w - 1, y - 4 + (T % 4 < 2 ? 0 : 1), 3, 2); }); }); if (T % 5 === 0 && !pausado) fx.push({k: 'p', x: o.x + d * 24, y: y - 30, vx: -d * .6, vy: -.8, t: 26, c: '#d8d8e8', g: -.01, s: 3}); }
function dibuja() {
  var cam = Math.round(C.cam), dx = 0, dy = 0; if (tiembla > 0) { dx = Math.round((Math.random() - .5) * tiembla * .6); dy = Math.round((Math.random() - .5) * tiembla * .5); }
  g.save(); g.translate(dx, dy); fondo(C.fase, cam); if (C.oscuro) { g.globalAlpha = .7; R('#0c0824', -12, -12, W + 24, H + 24); g.globalAlpha = 1; }
  var L = []; C.js.forEach(function (p) { if (p) L.push([p.z + (p.est === 'sujeta' ? .2 : 0), 0, p]); }); C.ms.forEach(function (m) { L.push([m.z, 0, m]); }); C.obj.forEach(function (o) { L.push([o.z - 1, 1, o]); }); C.cosas.forEach(function (o) { L.push([o.z - 2, 2, o]); }); C.pro.forEach(function (o) { L.push([o.z + .5, 3, o]); }); L.sort(function (a, b) { return a[0] - b[0]; });
  L.forEach(function (l) { var o = l[2], x = o.x - cam; if (x < -120 || x > W + 120) return; if (l[1] === 0 && o.est !== 'fuera' && o.est !== 'fin' && !(o.espera > 0 && o.est !== 'salta')) sombra(x, Y(o.z), o.fig === null ? 62 : Math.max(7, o.ala + 5 - o.y * .06)); else if (l[1] === 1) sombra(x, Y(o.z), 12); else if (l[1] === 2) sombra(x, Y(o.z), o.reg ? 14 : 7, .26); else if (l[1] === 3 && o.t !== 'tren') sombra(x, Y(o.z), o.t === 'hielo' ? 12 - (o.esp || 0) * .15 : o.r * .8, o.t === 'hielo' && T % 8 < 4 ? .6 : .3); });
  L.forEach(function (l) { var o = l[2], x = o.x - cam; if (x < -150 || x > W + 150) return; if (l[1] === 0) return pintaF(o, cam); if (l[1] === 1) return cosa(o.q, x, Y(o.z) + 2);
    if (l[1] === 2) { if (o.reg) { g.globalAlpha = .3; for (var k = 0; k < 8; k++) { var a = k * .785 + T * .02; for (var j = 8; j < 34; j += 3) R('#ffe070', x + Math.cos(a) * j, Y(o.z, o.y + 18) + Math.sin(a) * j, 3, 3); } g.globalAlpha = 1; } cosa(o.q, x, Y(o.z, o.y + (o.reg ? 0 : Math.round(Math.sin((T + o.x) / 12)) + (o.q === 'baston' || o.q === 'monton' ? 0 : 2))) + 2); if ((o.q === 'baston' || o.q === 'monton') && o.y <= 0 && C.pie().some(function (p) { return !p.arma && Math.abs(p.x - o.x) < 24 && Math.abs(p.z - o.z) < 13; })) txt('↓', x, Y(o.z) - 30 + (T % 20 < 10 ? 1 : 0), '#ffe070', 1); return; }
    if (o.t === 'magia') { SUE = Y(o.z); return bala({r: o.r, s: 1, y: o.y + 20, quien: o.q, dir: o.vx > 0 ? 1 : -1}, x, T); } if (o.t === 'tren') return tren(o, cam);
    if (o.t === 'hielo') { if (o.esp > 0) return; var y = Y(o.z, o.y); for (var i2 = 0; i2 < 26; i2++) { var w2 = Math.max(1, 5 * (i2 / 26)); R('#68a8e0', x - w2 - 1, y - i2, w2 * 2 + 2, 1); R('#d8f4ff', x - w2 + 1, y - i2, w2, 1); } return; }
    cosa(o.t === 'bolon' ? 'bolon' : o.t, x, Y(o.z, o.y) + (o.t === 'bolon' ? 14 : 5)); if (o.t === 'bomba' && T % 4 < 2) R('#fff8a0', x + 3, Y(o.z, o.y) - 14, 2, 2); if (o.bomba !== undefined && o.bomba < 24 && T % 6 < 3) { g.globalAlpha = .5; R('#ff5068', x - 7, Y(o.z, o.y) - 9, 14, 14); g.globalAlpha = 1; } });
  if (C.modo === 'ganada' && C.alza) { var p = C.alza, al = DATOS[p.quien].f[DATOS[p.quien].a.alza[0][0]]; cosa(C.F.reg, p.x - cam + p.dir * 4, Y(p.z) - al[3] + 8 - Math.abs(Math.sin(T / 14)) * 3); if (T % 6 === 0) chispa(p.x + Math.random() * 40 - 20, Y(p.z) - al[3] - Math.random() * 30, 2, BOM, 1); }
  fx.forEach(function (q) { if (q.k === 'p') R(q.c, q.x - cam, q.y, q.s, q.s); else estrella(q.x - cam, q.y, q.r, q.c, q.t, q.T); }); num.forEach(function (n) { txt(n.s, n.x - cam, n.y, n.c, 1); });
  if (C.fase < 3 && !C.oscuro) nieva(ligero ? 24 : C.fase === 2 ? 30 : 44, cam); g.restore();
  if (C.oscuro) C.js.forEach(function (p) { if (p && p.est === 'ataca' && p.gol && p.gol.super) for (var k = 0; k < 18; k++) { var a = k * .349 + T * .02, l = 28 + (T * 5 + k * 37) % 70; for (var j = 0; j < 8; j++) R(k % 2 ? '#ffe070' : '#80f070', p.x - cam + Math.cos(a) * (l + j * 2), Y(p.z, 44) + Math.sin(a) * (l + j * 2), 2, 2); } });
  if (flash > 0) { g.globalAlpha = Math.min(1, flash / 13); R('#fff', 0, 0, W, H); g.globalAlpha = 1; }
  barraJ(0); barraJ(1); if (document.body.classList.contains('tactil')) txt('II', 192, 8, '#fff', 1);
  if (C.jefe && C.jefe.est !== 'fin' && (C.modo === 'juego')) { var b = C.jefe, u = Math.max(0, b.vida / b.max); b.vv = b.vv === undefined ? 0 : b.vv < u && C.ft < 0 ? u : b.vv > u ? Math.max(u, b.vv - .006) : Math.min(u, b.vv + .02); R('#fff', 91, 204, 202, 8); R('#140c26', 92, 205, 200, 6); R('#ffe0a0', 93, 206, 198 * b.vv, 4); R(b.fas > 1 ? '#ff5830' : '#b048e0', 93, 206, 198 * Math.min(u, b.vv), 4); txt(b.n, 192, 194, '#fff', 1); }
  if (C.bonus && C.modo === 'juego') { var s = Math.ceil(C.reloj / 60); txt('TIEMPO ' + s, 192, 34, s < 6 && T % 20 < 10 ? '#ff5068' : '#ffe070', 1); }
  if (C.vamos > 0 && T % 30 < 20 && C.modo === 'juego') { im('r_vamos', 300, 84); R('#140c26', 341, 98, 26, 12); R('#ffd048', 343, 100, 16, 6); for (var h = 0; h < 8; h++) R('#ffd048', 358 + h, 96 + h, 1, 15 - h * 2); }
  if (cartel && !dial) { var n2 = cartel.t0 - cartel.t; im(cartel.n, 192, cartel.y || 78, Math.max(1, 2.2 - n2 * .14)); }
}
function pintaDial() { var d = dial, k = Math.min(1, d.t / 8), y = Math.round(H - 74 * k); R('#0c0820', 0, y, W, 74); R('#e02840', 0, y, W, 2); g.save(); g.beginPath(); g.rect(0, y - 40, 100, 112); g.clip(); cara(d.q === 'polvoron' ? 'polvoron' : d.q, d.t < 170 && d.t % 14 < 7 ? 2 : 0, 0, y - 22, 1); g.restore(); txt(d.n, 104, y + 8, '#ffe070'); var n = Math.floor((d.t - 8) * .8); d.l.forEach(function (s, i) { txt(s.slice(0, Math.max(0, n)), 104, y + 26 + i * 14, '#fff'); n -= s.length; }); }
function juego() {
  var P = puls, tx = document.body.classList.contains('tactil');
  if (pausado) { puls = P; } else { puls = []; P.forEach(function (p) {
    if (dial) { if (p[0] === 'ok' && dial.t > 20) dial.t = 999; return; }
    var j1 = C.js[1], esDos = p[0] === 'dos' || (p[1] === 1 && p[2] && (p[0] === 'pausa' || p[0] === 'ok'));
    if (!j1 && esDos && C.modo === 'juego') { nj = 2; var lib = QUI.filter(function (q) { return q !== C.js[0].quien; }); C.entra(1, lib[(T >> 3) % 3]); return; }
    if (p[0] === 'pausa' || p[0] === 'no') { pausado = true; cur = 0; SON.fx('atras'); } }); }
  dibuja(); if (dial) { pintaDial(); zonas.push([0, 0, W, H, function () { if (dial && dial.t > 20) dial.t = 999; }]); }
  if (tx && !pausado) C.js.forEach(function (p) { if (p && p.est === 'fuera' && C.cre > 0) zonas.push([0, 0, 200, 60, function () { C.sigue(p.i); }]); });
  if (C.modo === 'ganada' && C.ft > 150) { im('r_superada', 192, 62); C.js.forEach(function (p, i) { if (p) txt(NOM[p.quien] + '  ' + p.pts, 192, 92 + i * 14, '#ffe070', 1); }); }
  if (C.modo === 'bonusfin') { txt(C.logro ? '¡TRINEO DESTROZADO!' : 'SE ACABÓ EL TIEMPO', 192, 70, '#ffe070', 1); if (C.logro) txt('+5000 PUNTOS', 192, 86, '#fff', 1); }
  if (pausado) { g.globalAlpha = .62; R('#140c26', 0, 0, W, H); g.globalAlpha = 1; im('r_pausa', 192, 54); lista(PAU, 192, 84, 17); if (puls.some(function (p) { return p[0] === 'pausa' || p[0] === 'no'; }) && puls.length) { pausado = false; puls = []; } else mueveLista(PAU); }
}
function vivo() {
  var p1 = mandoPad(0), p2 = mandoPad(1), b0, b1 = 0; if (dial) { if (dial.t % 5 === 0 && dial.t < 90) SON.fx('bocadillo'); if (++dial.t > 260) dial = null; return; }
  if (C.js[1]) { b0 = lee(K1) | p1 | tac | toqueT; b1 = lee(K2) | p2; if (!C.vivos().some(function (p) { return p.i === 1; }) && C.js[1].est === 'fuera' && C.js[1].fueraT > 600) b0 |= lee(K2); } else b0 = lee(K1, K2, KX) | p1 | tac | toqueT;
  [b0, b1].forEach(function (b, i) { if ((b & 3) === 3) b &= ~3; if (i) b1 = b; else b0 = b; var p = C.js[i]; if (p && p.est === 'fuera' && (b & B.GO) && !(p.ant & B.GO) && p.fueraT > 20 && p.fueraT < 600) { p.ant = b; C.sigue(i); } });
  toque = {}; toqueT = 0; sucesos(C.paso([b0, b1])); if (pan !== 'juego') return; efectos(); if ((C.modo === 'ganada' && C.ft > 360) || (C.modo === 'bonusfin' && C.ft > 190)) tras();
}
function efectos() { fx = fx.filter(function (p) { p.t--; if (p.k === 'p') { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .94; } return p.t > 0; }); if (fx.length > 140) fx.splice(0, fx.length - 140); num = num.filter(function (n) { n.y -= .4; return --n.t > 0; }); if (tiembla > 0) tiembla--; if (flash > 0) flash--; if (cartel && --cartel.t <= 0) cartel = null; }
function paso() { T++; tp++; if (pan === 'juego' && !pausado) vivo(); else { mandoPad(0); mandoPad(1); } if (fund > 0) fund--; }
function pinta() { zonas = []; g.globalAlpha = 1; P[pan](); if (fund > 0) { g.globalAlpha = fund / 14; R('#140c26', 0, 0, W, H); g.globalAlpha = 1; } vis.imageSmoothingEnabled = false; vis.drawImage(base, 0, 0, lz.width, lz.height); }
var ant = 0, acu = 0; function bucle(t) { requestAnimationFrame(bucle); vigila(t - ant); acu += Math.min(120, t - ant); ant = t; var n = 0; while (acu >= 16.6 && n < 7) { acu -= 16.667; paso(); n++; } if (acu < 0 || n === 7) acu = 0; if (n) pinta(); }
LISTA.forEach(function (n) { var i = new Image(); i.onload = function () { IMG[n] = i; if (LISTA.every(function (k) { return IMG[k]; })) { ve('entrada'); } }; i.src = 'img/' + n + '.png?v=1'; });
if (/prueba/.test(location.hash)) window.JUEGO = {estado: function () { return {pan: pan, C: C, fase: fase, pausado: pausado, dial: dial, tp: tp, esn: esn, S: S, nj: nj}; }, pasos: function (n) { while (n--) { paso(); } pinta(); }, ve: ve, pon: function (q, f, niv) { nj = q.length; eli = q.map(function (k) { return QUI.indexOf(k); }).concat([0]).slice(0, 2); ini = f; if (niv !== undefined) S.niv = niv; arranca(); entraFase(); }, escena: function (n, t, fi) { ve(fi ? 'final' : 'intro'); esn = n; est = t; }, sinDial: function () { dial = null; }, tras: tras};
requestAnimationFrame(bucle);
})();
