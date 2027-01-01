const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const ALLOWED_SITES = new Set([
  "gta6heistguide.com",
  "metacheckpro.com",
  "kblimit.com",
  "getapexlocal.com",
  "findmystreamer.com",
]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      ...CORS,
    },
  });
}

async function ensureTable(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS network_clicks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        site TEXT NOT NULL,
        partner TEXT NOT NULL,
        network TEXT NOT NULL,
        page_path TEXT NOT NULL DEFAULT '/',
        target_url TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
      )`
    )
    .run();
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env || !env.DB) return json({ ok: false, error: "DB unavailable" }, 500);
    const raw = await request.text();
    if (raw.length > 4096) return json({ ok: false, error: "Payload too large" }, 413);
    let body = {};
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch {
      return json({ ok: false, error: "Invalid JSON" }, 400);
    }

    const rawSite = String(body.site || "").toLowerCase().replace(/^www\./, "").trim();
    const site = ALLOWED_SITES.has(rawSite) ? rawSite : "other";
    const partner = String(body.partner || "Unknown").trim().slice(0, 80) || "Unknown";
    const network = String(body.network || "Direct").trim().slice(0, 50) || "Direct";
    const pagePath = String(body.page_path || "/").trim().slice(0, 200) || "/";
    const targetUrl = String(body.target_url || "").trim().slice(0, 400);

    await ensureTable(env.DB);
    await env.DB.prepare(
      `INSERT INTO network_clicks (site, partner, network, page_path, target_url)
       VALUES (?1, ?2, ?3, ?4, ?5)`
    )
      .bind(site, partner, network, pagePath, targetUrl)
      .run();

    return json({ ok: true, site, partner, network });
  } catch (err) {
    return json({ ok: false, error: "Track failed" }, 500);
  }
}
