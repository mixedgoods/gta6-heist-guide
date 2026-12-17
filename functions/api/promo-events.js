import { normalizePartner } from "../_lib/affiliate-clicks.js";

const MAX_EVENT_BYTES = 2048;
const ALLOWED_TYPES = new Set(["impression", "click", "cycle", "dock_open"]);
const ALLOWED_VIEWPORTS = new Set(["mobile", "tablet", "desktop"]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

async function ensurePromoEventsTable(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS promo_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        slot_id TEXT NOT NULL,
        creative_id TEXT NOT NULL,
        partner TEXT NOT NULL,
        page_path TEXT DEFAULT '/',
        viewport TEXT DEFAULT 'desktop',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`
    )
    .run();
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

// Public /api/promo-events is strictly anonymous write-only viewability & CTR ingestion (POST only).
export async function onRequestGet() {
  return jsonResponse({ ok: false, error: "Method not allowed." }, 405, {
    Allow: "POST, OPTIONS",
  });
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env || !env.DB) {
      return jsonResponse({ ok: false, error: "Database unavailable." }, 500);
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_EVENT_BYTES) {
      return jsonResponse({ ok: false, error: "Payload too large." }, 413);
    }

    const rawText = await request.text();
    if (new TextEncoder().encode(rawText).byteLength > MAX_EVENT_BYTES) {
      return jsonResponse({ ok: false, error: "Payload too large." }, 413);
    }

    let body = {};
    if (rawText) {
      try {
        body = JSON.parse(rawText);
      } catch {
        return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
      }
    }

    const eventType = String(body.event_type || "").trim().toLowerCase();
    if (!ALLOWED_TYPES.has(eventType)) {
      return jsonResponse({ ok: false, error: "Unsupported event_type." }, 400);
    }

    const slotId = String(body.slot_id || "inline-mid").trim().replace(/[^a-z0-9_-]/gi, "").slice(0, 64) || "inline-mid";
    const creativeId = String(body.creative_id || "unknown").trim().replace(/[^a-z0-9_-]/gi, "").slice(0, 80) || "unknown";
    const partner = normalizePartner(body.partner, body.target_url || "");
    const pagePath = String(body.page_path || "/").trim().slice(0, 200) || "/";
    const rawVp = String(body.viewport || "desktop").trim().toLowerCase();
    const viewport = ALLOWED_VIEWPORTS.has(rawVp) ? rawVp : "desktop";

    await ensurePromoEventsTable(env.DB);

    await env.DB.prepare(
      `INSERT INTO promo_events (event_type, slot_id, creative_id, partner, page_path, viewport)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(eventType, slotId, creativeId, partner, pagePath, viewport)
      .run();

    return jsonResponse({ ok: true, event_type: eventType, partner, slot_id: slotId });
  } catch {
    return jsonResponse({ ok: false, error: "Unable to record promo event." }, 500);
  }
}

export async function onRequest() {
  return jsonResponse({ ok: false, error: "Method not allowed." }, 405, {
    Allow: "POST, OPTIONS",
  });
}
