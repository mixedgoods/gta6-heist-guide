#!/usr/bin/env python3
"""
adsense_quality_cleanup.py — Safely improves AdSense content quality signals on gta6heistguide.com
without deleting or breaking any existing URLs:
  1. Preserves all core trust/policy pages and all deep editorial/hub/tool pages (>= 700 main words).
  2. Marks thin programmatic stubs (< 700 main words) with <meta name="robots" content="noindex, follow">.
  3. Rebuilds public/sitemap.xml to submit ONLY the high-value, indexable canonical URLs.
"""

from __future__ import annotations

import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
SITEMAP_PATH = PUB / "sitemap.xml"

MIN_WORDS = 700
KEEP_ALWAYS = {
    "index.html",
    "about.html",
    "contact.html",
    "privacy-policy.html",
    "terms.html",
    "map.html",
    "heist-payout-calculator.html",
    "save-planner/index.html",
}
NOINDEX_POLICY_RISK = {
    "missions/chapter-3-tits-ass-drug-money.html",
    "locations/delights-strip-club.html",
    "guides/cocaine-flamingos-locations.html",
    "guides/cocaine-flamingos-cards-collectibles.html",
    "gta-6-glitches/index.html",
    "guides/manure-truck-sprayer-robbery-exploit.html",
}
SKIP_FILES_PREFIX = ("google",)


def count_main_words(html: str) -> int:
    clean = re.sub(r"<(script|style|noscript)[^>]*>.*?</\1>", " ", html, flags=re.S | re.I)
    m = re.search(r"<main[^>]*>(.*?)</main>", clean, flags=re.S | re.I)
    txt = re.sub(r"<[^>]+>", " ", m.group(1) if m else clean)
    return len(re.findall(r"\b\w+\b", txt))


def get_canonical(html: str, rel: str) -> str:
    m = re.search(r'<link\s+[^>]*rel=["\']canonical["\'][^>]*href=["\']([^"\']+)["\']', html, flags=re.I)
    if not m:
        m = re.search(r'<link\s+[^>]*href=["\']([^"\']+)["\'][^>]*rel=["\']canonical["\']', html, flags=re.I)
    if m:
        url = m.group(1).strip()
        if url.startswith("https://www.gta6heistguide.com"):
            return url
    if rel == "index.html":
        return "https://www.gta6heistguide.com/"
    if rel.endswith("/index.html"):
        return f"https://www.gta6heistguide.com/{rel[:-len('index.html')]}"
    if rel.endswith(".html"):
        return f"https://www.gta6heistguide.com/{rel[:-5]}"
    return f"https://www.gta6heistguide.com/{rel}"


ADSENSE_SCRIPT = '    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9556158063903839" crossorigin="anonymous"></script>'
INDEX_ROBOTS = '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">'


def apply_noindex(html: str) -> str:
    robots_re = re.compile(r'<meta\s+[^>]*name=["\']robots["\'][^>]*>', flags=re.I)
    if robots_re.search(html):
        html = robots_re.sub('<meta name="robots" content="noindex, follow">', html, count=1)
    elif re.search(r"</head>", html, flags=re.I):
        html = re.sub(r"</head>", '  <meta name="robots" content="noindex, follow">\n</head>', html, count=1, flags=re.I)
    else:
        html = '<meta name="robots" content="noindex, follow">\n' + html
    # Strip AdSense script from noindexed/thin/policy-risk pages
    html = re.sub(r'\s*<script[^>]*pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js[^>]*></script>', '', html, flags=re.I)
    return html


def apply_index_and_adsense(html: str) -> str:
    robots_re = re.compile(r'<meta\s+[^>]*name=["\']robots["\'][^>]*>', flags=re.I)
    if robots_re.search(html):
        html = robots_re.sub(INDEX_ROBOTS, html, count=1)
    if 'pagead2.googlesyndication.com/pagead/js/adsbygoogle.js' not in html:
        meta_re = re.compile(r'(<meta\s+[^>]*name=["\']google-adsense-account["\'][^>]*>)', flags=re.I)
        if meta_re.search(html):
            html = meta_re.sub(r'\1\n' + ADSENSE_SCRIPT, html, count=1)
    return html


