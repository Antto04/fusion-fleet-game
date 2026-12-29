/* Comprueba las reglas acordadas: node planeta/pruebas.js */
const R = require("./reglas.js"), ok = require("assert");
const con = (n, k, l, s) => Array.from({ length: n }, (_, i) => ({ i: 1000 + i, k, l, s }));
let S;
// Inicio: una nave de nivel 1 y 3★ de cada tipo, sin misiones y con el plasma lleno
S = R.nuevo(); ok.deepEqual(S.naves.map(h => [h.k, h.l, h.s]), Object.keys(R.NAVES).map(k => [k, 1, 3])); ok.equal(S.mis.length, 0); ok.equal(S.plasma, 10000);
S.ola.n = 1e9; R.avanzar(S, 60); ok(Math.abs(S.plasma - 9900) < 1e-6); R.avanzar(S, 99 * 60 - 1); ok(R.escudoActivo(S)); R.avanzar(S, 1); ok(!R.escudoActivo(S) && !S.escudoOn);
// Acorazado: un caza con diez veces la vida y el ataque
{ const [v, a, h, d, e] = R.unidad({ k: "acorazado", l: 7, s: 2 }), c = R.unidad({ k: "caza", p: R.PIEZAS.map(() => [7, 2]) }); ok.deepEqual([v, a, h, d, e], [c[0], c[1] * 10, c[2] * 10, c[3], c[4]]); }
// Carguero: 5 por nivel y por las estrellas; igual en plasma que en aleaciones y en cualquier sector
ok.equal(R.carga({ l: 1, s: 3 }), 5); ok.equal(R.carga({ l: 15, s: 5 }), 90);
for (const [sn, c] of [[1, "ale"], [3, "plasma"]]) { S = R.nuevo(); S.naves = con(10, "carguero", 6, 4); const e = R.previsto(S, "transporte", sn, R.mejores(S, "transporte", sn), c); ok.equal(e.gan[c], 330); ok(e.min > 10 && e.min <= 20); }
// Contenedores: un reparto cada 4 horas, también en las ausencias
S = R.nuevo(); R.avanzar(S, 239); ok.equal(S.cajas, 100); ok.equal(R.reparto(S), 240); R.avanzar(S, 1); ok.equal(S.cajas, 110); R.avanzar(S, 1440); ok.equal(S.cajas, 170);
// Ataques: un sorteo cada 5 minutos, 1% más cada vez; uno por hora de media
{ let s = 0; for (let j = 0; j < 20000; j++) { const X = { t: 5, ola: {} }; R.vigilar(X); ok(X.ola.n >= 10 && X.ola.n <= 505); s += X.ola.n - 5; } ok(Math.abs(s / 20000 - 61) < 1.5, s / 20000); }
// Con escudo no pasa nada, ni en meses
S = R.nuevo(); S.plasma = 1e9; R.avanzar(S, 30 * 1440); ok(S.ola.fr > 600 && S.ola.fr < 820 && S.esc === 600 && S.ale === 60 && !S.naves.some(h => h.rota) && !S.ola.a);
// Sin escudo: ganar da escombros; perder cuesta el 10%. Encenderlo a tiempo la frena
{ let g = 0, p = 0; const niv = {};
  for (let j = 0; j < 400; j++) {
    S = R.nuevo(); S.escudoOn = false; S.esc = 1e6; S.ale = 1000; S.naves.push(...Array.from({ length: 20 }, (_, i) => ({ i: 900 + i, k: "caza", l: 4, s: 3, n: "D" + i, p: R.PIEZAS.map(() => [4, 3]) })));
    const a = R.oleada(S); niv[a.sn] = 1; ok(a.t1 - S.t >= 1 && a.t1 - S.t <= 5 && a.en.length >= 5 && a.en.length <= 105); ok.equal(R.oleada(S), a);
    if (j % 4 === 0) { R.escudo(S, true); R.avanzar(S, a.t1 - S.t + 1e-9); ok(S.ola.fr === 1 && S.esc === 1e6 && !S.ola.a); continue; }
    R.avanzar(S, a.t1 - S.t + 1e-9); const u = S.ola.u; ok(!S.ola.a && S.ola.n > S.t); ok.equal(S.naves.filter(h => h.rota).length, u.av); ok(S.naves.every(h => !h.rota || h.k === "caza" || h.k === "acorazado"));
    if (u.win) { g++; ok(S.esc === 1e6 + u.gan && u.gan > 0 && S.ale === 1000); } else { p++; ok.equal(S.esc, 1e6 + u.gan - Math.round((1e6 + u.gan) * 0.1)); ok.equal(S.ale, 900); }
  } ok(g > 50 && p > 10 && Object.keys(niv).length >= 8, g + " " + p); }
