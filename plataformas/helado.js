"use strict";
/* ───────── La isla del helado y las casitas de cada isla ─────────
   Datos y dibujos propios. Los sprites salen de la versión de Super Nintendo (figuras3.js); mundos.js explica las medidas. */
const DULCE = ["caramelo", "patata", "helado"], PREMIO = ["piruleta", "oro", "oroh"], VIDA = ["esponjita", "batido", "copah"];      // lo que se recoge en cada isla
const dulceDe = m => m.casa ? "moneda" : DULCE[m.isla];
const I3 = { isla2: true, isla: 2, malo: "e3_cucurucho", vuela: "e3_cereza", salta: "e3_cubito", din: "d3_bandeja" };
const conPrin = i => i === 1 || i === 2 && !!G.quien;               // en la isla del helado se puede cambiar de personaje

for (const n in FIG) if (FIG[n].mu) FIG[n].p = PAL_MUEBLE;

/* ── Piezas nuevas ── */
Object.assign(PZ, {
  polera: [15, (x, o, g) => { o.S(x, 3); o.M(x + 3.6, 2.4, 2, 0, 1.6, 4); o.M(x + 6.4, 4.4, 2, 0, -1.6, 4); o.S(x + 9, 2.4, 5); o.S(x + 12, 3); o.C(x + 3.9, 5, 1); o.C(x + 6.7, 6, 1); o.C(x + 9, 5, 2); o.C(x + 12, 2, 2); if (g) o.G(x + 9.6, 8); }],
  flanes: [14, (x, o, g) => { o.S(x, 14); o.B(x + 2.4, 2); o.P(x + 4.6, 6.4, 3); o.B(x + 9, 2); o.P(x + 11, 7, 2.6); o.C(x + 4.6, 6.4, 3); o.C(x + 11, 7, 2); o.C(x + 5, 2, 3); o.E(x + 5, 2, 3); if (g) o.G(x + 7.6, 9); }],
  zigzag: [17, (x, o, g) => { o.S(x, 17); o.P(x + 2, 4.6, 3); o.P(x + 6, 7, 3); o.P(x + 10, 4.6, 3.4); o.C(x + 2, 4.6, 3); o.C(x + 6, 7, 3); o.C(x + 10, 4.6, 3); o.BQ(x + 14, 5, 2, "01"); o.E(x + 4, 2, 8); if (g) o.G(x + 7, 9.6); }],
  remolino: [16, (x, o, g) => { o.S(x, 2.6); o.N(x + 5.4, 4.2, 1.8, 2, 6); o.M(x + 9, 3, 2, 2, 0, 5); o.S(x + 13, 3); o.C(x + 5.4, 4.6, 2); o.C(x + 9.6, 4.2, 3); o.C(x + 13.4, 2, 2); if (g) o.G(x + 6, 8); }],
  toboganes: [15, (x, o, g) => { o.S(x, 2.6); o.Q(x + 3, 4, 3.5, 90); o.Q(x + 7.6, 3, 3.5, 100); o.S(x + 12, 3); o.C(x + 3.2, 4, 3); o.C(x + 7.8, 3, 3); o.L(x + 6.7, .5, 5.4); o.C(x + 12.5, 2, 2); if (g) o.G(x + 8, 6.2); }],
});
/* ── Los 18 mundos ── */
const h3_ = (nombre, piezas, fondo, cielo, suelo, agua, adornos, malo, k) => m2_(nombre, piezas, fondo, cielo, suelo, agua, adornos, malo, { ...I3, malo, color: "#FFD6E8", musica: "helado", ...k });
const HELADOS = [
  h3_("La pradera de fresa", "llano cajas* burgi_nueva altura* rio cajas2 meta_vol terraza flanes* cajas", "h_fresas", ["#8AD0F8", "#FFD6EC", "#FFF6E8"], s2_("barquillo", "#FF9CC4", "#EDBE7E", "#C98A4A", "#FFFFFF", "oblea"), ["#E83868", "#FF9CB8"], ["hconofresa", "harbolfresa", "hpolorosa"], "e3_cucurucho", { din: "d3_galleta" }),
  h3_("El camino de cucuruchos", "cajas llano* flanes comilona meta_vol zigzag* cajas2 palillar* escalera", "h_conos", ["#5CC7F0", "#B4E8FA", "#FFF6E0"], s2_("galleta", "#FFE08A", "#E0A860", "#8A4A2A", "#FF7FAE", "oblea"), ["#6B3420", "#B87850"], ["hconovainilla", "hconofresa", "hgalleta"], "e3_tarrina", { din: "d3_galleta" }),
  h3_("El bosque de polos", "terraza* rio cajas polera* meta_vol altura escalera cajas2 palillar* llano", "h_polos", ["#5CC7F0", "#B4E8FA", "#FFF6E0"], s2_("capas", "#6CC8EE", "#FFD0E2", "#FFF1A8", "#FFFFFF", "polo"), ["#E83868", "#FF9CB8"], ["hpoloazul", "hpolorosa", "hpololima"], "e3_polo", { din: "d3_polo" }),
  h3_("El río de granizado", "barca* llano isletas* cajas2 meta_vol burgi_nueva remolino dos_barcas* cajas", "h_granizado", ["#5CC7F0", "#B4E8FA", "#FFF6E0"], s2_("hielo", "#9BE86C", "#CFEFFA", "#8FCBE8", "#FFFFFF", "hielo"), ["#7CC840", "#D4F49A"], ["hgranizado", "hhielo", "hpololima"], "e3_granizado", { din: "d3_tempano" }),
  h3_("La playa de los helapiés", "escalera* cajas2 muralla* flanes meta_vol comilona muelle polera* rio cajas", "h_pies", ["#FF9A7A", "#FFC98A", "#FFF1C9"], s2_("galleta", "#FF9CB0", "#F2D2A0", "#C98A4A", "#FFFFFF", "nata"), ["#3CA8E0", "#C0F0FF"], ["hpie", "hsombrilla", "hpie"], "e3_pie", { din: "d3_polo", musica: "helado2" }),
  h3_("Las colinas de vainilla", "zigzag vuelo* cajas palillar meta_vol isletas* noria muelle cajas2 altura*", "h_vainilla", ["#5CC7F0", "#B4E8FA", "#FFF6E0"], s2_("barquillo", "#FFE08A", "#EDBE7E", "#C98A4A", "#8A4A2A", "oblea"), ["#6B3420", "#B87850"], ["harbolvainilla", "hconovainilla", "hgalleta"], "e3_corte", { din: "d3_galleta" }),
  h3_("El valle de menta", "terraza* galletas vuelo muralla* meta_vol saltarinas cajas2 doble* remolino llano", "h_mentas", ["#5CC7F0", "#B4E8FA", "#FFF6E0"], s2_("pepitas", "#8AE0C0", "#8A5A3C", "#5A3420", "#6B3420", "menta"), ["#6B3420", "#B87850"], ["harbolmenta", "hconomenta", "harbolmenta"], "e3_menta", { din: "d3_bandeja", vuela: "e3_copo", musica: "helado2" }),
  h3_("El lago de nata", "dos_barcas* cajas palillos_altos remolino meta_vol noria* comilona ascensor* cajas2 llano", "h_copas", ["#8AD0F8", "#FFD6EC", "#FFF6E8"], s2_("capas", "#FFF6EC", "#FFC6DB", "#C89878", "#F0304F", "nata"), ["#F5E6D8", "#FFFFFF"], ["hcopa", "htarrina", "hconofresa"], "e3_copa", { din: "d3_nata" }),
  h3_("La cueva de carámbanos", "galletas saltarinas polera* meta_vol palillos_altos* toboganes cajas2 ascensor* muralla", "h_cuevah", ["#32588E", "#32588E", "#32588E"], s2_("hielo", "#C4ECFC", "#7AB4E4", "#4F8FC8", "#FFFFFF", "hielo"), ["#3CA8E0", "#C0F0FF"], ["hhielo", "hmuneco", "hhielo"], "e3_polo", { din: "d3_tempano", vuela: "e3_copo", hielo: true, musica: "cueva" }),
  h3_("La tarta helada", "escalera flanes* muralla vuelo meta_vol polera* cajas2 muelle palillar* cadena", "h_tarta", ["#8AD0F8", "#FFD6EC", "#FFF6E8"], s2_("capas", "#FFFDF6", "#FFB3D1", "#FFE8A8", "#F0304F", "choco"), ["#E83868", "#FF9CB8"], ["htarrina", "hconofresa", "hcopa"], "e3_corte", { din: "d3_nata", musica: "helado2" }),
  h3_("El mar de icebergs", "barca isletas vuelo* dos_barcas meta_vol altura* remolino pozos* cajas2 cajas", "h_icebergs", ["#14183C", "#2C3A7C", "#6C5CB0"], s2_("hielo", "#C4ECFC", "#7AB4E4", "#4F8FC8", "#FFFFFF", "hielo"), ["#3CA8E0", "#C0F0FF"], ["hmuneco", "habeto", "hhielo"], "e3_granizado", { din: "d3_tempano", vuela: "e3_copo", hielo: true }),
  h3_("La heladería gigante", "cinta zigzag* cajas2 toboganes* meta_vol comilona doble cinta palillar* cajas", "h_heladeria", ["#FFF1E4", "#FFF1E4", "#FFF1E4"], s2_("azulejo", "#F2DDE6", "#FFF1F6", "#FFC6DB", "#FFFFFF", "metal"), ["#E83868", "#FF9CB8"], ["hcopa", "hgranizado", "htarrina"], "e3_tarrina", { din: "d3_bandeja", musica: "helado2" }),
  h3_("El huerto de sorbetes", "saltarinas galletas vuelo* pozos* meta_vol flanes cadena doble* palillar cajas2", "h_sorbetes", ["#FF9A7A", "#FFC98A", "#FFF1C9"], s2_("pepitas", "#F8A040", "#FFE29A", "#F0B84A", "#FFFFFF", "polo"), ["#7CC840", "#D4F49A"], ["harbolvainilla", "hpololima", "harbolmora"], "e3_sandwich", { din: "d3_polo" }),
  h3_("La fábrica de helados", "cinta toboganes dos_barcas* noria meta_vol palillos_altos* pozos cajas2 cinta* llano", "h_fabrica", ["#E4E0F0", "#E4E0F0", "#E4E0F0"], s2_("azulejo", "#F2DDE6", "#FFF1F6", "#FFC6DB", "#FFFFFF", "metal"), ["#3CA8E0", "#C0F0FF"], ["hgranizado", "hfarolh", "htarrina"], "e3_bombon", { din: "d3_bandeja", vel: 1.1, musica: "helado2" }),
  h3_("El volcán de chocolate", "saltarinas pozos* muralla polera meta_vol toboganes* cadena doble* cajas2 galletas", "h_volcanh", ["#FF9A7A", "#FFC0A0", "#FFE8D0"], s2_("choco", "#8A4A2A", "#A8623C", "#6B3420", "#FF9CC4", "choco"), ["#6B3420", "#B87850"], ["hgalleta", "hconovainilla", "harbolvainilla"], "e3_bombon", { din: "d3_galleta", musica: "cueva" }),
  h3_("La ciudad helada", "doble cinta* vuelo muralla* meta_vol norias cajas2 cadena comilona* pozos", "h_ciudadh", ["#14183C", "#2C3A7C", "#6C5CB0"], s2_("galleta", "#E6F4FF", "#5868AC", "#3C4A8C", "#9ADCF5", "metal"), ["#7C5CD0", "#C8B4FF"], ["hfarolh", "hmuneco", "habeto"], "e3_sandwich", { din: "d3_bandeja", vuela: "e3_copo", vel: 1.2 }),
  h3_("El planeta de helado", "isletas* remolino saltarinas norias meta_vol altura* cadena zigzag pozos* cajas2", "h_planetas", ["#0E1038", "#2A2468", "#5A3C8A"], s2_("pepitas", "#C0A0F0", "#7C68B8", "#54448C", "#FFE08A", "nata"), ["#7C5CD0", "#C8B4FF"], ["harbolmora", "hconomenta", "hhielo"], "e3_menta", { din: "d3_galleta", vuela: "e3_copo", g: 0.6, musica: "cueva" }),
  h3_("La torre de cucuruchos", "pozos norias* palillos_altos cadena meta_vol muralla* polera doble cajas2 palillar*", "h_torres3", ["#F07A98", "#FFB08A", "#FFE8B8"], s2_("barquillo", "#F07AA8", "#D99A5A", "#A8642A", "#FFE08A", "oblea"), ["#E83868", "#FF9CB8"], ["hconofresa", "hconovainilla", "hconomenta"], "e3_cucurucho", { din: "d3_bandeja", vel: 1.25, musica: "helado2" }),
];
const CAST3 = [
  castillo_("El castillo de nata", "El yeti de nata", 0, "#F4F8FF", suelo_("#FFFFFF", "#FFFFFF", "#C4DCF0", "#F0304F", "#9CBCDC"), ["#8AB4DC", "#E6F4FF"], ["#A4C0DC", "#90AECC", "#FFFFFF"], ({ S, C, E, K, V, M, L, BQ, PI }) => {
    S(0,12); C(4,2,4); BQ(5,5,3,"030"); E(8,2,3); M(12.8,2.4,2,0,2,4); S(15.6,3,4.6); C(15.8,4.6,2); S(18.6,10.4); PI(22,2,4); C(22,2,4); L(29.9,.5,4);
    S(31,23); K(32,2); V(34,2); C(36,2,3); E(37,2,4); }, { ...I3, malo: "e3_copa", vuela: "e3_copo", din: "d3_nata" }),
  castillo_("El castillo de barquillo", "El cucurucho volador", 1, "#FFD0E2", suelo_("#FF9CC4", "#FFD3E4", "#EDBE7E", "#FFFFFF", "#C98A4A"), ["#E83868", "#FF9CB8"], ["#DDB07A", "#C99A60", "#FFF1C9"], ({ S, P, C, E, K, V, R, U, B, BQ }) => {
    S(0,9); C(4,2,3); R(9.8,2.8,1.8); R(12.4,3.6,1.8); C(10,2.8,1); C(12.6,3.6,1); S(15.4,12); BQ(17,5,3,"030"); U(17,4,5); C(17,2,4); B(21,2); P(23,7,3); C(23,7,3); E(22.6,2,3);
    S(28.4,5,4); C(29.4,4,3); S(34.5,19); K(35.5,2); V(37,2); C(39,2,3); }, { ...I3, malo: "e3_cucurucho", din: "d3_galleta" }),
  castillo_("El castillo de menta", "La bola de menta", 2, "#C4F4E2", suelo_("#8AE0C0", "#D6FAEE", "#8A6A58", "#6B3420", "#6B4A3A"), ["#6B3420", "#B87850"], ["#7CB8A8", "#68A494", "#D6FAEE"], ({ S, C, E, K, V, Q, L, BQ, PI }) => {
    S(0,10); BQ(4,5,4,"0310"); C(4,2,4); E(6,2,3); S(10,3,3.4); S(13,6,5); PI(14,5,4); C(14,5,4); S(19,3,3); L(22.4,.5,4); S(23.4,2.6); Q(26.6,3,4.4,90); C(27,3,3);
    S(32,22); K(33,2); V(35,2); C(37,2,4); }, { ...I3, malo: "e3_menta", vuela: "e3_copo", din: "d3_bandeja" }),
  castillo_("El castillo de granizado", "La máquina de granizado", 3, "#B4E4FC", suelo_("#5CC0F0", "#C4F0FC", "#C0A0E0", "#FFFFFF", "#9C7CC4"), ["#2E7AC4", "#9ADCF5"], ["#9C8CC8", "#8878B4", "#C4F0FC"], ({ S, C, E, K, V, N, L, BQ, PI }) => {
    S(0,7); C(3,2,3); N(10,4.4,1.9,2,6); C(9.6,4.4,2); S(13.8,4,3); C(14,3,3); S(19,14); BQ(21,5,3,"030"); E(22,2,4); PI(28,2,3); C(28,2,3); L(33.5,.5,5);
    S(34.8,19); K(36,2); V(38,2); C(40,2,3); }, { ...I3, malo: "e3_granizado", din: "d3_tempano" }),
  castillo_("El castillo de Don Heladio", "Don Heladio", 4, "#FFD0E2", suelo_("#F07AA8", "#FFD0E2", "#7C8CD0", "#FFE08A", "#5F6EB4"), ["#3CA8E0", "#C0F0FF"], ["#6C7CC0", "#5A68A8", "#FFD0E2"], ({ S, C, K, V, N, L, BQ, PI }) => {
    S(0,8); C(4,2,3); N(10.6,4,1.8,2,6); C(10.6,4,2); S(14.6,14.4); BQ(17,5,3,"030"); PI(22,2,6); C(22,2,6); L(30,.5,5); S(31.5,22); K(34,2); V(36,2); V(38,2); C(40,2,4); }, { ...I3, malo: "e3_bombon", vuela: "e3_copo", din: "d3_bandeja", vel: 1.2 }),
];

