/* Mide el ritmo con un jugador automático: node simular.js [días] [partidas] [libre|online] [auto]
   Con "auto" repite sin parar todo salvo combates y hallazgos, como con el botón Automatizar.
   Entra cada 3 horas de 8:00 a 23:00 y toma decisiones razonables, no óptimas. */
const R = require("./reglas.js"), dias = +process.argv[2] || 30, partidas = +process.argv[3] || 20, online = process.argv[4] !== "libre", auto = process.argv[5] === "auto";
const hitos = [1, 3, 7, 14, 21, 30, 60, 90].filter(d => d <= dias), tabla = {};
let atascos = 0; const todas = [];
function jugar(S) {
  S.cont.slice().forEach(c => R.abrir(S, c.i));
  if (!S.escudoOn && S.plasma > 30) R.escudo(S, true);
  // Paga las reparaciones que pueda con la mitad de sus aleaciones; el resto espera su turno
  const nr = R.averiadas(S).length, ale0 = S.ale; S.nr = (S.nr || 0) + nr;
  if (nr) { S.ale = Math.floor(ale0 / 2); const n = R.repararYaTodas(S); S.ale += ale0 - Math.floor(ale0 / 2); S.gRep = (S.gRep || 0) + n * R.REPARAR; S.nYa = (S.nYa || 0) + n; }
  for (const k of ["carguero", "explorador", "acorazado"]) S.fus = (S.fus || 0) + R.fusionarTodo(S, k);
  for (let n = 0; n < 6; n++) for (let g = 2; g >= 0; g--) {
    const k = ["carguero", "explorador", "acorazado"].sort((a, b) => R.ocupadas(S, a) - R.ocupadas(S, b))[0];
    if (R.crear(S, k, g, 5)) S.cont.slice().forEach(c => { R.abrir(S, c.i); S.cre = (S.cre || 0) + 1; });
  }
  // Renovar flota: si la bahía está llena, retira las naves más flojas
  for (const k of ["carguero", "explorador", "acorazado"]) if (R.ocupadas(S, k) >= R.bahia(S, k)) {
    const w = S.naves.filter(h => h.k === k && !h.mis && !h.rep).sort((a, b) => a.l - b.l || a.s - b.s)[0];
    if (w) R.desguazar(S, w.i);
  }
  // Observatorio: escanea el planeta con mejor informe y se queda con su flota
  R.restablecer(S); const tn = R.tanda(S); if (tn.b) { const q = tn.b.map(p => R.calidad(S, p)); R.escanear(S, q.indexOf(Math.max(...q))); R.transferir(S); S.esc5 = (S.esc5 || 0) + 1; }
  // Piezas: monta lo mejor, fusiona lo que sobra y vuelve a montar. Gasta los escombros en cajas
  R.comprarCajas(S, 1e9);
  if (R.enBahia(S, 1).length >= R.HUECOS || R.enBahia(S, 2).length >= R.HUECOS) R.desmontarBahias(S);
  R.abrirCajas(S, S.cajas); R.mejorFlota(S); R.fusionAuto(S, 14, [1, 2, 3, 4, 5], true); R.mejorFlota(S);
  if (online && new Date(0, 0, 1, 0, S.t).getHours() === 6) R.rivales(S).l.forEach((r, i) => { if (R.previstoAtaque(S, r).p > 0.55) R.atacar(S, i); });
  // Misiones: decide los informes pendientes y busca el sector más alto con riesgo bajo
  S.vis = S.t; S.an.forEach(x => { S.cic = (S.cic || 0) + x.a.c; }); S.an = []; if (auto) S.mis.slice().forEach(m => m.au && R.detener(S, m.i));   // recoge las automáticas y las relanza mejor
  S.mis.slice().filter(m => R.pendiente(S, m)).forEach(m => { const r = R.informe(S, m).r; S.dec = (S.dec || 0) + 1; if (r !== null && r <= 1) R.combatir(S, m.i); else { R.retirarse(S, m.i); S.ret = (S.ret || 0) + 1; } });
  const ids = fl => fl.flatMap(f => f.s);
  const probar = (k, arma, carg, tope = 15) => {
    for (let sn = tope; sn; sn--) {
      const fl = arma(sn), q = R.previsto(S, k, sn, fl, carg); if (q.av) continue;
      const r = R.riesgoPrevio(S, k, sn, ids(fl)); if (r > 1 && (q.prob > 0.35 || q.prob === 1)) continue;
      const m = R.lanzar(S, k, sn, fl, { carg, au: auto && k !== "combate" && k !== "hallazgo" ? { c: 0 } : 0 }); if (m) { S.lz = S.lz || {}; S.lz[k] = (S.lz[k] || 0) + 1; S.sec = S.sec || {}; S.sec[k] = (S.sec[k] || 0) + sn; if (k === "investigacion") { S.iv = S.iv || [0, 0]; S.iv[0] += q.gan.pz; S.iv[1] += q.naves; } } return m;
    }
  };
  const todo = k => sn => R.mejores(S, k, sn), dos = k => sn => R.flotilla(S, k, sn, R.flotilla(S, k, sn, []));
  probar("transporte", todo("transporte"), S.plasma < 40000 ? "plasma" : "ale");
  // Investigación: el sector que más compensa entre nivel y número de exploradores
  const vale = sn => { const q = R.previsto(S, "investigacion", sn, R.mejores(S, "investigacion", sn)); return q.av ? 0 : sn * (q.gan.pz + 5 * q.naves); };
  probar("investigacion", todo("investigacion"), "", Array.from({ length: 15 }, (_, i) => i + 1).reduce((a, b) => vale(b) >= vale(a) ? b : a));
  probar("asedio", todo("asedio"));
  probar("exploracion", dos("exploracion")) || probar("exploracion", sn => R.flotilla(S, "exploracion", sn, []));
  if (S.pi >= 10) probar("hallazgo", todo("hallazgo"), "", Math.min(15, Math.floor(S.pi / 10)));
  probar("combate", todo("combate"));
}
for (let p = 0; p < partidas; p++) {
  const S = R.nuevo(online); let quieto = 0;
  for (let h = 8; h < 8 + dias * 24; h++) {
    const hd = h % 24;
    if (hd >= 8 && hd <= 23 && (hd - 8) % 3 === 0) { jugar(S); if (!S.mis.length && !S.naves.some(x => x.rep)) quieto++; }
    R.avanzar(S, 60);
    const d = (h - 7) / 24;
    if (hitos.includes(d)) (tabla[d] = tabla[d] || []).push(["planta", "taller", "observatorio", "escudo"].map(k => R.rend(S, k)).concat( S.naves.length, S.naves.filter(x => x.rota).length, S.esc, S.ale, S.pmax, ...S.mat));
  }
  todas.push(S); if (quieto > dias) atascos++;
}
console.log("día | rendimiento de planta taller observatorio escudo | naves averiadas | escombros aleaciones (medias)");
for (const d of hitos) { const f = tabla[d], m = i => (f.reduce((a, x) => a + x[i], 0) / f.length).toFixed(i > 5 ? 0 : 1); console.log(String(d).padStart(3), "|", [0, 1, 2, 3].map(m).join("  "), "|", m(4), m(5), "|", m(6), m(7), "| poder", m(8), R.LIGAS[R.liga(+m(8))][0]); }
const md = f => (todas.reduce((a, S) => a + f(S), 0) / partidas).toFixed(0);
console.log("aleaciones gastadas en reparar:", md(S => S.gRep || 0), "| averías:", md(S => S.nr), "| pagadas al instante:", md(S => S.nYa || 0), "| contenedores:", md(S => S.cre || 0), "| ciclos automáticos:", md(S => S.cic || 0), "| fusiones:", md(S => S.fus));
console.log("misiones:", ["exploracion", "combate", "hallazgo", "transporte", "investigacion", "asedio"].map(k => k + " " + md(S => (S.lz || {})[k] || 0) + " (sector " + (todas.reduce((a, S) => a + ((S.sec || {})[k] || 0), 0) / Math.max(1, todas.reduce((a, S) => a + ((S.lz || {})[k] || 0), 0))).toFixed(1) + ")").join(", "), "| informes:", md(S => S.dec || 0), "retiradas:", md(S => S.ret || 0), "| bahías:", md(S => R.enBahia(S, 1).length), md(S => R.enBahia(S, 2).length));
console.log("investigación, por misión: " + [0, 1].map(j => (todas.reduce((a, S) => a + S.iv[j], 0) / todas.reduce((a, S) => a + S.lz.investigacion, 0)).toFixed(1)).join(" piezas y ") + " naves");
console.log("flotas enemigas frenadas por el escudo: " + md(S => S.ola.fr || 0) + " | plasma final: " + md(S => S.plasma));
console.log("partidas con más de un turno bloqueado al día:", atascos, "de", partidas);
