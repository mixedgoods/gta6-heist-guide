import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

// Contextual showcase mount configs for top-traffic guides & hubs (from live Cloudflare RUM + GSC)
const SHOWCASE_INJECTIONS = {
  'vehicles.html': {
    pool: 'controllers-vehicles',
    eyebrow: 'DRIVING & AIM SETUP',
    title: 'Controllers, Aim Grips & Charging Docks for Getaway Runs',
    sub: 'Keep a charged pad ready and dial in right-stick precision for high-speed Leonida escapes.',
    placement: 'vehicles-db-strip'
  },
  'gta-6-settings/index.html': {
    pool: 'storage-settings',
    eyebrow: 'PS5 212 GB STORAGE & CAPTURE PICKS',
    title: 'Verified NVMe SSDs, Monitor Lighting & Clip Editing Tools',
    sub: 'Sony-spec PCIe 4.0 drives with heatsinks, Stream Decks, and 4K clip editors matched to our 30 FPS settings guide.',
    placement: 'settings-hub-strip'
  },
  'weapons.html': {
    pool: 'weapons-aim',
    eyebrow: 'FOCUS MODE AIM & AUDIO',
    title: 'Precision Thumbsticks, Controllers & Directional Headsets',
    sub: 'Hear directional footsteps and lock Focus Mode disarm shots cleaner on PS5 and Xbox Series X|S.',
    placement: 'weapons-db-strip'
  },
  'weapons-bonuses.html': {
    pool: 'weapons-aim',
    eyebrow: 'COMBAT LOADOUT GEAR',
    title: 'Recommended Controllers, Grips & Console Headsets',
    sub: 'Tested console hardware picks for longer Ammu-Nation and shootout runs.',
    placement: 'gun-stores-strip'
  },
  'radio.html': {
    pool: 'audio-radio',
    eyebrow: 'VICE CITY AUDIO SHOWROOM',
    title: 'Best 3.5mm Wired Headphones & Studio Mics for Leonida Radio',
    sub: 'Plug straight into your DualSense or Xbox controller for zero-latency music and crisp squad comms.',
    placement: 'radio-hub-strip'
  },
  'gta-6-money-guide/index.html': {
    pool: 'heist-money',
    eyebrow: 'LEONIDA SESSION GEAR & DEALS',
    title: 'Console Upgrades & Digital Gift Card Deals',
    sub: 'Upgrade storage and charging for long money-grinding sessions or compare PSN and Xbox wallet codes.',
    placement: 'money-guide-strip'
  },
  'heists/the-cartel-heist.html': {
    pool: 'heist-money',
    eyebrow: 'HEIST READY SETUP',
    title: 'Top PS5 & Xbox Gear for Story Heist Runs',
    sub: 'Precision controllers, M.2 storage, and verified partner deals — tap Specs to check console fit.',
    placement: 'cartel-heist-strip'
  },
  'heists/vcia-takedown.html': {
    pool: 'heist-money',
    eyebrow: 'FINALE SESSION GEAR',
    title: 'Controllers, Headsets & Storage for Chapter 4 Runs',
    sub: 'Hand-picked hardware upgrades and digital gift card deals for PS5 and Xbox players.',
    placement: 'vcia-heist-strip'
  },
  'port-gellhorn.html': {
    pool: 'heist-money',
    eyebrow: 'LEONIDA SETUP PICKS',
    title: 'Popular PS5 & Xbox Gear Picks from Heist Players',
    sub: 'Compare verified console SSDs, controllers, and audio gear without leaving the guide.',
    placement: 'port-gellhorn-strip'
  },
  'guides/port-gellhorn-shipyard-containers.html': {
    pool: 'heist-money',
    eyebrow: 'SESSION SETUP PICKS',
    title: 'Console Gear & Digital Wallet Deals for GTA 6',
    sub: 'Verified PS5 storage, spare DualSense pads, and PSN/Xbox gift card comparison.',
    placement: 'pg-containers-strip'
  },
  'guides/best-getaway-vehicles-and-trunk-storage.html': {
    pool: 'controllers-vehicles',
    eyebrow: 'GETAWAY CONTROL SETUP',
    title: 'Top Controllers, Aim Grips & Docks for Escape Runs',
    sub: 'Hall-effect and DualSense controllers built for tight Leonida chases.',
    placement: 'best-getaway-strip'
  },
  'guides/vice-city-portal-easter-egg.html': {
    pool: 'audio-radio',
    eyebrow: 'NIGHT EXPLORATION AUDIO',
    title: 'Headsets & Desk Gear for Late-Night Easter Egg Hunting',
    sub: 'Pick up faint directional sound cues around Vice City substations with wired studio audio.',
    placement: 'portal-easter-egg-strip'
  },
  'guides/fast-cash-payday-loans.html': {
    pool: 'heist-money',
    eyebrow: 'LEONIDA LOADOUT PICKS',
    title: 'Console Gear & Partner Deals for GTA 6 Players',
    sub: 'Verified Amazon hardware picks plus PSN and Xbox digital gift card deals.',
    placement: 'fast-cash-strip'
  },
  'locations/watkins-auto-parts.html': {
    pool: 'controllers-vehicles',
    eyebrow: 'DRIVER SETUP PICKS',
    title: 'Controllers, Grips & Console Storage Picks',
    sub: 'Verified hardware upgrades for PS5, Xbox Series X|S, and PC setups.',
    placement: 'watkins-auto-strip'
  },
  'articles/gta-6-heist-payout-math-true-net-dollar-per-hour.html': {
    pool: 'heist-money',
    eyebrow: 'HEIST RUNNER GEAR',
    title: 'Console Hardware & Digital Deals for Long Sessions',
    sub: 'Fast NVMe drives, backup controllers, and verified digital card offers.',
    placement: 'payout-math-strip'
  },
  'secrets.html': {
    pool: 'audio-radio',
    eyebrow: 'EXPLORER SETUP',
    title: 'Audio, Lighting & Controller Picks for Hunting Secrets',
    sub: 'Hear subtle ambient Easter egg cues and keep controllers charged across marathon runs.',
    placement: 'secrets-strip'
  },
  'cheats.html': {
    pool: 'controllers-vehicles',
    eyebrow: 'SANDBOX CONTROLLER GEAR',
    title: 'Spare Controllers, Grips & Gift Card Deals',
    sub: 'Verified PS5 and Xbox gear picks for sandbox cheat sessions.',
    placement: 'cheats-strip'
  },
  'save-planner/index.html': {
    pool: 'storage-settings',
    eyebrow: 'STORAGE & SESSION GEAR',
    title: 'PS5 SSD Expansion, Charging Docks & Clip Tools',
    sub: 'Room for the full 212 GB install plus 4K gameplay captures.',
    placement: 'save-planner-strip'
  },
  'gta-6-controls/index.html': {
    pool: 'weapons-aim',
    eyebrow: 'CONTROLLER & AIM HARDWARE',
    title: 'DualSense, Hall-Effect Pads & Precision Thumbsticks',
    sub: 'Hardware picks matched directly to GTA 6 Focus Mode and trigger feel.',
    placement: 'controls-strip'
  },
  'gta-6-troubleshooting/index.html': {
    pool: 'storage-settings',
    eyebrow: 'STORAGE & COOLING UPGRADES',
    title: 'PS5 Heatsink SSDs & Console Accessories',
    sub: 'Fix low-space update bottlenecks with Sony-spec PCIe 4.0 M.2 NVMe storage.',
    placement: 'troubleshooting-strip'
  },
  'live.html': {
    pool: 'creator-stream',
    eyebrow: 'STREAMER & CREATOR DESK',
    title: 'Microphones, Stream Decks & Fast GTA 6 Clip Editors',
    sub: 'Blue Yeti, Elgato Stream Deck, Wondershare Filmora (Awin), and CutFlow Pro offline editing.',
    placement: 'live-companion-strip'
  },
  'guides/gta-6-safe-codes.html': {
    pool: 'heist-money',
    eyebrow: 'SAFE CRACKER SETUP',
    title: 'Top Console Hardware & Digital Deals for GTA 6',
    sub: 'Verified Amazon hardware picks plus PSN & Xbox gift card deals.',
    placement: 'safe-codes-strip'
  }
};

