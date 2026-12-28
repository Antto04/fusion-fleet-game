/* Interfaz del prototipo. Toda la lógica está en reglas.js. */
{
  const R = Reglas, CLAVE = "ff-planeta-proto-1", $ = s => document.querySelector(s);
  const F = n => Math.round(n).toLocaleString("es-ES", { useGrouping: "always" });
  const T = m => { m = Math.max(0, Math.ceil(m)); const h = Math.floor(m / 60); return h >= 24 ? Math.floor(h / 24) + " d " + h % 24 + " h" : h ? h + " h " + m % 60 + " min" : m + " min"; };
  const est = s => `<span class="est" aria-label="${s} estrellas">${"★".repeat(s)}${"☆".repeat(5 - s)}</span>`;
  const SEC = [["planeta", "🪐", "Planeta"], ["plan", "🏗️", "Planificación"], ["planta", "🏭", "Planta"], ["flota", "🚀", "Flota"], ["taller", "⚙️", "Taller"], ["exp", "🧭", "Misiones"]];
  let S, V, ultimo = Date.now();
  const vista0 = () => ({ tab: "planeta", vel: 60, k: "carguero", nl: 1, m: "combate", sn: 1, ids: [], carg: "ale", bah: "caza" });

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ S, V, real: Date.now() })); } catch (e) { /* sin almacenamiento, se juega igual */ } };
  const avisar = t => { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove("on"), 3200); };
  const pend = (t0, t1, c = "") => `<div class="barra ${c}"><i data-t0="${t0}" data-t1="${t1}"></i></div>`;
  const queda = t1 => `<span data-q="${t1}"></span>`;
  const btn = (a, v, t, o = {}) => `<button data-a="${a}" data-v="${v}" ${o.p ? 'class="p"' : ""} ${o.no ? "disabled" : ""} ${o.on === undefined ? "" : `aria-pressed="${!!o.on}"`}>${t}</button>`;
  const ficha = (h, o = {}) => {
    const e = h.rota ? (h.rep ? "En taller" : "Averiada") : h.mis ? "En misión" : h.l > S.ed.astillero ? "Astillero " + h.l : "Lista", mal = e !== "Lista" && e !== "En misión";
    const c = `${Escena.nave(h.k)}Nivel ${h.l}<br>${est(h.s)}<br><span class="${mal ? "mal" : "mu"}">${e}</span>`;
    return o.a ? `<button class="nv" data-a="${o.a}" data-v="${h.i}" aria-pressed="${!!o.on}">${c}</button>` : `<div class="nv">${c}</div>`;
  };
  const botin = g => Object.entries(g).filter(([k]) => k !== "hallazgo").map(([k, n]) => F(n) + " " + ({ esc: "escombros", ale: "aleaciones", plasma: "plasma" }[k] || R.MATERIAS[k[1]].n.toLowerCase())).join(" · ") + (g.hallazgo ? ` · contenedor ${Math.round(g.hallazgo * 100)}%` : "");

  const fusiones = k => {
    const f = []; let iguales = 0;
    for (let l = 1; l < R.NIVEL_MAX; l++) { const g = R.grupoFusion(S, k, l); if (g) f.push(btn("fusionar", l, `${g.length} de nivel ${l} → nivel ${l + 1}, ${R.estrellas(g)}★`)); if (R.grupoFusion(S, k, l, true)) iguales = 1; }
    return `<div class="zona"><h3>Fusionar</h3><p class="mu">Une naves del mismo nivel: 2 en los niveles 1-5, 3 en los 6-10 y 4 desde el 11. El nivel máximo es 15.</p><div class="ops">${f.join("") || "<small>No hay naves suficientes del mismo nivel.</small>"}${iguales ? btn("fustodo", "", "Fusionar todas las de iguales estrellas", { p: 1 }) : ""}</div></div>`;
  };

  const P = {
    planeta() {
      const on = R.escudoActivo(S), h = S.plasma / R.gastoEscudo(S), rotas = S.naves.filter(x => x.rota && !x.rep).length, list = S.cont.filter(c => c.t1 <= S.t).length;
      const tareas = [[rotas && "taller", rotas + (rotas === 1 ? " nave averiada" : " naves averiadas")], [list && "planta", list + (list === 1 ? " contenedor listo" : " contenedores listos")], [!S.obras.length && "plan", "Equipo de obras libre"], [S.mis.length < R.cupoMis(S) && "exp", "Rutas libres: " + (R.cupoMis(S) - S.mis.length)]].filter(x => x[0]);
      return `<div class="escena">${Escena.planeta(S, on)}</div>
<div class="zona"><div class="fila" style="border:0;padding:0"><div><h3>${on ? "Escudo activo" : "Escudo apagado"}</h3><span class="${on ? "bien" : "mal"}">${on ? `No pueden robarte recursos y tu defensa suma un ${Math.round(R.bonusEscudo(S) * 100)}%. Queda plasma para <span data-esc>${T(h * 60)}</span>` : "Si pierdes una defensa, te robarán recursos"}</span></div>${btn("escudo", "", on ? "Apagar" : "Encender", { no: !on && S.plasma <= 0 })}${btn("ataque", "", "Probar un ataque pirata")}</div></div>
${tareas.length ? `<h3>Pendiente</h3><div class="ops">${tareas.map(x => btn("ir", x[0], x[1])).join("")}</div>` : ""}
<h3 style="margin-top:20px">Diario</h3><ul>${S.diario.slice(0, 8).map(d => `<li>${d.x} <small>Hace ${T(S.t - d.t)}</small></li>`).join("") || "<li>Aún no ha pasado nada. Tu primera expedición está en camino.</li>"}</ul>
<div class="ops">${btn("reiniciar", "", "Empezar de cero")}</div>`;
    },
    plan() {
      return `<h2>Planificación</h2><p class="mu">Ningún edificio puede superar el nivel del centro de mando. Obras a la vez: ${R.cupoObras(S)}${S.ed.mando < 5 ? " (2 desde mando 5)" : ""}.</p>` + Object.entries(R.EDIFICIOS).map(([k, e]) => {
        const o = S.obras.find(x => x.k === k), c = R.costeObra(k, S.ed[k]), no = R.puedeObra(S, k);
        return `<div class="fila"><span class="niv">${S.ed[k]}</span><div><h3>${e.n}</h3><small>${e.d}</small><div>${o ? `Obras a nivel ${S.ed[k] + 1}: ${queda(o.t1)}${pend(o.t0, o.t1)}` : S.ed[k] >= R.NIVEL_MAX ? "" : `${F(c.esc)} escombros · ${F(c.ale)} aleaciones · ${T(c.min)}`}</div></div>${o ? "" : btn("mejorar", k, no || "Mejorar", { p: !no, no })}</div>`;
      }).join("");
    },
    planta() {
      return `<h2>Planta de procesamiento</h2><p class="mu">Elige qué nave quieres. El nivel dentro del grupo y las estrellas salen al azar.</p>
<div class="ops">${["carguero", "explorador", "acorazado"].map(k => btn("tipo", k, R.NAVES[k].n, { on: V.k === k })).join("")}</div>
<p>${R.NAVES[V.k].d}. Bahía: ${R.ocupadas(S, V.k)} de ${R.bahia(S, V.k)}.</p>
${R.MATERIAS.map((m, g) => { const no = R.puedeCrear(S, V.k, g); return `<div class="fila"><div><h3>Contenedor de nivel ${m.rango}</h3><small>Cuesta ${F(m.coste)} de ${m.n.toLowerCase()}. Tienes ${F(S.mat[g])}.</small></div>${btn("crear", g, no || "Crear " + R.NAVES[V.k].n.toLowerCase(), { p: !no, no })}</div>`; }).join("")}
<h3 style="margin-top:22px">Contenedores</h3>${S.cont.map(c => `<div class="fila"><div><b>${R.NAVES[c.k].n}, nivel ${R.MATERIAS[c.g].rango}</b>${c.t1 > S.t ? `<div>${queda(c.t1)}${pend(c.t0, c.t1)}</div>` : ""}</div>${c.t1 <= S.t ? btn("abrir", c.i, "Abrir", { p: 1 }) : ""}</div>`).join("") || `<p class="mu">No hay ninguno en marcha.</p>`}
<details><summary>Probabilidades</summary><p>Estrellas: ${R.PESOS.map((p, i) => `${i + 1}★ ${(p / 2.1).toFixed(1).replace(".", ",")}%`).join(" · ")}. El nivel usa los mismos pesos, del más bajo al más alto del grupo.</p></details>`;
    },
    flota() {
      const hs = S.naves.filter(h => h.k === V.bah).sort((a, b) => b.l - a.l || b.s - a.s), l = Math.min(V.nl, S.ed.astillero), no = R.puedeCaza(S, l);
      return `<h2>Astillero</h2><div class="ops">${Object.entries(R.NAVES).map(([k, n]) => btn("bahia", k, `${n.pl} ${R.ocupadas(S, k)}/${R.bahia(S, k)}`, { on: V.bah === k })).join("")}</div>
${V.bah === "caza" ? `<div class="zona"><h3>Montar un caza</h3><p class="mu">En el juego final se montará con tus cinco piezas. Aquí se paga con escombros y las estrellas salen al azar.</p><div class="ops">${btn("nivel", -1, "Bajar nivel", { no: l <= 1 })}${btn("nivel", 1, "Subir nivel", { no: l >= S.ed.astillero })}${btn("montar", l, no || `Montar nivel ${l} por ${F(R.costeCaza(l))}`, { p: !no, no })}</div></div>` : `<p>${R.NAVES[V.bah].d}. Se crean en la planta de procesamiento.</p>${fusiones(V.bah)}`}
<p class="mu">Tu astillero admite naves hasta nivel ${S.ed.astillero}. Toca una nave para ver sus datos.</p><div class="naves">${hs.map(h => ficha(h, { a: "ver" })).join("") || "Esta bahía está vacía."}</div>`;
    },
    taller() {
      const rotas = R.averiadas(S).sort((x, y) => R.fuerza(y) - R.fuerza(x)), esperan = rotas.filter(h => !h.rep), total = R.costeRepTodas(S);
      return `<h2>Taller</h2><p class="mu">Naves en el taller: ${rotas.length} de ${R.TALLER}. Todas se reparan a la vez, gratis y en una hora. Con aleaciones, al instante.</p>
${rotas.length ? `<div class="zona"><h3>Toda la flota averiada</h3><div class="ops">${btn("todas", "", esperan.length ? `Reparar todas (${esperan.length}) en 1 h` : "Reparación en marcha", { p: 1, no: !esperan.length })}${btn("yatodas", "", `Al instante por ${F(total)} aleaciones`, { no: S.ale < R.costeRep(S, rotas[rotas.length - 1]) })}</div><small>${S.ale >= total ? `Te quedarían ${F(S.ale - total)} aleaciones.` : `Tienes ${F(S.ale)}: se repararán las que alcancen, empezando por las más fuertes.`}</small></div>` : ""}
${rotas.map(h => { const c = R.costeRep(S, h); return `<div class="fila">${ficha(h)}<div><h3>${R.NAVES[h.k].n}</h3>${h.rep ? `${queda(h.rep.t1)}${pend(h.rep.t0, h.rep.t1, "e")}` : "<small>Espera reparación</small>"}</div>${btn("ya", h.i, `Al instante por ${F(c)}`, { no: S.ale < c })}</div>`; }).join("") || "<p>Toda la flota está en buen estado.</p>"}`;
    },
    exp() {
      const M = R.MISIONES[V.m], hs = S.naves.filter(h => M.usa.includes(h.k) && R.lista(S, h)).sort((a, b) => M.usa.indexOf(a.k) - M.usa.indexOf(b.k) || R.fuerza(b) - R.fuerza(a));
      V.ids = V.ids.filter(i => hs.some(h => h.i === i));
      const q = R.previsto(S, V.m, V.sn, V.ids, V.carg);
      return `<h2>Misiones</h2>${S.mis.map(m => `<div class="fila"><div><b>${R.MISIONES[m.k].n}, sector ${m.sn}</b> <small>${m.ids.length} naves</small><div>${queda(m.t1)}${pend(m.t0, m.t1)}</div></div></div>`).join("")}
<div class="zona"><h3>Preparar expedición</h3><div class="ops">${Object.entries(R.MISIONES).map(([k, m]) => btn("mision", k, m.n, { on: V.m === k })).join("")}</div><p class="mu">${M.d}.</p>
${V.m === "transporte" ? `<div class="ops">${btn("carga", "ale", "Aleaciones", { on: V.carg === "ale" })}${btn("carga", "plasma", "Plasma", { on: V.carg === "plasma" })}</div>` : ""}
<div class="ops" style="align-items:center">${btn("sector", -1, "Más cerca", { no: V.sn <= 1 })}<b>Sector ${V.sn}</b>${btn("sector", 1, "Más lejos", { no: V.sn >= 15 })}</div>
<div class="ops">${btn("mejores", "", "Elegir las mejores", { no: !hs.length })}${btn("ninguna", "", "Quitar todas", { no: !V.ids.length })}</div>
<div class="naves">${hs.map(h => ficha(h, { a: "elegir", on: V.ids.includes(h.i) })).join("") || `No tienes naves listas para esta misión.`}</div>
<div class="dato"><div><b>${V.ids.length ? Math.round(q.p * 100) + "%" : "0%"}</b><small>de éxito</small></div><div><b>${T(q.min)}</b><small>de viaje</small></div><div><b>${V.ids.length}</b><small>naves de ${M.max}</small></div></div><p>Botín: ${V.ids.length ? botin(q.gan) : "elige naves para calcularlo"}</p>${btn("lanzar", "", q.av || "Lanzar expedición", { p: !q.av, no: q.av })}</div>`;
    }
  };

  function recursos() {
    const t = R.topes(S), g = [["Escombros", S.esc, t.esc], ["Aleaciones", S.ale, t.ale], ["Plasma", S.plasma, t.plasma], ...R.MATERIAS.map((m, i) => [m.n, S.mat[i], t.mat])];
    $("#rec").innerHTML = g.map(([n, v, x]) => `<div><b ${v >= x ? 'class="mal"' : ""}>${F(v)}</b>${n}${v >= x ? " (lleno)" : ""}</div>`).join("");
  }
  function relojes() {
    document.querySelectorAll("[data-t1]").forEach(e => { e.style.width = Math.min(100, 100 * (S.t - e.dataset.t0) / (e.dataset.t1 - e.dataset.t0)) + "%"; });
    document.querySelectorAll("[data-q]").forEach(e => { e.textContent = "Quedan " + T(e.dataset.q - S.t); });
    const e = $("[data-esc]"); if (e) e.textContent = T(S.plasma / R.gastoEscudo(S) * 60);
  }
  function pintar() {
    const f = document.activeElement, foco = f && f.dataset && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]` : "", ab = !!$("main details[open]");
    recursos(); $("#main").innerHTML = P[V.tab]();
    if (ab && $("main details")) $("main details").open = true;
    $("#nav").innerHTML = SEC.map(([k, i, n]) => `<button data-a="ir" data-v="${k}" ${V.tab === k ? 'aria-current="page"' : ""}><span aria-hidden="true">${i}</span>${n}</button>`).join("");
    relojes(); if (foco && $(foco)) $(foco).focus({ preventScroll: true });
  }
  const dialogo = h => { const d = $("#dlg"); d.innerHTML = h; if (!d.open) d.showModal(); };

  const A = {
    ir(v) { V.tab = v; pintar(); scrollTo(0, 0); return 1; },
    edificio(k) { A.ir({ mando: "plan", escudo: "plan", planta: "planta", astillero: "flota", taller: "taller" }[k]); return 1; },
    escudo() { S.escudoOn = !S.escudoOn; },
    ataque() { const r = R.ataque(S); avisar(`${r.gana ? "Ataque rechazado" : "Defensa perdida"}. ${r.on ? "El escudo protegió tus recursos" : r.esc || r.ale ? `Te robaron ${F(r.esc)} escombros y ${F(r.ale)} aleaciones` : "No te robaron nada"}. Naves averiadas: ${r.av}.`); },
    mejorar(k) { R.mejorar(S, k); }, tipo(k) { V.k = k; }, crear(g) { R.crear(S, V.k, +g); },
    abrir(i) { const h = R.abrir(S, +i); if (h) dialogo(`${Escena.nave(h.k)}<h2 style="margin-top:0">${R.NAVES[h.k].n} de nivel ${h.l}</h2><p style="font-size:26px">${est(h.s)}</p>${h.l > S.ed.astillero ? `<p>Queda guardada hasta que tu astillero llegue a nivel ${h.l}.</p>` : ""}${btn("cerrar", "", "Añadir a la flota", { p: 1 })}`); },
    bahia(k) { V.bah = k; }, nivel(d) { V.nl = Math.max(1, Math.min(S.ed.astillero, Math.min(V.nl, S.ed.astillero) + +d)); },
    montar(l) { const h = R.montar(S, +l); if (h) avisar(`Caza de nivel ${h.l} con ${h.s}★ añadido a la flota.`); },
    ver(i) { const h = S.naves.find(x => x.i === +i); if (!h) return; const d = { caza: ["Ataque", R.fuerza(h)], acorazado: ["Ataque", R.fuerza(h)], carguero: ["Carga por viaje", R.carga(h)], explorador: ["Escaneo", R.escaneo(h)] }[h.k]; dialogo(`${Escena.nave(h.k)}<h2 style="margin-top:0">${R.NAVES[h.k].n} de nivel ${h.l}</h2><p>${est(h.s)}</p><p>${d[0]}: ${F(d[1])}</p><div class="ops" style="justify-content:center">${btn("cerrar", "", "Cerrar", { p: 1 })}${btn("desguazar", h.i, `Desguazar por ${F(R.costeCaza(h.l) * .4)} escombros`, { no: h.mis || h.rep })}</div>`); },
    desguazar(i) { R.desguazar(S, +i); $("#dlg").close(); }, cerrar() { $("#dlg").close(); },
    todas() { avisar(`${R.repararTodas(S)} naves en reparación. Listas en 1 hora.`); }, yatodas() { avisar(`Naves reparadas al instante: ${R.repararYaTodas(S)}.`); }, ya(i) { R.repararYa(S, +i); },
    fusionar(l) { const h = R.fusionar(S, V.bah, +l); if (h) avisar(`${R.NAVES[h.k].n} de nivel ${h.l} con ${h.s}★ añadido a la flota.`); }, fustodo() { avisar(`Fusiones hechas: ${R.fusionarTodo(S, V.bah)}.`); },
    mision(k) { V.m = k; V.ids = []; }, carga(k) { V.carg = k; }, sector(d) { V.sn = Math.max(1, Math.min(15, V.sn + +d)); },
    elegir(i) { i = +i; V.ids = V.ids.includes(i) ? V.ids.filter(x => x !== i) : V.ids.concat(i); }, ninguna() { V.ids = []; },
    mejores() {
      const M = R.MISIONES[V.m], de = k => S.naves.filter(h => h.k === k && R.lista(S, h)).sort((a, b) => V.m === "transporte" && k === "carguero" ? R.carga(b) - R.carga(a) : R.fuerza(b) - R.fuerza(a)), pide = de(M.pide), otro = de(M.usa.find(k => k !== M.pide));
      V.ids = pide.slice(0, V.m === "combate" ? M.max : Math.ceil(M.max * .6)).concat(V.m === "combate" ? [] : otro).slice(0, M.max).map(h => h.i);
    },
    lanzar() { if (R.lanzar(S, V.m, V.sn, V.ids, V.carg)) { V.ids = []; avisar("Expedición en camino."); } },
    reiniciar() { dialogo(`<h2 style="margin-top:0">¿Empezar de cero?</h2><p>Se borrará el progreso de este prototipo. Tu partida de Fusion Fleet no se toca.</p><div class="ops" style="justify-content:center">${btn("borrar", "", "Borrar y empezar")}${btn("cerrar", "", "Seguir jugando", { p: 1 })}</div>`); },
    borrar() { S = R.nuevo(); V = { ...vista0(), vel: V.vel }; $("#dlg").close(); }
  };
  const actuar = e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; if (!A[b.dataset.a](b.dataset.v)) pintar(); guardar(); };

  function latido() {
    const n = Date.now(), dt = (n - ultimo) / 1000; ultimo = n;
    // Con la app abierta el reloj va acelerado; las ausencias cuentan como tiempo real
    const c = R.avanzar(S, dt < 5 ? dt * V.vel / 60 : dt / 60);
    if (c) { pintar(); guardar(); } else { recursos(); relojes(); }
  }
  function empezar(d) {
    let g = d && d.S ? d : null;
    if (!g) try { g = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { /* partida ilegible */ }
    S = g && g.S && g.S.v === 1 ? g.S : R.nuevo(); V = { ...vista0(), ...(g && g.V) };
    if (g && g.real) R.avanzar(S, Math.max(0, Date.now() - g.real) / 60000);
    ultimo = Date.now(); $("#vel").value = V.vel; pintar();
    document.addEventListener("click", actuar);
    document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-a]")) { e.preventDefault(); actuar(e); } });
    $("#vel").addEventListener("change", e => { V.vel = +e.target.value; guardar(); });
    setInterval(latido, 1000); setInterval(guardar, 10000);
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S, V, real: Date.now() }));
  if (hot && hot.ready) hot.ready(empezar); else empezar(hot && hot.data);
}
