"use strict";
/* ───────── Castillos, patios e isla de la hamburguesa ─────────
   Mismas órdenes y medidas que en index.html. Además: BQ cajas que se rompen de un cabezazo (0 una patata, 1 tres, 2 vida, 3 Burgi) · PI palillos de punta · N noria
   El sitio de cada mundo en MUNDOS es también el de su récord guardado: añadir siempre al final. */
const suelo_ = (capa, brillo, masa, raya, miga) => ({ capa, brillo, masa, raya, miga });
const patio_ = ({ S, P }) => { S(-24, 64); P(2.5, 4.5, 3); P(10.5, 4.5, 3); };
const I2 = { isla2: true, malo: "carne", vuela: "alita", salta: "guindilla", bote: "bollo", din: "bandeja" };
const LC = 48;                                                      // largo de los castillos en casillas
function castillo_(nombre, jefe, jefeN, color, suelo, agua, pared, haz, extra = {}) {
  const c = oscuro(pared[1], .25), b = { color, plat: "estante", vuela: "abeja", cielo: [c, c, c], suelo, agua, pared, fondo: "muro" + pared[0], nota: 0, ...extra };
  return [{ ...b, nombre, tipo: "castillo", jefeN, musica: "castillo", largo: extra.isla2 ? 50 : LC, fin: extra.isla2 ? 45.5 : 44.5, haz }, { ...b, nombre: jefe, tipo: "patio", musica: "jefe", jefe: jefeN, largo: 16, fin: 999, haz: patio_ }];
}
const CAST1 = [
  castillo_("El castillo de regaliz", "El sapo de regaliz", 0, "#C9B3E6", suelo_("#6B4A8A", "#A584C4", "#C9B3E6", "#FF9CC4", "#A98FD0"), ["#4A3066", "#8B6FB8"], ["#8E78B8", "#7A64A4", "#FFC6DB"], ({ S, P, C, E, A, K, V }) => {
    S(0,13); C(5,2,4); E(8,2,3.5); A(12,3,4); S(16,8); P(18,4.5,3); C(18,4.5,3); C(20,2,3);
    S(24,5,3.5); C(25,3.5,3); S(29,11); K(31,2); V(33,2); C(35,2,3); S(40,12); }),
  castillo_("El castillo de mora", "El murciélago de mora", 1, "#B9C8F6", suelo_("#5A6BE0", "#A3B3FF", "#B9C8F6", "#FFD23F", "#93A6E6"), ["#2E3A9A", "#6F82E8"], ["#7F9AD8", "#6A84C4", "#FFE98F"], ({ S, P, C, K, V, M, U, B }) => {
    S(0,9); C(4,2,4); M(9.5,2,2,3,0,5); C(11,3.6,3); S(15,8); U(16,4,5); C(17,2,4); B(20.5,2); P(18.5,6.5,3); C(18.5,6.5,3);
    M(23.8,2,2,0,2.6,5); S(27,5,4.4); C(28,4.4,3); S(32,8); K(33,2); V(35,2); C(37,2,2); S(40,12); }),
  castillo_("El castillo pica-pica", "El erizo pica-pica", 2, "#FFE0A3", suelo_("#FF8A1E", "#FFC98A", "#FFE0A3", "#F0304F", "#F0BE6E"), ["#D9502E", "#FF9A6B"], ["#E0A070", "#CC8A5A", "#FFF1C9"], ({ S, P, C, E, K, V, R, L }) => {
    S(0,8); C(4,2,3); R(9,2.8,1.8); R(12,3.6,1.8); R(15,2.8,1.8); C(9.4,2.8,1); C(12.4,3.6,1); C(15.4,2.8,1); S(18,9); E(19,2,5); C(19,2,5); L(27.3,.5,4);
    S(28.5,11.5); K(30,2); V(32,2); P(34,4.5,3); C(34,4.5,3); C(35,2,3); S(40,12); }),
  castillo_("El castillo de canela", "El dragoncito de canela", 3, "#F0B090", suelo_("#E0504A", "#FF9A8A", "#F0B090", "#FFF1DC", "#D98F6E"), ["#8A2A3C", "#D9606A"], ["#C87A72", "#B2645E", "#FFD23F"], ({ S, P, C, E, K, V, Q, L }) => {
    S(0,7); C(3.5,2,3); Q(8,2.6,5,100); C(8.5,2.6,4); Q(14.5,3.6,5,-90); C(15,3.6,4); S(21,8); E(22,2,5); C(22,2,4); P(23,4.6,2.5); C(23,4.6,2);
    L(30,.5,4.5); S(31,9); K(32,2); V(34,2); C(36,2,3); S(40,12); }),
  castillo_("El castillo del dragón", "El dragón ácido", 4, "#A5E65C", suelo_("#5CBF3A", "#A5E65C", "#7A5AA0", "#C6F000", "#5F4384"), ["#7CB800", "#C6F000"], ["#5A4480", "#4A3670", "#A5E65C", 1], ({ S, C, E, K, V, L, U, R }) => {
    S(0,8); C(4,2,3); U(4,4,3); R(9,3,1.8); R(12,4.2,1.8); C(9.4,3,1); C(12.4,4.2,1); S(15,6,3.4); E(16,3.4,3.5); C(16,3.4,4); L(22.3,.5,5);
    S(23.5,16.5); K(26,2); V(28,2); V(30,2); C(32,2,4); S(40,12); }, { vel: 1.2 }),
];
const VD = suelo_("#5CBF3A", "#A5E65C", "#7A5AA0", "#C6F000", "#5F4384");
const CAST2 = [
  castillo_("El castillo de pepinillo", "El pepinillo saltarín", 0, "#C6E66E", suelo_("#7FB53A", "#C6E66E", "#B8D08A", "#F3FAD0", "#97B468"), ["#4F8226", "#97B83E"], ["#8FA86A", "#7C9458", "#F3FAD0"], ({ S, C, E, K, V, R, L, BQ, PI }) => {
    S(0,14); C(4,2,4); BQ(5,5,3,"030"); E(9,2,4); R(15,3,1.8); R(17.6,3.6,1.8); C(15.2,3,1); C(17.8,3.6,1); S(20.4,9); PI(23,2,4); C(23,2,4); L(29.9,.5,4);
    S(31,23); K(32,2); V(34,2); C(36,2,3); E(37,2,4); }, { ...I2, malo: "pepinillo", vuela: "rodaja" }),
  castillo_("El castillo de pollo", "La alita picante", 1, "#FFC98A", suelo_("#E08A3C", "#FFC98A", "#F0D2A0", "#FFF1DC", "#D8B078"), ["#C9861E", "#F0B84A"], ["#C99A6A", "#B48654", "#FFE98F"], ({ S, P, C, E, K, V, M, U, BQ }) => {
    S(0,9); C(4,2,3); M(9.6,2.4,2,3,0,5); C(10.8,3.6,2); S(15.5,12); BQ(18,5,3,"030"); U(17,4,5); C(17,2,4); P(22,7,3); C(22,7,3); E(22,2,3);
    S(28.5,5,4); C(29.5,4,3); S(34.5,19); K(35.5,2); V(37,2); C(39,2,3); }, I2),
  castillo_("El castillo de cebolla", "La cebolla rodante", 2, "#F4DDF8", suelo_("#C98AD8", "#F4DDF8", "#E6D2EE", "#FFFFFF", "#CDB0D8"), ["#8A4C9A", "#C98AD8"], ["#A88AB8", "#9474A6", "#FBEBFD"], ({ S, C, E, K, V, R, L, BQ, PI }) => {
    S(0,10); BQ(4,5,4,"0310"); C(4,2,4); E(6,2,3); S(10,3,3.4); S(13,6,5); PI(14,5,4); C(14,5,4); S(19,3,3); L(22.4,.5,4); S(23.4,2.6); R(26.8,3,1.8); R(29.4,3.4,1.8); C(27,3,1); C(29.6,3.4,1);
    S(32,22); K(33,2); V(35,2); C(37,2,4); }, { ...I2, malo: "cebolla", vuela: "rodaja" }),
  castillo_("El castillo de kétchup", "El bote de kétchup", 3, "#FFA79A", suelo_("#F0453A", "#FFA79A", "#F0C0A8", "#FFF1DC", "#D89C84"), ["#B0202A", "#F0504A"], ["#B86A62", "#A2564F", "#FFC928"], ({ S, C, E, K, V, Q, L, BQ, PI }) => {
    S(0,7); C(3,2,3); Q(8,2.6,5,100); C(8.5,2.6,4); Q(14.2,3.4,4.5,-90); C(14.5,3.4,3); S(20,13); BQ(22,5,3,"030"); E(23,2,4); PI(28,2,3); C(28,2,3); L(33.5,.5,5);
    S(34.8,19); K(36,2); V(38,2); C(40,2,3); }, { ...I2, malo: "tomate" }),
  castillo_("El castillo del dragón", "El dragón tramposo", 4, "#A5E65C", VD, ["#7CB800", "#C6F000"], ["#6A3A54", "#562C46", "#FFC928", 1], ({ S, C, K, V, R, L, BQ, PI }) => {
    S(0,8); C(4,2,3); R(9,3,1.8); R(12,4,1.8); C(9.4,3,1); C(12.4,4,1); S(15,14); BQ(17,5,3,"030"); PI(22,2,6); C(22,2,6); L(30,.5,5); S(31.5,22); K(34,2); V(36,2); V(38,2); C(40,2,4); }, { ...I2, vel: 1.2 }),
];

