/* ==========================================================================
   GTA6HEISTGUIDE — GLOBAL CTRL+K COMMAND PALETTE
   Powered by Fuse.js (Apache-2.0) & canvas-confetti (ISC)
   Instant fuzzy search across 384 guides, 20 safe codes (1-click copy),
   188 Leonida map pins, 33 vehicles, 25 weapons & verified gear deals.
   ========================================================================== */
(function (global) {
  'use strict';

  var VER = '20261217d';
  var INDEX_URL = '/data/search-index.json?v=' + VER;
  var items = null;
  var fuse = null;
  var activeCat = 'All';
  var selectedIdx = 0;
  var currentMatches = [];
  var loadingPromise = null;

  function loadCss(href) {
    if (document.querySelector('link[href^="' + href.split('?')[0] + '"]')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  function loadScript(src) {
    return new Promise(function (resolve) {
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
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ensureData() {
    if (loadingPromise) return loadingPromise;
    loadingPromise = Promise.all([
      fetch(INDEX_URL).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      loadScript('/assets/vendor/fuse.min.js?v=' + VER)
    ]).then(function (res) {
      var data = res[0];
      items = (data && Array.isArray(data.items)) ? data.items : [];
      if (global.Fuse && items.length) {
        fuse = new global.Fuse(items, {
          keys: [
            { name: 'code', weight: 0.45 },
            { name: 't', weight: 0.4 },
            { name: 'k', weight: 0.15 }
          ],
          threshold: 0.34,
          ignoreLocation: true
        });
      }
      return items;
    });
    return loadingPromise;
  }

  function sparkConfetti() {
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    loadScript('/assets/vendor/confetti.browser.min.js?v=' + VER).then(function () {
      if (typeof global.confetti === 'function') {
        global.confetti({
          particleCount: 28,
          spread: 52,
          origin: { y: 0.6 },
          colors: ['#00f0ff', '#ff2a85', '#00ff88', '#ff9900']
        });
      }
    });
  }

  function ensureModal() {
    var backdrop = document.getElementById('lcpBackdrop');
    if (backdrop) return backdrop;
    loadCss('/assets/css/gear-showcase.min.css?v=' + VER);

    backdrop = document.createElement('div');
    backdrop.id = 'lcpBackdrop';
    backdrop.className = 'lcp-backdrop';
    backdrop.hidden = true;
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Search GTA 6 Heist Guide');
    backdrop.innerHTML =
      '<div class="lcp-dialog">' +
        '<div class="lcp-input-row">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' +
          '<input type="search" id="lcpInput" class="lcp-input" placeholder="Search safe codes (6969), map pins, vehicles, heists, gear..." autocomplete="off">' +
          '<button type="button" id="lcpClose" class="lcp-close-btn">ESC</button>' +
        '</div>' +
        '<div class="lcp-chips" role="tablist" aria-label="Search categories">' +
          ['All', 'Safe Code', 'Map Pin', 'Heist', 'Guide', 'Vehicle', 'Weapon', 'Gear Deal'].map(function (c, i) {
            return '<button type="button" class="lcp-chip' + (i === 0 ? ' is-active' : '') + '" data-lcp-cat="' + esc(c) + '">' + esc(c) + '</button>';
          }).join('') +
        '</div>' +
        '<div id="lcpList" class="lcp-list" role="listbox"></div>' +
        '<div class="lcp-foot">' +
          '<span>&uarr;&darr; navigate &middot; Enter open &middot; Click code to copy</span>' +
          '<span>Powered by Fuse.js</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(backdrop);

    var input = backdrop.querySelector('#lcpInput');
    var list = backdrop.querySelector('#lcpList');

    function close() { backdrop.hidden = true; }
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) close(); });
    backdrop.querySelector('#lcpClose').addEventListener('click', close);

    backdrop.querySelectorAll('[data-lcp-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        backdrop.querySelectorAll('[data-lcp-cat]').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        activeCat = btn.getAttribute('data-lcp-cat');
        selectedIdx = 0;
        renderResults(input.value.trim());
      });
    });

    input.addEventListener('input', function () {
      selectedIdx = 0;
      renderResults(input.value.trim());
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = Math.min(currentMatches.length - 1, selectedIdx + 1);
        highlightSelected();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = Math.max(0, selectedIdx - 1);
        highlightSelected();
      } else if (e.key === 'Enter' && currentMatches[selectedIdx]) {
        e.preventDefault();
        global.location.href = currentMatches[selectedIdx].u;
      }
    });

    list.addEventListener('click', function (e) {
      var copyBtn = e.target && e.target.closest ? e.target.closest('[data-lcp-copy]') : null;
      if (copyBtn) {
        e.preventDefault();
        e.stopPropagation();
        var code = copyBtn.getAttribute('data-lcp-copy');
        if (navigator.clipboard) navigator.clipboard.writeText(code).catch(function () {});
        copyBtn.textContent = 'Copied ' + code + ' \u2713';
        sparkConfetti();
        if (global.GTA6 && typeof global.GTA6.showToast === 'function') {
          global.GTA6.showToast('Safe code ' + code + ' copied to clipboard!');
        }
      }
    });

    return backdrop;
  }

  function highlightSelected() {
    var list = document.getElementById('lcpList');
    if (!list) return;
    list.querySelectorAll('.lcp-item').forEach(function (el, idx) {
      el.classList.toggle('is-selected', idx === selectedIdx);
      if (idx === selectedIdx && el.scrollIntoView) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function renderResults(query) {
    var list = document.getElementById('lcpList');
    if (!list) return;
    if (!items) {
      list.innerHTML = '<div style="padding:1.4rem;text-align:center;color:#94a3b8;font-size:0.86rem;">Loading Leonida index...</div>';
      return;
    }

    var pool = items;
    if (query) {
      if (fuse) {
        pool = fuse.search(query, { limit: 40 }).map(function (r) { return r.item; });
      } else {
        var ql = query.toLowerCase();
        pool = items.filter(function (x) {
          return (x.t + ' ' + x.k + ' ' + (x.code || '')).toLowerCase().indexOf(ql) !== -1;
        });
      }
    } else {
      // Curated balanced Quick Jumps across hubs, story codes, heists, guides & gear when empty
      if (activeCat === 'All') {
        var featuredUrls = [
          '/map',
          '/heist-command-center/',
          '/gta-6-vehicles-guide/',
          '/save-planner/',
          '/gta-6-100-completion-tracker/',
          '/gta-6-money-guide/',
          '/gta-6-settings/',
          '/gaming-gear/'
        ];
        var curated = [];
        var seenCurated = {};
        function pushUnique(entry) {
          if (!entry) return;
          var key = entry.u + '|' + entry.t;
          if (seenCurated[key]) return;
          seenCurated[key] = true;
          curated.push(entry);
        }
        // Top 2 most-searched story keypad codes first (7700 & 0420)
        items.forEach(function (x) {
          if (x.code === '7700' || x.code === '0420') pushUnique(x);
        });
        // Top site hubs & tools
        featuredUrls.forEach(function (u) {
          var found = items.find(function (x) { return x.u === u; });
          if (found) pushUnique(found);
        });
        // Top 2 story heists
        items.filter(function (x) { return x.c === 'Heist'; }).slice(0, 2).forEach(pushUnique);
        // Top 3 featured gear & partner deals
        items.filter(function (x) { return x.c === 'Gear Deal'; }).slice(0, 3).forEach(pushUnique);
        // Remaining safe codes
        items.filter(function (x) { return x.c === 'Safe Code'; }).slice(0, 5).forEach(pushUnique);
        pool = curated;
      } else {
        pool = items.filter(function (x) { return x.c === activeCat; });
      }
    }

    if (activeCat !== 'All') {
      pool = pool.filter(function (x) { return x.c === activeCat; });
    }

    currentMatches = pool.slice(0, 18);
    if (!currentMatches.length) {
      list.innerHTML = '<div style="padding:1.5rem;text-align:center;color:#94a3b8;font-size:0.86rem;">No matches found. Try searching <strong>6969</strong>, <strong>Port Gellhorn</strong>, <strong>Cartel</strong>, or <strong>SSD</strong>.</div>';
      return;
    }

    list.innerHTML = currentMatches.map(function (m, idx) {
      var action = m.code
        ? '<button type="button" class="lcp-code-btn" data-lcp-copy="' + esc(m.code) + '">Copy ' + esc(m.code) + '</button>'
        : '<span class="lcp-cat-tag">' + esc(m.c) + '</span>';
      return (
        '<a href="' + esc(m.u) + '" class="lcp-item' + (idx === selectedIdx ? ' is-selected' : '') + '" role="option">' +
          '<div class="lcp-item-main">' +
            '<div class="lcp-item-title">' + esc(m.t) + '</div>' +
            '<div class="lcp-item-sub">' + esc(m.sub || m.u) + '</div>' +
          '</div>' +
          action +
        '</a>'
      );
    }).join('');
  }

  function openPalette(initialQuery) {
    var backdrop = ensureModal();
    backdrop.hidden = false;
    var input = backdrop.querySelector('#lcpInput');
    if (typeof initialQuery === 'string') input.value = initialQuery;
    input.focus();
    renderResults(input.value.trim());
    ensureData().then(function () {
      renderResults(input.value.trim());
    });
  }

  function injectNavbarTrigger() {
    var navContainer = document.querySelector('#siteNavbar .nav-container, nav.navbar .nav-container');
    if (!navContainer || navContainer.querySelector('#lcpNavTrigger')) return;
    loadCss('/assets/css/gear-showcase.min.css?v=' + VER);

    var btn = document.createElement('button');
    btn.id = 'lcpNavTrigger';
    btn.type = 'button';
    btn.className = 'lcp-nav-trigger';
    btn.setAttribute('aria-label', 'Search guides, safe codes, map pins and gear (Ctrl+K)');
    btn.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' +
      '<span class="lcp-trigger-label">Search</span>' +
      '<span class="lcp-kbd">Ctrl K</span>';
    btn.addEventListener('click', function () { openPalette(); });

    // Keep brand logo cleanly on the far left; place Search cleanly at the right end of nav-container
    var navLinks = navContainer.querySelector('.nav-links');
    if (navLinks && navLinks.parentNode === navContainer) {
      navLinks.insertAdjacentElement('afterend', btn);
    } else {
      navContainer.appendChild(btn);
    }
  }

  function initPalette() {
    injectNavbarTrigger();
    if (!global._lcpKeyBound) {
      global._lcpKeyBound = true;
      document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          openPalette();
          return;
        }
        if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          var tag = (e.target && e.target.tagName || '').toLowerCase();
          if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !(e.target && e.target.isContentEditable)) {
            e.preventDefault();
            openPalette();
          }
        }
      });
    }
  }

  global.LeonidaCommandPalette = {
    open: openPalette,
    init: initPalette,
    sparkConfetti: sparkConfetti
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPalette);
  } else {
    initPalette();
  }
})(window);
