/* Comprueba las reglas acordadas: node planeta/pruebas.js */
const R = require("./reglas.js"), ok = require("assert");
const con = (n, k, l, s) => Array.from({ length: n }, (_, i) => ({ i: 1000 + i, k, l, s }));
let S;
// Escudo activo: jamás se pierden recursos. Sin escudo: solo al perder la defensa.
for (let n = 0; n < 2000; n++) {
  S = R.nuevo(); let r = R.ataque(S); ok(r.on && S.esc === 600 && S.ale === 60);
  S = R.nuevo(); S.escudoOn = false; r = R.ataque(S); ok.equal(S.esc, r.gana ? 600 : 420);
}
S.ed.escudo = 15; ok.equal(Math.round(R.bonusEscudo(S) * 100), 19);
// Fusión: 2, 3 o 4 naves según el nivel; nunca por encima de 15, ni cazas, ni averiadas
for (let l = 1; l <= 14; l++) {
  const n = l <= 5 ? 2 : l <= 10 ? 3 : 4;
  S = R.nuevo(); S.naves = con(n - 1, "carguero", l, 3); ok.equal(R.fusionar(S, "carguero", l), null);
  S.naves = con(n, "carguero", l, 3); const h = R.fusionar(S, "carguero", l); ok(h.l === l + 1 && h.s === 3 && S.naves.length === 1);
}
S.naves = con(8, "carguero", 15, 3); ok.equal(R.fusionar(S, "carguero", 15), null);
S.naves = con(8, "caza", 1, 3); ok.equal(R.fusionar(S, "caza", 1), null);
S.naves = con(2, "carguero", 1, 3); S.naves[0].rota = 1; ok.equal(R.fusionar(S, "carguero", 1), null);
// Taller: 400 naves a la vez en una hora exacta
S = R.nuevo(); S.mis = []; S.naves = Object.keys(R.NAVES).flatMap((k, j) => con(100, k, 5, 3).map(h => ({ ...h, i: h.i + j * 100, rota: 1 })));
ok.equal(R.repararTodas(S), 400); R.avanzar(S, 59); ok.equal(R.averiadas(S).length, 400); R.avanzar(S, 1); ok.equal(R.averiadas(S).length, 0);
// Al instante: gasta justo lo indicado, también si ya estaban en reparación
S.naves.forEach(h => { h.rota = 1; }); R.repararTodas(S); S.ale = R.costeRepTodas(S) + 7; ok.equal(R.repararYaTodas(S), 400); ok.equal(S.ale, 7);
S.naves[0].rota = 1; S.ale = 0; ok.equal(R.repararYaTodas(S), 0);
// Bahías de 100 desde el principio
for (const k in R.NAVES) ok.equal(R.bahia(R.nuevo(), k), 100);
console.log("Todo correcto");
