#!/usr/bin/env python3
"""
fix_noindex_batch.py — Remove accidental leading `noindex` from real content pages.

Pattern: Some pages have TWO robots meta tags:
  Line near top:   <meta name="robots" content="noindex, follow">   ← REMOVE THIS
  Line further in: <meta name="robots" content="index, follow, ..."> ← KEEP THIS

For articles, guides, compare, and community-discoveries/index.html pages
that are real, indexable content.

Pages deliberately kept noindex (not touched):
  404.html, acquisitions.html, affiliates-gear.html, calculator.html,
  syndicate-command.html, cd-admin/, cloud-mirrors/, embed/,
  community-discoveries/submit/
"""

import os
import re

PUBLIC = os.path.join(os.path.dirname(__file__), '..', 'public')

# Pages that should stay noindex — do NOT touch these
INTENTIONAL_NOINDEX = {
    '404.html',
    'acquisitions.html',
    'affiliates-gear.html',
    'calculator.html',
    'syndicate-command.html',
    'cd-admin/index.html',
    'cloud-mirrors/heist-payout-calculator.html',
    'cloud-mirrors/index.html',
    'community-discoveries/submit/index.html',
    'embed/calculator.html',
    'embed/clock.html',
}

# Directories where we fix noindex for all files
FIX_DIRS = {
    'articles',
    'compare',
    'guides',
}

# Specific individual files to also fix
FIX_INDIVIDUAL = {
    'community-discoveries/index.html',
}

# Pattern: the accidental leading noindex tag (may have leading whitespace/tabs)
NOINDEX_PATTERN = re.compile(
    r'[ \t]*<meta\s+name=["\']robots["\']\s+content=["\']noindex,\s*follow["\']\s*/?>\r?\n',
    re.IGNORECASE
)

fixed = []
skipped = []
errors = []

for root, dirs, files in os.walk(PUBLIC):
    # Skip hidden dirs
    dirs[:] = [d for d in dirs if not d.startswith('.')]
    
    for fname in files:
        if not fname.endswith('.html'):
            continue
        
        full = os.path.join(root, fname)
        rel = os.path.relpath(full, PUBLIC).replace('\\', '/')
        
        # Skip intentional noindex pages
        if rel in INTENTIONAL_NOINDEX:
            continue
        
        # Only fix files in target dirs or the individual list
        rel_dir = rel.split('/')[0] if '/' in rel else ''
        is_in_fix_dir = rel_dir in FIX_DIRS
        is_individual = rel in FIX_INDIVIDUAL
        
        if not (is_in_fix_dir or is_individual):
            continue
        
        try:
            with open(full, 'r', encoding='utf-8', errors='replace') as f:
                content = f.read()
            
            # Check if file has the leading noindex tag
            if not re.search(r'<meta\s+name=["\']robots["\']\s+content=["\']noindex', content, re.I):
                skipped.append(f"{rel}: no noindex found")
                continue
            
            # Count noindex occurrences
            noindex_count = len(re.findall(r'<meta[^>]+noindex', content, re.I))
            
            # Remove the accidental noindex tag
            new_content = NOINDEX_PATTERN.sub('', content)
            
            # Verify we didn't remove everything
            if not new_content.strip():
                errors.append(f"{rel}: ERROR — content became empty after edit")
                continue
            
            # Verify the remaining content no longer has noindex (or if it still does, that's fine — it means the file only had one noindex and we should check)
            remaining_noindex = len(re.findall(r'<meta[^>]+noindex', new_content, re.I))
            
            if new_content == content:
                skipped.append(f"{rel}: noindex pattern not matched by regex (manual check needed)")
                continue
            
            with open(full, 'w', encoding='utf-8', newline='') as f:
                f.write(new_content)
            
            fixed.append(f"{rel}: removed {noindex_count - remaining_noindex} noindex tag(s), {remaining_noindex} remaining")
        
        except Exception as e:
            errors.append(f"{rel}: EXCEPTION — {e}")

print(f"\n=== FIXED ({len(fixed)}) ===")
for f in sorted(fixed):
    print(f"  FIXED: {f}")

print(f"\n=== SKIPPED ({len(skipped)}) ===")
for s in sorted(skipped):
    print(f"  SKIP: {s}")

if errors:
    print(f"\n=== ERRORS ({len(errors)}) ===")
    for e in sorted(errors):
        print(f"  ERROR: {e}")
else:
    print(f"\n=== ERRORS (0) ===")

print(f"\nDone. Fixed: {len(fixed)}, Skipped: {len(skipped)}, Errors: {len(errors)}")