/* Los 18 mundos de la hamburguesa: cada uno es una lista de piezas. Con * la pieza lleva una de las 3 hamburguesas de oro. */
const PZ = {
  llano: [12, (x, o, g) => { o.S(x, 12); o.C(x + 2, 2, 5); o.E(x + 4, 2, 4); if (g) { o.P(x + 7, 4.5, 3); o.G(x + 8, 4.5); } else o.C(x + 8, 2, 2); }],
  cajas: [12, (x, o, g) => { o.S(x, 12); o.BQ(x + 3, 5, 4, x % 2 ? "0100" : "0010"); o.C(x + 3, 2, 4); o.E(x + 7, 2, 3); if (g) o.G(x + 5, 6.15); }],
  cajas2: [12, (x, o) => { o.S(x, 12); o.BQ(x + 2, 5, 2, "00"); o.BQ(x + 5, 5, 1, o.vida() ? "2" : "1"); o.BQ(x + 7, 5, 2, "00"); o.C(x + 2, 2, 3); o.E(x + 5, 2, 5); }],
  escalera: [13, (x, o, g) => { o.S(x, 4); o.S(x + 4, 3, 3.5); o.S(x + 7, 3, 5); o.S(x + 10, 3, 3); o.C(x + 4, 3.5, 2); o.C(x + 7, 5, 3); if (g) { o.P(x + 7, 8, 3); o.G(x + 8, 8); } o.C(x + 10, 3, 2); }],
  rio: [13, (x, o) => { o.S(x, 4); o.C(x + 1, 2, 2); o.S(x + 7, 6); o.A(x + 3.5, 3, 4); o.E(x + 8, 2, 3); o.C(x + 8, 2, 3); }],
  isletas: [14, (x, o, g) => { o.S(x, 3); o.S(x + 5.5, 2.5, 3); o.S(x + 10.5, 3.5); o.C(x + 5.7, 3, 2); o.A(x + 2.8, 3.2, 3); o.A(x + 7.8, 3.4, 3); if (g) { o.P(x + 5.2, 6, 3); o.G(x + 6.2, 6); } }],
  barca: [14, (x, o, g) => { o.S(x, 3); o.M(x + 3.6, 2, 2, 4.4, 0, 6); o.S(x + 10.5, 3.5); o.C(x + 4.5, 3.4, 5); o.C(x + 11, 2, 2); if (g) o.G(x + 7, 5); }],
  muelle: [13, (x, o, g) => { o.S(x, 13); o.B(x + 3, 2); o.P(x + 5, 7, 4); o.C(x + 5, 7, 4); o.C(x + 7, 2, 4); o.E(x + 7, 2, 4); if (g) { o.P(x + 10, 9.5, 2.5); o.G(x + 10.6, 9.5); } }],
  terraza: [12, (x, o, g) => { o.S(x, 12); o.P(x + 2, 4.6, 3); o.P(x + 6, 7, 4); o.C(x + 2, 4.6, 3); o.C(x + 6, 7, 4); o.E(x + 4, 2, 6); o.C(x + 5, 2, 3); if (g) o.G(x + 9, 7); }],
  burgi_nueva: [14, (x, o) => { o.S(x, 14); o.BQ(x + 3, 5, 1, "3"); o.C(x + 2, 2, 3); o.PI(x + 7, 2, 5); o.C(x + 7, 2, 5); }],
  palillar: [18, (x, o, g) => { o.S(x, 18); o.BQ(x + 2, 5, 3, "030"); o.PI(x + 7, 2, 8); o.C(x + 7, 2, 8); if (g) { o.P(x + 9.5, 7.6, 3); o.G(x + 10.5, 7.6); } }],
  altura: [14, (x, o, g) => { o.S(x, 14); o.BQ(x + 2, 5, 1, "3"); o.P(x + 7, 7.6, 5); o.C(x + 7, 7.6, 5); o.C(x + 7, 2, 3); o.E(x + 7, 2, 5); if (g) o.G(x + 9, 7.6); }],
  muralla: [16, (x, o, g) => { o.S(x, 9); o.BQ(x + 3, 5, 1, "3"); o.C(x + 5, 2, 3); o.S(x + 9, 4, 7.4); o.C(x + 9, 7.4, 4); o.S(x + 13, 3); if (g) o.G(x + 11, 9.6); }],
  comilona: [15, (x, o, g) => { o.S(x, 15); o.BQ(x + 2, 5, 1, "3"); o.E(x + 5, 2, 3); o.E(x + 9, 2, 3); o.C(x + 6, 2, 6); if (g) o.G(x + 13, 4.4); }],
  galletas: [13, (x, o, g) => { o.S(x, 2.6); o.R(x + 3.4, 3, 1.8); o.R(x + 6, 4, 1.8); o.R(x + 8.6, 3, 1.8); o.S(x + 11, 2); o.C(x + 3.6, 3, 1); o.C(x + 6.2, 4, 1); o.C(x + 8.8, 3, 1); if (g) o.G(x + 6.2, 6.4); }],
  saltarinas: [15, (x, o) => { o.S(x, 3); o.L(x + 3.5, .5, 4.6); o.S(x + 5, 3); o.L(x + 8.5, .5, 4.6); o.S(x + 10, 5); o.C(x + 5, 2, 3); o.C(x + 11, 2, 3); o.A(x + 3, 3.4, 2); o.A(x + 8, 3.4, 2); }],
  noria: [16, (x, o, g) => { o.S(x, 3); o.N(x + 7, 5.4, 2.5, 3, 7); o.S(x + 12.5, 3.5); o.C(x + 6.5, 5.4, 3); o.C(x + 13, 2, 2); if (g) o.G(x + 7.5, 9.4); }],
  ascensor: [14, (x, o, g) => { o.S(x, 4); o.M(x + 4.6, 3, 2, 0, 3.6, 5); o.S(x + 8, 3, 6.4); o.S(x + 11, 3); o.C(x + 8, 6.4, 3); o.C(x + 5, 5, 1); o.C(x + 11, 2, 2); if (g) o.G(x + 9, 8.6); }],
  cinta: [14, (x, o, g) => { o.S(x, 2.6); o.Q(x + 3, 2.6, 4, 110); o.Q(x + 8, 3.6, 3.5, -100); o.S(x + 12, 2); o.C(x + 3.4, 2.6, 4); o.C(x + 8.3, 3.6, 3); if (g) o.G(x + 9, 6); }],
  vuelo: [14, (x, o, g) => { o.S(x, 14); o.U(x + 3, 4, 5); o.C(x + 3, 2, 5); o.P(x + 9, 4.6, 3); o.C(x + 9, 4.6, 3); o.C(x + 10, 2, 2); if (g) o.G(x + 6, 5.2); }],
  dos_barcas: [17, (x, o, g) => { o.S(x, 3); o.M(x + 3.4, 2.4, 2, 3, 0, 5); o.M(x + 9.2, 3.6, 2, 0, 2, 4.4); o.S(x + 13, 4); o.C(x + 4.5, 3.6, 3); o.C(x + 9.4, 6, 2); o.C(x + 14, 2, 2); if (g) o.G(x + 9.7, 8); }],
  cadena: [18, (x, o, g) => { o.S(x, 2.6); o.R(x + 3.4, 2.8, 1.8); o.R(x + 6, 3.8, 1.8); o.L(x + 8.4, .5, 5); o.R(x + 9.4, 3.8, 1.8); o.R(x + 12, 2.8, 1.8); o.S(x + 15, 3); for (const [a, h] of [[3.6, 2.8], [6.2, 3.8], [9.6, 3.8], [12.2, 2.8]]) o.C(x + a, h, 1); if (g) o.G(x + 8, 7); }],
  palillos_altos: [18, (x, o, g) => { o.S(x, 6); o.BQ(x + 2, 5, 1, "3"); o.S(x + 6, 9, 4); o.PI(x + 7, 4, 7); o.C(x + 7, 4, 7); o.S(x + 15, 3); o.U(x + 8, 7, 4); if (g) o.G(x + 11, 8); }],
  doble: [16, (x, o, g) => { o.S(x, 16); o.P(x + 3, 4.6, 10); o.E(x + 4, 4.6, 7); o.E(x + 4, 2, 8); o.C(x + 4, 4.6, 6); o.C(x + 5, 2, 5); o.BQ(x + 6, 8, 3, "010"); if (g) o.G(x + 13, 5.2); }],
  pozos: [17, (x, o, g) => { o.S(x, 2.6); o.S(x + 5, 1.8, 3); o.L(x + 3.3, .5, 5); o.S(x + 9.2, 1.8, 4); o.L(x + 7.4, .5, 6); o.S(x + 13.6, 3.4); o.C(x + 5, 3, 1); o.C(x + 9.2, 4, 1); o.A(x + 10.8, 4.6, 3); if (g) o.G(x + 9.3, 7); }],
  norias: [18, (x, o, g) => { o.S(x, 2.6); o.N(x + 5.6, 4.6, 2, 2, 5.6); o.S(x + 9, 2, 3); o.N(x + 13, 5, 2, 2, -5.6); o.S(x + 16, 2); o.C(x + 5.6, 4.6, 2); o.C(x + 9, 3, 2); o.C(x + 13, 5, 2); if (g) o.G(x + 9.4, 7.4); }],
  meta_vol: [5, (x, o) => { o.S(x, 5); o.K(x + 2, 2); }],
};
const piezas_ = fila => o => { let v = 0, x = 7; o.vida = () => ++v % 2; o.S(0, 7); o.C(4, 2, 2); for (const q of fila.split(" ")) { const [w, f] = PZ[q.replace("*", "")]; f(x, o, q.endsWith("*")); x += w; } o.S(x, 14); o.C(x + 2, 2, 3); o.F(x + 7.2); };
const C9 = ["#5CC7F0", "#B4E8FA", "#FFF6E0"], TARDE = ["#FF9A7A", "#FFC98A", "#FFF1C9"], NOCHE = ["#1B1846", "#4A2E7E", "#B0508E"];
const s2_ = (tipo, capa, masa, miga, raya, plat) => ({ tipo, capa, masa, miga, raya, plat, brillo: claro(capa, .5) });
const PAN = s2_("pan", "#F2A541", "#8A4A2A", "#6B3420", "#5CBF4A", "hojita"), LECH = s2_("lechuga", "#5CBF4A", "#E8C088", "#D0A060", "#FFF1C9", "pepino"), QUES = s2_("queso", "#FFC928", "#F5B83A", "#D98F1E", "#F0453A", "loncha"), CARN = s2_("carne", "#9A5230", "#6B3420", "#4F2414", "#F0453A", "beicon"),
  PATA = s2_("patata", "#FFD04A", "#F0453A", "#B82A2E", "#FFFFFF", "panecillo"), METAL = s2_("metal", "#C9D3DC", "#FFF1DC", "#F0A0A0", "#F0453A", "metal"), HIEL = s2_("hielo", "#A5E4F5", "#CFEFFA", "#8FCBE8", "#F0453A", "hojita"), LUNA = s2_("luna", "#FFE07A", "#F0C04A", "#D9A030", "#F0453A", "loncha");
