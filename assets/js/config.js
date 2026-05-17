/**
 * eFarm — Configuration Centrale
 * config.js · Module 1
 *
 * Ce fichier centralise toutes les constantes de l'application :
 * - URL de l'API Django
 * - Clés localStorage
 * - Endpoints par module
 */

'use strict';

const EFarmConfig = {

  /* ── API ── */
  API_BASE_URL: 'http://127.0.0.1:8000',
  API_TIMEOUT: 15000,          // ms
  API_VERSION: 'v1',

  /* ── Auth & Storage ── */
  TOKEN_KEY:        'efarm_token',
  REFRESH_KEY:      'efarm_refresh',
  USER_KEY:         'efarm_user',
  SIDEBAR_KEY:      'efarm_sidebar_collapsed',
  THEME_KEY:        'efarm_theme',

  /* ── Pagination ── */
  DEFAULT_PAGE_SIZE: 25,

  /* ── DataTables ── */
  DT_LANGUAGE: {
    url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/fr-FR.json'
  },

  /* ══════════════════════════════════════
     ENDPOINTS — Groupés par module
  ══════════════════════════════════════ */
  ENDPOINTS: {

    /* Auth (Djoser) */
    AUTH: {
      USERS:                   '/auth/users/',
      USERS_ME:                '/auth/users/me/',
      USERS_ACTIVATION:        '/auth/users/activation/',
      USERS_RESEND_ACTIVATION: '/auth/users/resend_activation/',
      USERS_RESET_PASSWORD:    '/auth/users/reset_password/',
      USERS_RESET_PWD_CONFIRM: '/auth/users/reset_password_confirm/',
      USERS_RESET_USERNAME:    '/auth/users/reset_username/',
      USERS_RESET_USR_CONFIRM: '/auth/users/reset_username_confirm/',
      USERS_SET_PASSWORD:      '/auth/users/set_password/',
      USERS_SET_USERNAME:      '/auth/users/set_username/',
      USERS_BY_ID:             '/auth/users/{id}/',
    },

    /* Users & Roles */
    USERS: {
      LIST:                    '/users/',
      BY_ID:                   '/users/{id}/',
      LOGIN:                   '/users/login/',
      LOGOUT:                  '/users/logout/',
      GENERATE_USERNAME:       '/users/generate-username',
      ASSIGN_OWNER:            '/users/assign-farm-owner/',
      ASSIGN_MANAGER:          '/users/assign-farm-manager/',
      ASSIGN_ASST_MANAGER:     '/users/assign-assistant-farm-manager/',
      ASSIGN_TEAM_LEADER:      '/users/assign-team-leader/',
      ASSIGN_FARM_WORKER:      '/users/assign-farm-worker/',
      DISMISS_OWNER:           '/users/dismiss-farm-owner/',
      DISMISS_MANAGER:         '/users/dismiss-farm-manager/',
      DISMISS_ASST_MANAGER:    '/users/dismiss-assistant-farm-manager/',
      DISMISS_TEAM_LEADER:     '/users/dismiss-team-leader/',
      DISMISS_FARM_WORKER:     '/users/dismiss-farm-worker/',
    },

    /* Dairy Dashboard */
    DAIRY_DASHBOARD: {
      TOTAL_COWS:              '/dairy/admin/dashboard/total-alive-cows',
      FEMALE_COWS:             '/dairy/admin/dashboard/total-alive-female-cows',
      MALE_COWS:               '/dairy/admin/dashboard/total-alive-male-cows',
      PREGNANT_COWS:           '/dairy/admin/dashboard/pregnant-cows',
      LACTATING_COWS:          '/dairy/admin/dashboard/lactating-cows',
      MILKED_COWS:             '/dairy/admin/dashboard/milked-cows',
      DAILY_MILK_PRODUCTION:   '/dairy/admin/dashboard/daily-milk-production',
      WEEKLY_MILK_CHART:       '/dairy/admin/dashboard/weekly-milk-chart-data',
    },

    /* Dairy — Module 2 */
    DAIRY: {
      COWS:                    '/dairy/cows/',
      COW_BY_ID:               '/dairy/cows/{id}/',
      COW_BREEDS:              '/dairy/cow-breeds/',
      COW_BREED_BY_ID:         '/dairy/cow-breeds/{id}/',
      BARNS:                   '/dairy/barns/',
      BARN_BY_ID:              '/dairy/barns/{id}/',
      COW_PENS:                '/dairy/cow-pens/',
      COW_PEN_BY_ID:           '/dairy/cow-pens/{id}/',
      COW_IN_BARN_MOVEMENTS:   '/dairy/cow-in-barn-movements/',
      BARN_MOVEMENT_BY_ID:     '/dairy/cow-in-barn-movements/{id}/',
      COW_IN_PEN_MOVEMENTS:    '/dairy/cow-in-pen-movements/',
      PEN_MOVEMENT_BY_ID:      '/dairy/cow-in-pen-movements/{id}/',
    },

    /* Dairy Records — Module 3 */
    DAIRY_RECORDS: {
      MILK:                    '/dairy/milk-records/',
      MILK_BY_ID:              '/dairy/milk-records/{id}/',
      WEIGHT:                  '/dairy/weight-records/',
      WEIGHT_BY_ID:            '/dairy/weight-records/{id}/',
      HEAT:                    '/dairy/heat-records/',
      HEAT_BY_ID:              '/dairy/heat-records/{id}/',
      INSEMINATION:            '/dairy/insemination-records/',
      INSEMINATION_BY_ID:      '/dairy/insemination-records/{id}/',
      INSEMINATOR:             '/dairy/inseminator-records/',
      INSEMINATOR_BY_ID:       '/dairy/inseminator-records/{id}/',
      PREGNANCY:               '/dairy/pregnancy-records/',
      PREGNANCY_BY_ID:         '/dairy/pregnancy-records/{id}/',
      LACTATION:               '/dairy/lactation-records/',
      LACTATION_BY_ID:         '/dairy/lactation-records/{id}/',
      QUARANTINE:              '/dairy/quarantine-records/',
      QUARANTINE_BY_ID:        '/dairy/quarantine-records/{id}/',
      CULLING:                 '/dairy/culling-records/',
      CULLING_BY_ID:           '/dairy/culling-records/{id}/',
    },

    /* Dairy Inventory — Module 4 (GET only) */
    DAIRY_INVENTORY: {
      MILK:                    '/dairy_inventory/milk/',
      MILK_BY_ID:              '/dairy_inventory/milk/{id}/',
      MILK_HISTORY:            '/dairy_inventory/milk-dairy_inventory-update-history/',
      MILK_HISTORY_BY_ID:      '/dairy_inventory/milk-dairy_inventory-update-history/{id}/',
      COWS:                    '/dairy_inventory/cows-inventory/',
      COWS_BY_ID:              '/dairy_inventory/cows-inventory/{id}/',
      COWS_HISTORY:            '/dairy_inventory/cows-inventory-history/',
      COWS_HISTORY_BY_ID:      '/dairy_inventory/cows-inventory-history/{id}/',
      BARN:                    '/dairy_inventory/barn-inventory-cows/',
      BARN_BY_ID:              '/dairy_inventory/barn-inventory-cows/{id}/',
      BARN_HISTORY:            '/dairy_inventory/barn-inventory-cows-history/',
      BARN_HISTORY_BY_ID:      '/dairy_inventory/barn-inventory-cows-history/{id}/',
      PEN:                     '/dairy_inventory/cows-pen-inventory/',
      PEN_BY_ID:               '/dairy_inventory/cows-pen-inventory/{id}/',
      PEN_HISTORY:             '/dairy_inventory/cows-pen-history/',
      PEN_HISTORY_BY_ID:       '/dairy_inventory/cows-pen-history/{id}/',
    },

    /* Poultry — Module 5 */
    POULTRY: {
      FLOCKS:                  '/poultry/flocks/',
      FLOCK_BY_ID:             '/poultry/flocks/{id}/',
      FLOCK_BREEDS:            '/poultry/flock-breeds/',
      FLOCK_BREED_BY_ID:       '/poultry/flock-breeds/{id}/',
      FLOCK_BREED_INFO:        '/poultry/flock-breed-information/',
      FLOCK_BREED_INFO_BY_ID:  '/poultry/flock-breed-information/{id}/',
      FLOCK_HISTORIES:         '/poultry/flock-histories/',
      FLOCK_HISTORY_BY_ID:     '/poultry/flock-histories/{id}/',
      HOUSING:                 '/poultry/housing-structures/',
      HOUSING_BY_ID:           '/poultry/housing-structures/{id}/',
      FLOCK_SOURCES:           '/poultry/flock-sources/',
      FLOCK_SOURCE_BY_ID:      '/poultry/flock-sources/{id}/',
      EGG_COLLECTION:          '/poultry/egg-collection/',
      EGG_COLLECTION_BY_ID:    '/poultry/egg-collection/{id}/',
      FLOCK_MOVEMENTS:         '/poultry/flock-movements/',
      FLOCK_MOVEMENT_BY_ID:    '/poultry/flock-movements/{id}/',
      FLOCK_INSPECTION:        '/poultry/flock-inspection-records/',
      FLOCK_INSPECTION_BY_ID:  '/poultry/flock-inspection-records/{id}/',
    },

    /* Poultry Inventory — Module 6 (GET only) */
    POULTRY_INVENTORY: {
      INVENTORIES:             '/poultry_inventory/flock-inventories/',
      INVENTORY_BY_ID:         '/poultry_inventory/flock-inventories/{id}/',
      HISTORIES:               '/poultry_inventory/flock-inventory-histories/',
      HISTORY_BY_ID:           '/poultry_inventory/flock-inventory-histories/{id}/',
    },
  },

  /* ── Helper: build URL with ID ── */
  url(endpoint, id = null) {
    const base = this.API_BASE_URL + endpoint;
    return id ? base.replace('{id}', id) : base;
  },

  /* ── Helper: get auth headers ── */
  authHeaders() {
    const token = localStorage.getItem(this.TOKEN_KEY);
    return token
      ? { 'Authorization': `Token ${token}`, 'Content-Type': 'application/json' }
      : { 'Content-Type': 'application/json' };
  },

  /* ── Helper: is authenticated ── */
  isAuthenticated() {
    return !!localStorage.getItem(this.TOKEN_KEY);
  },

  /* ── Current user from storage ── */
  getCurrentUser() {
    const u = localStorage.getItem(this.USER_KEY);
    return u ? JSON.parse(u) : null;
  },
};

/* Freeze to prevent accidental mutation */
Object.freeze(EFarmConfig.ENDPOINTS);