// Edificios: manda la quinta mejor pieza, suelta o montada, con el efecto de sus estrellas
const con5 = (t, ...ps) => { const S = R.nuevo(); S.naves = []; S.mis = []; ps.forEach(([l, s, n]) => { S.piezas[t * 75 + (l - 1) * 5 + s - 1] += n; }); return S; };
const def = (...ps) => +(R.bonusEscudo(con5(3, ...ps)) * 100).toFixed(2);
ok.equal(def(), 5); ok.equal(def([15, 5, 4]), 5); ok.equal(def([1, 3, 5]), 6); ok.equal(def([15, 3, 5]), 20); ok.equal(def([15, 1, 5]), 12.5); ok.equal(def([15, 2, 5]), 16.25); ok.equal(def([15, 4, 5]), 21.5); ok.equal(def([15, 5, 5]), 23);
ok.equal(def([15, 5, 4], [6, 3, 1]), 11); ok.equal(def([10, 1, 5], [6, 3, 5]), 11); ok.deepEqual(R.piezaDe(con5(3, [15, 5, 4], [6, 3, 1]), "escudo"), [6, 3, 6, 4]);
S = con5(3, [9, 3, 4]); S.naves = [{ i: 1, k: "caza", l: 1, s: 3, p: [[1, 3], [1, 3], [1, 3], [9, 3], [1, 3]] }]; ok.equal(Math.round(R.bonusEscudo(S) * 100), 14);
// Observatorio: escaneo de Fusion Fleet con electrónica. Exacto con 120%
ok.equal(R.escaneoObs(con5(4, [15, 5, 5])), 120); ok.equal(R.fallo(con5(4, [15, 5, 5])), 0); ok.equal(R.escaneoObs(con5(4, [1, 3, 5])), 52); ok.equal(R.fallo(con5(4, [15, 5, 4])), 1);
// Planta: 5 motores de cada grupo de niveles, sin contar estrellas
S = con5(1, [5, 5, 5], [6, 1, 4]); S.mat = [1e4, 1e4, 1e4]; ok.equal(R.puedeCrear(S, "acorazado", 0), ""); ok(R.puedeCrear(S, "acorazado", 1)); S.piezas[75 + 14 * 5]++; ok.equal(R.puedeCrear(S, "acorazado", 1), ""); ok(R.puedeCrear(S, "acorazado", 2));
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
  S = R.nuevo(); S.rd = { taller: 0 }; S.mis = []; S.naves = con(4, "acorazado", l, 3); S.naves.forEach(h => { h.rota = 1; });
  R.avanzar(S, m - 0.01); ok.equal(R.averiadas(S).length, 4); ok.equal(S.naves.filter(h => h.rep).length, 1);
  R.avanzar(S, 0.02); ok.equal(R.averiadas(S).length, 3); ok(Math.abs(R.colaTaller(S)[2].t - 4 * m) < 1e-6); R.avanzar(S, 3 * m); ok.equal(R.averiadas(S).length, 0);
}
S.rd = { taller: 18 }; S.naves.forEach(h => { h.rota = 1; }); R.avanzar(S, 0); ok(Math.abs(R.colaTaller(S)[3].t - S.t - 4 * 3 * 0.64) < 1e-6);
// Una ausencia larga vacía toda la cola: 400 naves de nivel 5 son 400 minutos
S = R.nuevo(); S.rd = { taller: 0 }; S.mis = []; S.naves = con(400, "carguero", 5, 3); S.naves.forEach(h => { h.rota = 1; }); R.avanzar(S, 399.5); ok.equal(R.averiadas(S).length, 1); R.avanzar(S, 1); ok.equal(R.averiadas(S).length, 0);
// Al instante: 100 aleaciones por nave; si no alcanza, las más fuertes primero
S.naves = con(5, "carguero", 5, 3); S.naves[4].l = 9; S.naves.forEach(h => { h.rota = 1; }); S.ale = 299; ok.equal(R.repararYaTodas(S), 2); ok(S.ale === 99 && !S.naves[4].rota && R.averiadas(S).length === 3);
ok(!R.repararYa(S, S.naves[1].i)); S.ale = 450; ok.equal(R.repararYaTodas(S), 3); ok.equal(S.ale, 150);
S.naves = con(100, "carguero", 15, 3); S.naves.forEach(h => { h.rota = 1; }); S.ale = 10000; ok.equal(R.repararYaTodas(S), 100); ok.equal(S.ale, 0);
delete S.al2; S.ale = 60000; R.completar(S); R.completar(S); ok.equal(S.ale, 6000);
ok.equal(R.topes(S).ale, 10000);
// Partida antigua con todas en reparación a la vez: pasa a la cola
S.naves.forEach(h => { h.rota = 1; h.rep = { t0: S.t, t1: S.t + 40 }; }); R.completar(S); R.avanzar(S, 1); ok.equal(S.naves.filter(h => h.rep).length, 1);
// Contenedores al momento, hasta llenar la bahía o agotar la materia
S = R.nuevo(); S.rd = { planta: 1 }; S.naves = []; S.mat[0] = 350; ok.equal(R.crear(S, "acorazado", 0, 10), 3); ok.equal(S.mat[0], 50); ok(S.cont.every(c => R.abrir(S, c.i))); ok.equal(R.ocupadas(S, "acorazado"), 3);
S.mat[0] = 1e6; ok.equal(R.crear(S, "acorazado", 0, 100), 97); ok.equal(R.crear(S, "acorazado", 0), 0);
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
  S = R.nuevo(true); S.naves.push(...con(5, "caza", 1, 3).map(h => ({ ...h, p: R.PIEZAS.map(() => [1, 3]) }))); S.ola.n = 1e9; S.plasma = 900;
  ok(R.atacar(S, 0)); ok(!R.escudoActivo(S) && !R.escudo(S, true)); R.avanzar(S, 239); ok(!R.escudo(S, true)); R.avanzar(S, 1); ok(R.escudo(S, true) && R.escudoActivo(S));
}
// Cada ataque reinicia el bloqueo; en el modo libre no se puede atacar
S.naves.forEach(h => { delete h.rota; }); R.avanzar(S, 60); S.naves.forEach(h => { delete h.rota; }); ok(R.atacar(S, 1)); ok.equal(S.bloq, S.t + 240); ok.equal(R.atacar(R.nuevo(), 0), null);
// La temporada se detiene a los 30 días
S = R.nuevo(true); R.avanzar(S, 60 * 24 * 40); ok.equal(S.t, S.fin);
// Partida antigua con niveles de edificios: se retiran y se devuelven las obras
S = R.nuevo(); S.pl4 = 1; S.ed = { mando: 2, planta: 1, taller: 1, escudo: 1, astillero: 1 }; S.obras = [{ k: "astillero", t0: 0, t1: 7 }, { k: "mando", t0: 0, t1: 9 }]; R.completar(S); R.avanzar(S, 10);
ok(!S.ed && !S.obras && S.esc === 600 + 130 + 272 && S.ale === 60 + 20 + 43);
// Observatorio: un planeta por tanda, 20 naves por estrella, bonus de 12 horas y siguiente tanda al acabar
S = R.nuevo(); S.mis = []; R.tanda(S); ok.equal(S.mun.b.length, 10); S.rd = { observatorio: 120 }; ok.equal(R.fallo(S), 0); ok(S.mun.b.every(p => R.calidad(S, p) === p.s));
const p0 = S.mun.b[3].s, c0 = R.escanear(S, 3); ok(c0.s === p0 && c0.fl.length === 20 * p0 && c0.fl.every(h => h.every(x => x[0] <= 3 * p0)));
ok.equal(R.escanear(S, 0), null); n = R.totalPiezas(S); ok.equal(R.transferir(S), 100 * p0); ok.equal(R.totalPiezas(S), n + 100 * p0); ok.equal(R.transferir(S), 0);
ok.equal(R.bonusMundo(S), 0.05 * p0); R.avanzar(S, 719); ok(R.bonusMundo(S) > 0 && !R.tanda(S).b); R.avanzar(S, 1); ok(R.bonusMundo(S) === 0 && R.tanda(S).b.length === 10);
ok.equal(S.mun.bt, S.t + 720); ok(!R.restablecer(S)); R.avanzar(S, 720); ok(!R.tanda(S).b && S.mun.cad); ok.equal(R.escanear(S, 0), null); ok(R.restablecer(S)); ok(S.mun.b.length === 10 && S.mun.bt === S.t + 720);
R.escanear(S, 0); R.avanzar(S, 1440); ok(R.tanda(S).cad); ok(R.restablecer(S) && S.mun.b && S.mun.cur.fl.length && R.transferir(S) > 0);
for (let j = 0; j < 500; j++) { S.mun = null; const b = R.tanda(S).b.map(p => p.s); ok(b.filter(x => x === 5).length <= 1 && b.filter(x => x === 4).length <= 2 && Math.max(...b) >= 3); }
// Los nombres se conservan al rehacer la flota y se limpian al escribirlos
S = R.nuevo(); S.mis = []; S.naves.forEach(h => { delete h.mis; }); ok(R.renombrar(S, S.naves[0].i, "<b>Halcón</b>")); ok.equal(S.naves[0].n, "bHalcón/b"); R.mejorFlota(S); ok(S.naves.some(h => h.n === "bHalcón/b"));
// Misiones por flotillas
const flota = (n, l = 5, s = 3) => { const S = R.nuevo(); S.mis = []; S.naves = Array.from({ length: n }, (_, i) => ({ i: 2000 + i, k: "caza", l, s, n: "C" + i, p: R.PIEZAS.map(() => [l, s]) })); S.mun = { b: null, cur: null }; S.ola.n = 1e9; return S; };
const ids = fl => fl.flatMap(f => f.s);
S = flota(100); let fl = R.mejores(S, "combate", 1); ok(fl.length === 10 && fl.every(f => f.s.length === 10) && new Set(ids(fl)).size === 100);
fl = R.flotilla(S, "combate", 1, []); ok(fl.length === 1 && fl[0].s.length === 10); fl = R.flotilla(S, "combate", 1, fl); ok(new Set(ids(fl)).size === 20);
for (let j = 0; j < 12; j++) fl = R.flotilla(S, "combate", 1, fl); ok.equal(ids(fl).length, 100);
ok.equal(R.mejores(S, "combate", 6).length, 0);                                  // el nivel 5 no alcanza la velocidad del sector 6
S = flota(20, 5, 1); { const p = R.previsto(S, "combate", 5, R.mejores(S, "combate", 1)), v = R.previsto(S, "combate", 1, R.mejores(S, "combate", 1)); ok(p.av && p.min <= 20); ok(Math.abs(v.min - (10 + 10 * 100 / v.vp)) < 1e-9); }
S = flota(9); ok.equal(R.lanzar(S, "combate", 1, R.mejores(S, "combate", 1)), null); ok.equal(R.lanzar(S, "exploracion", 1, R.mejores(S, "exploracion", 1)), null);
// El informe espera: las naves no vuelven hasta decidir. Combatir y retirarse terminan siempre
for (let j = 0; j < 60; j++) for (const k of Object.keys(R.MISIONES)) {
  S = flota(100, 8); S.pi = 1000; S.plasma = 0; S.escudoOn = false; S.naves.push(...["carguero", "explorador", "acorazado"].flatMap((k, a) => con(12, k, 8, 3).map((h, b) => ({ ...h, i: 100 + a * 20 + b, n: k + b }))));
  const e0 = total(S), n0 = S.naves.length, M = R.MISIONES[k], pi = S.pi, m0 = S.mat.slice(), esc0 = S.esc, m = R.lanzar(S, k, 3, R.mejores(S, k, 3)); ok(m, k); ok(S.naves.filter(h => h.mis).every(h => h.k === M.nave));
  ok(m.enc ? !["transporte", "investigacion"].includes(k) : M.larga || k === "exploracion" || k === "transporte");
  const ida = m.t1 - m.t0; if (M.larga) ok.equal(ida, 5);
  if (m.enc) ok(m.en.length >= 15 && m.en.length <= 25 && m.en.every(e => e[3] >= (k === "hallazgo" ? 3 : 2) && e[3] <= 4));
  R.avanzar(S, ida + 1e-9); ok.equal(R.pendiente(S, m), !!m.enc);
  if (m.enc) { R.avanzar(S, 5000); ok.equal(S.mis.length, 1); const v = R.informe(S, m); ok(v.N === m.en.length); if (j % 2) ok(R.retirarse(S, m.i)); else ok(R.combatir(S, m.i)); ok(!R.combatir(S, m.i)); }
  else ok(Math.abs(m.t2 - m.t0 - (M.larga ? 60 : 10 + 2 * ida)) < 1e-6);
  const ev = m.ev || 0; R.avanzar(S, 60); ok.equal(S.mis.length, 0); ok(S.naves.every(h => !h.mis)); const x = S.inf[0]; ok.equal(x.k, k);
  ok.equal(total(S), e0 + x.pz.length + 5 * (x.res + (x.el ? 1 : 0) + (x.nv || []).filter(y => y[0] === "caza").length));              // solo entran piezas halladas, rescates y élite
  ok.equal(S.esc - esc0, R.escombrosDe(k, 3, ev, x.win) + (k === "investigacion" ? x.b.esc || 0 : 0));
  const dm = S.mat[0] - m0[0]; if (!["transporte", "investigacion"].includes(k) && x.win) ok(dm >= 20 && dm <= 40); else ok.equal(dm, 0);
  if (k === "transporte") ok(x.b.ale > 0); if (k === "investigacion") { ok(x.pz.length <= 12 && x.nv.length <= 12 && x.nv.every(y => y[1] <= 3) && x.pz.every(y => y[1] <= 3)); ok.equal(S.naves.length, n0 + x.nv.length - (x.dc || 0) - (x.dg || 0)); }
  if (k === "hallazgo") { ok.equal(S.pi, x.dec === "r" ? pi : pi - 30); if (x.el) ok(R.enBahia(S, 2).length === 1 && R.enBahia(S, 2)[0].l === 3); }
  if (x.dec === "r") ok(!Object.keys(x.b).length && !x.res);
}
// Exploradores: solo dos escaneos. Desde el 100% el hallazgo es seguro; el sector pide su nivel y limita lo hallado
const ex1 = (l, s) => ({ k: "explorador", l, s }); ok.equal(R.explora(ex1(1, 3)), 52); ok.equal(R.escaneo(ex1(1, 3)), 4); ok.equal(R.explora(ex1(15, 5)), 120); ok.equal(R.escaneo(ex1(15, 1)), 50); ok.equal(R.fuerza(ex1(15, 5)), 0);
const inv = (n, l, s, sn) => { const S = R.nuevo(); S.mis = []; S.naves = con(n, "explorador", l, s); const m = R.lanzar(S, "investigacion", sn, R.mejores(S, "investigacion", sn)); if (!m) return null; R.avanzar(S, 61); return [S, S.inf[0]]; };
{ const [S1, x] = inv(80, 15, 3, 4); ok(x.pz.length === 80 && x.nv.length === 80 && !x.lost); ok(x.nv.every(y => y[1] <= 4) && x.pz.every(y => y[1] <= 4)); ok.equal(new Set(x.nv.map(y => y[0])).size, 4); ok(R.enBahia(S1, 1).length === 10 && x.dc > 0 && ["carguero", "explorador", "acorazado"].every(k => R.ocupadas(S1, k) <= 100)); ok(S1.naves.filter(h => h.p).every(h => h.p.every(q => q[0] <= 4))); }
{ let a = 0, b = 0; for (let j = 0; j < 100; j++) { const x = inv(100, 5, 3, 5)[1]; a += x.pz.length; b += x.nv.length; } ok(Math.abs(a / 1e4 - 0.6) < 0.03 && Math.abs(b / 1e4 - 0.2) < 0.03, a + " " + b); }
ok.equal(inv(10, 5, 5, 6), null); ok(inv(10, 6, 1, 6));
// Defensa: las automáticas que llegan a tiempo se pausan, defienden y reanudan justo donde estaban; las manuales y las lejanas siguen
{ let pausas = 0, lejos = 0;
  for (let j = 0; j < 400; j++) {
    S = flota(100, 12); S.escudoOn = false; S.naves.push(...con(12, "acorazado", 12, 3).map((h, b) => ({ ...h, i: 500 + b, n: "A" + b })));
    const ids = S.naves.filter(h => h.p).map(h => h.i), f = a => [{ s: ids.slice(a, a + 10), f: 0 }], k = j % 2 ? "asedio" : "combate";
    const m = R.lanzar(S, k, 2, k === "asedio" ? R.mejores(S, k, 2) : f(0), { au: { c: 0 } }), man = R.lanzar(S, "combate", 2, f(20)); m.enc = 0; man.enc = 0; const largo = m.t1 - m.t0 + (k === "asedio" ? 50 : 10);
    R.avanzar(S, Math.random() * (largo + m.t1 - m.t0 - 0.01)); const t = S.t, a0 = [man.t0, man.t1, man.t2], ida = m.t1 - m.t0, r = t < m.t1 ? t - m.t0 : t < m.tv ? ida : m.t2 - t, vol = m.t2 && t >= m.tv, resta = (m.t2 || m.t1 + (k === "asedio" ? 50 : 10) + ida) - t;
    const a = R.oleada(S), llega = r <= a.t1 - t; ok.deepEqual([man.t0, man.t1, man.t2], a0); ok(!man.def); ok.equal(!!m.def, llega);
    const enMan = !man.t2 || man.t2 > a.t1; R.avanzar(S, a.t1 - t + 1e-9); const u = S.ola.u; S.ola.n = 1e9; ok(!m.def); ok.equal(u.n, 112 - m.ids.length * !llega - 10 * enMan + S.inf.filter(x => x.t < a.t1).reduce((z, x) => z + x.res, 0));
    if (!llega) { lejos++; continue; } pausas++;
    if (u.av || vol) continue;
    const fin = m.t2 || m.t1 + (k === "asedio" ? 50 : 10) + ida; ok(Math.abs(fin - (a.t1 + r + resta)) < 1e-6); ok(S.mis.includes(m) && m.au);
    m.au.c = 0; R.avanzar(S, fin - S.t + 1e-6); ok(S.inf.some(x => x.k === k && x.n === m.ids.length)); ok(S.mis.some(x => x.au && x !== m));   // termina y se relanza
  } ok(pausas > 100 && lejos > 5, pausas + " " + lejos); }
