/* ==========================================================================
   GTA6HEISTGUIDE — LEONIDA HYBRID ADSENSE + AFFILIATE AD ENGINE (v1.0)
   Open-source integrations:
     - EthicalAds viewability pattern (readthedocs/ethical-ad-client, MIT)
     - Native ad payload architecture (appnexus/native-ad-examples)
     - Floating hover specs popovers (atomiks/tippyjs + @popperjs/core, MIT)
     - Toast notifications (caroso1222/notyf, MIT)
     - Automatic Amazon Associates tagging (russellsteadman/affiliate, MIT)
   Works right now on all 387 indexable pages AND automatically coexists
   with Google AdSense (with uBlock/adblock auto-fallback) once approved!
   ========================================================================== */
(function (global) {
  'use strict';

  var VER = '20261217i';
  var DATA_URL = '/data/gear-showcase.json?v=20261217i';
  var AMAZON_TAG = (global.SITE_CONFIG && global.SITE_CONFIG.amazonTag) || 'gta6heistguid-20';
  var loadedAssets = {};
  var cachedCatalog = null;
  var sentImpressions = {};
  var notyfInstance = null;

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
      document.body.appendChild(s);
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

  function isExcludedUtilityPage() {
    var p = ((global.location && global.location.pathname) || '/').toLowerCase();
    return /^\/(cd-admin|404|syndicate-command|privacy-policy|terms|contact|about|acquisitions)/.test(p);
  }

  function getViewportBucket() {
    var w = global.innerWidth || 1280;
    if (w < 640) return 'mobile';
    if (w < 1024) return 'tablet';
    return 'desktop';
  }

  function enforceUrlTag(rawUrl) {
    if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return rawUrl;
    try {
      var u = new URL(rawUrl);
      var h = u.hostname.toLowerCase();
      if (/(^|\.)amazon\.com$|(^|\.)primevideo\.com$/i.test(h)) {
        if (!u.searchParams.get('tag')) u.searchParams.set('tag', AMAZON_TAG);
        return u.toString();
      }
    } catch (e) {}
    return rawUrl;
  }

  function sendPromoEvent(eventType, slotId, item) {
    try {
      if (!item) return;
      var payload = JSON.stringify({
        event_type: eventType,
        slot_id: String(slotId || 'inline-mid').slice(0, 64),
        creative_id: String(item.id || 'unknown').slice(0, 80),
        partner: String(item.partner || 'other').toLowerCase(),
        page_path: (global.location && global.location.pathname) || '/',
        viewport: getViewportBucket(),
        target_url: item.url || ''
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/promo-events', new Blob([payload], { type: 'application/json' }));
      } else if (typeof fetch === 'function') {
        fetch('/api/promo-events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true
        }).catch(function () {});
      }
    } catch (e) {}
  }

  // EthicalAds-inspired IAB viewability tracker: >=50% visible for >=1000ms
  function observeViewability(el, slotId, getCurrentItem) {
    if (typeof IntersectionObserver !== 'function' || !el) return;
    var timer = null;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          if (!timer) {
            timer = setTimeout(function () {
              var it = getCurrentItem();
              if (!it) return;
              var key = slotId + '::' + it.id;
              if (!sentImpressions[key]) {
                sentImpressions[key] = true;
                sendPromoEvent('impression', slotId, it);
              }
            }, 1000);
          }
        } else if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      });
    }, { threshold: [0.5] });
    observer.observe(el);
  }

  function fetchCatalog() {
    if (cachedCatalog) return cachedCatalog;
    cachedCatalog = fetch(DATA_URL)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
    return cachedCatalog;
  }

  function selectContextualItems(catalog) {
    var path = ((global.location && global.location.pathname) || '/').toLowerCase();
    var title = (document.title || '').toLowerCase();
    var text = path + ' ' + title;
    var byId = {};
    (catalog.items || []).forEach(function (it) { byId[it.id] = it; });

    function pick(ids) {
      var out = [];
      ids.forEach(function (id) { if (byId[id]) out.push(byId[id]); });
      return out;
    }

    var poolIds;
    if (/vehicle|getaway|trunk|watkins|garage|driving|car|supercar/.test(text)) {
      poolIds = ['diecast-models-wholesale', 'dualsense-white', 'xbox-carbon-black', 'gfuel-energy', 'samsung-990-pro-4tb', 'tessan-power-tower'];
    } else if (/map|location|escape|propert|animal|collectible|flamingo|shipyard|portal|keys|kalaga|gellhorn/.test(text)) {
      poolIds = ['fopo-portable-monitor', 'fopo-s11-dual', 'gfuel-energy', 'dualsense-white', 'samsung-990-pro-4tb', 'yuplay-game-keys'];
    } else if (/radio|audio|soundtrack|headset|mic|clip|creator|video|stream|live/.test(text)) {
      poolIds = ['elevenlabs-voice', 'elgato-stream-deck-plus', 'blue-yeti-blackout', 'sony-mdr-7506', 'koss-porta-pro', 'gfuel-energy'];
    } else if (/setting|fps|storage|ssd|save-planner|100-completion|hardware|hdr|vrr/.test(text)) {
      poolIds = ['samsung-990-pro-4tb', 'fopo-portable-monitor', 'tessan-power-tower', 'tessan-power-tower-14', 'dualsense-white', 'gfuel-energy'];
    } else if (/weapon|gun|heist|mission|cheat|safe-code|money|bank|vault|cartel|vcia|payout|wanted/.test(text)) {
      poolIds = ['gfuel-energy', 'gfuel-bahama-mama', 'dualsense-white', 'xbox-carbon-black', 'yuplay-game-keys', 'sony-mdr-7506'];
    } else {
      poolIds = ['dualsense-white', 'fopo-portable-monitor', 'gfuel-energy', 'samsung-990-pro-4tb', 'elevenlabs-voice', 'diecast-models-wholesale', 'yuplay-game-keys'];
    }

    var picked = pick(poolIds);
    if (!picked.length) picked = (catalog.items || []).slice(0, 6);
    return picked;
  }

  function themeForItem(item) {
    var p = String(item.partner || '').toLowerCase();
    if (p === 'amazon') return { unit: 'lpr-unit--amber', pill: '', cta: '' };
    if (p === 'gfuel' || p === 'g2a' || p === 'exitlag') return { unit: 'lpr-unit--green', pill: 'lpr-partner-pill--green', cta: 'lpr-cta--green' };
    if (p === 'elevenlabs' || p === 'postermaster' || p === 'gumroad') return { unit: 'lpr-unit--pink', pill: 'lpr-partner-pill--pink', cta: 'lpr-cta--pink' };
    if (p === 'wondershare') return { unit: 'lpr-unit--purple', pill: 'lpr-partner-pill--purple', cta: 'lpr-cta--purple' };
    return { unit: 'lpr-unit--cyan', pill: 'lpr-partner-pill--cyan', cta: 'lpr-cta--cyan' };
  }

  function buildTippyHtml(item) {
    var specs = (item.specs || []).map(function (s) {
      return '<li>' + esc(s) + '</li>';
    }).join('');
    var plat = (item.platforms || []).join(' · ');
    var b = String(item.brand || '').trim();
    var p = String(item.partnerLabel || '').trim();
    var headText = (b && p && b.toLowerCase() !== p.toLowerCase())
      ? (esc(b) + ' &middot; ' + esc(p))
      : esc(b || p || 'Partner Pick');
    return (
      '<div class="lpr-tip-head">' + headText + '</div>' +
      '<div>' + esc(item.whyPick || item.shortDesc || '') + '</div>' +
      (item.compat ? '<div style="margin-top:0.32rem;color:#93c5fd;font-weight:700;">Fit: ' + esc(item.compat) + '</div>' : (plat ? '<div style="margin-top:0.32rem;color:#93c5fd;font-weight:700;">Fits: ' + esc(plat) + '</div>' : '')) +
      (specs ? '<ul class="lpr-tip-list">' + specs + '</ul>' : '')
    );
  }

  function attachTippy(triggerEl, item) {
    if (!triggerEl) return;
    if (triggerEl._tippy) {
      triggerEl._tippy.setContent(buildTippyHtml(item));
      return;
    }
    loadCss('/assets/vendor/tippy.css?v=' + VER);
    loadScript('/assets/vendor/popper.min.js?v=' + VER).then(function () {
      return loadScript('/assets/vendor/tippy-bundle.umd.min.js?v=' + VER);
    }).then(function () {
      if (typeof global.tippy === 'function' && document.body.contains(triggerEl)) {
        if (triggerEl._tippy) triggerEl._tippy.destroy();
        global.tippy(triggerEl, {
          content: buildTippyHtml(item),
          allowHTML: true,
          interactive: true,
          appendTo: function () { return document.body; },
          zIndex: 9999,
          theme: 'leonida',
          placement: 'top',
          offset: [0, 10],
          maxWidth: 310,
          trigger: 'mouseenter focus click',
          hideOnClick: true,
          popperOptions: {
            modifiers: [
              { name: 'preventOverflow', options: { boundary: 'viewport', padding: 12 } },
              { name: 'flip', options: { fallbackPlacements: ['bottom', 'right', 'left'] } }
            ]
          }
        });
      }
    });
  }

  function initNotyfOnce() {
    if (notyfInstance || loadedAssets._notyfBooted) return;
    loadedAssets._notyfBooted = true;
    loadCss('/assets/vendor/notyf.min.css?v=' + VER);
    loadScript('/assets/vendor/notyf.min.js?v=' + VER).then(function () {
      if (typeof global.Notyf === 'function' && !notyfInstance) {
        notyfInstance = new global.Notyf({
          duration: 2400,
          position: { x: 'right', y: 'bottom' },
          ripple: false,
          dismissible: true,
          types: [
            {
              type: 'leonida',
              background: '#0b162c',
              className: 'lpr-notyf-toast',
              icon: false
            }
          ]
        });
        global.LeonidaNotyf = notyfInstance;
      }
    });
  }

  function notifyCycle(item) {
    if (notyfInstance) {
      try {
        notyfInstance.dismissAll();
        notyfInstance.open({
          type: 'leonida',
          message: 'Switched pick: ' + (item.brand || item.title)
        });
      } catch (e) {}
    }
  }

  function renderBannerInner(item, index, total, slotId) {
    var th = themeForItem(item);
    var href = enforceUrlTag(item.url);
    var mediaHtml = ((item.mediaType === 'photo' || item.mediaType === 'artwork') && item.image)
      ? '<img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" loading="lazy" decoding="async" width="132" height="88">'
      : '<div class="lpr-media-badge-stage"><div class="lpr-media-brand">' + esc(item.cardGraphicTitle || item.brand) + '</div><div class="lpr-media-sub">' + esc(item.badge || item.partnerLabel) + '</div></div>';

    var specChips = (item.specs || []).slice(0, 3).map(function (sp) {
      return '<span class="lpr-spec-chip">' + esc(sp) + '</span>';
    }).join('');

    return (
      '<aside class="lpr-unit ' + th.unit + '" aria-label="Sponsored partner recommendation">' +
        '<div class="lpr-main-grid">' +
          '<a class="lpr-media" href="' + esc(href) + '" target="_blank" rel="sponsored nofollow noopener" data-aff-partner="' + esc(item.partner) + '" data-aff-product="' + esc(item.id) + '" data-aff-placement="' + esc(slotId) + '" aria-label="' + esc(item.title) + '">' +
            mediaHtml +
          '</a>' +
          '<div class="lpr-copy">' +
            '<div class="lpr-meta-row">' +
              '<span class="lpr-tag-sponsored">Sponsored Partner</span>' +
              '<span class="lpr-partner-pill ' + th.pill + '">' + esc(item.partnerLabel) + '</span>' +
              '<button type="button" class="lpr-info-trigger" data-lpr-tip="1" aria-label="Specs for ' + esc(item.title) + '">Specs &#9432;</button>' +
            '</div>' +
            '<div class="lpr-title">' + esc(item.title) + '</div>' +
            '<p class="lpr-desc">' + esc(item.shortDesc) + '</p>' +
            (specChips ? '<div class="lpr-specs-inline">' + specChips + '</div>' : '') +
          '</div>' +
          '<div class="lpr-actions">' +
            '<a class="lpr-cta ' + th.cta + '" href="' + esc(href) + '" target="_blank" rel="sponsored nofollow noopener" data-aff-partner="' + esc(item.partner) + '" data-aff-product="' + esc(item.id) + '" data-aff-placement="' + esc(slotId) + '" data-lpr-cta="1">' + esc(item.cta || item.ctaLabel || 'View Offer') + ' &rarr;</a>' +
            '<div class="lpr-action-subrow">' +
              '<button type="button" class="lpr-cycle-btn" data-lpr-next="1" aria-label="Next Pick: show next partner pick">Next Pick (' + (index + 1) + '/' + total + ') &rsaquo;</button>' +
              '<a class="lpr-all-link" href="/gaming-gear/">All Gear &rarr;</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="lpr-foot">' +
          '<span><strong>Affiliate Disclosure:</strong> Paid partner link. As an Amazon Associate I earn from qualifying purchases.</span>' +
          '<a href="/gaming-gear/">Full Gear Showroom</a>' +
        '</div>' +
      '</aside>'
    );
  }

  function mountBannerInto(hostWrap, items, slotId, seedOffset) {
    if (!hostWrap || !items.length) return;
    // Stable session seed so refreshes feel intentional, yet every page rotates across catalog
    var seed = Number(seedOffset || 0);
    try {
      var p = (global.location && global.location.pathname) || '/';
      for (var i = 0; i < p.length; i++) seed = (seed * 31 + p.charCodeAt(i)) >>> 0;
    } catch (e) {}
    var idx = seed % items.length;

    function draw(fromCycle) {
      var item = items[idx];
      hostWrap.innerHTML = renderBannerInner(item, idx, items.length, slotId);

      var tipBtn = hostWrap.querySelector('[data-lpr-tip="1"]');
      attachTippy(tipBtn, item);

      var nextBtn = hostWrap.querySelector('[data-lpr-next="1"]');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          idx = (idx + 1) % items.length;
          sendPromoEvent('cycle', slotId, items[idx]);
          draw(true);
        });
      }

      hostWrap.querySelectorAll('a[data-aff-partner]').forEach(function (a) {
        a.addEventListener('click', function () {
          sendPromoEvent('click', slotId, item);
        });
      });

      if (fromCycle) notifyCycle(item);
    }

    draw(false);
    observeViewability(hostWrap, slotId, function () { return items[idx]; });
  }

  function hasLiveAdSense() {
    var pubId = global.SITE_CONFIG && String(global.SITE_CONFIG.adsensePublisherId || '').trim();
    return /^ca-pub-\d{8,}$/i.test(pubId);
  }

  function isSlotFilledByAdSense(slotEl) {
    if (!slotEl) return false;
    var ins = slotEl.querySelector('ins.adsbygoogle');
    if (!ins) return false;
    var status = (ins.getAttribute('data-ad-status') || '').toLowerCase();
    if (status === 'unfilled') return false;
    var rect = ins.getBoundingClientRect();
    return rect.height >= 45 && rect.width >= 150 && global.getComputedStyle(slotEl).display !== 'none';
  }

  function mountMapDock(catalog) {
    if (document.getElementById('lprMapDock')) return;
    var byId = {};
    (catalog.items || []).forEach(function (it) { byId[it.id] = it; });
    var picks = ['fopo-portable-monitor', 'gfuel-energy', 'dualsense-white']
      .map(function (id) { return byId[id]; })
      .filter(Boolean);
    if (!picks.length) return;

    var dock = document.createElement('div');
    dock.id = 'lprMapDock';
    dock.className = 'lpr-map-dock';
    var isOpen = false;

    function renderDock() {
      if (!isOpen) {
        dock.innerHTML =
          '<button type="button" class="lpr-map-toggle" id="lprMapOpenBtn" aria-expanded="false">' +
            '<span class="lpr-map-pill-badge">GEAR</span>' +
            '<span>2nd Screen &amp; Map Setup (' + picks.length + ') &#9652;</span>' +
          '</button>';
        dock.querySelector('#lprMapOpenBtn').addEventListener('click', function () {
          isOpen = true;
          sendPromoEvent('dock_open', 'map-dock', picks[0]);
          renderDock();
        });
      } else {
        var rows = picks.map(function (it) {
          var href = enforceUrlTag(it.url);
          var thumb = ((it.mediaType === 'photo' || it.mediaType === 'artwork') && it.image)
            ? '<img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" width="64" height="48" loading="lazy">'
            : esc(it.cardGraphicTitle || it.brand);
          return (
            '<a class="lpr-map-item" href="' + esc(href) + '" target="_blank" rel="sponsored nofollow noopener" data-aff-partner="' + esc(it.partner) + '" data-aff-product="' + esc(it.id) + '" data-aff-placement="map-second-screen-dock">' +
              '<div class="lpr-map-thumb">' + thumb + '</div>' +
              '<div class="lpr-map-item-body">' +
                '<div class="lpr-map-item-title">' + esc(it.title) + '</div>' +
                '<div class="lpr-map-item-sub">' + esc(it.partnerLabel) + ' &middot; ' + esc(it.badge || 'Verified') + '</div>' +
              '</div>' +
              '<span class="lpr-map-item-go">Go &rarr;</span>' +
            '</a>'
          );
        }).join('');

        dock.innerHTML =
          '<div class="lpr-map-panel" role="region" aria-label="Map second-screen and hardware picks">' +
            '<div class="lpr-map-panel-head">' +
              '<div class="lpr-map-panel-title">Leonida Map Setup &amp; Partner Deals</div>' +
              '<button type="button" class="lpr-map-close" id="lprMapCloseBtn" aria-label="Close setup drawer">&times;</button>' +
            '</div>' +
            '<div class="lpr-map-list">' + rows + '</div>' +
            '<div class="lpr-map-foot">Paid partner links &middot; As an Amazon Associate I earn from qualifying purchases. <a href="/gaming-gear/" style="color:#67e8f9;">All gear &rarr;</a></div>' +
          '</div>';

        dock.querySelector('#lprMapCloseBtn').addEventListener('click', function () {
          isOpen = false;
          renderDock();
        });
        dock.querySelectorAll('a[data-aff-partner]').forEach(function (a, idx) {
          a.addEventListener('click', function () {
            sendPromoEvent('click', 'map-second-screen-dock', picks[idx] || picks[0]);
          });
        });
      }
    }

    document.body.appendChild(dock);
    renderDock();
  }

  // Non-intrusive, dismissible contextual Quick Gear Dock for mobile & desktop guide readers (appears after 320px scroll)
  function mountGuideQuickDock(items) {
    if (document.getElementById('lprMapDock') || document.getElementById('lprGuideDock')) return;
    try {
      if (global.sessionStorage && global.sessionStorage.getItem('lpr_guide_dock_closed') === '1') return;
    } catch (e) {}
    var picks = (items || []).slice(0, 3);
    if (!picks.length) return;

    var dock = document.createElement('div');
    dock.id = 'lprGuideDock';
    dock.className = 'lpr-map-dock lpr-guide-dock';
    var isOpen = false;
    var isVisible = false;

    function renderGuideDock() {
      if (!isOpen) {
        dock.innerHTML =
          '<div class="lpr-guide-pill-row">' +
            '<button type="button" class="lpr-map-toggle" id="lprGuideOpenBtn" aria-expanded="false">' +
              '<span class="lpr-map-pill-badge">DEALS</span>' +
              '<span>Setup Picks (' + picks.length + ') &#9652;</span>' +
            '</button>' +
            '<button type="button" class="lpr-guide-dismiss" id="lprGuideDismissBtn" aria-label="Hide gear deals pill">&times;</button>' +
          '</div>';
        dock.querySelector('#lprGuideOpenBtn').addEventListener('click', function () {
          isOpen = true;
          sendPromoEvent('dock_open', 'guide-quick-dock', picks[0]);
          renderGuideDock();
        });
        dock.querySelector('#lprGuideDismissBtn').addEventListener('click', function () {
          try { if (global.sessionStorage) global.sessionStorage.setItem('lpr_guide_dock_closed', '1'); } catch (e) {}
          dock.remove();
        });
      } else {
        var rows = picks.map(function (it) {
          var href = enforceUrlTag(it.url);
          var thumb = ((it.mediaType === 'photo' || it.mediaType === 'artwork') && it.image)
            ? '<img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" width="64" height="48" loading="lazy">'
            : esc(it.cardGraphicTitle || it.brand);
          return (
            '<a class="lpr-map-item" href="' + esc(href) + '" target="_blank" rel="sponsored nofollow noopener" data-aff-partner="' + esc(it.partner) + '" data-aff-product="' + esc(it.id) + '" data-aff-placement="guide-quick-dock">' +
              '<div class="lpr-map-thumb">' + thumb + '</div>' +
              '<div class="lpr-map-item-body">' +
                '<div class="lpr-map-item-title">' + esc(it.title) + '</div>' +
                '<div class="lpr-map-item-sub">' + esc(it.partnerLabel) + ' &middot; ' + esc(it.badge || 'Verified') + '</div>' +
              '</div>' +
              '<span class="lpr-map-item-go">Go &rarr;</span>' +
            '</a>'
          );
        }).join('');

        dock.innerHTML =
          '<div class="lpr-map-panel" role="region" aria-label="Recommended gear and partner deals for this guide">' +
            '<div class="lpr-map-panel-head">' +
              '<div class="lpr-map-panel-title">Top Setup Picks for This Guide</div>' +
              '<button type="button" class="lpr-map-close" id="lprGuideCloseBtn" aria-label="Close setup drawer">&times;</button>' +
            '</div>' +
            '<div class="lpr-map-list">' + rows + '</div>' +
            '<div class="lpr-map-foot">Paid partner links &middot; As an Amazon Associate I earn from qualifying purchases. <a href="/gaming-gear/" style="color:#67e8f9;">All gear &rarr;</a></div>' +
          '</div>';

        dock.querySelector('#lprGuideCloseBtn').addEventListener('click', function () {
          isOpen = false;
          renderGuideDock();
        });
        dock.querySelectorAll('a[data-aff-partner]').forEach(function (a, idx) {
          a.addEventListener('click', function () {
            sendPromoEvent('click', 'guide-quick-dock', picks[idx] || picks[0]);
          });
        });
      }
    }

    document.body.appendChild(dock);
    renderGuideDock();

    function checkScroll() {
      var y = global.scrollY || document.documentElement.scrollTop || 0;
      if (y >= 320 && !isVisible) {
        isVisible = true;
        dock.classList.add('is-visible');
      } else if (y < 240 && isVisible && !isOpen) {
        isVisible = false;
        dock.classList.remove('is-visible');
      }
    }
    global.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();
  }

  function findAutoMountTarget() {
    var main = document.querySelector('main') || document.querySelector('.container') || document.body;
    if (!main) return null;
    // Prefer after 2nd direct section inside main (clean mid-article placement)
    var sections = Array.prototype.slice.call(main.querySelectorAll(':scope > section'));
    if (sections.length >= 3) {
      // Avoid inserting immediately adjacent to an existing gear showcase section
      for (var i = 1; i < sections.length - 1; i++) {
        if (!sections[i].hasAttribute('data-lg-showcase') && !sections[i + 1].hasAttribute('data-lg-showcase')) {
          return { ref: sections[i], position: 'afterend' };
        }
      }
      return { ref: sections[1], position: 'afterend' };
    }
    var headings = Array.prototype.slice.call(main.querySelectorAll('h2'));
    if (headings.length >= 2) {
      return { ref: headings[1], position: 'beforebegin' };
    }
    if (main !== document.body) {
      return { ref: main, position: 'beforeend' };
    }
    var footer = document.querySelector('footer');
    if (footer) return { ref: footer, position: 'beforebegin' };
    return null;
  }

  function boot() {
    if (isExcludedUtilityPage()) return;
    var path = ((global.location && global.location.pathname) || '/').toLowerCase();

    loadCss('/assets/css/leonida-promo-engine.min.css?v=' + VER);
    initNotyfOnce();

    fetchCatalog().then(function (catalog) {
      if (!catalog || !Array.isArray(catalog.items) || !catalog.items.length) return;

      // Special non-occluding dock for #1 traffic page (/map)
      if (path === '/map' || path === '/map.html') {
        mountMapDock(catalog);
        return;
      }

      // Skip inline banner on /gaming-gear/ since the full showroom is already hero-mounted
      if (path === '/gaming-gear' || path === '/gaming-gear/' || path === '/gaming-gear/index.html') {
        return;
      }

      var items = selectContextualItems(catalog);
      var adSlots = Array.prototype.slice.call(document.querySelectorAll('.adsense-slot, .gta-ad-slot'));

      if (adSlots.length > 0) {
        // Hybrid AdSense + Adblock Fallback mode:
        // Always mount sibling OUTSIDE .adsense-slot so EasyList ##.adsense-slot never hides our affiliate banner!
        var primarySlot = adSlots[0];
        var slotId = primarySlot.getAttribute('data-ad-slot') || 'hybrid-slot-1';
        var mountFallback = function () {
          if (primarySlot.dataset.lprMounted === '1') return;
          primarySlot.dataset.lprMounted = '1';
          var wrap = document.createElement('div');
          wrap.className = 'lpr-slot-wrap';
          wrap.setAttribute('data-lpr-slot', slotId);
          primarySlot.insertAdjacentElement('afterend', wrap);
          mountBannerInto(wrap, items, slotId, 0);
        };

        if (!hasLiveAdSense()) {
          mountFallback();
        } else {
          // Wait for AdSense to try filling; if blocked by adblocker or unfilled, automatically swap in native affiliate unit
          setTimeout(function () {
            if (!isSlotFilledByAdSense(primarySlot)) {
              mountFallback();
            }
          }, 2800);
        }
        return;
      }

      // Auto-mount contextual native banner on all content pages
      var target = findAutoMountTarget();
      if (!target || !target.ref) return;
      if (document.querySelector('.lpr-slot-wrap')) return;

      var autoWrap = document.createElement('div');
      autoWrap.className = 'lpr-slot-wrap';
      autoWrap.setAttribute('data-lpr-slot', 'auto-incontent');
      target.ref.insertAdjacentElement(target.position, autoWrap);
      mountBannerInto(autoWrap, items, 'auto-incontent', 0);

      // High-retention long guide second slot (different partner at end of main, skipping homepage & pages with showcase)
      var main = document.querySelector('main');
      var hasShowcase = Boolean(document.querySelector('[data-lg-showcase]'));
      if (main && !hasShowcase && path !== '/' && path !== '/index.html') {
        var secs = main.querySelectorAll(':scope > section');
        if (secs.length >= 4 && items.length >= 2) {
          var bottomWrap = document.createElement('div');
          bottomWrap.className = 'lpr-slot-wrap';
          bottomWrap.setAttribute('data-lpr-slot', 'auto-bottom');
          main.insertAdjacentElement('beforeend', bottomWrap);
          mountBannerInto(bottomWrap, items, 'auto-bottom', 2);
        }
      }

      // Scroll-triggered dismissible Quick Gear Dock on guide & database pages (high mobile CTR, zero CLS)
      if (path !== '/' && path !== '/index.html') {
        mountGuideQuickDock(items);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  global.LeonidaPromoEngine = { boot: boot };
})(window);
