/**
 * eFarm — Module Dairy (Module 2)
 * assets/js/modules/dairy.js
 *
 * CRUD : /dairy/cows/ · /dairy/cow-breeds/ · /dairy/barns/
 *        /dairy/cow-pens/ · /dairy/cow-in-barn-movements/ · /dairy/cow-in-pen-movements/
 */
'use strict';

const EFarmDairy = {

  _dt: null, _editId: null, _editPenId: null,
  _cowData: [], _breedData: [], _barnData: [], _penData: [],

  /* ══════════ VACHES ══════════ */
  initCows() {
    EFarmApp.setPageTitle('Registre des Vaches', [
      { label: 'Accueil', href: '../../index.html' },
      { label: 'Dairy' }, { label: 'Vaches' }
    ]);
    this._loadCows();
    this._bindCowForm();
    EFarmExport.bindToolbar('#exportCows',
      () => ({ data: this._cowData, columns: this._cowColumns, title: 'Registre Vaches' }),
      'efarm_vaches');
    $('#cowStatusFilter, #cowGenderFilter, #cowCategoryFilter').on('change', () => {
      this._loadCows({
        status: $('#cowStatusFilter').val(),
        gender: $('#cowGenderFilter').val(),
        category: $('#cowCategoryFilter').val(),
      });
    });
  },

  _cowColumns: [
    { key:'tag_number', label:'Tag' }, { key:'name', label:'Nom' },
    { key:'breed.name', label:'Race' }, { key:'gender', label:'Sexe' },
    { key:'date_of_birth', label:'Naissance' }, { key:'status', label:'Statut' },
    { key:'category', label:'Catégorie' }, { key:'current_weight', label:'Poids (kg)' },
  ],

  _loadCows(params = {}) {
    EFarmApp.showLoadingIn('#cowTableWrap');
    EFarmAPI.dairy.getCows({ page_size: 200, ...params })
      .done(res => {
        this._cowData = res.results || res || [];
        this._renderCowsTable(this._cowData);
        $('#cowTotalCount').text(res.count || this._cowData.length);
      })
      .fail(() => { this._cowData = this._demoCows(); this._renderCowsTable(this._cowData); });
  },

  _demoCows: () => [
    { id:1, tag_number:'C-001', name:'Marguerite', breed:{name:'Holstein'},    gender:'female', date_of_birth:'2019-03-15', status:'alive', category:'dairy_cow',  current_weight:520 },
    { id:2, tag_number:'C-002', name:'Bella',      breed:{name:'Jersey'},      gender:'female', date_of_birth:'2020-07-22', status:'alive', category:'heifer',     current_weight:380 },
    { id:3, tag_number:'C-003', name:'Rex',        breed:{name:'Angus'},       gender:'male',   date_of_birth:'2018-11-10', status:'alive', category:'bull',       current_weight:780 },
    { id:4, tag_number:'C-004', name:'Daisy',      breed:{name:'Montbéliarde'},gender:'female', date_of_birth:'2021-01-05', status:'alive', category:'dairy_cow',  current_weight:490 },
    { id:5, tag_number:'C-005', name:'Star',       breed:{name:'Holstein'},    gender:'female', date_of_birth:'2020-09-30', status:'alive', category:'dairy_cow',  current_weight:510 },
  ],

  _renderCowsTable(list) {
    if (this._dt) { try { this._dt.destroy(); } catch(e){} this._dt = null; }
    const STAT = {
      alive:{ class:'ef-badge-success', label:'Vivante'  },
      dead: { class:'ef-badge-danger',  label:'Décédée'  },
      sold: { class:'ef-badge-muted',   label:'Vendue'   },
      culled:{ class:'ef-badge-warning', label:'Réformée' },
    };
    const rows = list.map(c => `<tr>
      <td><span class="mono-tag">${c.tag_number||'—'}</span></td>
      <td><strong>${c.name||'—'}</strong></td>
      <td>${c.breed?.name||c.breed||'—'}</td>
      <td>${c.gender==='female'?'♀ Femelle':'♂ Mâle'}</td>
      <td>${EFarmApp.formatDate(c.date_of_birth)}</td>
      <td>${EFarmApp.statusBadge(c.status, STAT)}</td>
      <td><span class="ef-badge ef-badge-info">${(c.category||'—').replace('_',' ')}</span></td>
      <td class="text-end">${c.current_weight ? EFarmApp.formatNumber(c.current_weight)+' kg' : '—'}</td>
      <td>
        <div class="d-flex gap-1 justify-content-end">
          <button class="btn btn-sm btn-outline-primary" onclick="EFarmDairy.editCow(${c.id})"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-danger"  onclick="EFarmDairy.deleteCow(${c.id},'${c.tag_number}')"><i class="bi bi-trash"></i></button>
        </div>
      </td>
    </tr>`).join('') || '<tr><td colspan="9" class="text-center py-4 text-muted">Aucune vache</td></tr>';
    $('#cowsTableBody').html(rows);
    this._dt = EFarmApp.initDataTable('#cowsTable', { columnDefs:[{orderable:false,targets:8}], order:[[0,'asc']] });
  },

  _bindCowForm() {
    EFarmAPI.dairy.getBreeds({ page_size:100 }).done(r =>
      EFarmApp.populateSelect('#cowBreed', r.results||r||[], 'id', 'name', 'Choisir une race...'));

    $('#cowForm').on('submit', e => {
      e.preventDefault();
      const data = EFarmApp.serializeForm('#cowForm');
      const $btn = $('#saveCowBtn').prop('disabled',true).html('<span class="spinner-border spinner-border-sm me-1"></span>Enregistrement...');
      const req = this._editId ? EFarmAPI.dairy.updateCow(this._editId, data) : EFarmAPI.dairy.createCow(data);
      req.done(() => {
        bootstrap.Modal.getInstance('#cowModal').hide();
        EFarmApp.notify('Vache', this._editId ? 'Vache mise à jour.' : 'Vache ajoutée.', 'success');
        this._editId = null; this._loadCows();
      }).fail(xhr => {
        if (xhr.responseJSON) EFarmApp.showValidationErrors('#cowForm', xhr.responseJSON);
      }).always(() => $btn.prop('disabled',false).html('<i class="bi bi-check-lg me-1"></i>Enregistrer'));
    });

    $('#cowModal').on('hidden.bs.modal', () => {
      EFarmApp.resetForm('#cowForm'); this._editId = null;
      $('#cowModalTitle').text('Ajouter une Vache');
    });
    $('#addCowBtn').on('click', () => {
      this._editId = null; $('#cowModalTitle').text('Ajouter une Vache');
      new bootstrap.Modal('#cowModal').show();
    });
  },

  editCow(id) {
    this._editId = id;
    EFarmAPI.dairy.getCow(id).done(c => {
      $('#cowModalTitle').text('Modifier — ' + c.tag_number);
      Object.entries(c).forEach(([k,v]) => {
        const $f = $(`#cowForm [name="${k}"]`);
        if ($f.length) $f.val(typeof v === 'object' && v !== null ? v.id : v);
      });
      new bootstrap.Modal('#cowModal').show();
    });
  },

  deleteCow(id, tag) {
    EFarmApp.confirm('Supprimer la vache', `Supprimer <strong>${tag}</strong> ?`,
      () => EFarmAPI.dairy.deleteCow(id).done(() => { EFarmApp.notify('Vache','Vache supprimée.','success'); this._loadCows(); }),
      'Supprimer', 'btn-danger');
  },

  /* ══════════ RACES ══════════ */
  initBreeds() {
    EFarmApp.setPageTitle('Races Bovines', [
      { label:'Accueil', href:'../../index.html'}, { label:'Dairy'}, { label:'Races'}]);
    this._loadBreeds();
    this._bindBreedForm();
    EFarmExport.bindToolbar('#exportBreeds',
      () => ({ data: this._breedData, columns:[{key:'name',label:'Nom'},{key:'origin',label:'Origine'},{key:'average_daily_milk_production',label:'Lait moy/j'},{key:'average_weight',label:'Poids moy'}], title:'Races Bovines'}),
      'efarm_races');
  },

  _loadBreeds() {
    EFarmApp.showLoadingIn('#breedsTableWrap');
    EFarmAPI.dairy.getBreeds()
      .done(r => { this._breedData = r.results||r||[]; this._renderBreeds(this._breedData); })
      .fail(() => { this._breedData=[
        {id:1,name:'Holstein',origin:'Pays-Bas',average_daily_milk_production:28,average_weight:680},
        {id:2,name:'Jersey',origin:'UK',average_daily_milk_production:18,average_weight:410},
        {id:3,name:'Montbéliarde',origin:'France',average_daily_milk_production:22,average_weight:600},
      ]; this._renderBreeds(this._breedData); });
  },

  _renderBreeds(list) {
    if (this._dt) { try{this._dt.destroy();}catch(e){} this._dt=null; }
    const rows = list.map(b => `<tr>
      <td><strong>${b.name}</strong></td>
      <td>${b.origin||'—'}</td>
      <td>${b.average_daily_milk_production!=null ? b.average_daily_milk_production+' L/j' : '—'}</td>
      <td>${b.average_weight ? b.average_weight+' kg' : '—'}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary" onclick="EFarmDairy.editBreed(${b.id})"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-outline-danger ms-1" onclick="EFarmDairy.deleteBreed(${b.id},'${b.name}')"><i class="bi bi-trash"></i></button>
      </td>
    </tr>`).join('');
    $('#breedsTableBody').html(rows||'<tr><td colspan="5" class="text-center py-4 text-muted">Aucune race</td></tr>');
    this._dt = EFarmApp.initDataTable('#breedsTable',{columnDefs:[{orderable:false,targets:4}]});
  },

  _bindBreedForm() {
    $('#breedForm').on('submit', e => {
      e.preventDefault();
      const d = EFarmApp.serializeForm('#breedForm');
      const req = this._editId ? EFarmAPI.dairy.updateBreed(this._editId,d) : EFarmAPI.dairy.createBreed(d);
      req.done(() => {
        bootstrap.Modal.getInstance('#breedModal').hide();
        EFarmApp.notify('Race', this._editId ? 'Race mise à jour.':'Race ajoutée.','success');
        this._editId=null; this._loadBreeds();
      });
    });
    $('#breedModal').on('hidden.bs.modal', () => { EFarmApp.resetForm('#breedForm'); this._editId=null; });
    $('#addBreedBtn').on('click', () => { this._editId=null; new bootstrap.Modal('#breedModal').show(); });
  },

  editBreed(id) {
    this._editId=id;
    const b=this._breedData.find(x=>x.id===id);
    if(b) { Object.entries(b).forEach(([k,v])=>$(`#breedForm [name="${k}"]`).val(v)); }
    new bootstrap.Modal('#breedModal').show();
  },

  deleteBreed(id,name) {
    EFarmApp.confirm('Supprimer la race',`Supprimer <strong>${name}</strong> ?`,
      ()=>EFarmAPI.dairy.deleteBreed(id).done(()=>{ EFarmApp.notify('Race','Race supprimée.','success'); this._loadBreeds();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ ÉTABLES & PARCS ══════════ */
  initBarns() {
    EFarmApp.setPageTitle('Étables & Parcs', [
      { label:'Accueil', href:'../../index.html'},{ label:'Dairy'},{ label:'Étables & Parcs'}]);
    this._loadBarns(); this._loadPens(); this._bindBarnForm(); this._bindPenForm();
  },

  _loadBarns() {
    EFarmAPI.dairy.getBarns()
      .done(r => { this._barnData=r.results||r||[]; this._renderBarns(this._barnData); })
      .fail(() => { this._barnData=[
        {id:1,name:'Étable Nord',capacity:30,current_occupancy:24,description:'Vaches laitières'},
        {id:2,name:'Étable Sud',capacity:20,current_occupancy:12,description:'Génisses'},
        {id:3,name:'Maternité A',capacity:10,current_occupancy:4,description:'Vêlage & maternité'},
      ]; this._renderBarns(this._barnData);});
  },

  _renderBarns(list) {
    const html = list.map(b => {
      const pct = b.capacity ? Math.min(100,Math.round((b.current_occupancy||0)/b.capacity*100)) : 0;
      const cls = pct>80?'bg-danger':pct>60?'bg-warning':'bg-success';
      return `<div class="col-12 col-md-6 col-xl-4">
        <div class="ef-card h-100"><div class="card-body">
          <div class="d-flex justify-content-between mb-2">
            <h6 class="fw-bold mb-0">🏚️ ${b.name}</h6>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-outline-primary" onclick="EFarmDairy.editBarn(${b.id})"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger" onclick="EFarmDairy.deleteBarn(${b.id},'${b.name}')"><i class="bi bi-trash"></i></button>
            </div>
          </div>
          <p class="text-muted mb-3" style="font-size:.82rem;">${b.description||'—'}</p>
          <div class="d-flex justify-content-between mb-1" style="font-size:.82rem;">
            <span>Occupation</span><strong>${b.current_occupancy||0} / ${b.capacity||0} têtes</strong>
          </div>
          <div class="progress mb-1" style="height:8px;border-radius:4px;">
            <div class="progress-bar ${cls}" style="width:${pct}%"></div>
          </div>
          <small class="text-muted">${pct}% occupé</small>
        </div></div>
      </div>`;
    }).join('');
    $('#barnsGrid').html(html || '<div class="col-12"><div class="ef-empty"><p>Aucune étable</p></div></div>');
    $('#barnCount').text(list.length);
  },

  _bindBarnForm() {
    $('#barnForm').on('submit', e => {
      e.preventDefault();
      const d=EFarmApp.serializeForm('#barnForm');
      const req=this._editId?EFarmAPI.dairy.updateBarn(this._editId,d):EFarmAPI.dairy.createBarn(d);
      req.done(()=>{ bootstrap.Modal.getInstance('#barnModal').hide(); EFarmApp.notify('Étable',this._editId?'Mise à jour.':'Étable ajoutée.','success'); this._editId=null; this._loadBarns();});
    });
    $('#barnModal').on('hidden.bs.modal',()=>{EFarmApp.resetForm('#barnForm');this._editId=null;});
    $('#addBarnBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#barnModal').show();});
  },

  editBarn(id) {
    this._editId=id;
    const b=this._barnData.find(x=>x.id===id);
    if(b) Object.entries(b).forEach(([k,v])=>$(`#barnForm [name="${k}"]`).val(v));
    new bootstrap.Modal('#barnModal').show();
  },
  deleteBarn(id,name) {
    EFarmApp.confirm('Supprimer l\'étable',`Supprimer <strong>${name}</strong> ?`,
      ()=>EFarmAPI.dairy.deleteBarn(id).done(()=>{EFarmApp.notify('Étable','Supprimée.','success');this._loadBarns();}),
      'Supprimer','btn-danger');
  },

  _loadPens() {
    EFarmAPI.dairy.getPens()
      .done(r=>{this._penData=r.results||r||[];this._renderPens(this._penData);})
      .fail(()=>{this._penData=[
        {id:1,name:'Parc A1',barn:{name:'Étable Nord'},capacity:10,current_occupancy:8},
        {id:2,name:'Parc A2',barn:{name:'Étable Nord'},capacity:10,current_occupancy:6},
        {id:3,name:'Parc B1',barn:{name:'Étable Sud'},capacity:8,current_occupancy:5},
      ];this._renderPens(this._penData);});
  },

  _renderPens(list) {
    const rows=list.map(p=>{
      const pct=p.capacity?Math.round((p.current_occupancy||0)/p.capacity*100):0;
      return `<tr>
        <td><strong>${p.name}</strong></td>
        <td>${p.barn?.name||'—'}</td>
        <td>${p.capacity||'—'}</td>
        <td>${p.current_occupancy||0}</td>
        <td><div class="progress" style="height:6px;width:80px;"><div class="progress-bar bg-success" style="width:${pct}%"></div></div></td>
        <td>
          <button class="btn btn-sm btn-outline-primary" onclick="EFarmDairy.editPen(${p.id})"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-danger ms-1" onclick="EFarmDairy.deletePen(${p.id},'${p.name}')"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`;
    }).join('');
    $('#pensTableBody').html(rows||'<tr><td colspan="6" class="text-center py-3 text-muted">Aucun parc</td></tr>');
    $('#penCount').text(list.length);
  },

  _bindPenForm() {
    EFarmAPI.dairy.getBarns().done(r=>EFarmApp.populateSelect('#penBarnSelect',r.results||r||[],'id','name','Choisir étable...'));
    $('#penForm').on('submit', e=>{
      e.preventDefault();
      const d=EFarmApp.serializeForm('#penForm');
      const req=this._editPenId?EFarmAPI.dairy.updatePen(this._editPenId,d):EFarmAPI.dairy.createPen(d);
      req.done(()=>{bootstrap.Modal.getInstance('#penModal').hide();EFarmApp.notify('Parc',this._editPenId?'Mis à jour.':'Parc ajouté.','success');this._editPenId=null;this._loadPens();});
    });
    $('#penModal').on('hidden.bs.modal',()=>{EFarmApp.resetForm('#penForm');this._editPenId=null;});
    $('#addPenBtn').on('click',()=>{this._editPenId=null;new bootstrap.Modal('#penModal').show();});
  },

  editPen(id) {
    this._editPenId=id;
    const p=this._penData.find(x=>x.id===id);
    if(p) Object.entries(p).forEach(([k,v])=>{if(typeof v!=='object') $(`#penForm [name="${k}"]`).val(v);});
    new bootstrap.Modal('#penModal').show();
  },
  deletePen(id,name) {
    EFarmApp.confirm('Supprimer le parc',`Supprimer <strong>${name}</strong> ?`,
      ()=>EFarmAPI.dairy.deletePen(id).done(()=>{EFarmApp.notify('Parc','Supprimé.','success');this._loadPens();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ MOUVEMENTS ══════════ */
  initMovements() {
    EFarmApp.setPageTitle('Mouvements des Vaches', [
      { label:'Accueil', href:'../../index.html'},{ label:'Dairy'},{ label:'Mouvements'}]);
    this._loadBarnMovements(); this._loadPenMovements(); this._bindMovementForm();
    EFarmExport.bindToolbar('#exportMovements',()=>({
      data:[...this._barnMovData,...this._penMovData],
      columns:[{key:'cow.tag_number',label:'Vache'},{key:'movement_date',label:'Date'},{key:'reason',label:'Raison'}],
      title:'Mouvements Vaches'}),'efarm_mouvements');
  },

  _barnMovData:[], _penMovData:[],

  _loadBarnMovements() {
    EFarmAPI.dairy.getBarnMovements({page_size:100})
      .done(r=>{this._barnMovData=r.results||r||[];this._renderBarnMov(this._barnMovData);})
      .fail(()=>this._renderBarnMov([
        {id:1,cow:{tag_number:'C-001'},previous_barn:{name:'—'},new_barn:{name:'Étable Nord'},movement_date:'2025-01-10',reason:'Placement initial'},
        {id:2,cow:{tag_number:'C-002'},previous_barn:{name:'Étable Nord'},new_barn:{name:'Maternité A'},movement_date:'2025-01-20',reason:'Pré-vêlage'},
      ]));
  },

  _renderBarnMov(list) {
    $('#barnMovTableBody').html(list.map(m=>`<tr>
      <td><span class="mono-tag">${m.cow?.tag_number||'—'}</span></td>
      <td>${m.previous_barn?.name||'—'}</td><td><i class="bi bi-arrow-right text-primary"></i></td>
      <td><strong>${m.new_barn?.name||'—'}</strong></td>
      <td>${EFarmApp.formatDate(m.movement_date)}</td><td>${m.reason||'—'}</td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-3 text-muted">Aucun mouvement étable</td></tr>');
  },

  _loadPenMovements() {
    EFarmAPI.dairy.getPenMovements({page_size:100})
      .done(r=>{this._penMovData=r.results||r||[];this._renderPenMov(this._penMovData);})
      .fail(()=>this._renderPenMov([
        {id:1,cow:{tag_number:'C-003'},previous_pen:{name:'Parc A1'},new_pen:{name:'Parc B1'},movement_date:'2025-02-01',reason:'Regroupement'},
      ]));
  },

  _renderPenMov(list) {
    $('#penMovTableBody').html(list.map(m=>`<tr>
      <td><span class="mono-tag">${m.cow?.tag_number||'—'}</span></td>
      <td>${m.previous_pen?.name||'—'}</td><td><i class="bi bi-arrow-right text-primary"></i></td>
      <td><strong>${m.new_pen?.name||'—'}</strong></td>
      <td>${EFarmApp.formatDate(m.movement_date)}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairy.deletePenMov(${m.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-3 text-muted">Aucun mouvement parc</td></tr>');
  },

  _bindMovementForm() {
    EFarmAPI.dairy.getCows({page_size:200}).done(r=>EFarmApp.populateSelect('#movCow',r.results||r||[],'id','tag_number','Choisir vache...'));
    EFarmAPI.dairy.getPens({page_size:100}).done(r=>EFarmApp.populateSelect('#movNewPen',r.results||r||[],'id','name','Nouveau parc...'));
    $('#movementForm').on('submit', e=>{
      e.preventDefault();
      EFarmAPI.dairy.createPenMovement(EFarmApp.serializeForm('#movementForm'))
        .done(()=>{bootstrap.Modal.getInstance('#movementModal').hide();EFarmApp.notify('Mouvement','Enregistré.','success');this._loadPenMovements();});
    });
    $('#addMovBtn').on('click',()=>new bootstrap.Modal('#movementModal').show());
  },

  deletePenMov(id) {
    EFarmApp.confirm('Supprimer','Supprimer ce mouvement ?',
      ()=>EFarmAPI.dairy.deletePenMovement(id).done(()=>{EFarmApp.notify('Mouvement','Supprimé.','success');this._loadPenMovements();}),
      'Supprimer','btn-danger');
  },
};
