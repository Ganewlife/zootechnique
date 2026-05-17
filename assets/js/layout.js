/**
 * eFarm — Shared Topbar + Footer Component
 * layout.js · Partagé sur toutes les pages
 */
'use strict';

const EFarmLayout = {

  renderTopbar(title, breadcrumbs = [], endpointTag = '') {
    const crumbsHtml = breadcrumbs.map((b, i) =>
      i === breadcrumbs.length - 1
        ? `<li class="breadcrumb-item active">${b.label}</li>`
        : `<li class="breadcrumb-item"><a href="${b.href || '#'}">${b.label}</a></li>`
    ).join('');

    const base = EFarmSidebar._basePath();

    const html = `
    <header id="topbar">
      <button id="sidebar-toggle" type="button" data-bs-toggle="tooltip" title="Réduire le menu">
        <i class="bi bi-list"></i>
      </button>
      <div class="topbar-page-title">
        <h4 id="page-title">${title}</h4>
        <nav id="page-breadcrumb">
          <ol class="breadcrumb">${crumbsHtml}</ol>
        </nav>
      </div>
      <div class="topbar-actions">
        ${endpointTag ? `<span class="endpoint-tag method-get d-none d-lg-inline-flex">${endpointTag}</span><div class="topbar-divider d-none d-lg-block"></div>` : ''}
        <div class="topbar-search d-none d-xl-block">
          <i class="bi bi-search search-icon"></i>
          <input type="text" id="globalSearch" placeholder="Rechercher… (Ctrl+K)">
        </div>
        <div class="topbar-divider d-none d-xl-block"></div>
        <button class="topbar-btn" id="themeToggle" data-bs-toggle="tooltip" title="Changer le thème">
          <i class="bi bi-moon"></i>
        </button>
        <div class="topbar-divider"></div>
        <div class="dropdown">
          <div class="topbar-user" data-bs-toggle="dropdown" aria-expanded="false">
            <div class="topbar-user-avatar" id="topbarUserInitials">?</div>
            <span class="topbar-user-name d-none d-md-block" id="topbarUserName">—</span>
            <i class="bi bi-chevron-down ms-1" style="font-size:.7rem;color:var(--ef-gray-500);"></i>
          </div>
          <ul class="dropdown-menu dropdown-menu-end shadow">
            <li class="px-3 py-2 border-bottom">
              <div class="fw-600" style="font-size:.85rem;" id="dropdownUserName">—</div>
              <div class="text-muted" style="font-size:.75rem;" id="dropdownUserRole">—</div>
            </li>
            <li><a class="dropdown-item py-2" href="#"><i class="bi bi-person-circle me-2 text-primary"></i>Mon Profil</a></li>
            <li><hr class="dropdown-divider my-1"></li>
            <li><a class="dropdown-item py-2 text-danger" href="#" id="topbarLogoutBtn">
              <i class="bi bi-box-arrow-right me-2"></i>Déconnexion
            </a></li>
          </ul>
        </div>
      </div>
    </header>`;

    document.getElementById('topbar-placeholder').outerHTML = html;

    // Bind topbar logout
    document.addEventListener('click', e => {
      if (e.target.closest('#topbarLogoutBtn')) { e.preventDefault(); EFarmAuth.logout(); }
    });
  },

  renderFooter() {
    const html = `
    <footer id="main-footer">
      <div class="d-flex align-items-center gap-2">
        <span class="footer-brand">eFarm</span>
        <span class="footer-text d-none d-sm-inline">© 2025 · Système de gestion d'élevage</span>
      </div>
      <div class="footer-links d-none d-lg-flex">
        <a href="#">Documentation API</a>
        <a href="#">Support</a>
        <a href="#">Django Admin</a>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="footer-version">v1.0.0</span>
        <span class="footer-text d-none d-md-inline">200 endpoints</span>
      </div>
    </footer>`;

    document.getElementById('footer-placeholder').outerHTML = html;
  },
};