/* ── Las casitas ── Las habitaciones vienen de figuras3.js, en píxeles de la web. Una puerta con número lleva ese dibujo de SIMB; con letra es un mueble con pasadizo */
function casa_(nombre, isla, c) {
  const q = CASAS[c];
  return { ...MUNDOS[3], nombre, isla, color: isla === 1 ? "#FFE2A8" : "#D6F0FF", musica: "casa", marco: isla === 1 ? ["#B9702A", "#CC8440"] : ["#4F86BE", "#6BA2D6"], piso: q.suelo, faldon: q.faldon, haz({ H, n }) {
    const par = {}; for (const s of q.s) {
      const x0 = H(s.n, s.w, ...s.c) * T; for (const [x, y, w, no] of s.p) n.plat.push({ x: x0 + x, y, w, dx: 0, dy: 0, tipo: no ? "nada" : "estante" + c });
      for (const [f, x, y, k] of s.m) n.muebles.push({ tipo: "fig", x: x0 + x, y, v: [f, k] });
      for (const [x, y, clave, d] of s.d) { const a = { x: x0 + x, y, ab: 0, tipo: clave === "x" ? "salida" : typeof d === "number" ? "puerta" : d, s: typeof d === "number" ? d : 3, hielo: q.hielo }; n.puertas.push(a); if (clave !== "x") { const b = par[clave]; if (b) { a.a = b; b.a = a; const k = typeof a.s === "number" && a.tipo === "puerta" ? a.s : b.s; a.s = b.s = k; } else par[clave] = a; } }
      for (const [x, y, k, a, b, h] of s.a) n.abre.push({ tipo: a, otra: b, alto: h * 2.5, x: x0 + x, y, k, ab: 0 });
      const cosa = (tipo, [x, y]) => n.cosas.push({ tipo, x: x0 + x, y, col: 0, f: 3, fase: x / 96, ok: false }); s.x.forEach(v => cosa("caramelo", v)); if (s.o) cosa("piruleta", s.o);
    }
  } };
}
MUNDOS.push(...HELADOS, CAST3[4][0], ...CAST3.slice(0, 4).map(c => c[0]), CAST3[4][1], ...CAST3.slice(0, 4).map(c => c[1]), casa_("Tu casita de pan", 1, "j"), casa_("Tu casita de helado", 2, "q"));
// 52-69 helado · 70 Don Heladio · 71-74 castillos · 75-79 sus patios · 80 casita de pan · 81 casita de helado
MUNDOS.forEach((m, i) => { m.isla ??= i > 23 ? 1 : 0; if (m.tipo === "castillo") m.patio = i + 5; });

