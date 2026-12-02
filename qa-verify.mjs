#!/usr/bin/env node
/**
 * Deterministic, read-only release verification script for GTA6HeistGuide.
 * Never modifies source files, rewrites manifests, or emits dirty timestamps/reports.
 *
 * Usage:
 *   node qa-verify.mjs                (strict release check; requires clean git status)
 *   node qa-verify.mjs --allow-dirty  (pre-commit check; marks clean-tree as NOT TESTED)
 */

import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const MANIFEST_PATH = path.join(ROOT_DIR, 'scripts', 'qa-release-manifest.json');
const ALLOW_DIRTY = process.argv.includes('--allow-dirty');
const CANONICAL_ORIGIN = 'https://www.gta6heistguide.com';

const results = [];

function record(id, title, status, detail) {
  results.push({ id, title, status, detail });
}

function sha256Upper(filePath) {
  const bytes = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
}

function resolvePublicPath(webPath) {
  const clean = String(webPath || '').split('?')[0].split('#')[0];
  if (!clean.startsWith('/')) return null;
  if (clean === '/') {
    const idx = path.join(PUBLIC_DIR, 'index.html');
    return fs.existsSync(idx) ? idx : null;
  }
  const rel = clean.slice(1);
  const direct = path.join(PUBLIC_DIR, rel);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  if (clean.endsWith('/')) {
    const idx = path.join(PUBLIC_DIR, rel, 'index.html');
    if (fs.existsSync(idx) && fs.statSync(idx).isFile()) return idx;
  }
  const htmlAlt = direct + '.html';
  if (fs.existsSync(htmlAlt) && fs.statSync(htmlAlt).isFile()) return htmlAlt;
  const dirIdx = path.join(direct, 'index.html');
  if (fs.existsSync(dirIdx) && fs.statSync(dirIdx).isFile()) return dirIdx;
  return null;
}

function extractMetaRobots(html) {
  const m1 = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
  const m2 = html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']robots["']/i);
  return m1 ? m1[1].trim() : (m2 ? m2[1].trim() : '');
}

function extractCanonical(html) {
  const m =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i) ||
    html.match(/<link[^>]+href=["']([^"']*)["'][^>]+rel=["']canonical["']/i);
  return m ? m[1].trim() : null;
}

function walkFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, out);
    else if (ent.isFile()) out.push(full);
  }
  return out;
}

function setsEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}

if (!fs.existsSync(MANIFEST_PATH)) {
  console.error(`FAIL  MANIFEST  Missing ${MANIFEST_PATH}`);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

// 1. Six protected SEO file SHA-256 hashes
{
  const entries = Object.entries(manifest.protectedSeoFiles || {});
  const mismatches = [];
  for (const [rel, expectedHash] of entries) {
    const full = path.join(ROOT_DIR, rel);
    if (!fs.existsSync(full)) {
      mismatches.push(`${rel} (missing)`);
      continue;
    }
    const actualHash = sha256Upper(full);
    if (actualHash !== expectedHash) {
      mismatches.push(`${rel} (got ${actualHash}, expected ${expectedHash})`);
    }
  }
  if (entries.length === 6 && mismatches.length === 0) {
    record('QA-01', 'Protected SEO file SHA-256 hashes (6/6)', 'PASS', 'All 6 pinned SHA-256 hashes match exactly.');
  } else {
    record('QA-01', 'Protected SEO file SHA-256 hashes (6/6)', 'FAIL', mismatches.join('; ') || `Expected 6 entries, got ${entries.length}`);
  }
}

// 2 & 3. Sitemap count (384), exact membership, and functions/sitemap.xml.js parity
let sitemapLocs = [];
{
  const smPath = path.join(PUBLIC_DIR, 'sitemap.xml');
  const fnSmPath = path.join(ROOT_DIR, 'functions', 'sitemap.xml.js');
  const smXml = fs.existsSync(smPath) ? fs.readFileSync(smPath, 'utf-8') : '';
  const fnSmJs = fs.existsSync(fnSmPath) ? fs.readFileSync(fnSmPath, 'utf-8') : '';

  const rx = /<loc>(https?:\/\/[^<]+)<\/loc>/gi;
  let m;
  while ((m = rx.exec(smXml)) !== null) {
    sitemapLocs.push(m[1].trim());
  }

  const fnLocs = [];
  const fnRx = /loc:\s*"(https?:\/\/[^"]+)"/g;
  while ((m = fnRx.exec(fnSmJs)) !== null) {
    fnLocs.push(m[1].trim());
  }

  const expectedSet = new Set(manifest.expectedSitemapUrls || []);
  const actualSet = new Set(sitemapLocs);
  const fnSet = new Set(fnLocs);

  const countOk = sitemapLocs.length === manifest.expectedSitemapUrlCount && actualSet.size === manifest.expectedSitemapUrlCount;
  const setOk = setsEqual(actualSet, expectedSet);
  const fnOk = fnLocs.length === manifest.expectedSitemapUrlCount && setsEqual(fnSet, expectedSet);

  if (countOk) {
    record('QA-02', 'Intended sitemap URL count (384)', 'PASS', `${sitemapLocs.length} total / ${actualSet.size} unique URLs.`);
  } else {
    record('QA-02', 'Intended sitemap URL count (384)', 'FAIL', `Found ${sitemapLocs.length} total / ${actualSet.size} unique, expected ${manifest.expectedSitemapUrlCount}.`);
  }

  if (setOk && fnOk) {
    record('QA-03', 'Exact sitemap membership & functions/sitemap.xml.js parity', 'PASS', 'public/sitemap.xml and functions/sitemap.xml.js STATIC_ROUTES match the 384-URL manifest identically.');
  } else {
    const missing = [...expectedSet].filter((u) => !actualSet.has(u));
    const extra = [...actualSet].filter((u) => !expectedSet.has(u));
    record('QA-03', 'Exact sitemap membership & functions/sitemap.xml.js parity', 'FAIL', `missing=${missing.length}, extra=${extra.length}, fnOk=${fnOk}`);
  }
}

