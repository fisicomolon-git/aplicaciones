"use strict";
/* ───────── La aventura: partidas, castillos, dragones, Burgi e historia ───────── */

/* ── Dibujos de figuras.js ── */
FIG.batido.p.splice(12, 2, "#FF7FA8", "#FFC6DB");                // batido de fresa
const figs = {};
function trazos(clave, d) {                                      // "3e16 14 9 8" = color 3, elipse · r rectángulo redondo · p polígono · l línea
  return figs[clave] ??= d.split("|").map(q => {
    const [, c, f, r] = q.match(/^(\d+)([erpl])(.*)$/), v = r.split(" ").map(Number), s = new Path2D(); let l = 0;
    if (f === "e") s.ellipse(v[0], v[1], v[2], v[3], v[4] || 0, 0, TAU); else if (f === "r") s.roundRect ? s.roundRect(...v.slice(0, 4), v[4]) : s.rect(...v.slice(0, 4));
    else { let i = 0; if (f === "l") { l = v[0]; i = 1; } for (; i < v.length; i += 2) s.lineTo(v[i], v[i + 1]); if (f === "p") s.closePath(); }
    return [s, +c - 1, l];
  });
}
/* k escala · ox, oy punto de la hoja que cae en el 0,0 · cen lo centra · pal otra paleta · feliz cambia la cara */
function pegaF(g, n, k = 1, o = {}) {
  const f = FIG[n], q = trazos(n, f.d), P = o.pal || f.p, b = (o.borde ?? 4.5) / k; g.save(); g.scale(k, k); g.translate(-(o.ox ?? f.w / 2), -(o.oy ?? (o.cen ? f.h / 2 : f.h - 1))); g.lineJoin = g.lineCap = "round";
  if (b) { g.strokeStyle = "#fff"; for (const [s, , l] of q) { g.lineWidth = l + b * 2; g.stroke(s); } }
  for (const [s, c, l] of q) if (l) { g.strokeStyle = P[c]; g.lineWidth = l; g.stroke(s); } else { g.fillStyle = P[c]; g.fill(s); }
  if (/^jefe0[01]$/.test(n)) { const y = n === "jefe00" ? 29 : 21; g.fillStyle = g.strokeStyle = CH; g.lineCap = "round"; g.lineWidth = 2; for (const x of [20, 44]) { const d = x < 32 ? 1 : -1; g.fill(el(x + d * 1.3, y + 1, 2.6, 3.4)); g.stroke(tr(`M${x - d * 6} ${y - 7}L${x + d * 5} ${y - 3}`)); } g.lineWidth = 1.6; g.stroke(tr(`M25 ${y + 12}Q32 ${y + 8.5} 39 ${y + 12}`)); }
  if (f.f && !o.sinCara) caraF(g, f.f, o.feliz ? 1 : f.f[3], /^dragon|^jefe3|^heladio[0-3]/.test(n), n.startsWith("jefe")); g.restore();
}
function caraF(g, [a, b, y], modo, dragon, grande) {              // 0 enfadado, 1 contento, 2 mareado
  const z = grande || dragon ? 1.25 : 1, m = (a + b) / 2; g.strokeStyle = g.fillStyle = CH; g.lineWidth = 1.2 * z; g.lineCap = "round";
  for (const [x, d] of [[a, 1], [b, -1]]) {
    if (modo === 1) g.stroke(tr(`M${x - 2 * z} ${y}Q${x} ${y - 3 * z} ${x + 2 * z} ${y}`));
    else if (modo === 2) g.stroke(tr(`M${x - 2} ${y - 2}l4 4m0-4l-4 4`));
    else { g.fillStyle = "#fff"; g.fill(el(x, y, 2 * z, 2.4 * z)); g.fillStyle = CH; g.fill(el(x + d * .5, y + .5, 1.1 * z, 1.5 * z)); g.stroke(tr(`M${x - d * 2.6 * z} ${y - 3.6 * z}L${x + d * 2.2 * z} ${y - 1.9 * z}`)); }
  }
  if (dragon) return; const h = y + (grande ? 8.5 : 5.5), w = grande ? 4.6 : 2.6;
  g.stroke(tr(modo ? `M${m - w} ${h - 1}Q${m} ${h + w * .9} ${m + w} ${h - 1}` : `M${m - w} ${h + 1}Q${m} ${h - w * .6} ${m + w} ${h + 1}`));
  if (grande && !modo) { g.fillStyle = "#fff"; for (const s of [-1, 1]) g.fill(tr(`M${m + s * 2.6 - 1.2} ${h - .4}h2.4l-1.2 2.6z`)); }
}
const SABP = [["Fresa", 0], ["Naranja", 1], ["Manzana", 2], ["Mora", 3], ["Tutti frutti", 4], ["Arándano", 5]];
function carita(g, feliz, ojo) {
  g.fillStyle = g.strokeStyle = CH; g.fill(el(3, -33, 2.8, 2.1)); g.lineWidth = 2; g.lineCap = "round"; g.stroke(tr(feliz ? "M-1-29.500Q3-23 7-29.500" : "M0-29.500Q3-26 6-29.500"));
  if (feliz) g.stroke(tr("M-9-38Q-6-42-3-38M8-38Q11-42 14-38")); else for (const x of [-6, 11]) { g.fillStyle = CH; g.fill(el(x, -38, 2.6, 3.2 * ojo + .4)); if (ojo > .5) { g.fillStyle = "#fff"; g.fill(el(x + .8, -39.3, 1)); } }
}
function princesaD(g, paso = 0, aire = 0, feliz = false, ojo = 1, sabor = G.saborp) {
  const s = Math.sin(paso), i = feliz ? 4 : aire ? 3 : s > .35 ? 1 : s < -.35 ? 2 : 0;
  pegaF(g, "princesa" + i, 2.2, { ox: 16, oy: 30.2, pal: PAL_PRIN[sabor], borde: 5 }); g.save(); g.scale(.95, .95); carita(g, feliz, ojo); g.restore();
}
const heroe = (g, paso, aire, feliz, ojo, prin = conPrin(N.m.isla)) => prin ? princesaD(g, paso, aire, feliz, ojo) : PINTA.osito(g, SAB[G.sabor][1], paso, aire, feliz, ojo);
PINTA.princesa = (g, i, feliz) => princesaD(g, 0, 0, feliz, 1, i);
PINTA.patata = g => pegaF(g, "patata0", 2.3, { cen: 1, borde: 4 }); PINTA.batido = g => pegaF(g, "batido", 2, { borde: 4 }); PINTA.oro = g => pegaF(g, "oro", 2.2, { cen: 1, borde: 4 });
function lienzoF(cv, fn) { const w = cv.clientWidth || 58, h = cv.clientHeight || 58, k = Math.min(3, devicePixelRatio || 1); cv.width = w * k; cv.height = h * k; const g = cv.getContext("2d"); g.scale(k, k); g.translate(w / 2, h / 2); fn(g, w, h); }
const figura = (cv, n, k) => lienzoF(cv, g => pegaF(g, n, k, { cen: 1, borde: 3 }));
const cabeza = cv => conPrin(G.isla) ? icono(cv, "princesa", G.saborp) : icono(cv, "osito", SAB[G.sabor][1]);

function burgiF(g, pose = 0) {                                   // Burgi, con los pies en el 0,0 y mirando a la derecha
  pegaF(g, "burgi" + pose, 2.3, { ox: 15, oy: 31, borde: 4 }); const b = { 1: -1, 2: -1, 3: -2, 6: -1, 7: 3 }[pose] || 0, [x, y] = pose === 4 ? [2.5, -24] : [5.5, -20 + b];
  g.save(); g.scale(2.3, 2.3); g.translate(x, y); g.lineCap = "round"; g.lineWidth = 1; g.strokeStyle = CH;
  for (const a of [-2.4, 2.8]) if (pose === 5) g.stroke(tr(`M${a - 1.6} .6Q${a}-1.600 ${a + 1.6} .6`)); else { g.fillStyle = "#fff"; g.fill(el(a, 0, 1.9, 2.4)); g.fillStyle = CH; g.fill(el(a + (pose === 6 ? 0 : .5), .3, pose === 6 ? .7 : 1.1, pose === 6 ? .8 : 1.6)); }
  if (pose !== 4) g.stroke(tr(pose === 6 ? "M-1.500 4.400Q.2 2.800 2 4.400" : "M-1.500 3.300Q.4 5 2.400 3.300")); g.fillStyle = "#FF93A5"; g.fill(el(-5.4, 2.4, 1.5, 1)); g.restore();
}