/* ── Mapas ── En orden, un número negativo es un viaje: -1 a las chuches, -2 a la hamburguesa, -3 al helado */
ISLAS[0].orden[19] = -2; Object.assign(ISLAS[0], { casita: 0 });
Object.assign(ISLAS[1], { orden: [...rep_(24, 47), -1, 80, -3], casita: 24 }); ISLAS[1].nodos[0] = [116 * k2_, 246 * k2_]; ISLAS[1].nodos[1] = [172 * k2_, 254 * k2_]; ISLAS[1].nodos[2] = [250 * k2_, 246 * k2_]; ISLAS[1].nodos[3] = [340 * k2_, 254 * k2_];
ISLAS[1].nodos[23] = [14 * k2_, 274 * k2_]; ISLAS[1].nodos.push([56 * k2_, 250 * k2_], [492 * k2_, 274 * k2_]);
ISLAS[1].caminos = ISLAS[1].caminos.filter(c => c[1] !== 23).concat([[24, 0, 4 * k2_], [24, 23, 3 * k2_, 3], [4, 25, 4 * k2_, 3]]);
ISLAS.push({ orden: [...rep_(52, 75), -2, 81], dragon: 18, sec: 19, barco: 23, casita: 24, cual: "helado", ante: 17, nodos: NODOS3_[0].map(([x, y]) => [x * k2_, y * k2_]), caminos: NODOS3_[1].map(([a, b, d, k]) => [a, b, d * k2_, b === 23 ? 3 : k || 0]) });
const ISLA_N = ["las chuches", "la hamburguesa", "el helado"], ISLA_D = ["de las chuches", "de la hamburguesa", "del helado"];
const HITO_C = ["ad_hconofresa", "ad_hconovainilla", "ad_hpolorosa", "ad_hgranizado", "ad_hpie", "ad_harbolvainilla", "ad_harbolmenta", "ad_hcopa", "ad_hhielo", "ad_htarrina", "ad_hmuneco", "e3_tarrina0", "ad_hpololima", "e3_bombon0", "ad_hgalleta", "ad_hfarolh", "oroh", "e3_sandwich0"];

