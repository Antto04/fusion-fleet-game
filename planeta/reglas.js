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
    caza: { n: "Caza", pl: "Cazas", d: "Nave principal: exploración, combate, hallazgos y defensa" },
    carguero: { n: "Carguero", pl: "Cargueros", d: "Transporta plasma y aleaciones" },
    explorador: { n: "Explorador", pl: "Exploradores", d: "Investiga zonas de guerra: piezas y naves abandonadas" },
    acorazado: { n: "Acorazado", pl: "Acorazados", d: "Asedia sectores y defiende el planeta: diez veces la vida y el ataque de un caza" }
  };
  const MATERIAS = [
    { k: "base", n: "Materia base", coste: 100, rango: "1-5" },
    { k: "avanzada", n: "Materia avanzada", coste: 400, rango: "6-10" },
    { k: "divina", n: "Materia divina", coste: 1200, rango: "11-15" }
  ];
  // Los edificios no tienen niveles: los mejoran tus piezas de un tipo (t), sueltas o montadas, sin gastarlas.
  // Hacen falta 5: cuenta la quinta mejor, es decir, el rendimiento que alcanzan 5 piezas a la vez
  const JUEGO = 5;
  const EDIFICIOS = {
    planta: { n: "Planta de procesamiento", t: 1, tope: 15, d: "Convierte materias en contenedores de naves" },
    taller: { n: "Taller", t: 2, tope: 18, d: "Repara las naves de una en una" },
    observatorio: { n: "Observatorio", t: 4, tope: 120, d: "Estima la calidad de los planetas y encuentra otros mejores" },
    escudo: { n: "Escudo planetario", t: 3, tope: 18, d: "Con plasma, frena los ataques. Sus alas refuerzan a las naves que defienden" }
  };
  // Las misiones vuelan en flotillas de 10, con 100 naves como máximo, igual que en Fusion Fleet
  const FLOTILLA = 10, MAX_NAVES = 100, HUECOS = 10;
  const MISIONES = {
    exploracion: { n: "Exploración", v: "Explorar", ic: "🔎", nave: "caza", d: "Piezas, materia y partes de hallazgo. Cada flotilla completa rinde según la exploración de su insignia." },
    combate: { n: "Combate", v: "Combatir", ic: "⚔️", nave: "caza", d: "Escombros por cada nave rival destruida, y materia si ganas." },
    hallazgo: { n: "Hallazgo", v: "Hallazgo", ic: "🛸", nave: "caza", d: "Flota de élite. Si ganas, consigues una nave del nivel del sector." },
    transporte: { n: "Transporte", v: "Transportar", ic: "📦", nave: "carguero", d: "Recogen plasma para el escudo o aleaciones para reparar." },
    investigacion: { n: "Investigación", v: "Investigar", ic: "🛰️", nave: "explorador", larga: 1, d: "Rastrean zonas de guerra recientes. Cada explorador puede hallar una pieza (su % en 🔎) y también una nave abandonada (su % en ⚔️)." },
    asedio: { n: "Asedio", v: "Asediar", ic: "🏰", nave: "acorazado", larga: 1, d: "Los mismos rivales que en un combate, pero si ganas los escombros se multiplican por 10." }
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
    return ref(h.l) * mult(h) * (1 + (b[1] + b[2]) / 2) * ({ acorazado: 10, carguero: 0.2, explorador: 0 })[h.k];
  }
  // Velocidad, ataque, vida, esquive y escaneo de cualquier nave en combate
  const PERFIL = { acorazado: [10, 10, 1], carguero: [0.1, 0.4, 1] };
  // El explorador es un escáner: no lucha. Su nivel marca hasta qué sector llega
  function unidad(h, b = SIN) {
    if (h.p) return datos(h, b);
    if (h.k === "explorador") return [TABLA[0][h.l - 1], 0, 0, 0, escaneo(h)];
    const [a, v, e] = PERFIL[h.k], T = t => TABLA[t][h.l - 1], m = mult(h);
    return [T(0) * (h.k === "acorazado" ? m : Math.max(1, m)) * (1 + b[0]), T(1) * m * a * (1 + b[1]), T(2) * m * v * (1 + b[2]), Math.min(95, T(3) * m * (1 + b[3])), Math.min(100, T(4) * m * e * (1 + b[4]))];
  }
  // Los dos escaneos de Fusion Fleet, por nivel y estrellas: en exploración (pieza) y en combate (nave abandonada)
  const explora = h => h.p ? ESCANEO[h.p[4][0] - 1] * MULT[h.p[4][1] - 1] : h.k === "explorador" ? ESCANEO[h.l - 1] * mult(h) : 0;
  const carga = h => 5 * h.l * mult(h);        // plasma o aleaciones por viaje
  const escaneo = h => TABLA[4][h.l - 1] * mult(h);
  const seguro = p => Math.min(1, p / 100);     // a partir del 100%, hallazgo asegurado
  const grupo = sector => sector <= 5 ? 0 : sector <= 10 ? 1 : 2;

  function nuevo(online) {
    const S = {
      v: 1, t: 0, id: 1, esc: 600, ale: 60, plasma: TOPES.plasma, mat: [180, 0, 0],
      escudoOn: true, cont: [], mis: [], naves: [], diario: []
    };
    completar(S);
    if (online) { S.online = true; S.fin = TEMPORADA; }
    // Una nave de nivel 1 y 3★ de cada tipo
    caza(S, PIEZAS.map(() => [1, 3])); ["carguero", "explorador", "acorazado"].forEach(k => nave(S, k, 1, 3));
    return S;
  }
  // Añade lo que falte a partidas guardadas con versiones anteriores
  function completar(S) {
    if (!S.piezas) S.piezas = Array(375).fill(0);
    if (!S.num) { S.num = {}; S.naves.forEach(h => { if (!h.n) h.n = NAVES[h.k].n + " " + (S.num[h.k] = (S.num[h.k] || 0) + 1); }); }
    if (S.cajas === undefined) S.cajas = 100;
    if (S.ed) {                                 // los edificios ya no tienen niveles: se devuelven las obras en curso
      const C = { mando: [160, 25], planta: [120, 18], taller: [90, 15], escudo: [110, 22], astillero: [130, 20] };
      (S.obras || []).forEach(o => { const f = Math.pow(1.7, S.ed[o.k] - 1), c = C[o.k]; S.esc += Math.round(c[0] * f); S.ale += Math.round(c[1] * f); });
      delete S.ed; delete S.obras;
    }
    if (S.naves.filter(h => h.rep).length > 1) S.naves.forEach(h => { delete h.rep; });   // antes se reparaban todas a la vez
    if (S.bloq === undefined) S.bloq = 0;
    if (S.pmax === undefined) S.pmax = 0;
    if (S.puntos === undefined) S.puntos = 0;
    S.naves.forEach(h => { if (h.k === "caza" && !h.p) h.p = PIEZAS.map(() => [h.l, h.s]); });
    if (S.pi === undefined) { S.pi = 0; S.rp = []; S.inf = []; S.an = []; S.sn = []; S.vis = S.t; }
    // Misiones lanzadas con las reglas anteriores: regresan a su hora con el resultado ya decidido
    S.mis.forEach(m => { if (!m.fl) { m.fl = [{ s: m.ids, f: 0 }]; m.enc = 0; m.dec = "c"; m.win = Math.random() < m.p; m.lost = []; m.t2 = m.t1; m.tv = m.t1; m.gan.hallazgo = m.gan.hallazgo || 0; } });
    if (!S.ola) { S.plasma = TOPES.plasma; if (S.t >= S.bloq) S.escudoOn = true; S.ola = {}; S.pl6 = 1; vigilar(S); }   // almacén lleno al estrenar los ataques
    if (!S.al2) { if (S.t || S.ale !== 60) { S.ale = Math.min(TOPES.ale, Math.round(S.ale / 10)); if (S.riv) S.riv.l.forEach(r => { r.ale = Math.round(r.ale / 10); }); } S.al2 = 1; }   // almacén y reparación, diez veces menores
    if (!S.pl6) { S.plasma /= 10; S.mis.forEach(m => { if (m.gan && m.gan.plasma) m.gan.plasma = Math.round(m.gan.plasma / 2); }); if (!S.ola.a) vigilar(S); S.pl6 = 1; }   // almacén y gasto, diez veces menores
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

  // Cuántas piezas hay de un tipo por nivel y estrellas, sueltas o montadas
  function recuento(S, t) { const c = S.piezas.slice(t * 75, t * 75 + 75); S.naves.forEach(h => { if (h.p) c[(h.p[t][0] - 1) * 5 + h.p[t][1] - 1]++; }); return c; }
  // Rendimiento de una pieza: nivel por estrellas. La planta solo mira el nivel; el observatorio, el escaneo de Fusion Fleet
  const rinde = (k, l, s) => k === "planta" ? l : (k === "observatorio" ? ESCANEO[l - 1] : l) * MULT[s - 1];
  const ORDEN = {};
  Object.keys(EDIFICIOS).forEach(k => { ORDEN[k] = Array.from({ length: 75 }, (_, j) => [Math.floor(j / 5) + 1, j % 5 + 1, rinde(k, Math.floor(j / 5) + 1, j % 5 + 1), j]).sort((a, b) => b[2] - a[2] || b[0] - a[0] || b[1] - a[1]); });
  // [nivel, estrellas, rendimiento, piezas que lo superan] de la quinta mejor pieza
  function piezaDe(S, k) {
    const c = recuento(S, EDIFICIOS[k].t); let n = 0;
    for (const [l, s, r, j] of ORDEN[k]) if (c[j] && (n += c[j]) >= JUEGO) { let m = 0; for (const o of ORDEN[k]) { if (o[2] <= r) break; m += c[o[3]]; } return [l, s, r, m]; }
    return [0, 0, 0, n];
  }
  const rend = (S, k) => S.rd && S.rd[k] !== undefined ? S.rd[k] : piezaDe(S, k)[2];   // S.rd fuerza un valor en comparaciones y pruebas

  const TOPES = { esc: 1e8, ale: 10000, plasma: 10000 }, TOPE_MAT = [2000, 10000, 50000];   // escombros y materias, como en Fusion Fleet
  const topes = () => TOPES;
  function sumar(S, k, n) {
    const t = topes(S);
    if (typeof k === "number") S.mat[k] = Math.min(Math.max(TOPE_MAT[k], S.mat[k]), S.mat[k] + n);
    else S[k] = Math.min(Math.max(t[k], S[k]), S[k] + n);
  }
  const BAHIA = 100, REPARAR = 100;              // aleaciones por reparación al instante
  const bahia = () => BAHIA;
  const ocupadas = (S, k) => S.naves.filter(h => h.k === k && !h.r).length + S.cont.filter(c => c.k === k).length;
  const lista = (S, h) => !h.rota && !h.mis;
  const gastoEscudo = () => 100;              // plasma por hora
  const escudoActivo = S => S.escudoOn && S.plasma > 0;
  const bonusEscudo = S => 0.05 + 0.01 * rend(S, "escudo");  // 5% de base y 1% por nivel de alas

  // Qué da un edificio con cierto rendimiento, para comparar
  function efectos(S, k, e) {
    const X = { ...S, rd: { ...S.rd, [k]: e } }, pc = x => String(Math.round(x * 10) / 10).replace(".", ",") + "%";
    return {
      planta: () => [["Naves que puedes crear", e < 1 ? "ninguna" : "hasta nivel " + (5 * grupo(e) + 5)]],
      taller: () => [["Tiempo de reparación", (e ? "−" : "") + pc(2 * e)]],
      observatorio: () => [["Escaneo", pc(e)], ["Informes equivocados", pc(Math.max(0, EXACTO - e) > 100 ? 100 : Math.max(0, EXACTO - e))]],
      escudo: () => [["Defensa extra", pc(100 * bonusEscudo(X))]]
    }[k]();
  }

  // Planta: se elige el tipo de nave; nivel y estrellas salen al azar. Los contenedores están listos al momento
  const motores = (S, g) => S.rd && S.rd.planta !== undefined ? (S.rd.planta > 5 * g ? JUEGO : 0) : recuento(S, 1).slice(25 * g).reduce((a, b) => a + b, 0);
  function puedeCrear(S, k, g) {
    if (motores(S, g) < JUEGO) return "Faltan motores: " + motores(S, g) + " de " + JUEGO;
    if (S.mat[g] < MATERIAS[g].coste) return "Falta materia";
    if (ocupadas(S, k) >= bahia(S, k)) return "Bahía llena";
    return "";
  }
  const maxCrear = (S, k, g) => puedeCrear(S, k, g) ? 0 : Math.min(bahia(S, k) - ocupadas(S, k), Math.floor(S.mat[g] / MATERIAS[g].coste));
  function crear(S, k, g, n = 1) {
    n = Math.min(n, maxCrear(S, k, g)); if (n <= 0) return 0;
    S.mat[g] -= n * MATERIAS[g].coste;
    for (let j = 0; j < n; j++) S.cont.push({ i: S.id++, k, g });
    return n;
  }
  function abrir(S, i) {
    const n = S.cont.findIndex(c => c.i === i);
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
    for (let l = 1; l <= Math.min(max, NIVEL_MAX - 1); l++) for (let t = 0; t < 5; t++) n += fusionCelda(S, t, l, est, mezclar);
    return n;
  }
  function fusionCelda(S, t, l, est, mezclar) {
      let n = 0; const q = cuantas(l);
      est.forEach(s => { const v = Math.floor(cuantasHay(S, t, l, s) / q); if (v) { fusionarPiezas(S, t, l, Array(q).fill(s), v); n += v; } });
      if (mezclar) for (;;) {
        const g = est.flatMap(s => Array(cuantasHay(S, t, l, s)).fill(s)).sort((a, b) => a - b).slice(0, q);
        if (g.length < q) break;
        fusionarPiezas(S, t, l, g); n++;
      }
    return n;
  }

  // Fusión automática por casillas, como en Fusion Fleet: marcas = ["tipo-nivel", ...]
  function fusionMarcada(S, marcas, est, mezclar) {
    let n = 0; const ya = new Set(marcas);
    for (let l = 1; l < NIVEL_MAX; l++) for (let t = 0; t < 5; t++) if (ya.has(t + "-" + l)) n += fusionCelda(S, t, l, est, mezclar);
    return n;
  }
  const fusionesPosibles = (S, t, l, est, mezclar) => { const q = cuantas(l), c = est.map(s => cuantasHay(S, t, l, s)); return c.reduce((a, x) => a + Math.floor(x / q), 0) + (mezclar ? Math.floor(c.reduce((a, x) => a + x % q, 0) / q) : 0); };
  // Prueba la fusión sobre una copia para enseñar el resultado antes de hacerla
  function verFusion(S, marcas, est, mezclar) { const X = { ...S, piezas: S.piezas.slice(), esc: 0 }, tope = topes(S).esc; const n = fusionMarcada(X, marcas, est, mezclar); return { n, esc: X.esc, cabe: S.esc + X.esc <= tope }; }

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
    ponerNombres(S);
    registrar(S); return n;
  }
  const suelta = h => h && h.k === "caza" && !h.mis && !h.rota;
  function desmontar(S, i) {
    const h = S.naves.find(x => x.i === i); if (!suelta(h)) return false;
    h.p.forEach(([l, s], t) => { S.piezas[ix(t, l, s)]++; }); S.naves = S.naves.filter(x => x !== h); entrar(S); return true;
  }
  // Rehace los cazas libres con las mejores piezas disponibles
  function mejorFlota(S) {
    const l = S.naves.filter(h => suelta(h) && !h.r).sort((a, b) => fuerza(b) - fuerza(a)); l.forEach(h => desmontar(S, h.i));
    return montar(S, BAHIA, l.map(h => h.n));                    // los nombres se conservan por orden de poder
  }
  function cambiarPieza(S, i, t, l, s) {
    const h = S.naves.find(x => x.i === i);
    if (!suelta(h) || !cuantasHay(S, t, l, s)) return false;
    S.piezas[ix(t, ...h.p[t])]++; S.piezas[ix(t, l, s)]--; h.p[t] = [l, s]; resumir(h); registrar(S); return true;
  }
  // Montar una nave eligiendo sus cinco piezas: [[nivel, estrellas], ...]
  function montarCon(S, p) {
    if (ocupadas(S, "caza") >= BAHIA || PIEZAS.some((_, t) => !p[t] || !cuantasHay(S, t, ...p[t]))) return null;
    p.forEach((x, t) => { S.piezas[ix(t, ...x)]--; }); const h = caza(S, p.map(x => x.slice())); ponerNombres(S); registrar(S); return h;
  }
  // Nombres por posición en la flota principal
  const principales = S => S.naves.filter(h => h.k === "caza" && !h.r);
  function ponerNombres(S) { if (S.sn && S.sn.some(x => x)) principales(S).forEach((h, i) => { if (S.sn[i]) h.n = S.sn[i]; }); }
  function nombrePuesto(S, i, n) { S.sn[i] = String(n).replace(/[<>"'&]/g, "").trim().slice(0, 24); ponerNombres(S); }

  // Bahías de rescate (r = 1) y de hallazgos (r = 2): 10 huecos cada una, fuera de las 100 naves
  const enBahia = (S, r) => S.naves.filter(h => h.r === r);
  const entrar = S => { while (S.rp && S.rp.length && enBahia(S, 1).length < HUECOS) nueva(S, S.rp.shift(), 1); };
  const nueva = (S, p, r) => { const h = caza(S, p, r === 1 ? "Caza rescatado" : "Caza hallado"); h.r = r; return h; };
  function incorporar(S, i) {
    const h = S.naves.find(x => x.i === i); if (!h || !h.r || h.mis || ocupadas(S, "caza") >= BAHIA) return false;
    delete h.r; if (/^Caza (rescatado|hallado)$/.test(h.n)) h.n = "Caza " + (S.num.caza = (S.num.caza || 0) + 1);
    entrar(S); ponerNombres(S); registrar(S); return true;
  }
  function desmontarBahias(S) { let n = 0; for (;;) { const h = S.naves.find(x => x.r && suelta(x)); if (!h) return n; desmontar(S, h.i); n++; } }

  const precioDesguace = h => Math.round(24 * Math.pow(h.l, 1.6));
  function desguazar(S, i) {
    const h = S.naves.find(x => x.i === i);
    if (!h || h.k === "caza" || h.mis || h.rep) return false;
    S.naves = S.naves.filter(x => x !== h); sumar(S, "esc", precioDesguace(h)); return true;
  }

  // Laboratorio: usa siempre tus mejores piezas, sueltas o montadas, sin gastarlas
  const tiene = (S, t, l, s) => cuantasHay(S, t, l, s) > 0 || S.naves.some(h => h.p && h.p[t][0] === l && h.p[t][1] === s);
  function mejorPieza(S, t, dato) {
    let m = [0, 0, 0]; const ver = (l, s) => { const v = dato ? valor(t, l, s) : l * MULT[s - 1]; if (v > m[2]) m = [l, s, v]; };
    for (let l = 1; l <= 15; l++) for (let s = 1; s <= 5; s++) if (cuantasHay(S, t, l, s)) ver(l, s);
    S.naves.forEach(h => h.p && ver(...h.p[t])); return m;
  }
  const potenciador = S => PIEZAS.map((_, t) => mejorPieza(S, t)[2] / 100);
  const REPARTO = 240, reparto = S => (Math.floor(S.t / REPARTO) + 1) * REPARTO;   // cada 4 horas, como en Fusion Fleet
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
  // Tabla de poder de Fusion Fleet: flota actual, potenciada y la mejor posible con todas tus piezas
  function tablaPoder(S) {
    const hs = S.naves.filter(h => h.k === "caza").sort((x, y) => fuerza(y) - fuerza(x)).slice(0, 100), b = potenciador(S);
    const con = v => { const n = v.length, m = t => v.reduce((a, x) => a + x[t], 0), D = n ? m(3) / n : 0, ms = n ? Math.min(...v.map(x => x[0])) : 0; return { n, atk: m(1), hp: m(2), dg: D, ec: n ? m(4) / n : 0, ve: n ? m(0) / n : 0, vm: ms, sec: TABLA[0].filter(x => x <= ms).length, P: n ? Math.sqrt(m(1) * m(2) / Math.max(0.05, 1 - D / 100)) : 0 }; };
    const todas = PIEZAS.map((_, t) => orden(S, t).flatMap(x => Array(Math.min(100, x.n)).fill(x.v)).concat(S.naves.filter(h => h.p).map(h => valor(t, ...h.p[t]))).sort((x, y) => y - x)), n = Math.min(100, ...todas.map(a => a.length));
    const act = con(hs.map(h => datos(h))), pot = con(hs.map(h => datos(h, b))); pot.sec = act.sec;
    return [act, pot, con(Array.from({ length: n }, (_, i) => todas.map(a => a[i])))];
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

  // Taller: repara solo, de una en una y gratis, empezando por la más fuerte. Con aleaciones, al instante
  const minRep = (S, h) => (h.l <= 5 ? 1 : h.l <= 10 ? 2 : 3) * (1 - 0.02 * rend(S, "taller"));   // −2% por nivel de chasis
  const averiadas = S => S.naves.filter(h => h.rota).sort((a, b) => (b.rep ? 1 : 0) - (a.rep ? 1 : 0) || fuerza(b) - fuerza(a));
  function taller(S) {
    if (S.naves.some(h => h.rep)) return;
    const h = averiadas(S)[0]; if (h) h.rep = { t0: S.t, t1: S.t + minRep(S, h) };
  }
  // Naves averiadas en orden, con la hora a la que saldrá cada una
  function colaTaller(S) { const f = 1 - 0.02 * rend(S, "taller"); let t = S.t; return averiadas(S).map(h => { t = h.rep ? h.rep.t1 : t + (h.l <= 5 ? 1 : h.l <= 10 ? 2 : 3) * f; return { h, t }; }); }
  function repararYa(S, i) {
    const h = S.naves.find(x => x.i === i);
    if (!h || !h.rota || S.ale < REPARAR) return false;
    S.ale -= REPARAR; delete h.rota; delete h.rep; taller(S); return true;
  }
  // Si no alcanza para todas, empieza por las más fuertes
  function repararYaTodas(S) {
    const hs = averiadas(S).slice(0, Math.floor(S.ale / REPARAR));
    hs.forEach(h => { S.ale -= REPARAR; delete h.rota; delete h.rep; }); taller(S); return hs.length;
  }

  // Misiones por flotillas
  // Cazas, como en Fusion Fleet: hasta 5 minutos de ida, según el más lento, 10 de acción y otro tanto de vuelta.
  // Las demás naves tardan una hora en total
  const IDA = 5, ACCION = 10, LARGA = 50;
  const ida = (k, sn, vp) => MISIONES[k].larga ? IDA : Math.max(1 / 60, IDA * Math.min(1, velocidad(sn) / vp));
  const accion = k => MISIONES[k].larga ? LARGA : ACCION;
  const velocidad = sn => TABLA[0][sn - 1];                  // la que exige cada sector
  const pesoCombate = h => { const v = unidad(h); return v[1] * v[2] / (1 - v[3] / 100); };
  const idsDe = fl => fl.flatMap(f => f.s);
  const busca = (S, ids) => { const c = new Set(ids); return S.naves.filter(h => c.has(h.i)); };
  function libresPara(S, k, sn, fl = []) {
    const u = new Set(idsDe(fl)), M = MISIONES[k];
    return S.naves.filter(h => M.nave === h.k && lista(S, h) && !u.has(h.i) && unidad(h)[0] >= velocidad(sn));
  }
  const criterio = k => k === "exploracion" || k === "investigacion" ? explora : k === "transporte" ? carga : pesoCombate;
  const porValor = k => { const c = criterio(k); return (a, b) => c(b) - c(a); };
  const insigniaDe = (S, k, f) => { const hs = busca(S, f.s); return (hs.find(h => h.i === f.f) || hs.sort((a, b) => k === "exploracion" ? explora(b) - explora(a) : unidad(b)[4] - unidad(a)[4])[0] || {}).i; };
  const trocear = hs => { const r = []; for (let i = 0; i < hs.length; i += FLOTILLA) r.push({ s: hs.slice(i, i + FLOTILLA).map(h => h.i), f: 0 }); return r; };
  // "Seleccionar mejores": hasta 100 naves; en exploración, una buena insignia por flotilla
  function mejores(S, k, sn) {
    const p = libresPara(S, k, sn).sort(porValor(k));
    if (k === "exploracion") {
      const l = p.slice(0, MAX_NAVES), n = Math.floor(l.length / FLOTILLA); if (!n) return trocear(l);
      const fl = l.slice(0, n).map(h => ({ s: [h.i], f: h.i })); l.slice(n, n * FLOTILLA).forEach((h, j) => fl[j % n].s.push(h.i));
      return fl.concat(trocear(l.slice(n * FLOTILLA)));
    }
    return trocear(p.slice(0, MAX_NAVES));
  }
  // "Formar una flotilla": añade las 10 mejores que queden libres
  function flotilla(S, k, sn, fl) {
    fl = fl.filter(f => f.s.length);
    return fl.concat(trocear(libresPara(S, k, sn, fl).sort(porValor(k)).slice(0, Math.min(FLOTILLA, MAX_NAVES - idsDe(fl).length))));
  }

  // Combate por rondas de Fusion Fleet. Aquí las naves vencidas vuelven averiadas en lugar de perderse
  const vivas = a => a.filter(x => x.hp > 0), empuje = (a, b) => (b.hp + b.atk * 10) - (a.hp + a.atk * 10);
  function batalla(mias, rivales) {
    const my = mias.map(x => ({ ...x })), en = rivales.map(x => ({ ...x })), log = []; let n = 0;
    const golpe = (A, B) => { const d = B.map(() => 0); let t = 0; A.forEach((a, i) => { const j = i % B.length; d[j] += a.atk * (1 - B[j].dg / 100); }); B.forEach((b, j) => { b.hp -= d[j]; t += d[j]; }); return t; };
    while (vivas(my).length && vivas(en).length && n < 400) {
      n++; const A = vivas(my).sort(empuje), x = golpe(A, vivas(en).sort(empuje)), C = vivas(en).sort(empuje), y = C.length ? golpe(C, A) : 0;
      log.push([Math.round(x), Math.round(y), vivas(my).length, vivas(en).length]);
    }
    return { win: vivas(my).length > 0 && !vivas(en).length, lost: my.filter(a => a.hp <= 0).map(a => a.i), kills: en.filter(a => a.hp <= 0).length, ev: en.filter(a => a.hp <= 0).reduce((a, x) => a + (x.lv || 0), 0), log };
  }
  const aUnidad = b => h => { const v = unidad(h, b); return { i: h.i, atk: v[1], hp: v[2], dg: v[3] }; };
  const riesgoDe = (r, n, N) => { const f = r.lost.length / (n || 1); return r.win ? (f === 0 ? 0 : f < 0.1 ? 1 : 2) : r.kills >= N / 2 ? 3 : 4; };
  const RIESGO = [["🟢", "Sin averías previstas"], ["🟡", "Averías leves"], ["🟠", "Averías importantes"], ["🔴", "Derrota probable"], ["⚫", "Derrota segura"]];
  const azar = n => Math.floor(Math.random() * n);
  // Flota rival: [vida, ataque, esquive, nivel]
  // Los rivales de Fusion Fleet. El asedio se enfrenta a los mismos que el combate
  function flotaRival(k, sn) {
    const ex = sn <= 5 ? azar(11) : sn <= 10 ? azar(31) - 10 : azar(46) - 15, N = 5 * sn + ex, el = k === "hallazgo";
    return Array.from({ length: N }, () => {
      const lv = el ? Math.min(15, sn + azar(2)) : sn === 1 || sn === 15 ? sn : sn - 1 + azar(3), m = () => MULT[el ? 4 : k === "exploracion" ? 2 + azar(3) : azar(5)];
      return [TABLA[2][lv - 1] * m(), TABLA[1][lv - 1] * m(), TABLA[3][lv - 1] * m(), lv];
    }).sort((a, b) => (b[0] + b[1] * 10) - (a[0] + a[1] * 10));
  }
  const rivalUnidad = e => ({ hp: e[0], atk: e[1], dg: e[2], lv: e[3] });
  const rivalesMedios = sn => 5 * sn + (sn <= 10 ? 5 : 7);
  // Rival medio de un sector: sirve para estimar el riesgo antes de salir
  function riesgoPrevio(S, k, sn, ids) {
    if (!ids.length || !probRival(k, sn)) return null;
    const N = rivalesMedios(sn), m = k === "hallazgo" ? 1.2 : k === "exploracion" ? 1.1 : 0.91, l = Math.min(14, sn - 1 + (k === "hallazgo" ? 0.5 : 0));
    const v = t => { const a = TABLA[t][Math.floor(l)], b = TABLA[t][Math.ceil(l)]; return (a + b) / 2 * m; }, en = Array.from({ length: N }, () => ({ hp: v(2), atk: v(1), dg: v(3) })), hs = busca(S, ids);
    return riesgoDe(batalla(hs.map(aUnidad(potenciador(S))), en), hs.length, N);
  }
  const probRival = (k, sn) => k === "exploracion" ? Math.min(0.99, 0.066 * sn) : k === "transporte" || k === "investigacion" ? 0 : 1;
  const costePartes = sn => 10 * sn;
  // Materia de Fusion Fleet: [grupo, mínimo, máximo] por misión lograda
  const materiaDe = sn => { const g = grupo(sn), lo = [10 * (sn - 1), 80 + 20 * (sn - 6), 400 + 100 * (sn - 11)][g]; return [g, lo, lo + [20, 40, 200][g]]; };
  // Escombros: 5 por nivel de cada rival destruido y un 5% más por sector (en exploración, sin extra). Un asedio ganado los multiplica por 10
  const escombrosDe = (k, sn, ev, gana) => Math.round((k === "asedio" && gana ? 10 : 1) * 5 * ev * (k === "exploracion" ? 1 : 1 + 0.05 * sn));

  const SIN_MATERIA = { transporte: 1, investigacion: 1 };
  function previsto(S, k, sn, fl, carg) {
    const M = MISIONES[k], ids = idsDe(fl), hs = busca(S, ids), b = potenciador(S), gan = {}, rq = velocidad(sn), llenas = fl.filter(f => f.s.length === FLOTILLA).length;
    const vel = hs.length ? Math.min(...hs.map(h => unidad(h)[0])) : 0, vp = hs.length ? Math.min(...hs.map(h => unidad(h, b)[0])) : rq;
    const min = accion(k) + 2 * ida(k, sn, vp), mat = SIN_MATERIA[k] ? null : materiaDe(sn); let naves = 0;
    if (k === "combate" || k === "hallazgo" || k === "asedio") gan.esc = escombrosDe(k, sn, rivalesMedios(sn) * sn, true);
    if (k === "transporte") gan[carg || "ale"] = Math.round(hs.reduce((a, h) => a + carga(h), 0));
    if (k === "investigacion") { gan.pz = hs.reduce((a, h) => a + seguro(explora(h)), 0); naves = hs.reduce((a, h) => a + seguro(escaneo(h)), 0); }
    if (k === "exploracion") gan.pz = Math.round(fl.filter(f => f.s.length === FLOTILLA).reduce((a, f) => a + Math.min(1, explora(hs.find(h => h.i === insigniaDe(S, k, f)) || hs[0]) / 100), 0));
    const nh = enBahia(S, 2).length + S.mis.filter(m => m.k === "hallazgo").length;
    const av = !hs.length ? "Elige naves" : hs.length > MAX_NAVES ? "Máximo 100 naves" : hs.length !== ids.length || hs.some(h => !lista(S, h) || M.nave !== h.k) ? "Hay naves no disponibles"
      : vel < rq ? "Alguna nave no alcanza la velocidad" : k === "exploracion" && !llenas ? "Necesitas una flotilla de 10 naves" : (k === "combate" || k === "hallazgo") && hs.length < FLOTILLA ? "Necesitas al menos 10 naves"
      : k === "hallazgo" && nh >= HUECOS ? "Bahía de hallazgos llena" : k === "hallazgo" && S.pi < costePartes(sn) ? "Faltan partes de hallazgo" : "";
    return { av, min, gan, mat, naves, vel, vp, rq, llenas, n: hs.length, prob: probRival(k, sn) };
  }
  // o.au: contadores de la automatización
  function lanzar(S, k, sn, fl, o = {}) {
    fl = fl.filter(f => f.s.length).map(f => ({ s: f.s.slice(), f: insigniaDe(S, k, f) }));
    const q = previsto(S, k, sn, fl, o.carg); if (q.av) return null;
    const ids = idsDe(fl), m = { i: S.id++, k, sn, carg: o.carg, fl, ids, gan: q.gan, t0: S.t, t1: S.t + (q.min - accion(k)) / 2, enc: Math.random() < q.prob ? 1 : 0 };
    if (o.au) m.au = o.au;
    if (k === "hallazgo") { m.pp = costePartes(sn); S.pi -= m.pp; }
    if (m.enc) {
      m.en = flotaRival(k, sn);
      const b = potenciador(S), li = busca(S, fl.map(f => f.f)).sort((x, y) => unidad(y)[4] - unidad(x)[4])[0], e = li ? unidad(li, b)[4] / 100 : 0;
      m.fs = li && li.n; m.rv = m.en.map(() => Math.random() < e ? 1 : 0);
    }
    S.mis.push(m); busca(S, ids).forEach(h => { h.mis = m.i; }); return m;
  }
  const llegada = m => m.t1 - m.t0;
  const pendiente = (S, m) => !!m.enc && !m.dec && S.t >= m.t1;
  // Compara tu flota con lo que hayas escaneado; lo que falta se estima con lo visto
  const informe = (S, m) => comparar(busca(S, m.ids).map(aUnidad(potenciador(S))), m);
  function comparar(a, m) {
    const vis = m.en.filter((_, j) => m.rv[j]), k = vis.length, N = m.en.length; let u = 0;
    const en = k ? m.en.map((e, j) => rivalUnidad(m.rv[j] ? e : vis[u++ % k])) : [], S1 = (l, c) => l.reduce((x, y) => x + y[c], 0), r = k ? riesgoDe(batalla(a, en), a.length, N) : null;
    return { n: a.length, atk: S1(a, "atk"), hp: S1(a, "hp"), dg: S1(a, "dg") / (a.length || 1), N, k, eAtk: S1(en, "atk"), eHp: S1(en, "hp"), eDg: k ? S1(en, "dg") / N : 0, lv: k ? vis.reduce((x, e) => x + e[3], 0) / k : 0, r };
  }
  function combatir(S, i) {
    const m = S.mis.find(x => x.i === i); if (!m || !pendiente(S, m)) return false;
    const r = batalla(busca(S, m.ids).map(aUnidad(potenciador(S))), m.en.map(rivalUnidad));
    m.dec = "c"; m.win = r.win; m.lost = r.lost; m.kills = r.kills; m.ev = r.ev; m.log = r.log; m.pp = 0;
    m.tv = S.t + (r.win || m.k !== "exploracion" ? accion(m.k) : 0); m.t2 = m.tv + llegada(m); return true;
  }
  function retirarse(S, i) {
    const m = S.mis.find(x => x.i === i); if (!m || !pendiente(S, m)) return false;
    m.dec = "r"; m.tv = S.t; m.t2 = S.t + llegada(m); return true;
  }
  function detener(S, i) { const m = S.mis.find(x => x.i === i); if (!m || !m.au) return false; resumen(S, m, "detenida por ti; la misión en curso termina con normalidad."); delete m.au; return true; }
  const resumen = (S, m, why) => { S.an.unshift({ k: m.k, sn: m.sn, why, a: m.au }); S.an.length = Math.min(S.an.length, 10); };

  // Regreso: botín, averías, rescates y hallazgos
  function volver(S, m) {
    const hs = busca(S, m.ids), lost = new Set(m.lost || []), gana = !m.enc ? m.win !== false : m.dec === "c" && m.win, x = { t: S.t, k: m.k, sn: m.sn, n: m.ids.length, dec: m.dec || "", enc: m.enc, win: gana, av: lost.size, ne: m.en ? m.en.length : 0, lv: m.en ? m.en.reduce((a, e) => a + e[3], 0) / m.en.length : 0, kills: m.kills || 0, b: {}, pz: [], res: 0, esp: 0, log: m.log };
    hs.forEach(h => { delete h.mis; if (lost.has(h.i)) h.rota = 1; });
    const dar = (k, n) => { if (!n) return; const a = typeof k === "number" ? S.mat[k] : S[k]; sumar(S, k, n); x.b[k] = (x.b[k] || 0) + Math.round((typeof k === "number" ? S.mat[k] : S[k]) - a); };
    if (m.ev) dar("esc", Math.round(escombrosDe(m.k, m.sn, m.ev, m.win) * (1 + bonusMundo(S))));   // también en la derrota, por lo destruido
    if (gana) {
      const g = m.gan;
      if (m.p !== undefined) { dar("esc", g.esc); MATERIAS.forEach((_, n) => dar(n, g["m" + n])); }   // misión de una versión anterior
      else if (!SIN_MATERIA[m.k]) { const [q, lo, hi] = materiaDe(m.sn); dar(q, lo + azar(hi - lo + 1)); }
      dar("ale", g.ale); dar("plasma", g.plasma);
      const w = PESOS_NIVEL.slice(0, m.sn), pieza = () => [sortear(w) + 1, sortear(PESOS) + 1];
      if (m.k === "investigacion") {
        const suma = () => { const a = azar(5), p = pieza(); S.piezas[ix(a, ...p)]++; x.pz.push([a, ...p]); };
        x.nv = [];
        hs.forEach(h => {
          if (Math.random() < seguro(explora(h))) suma();
          if (Math.random() >= seguro(escaneo(h))) return;
          const k = Object.keys(NAVES)[azar(4)], p = pieza();
          if (k === "caza") {
            const q = PIEZAS.map(pieza), r = resumir({ p: q }); x.nv.push([k, r.l, r.s]); if (enBahia(S, 1).length < HUECOS) nueva(S, q, 1); else { q.forEach((y, a) => { S.piezas[ix(a, ...y)]++; }); x.dc = (x.dc || 0) + 1; }
          } else { x.nv.push([k, ...p]); if (ocupadas(S, k) < bahia(S, k)) nave(S, k, ...p); else { dar("esc", precioDesguace({ k, l: p[0], s: p[1] })); x.dg = (x.dg || 0) + 1; } }
        });
      }
      const sanas = m.fl.filter(f => f.s.length === FLOTILLA && !f.s.some(i => lost.has(i)));
      if (m.k === "exploracion" && !m.p) {
        sanas.forEach(f => { const l = S.naves.find(h => h.i === f.f); if (l && Math.random() < explora(l) / 100) { const t = azar(5), p = pieza(); S.piezas[ix(t, ...p)]++; x.pz.push([t, ...p]); } });
        S.pi += m.sn; x.pi = m.sn;
      }
      if ((m.k === "exploracion" || m.k === "combate" || m.k === "asedio") && !m.p) sanas.forEach(() => {
        const llena = enBahia(S, 1).length >= HUECOS;
        if (llena && S.rp.length && !m.au) return;
        if (Math.random() >= (m.k === "exploracion" ? 0.3 : 0.2)) return;
        // En automático, la bahía llena se desmonta para seguir rescatando
        if (llena && m.au) enBahia(S, 1).filter(suelta).forEach(h => { desmontar(S, h.i); x.ds = (x.ds || 0) + 1; });
        const p = PIEZAS.map(pieza); if (enBahia(S, 1).length < HUECOS) { nueva(S, p, 1); x.res++; } else { S.rp.push(p); x.esp++; }
      });
      if (m.k === "hallazgo") {
        if (enBahia(S, 2).length >= HUECOS) { const v = enBahia(S, 2).find(suelta); if (v) desmontar(S, v.i); }
        x.el = nueva(S, PIEZAS.map(() => [m.sn, sortear(PESOS) + 1]), 2).s;
      }
    }
    if (m.k === "hallazgo" && m.pp) { S.pi += m.pp; x.dev = m.pp; }
    S.inf.unshift(x); S.inf.length = Math.min(S.inf.length, 30); S.inf.forEach((y, j) => { if (j >= 10) delete y.log; });
    if (!m.au) return;
    const a = m.au, mas = (k, n) => { if (n) a[k] = (a[k] || 0) + n; };
    mas("c", 1); mas("pz", x.pz.length); mas("res", x.res + x.esp); mas("nv", (x.nv || []).length); mas("ds", x.ds); mas("av", x.av); mas("rt", x.dec === "r" ? 1 : 0); mas("w", x.dec === "c" && x.win ? 1 : 0); mas("pi", x.pi); mas("el", x.el ? 1 : 0); Object.keys(x.b).forEach(k => mas("b" + k, x.b[k]));
    let why = "";
    if (x.av) why = "hay " + x.av + (x.av > 1 ? " naves averiadas" : " nave averiada") + ", así que la flota vuelve al hangar.";
    else if (S.t - S.vis > 2880) why = "han pasado 48 horas sin que entraras.";
    else { const q = previsto(S, m.k, m.sn, m.fl, m.carg); if (q.av) why = q.av.toLowerCase() + "."; else lanzar(S, m.k, m.sn, m.fl, { carg: m.carg, au: a }); }
    if (why) resumen(S, m, why);
  }
  // Avanza las misiones hasta el instante actual. En automático solo se combate si no se prevén averías
  function moverMisiones(S) {
    let n = 0;
    S.mis.slice().forEach(m => {
      if (!m.t2 && S.t >= m.t1) {
        if (!m.enc) { m.tv = m.t1 + accion(m.k); m.t2 = m.tv + llegada(m); n++; }
        else if (m.au) { if (informe(S, m).r === 0) combatir(S, m.i); else retirarse(S, m.i); n++; }
        else if (!m.avi) { m.avi = 1; n++; anotar(S, MISIONES[m.k].n + " en el sector " + SECTORES[m.sn - 1] + ": flota rival detectada. Decide si combatir o retirarte."); }
      }
      if (m.t2 && S.t >= m.t2) { S.mis = S.mis.filter(x => x !== m); volver(S, m); n++; }
    });
    return n;
  }

  // Observatorio: tandas de 10 planetas; se escanea uno y el resto se pierde
  const MUNDOS = ["Mundo oceánico", "Mundo de pantanos", "Mundo violeta", "Mundo dorado", "Mundo magenta"];
  const CALIDAD = ["muy baja", "baja", "media", "alta", "muy alta"], EXACTO = 120, DURA_MUNDO = 720;
  const escaneoObs = S => rend(S, "observatorio");   // la electrónica, medida como en Fusion Fleet
  function tanda(S) {
    if (!S.mun) S.mun = { b: null, cur: null };
    const m = S.mun;
    if (m.b && !m.bt) m.bt = S.t + DURA_MUNDO;                                       // partidas anteriores
    if (m.b && S.t >= m.bt) { m.b = null; m.cad = 1; }
    if (m.cad) return m;                                                              // caducada: espera a restablecer()
    const nueva = !m.b;
    if (!m.b && !(m.cur && S.t < m.cur.t1)) {
      // Mejor escáner, mejores planetas. Como mucho uno de 5★ y dos de 4★
      const q = Math.min(1, escaneoObs(S) / EXACTO), w = [40, 30, 18, 9, 3].map((a, i) => a + ([5, 15, 30, 30, 20][i] - a) * q), st = [];
      for (let i = 0; i < 10; i++) { const x = w.slice(); if (st.includes(5)) x[4] = 0; if (st.filter(k => k === 4).length > 1) x[3] = 0; st.push(sortear(x) + 1); }
      const min = q < 0.25 ? 1 : q < 0.75 ? 2 : 3, mx = st.indexOf(Math.max(...st)); st[mx] = Math.max(st[mx], min);
      m.b = st.map(s => ({ d: Math.floor(Math.random() * 5), s, u: [Math.random(), Math.floor(Math.random() * 4)] }));
    }
    if (nueva && m.b) { m.bt = (m.cur ? m.cur.t1 : S.t) + DURA_MUNDO; if (S.t >= m.bt) { m.b = null; m.cad = 1; } }
    return m;
  }
  const fallo = S => Math.min(1, Math.max(0, EXACTO - escaneoObs(S)) / 100);
  const calidad = (S, p) => p.u[0] < fallo(S) ? [1, 2, 3, 4, 5].filter(x => x !== p.s)[p.u[1]] : p.s;
  // Como en Fusion Fleet: sin escanear en 12 horas, los planetas se pierden y hay que pedir otros
  function restablecer(S) { const m = tanda(S); if (!m.cad) return false; const c = m.cur; m.cad = 0; m.cur = null; tanda(S); m.cur = c; return true; }
  function escanear(S, i) {
    const m = tanda(S), p = m.b && m.b[i]; if (!p) return null;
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

  // Flotas enemigas: cada 5 minutos sin ataques se sortea si viene una, y la probabilidad sube un 1% cada vez: una por hora de media. Se calcula de antemano cuándo.
  // S.ola: desde (inicio de la cuenta), n (cuándo se detecta), a (flota en camino), fr (frenadas por el escudo)
  const ROBO = 0.1, RIESGO_OLA = 0.01, PASO_OLA = 5;
  function vigilar(S) { let n = 1; while (n * RIESGO_OLA < 1 && Math.random() >= n * RIESGO_OLA) n++; S.ola.desde = S.t; S.ola.n = S.t + n * PASO_OLA; S.ola.a = null; }
  const riesgoOla = S => S.ola.a ? 1 : Math.min(1, Math.floor((S.t - S.ola.desde) / PASO_OLA + 1e-9) * RIESGO_OLA);
  const enemigo = S => S.ola.a;
  const defiende = h => h.k === "caza" || h.k === "acorazado";
  // La flota se forma como en un combate del sector que salga, con los pesos de nivel de las piezas. Tarda de 1 a 5 minutos.
  // Las misiones automáticas de cazas y acorazados que puedan volver antes se ponen en pausa
  function oleada(S) {
    if (S.ola.a) return S.ola.a;
    if (escudoActivo(S)) { S.ola.fr = (S.ola.fr || 0) + 1; vigilar(S); return null; }
    const sn = sortear(PESOS_NIVEL) + 1, a = { sn, en: flotaRival("combate", sn), t0: S.t, t1: S.t + 1 + 4 * Math.random() }, falta = a.t1 - S.t;
    // La escanea la mejor electrónica del jugador, montada o suelta
    const [l, s, v] = mejorPieza(S, 4, true), pc = Math.min(100, v * (1 + potenciador(S)[4])); a.sc = [l, s, pc]; a.rv = a.en.map(() => Math.random() * 100 < pc ? 1 : 0);
    S.ola.a = a; S.ola.n = 0;
    S.mis.forEach(m => {
      if (!m.au || !defiende({ k: MISIONES[m.k].nave })) return;
      const r = S.t < m.t1 ? S.t - m.t0 : m.t2 && S.t >= m.tv ? m.t2 - S.t : llegada(m); if (r > falta) return;
      m.def = 1;
      if (m.t2 && S.t >= m.tv) { m.t2 = a.t1; return; }            // ya volvía: termina al acabar la batalla
      const d = falta + r; m.reg = a.t1 + r; ["t0", "t1", "tv", "t2"].forEach(k => { if (m[k] !== undefined) m[k] += d; });
    });
    anotar(S, "Flota enemiga de " + a.en.length + " naves detectada (sector " + SECTORES[sn - 1] + ")."); return a;
  }
  // Naves que defienden, con el potenciador y el refuerzo de las alas. Las que ya han perdido en su misión no cuentan
  function defensores(S) {
    const pausa = S.mis.filter(m => m.def), fuera = new Set(pausa.flatMap(m => m.lost || [])), ids = new Set(pausa.flatMap(m => m.ids)), B = 1 + bonusEscudo(S), u = aUnidad(potenciador(S));
    return S.naves.filter(h => defiende(h) && !h.rota && !fuera.has(h.i) && (!h.mis || ids.has(h.i))).map(h => { const x = u(h); x.atk *= B; x.hp *= B; return x; });
  }
  const informeOla = S => comparar(defensores(S), S.ola.a);
  function moverOla(S) {
    const a = S.ola.a; if (!a) { if (S.t < S.ola.n) return 0; return oleada(S) ? 1 : 0; }
    if (S.t < a.t1) return 0;
    const pausa = S.mis.filter(m => m.def), de = "flota enemiga del sector " + SECTORES[a.sn - 1];
    if (escudoActivo(S)) { S.ola.fr = (S.ola.fr || 0) + 1; anotar(S, "El escudo ha frenado una " + de + "."); }
    else {
      const def = defensores(S), r = batalla(def, a.en.map(rivalUnidad)), mal = new Set(r.lost), e0 = S.esc;
      sumar(S, "esc", escombrosDe("combate", a.sn, r.ev)); const gan = S.esc - e0;
      const esc = r.win ? 0 : Math.round(S.esc * ROBO), ale = r.win ? 0 : Math.round(S.ale * ROBO); S.esc -= esc; S.ale -= ale;
      S.naves.forEach(h => { if (mal.has(h.i)) { h.rota = 1; delete h.mis; } });
      // Las averiadas dejan su misión y van al taller; el resto la reanuda
      if (mal.size) pausa.forEach(m => {
        m.fl = m.fl.map(f => ({ ...f, s: f.s.filter(i => !mal.has(i)) })).filter(f => f.s.length).map(f => ({ s: f.s, f: insigniaDe(S, m.k, f) })); m.ids = idsDe(m.fl);
        if (m.ids.length) return;
        S.mis = S.mis.filter(x => x !== m); if (m.pp) S.pi += m.pp; if (m.au) resumen(S, m, "toda su flota quedó averiada al defender el planeta.");
      });
      anotar(S, (r.win ? "Victoria" : "Derrota") + " contra una " + de + ": " + def.length + (def.length === 1 ? " nave defendió" : " naves defendieron") + " y destruyeron " + r.kills + " de " + a.en.length + ". +" + gan.toLocaleString("es-ES") + " escombros. " + (r.win ? "" : "Robaron " + esc.toLocaleString("es-ES") + " escombros y " + ale.toLocaleString("es-ES") + " aleaciones. ") + "Averiadas: " + mal.size + ".");
      S.ola.u = { win: r.win, n: def.length, N: a.en.length, k: r.kills, gan, esc, ale, av: mal.size };
    }
    pausa.forEach(m => { delete m.def; }); vigilar(S); return 1;
  }

  // Rivales simulados: ocupan el sitio de otros jugadores hasta que haya servidor
  const NOMBRES = ["Vega", "Orión", "Lyra", "Kepler", "Nadir", "Altair", "Cénit", "Rigel", "Selene", "Tycho", "Ícaro", "Nébula"];
  const nombre = () => NOMBRES[Math.floor(Math.random() * NOMBRES.length)] + "-" + (10 + Math.floor(Math.random() * 90));
  function rivales(S) {
    if (!S.riv || S.t >= S.riv.t1) {
      const P = Math.max(poder(S), 5 * ref(1));
      S.riv = { t1: S.t + 720, l: [0.6, 0.8, 0.95, 1.1, 1.3].map(x => ({ n: nombre(), P: Math.round(P * x * (0.95 + 0.1 * Math.random())), esc: Math.round(P * x * (0.01 + 0.03 * Math.random())), ale: Math.round(Math.min(TOPES.ale, P * x * (0.001 + 0.002 * Math.random()))), on: Math.random() < 0.35 })) };
    }
    return S.riv;
  }
  const atacantes = S => S.naves.filter(h => h.k === "caza" && lista(S, h));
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
    taller(S);
    const fin = S.online ? Math.min(S.fin, S.t + min) : S.t + min; let cambios = 0;
    for (;;) {
      let sig = fin;
      const ver = t => { if (t > S.t && t < sig) sig = t; };
      S.mis.forEach(m => { ver(m.t1); if (m.t2) ver(m.t2); }); S.naves.forEach(h => h.rep && ver(h.rep.t1)); ver(S.ola.n); if (S.ola.a) ver(S.ola.a.t1);
      ver(S.bloq); if (S.escudoOn) ver(S.t + S.plasma / gastoEscudo(S) * 60); if (S.mun && S.mun.cur) ver(S.mun.cur.t1);
      if (S.escudoOn) {
        const antes = S.plasma; S.plasma = Math.max(0, S.plasma - gastoEscudo(S) * (sig - S.t) / 60);
        if (S.plasma < 1e-6) S.plasma = 0;
        if (antes > 0 && !S.plasma) { anotar(S, "El escudo se ha quedado sin plasma."); S.escudoOn = false; cambios++; }
      }
      const ant = S.t; S.t = sig;
      const rep = Math.floor(S.t / REPARTO) - Math.floor(ant / REPARTO);
      if (rep) { S.cajas += insignia(S).n * rep; cambios++; }
      if (ant < S.bloq && S.t >= S.bloq) { anotar(S, "Ya puedes volver a encender el escudo."); cambios++; }
      if (S.mun && S.mun.cur && ant < S.mun.cur.t1 && S.t >= S.mun.cur.t1) { anotar(S, "El observatorio ha encontrado una nueva tanda de planetas."); cambios++; }
      S.naves.forEach(h => { if (h.rep && h.rep.t1 <= S.t) { delete h.rep; delete h.rota; cambios++; } });
      cambios += moverOla(S) + moverMisiones(S); taller(S);
      if (S.t >= fin) { if (cambios) registrar(S); return cambios; }
    }
  }

  raiz.Reglas = { FLOTILLA, MAX_NAVES, HUECOS, RIESGO, unidad, explora, velocidad, libresPara, mejores, flotilla, insigniaDe, batalla, flotaRival, riesgoPrevio, costePartes, pendiente, informe, combatir, retirarse, detener, montarCon, principales, nombrePuesto, enBahia, incorporar, desmontarBahias, fusionMarcada, fusionesPosibles, verFusion, tablaPoder, tieneNave: suelta, SECTORES, MUNDOS, CALIDAD, tanda, fallo, calidad, escanear, transferir, bonusMundo, renombrar, NIVEL_MAX, NAVES, MATERIAS, EDIFICIOS, MISIONES, PESOS, nuevo, avanzar, topes, bahia, ocupadas, lista, JUEGO, restablecer, TOPE_MAT, motores, recuento, materiaDe, escombrosDe, rend, piezaDe, escaneoObs, REPARAR, gastoEscudo, escudoActivo, bonusEscudo, colaTaller, efectos, cuantas, estrellas, grupoFusion, fusionar, fusionarTodo, averiadas, repararYa, repararYaTodas, puedeCrear, maxCrear, crear, abrir, TABLA, PIEZAS, DATO, LIGAS, ATAQUES_DIA, PRECIO_CAJA, completar, valor, datos, cuantasHay, totalPiezas, abrirCajas, comprarCajas, fusionarPiezas, fusionAuto, orden, montables, montar, desmontar, mejorFlota, cambiarPieza, precioDesguace, mejorPieza, potenciador, insignia, reparto, poder, liga, rivales, previstoAtaque, ataquesHoy, atacar, puedeEscudo, escudo, desguazar, previsto, lanzar, oleada, enemigo, informeOla, vigilar, riesgoOla, ROBO, fuerza, carga, escaneo, grupo };
  if (typeof module !== "undefined") module.exports = raiz.Reglas;
})(typeof window !== "undefined" ? window : globalThis);
