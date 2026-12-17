import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

// 1. Build public/data/gear-showcase.json from verified master catalog + approved non-Amazon partners
const MASTER_PATH = 'C:\\Users\\Shawn\\Desktop\\profiles\\2\\home\\.gemini\\antigravity\\scratch\\ops-amazon-card9-elgato-4ks\\data\\gear-products-master.json';
const AMAZON_TAG = 'gta6heistguid-20';

const VERIFIED_PHOTOS = {
  'dualsense-white': {
    image: '/assets/gear-photos/dualsense-white.webp',
    width: 800, height: 500,
    creator: 'Wikimedia Commons Contributor',
    source: 'https://commons.wikimedia.org/wiki/File:Playstation_DualSense_Controller.png',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  'xbox-carbon-black': {
    image: '/assets/gear-photos/xbox-wireless-controller-carbon-black.webp',
    width: 800, height: 500,
    creator: 'Wikimedia Commons Contributor',
    source: 'https://commons.wikimedia.org/wiki/File:Xbox_Series_X_and_S_with_controllers_(transparent_background).png',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
  },
  'elgato-stream-deck-plus': {
    image: '/assets/gear-photos/elgato-stream-deck-plus.webp',
    width: 800, height: 500,
    creator: 'Wikimedia Commons Contributor',
    source: 'https://commons.wikimedia.org/wiki/File:Elgato_Stream_Deck_%2B.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  'samsung-990-pro-4tb': {
    image: '/assets/gear-photos/samsung-990-pro-4tb.webp',
    width: 1000, height: 673,
    creator: 'Wikimedia Commons Contributor',
    source: 'https://commons.wikimedia.org/wiki/File:SAMSUNG_M.2_NVMe_SSD_990_PRO_4TB.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  'sony-mdr-7506': {
    image: '/assets/gear-photos/sony-mdr-7506.webp',
    width: 1000, height: 667,
    creator: 'Wikimedia Commons Contributor',
    source: 'https://commons.wikimedia.org/wiki/File:Sony_MDR-7506_7615.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
  },
  'koss-porta-pro': {
    image: '/assets/gear-photos/koss-porta-pro.webp',
    width: 1000, height: 750,
    creator: 'Malcolm Tyrrell',
    source: 'https://commons.wikimedia.org/wiki/File:Koss_PortaPro.jpg',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/'
  },
  'blue-yeti-blackout': {
    image: '/assets/gear-photos/blue-yeti-blackout.webp',
    width: 750, height: 1000,
    creator: 'Flickr / FlickreviewR 2',
    source: 'https://commons.wikimedia.org/wiki/File:Blue_Yeti_Blackout_USB_microphone_(51844234538).jpg',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'
  },
  'logitech-g305': {
    image: '/assets/gear-photos/logitech-g305-black.webp',
    width: 1000, height: 750,
    creator: 'Julien Sinan',
    source: 'https://commons.wikimedia.org/wiki/File:Une_souris_Logitech_G305..jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  '8bitdo-micro-gamepad': {
    image: '/assets/gear-photos/8bitdo-micro-blue.webp',
    width: 1000, height: 666,
    creator: 'NegiEion',
    source: 'https://commons.wikimedia.org/wiki/File:8BitDo_Micro.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
  }
};

const CURATED_IDS = [
  // 8 Verified Real Photo Flagships first
  'dualsense-white',
  'xbox-carbon-black',
  'samsung-990-pro-4tb',
  'sony-mdr-7506',
  'koss-porta-pro',
  'blue-yeti-blackout',
  'logitech-g305',
  '8bitdo-micro-gamepad',
  // High-converting verified ASINs
  'wd-black-sn850p',
  'lexar-nm790-heatsink',
  'kontrolfreek-heist',
  'kontrolfreek-galaxy',
  'powera-ps5-dock',
  'powera-xbox-dock',
  'gamesir-g7-se',
  'elgato-stream-deck-mk2',
  'elgato-stream-deck-plus',
  'elgato-stream-deck-pedal',
  'turtle-beach-recon-70',
  'hyperx-stinger-2-core',
  'philips-shp9500',
  'vmoda-boompro-mic',
  'samson-q2u-mic',
  'benq-screenbar',
  'govee-flow-plus-h6056',
  'divoom-times-gate',
  'divoom-pixoo-64',
  '8bitdo-retro-keyboard-n',
  'ugreen-nexode-rg-65w',
  'paladone-ps-icons',
  'sabrent-hb-um43-hub',
  'nzxt-puck-black'
];

const SPEC_PILLS = {
  'dualsense-white': ['PS5 & PC', 'Adaptive Triggers', '3.5mm Audio Jack'],
  'xbox-carbon-black': ['Xbox X|S & PC', 'Textured Triggers', 'Bluetooth + USB-C'],
  'samsung-990-pro-4tb': ['4TB NVMe Gen4', '7,450 MB/s Read', 'Bare (Add Heatsink for PS5)'],
  'sony-mdr-7506': ['Closed-Back Studio', 'Plug Into Controller', 'Zero Battery'],
  'koss-porta-pro': ['1984 Vice Era', 'Ultra-Light On-Ear', '3.5mm Direct Plug'],
  'blue-yeti-blackout': ['4 Pickup Patterns', 'USB Plug-and-Play', 'Mute LED & Gain Dial'],
  'logitech-g305': ['LIGHTSPEED 1ms', 'HERO 12K Sensor', '250-Hr AA Battery'],
  '8bitdo-micro-gamepad': ['16 Macro Keys', 'Pocket Bluetooth', 'Map/Overlay Shortcuts'],
  'wd-black-sn850p': ['PS5 Licensed', '2TB + Heatsink', 'Fits 212GB GTA 6 Easily'],
  'lexar-nm790-heatsink': ['1TB + Heatsink', '7,400 MB/s Gen4', 'PS5 Ready Out-of-Box'],
  'kontrolfreek-heist': ['Heist Edition Grip', 'PS5 / PS4', 'Finer Focus-Mode Aim'],
  'kontrolfreek-galaxy': ['Mid + High-Rise', 'PS5 / PS4', 'Concave Laser-Etched'],
  'powera-ps5-dock': ['Click-Down Dual', 'AC Wall Powered', 'Frees PS5 USB Ports'],
  'powera-xbox-dock': ['2x 1100mAh Packs', 'Xbox Series X|S', 'No More AA Batteries'],
  'gamesir-g7-se': ['Hall Effect Sticks', 'Zero Stick Drift', '2 Back Buttons'],
  'elgato-stream-deck-mk2': ['15 LCD Macro Keys', '1-Tap Clip/Map', 'USB-C Detachable'],
  'elgato-stream-deck-plus': ['8 Keys + 4 Dials', 'Audio Mixer Control', 'Touch Strip'],
  'elgato-stream-deck-pedal': ['3 Foot Switches', 'Hands-Free Clipping', 'Push-to-Talk Pedal'],
  'turtle-beach-recon-70': ['PS5 · Xbox · PC', 'Flip-to-Mute Mic', 'Lightweight 40mm'],
  'hyperx-stinger-2-core': ['PlayStation Tuned', 'Swivel-to-Mute Mic', 'DTS Spatial Ready'],
  'philips-shp9500': ['Open-Back Soundstage', 'Breathable Pads', 'Pairs w/ BoomPro'],
  'vmoda-boompro-mic': ['3.5mm Inline Boom', 'Upgrades Any Can', 'PS5 / Xbox Controller'],
  'samson-q2u-mic': ['Dynamic USB + XLR', 'Blocks Room Echo', 'Desk Stand Included'],
  'benq-screenbar': ['Zero Screen Glare', 'Auto-Dimming LED', 'Clamps Top of Monitor'],
  'govee-flow-plus-h6056': ['RGBIC Vice Glow', 'Music/Game Sync', 'App + Voice Control'],
  'divoom-times-gate': ['5 Mini LCD Screens', 'Cyberpunk Desk Bar', 'Live Pixel Widgets'],
  'divoom-pixoo-64': ['64x64 Wi-Fi Pixel', 'Custom GTA Art', 'Wall or Desk Mount'],
  '8bitdo-retro-keyboard-n': ['87-Key Mechanical', '2 Giant Super Buttons', 'Tri-Mode Wireless'],
  'ugreen-nexode-rg-65w': ['65W GaN Robot', '3 Ports (2C+1A)', 'LED Face Status'],
  'paladone-ps-icons': ['3 Neon Light Modes', 'Music Reactive', 'USB or Battery'],
  'sabrent-hb-um43-hub': ['4x USB 3.0 Ports', 'Per-Port Switches', 'Blue Status LEDs'],
  'nzxt-puck-black': ['Magnetic Silicone', 'Splits for Cables', 'Holds Any Headset']
};

const ARTWORK_BY_ID = {
  'wd-black-sn850p': '/assets/gear-illustrations/ps5-nvme-2tb.svg',
  'lexar-nm790-heatsink': '/assets/gear-illustrations/ps5-nvme-1tb.svg',
  'kontrolfreek-heist': '/assets/gear-illustrations/thumbsticks-heist.svg',
  'kontrolfreek-galaxy': '/assets/gear-illustrations/thumbsticks-galaxy.svg',
  'powera-ps5-dock': '/assets/gear-illustrations/ps5-charging-dock.svg',
  'powera-xbox-dock': '/assets/gear-illustrations/xbox-charging-dock.svg',
  'gamesir-g7-se': '/assets/gear-illustrations/controller-holder-figure.svg',
  'elgato-stream-deck-mk2': '/assets/gear-illustrations/capture-stream-deck.svg',
  'elgato-stream-deck-pedal': '/assets/gear-illustrations/capture-stream-deck.svg',
  'turtle-beach-recon-70': '/assets/gear-illustrations/headset-multiplatform.svg',
  'hyperx-stinger-2-core': '/assets/gear-illustrations/headset-playstation.svg',
  'philips-shp9500': '/assets/gear-illustrations/headset-multiplatform.svg',
  'vmoda-boompro-mic': '/assets/gear-illustrations/headset-multiplatform.svg',
  'samson-q2u-mic': '/assets/gear-illustrations/headset-stand.svg',
  'benq-screenbar': '/assets/gear-illustrations/rgb-desk-lighting.svg',
  'govee-flow-plus-h6056': '/assets/gear-illustrations/rgb-desk-lighting.svg',
  'divoom-times-gate': '/assets/gear-illustrations/ps-icons-light.svg',
  'divoom-pixoo-64': '/assets/gear-illustrations/ps-icons-light.svg',
  '8bitdo-retro-keyboard-n': '/assets/gear-illustrations/mech-keyboard-retro.svg',
  'ugreen-nexode-rg-65w': '/assets/gear-illustrations/gan-usb-hub.svg',
  'paladone-ps-icons': '/assets/gear-illustrations/ps-icons-light.svg',
  'sabrent-hb-um43-hub': '/assets/gear-illustrations/gan-usb-hub.svg',
  'nzxt-puck-black': '/assets/gear-illustrations/cable-clips.svg'
};

let masterItems = [];
if (fs.existsSync(MASTER_PATH)) {
  const raw = JSON.parse(fs.readFileSync(MASTER_PATH, 'utf8'));
  masterItems = raw.products || [];
}
const byId = new Map(masterItems.map((p) => [p.id, p]));

const showcaseItems = [];
for (const id of CURATED_IDS) {
  const src = byId.get(id);
  if (!src || !src.asin) continue;
  const photo = VERIFIED_PHOTOS[id] || null;
  const artwork = !photo ? (ARTWORK_BY_ID[id] || null) : null;
  const catMap = {
    'Storage': 'storage',
    'Controllers': 'controllers',
    'Charging': 'controllers',
    'Headsets & Audio': 'audio',
    'Gaming Setup': 'setup',
    'Funny & Unusual': 'setup'
  };
  showcaseItems.push({
    id: src.id,
    partner: 'amazon',
    partnerLabel: 'Amazon',
    network: 'amazon-associates',
    featured: Boolean(photo),
    brand: src.manufacturer || 'Hardware',
    title: src.productName,
    category: src.category || 'Gaming Setup',
    categoryKey: catMap[src.category] || 'setup',
    badge: src.badge || src.category,
    accent: src.accent || 'cyan',
    asin: src.asin,
    url: `https://www.amazon.com/dp/${src.asin}?tag=${AMAZON_TAG}`,
    cta: 'Check Price on Amazon',
    platforms: src.platforms || ['PS5', 'Xbox', 'PC'],
    specs: SPEC_PILLS[id] || (src.platforms || []).slice(0, 3),
    shortDesc: src.shortDescription || src.cardSummary || '',
    whyPick: src.whyInteresting || src.whatMakesItDifferent || '',
    compat: src.compatibility || '',
    watchOut: src.honestDisadvantages || src.keyConsideration || '',
    mediaType: photo ? 'photo' : (artwork ? 'artwork' : 'spec-card'),
    image: photo ? photo.image : artwork,
    imageWidth: photo ? photo.width : (artwork ? 800 : null),
    imageHeight: photo ? photo.height : (artwork ? 500 : null),
    imageAlt: photo ? src.productName : `${src.productName} Category Artwork`,
    photoCredit: photo ? {
      creator: photo.creator,
      source: photo.source,
      license: photo.license,
      licenseUrl: photo.licenseUrl
    } : null,
    disclosure: 'Paid link · Amazon Associate'
  });
}

// Add Verified Approved Non-Amazon Partners
const partnerDeals = [
  {
    id: 'wondershare-filmora',
    partner: 'wondershare',
    partnerLabel: 'Wondershare (Awin)',
    network: 'awin',
    featured: true,
    brand: 'Wondershare Filmora',
    title: 'Wondershare Filmora — Fast GTA 6 Clip & Shorts Editor',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Creator Pick · Awin',
    accent: 'pink',
    url: 'https://www.awin1.com/cread.php?s=4961004&v=88453&q=620815&r=3162838',
    cta: 'Try Filmora Free',
    platforms: ['PC', 'Mac', 'Creators'],
    specs: ['9:16 Auto-Reframe', '4K 60fps Export', 'Smart Cutout & Captions'],
    shortDesc: 'Turn raw PS5 & Xbox heist captures into punchy YouTube Shorts, TikToks, and walkthrough guides in minutes.',
    whyPick: 'Built-in 9:16 vertical auto-reframe and fast caption templates save hours compared to setting up heavy pro timelines from scratch.',
    compat: 'Windows 10/11 & macOS desktop editing for PS5/Xbox MP4 captures.',
    watchOut: 'Free trial exports include a watermark; paid license removes it.',
    mediaType: 'artwork',
    brandCode: 'FILMORA',
    brandSub: '4K & SHORTS VIDEO EDITOR',
    image: '/assets/gear-illustrations/filmora-video-suite.svg',
    imageWidth: 800,
    imageHeight: 500,
    imageAlt: 'Wondershare Filmora Video Editor Category Artwork',
    disclosure: 'Affiliate link · Awin Verified Partner'
  },
  {
    id: 'g2a-gift-cards',
    partner: 'g2a',
    partnerLabel: 'G2A.COM',
    network: 'g2a',
    featured: true,
    brand: 'G2A.COM',
    title: 'PlayStation Store & Xbox Digital Gift Cards',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Digital Codes',
    accent: 'amber',
    url: 'https://www.g2a.com/n/reflink-4094b9aab5',
    cta: 'Compare Deals on G2A',
    platforms: ['PS5', 'Xbox', 'PC'],
    specs: ['PSN Wallet Codes', 'Xbox Gift Cards', 'Instant Digital Delivery'],
    shortDesc: 'Compare discounted PlayStation Store credit, Xbox Live wallet top-ups, and PC game keys across verified marketplace sellers.',
    whyPick: 'Easy way to check for lower regional PSN or Xbox wallet card prices before buying digital expansions or Shark/Store add-ons.',
    compat: 'Check region lock (US / UK / EU) on each seller listing before checkout.',
    watchOut: 'Third-party marketplace — always pick high-rated sellers and match your console region.',
    mediaType: 'brand-card',
    brandCode: 'G2A',
    brandSub: 'PSN · XBOX · PC KEYS',
    image: null,
    disclosure: 'Affiliate link · Partner Marketplace'
  },
  {
    id: 'exitlag-routing',
    partner: 'exitlag',
    partnerLabel: 'ExitLag',
    network: 'exitlag',
    featured: false,
    brand: 'ExitLag',
    title: 'ExitLag Multi-Path Gaming Connection Optimizer',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'PC Network Tool',
    accent: 'crimson',
    url: 'https://www.exitlag.com/refer/10386953',
    cta: 'Test ExitLag Routing',
    platforms: ['PC'],
    specs: ['Multi-Path Routing', 'Packet Loss Guard', '2,000+ PC Titles'],
    shortDesc: 'Routes Windows PC multiplayer traffic across optimized real-time server hops to stabilize ping spikes and jitter.',
    whyPick: 'Worth testing if your ISP routes online games poorly or causes packet loss in co-op shooters.',
    compat: 'Windows PC only (not for PS5 or Xbox Series X|S consoles).',
    watchOut: 'Subscription utility for PC multiplayer; won’t improve GTA 6 console Story Mode.',
    mediaType: 'brand-card',
    brandCode: 'EXITLAG',
    brandSub: 'LOW-PING PC ROUTING',
    image: null,
    disclosure: 'Referral link · PC Utility Partner'
  },
  {
    id: 'cutflow-pro',
    partner: 'gumroad',
    partnerLabel: 'Apex Local Labs',
    network: 'gumroad',
    featured: false,
    brand: 'Apex Local Labs',
    title: 'CutFlow Pro — Offline Gameplay Auto-Silence Remover',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Our Creator Tool',
    accent: 'green',
    url: 'https://apexlocallabs.gumroad.com/l/cutflow-pro',
    cta: 'Get CutFlow Pro',
    platforms: ['PC', 'Creators'],
    specs: ['100% Local Offline', 'Premiere & Resolve XML', 'Zero Cloud Upload'],
    shortDesc: 'Automatically slices dead air and menu downtime out of 2-hour raw heist VODs right on your PC — no cloud wait.',
    whyPick: 'Exports clean timeline XML straight into Premiere Pro or DaVinci Resolve with one click.',
    compat: 'Windows PC desktop app for content creators.',
    watchOut: 'Publisher-operated tool from our sister project (Apex Local Labs).',
    mediaType: 'photo',
    image: '/assets/cutflow-ui.png',
    imageWidth: 800,
    imageHeight: 500,
    imageAlt: 'CutFlow Pro Offline Gameplay Clip Editor Interface',
    photoCredit: null,
    disclosure: 'Sister product · Apex Local Labs'
  },
  {
    id: 'gfuel-energy',
    partner: 'gfuel',
    partnerLabel: 'G FUEL (Awin)',
    network: 'awin',
    featured: true,
    brand: 'G FUEL',
    title: 'G FUEL Gaming Energy Tubs & Starter Packs',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Zero-Sugar Gamer Fuel',
    accent: 'green',
    url: 'https://www.awin1.com/cread.php?awinmid=112292&awinaffid=3162838',
    cta: 'Shop G FUEL Deals',
    platforms: ['PS5', 'Xbox', 'PC', 'Desk Setup'],
    specs: ['Zero Sugar Formula', '40 Servings / Tub', 'Subscribe & Save Bundles'],
    shortDesc: 'Zero-sugar gaming energy tubs, collector shakers, and holiday multi-tub bundles built for late-night Leonida heist marathons.',
    whyPick: 'Zero sugar crash with collector shaker starter kits and multi-tub bundle savings.',
    compat: 'Ships across the US directly from G FUEL official storefront.',
    watchOut: 'Contains caffeine (~140mg per serving); check Hydration tubs if you want caffeine-free.',
    mediaType: 'photo',
    brandCode: 'G FUEL',
    brandSub: 'ZERO-SUGAR GAMING ENERGY',
    image: '/assets/partner-media/gfuel.webp',
    imageWidth: 640,
    imageHeight: 400,
    imageAlt: 'G FUEL Blackout Zero-Sugar Gaming Energy Formula Tub',
    photoCredit: null,
    disclosure: 'Affiliate link · Awin Verified Partner'
  },
  {
    id: 'fopo-portable-monitor',
    partner: 'fopomonitor',
    partnerLabel: 'FOPO (Awin)',
    network: 'awin',
    featured: true,
    brand: 'FOPO Monitor',
    title: 'FOPO Portable Second-Screen & Triple Display Monitors',
    category: 'Gaming Setup',
    categoryKey: 'setup',
    badge: 'Map Second Screen',
    accent: 'cyan',
    url: 'https://www.awin1.com/cread.php?awinmid=42800&awinaffid=3162838',
    cta: 'View FOPO Displays',
    platforms: ['PC', 'PS5', 'Xbox', 'Desk Setup'],
    specs: ['USB-C / HDMI Plug & Play', '1080p IPS Portable', 'Ideal Map Second Screen'],
    shortDesc: 'Clip-on laptop triple displays and standalone portable HDMI/USB-C monitors so you can keep our Interactive Leonida Map open beside your main screen.',
    whyPick: 'Turns any gaming desk or laptop into a dedicated second-screen map, safe-code, and 100% tracker dashboard.',
    compat: 'Works with laptops via USB-C/HDMI and consoles via mini-HDMI.',
    watchOut: 'Confirm your laptop screen size and USB-C video output support before picking a clip-on triple screen.',
    mediaType: 'photo',
    brandCode: 'FOPO',
    brandSub: 'PORTABLE SECOND-SCREEN DISPLAYS',
    image: '/assets/partner-media/fopo.webp',
    imageWidth: 800,
    imageHeight: 500,
    imageAlt: 'FOPO Portable Triple Screen Display Extender',
    photoCredit: null,
    disclosure: 'Affiliate link · Awin Verified Partner'
  },
  {
    id: 'yuplay-game-keys',
    partner: 'yuplay',
    partnerLabel: 'Yuplay US (Awin)',
    network: 'awin',
    featured: false,
    brand: 'Yuplay US',
    title: 'Yuplay US — Authorized PC Game Keys & Deals',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Authorized Keys',
    accent: 'amber',
    url: 'https://www.awin1.com/cread.php?awinmid=74296&awinaffid=3162838',
    cta: 'Browse Yuplay Deals',
    platforms: ['PC'],
    specs: ['Official Publisher Keys', 'Steam / Rockstar / Epic', 'Instant Key Delivery'],
    shortDesc: 'Authorized US PC digital storefront with regular discounts on open-world action titles, Rockstar classics, and Steam bundles.',
    whyPick: 'Authorized key sourcing with clean Awin US checkout.',
    compat: 'Digital PC keys (Steam / Rockstar Games Launcher / Epic — check DRM badge per game).',
    watchOut: 'PC digital keys only; console players should check PSN/Xbox gift cards instead.',
    mediaType: 'photo',
    brandCode: 'YUPLAY',
    brandSub: 'AUTHORIZED US PC GAME KEYS',
    image: '/assets/partner-media/yuplay.webp',
    imageWidth: 640,
    imageHeight: 336,
    imageAlt: 'Yuplay US Authorized PC Game Storefront',
    photoCredit: null,
    disclosure: 'Affiliate link · Awin Verified Partner'
  },
  {
    id: 'tessan-power-tower',
    partner: 'tessan',
    partnerLabel: 'TESSAN (Awin)',
    network: 'awin',
    featured: false,
    brand: 'TESSAN',
    title: 'TESSAN Surge Protector & USB-C Gaming Desk Power Towers',
    category: 'Charging',
    categoryKey: 'controllers',
    badge: 'Desk Power & Surge',
    accent: 'cyan',
    url: 'https://www.awin1.com/cread.php?awinmid=122030&awinaffid=3162838',
    cta: 'Shop TESSAN Power',
    platforms: ['PS5', 'Xbox', 'PC', 'Desk Setup'],
    specs: ['Surge Protection', 'Multi AC + USB-C Ports', 'Clean Cable Routing'],
    shortDesc: 'Vertical surge-protected power towers and flat-plug USB-C strips that power your PS5, TV, charging dock, and headset stand from one tidy hub.',
    whyPick: 'Protects expensive PS5/Xbox hardware from voltage spikes while clearing tangled console power bricks.',
    compat: 'Standard US 125V AC outlets + USB-A / USB-C charging ports.',
    watchOut: 'Match total wattage rating if plugging in a high-draw PC tower alongside your console.',
    mediaType: 'photo',
    brandCode: 'TESSAN',
    brandSub: 'SURGE & USB-C DESK POWER',
    image: '/assets/partner-media/tessan.webp',
    imageWidth: 800,
    imageHeight: 500,
    imageAlt: 'TESSAN 65W Black Wireless Charging & AC Surge Desk Station',
    photoCredit: null,
    disclosure: 'Affiliate link · Awin Verified Partner'
  },
  {
    id: 'diecast-models-wholesale',
    partner: 'diecast',
    partnerLabel: 'Diecast Models (Awin)',
    network: 'awin',
    featured: false,
    brand: 'Diecast Models Wholesale',
    title: 'Collector 1:18 & 1:24 Exotic Supercar & Classic Muscle Diecasts',
    category: 'Funny & Unusual',
    categoryKey: 'setup',
    badge: 'Desk Car Models',
    accent: 'pink',
    url: 'https://www.awin1.com/cread.php?awinmid=87779&awinaffid=3162838',
    cta: 'Browse Scale Cars',
    platforms: ['Desk Setup', 'PS5', 'Xbox', 'PC'],
    specs: ['1:18 & 1:24 Scale', 'Classic Muscle & Exotics', 'Opening Doors / Hoods'],
    shortDesc: 'Detailed real-world scale replicas of 80s Vice-era exotics, American muscle coupes, and lifted 4x4s to line your gaming desk.',
    whyPick: 'Awesome collectible desk centerpiece for GTA vehicle fans who love classic Cheetah-era supercars and muscle builds.',
    compat: 'Physical display collectibles — ships nationwide across the US.',
    watchOut: 'Display collector models, not radio-controlled toys.',
    mediaType: 'photo',
    brandCode: 'DIECAST',
    brandSub: '1:18 EXOTIC & MUSCLE MODELS',
    image: '/assets/partner-media/diecast.webp',
    imageWidth: 640,
    imageHeight: 178,
    imageAlt: 'Diecast Models Wholesale Exotic Supercars, Classic Muscle & Trucks Lineup',
    photoCredit: null,
    disclosure: 'Affiliate link · Awin Verified Partner'
  },
  {
    id: 'poster-master-art',
    partner: 'postermaster',
    partnerLabel: 'Poster Master (Awin)',
    network: 'awin',
    featured: false,
    brand: 'Poster Master US',
    title: 'Poster Master — Neon Miami & Gaming Room Canvas Wall Art',
    category: 'Gaming Setup',
    categoryKey: 'setup',
    badge: 'Game Room Decor',
    accent: 'pink',
    url: 'https://www.awin1.com/cread.php?awinmid=121870&awinaffid=3162838',
    cta: 'Shop Wall Art',
    platforms: ['Desk Setup', 'PS5', 'Xbox', 'PC'],
    specs: ['Framed & Unframed', 'Miami / Retro Synth Art', 'Made in USA Prints'],
    shortDesc: 'High-contrast retro coastal prints, neon synthwave posters, and framed canvas wall art to finish off a Vice City-inspired gaming setup.',
    whyPick: 'Easy visual upgrade behind your webcam or monitor without drilling heavy shelving.',
    compat: 'Multiple poster & framed canvas dimensions available.',
    watchOut: 'Check frame-included vs. print-only option before checkout.',
    mediaType: 'artwork',
    brandCode: 'POSTER MASTER',
    brandSub: 'GAMING ROOM & NEON WALL ART',
    image: '/assets/gear-illustrations/wall-poster-neon.svg',
    imageWidth: 800,
    imageHeight: 500,
    imageAlt: 'Neon Coastal Framed Wall Poster Category Artwork',
    disclosure: 'Affiliate link · Awin Verified Partner'
  },
  {
    id: 'elevenlabs-voice',
    partner: 'elevenlabs',
    partnerLabel: 'ElevenLabs',
    network: 'partnerstack',
    featured: true,
    brand: 'ElevenLabs',
    title: 'ElevenLabs AI Voiceovers & Voice Cloning for GTA 6 Creators',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Creator Audio AI',
    accent: 'cyan',
    url: 'https://try.elevenlabs.io/1qng1ppub3a1',
    cta: 'Try ElevenLabs Free',
    platforms: ['PC', 'Mac', 'Creators'],
    specs: ['Instant Voice Cloning', 'Shorts & Guide Narration', 'Commercial Audio License'],
    shortDesc: 'Generate studio-clean narration, voice clones, and sound effects for GTA 6 walkthroughs, YouTube Shorts, and TikTok clips without a booth.',
    whyPick: 'Lets console gameplay creators ship crisp commentary tracks in minutes even without a treated room or XLR mic.',
    compat: 'Web-based studio — works on any browser alongside Premiere, Resolve, CapCut, or Filmora.',
    watchOut: 'Free tier is great for testing; commercial YouTube monetization requires a paid Starter+ plan.',
    mediaType: 'photo',
    brandCode: 'ELEVENLABS',
    brandSub: 'AI VOICEOVER & CLONING STUDIO',
    image: '/assets/partner-media/elevenlabs.webp',
    imageWidth: 640,
    imageHeight: 400,
    imageAlt: 'ElevenLabs AI Voice & Audio Studio',
    photoCredit: null,
    disclosure: 'Affiliate link · PartnerStack Verified'
  },
  {
    id: 'amazon-prime-video-addons',
    partner: 'amazon',
    partnerLabel: 'Amazon',
    network: 'amazon-associates',
    featured: false,
    brand: 'Amazon Prime Video',
    title: 'Prime Video Channel Add-Ons — Free Trial Streaming Channels',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Free Trial Channels',
    accent: 'amber',
    url: 'https://www.primevideo.com/addons?tag=gta6heistguid-20',
    cta: 'Browse Prime Trials',
    platforms: ['PS5', 'Xbox', 'PC'],
    specs: ['Watch Right on PS5/Xbox', 'Paramount+ / Max / MGM+', 'Cancel Anytime'],
    shortDesc: 'Stream crime classics and series directly through the Prime Video app on your PS5 or Xbox between GTA 6 sessions with eligible channel free trials.',
    whyPick: 'All channels bill inside one Prime Video console app with 1-click cancellation.',
    compat: 'PS5, Xbox Series X|S, smart TVs, mobile, and web via Prime Video.',
    watchOut: 'Auto-renews after trial window if you do not cancel in Prime Video settings.',
    mediaType: 'brand-card',
    brandCode: 'PRIME VIDEO',
    brandSub: 'CONSOLE STREAMING ADD-ON TRIALS',
    image: null,
    disclosure: 'Paid link · Amazon Associate'
  }
];

const allProducts = [...showcaseItems, ...partnerDeals];

const pools = {
  home: [
    'dualsense-white', 'wd-black-sn850p', 'fopo-portable-monitor', 'gfuel-energy',
    'samsung-990-pro-4tb', 'xbox-carbon-black', 'sony-mdr-7506', 'wondershare-filmora',
    'kontrolfreek-heist', 'g2a-gift-cards', 'elevenlabs-voice', 'blue-yeti-blackout',
    'koss-porta-pro', 'tessan-power-tower', 'yuplay-game-keys'
  ],
  'storage-settings': [
    'wd-black-sn850p', 'fopo-portable-monitor', 'samsung-990-pro-4tb',
    'tessan-power-tower', 'lexar-nm790-heatsink', 'wondershare-filmora'
  ],
  'controllers-vehicles': [
    'dualsense-white', 'xbox-carbon-black', 'diecast-models-wholesale',
    'kontrolfreek-heist', 'gamesir-g7-se', 'g2a-gift-cards'
  ],
  'weapons-aim': [
    'kontrolfreek-heist', 'dualsense-white', 'gfuel-energy',
    'sony-mdr-7506', 'xbox-carbon-black', 'hyperx-stinger-2-core'
  ],
  'audio-radio': [
    'sony-mdr-7506', 'koss-porta-pro', 'blue-yeti-blackout',
    'philips-shp9500', 'vmoda-boompro-mic', 'poster-master-art'
  ],
  'heist-money': [
    'dualsense-white', 'gfuel-energy', 'fopo-portable-monitor',
    'wd-black-sn850p', 'g2a-gift-cards', 'tessan-power-tower'
  ],
  'creator-stream': [
    'wondershare-filmora', 'elevenlabs-voice', 'blue-yeti-blackout',
    'fopo-portable-monitor', 'elgato-stream-deck-mk2', 'cutflow-pro'
  ]
};

const showcasePayload = {
  version: '2026-12-17b',
  amazonTag: AMAZON_TAG,
  disclosureStatement: 'As an Amazon Associate I earn from qualifying purchases. We also participate in verified partner programs with Awin (Wondershare, G FUEL, FOPOMonitor, Yuplay, TESSAN, Diecast Models Wholesale, Poster Master), PartnerStack (ElevenLabs), G2A, ExitLag, and Apex Local Labs (CutFlow Pro) at no extra cost to you.',
  pools,
  items: allProducts
};

fs.writeFileSync(
  path.join(PUBLIC, 'data', 'gear-showcase.json'),
  JSON.stringify(showcasePayload, null, 2) + '\n',
  'utf8'
);
console.log(`Wrote public/data/gear-showcase.json (${allProducts.length} items, ${allProducts.filter(i => i.mediaType === 'photo').length} real photos)`);

// 2. Build public/data/search-index.json for Global Ctrl+K Command Palette (Fuse.js)
const searchEntries = [];

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&middot;/g, '·')
    .replace(/&ndash;|&mdash;/g, '–')
    .replace(/&rarr;/g, '→')
    .replace(/\s+/g, ' ')
    .trim();
}