/* ── Suelos, plataformas, cajas y palillos ── */
const motivos = {};
function motivo(s) {
  const k = s.tipo + s.masa; if (motivos[k]) return motivos[k];
  const c = document.createElement("canvas"); c.width = c.height = 192; const g = c.getContext("2d"); g.scale(2, 2); g.fillStyle = s.masa; g.fillRect(0, 0, 96, 96); g.fillStyle = s.miga; const cl = claro(s.masa, .22);
  if (motivo3(g, s)) ;
  else if (s.tipo === "metal") { for (const [x, y] of [[0, 0], [48, 48]]) g.fillRect(x, y, 48, 48); g.strokeStyle = oscuro(s.masa, .18); g.lineWidth = 2; g.strokeRect(0, 0, 48, 96); g.strokeRect(0, 0, 96, 48); }
  else if (s.tipo === "queso" || s.tipo === "luna") for (const [x, y, a] of [[24, 26, 13], [70, 58, 9], [40, 74, 6], [82, 14, 5]]) { g.fillStyle = s.miga; g.fill(el(x, y, a, a * (s.tipo === "luna" ? .7 : 1))); g.fillStyle = oscuro(s.miga, .16); g.fill(el(x, y - a * .2, a * .75, a * .5)); }
  else if (s.tipo === "hielo") { raya(g, "M12 20l18-14M60 62l22-18M20 78l10-8", "#ffffffb0", 4); raya(g, "M60 16l8 10-6 12", s.miga, 3); }
  else { g.fillStyle = cl; g.fillRect(0, 62, 96, 9); const q = azar(5); for (let i = 0; i < 16; i++) { g.fillStyle = i % 3 ? s.miga : cl; g.fill(el(q() * 90 + 3, q() * 90 + 3, 2 + q() * 2.4, 1.6 + q() * 1.6)); } }
  const p = X.createPattern(c, "repeat"); p.setTransform?.(new DOMMatrix().scale(.5)); return motivos[k] = p;
}
function suelo2(s, c, base) {
  const h = base - s.y; X.save(); X.beginPath(); X.rect(camX - 20, s.y - 30, vw + 40, h + 60); X.clip();
  if (c.tipo === "patata") {                                     // patatas fritas de pie en su caja
    for (let x = Math.max(0, Math.floor((camX - s.x) / 24) - 1), n = Math.round(s.w / 24); x < n && s.x + x * 24 < camX + vw; x++) { const w = s.w / n, X0 = s.x + x * w, a = [0, 7, 3, 9][(x * 7) % 4]; caja(X, X0 + .5, s.y + a - 3, w - 1, h + 10, 5, oscuro(c.capa, .14)); caja(X, X0 + .5, s.y + a - 3, w - 6, h + 10, 5, c.capa); caja(X, X0 + 3, s.y + a, 4, 60, 2, c.brillo); }
    X.fillStyle = c.masa; X.fillRect(s.x, s.y + 70, s.w, h); X.fillStyle = "#ffffffd0"; for (let x = s.x + 14; x < s.x + s.w - 14; x += 48) X.fillRect(x, s.y + 84, 12, h); caja(X, s.x - 3, s.y + 66, s.w + 6, 14, 6, claro(c.masa, .25));
  } else {
    X.save(); X.translate(s.x, s.y); X.fillStyle = motivo(c); X.fillRect(0, 2, s.w, h); X.restore(); X.fillStyle = "#3a142026"; X.fillRect(s.x, s.y + 4, 5, h); X.fillRect(s.x + s.w - 5, s.y + 4, 5, h);
    if (c.tipo === "metal" || c.tipo === "azulejo") { caja(X, s.x - 5, s.y - 3, s.w + 10, 24, 6, c.capa); caja(X, s.x, s.y, s.w, 6, 3, c.brillo); caja(X, s.x - 2, s.y + 15, s.w + 4, 5, 2, oscuro(c.capa, .22)); }
    else {
      if (c.tipo === "pan") { X.save(); X.translate(0, 11); X.fillStyle = c.raya; X.fill(s.capa); X.restore(); caja(X, s.x - 4, s.y - 3, s.w + 8, 30, 12, c.capa); } else { X.fillStyle = c.capa; X.fill(s.capa); }
      X.strokeStyle = c.brillo; X.lineWidth = 4; X.lineCap = "round"; X.beginPath(); X.moveTo(s.x + 10, s.y + 3); X.lineTo(s.x + s.w - 10, s.y + 3); X.stroke();
      for (const [x, y, a] of s.fid) if (c.tipo === "pan") { X.fillStyle = "#FFF1C9"; X.fill(el(x, y + 5, 4, 2.6, a)); } else if (c.tipo === "lechuga") raya(X, `M${x - 5} ${y + 4}l5 6 5-6`, claro(c.capa, .3), 2.5); else if (c.tipo === "carne") raya(X, `M${x} ${y + 3}l8 8`, c.miga, 4); else { X.fillStyle = oscuro(c.capa, .1); X.fill(el(x, y + 6, 4, 2.6)); }
    }
  }
  X.restore();
}
function plat2(d, tipo, w) {
  if (["bandeja", "tomatico", "huevon", "sarten"].includes(tipo)) { d.save(); d.scale(w / 96, 1); pegaF(d, tipo, 3, { ox: 0, oy: .6, borde: 4 }); d.restore(); return true; }
  const c = { loncha: "#FFC928", beicon: "#D9483E", pepino: "#8DC63F", panecillo: "#F2A541", metal: "#B9C4CE", hojita: "#5CBF4A" }[tipo]; if (!c) return false; const l = claro(c, .5), s = oscuro(c, .2);
  if (tipo === "loncha") { const q = [[rr(0, 0, w, 16, 4), c]]; for (let x = 10; x < w - 26; x += 34) q.push([tr(`M${x} 14h24l-12 17z`), c]); pega(d, q); caja(d, 4, 2, w - 8, 5, 2, l); d.fillStyle = s; for (let x = 28; x < w - 12; x += 40) d.fill(el(x, 12, 4, 2.8)); }
  else if (tipo === "beicon") { let q = `M0 2`; for (let x = 0; x < w; x += w / 6) q += `q${w / 12}-5 ${w / 6} 0`; q += "V20"; for (let x = 0; x < w; x += w / 6) q += `q${-w / 12} 9 ${-w / 6} 0`; pega(d, [[tr(q + "Z"), c]]); raya(d, `M6 9H${w - 6}`, "#FFD9C9", 4); raya(d, `M10 17H${w - 10}`, s, 3); }
  else if (tipo === "pepino") { pega(d, [[rr(0, 0, w, 27, 12), s], [rr(0, 0, w, 20, 10), c]]); caja(d, 8, 3, w - 16, 5, 2, l); d.fillStyle = l; for (let x = 20; x < w - 12; x += 22) d.fill(el(x, 14, 3, 2.2)); }
  else if (tipo === "panecillo") { pega(d, [[rr(0, 0, w, 28, 13), s], [rr(0, 0, w, 21, 11), c]]); caja(d, 9, 3, w - 18, 5, 2, l); d.fillStyle = "#FFF1C9"; for (let x = 20, i = 0; x < w - 14; x += 24, i++) d.fill(el(x, 12 + i % 2 * 3, 4, 2.5, .4)); }
  else if (tipo === "metal") { pega(d, [[rr(0, 0, w, 22, 5), c]]); caja(d, 3, 2, w - 6, 6, 3, l); caja(d, 3, 16, w - 6, 4, 2, s); d.fillStyle = s; for (let x = 16; x < w - 10; x += 28) d.fill(el(x, 12, 2.4)); }
  else { pega(d, [[tr(`M0 6Q${w * .2}-3 ${w / 2} 0Q${w * .8}-3 ${w} 6Q${w * .86} 26 ${w / 2} 30Q${w * .14} 26 0 6Z`), c]]); caja(d, 10, 2, w - 20, 6, 3, l); let q = `M${w * .12} 14H${w * .88}`; for (let x = w * .25; x < w * .8; x += 26) q += `M${x} 14l9 8`; raya(d, q, s, 3); }
  return true;
}
function cajasD(ve) {
  for (const b of N.bloq) if (b.viva && ve(b.x, T)) { X.save(); X.translate(b.x, b.y); const k = b.k === 3 ? 1 : 0; sello("caja" + k, 64, 64, 8, 8, g => {
    if (N.m.isla === 2) return caja3(g, k);
    if (k) { pega(g, [[rr(1, 1, 46, 46, 8), "#5CBF4A"], [rr(5, 4, 38, 7, 3), "#A6EC96"], [rr(6, 15, 36, 19, 9), "#2E6A2A"]], 4); for (const x of [16, 32]) { g.fillStyle = "#fff"; g.fill(el(x, 24, 5.4, 6)); g.fillStyle = CH; g.fill(el(x + 1.5, 25, 2.8, 3.8)); } raya(g, "M12 41h24", "#3E9438", 4); }
    else { pega(g, [[rr(1, 1, 46, 46, 8), "#FFC928"], [rr(5, 4, 38, 6, 3), "#FFE98F"], [rr(9, 13, 30, 26, 7), "#FFF6E0"]], 4); g.save(); g.translate(24, 26); g.scale(.9, .9); cara(g, 0, 0, true, CH); g.restore(); } }); X.restore(); }
}
function pinchosD(ve) { for (const o of N.pin) if (ve(o.x, o.w)) { X.save(); X.translate(o.x, o.y); sello("pin" + o.w, o.w + 20, 64, 10, 56, g => { if (N.m.isla === 2) return pincho3(g, o.w); for (let x = 12, i = 0; x < o.w; x += 24, i++) { const h = 38 + i % 3 * 4; pega(g, [[tr(`M${x - 5} 6V${-h + 14}L${x} ${-h}L${x + 5} ${-h + 14}V6Z`), "#E8B86A"], [tr(`M${x - 5} 6V${-h + 14}L${x} ${-h}V6Z`), "#FFE0A3"], [rr(x - 6, -12, 12, 6, 2), COLS[i % 6]]], 3); } }); X.restore(); } }
function puertaC(x, y) {
  if (x < camX - 200 || x > camX + vw + 200) return; X.save(); X.translate(x, y); const c = N.m.pared;
  sello("puertaC", 260, 290, 130, 280, g => { pega(g, [[rr(-92, -196, 34, 200, 4), claro(c[0], .3)], [rr(58, -196, 34, 200, 4), claro(c[0], .3)], [rr(-74, -210, 148, 214, 8), claro(c[0], .18)], [tr("M-100-196L-75-250L-50-196Z"), "#F0304F"], [tr("M50-196L75-250L100-196Z"), "#F0304F"], [tr("M-52 0V-92Q-52-150 0-150Q52-150 52-92V0Z"), "#6B3420"]]);
    raya(g, "M0-148V-2M-26-138V-2M26-138V-2", "#8A4B2F", 4); g.fillStyle = "#FFC928"; g.fill(el(-9, -62, 6)); g.fill(el(9, -62, 6)); g.save(); g.translate(0, -180); g.scale(1.2, 1.2); g.fillStyle = "#FFC928"; g.fill(tr(SIMB[1][1])); g.restore(); }); X.restore();
}
function puestoD(x, y) { if (x < camX - 220 || x > camX + vw + 220) return; X.save(); X.translate(x, y); const f = N.m.isla === 2 ? "puestoh" : "puesto"; sello(f, 310, 290, 155, 280, g => pegaF(g, f, 2.6, { borde: 6 })); X.restore(); }
function fondo2(tipo) {
  if (tipo.startsWith("muro")) return [g => muro(g, N.m.pared)];
  const n = tipo === "playa2" ? "playa" : tipo, f = FIG_FONDO[n], q = trazos("fondo-" + n, f.d);
  return [g => { g.translate(0, -32); g.scale(3, 3); g.lineCap = g.lineJoin = "round"; for (const [s, c, l] of q) if (l) { g.strokeStyle = f.p[c]; g.lineWidth = l; g.stroke(s); } else { g.fillStyle = f.p[c]; g.fill(s); } }];
}
function muro(g, [c, o, ac, dragon]) {                           // el castillo por dentro
  const n = oscuro(o, .25); g.fillStyle = c; g.fillRect(0, 0, TW, TH); g.fillStyle = o;
  for (let y = 40, j = 0; y < TH; y += 48, j++) { g.fillRect(0, y, TW, 4); for (let x = j % 2 * 48; x < TW; x += 96) g.fillRect(x, y, 4, 48); }
  g.fillStyle = n; g.fillRect(0, 0, TW, 40); for (let x = 48; x < TW; x += 96) g.fill(rr(x, 30, 48, 34, 5));
  for (let i = 0, x = 96; x < TW; x += 192, i++) if (i % 2 === 0) {
    pega(g, [[tr(`M${x - 42} 300V190Q${x - 42} 140 ${x} 140Q${x + 42} 140 ${x + 42} 190V300Z`), CH], [tr(`M${x - 33} 292V192Q${x - 33} 150 ${x} 150Q${x + 33} 150 ${x + 33} 192V292Z`), dragon ? "#2B2170" : "#FFC2A0"], [el(x + 10, 188, 13), dragon ? "#F2FF8A" : "#FFF1C9"], [rr(x - 52, 292, 104, 15, 6), claro(c, .35)]], 1); raya(g, `M${x} 152V290M${x - 32} 226H${x + 32}`, CH, 6);
  } else { const k = dragon ? "#5CBF3A" : "#F0304F"; pega(g, [[tr(`M${x - 33} 124H${x + 33}V252L${x} 226L${x - 33} 252Z`), k], [tr(`M${x - 21} 124H${x + 21}V226L${x} 208L${x - 21} 226Z`), claro(k, .3)], [rr(x - 45, 112, 90, 13, 6), "#FFC928"]], 1); g.save(); g.translate(x, 168); g.scale(1.1, 1.1); g.fillStyle = "#fff"; g.fill(tr(SIMB[1][1])); g.restore(); }
  g.fillStyle = oscuro(c, .3); g.fillRect(0, 474, TW, 170); g.fillStyle = claro(c, .25); g.fillRect(0, 470, TW, 10);
}

