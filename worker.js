/* Servidor del ranking de Fusion Fleet (Cloudflare Worker + base de datos D1).
 *
 * Qué hace:
 *   POST /rank    -> guarda (o actualiza) la puntuación de un jugador y devuelve la clasificación.
 *                    Si no se envía id/nombre/puntuación, solo devuelve la clasificación.
 *   POST /delete  -> borra la fila de un jugador (su "id" secreto).
 *   GET  /        -> comprobación rápida: responde {"ok":true,...}
 *
 * Ajustes (se cambian aquí, sin tocar el juego):
 */
const TOP = 50;               // posiciones que se muestran en el ranking (p. ej. 100 más adelante)
const MIN_GAP_MS = 20000;     // mínimo de tiempo entre dos cambios de puntuación del mismo jugador
const MAX_NAME = 20;          // longitud máxima del nombre
const MAX_SCORE = 1e12;       // puntuaciones mayores se consideran imposibles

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

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url);
    try {
      if (!env.DB) return json({ error: "Falta conectar la base de datos (DB)." }, 500);
      await preparar(env.DB);

      if (req.method === "GET" && url.pathname === "/") return json({ ok: true, juego: "Fusion Fleet", top: TOP });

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
          await env.DB.prepare("DELETE FROM ranking WHERE id = ?").bind(id).run();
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