/* ── La historia ── */
HISTORIA.push("Llegó el verano y hacía mucho calor.", "¿Y si vamos todos a tomar un helado?", "Pero en la heladería no quedaba ni uno.", "¡Alguien había robado todos los helados del mundo!", "Buscaron pistas: un gorro de heladero y gotas de helado de mora…", "¡Había sido Don Heladio, el heladero malvado!",
  "Se los llevaba todos a la isla del helado, solo para él.", "Gomi y la princesa cogieron un avión ¡y volaron tras él!", "Don Heladio tiene 4 ayudantes. Cada uno guarda un número secreto.",
  "Don Heladio se echó a llorar: nadie le invitó nunca a tomar un helado.", "Pidió perdón y devolvió todos los helados del mundo.", "Gomi y la princesa le perdonaron. ¡Ya eran amigos!", "Y lo celebraron con ¡un gran banquete de helado!");
function robo() { cuento([["familia", "¿Fin?"], ["familia", 25, 26], ["tienda", 27, 30], ["viaje", 31, 31], ["avion", 32, 32]], "historia", () => { G.isla3 = 1; G.nodos[G.isla] = G.nodo; G.isla = 2; G.nodo = 24; G.quien = 0; graba(); entraPartida(); }); }
const aH = (x, y, pose, giro) => en(x + 32, y, 1, giro, g => pegaF(g, "heladio" + pose, 1, { oy: 0, borde: 2 })), aC = (x, y, pose, giro) => en(x, y, .44, giro, g => cucuF(g, pose));
function actores3(q, t) {
  const S = Math.sin, a = v => v * TAU / 256, s = S(a(t * 8)) * 8, s2 = S(a(t * 8 + 128)) * 8, h = t >> 3 & 1, anda = t * .25, mal = s => Math.max(0, s), bebes = (x0, sin) => [62, 78, 160, 176, 46, 30].forEach((x, i) => en(x + 8 + x0, 184 - mal(S(a(t * 8 + i * 90)) * 5), .26, x0 ? 0 : i & 1, g => PINTA.osito(g, SAB[[0, 2, 3, 1, 4, 0][i]][1], 0, 0, true))), moras = (x, n) => { for (let i = 0; i < n; i++) { X.fillStyle = "#9A7CF0"; X.fill(el(x + i * 16, 182, 5, 1.8)); X.fillStyle = "#DCD0FF"; X.fill(el(x - 1.5 + i * 16, 181.4, 1.8, .6)); } };
  if (q === 25) { aP(94, 152 - mal(s), 1); aG(128, 152 - mal(s2), 0, 1, { feliz: 1 }); aB(214, 184, (t & 63) < 8 ? 7 : 0, 1); bebes(0); cada(32, 127, 130); }
  else if (q === 26) { const x = Math.max(0, t - 60); if (x < 260) { aP(94 + x, 152 - (x ? 0 : mal(s)), 1, 0, x ? anda : 0); aG(128 + x, 152, x ? anda : 0, 0, { feliz: !x }); bebes(x); } aB(214, 184, (t & 63) < 8 ? 7 : 0, 1); }
  else if (q === 27) { const x = Math.min(100, t), an = x < 100 ? anda : 0; aG(x - 10, 152 - (t > 110 && t < 142 ? mal(s) : 0), an, 0, { aire: x < 100 ? 0 : 1 }); aP(x - 46, 152, 0, 0, an); }
  else if (q === 28) { aG(90, 152 - mal(s), 0, 0, { aire: 1 }); aP(54, 152 - (t & 32 ? mal(s2) : 0)); }
  else if (q === 29) { const x = Math.min(138, 90 + t / 2), an = x < 138 ? anda : 0; moras(212, 3); aF("gorro", 176, 152); aG(x, 152, an); aP(x - 36, 152, 0, 0, an); if ((t & 63) === 40) cada(64, 192, 160, ["#FFD23F", "#fff"]); }
  else if (q === 30) { const x = Math.max(172, 256 - t), y = 54 + s / 2; aF("congelador", x + 16, y + 63); aH(x, y, h); aG(102, 152 - (t & 32 ? mal(s) : 0), 0, 0, { aire: 1 }); aP(66, 152); }
  else if (q === 31) { const x = Math.min(120, t - 64), y = 40 + s / 2; aF("congelador", x + 16, y + 63); aH(x, y, h, 1); }
  else if (q === 32) { const x = Math.min(96, t * 2 - 64), y = 84 + s / 2; en(x + 18, y + 31, .36, 0, g => princesaD(g, 0, 0, 1)); en(x + 41, y + 31, .36, 0, g => PINTA.osito(g, SAB[G.sabor][1], 0, 0, t & 64)); aF("avion", x, y); cada(16, x - 4, y + 36, ["#fff", "#FFD0E2"]); }
  else if (q === 33) for (let i = 0; i < 4; i++) en(32 + i * 64, 184 - mal(S(a(t * 4 + i * 64)) * 12), .95, i < 2, g => pegaF(g, `jefeh${i}0`, 1, { oy: 63, borde: 2 }));
  else if (q === 34) { aH(176, 120 + (t & 16 ? 1 : 0), 3); const k = t / 40 % 1; for (const d of [-1, 1]) { X.fillStyle = "#6FD0F0"; X.fill(el(204 + d * (6 + k * 12), 152 + k * 26, 1.8, 2.6)); } aG(70, 152, 0); aP(34, 152); }
  else if (q === 35) { aH(184, 120 - mal(s) / 2, 4); for (let i = 0; i < 3; i++) if (t > 20 + i * 24) { una(21 + i * 24, "c" + i, 96 + i * 34, 160); aF("congelador", 80 + i * 34, 152); } aG(40, 152 - mal(s2), 0, 0, { feliz: 1 }); aP(6, 152 - mal(s), 1); }
  else if (q === 36) { aH(148, 120 - mal(s) / 2, 4); aC(44, 184, h); aP(72, 152 - mal(s), 1); aG(108, 152 - mal(s2), 0, 0, { feliz: 1 }); cada(32, 140, 110); }
  else { aC(36, 184 - mal(s2) / 2, h); aH(144, 80 - mal(s) / 4, 4); aP(66, 112 - mal(s) / 2, 1); aG(112, 112 - mal(s2) / 2, 0, 0, { feliz: 1 }); en(96, 184, 1, 0, g => pegaF(g, "banquete", 1, { borde: 0 })); en(160, 184, 1, 0, g => pegaF(g, "banquete", 1, { borde: 0 })); for (let i = 0; i < 4; i++) en(206 + i * 14, 184 - mal(S(a(t * 8 + i * 90)) * 5), .26, 1, g => PINTA.osito(g, SAB[i][1], 0, 0, true)); cada(16, Math.random() * 256, 20 + Math.random() * 60); }
}

