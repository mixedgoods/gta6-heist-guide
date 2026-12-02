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
for (const payload of [
  { partner: "amazon", target_url: "https://example.test/outbound" },
  { partner: "other", target_url: "https://www.amazon.com/dp/B000000000" },
  { partner: "other", target_url: "https://amzn.to/example" },
]) {
  const response = await postClick(payload, db);
  assert.equal(response.status, 400, "Amazon tracking attempts must be rejected");
  assert.equal((await response.json()).ok, false);
}
assert.equal(db.inserts.length, 0, "rejected Amazon tracking attempts must not be stored");

const validResponse = await postClick({
  partner: "g2a",
  target_url: "https://www.g2a.com/n/reflink-4094b9aab5",
}, db);
assert.equal(validResponse.status, 200, "existing non-Amazon click tracking must remain functional");
assert.equal((await validResponse.json()).partner, "g2a");

const lookalikeResponse = await postClick({
  partner: "other",
  target_url: "https://amazon.com.example.test/outbound",
}, db);
assert.equal(lookalikeResponse.status, 200, "lookalike domains must not be misclassified as Amazon");
assert.equal(db.inserts.length, 2, "valid non-Amazon clicks must be stored");

console.log("clicks-no-amazon.test.mjs: PASS");