// 2A. Safe Codes (parse live table from public/guides/gta-6-safe-codes.html)
const safeHtml = fs.readFileSync(path.join(PUBLIC, 'guides/gta-6-safe-codes.html'), 'utf8');
const tbodyMatch = safeHtml.match(/<table\b[^>]*id="safeCodesTable"[^>]*>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/i);
if (tbodyMatch) {
  const rows = tbodyMatch[1].match(/<tr\b[\s\S]*?<\/tr>/gi) || [];
  for (const row of rows) {
    const idM = row.match(/id="(safe-\d+)"/i);
    const tds = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m => stripTags(m[1]));
    const codeM = row.match(/data-code="([^"]+)"/i) || (tds[0] || '').match(/\b([0-9]{3,8})\b/);
    const code = codeM ? codeM[1].trim() : '';
    const category = tds[1] || 'Safe';
    const locName = tds[2] || tds[0] || 'Leonida Safe';
    const reward = (tds[4] || '').replace(/\s+/g, ' ').trim();
    if (tds.length >= 3 && code) {
      searchEntries.push({
        t: `${locName} — Code ${code}`,
        k: `safe code ${code} ${category} ${locName} ${reward}`,
        c: 'Safe Code',
        u: `/guides/gta-6-safe-codes#${idM ? idM[1] : ''}`,
        code,
        sub: `${category}${reward ? ' · ' + reward : ''}`
      });
    }
  }
}

