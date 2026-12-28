/* Interfaz del prototipo. Toda la lógica está en reglas.js. */
{
  const R = Reglas, CLAVES = { libre: "ff-planeta-proto-1", online: "ff-planeta-online-1" }, $ = s => document.querySelector(s);
  const F = n => Math.round(n).toLocaleString("es-ES", { useGrouping: "always" });
  const T = m => { m = Math.max(0, Math.ceil(m)); const h = Math.floor(m / 60); return h >= 24 ? Math.floor(h / 24) + " d " + h % 24 + " h" : h ? h + " h " + m % 60 + " min" : m + " min"; };
  const est = s => `<span class="est" aria-label="${s} estrellas">${"★".repeat(s)}${"☆".repeat(5 - s)}</span>`;
  // Cada sección puede tener varias pantallas
  const SEC = [["planeta", "🪐", "Planeta"], ["plan", "🏗️", "Planificación"], ["flota", "🚀", "Flota", [["flota", "Astillero"], ["piezas", "Piezas"], ["taller", "⚙️ Taller"]]], ["planta", "🏭", "Planta", [["planta", "🏭 Naves"], ["lab", "Laboratorio"]]], ["exp", "🧭", "Misiones"], ["obs", "🔭", "Observatorio"], ["ligas", "🏅", "Ligas", [["ligas", "Liga"], ["rivales", "Rivales"], ["medallas", "Insignias"]]]];
  const seccion = k => SEC.find(x => x[0] === k || (x[3] || []).some(y => y[0] === k)) || SEC[0];
  let S, V, modo = "libre", ultimo = Date.now();
  const vista0 = () => ({ tab: "planeta", vel: 60, k: "carguero", nl: 1, m: "combate", sn: 1, ids: [], carg: "ale", bah: "caza", pt: 0, cr: [], crl: 0, fmax: 5, fest: [1, 2, 3], fmez: true, simple: false, xo: 0, inv: false });

  const guardar = () => { try { localStorage.setItem(CLAVES[modo], JSON.stringify({ S, V, real: Date.now() })); localStorage.setItem("ff-planeta-modo", modo); } catch (e) { /* sin almacenamiento, se juega igual */ } };
  const avisar = t => { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove("on"), 3200); };
  const pend = (t0, t1, c = "") => `<div class="barra ${c}"><i data-t0="${t0}" data-t1="${t1}"></i></div>`;
  const queda = t1 => `<span data-q="${t1}"></span>`;
  const btn = (a, v, t, o = {}) => `<button data-a="${a}" data-v="${v}" ${o.p ? 'class="p"' : ""} ${o.no ? "disabled" : ""} ${o.on === undefined ? "" : `aria-pressed="${!!o.on}"`}>${t}</button>`;
  const tramo = l => l < 6 ? 0 : l < 11 ? 1 : 2;
  const imgP = (t, l) => `<img src="img/pieza-${t}-${tramo(l)}.webp" alt="" width="64" height="64">`;
  const imgL = (i, z) => `<img class="liga" src="img/liga-${i}.webp" alt="" width="${z}" height="${z}">`;
  const imgN = h => `<img src="img/${h.k}-${tramo(h.l)}.webp" alt="" width="56" height="56">`;
  const grande = h => `<img class="grande" src="img/${h.k}-${tramo(h.l)}.webp" alt="" width="240" height="240">`;
  const dato = (t, l, s) => `${R.DATO[t]} ${F(R.valor(t, l, s))}${t > 2 ? "%" : ""}`;
  // Tarjetas: en fila con todos los datos, como en Fusion Fleet, o simplificadas en cuadrícula
  const datosNave = h => {
    if (h.p) { const v = R.datos(h); return [`💥${F(v[1])}`, `🛡️${F(v[2])}`, `🪽${F(v[3])}%`, `🚀${F(v[0])}`, `📡${F(v[4])}%`].map(x => `<span class="nw">${x}</span>`).join(" | "); }
    return `Nivel ${h.l} ${est(h.s)} | ` + { acorazado: `<span class="nw">💥${F(R.fuerza(h))} de poder</span>`, carguero: `<span class="nw">📦${F(R.carga(h))} por viaje</span>`, explorador: `<span class="nw">📡${F(R.escaneo(h))}% de escaneo</span>` }[h.k];
  };
  const vista = () => `<div class="ops">${btn("simple", "", V.simple ? "Ver datos completos" : "Simplificar datos")}</div>`;
  const naves = (hs, o) => `<div class="${V.simple ? "naves" : "tarjetas"}">${hs.map(h => ficha(h, { ...o, on: o.sel && o.sel.includes(h.i) })).join("")}</div>`;
  const ficha = (h, o = {}) => {
    if (!V.simple) {
      const es = h.rota ? (h.rep ? " (en taller)" : " (averiada)") : h.mis ? " (en misión)" : "", c = `${imgN(h)}<span><b>${h.n}:</b>${es ? `<span class="${h.rota ? "mal" : "mu"}">${es}</span>` : ""} <span class="dt">${datosNave(h)}</span></span>`, ab = o.a === "ver" && V.xo === h.i, fijo = h.mis || h.rota;
      return `<div class="tj${o.on ? " on" : ""}">${o.a ? `<button data-a="${o.a}" data-v="${h.i}" ${o.a === "ver" ? `aria-expanded="${ab}"` : `aria-pressed="${!!o.on}"`}>${c}</button>` : `<div class="tjc">${c}</div>`}${ab ? `<div class="ops">${btn("renombrar", h.i, "Renombrar")}${h.p ? btn("piezasde", h.i, fijo ? "Ver componentes" : "Ver y mejorar componentes") + btn("desmontar", h.i, "Desmontar", { no: fijo }) : btn("desguazar", h.i, `Desguazar por ${F(R.precioDesguace(h))} escombros`, { no: h.mis || h.rep })}</div>` : ""}</div>`;
    }
    const e = h.rota ? (h.rep ? "En taller" : "Averiada") : h.mis ? "En misión" : "Lista", mal = e !== "Lista" && e !== "En misión";
    const c = `${imgN(h)}Nivel ${h.l}<br>${est(h.s)}<br><span class="${mal ? "mal" : "mu"}">${e}</span>`;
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
      const on = R.escudoActivo(S), nob = R.puedeEscudo(S), h = S.plasma / R.gastoEscudo(S), rotas = S.naves.filter(x => x.rota && !x.rep).length, list = S.cont.filter(c => c.t1 <= S.t).length;
      const tareas = [[(R.tanda(S).b && R.mejorExplorador(S)) && "obs", "Planetas por escanear"], [rotas && "taller", rotas + (rotas === 1 ? " nave averiada" : " naves averiadas")], [S.cajas && "piezas", F(S.cajas) + (S.cajas === 1 ? " caja de piezas" : " cajas de piezas")], [list && "planta", list + (list === 1 ? " contenedor listo" : " contenedores listos")], [!S.obras.length && "plan", "Equipo de obras libre"], [S.mis.length < R.cupoMis(S) && "exp", "Rutas libres: " + (R.cupoMis(S) - S.mis.length)]].filter(x => x[0]);
      return `<div class="escena">${Escena.planeta(S, on)}</div>
<div class="zona"><div class="fila" style="border:0;padding:0"><div><h3>${on ? "Escudo activo" : "Escudo apagado"}</h3><span class="${on ? "bien" : "mal"}">${on ? `No pueden robarte recursos y tu defensa suma un ${Math.round(R.bonusEscudo(S) * 100)}%. Queda plasma para <span data-esc>${T(h * 60)}</span>` : S.t < S.bloq ? `Atacaste a otro jugador. Podrás encenderlo cuando pase el bloqueo. <b data-q="${S.bloq}"></b>` : "Si pierdes una defensa, te robarán recursos"}</span></div>${btn("escudo", "", on ? "Apagar" : nob || "Encender", { no: !on && nob })}${modo === "libre" ? btn("ataque", "", "Probar un ataque pirata") : ""}</div></div>
${tareas.length ? `<h3>Pendiente</h3><div class="ops">${tareas.map(x => btn("ir", x[0], x[1])).join("")}</div>` : ""}
<h3 style="margin-top:20px">Diario</h3><ul>${S.diario.slice(0, 8).map(d => `<li>${d.x} <small>Hace ${T(S.t - d.t)}</small></li>`).join("") || "<li>Aún no ha pasado nada. Tu primera expedición está en camino.</li>"}</ul>
${modo === "libre" ? `<div class="ops">${btn("reiniciar", "", "Empezar de cero")}</div>` : ""}`;
    },
    plan() {
      return `<h2>Planificación</h2><p class="mu">El centro de mando marca el nivel máximo de los demás edificios. Obras a la vez: ${R.cupoObras(S)}${S.ed.mando < 5 ? " (2 desde mando 5)" : ""}.</p>` + Object.entries(R.EDIFICIOS).map(([k, e]) => {
        const o = S.obras.find(x => x.k === k), c = R.costeObra(k, S.ed[k]), no = R.puedeObra(S, k);
        return `<div class="fila"><span class="niv">${S.ed[k]}</span><div><h3>${e.n}</h3><small>${e.d}</small>${S.ed[k] < R.NIVEL_MAX ? `<dl>${R.efectos(S, k, S.ed[k]).map(([n, v], i) => { const z = R.efectos(S, k, S.ed[k] + 1)[i][1], f = x => typeof x === "number" ? F(x) : x; return z === v ? "" : `<div><dt>${n}</dt><dd>${f(v)} → <b>${f(z)}</b></dd></div>`; }).join("")}</dl>` : ""}<div>${o ? `Obras a nivel ${S.ed[k] + 1}: ${queda(o.t1)}${pend(o.t0, o.t1)}` : S.ed[k] >= R.NIVEL_MAX ? "" : `<span class="${S.esc < c.esc ? "mal" : ""}">${F(c.esc)} escombros</span> · <span class="${S.ale < c.ale ? "mal" : ""}">${F(c.ale)} aleaciones</span> · ${T(c.min)}`}</div></div>${o ? "" : btn("mejorar", k, no || "Mejorar", { p: !no, no })}</div>`;
      }).join("");
    },
    planta() {
      return `<h2>Planta de procesamiento</h2><p class="mu">Elige qué nave quieres. El nivel dentro del grupo y las estrellas salen al azar.</p>
<div class="ops">${["carguero", "explorador", "acorazado"].map(k => btn("tipo", k, R.NAVES[k].n, { on: V.k === k })).join("")}</div>
<p>${R.NAVES[V.k].d}. Bahía: ${R.ocupadas(S, V.k)} de ${R.bahia(S, V.k)}.</p>
${R.MATERIAS.map((m, g) => { const no = R.puedeCrear(S, V.k, g); return `<div class="fila cont"><img src="img/${V.k}-${g}.webp" alt="" width="84" height="84"><div><h3>Contenedor de nivel ${m.rango}</h3><small>Cuesta ${F(m.coste)} de ${m.n.toLowerCase()}. Tienes ${F(S.mat[g])}.</small></div>${btn("crear", g, no || "Crear " + R.NAVES[V.k].n.toLowerCase(), { p: !no, no })}</div>`; }).join("")}
<h3 style="margin-top:22px">Contenedores</h3>${S.cont.map(c => `<div class="fila"><div><b>${R.NAVES[c.k].n}, nivel ${R.MATERIAS[c.g].rango}</b>${c.t1 > S.t ? `<div>${queda(c.t1)}${pend(c.t0, c.t1)}</div>` : ""}</div>${c.t1 <= S.t ? btn("abrir", c.i, "Abrir", { p: 1 }) : ""}</div>`).join("") || `<p class="mu">No hay ninguno en marcha.</p>`}
<details><summary>Probabilidades</summary><p>Estrellas: ${R.PESOS.map((p, i) => `${i + 1}★ ${(p / 2.1).toFixed(1).replace(".", ",")}%`).join(" · ")}. El nivel usa los mismos pesos, del más bajo al más alto del grupo.</p></details>`;
    },
    flota() {
      const hs = S.naves.filter(h => h.k === V.bah).sort((a, b) => R.fuerza(b) - R.fuerza(a)), n = R.montables(S), libres = S.naves.some(h => h.k === "caza" && !h.mis && !h.rota);
      return `<h2>Astillero</h2><div class="ops">${Object.entries(R.NAVES).map(([k, x]) => btn("bahia", k, `${x.pl} ${R.ocupadas(S, k)}/${R.bahia(S, k)}`, { on: V.bah === k })).join("")}</div>
${V.bah === "caza" ? `<div class="zona"><h3>Montar cazas</h3><p class="mu">Cada caza lleva cinco piezas de cualquier nivel. ${n > 0 ? `Puedes montar ${n} más.` : S.naves.length && R.ocupadas(S, "caza") >= 100 ? "La bahía está llena." : "Te falta algún tipo de pieza suelta."}</p><div class="ops">${btn("mejorflota", "", "Montar la mejor flota", { p: 1, no: n <= 0 && !libres })}${btn("montar", 1, "Montar 1", { no: n <= 0 })}${btn("desmontartodos", "", "Desmontar libres", { no: !libres })}</div><small>"Montar la mejor flota" rehace los cazas libres con tus mejores piezas.</small></div>` : `<p>${R.NAVES[V.bah].d}. Se crean en la planta de procesamiento.</p>${fusiones(V.bah)}`}
${hs.length ? vista() + naves(hs, { a: "ver" }) : "<p>Esta bahía está vacía.</p>"}`;
    },
    piezas() {
      const t = V.pt, filas = [], need = V.crl ? R.cuantas(V.crl) : 0, usadas = s => V.cr.filter(x => x === s).length, listo = V.crl && V.cr.length === need;
      for (let l = 15; l; l--) { const f = [1, 2, 3, 4, 5].map(s => R.cuantasHay(S, t, l, s)); if (f.some(x => x)) filas.push([l, f]); }
      const res = listo ? R.estrellas(V.cr.map(s => ({ s }))) : 0, puede = Math.floor(S.esc / R.PRECIO_CAJA);
      return `<h2>Piezas</h2><div class="zona caja"><img src="img/contenedor-0.webp" alt="" width="120" height="120"><div><h3>${F(S.cajas)} ${S.cajas === 1 ? "contenedor" : "contenedores"}</h3><small>Llegan ${R.insignia(S).n} cada hora. También puedes comprarlos por ${R.PRECIO_CAJA} escombros; tienes ${F(S.esc)}.</small><div class="ops">${btn("abrirp", 1, "Abrir 1", { p: 1, no: !S.cajas })}${btn("abrirp", 10, "Abrir 10", { no: S.cajas < 10 })}${btn("abrirp", 1e9, "Abrir todos", { no: S.cajas < 2 })}</div><div class="ops">${btn("comprar", 1, "Comprar 1", { no: puede < 1 })}${btn("comprar", 10, "Comprar 10", { no: puede < 10 })}</div></div></div>
<div class="tipos">${R.PIEZAS.map((n, i) => `<button data-a="tpieza" data-v="${i}" aria-pressed="${t === i}">${imgP(i, 1)}${n}</button>`).join("")}</div>
${filas.length ? `<table class="inv"><thead><tr><th>Nivel</th>${[1, 2, 3, 4, 5].map(s => `<th>${s}★</th>`).join("")}</tr></thead><tbody>${filas.map(([l, f]) => `<tr><th>${l}</th>${f.map((n, i) => { const q = V.crl === l ? n - usadas(i + 1) : n; return `<td>${n ? `<button data-a="crisol" data-v="${l}-${i + 1}" aria-label="Nivel ${l}, ${i + 1} estrellas: ${n}. Añadir a la fusión" ${V.crl === l && usadas(i + 1) ? 'aria-pressed="true"' : ""} ${l >= 15 || q < 1 ? "disabled" : ""}>${F(q)}</button>` : ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table>` : `<p>No te quedan piezas sueltas de este tipo.</p>`}
<div class="zona"><h3>Fusión manual</h3>${V.crl ? `<div class="crisol">${Array.from({ length: need }, (_, i) => `<div class="nv">${V.cr[i] ? imgP(t, V.crl) + est(V.cr[i]) : "Falta una"}</div>`).join("")}${listo ? `<div class="nv res">${imgP(t, V.crl + 1)}Nivel ${V.crl + 1}<br>${est(res)}<br><small>${dato(t, V.crl + 1, res)}</small></div>` : ""}</div><div class="ops">${btn("fusionp", "", listo ? "Fusionar" : `Elige ${need - V.cr.length} más`, { p: listo, no: !listo })}${btn("vaciar", "", "Vaciar")}</div>` : `<p class="mu">Toca los números de la tabla para elegir piezas del mismo nivel: 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14.</p>`}</div>
<div class="zona"><h3>Fusión automática</h3><p class="mu">Usa piezas sueltas de los cinco tipos. Las montadas en cazas no se tocan.</p><div class="ops" style="align-items:center">${btn("fmax", -1, "Bajar", { no: V.fmax <= 1 })}<b>Hasta nivel ${V.fmax}</b>${btn("fmax", 1, "Subir", { no: V.fmax >= 14 })}</div><div class="ops">${[1, 2, 3, 4, 5].map(s => btn("fest", s, s + "★", { on: V.fest.includes(s) })).join("")}${btn("fmez", "", "Mezclar sobrantes", { on: V.fmez })}</div>${btn("fauto", "", "Fusionar todo lo marcado", { p: 1, no: !V.fest.length })}</div>`;
    },
    lab() {
      const g = R.insignia(S), b = R.potenciador(S), pc = x => (x * 100).toFixed(1).replace(".0", "").replace(".", ",");
      return `<h2>Laboratorio</h2><p class="mu">Usa siempre tus mejores piezas, sueltas o montadas, sin gastarlas.</p>
<div class="zona"><h3>Proyecto Insignia: ${g.n} contenedores cada hora</h3><p>${g.l ? `Activo con cinco piezas de nivel ${g.l} y ${g.s}★.` : "Es el reparto base. Consigue una pieza de cada tipo, todas con el mismo nivel y estrellas, para aumentarlo."} El máximo es 96, con nivel 15 y 5★.</p></div>
<div class="zona"><h3>Potenciador de flota</h3><p>Tu mejor pieza de cada tipo da un bonus a toda la flota.</p>${R.PIEZAS.map((n, t) => { const [l, s] = R.mejorPieza(S, t); return `<div class="fila pot">${l ? imgP(t, l) : ""}<div><b>${n}</b><br><small>${l ? `Nivel ${l}, ${s}★` : "Sin piezas"}</small></div><div class="bono">+${pc(b[t])}%<small>${R.DATO[t].toLowerCase()}</small></div></div>`; }).join("")}</div>`;
    },
    obs() {
      const m = R.tanda(S), c = m.cur, act = c && S.t < c.t1, e = R.mejorExplorador(S), f = Math.round(R.fallo(S) * 100);
      return `<h2>Observatorio</h2><p class="mu">Cada tanda trae 10 planetas y solo puedes escanear uno. Durante 12 horas, tus misiones dan un 5% más de escombros por cada estrella del planeta, y su flota abandonada pasa a ser tuya.</p>
<div class="zona"><h3>${e ? `Escáner: ${e.n}, ${F(R.escaneo(e))}%` : "Necesitas un explorador listo"}</h3><p>${e ? (f ? `Cada informe tiene un ${f}% de probabilidad de equivocarse. Con un 120% es exacto; un explorador mejor también encuentra mejores planetas.` : "Tus informes son exactos.") : "Sin él no puedes estimar ni escanear planetas."}</p>${e ? "" : btn("exploradores", "", "Crear un explorador en la planta", { p: 1 })}</div>
${c ? `<div class="zona caja"><img class="mundo" src="img/mundo-${c.d}.webp" alt="" width="150" height="150"><div><h3>${R.MUNDOS[c.d]}</h3><p>${est(c.s)}</p><p>${act ? `<b class="bien">+${5 * c.s}% de escombros</b> en las misiones que regresen. <span data-q="${c.t1}"></span>.` : "Su bonus ha terminado."}</p>${c.tr ? "<small>Flota transferida: sus piezas están en Piezas.</small>" : `<div class="ops">${btn("transferir", "", `Desmontar y transferir (${F(c.fl.length * 5)} piezas)`, { p: 1 })}${btn("inv", "", V.inv ? "Ocultar inventario" : `Inventario (${c.fl.length} naves)`)}</div>`}</div></div>${V.inv && !c.tr ? `<div class="scroll inventario">${c.fl.map((h, i) => `<p><b>Nave ${i + 1}:</b> ${h.map(([l, s], t) => `${R.PIEZAS[t]} N${l} ${s}★`).join(" · ")}</p>`).join("")}</div>` : ""}` : ""}
${m.b ? `<h3>Planetas disponibles</h3><div class="planetas">${m.b.map((p, i) => { const q = R.calidad(S, p); return `<div class="nv"><div class="ignoto" aria-hidden="true">?</div>${e ? `Calidad ${f ? "estimada" : ""}<br><b>${R.CALIDAD[q - 1]}</b> (${q})` : "Sin informe"}${btn("escanear", i, "Escanear", { p: e, no: !e })}</div>`; }).join("")}</div>` : `<p>La próxima tanda aparecerá cuando termine el bonus actual.</p>`}`;
    },
    ligas() {
      const P = R.poder(S), i = R.liga(P), sig = R.LIGAS[i + 1], a = R.LIGAS[i][1];
      return `<div class="ligat">${imgL(i, 168)}<div><h2>${R.LIGAS[i][0]}</h2><p>Poder de flota: <b>${F(P)}</b></p>${sig ? `<div class="barra e"><i style="width:${100 * (P - a) / (sig[1] - a)}%"></i></div><small>Faltan ${F(sig[1] - P)} para ${sig[0]}</small>` : "<p>Es la liga más alta.</p>"}</div></div>
<div class="zona"><h3>${modo === "online" ? "Temporada online" : "Modo libre"}</h3><p>${modo === "online" ? `<b data-q="${S.fin}"></b> de temporada. Puntos de combate: <b>${F(S.puntos)}</b>. Al terminar recibes una insignia y empiezas de cero.` : "Tu progreso es permanente. El modo online es una partida aparte, con temporadas de 30 días, ataques e insignias."}</p>${btn("modo", "", modo === "online" ? "Volver al modo libre" : "Entrar al modo online", { p: modo === "libre" })}</div>
<h3>Todas las ligas</h3><p class="mu">Cuentan tus 100 mejores cazas con el potenciador.</p>${R.LIGAS.map((l, n) => `<div class="fila">${imgL(n, 56)}<div><b>${l[0]}</b><br><small>${n ? "Desde " + F(l[1]) + " de poder" : "Menos de " + F(R.LIGAS[1][1])}</small></div>${n === i ? '<b class="bien">Tu liga</b>' : ""}</div>`).reverse().join("")}`;
    },
    rivales() {
      if (modo !== "online") return `<h2>Rivales</h2><p>Los ataques entre jugadores pertenecen al modo online.</p>${btn("ir", "ligas", "Ver el modo online", { p: 1 })}`;
      const r = R.rivales(S), on = S.escudoOn;
      return `<h2>Rivales</h2><p class="mu">De momento son rivales simulados: para jugar contra personas falta el servidor. Lista nueva en <span data-r="${r.t1}"></span>. Ataques de hoy: ${R.ataquesHoy(S)} de ${R.ATAQUES_DIA}.</p>
<p class="${on ? "mal" : ""}">Atacar ${on ? "apagará tu escudo y no" : "reinicia el bloqueo del escudo: no"} podrás encenderlo durante 4 horas, ganes o pierdas.</p>
${r.l.map((x, i) => { const q = R.previstoAtaque(S, x), v = Math.max(1, Math.round(x.P / 1000)); return `<div class="fila">${imgL(R.liga(x.P), 56)}<div><h3>${x.n}</h3><small>Poder ${F(x.P)} · ${x.on ? "Escudo activo: solo puntos" : `Botín ${F(x.esc * .3)} escombros y ${F(x.ale * .3)} aleaciones`}</small><div>${x.hecho ? (x.hecho === 1 ? '<span class="bien">Victoria</span>' : '<span class="mal">Derrota</span>') : `Victoria ${Math.round(q.p * 100)}% · +${F(v)} puntos`}</div></div>${x.hecho ? "" : btn("atacar", i, q.av || `Atacar con ${q.n} naves`, { p: !q.av, no: q.av })}</div>`; }).join("")}`;
    },
    medallas() {
      const m = medallas();
      return `<h2>Insignias</h2>${m.map(x => `<div class="fila">${imgL(R.liga(x.P), 88)}<div><h3>${R.LIGAS[R.liga(x.P)][0]}</h3><small>Temporada cerrada el ${new Date(x.f).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</small><div>Poder máximo ${F(x.P)} · ${F(x.pts)} puntos</div></div></div>`).join("") || "<p>Al cerrar cada temporada online recibirás una insignia con tu mejor liga.</p>"}`;
    },
    taller() {
      const rotas = R.averiadas(S).sort((x, y) => R.fuerza(y) - R.fuerza(x)), esperan = rotas.filter(h => !h.rep), total = R.costeRepTodas(S);
      return `<h2>Taller</h2><p class="mu">Naves en el taller: ${rotas.length} de ${R.TALLER}. Todas se reparan a la vez, gratis y en ${R.minTaller(S)} minutos. Con aleaciones, al instante.</p>
${rotas.length ? `<div class="zona"><h3>Toda la flota averiada</h3><div class="ops">${btn("todas", "", esperan.length ? `Reparar todas (${esperan.length}) en ${R.minTaller(S)} min` : "Reparación en marcha", { p: 1, no: !esperan.length })}${btn("yatodas", "", `Al instante por ${F(total)} aleaciones`, { no: S.ale < R.costeRep(S, rotas[rotas.length - 1]) })}</div><small>${S.ale >= total ? `Te quedarían ${F(S.ale - total)} aleaciones.` : `Tienes ${F(S.ale)}: se repararán las que alcancen, empezando por las más fuertes.`}</small></div>${vista()}` : ""}
${rotas.map(h => { const c = R.costeRep(S, h); return `<div class="fila${V.simple ? "" : " ancha"}">${ficha(h)}<div>${V.simple ? `<h3>${h.n}</h3>` : ""}${h.rep ? `${queda(h.rep.t1)}${pend(h.rep.t0, h.rep.t1, "e")}` : "<small>Espera reparación</small>"}</div>${btn("ya", h.i, `Al instante por ${F(c)}`, { no: S.ale < c })}</div>`; }).join("") || "<p>Toda la flota está en buen estado.</p>"}`;
    },
    exp() {
      const M = R.MISIONES[V.m], hs = S.naves.filter(h => M.usa.includes(h.k) && R.lista(S, h)).sort((a, b) => M.usa.indexOf(a.k) - M.usa.indexOf(b.k) || R.fuerza(b) - R.fuerza(a));
      V.ids = V.ids.filter(i => hs.some(h => h.i === i));
      const q = R.previsto(S, V.m, V.sn, V.ids, V.carg);
      return `<h2>Misiones</h2>${S.mis.map(m => `<div class="fila"><div><b>${R.MISIONES[m.k].n}, sector ${R.SECTORES[m.sn - 1]}</b> <small>${m.ids.length} naves</small><div>${queda(m.t1)}${pend(m.t0, m.t1)}</div></div></div>`).join("")}
<div class="zona"><h3>Preparar expedición</h3><div class="ops">${Object.entries(R.MISIONES).map(([k, m]) => btn("mision", k, m.n, { on: V.m === k })).join("")}</div><p class="mu">${M.d}.</p>
${V.m === "transporte" ? `<div class="ops">${btn("carga", "ale", "Aleaciones", { on: V.carg === "ale" })}${btn("carga", "plasma", "Plasma", { on: V.carg === "plasma" })}</div>` : ""}
<label class="mu" for="sector">Sector</label><select id="sector" class="ancho">${R.SECTORES.map((n, i) => { const u = R.previsto(S, V.m, i + 1, V.ids, V.carg); return `<option value="${i + 1}" ${V.sn === i + 1 ? "selected" : ""}>${i + 1}. Sector ${n} (${V.ids.length ? "éxito " + Math.round(u.p * 100) + "%, " : ""}${T(u.min)})</option>`; }).join("")}</select>
<img class="expf" src="img/sector-${tramo(V.sn)}.webp" alt=""><div class="ops">${btn("mejores", "", "Elegir las mejores", { no: !hs.length })}${btn("ninguna", "", "Quitar todas", { no: !V.ids.length })}</div>
${hs.length ? vista() + naves(hs, { a: "elegir", sel: V.ids }) : "<p>No tienes naves listas para esta misión.</p>"}
<div class="dato"><div><b>${V.ids.length ? Math.round(q.p * 100) + "%" : "0%"}</b><small>de éxito</small></div><div><b>${T(q.min)}</b><small>de viaje</small></div><div><b>${V.ids.length}</b><small>naves de ${M.max}</small></div></div><p>Botín: ${V.ids.length ? botin(q.gan) : "elige naves para calcularlo"}${R.bonusMundo(S) ? `. Bonus de mundo: +${Math.round(R.bonusMundo(S) * 100)}% de escombros` : ""}</p>${btn("lanzar", "", q.av || "Lanzar expedición", { p: !q.av, no: q.av })}</div>`;
    }
  };

  function recursos() {
    const t = R.topes(S), g = [["Escombros", S.esc, t.esc], ["Aleaciones", S.ale, t.ale], ["Plasma", S.plasma, t.plasma], ...R.MATERIAS.map((m, i) => [m.n, S.mat[i], t.mat])];
    $("#rec").innerHTML = g.map(([n, v, x]) => `<div><b ${v >= x ? 'class="mal"' : ""}>${F(v)}</b>${n}${v >= x ? " (lleno)" : ""}</div>`).join("");
  }
  function relojes() {
    document.querySelectorAll("[data-t1]").forEach(e => { e.style.width = Math.min(100, 100 * (S.t - e.dataset.t0) / (e.dataset.t1 - e.dataset.t0)) + "%"; });
    document.querySelectorAll("[data-q]").forEach(e => { e.textContent = "Quedan " + T(e.dataset.q - S.t); });
    document.querySelectorAll("[data-r]").forEach(e => { e.textContent = T(e.dataset.r - S.t); });
    const e = $("[data-esc]"); if (e) e.textContent = T(S.plasma / R.gastoEscudo(S) * 60);
  }
  function pintar() {
    const f = document.activeElement, foco = f && f.id === "sector" ? "#sector" : f && f.dataset && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]` : "", ab = !!$("main details[open]");
    $("#rec").hidden = V.tab !== "planeta"; recursos(); const sec = seccion(V.tab);
    $("#main").innerHTML = (sec[3] ? `<div class="sub">${sec[3].map(([k, n]) => btn("ir", k, n, { on: V.tab === k })).join("")}</div>` : "") + P[V.tab]();
    $("#modo").textContent = modo === "online" ? "Online" : "Libre";
    if (ab && $("main details")) $("main details").open = true;
    $("#nav").innerHTML = SEC.map(([k, i, n]) => `<button data-a="ir" data-v="${k}" ${sec[0] === k ? 'aria-current="page"' : ""}><span aria-hidden="true">${i}</span>${n}</button>`).join("");
    relojes(); finTemporada(); if (foco && $(foco)) $(foco).focus({ preventScroll: true });
  }
  const dialogo = h => { const d = $("#dlg"); d.innerHTML = h; if (!d.open) d.showModal(); };

  const medallas = () => { try { return JSON.parse(localStorage.getItem("ff-planeta-medallas")) || []; } catch (e) { return []; } };
  function verCaza(h) {
    const v = R.datos(h, R.potenciador(S)), fijo = h.mis || h.rota;
    dialogo(`${imgN(h)}<h2 style="margin-top:0">${h.n}</h2><p>Con potenciador: ${v.map((x, t) => `${R.DATO[t].toLowerCase()} ${F(x)}${t > 2 ? "%" : ""}`).join(" · ")}</p>${h.p.map(([l, s], t) => `<div class="fila pot">${imgP(t, l)}<div style="text-align:left"><b>${R.PIEZAS[t]}</b><br><select data-caza="${h.i}" data-t="${t}" id="pz${t}" aria-label="Cambiar ${R.PIEZAS[t]}" ${fijo ? "disabled" : ""}><option value="">Nivel ${l}, ${s}★ · ${F(R.valor(t, l, s))}</option>${R.orden(S, t).slice(0, 30).map(x => `<option value="${x.l}-${x.s}">Nivel ${x.l}, ${x.s}★ · ${F(x.v)} (${x.n})</option>`).join("")}</select></div></div>`).join("")}${fijo ? `<p class="mu">No puedes cambiar piezas mientras está ${h.mis ? "en misión" : "averiado"}.</p>` : ""}<div class="ops" style="justify-content:center">${btn("cerrar", "", "Cerrar", { p: 1 })}${btn("desmontar", h.i, "Desmontar", { no: fijo })}</div>`);
  }
  const finTemporada = () => { if (S.online && S.t >= S.fin && !$("#dlg").open) { const i = R.liga(S.pmax); dialogo(`${imgL(i, 150)}<h2>Temporada cerrada</h2><p><b>${R.LIGAS[i][0]}</b><br>Poder máximo ${F(S.pmax)} · ${F(S.puntos)} puntos</p>${btn("temporada", "", "Recoger insignia y empezar otra", { p: 1 })}`); } };
  const A = {
    ir(v) { V.tab = v; pintar(); scrollTo(0, 0); return 1; },
    edificio(k) { A.ir({ mando: "plan", escudo: "plan", planta: "planta", astillero: "flota", taller: "taller", observatorio: "obs" }[k]); return 1; },
    escudo() { R.escudo(S, !S.escudoOn); },
    ataque() { const r = R.ataque(S); avisar(`${r.gana ? "Ataque rechazado" : "Defensa perdida"}. ${r.on ? "El escudo protegió tus recursos" : r.esc || r.ale ? `Te robaron ${F(r.esc)} escombros y ${F(r.ale)} aleaciones` : "No te robaron nada"}. Naves averiadas: ${r.av}.`); },
    mejorar(k) { R.mejorar(S, k); }, tipo(k) { V.k = k; }, crear(g) { R.crear(S, V.k, +g); },
    abrir(i) { const h = R.abrir(S, +i); if (h) dialogo(`${grande(h)}<h2 style="margin-top:0">${R.NAVES[h.k].n} de nivel ${h.l}</h2><p style="font-size:26px">${est(h.s)}</p>${btn("cerrar", "", "Añadir a la flota", { p: 1 })}`); },
    bahia(k) { V.bah = k; },
    montar(n) { const x = R.montar(S, +n); avisar(x === 1 ? "Caza montado con tus mejores piezas sueltas." : `Cazas montados: ${x}.`); },
    mejorflota() { const a = R.poder(S); R.mejorFlota(S); const b = R.poder(S); avisar(b > a ? `Poder de flota: de ${F(a)} a ${F(b)}.` : "Ya tenías la mejor flota posible."); },
    desmontartodos() { const l = S.naves.filter(h => h.k === "caza").filter(h => R.desmontar(S, h.i)).length; avisar(`Cazas desmontados: ${l}. Sus piezas están en Piezas.`); },
    abrirp(n) { const a = R.abrirCajas(S, +n).sort((x, y) => y[1] - x[1] || y[2] - x[2]); if (!a.length) return; dialogo(`<h2 style="margin-top:0">${a.length === 1 ? "Pieza obtenida" : F(a.length) + " piezas obtenidas"}</h2>${a.length > 10 ? "<p>Estas son las 10 mejores.</p>" : ""}<div class="naves">${a.slice(0, 10).map(([t, l, s]) => `<div class="nv">${imgP(t, l)}${R.PIEZAS[t]}<br>Nivel ${l}<br>${est(s)}</div>`).join("")}</div><div class="ops" style="justify-content:center">${btn("cerrar", "", "Guardar", { p: 1 })}${btn("abrirp", 10, "Abrir 10 más", { no: S.cajas < 10 })}</div>`); },
    comprar(n) { avisar(`Contenedores comprados: ${R.comprarCajas(S, +n)}.`); },
    tpieza(t) { V.pt = +t; V.cr = []; V.crl = 0; },
    crisol(v) { const [l, s] = v.split("-").map(Number); if (V.crl !== l || V.cr.length >= R.cuantas(l)) { V.crl = l; V.cr = []; } V.cr.push(s); },
    vaciar() { V.cr = []; V.crl = 0; },
    fusionp() { const e = S.esc, s = R.fusionarPiezas(S, V.pt, V.crl, V.cr); if (s) avisar(`${R.PIEZAS[V.pt]} de nivel ${V.crl + 1} con ${s}★. Escombros: +${F(S.esc - e)}.`); A.vaciar(); },
    fmax(d) { V.fmax = Math.max(1, Math.min(14, V.fmax + +d)); }, fmez() { V.fmez = !V.fmez; },
    fest(s) { s = +s; V.fest = V.fest.includes(s) ? V.fest.filter(x => x !== s) : V.fest.concat(s).sort(); },
    fauto() { const e = S.esc, n = R.fusionAuto(S, V.fmax, V.fest, V.fmez); A.vaciar(); avisar(n ? `Fusiones: ${F(n)}. Escombros: +${F(S.esc - e)}.${S.esc >= R.topes(S).esc ? " Almacén lleno: el resto se ha perdido." : ""}` : "No hay fusiones posibles con lo marcado."); },
    desmontar(i) { R.desmontar(S, +i); $("#dlg").close(); avisar("Caza desmontado. Sus piezas están en Piezas."); },
    atacar(i) { const r = R.atacar(S, +i); if (r) avisar(`${r.gana ? "Victoria" : "Derrota"}. Puntos: ${r.pts < 0 ? "" : "+"}${F(r.pts)}. ${r.esc ? `Botín: ${F(r.esc)} escombros y ${F(r.ale)} aleaciones. ` : ""}Naves averiadas: ${r.av}. Escudo bloqueado 4 h.`); },
    modo() { dialogo(modo === "online" ? `<h2 style="margin-top:0">¿Volver al modo libre?</h2><p>Tu temporada sigue en marcha y podrás retomarla.</p><div class="ops" style="justify-content:center">${btn("cambiar", "libre", "Volver", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>` : `${imgL(1, 120)}<h2>Modo online</h2><p>Es una partida aparte de 30 días de juego. Empiezas de cero y tu partida libre no se toca. Por ahora los rivales son simulados.</p><div class="ops" style="justify-content:center">${btn("cambiar", "online", "Entrar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    cambiar(m) { guardar(); $("#dlg").close(); cargar(m); },
    temporada() { const m = medallas(); m.unshift({ P: S.pmax, pts: S.puntos, f: Date.now() }); try { localStorage.setItem("ff-planeta-medallas", JSON.stringify(m)); } catch (e) { /* sin almacenamiento */ } S = R.nuevo(true); V = { ...vista0(), vel: V.vel, tab: "medallas" }; $("#dlg").close(); },
        simple() { V.simple = !V.simple; V.xo = 0; },
    renombrar(i) { const h = S.naves.find(x => x.i === +i); if (h) dialogo(`<h2 style="margin-top:0">Renombrar nave</h2><input id="nombre" maxlength="24" value="${h.n}" aria-label="Nombre de la nave"><div class="ops" style="justify-content:center">${btn("nombrar", h.i, "Guardar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    nombrar(i) { if (R.renombrar(S, +i, $("#nombre").value)) $("#dlg").close(); },
    piezasde(i) { const h = S.naves.find(x => x.i === +i); if (h) verCaza(h); },
    exploradores() { V.k = "explorador"; A.ir("planta"); return 1; },
    escanear(i) { const p = R.tanda(S).b[+i]; if (p) dialogo(`<h2 style="margin-top:0">¿Escanear este planeta?</h2><p>Se revelarán su aspecto y sus estrellas. Los otros nueve se perderán.</p><div class="ops" style="justify-content:center">${btn("revelar", i, "Escanear", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    revelar(i) { const c = R.escanear(S, +i); V.inv = false; if (c) dialogo(`<img class="mundo" src="img/mundo-${c.d}.webp" alt="" width="220" height="220"><h2>${R.MUNDOS[c.d]}</h2><p style="font-size:26px">${est(c.s)}</p><p>+${5 * c.s}% de escombros durante 12 horas y una flota de ${c.fl.length} naves.</p>${btn("cerrar", "", "Continuar", { p: 1 })}`); },
    transferir() { avisar(`${F(R.transferir(S))} piezas transferidas. Están en Piezas.`); V.inv = false; }, inv() { V.inv = !V.inv; },
    ver(i) { const h = S.naves.find(x => x.i === +i); if (!h) return; if (!V.simple) { V.xo = V.xo === h.i ? 0 : h.i; return; } const d = { acorazado: ["Poder", R.fuerza(h)], carguero: ["Carga por viaje", R.carga(h)], explorador: ["Escaneo", R.escaneo(h)] }[h.k]; if (h.p) return verCaza(h); dialogo(`${grande(h)}<h2 style="margin-top:0">${R.NAVES[h.k].n} de nivel ${h.l}</h2><p>${est(h.s)}</p><p>${d[0]}: ${F(d[1])}</p><div class="ops" style="justify-content:center">${btn("cerrar", "", "Cerrar", { p: 1 })}${btn("desguazar", h.i, `Desguazar por ${F(R.precioDesguace(h))} escombros`, { no: h.mis || h.rep })}</div>`); },
    desguazar(i) { R.desguazar(S, +i); $("#dlg").close(); }, cerrar() { $("#dlg").close(); },
    todas() { avisar(`${R.repararTodas(S)} naves en reparación. Listas en ${R.minTaller(S)} minutos.`); }, yatodas() { avisar(`Naves reparadas al instante: ${R.repararYaTodas(S)}.`); }, ya(i) { R.repararYa(S, +i); },
    fusionar(l) { const h = R.fusionar(S, V.bah, +l); if (h) avisar(`${R.NAVES[h.k].n} de nivel ${h.l} con ${h.s}★ añadido a la flota.`); }, fustodo() { avisar(`Fusiones hechas: ${R.fusionarTodo(S, V.bah)}.`); },
    mision(k) { V.m = k; V.ids = []; }, carga(k) { V.carg = k; },
    elegir(i) { i = +i; V.ids = V.ids.includes(i) ? V.ids.filter(x => x !== i) : V.ids.concat(i); }, ninguna() { V.ids = []; },
    mejores() {
      const M = R.MISIONES[V.m], de = k => S.naves.filter(h => h.k === k && R.lista(S, h)).sort((a, b) => V.m === "transporte" && k === "carguero" ? R.carga(b) - R.carga(a) : R.fuerza(b) - R.fuerza(a)), pide = de(M.pide), otro = de(M.usa.find(k => k !== M.pide));
      V.ids = pide.slice(0, V.m === "combate" ? M.max : Math.ceil(M.max * .6)).concat(V.m === "combate" ? [] : otro).slice(0, M.max).map(h => h.i);
    },
    lanzar() { if (R.lanzar(S, V.m, V.sn, V.ids, V.carg)) { V.ids = []; avisar("Expedición en camino."); } },
    reiniciar() { dialogo(`<h2 style="margin-top:0">¿Empezar de cero?</h2><p>Se borrará el progreso de este prototipo. Tu partida de Fusion Fleet no se toca.</p><div class="ops" style="justify-content:center">${btn("borrar", "", "Borrar y empezar")}${btn("cerrar", "", "Seguir jugando", { p: 1 })}</div>`); },
    borrar() { S = R.nuevo(modo === "online"); V = { ...vista0(), vel: V.vel }; $("#dlg").close(); }
  };
  const actuar = e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; if (!A[b.dataset.a](b.dataset.v)) pintar(); guardar(); };

  function latido() {
    const n = Date.now(), dt = (n - ultimo) / 1000; ultimo = n;
    // Con la app abierta el reloj va acelerado; las ausencias cuentan como tiempo real
    const c = R.avanzar(S, dt < 5 ? dt * V.vel / 60 : dt / 60);
    if (c) { pintar(); guardar(); } else { recursos(); relojes(); finTemporada(); }
  }
  function cargar(m, d) {
    let g = d && d.S ? d : null; modo = m;
    if (!g) try { g = JSON.parse(localStorage.getItem(CLAVES[m])); } catch (e) { /* partida ilegible */ }
    S = g && g.S && g.S.v === 1 ? R.completar(g.S) : R.nuevo(m === "online"); V = { ...vista0(), ...(g && g.V) };
    if (!P[V.tab]) V.tab = "planeta";
    if (g && g.real) R.avanzar(S, Math.max(0, Date.now() - g.real) / 60000);
    ultimo = Date.now(); $("#vel").value = V.vel; pintar(); guardar(); scrollTo(0, 0);
  }
  function empezar(d) {
    let m = d && d.modo; if (!m) try { m = localStorage.getItem("ff-planeta-modo"); } catch (e) { /* sin almacenamiento */ }
    cargar(CLAVES[m] ? m : "libre", d);
    document.addEventListener("click", actuar);
    document.addEventListener("change", e => { if (e.target.id === "sector") { V.sn = +e.target.value; pintar(); guardar(); return; } const x = e.target.dataset; if (!x.caza || !e.target.value) return; const [l, s] = e.target.value.split("-").map(Number); R.cambiarPieza(S, +x.caza, +x.t, l, s); const h = S.naves.find(n => n.i === +x.caza); if (h) verCaza(h); pintar(); guardar(); });
    document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-a]")) { e.preventDefault(); actuar(e); } });
    $("#dlg").addEventListener("cancel", e => { if (S.online && S.t >= S.fin) e.preventDefault(); });
    $("#vel").addEventListener("change", e => { V.vel = +e.target.value; guardar(); });
    setInterval(latido, 1000); setInterval(guardar, 10000);
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S, V, modo, real: Date.now() }));
  if (hot && hot.ready) hot.ready(empezar); else empezar(hot && hot.data);
}
