/* Interfaz del prototipo. Toda la lógica está en reglas.js. */
{
  const R = Reglas, CLAVES = { libre: "ff-planeta-proto-1", online: "ff-planeta-online-1" }, $ = s => document.querySelector(s);
  const F = n => Math.round(n).toLocaleString("es-ES", { useGrouping: "always" });
  const T = m => { m = Math.max(0, Math.ceil(m)); const h = Math.floor(m / 60); return h >= 24 ? Math.floor(h / 24) + " d " + h % 24 + " h" : h ? h + " h" + (m % 60 ? " " + m % 60 + " min" : "") : m + " min"; };
  const est = s => `<span class="est" aria-label="${s} estrellas">${"★".repeat(s)}${"☆".repeat(5 - s)}</span>`;
  // Cada sección puede tener varias pantallas
  const SEC = [["planeta", "🪐", "Planeta"], ["plan", "🏗️", "Planificación"], ["flota", "🚀", "Flota", [["flota", "Astillero"], ["piezas", "Piezas"], ["taller", "⚙️ Taller"]]], ["planta", "🏭", "Planta", [["planta", "🏭 Naves"], ["lab", "Laboratorio"]]], ["exp", "🧭", "Misiones", [["exp", "Misiones"], ["informes", "Informes"]]], ["obs", "🔭", "Observatorio"], ["ligas", "🏅", "Ligas", [["ligas", "Liga"], ["poder", "Poder"], ["rivales", "Rivales"], ["medallas", "Insignias"]]]];
  const seccion = k => SEC.find(x => x[0] === k || (x[3] || []).some(y => y[0] === k)) || SEC[0];
  let S, V, modo = "libre", ultimo = Date.now();
  const vista0 = () => ({ tab: "planeta", k: "carguero", nl: 1, carg: "ale", ult: {}, L: null, ver: 0, bah: "caza", pt: 0, cr: [], crl: 0, af: [], fest: [1, 2, 3, 4, 5], fmez: false, mt: ["", "", "", "", ""], simple: false, xo: 0, inv: false });

  const guardar = () => { try { localStorage.setItem(CLAVES[modo], JSON.stringify({ S, V, real: Date.now() })); localStorage.setItem("ff-planeta-modo", modo); } catch (e) { /* sin almacenamiento, se juega igual */ } };
  const avisar = t => { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove("on"), 3200); };
  const pend = (t0, t1, c = "") => `<div class="barra ${c}"><i data-t0="${t0}" data-t1="${t1}"></i></div>`;
  // Con segundos, para esperas cortas: "4 min 30 s"
  const Ts = m => { const x = Math.max(0, Math.ceil(m * 60 - 1e-6)); return x >= 3600 ? T(m) : x < 60 ? x + " s" : Math.floor(x / 60) + " min" + (x % 60 ? " " + x % 60 + " s" : ""); };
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
    if (h.p) { const v = R.datos(h); return [`💥${F(v[1])}`, `🛡️${F(v[2])}`, `🪽${F(v[3])}%`, `🚀${F(v[0])}`, `📡${F(v[4])}% en ⚔️`, `${F(R.explora(h))}% en 🔎`].map(x => `<span class="nw">${x}</span>`).join(" | "); }
    return `Nivel ${h.l} ${est(h.s)} | ` + { acorazado: `<span class="nw">💥${F(R.fuerza(h))} de poder</span>`, carguero: `<span class="nw">📦${dec(R.carga(h))} por viaje</span>`, explorador: `<span class="nw">📡${F(R.explora(h))}% en 🔎</span> | <span class="nw">${F(R.escaneo(h))}% en ⚔️</span>` }[h.k];
  };
  const valia = h => h.k === "explorador" ? R.explora(h) + R.escaneo(h) : R.fuerza(h);
  const vista = () => `<div class="ops">${btn("simple", "", V.simple ? "Ver datos completos" : "Simplificar datos")}</div>`;
  const naves = (hs, o) => `<div class="${V.simple ? "naves" : "tarjetas"}">${hs.map(h => ficha(h, { ...o, on: o.sel && o.sel.includes(h.i) })).join("")}</div>`;
  const ficha = (h, o = {}) => {
    if (!V.simple) {
      const es = h.rota ? (h.rep ? " (en taller)" : " (averiada)") : h.mis ? " (en misión)" : "", c = `${imgN(h)}<span><b>${h.n}:</b>${es ? `<span class="${h.rota ? "mal" : "mu"}">${es}</span>` : ""} <span class="dt">${datosNave(h)}</span></span>`, ab = o.a === "ver" && V.xo === h.i, fijo = h.mis || h.rota;
      return `<div class="tj${o.on ? " on" : ""}">${o.a ? `<button data-a="${o.a}" data-v="${h.i}" ${o.a === "ver" ? `aria-expanded="${ab}"` : `aria-pressed="${!!o.on}"`}>${c}</button>` : `<div class="tjc">${c}</div>`}${ab ? `<div class="ops">${btn("renombrar", h.i, "Renombrar")}${h.p ? btn("piezasde", h.i, fijo ? "Ver componentes" : "Ver y mejorar componentes") + btn("desmontar", h.i, "Desmontar", { no: fijo }) + (h.r ? btn("incorporar", h.i, "Incorporar a la flota", { p: 1, no: h.mis }) : "") : btn("desguazar", h.i, `Desguazar por ${F(R.precioDesguace(h))} escombros`, { no: h.mis || h.rep })}</div>` : ""}</div>`;
    }
    const e = h.rota ? (h.rep ? "En taller" : "Averiada") : h.mis ? "En misión" : "Lista", mal = e !== "Lista" && e !== "En misión";
    const c = `${imgN(h)}Nivel ${h.l}<br>${est(h.s)}<br><span class="${mal ? "mal" : "mu"}">${e}</span>`;
    return o.a ? `<button class="nv" data-a="${o.a}" data-v="${h.i}" aria-pressed="${!!o.on}">${c}</button>` : `<div class="nv">${c}</div>`;
  };
  const NOM = { esc: "escombros", ale: "aleaciones", plasma: "plasma" }, nomR = k => NOM[k] || R.MATERIAS[+String(k).slice(-1)].n.toLowerCase();
  const botin = g => Object.entries(g).filter(([k, n]) => k !== "hallazgo" && n).map(([k, n]) => F(n) + " " + nomR(k)).join(" · ");
  const sector = n => "Sector " + R.SECTORES[n - 1], donde = m => m.k === "transporte" ? "" : " en " + sector(m.sn), uno = (n, a, b) => F(n) + " " + (n === 1 ? a : b);
  // Barra fija sobre el menú: la acción principal queda siempre a mano, sin deslizar
  const fijo = h => `<div class="hueco"></div><div id="fp">${h}</div>`;

  const fusiones = k => {
    const f = []; let iguales = 0;
    for (let l = 1; l < R.NIVEL_MAX; l++) { const g = R.grupoFusion(S, k, l); if (g) f.push(btn("fusionar", l, `${g.length} de nivel ${l} → nivel ${l + 1}, ${R.estrellas(g)}★`)); if (R.grupoFusion(S, k, l, true)) iguales = 1; }
    return `<div class="zona"><h3>Fusionar</h3><p class="mu">Une naves del mismo nivel: 2 en los niveles 1-5, 3 en los 6-10 y 4 desde el 11. El nivel máximo es 15.</p><div class="ops">${f.join("") || "<small>No hay naves suficientes del mismo nivel.</small>"}${iguales ? btn("fustodo", "", "Fusionar todas las de iguales estrellas", { p: 1 }) : ""}</div></div>`;
  };

  const cuenta = a => [`Ciclos: ${F(a.c)}`, a.w && `victorias ${F(a.w)}`, a.rt && `retiradas ${F(a.rt)}`, a.pz && `piezas ${F(a.pz)}`, a.res && `rescates ${F(a.res)}${a.ds ? ` (${F(a.ds)} desmontados)` : ""}`, a.nv && `naves ${F(a.nv)}`, a.pi && `partes ${F(a.pi)}`, a.el && `élite ${F(a.el)}`, ...Object.keys(a).filter(k => k[0] === "b").map(k => `${nomR(k.slice(1))} ${F(a[k])}`), a.av && `averías ${F(a.av)}`].filter(Boolean).join(" · ");
  const nombreDe = i => S.naves.find(h => h.i === i);

  // Preparar misión: todo lo necesario cabe en la primera pantalla
  function preparar() {
    const L = V.L, M = R.MISIONES[L.k], rq = R.velocidad(L.sn);
    L.fl = L.fl.map(f => ({ s: f.s.filter(i => { const h = nombreDe(i); return h && R.lista(S, h) && R.unidad(h)[0] >= rq; }), f: f.f })).filter(f => f.s.length);
    const ids = L.fl.flatMap(f => f.s), q = R.previsto(S, L.k, L.sn, L.fl, L.carg), libres = R.libresPara(S, L.k, L.sn, L.fl).sort((a, b) => valia(b) - valia(a)), ri = n => { const r = R.riesgoPrevio(S, L.k, n, ids); return r === null ? null : R.RIESGO[r]; }, r = ri(L.sn);
    const lentas = S.naves.filter(h => M.nave === h.k && R.lista(S, h) && R.unidad(h)[0] < rq).length;
    return `<div class="volver">${btn("salir", "", "← Volver")}<h2>${M.ic} ${M.n}</h2></div>
${L.k === "transporte" ? "" : `<label class="mu" for="sector">Sector</label><select id="sector" class="ancho">${R.SECTORES.map((n, i) => `<option value="${i + 1}" ${L.sn === i + 1 ? "selected" : ""}>${ids.length && q.vel >= R.velocidad(i + 1) && ri(i + 1) ? ri(i + 1)[0] + " " : ""}Sector ${n} (${L.k === "investigacion" ? "nivel " + (i + 1) : "velocidad " + F(R.velocidad(i + 1))})</option>`).join("")}</select>
<img class="expf" src="img/sector-${tramo(L.sn)}.webp" alt="">`}
${L.k === "transporte" ? `<div class="ops">${btn("carga", "ale", "Aleaciones", { on: L.carg === "ale" })}${btn("carga", "plasma", "Plasma", { on: L.carg === "plasma" })}</div>` : ""}
<div class="ops tres">${btn("mejores", "", L.k === "exploracion" ? "Formar flotillas automáticamente" : "Seleccionar mejores", { no: !libres.length && !ids.length })}${btn("flotilla", "", "Formar una flotilla", { no: !libres.length || ids.length >= 100 })}${btn("deshacer", "", "Deshacer", { no: !ids.length })}</div>
<ul class="plano resumen"><li>${M.d}</li>
${ids.length && L.k !== "exploracion" ? `<li>${L.k === "transporte" ? "Carga: " : L.k === "investigacion" ? "De media: " : "Si destruyes toda la flota rival: unos "}<b>${L.k === "investigacion" ? dec(Math.round(q.gan.pz * 10) / 10) + " piezas" : botin(q.gan)}</b>${L.k === "investigacion" ? ` y <b>${dec(Math.round(q.naves * 10) / 10)} naves</b>, de nivel ${L.sn} como máximo` : ""}${R.bonusMundo(S) && q.gan.esc ? `, y un ${Math.round(R.bonusMundo(S) * 100)}% más por el mundo` : ""}.</li>` : ""}
${q.mat ? `<li>${R.MATERIAS[q.mat[0]].n}: entre ${F(q.mat[1])} y ${F(q.mat[2])} si sale bien.</li>` : ""}
<li>${!q.prob ? "Sin flotas rivales" : q.prob === 1 ? "Combate asegurado" : `Probabilidad de flota rival: ${dec(Math.round(q.prob * 1000) / 10)}%`}${r ? `${q.prob === 1 ? ":" : ". Si aparece:"} ${r[0]} <b>${r[1].toLowerCase()}</b> (estimación)` : ""}.</li>
${L.k === "exploracion" || L.k === "combate" || L.k === "asedio" ? `<li>Cada flotilla completa puede rescatar un caza 🛟${L.k === "exploracion" ? " y encontrar una pieza" : ""}. Llevas ${q.llenas}.</li>` : ""}
${L.k === "hallazgo" ? `<li>Cuesta <b class="${S.pi < R.costePartes(L.sn) ? "mal" : ""}">${R.costePartes(L.sn)} partes</b>; tienes ${F(S.pi)}. Si te retiras, vuelven contigo.</li><li>Las naves de élite llevan piezas de 5★: son más duras que las de un combate normal.</li>` : ""}</ul>
${L.fl.map((f, a) => { const li = R.insigniaDe(S, L.k, f); return `<div class="zona flo"><h3>Flotilla ${a + 1} <small>${f.s.length}/10${f.s.length < 10 ? ", incompleta" : ""}. Toca una nave para quitarla.</small></h3><div class="chips">${f.s.map(i => `<button class="ch" data-a="quitar" data-v="${a}-${i}" ${i === li ? 'aria-pressed="true"' : ""}>${nombreDe(i).n}</button>`).join("")}</div>${L.k === "investigacion" || L.k === "transporte" ? "" : `<label class="mu">Insignia <select data-ins="${a}" id="ins${a}">${f.s.map(i => { const h = nombreDe(i); return `<option value="${i}" ${i === li ? "selected" : ""}>${h.n}: ${F(R.explora(h))}% en 🔎, ${F(R.unidad(h)[4])}% en ⚔️</option>`; }).join("")}</select></label>`}</div>`; }).join("")}
<h3>Naves libres (${libres.length})</h3><p class="mu">${libres.length ? "Tócalas para añadirlas a la última flotilla." : "No quedan naves disponibles para este sector."}${lentas ? ` ${lentas === 1 ? "Una nave no alcanza" : lentas + " naves no alcanzan"} ${L.k === "investigacion" ? "el nivel " + L.sn : "la velocidad " + F(rq)}.` : ""}</p><div class="chips">${libres.map(h => `<button class="ch" data-a="poner" data-v="${h.i}" ${ids.length >= 100 ? "disabled" : ""}><img src="img/${h.k}-${tramo(h.l)}.webp" alt="" width="26" height="26">${h.n} <small>N${h.l}</small></button>`).join("")}</div>
${fijo(`<div class="fpt"><b>${uno(ids.length, "nave", "naves")} de 100${r ? ` · ${r[0]} ${r[1]}` : ""}</b><small class="${q.av && ids.length ? "mal" : ""}">${q.av && ids.length ? q.av : `Duración total: ${Ts(q.min)}`}</small></div><div class="ops">${btn("lanzar", "", "Lanzar misión", { p: 1, no: q.av })}${btn("lanzar", "au", "Automatizar 🔁", { no: q.av })}</div>`)}`;
  }
  const riesgo = v => { const r = v.r === null ? null : R.RIESGO[v.r]; return `<p class="riesgo">${r ? `${r[0]} <b>${r[1]}</b>` : "Sin datos: no has escaneado ninguna nave."}</p>`; };
  // Tu flota frente a la rival, según lo escaneado
  function cotejo(v, m) {
    const a = v.k < v.N ? "≈ " : "", x = n => v.k ? a + F(n) : "?";
    return `<table class="pw"><thead><tr><th></th><th>Tu flota</th><th>Rival</th></tr></thead><tbody><tr><th>Naves</th><td>${v.n}</td><td>${v.N}</td></tr><tr><th>Ataque total</th><td>${F(v.atk)}</td><td>${x(v.eAtk)}</td></tr><tr><th>Vida total</th><td>${F(v.hp)}</td><td>${x(v.eHp)}</td></tr><tr><th>Esquive medio</th><td>${F(v.dg)}%</td><td>${v.k ? a + F(v.eDg) + "%" : "?"}</td></tr><tr><th>Nivel medio</th><td></td><td>${v.k ? a + v.lv.toFixed(1).replace(".", ",") : "?"}</td></tr></tbody></table>
<details data-d="rival"><summary>Naves rivales</summary><ol>${m.en.map((e, j) => `<li>${m.rv[j] ? `Nivel ${e[3]}, vida ${F(e[0])}, ataque ${F(e[1])}, esquive ${F(e[2])}%` : "Sin escanear"}</li>`).join("")}</ol></details>`;
  }
  function informe(m) {
    const v = R.informe(S, m);
    return `<div class="volver">${btn("cerrarinforme", "", "← Volver")}<h2>Informe de escaneo</h2></div><p><b>${R.MISIONES[m.k].ic} ${R.MISIONES[m.k].n} en ${sector(m.sn)}.</b> ${v.k} de ${uno(v.N, "nave rival escaneada", "naves rivales escaneadas")}${m.fs ? " por " + m.fs : ""}.</p>
${m.k === "hallazgo" ? `<p class="mal">Flota de élite: si combates, las ${m.pp} partes se gastan; si te retiras, vuelven contigo.</p>` : ""}
${riesgo(v)}
${cotejo(v, m)}
${fijo(`<div class="ops">${btn("combatir", m.i, "Combatir ⚔️", { p: 1 })}${btn("retirarse", m.i, "Retirarse 🏳️")}</div>`)}`;
  }

  const dec = x => String(Math.round(x * 100) / 100).replace(".", ",");
  const PLURAL = ["propulsores", "motores", "chasis", "alas", "electrónicas"], piezasDe = k => PLURAL[R.EDIFICIOS[k].t];
  const mejora = k => { const [l, s] = R.piezaDe(S, k); return l ? `Tus ${R.JUEGO} mejores ${piezasDe(k)} llegan a N${l} ${s}★.` : `Reúne ${R.JUEGO} ${piezasDe(k)} para mejorarlo.`; };

  const P = {
    planeta() {
      const on = R.escudoActivo(S), nob = R.puedeEscudo(S), h = S.plasma / R.gastoEscudo(S), rotas = R.averiadas(S).length, list = S.cont.length;
      const inf = S.mis.filter(m => R.pendiente(S, m)).length, tareas = [[inf && "exp", inf === 1 ? "Flota rival: decide" : inf + " flotas rivales: decide"], [(R.tanda(S).b || R.tanda(S).cad) && "obs", R.tanda(S).b ? "Planetas por escanear" : "Restablecer escaneo"], [rotas && "taller", rotas + (rotas === 1 ? " nave averiada" : " naves averiadas")], [S.cajas && "piezas", F(S.cajas) + (S.cajas === 1 ? " caja de piezas" : " cajas de piezas")], [list && "planta", list + (list === 1 ? " contenedor listo" : " contenedores listos")], ...Object.keys(R.NAVES).map(k => [k, S.naves.filter(h => h.k === k && R.lista(S, h)).length]).filter(([k, n]) => n >= (k === "caza" ? 10 : 1)).map(([k, n]) => ["exp", uno(n, R.NAVES[k].n.toLowerCase() + " libre", R.NAVES[k].pl.toLowerCase() + " libres")])].filter(x => x[0]);
      const w = R.enemigo(S), iw = w && R.informeOla(S);
      return `<div class="escena">${Escena.planeta(S, on)}</div>
${w ? `<div class="zona aviso"><h3>🚨 Flota enemiga en camino</h3><p>${w.en.length} naves de nivel ${w.sn} (sector ${R.SECTORES[w.sn - 1]}). Llega en <b data-r="${w.t1}"></b>. ${on ? "El escudo la frenará." : `Defenderán ${uno(iw.n, "nave", "naves")}.`}</p>${w.rv ? `${riesgo(iw)}<details data-d="ola"><summary>Informe de escaneo</summary><p>${iw.k} de ${uno(iw.N, "nave escaneada", "naves escaneadas")}${w.sc[0] ? ` con tu mejor electrónica (N${w.sc[0]} ${w.sc[1]}★, ${F(w.sc[2])}%)` : ""}.</p>${cotejo(iw, w)}</details>` : ""}</div>` : ""}
<div class="zona"><div class="fila" style="border:0;padding:0"><div><h3>${on ? "Escudo activo" : "Escudo apagado"}</h3><span class="${on ? "bien" : "mal"}">${on ? `Frena cualquier ataque. Queda plasma para <span data-esc>${T(h * 60)}</span>.${S.ola.fr ? " Flotas frenadas: " + F(S.ola.fr) + "." : ""}` : S.t < S.bloq ? `Atacaste a otro jugador. Podrás encenderlo cuando pase el bloqueo. <b data-q="${S.bloq}"></b>` : ""}${on || w ? "" : ` Riesgo de ataque: <b data-riesgo></b>, y sube un 1% cada 5 minutos. Si pierdes, te robarán el ${R.ROBO * 100}% de escombros y aleaciones.`}</span></div>${btn("escudo", "", on ? "Apagar" : nob || "Encender", { no: !on && nob })}</div></div>
${tareas.length ? `<h3>Pendiente</h3><div class="ops">${tareas.map(x => btn("ir", x[0], x[1])).join("")}</div>` : ""}
<h3 style="margin-top:20px">Diario</h3><ul>${S.diario.slice(0, 8).map(d => `<li>${d.x} <small>Hace ${T(S.t - d.t)}</small></li>`).join("") || "<li>Aún no ha pasado nada. Abre tus contenedores de piezas para montar los primeros cazas.</li>"}</ul>
${modo === "libre" ? `<div class="ops">${btn("reiniciar", "", "Empezar de cero")}</div>` : ""}`;
    },
    plan() {
      return `<h2>Planificación</h2><p class="mu">Cada edificio usa tus mejores piezas de un tipo, sueltas o montadas, sin gastarlas. Necesita ${R.JUEGO}: rinde lo que alcanzan ${R.JUEGO} piezas a la vez.</p>
<div class="zona"><h3>Rendimiento según las estrellas</h3><div class="rends">${[-50, -25, 0, 10, 20].map((x, i) => `<div>${i + 1}★<b class="${x < 0 ? "mal" : x ? "bien" : ""}">${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(x)}%</b></div>`).join("")}</div></div>
` + Object.entries(R.EDIFICIOS).map(([k, e]) => {
        const [l, s, r, m] = R.piezaDe(S, k), mx = R.efectos(S, k, e.tope), pl = piezasDe(k), g = l ? Math.ceil(l / 5) : 0;
        const sube = r >= e.tope ? "Al máximo." : k === "planta" ? (g < 3 ? `Para crear naves de nivel ${R.MATERIAS[g].rango}: ${R.motores(S, g)} de ${R.JUEGO} motores de ese nivel o más.` : "Al máximo.") : l ? `Para mejorar: ${m} de ${R.JUEGO} ${pl} que rindan más.` : `Tienes ${m} de ${R.JUEGO}.`;
        return `<div class="fila pot">${imgP(e.t, l || 1)}<div><h3>${e.n}</h3><small>${e.d}${k === "escudo" ? `. Gasta ${R.gastoEscudo(S)} de plasma por hora` : ""}</small><p>${l ? `<b>${R.JUEGO} ${pl} N${l}</b> ${k === "planta" ? "o más" : est(s) + " o mejores"}` : `Faltan ${pl}: funciona al mínimo`}<br><small>${sube}${k === "planta" ? " Aquí las estrellas no cuentan." : ""}</small></p><dl>${R.efectos(S, k, r).map(([n, v], i) => `<div><dt>${n}</dt><dd><b>${v}</b> <small>(tope ${String(mx[i][1]).replace("hasta nivel ", "")})</small></dd></div>`).join("")}</dl></div></div>`;
      }).join("") + `<p class="mu">El puesto de mando no necesita piezas: puedes enviar todas las misiones que quieras. El tope es el que dan ${R.JUEGO} piezas de nivel 15 y 5★.</p>`;
    },
    planta() {
      const E3 = ["carguero", "explorador", "acorazado"];
      return `<h2>Planta de procesamiento</h2><p class="mu">Elige qué nave quieres: su contenedor está listo al momento. El nivel dentro del grupo y las estrellas salen al azar. Necesitas ${R.JUEGO} motores del mismo grupo de niveles, o de uno superior.</p>
<div class="ops">${E3.map(k => btn("tipo", k, R.NAVES[k].n, { on: V.k === k })).join("")}</div>
<p>${R.NAVES[V.k].d}. Bahía: ${R.ocupadas(S, V.k)} de ${R.bahia(S, V.k)}.</p>
${S.cont.length ? `<div class="zona"><h3>${uno(S.cont.length, "contenedor listo", "contenedores listos")}</h3><p>${E3.map(k => [S.cont.filter(c => c.k === k).length, k]).filter(x => x[0]).map(([n, k]) => uno(n, "de " + R.NAVES[k].n.toLowerCase(), "de " + R.NAVES[k].pl.toLowerCase())).join(" · ")}</p>${btn("abrir", "", S.cont.length === 1 ? "Abrir" : "Abrir todos", { p: 1 })}</div>` : ""}
${R.MATERIAS.map((m, g) => { const no = R.puedeCrear(S, V.k, g), mx = R.maxCrear(S, V.k, g); return `<div class="fila cont"><img src="img/${V.k}-${g}.webp" alt="" width="84" height="84"><div><h3>Contenedor de nivel ${m.rango}</h3><small>Cuesta ${F(m.coste)} de ${m.n.toLowerCase()}. Tienes ${F(S.mat[g])}. Motores: ${Math.min(R.JUEGO, R.motores(S, g))} de ${R.JUEGO}.</small></div><div class="ops">${btn("crear", g + "-1", no || "Crear 1", { p: !no, no })}${no ? "" : btn("crear", g + "-10", "Crear 10", { no: mx < 10 }) + btn("crear", g + "-100", `Máximo (${mx})`)}</div></div>`; }).join("")}
<details><summary>Probabilidades</summary><p>Estrellas: ${R.PESOS.map((p, i) => `${i + 1}★ ${(p / 2.1).toFixed(1).replace(".", ",")}%`).join(" · ")}. El nivel usa los mismos pesos, del más bajo al más alto del grupo.</p></details>`;
    },
    flota() {
      const esp = { rescate: 1, hallazgo: 2 }[V.bah], todas = esp ? R.enBahia(S, esp) : S.naves.filter(h => h.k === V.bah && !h.r), hs = todas.slice().sort((a, b) => valia(b) - valia(a)), n = R.montables(S), libres = R.principales(S).some(h => R.tieneNave(h));
      const tabs = Object.entries(R.NAVES).map(([k, x]) => btn("bahia", k, `${x.pl}<small>${R.ocupadas(S, k)}/${R.bahia(S, k)}</small>`, { on: V.bah === k })).join("") + btn("bahia", "rescate", `Rescate 🛟<small>${R.enBahia(S, 1).length}/10</small>`, { on: V.bah === "rescate" }) + btn("bahia", "hallazgo", `Hallazgos 🛸<small>${R.enBahia(S, 2).length}/10</small>`, { on: V.bah === "hallazgo" });
      const mt = V.mt.map(x => x ? x.split("-").map(Number) : null), va = mt.map((x, i) => x ? R.valor(i, ...x) : 0), full = mt.every((x, i) => x && R.cuantasHay(S, i, ...x));
      let c = "";
      if (V.bah === "caza") c = `<div class="ops">${btn("mejorflota", "", "Ensamblar la mejor flota", { p: 1, no: n <= 0 && !libres })}${btn("montar", 100, n > 0 ? `Ensamblar todos (+${n})` : "Ensamblar todos", { no: n <= 0 })}${btn("desmontartodos", "", "Desmontar todos", { no: !libres })}${btn("nombres", "", "Personalizar nombres")}</div>
<details data-d="montar" class="zona"><summary>Montar nave pieza a pieza</summary>${R.PIEZAS.map((p, i) => { const o = R.orden(S, i); return `<select data-mt="${i}" id="mt${i}" class="ancho" aria-label="${p}"><option value="">${p}</option>${o.slice(0, 40).map((x, j) => `<option value="${x.l}-${x.s}" ${V.mt[i] === x.l + "-" + x.s ? "selected" : ""}>${j ? "" : "🏆 Mejor: "}N${x.l} ${"★".repeat(x.s)} · ${F(x.v)}${i > 2 ? "%" : ""} (x${x.n})</option>`).join("")}</select>`; }).join("")}<p class="mu">Ataque ${F(va[1])} · vida ${F(va[2])} · esquive ${F(va[3])}% · velocidad ${F(va[0])} · escaneo ${F(va[4])}%</p><div class="ops">${btn("montarcon", "", R.ocupadas(S, "caza") >= 100 ? "Flota llena (100)" : "Montar caza", { p: full, no: !full || R.ocupadas(S, "caza") >= 100 })}${btn("mtmejor", "", "Elegir las mejores")}</div></details>`;
      else if (esp) c = `<p class="mu">${esp === 1 ? "Cazas rescatados en exploraciones y combates por tus flotillas completas y sin averías." : "Naves de élite ganadas en los hallazgos. Si la bahía está llena, no puedes lanzar más."} No ocupan sitio entre tus 100 cazas y pueden volar en misiones.${esp === 1 && S.rp.length ? ` <b class="mal">${uno(S.rp.length, "caza espera", "cazas esperan")} un hueco.</b>` : ""}</p><div class="ops">${btn("desbahias", "", "Desmontar bahías", { no: !S.naves.some(h => h.r && R.tieneNave(h)) })}</div>`;
      else c = `<p>${R.NAVES[V.bah].d}. Se crean en la planta de procesamiento.</p>${fusiones(V.bah)}`;
      return `<h2>Astillero</h2><div class="ops bahias">${tabs}</div>${c}${hs.length ? vista() + naves(hs, { a: "ver" }) : "<p>Esta bahía está vacía.</p>"}`;
    },
    piezas() {
      const t = V.pt, need = V.crl ? R.cuantas(V.crl) : 0, listo = V.crl && V.cr.length === need, puede = Math.floor(S.esc / R.PRECIO_CAJA), chips = [], usadas = [];
      const uso = {}; S.naves.forEach(h => { if (h.p) { const k = h.p[t].join("-"); uso[k] = (uso[k] || 0) + 1; } });
      for (let l = 15; l; l--) for (let s = 5; s; s--) {
        const n = R.cuantasHay(S, t, l, s), u = uso[l + "-" + s] || 0; if (!n && !u) continue;
        const sel = V.crl === l ? V.cr.filter(x => x === s).length : 0;
        (n ? chips : usadas).push(`<button class="ch${n ? "" : " us"}" data-a="crisol" data-v="${l}-${s}" ${sel ? 'aria-pressed="true"' : ""} ${!n || l >= 15 || sel >= n ? "disabled" : ""}>${imgP(t, l)}N${l} ${est(s)} <b>${F(n + u)}</b>${u ? ` <small>(${u} en uso)</small>` : ""}${sel ? ` <small>(${sel} sel.)</small>` : ""}</button>`);
      }
      const res = listo ? R.estrellas(V.cr.map(s => ({ s }))) : 0, af = new Set(V.af), v = R.verFusion(S, V.af, V.fest, V.fmez), ck = (a, x, on, n) => `<label><input type="checkbox" data-a="${a}" data-v="${x}" ${on ? "checked" : ""} aria-label="${n}"></label>`, N14 = Array.from({ length: 14 }, (_, i) => i + 1);
      return `<h2>Piezas</h2><div class="zona caja compacta"><img src="img/contenedor-0.webp" alt="" width="84" height="84"><div><h3>${uno(S.cajas, "contenedor", "contenedores")}</h3><small>Próximo reparto en <span data-r="${R.reparto(S)}"></span> (+${R.insignia(S).n})</small><div class="ops">${btn("abrirp", 1, "Abrir 1", { p: 1, no: !S.cajas })}${btn("abrirp", 10, "Abrir 10", { no: S.cajas < 10 })}${btn("abrirp", 1e9, "Abrir todos", { no: !S.cajas })}</div></div><div class="ops todo">${btn("comprar", 10, "Canjear 1.000 escombros (+10)", { no: puede < 10 })}${btn("comprar", 1e9, puede ? `Canjear todos (+${F(puede)})` : "Canjear todos", { no: !puede })}</div></div>
<details data-d="auto" class="zona"><summary>Fusión automática <small>(${uno(V.af.length, "casilla marcada", "casillas marcadas")})</small></summary>
<div class="ops marcas">${[1, 2, 3, 4, 5].map(s => `<label><input type="checkbox" data-a="fest" data-v="${s}" ${V.fest.includes(s) ? "checked" : ""}> ${s}★</label>`).join("")}</div><label class="marca"><input type="checkbox" data-a="fmez" data-v="" ${V.fmez ? "checked" : ""}> Aprovechar sobrantes mezclando estrellas</label>
<p>${v.n ? `Fusiones: <b>${F(v.n)}</b>. Escombros: <b>+${F(v.esc)}</b>.${v.cabe ? "" : ' <b class="mal">No caben todos en el almacén: el resto se pierde.</b>'}` : "No hay fusiones posibles con lo marcado."}</p>${btn("fauto", "", "Fusionar lo marcado", { p: v.n, no: !v.n })}
<table class="af"><thead><tr><th>${ck("aftodo", "", af.size >= 70, "Marcar todo")}</th>${R.PIEZAS.map((p, i) => `<th><img src="img/pieza-${i}-0.webp" alt="${p}" width="26" height="26">${ck("afcol", i, N14.every(l => af.has(i + "-" + l)), "Toda la columna de " + p)}</th>`).join("")}</tr></thead><tbody>${N14.map(l => `<tr><th>N${l}${ck("affila", l, [0, 1, 2, 3, 4].every(i => af.has(i + "-" + l)), "Todo el nivel " + l)}</th>${R.PIEZAS.map((p, i) => { const n = R.fusionesPosibles(S, i, l, V.fest, V.fmez); return `<td class="${n ? "" : "mu"}"><label><input type="checkbox" data-a="afcel" data-v="${i}-${l}" ${af.has(i + "-" + l) ? "checked" : ""} aria-label="${p} de nivel ${l}"> ${n ? `<b>${F(n)}</b>` : "·"}</label></td>`; }).join("")}</tr>`).join("")}</tbody></table></details>
<div class="tipos">${R.PIEZAS.map((n, i) => `<button data-a="tpieza" data-v="${i}" aria-pressed="${t === i}">${imgP(i, 1)}${n}</button>`).join("")}</div>
<p class="mu">Toca piezas del mismo nivel para fusionarlas: 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14.</p><div class="chips">${chips.join("") || "No tienes piezas sueltas de este tipo."}</div>${usadas.length ? `<h3>Todas en uso</h3><div class="chips">${usadas.join("")}</div>` : ""}
${V.crl ? fijo(`<div class="fpt"><b>Fusión: ${V.cr.length} de ${need} piezas</b><small>${V.cr.map(s => `N${V.crl} ${s}★`).join(" + ")}${listo ? ` → <b class="bien">N${V.crl + 1} ${res}★, ${dato(t, V.crl + 1, res).toLowerCase()}</b>` : ""}</small></div><div class="ops">${btn("fusionp", "", listo ? "Fusionar" : `${need - V.cr.length === 1 ? "Falta 1" : "Faltan " + (need - V.cr.length)}`, { p: listo, no: !listo })}${btn("vaciar", "", "Vaciar")}</div>`) : ""}`;
    },
    lab() {
      const g = R.insignia(S), b = R.potenciador(S), pc = x => (x * 100).toFixed(1).replace(".0", "").replace(".", ",");
      return `<h2>Laboratorio</h2><p class="mu">Usa siempre tus mejores piezas, sueltas o montadas, sin gastarlas.</p>
<div class="zona"><h3>Proyecto Insignia: ${g.n} contenedores cada 4 horas</h3><p>${g.l ? `Activo con cinco piezas de nivel ${g.l} y ${g.s}★.` : "Es el reparto base. Consigue una pieza de cada tipo, todas con el mismo nivel y estrellas, para aumentarlo."} El máximo es 96, con nivel 15 y 5★.</p></div>
<div class="zona"><h3>Potenciador de flota</h3><p>Tu mejor pieza de cada tipo da un bonus a toda la flota.</p>${R.PIEZAS.map((n, t) => { const [l, s] = R.mejorPieza(S, t); return `<div class="fila pot">${l ? imgP(t, l) : ""}<div><b>${n}</b><br><small>${l ? `Nivel ${l}, ${s}★` : "Sin piezas"}</small></div><div class="bono">+${pc(b[t])}%<small>${R.DATO[t].toLowerCase()}</small></div></div>`; }).join("")}</div>`;
    },
    obs() {
      const m = R.tanda(S), c = m.cur, act = c && S.t < c.t1, f = Math.round(R.fallo(S) * 100);
      return `<h2>Observatorio</h2><p class="mu">Cada tanda trae 10 planetas y solo puedes escanear uno. Durante 12 horas, tus misiones dan un 5% más de escombros por cada estrella del planeta, y su flota abandonada pasa a ser tuya.</p>
<div class="zona"><h3>Escáner: ${F(R.escaneoObs(S))}%</h3><p>${mejora("observatorio")} ${f ? `Cada informe tiene un ${f}% de probabilidad de equivocarse; con un escáner del 120% es exacto. Uno mejor también encuentra mejores planetas.` : "Tus informes son exactos."}</p></div>
${c ? `<div class="zona caja"><img class="mundo" src="img/mundo-${c.d}.webp" alt="" width="150" height="150"><div><h3>${R.MUNDOS[c.d]}</h3><p>${est(c.s)}</p><p>${act ? `<b class="bien">+${5 * c.s}% de escombros</b> en las misiones que regresen. <span data-q="${c.t1}"></span>.` : "Su bonus ha terminado."}</p>${c.tr ? "<small>Flota transferida: sus piezas están en Piezas.</small>" : `<div class="ops">${btn("transferir", "", `Desmontar y transferir (${F(c.fl.length * 5)} piezas)`, { p: 1 })}${btn("inv", "", V.inv ? "Ocultar inventario" : `Inventario (${c.fl.length} naves)`)}</div>`}</div></div>${V.inv && !c.tr ? `<div class="scroll inventario">${c.fl.map((h, i) => `<p><b>Nave ${i + 1}:</b> ${h.map(([l, s], t) => `${R.PIEZAS[t]} N${l} ${s}★`).join(" · ")}</p>`).join("")}</div>` : ""}` : ""}
${m.b ? `<h3>Planetas disponibles <small>Caducan en <span data-r="${m.bt}"></span></small></h3><div class="planetas">${m.b.map((p, i) => { const q = R.calidad(S, p); return `<div class="nv"><div class="ignoto" aria-hidden="true">?</div>Calidad ${f ? "estimada" : ""}<br><b>${R.CALIDAD[q - 1]}</b> (${q})${btn("escanear", i, "Escanear", { p: 1 })}</div>`; }).join("")}</div>` : m.cad ? `<div class="zona"><h3>Los planetas han caducado</h3><p>Pasaron 12 horas sin escanear ninguno.</p>${btn("restablecer", "", "Restablecer hora de escaneo", { p: 1 })}</div>` : `<p>La próxima tanda aparecerá cuando termine el bonus actual.</p>`}`;
    },
    ligas() {
      const P = R.poder(S), i = R.liga(P), sig = R.LIGAS[i + 1], a = R.LIGAS[i][1];
      return `<div class="ligat">${imgL(i, 168)}<div><h2>${R.LIGAS[i][0]}</h2><p>Poder de flota: <b>${F(P)}</b></p>${sig ? `<div class="barra e"><i style="width:${100 * (P - a) / (sig[1] - a)}%"></i></div><small>Faltan ${F(sig[1] - P)} para ${sig[0]}</small>` : "<p>Es la liga más alta.</p>"}</div></div>
<div class="zona"><h3>${modo === "online" ? "Temporada online" : "Modo libre"}</h3><p>${modo === "online" ? `<b data-q="${S.fin}"></b> de temporada. Puntos de combate: <b>${F(S.puntos)}</b>. Al terminar recibes una insignia y empiezas de cero.` : "Tu progreso es permanente. El modo online es una partida aparte, con temporadas de 30 días, ataques e insignias."}</p>${btn("modo", "", modo === "online" ? "Volver al modo libre" : "Entrar al modo online", { p: modo === "libre" })}</div>
<h3>Todas las ligas</h3><p class="mu">Cuentan tus 100 mejores cazas con el potenciador.</p>${R.LIGAS.map((l, n) => `<div class="fila">${imgL(n, 56)}<div><b>${l[0]}</b><br><small>${n ? "Desde " + F(l[1]) + " de poder" : "Menos de " + F(R.LIGAS[1][1])}</small></div>${n === i ? '<b class="bien">Tu liga</b>' : ""}</div>`).reverse().join("")}`;
    },
    poder() {
      const [a, b, o] = R.tablaPoder(S), pc = v => F(v) + "%", sc = v => v ? R.SECTORES[v - 1] : "Ninguno", mas = o.P > a.P * 1.005 ? ` <span class="bien">(+${F((o.P / a.P - 1) * 100)}%)</span>` : "";
      const fila = (n, k, f) => `<tr><th>${n}</th>${[a, b, o].map(x => `<td>${f(x[k])}</td>`).join("")}</tr>`;
      return `<h2>Poder de flota</h2><p class="mu">Tus 100 mejores cazas. "Óptima" es la flota que podrías montar con todas tus piezas.</p><table class="pw"><thead><tr><th></th><th>Actual</th><th>Potenciada</th><th>Óptima</th></tr></thead><tbody>${fila("Naves", "n", F)}${fila("Ataque total", "atk", F)}${fila("Vida total", "hp", F)}${fila("Esquive medio", "dg", pc)}${fila("Escaneo medio", "ec", pc)}${fila("Velocidad media", "ve", F)}${fila("Velocidad mínima", "vm", F)}${fila("Sector más lejano para toda la flota", "sec", sc)}<tr class="tot"><th>Poder</th><td>${F(a.P)}</td><td>${F(b.P)}</td><td>${F(o.P)}${mas}</td></tr></tbody></table>${mas ? btn("mejorflota", "", "Ensamblar la mejor flota", { p: 1 }) : ""}`;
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
      const q = R.colaTaller(S), n = q.length, pag = Math.min(n, Math.floor(S.ale / R.REPARAR)), C = R.REPARAR;
      return `<h2>Taller</h2><p class="mu">Las naves averiadas se reparan solas y gratis, de una en una: 1 minuto en los niveles 1-5, 2 en los 6-10 y 3 en los 11-15. ${(([l, , r]) => mejora("taller") + (l ? ` Reparas un ${dec(2 * r)}% más rápido.` : ""))(R.piezaDe(S, "taller"))}</p>
${n ? `<div class="zona"><h3>${uno(n, "nave averiada", "naves averiadas")}</h3><p>La cola termina en <span data-r="${q[n - 1].t}"></span>.</p>${btn("yatodas", "", pag && pag < n ? `Reparar ${pag} de ${n}: ${F(pag * C)} aleaciones` : `Reparar todas: ${F(n * C)} aleaciones`, { p: pag, no: !pag })}<p><small>Tienes ${F(S.ale)} de ${F(R.topes(S).ale)} aleaciones. ${pag < n ? pag ? "No alcanza para todas: se repararán primero las más fuertes." : `Cada nave cuesta ${F(C)}.` : "La reparación es inmediata."}</small></p></div>${vista()}
${q.map(({ h, t }) => `<div class="fila${V.simple ? "" : " ancha"}">${ficha(h)}<div>${V.simple ? `<h3>${h.n}</h3>` : ""}${h.rep ? `En reparación. ${queda(t)}${pend(h.rep.t0, t, "e")}` : `<small>En cola: lista en <span data-r="${t}"></span></small>`}</div>${btn("ya", h.i, `Al instante: ${F(C)}`, { no: S.ale < C })}</div>`).join("")}` : "<p>Toda la flota está en buen estado.</p>"}`;
    },
    exp() {
      const m = V.ver && S.mis.find(x => x.i === V.ver); if (m && R.pendiente(S, m)) return informe(m);
      V.ver = 0; if (V.L) return preparar();
      const lanza = larga => `<div class="lanza">${Object.entries(R.MISIONES).filter(([, x]) => (x.nave !== "caza") === larga).map(([k, x]) => `<button data-a="preparar" data-v="${k}"><span aria-hidden="true">${x.ic}</span>${x.v}</button>`).join("")}</div>`, lib = k => S.naves.filter(h => h.k === k && R.lista(S, h)).length;
      return `<h2>Misiones</h2><h3>Cazas <small>${uno(lib("caza"), "libre", "libres")} · 10 a 20 min</small></h3>${lanza(false)}<h3>Naves especializadas <small>transporte, de 10 a 20 min; el resto, 1 hora</small></h3>${lanza(true)}<p class="mu">Libres: ${uno(lib("carguero"), "carguero", "cargueros")}, ${uno(lib("explorador"), "explorador", "exploradores")} y ${uno(lib("acorazado"), "acorazado", "acorazados")}. Partes de hallazgo: ${F(S.pi)} 🛸.</p>
${S.an.map((x, i) => `<div class="zona aviso"><h3>🔁 ${R.MISIONES[x.k].n}${donde(x)}: automatización terminada</h3><p>Se detuvo porque ${x.why}</p><p class="mu">${cuenta(x.a)}</p>${btn("visto", i, "Entendido")}</div>`).join("")}
${S.mis.slice().sort((a, b) => R.pendiente(S, b) - R.pendiente(S, a)).map(x => {
        const M = R.MISIONES[x.k], ya = R.pendiente(S, x), fase = x.def ? "<b class=\"bien\">🛡️ En pausa.</b> Tus naves vuelven para defender el planeta." : S.t < (x.reg || 0) && !ya ? "<b>Reanudando.</b> La flota regresa a su misión." : ya ? "<b class=\"mal\">Flota rival detectada.</b> Decide si combatir o retirarte." : S.t < x.t1 ? `<b>En camino.</b> ${queda(x.t1)}${pend(x.t0, x.t1)}` : S.t < x.tv ? `<b>${x.enc ? "Combatiendo" : { exploracion: "Explorando", transporte: "Cargando", investigacion: "Investigando" }[x.k] || "Combatiendo"}.</b> ${queda(x.tv)}${pend(x.t1, x.tv)}` : `<b>Regresando.</b> ${queda(x.t2)}${pend(x.tv, x.t2, "e")}`;
        return `<div class="zona mis"><h3>${x.au ? "🔁 " : ""}${M.ic} ${M.n}${donde(x)} <small>${uno(x.ids.length, "nave", "naves")}</small></h3><div>${fase}</div>${x.pp ? `<small>🛸 ${F(x.pp)} partes de hallazgo a bordo</small>` : ""}${x.au ? `<small>${cuenta(x.au)}</small>` : ""}${ya || x.au ? `<div class="ops">${ya ? btn("informe", x.i, "Ver informe", { p: 1 }) : ""}${x.au ? btn("detener", x.i, "Detener automatización") : ""}</div>` : ""}</div>`;
      }).join("") || "<p>No hay misiones en curso. Elige una para preparar la flota.</p>"}`;
    },
    informes() {
      return `<h2>Informes</h2><p class="mu">Tus últimas ${R.HUECOS * 3} misiones.</p>${S.inf.map(x => {
        const M = R.MISIONES[x.k], r = x.dec === "r" ? "🏳️ Retirada" : x.win ? (x.el ? `🛸 Nave de élite conseguida (${x.el}★)` : x.enc ? "🏆 Victoria" : "✅ Completada") : "💥 Derrota", f = [];
        if (x.enc) f.push(`Rival: ${uno(x.ne, "nave", "naves")}, nivel medio ${x.lv.toFixed(1).replace(".", ",")}`); else if (x.k === "exploracion") f.push("Sin flota rival");
        const g = botin(x.b); if (g) f.push("Botín: " + g); if (x.pz.length) { const z = x.pz.slice().sort((a, b) => b[1] - a[1] || b[2] - a[2]); f.push(`Piezas (${z.length}): ` + z.slice(0, 5).map(([a, l, s]) => `${R.PIEZAS[a]} N${l} ${s}★`).join(", ") + (z.length > 5 ? "…" : "")); } if (x.nv && x.nv.length) { Object.keys(R.NAVES).forEach(k => { const z = x.nv.filter(y => y[0] === k).sort((a, b) => b[1] - a[1] || b[2] - a[2]); if (z.length) f.push(`🚀 ${uno(z.length, R.NAVES[k].n.toLowerCase() + " abandonado", R.NAVES[k].pl.toLowerCase() + " abandonados")}: ` + z.slice(0, 3).map(y => `N${y[1]} ${y[2]}★`).join(", ") + (z.length > 3 ? "…" : "")); }); if (x.dc) f.push(`Bahía de rescate llena: ${uno(x.dc, "caza desmontado", "cazas desmontados")} en piezas`); if (x.dg) f.push(`Bahía llena: ${uno(x.dg, "nave convertida", "naves convertidas")} en escombros`); } if (x.pi) f.push(`Partes de hallazgo: +${x.pi}`); if (x.dev) f.push(`Partes devueltas: ${x.dev}`); if (x.cont) f.push("Contenedor de " + R.NAVES[x.cont].n.toLowerCase());
        if (x.res) f.push("🛟 Cazas rescatados: " + x.res); if (x.esp) f.push("🛟 En espera de hueco: " + x.esp); f.push("Naves averiadas: " + x.av);
        return `<div class="zona mis"><h3>${M.ic} ${M.n}${donde(x)}</h3><div><b>${r}</b> <small>hace ${T(S.t - x.t)} · ${uno(x.n, "nave", "naves")}</small></div><ul class="plano">${f.map(y => `<li>${y}</li>`).join("")}</ul>${x.log ? `<details><summary>Combate por rondas</summary><ol>${x.log.map(([a, b, c, d]) => `<li>Infliges ${F(a)} y recibes ${F(b)}. Quedan ${c} naves tuyas y ${d} rivales.</li>`).join("")}</ol></details>` : ""}</div>`;
      }).join("") || "<p>Todavía no has completado ninguna misión.</p>"}`;
    }
  };

  function recursos() {
    const t = R.topes(S), g = [["Escombros", S.esc, t.esc], ["Aleaciones", S.ale, t.ale], ["Plasma", S.plasma, t.plasma], ...R.MATERIAS.map((m, i) => [m.n, S.mat[i], t.mat])];
    $("#rec").innerHTML = g.map(([n, v, x]) => `<div><b ${v >= x && n !== "Plasma" ? 'class="mal"' : ""}>${F(v)}</b>${n}${v >= x ? " (lleno)" : ""}</div>`).join("");
  }
  function relojes() {
    document.querySelectorAll("[data-t1]").forEach(e => { e.style.width = Math.min(100, 100 * (S.t - e.dataset.t0) / (e.dataset.t1 - e.dataset.t0)) + "%"; });
    document.querySelectorAll("[data-q]").forEach(e => { e.textContent = "Quedan " + Ts(e.dataset.q - S.t); });
    document.querySelectorAll("[data-r]").forEach(e => { e.textContent = Ts(e.dataset.r - S.t); });
    const ri = $("[data-riesgo]"); if (ri) ri.textContent = Math.round(R.riesgoOla(S) * 100) + "%";
    const e = $("[data-esc]"); if (e) e.textContent = T(S.plasma / R.gastoEscudo(S) * 60);
  }
  // Aviso de ataque, visible en todas las pantallas
  function alerta() { const w = R.enemigo(S), e = $("#alerta"); e.hidden = !w || V.tab === "planeta"; if (w) e.innerHTML = `🚨 Ataque de nivel ${w.sn} en <span data-r="${w.t1}"></span>`; }
  let espera = 0, pintado = 0; const raton = matchMedia("(hover:hover) and (pointer:fine)");
  function pintar() {
    espera = 0; pintado = Date.now();
    const f = document.activeElement, foco = f && f.id && f.tagName === "SELECT" ? (raton.matches ? "#" + f.id : "") :   // en un móvil, devolver el foco volvería a abrir el menú
       f && f.dataset && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]` : "", ab = [...document.querySelectorAll("main details[open]")].map(d => d.dataset.d || "x");
    $("#rec").hidden = V.tab !== "planeta"; menu.recordar(); alerta(); recursos(); const sec = seccion(V.tab);
    $("#main").innerHTML = (sec[3] ? `<div class="sub">${sec[3].map(([k, n]) => btn("ir", k, n, { on: V.tab === k })).join("")}</div>` : "") + P[V.tab]();
    $("#modo").textContent = modo === "online" ? "Online" : "Libre";
    document.querySelectorAll("main details").forEach(d => { if (ab.includes(d.dataset.d || "x") && !(V.tab === "informes")) d.open = true; });
    $("#nav").innerHTML = SEC.map(([k, i, n]) => `<button data-a="ir" data-v="${k}" ${sec[0] === k ? 'aria-current="page"' : ""}><span aria-hidden="true">${i}</span>${n}</button>`).join("");
    relojes(); finTemporada(); if (foco && $(foco)) $(foco).focus({ preventScroll: true });
  }
  const dialogo = h => { const d = $("#dlg"); d.className = ""; d.innerHTML = `<span class="foco" tabindex="-1" autofocus></span>` + h;   // el foco no cae en ningún menú
    if (!d.open) d.showModal(); };

  const medallas = () => { try { return JSON.parse(localStorage.getItem("ff-planeta-medallas")) || []; } catch (e) { return []; } };
  function verCaza(h) {
    const v = R.datos(h), fijo = h.mis || h.rota;
    dialogo(`${imgN(h)}<h2 style="margin-top:0">${h.n}</h2><p>${v.map((x, t) => `${R.DATO[t].toLowerCase()} ${F(x)}${t > 2 ? "%" : ""}`).join(" · ")}</p>${h.p.map(([l, s], t) => `<div class="fila pot">${imgP(t, l)}<div style="text-align:left"><b>${R.PIEZAS[t]}</b><br><select data-caza="${h.i}" data-t="${t}" id="pz${t}" aria-label="Cambiar ${R.PIEZAS[t]}" ${fijo ? "disabled" : ""}><option value="">Nivel ${l}, ${s}★ · ${F(R.valor(t, l, s))}</option>${R.orden(S, t).slice(0, 30).map(x => `<option value="${x.l}-${x.s}">Nivel ${x.l}, ${x.s}★ · ${F(x.v)} (${x.n})</option>`).join("")}</select></div></div>`).join("")}${fijo ? `<p class="mu">No puedes cambiar piezas mientras está ${h.mis ? "en misión" : "averiado"}.</p>` : ""}<div class="ops" style="justify-content:center">${btn("cerrar", "", "Cerrar", { p: 1 })}${btn("desmontar", h.i, "Desmontar", { no: fijo })}</div>`);
  }
  const finTemporada = () => { if (S.online && S.t >= S.fin && !$("#dlg").open) { const i = R.liga(S.pmax); dialogo(`${imgL(i, 150)}<h2>Temporada cerrada</h2><p><b>${R.LIGAS[i][0]}</b><br>Poder máximo ${F(S.pmax)} · ${F(S.puntos)} puntos</p>${btn("temporada", "", "Recoger insignia y empezar otra", { p: 1 })}`); } };
  const A = {
    ir(v) { if (v === "exp" && V.tab === "exp") { V.L = null; V.ver = 0; } A.vaciar(); V.tab = v; pintar(); scrollTo(0, 0); return 1; },
    edificio(k) { A.ir({ mando: "exp", escudo: "plan", planta: "planta", astillero: "flota", taller: "taller", observatorio: "obs" }[k]); return 1; },
    veralerta() { return A.ir("planeta"); },
    escudo() { R.escudo(S, !S.escudoOn); },
    tipo(k) { V.k = k; }, crear(v) { const [g, n] = v.split("-").map(Number), c = R.crear(S, V.k, g, n); if (c) avisar(c === 1 ? "Contenedor listo para abrir." : `${c} contenedores listos para abrir.`); },
    abrir() {
      const hs = S.cont.slice().map(c => R.abrir(S, c.i)).filter(Boolean).sort((a, b) => b.l - a.l || b.s - a.s); if (!hs.length) return;
      dialogo(`${hs.length === 1 ? grande(hs[0]) : ""}<h2 style="margin-top:0">${hs.length === 1 ? `${R.NAVES[hs[0].k].n} de nivel ${hs[0].l}` : hs.length + " naves obtenidas"}</h2>${hs.length === 1 ? `<p>${est(hs[0].s)}</p>` : `${hs.length > 10 ? "<p>Estas son las 10 mejores.</p>" : ""}<div class="naves">${hs.slice(0, 10).map(h => `<div class="nv">${imgN(h)}${R.NAVES[h.k].n}<br>Nivel ${h.l}<br>${est(h.s)}</div>`).join("")}</div>`}<div class="ops" style="justify-content:center">${btn("cerrar", "", "Añadir a la flota", { p: 1 })}</div>`);
    },
    bahia(k) { V.bah = k; },
    montar(n) { avisar(`Cazas ensamblados: ${R.montar(S, +n)}.`); },
    mejorflota() { const a = R.poder(S); R.mejorFlota(S); const b = R.poder(S); avisar(b > a ? `Poder de flota: de ${F(a)} a ${F(b)}.` : "Ya tenías la mejor flota posible."); },
    desmontartodos() { const n = R.principales(S).filter(h => R.tieneNave(h)).length; dialogo(`<h2 style="margin-top:0">¿Desmontar ${uno(n, "caza", "cazas")}?</h2><p>Sus piezas volverán a Piezas. Los que están en misión, averiados o en las bahías no se tocan.</p><div class="ops" style="justify-content:center">${btn("desmontarsi", "", "Desmontar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    desbahias() { const n = S.naves.filter(h => h.r && R.tieneNave(h)).length; dialogo(`<h2 style="margin-top:0">¿Desmontar las bahías?</h2><p>${uno(n, "nave rescatada o de élite pasará", "naves rescatadas y de élite pasarán")} a ser piezas.</p><div class="ops" style="justify-content:center">${btn("desbahiassi", "", "Desmontar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    desbahiassi() { $("#dlg").close(); avisar(`Naves desmontadas: ${R.desmontarBahias(S)}. Sus piezas están en Piezas.`); },
    incorporar(i) { avisar(R.incorporar(S, +i) ? "Nave incorporada a la flota principal." : "Tu flota principal está llena: desmonta una nave para hacer sitio."); },
    montarcon() { const h = R.montarCon(S, V.mt.map(x => x.split("-").map(Number))); V.mt = ["", "", "", "", ""]; if (h) avisar(`${h.n} montado.`); },
    mtmejor() { V.mt = R.PIEZAS.map((_, t) => { const x = R.orden(S, t)[0]; return x ? x.l + "-" + x.s : ""; }); },
    nombres() { const hs = R.principales(S); dialogo(`<h2 style="margin-top:0">Nombres por posición</h2><p class="mu">Cada nombre se aplica a la nave que ocupe ese puesto. Si lo dejas vacío, conserva el suyo.</p><div class="nombres">${Array.from({ length: 100 }, (_, i) => `<label>${i + 1}<input maxlength="24" data-nom="${i}" value="${S.sn[i] || ""}" placeholder="${hs[i] ? hs[i].n : "Sin nave"}"></label>`).join("")}</div><div class="ops pegado">${btn("nombresno", "", "Borrar todos")}${btn("cerrar", "", "Cerrar", { p: 1 })}</div>`); },
    nombresno() { S.sn = []; $("#dlg").close(); avisar("Nombres por posición borrados."); },
    desmontarsi() { $("#dlg").close(); const l = R.principales(S).filter(h => R.desmontar(S, h.i)).length; avisar(`Cazas desmontados: ${l}. Sus piezas están en Piezas.`); },
    abrirp(n) { const a = R.abrirCajas(S, +n).sort((x, y) => y[1] - x[1] || y[2] - x[2]); if (!a.length) return; dialogo(`<h2 style="margin-top:0">${a.length === 1 ? "Pieza obtenida" : F(a.length) + " piezas obtenidas"}</h2>${a.length > 10 ? "<p>Estas son las 10 mejores.</p>" : ""}<div class="naves">${a.slice(0, 10).map(([t, l, s]) => `<div class="nv">${imgP(t, l)}${R.PIEZAS[t]}<br>Nivel ${l}<br>${est(s)}</div>`).join("")}</div><div class="ops" style="justify-content:center">${btn("cerrar", "", "Guardar", { p: 1 })}${btn("abrirp", 10, "Abrir 10 más", { no: S.cajas < 10 })}</div>`); },
    comprar(n) { avisar(`Contenedores comprados: ${R.comprarCajas(S, +n)}.`); },
    tpieza(t) { V.pt = +t; V.cr = []; V.crl = 0; },
    crisol(v) { const [l, s] = v.split("-").map(Number); if (V.crl !== l || V.cr.length >= R.cuantas(l)) { V.crl = l; V.cr = []; } V.cr.push(s); },
    vaciar() { V.cr = []; V.crl = 0; },
    fusionp() { const e = S.esc, s = R.fusionarPiezas(S, V.pt, V.crl, V.cr); if (s) avisar(`${R.PIEZAS[V.pt]} de nivel ${V.crl + 1} con ${s}★. Escombros: +${F(S.esc - e)}.`); A.vaciar(); },
    fmez() { V.fmez = !V.fmez; },
    fest(s) { s = +s; V.fest = V.fest.includes(s) ? V.fest.filter(x => x !== s) : V.fest.concat(s).sort(); },
    afcel(k) { V.af = V.af.includes(k) ? V.af.filter(x => x !== k) : V.af.concat(k); },
    grupo(ks) { const todo = ks.every(k => V.af.includes(k)); V.af = todo ? V.af.filter(k => !ks.includes(k)) : [...new Set(V.af.concat(ks))]; },
    affila(l) { A.grupo([0, 1, 2, 3, 4].map(t => t + "-" + l)); }, afcol(t) { A.grupo(Array.from({ length: 14 }, (_, i) => t + "-" + (i + 1))); },
    aftodo() { A.grupo(Array.from({ length: 70 }, (_, i) => i % 5 + "-" + (Math.floor(i / 5) + 1))); },
    fauto() { const e = S.esc, n = R.fusionMarcada(S, V.af, V.fest, V.fmez); A.vaciar(); avisar(n ? `Fusiones: ${F(n)}. Escombros: +${F(S.esc - e)}.` : "No hay fusiones posibles con lo marcado."); },
    desmontar(i) { R.desmontar(S, +i); $("#dlg").close(); avisar("Caza desmontado. Sus piezas están en Piezas."); },
    atacar(i) { const r = R.atacar(S, +i); if (r) avisar(`${r.gana ? "Victoria" : "Derrota"}. Puntos: ${r.pts < 0 ? "" : "+"}${F(r.pts)}. ${r.esc ? `Botín: ${F(r.esc)} escombros y ${F(r.ale)} aleaciones. ` : ""}Naves averiadas: ${r.av}. Escudo bloqueado 4 h.`); },
    modo() { dialogo(modo === "online" ? `<h2 style="margin-top:0">¿Volver al modo libre?</h2><p>Tu temporada sigue en marcha y podrás retomarla.</p><div class="ops" style="justify-content:center">${btn("cambiar", "libre", "Volver", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>` : `${imgL(1, 120)}<h2>Modo online</h2><p>Es una partida aparte de 30 días de juego. Empiezas de cero y tu partida libre no se toca. Por ahora los rivales son simulados.</p><div class="ops" style="justify-content:center">${btn("cambiar", "online", "Entrar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    cambiar(m) { guardar(); $("#dlg").close(); cargar(m); },
    temporada() { const m = medallas(); m.unshift({ P: S.pmax, pts: S.puntos, f: Date.now() }); try { localStorage.setItem("ff-planeta-medallas", JSON.stringify(m)); } catch (e) { /* sin almacenamiento */ } S = R.nuevo(true); V = { ...vista0(), tab: "medallas" }; $("#dlg").close(); },
    simple() { V.simple = !V.simple; V.xo = 0; },
    renombrar(i) { const h = S.naves.find(x => x.i === +i); if (h) dialogo(`<h2 style="margin-top:0">Renombrar nave</h2><input id="nombre" maxlength="24" value="${h.n}" aria-label="Nombre de la nave"><div class="ops" style="justify-content:center">${btn("nombrar", h.i, "Guardar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    nombrar(i) { if (R.renombrar(S, +i, $("#nombre").value)) $("#dlg").close(); },
    piezasde(i) { const h = S.naves.find(x => x.i === +i); if (h) verCaza(h); },
    restablecer() { R.restablecer(S); },
    escanear(i) { const p = R.tanda(S).b[+i]; if (p) dialogo(`<h2 style="margin-top:0">¿Escanear este planeta?</h2><p>Se revelarán su aspecto y sus estrellas. Los otros nueve se perderán.</p><div class="ops" style="justify-content:center">${btn("revelar", i, "Escanear", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    revelar(i) { const c = R.escanear(S, +i); V.inv = false; if (c) dialogo(`<img class="mundo" src="img/mundo-${c.d}.webp" alt="" width="220" height="220"><h2>${R.MUNDOS[c.d]}</h2><p style="font-size:26px">${est(c.s)}</p><p>+${5 * c.s}% de escombros durante 12 horas y una flota de ${c.fl.length} naves.</p>${btn("cerrar", "", "Continuar", { p: 1 })}`); },
    transferir() { avisar(`${F(R.transferir(S))} piezas transferidas. Están en Piezas.`); V.inv = false; }, inv() { V.inv = !V.inv; },
    ver(i) { const h = S.naves.find(x => x.i === +i); if (!h) return; if (!V.simple) { V.xo = V.xo === h.i ? 0 : h.i; return; } const d = { acorazado: ["Poder", R.fuerza(h)], carguero: ["Carga por viaje", dec(R.carga(h)) + " de plasma o aleaciones"], explorador: ["Escaneo", F(R.explora(h)) + "% en 🔎 y " + F(R.escaneo(h)) + "% en ⚔️"] }[h.k]; if (h.p) return verCaza(h); dialogo(`${grande(h)}<h2 style="margin-top:0">${R.NAVES[h.k].n} de nivel ${h.l}</h2><p>${est(h.s)}</p><p>${d[0]}: ${typeof d[1] === "string" ? d[1] : F(d[1])}</p><div class="ops" style="justify-content:center">${btn("cerrar", "", "Cerrar", { p: 1 })}${btn("desguazar", h.i, `Desguazar por ${F(R.precioDesguace(h))} escombros`, { no: h.mis || h.rep })}</div>`); },
    desguazar(i) { R.desguazar(S, +i); $("#dlg").close(); }, cerrar() { $("#dlg").close(); },
    yatodas() { avisar(`Naves reparadas al instante: ${R.repararYaTodas(S)}.`); }, ya(i) { R.repararYa(S, +i); },
    fusionar(l) { const h = R.fusionar(S, V.bah, +l); if (h) avisar(`${R.NAVES[h.k].n} de nivel ${h.l} con ${h.s}★ añadido a la flota.`); }, fustodo() { avisar(`Fusiones hechas: ${R.fusionarTodo(S, V.bah)}.`); },
    preparar(k) { V.L = { k, sn: k === "transporte" ? 1 : V.ult[k] || 1, fl: [], carg: V.carg }; pintar(); scrollTo(0, 0); return 1; },
    salir() { V.L = null; }, carga(k) { V.L.carg = V.carg = k; },
    mejores() { V.L.fl = R.mejores(S, V.L.k, V.L.sn); }, flotilla() { V.L.fl = R.flotilla(S, V.L.k, V.L.sn, V.L.fl); }, deshacer() { V.L.fl = []; },
    quitar(v) { const [a, i] = v.split("-").map(Number); V.L.fl[a].s = V.L.fl[a].s.filter(x => x !== i); },
    poner(i) { const fl = V.L.fl, u = fl[fl.length - 1]; if (u && u.s.length < 10) u.s.push(+i); else fl.push({ s: [+i], f: 0 }); },
    lanzar(v) { const L = V.L; if (!R.lanzar(S, L.k, L.sn, L.fl, { carg: L.carg, au: v ? { c: 0 } : 0 })) return; V.ult[L.k] = L.sn; V.L = null; pintar(); scrollTo(0, 0); avisar(v ? "Misión en camino. Se repetirá sola." : "Misión en camino."); return 1; },
    informe(i) { V.ver = +i; pintar(); scrollTo(0, 0); return 1; }, cerrarinforme() { V.ver = 0; },
    combatir(i) { if (R.combatir(S, +i)) avisar("Combate en marcha. El resultado llegará con la flota."); V.ver = 0; pintar(); scrollTo(0, 0); return 1; },
    retirarse(i) { if (R.retirarse(S, +i)) avisar("Tu flota regresa sin combatir."); V.ver = 0; pintar(); scrollTo(0, 0); return 1; },
    detener(i) { R.detener(S, +i); }, visto(i) { S.an.splice(+i, 1); },
    reiniciar() { dialogo(`<h2 style="margin-top:0">¿Empezar de cero?</h2><p>Se borrará el progreso de este prototipo. Tu partida de Fusion Fleet no se toca.</p><div class="ops" style="justify-content:center">${btn("borrar", "", "Borrar y empezar")}${btn("cerrar", "", "Seguir jugando", { p: 1 })}</div>`); },
    borrar() { S = R.nuevo(modo === "online"); V = vista0(); $("#dlg").close(); }
  };
  // Botones de la cabecera (menu.js)
  const menu = Menu({
    S: () => S, V: () => V, modo: () => modo, btn, F, imgL, dialogo, avisar, guardar, medallas,
    pantalla: () => V.tab === "exp" && V.ver ? "informe" : V.tab === "exp" && V.L ? "preparar" : V.tab,
    reemplazar(s, t) { S = s; V = { ...vista0(), ult: V.ult, lx: V.lx, l0: V.l0 }; R.avanzar(S, Math.max(0, Date.now() - t) / 60000); ultimo = Date.now(); pintar(); guardar(); scrollTo(0, 0); }
  });
  Object.assign(A, menu.acciones);
  const actuar = e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; if (!A[b.dataset.a](b.dataset.v)) pintar(); guardar(); };

  function latido() {
    const n = Date.now(), dt = (n - ultimo) / 1000; ultimo = n;
    if (dt < 5) S.vis = S.t;
    const c = R.avanzar(S, dt / 60);
    if (c || V.tab === "planeta" && n - pintado > 300000) { espera = espera || n; guardar(); }   // la luz del planeta cambia con la hora
    // Con un menú de selección abierto no se redibuja (se cerraría), salvo que lleve un minuto esperando
    const f = document.activeElement, elige = f && f.tagName === "SELECT" && f.closest("main");
    if (espera && (!elige || n - espera > 60000)) pintar(); else { recursos(); relojes(); finTemporada(); }
  }
  function cargar(m, d) {
    let g = d && d.S ? d : null; modo = m;
    if (!g) try { g = JSON.parse(localStorage.getItem(CLAVES[m])); } catch (e) { /* partida ilegible */ }
    S = g && g.S && g.S.v === 1 ? R.completar(g.S) : R.nuevo(m === "online"); V = { ...vista0(), ...(g && g.V) };
    if (!P[V.tab]) V.tab = "planeta"; if (!V.ult) V.ult = {}; if (V.L && !R.MISIONES[V.L.k]) V.L = null; if (V.bah === undefined) V.bah = "caza";
    if (g && g.real) R.avanzar(S, Math.max(0, Date.now() - g.real) / 60000);
    ultimo = Date.now(); menu.aplicar(); pintar(); guardar(); scrollTo(0, 0);
  }
  function empezar(d) {
    let m = d && d.modo; if (!m) try { m = localStorage.getItem("ff-planeta-modo"); } catch (e) { /* sin almacenamiento */ }
    cargar(CLAVES[m] ? m : "libre", d);
    document.addEventListener("click", e => { if (e.target.closest("button,select,summary,input,[data-a]")) $("#aviso").classList.remove("on"); }, true);   // los avisos se van al tocar cualquier botón
    document.addEventListener("click", actuar);
    document.addEventListener("change", e => { const x = e.target.dataset; if (e.target.id === "sector" && V.L) { V.L.sn = +e.target.value; pintar(); guardar(); return; } if (x.ins !== undefined) { V.L.fl[+x.ins].f = +e.target.value; pintar(); return; } if (x.mt !== undefined) { V.mt[+x.mt] = e.target.value; pintar(); return; } if (x.nom !== undefined) { R.nombrePuesto(S, +x.nom, e.target.value); pintar(); guardar(); return; } if (!x.caza || !e.target.value) return; const [l, s] = e.target.value.split("-").map(Number); R.cambiarPieza(S, +x.caza, +x.t, l, s); const h = S.naves.find(n => n.i === +x.caza); if (h) verCaza(h); pintar(); guardar(); });
    document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-a]")) { e.preventDefault(); actuar(e); } });
    $("#dlg").addEventListener("click", e => { if (e.target === e.currentTarget && e.target.className === "menu") e.target.close(); });
    $("#dlg").addEventListener("cancel", e => { if (S.online && S.t >= S.fin) e.preventDefault(); });
    setInterval(latido, 1000); setInterval(guardar, 10000);
  }
  // Instalable y sin conexión cuando se juega desde su propia web
  if (!window.claude && location.protocol === "https:" && "serviceWorker" in navigator) {
    const antes = navigator.serviceWorker.controller, t0 = Date.now();
    navigator.serviceWorker.register("sw.js").catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!antes) return; if (Date.now() - t0 < 10000) { guardar(); location.reload(); } else avisar("Hay una versión nueva. Se abrirá la próxima vez que entres."); });
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S, V, modo, real: Date.now() }));
  if (hot && hot.ready) hot.ready(empezar); else empezar(hot && hot.data);
}
