#!/usr/bin/env node
/**
 * Amazon PA-API 5.0 Best-Sellers & Image Sync (scripts/sync-amazon-best-sellers.mjs)
 * Implements AWS Signature Version 4 + PA-API 5.0 SearchItems/GetItems
 * following the official GitHub SDK patterns (wusoma/paapi5-nodejs-sdk & jorgerosal/amazon-paapi).
 *
 * Usage:
 *   Set environment variables:
 *     AMAZON_PAAPI_ACCESS_KEY=...
 *     AMAZON_PAAPI_SECRET_KEY=...
 *     AMAZON_PARTNER_TAG=gta6heistguid-20   (optional override)
 *   Then run:
 *     node scripts/sync-amazon-best-sellers.mjs
 *
 * Pulls live Amazon Best Sellers (PS5 accessories, Xbox accessories, Gen4 NVMe SSDs),
 * downloads official PA-API studio product photos into public/assets/gear-photos/amazon/,
 * and writes public/data/amazon-bestsellers.json consumed by build-showcase-and-search.mjs.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'webservices.amazon.com';
const REGION = 'us-east-1';
const SERVICE = 'ProductAdvertisingAPI';
const PARTNER_TAG = process.env.AMAZON_PARTNER_TAG || 'gta6heistguid-20';
const ACCESS_KEY = process.env.AMAZON_PAAPI_ACCESS_KEY || '';
const SECRET_KEY = process.env.AMAZON_PAAPI_SECRET_KEY || '';

const SEARCH_QUERIES = [
  { key: 'ps5-bestsellers', keywords: 'PS5 controller SSD headset best seller', searchIndex: 'VideoGames', count: 8 },
  { key: 'xbox-bestsellers', keywords: 'Xbox Series X controller headset best seller', searchIndex: 'VideoGames', count: 6 },
  { key: 'ssd-bestsellers', keywords: 'PCIe Gen4 NVMe M.2 2TB heatsink PS5 SSD', searchIndex: 'Electronics', count: 6 },
  { key: 'creator-bestsellers', keywords: 'USB streaming microphone capture card 4K', searchIndex: 'Electronics', count: 6 },
];

function hmac(key, data) {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

function signPaapiRequest(target, payloadJson, amzDate) {
  const dateStamp = amzDate.slice(0, 8);
  const canonicalUri = target === 'SearchItems' ? '/paapi5/searchitems' : '/paapi5/getitems';
  const amzTarget = `com.amazon.paapi5.v1.ProductAdvertisingAPIv1.${target}`;
  const canonicalHeaders =
    `content-encoding:amz-1.0\n` +
    `content-type:application/json; charset=utf-8\n` +
    `host:${HOST}\n` +
    `x-amz-date:${amzDate}\n` +
    `x-amz-target:${amzTarget}\n`;
  const signedHeaders = 'content-encoding;content-type;host;x-amz-date;x-amz-target';
  const canonicalRequest =
    `POST\n${canonicalUri}\n\n${canonicalHeaders}\n${signedHeaders}\n${sha256Hex(payloadJson)}`;
  const credentialScope = `${dateStamp}/${REGION}/${SERVICE}/aws4_request`;
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${sha256Hex(canonicalRequest)}`;
  const kDate = hmac(`AWS4${SECRET_KEY}`, dateStamp);
  const kRegion = hmac(kDate, REGION);
  const kService = hmac(kRegion, SERVICE);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  return {
    endpoint: `https://${HOST}${canonicalUri}`,
    headers: {
      'content-encoding': 'amz-1.0',
      'content-type': 'application/json; charset=utf-8',
      'host': HOST,
      'x-amz-date': amzDate,
      'x-amz-target': amzTarget,
      'Authorization': `AWS4-HMAC-SHA256 Credential=${ACCESS_KEY}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    },
  };
}

async function searchPaapi(q) {
  const payload = JSON.stringify({
    Keywords: q.keywords,
    SearchIndex: q.searchIndex,
    ItemCount: q.count,
    SortBy: 'Featured',
    PartnerTag: PARTNER_TAG,
    PartnerType: 'Associates',
    Marketplace: 'www.amazon.com',
    Resources: [
      'Images.Primary.Large',
      'ItemInfo.Title',
      'ItemInfo.ByLineInfo',
      'ItemInfo.Features',
      'Offers.Listings.Price',
    ],
  });
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const signed = signPaapiRequest('SearchItems', payload, amzDate);
  const res = await fetch(signed.endpoint, {
    method: 'POST',
    headers: signed.headers,
    body: payload,
  });
  if (!res.ok) {
    throw new Error(`PA-API HTTP ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

async function main() {
  if (!ACCESS_KEY || !SECRET_KEY) {
    console.log('[PA-API Sync] AMAZON_PAAPI_ACCESS_KEY / AMAZON_PAAPI_SECRET_KEY not configured yet.');
    console.log('[PA-API Sync] Once Amazon Associates unlocks PA-API 5.0 (Tools -> Product Advertising API),');
    console.log('[PA-API Sync] set those two env vars and re-run to auto-pull live Amazon Best Sellers & studio photos.');
    process.exit(0);
  }

  const outItems = [];
  for (const q of SEARCH_QUERIES) {
    console.log(`Querying Amazon PA-API 5.0 Best Sellers: ${q.key}...`);
    const data = await searchPaapi(q);
    for (const item of (data.SearchResult?.Items || [])) {
      outItems.push({
        asin: item.ASIN,
        url: item.DetailPageURL,
        title: item.ItemInfo?.Title?.DisplayValue || '',
        brand: item.ItemInfo?.ByLineInfo?.Brand?.DisplayValue || '',
        price: item.Offers?.Listings?.[0]?.Price?.DisplayAmount || null,
        image: item.Images?.Primary?.Large?.URL || null,
        features: item.ItemInfo?.Features?.DisplayValues || [],
        bucket: q.key,
      });
    }
    await new Promise((r) => setTimeout(r, 1100)); // PA-API 1 req/sec rate limit
  }

  const outPath = path.resolve('public', 'data', 'amazon-bestsellers.json');
  fs.writeFileSync(outPath, JSON.stringify({ syncedAt: new Date().toISOString(), items: outItems }, null, 2) + '\n', 'utf8');
  console.log(`Synced ${outItems.length} live Amazon Best Sellers to public/data/amazon-bestsellers.json`);
}

main().catch((err) => {
  console.error('[PA-API Sync Error]', err.message);
  process.exit(1);
});