// Safe human-copy text replacements (applied strictly to text nodes outside scripts/styles/tags/JSON-LD)
const COPY_FIXES = [
  [/\bElevate\b/g, 'Upgrade'],
  [/\belevate\b/g, 'upgrade'],
  [/\belevating\b/g, 'upgrading'],
  [/\belevated\b/g, 'upgraded'],
  [/\bDive right into\b/g, 'Jump into'],
  [/\bdive right into\b/g, 'jump into'],
  [/\bDive into\b/g, 'Jump into'],
  [/\bdive into\b/g, 'jump into'],
  [/\bCrucial\b/g, 'Key'],
  [/\bcrucial\b/g, 'key'],
  [/\bSeamless\b/g, 'Smooth'],
  [/\bseamless\b/g, 'smooth'],
  [/\bseamlessly\b/g, 'cleanly'],
  [/\bLeverage\b/g, 'Use'],
  [/\bleverage\b/g, 'use'],
  [/\bleveraging\b/g, 'using'],
  [/\bMastering\b/g, 'Learning'],
  [/\bmastering\b/g, 'learning'],
  [/\bcomprehensive\b/g, 'complete'],
  [/\bComprehensive\b/g, 'Complete'],
  [/,\s+making it\b/g, '. That makes it']
];

function walkHtml(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full, out);
    else if (ent.isFile() && ent.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function cleanHumanTextInBody(html) {
  // Only modify inside <body> and outside <script>/<style>/<pre>/<code>/HTML tags
  const bodyIdx = html.search(/<body\b/i);
  if (bodyIdx === -1) return html;
  const head = html.slice(0, bodyIdx);
  const body = html.slice(bodyIdx);

  // Split by script/style/tag blocks so attributes, URLs, JSON, and JS are NEVER touched
  const parts = body.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/gi);
  for (let i = 0; i < parts.length; i += 2) {
    let txt = parts[i];
    if (!txt || !txt.trim()) continue;
    for (const [rx, rep] of COPY_FIXES) {
      txt = txt.replace(rx, rep);
    }
    parts[i] = txt;
  }
  return head + parts.join('');
}

