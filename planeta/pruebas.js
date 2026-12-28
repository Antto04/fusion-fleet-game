/* Comprueba las reglas acordadas: node planeta/pruebas.js */
const R = require("./reglas.js"), ok = require("assert");
const con = (n, k, l, s) => Array.from({ length: n }, (_, i) => ({ i: 1000 + i, k, l, s }));
let S;
// Escudo activo: jamás se pierden recursos. Sin escudo: solo al perder la defensa.
for (let n = 0; n < 2000; n++) {
  S = R.nuevo(); let r = R.ataque(S); ok(r.on && S.esc === 600 && S.ale === 60);
  S = R.nuevo(); S.escudoOn = false; r = R.ataque(S); ok.equal(S.esc, r.gana ? 600 : 420);
}
S.ed.escudo = 15; ok.equal(Math.round(R.bonusEscudo(S) * 100), 20); S.ed.escudo = 1; ok.equal(Math.round(R.bonusEscudo(S) * 100), 6);
// Fusión: 2, 3 o 4 naves según el nivel; nunca por encima de 15, ni cazas, ni averiadas
for (let l = 1; l <= 14; l++) {
  const n = l <= 5 ? 2 : l <= 10 ? 3 : 4;
  S = R.nuevo(); S.naves = con(n - 1, "carguero", l, 3); ok.equal(R.fusionar(S, "carguero", l), null);
  S.naves = con(n, "carguero", l, 3); const h = R.fusionar(S, "carguero", l); ok(h.l === l + 1 && h.s === 3 && S.naves.length === 1);
}
S.naves = con(8, "carguero", 15, 3); ok.equal(R.fusionar(S, "carguero", 15), null);
S.naves = con(2, "carguero", 1, 3); S.naves[0].rota = 1; ok.equal(R.fusionar(S, "carguero", 1), null);
// Taller: 400 naves a la vez en una hora exacta
S = R.nuevo(); S.mis = []; S.naves = Object.keys(R.NAVES).flatMap((k, j) => con(100, k, 5, 3).map(h => ({ ...h, p: k === "caza" ? R.PIEZAS.map(() => [5, 3]) : undefined, i: h.i + j * 100, rota: 1 })));
ok.equal(R.repararTodas(S), 400); R.avanzar(S, 59); ok.equal(R.averiadas(S).length, 400); R.avanzar(S, 1); ok.equal(R.averiadas(S).length, 0);
// Al instante: gasta justo lo indicado, también si ya estaban en reparación
S.ed.taller = 15; S.naves.forEach(h => { h.rota = 1; }); R.repararTodas(S); R.avanzar(S, 17); ok.equal(R.averiadas(S).length, 400); R.avanzar(S, 1); ok.equal(R.averiadas(S).length, 0);
S.naves.forEach(h => { h.rota = 1; }); R.repararTodas(S); S.ale = R.costeRepTodas(S) + 7; ok.equal(R.repararYaTodas(S), 400); ok.equal(S.ale, 7);
S.naves[0].rota = 1; S.ale = 0; ok.equal(R.repararYaTodas(S), 0);
// Bahías de 100 desde el principio
for (const k in R.NAVES) ok.equal(R.bahia(R.nuevo(), k), 100);
// Piezas: abrir, montar y desmontar no crea ni pierde ninguna
const total = S => R.totalPiezas(S) + 5 * S.naves.filter(h => h.p).length;
S = R.nuevo(); S.mis = []; S.naves.forEach(h => { delete h.mis; }); S.cajas = 5000; let n = total(S);
ok.equal(R.abrirCajas(S, 5000).length, 5000); ok.equal(total(S), n + 5000); n = total(S);
R.mejorFlota(S); ok.equal(total(S), n);
ok(S.naves.filter(h => h.p).length === 100 && S.naves.some(h => h.p && h.p.some(p => p[0] >= 11)));
const P1 = R.poder(S); R.mejorFlota(S); ok.equal(R.poder(S), P1);
// Fusión de piezas: conserva el valor esperado en unidades y nunca deja negativos
R.fusionAuto(S, 14, [1, 2, 3, 4, 5], true); ok(S.piezas.every(x => x >= 0));
for (let l = 1; l < 15; l++) for (let t = 0; t < 5; t++) ok([1, 2, 3, 4, 5].reduce((a, s) => a + R.cuantasHay(S, t, l, s), 0) < R.cuantas(l));
// Laboratorio: máximo de Fusion Fleet, 96 contenedores y +18%
S = R.nuevo(); S.naves.push({ i: 999, k: "caza", l: 15, s: 5, p: R.PIEZAS.map(() => [15, 5]) });
ok.equal(R.insignia(S).n, 96); ok.equal(R.potenciador(S)[1].toFixed(2), "0.18"); ok.equal(R.insignia(R.nuevo()).n, 10);
// Atacar apaga el escudo y lo bloquea 4 horas exactas, se gane o se pierda
for (let j = 0; j < 200; j++) {
  S = R.nuevo(true); S.naves.forEach(h => { delete h.mis; }); S.mis = []; S.atq = 1e9; S.plasma = 200;
  ok(R.atacar(S, 0)); ok(!R.escudoActivo(S) && !R.escudo(S, true)); R.avanzar(S, 239); ok(!R.escudo(S, true)); R.avanzar(S, 1); ok(R.escudo(S, true) && R.escudoActivo(S));
}
// Cada ataque reinicia el bloqueo; en el modo libre no se puede atacar
S.naves.forEach(h => { delete h.rota; }); R.avanzar(S, 60); S.naves.forEach(h => { delete h.rota; }); ok(R.atacar(S, 1)); ok.equal(S.bloq, S.t + 240); ok.equal(R.atacar(R.nuevo(), 0), null);
// La temporada se detiene a los 30 días
S = R.nuevo(true); R.avanzar(S, 60 * 24 * 40); ok.equal(S.t, S.fin);
// Partida antigua con niveles de astillero: se retiran y se devuelve la obra
S = R.nuevo(); S.ed.astillero = 1; S.obras = [{ k: "astillero", t0: 0, t1: 7 }]; R.completar(S);
ok(S.ed.astillero === undefined && !S.obras.length && S.esc === 730 && S.ale === 80);
// Observatorio: un planeta por tanda, 20 naves por estrella, bonus de 12 horas y siguiente tanda al acabar
S = R.nuevo(); S.mis = []; R.tanda(S); ok.equal(S.mun.b.length, 10); ok.equal(R.escanear(S, 0), null);
S.naves.push({ i: 5000, k: "explorador", l: 15, s: 5 }); ok.equal(R.fallo(S), 0); ok(S.mun.b.every(p => R.calidad(S, p) === p.s));
const p0 = S.mun.b[3].s, c0 = R.escanear(S, 3); ok(c0.s === p0 && c0.fl.length === 20 * p0 && c0.fl.every(h => h.every(x => x[0] <= 3 * p0)));
ok.equal(R.escanear(S, 0), null); n = R.totalPiezas(S); ok.equal(R.transferir(S), 100 * p0); ok.equal(R.totalPiezas(S), n + 100 * p0); ok.equal(R.transferir(S), 0);
ok.equal(R.bonusMundo(S), 0.05 * p0); R.avanzar(S, 719); ok(R.bonusMundo(S) > 0 && !R.tanda(S).b); R.avanzar(S, 1); ok(R.bonusMundo(S) === 0 && R.tanda(S).b.length === 10);
for (let j = 0; j < 500; j++) { S.mun = null; const b = R.tanda(S).b.map(p => p.s); ok(b.filter(x => x === 5).length <= 1 && b.filter(x => x === 4).length <= 2 && Math.max(...b) >= 3); }
// Los nombres se conservan al rehacer la flota y se limpian al escribirlos
S = R.nuevo(); S.mis = []; S.naves.forEach(h => { delete h.mis; }); ok(R.renombrar(S, S.naves[0].i, "<b>Halcón</b>")); ok.equal(S.naves[0].n, "bHalcón/b"); R.mejorFlota(S); ok(S.naves.some(h => h.n === "bHalcón/b"));
console.log("Todo correcto");