/* ── Cucu, el caracol de helado ── */
function cucuF(g, pose = 0) {
  const e = { 1: 1.5, 2: -1.5, 3: 1 }[pose] || 0, b = { 3: -2, 7: 3, 1: -1 }[pose] || 0, hx = 9 + e * .4, hy = -12 + b * .7;
  pegaF(g, "cucu" + pose, 2.3, { ox: 15, oy: 31, borde: 4 }); g.save(); g.scale(2.3, 2.3); g.lineCap = "round"; g.strokeStyle = CH; g.lineWidth = .9;
  for (const d of [-2, 4]) { const x = hx + d - .2, y = hy - 7.4 + b * .2; if (pose === 5) g.stroke(tr(`M${x - 1.6} ${y + .5}Q${x} ${y - 1.4} ${x + 1.6} ${y + .5}`)); else { g.fillStyle = "#fff"; g.fill(el(x, y, 2.1, 2.4)); g.stroke(el(x, y, 2.1, 2.4)); g.fillStyle = CH; g.fill(el(x + (pose === 6 ? 0 : .5), y + .2, pose === 6 ? .7 : 1.1, pose === 6 ? .8 : 1.5)); } }
  if (pose !== 4) g.stroke(tr(pose === 6 ? `M${hx + .6} ${hy + 2.6}Q${hx + 2.4} ${hy + 1.2} ${hx + 4.2} ${hy + 2.6}` : `M${hx + .4} ${hy + 1.6}Q${hx + 2.2} ${hy + 3.4} ${hx + 4.4} ${hy + 1.2}`)); g.fillStyle = "#FF93A5"; g.fill(el(hx - 2.6, hy + 1.2, 1.3, .9)); g.restore();
}

