/**
 * eFarm — Service API Générique
 * api.js · Module 1
 *
 * Couche d'abstraction pour tous les appels API vers Django REST Framework.
 * Utilise jQuery AJAX avec gestion unifiée des erreurs, auth, et loading.
 */

'use strict';

const EFarmAPI = {

  /* ════════════════════════════════════════════
     MÉTHODE PRINCIPALE — requête générique
  ════════════════════════════════════════════ */
  request(method, endpoint, data = null, options = {}) {
    const url = endpoint.startsWith('http')
      ? endpoint
      : EFarmConfig.API_BASE_URL + endpoint;

    const ajaxOptions = {
      url,
      method: method.toUpperCase(),
      headers: EFarmConfig.authHeaders(),
      contentType: 'application/json',
      dataType: 'json',
      timeout: EFarmConfig.API_TIMEOUT,
      ...options,
    };

    // Pour GET, les données deviennent des query params
    if (method.toUpperCase() === 'GET' && data) {
      ajaxOptions.data = data;
    } else if (data && method.toUpperCase() !== 'GET') {
      ajaxOptions.data = JSON.stringify(data);
    }

    // Afficher loader si demandé
    if (options.showLoader !== false) {
      EFarmApp.showLoader();
    }

    return $.ajax(ajaxOptions)
      .fail((xhr) => this._handleError(xhr, options))
      .always(() => {
        if (options.showLoader !== false) EFarmApp.hideLoader();
      });
  },

  /* ════════════════════════════════════════════
     MÉTHODES HTTP
  ════════════════════════════════════════════ */
  get(endpoint, params = {}, options = {}) {
    return this.request('GET', endpoint, params, options);
  },

  post(endpoint, data, options = {}) {
    return this.request('POST', endpoint, data, options);
  },

  put(endpoint, data, options = {}) {
    return this.request('PUT', endpoint, data, options);
  },

  patch(endpoint, data, options = {}) {
    return this.request('PATCH', endpoint, data, options);
  },

  delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, null, { ...options, dataType: 'text' });
  },

  /* ════════════════════════════════════════════
     GESTION D'ERREURS
  ════════════════════════════════════════════ */
  _handleError(xhr, options = {}) {
    if (options.silent) return;

    let message = 'Une erreur est survenue.';
    let title = 'Erreur';

    if (xhr.status === 0) {
      message = 'Impossible de joindre le serveur. Vérifiez que le backend Django tourne sur http://127.0.0.1:8000';
      title = 'Connexion impossible';
    } else if (xhr.status === 400) {
      const errors = xhr.responseJSON;
      if (errors) {
        const msgs = Object.entries(errors)
          .map(([k, v]) => `<strong>${k}</strong>: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join('<br>');
        message = msgs || 'Données invalides.';
      } else {
        message = 'Requête invalide (400).';
      }
      title = 'Données invalides';
    } else if (xhr.status === 401) {
      message = 'Session expirée. Veuillez vous reconnecter.';
      title = 'Non authentifié';
      EFarmAuth.logout();
      return;
    } else if (xhr.status === 403) {
      message = 'Vous n\'avez pas les permissions pour cette action.';
      title = 'Accès refusé';
    } else if (xhr.status === 404) {
      message = 'Ressource introuvable.';
      title = 'Non trouvé';
    } else if (xhr.status === 500) {
      message = 'Erreur interne du serveur Django.';
      title = 'Erreur serveur';
    } else if (xhr.status === 429) {
      message = 'Trop de requêtes. Attendez un moment.';
      title = 'Limite atteinte';
    }

    EFarmApp.notify(title, message, 'danger');
    console.error(`API Error [${xhr.status}]`, xhr.responseJSON || xhr.responseText);
  },

  /* ════════════════════════════════════════════
     ENDPOINTS SPÉCIFIQUES — Wrappers pratiques
  ════════════════════════════════════════════ */

  /* ── AUTH ── */
  auth: {
    login(credentials) {
      return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.LOGIN, credentials, { showLoader: true });
    },
    logout() {
      return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.LOGOUT, {});
    },
    register(data) {
      return EFarmAPI.post(EFarmConfig.ENDPOINTS.AUTH.USERS, data);
    },
    activate(data) {
      return EFarmAPI.post(EFarmConfig.ENDPOINTS.AUTH.USERS_ACTIVATION, data);
    },
    resetPassword(email) {
      return EFarmAPI.post(EFarmConfig.ENDPOINTS.AUTH.USERS_RESET_PASSWORD, { email });
    },
    setPassword(data) {
      return EFarmAPI.post(EFarmConfig.ENDPOINTS.AUTH.USERS_SET_PASSWORD, data);
    },
    generateUsername(firstName, lastName) {
      return EFarmAPI.post(
        EFarmConfig.ENDPOINTS.USERS.GENERATE_USERNAME,
        { first_name: firstName, last_name: lastName }
      );
    },
    getMe() {
      return EFarmAPI.get(EFarmConfig.ENDPOINTS.AUTH.USERS_ME, {}, { showLoader: false });
    },
  },

  /* ── DASHBOARD ── */
  dashboard: {
    getTotalCows()     { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_DASHBOARD.TOTAL_COWS, {}, { showLoader: false }); },
    getFemaleCows()    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_DASHBOARD.FEMALE_COWS, {}, { showLoader: false }); },
    getMaleCows()      { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_DASHBOARD.MALE_COWS, {}, { showLoader: false }); },
    getPregnantCows()  { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_DASHBOARD.PREGNANT_COWS, {}, { showLoader: false }); },
    getLactatingCows() { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_DASHBOARD.LACTATING_COWS, {}, { showLoader: false }); },
    getMilkedCows()    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_DASHBOARD.MILKED_COWS, {}, { showLoader: false }); },
    getDailyMilk()     { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_DASHBOARD.DAILY_MILK_PRODUCTION, {}, { showLoader: false }); },
    getWeeklyChart()   { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_DASHBOARD.WEEKLY_MILK_CHART, {}, { showLoader: false }); },

    /* Charge toutes les stats en parallèle */
    loadAll() {
      return $.when(
        this.getTotalCows(),
        this.getFemaleCows(),
        this.getMaleCows(),
        this.getPregnantCows(),
        this.getLactatingCows(),
        this.getMilkedCows(),
        this.getDailyMilk(),
        this.getWeeklyChart()
      );
    },
  },

  /* ── DAIRY — Vaches ── */
  dairy: {
    getCows(params = {})      { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY.COWS, params); },
    getCow(id)                { return EFarmAPI.get(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.COW_BY_ID, id)); },
    createCow(data)           { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY.COWS, data); },
    updateCow(id, data)       { return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.COW_BY_ID, id), data); },
    patchCow(id, data)        { return EFarmAPI.patch(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.COW_BY_ID, id), data); },
    deleteCow(id)             { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.COW_BY_ID, id)); },

    getBreeds(params = {})    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY.COW_BREEDS, params); },
    createBreed(data)         { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY.COW_BREEDS, data); },
    updateBreed(id, data)     { return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.COW_BREED_BY_ID, id), data); },
    deleteBreed(id)           { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.COW_BREED_BY_ID, id)); },

    getBarns(params = {})     { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY.BARNS, params); },
    createBarn(data)          { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY.BARNS, data); },
    updateBarn(id, data)      { return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.BARN_BY_ID, id), data); },
    deleteBarn(id)            { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.BARN_BY_ID, id)); },

    getPens(params = {})      { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY.COW_PENS, params); },
    createPen(data)           { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY.COW_PENS, data); },
    updatePen(id, data)       { return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.COW_PEN_BY_ID, id), data); },
    deletePen(id)             { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.COW_PEN_BY_ID, id)); },

    getBarnMovements(params)  { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY.COW_IN_BARN_MOVEMENTS, params); },
    getPenMovements(params)   { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY.COW_IN_PEN_MOVEMENTS, params); },
    createPenMovement(data)   { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY.COW_IN_PEN_MOVEMENTS, data); },
    updatePenMovement(id, data){ return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.PEN_MOVEMENT_BY_ID, id), data); },
    deletePenMovement(id)     { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY.PEN_MOVEMENT_BY_ID, id)); },
  },

  /* ── DAIRY RECORDS ── */
  dairyRecords: {
    getMilkRecords(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.MILK, params); },
    createMilkRecord(data)    { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.MILK, data); },
    updateMilkRecord(id, data){ return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.MILK_BY_ID, id), data); },
    deleteMilkRecord(id)      { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.MILK_BY_ID, id)); },

    getWeightRecords(params)  { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.WEIGHT, params); },
    createWeightRecord(data)  { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.WEIGHT, data); },
    deleteWeightRecord(id)    { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.WEIGHT_BY_ID, id)); },

    getHeatRecords(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.HEAT, params); },
    createHeatRecord(data)    { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.HEAT, data); },
    deleteHeatRecord(id)      { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.HEAT_BY_ID, id)); },

    getInseminations(params)  { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.INSEMINATION, params); },
    createInsemination(data)  { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.INSEMINATION, data); },
    deleteInsemination(id)    { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.INSEMINATION_BY_ID, id)); },

    getInseminators(params)   { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.INSEMINATOR, params); },
    createInseminator(data)   { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.INSEMINATOR, data); },
    deleteInseminator(id)     { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.INSEMINATOR_BY_ID, id)); },

    getPregnancies(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.PREGNANCY, params); },
    createPregnancy(data)     { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.PREGNANCY, data); },
    deletePregnancy(id)       { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.PREGNANCY_BY_ID, id)); },

    getLactations(params)     { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.LACTATION, params); },
    createLactation(data)     { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.LACTATION, data); },
    deleteLactation(id)       { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.LACTATION_BY_ID, id)); },

    getQuarantines(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.QUARANTINE, params); },
    createQuarantine(data)    { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.QUARANTINE, data); },
    deleteQuarantine(id)      { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.QUARANTINE_BY_ID, id)); },

    getCullingRecords(params) { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.CULLING, params); },
    createCullingRecord(data) { return EFarmAPI.post(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.CULLING, data); },
    deleteCullingRecord(id)   { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.DAIRY_RECORDS.CULLING_BY_ID, id)); },
  },

  /* ── DAIRY INVENTORY (GET only) ── */
  dairyInventory: {
    getMilk(params)           { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_INVENTORY.MILK, params); },
    getMilkHistory(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_INVENTORY.MILK_HISTORY, params); },
    getCows(params)           { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_INVENTORY.COWS, params); },
    getCowsHistory(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_INVENTORY.COWS_HISTORY, params); },
    getBarns(params)          { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_INVENTORY.BARN, params); },
    getBarnsHistory(params)   { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_INVENTORY.BARN_HISTORY, params); },
    getPens(params)           { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_INVENTORY.PEN, params); },
    getPensHistory(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.DAIRY_INVENTORY.PEN_HISTORY, params); },
  },

  /* ── POULTRY ── */
  poultry: {
    getFlocks(params)         { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.FLOCKS, params); },
    getFlock(id)              { return EFarmAPI.get(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_BY_ID, id)); },
    createFlock(data)         { return EFarmAPI.post(EFarmConfig.ENDPOINTS.POULTRY.FLOCKS, data); },
    updateFlock(id, data)     { return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_BY_ID, id), data); },
    deleteFlock(id)           { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_BY_ID, id)); },

    getBreeds(params)         { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_BREEDS, params); },
    createBreed(data)         { return EFarmAPI.post(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_BREEDS, data); },
    deleteBreed(id)           { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_BREED_BY_ID, id)); },

    getBreedInfo(params)      { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_BREED_INFO, params); },
    createBreedInfo(data)     { return EFarmAPI.post(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_BREED_INFO, data); },

    getHistories(params)      { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_HISTORIES, params); },

    getHousing(params)        { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.HOUSING, params); },
    createHousing(data)       { return EFarmAPI.post(EFarmConfig.ENDPOINTS.POULTRY.HOUSING, data); },
    updateHousing(id, data)   { return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.HOUSING_BY_ID, id), data); },
    deleteHousing(id)         { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.HOUSING_BY_ID, id)); },

    getSources(params)        { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_SOURCES, params); },
    createSource(data)        { return EFarmAPI.post(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_SOURCES, data); },
    deleteSource(id)          { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_SOURCE_BY_ID, id)); },

    getEggCollections(params) { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.EGG_COLLECTION, params); },
    createEggCollection(data) { return EFarmAPI.post(EFarmConfig.ENDPOINTS.POULTRY.EGG_COLLECTION, data); },
    deleteEggCollection(id)   { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.EGG_COLLECTION_BY_ID, id)); },

    getMovements(params)      { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_MOVEMENTS, params); },
    createMovement(data)      { return EFarmAPI.post(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_MOVEMENTS, data); },
    deleteMovement(id)        { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_MOVEMENT_BY_ID, id)); },

    getInspections(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_INSPECTION, params); },
    createInspection(data)    { return EFarmAPI.post(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_INSPECTION, data); },
    deleteInspection(id)      { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.POULTRY.FLOCK_INSPECTION_BY_ID, id)); },
  },

  /* ── POULTRY INVENTORY (GET only) ── */
  poultryInventory: {
    getInventories(params)    { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY_INVENTORY.INVENTORIES, params); },
    getHistories(params)      { return EFarmAPI.get(EFarmConfig.ENDPOINTS.POULTRY_INVENTORY.HISTORIES, params); },
  },

  /* ── USERS & ROLES ── */
  users: {
    getAll(params)            { return EFarmAPI.get(EFarmConfig.ENDPOINTS.USERS.LIST, params); },
    getById(id)               { return EFarmAPI.get(EFarmConfig.url(EFarmConfig.ENDPOINTS.USERS.BY_ID, id)); },
    create(data)              { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.LIST, data); },
    update(id, data)          { return EFarmAPI.put(EFarmConfig.url(EFarmConfig.ENDPOINTS.USERS.BY_ID, id), data); },
    delete(id)                { return EFarmAPI.delete(EFarmConfig.url(EFarmConfig.ENDPOINTS.USERS.BY_ID, id)); },
    assignOwner(data)         { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.ASSIGN_OWNER, { user_id: data }); },
    assignManager(data)       { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.ASSIGN_MANAGER, data); },
    assignAsstManager(data)   { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.ASSIGN_ASST_MANAGER, data); },
    assignTeamLeader(data)    { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.ASSIGN_TEAM_LEADER, data); },
    assignFarmWorker(data)    { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.ASSIGN_FARM_WORKER, data); },
    dismissManager(data)      { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.DISMISS_MANAGER, data); },
    dismissAsstManager(data)  { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.DISMISS_ASST_MANAGER, data); },
    dismissTeamLeader(data)   { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.DISMISS_TEAM_LEADER, data); },
    dismissFarmWorker(data)   { return EFarmAPI.post(EFarmConfig.ENDPOINTS.USERS.DISMISS_FARM_WORKER, data); },
  },
};
