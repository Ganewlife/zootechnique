/**
 * eFarm — Module Authentication
 * modules/auth.js · Module 1
 *
 * Gestion de l'authentification :
 * - Login / Logout
 * - Register
 * - Gestion token localStorage
 * - Guard de protection des pages
 */

'use strict';

const EFarmAuth = {

  /* ════════════════════════════════════════════
     INITIALISATION
  ════════════════════════════════════════════ */
  init() {
    this._bindLoginForm();
    this._bindRegisterForm();
    this._bindLogoutBtn();
    this._bindGenerateUsername();
    this._bindForgotPassword();
  },

  /* ════════════════════════════════════════════
     LOGIN
  ════════════════════════════════════════════ */
  _bindLoginForm() {
    $('#loginForm').on('submit', (e) => {
      e.preventDefault();
      const $btn = $('#loginForm').find('[type="submit"]');
      const username = $('#loginUsername').val().trim();
      const password = $('#loginPassword').val();

      if (!username || !password) {
        this._showFormError('#loginForm', 'Veuillez remplir tous les champs.');
        return;
      }

      this._setLoading($btn, true, 'Connexion...');

      EFarmAPI.auth.login({ username, password })
        .done((res) => {
          const token = res.token || res.auth_token;
          if (!token) {
            this._showFormError('#loginForm', 'Réponse invalide du serveur.');
            return;
          }

          // Sauvegarder le token
          localStorage.setItem(EFarmConfig.TOKEN_KEY, token);

          // Récupérer le profil utilisateur
          EFarmAPI.auth.getMe()
            .done((user) => {
              localStorage.setItem(EFarmConfig.USER_KEY, JSON.stringify(user));
            })
            .always(() => {
              EFarmApp.notify('Bienvenue !', `Connecté avec succès.`, 'success');
              setTimeout(() => { window.location.href = 'index.html'; }, 600);
            });
        })
        .fail((xhr) => {
          let msg = 'Identifiants incorrects.';
          if (xhr.status === 0)   msg = 'Serveur inaccessible. Démarrez Django.';
          if (xhr.status === 400) msg = 'Identifiant ou mot de passe incorrect.';
          this._showFormError('#loginForm', msg);
        })
        .always(() => this._setLoading($btn, false, 'Se connecter'));
    });
  },

  /* ════════════════════════════════════════════
     REGISTER
  ════════════════════════════════════════════ */
  _bindRegisterForm() {
    $('#registerForm').on('submit', (e) => {
      e.preventDefault();
      const $btn     = $('#registerForm').find('[type="submit"]');
      const password = $('#regPassword').val();
      const repass   = $('#regRePassword').val();

      if (password !== repass) {
        this._showFormError('#registerForm', 'Les mots de passe ne correspondent pas.');
        return;
      }
      if (password.length < 8) {
        this._showFormError('#registerForm', 'Le mot de passe doit contenir au moins 8 caractères.');
        return;
      }

      const data = {
        first_name: $('#regFirstName').val().trim(),
        last_name:  $('#regLastName').val().trim(),
        email:      $('#regEmail').val().trim(),
        phone_number:$('#regPhoneNumber').val().trim(),
        sex:         $('input[name="sex"]:checked').val(),
        username:   $('#regUsername').val().trim(),
        password,
        re_password: repass,
      };

      if (!data.first_name || !data.last_name || !data.email || !data.username || !data.phone_number || !data.sex) {
        this._showFormError('#registerForm', 'Veuillez remplir tous les champs obligatoires.');
        return;
      }

      this._setLoading($btn, true, 'Création...');

      EFarmAPI.auth.register(data)
        .done(() => {
          EFarmApp.notify(
            'Compte créé !',
            'Un email d\'activation a été envoyé. Vérifiez votre boîte mail.',
            'success'
          );
          setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        })
        .fail((xhr) => {
          const errors = xhr.responseJSON || {};
          const msg = Object.values(errors).flat().join(' ') || 'Erreur lors de la création du compte.';
          this._showFormError('#registerForm', msg);
        })
        .always(() => this._setLoading($btn, false, 'Créer mon compte'));
    });
  },

  /* ════════════════════════════════════════════
     GÉNÉRATION USERNAME
  ════════════════════════════════════════════ */
  _bindGenerateUsername() {
    $('#regFirstName, #regLastName').on('blur', () => {
      const first = $('#regFirstName').val().trim();
      const last  = $('#regLastName').val().trim();
      if (!first || !last) return;

      EFarmAPI.auth.generateUsername(first, last)
        .done((res) => {
          const username = res.username || res;
          $('#regUsername').val(username);
        })
        .fail(() => {
          // Fallback: générer localement
          const generated = (first.toLowerCase().replace(/\s+/g, '') + '_' + last.toLowerCase().charAt(0));
          $('#regUsername').val(generated);
        });
    });
  },

  /* ════════════════════════════════════════════
     MOT DE PASSE OUBLIÉ
  ════════════════════════════════════════════ */
  _bindForgotPassword() {
    $('#forgotPasswordForm').on('submit', (e) => {
      e.preventDefault();
      const email = $('#forgotEmail').val().trim();
      const $btn  = $('#forgotPasswordForm').find('[type="submit"]');

      if (!email) return;

      this._setLoading($btn, true, 'Envoi...');
      EFarmAPI.auth.resetPassword(email)
        .done(() => {
          EFarmApp.notify('Email envoyé', 'Vérifiez votre boîte mail pour réinitialiser votre mot de passe.', 'success');
          $('#forgotPasswordModal').modal('hide');
        })
        .always(() => this._setLoading($btn, false, 'Envoyer'));
    });
  },

  /* ════════════════════════════════════════════
     LOGOUT
  ════════════════════════════════════════════ */
  _bindLogoutBtn() {
    $(document).on('click', '#logoutBtn', (e) => {
      e.preventDefault();
      this.logout();
    });
  },

  logout() {
    EFarmAPI.auth.logout()
      .always(() => {
        localStorage.removeItem(EFarmConfig.TOKEN_KEY);
        localStorage.removeItem(EFarmConfig.USER_KEY);
        window.location.href = 'login.html';
      });
  },

  /* ════════════════════════════════════════════
     GUARD — Protection des pages
  ════════════════════════════════════════════ */
  requireAuth() {
    if (!EFarmConfig.isAuthenticated()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  },

  requireGuest() {
    if (EFarmConfig.isAuthenticated()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  },

  /* ════════════════════════════════════════════
     MISE À JOUR UI AVEC LES INFOS UTILISATEUR
  ════════════════════════════════════════════ */
  populateUserUI() {
    const user = EFarmConfig.getCurrentUser();
    if (!user) return;

    const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || 'Utilisateur';
    const initials = fullName.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    const role     = user.role || 'Farm User';

    // Sidebar
    $('#sidebarUserName').text(fullName);
    $('#sidebarUserRole').text(role);
    $('#sidebarUserInitials').text(initials);

    // Topbar
    $('#topbarUserName').text(fullName.split(' ')[0]);
    $('#topbarUserInitials').text(initials);
  },

  /* ════════════════════════════════════════════
     HELPERS UI
  ════════════════════════════════════════════ */
  _showFormError(formSelector, message) {
    const $alert = $(`${formSelector} .form-error-alert`);
    $alert.html(`<i class="bi bi-exclamation-triangle-fill me-2"></i>${message}`).removeClass('d-none');
    setTimeout(() => $alert.addClass('d-none'), 6000);
  },

  _setLoading($btn, loading, label) {
    if (loading) {
      $btn.prop('disabled', true)
          .html(`<span class="spinner-border spinner-border-sm me-2"></span>${label}`);
    } else {
      $btn.prop('disabled', false).html(label);
    }
  },
};