// 4. Canonical integrity for all 384 sitemap destinations
{
  const failures = [];
  for (const loc of sitemapLocs) {
    if (!loc.startsWith(CANONICAL_ORIGIN)) {
      failures.push(`Non-canonical origin: ${loc}`);
      continue;
    }
    const pathname = new URL(loc).pathname;
    const fp = resolvePublicPath(pathname);
    if (!fp) {
      failures.push(`Missing target file for ${loc}`);
      continue;
    }
    const html = fs.readFileSync(fp, 'utf-8');
    const robots = extractMetaRobots(html);
    if (/\bnoindex\b/i.test(robots)) {
      failures.push(`Noindex on sitemap URL ${loc}`);
    }
    const canonical = extractCanonical(html);
    if (canonical !== loc) {
      failures.push(`Canonical mismatch for ${loc}: got ${canonical || '(none)'}`);
    }
  }
  if (sitemapLocs.length === 384 && failures.length === 0) {
    record('QA-04', 'Canonical integrity across all 384 sitemap destinations', 'PASS', '384/384 destinations resolve, match canonical, and are indexable.');
  } else {
    record('QA-04', 'Canonical integrity across all 384 sitemap destinations', 'FAIL', failures.slice(0, 5).join('; ') || `Checked ${sitemapLocs.length} URLs.`);
  }
}

// 5. Preservation of all 192 noindex directives
const allPublicFiles = walkFiles(PUBLIC_DIR);
{
  const htmlFiles = allPublicFiles.filter((f) => f.endsWith('.html'));
  const actualNoindex = new Set();
  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, 'utf-8');
    const robots = extractMetaRobots(html);
    if (/\bnoindex\b/i.test(robots)) {
      actualNoindex.add(path.relative(PUBLIC_DIR, f).replace(/\\/g, '/'));
    }
  }
  const expectedNoindex = new Set(manifest.expectedNoindexFiles || []);
  if (actualNoindex.size === manifest.expectedNoindexCount && setsEqual(actualNoindex, expectedNoindex)) {
    record('QA-05', 'Noindex directives preserved (192/192)', 'PASS', `${actualNoindex.size} noindex HTML pages match manifest exactly.`);
  } else {
    const missing = [...expectedNoindex].filter((p) => !actualNoindex.has(p));
    const extra = [...actualNoindex].filter((p) => !expectedNoindex.has(p));
    record('QA-05', 'Noindex directives preserved (192/192)', 'FAIL', `count=${actualNoindex.size}, missing=${missing.slice(0, 3).join(',')}, extra=${extra.slice(0, 3).join(',')}`);
  }
}

