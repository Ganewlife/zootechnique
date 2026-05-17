/**
 * eFarm — Module Users & Roles (Module 6)
 * assets/js/modules/users.js
 *
 * /users/users/        CRUD complet
 * /users/login/        POST login
 * /users/logout/       POST logout
 * Rôles (assign/dismiss) :
 *   /users/assign-farm-owner/       /users/dismiss-farm-owner/
 *   /users/assign-farm-manager/     /users/dismiss-farm-manager/
 *   /users/assign-assistant-farm-manager/
 *   /users/assign-farm-team-leader/ /users/dismiss-farm-team-leader/
 *   /users/assign-farm-worker/      /users/dismiss-farm-worker/
 */
'use strict';

const EFarmUsers = {
  _dt: null, _editId: null,
  _userData: [],

  ROLES: [
    { key:'owner',     label:'Farm Owner',            icon:'👑', color:'var(--ef-accent)',   assign:'assignOwner',   dismiss:'dismissOwner'   },
    { key:'manager',   label:'Farm Manager',           icon:'🎖️', color:'var(--ef-primary)',  assign:'assignManager', dismiss:'dismissManager' },
    { key:'assistant', label:'Assistant Farm Manager', icon:'📋', color:'var(--ef-info)',     assign:'assignAssistant', dismiss:'dismissAssistant' },
    { key:'leader',    label:'Farm Team Leader',       icon:'🔑', color:'var(--ef-success)',  assign:'assignLeader',  dismiss:'dismissLeader'  },
    { key:'worker',    label:'Farm Worker',            icon:'👷', color:'var(--ef-gray-500)', assign:'assignWorker',  dismiss:'dismissWorker'  },
  ],

  /* ══════════ LISTE UTILISATEURS ══════════ */
  initList() {
    EFarmApp.setPageTitle('Gestion des Utilisateurs', [
      {label:'Accueil',href:'../../index.html'},{label:'Administration'},{label:'Comptes'}]);
    this._loadUsers();
    this._bindUserForm();
    this._bindRoleAssign();
    EFarmExport.bindToolbar('#exportUsers', () => ({
      data: this._userData,
      columns:[
        {key:'username',label:'Username'},{key:'first_name',label:'Prénom'},
        {key:'last_name',label:'Nom'},{key:'email',label:'Email'},
        {key:'role',label:'Rôle'},{key:'is_active',label:'Actif'}
      ], title:'Utilisateurs eFarm'
    }), 'efarm_users');
  },

  /* _loadUsers() {
    EFarmApp.showLoadingIn('#usersTableWrap');
    EFarmAPI.users.getAll({ page_size:200 })
      .done(r => {
        this._userData = r.results||r||[];
        this._renderUsers(this._userData);
        $('#userCount').text(r.count||this._userData.length);
      })
      .fail(() => {
        this._userData = this._demoUsers();
        this._renderUsers(this._userData);
        $('#userCount').text(this._userData.length);
      });
  }, */

  _loadUsers() {
  // Spinner dans le tbody — la table reste intacte
  $('#usersTableBody').html(`
    <tr>
      <td colspan="6" class="text-center py-4">
        <div class="spinner-border spinner-border-sm text-primary me-2"></div>
        Chargement...
      </td>
    </tr>
  `);

  EFarmAPI.users.getAll({ page_size: 200 }, { showLoader: false })
    .done(r => {
      this._userData = r.results || r || [];
      this._renderUsers(this._userData);
      $('#userCount').text(r.count || this._userData.length);
    })
    .fail(() => {
      this._userData = this._demoUsers();
      this._renderUsers(this._userData);
      $('#userCount').text(this._userData.length);
    });
},

  _demoUsers: () => [
    {id:1,username:'ganiou.d',first_name:'Ganiou',last_name:'Djima',email:'ganiou@efarm.bj',role:'farm_owner',is_active:true,date_joined:'2024-01-01'},
    {id:2,username:'kofi.m',first_name:'Kofi',last_name:'Mensah',email:'kofi@efarm.bj',role:'farm_manager',is_active:true,date_joined:'2024-02-15'},
    {id:3,username:'ahouefa.d',first_name:'Ahouéfa',last_name:'Dégla',email:'ahouefa@efarm.bj',role:'farm_worker',is_active:true,date_joined:'2024-03-10'},
    {id:4,username:'seko.b',first_name:'Séko',last_name:'Bio',email:'seko@efarm.bj',role:'farm_team_leader',is_active:false,date_joined:'2024-04-01'},
  ],


  _renderUsers(list) {
  // 1. Destruction propre de DataTable
  if ($.fn.DataTable.isDataTable('#usersTable')) {
    $('#usersTable').DataTable().destroy(false);
    this._dt = null;
  }

  // 2. Mapping booléens API → role
  list = list.map(u => {
    if (!u.role) {
      if      (u.is_farm_owner)              u.role = 'farm_owner';
      else if (u.is_farm_manager)            u.role = 'farm_manager';
      else if (u.is_assistant_farm_manager)  u.role = 'assistant_farm_manager';
      else if (u.is_team_leader)             u.role = 'farm_team_leader';
      else if (u.is_farm_worker)             u.role = 'farm_worker';
      else                                   u.role = null;
    }
    return u;
  });

  // 3. ROLE_MAP
  const ROLE_MAP = {
    farm_owner:             { label: 'Farm Owner',    class: 'ef-badge-warning' },
    farm_manager:           { label: 'Farm Manager',  class: 'ef-badge-primary' },
    assistant_farm_manager: { label: 'Asst. Manager', class: 'ef-badge-info'    },
    farm_team_leader:       { label: 'Team Leader',   class: 'ef-badge-success' },
    farm_worker:            { label: 'Farm Worker',   class: 'ef-badge-muted'   },
  };

  // 4. Génération des lignes
  const rows = list.map(u => {
    const role     = ROLE_MAP[u.role] || { label: u.role || 'Non assigné', class: 'ef-badge-muted' };
    const initials = ((u.first_name || '?')[0] + (u.last_name || '?')[0]).toUpperCase();
    return `<tr>
      <td>
        <div class="d-flex align-items-center gap-2">
          <div class="sidebar-user-avatar" style="width:32px;height:32px;font-size:.75rem;flex-shrink:0;">${initials}</div>
          <div>
            <div class="fw-600">${u.first_name || ''} ${u.last_name || ''}</div>
            <div style="font-size:.75rem;color:var(--ef-gray-500);">@${u.username || '—'}</div>
          </div>
        </div>
      </td>
      <td>${u.email || '—'}</td>
      <td><span class="ef-badge ${role.class}">${role.label}</span></td>
      <td>${u.is_active
        ? '<span class="ef-badge ef-badge-success">Actif</span>'
        : '<span class="ef-badge ef-badge-danger">Inactif</span>'}</td>
      <td>${EFarmApp.formatDate(u.date_joined)}</td>
      <td>
        <div class="d-flex gap-1">
          <button class="btn btn-sm btn-outline-primary"
                  onclick="EFarmUsers.editUser(${u.id})"
                  data-bs-toggle="tooltip" title="Modifier">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-warning"
                  onclick="EFarmUsers.openRoleModal(${u.id})"
                  data-bs-toggle="tooltip" title="Gérer les rôles">
            <i class="bi bi-shield-check"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger"
                  onclick="EFarmUsers.deleteUser(${u.id},'${u.username}')"
                  data-bs-toggle="tooltip" title="Supprimer">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('') || '<tr><td colspan="6" class="text-center py-4 text-muted">Aucun utilisateur</td></tr>';

  // ✅ 5. Injection dans le DOM
  $('#usersTableBody').html(rows);

  // ✅ 6. Init DataTable propre
  this._dt = EFarmApp.initDataTable('#usersTable', {
    columnDefs: [{ orderable: false, targets: 5 }],
    order: [[0, 'asc']]
  });
},

  _bindUserForm() {
    $('#userForm').on('submit', e => {
      e.preventDefault();
      const data = EFarmApp.serializeForm('#userForm');
      if (!this._editId && data.password !== data.re_password) {
        EFarmApp.notify('Erreur','Les mots de passe ne correspondent pas.','danger');
        return;
      }
      const $btn = $('#saveUserBtn').prop('disabled',true).html('<span class="spinner-border spinner-border-sm me-1"></span>Enregistrement...');
      const req = this._editId
        ? EFarmAPI.users.update(this._editId, data)
        : EFarmAPI.users.create(data);
      req.done(() => {
        bootstrap.Modal.getInstance('#userModal').hide();
        EFarmApp.notify('Utilisateur', this._editId ? 'Compte mis à jour.' : 'Compte créé avec succès.', 'success');
        this._editId = null;
        this._loadUsers();
      }).fail(xhr => {
        if(xhr.responseJSON) EFarmApp.showValidationErrors('#userForm', xhr.responseJSON);
      }).always(() => $btn.prop('disabled',false).html('<i class="bi bi-check-lg me-1"></i>Enregistrer'));
    });

    $('#userModal').on('hidden.bs.modal', () => {
      EFarmApp.resetForm('#userForm'); this._editId = null;
      $('#userModalTitle').text('Nouvel Utilisateur');
      $('#passwordFields').show();
    });

    $('#addUserBtn').on('click', () => {
      this._editId = null;
      $('#userModalTitle').text('Nouvel Utilisateur');
      $('#passwordFields').show();
      new bootstrap.Modal('#userModal').show();
    });

    // Génération username
    $('#userFirstName, #userLastName').on('blur', () => {
      const fn = $('#userFirstName').val().trim();
      const ln = $('#userLastName').val().trim();
      if(fn && ln && !$('#userUsername').val()) {
        EFarmAPI.auth.generateUsername(fn, ln)
          .done(r => $('#userUsername').val(r.username||r))
          .fail(() => $('#userUsername').val((fn+'_'+ln.charAt(0)).toLowerCase()));
      }
    });
  },

  editUser(id) {
    this._editId = id;
    EFarmAPI.users.getById(id).done(u => {
      $('#userModalTitle').text(`Modifier — ${u.username}`);
      $('#passwordFields, #passwordDivider').hide(); // Ne pas afficher les champs mdp en édition
      Object.entries(u).forEach(([k,v]) => $(`#userForm [name="${k}"]`).val(v));
      new bootstrap.Modal('#userModal').show();
    });
  },

  deleteUser(id, username) {
    EFarmApp.confirm('Supprimer le compte',
      `Supprimer définitivement le compte <strong>@${username}</strong> ?<br><small class="text-danger">Cette action est irréversible.</small>`,
      () => EFarmAPI.users.deleteUser(id).done(() => {
        EFarmApp.notify('Utilisateur','Compte supprimé.','success');
        this._loadUsers();
      }), 'Supprimer', 'btn-danger');
  },

  /* ══════════ ASSIGNATION DE RÔLE ══════════ */
  _roleTargetUser: null,

  openRoleModal(userId) {
    this._roleTargetUser = this._userData.find(u => u.id === userId);
    if(!this._roleTargetUser) return;

    const u = this._roleTargetUser;
    $('#roleModalUserName').text(`${u.first_name} ${u.last_name} (@${u.username})`);
    $('#roleModalCurrentRole').html(u.role
      ? `<span class="ef-badge ef-badge-primary">${u.role.replace(/_/g,' ')}</span>`
      : '<span class="text-muted">Aucun rôle</span>');

    // Générer les boutons de rôles
    const roleHTML = this.ROLES.map(r => `
      <div class="role-card ${u.role===r.key||u.role==='farm_'+r.key?'border-success':''}" style="border-top:3px solid ${r.color};">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <div class="fw-600">${r.icon} ${r.label}</div>
            <div style="font-size:.75rem; color:var(--ef-gray-500);">POST /users/${r.assign.replace(/([A-Z])/g,'-$1').toLowerCase()}/</div>
          </div>
          <div class="d-flex gap-1">
            <button class="btn btn-sm btn-success" onclick="EFarmUsers.assignRole('${r.assign}',${userId})">
              <i class="bi bi-plus-circle me-1"></i>Assigner
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="EFarmUsers.dismissRole('${r.dismiss}',${userId})">
              <i class="bi bi-x-circle me-1"></i>Retirer
            </button>
          </div>
        </div>
      </div>`).join('');

    $('#roleCardList').html(roleHTML);
    new bootstrap.Modal('#roleModal').show();
  },

  _bindRoleAssign() {},   // Délégation via onclick inline

  assignRole(methodKey, userId) {
    const methods = {
      assignOwner:    () => EFarmAPI.users.assignOwner(userId),
      assignManager:  () => EFarmAPI.users.assignManager(userId),
      // assignAssistant:() => EFarmAPI.users.assignAssistantManager(userId),
      assignAssistant:() => EFarmAPI.users.assignAsstManager({ user_id: userId }),
      assignLeader:   () => EFarmAPI.users.assignTeamLeader(userId),
      // assignWorker:   () => EFarmAPI.users.assignWorker(userId),
      assignWorker:   () => EFarmAPI.users.assignFarmWorker({ user_id: userId }),
    };
    if(!methods[methodKey]) return;
    methods[methodKey]().done(() => {
      EFarmApp.notify('Rôle','Rôle assigné avec succès.','success');
      this._loadUsers();
      bootstrap.Modal.getInstance('#roleModal').hide();
    });
  },

  dismissRole(methodKey, userId) {
    const methods = {
      dismissOwner:   () => EFarmAPI.users.dismissOwner(userId),
      dismissManager: () => EFarmAPI.users.dismissManager(userId),
      dismissAssistant:() => EFarmAPI.users.dismissAsstManager ? EFarmAPI.users.dismissAsstManager(userId) : $.Deferred().resolve(),
      dismissLeader:  () => EFarmAPI.users.dismissTeamLeader(userId),
      // dismissWorker:  () => EFarmAPI.users.dismissWorker(userId),
      dismissWorker:   () => EFarmAPI.users.dismissFarmWorker({ user_id: userId }), 
    };
    if(!methods[methodKey]) return;
    EFarmApp.confirm('Retirer le rôle','Retirer ce rôle à l\'utilisateur ?',
      () => methods[methodKey]().done(() => {
        EFarmApp.notify('Rôle','Rôle retiré.','success');
        this._loadUsers();
        bootstrap.Modal.getInstance('#roleModal').hide();
      }), 'Retirer', 'btn-warning');
  },

  /* ══════════ PAGE RÔLES ══════════ */
  initRoles() {
    EFarmApp.setPageTitle('Rôles & Permissions', [
      {label:'Accueil',href:'../../index.html'},{label:'Administration'},{label:'Rôles'}]);
    this._renderRolePage();
    this._loadUsersByRole();
  },

  _renderRolePage() {
    const cards = this.ROLES.map(r => `
      <div class="col-12 col-md-6 col-xl-4">
        <div class="role-card" style="border-top:4px solid ${r.color};">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div style="font-size:2rem;">${r.icon}</div>
            <div>
              <h6 class="fw-bold mb-1">${r.label}</h6>
              <div style="font-size:.75rem; color:var(--ef-gray-500);">
                POST /users/assign-${r.key === 'assistant' ? 'assistant-farm-manager' : 'farm-'+r.key}/
              </div>
            </div>
          </div>
          <div id="roleUsers_${r.key}" class="mb-3">
            <div class="text-muted" style="font-size:.82rem;"><div class="spinner-border spinner-border-sm me-1"></div>Chargement...</div>
          </div>
          <div style="border-top:1px solid var(--ef-gray-200); padding-top:.75rem; font-size:.78rem; color:var(--ef-gray-500);">
            <strong>Permissions clés :</strong>
            ${this._rolePermissions(r.key)}
          </div>
        </div>
      </div>`).join('');
    $('#roleCardsGrid').html(cards);
  },

  _rolePermissions(key) {
    const perms = {
      owner:     'Accès total · Gestion complète · Configuration système',
      manager:   'Gestion dairy & poultry · Rapports · Inventaires',
      assistant: 'Saisie records · Consultation · Rapports limités',
      leader:    'Supervision équipe · Saisie opérations quotidiennes',
      worker:    'Saisie traites · Collecte œufs · Inspections',
    };
    return perms[key] || 'Voir documentation API';
  },

  _loadUsersByRole() {
    EFarmAPI.users.getAll({page_size:200}).done(r => {
      const list = r.results||r||this._demoUsers();
      this.ROLES.forEach(role => {
        const users = list.filter(u =>
          u.role === role.key ||
          u.role === 'farm_'+role.key ||
          u.role === 'assistant_farm_manager' && role.key === 'assistant'
        );
        const html = users.length
          ? users.map(u => `<div class="d-flex align-items-center gap-2 mb-1">
              <div class="sidebar-user-avatar" style="width:24px;height:24px;font-size:.65rem;flex-shrink:0;">${((u.first_name||'?')[0]+(u.last_name||'?')[0]).toUpperCase()}</div>
              <span style="font-size:.82rem;">${u.first_name} ${u.last_name}</span>
              <span style="font-size:.72rem; color:var(--ef-gray-500);">@${u.username}</span>
            </div>`).join('')
          : '<div class="text-muted" style="font-size:.82rem;font-style:italic;">Aucun utilisateur</div>';
        $(`#roleUsers_${role.key}`).html(html);
      });
    }).fail(() => {
      this.ROLES.forEach(r => $(`#roleUsers_${r.key}`).html('<div class="text-muted" style="font-size:.82rem;">API non disponible</div>'));
    });
  },
};