/* ── Burgi, la hamburguesa caballito ── e: 0 encerrada, 1 suelta, 2 con la princesa encima, 3 perdida (vuelve en una pompa) */
const burgiNueva = suelta => ({ e: suelta ? 1 : 0, x: 252, y: ALTO - 2 * T, vy: 0, t: 0, no: 0, giro: 1, pompa: false, come: 0, mas: 0 });
function botonesB() { const m = est === "juega" && !!p?.monta; $("comer").hidden = $("bajar").hidden = !m; }
function golpe() {                                               // si va en Burgi, solo se cae de ella
  if (!B || !p.monta) return pierde(false);
  p.monta = false; Object.assign(B, { e: 1, x: p.x, y: p.y, vy: -211, t: 3, no: 1, giro: -p.cara, pompa: false, come: 0 });
  p.y -= 38; p.vy = -520; p.suelo = false; p.en = null; p.corta = false; inmune = 2.2; son("uy"); chispas(p.x, p.y, "#FFD3E4", 8); botonesB();
}
function rompe(b) {
  b.viva = false; son("caja"); chispas(b.x + 24, b.y + 24, N.m.isla === 2 ? b.k === 3 ? ["#9ADCF5", "#fff"] : CUBO3 : b.k === 3 ? ["#5CBF4A", "#A6EC96"] : ["#FFC928", "#FFE98F", "#FFF6E0"], 14, 260); let k = b.k; const x = b.x + 24, y = b.y + 10;
  if (k === 3) { if (B && B.e === 0) { Object.assign(B, { e: 1, x, y: b.y + T, vy: -490, t: 0, no: .33, giro: 1, pompa: false }); son("vida"); return; } k = 1; }
  if (k === 2) { vidas++; pinta("d2"); son("vida"); flot.push({ x, y: y - 20, tx: "¡Vida extra!", t: -.6, g: true }); return; }
  for (let i = 0; i < (k ? 3 : 1); i++) sumaCaramelo(x, y - i * 12);
}
function burgiPaso(dt) {
  B.come = Math.max(0, B.come - dt); B.mas = Math.max(0, B.mas - dt); B.no = Math.max(0, B.no - dt);
  if (p.monta) {
    if (man.come && !B.come) { B.come = .43; son("come"); }
    if (man.baja) {                                              // se baja saltando: así llega más alto
      p.monta = false; Object.assign(B, { e: 1, x: p.x, y: p.y, vy: Math.max(0, p.vy), t: 0, no: .33, giro: p.cara, pompa: false, come: 0 });
      p.y -= 38; p.vy = -SALTO; p.suelo = false; p.en = null; p.coy = p.buf = 0; p.corta = false; aplasta = -.25; son("salto"); botonesB();
    } else if (B.come > .1) for (const m of N.malos) if (!m.fel && !m.comido && !m.salta) { const d = (m.x - p.x) * p.cara; if (d > -24 && d < 118 && m.y > p.y - 100 && m.y < p.y + 60) { m.comido = true; B.come = .1; B.mas = .5; son("feliz"); chispas(m.x, m.y - 28, ["#FF5FA2", "#FFC6DB", "#FFD23F"], 12); sumaCaramelo(m.x, m.y - 30); } }
    if (p.monta) { B.x = p.x; B.y = p.y; }
  } else if (B.e === 1) {
    if (B.t > 0) {                                               // asustada: corre de un lado a otro
      B.t -= dt; const x = B.x + B.giro * 36, s = N.sol.find(s => x > s.x && x < s.x + s.w); if (x < 30 || x > N.ancho - 30 || !s || Math.abs(s.y - B.y) > 60) { if (!B.vy) B.giro *= -1; } else B.x += B.giro * 180 * dt;
    }
    const ya = B.y; if (B.pompa) B.vy = 140; else B.vy = Math.min(780, B.vy + GRAV * dt); B.y += B.vy * dt;
    if (B.vy >= 0) { let y = 1e9; for (const s of [...N.sol, ...N.plat.filter(o => !o.per && !o.fragil)]) if (B.x > s.x && B.x < s.x + s.w && ya <= s.y + 10 && B.y >= s.y) y = Math.min(y, s.y); if (y < 1e9) { B.y = y; B.vy = 0; B.pompa = false; } }
    if (B.y > ALTO + 80 || Math.abs(B.x - p.x) > 1200) { B.e = 3; B.t = 2; }
    else if (!B.no && p.vy > 60 && Math.abs(B.x - p.x) < 44 && p.y > B.y - 80 && p.y < B.y - 6) { p.monta = true; B.e = 2; p.y = B.y; p.vy = 0; B.come = B.mas = 0; aplasta = .22; son("guarda"); chispas(p.x, p.y - 60, ["#FFD23F", "#9BE27A", "#fff"], 14, 220); botonesB(); }
    else if (!G[amiga()] && !B.vy && N.m.tipo !== "patio") { G[amiga()] = true; graba(); explicaBurgi(); }
  } else if (B.e === 3) { B.t -= dt; if (B.t <= 0 && p.suelo && !p.en) Object.assign(B, { e: 1, x: seguro[0], y: seguro[1] - 330, vy: 0, t: 0, no: 0, pompa: true }); }
  man.come = man.baja = false;
}
const amiga = () => N.m.isla === 2 ? "cucu" : "burgi";
function burgiD(monta) {
  if (monta ? !p.monta : B.e !== 1 || p?.monta) return; const corre = monta ? p.suelo && Math.abs(p.vx) > 20 : B.t > 0, k = Math.floor(t * 9) % 4;
  let i = 0; if (monta ? B.come > .1 : 0) i = 4; else if (monta && B.mas) i = 5; else if (monta ? !p.suelo : B.vy) i = 3; else if (corre) i = [0, 1, 0, 2][k]; else if (!monta && t % 3 < .15) i = 7;
  if (!monta && B.t > 0 && k === 0) i = 6;
  X.save(); X.translate(B.x, B.y); X.scale((monta ? p.cara : B.giro) || 1, 1); if (monta) X.scale(1 + aplasta * .5, 1 - aplasta * .5); sello(amiga() + i, 130, 120, 60, 108, g => N.m.isla === 2 ? cucuF(g, i) : burgiF(g, i)); X.restore();
  if (!monta && B.pompa) { X.fillStyle = "#ffffff40"; X.strokeStyle = "#fff"; X.lineWidth = 4; const b = el(B.x, B.y - 34, 52); X.fill(b); X.stroke(b); }
}
function explicaBurgi() {
  est = "ayuda"; suelta(); const H3 = N.m.isla === 2, no = H3 ? "cubitos de hielo no, que están muy fríos" : "guindillas no, que pican"; $("tAyu").textContent = `¡Has liberado a ${H3 ? "Cucu" : "Burgi"}!`; $("yTexto").textContent = `Salta encima de ${H3 ? "él" : "ella"} para montarte.`; const I = id => `<b>${$(id).innerHTML}</b>`;
  $("yLista").innerHTML = conMando ? `<li><b>X / Y</b>Comerse a los que estorban (${no})</li><li><b>B</b>Bajarse de un salto: así llegas más alto</li><li><b>A</b>Saltar</li>` : tactil ? `<li>${I("comer")}Comerse a los que estorban (${no})</li><li>${I("bajar")}Bajarse de un salto: así llegas más alto</li><li>${I("salto")}Saltar</li>` : `<li><b>X</b>Comerse a los que estorban (${no})</li><li><b>↓</b>Bajarse de un salto: así llegas más alto</li><li><b>↑</b>Saltar</li>`;
  $("yLista").innerHTML += `<li><b>¡Ojo!</b>Solo ${H3 ? "Cucu puede pisar los carámbanos" : "Burgi puede pisar los palillos"}</li>`; capa("ayuda"); lienzoF($("yBurgi"), (g, w, h) => { const k = h / 92; g.scale(k, k); g.translate(0, 40); H3 ? cucuF(g) : burgiF(g); }); habla($("tAyu").textContent + " " + $("yTexto").textContent, 100);
}

