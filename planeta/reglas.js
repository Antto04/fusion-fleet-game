/* Reglas del juego: sin interfaz, para poder simularlas. El tiempo se mide en minutos de juego. */
(function (raiz) {
  // Tablas heredadas de Fusion Fleet
  const TABLA = [
    [100, 150, 200, 250, 300, 600, 700, 800, 900, 1000, 2000, 4000, 6000, 8000, 10000],
    [100, 200, 300, 400, 500, 1200, 1400, 1600, 1800, 2000, 6000, 7000, 8000, 9000, 10000],
    [1000, 2000, 3000, 4000, 5000, 12000, 14000, 16000, 18000, 20000, 60000, 70000, 80000, 90000, 100000],
    [2, 4, 6, 8, 10, 14, 18, 22, 26, 30, 36, 42, 48, 54, 60],
    [4, 8, 12, 16, 20, 26, 32, 38, 44, 50, 60, 70, 80, 90, 100]
  ];
  const PIEZAS = ["Propulsor", "Motor", "Chasis", "Alas", "Electrónica"], DATO = ["Velocidad", "Ataque", "Vida", "Esquive", "Escaneo"];
  const PESOS_NIVEL = [100, 90, 80, 70, 60, 18, 16, 14, 12, 10, 5, 4, 3, 2, 1];
  const LIGAS = [["Novatos de hierro", 0], ["Pilotos de bronce", 1e6], ["Pilotos de plata", 2e6], ["Pilotos de oro", 3e6], ["Comandantes de platino", 4e6], ["Comandantes de diamante", 5e6], ["Piratas espaciales", 6e6], ["Destructores supremos", 7e6]];
  const ESCANEO = [52, 54, 56, 58, 60, 63, 66, 69, 72, 75, 80, 85, 90, 95, 100];
  const PESOS = [100, 60, 30, 15, 5];          // estrellas, y nivel dentro de cada subgrupo
  const MULT = [0.5, 0.75, 1, 1.1, 1.2];       // multiplicador por estrellas

  const SECTORES = ["Alfa", "Beta", "Gamma", "Delta", "Épsilon", "Zeta", "Iota", "Kappa", "Lambda", "Ómicron", "Rho", "Sigma", "Tau", "Psi", "Omega"];
  const NIVEL_MAX = 15, PRECIO_CAJA = 100, BLOQUEO = 240, TEMPORADA = 30 * 1440, ATAQUES_DIA = 10;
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
    planta: { n: "Planta de procesamiento", esc: 120, ale: 18, min: 6, d: "Convierte materias en contenedores de naves" },
    taller: { n: "Taller", esc: 90, ale: 15, min: 5, d: "Repara toda la flota a la vez" },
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
  // Poder de un caza de nivel l con las cinco piezas de 3★
  const ref = l => Math.sqrt(TABLA[1][l - 1] * TABLA[2][l - 1] / (1 - TABLA[3][l - 1] / 100));
  const valor = (t, l, s) => TABLA[t][l - 1] * MULT[s - 1];
  const SIN = [0, 0, 0, 0, 0];
  const datos = (h, b = SIN) => { const v = h.p.map(([l, s], t) => valor(t, l, s) * (1 + b[t])); v[3] = Math.min(95, v[3]); v[4] = Math.min(100, v[4]); return v; };
  function fuerza(h, b = SIN) {
    if (h.k === "caza") { const v = datos(h, b); return Math.sqrt(v[1] * v[2] / (1 - v[3] / 100)); }
    return ref(h.l) * mult(h) * (1 + (b[1] + b[2]) / 2) * ({ acorazado: 4, carguero: 0.2, explorador: 0.3 })[h.k];
  }
  const carga = h => 45 * Math.pow(h.l, 0.8) * mult(h);
  const escaneo = h => ESCANEO[h.l - 1] * mult(h);
  const grupo = sector => sector <= 5 ? 0 : sector <= 10 ? 1 : 2;

  function nuevo(online) {
    const S = {
      v: 1, t: 0, id: 1, esc: 600, ale: 60, plasma: 90, mat: [180, 0, 0],
      ed: { mando: 1, planta: 1, taller: 1, escudo: 1 },
      escudoOn: true, obras: [], cont: [], mis: [], naves: [], diario: []
    };
    completar(S);
    if (online) { S.online = true; S.fin = TEMPORADA; S.atq = 600; }
    [2, 3, 1, 3, 2, 3, 2].forEach(s => caza(S, PIEZAS.map(() => [1, s])));
    nave(S, "carguero", 1, 3);
    S.naves[2].rota = 1;
    lanzar(S, "combate", 1, [S.naves[4].i, S.naves[5].i, S.naves[6].i]);
    return S;
  }
  // Añade lo que falte a partidas guardadas con versiones anteriores
  function completar(S) {
    if (!S.piezas) S.piezas = Array(375).fill(0);
    if (!S.num) { S.num = {}; S.naves.forEach(h => { if (!h.n) h.n = NAVES[h.k].n + " " + (S.num[h.k] = (S.num[h.k] || 0) + 1); }); }
    if (S.cajas === undefined) S.cajas = 100;
    if (S.ed.astillero) {                       // el astillero ya no tiene niveles: se devuelve la obra en curso
      const o = S.obras.find(x => x.k === "astillero"), f = Math.pow(1.7, S.ed.astillero - 1);
      if (o) { S.esc += Math.round(130 * f); S.ale += Math.round(20 * f); S.obras = S.obras.filter(x => x !== o); }
      delete S.ed.astillero;
    }
    if (S.bloq === undefined) S.bloq = 0;
    if (S.pmax === undefined) S.pmax = 0;
    if (S.puntos === undefined) S.puntos = 0;
    S.naves.forEach(h => { if (h.k === "caza" && !h.p) h.p = PIEZAS.map(() => [h.l, h.s]); });
    return S;
  }
  function nave(S, k, l, s, n) { const h = { i: S.id++, k, l, s, n: n || NAVES[k].n + " " + (S.num[k] = (S.num[k] || 0) + 1) }; S.naves.push(h); return h; }
  function renombrar(S, i, n) {
    const h = S.naves.find(x => x.i === i); n = String(n).replace(/[<>"'&]/g, "").trim().slice(0, 24);
    if (h && n) h.n = n; return !!(h && n);
  }
  // El nivel y las estrellas de un caza son la media de sus piezas
  const resumir = h => { const m = j => h.p.reduce((a, x) => a + x[j], 0) / 5; h.l = Math.floor(m(0)); h.s = Math.round(m(1)); return h; };
  const caza = (S, p, n) => { const h = nave(S, "caza", 1, 1, n); h.p = p; return resumir(h); };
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
  const BAHIA = 100, TALLER = 500;
  const bahia = () => BAHIA;
  const ocupadas = (S, k) => S.naves.filter(h => h.k === k).length + S.cont.filter(c => c.k === k).length;
  const lista = (S, h) => !h.rota && !h.mis;
  const cupoMis = S => 2 + Math.floor(S.ed.mando / 3);
  const cupoObras = S => S.ed.mando >= 5 ? 2 : 1;
  const cupoPlanta = S => 1 + Math.floor(S.ed.planta / 4);
  const gastoEscudo = S => 4 + 2 * S.ed.escudo;             // plasma por hora
  const escudoActivo = S => S.escudoOn && S.plasma > 0;
  const bonusEscudo = S => 0.06 + 0.01 * (S.ed.escudo - 1);  // defensa: del 6% al 20%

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

  // Qué da un edificio a cierto nivel, para comparar antes de mejorar
  function efectos(S, k, l) {
    const X = { ...S, ed: { ...S.ed, [k]: l } }, t = topes(X);
    return {
      mando: () => [["Rutas de misión", cupoMis(X)], ["Obras a la vez", cupoObras(X)], ["Almacén de escombros", t.esc], ["Almacén de aleaciones", t.ale], ["Almacén de cada materia", t.mat]],
      planta: () => [["Líneas de producción", cupoPlanta(X)], ["Tiempo de fabricación", Math.round(100 * Math.pow(0.95, l - 1)) + "%"], ["Naves de nivel", MATERIAS.filter(m => l >= m.planta).pop().rango.replace(/^.*-/, "hasta ")]],
      taller: () => [["Reparar toda la flota", minTaller(X) + " min"], ["Coste al instante", 100 - 3 * (l - 1) + "%"]],
      escudo: () => [["Defensa extra", Math.round(bonusEscudo(X) * 100) + "%"], ["Depósito de plasma", t.plasma], ["Gasto de plasma por hora", gastoEscudo(X)]]
    }[k]();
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

  // Piezas: S.piezas guarda cuántas hay de cada tipo, nivel y estrellas
  const ix = (t, l, s) => t * 75 + (l - 1) * 5 + s - 1;
  const cuantasHay = (S, t, l, s) => S.piezas[ix(t, l, s)];
  const totalPiezas = S => S.piezas.reduce((a, b) => a + b, 0);
  function abrirCajas(S, n) {
    n = Math.min(n, S.cajas); S.cajas -= n; const r = [];
    for (let j = 0; j < n; j++) {
      const p = [Math.floor(Math.random() * 5), sortear(PESOS_NIVEL) + 1, sortear(PESOS) + 1];
      S.piezas[ix(...p)]++; r.push(p);
    }
    return r;
  }
  function comprarCajas(S, n) { n = Math.min(n, Math.floor(S.esc / PRECIO_CAJA)); S.esc -= n * PRECIO_CAJA; S.cajas += n; return n; }
  // Fusiona unas estrellas concretas, p. ej. [3, 3]. Devuelve las estrellas de la pieza nueva
  function fusionarPiezas(S, t, l, est, veces = 1) {
    if (l >= NIVEL_MAX || est.length !== cuantas(l)) return 0;
    const c = {}; est.forEach(s => { c[s] = (c[s] || 0) + veces; });
    if (Object.keys(c).some(s => cuantasHay(S, t, l, +s) < c[s])) return 0;
    Object.keys(c).forEach(s => { S.piezas[ix(t, l, +s)] -= c[s]; });
    const s = estrellas(est.map(x => ({ s: x })));
    S.piezas[ix(t, l + 1, s)] += veces;
    sumar(S, "esc", veces * est.reduce((a, x) => a + l + 5 * x, 0));
    return s;
  }
  // Solo usa piezas sueltas: las montadas en cazas no se tocan
  function fusionAuto(S, max, est, mezclar) {
    let n = 0;
    for (let l = 1; l <= Math.min(max, NIVEL_MAX - 1); l++) for (let t = 0; t < 5; t++) {
      const q = cuantas(l);
      est.forEach(s => { const v = Math.floor(cuantasHay(S, t, l, s) / q); if (v) { fusionarPiezas(S, t, l, Array(q).fill(s), v); n += v; } });
      if (mezclar) for (;;) {
        const g = est.flatMap(s => Array(cuantasHay(S, t, l, s)).fill(s)).sort((a, b) => a - b).slice(0, q);
        if (g.length < q) break;
        fusionarPiezas(S, t, l, g); n++;
      }
    }
    return n;
  }

  // Astillero: no tiene niveles, admite cualquier pieza desde el principio
  const orden = (S, t) => {
    const r = [];
    for (let l = 1; l <= NIVEL_MAX; l++) for (let s = 1; s <= 5; s++) { const n = cuantasHay(S, t, l, s); if (n) r.push({ l, s, n, v: valor(t, l, s) }); }
    return r.sort((a, b) => b.v - a.v || b.l - a.l);
  };
  const montables = S => Math.min(BAHIA - ocupadas(S, "caza"), ...PIEZAS.map((_, t) => orden(S, t).reduce((a, x) => a + x.n, 0)));
  function montar(S, n, nombres = []) {
    n = Math.min(n, montables(S)); if (n <= 0) return 0;
    const cola = PIEZAS.map((_, t) => orden(S, t).flatMap(x => Array(Math.min(x.n, n)).fill([x.l, x.s])).slice(0, n));
    for (let j = 0; j < n; j++) { cola.forEach((c, t) => { S.piezas[ix(t, ...c[j])]--; }); caza(S, cola.map(c => c[j].slice()), nombres[j]); }
    registrar(S); return n;
  }
  const suelta = h => h && h.k === "caza" && !h.mis && !h.rota;
  function desmontar(S, i) {
    const h = S.naves.find(x => x.i === i); if (!suelta(h)) return false;
    h.p.forEach(([l, s], t) => { S.piezas[ix(t, l, s)]++; }); S.naves = S.naves.filter(x => x !== h); return true;
  }
  // Rehace los cazas libres con las mejores piezas disponibles
  function mejorFlota(S) {
    const l = S.naves.filter(suelta).sort((a, b) => fuerza(b) - fuerza(a)); l.forEach(h => desmontar(S, h.i));
    return montar(S, BAHIA, l.map(h => h.n));                    // los nombres se conservan por orden de poder
  }
  function cambiarPieza(S, i, t, l, s) {
    const h = S.naves.find(x => x.i === i);
    if (!suelta(h) || !cuantasHay(S, t, l, s)) return false;
    S.piezas[ix(t, ...h.p[t])]++; S.piezas[ix(t, l, s)]--; h.p[t] = [l, s]; resumir(h); registrar(S); return true;
  }
  const precioDesguace = h => Math.round(24 * Math.pow(h.l, 1.6));
  function desguazar(S, i) {
    const h = S.naves.find(x => x.i === i);
    if (!h || h.k === "caza" || h.mis || h.rep) return false;
    S.naves = S.naves.filter(x => x !== h); sumar(S, "esc", precioDesguace(h)); return true;
  }

  // Laboratorio: usa siempre tus mejores piezas, sueltas o montadas, sin gastarlas
  const tiene = (S, t, l, s) => cuantasHay(S, t, l, s) > 0 || S.naves.some(h => h.p && h.p[t][0] === l && h.p[t][1] === s);
  function mejorPieza(S, t) {
    let m = [0, 0, 0]; const ver = (l, s) => { const v = l * MULT[s - 1]; if (v > m[2]) m = [l, s, v]; };
    for (let l = 1; l <= 15; l++) for (let s = 1; s <= 5; s++) if (cuantasHay(S, t, l, s)) ver(l, s);
    S.naves.forEach(h => h.p && ver(...h.p[t])); return m;
  }
  const potenciador = S => PIEZAS.map((_, t) => mejorPieza(S, t)[2] / 100);
  function insignia(S) {
    let m = { n: 10 };
    for (let l = 15; l; l--) for (let s = 5; s; s--) {
      const n = Math.floor((5 * l + 5) * MULT[s - 1]);
      if (n > m.n || (n === m.n && !m.l)) if (PIEZAS.every((_, t) => tiene(S, t, l, s))) m = { n, l, s };
    }
    return m;
  }

  // Ligas: poder de tus 100 mejores cazas con el potenciador, como en Fusion Fleet
  function poder(S) {
    const b = potenciador(S), v = S.naves.filter(h => h.k === "caza").sort((x, y) => fuerza(y) - fuerza(x)).slice(0, 100).map(h => datos(h, b));
    if (!v.length) return 0;
    const m = t => v.reduce((a, x) => a + x[t], 0);
    return Math.round(Math.sqrt(m(1) * m(2) / Math.max(0.05, 1 - m(3) / v.length / 100)));
  }
  const liga = P => LIGAS.reduce((r, l, i) => P >= l[1] ? i : r, 0);
  const registrar = S => { S.pmax = Math.max(S.pmax, poder(S)); };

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

  // Taller: gratis para todas a la vez, o al instante con aleaciones. De 60 a 18 minutos según su nivel
  const minTaller = S => 60 - 3 * (S.ed.taller - 1);
  const costeRep = (S, h) => Math.max(1, Math.round(15 * Math.pow(h.l, 1.6) * (h.k === "acorazado" ? 3 : 1) * (1 - 0.03 * (S.ed.taller - 1))));
  const averiadas = S => S.naves.filter(h => h.rota);
  const costeRepTodas = S => averiadas(S).reduce((a, h) => a + costeRep(S, h), 0);
  function repararTodas(S) {
    const hs = averiadas(S).filter(h => !h.rep).slice(0, TALLER - S.naves.filter(h => h.rep).length);
    hs.forEach(h => { h.rep = { t0: S.t, t1: S.t + minTaller(S) }; }); return hs.length;
  }
  function repararYa(S, i) {
    const h = S.naves.find(x => x.i === i);
    if (!h || !h.rota || S.ale < costeRep(S, h)) return false;
    S.ale -= costeRep(S, h); delete h.rota; delete h.rep; return true;
  }
  // Si no alcanza para todas, empieza por las más fuertes
  const repararYaTodas = S => averiadas(S).sort((a, b) => fuerza(b) - fuerza(a)).filter(h => repararYa(S, h.i)).length;

  // Expediciones
  const enemigo = (k, sn) => ref(sn) * (4 + 0.3 * sn) * (k === "asedio" ? 3 : 1);
  const duracion = (k, sn) => Math.round((k === "asedio" ? 2 : 1) * (15 + 12 * sn));
  function previsto(S, k, sn, ids, carg) {
    const hs = S.naves.filter(h => ids.includes(h.i)), M = MISIONES[k], g = grupo(sn), b = potenciador(S), f = hs.reduce((a, h) => a + fuerza(h, b), 0);
    const r = f / enemigo(k, sn), pp = hs.filter(h => h.k === M.pide), dz = hs.filter(h => h.p).map(h => datos(h, b)), gan = {};
    // Un propulsor rápido acorta el viaje (manda el caza más lento); el escaneo evita averías
    const vel = dz.length ? Math.min(...dz.map(v => v[0])) : TABLA[0][sn - 1], ec = dz.length ? dz.reduce((a, v) => a + v[4], 0) / dz.length : 0;
    const min = Math.round(duracion(k, sn) * Math.max(0.6, Math.min(1.5, Math.pow(TABLA[0][sn - 1] / vel, 0.3))));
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
    return { p, r, min, gan, av, ec };
  }
  function lanzar(S, k, sn, ids, carg) {
    const q = previsto(S, k, sn, ids, carg);
    if (q.av) return false;
    const m = { i: S.id++, k, sn, carg, ids, p: q.p, r: q.r, ec: q.ec, gan: q.gan, t0: S.t, t1: S.t + q.min };
    S.mis.push(m); S.naves.forEach(h => { if (ids.includes(h.i)) h.mis = m.i; }); return true;
  }
  function volver(S, m) {
    const gana = Math.random() < m.p; let av = 0;
    const riesgo = (1 - (m.ec || 0) / 200) * (gana ? (m.k === "combate" || m.k === "asedio" ? Math.min(0.35, 0.12 / Math.max(m.r, 0.2)) : 0.02) : 0.6);
    S.naves.forEach(h => { if (h.mis === m.i) { delete h.mis; if (Math.random() < riesgo) { h.rota = 1; av++; } } });
    const txt = [];
    if (gana) {
      const g = m.gan;
      if (g.esc) { const x = Math.round(g.esc * (1 + bonusMundo(S))); sumar(S, "esc", x); txt.push("+" + x + " escombros"); }
      if (g.ale) { sumar(S, "ale", g.ale); txt.push("+" + g.ale + " aleaciones"); }
      if (g.plasma) { sumar(S, "plasma", g.plasma); txt.push("+" + g.plasma + " plasma"); }
      MATERIAS.forEach((x, n) => { if (g["m" + n]) { sumar(S, n, g["m" + n]); txt.push("+" + g["m" + n] + " " + x.n.toLowerCase()); } });
      if (g.hallazgo && Math.random() < g.hallazgo) {
        const k = ["carguero", "explorador", "acorazado"][Math.floor(Math.random() * 3)];
        if (ocupadas(S, k) < bahia(S, k)) { S.cont.push({ i: S.id++, k, g: grupo(m.sn), t0: S.t, t1: S.t }); txt.push("contenedor de " + NAVES[k].n.toLowerCase()); }
      }
    }
    anotar(S, MISIONES[m.k].n + " en el sector " + SECTORES[m.sn - 1] + ": " + (gana ? txt.join(", ") : "fracaso, sin botín") + (av ? ". Averiadas: " + av : "") + ".");
  }

  // Observatorio: tandas de 10 planetas; se escanea uno y el resto se pierde
  const MUNDOS = ["Mundo oceánico", "Mundo de pantanos", "Mundo violeta", "Mundo dorado", "Mundo magenta"];
  const CALIDAD = ["muy baja", "baja", "media", "alta", "muy alta"], EXACTO = 120, DURA_MUNDO = 720;
  const mejorExplorador = S => S.naves.filter(h => h.k === "explorador" && lista(S, h)).sort((a, b) => escaneo(b) - escaneo(a))[0] || null;
  function tanda(S) {
    if (!S.mun) S.mun = { b: null, cur: null };
    const m = S.mun;
    if (!m.b && !(m.cur && S.t < m.cur.t1)) {
      // Mejor escáner, mejores planetas. Como mucho uno de 5★ y dos de 4★
      const e = mejorExplorador(S), q = Math.min(1, (e ? escaneo(e) : 0) / EXACTO), w = [40, 30, 18, 9, 3].map((a, i) => a + ([5, 15, 30, 30, 20][i] - a) * q), st = [];
      for (let i = 0; i < 10; i++) { const x = w.slice(); if (st.includes(5)) x[4] = 0; if (st.filter(k => k === 4).length > 1) x[3] = 0; st.push(sortear(x) + 1); }
      const min = q < 0.25 ? 1 : q < 0.75 ? 2 : 3, mx = st.indexOf(Math.max(...st)); st[mx] = Math.max(st[mx], min);
      m.b = st.map(s => ({ d: Math.floor(Math.random() * 5), s, u: [Math.random(), Math.floor(Math.random() * 4)] }));
    }
    return m;
  }
  const fallo = S => { const e = mejorExplorador(S); return e ? Math.max(0, EXACTO - escaneo(e)) / 100 : 1; };
  const calidad = (S, p) => p.u[0] < fallo(S) ? [1, 2, 3, 4, 5].filter(x => x !== p.s)[p.u[1]] : p.s;
  function escanear(S, i) {
    const m = tanda(S), p = m.b && m.b[i]; if (!p || !mejorExplorador(S)) return null;
    const w = PESOS_NIVEL.slice(0, 3 * p.s);
    m.cur = { d: p.d, s: p.s, t1: S.t + DURA_MUNDO, fl: Array.from({ length: 20 * p.s }, () => PIEZAS.map(() => [sortear(w) + 1, sortear(PESOS) + 1])) };
    m.b = null; anotar(S, MUNDOS[p.d] + " de " + p.s + "★ escaneado: +" + 5 * p.s + "% de escombros en las misiones durante 12 horas."); return m.cur;
  }
  function transferir(S) {
    const c = S.mun && S.mun.cur; if (!c || c.tr) return 0;
    c.fl.forEach(h => h.forEach(([l, s], t) => { S.piezas[ix(t, l, s)]++; }));
    const n = c.fl.length * 5; c.tr = 1; c.fl = []; return n;
  }
  const bonusMundo = S => S.mun && S.mun.cur && S.t < S.mun.cur.t1 ? 0.05 * S.mun.cur.s : 0;

  // Ataque pirata de prueba: hace de rival mientras no hay otros jugadores.
  // Con el escudo activo nunca se pierden recursos; además suma un bonus a la defensa.
  function ataque(S, quien) {
    const pot = potenciador(S), on = escudoActivo(S), bonus = on ? bonusEscudo(S) : 0, def = S.naves.filter(h => lista(S, h));
    const base = def.reduce((a, h) => a + fuerza(h, pot), 0), rival = Math.max(base, 5 * ref(1)) * (0.7 + 0.6 * Math.random());
    const r = base * (1 + bonus) / rival, gana = r >= 1, roba = !gana && !on ? 0.3 : 0; let av = 0;
    const esc = Math.round(S.esc * roba), ale = Math.round(S.ale * roba);
    S.esc -= esc; S.ale -= ale;
    def.forEach(h => { if (Math.random() < (gana ? 0.12 / r : 0.4)) { h.rota = 1; av++; } });
    if (on) S.plasma = Math.max(0, S.plasma - 5 * S.ed.escudo);
    anotar(S, "Ataque de " + (quien || "piratas") + " " + (gana ? "rechazado" : "perdido") + (on ? ", con escudo (+" + Math.round(bonus * 100) + "% de defensa). Sin robos" : ", sin escudo. " + (roba ? "Robaron " + esc + " escombros y " + ale + " aleaciones" : "Sin robos")) + ". Averiadas: " + av + ".");
    return { on, bonus, gana, esc, ale, av };
  }

  // Rivales simulados: ocupan el sitio de otros jugadores hasta que haya servidor
  const NOMBRES = ["Vega", "Orión", "Lyra", "Kepler", "Nadir", "Altair", "Cénit", "Rigel", "Selene", "Tycho", "Ícaro", "Nébula"];
  const nombre = () => NOMBRES[Math.floor(Math.random() * NOMBRES.length)] + "-" + (10 + Math.floor(Math.random() * 90));
  function rivales(S) {
    if (!S.riv || S.t >= S.riv.t1) {
      const P = Math.max(poder(S), 5 * ref(1)), tp = topes(S);
      S.riv = { t1: S.t + 720, l: [0.6, 0.8, 0.95, 1.1, 1.3].map(x => ({ n: nombre(), P: Math.round(P * x * (0.95 + 0.1 * Math.random())), esc: Math.round(tp.esc * (0.1 + 0.25 * Math.random())), ale: Math.round(tp.ale * (0.05 + 0.15 * Math.random())), on: Math.random() < 0.35 })) };
    }
    return S.riv;
  }
  const atacantes = S => S.naves.filter(h => (h.k === "caza" || h.k === "acorazado") && lista(S, h));
  const ataquesHoy = S => S.dia && S.dia[0] === Math.floor(S.t / 1440) ? S.dia[1] : 0;
  function previstoAtaque(S, r) {
    const b = potenciador(S), at = atacantes(S), x = at.reduce((a, h) => a + fuerza(h, b), 0) / (r.P * (r.on ? 1.1 : 1));
    const av = !S.online ? "Solo en el modo online" : r.hecho ? "Ya atacado" : ataquesHoy(S) >= ATAQUES_DIA ? "Límite diario alcanzado" : at.length < 3 ? "Necesitas 3 naves de ataque listas" : "";
    return { x, p: Math.pow(x, 3) / (1 + Math.pow(x, 3)), av, n: at.length };
  }
  // Atacar apaga el escudo e impide encenderlo durante 4 horas, se gane o se pierda
  function atacar(S, i) {
    const r = rivales(S).l[i], q = r && previstoAtaque(S, r); if (!q || q.av) return null;
    const gana = Math.random() < q.p, riesgo = gana ? Math.min(0.35, 0.12 / q.x) : 0.5, V = Math.max(1, Math.round(r.P / 1000)); let av = 0;
    atacantes(S).forEach(h => { if (Math.random() < riesgo) { h.rota = 1; av++; } });
    const f = gana && !r.on ? 0.3 : 0, esc = Math.round(r.esc * f), ale = Math.round(r.ale * f), pts = gana ? V : -Math.min(S.puntos, Math.round(V / 2));
    sumar(S, "esc", esc); sumar(S, "ale", ale); S.puntos += pts;
    r.hecho = gana ? 1 : 2; S.dia = [Math.floor(S.t / 1440), ataquesHoy(S) + 1];
    S.escudoOn = false; S.bloq = S.t + BLOQUEO;
    anotar(S, "Atacaste a " + r.n + ": " + (gana ? "victoria" + (r.on ? ", pero su escudo protegió los recursos" : ", +" + esc + " escombros y +" + ale + " aleaciones") : "derrota") + ". Puntos: " + (pts < 0 ? "" : "+") + pts + ". Averiadas: " + av + ".");
    return { gana, esc, ale, pts, av };
  }
  const puedeEscudo = S => S.t < S.bloq ? "Bloqueado" : S.plasma <= 0 ? "Sin plasma" : "";
  function escudo(S, on) { if (on && puedeEscudo(S)) return false; S.escudoOn = !!on; return true; }

  // Avanza el reloj resolviendo cada suceso en su orden
  function avanzar(S, min) {
    const fin = S.online ? Math.min(S.fin, S.t + min) : S.t + min; let cambios = 0;
    for (;;) {
      let sig = fin;
      const ver = t => { if (t > S.t && t < sig) sig = t; };
      S.obras.forEach(o => ver(o.t1)); S.mis.forEach(m => ver(m.t1)); S.cont.forEach(c => ver(c.t1)); S.naves.forEach(h => h.rep && ver(h.rep.t1)); if (S.online) ver(S.atq);
      ver(S.bloq); if (S.mun && S.mun.cur) ver(S.mun.cur.t1);
      if (S.escudoOn) {
        const antes = S.plasma; S.plasma = Math.max(0, S.plasma - gastoEscudo(S) * (sig - S.t) / 60);
        if (antes > 0 && !S.plasma) { anotar(S, "El escudo se ha quedado sin plasma."); S.escudoOn = false; cambios++; }
      }
      const ant = S.t; S.t = sig;
      const horas = Math.floor(S.t / 60) - Math.floor(ant / 60);
      if (horas) { S.cajas += insignia(S).n * horas; cambios++; }
      if (ant < S.bloq && S.t >= S.bloq) { anotar(S, "Ya puedes volver a encender el escudo."); cambios++; }
      if (S.mun && S.mun.cur && ant < S.mun.cur.t1 && S.t >= S.mun.cur.t1) { anotar(S, "El observatorio ha encontrado una nueva tanda de planetas."); cambios++; }
      if (S.online && S.t >= S.atq && S.t < S.fin) { ataque(S, nombre()); S.atq = S.t + 480 + Math.floor(Math.random() * 480); cambios++; }
      S.obras = S.obras.filter(o => { if (o.t1 > S.t) return true; S.ed[o.k]++; anotar(S, EDIFICIOS[o.k].n + " sube a nivel " + S.ed[o.k] + "."); cambios++; return false; });
      S.naves.forEach(h => { if (h.rep && h.rep.t1 <= S.t) { delete h.rep; delete h.rota; cambios++; } });
      S.mis.filter(m => m.t1 <= S.t).forEach(m => { volver(S, m); cambios++; });
      S.mis = S.mis.filter(m => m.t1 > S.t);
      cambios += S.cont.filter(c => c.t1 > ant && c.t1 <= S.t).length;
      if (S.t >= fin) { if (cambios) registrar(S); return cambios; }
    }
  }

  raiz.Reglas = { SECTORES, MUNDOS, CALIDAD, mejorExplorador, tanda, fallo, calidad, escanear, transferir, bonusMundo, renombrar, NIVEL_MAX, NAVES, MATERIAS, EDIFICIOS, MISIONES, PESOS, nuevo, avanzar, topes, bahia, ocupadas, lista, cupoMis, cupoObras, cupoPlanta, TALLER, gastoEscudo, escudoActivo, bonusEscudo, minTaller, efectos, cuantas, estrellas, grupoFusion, fusionar, fusionarTodo, averiadas, costeRepTodas, repararTodas, repararYa, repararYaTodas, costeObra, puedeObra, mejorar, puedeCrear, crear, abrir, TABLA, PIEZAS, DATO, LIGAS, ATAQUES_DIA, PRECIO_CAJA, completar, valor, datos, cuantasHay, totalPiezas, abrirCajas, comprarCajas, fusionarPiezas, fusionAuto, orden, montables, montar, desmontar, mejorFlota, cambiarPieza, precioDesguace, mejorPieza, potenciador, insignia, poder, liga, rivales, previstoAtaque, ataquesHoy, atacar, puedeEscudo, escudo, desguazar, costeRep, previsto, lanzar, ataque, fuerza, carga, escaneo, grupo };
  if (typeof module !== "undefined") module.exports = raiz.Reglas;
})(typeof window !== "undefined" ? window : globalThis);
