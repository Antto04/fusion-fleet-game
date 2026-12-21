/* Servidor de Fusion Fleet (Cloudflare Worker + base de datos D1).
 *
 * Ranking universal (modo libre):
 *   POST /rank         -> guarda (o actualiza) la puntuación de un jugador y devuelve la clasificación.
 *                         Si no se envía id/nombre/puntuación, solo devuelve la clasificación.
 *   POST /delete       -> borra a un jugador (su "id" secreto) del ranking universal y del multijugador.
 *
 * Modo multijugador (PVP), ver PVP-protocolo.md:
 *   POST /pvp/def      -> guarda la flotilla defensora del jugador.
 *   POST /pvp/rivals   -> devuelve hasta 10 defensas de la misma liga con poder parecido.
 *   POST /pvp/attack   -> registra un ataque y reparte los puntos de Combate.
 *   POST /pvp/rank     -> ranking de combate ("c") o de flota ("f") de una temporada.
 *
 *   GET  /             -> comprobación rápida: responde {"ok":true,...}
 *
 * Defensa diaria: la defensa que ven los demás durante un día (UTC) es la última
 * flotilla que el jugador subió ANTES de las 00:00 UTC de ese día. Se "congela" sola
 * la primera vez que el jugador sube otra flotilla en el día nuevo (no hace falta cron).
 * La primera flotilla de un jugador nuevo cuenta como defensa desde el primer momento.
 *
 * Ajustes (se cambian aquí, sin tocar el juego):
 */
const TOP = 50;               // posiciones del ranking universal (p. ej. 100 más adelante)
const MIN_GAP_MS = 20000;     // mínimo de tiempo entre dos cambios de puntuación del mismo jugador
const MAX_NAME = 20;          // longitud máxima del nombre
const MAX_SCORE = 1e12;       // puntuaciones mayores se consideran imposibles

const PVP_TOP = 100;          // posiciones de los rankings de combate y de flota
const PVP_RIVALES = 10;       // rivales que se devuelven
const PVP_ATAQUES_DIA = 10;   // ataques por jugador y día
const PVP_PIERDE_ATA = 0.5;   // el atacante que pierde resta este % de los puntos de la flotilla rival
const PVP_PIERDE_DEF = 0.05;  // el defensor que pierde resta este % de los puntos de la flotilla atacante

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

let listo = false;
async function preparar(DB) {
  if (listo) return;
  await DB.batch([
    DB.prepare(
      "CREATE TABLE IF NOT EXISTS ranking (id TEXT PRIMARY KEY, name TEXT NOT NULL, score INTEGER NOT NULL, since INTEGER NOT NULL, ts INTEGER NOT NULL)"
    ),
    DB.prepare("CREATE INDEX IF NOT EXISTS ix_ranking ON ranking (score DESC, since ASC)"),
    // Defensas: "vivo" = última flotilla subida (día dv); "z" = defensa congelada para el día dv.
    DB.prepare(
      "CREATE TABLE IF NOT EXISTS pvp_def (id TEXT PRIMARY KEY, n TEXT NOT NULL, lg INTEGER NOT NULL, p INTEGER NOT NULL, fl TEXT NOT NULL, dv TEXT NOT NULL, lgz INTEGER NOT NULL, pz INTEGER NOT NULL, flz TEXT NOT NULL, ts INTEGER NOT NULL)"
    ),
    DB.prepare(
      "CREATE TABLE IF NOT EXISTS pvp_att (id TEXT NOT NULL, rid TEXT NOT NULL, day TEXT NOT NULL, win INTEGER NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (id, rid, day))"
    ),
    DB.prepare(
      "CREATE TABLE IF NOT EXISTS pvp_pts (se TEXT NOT NULL, id TEXT NOT NULL, n TEXT NOT NULL, pc INTEGER NOT NULL, lg INTEGER NOT NULL, since INTEGER NOT NULL, PRIMARY KEY (se, id))"
    ),
    DB.prepare("CREATE INDEX IF NOT EXISTS ix_pvp_pts ON pvp_pts (se, pc DESC, since ASC)"),
    DB.prepare(
      "CREATE TABLE IF NOT EXISTS pvp_flt (se TEXT NOT NULL, id TEXT NOT NULL, n TEXT NOT NULL, s INTEGER NOT NULL, lg INTEGER NOT NULL, since INTEGER NOT NULL, PRIMARY KEY (se, id))"
    ),
    DB.prepare("CREATE INDEX IF NOT EXISTS ix_pvp_flt ON pvp_flt (se, s DESC, since ASC)"),
  ]);
  listo = true;
}