/* ── Secuaces y dragones ── La lógica va a 60 pasos por segundo y en dieciseisavos de píxel de la versión de Super Nintendo (1 píxel suyo = 3 de aquí) */
const JS = 2944, JK = 2.35, J_ALTO = [[42, 46, 42, 42, 58], [42, 46, 42, 42, 58], [50, 46, 42, 54, 58]], jx = () => J.x / 16 * 3, jy = () => ALTO - 2 * T + (J.y / 16 - 184) * 3;
const CANELA = ["#4A2116", "#FFFFFF", "#E0504A", "#FF9A8A", "#A8303C", "#FFF1A8", "#F0D060", "#FF8A1E", "#C4581E", "#FFC928", "#8A1230", "#FF86AE", "#FFE98F", "#C6F000", "#F2FF8A"];
function jefeNuevo() {
  const n = N.m.jefe, i2 = !!N.m.isla2, tot = (n === 4 ? 5 : 3) + (i2 ? 1 : 0);
  return { n, i2, tot, vida: tot, st: 0, t: n === 4 ? 200 : 90, pose: 0, inm: 0, fin: 0, cta: 0, giro: 0, x: 200 * 16, y: n === 1 ? 96 * 16 : n === 4 ? 98 * 16 : JS, vx: -24, vy: 0, ac: [], c: 0, r: 0 };
}
function marcaJefe() { const d = $("dJefe"); d.hidden = !J; if (!J) return; d.ariaLabel = `Le quedan ${J.vida} de ${J.tot}`; d.innerHTML = ""; for (let i = 0; i < J.tot; i++) { const c = document.createElement("canvas"); if (i >= J.vida) c.className = "no"; d.append(c); icono(c, DULCE[N.m.isla], COLS[4]); } }
const escupe = (ux, uy) => { J.ac.push({ x: J.x + (J.giro ? 320 : -320), y: J.y - 448, vx: ux, vy: uy, m: 1 }); son("acido"); };
const pared = () => J.x < 512 ? (J.x = 512, true) : J.x > 3584 ? (J.x = 3584, true) : false;
function jefePaso60() {
  const q = J, i2 = q.i2; let f = q.tot - q.vida; const d = p.x / 3 - q.x / 16, der = d > 0; q.c++; if (q.inm) q.inm--; if (q.t) q.t--;     // cuanto menos le queda, más deprisa
  const cae = (t, v) => { q.vy += 4; q.x += q.vx; q.y += q.vy; pared(); if (q.y >= JS) { q.y = JS; q.st = 0; q.t = t; son("golpe"); } };
  if (q.n === 0) {                                               // salta hacia ti
    if (q.st === 0) { q.pose = 0; if (!q.t) { q.st = 1; q.vy = -84; q.vx = Math.abs(d) < 24 ? d / 2 : der ? 18 : -18; son("bote"); } } else { q.pose = 1; cae(62 - f * 8); }
  } else if (q.n === 1) {                                        // vuela, baja y descansa
    q.pose = q.c >> 3 & 1;
    if (q.st === 0) { q.x += q.vx + Math.sign(q.vx) * f * 4; if (pared()) q.vx *= -1; if (!q.t && Math.abs(d) < 16) { q.st = 1; q.t = 24; } }
    else if (q.st === 1) { q.pose = 0; if (!q.t) { q.y += 44; if (q.y >= JS) { q.y = JS; q.st = 2; q.t = 100 - f * 8; son("golpe"); } } }
    else if (q.st === 2) { q.pose = 1; if (!q.t) q.st = 3; } else { q.y -= 28; if (q.y <= 96 * 16) { q.y = 96 * 16; q.st = 0; q.t = 90; } }
  } else if (q.n === 2) {                                        // rueda de lado a lado y se cansa
    if (q.st === 0) { q.pose = 0; if (q.t < 30 && q.t) q.x += q.t & 2 ? 16 : -16; else q.giro = +der; if (!q.t) { q.st = 1; q.cta = f > 1 ? 2 : 1; q.vx = der ? 40 : -40; if (f) q.vx *= 1.125; son("salto"); } }
    else { q.pose = 1; q.r += q.vx * .0042; q.x += q.vx; if (pared()) { son("golpe"); if (q.cta) { q.cta--; q.vx *= -1; } if (!q.cta) { q.st = 0; q.t = 130 - f * 16; } } }
  } else if (q.n === 3) {                                        // escupe y cambia de lado
    if (q.st === 0) { q.giro = +der; q.pose = q.t < 18 ? 1 : 0; if (q.t === 9) escupe(d * .625, -52); if (!q.t) { q.cta++; q.t = 84 - f * 8; if (q.cta > 2) { q.cta = 0; q.st = 1; q.vy = -90; q.vx = q.x > 2048 ? -40 : 40; son("bote"); } } }
    else { q.pose = 0; cae(80); }
  } else if (q.st === 0) {                                       // el dragón: vuela y suelta gotas
    if (i2 && f > 4) f = 4; q.giro = +(q.vx > 0); q.x += Math.sign(q.vx) * (18 + f * 4); if (pared()) q.vx *= -1;
    q.y = 98 * 16 + Math.sin(q.c * TAU / 128) * 127; const i = q.cta++; if (q.cta > 62 - f * 4) q.cta = 0; q.pose = i < 16 ? 2 : q.c >> 3 & 1; if (i === 8) if (N.m.isla === 2) { escupe(-16, -24); escupe(0, -36); escupe(16, -24); } else { escupe(q.vx > 0 ? 6 : -6, 0); if (i2) escupe(d / 4, -30); }      // Don Heladio lanza tres bolas en abanico
    if (!q.t) { q.st = 1; q.vx = p.x > 384 ? -40 : 40; }
  } else if (q.st === 1) { q.pose = q.c >> 3 & 1; q.giro = +(q.vx > 0); q.x += q.vx; if (pared()) { q.giro = +(q.x < 2048); q.y += 40; if (q.y >= JS) { q.y = JS; q.st = 2; q.t = 45; q.cta = f > 2 ? 1 : 0; son("golpe"); } } }
  else if (q.st === 2) { q.pose = 0; q.x += q.t & 2 ? 24 : -24; if (!q.t) { q.st = 3; q.vx = (q.x < 2048 ? 1 : -1) * (42 + f * 4); q.giro = +(q.vx > 0); son("acido"); } }      // avisa antes de embestir
  else if (q.st === 3) { q.pose = q.c >> 2 & 1; q.x += q.vx; if (pared()) { son("golpe"); if (q.cta) { q.cta--; q.st = 2; q.t = 30; q.giro = +(q.x < 2048); } else { q.st = 4; q.t = 170 - f * 8; } } }
  else if (q.st === 4) { q.pose = 3; if (!q.t) q.st = 5; } else { q.pose = q.c >> 3 & 1; q.y -= 32; if (q.y <= 98 * 16) { q.st = 0; q.t = 230; q.cta = 20; q.vx = q.x < 2048 ? 20 : -20; } }
  for (const a of q.ac) if (a.m === 1) { a.vy = Math.min(56, a.vy + 3); a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > 4096) a.m = 0; else if (a.y >= JS) { a.y = JS; a.m = 100; } } else if (--a.m === 1) a.m = 0;
  q.ac = q.ac.filter(a => a.m);
}
function jefePaso(dt) {
  const q = J; if (q.fin) {
    const a = q.fin; q.fin += dt; if ((a * 4 | 0) !== (q.fin * 4 | 0)) chispas(jx() + (Math.random() - .5) * 340, jy() - 200 + Math.random() * 120, COLS, 6, 150);
    if (a < 2 && q.fin >= 2) q.n === 4 ? venceDragon() : venceSecuaz(); return;
  }
  q.acu = (q.acu || 0) + dt * 60; while (q.acu >= 1) { q.acu--; jefePaso60(); } if (burbuja) return;
  const x = jx(), y = jy(), dx = Math.abs(x - p.x), mareado = q.n === 4 && q.st === 4, h = (mareado ? 36 : J_ALTO[N.m.isla][q.n]) * JK;
  if (!q.inm) {
    if (dx < 72 && p.vy > 60 && p.y > y - h - 16 && p.y < y - h + 58) {
      const v = !(q.n === 2 && q.st === 1) && !(q.n === 4 && !mareado); p.vy = -690; p.suelo = false; p.en = null; p.corta = false; aplasta = -.3; chispas(p.x, p.y, ["#FF5FA2", "#FFC6DB", "#fff"], 10);
      if (v) {
        q.vida--; marcaJefe(); son("feliz"); q.inm = 80; chispas(x, y - h, ["#FFD23F", "#fff"], 16, 260);
        if (!q.vida) { q.fin = .01; q.ac = []; q.y = JS; q.giro = 0; q.pose = q.n === 4 ? 3 : 2; son("meta"); }
        else if (q.n === 4) q.st = 5; else if (q.n === 1) q.st = 3; else if (q.n === 0 && !q.st) q.t = 40; else if (q.n === 2) q.t = 30;
      } else { son("bote"); inmune = Math.max(inmune, .33); }
    } else if (dx < 50 && p.y > y - h + 30 && p.y - 42 < y && inmune <= 0 && !mareado) return golpe();
  }
  for (const a of q.ac) {
    const X0 = a.x / 16 * 3, Y0 = ALTO - 2 * T + (a.y / 16 - 184) * 3;
    if (p.monta && B.come > .1 && a.m === 1) { const d = (X0 - p.x) * p.cara; if (d > -24 && d < 118 && Y0 > p.y - 130 && Y0 < p.y + 30) { a.m = 0; B.mas = .5; son("feliz"); continue; } }
    if (inmune > 0 || Math.abs(X0 - p.x) > 28) continue;
    if (a.m === 1) { if (Y0 > p.y - alto(p) + 4 && Y0 < p.y + 8) { a.m = 0; return golpe(); } } else if (a.m > 12 && p.y > ALTO - 2 * T - 10 && !p.monta) return pierde(false);
  }
}
function jaulaD(g) { g.strokeStyle = "#fff"; g.lineWidth = 7; g.lineCap = "round"; const d = "M-32-78H32M-32 2H32M-30-78V2M-15-78V2M0-78V2M15-78V2M30-78V2M0-78V-94"; g.stroke(tr(d)); g.strokeStyle = "#8A8096"; g.lineWidth = 3.2; g.stroke(tr(d)); }
function jefeD() {
  const q = J, bot = q.fin && q.n < 4 ? Math.abs(Math.sin(q.fin * 7)) * 30 : 0;
  if (q.n === 4) { const y = 150 + Math.sin(t * 1.5) * 6; X.save(); X.translate(672, y); if (N.m.isla === 2) pegaF(X, "congelador", 2.6, { borde: 4 }); else { q.i2 ? PINTA.osito(X, SAB[G.sabor][1], 0, true, !!q.fin, 1) : princesaD(X, 0, 0, !!q.fin); jaulaD(X); } X.restore(); }
  for (const x of [-30, 798]) { X.save(); X.translate(x, ALTO - 2 * T); sello("pilar", 90, 420, 45, 410, g => pega(g, [[rr(-24, -390, 48, 394, 4), claro(N.m.pared[0], .25)], [rr(-32, -402, 64, 24, 8), claro(N.m.pared[0], .45)], [rr(-32, -18, 64, 22, 6), claro(N.m.pared[0], .45)]])); X.restore(); }
  if (q.inm && !q.fin && q.c & 2) return;
  const rueda = q.n === 2 && q.st === 1 && !q.fin; X.save(); X.translate(jx(), jy() - bot); if (q.giro && !rueda) X.scale(-1, 1); if (rueda) { X.translate(0, -52); X.rotate(q.r); X.translate(0, 52); }
  if (q.n === 0 && !q.fin && q.st === 0 && q.t < 14) X.scale(1.06, .92);
  const dr = q.n === 4, mini = q.n === 3 && !q.i2, pose = dr ? q.fin && !q.i2 ? 4 : q.pose : mini ? [0, 2, 4][q.pose] : q.pose, n = N.m.isla === 2 ? (dr ? "heladio" : "jefeh" + q.n) + pose : dr || mini ? "dragon" + pose : "jefe" + (q.n + (q.i2 ? 4 : 0)) + pose, dulce = dr && q.fin && !q.i2;
  sello(n + mini + dulce, 190, 190, 95, 172, g => pegaF(g, n, mini ? JK * .8 : JK, { pal: mini ? CANELA : dulce ? PAL_DULCE : null, borde: 5, sinCara: rueda, oy: 63 })); X.restore();
  if (dr && q.st === 4 && !q.fin) for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 3; X.save(); X.translate(jx() + (q.giro ? 26 : -26) + Math.cos(a) * 52, jy() - 104 + Math.sin(a) * 14); X.fillStyle = "#FFD23F"; X.fill(tr(SIMB[1][1])); X.restore(); }
}
function acidoD() { for (const a of J.ac) { const c = a.m === 1 ? 0 : 1; if (c && a.m < 20 && a.m & 2) continue; X.save(); X.translate(a.x / 16 * 3, ALTO - 2 * T + (a.y / 16 - 184) * 3 + (c ? 2 : 14)); sello("acido" + c, 60, 60, 30, 48, g => N.m.isla === 2 ? pega(g, c ? [[el(0, -4, 20, 6), "#9A7CF0"], [el(-6, -6, 7, 2), "#DCD0FF"]] : [[el(0, -18, 14, 13), "#9A7CF0"], [el(-5, -23, 5, 3, -.5), "#DCD0FF"]], 3) : pegaF(g, "acido" + c, 2.6, { oy: 15, borde: 3 })); X.restore(); } }