// 6. Protected invariants (188 pins, 20 safe codes, zero new raw query-string links on safe-codes, zero artifacts in public/)
{
  const problems = [];
  const pinsData = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data/map-pins.json'), 'utf-8'));
  const enabledPins = Array.isArray(pinsData.pins) ? pinsData.pins.filter((p) => p.enabled !== false).length : 0;
  if (enabledPins !== manifest.expectedPinCount) {
    problems.push(`Expected ${manifest.expectedPinCount} enabled pins, got ${enabledPins}`);
  }

  const scHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'guides/gta-6-safe-codes.html'), 'utf-8');
  const tbodyMatch = scHtml.match(/<table\b[^>]*id="safeCodesTable"[^>]*>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/i);
  const tbodyHtml = tbodyMatch ? tbodyMatch[1] : '';
  const scRows = (tbodyHtml.match(/<tr id="safe-[0-9]+" data-cat="/g) || []).length;
  const scConfPills = (tbodyHtml.match(/<span class="safe-conf-pill is-thirdparty">Third-Party Reported<\/span>/g) || []).length;
  if (scRows !== manifest.expectedSafeCodeCount) {
    problems.push(`Expected ${manifest.expectedSafeCodeCount} safe code rows, got ${scRows}`);
  }
  if (scConfPills !== manifest.expectedSafeCodeCount) {
    problems.push(`Expected ${manifest.expectedSafeCodeCount} Third-Party Reported pills inside table, got ${scConfPills}`);
  }
  const scQueryHrefs = [...scHtml.matchAll(/<a\b[^>]*\bhref="([^"]*\?[^"]*)"/gi)].map((m) => m[1]);
  const unexpectedQueries = scQueryHrefs.filter((h) => h !== '/community-discoveries/submit/?category=money_method');
  if (unexpectedQueries.length > 0) {
    problems.push(`Unexpected raw query-string anchor(s) on Safe Codes page: ${unexpectedQueries.join(', ')}`);
  }

  if (fs.existsSync(path.join(ROOT_DIR, 'tests/last-run.json'))) {
    problems.push('Stray test artifact tests/last-run.json exists');
  }
  const strayPublic = allPublicFiles
    .map((f) => path.relative(PUBLIC_DIR, f).replace(/\\/g, '/'))
    .filter((rel) => /\.(log|tmp|bak|zip|patch)$/i.test(rel));
  if (strayPublic.length > 0) {
    problems.push(`Unexpected temp/archive files in public/: ${strayPublic.join(', ')}`);
  }

  if (problems.length === 0) {
    record('QA-06', 'Protected content invariants & clean asset hygiene', 'PASS', `${enabledPins} pins, ${scRows} safe codes, zero stray artifacts.`);
  } else {
    record('QA-06', 'Protected content invariants & clean asset hygiene', 'FAIL', problems.join('; '));
  }
}

// 7. Required release assets
{
  const missing = [];
  for (const rel of manifest.requiredReleaseAssets || []) {
    const full = path.join(ROOT_DIR, rel);
    if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
      missing.push(rel);
    }
  }
  if (missing.length === 0) {
    record('QA-07', `Required release assets (${(manifest.requiredReleaseAssets || []).length})`, 'PASS', 'All required release assets exist and are non-empty.');
  } else {
    record('QA-07', 'Required release assets', 'FAIL', `Missing or empty: ${missing.join(', ')}`);
  }
}

// 8. Correct recovery branch
{
  try {
    const branch = execFileSync('git', ['branch', '--show-current'], { cwd: ROOT_DIR, encoding: 'utf-8' }).trim();
    if (branch === manifest.expectedBranch) {
      record('QA-08', 'Recovery branch check', 'PASS', `Current branch is ${branch}.`);
    } else {
      record('QA-08', 'Recovery branch check', 'FAIL', `Expected ${manifest.expectedBranch}, got ${branch}`);
    }
  } catch (err) {
    record('QA-08', 'Recovery branch check', 'FAIL', err.message);
  }
}

// 9. Clean Git working tree
{
  try {
    const porcelain = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT_DIR, encoding: 'utf-8' });
    const lines = porcelain.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length === 0) {
      record('QA-09', 'Clean Git working tree', 'PASS', 'git status --porcelain is completely empty.');
    } else if (ALLOW_DIRTY) {
      record('QA-09', 'Clean Git working tree', 'NOT TESTED', `Pre-commit --allow-dirty mode (${lines.length} uncommitted entries). Run without --allow-dirty after commit.`);
    } else {
      record('QA-09', 'Clean Git working tree', 'FAIL', `Working tree is dirty (${lines.length} uncommitted entries).`);
    }
  } catch (err) {
    record('QA-09', 'Clean Git working tree', 'FAIL', err.message);
  }
}

console.log('==============================================================');
console.log('  GTA6HEISTGUIDE.COM — DETERMINISTIC RELEASE QA VERIFIER');
console.log('==============================================================');
for (const r of results) {
  console.log(`${r.status.padEnd(10)} ${r.id}  ${r.title} -> ${r.detail}`);
}

const failCount = results.filter((r) => r.status === 'FAIL').length;
const notTestedCount = results.filter((r) => r.status === 'NOT TESTED').length;
const passCount = results.filter((r) => r.status === 'PASS').length;
console.log(`\nSummary: PASS=${passCount}, FAIL=${failCount}, NOT TESTED=${notTestedCount}`);

if (failCount > 0) {
  process.exit(1);
}