const idValido = (id) => typeof id === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(id);

function limpiarNombre(n) {
  if (typeof n !== "string") return "";
  // quita caracteres de control y espacios repetidos
  n = n.replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim();
  return Array.from(n).slice(0, MAX_NAME).join("");
}

async function clasificacion(DB, id) {
  const filas = await DB.prepare("SELECT id, name, score FROM ranking ORDER BY score DESC, since ASC LIMIT ?")
    .bind(TOP)
    .all();
  const top = (filas.results || []).map((f, i) => ({ r: i + 1, n: f.name, s: f.score, m: id && f.id === id ? 1 : 0 }));
  let me = null;
  if (id) {
    const f = await DB.prepare("SELECT name, score, since FROM ranking WHERE id = ?").bind(id).first();
    if (f) {
      const c = await DB.prepare(
        "SELECT COUNT(*) AS c FROM ranking WHERE score > ? OR (score = ? AND since < ?)"
      )
        .bind(f.score, f.score, f.since)
        .first();
      me = { r: (c ? c.c : 0) + 1, n: f.name, s: f.score };
    }
  }
  const t = await DB.prepare("SELECT COUNT(*) AS c FROM ranking").first();
  return { top, me, total: t ? t.c : 0, max: TOP };
}

/* ===================== Modo multijugador (PVP) ===================== */

const hoyUTC = () => new Date().toISOString().slice(0, 10);   // "AAAA-MM-DD"
const temporada = (dia) => dia.slice(0, 7);                    // "AAAA-MM"
const ligaValida = (x) => { const n = Math.round(Number(x)); return Number.isFinite(n) ? Math.max(-1, Math.min(6, n)) : -1; };
const poderValido = (x) => { const n = Math.round(Number(x)); return Number.isFinite(n) && n >= 0 && n <= MAX_SCORE ? n : null; };

// Flotilla: de 1 a 10 naves [vida, ataque, esquive, 0, nivel]. Devuelve la flotilla limpia o null.
function flotillaValida(fl) {
  if (!Array.isArray(fl) || fl.length < 1 || fl.length > 10) return null;
  const r = [];
  for (const e of fl) {
    if (!Array.isArray(e) || e.length < 3) return null;
    const hp = Number(e[0]), atk = Number(e[1]), dg = Number(e[2]), lv = Math.round(Number(e[4]) || 1);
    if (![hp, atk, dg].every(Number.isFinite) || hp < 0 || atk < 0 || hp > 1e9 || atk > 1e9 || dg < 0 || dg > 100) return null;
    r.push([Math.round(hp), Math.round(atk), Math.round(dg * 10) / 10, 0, Math.max(1, Math.min(99, lv))]);
  }
  return r;
}

// "Puntos de una flotilla", la misma fórmula que el poder del juego.
function puntosFlotilla(fl) {
  const A = fl.reduce((a, e) => a + e[1], 0), H = fl.reduce((a, e) => a + e[0], 0);
  const D = fl.reduce((a, e) => a + e[2], 0) / (fl.length || 1);
  return Math.sqrt((A * H) / Math.max(0.05, 1 - D / 100));
}

// Defensa vigente hoy de una fila de pvp_def.
const defensaHoy = (f, hoy) =>
  f.dv < hoy ? { lg: f.lg, p: f.p, fl: f.fl } : { lg: f.lgz, p: f.pz, fl: f.flz };