/* ── Entrar, salir, dormir ── */
const digitos = () => [G.dig, G.dig2, G.dig3][G.isla], puertaN = () => ["puerta", "puerta2", "puerta3"][G.isla], isla = () => ISLAS[G.isla], tieneN = k => !!G.hecho[ORDEN[isla().sec + k]];
function ponIsla(i) { const q = ISLAS[i]; if (NODOS === q.nodos) return; NODOS = q.nodos; CAMINOS = q.caminos; ORDEN = q.orden; velo = []; lienzoMapa = null; }
function apunta() {                                              // al salir de una pantalla: las vidas que quedan y la mejor marca
  if (!jugando) return; jugando = false; const i = N.m.tipo === "patio" ? N.i - 5 : N.i; G.vidas = vidas > 0 ? vidas : 3; G.mejor[i] = Math.max(G.mejor[i] || 0, Math.min(car, totales[i])); graba();
}
function siesta() {
  est = "siesta"; suelta(); const q = conPrin(N.m.isla); $("tSie").textContent = q ? "La princesa echa la siesta" : "Gomi necesita una siesta"; $("sTexto").textContent = `No pasa nada: guardas ${["tus caramelos", "tus patatas", "tus helados"][N.m.isla]} y sigues desde el último punto guardado con 3 vidas.`; capa("siesta");
}
function despierta() { vidas = 3; p = nuevo(...vuelta); seguro = [...vuelta]; inmune = 2.2; if (J) { J = jefeNuevo(); marcaJefe(); B && Object.assign(B, burgiNueva(true)); } else if (B && B.e) { B.e = 3; B.t = 1; } pinta(); sigue(); }
function entraPatio() {
  son("puerta"); coloca(N.m.patio); vidas = Math.max(3, vidas); capa(null); pinta(); suelta(); marcaJefe(); camX = objetivoX(); camY = 0; flot = []; part = [];
  avisa(N.m.jefe === 4 ? "¡" + N.m.nombre + "! Sáltale encima cuando se maree" : "¡" + N.m.nombre + "! Sáltale encima", 4.5);
}
function pasada() { const i = N.i - 5; G.hecho[i] = true; jugando = true; apunta(); return i; }
const LUGAR = ["primero", "segundo", "tercero", "cuarto"];
function venceSecuaz() {
  const k = N.m.jefe; pasada(); est = "amigo"; suelta(); $("aTexto").textContent = N.m.nombre + " te regala su número:"; $("aNum").textContent = digitos()[k]; $("aLugar").textContent = `Es el ${LUGAR[k]} del código.`; capa("amigo"); son("vida"); habla(`¡Ya sois amigos! Te regala su número: ${digitos()[k]}. Es el ${LUGAR[k]} del código.`, 300);
}
function venceDragon() {
  pasada(); suelta();
  if (G.isla === 2) return cuento([["banquete", 34, 37], ["banquete", "Fin"]], "historia", mapa);
  if (G.isla) return cuento([["isla", 19, 21], ["familia", 22, 23], ["familia", "Fin"]], "historia", () => G.isla3 ? mapa() : robo());
  cuento([["palacio", 8, 11], ["palacio", "Fin"]], "historia", () => G.isla2 ? mapa() : giro());
}
function giro() {                                                // el dragón se hacía el bueno
  cuento([["palacio", "¿Fin?"], ["noche", 12, 15], ["mar", 16, 16], ["noche", 17, 18]], "noche", () => { G.isla2 = 1; G.nodos[0] = G.nodo; G.isla = 1; G.nodo = 24; graba(); menu(true); });
}
function entraNodo(i) {
  if (i < 0) return zarpa(-i - 1, true); const m = MUNDOS[i];
  if (m.jefeN === 4 && !G[puertaN()]) return abreCodigo(); son("puerta"); empieza(i);
}
const otraIsla = d => { let i = G.isla; do i = (i + d + 3) % 3; while (!hayIsla(i)); return i; };
function zarpa(i, viaje) { const a = G.isla; G.nodos[a] = G.nodo; G.isla = i; G.nodo = viaje ? isla().orden.indexOf(-a - 1) : G.nodos[i] ?? isla().casita; ruta = []; graba(); son("guarda"); mapa(); avisa("La isla " + ISLA_D[i], 2.5); }
function cambiaQuien() { if (ruta.length) return; G.quien = +!G.quien; graba(); son("feliz"); mapa(); avisa(G.quien ? "Ahora juegas con la princesa" : "Ahora juegas con Gomi", 2.5); }
const mios = () => `<span class="mios">${[0, 1, 2, 3].map(k => `<i class="${tieneN(k) ? "si" : ""}">${tieneN(k) ? digitos()[k] : "?"}</i>`).join("")}</span>`;
function fichaC(j, i) {
  if (i < 0) { const v = -i - 1; $("fNombre").textContent = v + G.isla > 2 ? "El avión" : "El barco"; $("fDatos").textContent = `Para ${v < G.isla ? "volver" : "ir"} a la isla ${ISLA_D[v]}`; return; }
  const m = MUNDOS[i], k = m.jefeN; $("fNombre").textContent = m.nombre;
  if (k === 4) $("fDatos").innerHTML = hecho(j) ? "¡Superado!" : "Tus números:" + mios(); else $("fDatos").textContent = hecho(j) ? `Te dio el ${digitos()[k]}, el ${LUGAR[k]} del código` : `${MUNDOS[m.patio].nombre} guarda un número`;
}

/* ── El código de la puerta ── */
let K = { e: [0, 0, 0, 0], c: 0 };
function abreCodigo() {
  est = "codigo"; K = { e: [0, 0, 0, 0], c: 0 }; C = { esc: "fuerte", t: 0, x: 8, abre: 0, part: [], musica: "noche" }; $("aviso").classList.add("fuera"); const n = [0, 1, 2, 3].filter(tieneN).length, ok = n === 4;
  $("tCod").textContent = ok ? "Escribe el código" : "La puerta no se abre"; $("kTexto").textContent = ok ? `Son los 4 números que te dieron los ${G.isla === 2 ? "ayudantes" : "secuaces"}.` : `Te ${n === 3 ? "falta 1 número" : `faltan ${4 - n} números`}. Vence a los 4 ${G.isla === 2 ? "ayudantes" : "secuaces"} en sus castillos.`;
  $("ruedas").hidden = $("kAbrir").hidden = !ok; $("kMios").innerHTML = "Tus números:" + mios(); $("kVolver").className = ok ? "sec" : "pri"; pintaRuedas(); capa("codigo"); document.activeElement?.blur?.(); son(ok ? "guarda" : "uy"); habla($("tCod").textContent + ". " + $("kTexto").textContent, 100);
}
function pintaRuedas() {
  if (!$("ruedas").children.length) for (let k = 0; k < 4; k++) { const d = document.createElement("div"); d.innerHTML = `<button aria-label="Subir el número ${k + 1}"><svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7"/></svg></button><output></output><button aria-label="Bajar el número ${k + 1}"><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button>`; d.firstChild.onclick = () => gira(k, 1); d.lastChild.onclick = () => gira(k, -1); $("ruedas").append(d); }
  [...$("ruedas").children].forEach((d, k) => { d.children[1].textContent = K.e[k]; d.className = k === K.c ? "aqui" : ""; });
}
function gira(k, d) { K.c = k; K.e[k] = (K.e[k] + d + 10) % 10; son("toca"); nota(mi(72 + K.e[k]), 0, .08, .12); pintaRuedas(); }
function compruebaCodigo() {
  if (C.abre) return; if (K.e.some((v, k) => v !== digitos()[k])) { son("uy"); $("tCod").textContent = "Ese no es. ¡Otra vez!"; habla("Ese no es. ¡Otra vez!", 50); return; }
  C.abre = .01; $("tCod").textContent = "¡Se abre la puerta!"; $("kAbrir").hidden = $("kVolver").hidden = $("ruedas").hidden = true; $("kTexto").textContent = ""; son("vida"); G[puertaN()] = true; graba();
}
function cierraCodigo() { if (C.abre) return; mapa(); camina(isla().ante); }
function teclaCodigo(e) {
  const k = e.code, n = /^(Digit|Numpad)\d$/.test(k) ? +k.at(-1) : -1; if ($("kAbrir").hidden) { if (k === "Enter" || k === "Space") { e.preventDefault(); cierraCodigo(); } return; }
  if (n >= 0) { K.e[K.c] = n; gira(K.c, 0); K.c = Math.min(3, K.c + 1); pintaRuedas(); } else if (k === "ArrowLeft" || k === "ArrowRight") { K.c = Math.max(0, Math.min(3, K.c + (k === "ArrowLeft" ? -1 : 1))); pintaRuedas(); } else if (k === "ArrowUp" || k === "ArrowDown") gira(K.c, k === "ArrowUp" ? 1 : -1); else if (k === "Enter") compruebaCodigo(); else return; e.preventDefault();
}