// Las averiadas al defender dejan la misión y van al taller, sin quedarse atrapadas
for (let j = 0; j < 200; j++) {
  S = flota(30, 3); S.escudoOn = false; const m = R.lanzar(S, "combate", 1, R.mejores(S, "combate", 1), { au: { c: 0 } }); m.enc = 0; R.avanzar(S, 0.5); const a = R.oleada(S); R.avanzar(S, a.t1 - S.t + 1e-9);
  const vivas = new Set(S.mis.map(x => x.i)), en = new Set(S.mis.flatMap(x => x.ids)); ok(S.naves.every(h => h.mis ? vivas.has(h.mis) && en.has(h.i) && !h.rota : !en.has(h.i))); ok(S.mis.every(x => x.fl.every(f => f.s.includes(f.f))));
  S.ola.n = 1e9; R.avanzar(S, 300); ok(S.naves.every(h => !h.rota));
}
// Partida anterior: almacén lleno y escudo encendido
S = R.nuevo(); delete S.ola; S.plasma = 0; S.escudoOn = false; S.atq = 5; R.completar(S); ok(S.plasma === 10000 && S.escudoOn && S.ola.n > S.t);
delete S.pl6; S.plasma = 60000; S.mis = [{ gan: { plasma: 800 } }]; R.completar(S); R.completar(S); ok(S.plasma === 6000 && S.mis[0].gan.plasma === 400);
// La flota enemiga se escanea con la mejor electrónica, montada o suelta
{ let v = 0, N = 0; for (let j = 0; j < 300; j++) {
    S = flota(20, 5); S.escudoOn = false; if (j % 2) { S.naves[7].p[4] = [12, 4]; } else R.TABLA && (S.piezas[4 * 75 + 11 * 5 + 3] = 1);
    const a = R.oleada(S), i = R.informeOla(S); ok.deepEqual(a.sc.slice(0, 2), [12, 4]); ok(i.n === 20 && i.N === a.en.length && i.k === a.rv.filter(x => x).length); ok(i.k ? i.r !== null : i.r === null); v += i.k / a.sc[2] * 100; N += i.N;
  } ok(Math.abs(v / N - 1) < 0.05, v / N); }