const KET = ["#E8302A", "#FF9A8A"], MOS = ["#F5B81E", "#FFE98F"], MAY = ["#F5E6C0", "#FFFFFF"], ACE = ["#D98A1E", "#FFD66E"], ICE = ["#5CB8E0", "#D6F4FF"];
const m2_ = (nombre, piezas, fondo, cielo, suelo, agua, adornos, malo, k = {}) => ({ ...I2, nombre, color: "#FFE2A8", plat: suelo.plat, cielo, suelo, agua, fondo, adornos, malo, musica: "burger", nota: 0, haz: piezas_(piezas), ...k });
const HAMB = [
  m2_("La pradera de lechuga", "llano cajas burgi_nueva altura* rio cajas2 meta_vol terraza* muelle cajas*", "lechuga", C9, LECH, KET, ["tomatera", "lechuga", "ketchup"], "lechuga"),
  m2_("El campo de patatas", "cajas llano* isletas comilona meta_vol muelle* cajas2 palillar* escalera", "patatal", C9, PATA, MAY, ["patatas", "refresco", "mayo"], "carne"),
  m2_("El huerto de tomates", "terraza rio cajas* barca altura* meta_vol escalera* cajas2 palillar llano", "huerto", TARDE, PAN, KET, ["tomatera", "ketchup", "palillo"], "tomate", { din: "tomatico" }),
  m2_("El río de kétchup", "llano barca* isletas* cajas2 meta_vol burgi_nueva saltarinas dos_barcas* cajas", "lechuga", ["#FFB3A0", "#FFD9C0", "#FFF6E0"], PAN, KET, ["ketchup", "hamb", "lechuga"], "pepinillo", { din: "tomatico" }),
  m2_("Las colinas de queso", "escalera* cajas2 muralla* galletas meta_vol comilona muelle terraza* rio cajas", "queso", C9, QUES, MOS, ["queso", "mostaza", "palillo"], "queso", { musica: "burger2" }),
  m2_("La playa de mayonesa", "barca vuelo* cajas palillar meta_vol isletas* noria muelle cajas2 altura*", "playa2", C9, PAN, MAY, ["mayo", "refresco", "hamb"], "huevo", { din: "huevon", musica: "burger2" }),
  m2_("El bosque de cebollas", "terraza* galletas vuelo muralla* meta_vol saltarinas cajas2 doble* isletas llano", "cebollar", ["#7A4AA0", "#D88AC0", "#FFD0B0"], LECH, MOS, ["cebolla", "seta", "lechuga"], "cebolla", { vuela: "rodaja", musica: "cueva" }),
  m2_("El valle de pepinillos", "dos_barcas* cajas palillos_altos saltarinas meta_vol noria* comilona ascensor* cajas2 llano", "pepinar", C9, LECH, ACE, ["lechuga", "mostaza", "seta"], "pepinillo", { vuela: "rodaja", musica: "burger2" }),
  m2_("La montaña de patatas fritas", "escalera galletas* muralla vuelo meta_vol ascensor* cajas2 muelle palillar* cadena", "montes", C9, PATA, KET, ["patatas", "palillo", "ketchup"], "beicon"),
  m2_("El lago de mostaza", "barca isletas vuelo* dos_barcas meta_vol altura* noria pozos* cajas2 cajas", "brecolar", TARDE, PAN, MOS, ["mostaza", "brecol", "hamb"], "carne", { vuela: "rodaja", din: "huevon", musica: "burger2" }),
  m2_("La cueva de queso fundido", "galletas saltarinas doble* meta_vol palillos_altos* cadena cajas2 ascensor* muralla", "cueva", ["#6E4220", "#8F5A26", "#C98A34"], QUES, ACE, ["queso", "seta", "palillo"], "queso", { musica: "cueva" }),
  m2_("La nevera gigante", "llano isletas* ascensor muelle meta_vol altura* barca doble* cajas2 cajas", "nevera", ["#D6F0FA", "#E6F8FF", "#FFFFFF"], HIEL, ICE, ["mayo", "ketchup", "mostaza"], "tomate", { vuela: "rodaja", hielo: true, musica: "burger2" }),
  m2_("La cocina de la hamburguesería", "cinta terraza* cajas2 cinta* meta_vol comilona doble cinta palillar* cajas", "cocina", ["#FFF3E0", "#FFF3E0", "#FFF3E0"], METAL, ACE, ["ketchup", "mostaza", "patatas"], "huevo", { din: "sarten" }),
  m2_("La parrilla ardiente", "saltarinas galletas vuelo* pozos* meta_vol muralla cadena doble* palillar cajas2", "parrilla", ["#3A1424", "#8A2A2A", "#FF8A3C"], CARN, KET, ["palillo", "ketchup", "farol"], "carne", { musica: "cueva" }),
  m2_("La freidora burbujeante", "cinta saltarinas dos_barcas* noria meta_vol palillos_altos* pozos cajas2 galletas* llano", "freidora", ["#E8D6C0", "#F0E0CC", "#FFF1DC"], METAL, ACE, ["patatas", "mayo", "refresco"], "beicon", { din: "sarten", musica: "burger2" }),
  m2_("La ciudad del autoburger", "doble cinta* vuelo muralla* meta_vol norias cajas2 cadena comilona* pozos", "ciudad", NOCHE, METAL, KET, ["farol", "refresco", "hamb"], "pepinillo", { vel: 1.2 }),
  m2_("La luna de queso", "isletas* galletas saltarinas norias meta_vol altura* cadena doble pozos* cajas2", "luna", ["#0E1038", "#2A2468", "#5A3C8A"], LUNA, MOS, ["queso", "palillo", "farol"], "queso", { vuela: "rodaja", g: .6, din: "tomatico", musica: "cueva" }),
  m2_("La torre de hamburguesas", "pozos norias* palillos_altos cadena meta_vol muralla* doble dos_barcas cajas2 palillar*", "torres", ["#FF8AA0", "#FFC0A0", "#FFF1C9"], PAN, KET, ["hamb", "patatas", "refresco"], "beicon", { vel: 1.25, musica: "burger2" }),
];
MUNDOS.forEach((m, i) => m.musica = m.casa ? "casa" : ["mina", "bosque", "volcan", "espacio"].includes(m.fondo) ? "cueva" : i % 2 ? "mundo2" : "mundo");
MUNDOS.push(...CAST1.map(c => c[0]), ...CAST1.map(c => c[1]), ...HAMB, CAST2[4][0], ...CAST2.slice(0, 4).map(c => c[0]), CAST2[4][1], ...CAST2.slice(0, 4).map(c => c[1]));
// 0-13 chuches · 14-18 castillos · 19-23 sus patios · 24-41 hamburguesa · 42 dragón · 43-46 castillos · 47-51 sus patios
MUNDOS.forEach((m, i) => { if (m.tipo === "castillo") m.patio = i + 5; });

