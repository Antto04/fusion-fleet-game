/* Mide el ritmo con un jugador automático: node simular.js [días] [partidas] [libre]
   Entra cada 3 horas de 8:00 a 23:00 y toma decisiones razonables, no óptimas. */
const R = require("./reglas.js"), dias = +process.argv[2] || 30, partidas = +process.argv[3] || 20, online = process.argv[4] !== "libre";
const hitos = [1, 3, 7, 14, 21, 30, 60, 90].filter(d => d <= dias), tabla = {};
let atascos = 0; const todas = [];
function jugar(S) {
  S.cont.filter(c => c.t1 <= S.t).forEach(c => R.abrir(S, c.i));
  if (!S.escudoOn && S.plasma > 30) R.escudo(S, true);
  // Paga la reparación instantánea si cuesta menos de la mitad de sus aleaciones; si no, espera la hora
  const rep = R.costeRepTodas(S); S.nr = (S.nr || 0) + R.averiadas(S).length;
  if (rep && rep <= S.ale * 0.5) { const n = R.averiadas(S).length; R.repararYaTodas(S); S.gRep = (S.gRep || 0) + rep; S.nYa = (S.nYa || 0) + n; } else R.repararTodas(S);
  for (const k of ["carguero", "explorador", "acorazado"]) S.fus = (S.fus || 0) + R.fusionarTodo(S, k);
  for (const k of Object.keys(S.ed).sort((a, b) => S.ed[a] - S.ed[b] || (a === "mando" ? -1 : 1))) R.mejorar(S, k);
  for (let n = 0; n < 6; n++) for (let g = 2; g >= 0; g--) {
    const k = ["carguero", "explorador", "acorazado"].sort((a, b) => R.ocupadas(S, a) - R.ocupadas(S, b))[0];
    R.crear(S, k, g);
  }
  // Renovar flota: si la bahía está llena, retira las naves más flojas
  for (const k of ["carguero", "explorador", "acorazado"]) if (R.ocupadas(S, k) >= R.bahia(S, k)) {
    const w = S.naves.filter(h => h.k === k && !h.mis && !h.rep).sort((a, b) => R.fuerza(a) - R.fuerza(b))[0];
    if (w) R.desguazar(S, w.i);
  }
  // Observatorio: escanea el planeta con mejor informe y se queda con su flota
  const tn = R.tanda(S); if (tn.b && R.mejorExplorador(S)) { const q = tn.b.map(p => R.calidad(S, p)); R.escanear(S, q.indexOf(Math.max(...q))); R.transferir(S); S.esc5 = (S.esc5 || 0) + 1; }
  // Piezas: monta lo mejor, fusiona lo que sobra y vuelve a montar. Compra cajas con lo que no necesita para obras
  const reserva = Math.min(...Object.keys(S.ed).map(k => R.costeObra(k, S.ed[k]).esc));
  if (S.esc > 2 * reserva) R.comprarCajas(S, Math.floor((S.esc - 2 * reserva) / R.PRECIO_CAJA));
  if (R.enBahia(S, 1).length >= R.HUECOS || R.enBahia(S, 2).length >= R.HUECOS) R.desmontarBahias(S);
  R.abrirCajas(S, S.cajas); R.mejorFlota(S); R.fusionAuto(S, 14, [1, 2, 3, 4, 5], true); R.mejorFlota(S);
  if (online && new Date(0, 0, 1, 0, S.t).getHours() === 6) R.rivales(S).l.forEach((r, i) => { if (R.previstoAtaque(S, r).p > 0.55) R.atacar(S, i); });
  // Misiones: decide los informes pendientes y busca el sector más alto con riesgo bajo
  S.mis.slice().filter(m => R.pendiente(S, m)).forEach(m => { const r = R.informe(S, m).r; S.dec = (S.dec || 0) + 1; if (r !== null && r <= 1) R.combatir(S, m.i); else { R.retirarse(S, m.i); S.ret = (S.ret || 0) + 1; } });
  const ids = fl => fl.flatMap(f => f.s);
  const probar = (k, arma, carg, tope = 15) => {
    for (let sn = tope; sn; sn--) {
      const fl = arma(sn), q = R.previsto(S, k, sn, fl, carg); if (q.av) continue;
      const r = R.riesgoPrevio(S, k, sn, ids(fl)); if (r > 1 && (q.prob > 0.35 || q.prob === 1)) continue;
      const m = R.lanzar(S, k, sn, fl, { carg }); if (m) { S.lz = S.lz || {}; S.lz[k] = (S.lz[k] || 0) + 1; S.sec = S.sec || {}; S.sec[k] = (S.sec[k] || 0) + sn; } return m;
    }
  };
  const una = k => sn => R.flotilla(S, k, sn, []), dos = k => sn => R.flotilla(S, k, sn, R.flotilla(S, k, sn, []));
  probar("transporte", una("transporte"), S.plasma < 60 ? "plasma" : "ale");
  probar("exploracion", dos("exploracion")) || probar("exploracion", una("exploracion"));
  if (S.pi >= 10) probar("hallazgo", sn => R.mejores(S, "hallazgo", sn), "", Math.min(15, Math.floor(S.pi / 10)));
  probar("asedio", sn => R.mejores(S, "asedio", sn));
  probar("combate", sn => R.mejores(S, "combate", sn));
}
for (let p = 0; p < partidas; p++) {
  const S = R.nuevo(online); let quieto = 0;
  for (let h = 8; h < 8 + dias * 24; h++) {
    const hd = h % 24;
    if (hd >= 8 && hd <= 23 && (hd - 8) % 3 === 0) { jugar(S); if (!S.mis.length && !S.naves.some(x => x.rep)) quieto++; }
    R.avanzar(S, 60);
    const d = (h - 7) / 24;
    if (hitos.includes(d)) (tabla[d] = tabla[d] || []).push([S.ed.mando, S.ed.planta, S.ed.taller, S.ed.escudo, S.naves.length, S.naves.filter(x => x.rota).length, S.esc, S.ale, S.pmax]);
  }
  todas.push(S); if (quieto > dias) atascos++;
}
console.log("día | mando planta taller escudo | naves averiadas | escombros aleaciones (medias)");
for (const d of hitos) { const f = tabla[d], m = i => (f.reduce((a, x) => a + x[i], 0) / f.length).toFixed(i > 5 ? 0 : 1); console.log(String(d).padStart(3), "|", [0, 1, 2, 3].map(m).join("  "), "|", m(4), m(5), "|", m(6), m(7), "| poder", m(8), R.LIGAS[R.liga(+m(8))][0]); }
const md = f => (todas.reduce((a, S) => a + f(S), 0) / partidas).toFixed(0);
console.log("aleaciones gastadas en reparar:", md(S => S.gRep || 0), "| averías:", md(S => S.nr), "| pagadas al instante:", md(S => S.nYa || 0), "| fusiones:", md(S => S.fus));
console.log("misiones:", ["transporte", "exploracion", "combate", "asedio", "hallazgo"].map(k => k + " " + md(S => (S.lz || {})[k] || 0) + " (sector " + (todas.reduce((a, S) => a + ((S.sec || {})[k] || 0), 0) / Math.max(1, todas.reduce((a, S) => a + ((S.lz || {})[k] || 0), 0))).toFixed(1) + ")").join(", "), "| informes:", md(S => S.dec || 0), "retiradas:", md(S => S.ret || 0), "| bahías:", md(S => R.enBahia(S, 1).length), md(S => R.enBahia(S, 2).length));
console.log("partidas con más de un turno bloqueado al día:", atascos, "de", partidas);
