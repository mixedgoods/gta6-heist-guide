const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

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

async function ensureTables(db) {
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
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS network_profits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        site TEXT NOT NULL,
        network TEXT NOT NULL,
        partner TEXT NOT NULL DEFAULT '',
        amount_usd REAL NOT NULL DEFAULT 0,
        note TEXT NOT NULL DEFAULT '',
        earned_date TEXT NOT NULL DEFAULT (date('now')),
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
      )`
    )
    .run();
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestGet({ request, env }) {
  try {
    if (!env || !env.DB) return json({ ok: false, error: "DB unavailable" }, 500);
    await ensureTables(env.DB);

    const url = new URL(request.url);
    const daysParam = url.searchParams.get("days") || "30";
    const days = daysParam === "all" ? 0 : Math.max(1, Math.min(365, parseInt(daysParam, 10) || 30));

    const clickWhere = days > 0 ? `WHERE created_at >= datetime('now', '-${days} days')` : "";
    const profitWhere = days > 0 ? `WHERE earned_date >= date('now', '-${days} days')` : "";

    const [
      totalsRow,
      bySiteClicks,
      byPartnerClicks,
      byNetworkClicks,
      recentClicks,
      bySiteProfits,
      byNetworkProfits,
      byPartnerProfits,
      recentProfits,
    ] = await Promise.all([
      env.DB.prepare(
        `SELECT
          COUNT(*) AS total_clicks,
          SUM(CASE WHEN created_at >= datetime('now', '-1 day') THEN 1 ELSE 0 END) AS clicks_24h,
          SUM(CASE WHEN created_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END) AS clicks_7d,
          SUM(CASE WHEN created_at >= datetime('now', '-30 days') THEN 1 ELSE 0 END) AS clicks_30d
         FROM network_clicks`
      ).first(),
      env.DB.prepare(
        `SELECT site, COUNT(*) AS clicks FROM network_clicks ${clickWhere} GROUP BY site ORDER BY clicks DESC`
      ).all(),
      env.DB.prepare(
        `SELECT partner, network, COUNT(*) AS clicks FROM network_clicks ${clickWhere} GROUP BY partner, network ORDER BY clicks DESC`
      ).all(),
      env.DB.prepare(
        `SELECT network, COUNT(*) AS clicks FROM network_clicks ${clickWhere} GROUP BY network ORDER BY clicks DESC`
      ).all(),
      env.DB.prepare(
        `SELECT id, site, partner, network, page_path, created_at FROM network_clicks ORDER BY id DESC LIMIT 35`
      ).all(),
      env.DB.prepare(
        `SELECT site, ROUND(SUM(amount_usd), 2) AS profit_usd FROM network_profits ${profitWhere} GROUP BY site`
      ).all(),
      env.DB.prepare(
        `SELECT network, ROUND(SUM(amount_usd), 2) AS profit_usd FROM network_profits ${profitWhere} GROUP BY network ORDER BY profit_usd DESC`
      ).all(),
      env.DB.prepare(
        `SELECT partner, network, ROUND(SUM(amount_usd), 2) AS profit_usd FROM network_profits ${profitWhere} GROUP BY partner, network`
      ).all(),
      env.DB.prepare(
        `SELECT id, site, network, partner, amount_usd, note, earned_date, created_at FROM network_profits ORDER BY earned_date DESC, id DESC LIMIT 50`
      ).all(),
    ]);

    const totalProfitRow = await env.DB.prepare(
      `SELECT ROUND(COALESCE(SUM(amount_usd), 0), 2) AS total_profit FROM network_profits ${profitWhere}`
    ).first();

    const rangeClicks = (bySiteClicks.results || []).reduce((s, r) => s + Number(r.clicks || 0), 0);
    const totalProfit = Number(totalProfitRow?.total_profit || 0);

    return json({
      ok: true,
      days: daysParam,
      summary: {
        range_clicks: rangeClicks,
        total_clicks_all: Number(totalsRow?.total_clicks || 0),
        clicks_24h: Number(totalsRow?.clicks_24h || 0),
        clicks_7d: Number(totalsRow?.clicks_7d || 0),
        clicks_30d: Number(totalsRow?.clicks_30d || 0),
        total_profit_usd: totalProfit,
        epc_usd: rangeClicks > 0 ? Number((totalProfit / rangeClicks).toFixed(3)) : 0,
      },
      by_site_clicks: bySiteClicks.results || [],
      by_site_profits: bySiteProfits.results || [],
      by_partner_clicks: byPartnerClicks.results || [],
      by_partner_profits: byPartnerProfits.results || [],
      by_network_clicks: byNetworkClicks.results || [],
      by_network_profits: byNetworkProfits.results || [],
      recent_clicks: recentClicks.results || [],
      profits: recentProfits.results || [],
    });
  } catch (err) {
    return json({ ok: false, error: "Failed to load revenue hub" }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env || !env.DB) return json({ ok: false, error: "DB unavailable" }, 500);
    await ensureTables(env.DB);
    const body = await request.json();
    const site = String(body.site || "all-sites").trim().slice(0, 80);
    const network = String(body.network || "Other").trim().slice(0, 60);
    const partner = String(body.partner || network).trim().slice(0, 80);
    const amount = Number(body.amount_usd);
    const note = String(body.note || "").trim().slice(0, 200);
    const earnedDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.earned_date || ""))
      ? String(body.earned_date)
      : new Date().toISOString().slice(0, 10);

    if (!Number.isFinite(amount) || amount < 0 || amount > 1000000) {
      return json({ ok: false, error: "Invalid amount" }, 400);
    }

    await env.DB.prepare(
      `INSERT INTO network_profits (site, network, partner, amount_usd, note, earned_date)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(site, network, partner, amount, note, earnedDate)
      .run();

    return json({ ok: true });
  } catch {
    return json({ ok: false, error: "Failed to save profit entry" }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  try {
    if (!env || !env.DB) return json({ ok: false, error: "DB unavailable" }, 500);
    await ensureTables(env.DB);
    const id = parseInt(new URL(request.url).searchParams.get("id") || "", 10);
    if (!Number.isFinite(id) || id <= 0) return json({ ok: false, error: "Invalid id" }, 400);
    await env.DB.prepare(`DELETE FROM network_profits WHERE id = ?1`).bind(id).run();
    return json({ ok: true, deleted: id });
  } catch {
    return json({ ok: false, error: "Failed to delete entry" }, 500);
  }
}
