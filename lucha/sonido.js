/* Música y efectos hechos al vuelo con Web Audio; todo original. */
var SON = (function () {
'use strict';
var ac = null, gm, gf, ruido, puesta = null, sig = 0, paso = 0, reloj = 0, vol = {m: 1, f: 1};
var N = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
function nota(s) { var a = s.charAt(1), k = N[s.charAt(0)] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + 12 * (+s.charAt(s.length - 1) + 1); return 440 * Math.pow(2, (k - 69) / 12); }
function mel(l) { var r = {}, t = 0; l.join(' ').split(/\s+/).forEach(function (w) { var p = w.split(':'); if (p[0] !== '-') r[t] = [nota(p[0]), +p[1]]; t += +p[1]; }); r.n = t; return r; }
var AC = {'': [0, 4, 7], m: [0, 3, 7]};
function acorde(s) { var m = /m$/.test(s), b = m ? s.slice(0, -1) : s; return {b: nota(b + '2'), n: AC[m ? 'm' : ''].map(function (k) { return nota(b + '4') * Math.pow(2, k / 12); })}; }
var MUS = {
  plaza: {bpm: 142, onda: 'square', est: 'rock', ac: 'Am G F E Am G F E', m: ['A4:3 C5:3 E5:2 D5:2 C5:2 B4:2 A4:2 B4:3 D5:3 G5:2 F5:2 D5:2 B4:4 A4:3 C5:3 F5:2 E5:2 C5:2 A4:4 G#4:3 B4:3 E5:2 F5:1 E5:1 D5:1 C5:1 B4:4', 'E5:2 A5:4 G5:2 F5:2 E5:2 D5:2 C5:2 D5:2 G5:4 F5:2 E5:2 D5:2 C5:2 B4:2 C5:2 F5:4 E5:2 D5:2 C5:2 B4:2 A4:2 G#4:2 B4:2 D5:2 F5:2 E5:8']},
  lab: {bpm: 130, onda: 'sawtooth', est: 'synth', ac: 'Dm Bb C Am Dm Bb C A', m: ['D5:6 F5:2 E5:4 D5:4 Bb4:6 D5:2 F5:4 D5:4 C5:6 E5:2 G5:4 E5:4 A4:4 C5:4 E5:8', 'A5:3 F5:3 D5:2 A5:3 F5:3 D5:2 Bb5:3 F5:3 D5:2 G5:2 F5:2 D5:4 G5:3 E5:3 C5:2 F5:2 E5:2 C5:4 C#5:4 E5:4 A5:8']},
  menu: {bpm: 108, onda: 'square', est: 'synth', ac: 'Em C D B Em C D B', m: ['E4:2 G4:2 B4:4 -:2 A4:2 G4:4 E4:2 G4:2 C5:4 -:2 B4:2 G4:4 F#4:2 A4:2 D5:4 -:2 C5:2 A4:4 D#5:4 B4:4 F#4:8', 'B4:2 E5:4 D5:2 B4:4 G4:4 C5:2 E5:4 D5:2 C5:4 G4:4 D5:2 F#5:4 E5:2 D5:4 A4:4 F#5:4 D#5:4 B4:8']},
  circuito: {bpm: 152, onda: 'square', est: 'rock', ac: 'G C D G Em C D D', m: ['D5:2 B4:2 G4:2 B4:2 D5:3 E5:3 D5:2 E5:2 C5:2 G4:2 C5:2 E5:3 G5:3 E5:2 F#5:3 E5:3 D5:2 A4:4 D5:4 B4:3 D5:3 G5:2 D5:8', 'G5:3 F#5:3 E5:2 B4:4 E5:4 E5:3 D5:3 C5:2 G4:4 C5:4 D5:2 E5:2 F#5:2 D5:2 A5:4 F#5:4 G5:2 F#5:2 E5:2 F#5:2 D5:8']},
  intro: {bpm: 126, onda: 'sawtooth', est: 'rock', ac: 'Em Em C D Em C D B', m: ['E4:8 -:4 G4:2 A4:2 B4:8 -:4 A4:2 G4:2 C5:6 B4:2 A4:4 G4:4 F#4:4 A4:4 D5:8 E5:6 D5:2 B4:4 G4:4 C5:4 E5:4 G5:8 F#5:4 A5:4 D5:4 F#5:4 D#5:8 F#5:4 B5:4']},
  gana: {bpm: 132, onda: 'square', est: 'rock', ac: 'C F G C', m: ['C5:2 E5:2 G5:4 E5:2 G5:2 C6:4 A5:3 G5:1 F5:4 A5:4 C6:4 B5:3 A5:1 G5:4 B5:4 D6:4 C6:4 G5:4 C6:8']}
};
Object.keys(MUS).forEach(function (k) { var m = MUS[k]; m.m = mel(m.m); m.ac = m.ac.split(' ').map(acorde); });
function abre() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
  var c = ac.createDynamicsCompressor(); c.connect(ac.destination); gm = ac.createGain(); gf = ac.createGain(); gm.connect(c); gf.connect(c); gm.gain.value = .2 * vol.m; gf.gain.value = .55 * vol.f;
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = ruido.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (puesta) { var p = puesta; puesta = null; musica(p); } ac.resume();
}
function env(g, t, v, d, a) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
function tono(f, d, tipo, v, t, f2, dest) { var o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, v, d); o.connect(g); g.connect(dest || gf); o.start(t); o.stop(t + d + .02); }
function rui(d, v, t, fr, q, tipo, fr2, dest) { var s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = ruido; f.type = tipo || 'bandpass'; f.frequency.setValueAtTime(fr, t); if (fr2) f.frequency.exponentialRampToValueAtTime(fr2, t + d); f.Q.value = q || 1; env(g, t, v, d); s.connect(f); f.connect(g); g.connect(dest || gf); s.start(t, Math.random() * .5, d + .05); }
function toca() { // va escribiendo la música un poco por delante
  if (!ac || !puesta || ac.state !== 'running') return; var m = MUS[puesta], s = 60 / m.bpm / 4; if (sig < ac.currentTime) sig = ac.currentTime + .05;
  while (sig < ac.currentTime + .18) {
    var p = paso % m.m.n, a = m.ac[Math.floor(p / 16) % m.ac.length], k = p % 16, t = sig, n = m.m[p];
    if (n) { tono(n[0], n[1] * s * .95, m.onda, .2, t, 0, gm); tono(n[0] * 1.006, n[1] * s * .9, m.onda, .1, t + .012, 0, gm); }
    if (m.est === 'rock') { if (k % 2 === 0) tono(a.b * (k % 4 === 2 ? 2 : 1), s * 1.7, 'triangle', .62, t, 0, gm); if (k % 8 === 0 || k === 6 || k === 11) a.n.forEach(function (f) { tono(f, s * 1.6, 'sawtooth', .055, t, 0, gm); });
      if (k === 0 || k === 6 || k === 8 || k === 10) tono(150, .14, 'sine', .9, t, 42, gm); if (k === 4 || k === 12) { rui(.15, .5, t, 1900, .6, 'bandpass', 0, gm); tono(210, .09, 'triangle', .35, t, 120, gm); } rui(.04, k % 4 === 2 ? .2 : .1, t, 8000, 1, 'highpass', 0, gm); }
    else { if (k % 4 === 2 || k % 4 === 3 || k % 4 === 0) tono(a.b, s * .85, 'sawtooth', .2, t, 0, gm); tono(a.n[[0, 1, 2, 1][k % 4]] * (k % 8 > 3 ? 2 : 1), s * .9, 'triangle', .16, t, 0, gm);
      if (k % 4 === 0) tono(140, .15, 'sine', .8, t, 42, gm); if (k === 4 || k === 12) rui(.17, .42, t, 1500, .5, 'bandpass', 0, gm); if (k % 4 === 2) rui(.05, .2, t, 7500, 1, 'highpass', 0, gm); }
    paso++; sig += s;
  }
}
function musica(n) { if (puesta === n) return; puesta = n; paso = 0; sig = 0; clearInterval(reloj); if (n) reloj = setInterval(toca, 40); }
var FX = {
  mueve: function (t) { tono(660, .06, 'square', .12, t); }, ok: function (t) { tono(660, .08, 'square', .16, t); tono(990, .14, 'square', .16, t + .07); }, atras: function (t) { tono(440, .1, 'square', .14, t, 300); },
  aire: function (t) { rui(.13, .32, t, 900, 1.6, 'bandpass', 2600); }, airef: function (t) { rui(.2, .45, t, 500, 1.4, 'bandpass', 2000); },
  golpe: function (t) { rui(.1, .85, t, 1500, .8, 'bandpass', 500); tono(230, .1, 'triangle', .8, t, 80); }, golpef: function (t) { rui(.2, 1, t, 1100, .6, 'lowpass', 180); tono(170, .22, 'sine', 1, t, 42); rui(.06, .6, t, 3500, 1); },
  cubre: function (t) { tono(320, .08, 'square', .2, t, 180); rui(.07, .4, t, 2600, 2); }, salto: function (t) { tono(220, .12, 'sine', .25, t, 420); }, suelo: function (t) { tono(95, .2, 'sine', .9, t, 38); rui(.14, .5, t, 400, .7, 'lowpass'); },
  onda: function (t) { tono(180, .35, 'sawtooth', .28, t, 900); tono(900, .3, 'sine', .25, t + .05, 300); }, viento: function (t) { rui(.55, .7, t, 400, 2.2, 'bandpass', 1900); }, sube: function (t) { tono(160, .4, 'sawtooth', .28, t, 980); rui(.3, .3, t, 700, 1.2, 'bandpass', 2600); },
  rueda: function (t) { tono(110, .4, 'sawtooth', .35, t, 240); rui(.3, .4, t, 600, 1.5, 'bandpass', 1500); }, motor: function (t) { [0, .13, .26, .39].forEach(function (d, i) { tono(62 + i * 20, .17, 'sawtooth', .5, t + d, 120 + i * 34); tono(94 + i * 30, .17, 'square', .16, t + d, 180 + i * 50); }); },
  magia: function (t) { [880, 1175, 1480, 1760].forEach(function (f, i) { tono(f, .22, 'triangle', .3, t + i * .05); }); }, globo: function (t) { tono(300, .22, 'sine', .5, t, 900); }, plof: function (t) { rui(.3, .9, t, 1800, .7, 'bandpass', 300); tono(500, .15, 'sine', .4, t, 120); },
  super: function (t) { tono(80, .8, 'sawtooth', .35, t, 700); tono(120, .8, 'square', .14, t, 1050); rui(.8, .35, t, 300, 1, 'bandpass', 4000); }, chocan: function (t) { rui(.35, .9, t, 2400, .5, 'bandpass', 200); tono(500, .3, 'square', .22, t, 60); },
  ko: function (t) { tono(120, 1.1, 'sine', 1, t, 28); rui(.9, .9, t, 1500, .4, 'lowpass', 90); tono(620, .7, 'sawtooth', .2, t, 70); }, campana: function (t) { [0, .24].forEach(function (d) { tono(1180, .7, 'sine', .4, t + d); tono(1770, .5, 'sine', .22, t + d); tono(2950, .3, 'sine', .12, t + d); }); }, rayo: function (t) { rui(.12, .1, t, 5000, 3); }
};
return {abre: abre, musica: musica, fx: function (n) { if (ac && ac.state === 'running' && vol.f) FX[n](ac.currentTime + .001); }, vol: function (m, f) { vol.m = m; vol.f = f; if (ac) { gm.gain.value = .2 * m; gf.gain.value = .55 * f; } }, duerme: function (s) { if (ac) s ? ac.suspend() : ac.resume(); }};
})();
