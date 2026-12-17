/* ==========================================================================
   GTA6HEISTGUIDE — LEONIDA GEAR & DEALS SHOWCASE ENGINE (v2.0)
   Integrates:
     - Splide.js (MIT) touch-swipe responsive carousels
     - Vanilla-Tilt.js (MIT) 3D glare sheen on desktop hover
     - Fuse.js (Apache-2.0) instant showroom fuzzy filtering
     - russellsteadman/affiliate (MIT) pattern auto-tagging + rel="sponsored"
   100% FTC 16 CFR 255 & Amazon Associates compliant.
   ========================================================================== */
(function (global) {
  'use strict';

  var VER = '20261217e';
  var AMAZON_TAG = (global.SITE_CONFIG && global.SITE_CONFIG.amazonTag) || 'gta6heistguid-20';
  var DATA_URL = '/data/gear-showcase.json?v=' + VER;
  var loadedAssets = {};
  var cachedCatalogPromise = null;
  var activeCatalog = null;

  function loadCss(href) {
    if (loadedAssets[href]) return;
    loadedAssets[href] = true;
    if (document.querySelector('link[href^="' + href.split('?')[0] + '"]')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  function loadScript(src) {
    if (loadedAssets[src]) return loadedAssets[src];
    loadedAssets[src] = new Promise(function (resolve) {
      var existing = document.querySelector('script[src^="' + src.split('?')[0] + '"]');
      if (existing) {
        if (existing.dataset.loaded === '1') return resolve(true);
        existing.addEventListener('load', function () { resolve(true); }, { once: true });
        existing.addEventListener('error', function () { resolve(false); }, { once: true });
        return;
      }
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { s.dataset.loaded = '1'; resolve(true); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
    return loadedAssets[src];
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fetchCatalog() {
    if (cachedCatalogPromise) return cachedCatalogPromise;
    cachedCatalogPromise = fetch(DATA_URL)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        activeCatalog = data;
        return data;
      })
      .catch(function () { return null; });
    return cachedCatalogPromise;
  }

  // russellsteadman/affiliate-inspired auto-tagging & compliance guard
  function enforceAffiliateTagging(root) {
    var scope = root || document;
    var tag = (global.SITE_CONFIG && global.SITE_CONFIG.amazonTag) || AMAZON_TAG;
    scope.querySelectorAll('a[href]').forEach(function (a) {
      var raw = a.getAttribute('href') || '';
      if (!/^https?:\/\//i.test(raw)) return;
      try {
        var u = new URL(raw);
        var host = u.hostname.toLowerCase();
        var isAmazon = host === 'amazon.com' || host.endsWith('.amazon.com') || host === 'amzn.to' || host === 'primevideo.com' || host.endsWith('.primevideo.com');
        var isAwin = host === 'www.awin1.com' || host === 'awin1.com';
        var isElevenLabs = host.endsWith('elevenlabs.io');
        var isG2A = host.endsWith('g2a.com');
        var isExitLag = host.endsWith('exitlag.com');
        var isGumroad = host.endsWith('gumroad.com');
        if (isAmazon && tag && !host.includes('amzn.to')) {
          if (u.searchParams.get('tag') !== tag) {
            u.searchParams.set('tag', tag);
            a.href = u.toString();
          }
          if (!a.getAttribute('data-aff-partner')) a.setAttribute('data-aff-partner', 'amazon');
        } else if (isAwin && !a.getAttribute('data-aff-partner')) {
          a.setAttribute('data-aff-partner', 'awin');
        } else if (isElevenLabs && !a.getAttribute('data-aff-partner')) {
          a.setAttribute('data-aff-partner', 'elevenlabs');
        } else if (isG2A && !a.getAttribute('data-aff-partner')) {
          a.setAttribute('data-aff-partner', 'g2a');
        } else if (isExitLag && !a.getAttribute('data-aff-partner')) {
          a.setAttribute('data-aff-partner', 'exitlag');
        } else if (isGumroad && !a.getAttribute('data-aff-partner')) {
          a.setAttribute('data-aff-partner', 'gumroad');
        }
        if (isAmazon || isAwin || isElevenLabs || isG2A || isExitLag || isGumroad) {
          var rel = String(a.getAttribute('rel') || '').toLowerCase().split(/\s+/).filter(Boolean);
          ['sponsored', 'nofollow', 'noopener'].forEach(function (t) {
            if (rel.indexOf(t) === -1) rel.push(t);
          });
          a.setAttribute('rel', rel.join(' '));
          a.setAttribute('target', '_blank');
        }
      } catch (e) {}
    });
  }

  function partnerBadgeClass(partner) {
    if (partner === 'wondershare' || partner === 'diecast' || partner === 'postermaster') return ' lg-partner-chip--awin';
    if (partner === 'gfuel' || partner === 'gumroad') return ' lg-partner-chip--gumroad';
    if (partner === 'fopomonitor' || partner === 'tessan' || partner === 'elevenlabs') return ' lg-partner-chip--cyan';
    if (partner === 'g2a' || partner === 'yuplay') return ' lg-partner-chip--g2a';
    if (partner === 'exitlag') return ' lg-partner-chip--exitlag';
    return '';
  }

  function ctaModifierClass(partner) {
    if (partner === 'wondershare' || partner === 'diecast' || partner === 'postermaster') return ' lg-cta--awin';
    if (partner === 'gfuel' || partner === 'gumroad') return ' lg-cta--gumroad';
    if (partner === 'fopomonitor' || partner === 'tessan' || partner === 'elevenlabs') return ' lg-cta--cyan';
    if (partner === 'g2a' || partner === 'yuplay') return ' lg-cta--g2a';
    if (partner === 'exitlag') return ' lg-cta--exitlag';
    return '';
  }

  function linkAttrs(item, placement, area) {
    return 'href="' + esc(item.url) + '"' +
      ' target="_blank" rel="sponsored nofollow noopener"' +
      ' data-aff-partner="' + esc(item.partner) + '"' +
      ' data-aff-product="' + esc(item.id) + '"' +
      ' data-aff-category="' + esc(item.category || '') + '"' +
      ' data-aff-placement="' + esc(placement || 'showcase') + '"' +
      ' data-aff-area="' + esc(area || 'cta') + '"';
  }

  function renderStage(item, placement) {
    var attrs = linkAttrs(item, placement, 'stage');
    var ribbon = '<span class="lg-ribbon">' + esc(item.badge) + '</span>';
    var pChip = '<span class="lg-partner-chip' + partnerBadgeClass(item.partner) + '">' + esc(item.partnerLabel) + '</span>';

    if ((item.mediaType === 'photo' || item.mediaType === 'artwork') && item.image) {
      var cls = item.mediaType === 'artwork' ? 'lg-stage lg-stage--photo lg-stage--artwork' : 'lg-stage lg-stage--photo';
      return (
        '<a ' + attrs + ' class="' + cls + '" aria-label="' + esc(item.cta + ' — ' + item.title) + '">' +
          '<img src="' + esc(item.image) + '" alt="' + esc(item.imageAlt || item.title) + '"' +
            ' width="' + esc(item.imageWidth || 800) + '" height="' + esc(item.imageHeight || 500) + '"' +
            ' loading="lazy" decoding="async">' +
          ribbon + pChip +
        '</a>'
      );
    }
    if (item.mediaType === 'brand-card') {
      return (
        '<a ' + attrs + ' class="lg-stage lg-stage--brand" aria-label="' + esc(item.cta + ' — ' + item.title) + '">' +
          ribbon + pChip +
          '<span class="lg-brand-code">' + esc(item.brandCode || item.brand) + '</span>' +
          '<span class="lg-brand-sub">' + esc(item.brandSub || item.category) + '</span>' +
        '</a>'
      );
    }
    return (
      '<a ' + attrs + ' class="lg-stage lg-stage--spec" aria-label="' + esc(item.cta + ' — ' + item.title) + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:0.4rem;">' +
          '<span class="lg-spec-brand">' + esc(item.brand) + '</span>' +
          '<span class="lg-partner-chip' + partnerBadgeClass(item.partner) + '" style="position:static;">' + esc(item.partnerLabel) + '</span>' +
        '</div>' +
        '<div class="lg-spec-headline">' + esc(item.badge) + '</div>' +
        '<div class="lg-spec-asin">' + esc((item.platforms || []).join(' · ')) + (item.asin ? ' · Verified ASIN ' + esc(item.asin) : '') + '</div>' +
      '</a>'
    );
  }

  function renderCard(item, placement) {
    var accent = esc(item.accent || 'cyan');
    var specsHtml = (item.specs || []).slice(0, 3).map(function (s) {
      return '<span class="lg-spec-pill">' + esc(s) + '</span>';
    }).join('');
    var creditHtml = '';
    if (item.photoCredit && item.photoCredit.source) {
      creditHtml =
        '<div class="lg-photo-credit">Photo: ' +
          '<a href="' + esc(item.photoCredit.source) + '" target="_blank" rel="noopener noreferrer">' + esc(item.photoCredit.creator) + '</a> · ' +
          '<a href="' + esc(item.photoCredit.licenseUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(item.photoCredit.license) + '</a>' +
        '</div>';
    } else if (item.mediaType === 'artwork') {
      creditHtml = '<div class="lg-photo-credit">Category Artwork · Click card to view live product photos</div>';
    } else if (item.mediaType === 'photo') {
      creditHtml = '<div class="lg-photo-credit">Official Partner Preview · ' + esc(item.partnerLabel) + '</div>';
    }
    return (
      '<article class="lg-card lg-card--' + accent + '" id="item-' + esc(item.id) + '" data-lg-tilt="1" data-lg-cat="' + esc(item.categoryKey) + '">' +
        renderStage(item, placement) +
        creditHtml +
        '<div class="lg-body">' +
          '<div class="lg-meta">' +
            '<span class="lg-meta-brand">' + esc(item.brand) + '</span>' +
            '<span class="lg-meta-paid">' + esc(item.disclosure || 'Paid link') + '</span>' +
          '</div>' +
          '<h3 class="lg-card-title">' + esc(item.title) + '</h3>' +
          '<div class="lg-specs">' + specsHtml + '</div>' +
          '<p class="lg-desc">' + esc(item.shortDesc) + '</p>' +
          '<div class="lg-foot">' +
            '<a ' + linkAttrs(item, placement, 'cta') + ' class="lg-cta' + ctaModifierClass(item.partner) + '">' + esc(item.cta) + ' &rarr;</a>' +
            '<button type="button" class="lg-spec-btn" data-lg-inspect="' + esc(item.id) + '">Specs</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function ensureModal() {
    var backdrop = document.getElementById('lgSpecModal');
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'lgSpecModal';
    backdrop.className = 'lg-modal-backdrop';
    backdrop.hidden = true;
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.innerHTML =
      '<div class="lg-modal-panel">' +
        '<div class="lg-modal-top">' +
          '<div>' +
            '<div id="lgModalBrand" class="lg-eyebrow"></div>' +
            '<h2 id="lgModalTitle" style="margin:0;font-size:1.2rem;color:#fff;line-height:1.25;"></h2>' +
          '</div>' +
          '<button type="button" class="lg-modal-close" id="lgModalClose" aria-label="Close specs">&times;</button>' +
        '</div>' +
        '<div id="lgModalSpecs" class="lg-specs" style="margin-bottom:0.85rem;"></div>' +
        '<div class="lg-modal-box"><strong>Why GTA 6 Players Pick It</strong><span id="lgModalWhy"></span></div>' +
        '<div class="lg-modal-box"><strong>Console &amp; Platform Compatibility</strong><span id="lgModalCompat"></span></div>' +
        '<div class="lg-modal-box"><strong>Honest Trade-Off to Know</strong><span id="lgModalWatch"></span></div>' +
        '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.9rem;">' +
          '<a id="lgModalCta" class="lg-cta" target="_blank" rel="sponsored nofollow noopener" style="flex:1 1 200px;"></a>' +
          '<button type="button" class="lg-spec-btn" id="lgModalDone">Close</button>' +
        '</div>' +
        '<p class="lg-disclosure" style="margin-top:0.85rem;"><strong>Disclosure:</strong> As an Amazon Associate I earn from qualifying purchases. Partner links carry zero extra cost to you.</p>' +
      '</div>';
    document.body.appendChild(backdrop);

    function close() { backdrop.hidden = true; }
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) close(); });
    backdrop.querySelector('#lgModalClose').addEventListener('click', close);
    backdrop.querySelector('#lgModalDone').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !backdrop.hidden) close();
    });
    return backdrop;
  }

  function openSpecModal(itemId) {
    if (!activeCatalog) return;
    var item = activeCatalog.items.find(function (x) { return x.id === itemId; });
    if (!item) return;
    var backdrop = ensureModal();
    backdrop.querySelector('#lgModalBrand').textContent = item.brand + ' · ' + item.partnerLabel;
    backdrop.querySelector('#lgModalTitle').textContent = item.title;
    backdrop.querySelector('#lgModalSpecs').innerHTML = (item.specs || []).map(function (s) {
      return '<span class="lg-spec-pill">' + esc(s) + '</span>';
    }).join('');
    backdrop.querySelector('#lgModalWhy').textContent = item.whyPick || item.shortDesc;
    backdrop.querySelector('#lgModalCompat').textContent = item.compat || (item.platforms || []).join(', ');
    backdrop.querySelector('#lgModalWatch').textContent = item.watchOut || 'Check live availability and regional compatibility on the retailer page.';
    var cta = backdrop.querySelector('#lgModalCta');
    cta.className = 'lg-cta' + ctaModifierClass(item.partner);
    cta.href = item.url;
    cta.textContent = item.cta + ' \u2192';
    cta.setAttribute('data-aff-partner', item.partner);
    cta.setAttribute('data-aff-product', item.id);
    cta.setAttribute('data-aff-placement', 'spec-modal');
    backdrop.hidden = false;
  }

  function applyDesktopTilt(container) {
    var fineHover = global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fineHover || reduced) return;
    loadScript('/assets/vendor/vanilla-tilt.min.js?v=' + VER).then(function () {
      if (!global.VanillaTilt) return;
      var nodes = container.querySelectorAll('[data-lg-tilt="1"]:not([data-lg-tilted="1"])');
      if (!nodes.length) return;
      nodes.forEach(function (n) { n.setAttribute('data-lg-tilted', '1'); });
      global.VanillaTilt.init(Array.from(nodes), {
        max: 5,
        speed: 450,
        glare: true,
        'max-glare': 0.14,
        scale: 1.01
      });
    });
  }

  function resolvePool(catalog, poolKey) {
    var byId = {};
    catalog.items.forEach(function (i) { byId[i.id] = i; });
    if (poolKey === 'all') return catalog.items.slice();
    var ids = (catalog.pools && catalog.pools[poolKey]) || (catalog.pools && catalog.pools.home) || [];
    var out = ids.map(function (id) { return byId[id]; }).filter(Boolean);
    return out.length ? out : catalog.items.slice(0, 6);
  }

  function mountCarousel(el, catalog) {
    var poolKey = el.getAttribute('data-lg-showcase') || 'home';
    var title = el.getAttribute('data-lg-title') || 'Leonida Console Setup & Gear Picks';
    var sub = el.getAttribute('data-lg-sub') || 'Verified PS5 SSDs, controllers, studio audio, and creator deals picked for long GTA 6 sessions.';
    var eyebrow = el.getAttribute('data-lg-eyebrow') || 'CURATED HARDWARE & DEALS';
    var placement = el.getAttribute('data-lg-placement') || ('carousel-' + poolKey);
    var items = resolvePool(catalog, poolKey);
    var showFilters = el.getAttribute('data-lg-filters') === '1';

    loadCss('/assets/vendor/splide.min.css?v=' + VER);

    var filterHtml = '';
    if (showFilters) {
      filterHtml =
        '<div class="lg-controls">' +
          '<div class="lg-filter-pills" role="tablist" aria-label="Filter gear picks">' +
            '<button type="button" class="lg-pill is-active" data-lg-filter="all">All Top Picks (' + items.length + ')</button>' +
            '<button type="button" class="lg-pill" data-lg-filter="storage">PS5 Storage</button>' +
            '<button type="button" class="lg-pill" data-lg-filter="controllers">Controllers</button>' +
            '<button type="button" class="lg-pill" data-lg-filter="audio">Headsets &amp; Audio</button>' +
            '<button type="button" class="lg-pill" data-lg-filter="deals">Deals &amp; Creator Tools</button>' +
          '</div>' +
        '</div>';
    }

    el.className = 'lg-showcase';
    el.innerHTML =
      '<div class="lg-head">' +
        '<div class="lg-head-copy">' +
          '<div class="lg-eyebrow"><span class="lg-eyebrow-dot" aria-hidden="true"></span>' + esc(eyebrow) + '</div>' +
          '<h2 class="lg-title">' + esc(title) + '</h2>' +
          '<p class="lg-sub">' + esc(sub) + '</p>' +
        '</div>' +
        '<div class="lg-head-actions">' +
          '<a href="/gaming-gear/" class="lg-hub-btn">Browse All ' + catalog.items.length + ' Gear Picks &rarr;</a>' +
        '</div>' +
      '</div>' +
      filterHtml +
      '<div class="splide" aria-label="' + esc(title) + '">' +
        '<div class="splide__track">' +
          '<ul class="splide__list">' +
            items.map(function (it) {
              return '<li class="splide__slide">' + renderCard(it, placement) + '</li>';
            }).join('') +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<p class="lg-disclosure"><strong>Affiliate Disclosure:</strong> ' + esc(catalog.disclosureStatement) + '</p>';

    var splideInstance = null;
    function initSplide(filteredItems) {
      var listEl = el.querySelector('.splide__list');
      if (splideInstance) {
        try { splideInstance.destroy(true); } catch (e) {}
        splideInstance = null;
      }
      if (filteredItems) {
        listEl.innerHTML = filteredItems.map(function (it) {
          return '<li class="splide__slide">' + renderCard(it, placement) + '</li>';
        }).join('');
      }
      loadScript('/assets/vendor/splide.min.js?v=' + VER).then(function () {
        if (!global.Splide) return;
        splideInstance = new global.Splide(el.querySelector('.splide'), {
          type: 'slide',
          perPage: 3,
          perMove: 1,
          gap: '1rem',
          pagination: true,
          arrows: true,
          drag: 'free',
          snap: true,
          breakpoints: {
            980: { perPage: 2 },
            600: { perPage: 1, padding: { right: '14%' } }
          }
        });
        splideInstance.mount();
        applyDesktopTilt(el);
        enforceAffiliateTagging(el);
      });
    }

    initSplide(null);

    if (showFilters) {
      el.querySelectorAll('[data-lg-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          el.querySelectorAll('[data-lg-filter]').forEach(function (b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          var cat = btn.getAttribute('data-lg-filter');
          var subset = cat === 'all'
            ? items
            : catalog.items.filter(function (i) { return i.categoryKey === cat; }).slice(0, 12);
          initSplide(subset.length ? subset : items);
        });
      });
    }
  }

  function mountShowroom(el, catalog) {
    var placement = 'gaming-gear-showroom';
    var activeCat = 'all';
    var activePlatform = 'all';
    var queryText = '';
    var fuse = null;

    var featuredPhotos = catalog.items.filter(function (i) { return i.mediaType === 'photo'; });
    loadCss('/assets/vendor/splide.min.css?v=' + VER);

    el.className = 'lg-showcase';
    el.innerHTML =
      '<div class="lg-head">' +
        '<div class="lg-head-copy">' +
          '<div class="lg-eyebrow"><span class="lg-eyebrow-dot" aria-hidden="true"></span>INTERACTIVE SHOWROOM &middot; ' + catalog.items.length + ' VERIFIED PICKS</div>' +
          '<h2 class="lg-title">Featured Real-Photo Hardware Spotlight &amp; Full Catalog</h2>' +
          '<p class="lg-sub">Filter by console or category, compare specs before buying, or jump straight to live pricing on Amazon, G FUEL, FOPO, Yuplay, TESSAN, ElevenLabs, Wondershare, G2A, and ExitLag.</p>' +
        '</div>' +
      '</div>' +
      '<div class="splide" id="lgShowroomHeroSplide" aria-label="Featured verified hardware photos" style="margin-bottom:1.5rem;">' +
        '<div class="splide__track">' +
          '<ul class="splide__list">' +
            featuredPhotos.map(function (it) {
              return '<li class="splide__slide">' + renderCard(it, 'showroom-spotlight') + '</li>';
            }).join('') +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="lg-controls">' +
        '<input type="search" id="lgShowroomSearch" class="lg-search-input" placeholder="Search SSDs, DualSense, headsets, capture cards..." aria-label="Search gaming gear">' +
        '<div class="lg-filter-pills" id="lgCatPills">' +
          '<button type="button" class="lg-pill is-active" data-cat="all">All (' + catalog.items.length + ')</button>' +
          '<button type="button" class="lg-pill" data-cat="storage">PS5/PC Storage</button>' +
          '<button type="button" class="lg-pill" data-cat="controllers">Controllers &amp; Docks</button>' +
          '<button type="button" class="lg-pill" data-cat="audio">Headsets &amp; Mics</button>' +
          '<button type="button" class="lg-pill" data-cat="setup">Desk &amp; Lighting</button>' +
          '<button type="button" class="lg-pill" data-cat="deals">Digital Deals &amp; Creators</button>' +
        '</div>' +
      '</div>' +
      '<div class="lg-controls" style="margin-top:-0.45rem;">' +
        '<div class="lg-filter-pills" id="lgPlatPills">' +
          '<button type="button" class="lg-pill is-active" data-plat="all">All Platforms</button>' +
          '<button type="button" class="lg-pill" data-plat="PS5">PS5 / PS5 Pro</button>' +
          '<button type="button" class="lg-pill" data-plat="Xbox">Xbox Series X|S</button>' +
          '<button type="button" class="lg-pill" data-plat="PC">PC &amp; Creators</button>' +
        '</div>' +
        '<span id="lgShowroomCount" style="font-size:0.78rem;color:#94a3b8;font-weight:700;margin-left:auto;"></span>' +
      '</div>' +
      '<div id="lgShowroomGrid" class="lg-grid"></div>' +
      '<p class="lg-disclosure"><strong>FTC &amp; Amazon Associates Disclosure:</strong> ' + esc(catalog.disclosureStatement) + ' Product availability and pricing are live on each retailer site.</p>';

    function renderGrid() {
      var list = catalog.items;
      if (queryText && fuse) {
        list = fuse.search(queryText).map(function (r) { return r.item; });
      } else if (queryText) {
        var q = queryText.toLowerCase();
        list = list.filter(function (i) {
          return (i.title + ' ' + i.brand + ' ' + i.category + ' ' + (i.specs || []).join(' ')).toLowerCase().indexOf(q) !== -1;
        });
      }
      if (activeCat !== 'all') {
        list = list.filter(function (i) { return i.categoryKey === activeCat; });
      }
      if (activePlatform !== 'all') {
        list = list.filter(function (i) {
          return (i.platforms || []).some(function (p) { return p.toLowerCase().indexOf(activePlatform.toLowerCase()) !== -1; });
        });
      }
      var grid = el.querySelector('#lgShowroomGrid');
      var cnt = el.querySelector('#lgShowroomCount');
      cnt.textContent = list.length + ' of ' + catalog.items.length + ' items';
      if (!list.length) {
        grid.innerHTML = '<div style="grid-column:1/-1;padding:1.5rem;text-align:center;color:#94a3b8;">No matching gear found. Try clearing your filter.</div>';
        return;
      }
      grid.innerHTML = list.map(function (it) { return renderCard(it, placement); }).join('');
      applyDesktopTilt(grid);
      enforceAffiliateTagging(grid);
    }

    renderGrid();

    loadScript('/assets/vendor/splide.min.js?v=' + VER).then(function () {
      if (!global.Splide) return;
      new global.Splide(el.querySelector('#lgShowroomHeroSplide'), {
        type: 'loop',
        perPage: 3,
        gap: '1rem',
        autoplay: true,
        interval: 4600,
        pauseOnHover: true,
        breakpoints: {
          980: { perPage: 2 },
          600: { perPage: 1, padding: { right: '14%' } }
        }
      }).mount();
      applyDesktopTilt(el.querySelector('#lgShowroomHeroSplide'));
    });

    loadScript('/assets/vendor/fuse.min.js?v=' + VER).then(function () {
      if (global.Fuse) {
        fuse = new global.Fuse(catalog.items, {
          keys: ['title', 'brand', 'category', 'badge', 'specs', 'shortDesc', 'platforms'],
          threshold: 0.35
        });
      }
    });

    el.querySelector('#lgShowroomSearch').addEventListener('input', function (e) {
      queryText = e.target.value.trim();
      renderGrid();
    });
    el.querySelectorAll('#lgCatPills [data-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        el.querySelectorAll('#lgCatPills [data-cat]').forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        activeCat = b.getAttribute('data-cat');
        renderGrid();
      });
    });
    el.querySelectorAll('#lgPlatPills [data-plat]').forEach(function (b) {
      b.addEventListener('click', function () {
        el.querySelectorAll('#lgPlatPills [data-plat]').forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        activePlatform = b.getAttribute('data-plat');
        renderGrid();
      });
    });
  }

  function mountStrip(el, catalog) {
    var poolKey = el.getAttribute('data-lg-showcase') || 'heist-money';
    var title = el.getAttribute('data-lg-title') || 'Recommended Setup Gear for This Guide';
    var sub = el.getAttribute('data-lg-sub') || 'Hand-picked PS5, Xbox, and creator upgrades that pair directly with your GTA 6 run.';
    var eyebrow = el.getAttribute('data-lg-eyebrow') || 'LEONIDA LOADOUT PICKS';
    var count = parseInt(el.getAttribute('data-lg-count') || '3', 10) || 3;
    var placement = el.getAttribute('data-lg-placement') || ('strip-' + poolKey);
    var items = resolvePool(catalog, poolKey).slice(0, count);

    el.className = 'lg-showcase';
    el.innerHTML =
      '<div class="lg-head">' +
        '<div class="lg-head-copy">' +
          '<div class="lg-eyebrow"><span class="lg-eyebrow-dot" aria-hidden="true"></span>' + esc(eyebrow) + '</div>' +
          '<h2 class="lg-title">' + esc(title) + '</h2>' +
          '<p class="lg-sub">' + esc(sub) + '</p>' +
        '</div>' +
        '<div class="lg-head-actions">' +
          '<a href="/gaming-gear/" class="lg-hub-btn">All ' + catalog.items.length + ' Gear Picks &rarr;</a>' +
        '</div>' +
      '</div>' +
      '<div class="lg-grid">' +
        items.map(function (it) { return renderCard(it, placement); }).join('') +
      '</div>' +
      '<p class="lg-disclosure"><strong>Affiliate Disclosure:</strong> ' + esc(catalog.disclosureStatement) + '</p>';

    applyDesktopTilt(el);
    enforceAffiliateTagging(el);
  }

  function mountFloatingDealPill() {
    var p = (global.location && global.location.pathname || '/').toLowerCase();
    if (p === '/map' || p === '/map.html' || p.indexOf('/cd-admin') === 0 ||
        p.indexOf('/community-discoveries/submit') === 0 ||
        p.indexOf('/privacy') === 0 || p.indexOf('/terms') === 0 ||
        p.indexOf('/gaming-gear') === 0) {
      return;
    }
    try {
      if (sessionStorage.getItem('lg_float_dismissed') === '1') return;
    } catch (e) {}

    var label = 'Top PS5 & Xbox Gear Deals';
    var badge = 'GEAR';
    if (p.indexOf('settings') !== -1 || p.indexOf('troubleshoot') !== -1) {
      label = 'PS5 212GB NVMe SSD Picks';
      badge = 'SSD';
    } else if (p.indexOf('vehicle') !== -1 || p.indexOf('control') !== -1) {
      label = 'DualSense & Aim Grip Picks';
      badge = 'AIM';
    } else if (p.indexOf('radio') !== -1) {
      label = 'Best 3.5mm Console Headsets';
      badge = 'AUDIO';
    } else if (p.indexOf('heist') !== -1 || p.indexOf('money') !== -1) {
      label = 'PSN / Xbox Cards & Setup Gear';
      badge = 'DEALS';
    }

    var pill = document.createElement('aside');
    pill.className = 'lg-float-pill';
    pill.setAttribute('aria-label', 'Featured GTA 6 setup deals');
    var targetShowcase = document.querySelector('[data-lg-showcase]');
    var href = targetShowcase ? '#lgShowcaseAnchor' : '/gaming-gear/';
    if (targetShowcase && !targetShowcase.id) targetShowcase.id = 'lgShowcaseAnchor';
    if (targetShowcase && targetShowcase.id) href = '#' + targetShowcase.id;

    pill.innerHTML =
      '<a class="lg-float-link" href="' + esc(href) + '">' +
        '<span class="lg-float-badge">' + esc(badge) + '</span>' +
        '<span>' + esc(label) + ' &rarr;</span>' +
      '</a>' +
      '<button type="button" class="lg-float-close" aria-label="Dismiss deals shortcut">&times;</button>';
    document.body.appendChild(pill);

    pill.querySelector('.lg-float-close').addEventListener('click', function () {
      pill.remove();
      try { sessionStorage.setItem('lg_float_dismissed', '1'); } catch (e) {}
    });

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(function () {
        ticking = false;
        if (global.scrollY > 360) pill.classList.add('is-visible');
        else pill.classList.remove('is-visible');
      });
    }
    global.addEventListener('scroll', onScroll, { passive: true });
  }

  function initShowcase() {
    loadCss('/assets/css/gear-showcase.min.css?v=' + VER);
    enforceAffiliateTagging(document);

    var mounts = document.querySelectorAll('[data-lg-showcase]');
    if (!mounts.length) return;

    fetchCatalog().then(function (catalog) {
      if (!catalog || !Array.isArray(catalog.items) || !catalog.items.length) return;
      mounts.forEach(function (el) {
        if (el.getAttribute('data-lg-mounted') === '1') return;
        el.setAttribute('data-lg-mounted', '1');
        var mode = el.getAttribute('data-lg-mode') || 'strip';
        if (mode === 'showroom') mountShowroom(el, catalog);
        else if (mode === 'carousel') mountCarousel(el, catalog);
        else mountStrip(el, catalog);
      });
      mountFloatingDealPill();
    });

    if (!global._lgSpecDelegateBound) {
      global._lgSpecDelegateBound = true;
      document.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('[data-lg-inspect]') : null;
        if (!btn) return;
        openSpecModal(btn.getAttribute('data-lg-inspect'));
      });
    }
  }

  global.LeonidaShowcase = {
    version: VER,
    init: initShowcase,
    enforceAffiliateTagging: enforceAffiliateTagging,
    openSpecModal: openSpecModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShowcase);
  } else {
    initShowcase();
  }
})(window);