// 2B. Top Verified Map Pins
const mapPinsRaw = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'data/map-pins.json'), 'utf8'));
const mapPins = (mapPinsRaw.pins || []).filter(p => p.enabled !== false);
for (const pin of mapPins) {
  searchEntries.push({
    t: pin.title,
    k: `${pin.region || ''} ${pin.category || ''} ${pin.payout || ''} ${(pin.description || '').slice(0, 120)}`,
    c: 'Map Pin',
    u: `/map#pin=${encodeURIComponent(pin.id)}`,
    sub: `${pin.region || 'Leonida'}${pin.payout ? ' · ' + pin.payout : ''}`
  });
}

// 2C. Vehicles
const vehRaw = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'data/vehicles.json'), 'utf8'));
for (const v of (vehRaw.items || [])) {
  searchEntries.push({
    t: v.name || v.title,
    k: `${v.class || v.category || ''} ${v.manufacturer || ''} ${v.location || v.region || ''} vehicle car getaway trunk`,
    c: 'Vehicle',
    u: `/vehicles?item=${encodeURIComponent(v.id || v.slug)}`,
    sub: `${v.class || v.category || 'Vehicle'} · ${v.manufacturer || 'Leonida'}`
  });
}

// 2D. Weapons
const wepRaw = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'data/weapons.json'), 'utf8'));
for (const w of (wepRaw.items || [])) {
  searchEntries.push({
    t: w.name || w.title,
    k: `${w.category || w.type || ''} ${w.unlock || ''} ${w.location || ''} weapon gun loadout`,
    c: 'Weapon',
    u: `/weapons?item=${encodeURIComponent(w.id || w.slug)}`,
    sub: `${w.category || w.type || 'Weapon'}`
  });
}