def strip_robotic_status_badges(html: str) -> str:
    # Remove "Status: EXISTING SITE DATA CORROBORATED REPORTING" boilerplate spans
    html = re.sub(
        r'\s*<span>\s*Status:\s*(?:<span class="g-badge[^"]*">[^<]*</span>\s*)+</span>',
        '',
        html,
        flags=re.I,
    )
    return html


def main() -> None:
    old_sitemap_urls = len(re.findall(r"<loc>", SITEMAP_PATH.read_text(encoding="utf-8", errors="replace"))) if SITEMAP_PATH.exists() else 0

    html_files = sorted(p for p in PUB.rglob("*.html") if ".wrangler" not in p.parts)
    newly_noindexed = 0
    already_noindexed = 0
    badges_cleaned = 0
    kept_entries: list[tuple[str, float, str]] = []

    for p in html_files:
        rel = p.relative_to(PUB).as_posix()
        if any(rel.startswith(pref) for pref in SKIP_FILES_PREFIX):
            continue
        raw = p.read_text(encoding="utf-8", errors="replace")
        cleaned = strip_robotic_status_badges(raw)
        if cleaned != raw:
            badges_cleaned += 1

        words = count_main_words(cleaned)

        if rel in NOINDEX_POLICY_RISK:
            updated = apply_noindex(cleaned)
            if updated != raw:
                p.write_text(updated, encoding="utf-8")
            already_noindexed += 1
            continue

        if rel in KEEP_ALWAYS:
            updated = apply_index_and_adsense(cleaned)
            if updated != raw:
                p.write_text(updated, encoding="utf-8")
            canon = get_canonical(updated, rel)
            prio = 1.0 if rel == "index.html" else (0.95 if rel in {"map.html", "heist-payout-calculator.html", "save-planner/index.html"} else 0.5)
            kept_entries.append((canon, prio, rel))
            continue

        has_noindex = "noindex" in cleaned.lower()
        if has_noindex:
            updated = apply_noindex(cleaned)
            if updated != raw:
                p.write_text(updated, encoding="utf-8")
            already_noindexed += 1
            continue

        if words >= MIN_WORDS:
            updated = apply_index_and_adsense(cleaned)
            if updated != raw:
                p.write_text(updated, encoding="utf-8")
            canon = get_canonical(updated, rel)
            prio = 0.9 if words >= 1500 else (0.8 if words >= 900 else 0.7)
            kept_entries.append((canon, prio, rel))
        else:
            updated = apply_noindex(cleaned)
            if updated != raw:
                p.write_text(updated, encoding="utf-8")
                newly_noindexed += 1

    # Deduplicate canonical URLs preserving highest priority
    dedup: dict[str, float] = {}
    for url, prio, _ in kept_entries:
        if url not in dedup or prio > dedup[url]:
            dedup[url] = prio

    today = date.today().isoformat()
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url, prio in sorted(dedup.items(), key=lambda kv: (-kv[1], kv[0])):
        freq = "daily" if prio >= 0.95 else "weekly"
        lines.extend([
            "  <url>",
            f"    <loc>{url}</loc>",
            f"    <lastmod>{today}</lastmod>",
            f"    <changefreq>{freq}</changefreq>",
            f"    <priority>{prio:.2f}</priority>",
            "  </url>",
        ])
    lines.append("</urlset>\n")
    SITEMAP_PATH.write_text("\n".join(lines), encoding="utf-8")

    print(f"TOTAL_HTML: {len(html_files)}")
    print(f"BADGES_CLEANED: {badges_cleaned}")
    print(f"ALREADY_NOINDEX: {already_noindexed}")
    print(f"NEWLY_NOINDEXED: {newly_noindexed}")
    print(f"SITEMAP_BEFORE: {old_sitemap_urls}")
    print(f"SITEMAP_AFTER: {len(dedup)}")
    print(f"SITEMAP_AFTER: {len(dedup)}")


if __name__ == "__main__":
    main()