async function pvpDef(DB, b) {
  const id = idValido(b.id) ? b.id : null, n = limpiarNombre(b.n), fl = flotillaValida(b.fl), p = poderValido(b.P);
  if (!id || !n || !fl || p === null) return json({ error: "Datos no válidos." }, 400);
  const lg = ligaValida(b.lg), hoy = hoyUTC(), ahora = Date.now(), fls = JSON.stringify(fl);
  const f = await DB.prepare("SELECT lg, p, fl, dv, lgz, pz, flz FROM pvp_def WHERE id = ?").bind(id).first();
  let z;
  if (!f) z = { lg, p, fl: fls };                          // jugador nuevo: cuenta desde ya
  else if (f.dv < hoy) z = { lg: f.lg, p: f.p, fl: f.fl };  // primer envío del día: se congela la de ayer
  else z = { lg: f.lgz, p: f.pz, fl: f.flz };               // mismo día: la congelada no cambia
  await DB.prepare(
    "INSERT INTO pvp_def (id, n, lg, p, fl, dv, lgz, pz, flz, ts) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) " +
      "ON CONFLICT(id) DO UPDATE SET n = excluded.n, lg = excluded.lg, p = excluded.p, fl = excluded.fl, dv = excluded.dv, " +
      "lgz = excluded.lgz, pz = excluded.pz, flz = excluded.flz, ts = excluded.ts"
  )
    .bind(id, n, lg, p, fls, hoy, z.lg, z.p, z.fl, ahora)
    .run();
  return json({ ok: 1 });
}

async function pvpRivals(DB, b) {
  const id = idValido(b.id) ? b.id : "", lg = ligaValida(b.lg), P = poderValido(b.P) || 0, hoy = hoyUTC();
  // Defensa vigente hoy: la "viva" si el jugador no ha subido nada hoy, si no la congelada.
  const filas = await DB.prepare(
    "SELECT id, n, lg, p, fl FROM (" +
      "SELECT id, n, CASE WHEN dv < ?1 THEN lg ELSE lgz END AS lg, CASE WHEN dv < ?1 THEN p ELSE pz END AS p, " +
      "CASE WHEN dv < ?1 THEN fl ELSE flz END AS fl FROM pvp_def WHERE id <> ?2" +
      ") WHERE lg = ?3 ORDER BY ABS(p - ?4) ASC LIMIT ?5"
  )
    .bind(hoy, id, lg, P, PVP_RIVALES)
    .all();
  const rivals = (filas.results || []).map((f) => ({ id: f.id, n: f.n, lg: f.lg, P: f.p, fl: JSON.parse(f.fl) }));
  return json({ rivals });
}

// Suma (o resta) puntos de Combate a un jugador en una temporada, sin bajar de 0.
async function sumarPuntos(DB, se, id, n, lg, d, ahora) {
  await DB.prepare(
    "INSERT INTO pvp_pts (se, id, n, pc, lg, since) VALUES (?1, ?2, ?3, MAX(0, ?4), ?5, ?6) " +
      "ON CONFLICT(se, id) DO UPDATE SET n = excluded.n, lg = excluded.lg, pc = MAX(0, pc + ?4), " +
      "since = CASE WHEN ?4 <> 0 THEN ?6 ELSE since END"
  )
    .bind(se, id, n, Math.round(d), lg, ahora)
    .run();
}

