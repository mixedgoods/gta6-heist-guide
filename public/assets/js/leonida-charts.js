/* ==========================================================================
   GTA6HEISTGUIDE — INTERACTIVE CHART.JS VISUALIZATIONS
   Powered by Chart.js (MIT) & canvas-confetti (ISC).
   Mounts cleanly on /heist-planner, /gta-6-vehicles-guide/, and
   /gta-6-100-completion-tracker/ with zero layout shift.
   ========================================================================== */
(function (global) {
  'use strict';

  var VER = '20261217a';
  var chartPromise = null;

  function loadChartJs() {
    if (global.Chart) return Promise.resolve(global.Chart);
    if (chartPromise) return chartPromise;
    chartPromise = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = '/assets/vendor/chart.umd.min.js?v=' + VER;
      s.async = true;
      s.onload = function () { resolve(global.Chart || null); };
      s.onerror = function () { resolve(null); };
      document.head.appendChild(s);
    });
    return chartPromise;
  }

  function loadConfetti() {
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    if (typeof global.confetti === 'function') {
      global.confetti({ particleCount: 36, spread: 64, origin: { y: 0.65 }, colors: ['#00f0ff', '#ff2a85', '#00ff88', '#ff9900'] });
      return;
    }
    var s = document.createElement('script');
    s.src = '/assets/vendor/confetti.browser.min.js?v=' + VER;
    s.async = true;
    s.onload = function () {
      if (typeof global.confetti === 'function') {
        global.confetti({ particleCount: 36, spread: 64, origin: { y: 0.65 }, colors: ['#00f0ff', '#ff2a85', '#00ff88', '#ff9900'] });
      }
    };
    document.head.appendChild(s);
  }

  function initHeistPlannerChart() {
    var canvas = document.getElementById('heistRoiChart');
    if (!canvas) return;
    loadChartJs().then(function (Chart) {
      if (!Chart) return;
      var labels = [
        'VCIA Takedown',
        'Large Bank Vaults',
        'Cartel Heist',
        'Small Banks',
        'Jewelry Stores',
        'Pawn Shops'
      ];
      var stealthData = [250000, 205000, 150000, 45000, 25000, 8500];
      var loudData = [250000, 65000, 100000, 15000, 10000, 2500];

      var chart = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Clean / Stealth Max ($)',
              data: stealthData,
              backgroundColor: 'rgba(0, 240, 255, 0.75)',
              borderColor: '#00f0ff',
              borderWidth: 1.5,
              borderRadius: 6
            },
            {
              label: 'Loud / Unjammed Floor ($)',
              data: loudData,
              backgroundColor: 'rgba(255, 42, 133, 0.68)',
              borderColor: '#ff2a85',
              borderWidth: 1.5,
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: 'y',
          plugins: {
            legend: {
              labels: { color: '#e2e8f0', font: { size: 12, weight: 'bold' } }
            },
            tooltip: {
              callbacks: {
                label: function (ctx) {
                  return ctx.dataset.label + ': $' + Number(ctx.raw || 0).toLocaleString();
                }
              }
            }
          },
          scales: {
            x: {
              ticks: {
                color: '#94a3b8',
                callback: function (v) { return '$' + (v / 1000) + 'K'; }
              },
              grid: { color: 'rgba(148, 163, 184, 0.14)' }
            },
            y: {
              ticks: { color: '#f1f5f9', font: { weight: 'bold' } },
              grid: { display: false }
            }
          }
        }
      });

      // Sync chart highlight when target selector changes
      var sel = document.getElementById('targetSelect');
      var keyIdx = {
        'vcia-takedown': 0,
        'large-banks': 1,
        'cartel-heist': 2,
        'small-banks': 3,
        'jewelry-stores': 4,
        'pawn-shops': 5
      };
      if (sel) {
        sel.addEventListener('change', function () {
          var active = keyIdx[sel.value];
          chart.data.datasets[0].backgroundColor = labels.map(function (_, i) {
            return i === active ? '#00ff88' : 'rgba(0, 240, 255, 0.55)';
          });
          chart.update();
        });
      }
    });
  }

  function initVehiclesChart() {
    var canvas = document.getElementById('vehiclesClassChart');
    if (!canvas) return;
    loadChartJs().then(function (Chart) {
      if (!Chart) return;
      new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['SUVs & Pickups', 'Muscle', 'Sports', 'Super', 'Boats & Airboats', 'Aircraft', 'Motorcycles'],
          datasets: [
            {
              label: 'Cataloged Models',
              data: [6, 7, 6, 3, 4, 4, 3],
              backgroundColor: 'rgba(0, 240, 255, 0.72)',
              borderColor: '#00f0ff',
              borderWidth: 1.5,
              borderRadius: 6
            },
            {
              label: 'Typical Trunk Bag Slots',
              data: [6, 4, 2, 2, 2, 4, 0],
              backgroundColor: 'rgba(255, 153, 0, 0.78)',
              borderColor: '#ff9900',
              borderWidth: 1.5,
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#e2e8f0', font: { size: 12, weight: 'bold' } } }
          },
          scales: {
            x: { ticks: { color: '#e2e8f0' }, grid: { display: false } },
            y: {
              beginAtZero: true,
              ticks: { color: '#94a3b8', stepSize: 2 },
              grid: { color: 'rgba(148, 163, 184, 0.14)' }
            }
          }
        }
      });
    });
  }

  function initCompletionChart() {
    var canvas = document.getElementById('completionDoughnutChart');
    if (!canvas) return;
    loadChartJs().then(function (Chart) {
      if (!Chart) return;
      function readCounts() {
        var total = document.querySelectorAll('input[type="checkbox"][data-ct-id], input.ct-check, .ct-pillar-check').length;
        var done = document.querySelectorAll('input[type="checkbox"][data-ct-id]:checked, input.ct-check:checked, .ct-pillar-check:checked').length;
        if (!total && global.GTA6Progress && typeof global.GTA6Progress.getSummary === 'function') {
          var s = global.GTA6Progress.getSummary();
          done = (s.heists || 0) + (s.slots || 0) + (s.pins || 0);
          total = Math.max(35, done + 10);
        }
        return { done: done, left: Math.max(0, (total || 35) - done), total: total || 35 };
      }
      var init = readCounts();
      var chart = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: ['Completed Milestones', 'Remaining for 100%'],
          datasets: [{
            data: [init.done, init.left],
            backgroundColor: ['#00ff88', 'rgba(148, 163, 184, 0.22)'],
            borderColor: ['#00ff88', 'rgba(148, 163, 184, 0.35)'],
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: { position: 'bottom', labels: { color: '#e2e8f0', font: { size: 12, weight: 'bold' } } }
          }
        }
      });

      function sync(celebrate) {
        var c = readCounts();
        chart.data.datasets[0].data = [c.done, c.left];
        chart.update();
        if (celebrate && c.done > 0) loadConfetti();
      }
      document.addEventListener('change', function (e) {
        if (e.target && e.target.type === 'checkbox') sync(e.target.checked);
      });
      global.addEventListener('gta6-progress-updated', function () { sync(false); });
    });
  }

  function initAll() {
    initHeistPlannerChart();
    initVehiclesChart();
    initCompletionChart();
  }

  global.LeonidaCharts = { init: initAll, celebrate: loadConfetti };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})(window);