/* ───────── Los dos mapas ───────── */
const rep_ = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), k2_ = 3.125;
const ISLAS = [
  { orden: [3, 0, 1, 2, ...rep_(4, 19), -1], dragon: 18, sec: 14, barco: 19, cual: "chuches", ante: 13,
    nodos: [...NODOS, [505, 545], [800, 655], [890, 205], [1350, 780], [1325, 225], [56, 845]],
    caminos: [[0, 1, 20], [1, 2, 30], [2, 3, -30], [3, 4, -30], [4, 5, 26], [5, 6, 30], [6, 7, -30], [7, 8, 26], [8, 9, 30], [9, 10, 26], [10, 11, 24], [11, 12, -24], [12, 13, 50],
      [3, 5, 30, 1], [4, 6, -20, 1], [6, 8, 30, 1], [7, 9, -36, 1], [8, 10, 34, 1], [10, 12, -10, 1], [11, 13, -30, 1], [3, 14, 6, 2], [5, 15, 6, 2], [7, 16, 6, 2], [12, 17, 6, 2], [13, 18, 6, 2], [0, 19, 4, 3]] },
  { orden: [...rep_(24, 47), -1], dragon: 18, sec: 19, barco: 23, cual: "hamburguesa", ante: 17,
    nodos: [[66, 246], [150, 254], [240, 246], [336, 254], [432, 246], [452, 196], [356, 202], [262, 194], [166, 202], [70, 194], [72, 146], [166, 152], [262, 144], [358, 152], [440, 142], [372, 100], [270, 92], [168, 100], [256, 48], [195, 226], [310, 174], [118, 174], [215, 122], [18, 270]].map(([x, y]) => [x * k2_, y * k2_]),
    caminos: [[0, 1, 6], [1, 2, -6], [2, 3, 6], [3, 4, -6], [4, 5, 6], [5, 6, 6], [6, 7, -6], [7, 8, 6], [8, 9, -6], [9, 10, 6], [10, 11, 6], [11, 12, -6], [12, 13, 6], [13, 14, -6], [14, 15, 6], [15, 16, 6], [16, 17, -6], [17, 18, 10],
      [2, 7, 8, 1], [3, 6, 8, 1], [8, 11, 8, 1], [7, 12, 8, 1], [13, 15, 4, 1], [12, 16, 8, 1], [1, 19, 4, 2], [6, 20, -4, 2], [9, 21, 4, 2], [11, 22, -4, 2], [0, 23, 4, 3]].map(c => [c[0], c[1], c[2] * k2_, c[3]]) },
];