// 2E. All 384 Canonical Guides/Hubs from sitemap.xml
const smXml = fs.readFileSync(path.join(PUBLIC, 'sitemap.xml'), 'utf8');
const locs = [...smXml.matchAll(/<loc>(https:\/\/www\.gta6heistguide\.com([^<]*))<\/loc>/gi)].map(m => m[2] || '/');
const seenUrls = new Set();
for (const urlPath of locs) {
  if (seenUrls.has(urlPath)) continue;
  seenUrls.add(urlPath);
  const rel = urlPath === '/' ? 'index.html'
    : urlPath.endsWith('/') ? urlPath.slice(1) + 'index.html'
    : (fs.existsSync(path.join(PUBLIC, urlPath.slice(1) + '.html')) ? urlPath.slice(1) + '.html' : urlPath.slice(1) + '/index.html');
  const full = path.join(PUBLIC, rel);
  if (!fs.existsSync(full)) continue;
  const html = fs.readFileSync(full, 'utf8');
  const titleM = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descM = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
  const title = stripTags(titleM ? titleM[1] : urlPath).replace(/\s*\|\s*GTA6HeistGuide.*$/i, '');
  const desc = stripTags(descM ? descM[1] : '').slice(0, 110);
  let cat = 'Guide';
  if (urlPath.startsWith('/heists/')) cat = 'Heist';
  else if (urlPath.startsWith('/missions/')) cat = 'Mission';
  else if (urlPath.startsWith('/locations/')) cat = 'Location';
  else if (/map|planner|calculator|tracker|cheats|settings|tools/.test(urlPath)) cat = 'Tool';
  searchEntries.push({
    t: title,
    k: `${urlPath.replace(/[/-]+/g, ' ')} ${desc}`,
    c: cat,
    u: urlPath,
    sub: desc.slice(0, 82)
  });
}

// 2F. Top Featured Gear & Deals
for (const g of allProducts.slice(0, 14).concat(partnerDeals)) {
  searchEntries.push({
    t: g.title,
    k: `${g.brand} ${g.category} ${(g.platforms || []).join(' ')} ${(g.specs || []).join(' ')} gear deal amazon`,
    c: 'Gear Deal',
    u: `/gaming-gear/#item-${g.id}`,
    sub: `${g.partnerLabel} · ${g.badge}`
  });
}

// Dedupe by u+t
const deduped = [];
const keySeen = new Set();
for (const e of searchEntries) {
  const k = e.c + '|' + e.u + '|' + e.t;
  if (keySeen.has(k)) continue;
  keySeen.add(k);
  deduped.push(e);
}

fs.writeFileSync(
  path.join(PUBLIC, 'data', 'search-index.json'),
  JSON.stringify({ v: '20261217d', items: deduped }),
  'utf8'
);
console.log(`Wrote public/data/search-index.json (${deduped.length} total searchable entries)`);
