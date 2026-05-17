/**
 * eFarm — Application Controller
 * app.js · Module 1
 *
 * Point d'entrée principal :
 * - Initialisation globale
 * - Gestion sidebar (collapse/expand, mobile)
 * - Système de notifications (toast)
 * - Loader global
 * - Helpers UI partagés
 * - Gestion des onglets de navigation
 */

'use strict';

const EFarmApp = {

  /* Cache des données en cours de chargement (par page) */
  _cache: {},

  /* ════════════════════════════════════════════
     INIT GLOBAL — appelé sur chaque page
  ════════════════════════════════════════════ */
  init() {
    this._initSidebar();
    this._initTopbar();
    this._initTooltips();
    this._initTheme();
    EFarmAuth.init();
    EFarmAuth.populateUserUI();

    // Marquer l'item actif dans la sidebar
    this._setActiveSidebarItem();

    // Animer le contenu de la page
    $('#page-content').addClass('fade-in-up');

    console.info('eFarm App initialized ✓');
  },

  /* Init pour pages Auth uniquement (sans sidebar) */
  initAuth() {
    EFarmAuth.init();
    this._initTooltips();
  },

  /* ════════════════════════════════════════════
     SIDEBAR
  ════════════════════════════════════════════ */
  _initSidebar() {
    // Restaurer état depuis localStorage
    const collapsed = localStorage.getItem(EFarmConfig.SIDEBAR_KEY) === 'true';
    if (collapsed) this._collapseSidebar(false);

    // Toggle desktop
    $('#sidebar-toggle').on('click', () => {
      const isCollapsed = $('#sidebar').hasClass('collapsed');
      if (isCollapsed) {
        this._expandSidebar();
      } else {
        this._collapseSidebar();
      }
    });

    // Toggle mobile
    $('#mobile-sidebar-toggle').on('click', () => {
      $('#sidebar').toggleClass('mobile-open');
      $('#sidebar-overlay').toggleClass('active');
    });

    // Fermer via overlay
    $('#sidebar-overlay').on('click', () => {
      $('#sidebar').removeClass('mobile-open');
      $('#sidebar-overlay').removeClass('active');
    });

    // Fermer sur resize vers desktop
    $(window).on('resize', () => {
      if (window.innerWidth >= 992) {
        $('#sidebar').removeClass('mobile-open');
        $('#sidebar-overlay').removeClass('active');
      }
    });

    // Sous-menus accordion
    $('#sidebar .nav-link[data-bs-toggle="collapse"]').on('click', function () {
      const expanded = $(this).attr('aria-expanded') === 'true';
      // Fermer les autres sous-menus ouverts
      $('#sidebar .nav-link[data-bs-toggle="collapse"]').not(this).each(function () {
        const target = $(this).attr('data-bs-target');
        $(target).collapse('hide');
      });
    });
  },

  _collapseSidebar(save = true) {
    $('#sidebar').addClass('collapsed');
    $('#main-wrapper').addClass('sidebar-collapsed');
    if (save) localStorage.setItem(EFarmConfig.SIDEBAR_KEY, 'true');
  },

  _expandSidebar(save = true) {
    $('#sidebar').removeClass('collapsed');
    $('#main-wrapper').removeClass('sidebar-collapsed');
    if (save) localStorage.setItem(EFarmConfig.SIDEBAR_KEY, 'false');
  },

  _setActiveSidebarItem() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    $('#sidebar .nav-link').each(function () {
      const href = $(this).attr('href') || '';
      if (href && href !== '#' && currentPage.includes(href.replace('../', '').split('?')[0])) {
        $(this).addClass('active');
        // Ouvrir le sous-menu parent si nécessaire
        $(this).closest('.collapse').addClass('show');
        $(this).closest('.collapse').prev('.nav-link').attr('aria-expanded', 'true');
      }
    });
  },

  /* ════════════════════════════════════════════
     TOPBAR
  ════════════════════════════════════════════ */
  _initTopbar() {
    // Recherche globale
    $('#globalSearch').on('input', this._debounce(function () {
      const query = $(this).val().trim();
      if (query.length >= 2) {
        EFarmApp._performGlobalSearch(query);
      }
    }, 400));

    // Raccourci clavier Ctrl+K pour la recherche
    $(document).on('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        $('#globalSearch').focus().select();
      }
    });
  },

  _performGlobalSearch(query) {
    // Recherche basique dans vaches et troupeaux
    // Peut être étendu selon les besoins
    console.log('Search:', query);
  },

  /* ════════════════════════════════════════════
     NOTIFICATIONS — Toast Bootstrap
  ════════════════════════════════════════════ */
  /**
   * @param {string} title   - Titre du toast
   * @param {string} message - Corps du message (HTML accepté)
   * @param {string} type    - 'success' | 'danger' | 'warning' | 'info'
   * @param {number} delay   - Durée en ms (0 = permanent)
   */
  notify(title, message, type = 'info', delay = 5000) {
    const icons = {
      success: 'bi-check-circle-fill',
      danger:  'bi-exclamation-circle-fill',
      warning: 'bi-exclamation-triangle-fill',
      info:    'bi-info-circle-fill',
    };
    const colors = {
      success: 'var(--ef-success)',
      danger:  'var(--ef-danger)',
      warning: 'var(--ef-accent)',
      info:    'var(--ef-info)',
    };

    const id = 'toast_' + Date.now();
    const html = `
      <div id="${id}" class="toast align-items-center border-0 shadow" role="alert" aria-live="assertive"
           style="min-width:300px; max-width:380px;">
        <div class="d-flex">
          <div class="toast-body d-flex align-items-start gap-2">
            <i class="bi ${icons[type] || icons.info} mt-1 flex-shrink-0"
               style="color:${colors[type] || colors.info}; font-size:1rem;"></i>
            <div>
              <div style="font-weight:600; font-size:.85rem; color:var(--ef-gray-900);">${title}</div>
              <div style="font-size:.8rem; color:var(--ef-gray-700); margin-top:2px;">${message}</div>
            </div>
          </div>
          <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>`;

    // Créer le container si inexistant
    if (!$('#toast-container').length) {
      $('body').append(`
        <div id="toast-container" class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index:9999;"></div>
      `);
    }

    $('#toast-container').append(html);
    const $toast = $(`#${id}`);
    const toastEl = new bootstrap.Toast($toast[0], { delay: delay || 5000, autohide: delay !== 0 });
    toastEl.show();

    $toast.on('hidden.bs.toast', () => $toast.remove());
  },

  /* ════════════════════════════════════════════
     LOADER GLOBAL
  ════════════════════════════════════════════ */
  showLoader() {
    $('#page-loader').addClass('active');
  },

  hideLoader() {
    $('#page-loader').removeClass('active');
  },

  /* ════════════════════════════════════════════
     DIALOGUE DE CONFIRMATION
  ════════════════════════════════════════════ */
  /**
   * @param {string}   title      - Titre du modal
   * @param {string}   message    - Corps du message
   * @param {Function} onConfirm  - Callback si confirmé
   * @param {string}   confirmLabel
   * @param {string}   confirmClass
   */
  confirm(title, message, onConfirm, confirmLabel = 'Confirmer', confirmClass = 'btn-danger') {
    const modalId = 'ef-confirm-modal';
    $(`#${modalId}`).remove();

    const html = `
      <div class="modal fade" id="${modalId}" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                <i class="bi bi-exclamation-triangle me-2 text-warning"></i>${title}
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <p class="mb-0">${message}</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
              <button type="button" class="btn ${confirmClass}" id="${modalId}-confirm">${confirmLabel}</button>
            </div>
          </div>
        </div>
      </div>`;

    $('body').append(html);
    const modal = new bootstrap.Modal(`#${modalId}`);
    modal.show();

    $(`#${modalId}-confirm`).one('click', () => {
      modal.hide();
      onConfirm();
    });

    $(`#${modalId}`).on('hidden.bs.modal', () => $(`#${modalId}`).remove());
  },

  /* ════════════════════════════════════════════
     TOOLTIPS BOOTSTRAP
  ════════════════════════════════════════════ */
  _initTooltips() {
    $('[data-bs-toggle="tooltip"]').each(function () {
      new bootstrap.Tooltip(this, { trigger: 'hover' });
    });
  },

  /* ════════════════════════════════════════════
     THÈME (dark/light — future ready)
  ════════════════════════════════════════════ */
  _initTheme() {
    const theme = localStorage.getItem(EFarmConfig.THEME_KEY) || 'light';
    $('html').attr('data-bs-theme', theme);

    $('#themeToggle').on('click', () => {
      const current = $('html').attr('data-bs-theme');
      const next    = current === 'dark' ? 'light' : 'dark';
      $('html').attr('data-bs-theme', next);
      localStorage.setItem(EFarmConfig.THEME_KEY, next);
      $('#themeToggle i').toggleClass('bi-moon bi-sun');
    });
  },

  /* ════════════════════════════════════════════
     HELPERS UI
  ════════════════════════════════════════════ */

  /* Mettre à jour le titre de la page */
  setPageTitle(title, breadcrumbs = []) {
    document.title = `${title} — eFarm`;
    $('#page-title').text(title);
    if (breadcrumbs.length) {
      const items = breadcrumbs.map((b, i) => {
        if (i === breadcrumbs.length - 1) {
          return `<li class="breadcrumb-item active">${b.label}</li>`;
        }
        return `<li class="breadcrumb-item"><a href="${b.href || '#'}">${b.label}</a></li>`;
      }).join('');
      $('#page-breadcrumb').html(`<ol class="breadcrumb">${items}</ol>`);
    }
  },

  /* Afficher état vide dans un container */
  showEmpty(selector, icon = '📂', title = 'Aucune donnée', text = 'Commencez par ajouter un enregistrement.') {
    $(selector).html(`
      <div class="ef-empty">
        <div class="ef-empty-icon">${icon}</div>
        <div class="ef-empty-title">${title}</div>
        <p class="ef-empty-text">${text}</p>
      </div>`);
  },

  /* Afficher spinner de chargement */
  showLoadingIn(selector, message = 'Chargement...') {
    $(selector).html(`
      <div class="ef-loading">
        <div class="spinner-border" role="status"></div>
        <span class="text-muted">${message}</span>
      </div>`);
  },

  /* Formatter une date ISO en format lisible */
  formatDate(dateStr, withTime = false) {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      const opts = { year: 'numeric', month: '2-digit', day: '2-digit' };
      if (withTime) { opts.hour = '2-digit'; opts.minute = '2-digit'; }
      return d.toLocaleDateString('fr-FR', opts);
    } catch { return dateStr; }
  },

  /* Formatter un nombre avec séparateur de milliers */
  formatNumber(n, decimals = 0) {
    if (n === null || n === undefined) return '—';
    return Number(n).toLocaleString('fr-FR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  },

  /* Badge HTML selon statut */
  statusBadge(status, map) {
    const entry = map[status] || { class: 'ef-badge-muted', label: status };
    return `<span class="ef-badge ${entry.class}">${entry.label}</span>`;
  },

  /* Debounce */
  _debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  /* Initialiser DataTable avec options eFarm standard */
  initDataTable(selector, options = {}) {
    const defaults = {
      language:     EFarmConfig.DT_LANGUAGE,
      pageLength:   EFarmConfig.DEFAULT_PAGE_SIZE,
      responsive:   true,
      dom: '<"row align-items-center mb-3"<"col-sm-6"l><"col-sm-6 text-end"f>>t<"row align-items-center mt-3"<"col-sm-6"i><"col-sm-6"p>>',
      drawCallback() {
        EFarmApp._initTooltips();
      },
    };
    return $(selector).DataTable({ ...defaults, ...options });
  },

  /* Remplir un select depuis l'API */
  populateSelect(selector, data, valueKey, labelKey, placeholder = 'Sélectionner...') {
    const $sel = $(selector);
    $sel.empty().append(`<option value="">${placeholder}</option>`);
    data.forEach(item => {
      $sel.append(`<option value="${item[valueKey]}">${item[labelKey]}</option>`);
    });
  },

  /* Lire la valeur d'un formulaire en objet */
  serializeForm(formSelector) {
    const data = {};
    $(`${formSelector} [name]`).each(function () {
      const name = $(this).attr('name');
      const val  = $(this).val();
      if (name) data[name] = val === '' ? null : val;
    });
    return data;
  },

  /* Reset formulaire */
  resetForm(formSelector) {
    $(formSelector)[0]?.reset();
    $(`${formSelector} .is-invalid`).removeClass('is-invalid');
    $(`${formSelector} .invalid-feedback`).text('');
  },

  /* Afficher erreurs de validation dans un formulaire */
  showValidationErrors(formSelector, errors) {
    // Reset d'abord
    $(`${formSelector} .is-invalid`).removeClass('is-invalid');
    Object.entries(errors).forEach(([field, messages]) => {
      const $input = $(`${formSelector} [name="${field}"]`);
      if ($input.length) {
        $input.addClass('is-invalid');
        const msg = Array.isArray(messages) ? messages.join(' ') : messages;
        $input.siblings('.invalid-feedback').text(msg);
        // Créer le div si absent
        if (!$input.siblings('.invalid-feedback').length) {
          $input.after(`<div class="invalid-feedback">${msg}</div>`);
        }
      }
    });
  },

  /* Compter les alertes actives (quarantine, inspections dues...) */
  loadAlertCount() {
    // Afficher dans le badge de notification topbar
    // Cette logique est étendue dans chaque module
    $('#notifBadge').text('!');
  },
};

/* ════════════════════════════════════════════
   DOCUMENT READY — Point d'entrée
════════════════════════════════════════════ */
$(document).ready(function () {
  // Déterminer le type de page
  const page = document.body.dataset.page;

  if (page === 'auth') {
    EFarmApp.initAuth();
  } else {
    // Protéger la page
    if (!EFarmAuth.requireAuth()) return;
    EFarmApp.init();

    // Router : déclencher le module de la page courante
    switch (page) {
      case 'dashboard':         EFarmDashboard.init(); break;
      case 'dairy-cows':        EFarmDairy.initCows(); break;
      case 'dairy-barns':       EFarmDairy.initBarns(); break;
      case 'dairy-breeds':      EFarmDairy.initBreeds(); break;
      case 'dairy-movements':   EFarmDairy.initMovements(); break;
      case 'dairy-milk':        EFarmDairyRecords.initMilk(); break;
      case 'dairy-weight':      EFarmDairyRecords.initWeight(); break;
      case 'dairy-heat':        EFarmDairyRecords.initHeat(); break;
      case 'dairy-insemination':EFarmDairyRecords.initInsemination(); break;
      case 'dairy-inseminator': EFarmDairyRecords.initInseminator(); break;
      case 'dairy-pregnancy':   EFarmDairyRecords.initPregnancy(); break;
      case 'dairy-lactation':   EFarmDairyRecords.initLactation(); break;
      case 'dairy-quarantine':  EFarmDairyRecords.initQuarantine(); break;
      case 'dairy-culling':     EFarmDairyRecords.initCulling(); break;
      case 'dairy-inventory':   EFarmDairyInventory.init(); break;
      case 'poultry-flocks':    EFarmPoultry.initFlocks(); break;
      case 'poultry-housing':   EFarmPoultry.initHousing(); break;
      case 'poultry-eggs':      EFarmPoultry.initEggs(); break;
      case 'poultry-breeds':    EFarmPoultry.initBreeds(); break;
      case 'poultry-movements': EFarmPoultry.initMovements(); break;
      case 'poultry-inspection':EFarmPoultry.initInspections(); break;
      case 'poultry-sources':   EFarmPoultry.initSources(); break;
      case 'poultry-inventory': EFarmPoultryInventory.init(); break;
      case 'users':             EFarmUsers.initList(); break;
      case 'users-list':        EFarmUsers.initList(); break;
      case 'users-roles':       EFarmUsers.initRoles(); break;
      case 'roles':             EFarmUsers.initRoles(); break;
    }
  }
});