async function pvpAttack(DB, b) {
  const id = idValido(b.id) ? b.id : null, rid = idValido(b.rid) ? b.rid : null, n = limpiarNombre(b.n), fl = flotillaValida(b.fl);
  if (!id || !rid || id === rid || !n || !fl || typeof b.win !== "boolean") return json({ error: "Datos no válidos." }, 400);
  const hoy = hoyUTC(), ahora = Date.now(), se = temporada(hoy);
  if (b.day !== hoy) return json({ error: "El día del ataque no es el de hoy.", aviso: "dia" }, 409);
  const r = await DB.prepare("SELECT n, lg, p, fl, dv, lgz, pz, flz FROM pvp_def WHERE id = ?").bind(rid).first();
  if (!r) return json({ error: "Ese rival no existe." }, 404);
  const ya = await DB.prepare("SELECT COUNT(*) AS c, SUM(CASE WHEN rid = ? THEN 1 ELSE 0 END) AS e FROM pvp_att WHERE id = ? AND day = ?")
    .bind(rid, id, hoy)
    .first();
  if (ya && ya.e > 0) return json({ error: "Ya has atacado a este rival hoy.", aviso: "repetido" }, 409);
  if (ya && ya.c >= PVP_ATAQUES_DIA) return json({ error: "Ya has hecho todos los ataques de hoy.", aviso: "limite" }, 409);
  // Se registra primero el ataque: si dos llegan a la vez, la clave primaria impide el doble.
  const ins = await DB.prepare("INSERT OR IGNORE INTO pvp_att (id, rid, day, win, ts) VALUES (?, ?, ?, ?, ?)")
    .bind(id, rid, hoy, b.win ? 1 : 0, ahora)
    .run();
  if (!ins.meta || !ins.meta.changes) return json({ error: "Ya has atacado a este rival hoy.", aviso: "repetido" }, 409);
  const def = defensaHoy(r, hoy), vDef = puntosFlotilla(JSON.parse(def.fl)), vAta = puntosFlotilla(fl);
  const me = await DB.prepare("SELECT lg FROM pvp_def WHERE id = ?").bind(id).first();
  const lgA = me ? me.lg : -1;
  if (b.win) {
    await sumarPuntos(DB, se, id, n, lgA, vDef, ahora);
    await sumarPuntos(DB, se, rid, r.n, r.lg, -vAta * PVP_PIERDE_DEF, ahora);
  } else {
    await sumarPuntos(DB, se, id, n, lgA, -vDef * PVP_PIERDE_ATA, ahora);
  }
  const p = await DB.prepare("SELECT pc FROM pvp_pts WHERE se = ? AND id = ?").bind(se, id).first();
  return json({ ok: 1, pc: p ? p.pc : 0 });
}

async function pvpRank(DB, b) {
  const t = b.t === "f" ? "f" : b.t === "c" ? "c" : null;
  const se = typeof b.se === "string" && /^\d{4}-\d{2}$/.test(b.se) ? b.se : null;
  if (!t || !se) return json({ error: "Datos no válidos." }, 400);
  const id = idValido(b.id) ? b.id : null, n = limpiarNombre(b.n), lg = ligaValida(b.lg), ahora = Date.now();
  const actual = se === temporada(hoyUTC());
  const tabla = t === "f" ? "pvp_flt" : "pvp_pts", col = t === "f" ? "s" : "pc";
  // Solo se escribe en la temporada en curso.
  if (id && n && actual) {
    if (t === "f") {
      const s = poderValido(b.s);
      if (s !== null && s > 0)
        await DB.prepare(
          "INSERT INTO pvp_flt (se, id, n, s, lg, since) VALUES (?1, ?2, ?3, ?4, ?5, ?6) " +
            "ON CONFLICT(se, id) DO UPDATE SET n = excluded.n, lg = excluded.lg, " +
            "since = CASE WHEN s <> excluded.s THEN excluded.since ELSE since END, s = excluded.s"
        )
          .bind(se, id, n, s, lg, ahora)
          .run();
    } else {
      await sumarPuntos(DB, se, id, n, lg, 0, ahora); // aparece en la lista (con 0 si aún no tiene puntos)
    }
  }
  const filas = await DB.prepare(`SELECT id, n, ${col} AS s, lg FROM ${tabla} WHERE se = ? ORDER BY ${col} DESC, since ASC LIMIT ?`)
    .bind(se, PVP_TOP)
    .all();
  const top = (filas.results || []).map((f) => ({ n: f.n, s: f.s, lg: f.lg, me: !!id && f.id === id }));
  let me = null;
  if (id) {
    const f = await DB.prepare(`SELECT ${col} AS s, since FROM ${tabla} WHERE se = ? AND id = ?`).bind(se, id).first();
    if (f) {
      const c = await DB.prepare(`SELECT COUNT(*) AS c FROM ${tabla} WHERE se = ? AND (${col} > ? OR (${col} = ? AND since < ?))`)
        .bind(se, f.s, f.s, f.since)
        .first();
      me = { pos: (c ? c.c : 0) + 1, s: f.s };
    }
  }
  return json({ top, me });
}