/* ── La historia ── Las figuras se colocan en una escena de 256 de ancho con el suelo en el 184 */
let C = null;
function cuento(trozos, musica, fin) {
  const pag = trozos.flatMap(([esc, a, b]) => typeof a === "string" ? [{ esc, fin: a }] : Array.from({ length: b - a + 1 }, (_, i) => ({ esc, p: a + i })));
  C = { pag, i: -1, t: 0, part: [], musica, sigue() { if (++C.i >= pag.length) return C.salta(); C.t = 0; C.part = []; const q = pag[C.i]; C.esc = q.esc; $("cTexto").textContent = q.fin || HISTORIA[q.p]; $("cTexto").style.fontSize = q.fin ? "2.6rem" : ""; if (C.i) son("cuenta", 7); habla(q.fin || HISTORIA[q.p], 100); $("cSaltar").hidden = C.i === pag.length - 1; }, salta() { if (C.ya) return; C.ya = true; window.speechSynthesis?.cancel(); fin(); } };
  est = "cuento"; $("aviso").classList.add("fuera"); capa("cuento"); mide(); C.sigue();
}
function pasoCuento(dt) {
  C.t += dt; C.part = C.part.filter(q => { q.t -= dt; q.vy += 90 * dt; q.x += q.vx * dt; q.y += q.vy * dt; return q.t > 0; });
  if (est === "codigo") { if (C.x < 96) C.x = Math.min(96, C.x + dt * 60); if (C.abre) { C.abre += dt; if (C.abre > 1.4) C.x += dt * 60; if (C.abre > 2.6) { $("kVolver").hidden = false; empieza(ORDEN[isla().dragon]); } } }
}
function chis(x, y, c) { if (C.part.length < 90) for (let i = 0; i < 7; i++) { const a = Math.random() * TAU, v = 18 + Math.random() * 40; C.part.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 24, c: c[i % c.length], t: .5 + Math.random() * .5, r: 1 + Math.random() * 1.4 }); } }
const cada = (n, x, y, c = COLS) => { const k = Math.floor(C.t * 60 / n); if (k !== C["k" + n]) { C["k" + n] = k; chis(x, y, c); } }, una = (t0, id, x, y, c = COLS) => { if (C.t * 60 >= t0 && !C["u" + C.i + id]) { C["u" + C.i + id] = 1; chis(x, y, c); } };
const en = (x, y, k, giro, fn) => { X.save(); X.translate(x, y); X.scale(giro ? -k : k, k); fn(X); X.restore(); };
const aG = (x, y, paso, giro, { aire = 0, feliz = 0, ojo = 1 } = {}) => en(x + 16, y + 31, .44, giro, g => PINTA.osito(g, SAB[G.sabor][1], paso, aire, feliz, ojo)), aP = (x, y, feliz, giro, paso = 0, ojo = 1) => en(x + 16, y + 31, .44, giro, g => princesaD(g, paso, 0, feliz, ojo));
const aD = (x, y, pose, dulce, giro) => en(x + 32, y, 1, giro, g => pegaF(g, "dragon" + pose, 1, { oy: 0, borde: 2, pal: dulce ? PAL_DULCE : null })), aJ = (x, y) => en(x + 16, y + 31, .44, 0, jaulaD), aB = (x, y, pose, giro) => en(x, y, .44, giro, g => burgiF(g, pose)), aF = (n, x, y, k = 1, o = {}) => en(x, y, 1, 0, g => pegaF(g, n, k, { ox: 0, oy: 0, borde: 1.4, ...o }));
const cama_ = x => { X.fillStyle = "#8B4FE0"; X.fill(rr(x + 2, 153, 30, 20, 3)); X.fillStyle = "#C6A3FA"; X.fill(rr(x + 2, 153, 30, 5, 2)); };
function actores(q, t) {
  if (q > 24) return actores3(q, t);
  const S = Math.sin, a = v => v * TAU / 256, s = S(a(t * 8)) * 8, s2 = S(a(t * 8 + 128)) * 8, h = t >> 3 & 1, anda = t * .25, NG = 24, NP = 88, NC = 138, mal = s => Math.max(0, s);
  if (q === 0) { aP(134, 152); t > 120 ? aG(172, 152 - mal(s), 0, 1, { feliz: 1 }) : aG(252 - t * 2 / 3, 152, anda, 1); }
  else if (q === 1) { aP(118, 152 - mal(s), 1); aG(152, 152 - mal(s2), 0, 1, { feliz: 1 }); cada(32, 140, 130); }
  else if (q === 2) { aD(Math.max(176, 256 - t), 60 + s / 2, h); aP(60, 152); aG(28, 152, 0); }
  else if (q === 3) {
    aD(176, 60 + s / 2, t & 32 ? 2 : h); aP(60, 152); aG(28, 152 - (t & 16 ? mal(s) : 0), 0, 0, { aire: 1 });
    for (let i = 0; i < 4; i++) { const k = t + i * 16 & 63, x = 176 - i * 8 - k * (2 + i) / 4, y = 92 + k * k / 32; y > 172 ? aF("acido1", x, 170) : aF("acido0", x, y); } for (let i = 0; i < 5; i++) if (t > i * 32 + 40) aF("acido1", 96 + i * 28, 170);
  } else if (q === 4) { const y = Math.max(-90, 84 - t / 2), x = 100 + t; aD(x, y, h, 0, 1); aP(x + 16, y + 62); aJ(x + 16, y + 62); aG(28, 152 - (t & 32 ? mal(s) : 0), 0, 0, { aire: 1 }); for (let i = 0; i < 5; i++) aF("acido1", 96 + i * 28, 170); }
  else if (q === 5) { const x = Math.min(128, t), y = s / 2; aD(x - 64, 20 + y, h, 0, 1); aP(x - 48, 82 + y); aJ(x - 48, 82 + y); }
  else if (q === 6 || q === 24) for (let i = 0; i < 4; i++) { const y = 184 - mal(S(a(t * 4 + i * 64)) * 12); en(32 + i * 64, y, .95, q === 6 && i < 3, g => q === 6 && i === 3 ? pegaF(g, "dragon0", .8, { oy: 63, borde: 2, pal: CANELA }) : pegaF(g, "jefe" + (i + (q === 6 ? 0 : 4)) + "0", 1, { oy: 63, borde: 2 })); }
  else if (q === 7) t > 112 ? aG(112, 152 - mal(s), 0, 0, { feliz: 1 }) : aG(t, 152, anda);
  else if (q === 8) { aD(160, 120 - s / 2, 4, 1); aG(88, 152 - mal(s), 0, 0, { feliz: 1 }); cada(32, 190, 110, ["#FF9CC4", "#fff"]); }
  else if (q === 9) { aD(176, 120, 4, 1); aG(28, 152, 0); aP(104, 152, t > 90); const y = t > 60 ? 152 - (t - 60) * 2 : 152; if (y > -40) aJ(104, y); una(60, "j", 120, 160); }
  else if (q === 10 || q === 11) { aD(176, 120 - (q === 11 ? mal(s) : 0), 4, 1); aP(96, 152 - mal(s), 1); aG(62, 152 - mal(s2), 0, 0, { feliz: 1 }); q === 11 ? cada(16, Math.random() * 256, 20 + Math.random() * 60) : cada(32, 95, 130); }
  else if (q >= 12 && q <= 15) {
    let x = 184 - t, y = 120 - t / 2; x = Math.max(50, x); y = Math.max(74, y); const suelto_ = q === 15;
    aG(NG, NC - (suelto_ && x === 50 ? mal(s) : 0), 0, 0, suelto_ && x < 110 ? { aire: 1 } : { ojo: 0 }); aP(NP, NC, 0, 0, 0, 0); cama_(NG); cama_(NP);
    if (q < 14) { const d = q === 13 && t >= 50; aD(184, 120, d ? 0 : 5, 1, d && t >> 5 & 1); } else if (q === 14) { const m = t > 60 || t > 20 && t & 4; una(60, "m", 210, 130, ["#C6F000", "#5CBF3A"]); aD(184, 120 - (t > 60 ? mal(s) / 2 : 0), h, !m); } else aD(x, y + s / 2, h);
  } else if (q === 16) { const x = Math.min(160, t), y = s / 2; aD(x - 64, 34 + y, h, 0, 1); aG(x - 48, 96 + y, 0, 0, { aire: 1 }); aJ(x - 48, 96 + y); }
  else if (q === 17 || q === 18) {
    cama_(NG); if (q === 17 && t < 50) { aP(NP, NC, 0, 0, 0, 0); cama_(NP); } else { cama_(NP); const x = q === 18 && t > 90 ? NP + 34 + (t - 90) * 2 : NP + 34; if (x < 420) aP(x, 152 - (q === 18 || t < 82 ? mal(s) : 0), q === 18, q === 17); }
  } else if (q === 19) { const y = t > 40 ? 152 - (t - 40) * 2 : 152; aG(150, 152 - (t > 60 ? mal(s) : 0), 0, 1, { feliz: t > 60 }); if (y > -40) aJ(150, y); una(40, "j", 166, 160); aP(100, 152 - mal(s2), 1); aB(66, 184 - mal(s) / 2, h); cada(32, 140, 130); }
  else if (q === 20) { aD(184, 120, 3); aB(40, 184, t & 32 ? 6 : 0); aP(62, 152); aG(100, 152, 0); }
  else if (q === 21) { aD(184, 120, 3); const i = t / 2; aG(100 - i, 152, anda, 1); aP(62 - i, 152, 1, 1, anda); aB(40 - i, 184, 1 + h, 1); }
  else if (q === 22 || q === 23) {
    aP(94, 152 - mal(s), 1); aG(128, 152 - mal(s2), 0, 1, { feliz: 1 }); aB(214, 184, (t & 63) < 8 ? 7 : 0, 1); cada(32, 127, 130);
    if (q === 23) [62, 78, 160, 176, 46, 30].forEach((x, i) => { if (t < 20 + i * 16) return; una(21 + i * 16, "b" + i, x + 8, 176); en(x + 8, 184 - mal(S(a(t * 8 + i * 90)) * 5), .26, i & 1, g => PINTA.osito(g, SAB[[0, 2, 3, 1, 4, 0][i]][1], 0, 0, true)); });
  }
}
const ESCENA = {
  palacio: { cielo: ["#6B3FA0", "#E77FB3", "#FFD9A0"], f: "castillo", s: ["#FF9CC4", "#FFF1DC"] }, familia: { cielo: ["#6B3FA0", "#E77FB3", "#FFD9A0"], f: "castillo", s: ["#FF9CC4", "#FFF1DC"] },
  fuerte: { cielo: ["#4A1E44", "#A8324F", "#FF9A5C"], f: "volcan", s: ["#5CBF3A", "#7A5AA0"], fuerte: 1 }, secuaces: { cielo: ["#4A1E44", "#A8324F", "#FF9A5C"], f: "volcan", s: ["#5CBF3A", "#7A5AA0"], fuerte: 1 },
  noche: { cielo: ["#3B3470", "#3B3470", "#3B3470"], f: "noche", s: ["#C97F3C", "#8A4B2F"] }, mar: { cielo: ["#0E1038", "#2A2468", "#5A3C8A"], f: "playa2", s: ["#FFF3D2", "#F0DDB0"], baja: 1 }, isla: { cielo: ["#FF8AA0", "#FFC0A0", "#FFF1C9"], f: "torres", s: ["#F2A541", "#8A4A2A"] },
  tienda: { cielo: ["#FFF1E4", "#FFF1E4", "#FFF1E4"], f: "h_vacia", b: "#E0AC70" }, viaje: { cielo: ["#6CC4F4", "#BCE8FC", "#F4FBFF"], f: "h_isla", b: "#6CC4E8" }, avion: { cielo: ["#6CC4F4", "#BCE8FC", "#F4FBFF"], f: "h_cielo", b: "#6CC4E8" }, banquete: { cielo: ["#FFF1E4", "#FFF1E4", "#FFF1E4"], f: "h_heladeria", s: ["#FF9CC4", "#EDBE7E"] },
};
function dibujaCuento() {
  let e = ESCENA[C.esc]; if (G.isla === 2 && e.fuerte) e = { ...e, f: "h_torres3", cielo: ["#F07A98", "#FFB08A", "#FFE8B8"], s: ["#FF9CC4", "#EDBE7E"] }; else if (G.isla && e.fuerte) e = { ...e, f: "torres", cielo: ["#4A2E7E", "#B0508E", "#FFC98A"], s: ["#F2A541", "#8A4A2A"] };
  const caja_ = est === "cuento" ? $("cuento").firstElementChild.offsetHeight + 16 : 0, alto_ = est === "cuento" ? H - caja_ : H - 24, ks = Math.min(W / 256, alto_ / 196, 3.4), ox = est === "codigo" && W >= 700 ? W - 224 * ks : (W - 256 * ks) / 2, oy = (est === "cuento" ? Math.max(alto_ - 196 * ks, 0) * .55 : alto_ - 196 * ks), tq = C.t * 60 | 0;
  X.setTransform(dpr, 0, 0, dpr, 0, 0); const g = X.createLinearGradient(0, 0, 0, oy + 184 * ks); e.cielo.forEach((c, i) => g.addColorStop(i / 2, c)); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.save(); X.translate(ox, oy); X.scale(ks, ks); const w0 = -ox / ks, w1 = w0 + W / ks;
  for (const j of [0, 1]) { if (j && !FONDO[e.f]) break; const c = tira(e.f, j), y = FONDO[e.f] ? 0 : 32 / 3; for (let x = Math.floor(w0 / 512) * 512; x < w1; x += 512) X.drawImage(c, x, y, 512.3, 213.3); }
  if (e.b) { X.fillStyle = e.b; X.fillRect(w0, 223, W / ks, H); } else { X.fillStyle = e.s[1]; X.fillRect(w0, 184, W / ks, H); X.fillStyle = e.s[0]; X.fillRect(w0, 183, W / ks, 9); X.fillStyle = claro(e.s[0], .5); X.fillRect(w0, 184, W / ks, 1.6); }
  if (e.fuerte) { const x = C.esc === "secuaces" ? 128 : 172; en(x, 185, 1, 0, g => { sombraC(g); }); }
  if (est === "codigo") { if (C.abre) cada(20, 172, 150, ["#FFD23F", "#fff"]); const an = C.x < 96 || C.abre > 1.4; if (C.x < 160) (conPrin(G.isla) ? (x, y, a) => aP(x, y, C.abre > 0 && !an, 0, a) : (x, y, a) => aG(x, y, a, 0, { feliz: C.abre > 0 && !an }))(C.x - 16, 152 - (C.abre && !an ? Math.abs(Math.sin(C.t * 8)) * 7 : 0), an ? C.t * 15 : 0); }
  else { const q = C.pag[Math.min(C.i, C.pag.length - 1)]; actores(q.fin ? C.esc === "banquete" ? 37 : q.fin === "¿Fin?" && C.esc === "familia" ? 22 : G.isla ? 23 : q.fin === "Fin" ? 11 : 10 : q.p, tq + (q.fin ? 200 : 0)); }
  for (const q of C.part) { X.globalAlpha = Math.min(1, q.t * 3); X.fillStyle = q.c; X.beginPath(); X.arc(q.x, q.y, q.r, 0, TAU); X.fill(); } X.globalAlpha = 1; X.restore();
}
function sombraC(g) {                                            // la fortaleza del dragón
  const h3 = G.isla === 2, [m, o, l, v] = h3 ? ["#A4B8E0", "#7C8CC0", "#DCE8FF", "#FF7FAE"] : ["#7A62B0", "#5A4490", "#9A84CC", "#5CBF3A"], q = [];
  for (const [x, w, h] of [[-62, 26, 96], [62, 26, 96], [-36, 30, 124], [36, 30, 124]]) q.push([rr(x - w / 2, -h, w, h + 2, 1), l], [rr(x + w / 2 - 7, -h, 7, h + 2, 1), m], [tr(`M${x - w / 2 - 4}${-h}H${x + w / 2 + 4}L${x} ${-h - 32}Z`), v]);
  q.push([rr(-54, -78, 108, 80, 1), m]); for (let x = -54; x < 50; x += 18) q.push([rr(x, -86, 11, 12, 1), m]); q.push([tr("M-21 1V-32Q-21-56 0-56Q21-56 21-32V1Z"), o]);
  pega(g, q, 1.6); const ab = C.abre ? Math.min(1, C.abre * 1.4) : 0; g.fillStyle = "#2B1640"; g.fill(tr("M-17 1V-32Q-17-52 0-52Q17-52 17-32V1Z")); if (ab) { g.fillStyle = "#FFE27A"; g.globalAlpha = ab; g.fill(tr("M-17 1V-32Q-17-52 0-52Q17-52 17-32V1Z")); g.globalAlpha = 1; }
  g.save(); g.clip(tr("M-17 1V-32Q-17-52 0-52Q17-52 17-32V1Z")); for (const s of [-1, 1]) { g.fillStyle = "#6B3420"; const x = s * ab * 17; g.fillRect(s < 0 ? -17 + x : x, -54, 17, 56); g.fillStyle = "#8A4B2F"; for (const a of [4, 11]) g.fillRect((s < 0 ? -17 : 0) + x + a, -54, 1.6, 56); } g.restore();
  if (!ab) for (let k = 0; k < 4; k++) { g.fillStyle = est === "codigo" && tieneN(k) ? "#C6F000" : "#FFC928"; g.fill(rr(-14.5 + k * 7.6, -28, 6, 8, 1)); }
  for (const x of [-36, 36]) { g.fillStyle = "#FFC928"; g.fill(rr(x - 4, -104, 8, 14, 4)); }
  if (h3) return pegaF(g, "congelador", .62, { borde: 1.2, oy: 127 });
  g.save(); g.translate(0, -68); g.scale(.34, .34); g.fillStyle = v; g.fill(el(0, 0, 25, 20)); g.fill(tr("M-22-8L-30-32L-6-18ZM22-8L30-32L6-18Z")); cara(g, 0, 0, false, "#F2FF8A"); g.restore();
}