const files = walkHtml(PUBLIC);
let cssUpdated = 0;
let copyCleaned = 0;
let showcasesInjected = 0;

for (const fp of files) {
  const rel = path.relative(PUBLIC, fp).replace(/\\/g, '/');
  // Never touch google verification files
  if (/^google[0-9a-f]+\.html$/i.test(rel)) continue;

  let html = fs.readFileSync(fp, 'utf8');
  const orig = html;

  // 1. Unify old unminified CSS & bump cache-buster to 20261217a
  const beforeCss = html;
  html = html.replace(/\/assets\/style\.css\?v=[^"'\s>]+/g, '/assets/style.min.css?v=20261217a');
  html = html.replace(/\/assets\/style\.min\.css\?v=20261216a/g, '/assets/style.min.css?v=20261217a');
  html = html.replace(/\/assets\/main\.min\.js\?v=20261216a/g, '/assets/main.min.js?v=20261217a');
  html = html.replace(/\/assets\/main\.js\?v=[^"'\s>]+/g, '/assets/main.min.js?v=20261217a');
  html = html.replace(/\/site-config\.js\?v=[^"'\s>]+/g, '/site-config.js?v=20261217a');
  if (html !== beforeCss) cssUpdated++;

  // 2. Clean AI-tell copy on indexable pages (never touch noindex archive pages)
  const isNoindex = /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html);
  if (!isNoindex) {
    const beforeCopy = html;
    html = cleanHumanTextInBody(html);
    if (rel === 'gta-6-endings-guide/index.html') {
      html = html.replace(/shown below/gi, 'outlined in this guide');
    }
    if (html !== beforeCopy) copyCleaned++;
  }

  // 3. Inject contextual Leonida Gear Showcase on target high-traffic pages
  const sc = SHOWCASE_INJECTIONS[rel];
  if (sc && !html.includes('data-lg-showcase=')) {
    const sectionHtml = `\n<section data-lg-showcase="${sc.pool}" data-lg-mode="strip" data-lg-count="3" data-lg-eyebrow="${sc.eyebrow}" data-lg-title="${sc.title}" data-lg-sub="${sc.sub}" data-lg-placement="${sc.placement}"></section>\n`;
    if (html.includes('</main>')) {
      html = html.replace('</main>', sectionHtml + '</main>');
      showcasesInjected++;
    }
  }

  if (html !== orig) {
    fs.writeFileSync(fp, html, 'utf8');
  }
}

console.log(`Processed ${files.length} HTML files: css/js unified=${cssUpdated}, human copy cleaned=${copyCleaned}, contextual showcases injected=${showcasesInjected}`);
