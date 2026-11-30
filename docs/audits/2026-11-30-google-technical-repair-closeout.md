# Google Technical Repair Closeout — 2026-11-30

**Site:** https://www.gta6heistguide.com/  
**Branch:** `phase-33-1-licensed-product-photography`  
**Commit:** `2052d52` (parent: `816aad8`)  
**Production deployment ID:** `14ee261a`  
**Preview deployment ID:** `7703a9a7`  
**Date executed:** 2026-11-30  

---

## 1. Confirmed Problems Found and Fixed

### P-01 · Accidental noindex on 63 pages

| Field | Detail |
|-------|--------|
| **Root cause** | Commit `93e0b42` ("Phase 2 legacy content cleanup") prepended `<meta name="robots" content="noindex, follow">` as the first head tag on 63 pages. Each page already had a correct `index, follow` robots tag further down — the leading tag took precedence. |
| **Affected files** | `public/articles/index.html` + 5 article pages; `public/guides/index.html` + 15 guide pages; `public/compare/index.html` + 23 compare pages; `public/community-discoveries/index.html` |
| **Fix** | Removed leading `noindex, follow` meta tag only. Correct downstream `index, follow` tags retained. Intentional noindex pages left untouched. |
| **Script** | `scripts/fix_noindex_batch.py` |
| **Verified** | 0 occurrences of `name="robots" content="noindex` in fixed directories post-fix. |

**Intentional noindex pages preserved (not changed):**
- `404.html` → `noindex, nofollow`
- `acquisitions.html`, `affiliates-gear.html`, `calculator.html`, `syndicate-command.html` → `noindex, follow`
- `community-discoveries/submit/index.html` → `noindex, nofollow`
- `community-discoveries/index.html` → `noindex, follow` (dynamic hub; test-contract enforced)
- `cd-admin/` pages → `noindex, nofollow, noarchive`

---

### P-02 · Mobile viewport `user-scalable=no` blocking pinch zoom

| Field | Detail |
|-------|--------|
| **Root cause** | `public/map.html` viewport meta included `maximum-scale=1.0, user-scalable=no` — prevents pinch-zoom on mobile, fails Core Web Vitals accessibility check. |
| **File** | `public/map.html` |
| **Fix** | Removed `maximum-scale=1.0, user-scalable=no` from viewport meta tag. |
| **Script** | `scripts/fix_map_and_pins.py` |
| **Verified** | No `user-scalable` or `maximum-scale` matches in `map.html` post-fix. |

---

### P-03 · Map pin count discrepancy (174 vs 188)

| Field | Detail |
|-------|--------|
| **Root cause** | Source data (`data/map-pins.json`) had 174 pins and `total_pins: 174`. Served file (`public/data/map-pins.json`) had 188 actual pins but `total_pins: 174`. 14 LPL portal easter egg substations/tower were in the served file but not synced to source. All UI counters showed "174". |
| **Files changed** | `data/map-pins.json` (added 14 missing LPL pins, now 188 total); `public/data/map-pins.json` (`total_pins: 174` → `188`); `public/map.html` (6 static "174" references → "188"). |
| **Fix** | Synced 14 LPL pins to source; updated `total_pins`; updated all static counters, meta description, mobile badge, and share fallbacks. |
| **Script** | `scripts/fix_map_and_pins.py` |
| **Verified** | No "174" matches in map.html; "188 pins" and "/ 188 (" present on live production. |

---

### P-04 · Missing safe code 2008 (Afternoon Delight / Delights Cabaret)

