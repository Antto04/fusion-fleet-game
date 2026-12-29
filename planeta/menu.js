/* Botones de la cabecera, heredados de Fusion Fleet: ayuda, consejos, guardado, ajustes de color y perfil.
   app.js le pasa un juego (g) con acceso a la partida y a las utilidades de la interfaz. */
{
  const R = Reglas, SELLO = "CosmosColony-sello-v1", COPIAS = 3;
  // SHA-256 y HMAC de Fusion Fleet: detectan archivos dañados o retocados
  function sha(b){const k=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];let h=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];const l=b.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n);m.set(b);m[l]=128;const dv=new DataView(m.buffer);dv.setUint32(n-8,Math.floor(l*8/4294967296));dv.setUint32(n-4,(l*8)>>>0);const w=new Uint32Array(64),R=(x,c)=>(x>>>c)|(x<<(32-c));for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+4*i);for(let i=16;i<64;i++){const a=w[i-15],c=w[i-2];w[i]=(w[i-16]+(R(a,7)^R(a,18)^(a>>>3))+w[i-7]+(R(c,17)^R(c,19)^(c>>>10)))>>>0}let[a,b2,c,d,e,f,g,q]=h;for(let i=0;i<64;i++){const t1=(q+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+k[i]+w[i])>>>0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&b2)^(a&c)^(b2&c)))>>>0;q=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b2;b2=a;a=(t1+t2)>>>0}const v=[a,b2,c,d,e,f,g,q];h=h.map((x,i)=>(x+v[i])>>>0)}const r=new Uint8Array(32),o2=new DataView(r.buffer);h.forEach((x,i)=>o2.setUint32(4*i,x));return r}
  function hmac(key,msg){const te=new TextEncoder();let kb=te.encode(key);if(kb.length>64)kb=sha(kb);const ip=new Uint8Array(64),op=new Uint8Array(64);for(let i=0;i<64;i++){const x=kb[i]||0;ip[i]=x^54;op[i]=x^92}const mb=te.encode(msg),a=new Uint8Array(64+mb.length);a.set(ip);a.set(mb,64);const ih=sha(a),c=new Uint8Array(96);c.set(op);c.set(ih,64);return[...sha(c)].map(x=>x.toString(16).padStart(2,"0")).join("")}
  const leer = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k)); return x === null ? d : x; } catch (e) { return d; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const limpio = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const HEX = v => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null;

  // Ayuda de cada pantalla
  const AYUDA = {
    planeta: ["Tu planeta", "<p>Toca un edificio para abrir su pantalla. El número junto a su nombre es el nivel de las piezas que lo mejoran. Al mejorarlos, el paisaje se llena de vida y el cielo se despeja; la luz cambia con la hora de tu dispositivo.</p><p>El <b>escudo</b> gasta plasma mientras está encendido. Con él encendido, ningún ataque te afecta. Atacar a un rival lo apaga durante 4 horas.</p><p><b>Ataques:</b> sin escudo, cada 5 minutos se sortea si viene una flota enemiga, y la probabilidad sube un 1% cada vez. De media, llega una por hora. Tu mejor electrónica, montada o suelta, la escanea. Puede ser de cualquier nivel, aunque las altas son raras. Defienden tus cazas y acorazados libres, y también los que estén en misiones automáticas y lleguen a tiempo: después las reanudan. Aún puedes encender el escudo mientras se acerca.</p>"],
    plan: ["Planificación", "<p>Los edificios no tienen niveles: los mejoran tus piezas de un tipo, sueltas o montadas, sin gastarlas.</p><p>Hacen falta 5 piezas y cuenta la quinta mejor. Las estrellas suben o bajan el rendimiento, salvo en la planta, que solo mira el nivel.</p>"],
    flota: ["Astillero", "<p>Cada bahía guarda 100 naves de su tipo. Las de rescate y hallazgos guardan 10 cada una, aparte de las 100.</p><p>Los <b>cazas</b> se montan con cinco piezas. <b>Cargueros, exploradores y acorazados</b> son naves enteras: se crean en la planta y se fusionan con otras del mismo nivel.</p><p>Toca una nave para ver sus opciones.</p>"],
    piezas: ["Piezas", "<p>Los contenedores traen piezas al azar. Recibes un reparto cada 4 horas y puedes canjear 100 escombros por cada contenedor extra.</p><p>Fusiona piezas del mismo tipo y nivel para subirlas: 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14. Sus estrellas deciden las del resultado.</p><p>La <b>fusión automática</b> une de golpe lo que marques en la tabla y solo usa piezas sueltas.</p>"],
    taller: ["Taller", "<p>Las naves vencidas vuelven averiadas, no se pierden. Se reparan solas y gratis, de una en una.</p><p>Cinco buenos chasis acortan la espera. Si tienes prisa, 100 aleaciones reparan una nave al instante.</p>"],
    planta: ["Planta de procesamiento", "<p>Convierte materia en contenedores de cargueros, exploradores y acorazados. Eliges el tipo; el nivel dentro del grupo y las estrellas salen al azar.</p><p>Cada grupo de niveles (1-5, 6-10 y 11-15) usa su propia materia y pide 5 motores de ese grupo o superior.</p>"],
    lab: ["Laboratorio", "<p><b>Proyecto Insignia:</b> cinco piezas, una de cada tipo, con el mismo nivel y estrellas aumentan los contenedores de cada reparto, que llega cada 4 horas.</p><p><b>Potenciador de flota:</b> tu mejor pieza de cada tipo da un bonus a toda la flota. Todo se calcula solo y no gasta piezas.</p>"],
    exp: ["Misiones", "<p><b>Cazas</b> (de 10 a 20 minutos): exploración, combate y hallazgo.</p><p><b>Naves especializadas:</b> los cargueros transportan (de 10 a 20 minutos); los exploradores investigan y los acorazados asedian (1 hora). Un asedio tiene los mismos rivales que un combate, pero al ganar los escombros se multiplican por 10.</p><p>Puedes tener todas las misiones que quieras a la vez.</p>"],
    preparar: ["Preparar misión", "<p>Elige sector y naves. Las naves deben alcanzar la velocidad del sector; los exploradores, su nivel. El transporte no depende del sector.</p><p>El semáforo estima el riesgo: 🟢 es sin averías previstas.</p><p><b>Automatizar</b> repite la misión sin parar, también con el juego cerrado. Solo combate si no se prevén averías, y se detiene si las hay o si pasas 48 horas sin entrar.</p>"],
    informe: ["Informe de escaneo", "<p>Los datos del rival se calculan a partir de las naves que has conseguido escanear: cuantas más, más fiable es el informe.</p><p>Si te retiras, la flota vuelve sin averías y sin botín.</p>"],
    informes: ["Informes", "<p>Aquí quedan tus últimas 30 misiones, con el botín, los hallazgos y las averías. Los resultados se recogen solos.</p>"],
    obs: ["Observatorio", "<p>Cada tanda trae 10 planetas con una calidad estimada y solo puedes escanear uno. Si no eliges en 12 horas, caducan.</p><p>Cada estrella del planeta da un 5% más de escombros en las misiones durante 12 horas, y 20 naves abandonadas que se desmontan en piezas.</p><p>Con un escáner del 120% los informes son exactos. Lo dan cinco electrónicas de nivel 15 y 5★.</p>"],
    ligas: ["Ligas", "<p>Tu liga depende del poder de tus 100 mejores cazas, con el potenciador incluido.</p><p>El modo libre es permanente. El modo online es una partida aparte con temporadas de 30 días: al terminar, ganas una insignia.</p>"],
    poder: ["Poder de flota", "<p>Compara tu flota con la mejor que podrías montar con todas tus piezas. El índice combina ataque, vida y esquive: sirve para comparar flotas, no predice un combate exacto.</p>"],
    rivales: ["Rivales", "<p>Atacar da puntos y botín, pero apaga tu escudo durante 4 horas, ganes o pierdas. De momento los rivales son simulados.</p>"],
    medallas: ["Insignias", "<p>Cada temporada online terminada deja una insignia con la mejor liga que alcanzaste.</p>"]
  };
  const CONSEJOS = ["<b>Primer objetivo:</b> llegar a tener 100 cazas.", "Junta piezas del mismo nivel para subirlas, y evita mezclar las que tienen pocas estrellas con las que tienen muchas.", "Combate con el semáforo en verde: las naves averiadas tardan en volver a estar listas.", "Empieza explorando. Deja el combate para cuando tengas una electrónica decente con la que escanear al enemigo.", "Guarda al menos 5 buenas piezas de cada tipo: son las que mejoran tus edificios.", "Ten siempre algún carguero trayendo plasma. El escudo gasta 100 por hora y, sin él, pueden robarte.", "Guarda la partida en un archivo de vez en cuando."];
  const COLORES = [["Naranja", "#f08c00"], ["Rojo", "#e04848"], ["Rosa", "#e0559c"], ["Morado", "#8a56e8"], ["Azul", "#3b82f6"], ["Turquesa", "#14b8a6"], ["Verde", "#2fa95b"], ["Dorado", "#d4a72c"]];

  window.Menu = g => {
    const { btn, F } = g, $ = s => document.querySelector(s), P2 = n => String(n).padStart(2, "0");
    const abrir = h => { const d = $("#dlg"), y = d.open ? d.scrollTop : 0; g.dialogo(h); d.className = "menu"; d.scrollTop = y; };
    const pie = (x = "") => `<div class="ops pegado">${x}${btn("cerrar", "", "Cerrar", { p: 1 })}</div>`;

    // Colores: cada modo guarda los suyos en este dispositivo
    const clave = () => "ff-planeta-tema-" + g.modo(), tema = () => { const t = leer(clave(), {}); return t && typeof t === "object" ? t : {}; };
    const tinte = t => Number.isFinite(t.tn) ? Math.max(0, Math.min(100, t.tn)) : HEX(t.ac) ? 100 : 0;
    function aplicar() {
      const t = tema(), e = document.documentElement.style, ac = HEX(t.ac), ln = HEX(t.ln), n = tinte(t), c = ac || "#ff9b73", v = {};
      if (ac) {
        const [r, a, b] = [1, 3, 5].map(i => parseInt(ac.slice(i, i + 2), 16));
        v.sol = ac; v.sobre = .299 * r + .587 * a + .114 * b > 140 ? "#14101a" : "#ffffff"; v.luz = `color-mix(in srgb,${ac} 45%,#fff)`; v.est = `color-mix(in srgb,${ac} 60%,#fff)`;
      }
      // El tinte lleva los fondos hacia el color elegido, sin perder contraste con el texto
      if (n) [["bg", "#21131f", 9], ["pan", "#33202f", 17], ["pan2", "#452c3e", 27], ["pista", "#5e4055", 38]].forEach(([k, base, m]) => { v[k] = `color-mix(in srgb,color-mix(in srgb,${c} ${m}%,#14141b) ${n}%,${base})`; });
      if (n) v.mu = `color-mix(in srgb,color-mix(in srgb,${c} 18%,#d6d6de) ${n}%,#d3b3b6)`;
      ["sol", "sobre", "luz", "est", "bg", "pan", "pan2", "pista", "mu"].forEach(k => v[k] ? e.setProperty("--" + k, v[k]) : e.removeProperty("--" + k));
      if (ln) e.setProperty("--lin", ln); else e.removeProperty("--lin");
      document.documentElement.toggleAttribute("data-lineas", !!ln);
    }
    const cambiar = (k, v) => { const t = tema(); if (v === null) delete t[k]; else t[k] = v; poner(clave(), t); aplicar(); };
    let libre = null, hsv = [0, 1, 1];
    const aHex = ([h, s, v]) => "#" + [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return P2(Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16)); }).join("");
    const aHsv = x => { const [r, a, b] = [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), M = Math.max(r, a, b), d = M - Math.min(r, a, b); return [d ? 60 * (M === r ? ((a - b) / d + 6) % 6 : M === a ? (b - r) / d + 2 : (r - a) / d + 4) : 0, M ? d / M : 0, M / 255]; };
    function ajustes() {
      const t = tema(), n = tinte(t), fila = k => {
        const c = HEX(t[k]), propio = c && !COLORES.some(x => x[1] === c);
        return `<div class="muestras">${btn("tema", k + "-", "Por defecto", { on: !c })}${COLORES.map(([m, x]) => `<button class="mc" data-a="tema" data-v="${k}-${x}" style="background:${x}" aria-label="${m}" aria-pressed="${c === x}"></button>`).join("")}<button class="mc arco" data-a="propio" data-v="${k}" aria-label="Color personalizado" aria-pressed="${!!propio || libre === k}"></button></div>` + (libre === k ? `<div class="cuadro" id="sv"><i></i></div><div class="tono" id="hu"><i></i></div><p class="mu">Arrastra con el dedo para elegir el color. <b id="hx"></b></p>` : "");
      };
      abrir(`<h2>⚙️ Ajustes</h2><p class="mu">Colores del modo ${g.modo()}. Cada modo guarda los suyos, solo en este dispositivo.</p>
<h3>Color de la interfaz</h3><p class="mu">Botones principales, pestaña activa y detalles.</p>${fila("ac")}
<h3>Líneas de los bloques</h3><p class="mu">Una línea en el lado izquierdo de cada bloque. Por defecto, sin línea.</p>${fila("ln")}
<h3><label for="tinte">Tinte de bloques y fondo</label></h3><p class="mu">Lleva los fondos hacia el color de la interfaz.</p><input type="range" id="tinte" min="0" max="100" value="${n}"><p class="mu" id="tinten"></p>${pie(btn("temacero", "", "Restaurar colores"))}`);
      const ver = v => { $("#tinten").textContent = v ? v + "%" : "Sin tinte"; }; ver(n);
      $("#tinte").addEventListener("input", e => { cambiar("tn", +e.target.value); ver(+e.target.value); });
      if (!libre) return;
      const sv = $("#sv"), hu = $("#hu"), k = libre, lim = x => Math.min(1, Math.max(0, x));
      const pinta = () => { const x = aHex(hsv); sv.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsv[0]},100%,50%))`; sv.firstChild.style.cssText = `left:${hsv[1] * 100}%;top:${100 - hsv[2] * 100}%`; hu.firstChild.style.cssText = `left:${hsv[0] / 3.6}%;top:50%`; $("#hx").textContent = x; return x; };
      const mover = (el, fn) => { let d = 0; const m = e => { if (!d) return; const r = el.getBoundingClientRect(); fn(lim((e.clientX - r.left) / r.width), lim((e.clientY - r.top) / r.height)); cambiar(k, pinta()); }; el.addEventListener("pointerdown", e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ } d = 1; m(e); }); el.addEventListener("pointermove", m); const f = () => { if (d) { d = 0; ajustes(); } }; el.addEventListener("pointerup", f); el.addEventListener("pointercancel", f); };
      mover(sv, (x, y) => { hsv[1] = x; hsv[2] = 1 - y; }); mover(hu, x => { hsv[0] = Math.min(359.9, x * 360); }); pinta();
    }

    // Perfil: el nombre y la fecha de inicio son de este dispositivo y sirven para los dos modos
    const desde = () => { const a = [leer("ff-planeta-desde", 0), ...g.medallas().map(x => x.f)].filter(x => x > 1e12 && x <= Date.now()), m = a.length ? Math.min(...a) : Date.now(); poner("ff-planeta-desde", m); return m; };
    function perfil(editar) {
      const n = String(leer("ff-planeta-nombre", "") || ""), P = Math.round(R.poder(g.S())), i = R.liga(P), ms = g.medallas().slice().sort((a, b) => b.P - a.P).slice(0, 5);
      abrir(`<h2>${n ? limpio(n) : "Piloto sin nombre"}</h2><p class="mu">Al mando desde el ${new Date(desde()).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</p>
${!n || editar ? `<label for="pfn" class="mu">Tu nombre, de 3 a 16 caracteres</label><div class="nomf"><input id="pfn" maxlength="16" value="${limpio(n)}" autocomplete="off">${btn("nombre", "", "Guardar", { p: 1 })}</div><p class="mal" id="pfe" role="alert"></p>` : btn("editarnombre", "", "Cambiar nombre")}
<div class="pfl">${g.imgL(i, 120)}<div><small>Modo ${g.modo()}</small><h3>${R.LIGAS[i][0]}</h3><small>Poder de flota</small><b class="num">${F(P)}</b></div></div>
<h3>Mejores insignias</h3><div class="ins">${[0, 1, 2, 3, 4].map(j => ms[j] ? `<div>${g.imgL(R.liga(ms[j].P), 52)}<small>${F(ms[j].P)}</small></div>` : `<div class="vacia" aria-hidden="true">—</div>`).join("")}</div>${ms.length ? "" : `<p class="mu">Aquí verás tus mejores insignias de temporada.</p>`}${pie()}`);
      const e = $("#pfn"); if (e) e.addEventListener("keydown", x => { if (x.key === "Enter") acciones.nombre(); });
    }

    // Guardado en archivo, con sello, y copias automáticas en el dispositivo
    const cc = () => "ff-planeta-copias-" + g.modo(), copias = () => { const a = leer(cc(), []); return Array.isArray(a) ? a : []; };
    const copiar = () => { const a = [{ t: Date.now(), S: g.S() }, ...copias()].slice(0, COPIAS); while (a.length && !poner(cc(), a)) a.pop(); };
    const archivo = () => { const d = JSON.stringify(g.S()); return [JSON.stringify({ g: "CosmosColony", v: 1, m: g.modo(), t: Date.now(), d, s: hmac(SELLO, d) }), `CosmosColony-${g.modo()}.json`]; };
    const fecha = t => { const z = new Date(t), h = new Date().toDateString(), a = new Date(Date.now() - 864e5).toDateString(), d = z.toDateString(); return (d === h ? "hoy" : d === a ? "ayer" : P2(z.getDate()) + "/" + P2(z.getMonth() + 1)) + " a las " + P2(z.getHours()) + ":" + P2(z.getMinutes()); };
    const sana = x => typeof x === "string" ? x.replace(/[<>"'&]/g, "") : Array.isArray(x) ? x.map(sana) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [sana(k), sana(v)])) : x;
    function validar(txt) {
      const mal = "El archivo no es una partida de Cosmos Colony."; let o, S;
      try { o = JSON.parse(txt); } catch (e) { return { err: mal }; }
      if (!o || o.g !== "CosmosColony" || typeof o.d !== "string" || typeof o.s !== "string") return { err: mal };
      if (o.v > 1) return { err: "Esta partida es de una versión más nueva del juego." };
      if (hmac(SELLO, o.d) !== o.s) return { err: "La partida no es válida: se ha modificado o se ha dañado al copiarla." };
      try { S = R.completar(sana(JSON.parse(o.d))); if (S.v !== 1 || !Array.isArray(S.naves) || !Array.isArray(S.mis) || !Number.isFinite(R.poder(S))) throw 0; } catch (e) { return { err: mal }; }
      if (!!S.online !== (g.modo() === "online")) return { err: `Esta partida es del modo ${S.online ? "online" : "libre"}. Entra en ese modo para importarla.` };
      return { S, t: Number.isFinite(o.t) ? Math.min(o.t, Date.now()) : Date.now() };
    }
    let nueva = null, texto = "";
    const resumen = (S, t) => `<b>${F(R.poder(S))}</b> de poder · ${S.naves.length} naves · guardada ${fecha(t)}`;
    const estado = (h, mal) => { const e = $("#gst"); if (e) { e.innerHTML = h; e.className = mal ? "mal" : ""; } };
    function guardado() {
      const a = copias(), u = g.V().lx;
      abrir(`<h2>💾 Guardar partida</h2><p class="mu">El juego se guarda solo en este dispositivo. Un archivo te permite recuperarla si borras los datos o cambias de móvil.</p><p>${u ? "Último archivo: " + fecha(u) + "." : "Todavía no has guardado ningún archivo."}</p>
<div class="ops">${btn("exportar", "", "Guardar en un archivo", { p: 1 })}${btn("elegir", "", "Importar un archivo")}</div><input type="file" id="gfi" accept=".json,.txt,application/json,text/plain" hidden><div id="gst" role="status"></div>
<details><summary>Copiar o pegar como texto</summary><label for="gtx" class="mu">Copia el código en un sitio seguro, o pega aquí uno guardado.</label><textarea id="gtx" rows="3" spellcheck="false"></textarea><div class="ops">${btn("codigo", "", "Copiar código")}${btn("pegar", "", "Importar código")}</div></details>
<h3>Copias automáticas</h3><p class="mu">Una cada hora con el juego abierto. Se conservan las ${COPIAS} últimas.</p>${a.map((c, i) => `<div class="copia"><span>${fecha(c.t)}<br><small>${(c.S.naves || []).length} naves</small></span>${btn("restaurar", i, "Restaurar")}</div>`).join("") || "<p>Aún no hay ninguna.</p>"}${pie()}`);
      $("#gfi").addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; f.text().then(proponer, () => estado("No se ha podido leer el archivo.", 1)); });
    }
    function proponer(txt) { const r = validar(String(txt).trim()); if (r.err) { estado(r.err, 1); return; } confirmar(r); }
    const confirmar = r => { nueva = r; abrir(`<h2>¿Cargar esta partida?</h2><p>${resumen(r.S, r.t)}.</p><p>Sustituirá a la actual: ${F(R.poder(g.S()))} de poder y ${g.S().naves.length} naves. Antes haré una copia automática de ella.</p><div class="ops">${btn("cargarla", "", "Cargar partida", { p: 1 })}${btn("guardado", "", "Cancelar")}</div>`); };
    async function exportar() {
      const [f, nm] = archivo(); texto = f; let ok = false;
      const cancelado = () => estado("Guardado cancelado.");
      if (window.claude && window.claude.use) {
        try { const d = await window.claude.use("downloads"); if (d) { await d.save({ filename: nm, data: f }); ok = true; } } catch (e) { if (e && e.code === "declined") return cancelado(); }
      } else {
        const x = new File([f], nm, { type: "application/json" });
        if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [x] })) try { await navigator.share({ files: [x], title: "Cosmos Colony" }); ok = true; } catch (e) { if (e && e.name === "AbortError") return cancelado(); }
        if (!ok) try { const a = document.createElement("a"); a.href = URL.createObjectURL(x); a.download = nm; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); ok = true; } catch (e) { /* se ofrece el código */ }
      }
      if (ok) { g.V().lx = Date.now(); g.guardar(); recordar(); }
      estado(ok ? `Partida guardada en ${nm}.` : "Aquí no se puede crear el archivo. Abre «Copiar o pegar como texto» y guarda el código.", !ok);
    }
    const recordar = () => { const V = g.V(); if (!V.l0) V.l0 = Date.now(); $("#recuerda").hidden = Date.now() - (V.lx || V.l0) < 3 * 864e5; };

    const acciones = {
      ayuda() { const [t, h] = AYUDA[g.pantalla()] || AYUDA.planeta; abrir(`<h2>${t}</h2>${h}${pie()}`); return 1; },
      consejos() { abrir(`<h2>Consejos básicos</h2>${CONSEJOS.map(x => `<p>${x}</p>`).join("")}${pie()}`); return 1; },
      guardado() { nueva = null; guardado(); return 1; },
      ajustes() { libre = null; ajustes(); return 1; },
      perfil() { perfil(); return 1; }, editarnombre() { perfil(1); $("#pfn").focus(); return 1; },
      nombre() { const n = $("#pfn").value.replace(/[^\p{L}\p{N} _-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16); if (n.length < 3) { $("#pfe").textContent = "Escribe entre 3 y 16 letras, números, espacios o guiones."; return 1; } if (!poner("ff-planeta-nombre", n)) { $("#pfe").textContent = "Este navegador no permite guardar datos."; return 1; } perfil(); return 1; },
      tema(v) { const [k, c] = [v.slice(0, 2), HEX(v.slice(3))]; libre = null; cambiar(k, c); ajustes(); return 1; },
      propio(k) { libre = libre === k ? null : k; if (libre) hsv = aHsv(HEX(tema()[k]) || "#ff9b73"); ajustes(); return 1; },
      temacero() { try { localStorage.removeItem(clave()); } catch (e) { /* sin almacenamiento */ } libre = null; aplicar(); ajustes(); return 1; },
      exportar() { exportar(); return 1; }, elegir() { $("#gfi").click(); return 1; },
      codigo() {
        texto = archivo()[0]; const e = $("#gtx"); e.value = texto; e.select();
        const mal = () => estado("Selecciona el texto y cópialo a mano."), bien = () => { g.V().lx = Date.now(); g.guardar(); recordar(); estado("Código copiado. Pégalo en un sitio seguro, por ejemplo en una nota."); };
        try { navigator.clipboard.writeText(texto).then(bien, mal); } catch (x) { mal(); } return 1;
      },
      pegar() { proponer($("#gtx").value); return 1; },
      restaurar(i) { const c = copias()[+i]; if (c) try { confirmar({ S: R.completar(c.S), t: c.t }); } catch (e) { estado("Esa copia está dañada.", 1); } return 1; },
      cargarla() { if (nueva) { const r = nueva; nueva = null; copiar(); g.reemplazar(r.S, r.t); $("#dlg").close(); g.avisar("Partida cargada."); } return 1; }
    };
    // Una copia cada hora de juego abierto
    setInterval(() => { recordar(); const a = copias(); if (!a.length || Date.now() - a[0].t >= 36e5) copiar(); }, 60000);
    return { acciones, aplicar, recordar, validar, archivo };
  };
}
