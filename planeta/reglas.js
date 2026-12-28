/* Reglas del juego: sin interfaz, para poder simularlas. El tiempo se mide en minutos de juego. */
(function (raiz) {
  // Tablas heredadas de Fusion Fleet
  const ATAQUE = [100, 200, 300, 400, 500, 1200, 1400, 1600, 1800, 2000, 6000, 7000, 8000, 9000, 10000];
  const ESCANEO = [52, 54, 56, 58, 60, 63, 66, 69, 72, 75, 80, 85, 90, 95, 100];
  const PESOS = [100, 60, 30, 15, 5];          // estrellas, y nivel dentro de cada subgrupo
  const MULT = [0.5, 0.75, 1, 1.1, 1.2];       // multiplicador por estrellas

  const NIVEL_MAX = 15;
  const NAVES = {
    caza: { n: "Caza", pl: "Cazas", d: "Nave principal: expediciones, ataque y defensa" },
    carguero: { n: "Carguero", pl: "Cargueros", d: "Trae plasma y aleaciones" },
    explorador: { n: "Explorador", pl: "Exploradores", d: "Busca materias y contenedores perdidos" },
    acorazado: { n: "Acorazado", pl: "Acorazados", d: "Asedios: vale por cuatro cazas" }
  };
  const MATERIAS = [
    { k: "base", n: "Materia base", coste: 100, min: 15, planta: 1, rango: "1-5" },
    { k: "avanzada", n: "Materia avanzada", coste: 400, min: 60, planta: 4, rango: "6-10" },
    { k: "divina", n: "Materia divina", coste: 1200, min: 180, planta: 8, rango: "11-15" }
  ];
  const EDIFICIOS = {
    mando: { n: "Centro de mando", esc: 160, ale: 25, min: 8, d: "Limita el nivel de los demás edificios y amplía los almacenes" },
    astillero: { n: "Astillero", esc: 130, ale: 20, min: 7, d: "Su nivel es el máximo de las naves que puedes usar" },
    planta: { n: "Planta de procesamiento", esc: 120, ale: 18, min: 6, d: "Convierte materias en contenedores de naves" },
    taller: { n: "Taller", esc: 90, ale: 15, min: 5, d: "Repara la flota; cada nivel abarata un 3% la reparación instantánea" },
    escudo: { n: "Escudo planetario", esc: 110, ale: 22, min: 6, d: "Consume plasma; evita robos y refuerza la defensa" }
  };
  const MISIONES = {
    combate: { n: "Combate", usa: ["caza", "acorazado"], pide: "caza", max: 10, d: "Escombros y materia" },
    transporte: { n: "Transporte", usa: ["carguero", "caza"], pide: "carguero", max: 10, d: "Plasma o aleaciones; los cazas escoltan" },
    exploracion: { n: "Exploración", usa: ["explorador", "caza"], pide: "explorador", max: 10, d: "Materia y contenedores perdidos" },
    asedio: { n: "Asedio", usa: ["acorazado", "caza"], pide: "acorazado", max: 20, d: "Botín triple contra una fortaleza" }
  };

  const sortear = pesos => {
    let r = Math.random() * pesos.reduce((a, b) => a + b), i = 0;
    while (i < pesos.length - 1 && (r -= pesos[i]) >= 0) i++;
    return i;
  };
  const mult = h => MULT[h.s - 1];
  const fuerza = h => ATAQUE[h.l - 1] * mult(h) * ({ caza: 1, acorazado: 4, carguero: 0.2, explorador: 0.3 })[h.k];
  const carga = h => 45 * Math.pow(h.l, 0.8) * mult(h);
  const escaneo = h => ESCANEO[h.l - 1] * mult(h);
  const grupo = sector => sector <= 5 ? 0 : sector <= 10 ? 1 : 2;

  function nuevo() {
    const S = {
      v: 1, t: 0, id: 1, esc: 600, ale: 60, plasma: 90, mat: [180, 0, 0],
      ed: { mando: 1, astillero: 1, planta: 1, taller: 1, escudo: 1 },
      escudoOn: true, obras: [], cont: [], mis: [], naves: [], diario: []
    };
    [2, 3, 1, 3, 2, 3, 2].forEach(s => nave(S, "caza", 1, s));
    nave(S, "carguero", 1, 3);
    S.naves[2].rota = 1;
    lanzar(S, "combate", 1, [S.naves[4].i, S.naves[5].i, S.naves[6].i]);
    return S;
  }
  function nave(S, k, l, s) { const h = { i: S.id++, k, l, s }; S.naves.push(h); return h; }
  const anotar = (S, x) => { S.diario.unshift({ t: S.t, x }); S.diario.length = Math.min(S.diario.length, 30); };

  const topes = S => ({
    esc: Math.round(1000 * Math.pow(1.5, S.ed.mando)), ale: Math.round(250 * Math.pow(1.5, S.ed.mando)),
    plasma: 200 * S.ed.escudo, mat: 1000 + 400 * S.ed.mando
  });
  function sumar(S, k, n) {
    const t = topes(S);
    if (typeof k === "number") S.mat[k] = Math.min(Math.max(t.mat, S.mat[k]), S.mat[k] + n);
    else S[k] = Math.min(Math.max(t[k], S[k]), S[k] + n);
  }
  const BAHIA = 100, TALLER = 500, HORA_TALLER = 60;
  const bahia = () => BAHIA;
  const ocupadas = (S, k) => S.naves.filter(h => h.k === k).length + S.cont.filter(c => c.k === k).length;
  const lista = (S, h) => !h.rota && !h.mis && h.l <= S.ed.astillero;
  const cupoMis = S => 2 + Math.floor(S.ed.mando / 3);
  const cupoObras = S => S.ed.mando >= 5 ? 2 : 1;
  const cupoPlanta = S => 1 + Math.floor(S.ed.planta / 4);
  const gastoEscudo = S => 4 + 2 * S.ed.escudo;             // plasma por hora
  const escudoActivo = S => S.escudoOn && S.plasma > 0;
  const bonusEscudo = S => 0.05 + 0.01 * (S.ed.escudo - 1);  // defensa: del 5% al 19%

  // Edificios
  const costeObra = (k, l) => {
    const e = EDIFICIOS[k], f = Math.pow(1.7, l - 1);
    return { esc: Math.round(e.esc * f), ale: Math.round(e.ale * f), min: Math.round(e.min * Math.pow(1.6, l - 1)) };
  };
  function puedeObra(S, k) {
    const l = S.ed[k], c = costeObra(k, l);
    if (l >= NIVEL_MAX) return "Nivel máximo";
    if (S.obras.some(o => o.k === k)) return "En obras";
    if (S.obras.length >= cupoObras(S)) return "Equipo de obras ocupado";
    if (k !== "mando" && l >= S.ed.mando) return "Mejora antes el centro de mando";
    if (S.esc < c.esc) return "Faltan escombros";
    if (S.ale < c.ale) return "Faltan aleaciones";
    return "";
  }
  function mejorar(S, k) {
    if (puedeObra(S, k)) return false;
    const c = costeObra(k, S.ed[k]);
    S.esc -= c.esc; S.ale -= c.ale; S.obras.push({ k, t0: S.t, t1: S.t + c.min }); return true;
  }

  // Planta: se elige el tipo de nave; nivel y estrellas salen al azar
  function puedeCrear(S, k, g) {
    const m = MATERIAS[g];
    if (S.ed.planta < m.planta) return "Requiere planta de nivel " + m.planta;
    if (S.mat[g] < m.coste) return "Falta materia";
    if (S.cont.filter(c => c.t1 > S.t).length >= cupoPlanta(S)) return "Línea de producción ocupada";
    if (ocupadas(S, k) >= bahia(S, k)) return "Bahía llena";
    return "";
  }
  function crear(S, k, g) {
    if (puedeCrear(S, k, g)) return false;
    S.mat[g] -= MATERIAS[g].coste;
    S.cont.push({ i: S.id++, k, g, t0: S.t, t1: S.t + Math.round(MATERIAS[g].min * Math.pow(0.95, S.ed.planta - 1)) });
    return true;
  }
  function abrir(S, i) {
    const n = S.cont.findIndex(c => c.i === i && c.t1 <= S.t);
    if (n < 0) return null;
    const c = S.cont.splice(n, 1)[0];
    return nave(S, c.k, 5 * c.g + sortear(PESOS) + 1, sortear(PESOS) + 1);
  }

  // Astillero. En el prototipo el caza se monta entero; en el juego usará las cinco piezas.
  const costeCaza = l => Math.round(60 * Math.pow(l, 1.6));
  function puedeCaza(S, l) {
    if (l > S.ed.astillero) return "Requiere astillero de nivel " + l;
    if (S.esc < costeCaza(l)) return "Faltan escombros";
    if (ocupadas(S, "caza") >= bahia(S, "caza")) return "Bahía llena";
    return "";
  }
  function montar(S, l) { if (puedeCaza(S, l)) return null; S.esc -= costeCaza(l); return nave(S, "caza", l, sortear(PESOS) + 1); }
  function desguazar(S, i) {
    const h = S.naves.find(x => x.i === i);
    if (!h || h.mis || h.rep) return false;
    S.naves = S.naves.filter(x => x !== h); sumar(S, "esc", Math.round(costeCaza(h.l) * 0.4)); return true;
  }

  // Fusión de naves enteras del mismo tipo y nivel: 2, 3 o 4 según el nivel
  const cuantas = l => l <= 5 ? 2 : l <= 10 ? 3 : 4;
  // Como en las piezas: gana la estrella más repetida; si no hay una, la media a la baja
  function estrellas(hs) {
    const c = {}; hs.forEach(h => { c[h.s] = (c[h.s] || 0) + 1; });
    const m = Math.max(...Object.values(c)), g = Object.keys(c).filter(s => c[s] === m);
    return m > 1 && g.length === 1 ? +g[0] : Math.floor(hs.reduce((a, h) => a + h.s, 0) / hs.length);
  }
  // Grupo que se fusionaría: primero naves con las mismas estrellas; si no hay, las de menos estrellas
  function grupoFusion(S, k, l, iguales) {
    if (k === "caza" || l >= NIVEL_MAX) return null;
    const n = cuantas(l), hs = S.naves.filter(h => h.k === k && h.l === l && !h.rota && !h.mis).sort((a, b) => a.s - b.s);
    for (let s = 1; s <= 5; s++) { const g = hs.filter(h => h.s === s); if (g.length >= n) return g.slice(0, n); }
    return !iguales && hs.length >= n ? hs.slice(0, n) : null;
  }
  function fusionar(S, k, l, iguales) {
    const g = grupoFusion(S, k, l, iguales);
    if (!g) return null;
    S.naves = S.naves.filter(h => !g.includes(h));
    return nave(S, k, l + 1, estrellas(g));
  }
  function fusionarTodo(S, k) { let n = 0; for (let l = 1; l < NIVEL_MAX; l++) while (fusionar(S, k, l, true)) n++; return n; }

  // Taller: gratis en una hora para todas a la vez, o al instante con aleaciones
  const costeRep = (S, h) => Math.max(1, Math.round(15 * Math.pow(h.l, 1.6) * (h.k === "acorazado" ? 3 : 1) * (1 - 0.03 * (S.ed.taller - 1))));
  const averiadas = S => S.naves.filter(h => h.rota);
  const costeRepTodas = S => averiadas(S).reduce((a, h) => a + costeRep(S, h), 0);
  function repararTodas(S) {
    const hs = averiadas(S).filter(h => !h.rep).slice(0, TALLER - S.naves.filter(h => h.rep).length);
    hs.forEach(h => { h.rep = { t0: S.t, t1: S.t + HORA_TALLER }; }); return hs.length;
  }
  function repararYa(S, i) {
    const h = S.naves.find(x => x.i === i);
    if (!h || !h.rota || S.ale < costeRep(S, h)) return false;
    S.ale -= costeRep(S, h); delete h.rota; delete h.rep; return true;
  }
  // Si no alcanza para todas, empieza por las más fuertes
  const repararYaTodas = S => averiadas(S).sort((a, b) => fuerza(b) - fuerza(a)).filter(h => repararYa(S, h.i)).length;

  // Expediciones
  const enemigo = (k, sn) => ATAQUE[sn - 1] * (k === "asedio" ? 14 : 4);
  const duracion = (k, sn) => Math.round((k === "asedio" ? 2 : 1) * (15 + 12 * sn));
  function previsto(S, k, sn, ids, carg) {
    const hs = S.naves.filter(h => ids.includes(h.i)), M = MISIONES[k], g = grupo(sn), f = hs.reduce((a, h) => a + fuerza(h), 0);
    const r = f / enemigo(k, sn), pp = hs.filter(h => h.k === M.pide), min = duracion(k, sn), gan = {};
    let p, av = "";
    const materia = [20 + 12 * sn, 60 + 25 * (sn - 5), 150 + 60 * (sn - 10)][g];
    if (k === "combate" || k === "asedio") {
      const x = k === "asedio" ? 3 : 1;
      p = Math.min(0.98, 0.8 * r * r); gan.esc = Math.round(70 * Math.pow(sn, 1.6) * x); gan["m" + g] = Math.round(materia * x);
    } else {
      p = Math.min(0.99, 0.8 + 0.25 * r);
      if (k === "transporte") gan[carg || "ale"] = Math.round(pp.reduce((a, h) => a + carga(h), 0) * (1 + 0.12 * (sn - 1)));
      else {
        const e = pp.reduce((a, h) => a + escaneo(h), 0) / 100;
        gan["m" + g] = Math.round(materia * 1.3 * e); gan.hallazgo = Math.min(0.6, 0.12 * e);
      }
    }
    if (!pp.length) av = "Añade al menos un " + NAVES[M.pide].n.toLowerCase();
    else if (hs.length > M.max) av = "Máximo " + M.max + " naves";
    else if (hs.some(h => !lista(S, h) || !M.usa.includes(h.k))) av = "Hay naves no disponibles";
    else if ((k === "transporte" || k === "exploracion") && sn > Math.max(...pp.map(h => h.l)) + 1) av = "Necesitas un " + NAVES[M.pide].n.toLowerCase() + " de nivel " + (sn - 1);
    else if (S.mis.length >= cupoMis(S)) av = "Todas las rutas están ocupadas";
    return { p, r, min, gan, av };
  }
  function lanzar(S, k, sn, ids, carg) {
    const q = previsto(S, k, sn, ids, carg);
    if (q.av) return false;
    const m = { i: S.id++, k, sn, carg, ids, p: q.p, r: q.r, gan: q.gan, t0: S.t, t1: S.t + q.min };
    S.mis.push(m); S.naves.forEach(h => { if (ids.includes(h.i)) h.mis = m.i; }); return true;
  }
  function volver(S, m) {
    const gana = Math.random() < m.p; let av = 0;
    const riesgo = gana ? (m.k === "combate" || m.k === "asedio" ? Math.min(0.35, 0.12 / Math.max(m.r, 0.2)) : 0.02) : 0.6;
    S.naves.forEach(h => { if (h.mis === m.i) { delete h.mis; if (Math.random() < riesgo) { h.rota = 1; av++; } } });
    const txt = [];
    if (gana) {
      const g = m.gan;
      if (g.esc) { sumar(S, "esc", g.esc); txt.push("+" + g.esc + " escombros"); }
      if (g.ale) { sumar(S, "ale", g.ale); txt.push("+" + g.ale + " aleaciones"); }
      if (g.plasma) { sumar(S, "plasma", g.plasma); txt.push("+" + g.plasma + " plasma"); }
      MATERIAS.forEach((x, n) => { if (g["m" + n]) { sumar(S, n, g["m" + n]); txt.push("+" + g["m" + n] + " " + x.n.toLowerCase()); } });
      if (g.hallazgo && Math.random() < g.hallazgo) {
        const k = ["carguero", "explorador", "acorazado"][Math.floor(Math.random() * 3)];
        if (ocupadas(S, k) < bahia(S, k)) { S.cont.push({ i: S.id++, k, g: grupo(m.sn), t0: S.t, t1: S.t }); txt.push("contenedor de " + NAVES[k].n.toLowerCase()); }
      }
    }
    anotar(S, MISIONES[m.k].n + " en el sector " + m.sn + ": " + (gana ? txt.join(", ") : "fracaso, sin botín") + (av ? ". Averiadas: " + av : "") + ".");
  }

  // Ataque pirata de prueba: hace de rival mientras no hay otros jugadores.
  // Con el escudo activo nunca se pierden recursos; además suma un bonus a la defensa.
  function ataque(S) {
    const on = escudoActivo(S), bonus = on ? bonusEscudo(S) : 0, def = S.naves.filter(h => lista(S, h));
    const base = def.reduce((a, h) => a + fuerza(h), 0), rival = Math.max(base, ATAQUE[S.ed.astillero - 1]) * (0.7 + 0.6 * Math.random());
    const r = base * (1 + bonus) / rival, gana = r >= 1, roba = !gana && !on ? 0.3 : 0; let av = 0;
    const esc = Math.round(S.esc * roba), ale = Math.round(S.ale * roba);
    S.esc -= esc; S.ale -= ale;
    def.forEach(h => { if (Math.random() < (gana ? 0.12 / r : 0.4)) { h.rota = 1; av++; } });
    if (on) S.plasma = Math.max(0, S.plasma - 5 * S.ed.escudo);
    anotar(S, "Ataque pirata " + (gana ? "rechazado" : "perdido") + (on ? ", con escudo (+" + Math.round(bonus * 100) + "% de defensa). Sin robos" : ", sin escudo. " + (roba ? "Robaron " + esc + " escombros y " + ale + " aleaciones" : "Sin robos")) + ". Averiadas: " + av + ".");
    return { on, bonus, gana, esc, ale, av };
  }

  // Avanza el reloj resolviendo cada suceso en su orden
  function avanzar(S, min) {
    const fin = S.t + min; let cambios = 0;
    for (;;) {
      let sig = fin;
      const ver = t => { if (t > S.t && t < sig) sig = t; };
      S.obras.forEach(o => ver(o.t1)); S.mis.forEach(m => ver(m.t1)); S.cont.forEach(c => ver(c.t1)); S.naves.forEach(h => h.rep && ver(h.rep.t1));
      if (S.escudoOn) {
        const antes = S.plasma; S.plasma = Math.max(0, S.plasma - gastoEscudo(S) * (sig - S.t) / 60);
        if (antes > 0 && !S.plasma) { anotar(S, "El escudo se ha quedado sin plasma."); S.escudoOn = false; cambios++; }
      }
      const ant = S.t; S.t = sig;
      S.obras = S.obras.filter(o => { if (o.t1 > S.t) return true; S.ed[o.k]++; anotar(S, EDIFICIOS[o.k].n + " sube a nivel " + S.ed[o.k] + "."); cambios++; return false; });
      S.naves.forEach(h => { if (h.rep && h.rep.t1 <= S.t) { delete h.rep; delete h.rota; cambios++; } });
      S.mis.filter(m => m.t1 <= S.t).forEach(m => { volver(S, m); cambios++; });
      S.mis = S.mis.filter(m => m.t1 > S.t);
      cambios += S.cont.filter(c => c.t1 > ant && c.t1 <= S.t).length;
      if (S.t >= fin) return cambios;
    }
  }

  raiz.Reglas = { NIVEL_MAX, NAVES, MATERIAS, EDIFICIOS, MISIONES, PESOS, nuevo, avanzar, topes, bahia, ocupadas, lista, cupoMis, cupoObras, cupoPlanta, TALLER, gastoEscudo, escudoActivo, bonusEscudo, cuantas, estrellas, grupoFusion, fusionar, fusionarTodo, averiadas, costeRepTodas, repararTodas, repararYa, repararYaTodas, costeObra, puedeObra, mejorar, puedeCrear, crear, abrir, costeCaza, puedeCaza, montar, desguazar, costeRep, previsto, lanzar, ataque, fuerza, carga, escaneo, grupo };
  if (typeof module !== "undefined") module.exports = raiz.Reglas;
})(typeof window !== "undefined" ? window : globalThis);
