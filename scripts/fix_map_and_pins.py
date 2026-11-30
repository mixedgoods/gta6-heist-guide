#!/usr/bin/env python3
"""
fix_map_and_pins.py — Fix map.html viewport (remove user-scalable=no) and
reconcile pin counts: public/data/map-pins.json has 188 pins but says total_pins=174.
Update all static "174" references in map.html to "188".
"""

import json
import re
import os

PUBLIC = os.path.join(os.path.dirname(__file__), '..', 'public')

# ── 1. Fix public/data/map-pins.json total_pins ──────────────────────────────
pins_path = os.path.join(PUBLIC, 'data', 'map-pins.json')
with open(pins_path, 'r', encoding='utf-8') as f:
    pins_data = json.load(f)

actual_count = len(pins_data['pins'])
old_total = pins_data.get('total_pins', 0)
print(f"map-pins.json: total_pins was {old_total}, actual pins={actual_count}")

if pins_data.get('total_pins') != actual_count:
    pins_data['total_pins'] = actual_count
    with open(pins_path, 'w', encoding='utf-8') as f:
        json.dump(pins_data, f, ensure_ascii=False, separators=(',', ':'))
    print(f"  → Updated total_pins to {actual_count}")
else:
    print(f"  → total_pins already correct ({actual_count})")

# ── 2. Fix data/map-pins.json (source, not public) ───────────────────────────
# The source data/map-pins.json only has 174 pins; the extra 14 LPL portal pins
# are only in public/data. We sync them into the source file so they stay in sync.
src_pins_path = os.path.join(PUBLIC, '..', 'data', 'map-pins.json')
with open(src_pins_path, 'r', encoding='utf-8') as f:
    src_data = json.load(f)

src_ids = {p['id'] for p in src_data['pins']}
pub_ids = {p['id'] for p in pins_data['pins']}
missing = [p for p in pins_data['pins'] if p['id'] not in src_ids]

if missing:
    print(f"\ndata/map-pins.json: adding {len(missing)} pins missing from source")
    src_data['pins'].extend(missing)
    src_data['total_pins'] = len(src_data['pins'])
    with open(src_pins_path, 'w', encoding='utf-8') as f:
        json.dump(src_data, f, ensure_ascii=False, indent=2)
    print(f"  → Synced source to {src_data['total_pins']} pins")
else:
    print(f"\ndata/map-pins.json: already in sync ({len(src_data['pins'])} pins)")
    if src_data.get('total_pins') != len(src_data['pins']):
        src_data['total_pins'] = len(src_data['pins'])
        with open(src_pins_path, 'w', encoding='utf-8') as f:
            json.dump(src_data, f, ensure_ascii=False, indent=2)
        print(f"  → Fixed total_pins to {src_data['total_pins']}")

# ── 3. Fix map.html ──────────────────────────────────────────────────────────
map_path = os.path.join(PUBLIC, 'map.html')
with open(map_path, 'r', encoding='utf-8') as f:
    map_html = f.read()

changes = []

# 3a. Remove user-scalable=no and maximum-scale=1.0 from viewport
old_viewport = 'content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"'
new_viewport = 'content="width=device-width, initial-scale=1.0"'
if old_viewport in map_html:
    map_html = map_html.replace(old_viewport, new_viewport)
    changes.append('viewport: removed user-scalable=no and maximum-scale=1.0')
else:
    print("WARNING: viewport pattern not found exactly — trying regex")
    new_map, n = re.subn(
        r'content="width=device-width, initial-scale=1\.0, maximum-scale=1\.0, user-scalable=no"',
        'content="width=device-width, initial-scale=1.0"',
        map_html
    )
    if n:
        map_html = new_map
        changes.append(f'viewport: removed user-scalable=no (regex, {n} replacements)')
    else:
        print("ERROR: could not fix viewport meta")

# 3b. Update meta description "174+" → "188+"
old_desc = '174+ pins across Story Heists'
new_desc = '188 pins across Story Heists'
if old_desc in map_html:
    map_html = map_html.replace(old_desc, new_desc)
    changes.append('meta description: 174+ → 188')
else:
    # Try just 174+
    map_html, n = re.subn(r'174\+ pins', '188 pins', map_html)
    if n:
        changes.append(f'meta description: 174+ → 188 ({n} replacements)')

# 3c. Update og:description same
# (already handled by above replacement if same text)

# 3d. Update "Found: 0 / 174" static label
old_found = 'Found: 0 / 174 (0%)'
new_found = 'Found: 0 / 188 (0%)'
if old_found in map_html:
    map_html = map_html.replace(old_found, new_found)
    changes.append('foundCountLabel: 174 → 188')

# 3e. Update mobile badge static "174"
old_badge = '>174</span>'
new_badge = '>188</span>'
# Be careful to only replace the mobileCountBadge
old_badge_full = '<span id="mobileCountBadge">174</span>'
new_badge_full = '<span id="mobileCountBadge">188</span>'
if old_badge_full in map_html:
    map_html = map_html.replace(old_badge_full, new_badge_full)
    changes.append('mobileCountBadge: 174 → 188')

# 3f. Update body text "174 pins"
old_body = 'with 174 pins across heist'
new_body = 'with 188 pins across heist'
if old_body in map_html:
    map_html = map_html.replace(old_body, new_body)
    changes.append('body text: 174 pins → 188 pins')

# 3g. Fix the two fallback `|| 174` in share functions → `|| 188`
old_fallback = 'var total = verifiedPins.length || 174;'
new_fallback = 'var total = verifiedPins.length || 188;'
count_fallback = map_html.count(old_fallback)
if count_fallback:
    map_html = map_html.replace(old_fallback, new_fallback)
    changes.append(f'JS share fallback: || 174 → || 188 ({count_fallback} occurrences)')

with open(map_path, 'w', encoding='utf-8') as f:
    f.write(map_html)

print(f"\nmap.html changes ({len(changes)}):")
for c in changes:
    print(f"  → {c}")

# ── 4. Verify ─────────────────────────────────────────────────────────────────
print("\n=== VERIFICATION ===")
with open(map_path, 'r', encoding='utf-8') as f:
    verify = f.read()

checks = [
    ('user-scalable=no NOT present', 'user-scalable=no' not in verify),
    ('maximum-scale NOT present', 'maximum-scale' not in verify),
    ('188 in meta description', '188' in verify[:2000]),
    ('174 NOT in mobileCountBadge', 'id="mobileCountBadge">174' not in verify),
    ('|| 174 NOT present', '|| 174' not in verify),
]

for label, ok in checks:
    status = 'PASS' if ok else 'FAIL'
    print(f"  [{status}] {label}")

with open(pins_path, 'r', encoding='utf-8') as f:
    final_pins = json.load(f)
print(f"  [{'PASS' if final_pins['total_pins'] == 188 else 'FAIL'}] public/data/map-pins.json total_pins == 188 (got {final_pins['total_pins']})")

print("\nDone.")