const RUTAS_PVP = { "/pvp/def": pvpDef, "/pvp/rivals": pvpRivals, "/pvp/attack": pvpAttack, "/pvp/rank": pvpRank };

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url);
    try {
      if (!env.DB) return json({ error: "Falta conectar la base de datos (DB)." }, 500);
      await preparar(env.DB);

      if (req.method === "GET" && url.pathname === "/") return json({ ok: true, juego: "Fusion Fleet", top: TOP, pvp: 1 });

      if (req.method === "POST" && RUTAS_PVP[url.pathname]) {
        let b = {};
        try {
          b = JSON.parse((await req.text()) || "{}") || {};
        } catch (e) {
          return json({ error: "Datos no válidos." }, 400);
        }
        return await RUTAS_PVP[url.pathname](env.DB, b);
      }

      if (req.method === "POST" && (url.pathname === "/rank" || url.pathname === "/delete")) {
        let b = {};
        try {
          b = JSON.parse((await req.text()) || "{}") || {};
        } catch (e) {
          return json({ error: "Datos no válidos." }, 400);
        }
        const id = idValido(b.id) ? b.id : null;

        if (url.pathname === "/delete") {
          if (!id) return json({ error: "Falta el identificador." }, 400);
          // Borra al jugador del ranking universal y, si lo hubiera, del modo multijugador.
          await env.DB.batch([
            env.DB.prepare("DELETE FROM ranking WHERE id = ?").bind(id),
            env.DB.prepare("DELETE FROM pvp_def WHERE id = ?").bind(id),
            env.DB.prepare("DELETE FROM pvp_att WHERE id = ? OR rid = ?").bind(id, id),
            env.DB.prepare("DELETE FROM pvp_pts WHERE id = ?").bind(id),
            env.DB.prepare("DELETE FROM pvp_flt WHERE id = ?").bind(id),
          ]);
          return json({ ok: true });
        }

        // Envío de puntuación (opcional): requiere id, nombre y puntuación válidos
        let aviso = null;
        if (id && b.name !== undefined && b.score !== undefined) {
          const name = limpiarNombre(b.name);
          const score = Math.round(Number(b.score));
          if (!name) aviso = "nombre";
          else if (!Number.isFinite(score) || score < 1 || score > MAX_SCORE) aviso = "puntuacion";
          else {
            const ahora = Date.now();
            const f = await env.DB.prepare("SELECT name, score, since, ts FROM ranking WHERE id = ?").bind(id).first();
            if (f && f.name === name && f.score === score) {
              // sin cambios: no se escribe nada
            } else if (f && f.score !== score && ahora >= f.ts && ahora - f.ts < MIN_GAP_MS) {
              aviso = "espera";
            } else {
              const desde = f && f.score === score ? f.since : ahora; // el desempate premia a quien llegó antes a esa puntuación
              await env.DB.prepare(
                "INSERT INTO ranking (id, name, score, since, ts) VALUES (?, ?, ?, ?, ?) " +
                  "ON CONFLICT(id) DO UPDATE SET name = excluded.name, score = excluded.score, since = excluded.since, ts = excluded.ts"
              )
                .bind(id, name, score, desde, ahora)
                .run();
            }
          }
        }
        const r = await clasificacion(env.DB, id);
        if (aviso) r.aviso = aviso;
        return json(r);
      }

      return json({ error: "No encontrado." }, 404);
    } catch (e) {
      return json({ error: "Error del servidor." }, 500);
    }
  },
};
