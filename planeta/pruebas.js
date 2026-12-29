/* Comprueba las reglas acordadas: node planeta/pruebas.js */
const R = require("./reglas.js"), ok = require("assert");
const con = (n, k, l, s) => Array.from({ length: n }, (_, i) => ({ i: 1000 + i, k, l, s }));
let S;
// Escudo activo: jamás se pierden recursos. Sin escudo: solo al perder la defensa.
for (let n = 0; n < 2000; n++) {
  S = R.nuevo(); let r = R.ataque(S); ok(r.on && S.esc === 600 && S.ale === 60);
  S = R.nuevo(); S.escudoOn = false; r = R.ataque(S); ok.equal(S.esc, r.gana ? 600 : 420);
}
// Escudo: 5% de base y 1% por nivel de la mejor electrónica, con el efecto de sus estrellas
const elec = (...ps) => { const S = R.nuevo(); S.naves = []; S.mis = []; ps.forEach(([l, s]) => { S.piezas[4 * 75 + (l - 1) * 5 + s - 1]++; }); return +(R.bonusEscudo(S) * 100).toFixed(2); };
ok.equal(elec(), 5); ok.equal(elec([1, 3]), 6); ok.equal(elec([15, 3]), 20); ok.equal(elec([15, 1]), 12.5); ok.equal(elec([15, 2]), 16.25); ok.equal(elec([15, 4]), 21.5); ok.equal(elec([15, 5]), 23);
ok.equal(elec([10, 1], [6, 3]), 11);                                             // manda el rendimiento, no el nivel
S = R.nuevo(); S.naves[0].p[4] = [9, 3]; ok.equal(Math.round(R.bonusEscudo(S) * 100), 14); ok.deepEqual(R.piezaDe(S, "escudo"), [9, 3, 9]);   // también cuenta si está montada
// Fusión: 2, 3 o 4 naves según el nivel; nunca por encima de 15, ni cazas, ni averiadas
for (let l = 1; l <= 14; l++) {
  const n = l <= 5 ? 2 : l <= 10 ? 3 : 4;
  S = R.nuevo(); S.naves = con(n - 1, "carguero", l, 3); ok.equal(R.fusionar(S, "carguero", l), null);
  S.naves = con(n, "carguero", l, 3); const h = R.fusionar(S, "carguero", l); ok(h.l === l + 1 && h.s === 3 && S.naves.length === 1);
}
S.naves = con(8, "carguero", 15, 3); ok.equal(R.fusionar(S, "carguero", 15), null);
S.naves = con(2, "carguero", 1, 3); S.naves[0].rota = 1; ok.equal(R.fusionar(S, "carguero", 1), null);
// Taller: de una en una y sin pulsar nada. 1, 2 o 3 minutos según el nivel
for (const [l, m] of [[1, 1], [5, 1], [6, 2], [10, 2], [11, 3], [15, 3]]) {
  S = R.nuevo(); S.mis = []; S.naves = con(4, "acorazado", l, 3); S.naves.forEach(h => { h.rota = 1; });
  R.avanzar(S, m - 0.01); ok.equal(R.averiadas(S).length, 4); ok.equal(S.naves.filter(h => h.rep).length, 1);
  R.avanzar(S, 0.02); ok.equal(R.averiadas(S).length, 3); ok(Math.abs(R.colaTaller(S)[2].t - 4 * m) < 1e-6); R.avanzar(S, 3 * m); ok.equal(R.averiadas(S).length, 0);
}
// Una ausencia larga vacía toda la cola: 400 naves de nivel 5 son 400 minutos
S = R.nuevo(); S.mis = []; S.naves = con(400, "carguero", 5, 3); S.naves.forEach(h => { h.rota = 1; }); R.avanzar(S, 399.5); ok.equal(R.averiadas(S).length, 1); R.avanzar(S, 1); ok.equal(R.averiadas(S).length, 0);
// Al instante: 1.000 aleaciones por nave; si no alcanza, las más fuertes primero
S.naves = con(5, "carguero", 5, 3); S.naves[4].l = 9; S.naves.forEach(h => { h.rota = 1; }); S.ale = 2999; ok.equal(R.repararYaTodas(S), 2); ok(S.ale === 999 && !S.naves[4].rota && R.averiadas(S).length === 3);
ok(!R.repararYa(S, S.naves[1].i)); S.ale = 4500; ok.equal(R.repararYaTodas(S), 3); ok.equal(S.ale, 1500);
ok.equal(R.topes(S).ale, 100000);
// Partida antigua con todas en reparación a la vez: pasa a la cola
S.naves.forEach(h => { h.rota = 1; h.rep = { t0: S.t, t1: S.t + 40 }; }); R.completar(S); R.avanzar(S, 1); ok.equal(S.naves.filter(h => h.rep).length, 1);
// Contenedores al momento, hasta llenar la bahía o agotar la materia
S = R.nuevo(); S.rd = { planta: 0 }; S.mat[0] = 350; ok.equal(R.crear(S, "acorazado", 0, 10), 3); ok.equal(S.mat[0], 50); ok(S.cont.every(c => R.abrir(S, c.i))); ok.equal(R.ocupadas(S, "acorazado"), 3);
S.mat[0] = 1e6; ok.equal(R.crear(S, "acorazado", 0, 100), 97); ok.equal(R.crear(S, "acorazado", 0), 0);
S.rd = { planta: 15 }; ok.equal(R.costeCont(S, 2), 840);
// Tiempos de Fusion Fleet: 5 minutos de ida como máximo, 10 de acción y la vuelta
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
// Partida antigua con niveles de edificios: se retiran y se devuelven las obras
S = R.nuevo(); S.ed = { mando: 2, planta: 1, taller: 1, escudo: 1, astillero: 1 }; S.obras = [{ k: "astillero", t0: 0, t1: 7 }, { k: "mando", t0: 0, t1: 9 }]; R.completar(S); R.avanzar(S, 10);
ok(!S.ed && !S.obras && S.esc === 600 + 130 + 272 && S.ale === 60 + 20 + 43);
// Observatorio: un planeta por tanda, 20 naves por estrella, bonus de 12 horas y siguiente tanda al acabar
S = R.nuevo(); S.mis = []; R.tanda(S); ok.equal(S.mun.b.length, 10); ok.equal(R.escanear(S, 0), null);
S.naves.push({ i: 5000, k: "explorador", l: 15, s: 5 }); ok.equal(R.fallo(S), 0); ok(S.mun.b.every(p => R.calidad(S, p) === p.s));
const p0 = S.mun.b[3].s, c0 = R.escanear(S, 3); ok(c0.s === p0 && c0.fl.length === 20 * p0 && c0.fl.every(h => h.every(x => x[0] <= 3 * p0)));
ok.equal(R.escanear(S, 0), null); n = R.totalPiezas(S); ok.equal(R.transferir(S), 100 * p0); ok.equal(R.totalPiezas(S), n + 100 * p0); ok.equal(R.transferir(S), 0);
ok.equal(R.bonusMundo(S), 0.05 * p0); R.avanzar(S, 719); ok(R.bonusMundo(S) > 0 && !R.tanda(S).b); R.avanzar(S, 1); ok(R.bonusMundo(S) === 0 && R.tanda(S).b.length === 10);
for (let j = 0; j < 500; j++) { S.mun = null; const b = R.tanda(S).b.map(p => p.s); ok(b.filter(x => x === 5).length <= 1 && b.filter(x => x === 4).length <= 2 && Math.max(...b) >= 3); }
// Los nombres se conservan al rehacer la flota y se limpian al escribirlos
S = R.nuevo(); S.mis = []; S.naves.forEach(h => { delete h.mis; }); ok(R.renombrar(S, S.naves[0].i, "<b>Halcón</b>")); ok.equal(S.naves[0].n, "bHalcón/b"); R.mejorFlota(S); ok(S.naves.some(h => h.n === "bHalcón/b"));
// Misiones por flotillas
const flota = (n, l = 5, s = 3) => { const S = R.nuevo(); S.mis = []; S.naves = Array.from({ length: n }, (_, i) => ({ i: 2000 + i, k: "caza", l, s, n: "C" + i, p: R.PIEZAS.map(() => [l, s]) })); S.mun = { b: null, cur: null }; return S; };
const ids = fl => fl.flatMap(f => f.s);
S = flota(100); let fl = R.mejores(S, "combate", 1); ok(fl.length === 10 && fl.every(f => f.s.length === 10) && new Set(ids(fl)).size === 100);
fl = R.flotilla(S, "combate", 1, []); ok(fl.length === 1 && fl[0].s.length === 10); fl = R.flotilla(S, "combate", 1, fl); ok(new Set(ids(fl)).size === 20);
for (let j = 0; j < 12; j++) fl = R.flotilla(S, "combate", 1, fl); ok.equal(ids(fl).length, 100);
ok.equal(R.mejores(S, "combate", 6).length, 0);                                  // el nivel 5 no alcanza la velocidad del sector 6
S = flota(20, 5, 1); { const p = R.previsto(S, "combate", 5, R.mejores(S, "combate", 1)), v = R.previsto(S, "combate", 1, R.mejores(S, "combate", 1)); ok(p.av && p.min <= 20); ok(Math.abs(v.min - (10 + 10 * 100 / v.vp)) < 1e-9); }
S = flota(9); ok.equal(R.lanzar(S, "combate", 1, R.mejores(S, "combate", 1)), null); ok.equal(R.lanzar(S, "exploracion", 1, R.mejores(S, "exploracion", 1)), null);
// El informe espera: las naves no vuelven hasta decidir. Combatir y retirarse terminan siempre
for (let j = 0; j < 60; j++) for (const k of ["combate", "exploracion", "asedio", "hallazgo", "transporte"]) {
  S = flota(100, 8); S.pi = 1000; S.plasma = 0; S.naves.push({ i: 1, k: "carguero", l: 8, s: 3, n: "x" }, { i: 2, k: "acorazado", l: 8, s: 3, n: "y" });
  const e0 = total(S), pi = S.pi, m = R.lanzar(S, k, 3, R.mejores(S, k, 3)); ok(m, k); ok(m.enc || k === "exploracion" || k === "transporte");
  R.avanzar(S, m.t1 - S.t); ok.equal(R.pendiente(S, m), !!m.enc);
  if (m.enc) { R.avanzar(S, 5000); ok.equal(S.mis.length, 1); const v = R.informe(S, m); ok(v.N === m.en.length); if (j % 2) ok(R.retirarse(S, m.i)); else ok(R.combatir(S, m.i)); ok(!R.combatir(S, m.i)); }
  R.avanzar(S, 2000); ok.equal(S.mis.length, 0); ok(S.naves.every(h => !h.mis)); const x = S.inf[0]; ok.equal(x.k, k);
  ok.equal(S.naves.filter(h => h.rota).length, x.av);
  ok.equal(total(S), e0 + x.pz.length + 5 * (x.res + (x.el ? 1 : 0)));              // solo entran piezas halladas, rescates y élite
  if (k === "hallazgo") { ok.equal(S.pi, x.dec === "r" ? pi : pi - 30); if (x.el) ok(R.enBahia(S, 2).length === 1 && R.enBahia(S, 2)[0].l === 3); }
  if (x.dec === "r") ok(!Object.keys(x.b).length && !x.res);
}
// Bahías: 10 huecos, cola de espera e incorporación
S = flota(99); for (let j = 0; j < 400 && !S.rp.length; j++) { S.naves.forEach(h => { delete h.rota; }); const m = R.lanzar(S, "combate", 1, R.mejores(S, "combate", 1)); R.avanzar(S, m.t1 - S.t); R.combatir(S, m.i); R.avanzar(S, 200); }
ok(R.enBahia(S, 1).length === 10 && S.rp.length); let r0 = R.enBahia(S, 1)[0]; const cola = S.rp.length; ok(R.incorporar(S, r0.i)); ok(R.enBahia(S, 1).length === 10 && S.rp.length === cola - 1 && R.ocupadas(S, "caza") === 100);
ok(!R.incorporar(S, R.enBahia(S, 1)[0].i)); R.desmontarBahias(S); ok(!R.enBahia(S, 1).length && !S.rp.length);
// Automatización: repite sola, solo combate sin averías previstas y se detiene a las 48 horas sin entrar
S = flota(100, 12, 4); S.vis = 0; R.lanzar(S, "combate", 2, R.mejores(S, "combate", 2), { au: { c: 0 } }); R.avanzar(S, 60 * 24 * 10);
ok(S.mis.length === 0 && S.an.length === 1 && S.an[0].a.c > 20 && S.t - S.vis > 2880 && /48 horas|averiada/.test(S.an[0].why));
S = flota(100, 12, 4); R.lanzar(S, "exploracion", 2, R.mejores(S, "exploracion", 2), { au: { c: 0 } }); ok(R.detener(S, S.mis[0].i)); R.avanzar(S, 400);
if (S.mis.length) { ok(R.pendiente(S, S.mis[0])); R.combatir(S, S.mis[0].i); R.avanzar(S, 400); } ok(!S.mis.length && S.an.length === 1);
// Misión guardada con las reglas anteriores
S = R.nuevo(); const v0 = S.naves.slice(0, 3); S.mis = [{ i: 77, k: "combate", sn: 1, ids: v0.map(h => h.i), p: 1, r: 1, ec: 0, gan: { esc: 50 }, t0: 0, t1: 20 }]; S.naves.forEach(h => { delete h.mis; }); v0.forEach(h => { h.mis = 77; }); R.completar(S); R.avanzar(S, 21); ok(!S.mis.length && S.esc === 650 && v0.every(h => !h.mis));
// Fusión por casillas: la vista previa coincide con el resultado
S = flota(0); S.cajas = 3000; R.abrirCajas(S, 3000); S.rd = { mando: 15 }; const mk = ["0-1", "1-1", "2-3"], vf = R.verFusion(S, mk, [1, 2, 3], true), e1 = S.esc; ok.equal(R.fusionMarcada(S, mk, [1, 2, 3], true), vf.n); ok.equal(S.esc - e1, vf.esc);
console.log("Todo correcto");