/* ── El mapa de la hamburguesa ── */
const HITO_B = ["ad_lechuga", "ad_patatas", "ad_tomatera", "ad_ketchup", "ad_queso", "ad_mayo", "ad_cebolla", "pepinillo0", "beicon0", "ad_mostaza", "queso0", "huevo0", "sarten", "ad_palillo", "ad_refresco", "ad_farol", "oro", "ad_hamb"];
function hito2(j, cas) {
  const q = isla(), h3 = G.isla === 2, n = esCasita(j) ? h3 ? "casahielo" : "casapan" : cas ? j === q.dragon ? h3 ? "cast13" : "cast4" : "cast" + (j - q.sec + [0, 5, 9][G.isla]) : (h3 ? HITO_C : HITO_B)[j], f = FIG[n], k = esCasita(j) ? 3 : cas ? j === q.dragon ? 2.5 : 2 : Math.min(3, 96 / Math.max(f.h, f.w * .8));
  sello("hb" + n, 220, 220, 110, 200, g => { g.translate(0, cas ? 12 : 8); pegaF(g, n, k, { borde: 4 }); });
}
function pintaMapa2(g) {
  g.save(); g.scale(3.125, 3.125); const I = "isla" + (G.isla + 1), q = trazos(I, FIG[I].d), P = FIG[I].p; g.lineJoin = g.lineCap = "round"; g.save(); g.translate(0, 7); g.strokeStyle = "#B8E9F5"; g.lineWidth = 16; for (const [s, , l] of q) if (!l) g.stroke(s); g.restore();
  g.strokeStyle = "#fff"; g.lineWidth = 7; for (const [s, , l] of q) if (!l) g.stroke(s); for (const [s, c, l] of q) if (l) { g.strokeStyle = P[c]; g.lineWidth = l; g.stroke(s); } else { g.fillStyle = P[c]; g.fill(s); } g.restore();
}

