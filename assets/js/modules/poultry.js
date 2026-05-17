/**
 * eFarm — Module Poultry (Module 5)
 * Référence: /poultry/flocks/ · housing · eggs · breeds · movements · inspections · sources
 */
'use strict';

const EFarmPoultry = {
  _dt:null,_editId:null,
  _flockData:[],_housingData:[],_eggData:[],_breedData:[],_movData:[],_inspData:[],_srcData:[],

  _flockSelect(sel){EFarmAPI.poultry.getFlocks({page_size:200}).done(r=>EFarmApp.populateSelect(sel,r.results||r||[],'id','name','Choisir troupeau...'));},

  _bindForm(fId,mId,createFn,updateFn,refresh){
    $(`#${fId}`).on('submit',e=>{
      e.preventDefault();
      const d=EFarmApp.serializeForm(`#${fId}`);
      const $b=$(`#${fId} [type="submit"]`).prop('disabled',true);
      const req=this._editId?updateFn(this._editId,d):createFn(d);
      req.done(()=>{bootstrap.Modal.getInstance(`#${mId}`).hide();EFarmApp.notify('OK',this._editId?'Mis à jour.':'Ajouté.','success');this._editId=null;refresh();})
        .fail(xhr=>{if(xhr.responseJSON)EFarmApp.showValidationErrors(`#${fId}`,xhr.responseJSON);})
        .always(()=>$b.prop('disabled',false));
    });
    $(`#${mId}`).on('hidden.bs.modal',()=>{EFarmApp.resetForm(`#${fId}`);this._editId=null;});
  },

  /* ═══ TROUPEAUX ═══ */
  initFlocks(){
    EFarmApp.setPageTitle('Gestion des Troupeaux',[{label:'Accueil',href:'../../index.html'},{label:'Poultry'},{label:'Troupeaux'}]);
    this._loadFlocks();
    EFarmAPI.poultry.getBreeds({page_size:100}).done(r=>EFarmApp.populateSelect('#flockBreed',r.results||r||[],'id','name','Race...'));
    EFarmAPI.poultry.getHousing({page_size:100}).done(r=>EFarmApp.populateSelect('#flockHousing',r.results||r||[],'id','name','Hébergement...'));
    EFarmAPI.poultry.getSources({page_size:100}).done(r=>EFarmApp.populateSelect('#flockSource',r.results||r||[],'id','name','Source...'));
    this._bindForm('flockForm','flockModal',d=>EFarmAPI.poultry.createFlock(d),(id,d)=>EFarmAPI.poultry.updateFlock(id,d),()=>this._loadFlocks());
    $('#addFlockBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#flockModal').show();});
    EFarmExport.bindToolbar('#exportFlocks',()=>({data:this._flockData,columns:[{key:'name',label:'Nom'},{key:'breed.name',label:'Race'},{key:'housing.name',label:'Hébergement'},{key:'current_count',label:'Effectif'},{key:'status',label:'Statut'}],title:'Troupeaux'}),'efarm_troupeaux');
  },

  _loadFlocks(){
    EFarmApp.showLoadingIn('#flockTableWrap');
    EFarmAPI.poultry.getFlocks({page_size:200})
      .done(r=>{this._flockData=r.results||r||[];this._renderFlocks(this._flockData);$('#flockCount').text(r.count||this._flockData.length);})
      .fail(()=>{this._flockData=[
        {id:1,name:'Troupeau Alpha',breed:{name:'Cobb 500'},housing:{name:'Poulailler A'},current_count:500,status:'active',date_of_placement:'2025-01-15',source:{name:'GEPAB'}},
        {id:2,name:'Troupeau Beta', breed:{name:'ISA Brown'},housing:{name:'Poulailler B'},current_count:350,status:'active',date_of_placement:'2024-12-01',source:{name:'SONEPI'}},
      ];this._renderFlocks(this._flockData);$('#flockCount').text(this._flockData.length);});
  },

  _renderFlocks(list){
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    const STAT={active:'ef-badge-success',closed:'ef-badge-muted',pending:'ef-badge-warning'};
    $('#flockTableBody').html(list.map(f=>`<tr>
      <td><strong>${f.name}</strong></td><td>${f.breed?.name||'—'}</td><td>${f.housing?.name||'—'}</td>
      <td class="text-end"><strong>${EFarmApp.formatNumber(f.current_count||0)}</strong></td>
      <td>${EFarmApp.formatDate(f.date_of_placement)}</td>
      <td><span class="ef-badge ${STAT[f.status]||'ef-badge-muted'}">${f.status||'—'}</span></td>
      <td>${f.source?.name||'—'}</td>
      <td><button class="btn btn-sm btn-outline-primary me-1" onclick="EFarmPoultry.editFlock(${f.id})"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-danger" onclick="EFarmPoultry.deleteFlock(${f.id},'${f.name}')"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="8" class="text-center py-4 text-muted">Aucun troupeau</td></tr>');
    this._dt=EFarmApp.initDataTable('#flockTable',{columnDefs:[{orderable:false,targets:7}],order:[[0,'asc']]});
  },

  editFlock(id){this._editId=id;EFarmAPI.poultry.getFlock(id).done(f=>{Object.entries(f).forEach(([k,v])=>{const $fi=$(`#flockForm [name="${k}"]`);if($fi.length)$fi.val(typeof v==='object'&&v?v.id:v);});new bootstrap.Modal('#flockModal').show();});},
  deleteFlock(id,name){EFarmApp.confirm('Supprimer',`Supprimer <strong>${name}</strong> ?`,()=>EFarmAPI.poultry.deleteFlock(id).done(()=>{EFarmApp.notify('Troupeau','Supprimé.','success');this._loadFlocks();}),'Supprimer','btn-danger');},

  /* ═══ HÉBERGEMENTS ═══ */
  initHousing(){
    EFarmApp.setPageTitle('Hébergements Avicoles',[{label:'Accueil',href:'../../index.html'},{label:'Poultry'},{label:'Hébergements'}]);
    this._loadHousing();
    this._bindForm('housingForm','housingModal',d=>EFarmAPI.poultry.createHousing(d),(id,d)=>EFarmAPI.poultry.updateHousing(id,d),()=>this._loadHousing());
    $('#addHousingBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#housingModal').show();});
  },

  _loadHousing(){
    EFarmAPI.poultry.getHousing({page_size:100})
      .done(r=>{this._housingData=r.results||r||[];this._renderHousing(this._housingData);})
      .fail(()=>{this._housingData=[
        {id:1,name:'Poulailler A',type:'Broiler',capacity:600,current_count:500,length:30,width:12,last_disinfection:'2025-01-10'},
        {id:2,name:'Poulailler B',type:'Layer',capacity:400,current_count:350,length:25,width:10,last_disinfection:'2024-12-20'},
      ];this._renderHousing(this._housingData);});
  },

  _renderHousing(list){
    const cards=list.map(h=>{const pct=h.capacity?Math.min(100,Math.round((h.current_count||0)/h.capacity*100)):0;const cls=pct>80?'bg-danger':pct>60?'bg-warning':'bg-success';
      return `<div class="col-12 col-md-6 col-xl-4"><div class="ef-card h-100"><div class="card-body">
        <div class="d-flex justify-content-between mb-2">
          <h6 class="fw-bold mb-0">🏠 ${h.name}</h6>
          <div class="d-flex gap-1"><button class="btn btn-sm btn-outline-primary" onclick="EFarmPoultry.editHousing(${h.id})"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-danger" onclick="EFarmPoultry.deleteHousing(${h.id},'${h.name}')"><i class="bi bi-trash"></i></button></div></div>
        <div class="d-flex gap-2 mb-3"><span class="ef-badge ef-badge-info">${h.type||'Standard'}</span><span class="ef-badge ef-badge-muted">${h.length||0}m × ${h.width||0}m</span></div>
        <div class="d-flex justify-content-between mb-1" style="font-size:.82rem;"><span>Occupation</span><strong>${h.current_count||0} / ${h.capacity||0}</strong></div>
        <div class="progress mb-1" style="height:8px;border-radius:4px;"><div class="progress-bar ${cls}" style="width:${pct}%"></div></div>
        <small class="text-muted">Désinfection : ${EFarmApp.formatDate(h.last_disinfection)}</small>
      </div></div></div>`;
    }).join('');
    $('#housingGrid').html(cards||'<div class="col-12"><div class="ef-empty"><p>Aucun hébergement</p></div></div>');
    $('#housingCount').text(list.length);
  },

  editHousing(id){this._editId=id;const h=this._housingData.find(x=>x.id===id);if(h)Object.entries(h).forEach(([k,v])=>$(`#housingForm [name="${k}"]`).val(v));new bootstrap.Modal('#housingModal').show();},
  deleteHousing(id,name){EFarmApp.confirm('Supprimer',`Supprimer <strong>${name}</strong> ?`,()=>EFarmAPI.poultry.deleteHousing(id).done(()=>{EFarmApp.notify('Hébergement','Supprimé.','success');this._loadHousing();}),'Supprimer','btn-danger');},

  /* ═══ OEUFS ═══ */
  initEggs(){
    EFarmApp.setPageTitle('Collecte des Œufs',[{label:'Accueil',href:'../../index.html'},{label:'Poultry'},{label:'Collecte Œufs'}]);
    this._flockSelect('#eggFlock');this._loadEggs();
    this._bindForm('eggForm','eggModal',d=>EFarmAPI.poultry.createEggCollection(d),(id,d)=>EFarmAPI.poultry.createEggCollection(d),()=>this._loadEggs());
    $('#addEggBtn').on('click',()=>{this._editId=null;$('#eggDate').val(new Date().toISOString().split('T')[0]);new bootstrap.Modal('#eggModal').show();});
    EFarmExport.bindToolbar('#exportEggs',()=>({data:this._eggData,columns:[{key:'flock.name',label:'Troupeau'},{key:'date_of_collection',label:'Date'},{key:'collected_eggs',label:'Collectés'},{key:'broken_eggs',label:'Cassés'},{key:'total_eggs',label:'Net'}],title:'Collecte Œufs'}),'efarm_oeufs');
  },

  _loadEggs(){
    EFarmApp.showLoadingIn('#eggTableBody');
    EFarmAPI.poultry.getEggCollections({page_size:200,ordering:'-date_of_collection'})
      .done(r=>{this._eggData=r.results||r||[];this._renderEggs(this._eggData);this._calcEggStats(this._eggData);})
      .fail(()=>{this._eggData=[
        {id:1,flock:{name:'Troupeau Alpha'},date_of_collection:'2025-02-24',collected_eggs:452,broken_eggs:8,total_eggs:444},
        {id:2,flock:{name:'Troupeau Beta'}, date_of_collection:'2025-02-24',collected_eggs:318,broken_eggs:5,total_eggs:313},
        {id:3,flock:{name:'Troupeau Alpha'},date_of_collection:'2025-02-23',collected_eggs:448,broken_eggs:6,total_eggs:442},
      ];this._renderEggs(this._eggData);this._calcEggStats(this._eggData);});
  },

  _calcEggStats(list){
    const todayStr=new Date().toISOString().split('T')[0];
    const today=list.filter(e=>e.date_of_collection>=todayStr);
    $('#eggTodayTotal').text(EFarmApp.formatNumber(today.reduce((s,e)=>s+(e.collected_eggs||0),0)));
    $('#eggTodayBroken').text(today.reduce((s,e)=>s+(e.broken_eggs||0),0));
    $('#eggTodayNet').text(EFarmApp.formatNumber(today.reduce((s,e)=>s+(e.total_eggs||e.collected_eggs||0),0)));
  },

  _renderEggs(list){
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    $('#eggTableBody').html(list.map(e=>`<tr>
      <td>${EFarmApp.formatDate(e.date_of_collection)}</td><td>${e.flock?.name||'—'}</td>
      <td class="text-end">${EFarmApp.formatNumber(e.collected_eggs||0)}</td>
      <td class="text-end text-danger">${e.broken_eggs||0}</td>
      <td class="text-end"><strong>${EFarmApp.formatNumber(e.total_eggs||e.collected_eggs||0)}</strong></td>
      <td>${e.notes||'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmPoultry.deleteEgg(${e.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="7" class="text-center py-4 text-muted">Aucune collecte</td></tr>');
    this._dt=EFarmApp.initDataTable('#eggTable',{columnDefs:[{orderable:false,targets:6}],order:[[0,'desc']]});
  },

  deleteEgg(id){EFarmApp.confirm('Supprimer','Supprimer cette collecte ?',()=>EFarmAPI.poultry.deleteEggCollection(id).done(()=>{EFarmApp.notify('Collecte','Supprimée.','success');this._loadEggs();}),'Supprimer','btn-danger');},

  /* ═══ RACES ═══ */
  initBreeds(){
    EFarmApp.setPageTitle('Races Avicoles',[{label:'Accueil',href:'../../index.html'},{label:'Poultry'},{label:'Races'}]);
    this._loadPoultryBreeds();
    this._bindForm('poultryBreedForm','poultryBreedModal',d=>EFarmAPI.poultry.createBreed(d),(id,d)=>EFarmAPI.poultry.createBreed(d),()=>this._loadPoultryBreeds());
    $('#addPoultryBreedBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#poultryBreedModal').show();});
  },

  _loadPoultryBreeds(){
    EFarmAPI.poultry.getBreeds({page_size:100})
      .done(r=>{this._breedData=r.results||r||[];this._renderPoultryBreeds(this._breedData);})
      .fail(()=>{this._breedData=[
        {id:1,name:'Cobb 500',type:'Broiler',origin:'USA',average_egg_production:0,average_weight:2.5},
        {id:2,name:'ISA Brown',type:'Layer',origin:'France',average_egg_production:320,average_weight:1.8},
      ];this._renderPoultryBreeds(this._breedData);});
  },

  _renderPoultryBreeds(list){
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    const TYPE={Broiler:'ef-badge-warning',Layer:'ef-badge-success','Dual Purpose':'ef-badge-info'};
    $('#poultryBreedTableBody').html(list.map(b=>`<tr>
      <td><strong>${b.name}</strong></td>
      <td><span class="ef-badge ${TYPE[b.type]||'ef-badge-muted'}">${b.type||'—'}</span></td>
      <td>${b.origin||'—'}</td>
      <td class="text-end">${b.average_egg_production?b.average_egg_production+' œufs/an':'—'}</td>
      <td class="text-end">${b.average_weight?b.average_weight+' kg':'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmPoultry.deletePoultryBreed(${b.id},'${b.name}')"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-4 text-muted">Aucune race</td></tr>');
    this._dt=EFarmApp.initDataTable('#poultryBreedTable',{columnDefs:[{orderable:false,targets:5}]});
  },

  deletePoultryBreed(id,name){EFarmApp.confirm('Supprimer',`Supprimer <strong>${name}</strong> ?`,()=>EFarmAPI.poultry.deleteBreed(id).done(()=>{EFarmApp.notify('Race','Supprimée.','success');this._loadPoultryBreeds();}),'Supprimer','btn-danger');},

  /* ═══ MOUVEMENTS ═══ */
  initMovements(){
    EFarmApp.setPageTitle('Mouvements Troupeaux',[{label:'Accueil',href:'../../index.html'},{label:'Poultry'},{label:'Mouvements'}]);
    this._flockSelect('#movFlockSelect');
    EFarmAPI.poultry.getHousing({page_size:100}).done(r=>{EFarmApp.populateSelect('#movFromHousing',r.results||r||[],'id','name','De...');EFarmApp.populateSelect('#movToHousing',r.results||r||[],'id','name','Vers...');});
    this._loadMovements();
    this._bindForm('movFlockForm','movFlockModal',d=>EFarmAPI.poultry.createMovement(d),(id,d)=>EFarmAPI.poultry.createMovement(d),()=>this._loadMovements());
    $('#addMovFlockBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#movFlockModal').show();});
    EFarmExport.bindToolbar('#exportMovFlocks',()=>({data:this._movData,columns:[{key:'flock.name',label:'Troupeau'},{key:'movement_date',label:'Date'},{key:'number_of_birds',label:'Sujets'}],title:'Mouvements Troupeaux'}),'efarm_mov_troupeaux');
  },

  _loadMovements(){
    EFarmAPI.poultry.getMovements({page_size:200,ordering:'-movement_date'})
      .done(r=>{this._movData=r.results||r||[];this._renderMovements(this._movData);})
      .fail(()=>{this._movData=[{id:1,flock:{name:'Troupeau Alpha'},from_housing:{name:'Poulailler A'},to_housing:{name:'Poulailler C'},movement_date:'2025-02-10',number_of_birds:100,reason:'Séparation'}];this._renderMovements(this._movData);});
  },

  _renderMovements(list){
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    $('#movFlockTableBody').html(list.map(m=>`<tr>
      <td>${m.flock?.name||'—'}</td><td>${m.from_housing?.name||'—'}</td>
      <td><i class="bi bi-arrow-right text-primary"></i></td><td><strong>${m.to_housing?.name||'—'}</strong></td>
      <td>${EFarmApp.formatDate(m.movement_date)}</td>
      <td class="text-end">${EFarmApp.formatNumber(m.number_of_birds||0)}</td><td>${m.reason||'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmPoultry.deleteMovement(${m.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="8" class="text-center py-4 text-muted">Aucun mouvement</td></tr>');
    this._dt=EFarmApp.initDataTable('#movFlockTable',{columnDefs:[{orderable:false,targets:7}],order:[[4,'desc']]});
  },

  deleteMovement(id){EFarmApp.confirm('Supprimer','Supprimer ce mouvement ?',()=>EFarmAPI.poultry.deleteMovement(id).done(()=>{EFarmApp.notify('Mouvement','Supprimé.','success');this._loadMovements();}),'Supprimer','btn-danger');},

  /* ═══ INSPECTIONS ═══ */
  initInspections(){
    EFarmApp.setPageTitle('Inspections Sanitaires',[{label:'Accueil',href:'../../index.html'},{label:'Poultry'},{label:'Inspections'}]);
    this._flockSelect('#inspFlock');this._loadInspections();
    this._bindForm('inspForm','inspModal',d=>EFarmAPI.poultry.createInspection(d),(id,d)=>EFarmAPI.poultry.createInspection(d),()=>this._loadInspections());
    $('#addInspBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#inspModal').show();});
    EFarmExport.bindToolbar('#exportInsp',()=>({data:this._inspData,columns:[{key:'flock.name',label:'Troupeau'},{key:'inspection_date',label:'Date'},{key:'inspector',label:'Inspecteur'},{key:'health_status',label:'Statut'},{key:'mortality_count',label:'Mortalité'}],title:'Inspections'}),'efarm_inspections');
  },

  _loadInspections(){
    EFarmAPI.poultry.getInspections({page_size:200,ordering:'-inspection_date'})
      .done(r=>{this._inspData=r.results||r||[];this._renderInspections(this._inspData);})
      .fail(()=>{this._inspData=[
        {id:1,flock:{name:'Troupeau Alpha'},inspection_date:'2025-02-20',inspector:'Dr. Seko',health_status:'Good',mortality_count:3,observations:'RAS'},
        {id:2,flock:{name:'Troupeau Beta'}, inspection_date:'2025-02-15',inspector:'Dr. Seko',health_status:'Fair',mortality_count:8,observations:'Maladie respiratoire légère'},
      ];this._renderInspections(this._inspData);});
  },

  _renderInspections(list){
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    const STAT={Good:'ef-badge-success',Fair:'ef-badge-warning',Poor:'ef-badge-danger',Critical:'ef-badge-danger'};
    $('#inspTableBody').html(list.map(i=>`<tr>
      <td>${i.flock?.name||'—'}</td><td>${EFarmApp.formatDate(i.inspection_date)}</td>
      <td>${i.inspector||'—'}</td>
      <td><span class="ef-badge ${STAT[i.health_status]||'ef-badge-muted'}">${i.health_status||'—'}</span></td>
      <td class="text-center text-danger fw-bold">${i.mortality_count||0}</td>
      <td>${i.observations||'—'}</td>
      <td><button class="btn btn-sm btn-outline-danger" onclick="EFarmPoultry.deleteInspection(${i.id})"><i class="bi bi-trash"></i></button></td>
    </tr>`).join('')||'<tr><td colspan="7" class="text-center py-4 text-muted">Aucune inspection</td></tr>');
    this._dt=EFarmApp.initDataTable('#inspTable',{columnDefs:[{orderable:false,targets:6}],order:[[1,'desc']]});
  },

  deleteInspection(id){EFarmApp.confirm('Supprimer','Supprimer cette inspection ?',()=>EFarmAPI.poultry.deleteInspection(id).done(()=>{EFarmApp.notify('Inspection','Supprimée.','success');this._loadInspections();}),'Supprimer','btn-danger');},

  /* ═══ SOURCES ═══ */
  initSources(){
    EFarmApp.setPageTitle("Sources d'Achat",[{label:'Accueil',href:'../../index.html'},{label:'Poultry'},{label:'Sources'}]);
    this._loadSources();
    this._bindForm('srcForm','srcModal',d=>EFarmAPI.poultry.createSource(d),(id,d)=>EFarmAPI.poultry.createSource(d),()=>this._loadSources());
    $('#addSrcBtn').on('click',()=>{this._editId=null;new bootstrap.Modal('#srcModal').show();});
  },

  _loadSources(){
    EFarmAPI.poultry.getSources({page_size:100})
      .done(r=>{this._srcData=r.results||r||[];this._renderSources(this._srcData);})
      .fail(()=>{this._srcData=[
        {id:1,name:'GEPAB',country:'Bénin',phone:'+229 21 30 00 00',email:'contact@gepab.bj',speciality:'Poussins chair'},
        {id:2,name:'SONEPI',country:'Bénin',phone:'+229 21 31 00 00',email:'info@sonepi.bj',speciality:'Poules pondeuses'},
      ];this._renderSources(this._srcData);});
  },

  _renderSources(list){
    if(this._dt){try{this._dt.destroy();}catch(e){}this._dt=null;}
    $('#srcTableBody').html(list.map(s=>`<tr>
      <td><strong>${s.name}</strong></td><td>${s.country||'—'}</td>
      <td>${s.phone||'—'}</td><td>${s.email||'—'}</td><td>${s.speciality||'—'}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary me-1" onclick="EFarmPoultry.editSource(${s.id})"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-outline-danger" onclick="EFarmPoultry.deleteSource(${s.id},'${s.name}')"><i class="bi bi-trash"></i></button>
      </td>
    </tr>`).join('')||'<tr><td colspan="6" class="text-center py-4 text-muted">Aucune source</td></tr>');
    this._dt=EFarmApp.initDataTable('#srcTable',{columnDefs:[{orderable:false,targets:5}]});
  },

  editSource(id){this._editId=id;const s=this._srcData.find(x=>x.id===id);if(s)Object.entries(s).forEach(([k,v])=>$(`#srcForm [name="${k}"]`).val(v));new bootstrap.Modal('#srcModal').show();},
  deleteSource(id,name){EFarmApp.confirm('Supprimer',`Supprimer <strong>${name}</strong> ?`,()=>EFarmAPI.poultry.deleteSource(id).done(()=>{EFarmApp.notify('Source','Supprimée.','success');this._loadSources();}),'Supprimer','btn-danger');},
};
