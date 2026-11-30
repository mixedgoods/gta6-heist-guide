// ==========================================================================
// GTA6HEISTGUIDE.COM — MERCHANT-NEUTRAL AFFILIATE STOREFRONT
// ==========================================================================

window.GTA6_AFFILIATES = Object.freeze({
  g2a: {
    url: "https://www.g2a.com/n/reflink-4094b9aab5"
  },
  exitlag: {
    url: "https://www.exitlag.com/refer/10386953",
    label: "ExitLag Network Routing",
    cta: "Visit ExitLag"
  },
  gumroad: {
    cutflowPro: "https://apexlocallabs.gumroad.com/l/cutflow-pro",
    apexProBundle: "https://apexlocallabs.gumroad.com/l/apex-pro-bundle"
  }
});

// Central fail-closed advertiser registry. Advertisers remain disabled until
// their approval and an exact network-provided tracking URL are documented.
window.GTA6_AFFILIATE_REGISTRY = Object.freeze({
  logitech: {
    advertiserId: null,
    publisherId: null,
    network: "impact",
    displayName: "Logitech",
    applicationStatus: "application_ready",
    approvedActive: false,
    enabled: false,
    trackingUrlRequired: true,
    trackingUrlVerified: false,
    allowedHosts: [],
    verifiedTrackingUrls: [],
  },
  razer: {
    advertiserId: null,
    publisherId: null,
    network: "impact",
    displayName: "Razer",
    applicationStatus: "application_ready",
    approvedActive: false,
    enabled: false,
    trackingUrlRequired: true,
    trackingUrlVerified: false,
    allowedHosts: [],
    verifiedTrackingUrls: [],
  },
  greenmangaming: {
    advertiserId: null,
    publisherId: null,
    network: "impact",
    displayName: "Green Man Gaming",
    applicationStatus: "application_ready",
    approvedActive: false,
    enabled: false,
    trackingUrlRequired: true,
    trackingUrlVerified: false,
    allowedHosts: [],
    verifiedTrackingUrls: [],
  },
  fanatical: {
    advertiserId: null,
    publisherId: null,
    networkOptions: ["cj", "awin"],
    network: null,
    displayName: "Fanatical",
    applicationStatus: "application_ready",
    approvedActive: false,
    enabled: false,
    trackingUrlRequired: true,
    trackingUrlVerified: false,
    allowedHosts: [],
    verifiedTrackingUrls: [],
  },
  newegg: {
    advertiserId: null,
    publisherId: null,
    network: "rakuten",
    displayName: "Newegg",
    applicationStatus: "not_applied",
    approvedActive: false,
    enabled: false,
    trackingUrlRequired: true,
    trackingUrlVerified: false,
    allowedHosts: [],
    verifiedTrackingUrls: [],
  },
  gamestop: {
    advertiserId: null,
    publisherId: null,
    network: "rakuten",
    displayName: "GameStop",
    applicationStatus: "not_applied",
    approvedActive: false,
    enabled: false,
    trackingUrlRequired: true,
    trackingUrlVerified: false,
    allowedHosts: [],
    verifiedTrackingUrls: [],
  },
  wondershare: {
    advertiserId: "88453",
    publisherId: "3162838",
    network: "awin",
    displayName: "Wondershare Global Limited",
    applicationStatus: "approved_active",
    approvedActive: true,
    enabled: true,
    trackingUrlRequired: true,
    trackingUrlVerified: true,
    allowedHosts: ["www.awin1.com"],
    verifiedTrackingUrls: [
      "https://www.awin1.com/cread.php?s=4961004&v=88453&q=620815&r=3162838"
    ],
  }
});

// Launch Banner Helpers
window.getGTA6LaunchDay = function() {
  return Math.max(1, Math.floor((Date.now() - Date.parse('2026-11-19T00:00:00Z')) / 86400000) + 1);
};

window.getGTA6LaunchBannerText = function() {
  return "Story Mode: LIVE \u00b7 GTA 6 Online: No official release date announced";
};

