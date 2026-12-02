import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const BANNED_MISLABELED_IMAGES = [
  '/assets/images/weapons/weapon-duo-heist.jpg',
  '/assets/images/weapons/weapon-goodtime-gear.jpg',
  '/assets/images/weapons/weapon-jason-rifle.jpg',
  '/assets/images/properties/gellhorn-industrial.jpg',
  '/assets/heists/illegal-ops.jpg',
  '/assets/weapon-frag-grenade.webp',
];

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function assertUniqueExistingImages(datasetName, items, expectedCount) {
  assert.equal(items.length, expectedCount, `${datasetName} expected ${expectedCount} items, got ${items.length}`);
  const seen = new Set();
  for (const item of items) {
    assert.ok(item.image && typeof item.image === 'string', `${datasetName} item "${item.name || item.id}" missing image`);
    assert.ok(!seen.has(item.image), `${datasetName} duplicate image detected: ${item.image}`);
    seen.add(item.image);
    const cleanPath = item.image.split('?')[0].replace(/^\//, '');
    const fullPath = path.join(PUBLIC, cleanPath);
    assert.ok(fs.existsSync(fullPath), `${datasetName} image missing on disk: ${item.image}`);
    for (const banned of BANNED_MISLABELED_IMAGES) {
      assert.notEqual(item.image.split('?')[0], banned, `${datasetName} uses banned/mislabeled image: ${banned}`);
    }
  }
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  PASS: ${name}`);
}

console.log('Running Final Quality & Organic Growth Integrity Tests...');

check('weapons.json has 25/25 unique existing non-mislabeled images', () => {
  const data = readJson('public/data/weapons.json');
  assertUniqueExistingImages('weapons.json', data.items, 25);
});

check('properties.json has 27/27 unique existing non-mislabeled images', () => {
  const data = readJson('public/data/properties.json');
  assertUniqueExistingImages('properties.json', data.items, 27);
});

check('gun-stores.json has 24/24 unique existing non-mislabeled images', () => {
  const data = readJson('public/data/gun-stores.json');
  assertUniqueExistingImages('gun-stores.json', data.items, 24);
});

check('all 27 public/weapons/*.html pages use clean imagery and no stale Nov 24 verification badges', () => {
  const dir = path.join(PUBLIC, 'weapons');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html'));
  assert.equal(files.length, 27, `Expected 27 weapon HTML pages, got ${files.length}`);
  for (const file of files) {
    const html = fs.readFileSync(path.join(dir, file), 'utf8');
    assert.ok(!html.includes('Last verified: 2026-11-24'), `${file} still contains stale Last verified: 2026-11-24`);
    for (const banned of BANNED_MISLABELED_IMAGES) {
      assert.ok(!html.includes(banned), `${file} still references banned/mislabeled image ${banned}`);
    }
  }
});

check('6-hour scheduled news automation workflow and live_intel.json / live-feed.json schema', () => {
  const workflow = readText('.github/workflows/daily-content-sync.yml');
  assert.ok(workflow.includes("cron: '0 */6 * * *'"), 'Workflow missing 6-hour cron schedule');

  const intel = readJson('public/data/live_intel.json');
  assert.equal(intel.scheduleIntervalHours, 6, 'live_intel.json must report scheduleIntervalHours: 6');
  assert.equal(intel.lastCheckSucceeded, true, 'live_intel.json must report lastCheckSucceeded: true');
  assert.ok(intel.lastCheckedUtc, 'live_intel.json missing lastCheckedUtc');
  assert.ok(Array.isArray(intel.intelFeed) && intel.intelFeed.length >= 10, 'live_intel.json should have >=10 real articles');

  const validClasses = new Set([
    'Official Rockstar',
    'Verified Gaming Press',
    'Reported Patch Coverage',
    'Unverified Glitch Report',
  ]);
  for (const a of intel.intelFeed) {
    assert.ok(a.title && a.source && a.link && a.date, `Article missing required metadata: ${JSON.stringify(a)}`);
    assert.ok(!String(a.link).includes('cwibc.co.id'), `Spam domain found in live_intel.json: ${a.link}`);
    assert.ok(validClasses.has(a.classification), `Unexpected classification "${a.classification}" on "${a.title}"`);
  }

  const feed = readJson('public/data/live-feed.json');
  assert.ok(feed.updated_utc, 'live-feed.json missing updated_utc');
  assert.ok(Array.isArray(feed.dispatches) && feed.dispatches.length >= 10, 'live-feed.json should have >=10 dispatches');
  const thumbs = new Set(feed.dispatches.map((d) => d.image).filter(Boolean));
  assert.ok(thumbs.size >= 4, `Expected >=4 rotated intel thumbnails in live-feed.json, got ${thumbs.size}`);
  for (const d of feed.dispatches) {
    assert.ok(!String(d.guideLink || '').includes('cwibc.co.id'), `Spam domain found in live-feed.json: ${d.guideLink}`);
  }
});

check('site-status.json and site-status.js gate last-checked display on real successful checks', () => {
  const status = readJson('public/data/site-status.json');
  assert.equal(status.lastCheckSucceeded, true, 'site-status.json missing lastCheckSucceeded: true');
  const js = readText('public/assets/js/site-status.js');
  assert.ok(js.includes('lastCheckSucceeded'), 'site-status.js must check lastCheckSucceeded before showing date');
});

check('date hygiene, ended Twitch campaign honesty, and no fabricated daily intel playbooks', () => {
  const indexHtml = readText('public/index.html');
  assert.ok(!indexHtml.includes('DATA VERIFIED NOV 2026'), 'index.html still contains stale DATA VERIFIED NOV 2026');

  const siteConfig = readText('public/site-config.js');
  assert.ok(!siteConfig.includes('Twitch Drops Live'), 'site-config.js still advertises ended Twitch Drops Live');

  for (const rel of ['public/drops.html', 'public/giveaways.html']) {
    const html = readText(rel);
    assert.ok(html.includes('Campaign Closed Nov 30, 2026'), `${rel} should mark Nov 18-30 Twitch drops ended`);
    assert.ok(!html.includes('Weekly 1.5X Heist Payout'), `${rel} still advertises unannounced weekly 1.5X rotation`);
  }

  const intelFn = readText('functions/api/intel.js');
  assert.ok(!intelFn.includes('DAILY AUTO-GENERATED PLAYBOOK') || !intelFn.includes('buildDailyOperationGuide(todayStr'), 'intel.js should not auto-insert fabricated daily playbooks');
  assert.ok(!intelFn.includes('60fps Storage Streaming'), 'intel.js still contains legacy 60fps Storage Streaming entry');

  const safeCodesHtml = readText('public/guides/gta-6-safe-codes.html');
  assert.ok(!safeCodesHtml.includes('Last checked <strong>November 24, 2026</strong>'), 'safe-codes still contains stale Nov 24 date');
  assert.ok(!safeCodesHtml.includes('10 Gang-Operation safes'), 'safe-codes still says 10 instead of 12 Gang-Operation safes');
});

check('_redirects has no invalid HTML-fragment rules and redirects GSC broken guide URLs', () => {
  const redir = readText('public/_redirects');
  assert.ok(!redir.includes('/hr</td>') && !redir.includes('/hr%3C/td%3E'), '_redirects still has invalid /hr</td> rules');
  assert.ok(redir.includes('/guides/weapons-gear'), '_redirects missing /guides/weapons-gear 301');
  assert.ok(redir.includes('/guides/live'), '_redirects missing /guides/live 301');
});

console.log(`\nALL ${passed} FINAL QUALITY INTEGRITY CHECKS PASSED.`);
