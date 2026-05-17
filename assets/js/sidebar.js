/**
 * eFarm — Shared Sidebar Component
 * sidebar.js · Partagé sur toutes les pages
 *
 * Injecte la sidebar identique sur toutes les pages.
 * Gère automatiquement le chemin relatif selon la profondeur.
 */
'use strict';

const EFarmSidebar = {

  /* Détecter le niveau de profondeur du fichier courant */
  _basePath() {
    const path = window.location.pathname;
    const depth = (path.match(/\//g) || []).length;
    // pages/dairy/ → 2 niveaux → ../../
    // pages/poultry/ → 2 niveaux → ../../
    // pages/users/ → 2 niveaux → ../../
    // root (index.html) → 0 → ./
    const segments = path.split('/').filter(Boolean);
    const hasPages = segments.some(s => s === 'pages');
    return hasPages ? '../../' : './';
  },

  render() {
    const base = this._basePath();
    const html = `
    <nav id="sidebar">
      <a href="${base}index.html" class="sidebar-brand text-decoration-none">
        <div class="sidebar-brand-logo">🌿</div>
        <div class="sidebar-brand-text">e<span>Farm</span></div>
      </a>
      <div class="sidebar-nav">

        <div class="sidebar-section-label"><span class="label-text">Vue d'ensemble</span></div>
        <ul class="nav flex-column px-0">
          <li><a class="nav-link" href="${base}index.html" data-page-match="dashboard">
            <i class="bi bi-speedometer2 nav-icon"></i><span class="nav-text">Dashboard</span>
          </a></li>
        </ul>

        <div class="sidebar-section-label mt-2"><span class="label-text">🐄 Module Dairy</span></div>
        <ul class="nav flex-column px-0">
          <li>
            <a class="nav-link" href="#dairyCowsMenu" data-bs-toggle="collapse" aria-expanded="false" data-menu-group="dairy-struct">
              <i class="bi bi-heart-pulse nav-icon"></i>
              <span class="nav-text">Animaux & Structures</span>
              <i class="bi bi-chevron-right nav-arrow ms-auto"></i>
            </a>
            <div class="collapse" id="dairyCowsMenu">
              <ul class="nav flex-column nav-sub">
                <li><a class="nav-link" href="${base}pages/dairy/cows.html" data-page-match="dairy-cows">
                  <i class="bi bi-dot"></i><span class="nav-text">Vaches</span><span class="nav-badge">CRUD</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/breeds.html" data-page-match="dairy-breeds">
                  <i class="bi bi-dot"></i><span class="nav-text">Races</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/barns.html" data-page-match="dairy-barns">
                  <i class="bi bi-dot"></i><span class="nav-text">Étables & Parcs</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/movements.html" data-page-match="dairy-movements">
                  <i class="bi bi-dot"></i><span class="nav-text">Mouvements</span>
                </a></li>
              </ul>
            </div>
          </li>
          <li>
            <a class="nav-link" href="#dairyRecordsMenu" data-bs-toggle="collapse" aria-expanded="false" data-menu-group="dairy-records">
              <i class="bi bi-clipboard-data nav-icon"></i>
              <span class="nav-text">Enregistrements</span>
              <i class="bi bi-chevron-right nav-arrow ms-auto"></i>
            </a>
            <div class="collapse" id="dairyRecordsMenu">
              <ul class="nav flex-column nav-sub">
                <li><a class="nav-link" href="${base}pages/dairy/milk.html" data-page-match="dairy-milk">
                  <i class="bi bi-dot"></i><span class="nav-text">Production Lait</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/weight.html" data-page-match="dairy-weight">
                  <i class="bi bi-dot"></i><span class="nav-text">Pesées</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/heat.html" data-page-match="dairy-heat">
                  <i class="bi bi-dot"></i><span class="nav-text">Chaleurs</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/insemination.html" data-page-match="dairy-insemination">
                  <i class="bi bi-dot"></i><span class="nav-text">Inséminations</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/inseminator.html" data-page-match="dairy-inseminator">
                  <i class="bi bi-dot"></i><span class="nav-text">Inséminateurs</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/pregnancy.html" data-page-match="dairy-pregnancy">
                  <i class="bi bi-dot"></i><span class="nav-text">Gestations</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/lactation.html" data-page-match="dairy-lactation">
                  <i class="bi bi-dot"></i><span class="nav-text">Lactations</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/quarantine.html" data-page-match="dairy-quarantine">
                  <i class="bi bi-dot"></i><span class="nav-text">Quarantaine</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/dairy/culling.html" data-page-match="dairy-culling">
                  <i class="bi bi-dot"></i><span class="nav-text">Réforme / Abattage</span>
                </a></li>
              </ul>
            </div>
          </li>
          <li><a class="nav-link" href="${base}pages/dairy/inventory.html" data-page-match="dairy-inventory">
            <i class="bi bi-box-seam nav-icon"></i><span class="nav-text">Inventaire Dairy</span>
            <span class="nav-badge">GET</span>
          </a></li>
        </ul>

        <div class="sidebar-section-label mt-2"><span class="label-text">🐔 Module Poultry</span></div>
        <ul class="nav flex-column px-0">
          <li>
            <a class="nav-link" href="#poultryMenu" data-bs-toggle="collapse" aria-expanded="false" data-menu-group="poultry-main">
              <i class="bi bi-grid-3x3 nav-icon"></i>
              <span class="nav-text">Gestion Troupeaux</span>
              <i class="bi bi-chevron-right nav-arrow ms-auto"></i>
            </a>
            <div class="collapse" id="poultryMenu">
              <ul class="nav flex-column nav-sub">
                <li><a class="nav-link" href="${base}pages/poultry/flocks.html" data-page-match="poultry-flocks">
                  <i class="bi bi-dot"></i><span class="nav-text">Troupeaux</span><span class="nav-badge">CRUD</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/poultry/housing.html" data-page-match="poultry-housing">
                  <i class="bi bi-dot"></i><span class="nav-text">Hébergements</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/poultry/breeds.html" data-page-match="poultry-breeds">
                  <i class="bi bi-dot"></i><span class="nav-text">Races & Infos</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/poultry/sources.html" data-page-match="poultry-sources">
                  <i class="bi bi-dot"></i><span class="nav-text">Sources d'Achat</span>
                </a></li>
              </ul>
            </div>
          </li>
          <li>
            <a class="nav-link" href="#poultryOpsMenu" data-bs-toggle="collapse" aria-expanded="false" data-menu-group="poultry-ops">
              <i class="bi bi-calendar-check nav-icon"></i>
              <span class="nav-text">Opérations</span>
              <i class="bi bi-chevron-right nav-arrow ms-auto"></i>
            </a>
            <div class="collapse" id="poultryOpsMenu">
              <ul class="nav flex-column nav-sub">
                <li><a class="nav-link" href="${base}pages/poultry/eggs.html" data-page-match="poultry-eggs">
                  <i class="bi bi-dot"></i><span class="nav-text">Collecte Œufs</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/poultry/movements.html" data-page-match="poultry-movements">
                  <i class="bi bi-dot"></i><span class="nav-text">Mouvements</span>
                </a></li>
                <li><a class="nav-link" href="${base}pages/poultry/inspections.html" data-page-match="poultry-inspection">
                  <i class="bi bi-dot"></i><span class="nav-text">Inspections Santé</span>
                </a></li>
              </ul>
            </div>
          </li>
          <li><a class="nav-link" href="${base}pages/poultry/inventory.html" data-page-match="poultry-inventory">
            <i class="bi bi-box-seam nav-icon"></i><span class="nav-text">Inventaire Poultry</span>
            <span class="nav-badge">GET</span>
          </a></li>
        </ul>

        <div class="sidebar-section-label mt-2"><span class="label-text">👥 Administration</span></div>
        <ul class="nav flex-column px-0">
          <li><a class="nav-link" href="${base}pages/users/list.html" data-page-match="users">
            <i class="bi bi-people nav-icon"></i><span class="nav-text">Comptes Utilisateurs</span>
          </a></li>
          <li><a class="nav-link" href="${base}pages/users/roles.html" data-page-match="roles">
            <i class="bi bi-shield-check nav-icon"></i><span class="nav-text">Rôles & Permissions</span>
          </a></li>
        </ul>

      </div>

      <div class="sidebar-bottom">
        <div class="dropdown">
          <div class="sidebar-user" data-bs-toggle="dropdown" aria-expanded="false">
            <div class="sidebar-user-avatar" id="sidebarUserInitials">?</div>
            <div class="sidebar-user-info">
              <div class="sidebar-user-name" id="sidebarUserName">Chargement...</div>
              <div class="sidebar-user-role" id="sidebarUserRole">—</div>
            </div>
            <i class="bi bi-three-dots-vertical ms-auto" style="color:rgba(255,255,255,.4);font-size:.8rem;"></i>
          </div>
          <ul class="dropdown-menu dropdown-menu-end shadow">
            <li class="px-3 py-2 border-bottom" id="sidebarDropdownUser">
              <div class="fw-600" style="font-size:.85rem;">—</div>
              <div class="text-muted" style="font-size:.75rem;">—</div>
            </li>
            <li><a class="dropdown-item py-2" href="#"><i class="bi bi-person-circle me-2 text-primary"></i>Mon Profil</a></li>
            <li><a class="dropdown-item py-2" href="#"><i class="bi bi-gear me-2 text-secondary"></i>Paramètres</a></li>
            <li><hr class="dropdown-divider my-1"></li>
            <li><a class="dropdown-item py-2 text-danger" href="#" id="logoutBtn">
              <i class="bi bi-box-arrow-right me-2"></i>Déconnexion
            </a></li>
          </ul>
        </div>
      </div>
    </nav>`;

    document.getElementById('sidebar-placeholder').outerHTML = html;

    // Marquer l'item actif après insertion
    this._setActive();
  },

  _setActive() {
    const pageId = document.body.dataset.page;
    document.querySelectorAll('#sidebar .nav-link[data-page-match]').forEach(link => {
      if (link.dataset.pageMatch === pageId) {
        link.classList.add('active');
        // Ouvrir le menu parent
        const collapse = link.closest('.collapse');
        if (collapse) {
          collapse.classList.add('show');
          const trigger = document.querySelector(`[data-bs-target="#${collapse.id}"]`);
          if (trigger) trigger.setAttribute('aria-expanded', 'true');
        }
      }
    });
  },
};

/* Auto-render si placeholder existe */
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('sidebar-placeholder')) {
    EFarmSidebar.render();
  }
});
