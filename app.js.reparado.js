const $=id=>document.getElementById(id);
const S={base:'http://192.168.1.215:3000',token:'',user:null,assist:[],drivers:[],users:[],sites:[],vehicles:[],resources:[],history:[],maps:{},markers:{dash:[],live:[]},routes:{
login:{method:'POST',path:'/api/panel/auth/login',body:'{"username":{{cedula}},"password":{{password}}}'},
resources:{method:'GET',path:'/api/resources'},locations:{method:'GET',path:'/api/locations/drivers/manager'},
assist:{method:'GET',path:''},createAssist:{method:'POST',path:'',body:'{}'},assign:{method:'PATCH',path:'',body:'{"conductor_id":{{conductor_id}}}'},state:{method:'PATCH',path:'',body:'{"estado":"{{estado}}"}'},
users:{method:'GET',path:''},createUser:{method:'POST',path:'',body:'{}'},sites:{method:'GET',path:''},vehicles:{method:'GET',path:''},createVehicle:{method:'POST',path:'',body:'{}'},history:{method:'GET',path:''},
lunchStart:{method:'POST',path:'',body:'{"usuario_id":{{usuario_id}}}'},lunchEnd:{method:'POST',path:'',body:'{"usuario_id":{{usuario_id}}}'},activity:{method:'POST',path:'',body:'{"usuario_id":{{usuario_id}},"actividad":"{{actividad}}"}'}
}};
const CONFIG_STORAGE_KEY = 'panel_asistencia_api_config_v1';
function restoreSavedConfig() {
    try {
        const saved = JSON.parse(localStorage.getItem(CONFIG_STORAGE_KEY) || 'null');
        if (!saved || typeof saved !== 'object') return;
        if (saved.base && typeof saved.base === 'string') S.base = saved.base;
        if (saved.routes && typeof saved.routes === 'object') {
            for (const [key, value] of Object.entries(saved.routes)) {
                if (S.routes[key] && value && typeof value === 'object') {
                    if (typeof value.path === 'string') S.routes[key].path = value.path;
                    if (typeof value.method === 'string') S.routes[key].method = value.method;
                    if (typeof value.body === 'string' && S.routes[key].body !== undefined) S.routes[key].body = value.body;
                }
            }
        }
    } catch (e) {
        console.warn('No se pudo recuperar la configuración guardada.', e);
    }
}
function persistSavedConfig() {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify({base:S.base, routes:S.routes}));
}
restoreSavedConfig();
const titles={dashboard:'Dashboard operativo',assistances:'Gestión de asistencias',map:'Mapa y GPS',drivers:'Conductores',lunch:'Control de almuerzos',activities:'Actividades',users:'Usuarios y roles',sites:'Sedes operativas',vehicles:'Vehículos',resources:'Recursos',history:'Historial y auditoría',reports:'Estadísticas e informes',settings:'API y permisos'};
function toast(t){$('toast').textContent=t;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),5000)}
function note(t,err=false){$('notice').textContent=t;$('notice').classList.toggle('error',err);$('notice').classList.remove('hidden')}
function esc(v){return String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function arr(d){if(Array.isArray(d))return d;if(d&&typeof d==='object'){for(const k of ['data','items','results','rows','asistencias','assistances','users','usuarios','locations','drivers','conductores','vehicles','vehiculos','resources','recursos','sites','sedes','history','historial'])if(Array.isArray(d[k]))return d[k]}return []}
function val(r,...keys){for(const k of keys)if(r?.[k]!==undefined&&r[k]!==null)return r[k];return '—'}
function pill(v){let s=String(v??'SIN ESTADO').toUpperCase(),c=['COMPLETADA','DISPONIBLE','ACTIVO','ACCEPTED'].includes(s)?'green':['NUEVA','ASIGNADA','ALMUERZO','EN_CAMINO'].includes(s)?'yellow':['CANCELADA','INACTIVO'].includes(s)?'red':'';return `<span class="pill ${c}">${esc(s)}</span>`}
function table(id,rows,cols,empty='La API no devolvió registros.'){const el=$(id);if(!rows?.length){el.innerHTML=`<div class="empty">${esc(empty)}</div>`;return}el.innerHTML='<div class="tablewrap"><table><thead><tr>'+cols.map(c=>`<th>${esc(c.label)}</th>`).join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr>'+cols.map(c=>`<td>${c.html?c.html(r,i):esc(typeof c.v==='function'?c.v(r):r[c.k])}</td>`).join('')+'</tr>').join('')+'</tbody></table></div>'}
function route(k){return S.routes[k]?.path?.trim()||''}
function subst(s,vars){return s.replace(/\{\{(\w+)\}\}/g,(_,k)=>{const v=vars[k];if(v===undefined)throw Error('Falta el dato requerido: '+k);return typeof v==='number'?String(v):JSON.stringify(String(v))})}
async function api(k,vars={},extra={}){const r=S.routes[k];if(!r?.path?.trim())throw Error('Ruta de API no configurada para "'+k+'". Ve a API y permisos e introduce la ruta real del backend.');let path=subst(r.path.trim(),vars);const method=extra.method||r.method||'GET';let body=extra.body;if(body===undefined&&r.body&&method!=='GET')body=subst(r.body,vars);const headers={Accept:'application/json',...(S.token?{Authorization:'Bearer '+S.token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})};const resp=await fetch(S.base.replace(/\/$/,'')+path,{method,headers,...(body!==undefined?{body:typeof body==='string'?body:JSON.stringify(body)}:{})});const raw=await resp.text();let d;try{d=raw?JSON.parse(raw):{}}catch{d={message:raw}}if(!resp.ok)throw Error(`HTTP ${resp.status}: ${d.message||d.error||raw||resp.statusText}`);return d}
async function load(k){return arr(await api(k))}
function coords(r){let a=Number(val(r,'latitud','latitude','lat')),b=Number(val(r,'longitud','longitude','lng','lon'));return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180&&val(r,'latitud','latitude','lat')!=='—'&&val(r,'longitud','longitude','lng','lon')!=='—'?[a,b]:null}
function drawMap(key,id,rows){if(!window.L)return;let m=S.maps[key];if(!m){m=L.map(id).setView([10.9685,-74.7813],7);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);S.maps[key]=m}S.markers[key]?.forEach(x=>x.remove());S.markers[key]=[];let pts=[];rows.forEach(r=>{let c=coords(r);if(!c)return;let n=val(r,'nombre_completo','nombre','conductor_nombre','tecnico_nombre','usuario_nombre','usuario_id');let t=val(r,'registrado_at','fecha_hora','updated_at','created_at');S.markers[key].push(L.marker(c).addTo(m).bindPopup(`<b>${esc(n)}</b><br>${esc(val(r,'estado','actividad','rol_nombre'))}<br>${esc(t)}`));pts.push(c)});if(pts.length)m.fitBounds(pts,{padding:[24,24],maxZoom:15})}
function colombiaToday(){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Bogota",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const x=Object.fromEntries(p.map(v=>[v.type,v.value]));return `${x.year}-${x.month}-${x.day}`}
function colombiaDateKey(v){if(v===null||v===undefined||v==="")return "";const s=String(v).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;const d=new Date(s);if(Number.isNaN(d.getTime()))return "";const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Bogota",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);const x=Object.fromEntries(p.map(v=>[v.type,v.value]));return `${x.year}-${x.month}-${x.day}`}
function assistRecordDate(r){for(const k of ["solicitada_at","created_at","requested_at","createdAt","requestedAt","fecha_hora","fecha_creacion","fecha_solicitud","fecha"])if(r[k])return colombiaDateKey(r[k]);return ""}
function colombiaDateTime(v){
  if(v===null||v===undefined||v==="")return "";
  const d=new Date(v);
  if(Number.isNaN(d.getTime()))return String(v);
  const fecha=new Intl.DateTimeFormat("es-CO",{
    timeZone:"America/Bogota",
    day:"2-digit",month:"2-digit",year:"numeric"
  }).format(d);
  const hora=new Intl.DateTimeFormat("en-US",{
    timeZone:"America/Bogota",
    hour:"2-digit",minute:"2-digit",hour12:true
  }).format(d);
  return `${fecha} ${hora}`;
}
function renderAssist(){let dateInput=$('assistDate');if(dateInput&&!dateInput.value)dateInput.value=colombiaToday();let selectedDate=dateInput?dateInput.value:colombiaToday();let dailyRows=S.assist.filter(r=>assistRecordDate(r)===selectedDate).sort((a,b)=>new Date(val(a,'solicitada_at','created_at','requested_at')).getTime()-new Date(val(b,'solicitada_at','created_at','requested_at')).getTime());let q=($('assistQ')?.value||'').toLowerCase(),st=$('assistState')?.value||'';let rows=dailyRows.filter(r=>JSON.stringify(r).toLowerCase().includes(q)&&(!st||String(r.estado||r.status).toUpperCase()===st));table('assistTable',rows,[{label:'ID',v:r=>r.id},{label:'Técnico',v:r=>val(r,'tecnico_nombre','nombre_tecnico','tecnico_id')},{label:'Dirección',v:r=>val(r,'direccion_tecnico','direccion','address')},{label:'Recurso',v:r=>{let otro=r.recurso_otro;if(otro)return otro;let nombre=val(r,'recurso_nombre','resource','nombre_recurso');if(nombre)return nombre;let id=val(r,'recurso_id');let recurso=S.resources.find(x=>String(x.id)===String(id));return recurso?val(recurso,'nombre','nombre_recurso','descripcion'):(id||'Sin recurso especificado')}},{label:'Sede',v:r=>val(r,'sede_nombre','sede_id')},{label:'Conductor',v:r=>val(r,'conductor_nombre','conductor_id')},{label:'Estado',html:r=>pill(val(r,'estado','status'))},{label:'Creada',v:r=>colombiaDateTime(val(r,'solicitada_at','created_at','requested_at'))},{label:'Acciones',html:r=>`<div class="actions"><button data-act="assign" data-id="${esc(r.id)}">Asignar</button><button data-act="state" data-id="${esc(r.id)}" data-state="EN_CAMINO">En camino</button><button data-act="state" data-id="${esc(r.id)}" data-state="EN_ASISTENCIA">Llegada</button><button data-act="state" data-id="${esc(r.id)}" data-state="COMPLETADA">Completar</button><button class="danger" data-act="state" data-id="${esc(r.id)}" data-state="CANCELADA">Cancelar</button></div>`}]);table('recent',dailyRows.slice(0,8),[{label:'ID',v:r=>r.id},{label:'Técnico',v:r=>val(r,'tecnico_nombre','tecnico_id')},{label:'Estado',html:r=>pill(r.estado)},{label:'Hora',v:r=>colombiaDateTime(val(r,'solicitada_at','created_at','requested_at'))}]);let states=['NUEVA','ASIGNADA','EN_CAMINO','EN_ASISTENCIA','COMPLETADA','CANCELADA'];$('metrics').innerHTML=states.slice(0,4).map(st=>`<div class="metric"><div class="label">${st.replace('_',' ')}</div><div class="number">${dailyRows.filter(r=>String(r.estado).toUpperCase()===st).length}</div></div>`).join('')}function renderDrivers(){let q=($('driverQ')?.value||'').toLowerCase(),rows=S.drivers.filter(r=>JSON.stringify(r).toLowerCase().includes(q));drawMap('dash','dashMap',S.drivers);drawMap('live','liveMap',S.drivers);table('driversTable',rows,[{label:'Usuario',v:r=>val(r,'nombre_completo','nombre','usuario_nombre','usuario_id')},{label:'Estado',html:r=>pill(val(r,'estado','actividad'))},{label:'Latitud',v:r=>val(r,'latitud','latitude','lat')},{label:'Longitud',v:r=>val(r,'longitud','longitude','lng')},{label:'Precisión (m)',v:r=>val(r,'precision_metros','precision')},{label:'Velocidad',v:r=>val(r,'velocidad_kmh')},{label:'Último GPS',v:r=>val(r,'registrado_at','fecha_hora','updated_at')}]);table('gpsTable',S.drivers,[{label:'Usuario',v:r=>val(r,'nombre_completo','nombre','usuario_id')},{label:'Coordenadas',v:r=>{let c=coords(r);return c?c.join(', '):'Sin coordenadas válidas'}},{label:'Precisión',v:r=>val(r,'precision_metros','precision')},{label:'Hora',v:r=>val(r,'registrado_at','fecha_hora','updated_at')}]);table('driverSummary',S.drivers,[{label:'Conductor/técnico',v:r=>val(r,'nombre_completo','nombre','usuario_id')},{label:'Estado',html:r=>pill(val(r,'estado','actividad'))},{label:'Sede',v:r=>val(r,'sede_nombre','sede_id')}]);table('lunchTable',S.drivers.filter(r=>String(r.estado||r.actividad||'').toUpperCase().includes('ALMUERZO')),[{label:'Usuario',v:r=>val(r,'nombre','nombre_completo','usuario_id')},{label:'Inicio',v:r=>val(r,'inicio_almuerzo','lunch_started_at')},{label:'Fin estimado',v:r=>val(r,'fin_estimado_almuerzo','lunch_end_estimate')},{label:'Estado',html:r=>pill(val(r,'estado','actividad'))}]);table('activitiesTable',S.drivers,[{label:'Usuario',v:r=>val(r,'nombre','nombre_completo','usuario_id')},{label:'Actividad',html:r=>pill(val(r,'actividad','estado'))},{label:'Actualización',v:r=>val(r,'updated_at','registrado_at')}])}
function renderUsers(){let q=($('userQ')?.value||'').toLowerCase();table('usersTable',S.users.filter(r=>JSON.stringify(r).toLowerCase().includes(q)),[{label:'ID',v:r=>r.id},{label:'Cédula',v:r=>r.cedula},{label:'Nombre',v:r=>val(r,'nombre_completo','nombre')},{label:'Rol',v:r=>val(r,'rol_nombre','rol','rol_id')},{label:'Sede',v:r=>val(r,'sede_nombre','sede_id')},{label:'Activo',v:r=>val(r,'activo','estado')}])}
function renderVehicles(){table('vehiclesTable',S.vehicles,[{label:'ID',v:r=>r.id},{label:'Placa',v:r=>r.placa},{label:'Tipo',v:r=>r.tipo},{label:'Marca/modelo',v:r=>[r.marca,r.modelo].filter(Boolean).join(' ')},{label:'Sede',v:r=>val(r,'sede_nombre','sede_id')},{label:'Activo',v:r=>val(r,'activo','estado')}])}
function renderHistory(){let q=($('historyQ')?.value||'').toLowerCase();table('historyTable',S.history.filter(r=>JSON.stringify(r).toLowerCase().includes(q)),[{label:'Fecha',v:r=>val(r,'created_at','fecha_hora','registrado_at')},{label:'Usuario',v:r=>val(r,'usuario_nombre','usuario_id')},{label:'Evento',v:r=>val(r,'accion','evento','tipo')},{label:'Detalle',v:r=>val(r,'descripcion','detalle')},{label:'Asistencia',v:r=>r.asistencia_id}])}
async function refreshAll(){ $('notice').classList.add('hidden');let errors=[];for(const [key,store,render] of [['assist','assist','renderAssist'],['locations','drivers','renderDrivers'],['users','users','renderUsers'],['vehicles','vehicles','renderVehicles'],['history','history','renderHistory'],['resources','resources','renderResources'],['sites','sites','renderSites']]){if(!route(key))continue;try{S[store]=await load(key);window[render]()}catch(e){errors.push(key+': '+e.message)}}$('apiStatus').textContent=errors.length?'API con errores':'Consultas finalizadas';$('apiDot').style.background=errors.length?'#dc2626':'#16a34a';if(errors.length)note(errors.join('\n'),true);else toast('Consultas configuradas finalizadas.')}
window.renderAssist=renderAssist;window.renderDrivers=renderDrivers;window.renderUsers=renderUsers;window.renderVehicles=renderVehicles;window.renderHistory=renderHistory;
window.renderResources=()=>table('resourcesTable',S.resources,[{label:'ID',v:r=>r.id},{label:'Recurso',v:r=>val(r,'nombre','nombre_recurso','descripcion')},{label:'Activo',v:r=>val(r,'activo','estado')}]);
window.renderSites=()=>table('sitesTable',S.sites,[{label:'ID',v:r=>r.id},{label:'Código',v:r=>val(r,'codigo','codigo_sede')},{label:'Sede',v:r=>val(r,'nombre','nombre_sede')},{label:'Activo',v:r=>val(r,'activo','estado')}]);
function showPage(k){document.querySelectorAll('.page').forEach(e=>e.classList.remove('active'));$('page-'+k).classList.add('active');document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===k));$('pageTitle').textContent=titles[k];if(k==='map')setTimeout(()=>{S.maps.live?.invalidateSize();drawMap('live','liveMap',S.drivers)},100);if(k==='dashboard')setTimeout(()=>{S.maps.dash?.invalidateSize();drawMap('dash','dashMap',S.drivers)},100)}
async function verifyApiPermissions(){
  const password = prompt("Segunda clave para API y permisos:");
  if (password === null) return false;
  try {
    const resp = await fetch(S.base.replace(/\/$/,"") + "/api/panel/auth/api-permissions", {
      method: "POST",
      headers: {"Accept":"application/json","Content-Type":"application/json","Authorization":"Bearer " + S.token},
      body: JSON.stringify({password})
    });
    const data = await resp.json().catch(()=>({}));
    if (!resp.ok || !data.accessToken) {
      alert("Acceso denegado: " + (data.error || "No se pudo validar la segunda clave."));
      return false;
    }
    S.apiPermissionsToken = data.accessToken;
    return true;
  } catch {
    alert("No se pudo validar la segunda clave. Comprueba que el backend esté iniciado.");
    return false;
  }
}
// API_PERMISSIONS_GATE_V2
$('nav').onclick=async e=>{let b=e.target.closest('[data-page]');if(!b)return;let k=b.dataset.page;if(k==='settings' && !(await verifyApiPermissions()))return;showPage(k)};
$('loginForm').onsubmit=async e=>{e.preventDefault();S.base=$('apiBase').value.trim().replace(/\/$/,'');$('loginError').textContent='Autenticando…';try{let d=await api('login',{cedula:$('cedula').value.trim(),password:$('password').value});S.token=d.token||d.accessToken||d.access_token||d.jwt||d.data?.token||'';S.user=d.user||d.usuario||d.data?.user||d.data?.usuario||{};if(!S.token)throw Error('El endpoint respondió sin token reconocido. Ajusta el parser al formato real del backend.');$('login').classList.add('hidden');$('shell').classList.remove('hidden');$('userLabel').textContent=`${val(S.user,'nombre_completo','nombre','cedula')} · ${val(S.user,'rol_nombre','rol','rol_id')}`;$('sessionInfo').textContent=JSON.stringify({usuario:S.user,base:S.base,rutas:Object.fromEntries(Object.entries(S.routes).map(([k,v])=>[k,{method:v.method,path:v.path}]))},null,2);assistDate.value=colombiaToday();await refreshAll()}catch(err){$('loginError').textContent=err.message+' — revisa URL, CORS y contrato de autenticación.'}};
$('logout').onclick=()=>{S.token='';S.user=null;$('shell').classList.add('hidden');$('login').classList.remove('hidden');$('password').value=''};
$('refresh').onclick=refreshAll;
let assistAutoRefreshBusy=false;
async function refreshAssistAutomatically(){
 if(!S.token||assistAutoRefreshBusy||document.hidden)return;
 assistAutoRefreshBusy=true;
 try{
  const next=await load('assist');
  if(JSON.stringify(next)!==JSON.stringify(S.assist)){
   S.assist=next;
   renderAssist();
  }
 }catch(e){
  console.warn('Actualización automática de asistencias:',e.message||e);
 }finally{
  assistAutoRefreshBusy=false;
 }
}
setInterval(refreshAssistAutomatically,10000);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)refreshAssistAutomatically();
});[['reloadAssist',refreshAll],['reloadDrivers',refreshAll],['reloadUsers',refreshAll],['reloadVehicles',refreshAll],['reloadHistory',refreshAll],['reloadResources',refreshAll],['reloadSites',refreshAll]].forEach(([id,fn])=>$(id).onclick=fn);
$('assistQ').oninput=renderAssist;$('assistDate').onchange=renderAssist;$('assistToday').onclick=()=>{$('assistDate').value=colombiaToday();renderAssist()};let assistObservedDate=colombiaToday();setInterval(()=>{const today=colombiaToday();if(today!==assistObservedDate){assistObservedDate=today;$('assistDate').value=today;renderAssist()}},15000);$('assistState').onchange=renderAssist;$('driverQ').oninput=renderDrivers;$('userQ').oninput=renderUsers;$('historyQ').oninput=renderHistory;
const configKeys=[['login','Login'],['assist','Asistencias GET'],['createAssist','Crear asistencia POST'],['assign','Asignar asistencia PATCH'],['state','Cambiar estado PATCH'],['locations','Ubicaciones/GPS GET'],['users','Usuarios GET'],['createUser','Crear usuario POST'],['sites','Sedes GET'],['vehicles','Vehículos GET'],['createVehicle','Crear vehículo POST'],['resources','Recursos GET'],['history','Historial GET'],['lunchStart','Inicio almuerzo POST'],['lunchEnd','Fin almuerzo POST'],['activity','Actividad POST']];
function buildRouteForm(){ $('routesForm').innerHTML=configKeys.map(([k,l])=>`<label>${l}<input data-route="${k}" value="${esc(S.routes[k].path)}" placeholder="/ruta/real/de/la/api"><select data-method="${k}">${['GET','POST','PATCH','PUT','DELETE'].map(m=>`<option ${S.routes[k].method===m?'selected':''}>${m}</option>`).join('')}</select>${S.routes[k].body!==undefined?`<textarea data-body="${k}" rows="2">${esc(S.routes[k].body)}</textarea>`:''}</label>`).join('');}
buildRouteForm();
$('saveRoutes').onclick=()=>{try{document.querySelectorAll('[data-route]').forEach(e=>S.routes[e.dataset.route].path=e.value.trim());document.querySelectorAll('[data-method]').forEach(e=>S.routes[e.dataset.method].method=e.value);document.querySelectorAll('[data-body]').forEach(e=>S.routes[e.dataset.body].body=e.value);persistSavedConfig();$('settingsResult').textContent='Configuración guardada en este navegador y aplicada a la sesión.';$('sessionInfo').textContent=JSON.stringify({usuario:S.user,base:S.base,rutas:Object.fromEntries(Object.entries(S.routes).map(([k,v])=>[k,v]))},null,2);toast('Configuración guardada')}catch(e){$('settingsResult').textContent='No se pudo guardar: '+e.message;alert('No se pudo guardar la configuración en este navegador.')}};
$('probeApi').onclick=async()=>{try{let d=await api('resources');$('settingsResult').textContent='La ruta de recursos respondió. Registros: '+arr(d).length;toast('API responde')}catch(e){$('settingsResult').textContent=e.message}};
$('createAssist').onclick=()=>openModal('Crear solicitud','createAssist',[['tecnico_id','ID técnico','number'],['direccion_tecnico','Dirección','text'],['recurso_id','ID recurso','number'],['recurso_otro','Otro recurso','text'],['observacion','Observación','textarea'],['sede_id','ID sede','number']]);
$('createUser').onclick=()=>openModal('Crear usuario','createUser',[['cedula','Cédula','text'],['nombre_completo','Nombre completo','text'],['password','Contraseña temporal','password'],['rol_id','ID rol (1 ADMIN, 2 GESTOR, 3 TECNICO, 4 CONDUCTOR)','number'],['sede_id','ID sede','number']]);
$('createVehicle').onclick=()=>openModal('Crear vehículo','createVehicle',[['placa','Placa','text'],['tipo','Tipo','text'],['marca','Marca','text'],['modelo','Modelo','text'],['sede_id','ID sede','number']]);
function openModal(title,key,fields){$('modalTitle').textContent=title;$('modalError').textContent='';$('modalFields').innerHTML=fields.map(([k,l,t])=>`<label class="${t==='textarea'?'wide':''}">${l}${t==='textarea'?`<textarea name="${k}"></textarea>`:`<input name="${k}" type="${t}" ${t==='number'?'step="1"':''} required>`}</label>`).join('');$('modalBack').dataset.route=key;$('modalBack').classList.remove('hidden')}
function closeModal(){$('modalBack').classList.add('hidden')}
$('modalClose').onclick=closeModal;$('modalCancel').onclick=closeModal;
$('modalForm').onsubmit=async e=>{e.preventDefault();let key=$('modalBack').dataset.route,body={};new FormData(e.target).forEach((v,k)=>body[k]=v===''?null:v);try{await api(key,{}, {body:JSON.stringify(body)});closeModal();toast('La API aceptó la operación');await refreshAll()}catch(err){$('modalError').textContent=err.message+' — confirma método, ruta y esquema de JSON.'}};
$('assistTable').onclick=async e=>{let b=e.target.closest('[data-act]');if(!b)return;let id=b.dataset.id;try{if(b.dataset.act==='assign'){let cid=prompt('ID del conductor que recibirá la asistencia:');if(!cid)return;await api('assign',{id,conductor_id:Number(cid)},{method:S.routes.assign.method,body:JSON.stringify({conductor_id:Number(cid)})})}else{let state=b.dataset.state;if(state==='CANCELADA'&&!confirm('¿Confirmas cancelar esta asistencia?'))return;if(state==="CANCELADA"){let motivo=prompt("Motivo de cancelación:");if(!motivo)return;await api("cancel",{id},{method:"POST",path:"/api/assistances/"+encodeURIComponent(id)+"/cancel",body:JSON.stringify({reason:motivo})})}else{let body={status:state};await api("state",{id,estado:state},{method:"POST",body:JSON.stringify(body)})}}toast('Operación aceptada por el backend');await refreshAll()}catch(err){alert('No se pudo completar la operación:\n'+err.message+'\nNo se ha simulado ningún cambio. Revisa ruta y contrato en Configuración API.')}}
$('lunchStart').onclick=()=>writeAction('lunchStart',{usuario_id:Number($('lunchUser').value)},'¿Registrar inicio de almuerzo?');$('lunchEnd').onclick=()=>writeAction('lunchEnd',{usuario_id:Number($('lunchUser').value)},'¿Registrar fin de almuerzo?');$('activitySave').onclick=()=>writeAction('activity',{usuario_id:Number($('activityUser').value),actividad:$('activityValue').value},'¿Registrar esta actividad?');
async function writeAction(k,v,msg){if(!v.usuario_id||!confirm(msg))return;try{await api(k,v);toast('Operación aceptada por el backend');await refreshAll()}catch(e){alert('No se completó: '+e.message)}}
$('buildReport').onclick=()=>{let rows=S.assist,done=rows.filter(r=>String(r.estado).toUpperCase()==='COMPLETADA').length,cancel=rows.filter(r=>String(r.estado).toUpperCase()==='CANCELADA').length;$('reportMetrics').innerHTML=[['Registros cargados',rows.length],['Completadas',done],['Canceladas',cancel],['Otros estados',rows.length-done-cancel]].map(([a,b])=>`<div class="metric"><div class="label">${a}</div><div class="number">${b}</div></div>`).join('');table('reportTable',rows,[{label:'ID',v:r=>r.id},{label:'Estado',html:r=>pill(r.estado)},{label:'Sede',v:r=>val(r,'sede_nombre','sede_id')},{label:'Conductor',v:r=>val(r,'conductor_nombre','conductor_id')},{label:'Fecha',v:r=>val(r,'created_at','solicitada_at')}])};
$('exportCsv').onclick=()=>{if(!S.assist.length){alert('Primero carga asistencias desde la API.');return}let keys=[...new Set(S.assist.flatMap(r=>Object.keys(r)))],csv=[keys,...S.assist.map(r=>keys.map(k=>r[k]??''))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='informe_asistencias.csv';a.click();URL.revokeObjectURL(a.href)};
$('reloadAssist').onclick=refreshAll;