/* ───────── La historia ───────── */
const HISTORIA = [
  "En el país de Gominola vivía una princesa muy, muy dulce.", "Gomi y la princesa eran los mejores amigos.", "Pero un día llegó… ¡el dragón de gominola ácida!", "Escupió gominola ácida por todas partes…", "¡Y se llevó a la princesa!",
  "La encerró en su castillo. La puerta solo se abre con 4 números secretos.", "Cada secuaz del dragón guarda un número en su propio castillo.", "¡Gomi, busca los 4 números y rescata a la princesa!",
  "El dragón se puso dulce. ¡Solo quería tener amigos!", "Pidió perdón y abrió la jaula de la princesa.", "¡Gracias, Gomi! Eres el osito más valiente de todo el país.", "Y todos juntos hicieron una gran fiesta de caramelos.",
  "Esa noche durmieron todos en el castillo de la princesa.", "Pero el dragón no estaba dormido…", "¡Se hacía el bueno! Lo que quería de verdad era atrapar a Gomi.", "Por eso se llevó a la princesa: para que Gomi fuera hasta él.", "¡Y se llevó a Gomi a la isla de la hamburguesa!",
  "Al despertar, la princesa vio la cama vacía.", "¡Ahora me toca a mí rescatar a Gomi!",
  "¡Gomi estaba libre! La princesa y Burgi lo habían rescatado.", "El dragón pidió perdón, pero ya no se fiaban.", "Lo dejaron atrás y se fueron juntos a casa.", "Vivieron muy felices…", "¡Y tuvieron gominolitas!",
  "El dragón tiene aquí otros 4 secuaces. Cada uno guarda un número secreto."];