/* ── Plataformas y suelos ── */
function plat3(d, tipo, w) {
  if (tipo === "nada") return true;
  if (tipo.startsWith("d3_")) { d.save(); d.scale(w / 96, 1); pegaF(d, tipo, 3, { ox: 0, oy: .6, borde: 4 }); d.restore(); return true; }
  if (tipo === "estantej" || tipo === "estanteq") { const [a, b, c] = tipo === "estantej" ? ["#F2A541", "#FBC877", "#FFF1C9"] : ["#5CC0F0", "#C4ECFC", "#fff"]; pega(d, [[rr(0, 0, w, 20, 7), a], [rr(4, 2, w - 8, 7, 3), b]], 4); d.fillStyle = c; for (let x = 16; x < w - 10; x += 28) d.fill(el(x, 7, 3.4, 1.8)); return true; }
  const c = { oblea: "#F2C27B", polo: "#FF7FAE", hielo: "#9ADCF5", choco: "#8A4A2A", nata: "#FFF1DC", menta: "#7FD8BC" }[tipo]; if (!c) return false; const l = claro(c, .5), s = oscuro(c, .2);
  if (tipo === "oblea") { pega(d, [[rr(0, 0, w, 25, 4), c]]); let q = ""; for (let x = 10; x < w - 4; x += 20) q += `M${x} 2L${Math.min(w - 2, x + 18)} 23M${x} 2L${Math.max(2, x - 18)} 23`; raya(d, q, s, 2); caja(d, 3, 1, w - 6, 5, 2, l); }
  else if (tipo === "polo") { pega(d, [[rr(0, 0, w, 27, 13), s], [rr(0, 0, w, 21, 11), c]]); caja(d, 9, 3, w - 18, 5, 2, l); }
  else if (tipo === "hielo") { let q = `M0 0H${w}L${w - 6} 16`; const k = Math.max(2, Math.round(w / 26)); for (let i = 1; i < k; i++) { const x = w - 6 - i * (w - 12) / k; q += `L${x + (w - 12) / k / 2} 34L${x} 16`; } pega(d, [[tr(q + `L${6 + (w - 12) / k / 2} 32L6 16Z`), c]]); caja(d, 4, 2, w - 8, 6, 3, "#E6F9FF"); }
  else if (tipo === "choco") { pega(d, [[rr(0, 0, w, 26, 5), c]]); caja(d, 3, 2, w - 6, 5, 2, l); d.fillStyle = s; for (let x = 24; x < w - 8; x += 24) d.fillRect(x, 8, 3, 16); }
  else if (tipo === "nata") { const q = [[rr(0, 0, w, 20, 10), c]]; for (let x = 14; x < w - 8; x += 22) q.push([el(x, 17, 13, 10), s]); pega(d, q); caja(d, 0, 0, w, 20, 10, c); caja(d, 10, 3, w - 20, 5, 2, "#fff"); }
  else { const q = [[rr(0, 0, w, 20, 9), c]]; for (let x = 18; x < w - 12; x += 30) q.push([rr(x, 8, 11, 21, 5), c]); pega(d, q); caja(d, 8, 3, w - 16, 5, 2, l); d.fillStyle = "#5A3420"; for (let x = 28; x < w - 12; x += 34) d.fill(rr(x, 11, 7, 4, 1)); }
  return true;
}
function motivo3(g, s) {                                            // dibujo de 96x96 que se repite dentro del suelo; true si lo es
  const o = oscuro(s.masa, .14), l = claro(s.masa, .28), L = (d, c, w) => raya(g, d, c, w);
  if (s.tipo === "barquillo") { L("M-10-10L106 106M-10 38L58 106M38-10L106 58M106-10L-10 106M58-10L-10 58M106 38L38 106", o, 4); L("M-10-6L102 106M-10 42L54 106M42-10L106 54", l, 1.6); }
  else if (s.tipo === "galleta") { g.fillStyle = o; g.fillRect(0, 44, 96, 4); g.fillRect(0, 92, 96, 4); g.fillRect(0, 0, 4, 46); g.fillRect(48, 48, 4, 46); g.fillStyle = s.miga; for (const [x, y] of [[20, 22], [38, 22], [56, 22], [74, 22], [20, 70], [38, 70], [68, 70], [86, 70]]) g.fill(el(x, y, 2.8)); }
  else if (s.tipo === "capas") { g.fillStyle = l; g.fillRect(0, 32, 96, 32); g.fillStyle = s.miga; g.fillRect(0, 64, 96, 32); g.fillStyle = o; for (const y of [30, 62, 93]) g.fillRect(0, y, 96, 3); }
  else if (s.tipo === "choco") for (const x of [0, 48]) for (const y of [0, 48]) { caja(g, x + 2, y + 2, 44, 44, 5, l); caja(g, x + 5, y + 5, 41, 41, 4, s.masa); caja(g, x + 13, y + 13, 24, 24, 4, s.miga); }
  else if (s.tipo === "pepitas") for (const [x, y, a] of [[14, 12, .3], [62, 28, -.4], [34, 46, .8], [82, 62, .1], [18, 76, -.6], [56, 86, .5]]) { g.save(); g.translate(x, y); g.rotate(a); caja(g, -5, -3, 11, 7, 2, s.miga); g.restore(); }
  else if (s.tipo === "azulejo") { g.fillStyle = s.miga; g.fillRect(0, 0, 48, 48); g.fillRect(48, 48, 48, 48); g.strokeStyle = o; g.lineWidth = 2; g.strokeRect(0, 0, 48, 96); g.strokeRect(0, 0, 96, 48); }
  else return false; return true;
}
const CUBO3 = ["#FF8FB8", "#FFD0E2", "#EDBE7E"];
function caja3(g, k) {                                              // bloque de helado, o el de hielo donde está Cucu
  if (k) { pega(g, [[rr(1, 1, 46, 46, 7), "#9ADCF5"], [rr(5, 4, 38, 7, 3), "#F0FCFF"], [rr(6, 15, 36, 19, 9), "#3C7CB4"]], 4); for (const x of [16, 32]) { g.fillStyle = "#fff"; g.fill(el(x, 24, 5.4, 6)); g.fillStyle = CH; g.fill(el(x + 1.5, 25, 2.8, 3.8)); } raya(g, "M8 40l6-4M36 42l6-5", "#F0FCFF", 3); return; }
  pega(g, [[rr(1, 1, 46, 46, 8), CUBO3[2]]], 4); g.save(); g.clip(rr(1, 1, 46, 46, 8)); raya(g, "M-4 20L30 54M14 14L54 54M52 20L18 54M34 14L-4 50", "#C98A4A", 2); g.fillStyle = CUBO3[0]; g.fill(tr("M0 0H48V19Q44 26 40 19Q35 15 31 21Q26 30 22 21Q17 15 12 20Q6 27 0 18Z")); caja(g, 6, 4, 34, 5, 2, CUBO3[1]); g.restore();
  g.save(); g.translate(24, 30); g.scale(.8, .8); cara(g, 0, 0, true, CH); g.restore();
}
function pincho3(g, w) { for (let x = 12, i = 0; x < w; x += 24, i++) { const h = 40 + i % 3 * 5; pega(g, [[tr(`M${x - 10} 6L${x} ${-h}L${x + 10} 6Z`), "#9ADCF5"], [tr(`M${x - 6} 4L${x} ${-h + 4}L${x - 1} 4Z`), "#F0FCFF"]], 3); } }

