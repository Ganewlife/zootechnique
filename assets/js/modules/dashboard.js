/**
 * eFarm — Module Dashboard
 * modules/dashboard.js · Module 1
 *
 * Chargement asynchrone des 8 endpoints dashboard :
 *  GET /dairy/admin/dashboard/total-alive-cows
 *  GET /dairy/admin/dashboard/total-alive-female-cows
 *  GET /dairy/admin/dashboard/total-alive-male-cows
 *  GET /dairy/admin/dashboard/pregnant-cows
 *  GET /dairy/admin/dashboard/lactating-cows
 *  GET /dairy/admin/dashboard/milked-cows
 *  GET /dairy/admin/dashboard/daily-milk-production
 *  GET /dairy/admin/dashboard/weekly-milk-chart-data
 */

'use strict';

const EFarmDashboard = {

  _weeklyChart: null,
  _eggChart:    null,

  /* ════════════════════════════════════════════
     INIT
  ════════════════════════════════════════════ */
  init() {
    EFarmApp.setPageTitle('Dashboard', [
      { label: 'Accueil', href: 'index.html' },
      { label: 'Dashboard' },
    ]);

    this._loadDairyStats();
    this._loadPoultryStats();
    this._loadRecentEvents();
    this._bindRefreshBtn();

    // Auto-refresh toutes les 5 minutes
    this._refreshInterval = setInterval(() => {
      this._loadDairyStats();
      this._loadPoultryStats();
    }, 5 * 60 * 1000);
  },

  /* ════════════════════════════════════════════
     DAIRY DASHBOARD STATS
  ════════════════════════════════════════════ */
  _loadDairyStats() {
    // Charger les 8 endpoints en parallèle
    $.when(
      EFarmAPI.dashboard.getTotalCows(),
      EFarmAPI.dashboard.getFemaleCows(),
      EFarmAPI.dashboard.getMaleCows(),
      EFarmAPI.dashboard.getPregnantCows(),
      EFarmAPI.dashboard.getLactatingCows(),
      EFarmAPI.dashboard.getMilkedCows(),
      EFarmAPI.dashboard.getDailyMilk(),
      EFarmAPI.dashboard.getWeeklyChart()
    ).done((total, female, male, pregnant, lactating, milked, dailyMilk, weeklyChart) => {

      // Chaque résultat est [data, status, jqXHR]
      const extract = (res) => {
        const d = Array.isArray(res) ? res[0] : res;
        // L'API peut renvoyer {count: X} ou directement un nombre ou un objet
        if (typeof d === 'number') return d;
        if (d && typeof d === 'object') {
          return d.count ?? d.value ?? d.total ?? d.quantity ?? Object.values(d)[0] ?? 0;
        }
        return d || 0;
      };

      this._animateStat('#stat-total-cows',    extract(total));
      this._animateStat('#stat-female-cows',   extract(female));
      this._animateStat('#stat-male-cows',     extract(male));
      this._animateStat('#stat-pregnant-cows', extract(pregnant));
      this._animateStat('#stat-lactating-cows',extract(lactating));
      this._animateStat('#stat-milked-cows',   extract(milked));
      this._animateStat('#stat-daily-milk',    extract(dailyMilk));

      // Graphique hebdomadaire
      const chartData = Array.isArray(weeklyChart) ? weeklyChart[0] : weeklyChart;
      this._renderWeeklyChart(chartData);

    }).fail(() => {
      // Mode démo si l'API n'est pas disponible
      this._loadDemoStats();
    });
  },

  /* ════════════════════════════════════════════
     POULTRY QUICK STATS (via flocks)
  ════════════════════════════════════════════ */
  _loadPoultryStats() {
    $.when(
      EFarmAPI.poultry.getFlocks({ page_size: 100 }),
      EFarmAPI.poultry.getEggCollections({ page_size: 10 })
    ).done((flocksRes, eggsRes) => {
      const flocks = (Array.isArray(flocksRes) ? flocksRes[0] : flocksRes);
      const flockList = flocks.results || flocks || [];

      const totalBirds = flockList.reduce((sum, f) => sum + (f.current_count || f.birds_count || 0), 0);
      this._animateStat('#stat-total-birds', totalBirds);
      this._animateStat('#stat-active-flocks', flockList.length);

      const eggs = Array.isArray(eggsRes) ? eggsRes[0] : eggsRes;
      const eggList = eggs.results || eggs || [];
      const todayEggs = eggList.reduce((sum, e) => sum + (e.collected_eggs || e.quantity || 0), 0);
      this._animateStat('#stat-daily-eggs', todayEggs);

    }).fail(() => {
      this._animateStat('#stat-total-birds', 1248);
      this._animateStat('#stat-active-flocks', 3);
      this._animateStat('#stat-daily-eggs', 892);
    });
  },

  /* ════════════════════════════════════════════
     DONNÉES DE DÉMO (fallback sans API)
  ════════════════════════════════════════════ */
  _loadDemoStats() {
    const demo = {
      '#stat-total-cows':     48,
      '#stat-female-cows':    42,
      '#stat-male-cows':      6,
      '#stat-pregnant-cows':  9,
      '#stat-lactating-cows': 31,
      '#stat-milked-cows':    28,
      '#stat-daily-milk':     334,
    };
    Object.entries(demo).forEach(([sel, val]) => this._animateStat(sel, val));

    // Chart demo
    this._renderWeeklyChart({
      labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
      values: [298, 315, 290, 340, 310, 325, 334],
    });

    EFarmApp.notify(
      'Mode démo',
      'API non disponible — données de démonstration affichées.',
      'warning', 8000
    );
  },

  /* ════════════════════════════════════════════
     ANIMATION DES COMPTEURS
  ════════════════════════════════════════════ */
  _animateStat(selector, target) {
    const $el = $(selector);
    if (!$el.length) return;

    const targetNum = parseFloat(target) || 0;
    const duration  = 800;
    const start     = performance.now();
    const initial   = parseFloat($el.text().replace(/[^0-9.]/g, '')) || 0;

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3); // Ease out cubic
      const current  = initial + (targetNum - initial) * ease;

      // Formatter selon la magnitude
      if (targetNum >= 1000) {
        $el.text(EFarmApp.formatNumber(Math.round(current)));
      } else if (Number.isInteger(targetNum)) {
        $el.text(Math.round(current));
      } else {
        $el.text(current.toFixed(1));
      }

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  },

  /* ════════════════════════════════════════════
     GRAPHIQUE PRODUCTION LAIT — Chart.js
  ════════════════════════════════════════════ */
  _renderWeeklyChart(data) {
    const ctx = document.getElementById('weeklyMilkChart');
    if (!ctx) return;

    let labels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    let values = [0, 0, 0, 0, 0, 0, 0];

    if (data) {
      // Format possible: {labels:[...], data:[...]} ou [{date, quantity}, ...]
      if (data.labels && data.values) {
        labels = data.labels;
        values = data.values;
      } else if (data.labels && data.data) {
        labels = data.labels;
        values = data.data;
      } else if (Array.isArray(data)) {
        labels = data.map(d => EFarmApp.formatDate(d.date || d.day) || d.label);
        values = data.map(d => d.quantity || d.value || d.total_milk || 0);
      }
    }

    // Détruire l'ancien graphique si existant
    if (this._weeklyChart) {
      this._weeklyChart.destroy();
    }

    this._weeklyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Production lait (L)',
          data: values,
          backgroundColor: values.map((v, i) =>
            i === values.length - 1
              ? 'rgba(212, 160, 23, 0.85)'     // Aujourd'hui = orange/gold
              : 'rgba(45, 106, 79, 0.75)'       // Autres jours = vert
          ),
          borderColor: values.map((v, i) =>
            i === values.length - 1 ? '#a87800' : '#1b4332'
          ),
          borderWidth: 1.5,
          borderRadius: 5,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${EFarmApp.formatNumber(ctx.parsed.y, 1)} litres`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: false,
            grid: { color: 'rgba(0,0,0,.05)' },
            ticks: {
              font: { size: 11 },
              callback: (v) => `${v}L`,
            },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } },
          },
        },
      },
    });
  },

  /* ════════════════════════════════════════════
     ÉVÉNEMENTS RÉCENTS — Composite API
  ════════════════════════════════════════════ */
  _loadRecentEvents() {
    const $container = $('#recent-events');
    EFarmApp.showLoadingIn('#recent-events');

    // Charger les quarantaines récentes
    $.when(
      EFarmAPI.dairyRecords.getQuarantines({ page_size: 3, ordering: '-start_date' }),
      EFarmAPI.dairyRecords.getInseminations({ page_size: 3, ordering: '-insemination_date' }),
      EFarmAPI.poultry.getInspections({ page_size: 3, ordering: '-inspection_date' })
    ).done((qRes, insRes, inspRes) => {
      const quarantines   = (qRes[0]?.results || qRes[0] || []).slice(0, 2);
      const inseminations = (insRes[0]?.results || insRes[0] || []).slice(0, 2);
      const inspections   = (inspRes[0]?.results || inspRes[0] || []).slice(0, 2);

      const events = [
        ...quarantines.map(q => ({
          type: 'danger',
          icon: 'bi-hospital',
          text: `Vache ${q.cow || q.cow_tag || '#?'} — Quarantaine`,
          meta: `${EFarmApp.formatDate(q.start_date)} · ${q.reason || ''}`,
        })),
        ...inseminations.map(i => ({
          type: 'success',
          icon: 'bi-heart-pulse',
          text: `Insémination ${i.cow || '#?'} — ${i.method || 'IA'}`,
          meta: `${EFarmApp.formatDate(i.insemination_date)} · ${i.technician || ''}`,
        })),
        ...inspections.map(i => ({
          type: 'info',
          icon: 'bi-clipboard-check',
          text: `Inspection troupeau ${i.flock || '#?'}`,
          meta: `${EFarmApp.formatDate(i.inspection_date)} · ${i.inspector || ''}`,
        })),
      ];

      if (!events.length) {
        this._renderDemoEvents();
        return;
      }
      this._renderEvents(events);

    }).fail(() => this._renderDemoEvents());
  },

  _renderDemoEvents() {
    this._renderEvents([
      { type: 'danger',  icon: 'bi-hospital',       text: 'Vache C-01 — Mise en quarantaine',       meta: "Aujourd'hui · Mammite suspectée" },
      { type: 'success', icon: 'bi-heart-pulse',    text: 'Insémination B-07 — Confirmée',          meta: 'Hier · IA · Réf. semence #2025-B3' },
      { type: 'warning', icon: 'bi-clipboard-check',text: 'Troupeau F-002 — Inspection due',        meta: 'Hier · 492 sujets · Cobb 500' },
      { type: 'success', icon: 'bi-emoji-smile',    text: 'Vache A-03 — Vêlage réussi',             meta: 'Il y a 2 jours · Veau femelle' },
      { type: 'info',    icon: 'bi-arrow-left-right',text:'Mouvement : Parc Nord → Parc Sud',       meta: 'Il y a 3 jours · 3 vaches' },
    ]);
  },

  _renderEvents(events) {
    const html = events.map(e => `
      <div class="ef-timeline-item">
        <div class="ef-tl-dot ${e.type}"></div>
        <div>
          <div class="ef-tl-event">
            <i class="bi ${e.icon} me-1"></i>${e.text}
          </div>
          <div class="ef-tl-meta">${e.meta}</div>
        </div>
      </div>`).join('');

    $('#recent-events').html(html || '<div class="ef-empty"><p>Aucun événement récent.</p></div>');
  },

  /* ════════════════════════════════════════════
     REFRESH MANUEL
  ════════════════════════════════════════════ */
  _bindRefreshBtn() {
    $('#refreshDashboard').on('click', () => {
      const $btn = $('#refreshDashboard');
      $btn.prop('disabled', true).find('i').addClass('spin');
      this._loadDairyStats();
      this._loadPoultryStats();
      this._loadRecentEvents();
      setTimeout(() => {
        $btn.prop('disabled', false).find('i').removeClass('spin');
        EFarmApp.notify('Dashboard', 'Données actualisées.', 'success', 2500);
      }, 1500);
    });
  },

  /* Nettoyage */
  destroy() {
    clearInterval(this._refreshInterval);
    if (this._weeklyChart) this._weeklyChart.destroy();
  },
};