/* ── Portada: primero la partida y después el sabor ── */
const totales = MUNDOS.map((_, i) => construye(i).totC);
function pintaMenu(sabor) { $("hPart").hidden = sabor; $("hSab").hidden = !sabor; sabor ? pintaSabores() : pintaPartidas(); }
function pintaPartidas() {
  const c = $("partidas"); c.innerHTML = ""; D.partidas.forEach((q, r) => {
    const f = document.createElement("div"); f.className = "ranura"; const b = document.createElement("button"); b.className = "ir" + (q ? "" : " vacia"); const cv = document.createElement("canvas"), d = document.createElement("span"); b.append(cv, d); f.append(b);
    if (q) { const n = q.hecho.filter(Boolean).length, k = MUNDOS.reduce((a, m, i) => a + (m.casa ? 0 : q.mejor[i] || 0), 0); d.innerHTML = `<b>Partida ${r + 1}</b>${n} ${n === 1 ? "pantalla pasada" : "pantallas pasadas"} · ${q.vidas} ${q.vidas === 1 ? "vida" : "vidas"}<br>${k} dulces recogidos`; } else d.innerHTML = `<b>Partida ${r + 1}</b>Empezar de nuevo`;
    b.onclick = () => { son("feliz"); D.ult = r; if (q) { G = q; graba(); entraPartida(); } else { G = NUEVA(); pintaMenu(true); } };
    if (q) { const x = document.createElement("button"); x.className = "borra"; x.ariaLabel = `Borrar la partida ${r + 1}`; x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>'; x.onclick = () => { f.innerHTML = `<div class="seguro"><b>¿Borrar la partida ${r + 1}?</b><div class="par"><button class="sec" style="background:#fff">No</button><button class="pri" style="min-height:52px">Sí, borrar</button></div></div>`; const [no, si] = f.querySelectorAll("button"); no.onclick = pintaPartidas; si.onclick = () => { D.partidas[r] = null; if (D.ult === r) G = NUEVA(); graba(); pintaPartidas(); }; no.focus(); }; f.append(x); }
    c.append(f); if (q) q.isla === 1 || q.isla && q.quien ? icono(cv, "princesa", q.saborp) : icono(cv, "osito", SAB[q.sabor][1]); else lienzoF(cv, g => { g.strokeStyle = "#C9BBB2"; g.lineWidth = 5; g.lineCap = "round"; g.setLineDash([2, 9]); g.stroke(el(0, 0, 23)); g.setLineDash([]); g.stroke(tr("M-9 0H9M0-9V9")); });
  });
}
function pintaSabores() {
  const pr = conPrin(G.isla), c = $("sabores"); $("tSab").textContent = pr ? "¿De qué sabor es la princesa?" : "¿De qué sabor es Gomi?"; c.className = pr ? "seis" : ""; c.innerHTML = "";
  (pr ? SABP : SAB).forEach(([n, v], i) => { const b = document.createElement("button"), cv = document.createElement("canvas"), es = i === (pr ? G.saborp : G.sabor); b.append(cv, n); b.ariaPressed = es; b.onclick = () => { G[pr ? "saborp" : "sabor"] = i; pintaSabores(); son("feliz"); if (conMando) c.children[i].focus(); }; c.append(b); icono(cv, pr ? "princesa" : "osito", v, ...(pr ? [es] : [0, 0, es])); });
}
function entraPartida() {
  if (!G.intro) { G.intro = true; graba(); return cuento([["palacio", 0, 4], ["fuerte", 5, 5], ["secuaces", 6, 6], ["palacio", 7, 7]], "historia", entraPartida); }
  if (G.hecho[18] && !G.isla2) return giro();
  if (G.isla2 && !G.visto) { G.visto = true; graba(); return cuento([["secuaces", 24, 24]], "noche", entraPartida); }
  if (G.hecho[42] && !G.isla3) return robo();
  if (G.isla3 && !G.visto3) { G.visto3 = true; graba(); return cuento([["secuaces", 33, 33]], "noche", mapa); }
  mapa();
}
$("aMapa").onclick = () => { D.partidas[D.ult] = G; graba(); entraPartida(); };
$("aPartidas").onclick = () => { if (D.partidas[D.ult] === G) graba(); pintaMenu(false); }; $("aPortada").onclick = () => menu(true); $("aIsla").onclick = () => zarpa(otraIsla(1)); $("aQuien").onclick = cambiaQuien;
$("cSeguir").onclick = () => C.sigue(); $("cSaltar").onclick = () => { const q = C.pag, i = q.findIndex((x, k) => k > C.i && x.fin); i > 0 && i < q.length ? (C.i = i - 1, C.sigue()) : C.salta(); };
$("sSeguir").onclick = despierta; $("aSeguir").onclick = mapa; $("ySeguir").onclick = sigue; $("kAbrir").onclick = compruebaCodigo; $("kVolver").onclick = cierraCodigo;
$("lienzo").addEventListener("click", () => { if (est === "cuento" && C.t > .4) C.sigue(); });

/* ── Mando ── Como en Chary Fighter: cruceta o palanca, A acepta y salta, B vuelve o se baja de Burgi, X e Y comen o abren, Start pausa */
var conMando = false, pad = {}, padRep = 0, padMueve = 0, padSalta = false, padEst = "", padT = 0;
function quitaMando() { if (conMando) { conMando = false; document.body.classList.remove("conmando"); } }
function mando(dt) {
  const b = {}; for (const m of navigator.getGamepads?.() || []) if (m && m.connected) {
    const q = n => m.buttons[n] && m.buttons[n].pressed, x = m.axes[0] || 0, y = m.axes[1] || 0;
    if (q(14) || x < -.45) b.iz = 1; if (q(15) || x > .45) b.de = 1; if (q(12) || y < -.55) b.ar = 1; if (q(13) || y > .55) b.ab = 1;
    if (q(0)) b.ok = 1; if (q(1)) b.no = 1; if (q(2) || q(3)) b.xy = 1; if (q(9)) b.pausa = 1; if (q(4) || q(5) || q(6) || q(7)) b.lr = q(4) || q(6) ? -1 : 1;
  }
  const antes_ = pad; pad = b; const nuevos = Object.keys(b).filter(k => !antes_[k]);
  if (nuevos.length) { audio(); if (!conMando || tactil) { conMando = true; document.body.classList.add("conmando"); if (tactil) { tactil = false; mide(); $("mandos").hidden = true; } enfoca(); } }
  const d = b.iz ? -1 : b.de ? 1 : 0;
  if (est === "juega") {
    padEst = est;                                                // solo toca lo que mueve el mando, para no estorbar al teclado
    if (d || padMueve) { man.izq = d < 0; man.der = d > 0; padMueve = d; }
    if (padSalta && !b.ok) { man.salta = false; padSalta = false; }
    for (const k of nuevos) {
      if (k === "pausa") return pausa();
      if (k === "ok") { man.salta = man.pulsa = padSalta = true; }
      else if (p.monta) { if (k === "xy") man.come = true; else if (k === "no") man.baja = true; }
      else if (cerca && (k === "ar" || k === "xy")) usa();
    }
    return;
  }
  if (est !== padEst) { padEst = est; padT = 0; } padT += dt;
  padMueve = 0; padSalta = false; const dir = ["iz", "de", "ar", "ab"].filter(k => b[k]); if (dir.some(k => nuevos.includes(k))) padRep = .42; else if (dir.length && (padRep -= dt) <= 0) { padRep = .2; nuevos.push(dir[0]); }
  for (const k of nuevos) { const e = est; if (padT < .6 && (k === "ok" || k === "pausa") && ["amigo", "siesta", "meta", "ayuda"].includes(e)) continue; padMenu(k); if (est !== "juega" && est !== "cuento") enfoca(); if (est !== e) return; }
}
const capaVista = () => document.querySelector(".capa:not([hidden])"), botones_ = c => [...c.querySelectorAll("button")].filter(b => b.offsetParent && !b.disabled);
function enfoca() { const c = capaVista(); const a = document.activeElement; if (!c || est === "juega" || a !== c && c.contains(a) && a.offsetParent) return; (botones_(c).find(b => b.ariaPressed === "true") || botones_(c).find(b => b.matches(".pri,.ir")) || botones_(c)[0])?.focus({ preventScroll: true }); }
function padMenu(k) {
  const v = { iz: [-1, 0], de: [1, 0], ar: [0, -1], ab: [0, 1] }[k];
  if (est === "mapa") { if (v) flecha(...v); else if (k === "ok" || k === "pausa") entraMundo(); else if (k === "no") menu(true); else if (k === "lr" && G.isla2) zarpa(otraIsla(pad.lr || 1)); else if (k === "xy" && G.isla === 2) cambiaQuien(); return; }
  if (est === "cuento") { if (k === "ok") C.sigue(); else if ((k === "no" || k === "pausa") && !$("cSaltar").hidden) $("cSaltar").click(); return; }
  if (est === "codigo") { if (k === "no") return cierraCodigo(); const t = { iz: "ArrowLeft", de: "ArrowRight", ar: "ArrowUp", ab: "ArrowDown", ok: "Enter", pausa: "Enter" }[k]; if (t) teclaCodigo({ code: t, preventDefault() {} }); return; }
  if (est === "pausa" && (k === "no" || k === "pausa")) return sigue();
  const c = capaVista(); if (!c) return; const a = document.activeElement;
  if (k === "no") { const s = c.querySelector(".seguro button"); if (s) { s.click(); enfoca(); } else if (est === "menu" && !$("hSab").hidden) { $("aPartidas").click(); enfoca(); } return; }
  if (!c.contains(a) || a === c || !a.offsetParent) return enfoca();
  if (k === "ok" || k === "pausa") { return a.click(); }
  if (!v) return; const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let mejor = null, m = 1e9;          // el botón más cercano en esa dirección
  for (const o of botones_(c)) { if (o === a) continue; const q = o.getBoundingClientRect(), dx = Math.max(q.left - cx, 0, cx - q.right), dy = Math.max(q.top - cy, 0, cy - q.bottom), av = v[0] ? (q.left + q.width / 2 - cx) * v[0] : (q.top + q.height / 2 - cy) * v[1]; if (av < 8 || (v[0] ? q.bottom < r.top + 4 || q.top > r.bottom - 4 : q.top < r.bottom - 4 && q.bottom > r.top + 4)) continue; const s = av + (v[0] ? dy : dx) * 3; if (s < m) { m = s; mejor = o; } }
  if (mejor) { mejor.focus(); mejor.scrollIntoView({ block: "nearest" }); son("toca"); }
}
addEventListener("gamepaddisconnected", () => { if (conMando && est === "juega") pausa(); });

ponIsla(G.isla); mide(); pintaSon(); menu(); requestAnimationFrame(bucle);