/* ───────── Músicas: melodía de 64 pasos y un bajo cada 4 (o un acorde cada 16 en las de rock and roll) ───────── */
const MEL2 = [81,0,0,84,0,0,81,0,79,0,0,76,0,0,0,0,77,0,0,81,0,0,77,0,76,0,74,0,72,0,0,0,81,0,84,0,86,84,81,0,79,0,84,0,79,0,0,0,77,0,76,0,74,0,77,0,79,0,0,83,0,0,79,0], BAJ2 = [53,53,48,57,50,50,48,48,53,55,52,57,50,50,55,55];
const TEMAS = {
  mundo: { p: [[MELO, BAJO], [MELO, BAJO], [MEL2, BAJ2], [MELO, BAJO]] },
  mundo2: { p: [[[72,0,76,77,79,0,79,0,81,0,79,77,76,0,0,0,74,0,77,79,81,0,81,0,83,0,81,79,79,0,0,0,84,0,84,83,81,0,79,0,77,0,79,81,79,0,76,0,74,0,76,77,79,0,76,74,72,0,72,0,72,0,0,0], [48,48,53,48,50,50,55,55,53,57,53,48,55,55,48,48]], 0, [[81,0,84,0,81,0,77,0,79,0,84,0,79,0,76,0,77,0,81,0,77,0,74,0,76,0,79,0,76,0,72,0,81,0,84,0,86,0,84,81,79,0,76,0,72,0,76,0,74,76,77,79,81,0,79,77,79,0,0,0,83,0,0,0], [53,53,48,48,50,50,48,57,53,53,48,57,50,50,55,55]]] },
  cueva: { p: [[[69,0,0,72,0,0,76,0,74,0,72,0,71,0,0,0,69,0,0,72,0,0,77,0,76,0,0,0,0,0,0,0,74,0,0,77,0,0,81,0,79,0,77,0,76,0,72,0,71,0,72,0,74,0,71,0,69,0,0,0,0,0,0,0], [57,57,50,64,57,57,64,64,50,50,48,57,64,64,57,57]], 0, [[76,0,81,0,80,0,81,0,76,0,72,0,76,0,0,0,74,0,77,0,76,0,74,0,72,0,71,0,72,0,0,0,76,0,81,0,83,0,84,0,83,0,81,0,79,0,76,0,77,0,76,0,74,0,71,0,69,0,0,0,69,0,0,0], [57,57,57,57,50,50,57,57,57,57,48,48,50,64,57,57]]] },
  casa: { p: [[[84,0,83,84,79,0,76,0,81,0,79,77,76,0,0,0,77,0,76,77,74,0,71,0,72,0,74,76,79,0,0,0,84,0,83,84,79,0,76,0,81,0,83,84,86,0,0,0,84,0,81,0,79,0,77,76,74,0,71,0,72,0,0,0], [48,48,53,48,50,55,48,48,48,48,53,55,53,48,55,48]]] },
  castillo: { p: [[[69,0,69,71,72,0,69,0,76,0,74,72,71,0,64,0,69,0,69,71,72,0,74,0,76,0,0,0,76,0,0,0,77,0,76,74,72,0,74,0,76,0,74,72,69,0,0,0,71,0,71,72,74,0,71,0,69,0,68,0,69,0,0,0], [57,57,57,64,57,57,64,64,50,50,57,57,64,64,57,57]], 0, [[81,0,0,0,79,0,77,0,76,0,0,0,72,0,0,0,77,0,0,0,76,0,74,0,72,0,0,0,69,0,0,0,74,0,74,76,77,0,74,0,72,0,72,74,76,0,72,0,71,0,68,0,71,0,74,0,76,0,0,0,80,0,0,0], [57,57,48,48,50,50,57,57,50,50,57,57,64,64,64,64]]] },
  jefe: { v: .13, p: [[[69,69,0,69,0,72,71,69,76,76,0,76,0,74,72,0,69,69,0,69,0,72,74,76,77,0,76,0,71,0,68,0,74,74,0,74,0,77,76,74,72,72,0,72,0,76,74,72,71,0,72,0,74,0,71,0,69,0,76,0,69,0,0,0], [57,57,57,57,57,57,64,64,50,50,57,57,64,64,57,57]], 0, [[81,0,80,81,83,0,81,0,76,0,75,76,77,0,76,0,74,0,73,74,76,0,74,0,72,0,71,72,74,0,72,0,77,0,77,0,76,0,74,0,72,0,72,0,71,0,69,0,68,0,71,0,74,0,77,0,76,74,72,71,69,0,0,0], [57,57,57,57,50,50,57,57,50,50,57,57,64,64,64,57]]] },
  mapa: { p: [[[79,0,0,76,72,0,76,0,79,0,81,0,79,0,0,0,77,0,0,74,71,0,74,0,77,0,79,0,76,0,0,0,79,0,0,76,72,0,76,0,81,0,84,0,81,0,0,0,79,0,77,0,76,0,74,0,72,0,0,0,72,0,0,0], [48,48,53,48,55,55,50,48,48,57,53,53,48,55,48,48]], 0, [MEL2, BAJ2]] },
  historia: { v: .22, p: [[[72,0,0,0,76,0,79,0,84,0,0,0,83,0,79,0,81,0,0,0,79,0,77,0,76,0,0,0,0,0,0,0,77,0,0,0,76,0,74,0,72,0,0,0,69,0,72,0,74,0,0,0,71,0,74,0,72,0,0,0,0,0,0,0], [48,48,48,55,53,53,48,48,50,50,57,57,55,55,48,48]]] },
  burger: { rock: 1, p: [[[72,0,76,0,79,0,81,0,79,0,76,0,72,0,0,0,72,0,76,0,79,0,81,79,0,0,76,0,79,0,0,0,84,0,0,84,82,0,81,0,79,0,76,0,79,0,0,0,72,0,75,76,0,0,72,0,70,0,67,0,72,0,0,0], [48,48,48,48]], [[77,0,81,0,84,0,86,0,84,0,81,0,77,0,0,0,77,0,81,0,84,0,86,84,0,0,81,0,77,0,0,0,72,0,76,0,79,0,81,0,79,0,76,0,72,0,0,0,76,0,0,76,79,0,76,0,74,0,72,0,76,0,0,0], [53,53,48,48]], [[79,0,83,0,86,0,88,0,86,0,83,0,79,0,0,0,77,0,81,0,84,0,86,0,84,0,81,0,77,0,0,0,72,0,75,76,79,0,76,0,72,0,75,76,79,0,81,0,79,0,0,76,74,0,71,0,67,0,71,0,74,0,0,0], [55,53,48,55]]] },
  burger2: { rock: 1, p: [[[79,0,0,79,0,0,79,0,76,0,79,0,81,0,79,0,77,0,0,77,0,0,77,0,74,0,77,0,79,0,77,0,76,0,79,0,84,0,83,0,81,0,79,0,76,0,0,0,74,0,76,0,77,0,79,0,81,0,79,0,74,0,0,0], [48,53,48,55]], 0, [[84,0,0,81,0,0,79,0,81,0,84,0,86,0,0,0,84,0,0,81,0,0,77,0,79,0,81,0,84,0,0,0,79,0,76,0,72,0,76,0,79,0,84,0,79,0,0,0,77,0,76,0,74,0,71,0,74,0,77,0,79,0,0,0], [53,53,48,55]]] },
  mapa2: { rock: 1, p: [[[67,0,72,0,76,0,72,0,79,0,0,76,0,0,72,0,69,0,72,0,77,0,72,0,81,0,0,77,0,0,72,0,67,0,72,0,76,0,79,0,84,0,0,79,0,0,76,0,74,0,77,0,76,0,74,0,72,0,0,0,67,0,0,0], [48,53,48,55]]] },
  noche: { v: .22, p: [[[69,0,0,0,72,0,0,0,71,0,0,0,68,0,0,0,69,0,0,0,76,0,0,0,74,0,72,0,71,0,0,0,69,0,0,0,72,0,0,0,77,0,0,0,76,0,0,0,75,0,76,0,72,0,71,0,69,0,0,0,0,0,0,0], [57,57,64,64,57,57,50,64,57,57,50,57,64,64,57,57]]] },
};
