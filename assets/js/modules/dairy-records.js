/**
 * eFarm — Module Dairy Records (Module 3)
 * assets/js/modules/dairy-records.js
 *
 * CRUD pour : milk · weight · heat · insemination · inseminator
 *             pregnancy · lactation · quarantine · culling
 */
'use strict';

const EFarmDairyRecords = {

  _dt: null, _editId: null,
  _milkData:[], _weightData:[], _heatData:[], _insemData:[], _inseminatorData:[],
  _pregData:[], _lactData:[], _quarData:[], _cullData:[],

  /* ══ Helpers communs ══ */
  _setupCowSelect(selector) {
    EFarmAPI.dairy.getCows({ page_size:500 }).done(r =>
      EFarmApp.populateSelect(selector, r.results||r||[], 'id', 'tag_number', 'Sélectionner une vache...'));
  },

  _bindGenericForm(formId, modalId, submitFn, editFn, postSave) {
    $(`#${formId}`).on('submit', e => {
      e.preventDefault();
      const data = EFarmApp.serializeForm(`#${formId}`);
      const $btn = $(`#${formId} [type="submit"]`).prop('disabled', true);
      submitFn(this._editId, data)
        .done(() => {
          bootstrap.Modal.getInstance(`#${modalId}`).hide();
          EFarmApp.notify('Enregistrement', this._editId ? 'Mis à jour.' : 'Ajouté.', 'success');
          this._editId = null;
          postSave();
        })
        .fail(xhr => { if (xhr.responseJSON) EFarmApp.showValidationErrors(`#${formId}`, xhr.responseJSON); })
        .always(() => $btn.prop('disabled', false));
    });
    $(`#${modalId}`).on('hidden.bs.modal', () => { EFarmApp.resetForm(`#${formId}`); this._editId = null; });
  },

  /* ══════════ PRODUCTION LAIT ══════════ */
  initMilk() {
    EFarmApp.setPageTitle('Production Laitière', [
      {label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Production Lait'}]);
    this._setupCowSelect('#milkCow');
    this._loadMilk();
    this._bindGenericForm('milkForm','milkModal',
      (id,d) => id ? EFarmAPI.dairyRecords.updateMilkRecord(id,d) : EFarmAPI.dairyRecords.createMilkRecord(d),
      null, () => this._loadMilk());
    $('#addMilkBtn').on('click', () => { this._editId=null; new bootstrap.Modal('#milkModal').show(); });
    EFarmExport.bindToolbar('#exportMilk', () => ({
      data: this._milkData,
      columns:[{key:'cow.tag_number',label:'Vache'},{key:'milking_date',label:'Date'},{key:'morning_milk',label:'Matin (L)'},{key:'afternoon_milk',label:'Soir (L)'},{key:'total_milk',label:'Total (L)'}],
      title:'Production Laitière'}), 'efarm_lait');
  },

  _loadMilk() {
    EFarmApp.showLoadingIn('#milkTableBody');
    EFarmAPI.dairyRecords.getMilkRecords({ page_size:200, ordering:'-milking_date' })
      .done(r => { this._milkData=r.results||r||[]; this._renderMilk(this._milkData); })
      .fail(() => { this._milkData=this._demoMilk(); this._renderMilk(this._milkData); });
  },

  _demoMilk: () => [
    {id:1,cow:{tag_number:'C-001'},milking_date:'2025-02-24',morning_milk:14.5,afternoon_milk:12.2,total_milk:26.7,notes:''},
    {id:2,cow:{tag_number:'C-004'},milking_date:'2025-02-24',morning_milk:11.0,afternoon_milk:9.8,total_milk:20.8,notes:''},
    {id:3,cow:{tag_number:'C-001'},milking_date:'2025-02-23',morning_milk:15.1,afternoon_milk:13.0,total_milk:28.1,notes:''},
  ],

  _renderMilk(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    $('#milkTableBody').html(list.map(m=>`<tr>
      <td><span class="mono-tag">${m.cow?.tag_number||'—'}</span></td>
      <td>${EFarmApp.formatDate(m.milking_date)}</td>
      <td class="text-end">${m.morning_milk!=null?m.morning_milk+' L':'—'}</td>
      <td class="text-end">${m.afternoon_milk!=null?m.afternoon_milk+' L':'—'}</td>
      <td class="text-end"><strong>${m.total_milk!=null?EFarmApp.formatNumber(m.total_milk,1)+' L':'—'}</strong></td>
      <td>${m.notes||'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deleteMilk(${m.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="7" class="text-center py-4 text-muted">Aucun enregistrement</td></tr>');
    this._dt=EFarmApp.initDataTable('#milkTable',{columnDefs:[{orderable:false,targets:6}],order:[[1,'desc']]});
  },

  deleteMilk(id) {
    EFarmApp.confirm('Supprimer', 'Supprimer cet enregistrement de traite ?',
      () => EFarmAPI.dairyRecords.deleteMilkRecord(id).done(()=>{EFarmApp.notify('Lait','Supprimé.','success');this._loadMilk();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ PESÉES ══════════ */
  initWeight() {
    EFarmApp.setPageTitle('Pesées', [{label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Pesées'}]);
    this._setupCowSelect('#weightCow');
    this._loadWeight();
    this._bindGenericForm('weightForm','weightModal',
      (id,d) => id ? EFarmAPI.dairyRecords.updateMilkRecord(id,d) : EFarmAPI.dairyRecords.createWeightRecord(d),
      null, () => this._loadWeight());
    $('#addWeightBtn').on('click', () => { this._editId=null; new bootstrap.Modal('#weightModal').show(); });
    EFarmExport.bindToolbar('#exportWeight', () => ({
      data:this._weightData,
      columns:[{key:'cow.tag_number',label:'Vache'},{key:'weight_date',label:'Date'},{key:'weight',label:'Poids (kg)'},{key:'notes',label:'Notes'}],
      title:'Pesées'}), 'efarm_pesees');
  },

  _loadWeight() {
    EFarmAPI.dairyRecords.getWeightRecords({ page_size:200, ordering:'-weight_date' })
      .done(r=>{this._weightData=r.results||r||[];this._renderWeight(this._weightData);})
      .fail(()=>{this._weightData=[
        {id:1,cow:{tag_number:'C-001'},weight_date:'2025-02-20',weight:520,body_condition_score:3.5},
        {id:2,cow:{tag_number:'C-002'},weight_date:'2025-02-20',weight:385,body_condition_score:3.0},
      ];this._renderWeight(this._weightData);});
  },

  _renderWeight(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    $('#weightTableBody').html(list.map(w=>`<tr>
      <td><span class="mono-tag">${w.cow?.tag_number||'—'}</span></td>
      <td>${EFarmApp.formatDate(w.weight_date)}</td>
      <td class="text-end"><strong>${w.weight?EFarmApp.formatNumber(w.weight)+' kg':'—'}</strong></td>
      <td class="text-end">${w.body_condition_score||'—'}</td>
      <td>${w.notes||'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deleteWeight(${w.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-4 text-muted">Aucune pesée</td></tr>');
    this._dt=EFarmApp.initDataTable('#weightTable',{columnDefs:[{orderable:false,targets:5}],order:[[1,'desc']]});
  },

  deleteWeight(id) {
    EFarmApp.confirm('Supprimer','Supprimer cette pesée ?',
      ()=>EFarmAPI.dairyRecords.deleteWeightRecord(id).done(()=>{EFarmApp.notify('Pesée','Supprimée.','success');this._loadWeight();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ CHALEURS ══════════ */
  initHeat() {
    EFarmApp.setPageTitle('Chaleurs (Œstrus)', [{label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Chaleurs'}]);
    this._setupCowSelect('#heatCow');
    this._loadHeat();
    this._bindGenericForm('heatForm','heatModal',
      (id,d) => id ? EFarmAPI.dairyRecords.createHeatRecord(d) : EFarmAPI.dairyRecords.createHeatRecord(d),
      null, () => this._loadHeat());
    $('#addHeatBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#heatModal').show();});
    EFarmExport.bindToolbar('#exportHeat',()=>({data:this._heatData,columns:[{key:'cow.tag_number',label:'Vache'},{key:'observation_date',label:'Date observation'},{key:'heat_intensity',label:'Intensité'},{key:'initiated',label:'Initié'}],title:'Chaleurs'}),'efarm_chaleurs');
  },

  _loadHeat() {
    EFarmAPI.dairyRecords.getHeatRecords({page_size:200,ordering:'-observation_date'})
      .done(r=>{this._heatData=r.results||r||[];this._renderHeat(this._heatData);})
      .fail(()=>{this._heatData=[
        {id:1,cow:{tag_number:'C-001'},observation_date:'2025-02-15',heat_intensity:'Strong',initiated:true},
        {id:2,cow:{tag_number:'C-004'},observation_date:'2025-02-18',heat_intensity:'Mild',initiated:false},
      ];this._renderHeat(this._heatData);});
  },

  _renderHeat(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    const INT={Strong:'ef-badge-danger',Mild:'ef-badge-warning',Weak:'ef-badge-muted'};
    $('#heatTableBody').html(list.map(h=>`<tr>
      <td><span class="mono-tag">${h.cow?.tag_number||'—'}</span></td>
      <td>${EFarmApp.formatDate(h.observation_date)}</td>
      <td><span class="ef-badge ${INT[h.heat_intensity]||'ef-badge-info'}">${h.heat_intensity||'—'}</span></td>
      <td>${h.initiated?'<span class="ef-badge ef-badge-success">Oui</span>':'<span class="ef-badge ef-badge-muted">Non</span>'}</td>
      <td>${h.notes||'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deleteHeat(${h.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-4 text-muted">Aucune chaleur enregistrée</td></tr>');
    this._dt=EFarmApp.initDataTable('#heatTable',{columnDefs:[{orderable:false,targets:5}],order:[[1,'desc']]});
  },

  deleteHeat(id) {
    EFarmApp.confirm('Supprimer','Supprimer cet enregistrement ?',
      ()=>EFarmAPI.dairyRecords.deleteHeatRecord(id).done(()=>{EFarmApp.notify('Chaleur','Supprimée.','success');this._loadHeat();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ INSÉMINATIONS ══════════ */
  initInsemination() {
    EFarmApp.setPageTitle('Inséminations', [{label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Inséminations'}]);
    this._setupCowSelect('#insemCow');
    EFarmAPI.dairyRecords.getInseminators({page_size:100}).done(r=>
      EFarmApp.populateSelect('#insemTechnician', r.results||r||[], 'id', 'name', 'Inséminateur...'));
    this._loadInsemination();
    this._bindGenericForm('insemForm','insemModal',
      (id,d)=>id?EFarmAPI.dairyRecords.createInsemination(d):EFarmAPI.dairyRecords.createInsemination(d),
      null,()=>this._loadInsemination());
    $('#addInsemBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#insemModal').show();});
    EFarmExport.bindToolbar('#exportInsem',()=>({data:this._insemData,columns:[{key:'cow.tag_number',label:'Vache'},{key:'insemination_date',label:'Date'},{key:'method',label:'Méthode'},{key:'success',label:'Succès'}],title:'Inséminations'}),'efarm_inseminations');
  },

  _loadInsemination() {
    EFarmAPI.dairyRecords.getInseminations({page_size:200,ordering:'-insemination_date'})
      .done(r=>{this._insemData=r.results||r||[];this._renderInsemination(this._insemData);})
      .fail(()=>{this._insemData=[
        {id:1,cow:{tag_number:'C-001'},insemination_date:'2025-02-10',method:'AI',technician:{name:'Dr. Koffi'},success:true,semen_reference:'SEM-2025-B3'},
        {id:2,cow:{tag_number:'C-004'},insemination_date:'2025-01-28',method:'Natural',technician:null,success:false,semen_reference:''},
      ];this._renderInsemination(this._insemData);});
  },

  _renderInsemination(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    $('#insemTableBody').html(list.map(i=>`<tr>
      <td><span class="mono-tag">${i.cow?.tag_number||'—'}</span></td>
      <td>${EFarmApp.formatDate(i.insemination_date)}</td>
      <td><span class="ef-badge ef-badge-info">${i.method||'—'}</span></td>
      <td>${i.technician?.name||i.technician||'—'}</td>
      <td><span class="mono-tag">${i.semen_reference||'—'}</span></td>
      <td>${i.success?'<span class="ef-badge ef-badge-success">✓ Succès</span>':'<span class="ef-badge ef-badge-danger">✗ Échec</span>'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deleteInsem(${i.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="7" class="text-center py-4 text-muted">Aucune insémination</td></tr>');
    this._dt=EFarmApp.initDataTable('#insemTable',{columnDefs:[{orderable:false,targets:6}],order:[[1,'desc']]});
  },

  deleteInsem(id) {
    EFarmApp.confirm('Supprimer','Supprimer cette insémination ?',
      ()=>EFarmAPI.dairyRecords.deleteInsemination(id).done(()=>{EFarmApp.notify('Insémination','Supprimée.','success');this._loadInsemination();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ INSÉMINATEURS ══════════ */
  initInseminator() {
    EFarmApp.setPageTitle('Inséminateurs', [{label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Inséminateurs'}]);
    this._loadInseminator();
    this._bindGenericForm('inseminatorForm','inseminatorModal',
      (id,d)=>id?EFarmAPI.dairyRecords.createInseminator(d):EFarmAPI.dairyRecords.createInseminator(d),
      null,()=>this._loadInseminator());
    $('#addInseminatorBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#inseminatorModal').show();});
  },

  _loadInseminator() {
    EFarmAPI.dairyRecords.getInseminators({page_size:100})
      .done(r=>{this._inseminatorData=r.results||r||[];this._renderInseminator(this._inseminatorData);})
      .fail(()=>{this._inseminatorData=[
        {id:1,name:'Dr. Koffi Mensah',license:'LIC-2025-001',phone:'+229 97 12 34 56',specialization:'Bovins laitiers'},
        {id:2,name:'Tech. Ahouéfa',license:'LIC-2025-002',phone:'+229 95 78 90 12',specialization:'Bovins viande'},
      ];this._renderInseminator(this._inseminatorData);});
  },

  _renderInseminator(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    $('#inseminatorTableBody').html(list.map(t=>`<tr>
      <td><strong>${t.name}</strong></td>
      <td><span class="mono-tag">${t.license||'—'}</span></td>
      <td>${t.phone||'—'}</td>
      <td>${t.specialization||'—'}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary me-1" onclick="EFarmDairyRecords.editInseminator(${t.id})"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deleteInseminator(${t.id},'${t.name}')"><i class="bi bi-trash"></i></button>
      </td>
    </tr>`).join('')||'<tr><td colspan="5" class="text-center py-4 text-muted">Aucun inséminateur</td></tr>');
    this._dt=EFarmApp.initDataTable('#inseminatorTable',{columnDefs:[{orderable:false,targets:4}]});
  },

  editInseminator(id) {
    this._editId=id;
    const t=this._inseminatorData.find(x=>x.id===id);
    if(t) Object.entries(t).forEach(([k,v])=>$(`#inseminatorForm [name="${k}"]`).val(v));
    new bootstrap.Modal('#inseminatorModal').show();
  },

  deleteInseminator(id,name) {
    EFarmApp.confirm('Supprimer',`Supprimer <strong>${name}</strong> ?`,
      ()=>EFarmAPI.dairyRecords.deleteInseminator(id).done(()=>{EFarmApp.notify('Inséminateur','Supprimé.','success');this._loadInseminator();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ GESTATIONS ══════════ */
  initPregnancy() {
    EFarmApp.setPageTitle('Gestations', [{label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Gestations'}]);
    this._setupCowSelect('#pregCow');
    this._loadPregnancy();
    this._bindGenericForm('pregForm','pregModal',
      (id,d)=>id?EFarmAPI.dairyRecords.createPregnancy(d):EFarmAPI.dairyRecords.createPregnancy(d),
      null,()=>this._loadPregnancy());
    $('#addPregBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#pregModal').show();});
    EFarmExport.bindToolbar('#exportPreg',()=>({data:this._pregData,columns:[{key:'cow.tag_number',label:'Vache'},{key:'conception_date',label:'Conception'},{key:'due_date',label:'Vêlage prévu'},{key:'pregnancy_status',label:'Statut'}],title:'Gestations'}),'efarm_gestations');
  },

  _loadPregnancy() {
    EFarmAPI.dairyRecords.getPregnancies({page_size:200,ordering:'-conception_date'})
      .done(r=>{this._pregData=r.results||r||[];this._renderPregnancy(this._pregData);})
      .fail(()=>{this._pregData=[
        {id:1,cow:{tag_number:'C-001'},conception_date:'2024-11-15',due_date:'2025-08-15',pregnancy_status:'Confirmed',weeks_pregnant:14},
        {id:2,cow:{tag_number:'C-002'},conception_date:'2024-12-01',due_date:'2025-09-01',pregnancy_status:'Suspected',weeks_pregnant:11},
      ];this._renderPregnancy(this._pregData);});
  },

  _renderPregnancy(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    const STAT={Confirmed:'ef-badge-success',Suspected:'ef-badge-warning',Negative:'ef-badge-danger'};
    $('#pregTableBody').html(list.map(p=>`<tr>
      <td><span class="mono-tag">${p.cow?.tag_number||'—'}</span></td>
      <td>${EFarmApp.formatDate(p.conception_date)}</td>
      <td><strong>${EFarmApp.formatDate(p.due_date)}</strong></td>
      <td>${p.weeks_pregnant!=null?`<span class="ef-badge ef-badge-info">${p.weeks_pregnant} sem.</span>`:'—'}</td>
      <td><span class="ef-badge ${STAT[p.pregnancy_status]||'ef-badge-muted'}">${p.pregnancy_status||'—'}</span></td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deletePreg(${p.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-4 text-muted">Aucune gestation</td></tr>');
    this._dt=EFarmApp.initDataTable('#pregTable',{columnDefs:[{orderable:false,targets:5}],order:[[1,'desc']]});
  },

  deletePreg(id) {
    EFarmApp.confirm('Supprimer','Supprimer ce suivi de gestation ?',
      ()=>EFarmAPI.dairyRecords.deletePregnancy(id).done(()=>{EFarmApp.notify('Gestation','Supprimée.','success');this._loadPregnancy();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ LACTATIONS ══════════ */
  initLactation() {
    EFarmApp.setPageTitle('Lactations', [{label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Lactations'}]);
    this._setupCowSelect('#lactCow');
    this._loadLactation();
    this._bindGenericForm('lactForm','lactModal',
      (id,d)=>id?EFarmAPI.dairyRecords.createLactation(d):EFarmAPI.dairyRecords.createLactation(d),
      null,()=>this._loadLactation());
    $('#addLactBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#lactModal').show();});
    EFarmExport.bindToolbar('#exportLact',()=>({data:this._lactData,columns:[{key:'cow.tag_number',label:'Vache'},{key:'start_date',label:'Début'},{key:'end_date',label:'Fin'},{key:'lactation_number',label:'N° Lactation'}],title:'Lactations'}),'efarm_lactations');
  },

  _loadLactation() {
    EFarmAPI.dairyRecords.getLactations({page_size:200,ordering:'-start_date'})
      .done(r=>{this._lactData=r.results||r||[];this._renderLactation(this._lactData);})
      .fail(()=>{this._lactData=[
        {id:1,cow:{tag_number:'C-001'},start_date:'2024-09-01',end_date:null,lactation_number:3,average_daily_production:26.5},
        {id:2,cow:{tag_number:'C-004'},start_date:'2024-10-15',end_date:null,lactation_number:2,average_daily_production:21.0},
      ];this._renderLactation(this._lactData);});
  },

  _renderLactation(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    $('#lactTableBody').html(list.map(l=>`<tr>
      <td><span class="mono-tag">${l.cow?.tag_number||'—'}</span></td>
      <td>${EFarmApp.formatDate(l.start_date)}</td>
      <td>${l.end_date?EFarmApp.formatDate(l.end_date):'<span class="ef-badge ef-badge-success">En cours</span>'}</td>
      <td class="text-center"><span class="ef-badge ef-badge-primary">#${l.lactation_number||1}</span></td>
      <td class="text-end">${l.average_daily_production?EFarmApp.formatNumber(l.average_daily_production,1)+' L/j':'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deleteLact(${l.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-4 text-muted">Aucune lactation</td></tr>');
    this._dt=EFarmApp.initDataTable('#lactTable',{columnDefs:[{orderable:false,targets:5}],order:[[1,'desc']]});
  },

  deleteLact(id) {
    EFarmApp.confirm('Supprimer','Supprimer ce cycle de lactation ?',
      ()=>EFarmAPI.dairyRecords.deleteLactation(id).done(()=>{EFarmApp.notify('Lactation','Supprimée.','success');this._loadLactation();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ QUARANTAINE ══════════ */
  initQuarantine() {
    EFarmApp.setPageTitle('Quarantaine', [{label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Quarantaine'}]);
    this._setupCowSelect('#quarCow');
    this._loadQuarantine();
    this._bindGenericForm('quarForm','quarModal',
      (id,d)=>id?EFarmAPI.dairyRecords.createQuarantine(d):EFarmAPI.dairyRecords.createQuarantine(d),
      null,()=>this._loadQuarantine());
    $('#addQuarBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#quarModal').show();});
    EFarmExport.bindToolbar('#exportQuar',()=>({data:this._quarData,columns:[{key:'cow.tag_number',label:'Vache'},{key:'start_date',label:'Début'},{key:'end_date',label:'Fin'},{key:'reason',label:'Raison'},{key:'recovery_outcome',label:'Issue'}],title:'Quarantaines'}),'efarm_quarantaine');
  },

  _loadQuarantine() {
    EFarmAPI.dairyRecords.getQuarantines({page_size:200,ordering:'-start_date'})
      .done(r=>{this._quarData=r.results||r||[];this._renderQuarantine(this._quarData);})
      .fail(()=>{this._quarData=[
        {id:1,cow:{tag_number:'C-001'},start_date:'2025-02-01',end_date:null,reason:'Mastite suspecte',recovery_outcome:null},
        {id:2,cow:{tag_number:'C-003'},start_date:'2025-01-10',end_date:'2025-01-20',reason:'Boiterie',recovery_outcome:'Recovered'},
      ];this._renderQuarantine(this._quarData);});
  },

  _renderQuarantine(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    const OUT={Recovered:'ef-badge-success',Dead:'ef-badge-danger',Culled:'ef-badge-warning'};
    $('#quarTableBody').html(list.map(q=>`<tr>
      <td><span class="mono-tag">${q.cow?.tag_number||'—'}</span></td>
      <td>${EFarmApp.formatDate(q.start_date)}</td>
      <td>${q.end_date?EFarmApp.formatDate(q.end_date):'<span class="ef-badge ef-badge-danger">En cours</span>'}</td>
      <td>${q.reason||'—'}</td>
      <td>${q.recovery_outcome?`<span class="ef-badge ${OUT[q.recovery_outcome]||'ef-badge-muted'}">${q.recovery_outcome}</span>`:'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deleteQuar(${q.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-4 text-muted">Aucune quarantaine</td></tr>');
    this._dt=EFarmApp.initDataTable('#quarTable',{columnDefs:[{orderable:false,targets:5}],order:[[1,'desc']]});
  },

  deleteQuar(id) {
    EFarmApp.confirm('Supprimer','Supprimer ce record de quarantaine ?',
      ()=>EFarmAPI.dairyRecords.deleteQuarantine(id).done(()=>{EFarmApp.notify('Quarantaine','Supprimée.','success');this._loadQuarantine();}),
      'Supprimer','btn-danger');
  },

  /* ══════════ RÉFORME / CULLING ══════════ */
  initCulling() {
    EFarmApp.setPageTitle('Réforme du Troupeau', [{label:'Accueil',href:'../../index.html'},{label:'Dairy'},{label:'Réforme'}]);
    this._setupCowSelect('#cullCow');
    this._loadCulling();
    this._bindGenericForm('cullForm','cullModal',
      (id,d)=>id?EFarmAPI.dairyRecords.createCullingRecord(d):EFarmAPI.dairyRecords.createCullingRecord(d),
      null,()=>this._loadCulling());
    $('#addCullBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#cullModal').show();});
    EFarmExport.bindToolbar('#exportCull',()=>({data:this._cullData,columns:[{key:'cow.tag_number',label:'Vache'},{key:'culling_date',label:'Date'},{key:'method',label:'Méthode'},{key:'reason',label:'Raison'}],title:'Réforme Troupeau'}),'efarm_reforme');
  },

  _loadCulling() {
    EFarmAPI.dairyRecords.getCullingRecords({page_size:200,ordering:'-culling_date'})
      .done(r=>{this._cullData=r.results||r||[];this._renderCulling(this._cullData);})
      .fail(()=>{this._cullData=[
        {id:1,cow:{tag_number:'C-007'},culling_date:'2025-01-15',method:'Sold',reason:'Low production',weight_at_culling:480,price:850000},
        {id:2,cow:{tag_number:'C-009'},culling_date:'2024-12-20',method:'Slaughter',reason:'Chronic mastitis',weight_at_culling:430,price:620000},
      ];this._renderCulling(this._cullData);});
  },

  _renderCulling(list) {
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    const METH={Sold:'ef-badge-info',Slaughter:'ef-badge-danger',Dead:'ef-badge-muted'};
    $('#cullTableBody').html(list.map(c=>`<tr>
      <td><span class="mono-tag">${c.cow?.tag_number||'—'}</span></td>
      <td>${EFarmApp.formatDate(c.culling_date)}</td>
      <td><span class="ef-badge ${METH[c.method]||'ef-badge-muted'}">${c.method||'—'}</span></td>
      <td>${c.reason||'—'}</td>
      <td class="text-end">${c.weight_at_culling?c.weight_at_culling+' kg':'—'}</td>
      <td class="text-end">${c.price?EFarmApp.formatNumber(c.price)+' FCFA':'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmDairyRecords.deleteCull(${c.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="7" class="text-center py-4 text-muted">Aucun enregistrement de réforme</td></tr>');
    this._dt=EFarmApp.initDataTable('#cullTable',{columnDefs:[{orderable:false,targets:6}],order:[[1,'desc']]});
  },

  deleteCull(id) {
    EFarmApp.confirm('Supprimer','Supprimer cet enregistrement ?',
      ()=>EFarmAPI.dairyRecords.deleteCullingRecord(id).done(()=>{EFarmApp.notify('Réforme','Supprimé.','success');this._loadCulling();}),
      'Supprimer','btn-danger');
  },
};