// Con todo escaneado, el pronóstico acierta
for (let j = 0; j < 100; j++) { S = flota(100, 8); S.escudoOn = false; const a = R.oleada(S); a.rv.fill(1); const r = R.informeOla(S).r; R.avanzar(S, a.t1 - S.t + 1e-9); ok.equal(S.ola.u.win, r < 3); ok(r !== 0 || !S.ola.u.av); }
// Cada misión admite solo su tipo de nave, y no hay límite de misiones a la vez
S = flota(100, 8); S.naves.push(...con(1, "carguero", 8, 3)); ok.equal(R.lanzar(S, "asedio", 1, [{ s: [2000], f: 0 }]), null); ok.equal(R.lanzar(S, "combate", 1, [{ s: S.naves.slice(-10).map(h => h.i), f: 0 }]), null);
for (let j = 0; j < 10; j++) ok(R.lanzar(S, "combate", 1, R.flotilla(S, "combate", 1, []))); ok.equal(S.mis.length, 10);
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
S = flota(0); S.cajas = 3000; R.abrirCajas(S, 3000); const mk = ["0-1", "1-1", "2-3"], vf = R.verFusion(S, mk, [1, 2, 3], true), e1 = S.esc; ok.equal(R.fusionMarcada(S, mk, [1, 2, 3], true), vf.n); ok.equal(S.esc - e1, vf.esc);
console.log("Todo correcto");
