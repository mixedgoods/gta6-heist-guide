import assert from "node:assert/strict";
import { onRequestGet, onRequestPost } from "../functions/api/promo-events.js";

function createDb() {
  const inserts = [];
  return {
    inserts,
    prepare(sql) {
      if (sql.startsWith("CREATE TABLE")) {
        return { run: async () => ({ success: true }) };
      }
      if (sql.startsWith("INSERT INTO promo_events")) {
        return {
          bind(...values) {
            return { run: async () => inserts.push(values) };
          },
        };
      }
      throw new Error(`Unexpected SQL: ${sql}`);
    },
  };
}

async function postEvent(body, db) {
  const request = new Request("https://example.test/api/promo-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return onRequestPost({ request, env: { DB: db } });
}

// Verify GET is rejected (write-only public telemetry)
const getResp = await onRequestGet();
assert.equal(getResp.status, 405, "GET /api/promo-events must return 405");

const db = createDb();

// Verify IAB viewable impression tracking
const impResp = await postEvent({
  event_type: "impression",
  slot_id: "home-mid-bottom",
  creative_id: "awin-fopo-monitor",
  partner: "fopomonitor",
  page_path: "/",
  viewport: "desktop",
}, db);
assert.equal(impResp.status, 200);
assert.equal((await impResp.json()).partner, "fopomonitor");

// Verify click tracking with auto-detected Awin G FUEL partner
const clickResp = await postEvent({
  event_type: "click",
  slot_id: "auto-incontent",
  creative_id: "awin-gfuel-energy",
  partner: "",
  target_url: "https://www.awin1.com/cread.php?awinmid=112292&awinaffid=3162838",
  page_path: "/weapons",
  viewport: "mobile",
}, db);
assert.equal(clickResp.status, 200);
assert.equal((await clickResp.json()).partner, "gfuel");

// Verify map dock open tracking
const dockResp = await postEvent({
  event_type: "dock_open",
  slot_id: "map-dock",
  creative_id: "awin-fopo-monitor",
  partner: "fopomonitor",
  page_path: "/map",
  viewport: "mobile",
}, db);
assert.equal(dockResp.status, 200);

// Verify invalid event_type is rejected cleanly
const badResp = await postEvent({
  event_type: "drop_table",
  slot_id: "x",
  creative_id: "y",
}, db);
assert.equal(badResp.status, 400);
assert.equal(db.inserts.length, 3, "only valid promo events should be recorded");

console.log("promo-events.test.mjs (IAB viewability & CTR telemetry): PASS");