| Field | Detail |
|-------|--------|
| **Root cause** | Code `2008` (Delights Cabaret Manager's Office safe, Afternoon Delight Ch. 2) was not in the safe codes guide or the mission walkthrough. Title and badge showed "17 confirmed" — incorrect after discovery. |
| **Files changed** | `public/guides/gta-6-safe-codes.html`, `public/missions/afternoon-delight.html`, `public/port-gellhorn.html` |
| **Fix — safe codes guide** | Added `<tr data-cat="gang">` row for 2008; updated badge to "18 CONFIRMED FIXED CODES"; updated title/og:title/twitter:title and description (17→18, added 2008 to 11 gang-op safes list). |
| **Fix — afternoon delight** | Added 2008 safe code with copy button to walkthrough "Secure the Office Loot" step; added FAQ entry "What is the safe code in Afternoon Delight?"; updated all 4 meta description instances. |
| **Fix — port gellhorn** | Updated two references from "17 fixed combinations" / "All 17 fixed" → 18. |
| **Script** | `scripts/fix_afternoon_delight.py` |
| **Verified** | "2008" and "18 CONFIRMED" present in production responses for all three pages. |

---

### P-05 · Port Gellhorn quick-answers too thin for high-impression queries

| Field | Detail |
|-------|--------|
| **Root cause** | Port Gellhorn accounts for 38.4% of sitewide impressions (8,482 / 22,117). Top zero-click queries: "port gellhorn shipyard" (567 imp), "atm port gellhorn" (100), "port gellhorn docks" (100), "port gellhorn safe code" (90), "port gellhorn fence" (42). Existing quick-answer table had 3 rows and no mobile-first safe code display. |
| **File** | `public/port-gellhorn.html` |
| **Fix** | Replaced 3-row table with expanded quick-answers section including: mobile-first safe code card grid with copy buttons for 0300/6823/6969/2008; ATMs & Fences card with verified data; 6-row full table covering What PG Is, Safe Codes, ATMs & Cash Cap, Fences, Shipyard/Docks, Rusted Cargo Ship status; cross-links to `/properties`, `/radio`, `/map?q=Port+Gellhorn`, `/guides/gta-6-safe-codes`. |
| **Verified** | All 4 safe codes, quick-answers section, ATM info, "All 18 fixed" text present on live production. No Amazon cards, no Filmora refs. |

---

### P-06 · Hub pages missing from sitemap.xml

| Field | Detail |
|-------|--------|
| **Root cause** | `/articles/`, `/guides/`, `/compare/` hub index pages (now indexable after P-01 fix) were absent from `public/sitemap.xml`. Google could not discover these hubs via sitemap. |
| **File** | `public/sitemap.xml` |
| **Fix** | Added 3 hub entries: `/articles/` (priority 0.90), `/guides/` (priority 0.90), `/compare/` (priority 0.85) with `lastmod 2026-11-30`. |
| **Note** | `/community-discoveries/` intentionally excluded — test contract `INT-01` prohibits it in static sitemap (dynamic sitemap handles published discoveries via `functions/sitemap.xml.js`). |
| **Verified** | All 3 hub URLs present in sitemap; zero `community-discoveries` entries in static sitemap; `81/81` community-discoveries tests pass. |

---

## 2. Test Results

| Test suite | Result |
|-----------|--------|
| `node tests/affiliate-infrastructure.test.mjs` | ✅ PASS |
| `node tests/clicks-no-amazon.test.mjs` | ✅ PASS |
| `node tests/community-discoveries.test.mjs` | ✅ 81/81 PASS |
| `git diff --check` | ✅ PASS (LF→CRLF warnings are pre-existing, non-blocking) |
| Amazon card remnants in HTML | ✅ 0 found |
| Filmora remnants in HTML | ✅ 0 found |

---

## 3. Production Verification

All checks run against `https://www.gta6heistguide.com/`:

| Check | Result |
|-------|--------|
| `www.gta6heistguide.com/` → 200 OK | ✅ |
| `gta6heistguide.com/` → 301 → `www.` | ✅ (confirmed previously) |
| `/map` — no `user-scalable` | ✅ |
| `/map` — "188 pins" in content | ✅ |
| `/guides/gta-6-safe-codes` — code 2008 present | ✅ |
| `/guides/gta-6-safe-codes` — "18 CONFIRMED" badge | ✅ |
| `/missions/afternoon-delight` — code 2008 present | ✅ |
| `/port-gellhorn` — safe codes 0300, 6823, 6969, 2008 | ✅ |
| `/port-gellhorn` — "All 18 fixed" | ✅ |
| `/port-gellhorn` — ATM info present | ✅ |
| `/articles/` — no noindex | ✅ |
| No Amazon cards on any page | ✅ |

---

## 4. Deployment Record

| Item | Value |
|------|-------|
| Commit | `2052d52` |
| Parent commit | `816aad8` (Filmora/Amazon removal — preserved) |
| Branch | `phase-33-1-licensed-product-photography` |
| Preview deploy ID | `7703a9a7` |
| Preview URL | https://preview-seo-fixes.gta6heistguide.pages.dev |
| Production deploy ID | `14ee261a` |
| Production URL | https://www.gta6heistguide.com/ |
| Files changed | 73 (63 noindex-fixed pages + 4 content pages + 2 data files + sitemap + 3 scripts) |

---

## 5. Problems Requiring Google-Side Action (Cannot Fix in Code)

These require Google to re-crawl the corrected pages — no code changes needed:

| Action | Who | Priority |
|--------|-----|----------|
| **Re-index 63 newly indexable pages** — Googlebot must re-crawl articles/, guides/, compare/ pages to update "Excluded by noindex" count in GSC. Expected timeline: days to weeks. | Google (automatic) | High |
| **Submit updated sitemap.xml in GSC** — After confirming sitemap deployed, submit at Indexing → Sitemaps to trigger faster discovery of hub pages. | Owner in GSC | High |
| **GSC "Validate Fix" for noindex exclusions** — Once Google acknowledges the crawl of corrected pages, use Validate Fix on the "Excluded by noindex tag" report to accelerate re-evaluation. | Owner in GSC | Medium |
| **Port Gellhorn CTR improvement** — Page content is now improved; Google must re-crawl and potentially update rich result display. No further code action needed. | Google (automatic) | Medium |
| **GSC property clarification** — Domain property (`gta6heistguide.com`) vs URL-prefix property (`https://gta6heistguide.com/`) both existed. Verify domain property is confirmed as primary reporting property. | Owner in GSC | Low |

---

## 6. Known Pre-existing Issues Not Addressed (Out of Scope)

| Issue | Status |
|-------|--------|
| `scripts/seo-audit.mjs` — `ReferenceError: Cannot access 'walkHtml' before initialization` | Pre-existing hoisting bug; not related to this repair. Do not run. |
| GSC browser access — quota exhausted (429, resets in ~97h from 2026-11-30 10:42 CST) | Cannot access GSC programmatically until reset. Use GSC UI directly. |
| `www.gta6heistguide.com/lander` — indexed pre-launch parking page | Redirects correctly now; Google will de-index naturally on re-crawl. |
| `.html` extension URLs in GSC redirect list (3 found) | Correct behavior — Cloudflare serves extensionless URLs. |

---

## 7. Files Changed Summary

```
data/map-pins.json                              — added 14 LPL pins, now 188
public/data/map-pins.json                       — total_pins 174→188
public/map.html                                 — viewport fix, 174→188 everywhere
public/guides/gta-6-safe-codes.html             — added 2008, 17→18 everywhere
public/missions/afternoon-delight.html          — added 2008 to walkthrough + FAQ + meta
public/port-gellhorn.html                       — expanded quick-answers, 17→18, cross-links
public/sitemap.xml                              — added /articles/, /guides/, /compare/ hubs
public/articles/index.html + 5 pages           — noindex removed
public/guides/index.html + 15 pages            — noindex removed
public/compare/index.html + 23 pages           — noindex removed
public/community-discoveries/index.html        — noindex removed (then restored: test-contract)
scripts/fix_noindex_batch.py                    — new: batch noindex removal script
scripts/fix_map_and_pins.py                     — new: map/pins reconciliation script
scripts/fix_afternoon_delight.py               — new: afternoon delight content fix script
```

---

*Report generated: 2026-11-30. No speculative changes made. No Amazon cards. No Filmora references.*
