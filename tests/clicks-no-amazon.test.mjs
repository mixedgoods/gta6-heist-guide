import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/clicks.js";

function createDb() {
  const inserts = [];
  return {
    inserts,
    prepare(sql) {
      if (sql.startsWith("CREATE TABLE")) {
        return { run: async () => ({ success: true }) };
      }
      if (sql.startsWith("INSERT INTO affiliate_clicks")) {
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

async function postClick(body, db) {
  const request = new Request("https://example.test/api/clicks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return onRequestPost({ request, env: { DB: db } });
}

const db = createDb();

// Verify Amazon Associates clicks are cleanly recorded
const amazonResp = await postClick({
  partner: "amazon",
  placement: "home-showroom-carousel",
  page_path: "/",
  target_url: "https://www.amazon.com/dp/B0FY6X2XXY?tag=gta6heistguid-20",
}, db);
assert.equal(amazonResp.status, 200, "Amazon Associates click tracking must succeed");
assert.equal((await amazonResp.json()).partner, "amazon");

// Verify Awin / Wondershare clicks are cleanly recorded
const awinResp = await postClick({
  partner: "wondershare",
  placement: "gaming-gear-showroom",
  page_path: "/gaming-gear/",
  target_url: "https://www.awin1.com/cread.php?s=4961004&v=88453&q=620815&r=3162838",
}, db);
assert.equal(awinResp.status, 200, "Wondershare Awin click tracking must succeed");
assert.equal((await awinResp.json()).partner, "wondershare");

// Verify G2A clicks remain functional
const g2aResp = await postClick({
  partner: "g2a",
  target_url: "https://www.g2a.com/n/reflink-4094b9aab5",
}, db);
assert.equal(g2aResp.status, 200, "G2A click tracking must remain functional");
assert.equal((await g2aResp.json()).partner, "g2a");

// Verify URL-based Amazon & Prime Video partner auto-detection
const autoAmazonResp = await postClick({
  partner: "",
  target_url: "https://www.amazon.com/dp/B0C47ZX1WB?tag=gta6heistguid-20",
}, db);
assert.equal(autoAmazonResp.status, 200);
assert.equal((await autoAmazonResp.json()).partner, "amazon");

const primeVideoResp = await postClick({
  partner: "",
  target_url: "https://www.primevideo.com/addons?tag=gta6heistguid-20",
}, db);
assert.equal(primeVideoResp.status, 200, "Prime Video bounty click tracking must succeed");
assert.equal((await primeVideoResp.json()).partner, "amazon");

// Verify approved Awin & PartnerStack partners auto-detect and record cleanly
const gfuelResp = await postClick({
  partner: "",
  placement: "home-showroom-carousel",
  page_path: "/",
  target_url: "https://www.awin1.com/cread.php?awinmid=112292&awinaffid=3162838",
}, db);
assert.equal(gfuelResp.status, 200, "G FUEL Awin click tracking must succeed");
assert.equal((await gfuelResp.json()).partner, "gfuel");

const fopoResp = await postClick({
  partner: "",
  placement: "gaming-gear-showroom",
  page_path: "/gaming-gear/",
  target_url: "https://www.awin1.com/cread.php?awinmid=42800&awinaffid=3162838",
}, db);
assert.equal(fopoResp.status, 200, "FOPOMonitor Awin click tracking must succeed");
assert.equal((await fopoResp.json()).partner, "fopomonitor");

const elevenResp = await postClick({
  partner: "",
  placement: "gaming-gear-showroom",
  page_path: "/gaming-gear/",
  target_url: "https://try.elevenlabs.io/1qng1ppub3a1",
}, db);
assert.equal(elevenResp.status, 200, "ElevenLabs PartnerStack click tracking must succeed");
assert.equal((await elevenResp.json()).partner, "elevenlabs");

// Verify lookalike domains are not misclassified as Amazon
const lookalikeResponse = await postClick({
  partner: "other",
  target_url: "https://amazon.com.example.test/outbound",
}, db);
assert.equal(lookalikeResponse.status, 200, "lookalike domains must not be misclassified as Amazon");
assert.equal((await lookalikeResponse.json()).partner, "other");
assert.equal(db.inserts.length, 9, "all 9 valid affiliate clicks must be stored");

console.log("clicks-no-amazon.test.mjs (multi-partner click tracking): PASS");