/* ── Pegatinas de la interfaz ── */
PINTA.helado = g => pegaF(g, "helado0", 2.5, { cen: 1, borde: 4 }); PINTA.copah = g => pegaF(g, "copah", 2, { borde: 4 }); PINTA.oroh = g => pegaF(g, "oroh", 2.2, { cen: 1, borde: 4 });

/* ── Músicas ── vals: compases de 12 pasos y un acorde por compás */
const W1 = [[76,0,0,0,79,0,0,0,84,0,0,0,83,0,0,0,81,0,79,0,0,0,0,0,77,0,0,0,81,0,0,0,86,0,0,0,84,0,0,0,83,0,81,0,79,0,0,0], [48,57,50,55]], W2 = [[76,0,0,0,79,0,0,0,84,0,0,0,88,0,0,0,86,0,84,0,0,0,0,0,81,0,83,0,84,0,81,0,79,0,76,0,74,0,0,0,71,0,74,0,72,0,0,0], [48,48,53,55]], W3 = [[81,0,0,0,84,0,81,0,77,0,0,0,79,0,0,0,84,0,79,0,76,0,0,0,77,0,79,0,81,0,77,0,74,0,0,0,79,0,77,0,76,0,74,0,71,0,0,0], [53,48,50,55]], W4 = [[69,0,0,0,72,0,76,0,81,0,0,0,79,0,0,0,76,0,72,0,76,0,0,0,77,0,76,0,74,0,77,0,81,0,0,0,83,0,81,0,79,0,83,0,86,0,0,0], [57,48,50,55]], X1 = [[84,0,83,84,0,0,79,0,81,0,79,77,76,0,72,0,77,0,76,77,0,0,74,0,76,0,74,72,71,0,67,0,84,0,83,84,0,0,79,0,81,0,83,84,86,0,84,0,83,0,81,0,79,0,77,0,76,0,74,0,72,0,0,0], [48,48,53,48,50,50,48,55,48,48,53,50,55,55,55,48]], X2 = [[81,81,0,81,84,0,81,0,79,79,0,79,84,0,79,0,77,77,0,77,81,0,77,0,76,0,79,0,84,0,0,0,81,81,0,81,84,0,86,0,88,0,86,84,79,0,76,0,74,0,76,77,79,0,81,83,84,0,79,0,84,0,0,0], [53,53,48,48,50,50,48,48,53,53,48,48,50,55,48,48]];
Object.assign(TEMAS, {
  helado: { vals: 1, v: .1, p: [W1, W2, W3, W4, W1, W2, W3, W2] },
  helado2: { p: [X1, X1, X2, X1] },
  mapa3: { vals: 1, v: .12, p: [W3, W2] },
});
