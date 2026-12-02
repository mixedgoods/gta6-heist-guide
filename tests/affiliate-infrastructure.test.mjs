// Stage Two affiliate infrastructure tests.
// Run: node tests/affiliate-infrastructure.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const source = fs.readFileSync(path.join(root, "public/js/affiliates.js"), "utf8");

const readyCallbacks = [];
const htmlFiles = [];
function walkHtml(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walkHtml(fullPath);
    else if (entry.isFile() && entry.name.endsWith(".html")) htmlFiles.push(fullPath);
  }
}
walkHtml(path.join(root, "public"));

const slots = [];
const slotGroups = [];
for (const htmlFile of htmlFiles) {
  const html = fs.readFileSync(htmlFile, "utf8");
  const pageSlots = [];
  html.replace(/<[^>]*\bdata-aff-slot="[^"]*"[^>]*>/g, (tag) => {
    const attributes = {};
    tag.replace(/([\w-]+)="([^"]*)"/g, (_match, name, value) => {
      attributes[name] = value;
      return _match;
    });
    const slot = {
      page: htmlFile,
      attributes,
      innerHTML: "",
      style: {},
      hidden: false,
      getAttribute(name) { return this.attributes[name] ?? null; },
      setAttribute(name, value) { this.attributes[name] = String(value); },
      removeAttribute(name) { delete this.attributes[name]; },
    };
    slots.push(slot);
    pageSlots.push(slot);
    return tag;
  });
  if (pageSlots.length) slotGroups.push(pageSlots);
}

let currentSlots = [];
const documentStub = {
  readyState: "complete",
  addEventListener: (name, fn) => readyCallbacks.push({ name, fn }),
  querySelectorAll: (selector) => selector === "[data-aff-slot]" ? currentSlots : [],
};

const windowStub = {
  document: documentStub,
  location: { pathname: "/", origin: "https://www.gta6heistguide.com" },
  matchMedia: () => ({ matches: false }),
  addEventListener: () => {},
  CustomEvent: function CustomEvent(name, init) { this.type = name; this.detail = init?.detail; },
  dispatchEvent: () => true,
  localStorage: { getItem: () => null, setItem: () => {} },
};
windowStub.window = windowStub;
windowStub.self = windowStub;

const context = vm.createContext({
  window: windowStub,
  document: documentStub,
  location: windowStub.location,
  navigator: { sendBeacon: () => true },
  URL,
  Object,
  Array,
  String,
  Math,
  Date,
  console,
  setTimeout,
  clearTimeout,
});
vm.runInContext(source, context, { filename: "public/js/affiliates.js" });

const registry = windowStub.GTA6_AFFILIATE_REGISTRY;
assert.ok(registry, "registry must be exposed");
assert.deepEqual(Array.from(windowStub.GTA6AffiliateCards.supportedNetworks).sort(), ["awin", "cj", "impact", "rakuten"]);
assert.equal(Object.isFrozen(registry), true, "registry root must be immutable");
assert.equal(Object.isFrozen(registry.logitech), true, "registry entries must be immutable");
assert.equal(Object.isFrozen(registry.logitech.allowedHosts), true, "nested registry arrays must be immutable");
assert.throws(() => { registry.logitech.enabled = true; }, { name: "TypeError" }, "registry status must reject mutation");
assert.throws(() => { registry.logitech.allowedHosts.push("unrelated.invalid"); }, { name: "TypeError" }, "registry host allowlists must reject mutation");
assert.deepEqual(Array.from(registry.logitech.allowedHosts), [], "mutation attempts must not alter trusted hosts");

for (const id of ["logitech", "razer", "greenmangaming", "fanatical", "newegg", "gamestop"]) {
  assert.equal(registry[id].approvedActive, false, `${id} must not be approved active`);
  assert.equal(registry[id].enabled, false, `${id} must remain disabled`);
  assert.equal(registry[id].advertiserId, null, `${id} must not have a fabricated advertiser ID`);
  assert.equal(registry[id].publisherId, null, `${id} must not have a fabricated publisher ID`);
  assert.equal(registry[id].trackingUrlVerified, false, `${id} must not have a verified tracking URL`);
  assert.deepEqual(Array.from(registry[id].verifiedTrackingUrls), [], `${id} must have no fabricated tracking URLs`);
}
assert.equal(registry.wondershare.applicationStatus, "approved_active", "Wondershare must use the authenticated Awin approval status");
assert.equal(registry.wondershare.advertiserId, "88453", "Wondershare must use the Awin advertiser ID");
assert.equal(registry.wondershare.publisherId, "3162838", "Wondershare must use the authenticated Awin publisher ID");
assert.equal(registry.wondershare.approvedActive, true, "joined Awin advertiser must be approved and active");
assert.equal(registry.wondershare.enabled, true, "verified Wondershare offer must be enabled");
assert.deepEqual(Array.from(registry.wondershare.verifiedTrackingUrls), [
  "https://www.awin1.com/cread.php?s=4961004&v=88453&q=620815&r=3162838",
], "Wondershare must use the exact Awin-issued creative URL");
assert.equal(registry.logitech.network, "impact", "Logitech must use its configured network");
assert.deepEqual(Array.from(registry.fanatical.networkOptions), ["cj", "awin"], "Fanatical must support its two potential network options");
assert.equal(registry.newegg.network, "rakuten", "Newegg must use its configured network");
assert.equal(Object.hasOwn(registry, "amazon"), false, "Amazon must not remain in the active advertiser registry");

