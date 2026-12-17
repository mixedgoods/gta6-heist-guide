import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as clicksRoute from "../functions/api/clicks.js";
import * as adminMiddleware from "../functions/api/cd-admin/_middleware.js";
import * as affiliateReportRoute from "../functions/api/cd-admin/affiliate-report.js";
import * as contactInquiriesRoute from "../functions/api/cd-admin/contact-inquiries.js";
import * as subscribersAdminRoute from "../functions/api/cd-admin/subscribers.js";
import * as contactRoute from "../functions/api/contact.js";
import * as subscribeRoute from "../functions/api/subscribe.js";
import { resetJwksCache } from "../functions/_lib/cd-access.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const TEAM = "owner-test.cloudflareaccess.com";
const AUD = "aud-affiliate-report-test-123";
const ADMIN_EMAIL = "owner@gta6heistguide.com";

const keyPair = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
const pubJwk = { ...(await crypto.subtle.exportKey("jwk", keyPair.publicKey)), kid: "test-kid-1", use: "sig", alg: "RS256" };

function b64u(input) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function mintAccessJwt(overrides = {}) {
  const header = b64u(JSON.stringify({ alg: "RS256", kid: "test-kid-1", typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const payload = b64u(
    JSON.stringify({
      aud: [AUD],
      iss: `https://${TEAM}`,
      sub: "sub-owner-1",
      email: ADMIN_EMAIL,
      iat: now - 10,
      exp: now + 3600,
      ...overrides,
    })
  );
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    keyPair.privateKey,
    new TextEncoder().encode(`${header}.${payload}`)
  );
  return `${header}.${payload}.${b64u(sig)}`;
}

const origFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url) === `https://${TEAM}/cdn-cgi/access/certs`) {
    return new Response(JSON.stringify({ keys: [pubJwk] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  return origFetch(url, init);
};

function createMockD1() {
  const clicks = [];
  const subscribers = [
    { id: 1, email: "vip@example.com", callsign: "Lucia", platform: "PS5", role: "Mastermind", discord_tag: "lucia#0001", marketing_opt_in: 1, created_at: "2026-11-25 12:00:00" },
  ];
  const inquiries = [
    { id: 1, name: "Sponsor", email: "sponsor@example.com", inquiry_type: "sponsor", budget: "$5k", message: "Hello", source_page: "/contact.html", created_at: "2026-11-25 12:00:00" },
  ];

  return {
    clicks,
    subscribers,
    inquiries,
    prepare(sql) {
      let bound = [];
      return {
        bind(...args) {
          bound = args;
          return this;
        },
        async run() {
          if (/INSERT INTO affiliate_clicks/i.test(sql)) {
            clicks.push({
              id: clicks.length + 1,
              partner: bound[0],
              placement: bound[1],
              page_path: bound[2],
              target_url: bound[3],
              created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
            });
          } else if (/INSERT INTO contact_inquiries/i.test(sql)) {
            inquiries.push({
              id: inquiries.length + 1,
              name: bound[0],
              email: bound[1],
              inquiry_type: bound[2],
              budget: bound[3],
              message: bound[4],
              source_page: bound[5],
              created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
            });
          } else if (/INSERT INTO subscribers/i.test(sql)) {
            subscribers.push({
              id: subscribers.length + 1,
              email: bound[0],
              callsign: bound[1],
              platform: bound[2],
              role: bound[3],
              discord_tag: bound[4],
              marketing_opt_in: bound[5],
              created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
            });
          }
          return { success: true };
        },
        async first() {
          if (/COUNT\(\*\) AS count FROM subscribers/i.test(sql)) {
            return { count: subscribers.length };
          }
          return null;
        },
        async all() {
          if (/GROUP BY partner ORDER BY clicks DESC/i.test(sql)) {
            const map = new Map();
            for (const c of clicks) map.set(c.partner, (map.get(c.partner) || 0) + 1);
            return { results: [...map.entries()].map(([partner, cnt]) => ({ partner, clicks: cnt })) };
          }
          if (/clicks_7d/i.test(sql)) {
            const map = new Map();
            for (const c of clicks) map.set(c.partner, (map.get(c.partner) || 0) + 1);
            return { results: [...map.entries()].map(([partner, cnt]) => ({ partner, clicks_7d: cnt })) };
          }
          if (/FROM affiliate_clicks ORDER BY id DESC LIMIT 20/i.test(sql)) {
            return { results: [...clicks].reverse().slice(0, 20) };
          }
          if (/FROM contact_inquiries/i.test(sql)) {
            return { results: [...inquiries].reverse() };
          }
          if (/FROM subscribers ORDER BY id DESC/i.test(sql)) {
            return { results: [...subscribers].reverse() };
          }
          return { results: [] };
        },
      };
    },
  };
}

async function callProtectedAdmin(routeMod, request, env) {
  const data = {};
  const handler = request.method === "GET" ? routeMod.onRequestGet : routeMod.onRequest;
  return adminMiddleware.onRequest({
    request,
    env,
    data,
    next: () => handler({ request, env, data }),
  });
}

test("SEC-A: GET /api/clicks?key=syndicateadmin cannot access reports (405)", async () => {
  const db = createMockD1();
  const req = new Request("https://www.gta6heistguide.com/api/clicks?key=syndicateadmin", { method: "GET" });
  const res = await clicksRoute.onRequestGet({ request: req, env: { DB: db } });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  const body = await res.json();
  assert.equal(body.ok, false);
  assert.equal("totalClicks" in body, false);
  assert.equal("recent" in body, false);
});

test("SEC-B: GET /api/contact?key=syndicateadmin cannot access inquiries (405)", async () => {
  const db = createMockD1();
  for (const qs of ["", "?key=syndicateadmin", "?key=supersecret"]) {
    const req = new Request(`https://www.gta6heistguide.com/api/contact${qs}`, { method: "GET" });
    const res = await contactRoute.onRequestGet({ request: req, env: { DB: db, ADMIN_KEY: "supersecret" } });
    assert.equal(res.status, 405);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    const body = await res.json();
    assert.equal(body.ok, false);
    assert.equal("inquiries" in body, false);
  }
});

test("SEC-C: GET /api/subscribe?list=1 or ?export=csv cannot access PII (403); public count works (200)", async () => {
  const db = createMockD1();
  for (const qs of ["?list=1", "?list=1&key=syndicateadmin", "?export=csv&key=syndicateadmin", "?export=csv&key=supersecret"]) {
    const req = new Request(`https://www.gta6heistguide.com/api/subscribe${qs}`, { method: "GET" });
    const res = await subscribeRoute.onRequestGet({ request: req, env: { DB: db, ADMIN_KEY: "supersecret" } });
    assert.equal(res.status, 403);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    const body = await res.json();
    assert.equal(body.ok, false);
    assert.equal("subscribers" in body, false);
  }

  const pubRes = await subscribeRoute.onRequestGet({
    request: new Request("https://www.gta6heistguide.com/api/subscribe", { method: "GET" }),
    env: { DB: db },
  });
  assert.equal(pubRes.status, 200);
  const pubData = await pubRes.json();
  assert.equal(pubData.ok, true);
  assert.equal(pubData.totalSubscribers, 1);
  assert.equal("subscribers" in pubData, false);
});

test("SEC-D: /api/cd-admin/* endpoints fail closed (503) when Cloudflare Access env vars are missing", async () => {
  const db = createMockD1();
  for (const [routeMod, url] of [
    [affiliateReportRoute, "https://www.gta6heistguide.com/api/cd-admin/affiliate-report"],
    [contactInquiriesRoute, "https://www.gta6heistguide.com/api/cd-admin/contact-inquiries"],
    [subscribersAdminRoute, "https://www.gta6heistguide.com/api/cd-admin/subscribers"],
    [subscribersAdminRoute, "https://www.gta6heistguide.com/api/cd-admin/subscribers?export=csv"],
  ]) {
    const res = await callProtectedAdmin(routeMod, new Request(url, { method: "GET" }), { DB: db });
    assert.equal(res.status, 503);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    assert.match(res.headers.get("X-Robots-Tag") || "", /noindex/);
  }
});

test("SEC-E: /api/cd-admin/* reject missing/forged JWT (401) and non-allowlisted email (403)", async () => {
  resetJwksCache();
  const db = createMockD1();
  const env = {
    DB: db,
    CF_ACCESS_TEAM_DOMAIN: TEAM,
    CF_ACCESS_AUD: AUD,
    CD_ADMIN_EMAILS: ADMIN_EMAIL,
  };

  const intruderJwt = await mintAccessJwt({ email: "intruder@example.com" });

  for (const [routeMod, url] of [
    [affiliateReportRoute, "https://www.gta6heistguide.com/api/cd-admin/affiliate-report"],
    [contactInquiriesRoute, "https://www.gta6heistguide.com/api/cd-admin/contact-inquiries"],
    [subscribersAdminRoute, "https://www.gta6heistguide.com/api/cd-admin/subscribers"],
  ]) {
    const noTok = await callProtectedAdmin(routeMod, new Request(url), env);
    assert.equal(noTok.status, 401);

    const forged = await callProtectedAdmin(
      routeMod,
      new Request(url, { headers: { "Cf-Access-Jwt-Assertion": "a.b.c" } }),
      env
    );
    assert.equal(forged.status, 401);

    const notAllowed = await callProtectedAdmin(
      routeMod,
      new Request(url, { headers: { "Cf-Access-Jwt-Assertion": intruderJwt } }),
      env
    );
    assert.equal(notAllowed.status, 403);
  }
});

test("SEC-F: Valid Cloudflare Access RS256 JWT grants authorized owner access to all 3 admin endpoints", async () => {
  resetJwksCache();
  const db = createMockD1();
  const env = {
    DB: db,
    CF_ACCESS_TEAM_DOMAIN: TEAM,
    CF_ACCESS_AUD: AUD,
    CD_ADMIN_EMAILS: ADMIN_EMAIL,
  };

  for (const payload of [
    { partner: "exitlag", placement: "hero_card", page_path: "/guides/", target_url: "https://www.exitlag.com/" },
    { partner: "g2a", placement: "sidebar", page_path: "/", target_url: "https://www.g2a.com/n/reflink-4094b9aab5" },
  ]) {
    const postRes = await clicksRoute.onRequestPost({
      request: new Request("https://www.gta6heistguide.com/api/clicks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
      env,
    });
    assert.equal(postRes.status, 200);
  }

  const ownerJwt = await mintAccessJwt();

  const affRes = await callProtectedAdmin(
    affiliateReportRoute,
    new Request("https://www.gta6heistguide.com/api/cd-admin/affiliate-report", {
      headers: { "Cf-Access-Jwt-Assertion": ownerJwt },
    }),
    env
  );
  assert.equal(affRes.status, 200);
  assert.equal(affRes.headers.get("Cache-Control"), "no-store");
  assert.match(affRes.headers.get("X-Robots-Tag") || "", /noindex/);
  const affData = await affRes.json();
  assert.equal(affData.ok, true);
  assert.equal(affData.totalClicks, 2);
  assert.equal(affData.byPartner.exitlag, 1);
  assert.equal(affData.byPartner.g2a, 1);

  const conRes = await callProtectedAdmin(
    contactInquiriesRoute,
    new Request("https://www.gta6heistguide.com/api/cd-admin/contact-inquiries", {
      headers: { "Cf-Access-Jwt-Assertion": ownerJwt },
    }),
    env
  );
  assert.equal(conRes.status, 200);
  const conData = await conRes.json();
  assert.equal(conData.ok, true);
  assert.equal(conData.totalInquiries, 1);
  assert.equal(conData.inquiries[0].email, "sponsor@example.com");

  const subRes = await callProtectedAdmin(
    subscribersAdminRoute,
    new Request("https://www.gta6heistguide.com/api/cd-admin/subscribers", {
      headers: { "Cf-Access-Jwt-Assertion": ownerJwt },
    }),
    env
  );
  assert.equal(subRes.status, 200);
  const subData = await subRes.json();
  assert.equal(subData.ok, true);
  assert.equal(subData.subscribers.length, 1);
  assert.equal(subData.subscribers[0].email, "vip@example.com");

  const csvRes = await callProtectedAdmin(
    subscribersAdminRoute,
    new Request("https://www.gta6heistguide.com/api/cd-admin/subscribers?export=csv", {
      headers: { "Cf-Access-Jwt-Assertion": ownerJwt },
    }),
    env
  );
  assert.equal(csvRes.status, 200);
  assert.match(csvRes.headers.get("Content-Type") || "", /text\/csv/);
  const csvText = await csvRes.text();
  assert.match(csvText, /id,email,callsign/);
  assert.match(csvText, /vip@example\.com/);
});

test("SEC-G: Public POST /api/clicks, /api/contact, and /api/subscribe remain functional with validation", async () => {
  const db = createMockD1();
  const env = { DB: db };

  const okClick = await clicksRoute.onRequestPost({
    request: new Request("https://www.gta6heistguide.com/api/clicks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partner: "g2a", placement: "guide_card", page_path: "/", target_url: "https://www.g2a.com/n/test" }),
    }),
    env,
  });
  assert.equal(okClick.status, 200);

  const amazonClick = await clicksRoute.onRequestPost({
    request: new Request("https://www.gta6heistguide.com/api/clicks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partner: "amazon", placement: "home-showroom", page_path: "/", target_url: "https://www.amazon.com/dp/B0FY6X2XXY?tag=gta6heistguid-20" }),
    }),
    env,
  });
  assert.equal(amazonClick.status, 200);
  assert.equal((await amazonClick.json()).partner, "amazon");

  const bigClick = await clicksRoute.onRequestPost({
    request: new Request("https://www.gta6heistguide.com/api/clicks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partner: "g2a", target_url: "https://g2a.com/" + "a".repeat(5000) }),
    }),
    env,
  });
  assert.equal(bigClick.status, 413);

  const okContact = await contactRoute.onRequestPost({
    request: new Request("https://www.gta6heistguide.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test User", email: "test@example.com", message: "Correction note" }),
    }),
    env,
  });
  assert.equal(okContact.status, 200);

  const okSub = await subscribeRoute.onRequestPost({
    request: new Request("https://www.gta6heistguide.com/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "player@example.com", callsign: "Jason", platform: "PS5" }),
    }),
    env,
  });
  assert.equal(okSub.status, 200);
  const subBody = await okSub.json();
  assert.equal(subBody.ok, true);
  assert.equal(subBody.totalSubscribers, 2);
});

test("SEC-H: Zero syndicateadmin or ADMIN_KEY references remain in functions/ or public/", () => {
  const dirs = [path.join(ROOT, "functions"), path.join(ROOT, "public")];
  const matches = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(js|mjs|html|json)$/i.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        if (/syndicateadmin|ADMIN_KEY/.test(text)) {
          matches.push(path.relative(ROOT, full));
        }
      }
    }
  }
  for (const d of dirs) walk(d);
  assert.deepEqual(matches, []);
});
