// Shared helpers for anonymous affiliate click ingestion and protected admin reporting.
// Not a route (exports no onRequest*).

export const KNOWN_PARTNERS = [
  "amazon",
  "awin",
  "wondershare",
  "gfuel",
  "fopomonitor",
  "yuplay",
  "tessan",
  "diecast",
  "postermaster",
  "elevenlabs",
  "g2a",
  "exitlag",
  "gumroad",
  "getapexlocal",
  "other",
];

export const AMAZON_HOSTS = [
  "amazon.com", "amazon.co.uk", "amazon.de", "amazon.fr", "amazon.it", "amazon.es",
  "amazon.ca", "amazon.co.jp", "amazon.com.au", "amazon.com.br", "amazon.com.mx",
  "amazon.in", "amazon.nl", "amazon.sg", "amazon.se", "amazon.pl", "amazon.ae",
  "amazon.sa", "amazon.com.tr", "amzn.to", "amzn.eu", "a.co",
];

export const MAX_CLICK_BODY_BYTES = 4096;

export async function ensureClicksTable(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS affiliate_clicks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        partner TEXT NOT NULL,
        placement TEXT DEFAULT 'general',
        page_path TEXT DEFAULT '/',
        target_url TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`
    )
    .run();
}

export function isAmazonTrackingRequest(rawPartner, targetUrl) {
  if (String(rawPartner || "").trim().toLowerCase() === "amazon") return true;
  try {
    const hostname = new URL(targetUrl).hostname.toLowerCase();
    return AMAZON_HOSTS.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

export function normalizePartner(rawPartner, targetUrl = "") {
  const token = String(rawPartner || "").trim().toLowerCase();
  if (KNOWN_PARTNERS.includes(token)) return token;
  const u = String(targetUrl || "").toLowerCase();
  if (isAmazonTrackingRequest(token, u) || u.includes("primevideo.com")) return "amazon";
  if (u.includes("awinmid=112292") || u.includes("gfuel.com")) return "gfuel";
  if (u.includes("awinmid=42800") || u.includes("fopomonitor")) return "fopomonitor";
  if (u.includes("awinmid=74296") || u.includes("yuplay")) return "yuplay";
  if (u.includes("awinmid=122030") || u.includes("tessan")) return "tessan";
  if (u.includes("awinmid=87779") || u.includes("diecastmodelswholesale")) return "diecast";
  if (u.includes("awinmid=121870") || u.includes("postermaster")) return "postermaster";
  if (u.includes("awin1.com") || u.includes("wondershare")) return "wondershare";
  if (u.includes("elevenlabs.io")) return "elevenlabs";
  if (u.includes("g2a.com")) return "g2a";
  if (u.includes("exitlag.com")) return "exitlag";
  if (u.includes("gumroad.com")) return "gumroad";
  if (u.includes("getapexlocal.com")) return "getapexlocal";
  return "other";
}

export function sanitizeTargetUrl(rawUrl) {
  const s = String(rawUrl || "").trim().slice(0, 500);
  if (!s) return "";
  if (/^(javascript|vbscript|data):/i.test(s)) return "";
  return s;
}

export async function getAffiliateClickReport(db) {
  await ensureClicksTable(db);

  const [allTimeRes, sevenDayRes, recentRes] = await Promise.all([
    db
      .prepare(
        "SELECT partner, COUNT(*) AS clicks FROM affiliate_clicks GROUP BY partner ORDER BY clicks DESC"
      )
      .all(),
    db
      .prepare(
        "SELECT partner, COUNT(*) AS clicks_7d FROM affiliate_clicks WHERE created_at >= datetime('now', '-7 days') GROUP BY partner"
      )
      .all(),
    db
      .prepare(
        "SELECT id, partner, placement, page_path, target_url, created_at FROM affiliate_clicks ORDER BY id DESC LIMIT 20"
      )
      .all(),
  ]);

  const byPartner = {};
  const last7DaysByPartner = {};
  for (const p of KNOWN_PARTNERS) {
    byPartner[p] = 0;
    last7DaysByPartner[p] = 0;
  }

  let totalClicks = 0;
  for (const row of allTimeRes.results || []) {
    const k = KNOWN_PARTNERS.includes(row.partner) ? row.partner : "other";
    const c = Number(row.clicks || 0);
    byPartner[k] = (byPartner[k] || 0) + c;
    totalClicks += c;
  }

  let totalClicks7d = 0;
  for (const row of sevenDayRes.results || []) {
    const k = KNOWN_PARTNERS.includes(row.partner) ? row.partner : "other";
    const c = Number(row.clicks_7d || 0);
    last7DaysByPartner[k] = (last7DaysByPartner[k] || 0) + c;
    totalClicks7d += c;
  }

  return {
    totalClicks,
    totalClicks7d,
    byPartner,
    last7DaysByPartner,
    recent: recentRes.results || [],
  };
}