const cards = windowStub.GTA6AffiliateCards;
assert.ok(cards, "affiliate card API must be exposed");
assert.deepEqual(Object.keys(cards.catalog).sort(), ["cutflow", "exitlag", "g2a"], "only existing non-Amazon catalog entries may remain (Filmora removed per owner request)");
assert.equal(Object.isFrozen(cards.catalog), true, "catalog root must be immutable");
assert.doesNotMatch(source, /amazon\.com|amazonTag|data-amazon-link|amazonKey|trackingId/, "affiliate runtime must not retain Amazon tracking configuration");

for (const productId of Object.keys(cards.catalog)) {
  const product = cards.catalog[productId];
  assert.equal(Object.isFrozen(product), true, `${productId} must be immutable`);
  assert.equal(Array.isArray(product.offers), true, `${productId} must prepare a network-neutral offer array`);
  // All remaining products (cutflow, exitlag, g2a) have no approved active offers yet
  assert.equal(product.offers.length, 0, `${productId} must remain unavailable without an approved verified offer`);
  assert.equal(cards.resolveActiveOffers(product).length, 0, `${productId} must not resolve an active offer`);
  assert.equal(cards.renderCardHtml(product, "standard"), "", `${productId} must not render an inactive CTA`);
}

for (const id of ["logitech", "razer", "greenmangaming", "fanatical", "newegg", "gamestop"]) {
  assert.equal(cards.validateTrackingUrl("https://example.com/tracking", id), false, `${id} must fail closed`);
  assert.equal(cards.validateTrackingUrl("https://click.example.com/PLACEHOLDER", id), false, `${id} must reject placeholder URLs`);
}

assert.equal(cards.validateTrackingUrl("javascript:alert(1)", "logitech"), false, "unsafe URLs must fail closed");
assert.equal(cards.validateTrackingUrl("https://click.impact.com/track?x=PLACEHOLDER", "logitech"), false, "placeholder tracking URLs must fail closed");
assert.equal(cards.validateTrackingUrl("https://www.awin1.com/cread.php?s=4961004&v=88453&q=620815&r=3162838", "wondershare"), true, "exact Awin-issued link must validate");
assert.equal(cards.validateTrackingUrl("https://www.awin1.com/cread.php?s=4961004&v=88453&q=620815&r=9999999", "wondershare"), false, "Awin URL for a different publisher must fail exact verification");
assert.equal(cards.validateTrackingUrl("https://awin1.com/cread.php?s=4961004&v=88453&q=620815&r=3162838", "wondershare"), false, "unexpected Awin host must fail verification");
assert.equal(cards.validateTrackingUrl("https://www.amazon.com/dp/B00001P4ZH?tag=example", "amazon"), false, "removed merchants must not validate tracking URLs");
assert.equal(cards.resolveActiveOffers({ id: "g2a", offers: [{ merchant: "logitech", url: "https://example.com/forged" }] }).length, 0, "forged products must not resolve active offers");
assert.equal(cards.renderCardHtml({ id: "g2a", partner: "logitech", url: "https://example.com/forged" }, "standard"), "", "caller-forged products must not render a CTA");
assert.equal(cards.renderSlotHtml({ slotId: "empty-default", context: "default", count: 4 }), "", "a slot without approved offers must render no markup");
assert.equal(cards.renderSlotHtml({ slotId: "empty-explicit", products: "dualsenseWhite", count: 1 }), "", "removed Amazon catalog entries must not render through explicit slot IDs");

const originalRegistry = windowStub.GTA6_AFFILIATE_REGISTRY;
windowStub.GTA6_AFFILIATE_REGISTRY = {
  logitech: {
    network: "impact",
    applicationStatus: "approved_active",
    approvedActive: true,
    enabled: true,
    trackingUrlVerified: true,
    advertiserId: "fabricated",
    publisherId: "fabricated",
    allowedHosts: ["unrelated.invalid"],
    verifiedTrackingUrls: ["https://unrelated.invalid/click?id=fabricated"],
  },
};
assert.equal(cards.validateTrackingUrl("https://unrelated.invalid/click?id=fabricated", "logitech"), false, "replacing the public registry must not activate a merchant");
windowStub.GTA6_AFFILIATE_REGISTRY = originalRegistry;

let slotCount = 0;
for (const htmlFile of htmlFiles) {
  const html = fs.readFileSync(htmlFile, "utf8");
  slotCount += (html.match(/data-aff-slot="/g) || []).length;
}
assert.equal(slotCount, 30, "all 30 dynamic affiliate slots must remain mounted (Filmora and empty gaming-gear slots removed)");
assert.equal(slots.length, 30, "test DOM must represent all 30 dynamic slots");
for (const pageSlots of slotGroups) {
  currentSlots = pageSlots;
  cards.mountAll();
}
assert.equal(slots.every((slot) => slot.getAttribute("data-aff-mounted") === "1"), true, "runtime renderer must mount every dynamic slot");
// Filmora has been removed: no slots should render filmora16 content
const renderedFilmoraSlots = slots.filter((slot) => slot.innerHTML.includes("filmora16"));
assert.equal(renderedFilmoraSlots.length, 0, "Filmora has been removed — no slots may render filmora16 content");
// All remaining slots should be empty and hidden (no active approved offers for cutflow/exitlag/g2a pending approval)
assert.equal(
  slots.filter((slot) => slot.innerHTML === "" && slot.hidden === true).length,
  slots.length,
  "slots without an approved offer must remain empty and hidden"
);
assert.equal((source.match(/GTA6Track\(['"]affiliate_click['"]/g) || []).length, 0, "affiliate module must not duplicate site-wide click analytics");

console.log("affiliate-infrastructure.test.mjs: PASS");