(function(global) {
  'use strict';

  function deepFreeze(value) {
    if (!value || typeof value !== 'object') return value;
    Object.keys(value).forEach(function(key) {
      deepFreeze(value[key]);
    });
    return Object.isFrozen(value) ? value : Object.freeze(value);
  }

  var AFFILIATE_REGISTRY = deepFreeze(global.GTA6_AFFILIATE_REGISTRY || {});
  var SUPPORTED_NETWORKS = Object.freeze(['impact', 'cj', 'awin', 'rakuten']);
  global.GTA6_AFFILIATE_REGISTRY = AFFILIATE_REGISTRY;

  var aff = global.GTA6_AFFILIATES;

  // 1. MERCHANT-NEUTRAL PRODUCT CATALOG
  // Catalog entries stay hidden until a verified offer is approved and enabled.
  var CATALOG = Object.freeze({
    g2a: {
      id: 'g2a',
      enabled: true,
      featured: false,
      partner: 'g2a',
      partnerName: 'G2A.COM',
      brand: 'G2A.COM',
      category: 'Game Deals',
      badge: 'Digital Keys',
      accent: 'orange',
      title: 'G2A Verified Game Keys & Gift Cards',
      compat: 'PlayStation Network \u00b7 Xbox \u00b7 PC / Steam',
      desc: 'Compare digital PlayStation Store credit, Xbox wallet top-ups, and PC game key listings across marketplace sellers.',
      whyConsider: 'Handy for comparing regional digital gift cards in one marketplace.',
      cta: 'Browse G2A \u2192',
      url: aff.g2a.url,
      mediaType: 'brand-g2a',
      alt: 'G2A.COM Digital Marketplace',
      disclosure: 'Affiliate link \u00b7 We earn a commission on qualifying G2A purchases at no extra cost to you.'
    },
    exitlag: {
      id: 'exitlag',
      enabled: true,
      featured: false,
      partner: 'exitlag',
      partnerName: 'ExitLag',
      brand: 'ExitLag',
      category: 'Network Routing',
      badge: 'PC Routing Utility',
      accent: 'crimson',
      title: 'ExitLag Multi-Path Gaming Connection Routing',
      compat: 'Windows PC (Supported Multiplayer Titles)',
      desc: 'Connection routing utility for PC games designed to manage packet paths across supported online titles.',
      whyConsider: 'Useful for PC multiplayer players dealing with ISP jitter; not for PS5/Xbox consoles.',
      cta: 'Visit ExitLag \u2192',
      url: aff.exitlag.url,
      mediaType: 'brand-exitlag',
      alt: 'ExitLag Multi-Path Gaming Network Routing',
      disclosure: 'Referral link \u00b7 We may earn a commission on qualifying ExitLag referrals at no extra cost to you.'
    },
    cutflow: {
      id: 'cutflow',
      enabled: true,
      featured: false,
      partner: 'gumroad',
      partnerName: 'CutFlow Pro',
      brand: 'Apex Local Labs',
      category: 'Creator Utility',
      badge: 'Offline Clip Tool',
      accent: 'amber',
      title: 'CutFlow Pro Clip Workstation',
      compat: 'Windows PC (Premiere Pro \u00b7 DaVinci Resolve)',
      desc: 'Local Windows utility that trims dead air from raw gameplay VODs and exports clean NLE timelines offline.',
      whyConsider: 'Processes multi-hour gameplay recordings locally with no cloud upload queue.',
      cta: 'View CutFlow Pro \u2192',
      url: aff.gumroad.cutflowPro,
      mediaType: 'ui-cutflow',
      image: '/assets/cutflow-ui.png',
      alt: 'CutFlow Pro Desktop Auto-Silence Remover Interface',
      disclosure: 'Partner link \u00b7 Qualifying Gumroad purchases support GTA6HeistGuide.com at no extra cost to you.'
    }
  });

  function getMerchantStatus(merchantId) {
    return Object.prototype.hasOwnProperty.call(AFFILIATE_REGISTRY, merchantId)
      ? AFFILIATE_REGISTRY[merchantId]
      : null;
  }

  function hasValidIdentity(value) {
    return typeof value === 'string' && value.trim() !== '' &&
      !/TODO|PLACEHOLDER|YOUR_|EXAMPLE/i.test(value);
  }

  function hasExactVerifiedUrl(merchant, rawUrl) {
    return Array.isArray(merchant.verifiedTrackingUrls) &&
      merchant.verifiedTrackingUrls.length > 0 &&
      merchant.verifiedTrackingUrls.indexOf(rawUrl) !== -1;
  }

  function validateRegisteredNetworkUrl(merchant, rawUrl, parsed) {
    if (!SUPPORTED_NETWORKS.includes(merchant.network) ||
        !hasValidIdentity(merchant.advertiserId) ||
        !hasValidIdentity(merchant.publisherId) ||
        merchant.trackingUrlVerified !== true ||
        !Array.isArray(merchant.allowedHosts) || merchant.allowedHosts.length === 0 ||
        !hasExactVerifiedUrl(merchant, rawUrl)) {
      return false;
    }

    return merchant.allowedHosts.some(function(host) {
      return typeof host === 'string' && host.trim() !== '' &&
        parsed.hostname.toLowerCase() === host.toLowerCase();
    });
  }

  function createNetworkAdapter(network) {
    return function(merchant, rawUrl, parsed) {
      return merchant.network === network &&
        validateRegisteredNetworkUrl(merchant, rawUrl, parsed);
    };
  }

  var NETWORK_ADAPTERS = Object.freeze({
    impact: createNetworkAdapter('impact'),
    cj: createNetworkAdapter('cj'),
    awin: createNetworkAdapter('awin'),
    rakuten: createNetworkAdapter('rakuten')
  });

  function validateTrackingUrl(rawUrl, merchantId) {
    var merchant = getMerchantStatus(merchantId);
    if (!merchant || merchant.approvedActive !== true || merchant.enabled !== true ||
        merchant.applicationStatus !== 'approved_active') {
      return false;
    }
    if (typeof rawUrl !== 'string' || !rawUrl.trim() || rawUrl !== rawUrl.trim()) return false;
    if (/TODO|PLACEHOLDER|YOUR_|EXAMPLE/i.test(rawUrl)) return false;
    var parsed;
    try {
      parsed = new URL(rawUrl);
    } catch (err) {
      return false;
    }
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password ||
        parsed.port || parsed.hash) return false;
    if (merchant.trackingUrlRequired && merchant.trackingUrlVerified !== true) return false;
    var networkAdapter = NETWORK_ADAPTERS[merchant.network];
    return !!networkAdapter && networkAdapter(merchant, rawUrl, parsed);
  }

  function resolveActiveOffers(product) {
    if (!product || typeof product.id !== 'string' || CATALOG[product.id] !== product ||
        product.enabled === false) return [];
    var offers = Array.isArray(product.offers) ? product.offers : [];
    return offers.filter(function(offer) {
      if (!offer || offer.enabled !== true || offer.status !== 'approved_active' ||
          offer.trackingVerified !== true) return false;
      var merchant = getMerchantStatus(offer.merchant);
      if (!merchant || offer.network !== merchant.network ||
          merchant.approvedActive !== true || merchant.enabled !== true ||
          merchant.applicationStatus !== 'approved_active') return false;
      return validateTrackingUrl(offer.url, offer.merchant);
    });
  }

  function getRenderableProduct(candidate) {
    var product = typeof candidate === 'string'
      ? CATALOG[candidate]
      : (candidate && typeof candidate.id === 'string' && CATALOG[candidate.id] === candidate
        ? candidate : null);
    if (!product) return null;

    var activeOffers = resolveActiveOffers(product);
    if (!activeOffers.length) return null;
    var offer = activeOffers[0];
    var merchant = getMerchantStatus(offer.merchant);
    return Object.assign({}, product, {
      partner: offer.merchant,
      partnerName: merchant.displayName,
      url: offer.url,
      cta: offer.cta || product.cta
    });
  }

  // Catalog products stay unavailable until a verified, approved network offer is configured.
  Object.keys(CATALOG).forEach(function(productId) {
    var product = CATALOG[productId];
    if (product && !Array.isArray(product.offers)) product.offers = [];
  });
  deepFreeze(CATALOG);

  // 2. CONTEXTUAL PRODUCT POOLS (PHASE 33.1 — PRIORITIZES VERIFIED REAL PRODUCT PHOTOGRAPHY)
  var CONTEXT_POOLS = { 'creator': ['cutflow'] };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hashStr(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) >>> 0);
    }
    return h >>> 0;
  }

  var pageUsedIds = {};
  function resetPageRegistry() {
    pageUsedIds = {};
  }

  function detectDefaultContext() {
    var p = (global.location && global.location.pathname || '/').toLowerCase();
    if (p.indexOf('vehicle') !== -1) return 'vehicles';
    if (p.indexOf('weapon') !== -1) return 'weapons';
    if (p.indexOf('heist-command') !== -1) return 'heist-command';
    if (p.indexOf('propert') !== -1) return 'properties';
    if (p.indexOf('control') !== -1) return 'controls';
    if (p.indexOf('troubleshoot') !== -1 || p.indexOf('settings') !== -1) return 'troubleshooting';
    if (p.indexOf('mission') !== -1 || p.indexOf('heist') !== -1) return 'missions';
    if (p.indexOf('collect') !== -1) return 'collectibles';
    if (p.indexOf('radio') !== -1) return 'weapons';
    if (p.indexOf('money') !== -1) return 'money';
    return 'default';
  }

  function isBlockedPath() {
    var p = (global.location && global.location.pathname || '').toLowerCase();
    if (p.indexOf('/animals') !== -1) return true;
    if (p.indexOf('/community-discoveries/submit') !== -1) return true;
    if (p.indexOf('/cd-admin') !== -1) return true;
    if (p === '/map' || p === '/map.html' || p.indexOf('/interactive-map') !== -1 || p.indexOf('/leonida-interactive-map') !== -1) return true;
    return false;
  }

  function selectOffers(contextKey, count, slotId, options) {
    options = options || {};
    var configuredPool = CONTEXT_POOLS[contextKey] || CONTEXT_POOLS['default'];
    var poolIds = Array.isArray(contextKey)
      ? contextKey.slice()
      : (Array.isArray(configuredPool) ? configuredPool.slice() : []);

    // Deterministic order for homepage-setup and explicit product lists so flagship picks stay predictable
    var preserveOrder = options.preserveOrder || contextKey === 'homepage-setup' || Array.isArray(contextKey);
    var ordered = poolIds;
    if (!preserveOrder && poolIds.length > 1) {
      var offset = hashStr((global.location ? global.location.pathname : '/') + '|' + (slotId || contextKey)) % poolIds.length;
      ordered = poolIds.slice(offset).concat(poolIds.slice(0, offset));
    }

    var picked = [];
    for (var i = 0; i < ordered.length && picked.length < count; i++) {
      var offer = CATALOG[ordered[i]];
      if (!offer || offer.enabled === false) continue;
      if (pageUsedIds[offer.id]) continue;
      if (!resolveActiveOffers(offer).length) continue;
      picked.push(offer);
      pageUsedIds[offer.id] = true;
    }
    return picked;
  }

  function buildLinkAttrs(offer, placement, area) {
    return 'href="' + esc(offer.url) + '"' +
      ' target="_blank" rel="sponsored nofollow noopener"' +
      ' data-aff-partner="' + esc(offer.partner) + '"' +
      ' data-aff-product="' + esc(offer.id) + '"' +
      ' data-aff-category="' + esc(offer.category || '') + '"' +
      ' data-aff-placement="' + esc(placement || 'card') + '"' +
      ' data-aff-area="' + esc(area || 'cta') + '"';
  }

  function renderMediaHtml(offer, compact, eager, placement) {
    var loadAttr = eager ? 'eager' : 'lazy';
    var linkAttrs = buildLinkAttrs(offer, placement, 'image');

    if (offer.mediaType === 'brand-g2a') {
      return (
        '<a ' + linkAttrs + ' class="aff-media aff-brand-panel aff-brand-panel--g2a' + (compact ? ' is-compact' : '') + '" aria-label="Browse ' + esc(offer.title) + '">' +
          '<div class="aff-brand-wordmark-wrap">' +
            '<span class="aff-brand-mark aff-brand-mark--g2a" aria-hidden="true">G2A</span>' +
            '<span class="aff-brand-sub">DIGITAL MARKETPLACE</span>' +
          '</div>' +
          (!compact ? '<div class="aff-brand-chips"><span>PSN</span><span>XBOX</span><span>PC KEYS</span></div>' : '') +
        '</a>'
      );
    }
    if (offer.mediaType === 'brand-exitlag') {
      return (
        '<a ' + linkAttrs + ' class="aff-media aff-brand-panel aff-brand-panel--exitlag' + (compact ? ' is-compact' : '') + '" aria-label="Visit ' + esc(offer.title) + '">' +
          '<div class="aff-brand-wordmark-wrap">' +
            '<span class="aff-brand-mark aff-brand-mark--exitlag" aria-hidden="true">EXITLAG</span>' +
            '<span class="aff-brand-sub">MULTI-PATH ROUTING</span>' +
          '</div>' +
          (!compact ? '<div class="aff-brand-chips"><span>PC ROUTING</span><span>OPTIMIZER</span></div>' : '') +
        '</a>'
      );
    }
    if (offer.mediaType === 'ui-cutflow' && offer.image) {
      return (
        '<a ' + linkAttrs + ' class="aff-media aff-media--ui' + (compact ? ' is-compact' : '') + '" aria-label="View ' + esc(offer.title) + '">' +
          '<img src="' + esc(offer.image) + '" alt="' + esc(offer.alt) + '" loading="' + loadAttr + '" decoding="async" width="400" height="300">' +
          '<span class="aff-media-brand-pill aff-media-brand-pill--cutflow">CutFlow Pro</span>' +
        '</a>'
      );
    }
    if (offer.mediaType === 'awin-creative' && offer.image) {
      return (
        '<a ' + linkAttrs + ' class="aff-media aff-media--awin' + (compact ? ' is-compact' : '') + '" aria-label="View ' + esc(offer.title) + ' from ' + esc(offer.partnerName || offer.partner) + '">' +
          '<img src="' + esc(offer.image) + '" alt="' + esc(offer.alt || offer.title) + '" loading="' + loadAttr + '" decoding="async" width="300" height="250">' +
        '</a>'
      );
    }

    // Studio-stage product showcase (supports both authorized 'photo' and clearly-badged 'illustration')
    if (offer.image) {
      var isPhoto = offer.mediaType === 'photo';
      var decodeAttr = eager ? 'sync' : 'async';
      var stageLabel = isPhoto
        ? ''
        : '<span class="aff-stage-badge aff-stage-badge--illus">' + esc(offer.imageLabel || 'Category Illustration') + '</span>';

      var photoCreditHtml = '';
      if (isPhoto && offer.imageCreator && offer.imageSource && offer.imageLicense && offer.imageLicenseUrl) {
        photoCreditHtml =
          '<div class="aff-photo-credit">' +
            'Photo: <a href="' + esc(offer.imageSource) + '" target="_blank" rel="noopener noreferrer">' + esc(offer.imageCreator) + '</a>' +
            ' &middot; <a href="' + esc(offer.imageLicenseUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(offer.imageLicense) + '</a>' +
          '</div>';
      } else if (isPhoto && offer.imageCredit && offer.imageSource) {
        photoCreditHtml =
          '<div class="aff-photo-credit">' +
            '<a href="' + esc(offer.imageSource) + '" target="_blank" rel="noopener noreferrer">' + esc(offer.imageCredit) + '</a>' +
          '</div>';
      }

      return (
        '<div class="aff-stage-wrap' + (compact ? ' aff-stage-wrap--compact' : '') + '">' +
          '<a ' + linkAttrs + ' class="aff-stage' + (compact ? ' aff-stage--compact' : '') + (isPhoto ? ' aff-stage--photo' : ' aff-stage--illus') + '" aria-label="View ' + esc(offer.title) + ' from ' + esc(offer.partnerName || offer.partner) + '">' +
            '<img class="aff-stage-img" src="' + esc(offer.image) + '" alt="' + esc(offer.alt || offer.title) + '" width="400" height="300" loading="' + loadAttr + '" decoding="' + decodeAttr + '">' +
            stageLabel +
          '</a>' +
          photoCreditHtml +
        '</div>'
      );
    }

    return '';
  }

  // 3. VISUAL SHOPPING CARD RENDERER
  function renderCardHtml(offer, variant, placement) {
    offer = getRenderableProduct(offer);
    if (!offer) return '';

    var ctaClass = 'aff-cta aff-cta--' + esc(offer.accent || 'cyan');
    var ctaText = esc(offer.cta || 'View offer');
    var ctaAttrs = buildLinkAttrs(offer, placement || variant, 'cta');
    var disclosureTag = '<span class="aff-disclosure-tag">Affiliate link</span>';
    var brandRow = offer.brand
      ? '<span class="aff-brand-eyebrow">' + esc(offer.brand) + '</span>'
      : '';
    var compatHtml = offer.compat
      ? '<div class="aff-card-compat"><span class="aff-compat-label">Fits:</span> <span class="aff-compat-val">' + esc(offer.compat) + '</span></div>'
      : '';
    var whyHtml = offer.whyConsider
      ? '<div class="aff-card-why"><span class="aff-why-dot" aria-hidden="true">\u2713</span> ' + esc(offer.whyConsider) + '</div>'
      : '';
    var priceNoteHtml = '';

    // Variant A: Compact Inline
    if (variant === 'compact-inline') {
      return (
        '<aside class="aff-card aff-card--compact aff-card--visual aff-accent-' + esc(offer.accent) + '" aria-label="' + esc(offer.title) + ' (affiliate recommendation)">' +
          renderMediaHtml(offer, true, false, placement || variant) +
          '<div class="aff-compact-body">' +
            '<div class="aff-meta-row">' +
              brandRow +
              '<span class="aff-badge-pill">' + esc(offer.badge) + '</span>' +
              disclosureTag +
            '</div>' +
            '<div class="aff-compact-title">' + esc(offer.title) + '</div>' +
            compatHtml +
            whyHtml +
            priceNoteHtml +
          '</div>' +
          '<div class="aff-compact-action">' +
            '<a ' + ctaAttrs + ' class="' + ctaClass + ' aff-cta--sm">' + ctaText + '</a>' +
          '</div>' +
        '</aside>'
      );
    }

    // Variant B: Horizontal Featured
    if (variant === 'horizontal-featured') {
      return (
        '<aside class="aff-card aff-card--horizontal aff-card--visual aff-accent-' + esc(offer.accent) + '" aria-label="' + esc(offer.title) + ' (featured gear recommendation)">' +
          renderMediaHtml(offer, false, false, placement || variant) +
          '<div class="aff-card-body">' +
            '<div class="aff-meta-row">' +
              brandRow +
              '<span class="aff-badge-pill">' + esc(offer.badge) + '</span>' +
              disclosureTag +
            '</div>' +
            '<h3 class="aff-card-title">' + esc(offer.title) + '</h3>' +
            '<p class="aff-card-desc">' + esc(offer.desc) + '</p>' +
            compatHtml +
            whyHtml +
            priceNoteHtml +
          '</div>' +
          '<div class="aff-horizontal-cta">' +
            '<a ' + ctaAttrs + ' class="' + ctaClass + '">' + ctaText + '</a>' +
          '</div>' +
        '</aside>'
      );
    }

    // Standard Visual Shopping Card (Homepage 4-card grid, /gaming-gear/ hub, 2/3-card contextual grids)
    var isEager = !!(offer.featured || (placement && placement.indexOf('home-setup-picks') === 0));
    return (
      '<article class="aff-card aff-card--standard aff-card--visual aff-accent-' + esc(offer.accent) + '" aria-label="' + esc(offer.title) + '">' +
        renderMediaHtml(offer, false, isEager, placement || variant) +
        '<div class="aff-card-body">' +
          '<div class="aff-meta-row">' +
            brandRow +
            '<span class="aff-badge-pill">' + esc(offer.badge) + '</span>' +
            disclosureTag +
          '</div>' +
          '<h3 class="aff-card-title">' + esc(offer.title) + '</h3>' +
          '<p class="aff-card-desc">' + esc(offer.desc) + '</p>' +
          compatHtml +
          whyHtml +
        '</div>' +
        '<div class="aff-card-foot">' +
          priceNoteHtml +
          '<a ' + ctaAttrs + ' class="' + ctaClass + '">' + ctaText + '</a>' +
        '</div>' +
      '</article>'
    );
  }

  // 4. SLOT HTML BUILDER
  function renderSlotHtml(config) {
    var context = config.context || detectDefaultContext();
    var variant = config.variant || 'horizontal-featured';
    var explicitIds = config.products
      ? String(config.products).split(',').map(function(s) { return s.trim(); }).filter(Boolean)
      : null;
    var defaultCount = (variant === 'setup-picks-4' || variant === 'card-grid-4') ? 4
      : (variant === 'setup-picks-3' || variant === 'card-grid-3') ? 3
      : (variant === 'card-grid-2') ? 2 : 1;
    var count = parseInt(config.count, 10) || defaultCount;
    var slotId = config.slotId || (context + '-' + variant);
    var heading = config.heading || '';
    var subheading = config.subheading || '';
    var eyebrow = config.eyebrow || '';
    var gearHubLink = config.hubLink !== '0';

    var gridClass = '';
    if (variant === 'setup-picks-4' || variant === 'card-grid-4') gridClass = 'aff-grid-4';
    else if (variant === 'setup-picks-3' || variant === 'card-grid-3') gridClass = 'aff-grid-3';
    else if (variant === 'card-grid-2') gridClass = 'aff-grid-2';

    if (gridClass) {
      var picks = selectOffers(explicitIds || context, count, slotId, config);
      if (!picks.length) return '';
      var cardsHtml = picks.map(function(o, idx) {
        return renderCardHtml(o, 'standard', slotId + '-' + (idx + 1));
      }).join('');
      if (!heading && !eyebrow) {
        return '<div class="' + gridClass + '">' + cardsHtml + '</div>';
      }
      var headHtml = '<div class="aff-module-head">' +
          '<div>' +
            (eyebrow ? '<span class="aff-module-eyebrow">' + esc(eyebrow) + '</span>' : '') +
            '<h2 class="aff-module-title">' + esc(heading) + '</h2>' +
            (subheading ? '<p class="aff-module-sub">' + esc(subheading) + (gearHubLink ? ' <a href="/gaming-gear/" class="aff-hub-inline-link">Browse Full Gaming Gear Hub \u2192</a>' : '') + '</p>' : '') +
          '</div>' +
          '<span class="aff-disclosure-tag">Affiliate recommendations</span>' +
        '</div>';
      return (
        '<section class="aff-card-module aff-visual-shop" aria-label="' + esc(heading || 'Gaming Gear Recommendations') + '">' +
          headHtml +
          '<div class="' + gridClass + '">' + cardsHtml + '</div>' +
          '<p class="aff-disclosure-note aff-module-disclosure">' +
            '<strong>Affiliate Disclosure:</strong> We may earn a commission from qualifying purchases through these links.' +
          '</p>' +
        '</section>'
      );
    }

    var singleOffer = selectOffers(explicitIds || context, 1, slotId, config);
    if (!singleOffer.length) return '';
    return renderCardHtml(singleOffer[0], variant, slotId);
  }

  // 5. DOM MOUNTING
  function mountAllSlots() {
    resetPageRegistry();
    if (isBlockedPath()) return;

    document.querySelectorAll('[data-aff-slot]').forEach(function(el) {
      if (el.getAttribute('data-aff-mounted') === '1') return;
      el.setAttribute('data-aff-mounted', '1');
      var cfg = {
        slotId: el.getAttribute('data-aff-slot') || 'slot',
        context: el.getAttribute('data-aff-context') || detectDefaultContext(),
        variant: el.getAttribute('data-aff-variant') || 'horizontal-featured',
        count: el.getAttribute('data-aff-count') || '',
        products: el.getAttribute('data-aff-products') || '',
        eyebrow: el.getAttribute('data-aff-eyebrow') || '',
        heading: el.getAttribute('data-aff-heading') || '',
        subheading: el.getAttribute('data-aff-subheading') || '',
        hubLink: el.getAttribute('data-aff-hub-link') || '1'
      };
      var html = renderSlotHtml(cfg);
      if (html) {
        el.innerHTML = html;
        el.hidden = false;
        el.removeAttribute('aria-hidden');
      } else {
        el.innerHTML = '';
        el.hidden = true;
        el.setAttribute('aria-hidden', 'true');
      }
    });

    // Upgrade any legacy syndicate affiliate bars cleanly
    var legacyBars = document.querySelectorAll('.syndicate-aff-bar');
    legacyBars.forEach(function(bar, idx) {
      if (bar.getAttribute('data-aff-upgraded') === '1') return;
      bar.setAttribute('data-aff-upgraded', '1');
      if (idx > 0) {
        bar.style.display = 'none';
        return;
      }
      var html = renderSlotHtml({
        slotId: 'legacy-bar-' + idx,
        context: detectDefaultContext(),
        variant: 'compact-inline',
        count: 1
      });
      if (html) {
        var wrapper = document.createElement('div');
        wrapper.className = 'aff-legacy-upgrade';
        wrapper.innerHTML = html;
        bar.parentNode.replaceChild(wrapper, bar);
      } else bar.remove();
    });
  }

  // Expose API
  global.GTA6AffiliateCards = {
    version: '8.1-phase33.1',
    catalog: CATALOG,
    contexts: CONTEXT_POOLS,
    registry: AFFILIATE_REGISTRY,
    supportedNetworks: SUPPORTED_NETWORKS,
    validateTrackingUrl: validateTrackingUrl,
    resolveActiveOffers: resolveActiveOffers,
    resetPageRegistry: resetPageRegistry,
    selectOffers: selectOffers,
    renderCardHtml: renderCardHtml,
    renderSlotHtml: renderSlotHtml,
    mountAll: mountAllSlots,
    getDatabaseHardwareCardHtml: function(slotId, contextOverride) {
      if (isBlockedPath()) return '';
      return renderSlotHtml({
        slotId: slotId || 'db-hardware-card',
        context: contextOverride || detectDefaultContext(),
        variant: 'compact-inline',
        count: 1
      });
    }
  };

  global.getSyndicateAffBarHtml = function() {
    if (isBlockedPath()) return '';
    return global.GTA6AffiliateCards.renderSlotHtml({
      slotId: 'inline-helper-card',
      context: detectDefaultContext(),
      variant: 'compact-inline',
      count: 1
    });
  };

  function hydrateAffiliatesAndBanner() {
    var launchDay = global.getGTA6LaunchDay();
    var bannerText = global.getGTA6LaunchBannerText();

    document.querySelectorAll('[data-launch-banner], #launchDayBanner').forEach(function(el) {
      el.textContent = bannerText;
    });
    document.querySelectorAll('[data-launch-day-num]').forEach(function(el) {
      el.textContent = "DAY-" + launchDay;
    });

    mountAllSlots();

    document.querySelectorAll('[data-aff-link]').forEach(function(a) {
      var key = a.getAttribute('data-aff-link');
      if (key === 'exitlag') a.href = aff.exitlag.url;
      else if (key === 'cutflow') a.href = aff.gumroad.cutflowPro;
      else if (key === 'apex-bundle') a.href = aff.gumroad.apexProBundle;
      else if (key === 'g2a') a.href = aff.g2a.url;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hydrateAffiliatesAndBanner);
  } else {
    hydrateAffiliatesAndBanner();
  }
})(window);
