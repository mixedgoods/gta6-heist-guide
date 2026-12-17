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
    width: 800, height: 500,
    creator: 'Wikimedia Commons Contributor',
    source: 'https://commons.wikimedia.org/wiki/File:SAMSUNG_M.2_NVMe_SSD_990_PRO_4TB.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  'sony-mdr-7506': {
    image: '/assets/gear-photos/sony-mdr-7506.webp',
    width: 800, height: 500,
    creator: 'Wikimedia Commons Contributor',
    source: 'https://commons.wikimedia.org/wiki/File:Sony_MDR-7506_7615.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
  },
  'koss-porta-pro': {
    image: '/assets/gear-photos/koss-porta-pro.webp',
    width: 800, height: 500,
    creator: 'Malcolm Tyrrell',
    source: 'https://commons.wikimedia.org/wiki/File:Koss_PortaPro.jpg',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/'
  },
  'blue-yeti-blackout': {
    image: '/assets/gear-photos/blue-yeti-blackout.webp',
    width: 800, height: 500,
    creator: 'Wikimedia Commons Contributor',
    source: 'https://commons.wikimedia.org/wiki/File:Blue_Yeti_Nano,_Microphone,_4.jpg',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/'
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

// Keep ONLY real-photo Amazon hardware items in the visual Showroom Grid (zero cartoon SVG cards)
const CURATED_IDS = [
  'dualsense-white',
  'xbox-carbon-black',
  'samsung-990-pro-4tb',
  'elgato-stream-deck-plus',
  'sony-mdr-7506',
  'koss-porta-pro',
  'blue-yeti-blackout',
  'logitech-g305',
  '8bitdo-micro-gamepad'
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

const ARTWORK_BY_ID = {};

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

// Verified real-photo & official storefront partner offers ONLY (zero cartoon SVGs)
const partnerDeals = [
  {
    id: 'gfuel-energy',
    partner: 'gfuel',
    partnerLabel: 'G FUEL',
    network: 'awin',
    featured: true,
    brand: 'G FUEL',
    title: 'G FUEL Blackout Zero-Sugar Energy Formula Tub (40 Servings)',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Zero-Sugar Gamer Fuel',
    accent: 'green',
    url: 'https://www.awin1.com/cread.php?awinmid=112292&awinaffid=3162838&ued=https%3A%2F%2Fgfuel.com%2Fproducts%2Fblackout',
    cta: 'Shop G FUEL Blackout',
    platforms: ['PS5', 'Xbox', 'PC', 'Desk Setup'],
    specs: ['Zero Sugar Formula', '40 Servings / Tub', 'Peach Kiwi Dragon Fruit'],
    shortDesc: 'Zero-sugar energy formula built for long late-night Leonida heist marathons with clean focus and zero crash.',
    whyPick: '40 full servings per tub with zero sugar and clean vitamin + focus complex.',
    compat: 'Ships across the US directly from G FUEL official storefront.',
    watchOut: 'Contains caffeine (~140mg per serving); check Hydration tubs for caffeine-free.',
    mediaType: 'photo',
    image: '/assets/partner-media/gfuel.webp',
    imageWidth: 640,
    imageHeight: 400,
    imageAlt: 'G FUEL Blackout Zero-Sugar Gaming Energy Formula Tub',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
  },
  {
    id: 'gfuel-bahama-mama',
    partner: 'gfuel',
    partnerLabel: 'G FUEL',
    network: 'awin',
    featured: true,
    brand: 'G FUEL',
    title: 'G FUEL Bahama Mama 2.0 Vice Tropical Energy Tub (40 Servings)',
    category: 'Creator & Deals',
    categoryKey: 'deals',
    badge: 'Vice City Flavor',
    accent: 'pink',
    url: 'https://www.awin1.com/cread.php?awinmid=112292&awinaffid=3162838&ued=https%3A%2F%2Fgfuel.com%2Fproducts%2Fbahama-mama-2-0',
    cta: 'Shop Bahama Mama 2.0',
    platforms: ['PS5', 'Xbox', 'PC', 'Desk Setup'],
    specs: ['Tropical Pineapple Orange', 'Zero Sugar', '40 Servings / Tub'],
    shortDesc: 'Vibrant tropical coconut-pineapple-orange energy formula that matches Vice City coastal nights with 40 zero-sugar servings.',
    whyPick: 'Fan-favorite upgraded 2.0 tropical flavor formula with smoother mixability.',
    compat: 'Ships directly from G FUEL US.',
    watchOut: 'Contains ~140mg caffeine per scoop.',
    mediaType: 'photo',
    image: '/assets/partner-media/gfuel-bahama.webp',
    imageWidth: 640,
    imageHeight: 400,
    imageAlt: 'G FUEL Bahama Mama 2.0 Tropical Energy Formula Tub',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
  },
  {
    id: 'gfuel-blackout-shaker',
    partner: 'gfuel',
    partnerLabel: 'G FUEL',
    network: 'awin',
    featured: false,
    brand: 'G FUEL',
    title: 'G FUEL Blacked Out 2.0 Gaming Shaker Cup (16 oz)',
    category: 'Gaming Setup',
    categoryKey: 'setup',
    badge: 'Collector Shaker',
    accent: 'cyan',
    url: 'https://www.awin1.com/cread.php?awinmid=112292&awinaffid=3162838&ued=https%3A%2F%2Fgfuel.com%2Fproducts%2Fblacked-out-2-0-shaker',
    cta: 'View G FUEL Shaker',
    platforms: ['Desk Setup', 'PS5', 'Xbox', 'PC'],
    specs: ['16 oz Leak-Proof Cap', 'BPA-Free Smoked Shell', 'Built-In Ice Insert'],
    shortDesc: 'Smoked dark-cyan 16 oz leak-resistant gaming shaker cup with built-in mixing insert for cold desk hydration.',
    whyPick: 'Compact single-hand lid flips cleanly between missions with zero spill risk near controllers.',
    compat: 'Hand-wash recommended to preserve logo print.',
    watchOut: '16 oz standard size (choose Tall Boy 24 oz if you mix double servings).',
    mediaType: 'photo',
    image: '/assets/partner-media/gfuel-shaker.webp',
    imageWidth: 640,
    imageHeight: 400,
    imageAlt: 'G FUEL Blacked Out 2.0 Gaming Shaker Cup',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
  },
  {
    id: 'fopo-portable-monitor',
    partner: 'fopomonitor',
    partnerLabel: 'FOPO',
    network: 'awin',
    featured: true,
    brand: 'FOPO Monitor',
    title: 'FOPO S788C / S999 Triple Portable Laptop Screen Extender',
    category: 'Gaming Setup',
    categoryKey: 'setup',
    badge: 'Map Second Screen',
    accent: 'cyan',
    url: 'https://www.awin1.com/cread.php?awinmid=42800&awinaffid=3162838&ued=https%3A%2F%2Fwww.fopomonitor.com%2Fcollections%2Fall',
    cta: 'View FOPO Displays',
    platforms: ['PC', 'PS5', 'Xbox', 'Desk Setup'],
    specs: ['USB-C / HDMI Plug & Play', '1080p IPS Portable', 'Ideal Map Second Screen'],
    shortDesc: 'Clip-on dual/triple FHD IPS displays that let you keep our Interactive Leonida Map & Safe Codes open beside your main screen.',
    whyPick: 'Turns any gaming desk or laptop into a dedicated second-screen map, safe-code, and 100% tracker station.',
    compat: 'Works with laptops via USB-C/HDMI and consoles via HDMI.',
    watchOut: 'Confirm laptop screen width and USB-C video output support before buying a clip-on extender.',
    mediaType: 'photo',
    image: '/assets/partner-media/fopo.webp',
    imageWidth: 800,
    imageHeight: 500,
    imageAlt: 'FOPO Triple Portable Screen Display Extender',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
  },
  {
    id: 'fopo-s11-dual',
    partner: 'fopomonitor',
    partnerLabel: 'FOPO',
    network: 'awin',
    featured: true,
    brand: 'FOPO Monitor',
    title: 'FOPO S11 Dual 16" Full HD Portable Second-Screen Extender',
    category: 'Gaming Setup',
    categoryKey: 'setup',
    badge: '16" 1920×1200 IPS',
    accent: 'cyan',
    url: 'https://www.awin1.com/cread.php?awinmid=42800&awinaffid=3162838&ued=https%3A%2F%2Fwww.fopomonitor.com%2Fproducts%2Ffopo-s11-dual-screen-extender',
    cta: 'Shop FOPO S11 Dual',
    platforms: ['PC', 'Desk Setup'],
    specs: ['16-Inch 16:10 IPS', 'Single-Cable USB-C', 'Rotatable Hinges'],
    shortDesc: 'Large 16-inch crisp IPS second screen tailored for dual-window heist map planning, video editing timelines, and Discord.',
    whyPick: '16:10 vertical resolution fits far more map sidebar and safe code tables without scrolling.',
    compat: 'Windows & macOS laptops with full-featured USB-C or HDMI + USB-A.',
    watchOut: 'Best suited for 13"–17" laptops or desk stand use.',
    mediaType: 'photo',
    image: '/assets/partner-media/fopo-s11.webp',
    imageWidth: 640,
    imageHeight: 400,
    imageAlt: 'FOPO S11 Dual 16-Inch Portable Screen Extender on Desk',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
  },
  {
    id: 'tessan-power-tower',
    partner: 'tessan',
    partnerLabel: 'TESSAN',
    network: 'awin',
    featured: true,
    brand: 'TESSAN',
    title: 'TESSAN Magic 65W GaN Wireless Charging & AC Desk Station',
    category: 'Charging',
    categoryKey: 'controllers',
    badge: '65W GaN Desk Hub',
    accent: 'cyan',
    url: 'https://www.awin1.com/cread.php?awinmid=122030&awinaffid=3162838&ued=https%3A%2F%2Ftessan.com%2Fproducts%2Fcharging-station-with-wireless-charger-usb-c-ports',
    cta: 'Shop TESSAN 65W Hub',
    platforms: ['PS5', 'Xbox', 'PC', 'Desk Setup'],
    specs: ['65W GaN Fast USB-C', 'AC Outlets + Qi Stand', 'Compact Matte Black'],
    shortDesc: 'Desktop AC power hub with 65W USB-C fast charging and an upright wireless pad for your companion map phone & controllers.',
    whyPick: 'Keeps your phone propped at eye level running Leonida Map while fast-charging controllers beside it.',
    compat: 'Standard US 125V AC + USB-C PD + MagSafe/Qi wireless.',
    watchOut: 'Keep high-draw PC PSU cords separate from accessory hubs.',
    mediaType: 'photo',
    image: '/assets/partner-media/tessan.webp',
    imageWidth: 800,
    imageHeight: 500,
    imageAlt: 'TESSAN 65W Black Wireless Charging & AC Surge Desk Station',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
  },
  {
    id: 'tessan-power-tower-14',
    partner: 'tessan',
    partnerLabel: 'TESSAN',
    network: 'awin',
    featured: false,
    brand: 'TESSAN',
    title: 'TESSAN 14-in-1 Surge Protector Power Tower (11 AC + 3 USB)',
    category: 'Charging',
    categoryKey: 'controllers',
    badge: '14-in-1 Surge Tower',
    accent: 'green',
    url: 'https://www.awin1.com/cread.php?awinmid=122030&awinaffid=3162838&ued=https%3A%2F%2Ftessan.com%2Fproducts%2F14-in-1-tower-power-strip-with-usb-c-fast-charging',
    cta: 'Shop Power Tower',
    platforms: ['PS5', 'Xbox', 'PC', 'Desk Setup'],
    specs: ['11 Widely Spaced AC', 'Dual USB-C + USB-A', 'Braided Flat Plug'],
    shortDesc: 'Vertical surge-protected desk tower with 4-sided spaced AC outlets and USB-C charging so PS5, TV, and docks never fight for space.',
    whyPick: 'Vertical footprint frees floor space and routes chunky console bricks cleanly away from each other.',
    compat: 'US 125V surge protection (check total combined wattage on entertainment centers).',
    watchOut: 'Vertical tower sits ~8 inches tall — place beside your TV stand or desk leg.',
    mediaType: 'photo',
    image: '/assets/partner-media/tessan-tower.webp',
    imageWidth: 640,
    imageHeight: 400,
    imageAlt: 'TESSAN 14-in-1 Black Surge Protector Power Tower',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
  },
  {
    id: 'diecast-models-wholesale',
    partner: 'diecast',
    partnerLabel: 'Diecast Models',
    network: 'awin',
    featured: true,
    brand: 'Diecast Models Wholesale',
    title: 'Collector 1:18 & 1:24 Exotic Supercar & Classic Muscle Diecasts',
    category: 'Gaming Setup',
    categoryKey: 'setup',
    badge: 'Desk Car Models',
    accent: 'pink',
    url: 'https://www.awin1.com/cread.php?awinmid=87779&awinaffid=3162838',
    cta: 'Browse Scale Cars',
    platforms: ['Desk Setup', 'PS5', 'Xbox', 'PC'],
    specs: ['1:18 & 1:24 Scale', 'Classic Muscle & Exotics', 'Opening Doors / Hoods'],
    shortDesc: 'Detailed real-world scale replicas of 80s Vice-era exotics, American muscle coupes, and lifted 4x4s to line your gaming desk.',
    whyPick: 'Standout collector desk centerpiece for GTA vehicle fans who love classic supercars and muscle builds.',
    compat: 'Physical display collectibles — ships nationwide across the US.',
    watchOut: 'Display collector models, not radio-controlled toys.',
    mediaType: 'photo',
    image: '/assets/partner-media/diecast.webp',
    imageWidth: 640,
    imageHeight: 178,
    imageAlt: 'Diecast Models Wholesale Exotic Supercars, Classic Muscle & Trucks Lineup',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
  },
  {
    id: 'yuplay-game-keys',
    partner: 'yuplay',
    partnerLabel: 'Yuplay',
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
    whyPick: 'Authorized US publisher keys with instant digital delivery and direct checkout.',
    compat: 'Digital PC keys (Steam / Rockstar Games Launcher / Epic — check DRM badge per game).',
    watchOut: 'PC digital keys only; console players should check PSN/Xbox gift cards instead.',
    mediaType: 'photo',
    image: '/assets/partner-media/yuplay.webp',
    imageWidth: 640,
    imageHeight: 336,
    imageAlt: 'Yuplay US Authorized PC Game Storefront',
    photoCredit: null,
    disclosure: 'Paid link · Official Partner'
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
    image: '/assets/partner-media/elevenlabs.webp',
    imageWidth: 640,
    imageHeight: 400,
    imageAlt: 'ElevenLabs AI Voice & Audio Studio',
    photoCredit: null,
    disclosure: 'Affiliate link · PartnerStack Verified'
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
  }
];

const allProducts = [...showcaseItems, ...partnerDeals];

const pools = {
  home: [
    'dualsense-white', 'fopo-portable-monitor', 'gfuel-energy', 'samsung-990-pro-4tb',
    'xbox-carbon-black', 'elgato-stream-deck-plus', 'sony-mdr-7506', 'tessan-power-tower',
    'diecast-models-wholesale', 'elevenlabs-voice', 'blue-yeti-blackout', 'gfuel-bahama-mama',
    'fopo-s11-dual', 'koss-porta-pro', 'yuplay-game-keys'
  ],
  'storage-settings': [
    'samsung-990-pro-4tb', 'fopo-portable-monitor', 'tessan-power-tower',
    'fopo-s11-dual', 'tessan-power-tower-14', 'dualsense-white'
  ],
  'controllers-vehicles': [
    'dualsense-white', 'xbox-carbon-black', 'diecast-models-wholesale',
    'gfuel-energy', 'tessan-power-tower', '8bitdo-micro-gamepad'
  ],
  'weapons-aim': [
    'dualsense-white', 'xbox-carbon-black', 'gfuel-energy',
    'sony-mdr-7506', 'logitech-g305', 'gfuel-bahama-mama'
  ],
  'audio-radio': [
    'sony-mdr-7506', 'koss-porta-pro', 'blue-yeti-blackout',
    'elevenlabs-voice', 'elgato-stream-deck-plus', 'gfuel-shaker'
  ],
  'heist-money': [
    'dualsense-white', 'fopo-portable-monitor', 'gfuel-energy',
    'samsung-990-pro-4tb', 'tessan-power-tower', 'yuplay-game-keys'
  ],
  'creator-stream': [
    'elgato-stream-deck-plus', 'elevenlabs-voice', 'blue-yeti-blackout',
    'fopo-s11-dual', 'cutflow-pro', '8bitdo-micro-gamepad'
  ]
};

const showcasePayload = {
  version: '2026-12-17f',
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
