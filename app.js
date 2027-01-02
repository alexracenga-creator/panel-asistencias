const $=id=>document.getElementById(id);
const S={base:'https://asistencias-backend-production-813270db.up.railway.app',token:'',user:null,assist:[],drivers:[],users:[],sites:[],assistanceLocations:[],vehicles:[],resources:[],history:[],maps:{},markers:{dash:[],live:[]},routes:{
login:{method:'POST',path:'/api/panel/auth/login',body:'{"username":{{cedula}},"password":{{password}}}'},
resources:{method:'GET',path:'/api/resources'},locations:{method:'GET',path:'/api/locations/drivers/manager'},
assist:{method:'GET',path:'/api/assistances/mine'},createAssist:{method:'POST',path:'',body:'{}'},assign:{method:'POST',path:'/api/assistances/{{id}}/assign',body:'{"conductorId":{{conductorId}}}'},state:{method:'POST',path:'/api/assistances/{{id}}/status',body:'{"status":"{{status}}"}'},cancel:{method:'POST',path:'/api/assistances/{{id}}/cancel',body:'{"reason":"{{reason}}"}'},
users:{method:'GET',path:'/api/usuarios'},createUser:{method:'POST',path:'/api/usuarios',body:'{}'},updateUser:{method:'PUT',path:'/api/usuarios/{{id}}'},resetUserPassword:{method:'POST',path:'/api/usuarios/{{id}}/restablecer-password'},changePassword:{method:'POST',path:'/api/auth/change-password'},deleteUser:{method:'DELETE',path:'/api/usuarios/{{id}}'},assistanceLocations:{method:'GET',path:'/api/assistance-locations'},createAssistanceLocation:{method:'POST',path:'/api/assistance-locations'},assistanceLocationStatus:{method:'PATCH',path:'/api/assistance-locations/{{id}}/estado'},deleteAssistanceLocation:{method:'DELETE',path:'/api/assistance-locations/{{id}}'},sites:{method:'GET',path:'/api/sedes'},createSite:{method:'POST',path:'/api/sedes'},siteStatus:{method:'PATCH',path:'/api/sedes/{{id}}/estado'},deleteSite:{method:'DELETE',path:'/api/sedes/{{id}}'},vehicles:{method:'GET',path:''},createVehicle:{method:'POST',path:'',body:'{}'},history:{method:'GET',path:'/api/historial'},
lunchStart:{method:'POST',path:'',body:'{"usuario_id":{{usuario_id}}}'},lunchEnd:{method:'POST',path:'',body:'{"usuario_id":{{usuario_id}}}'},driverRouteAdmin:{method:'POST',path:'/api/driver/route/admin'},driverStatusAdmin:{method:'POST',path:'/api/driver/status/admin'}
}};
const CONFIG_STORAGE_KEY = 'panel_asistencia_api_config_v1';
function restoreSavedConfig() {
    try {
        const saved = JSON.parse(localStorage.getItem(CONFIG_STORAGE_KEY) || 'null');
        if (!saved || typeof saved !== 'object') return;
        S.base = 'https://asistencias-backend-production-813270db.up.railway.app';
        if (saved.routes && typeof saved.routes === 'object') {
            for (const [key, value] of Object.entries(saved.routes)) {
                if (S.routes[key] && value && typeof value === 'object') {
                    if (typeof value.path === 'string' && !(['users','createUser'].includes(key) && !value.path.trim())) S.routes[key].path = value.path;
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
for (const [key, path, method] of [
    ['history', '/api/historial', 'GET'],
    ['assist', '/api/assistances/mine', 'GET'],
    ['assign', '/api/assistances/{{id}}/assign', 'POST'],
    ['state', '/api/assistances/{{id}}/status', 'POST'],
    ['cancel', '/api/assistances/{{id}}/cancel', 'POST'],
    ['sites', '/api/sedes', 'GET'],
    ['assistanceLocations', '/api/assistance-locations', 'GET'],
    ['createAssistanceLocation', '/api/assistance-locations', 'POST'],
    ['assistanceLocationStatus', '/api/assistance-locations/{{id}}/estado', 'PATCH']
]) {
    if (S.routes[key] && !S.routes[key].path.trim()) {
        S.routes[key].path = path;
        S.routes[key].method = method;
    }
}
persistSavedConfig();
const titles={dashboard:'Dashboard operativo',assistances:'Gestión de asistencias',map:'Mapa y GPS',drivers:'Conductores',lunch:'Control de almuerzos',activities:'Actividades',users:'Usuarios y roles',sites:'Sedes operativas',vehicles:'Vehículos',kitInventory:'Inventario KIT OPERATIVO',resources:'Recursos',history:'Historial y auditoría',reports:'Estadísticas e informes',settings:'API y permisos'};
function toast(t){$('toast').textContent=t;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),5000)}
function note(t,err=false){$('notice').textContent=t;$('notice').classList.toggle('error',err);$('notice').classList.remove('hidden')}
function esc(v){return String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function arr(d){if(Array.isArray(d))return d;if(d&&typeof d==='object'){for(const k of ['data','items','results','rows','asistencias','assistances','users','usuarios','locations','drivers','conductores','vehicles','vehiculos','resources','recursos','sites','sedes','assistanceLocations','history','historial'])if(Array.isArray(d[k]))return d[k]}return []}
function val(r,...keys){for(const k of keys)if(r?.[k]!==undefined&&r[k]!==null)return r[k];return '—'}
function assistResourceName(r){
 const clean=value=>{
  if(value===undefined||value===null)return '';
  if(typeof value==='object'){
   value=value.nombre??value.nombre_recurso??value.descripcion??value.name??value.label??'';
  }
  const text=String(value).trim();
  return ['', '—', '—', '-', 'null', 'undefined'].includes(text.toLowerCase())?'':text;
 };
 const other=clean(r?.recurso_otro);
 if(other)return other;
 const direct=clean(r?.recurso_nombre??r?.resource_name??r?.resource??r?.nombre_recurso??r?.recurso_solicitado);
 if(direct)return direct.toUpperCase()==='AMBAS'?'AMBAS ESCALERAS':direct;
 const resourceId=r?.recurso_id??r?.resource_id??r?.recurso?.id??r?.resource?.id;
 if(resourceId!==undefined&&resourceId!==null&&String(resourceId).trim()!==''){
  const resource=(S.resources||[]).find(x=>String(x.id??x.recurso_id)===String(resourceId));
  if(resource){
   const name=clean(resource.nombre??resource.nombre_recurso??resource.descripcion??resource.name??resource.label);
   if(name)return name.toUpperCase()==='AMBAS'?'AMBAS ESCALERAS':name;
  }
 }
 return 'No especificado';
}
function pill(v){let s=String(v??'SIN ESTADO').toUpperCase(),c=s.includes('NO DISPONIBLE')?'red':s.includes('ALMUERZO')?'orange':['COMPLETADA','DISPONIBLE','ACTIVO','ACCEPTED'].includes(s)?'green':['NUEVA','ASIGNADA','EN_CAMINO'].includes(s)?'yellow':['CANCELADA','INACTIVO'].includes(s)?'red':s==='OTRA ACTIVIDAD'?'purple':s==='VEHÍCULO VARADO'?'vehicle-warning':'';return `<span class="pill ${c}">${esc(s.replace(/_/g,' '))}</span>`}
function table(id,rows,cols,empty='La API no devolvió registros.'){const el=$(id);if(!rows?.length){el.innerHTML=`<div class="empty">${esc(empty)}</div>`;return}el.innerHTML='<div class="tablewrap"><table><thead><tr>'+cols.map(c=>`<th${["Pendientes","En camino","En asistencia"].includes(c.label) ? ' class="contador-centrado"' : ""}>${esc(c.label)}</th>`).join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr>'+cols.map(c=>`<td${["Pendientes","En camino","En asistencia"].includes(c.label) ? ' class="contador-centrado"' : ""}>${c.html?c.html(r,i):esc(typeof c.v==='function'?c.v(r):r[c.k])}</td>`).join('')+'</tr>').join('')+'</tbody></table></div>'}
function route(k){return S.routes[k]?.path?.trim()||''}
function subst(s,vars){return s.replace(/\{\{(\w+)\}\}/g,(_,k)=>{const v=vars[k];if(v===undefined)throw Error('Falta el dato requerido: '+k);return typeof v==='number'?String(v):JSON.stringify(String(v))})}
async function api(k,vars={},extra={}){const r=S.routes[k];if(!r?.path?.trim())throw Error('Ruta de API no configurada para "'+k+'". Ve a API y permisos e introduce la ruta real del backend.');let path=r.path.trim().replace(/\{\{(\w+)\}\}/g,(_,k)=>{
const v=vars[k];
if(v===undefined)throw Error('Falta el dato requerido: '+k);
return encodeURIComponent(String(v));
});const method=extra.method||r.method||'GET';let body=extra.body;if(body===undefined&&r.body&&method!=='GET')body=subst(r.body,vars);const headers={Accept:'application/json',...(S.token?{Authorization:'Bearer '+S.token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})};const resp=await fetch(S.base.replace(/\/$/,'')+path,{method,headers,...(body!==undefined?{body:typeof body==='string'?body:JSON.stringify(body)}:{})});const raw=await resp.text();let d;try{d=raw?JSON.parse(raw):{}}catch{d={message:raw}}if(!resp.ok){if(resp.status===401&&k!=='login'&&S.token){stopRealtime();S.token='';S.user=null;sessionStorage.removeItem('panel_auth_session_v1');$('shell')?.classList.add('hidden');$('login')?.classList.remove('hidden');if($('loginError'))$('loginError').textContent='Tu sesión expiró o dejó de ser válida. Inicia sesión nuevamente para continuar.';if($('password'))$('password').value='';}const error=new Error(`HTTP ${resp.status}: ${d.message||d.error||raw||resp.statusText}`);error.status=resp.status;error.data=d;throw error}return d}
async function load(k){return arr(await api(k))}
// CLIENTE SSE: recibe cambios del backend y actualiza solo los datos afectados.
let realtimeAbort = null;
let realtimeStarted = false;
let realtimeConnected = false;
let realtimeRefreshQueue = new Set();
let realtimeRefreshBusy = false;
async function applyRealtimeRefresh() {
 if (realtimeRefreshBusy || !S.token || !realtimeRefreshQueue.size) return;
 realtimeRefreshBusy = true;
 const kinds = new Set(realtimeRefreshQueue);
 realtimeRefreshQueue.clear();
 try {
  if (kinds.has('config')) { await refreshAll(); return; }
  if (kinds.has('assistances')) {
   const [assist, drivers] = await Promise.all([load('assist'), load('locations')]);
   const assistChanged = JSON.stringify(assist) !== JSON.stringify(S.assist);
   const driversChanged = JSON.stringify(drivers) !== JSON.stringify(S.drivers);
   S.assist = assist;
   S.drivers = drivers;
   if (assistChanged) { renderAssist(); renderDrivers(); }
   if (driversChanged) renderDrivers();
   // El Dashboard tiene vistas derivadas: refrescarlas también al llegar cambios SSE.
   if (assistChanged || driversChanged) {
    renderDashboardInsights();
    renderDriverPerformanceDashboard();
    if (assistChanged && S.maps?.live) drawMap('live', 'liveMap', S.drivers);
   }
  } else if (kinds.has('gps') || kinds.has('drivers')) {
   const tasks = [load('locations')];
   if (kinds.has('gps')) tasks.push(loadUnlocatedLadderMarkers());
   const [drivers] = await Promise.all(tasks);
   if (JSON.stringify(drivers) !== JSON.stringify(S.drivers)) {
    S.drivers = drivers;
    renderDrivers();
    renderDashboardInsights();
    renderDriverPerformanceDashboard();
   }
  }
  if (kinds.has('users')) {
   const users = await load('users');
   if (JSON.stringify(users) !== JSON.stringify(S.users)) { S.users = users; renderUsers(); }
  }
} catch (e) { console.warn('Actualización SSE del panel:', e.message); }
 finally {
  realtimeRefreshBusy = false;
  if (realtimeRefreshQueue.size) applyRealtimeRefresh();
 }
}
function queueRealtimeRefresh(kind) {
 if (!['assistances','gps','drivers','users','config'].includes(kind)) return;
 realtimeRefreshQueue.add(kind);
 applyRealtimeRefresh();
}
function stopRealtime() {
 realtimeStarted = false;
 realtimeConnected = false;
 if (realtimeAbort) { try { realtimeAbort.abort(); } catch {} realtimeAbort = null; }
}
async function startRealtime() {
 if (realtimeStarted || !S.token) return;
 realtimeStarted = true;
 while (realtimeStarted && S.token) {
  if (document.hidden) { await new Promise(resolve => document.addEventListener('visibilitychange', resolve, { once: true })); continue; }
  const controller = new AbortController();
  realtimeAbort = controller;
  try {
   const response = await fetch(S.base.replace(/\/$/, '') + '/api/realtime/events', {
    headers: { Accept: 'text/event-stream', Authorization: 'Bearer ' + S.token },
    cache: 'no-store', signal: controller.signal
   });
   if (!response.ok || !response.body) throw new Error('Canal SSE no disponible: HTTP ' + response.status);
   realtimeConnected = true;
   const reader = response.body.getReader();
   const decoder = new TextDecoder();
   let buffer = '';
   while (realtimeStarted && S.token) {
    const part = await reader.read();
    if (part.done) break;
    buffer += decoder.decode(part.value, { stream: true });
    const blocks = buffer.split(/\r?\n\r?\n/);
    buffer = blocks.pop() || '';
    for (const block of blocks) {
     const eventLine = block.split(/\r?\n/).find(line => line.startsWith('data:'));
     if (!eventLine) continue;
     try { const data = JSON.parse(eventLine.slice(5).trim()); queueRealtimeRefresh(data.kind); } catch {}
    }
   }
  } catch (e) {
   if (realtimeStarted && S.token && e.name !== 'AbortError') console.warn('Canal en tiempo real; reintentando:', e.message);
  }
  realtimeConnected = false;
  if (realtimeAbort === controller) realtimeAbort = null;
  if (realtimeStarted && S.token) await new Promise(resolve => setTimeout(resolve, 15000));
 }
 realtimeStarted = false;
}
document.addEventListener('visibilitychange', () => {
 if (document.hidden) {
  // Cierra SSE al dejar el panel en segundo plano para no mantener el backend activo.
  stopRealtime();
 } else if (S.token) {
  startRealtime();
  refreshAssistAutomatically();
 }
});
function coords(r){let a=Number(val(r,'latitud','latitude','lat')),b=Number(val(r,'longitud','longitude','lng','lon'));return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180&&val(r,'latitud','latitude','lat')!=='—'&&val(r,'longitud','longitude','lng','lon')!=='—'?[a,b]:null}
function gpsPositionAge(r){
 const raw=val(r,'registrado_at','fecha_hora','updated_at','created_at');
 if(!raw||raw==='—')return null;
 const d=new Date(raw);
 return Number.isNaN(d.getTime())?null:Math.max(0,Math.floor((Date.now()-d.getTime())/60000));
}
function gpsDriverStatus(r){
  const routeActive=r.route_active===true||String(r.route_active).toLowerCase()==='true';
  const routeDate=r.route_date?colombiaDateKey(r.route_date):'';

  if(Object.prototype.hasOwnProperty.call(r||{},'route_active')&&(!routeActive||(routeDate&&routeDate!==colombiaToday()))){
    return {label:'RUTA DESACTIVADA',color:'#64748b',key:'offline'};
  }

  const s=String(effectiveDriverStatus(r)||'').toUpperCase();

  if(s.includes('NO DISPONIBLE'))return {label:'NO DISPONIBLE',color:'#dc2626',key:'unavailable'};
  if(s.includes('ALMUERZO'))return {label:'EN ALMUERZO',color:'#d97706',key:'lunch'};
  if(s.includes('DISPONIBLE'))return {label:'DISPONIBLE',color:'#16a34a',key:'available'};
  return {label:s||'OCUPADO',color:'#2563eb',key:'busy'};
}function gpsDriverName(r){
 return val(r,'nombre_completo','nombre','conductor_nombre','tecnico_nombre','usuario_nombre','usuario_id');
}
/* GPS_ACTIVE_ASSISTANCE_COUNT_V1 */
/* GPS_ASSISTANCE_REAL_STATUS_BREAKDOWN_V1 */
function gpsSelectedAssistanceBreakdown(driver){
 const result={assigned:0,enRoute:0,atWork:0,completed:0};
 if(!driver)return result;
 const driverId=gpsDriverRecordId(driver);
 const selectedDate=$('assistDate')?.value||colombiaToday();
 const seen=new Set();
 (Array.isArray(S.assist)?S.assist:[]).forEach(assistance=>{
  if(gpsAssistanceDriverId(assistance)!==driverId)return;
  if(assistRecordDate(assistance)!==selectedDate)return;
  const state=String(val(assistance,'estado','status')||'').trim().toUpperCase();
  const id=String(assistance.id??JSON.stringify(assistance));
  if(seen.has(id))return;
  seen.add(id);
  if(['ASIGNADA','ACCEPTED'].includes(state))result.assigned++;
  else if(state==='EN_CAMINO')result.enRoute++;
  else if(state==='EN_ASISTENCIA')result.atWork++;
  else if(state==='COMPLETADA')result.completed++;
 });
 return result;
}

function renderGpsSelection(r){
 const box=document.getElementById('gpsDriverDetail');
 const activeBox=document.getElementById('gpsActiveAssistanceDetail');
 if(!box)return;
 if(!r){
  box.innerHTML='<div class="gps-detail-empty">Selecciona un conductor en el mapa para consultar sus datos GPS.</div>';
  if(activeBox)activeBox.innerHTML='<div class="gps-detail-empty">Selecciona un conductor para consultar sus asistencias.</div>';
  return;
 }
 const c=coords(r),st=gpsDriverStatus(r),age=gpsPositionAge(r);
 const raw=val(r,'registrado_at','fecha_hora','updated_at','created_at');
 const fmt=(v,u)=>v===null||v===undefined||v===''||v==='—'?'No disponible':esc(String(v)+(u||''));
 box.innerHTML=`
 <div class="gps-detail-head"><div><small>CONDUCTOR SELECCIONADO</small><strong>${esc(gpsDriverName(r))}</strong></div><span style="background:${st.color}">${esc(st.label)}</span></div>
 <div class="gps-detail-grid">
 <div><small>Latitud</small><strong>${c?c[0].toFixed(6):'No disponible'}</strong></div>
 <div><small>Longitud</small><strong>${c?c[1].toFixed(6):'No disponible'}</strong></div>
 <div><small>Velocidad</small><strong>${fmt(r.velocidad_kmh,' km/h')}</strong></div>
 <div><small>Precisión GPS</small><strong>${fmt(r.precision_metros,' m')}</strong></div>
 <div><small>Rumbo</small><strong>${fmt(r.rumbo_grados,'°')}</strong></div>
 <div><small>Antigüedad</small><strong>${age===null?'Sin dato':age===0?'Menos de un minuto':age+' min'}</strong></div>
 </div>
 <div class="gps-detail-time">Última posición: ${esc(raw?colombiaDateTime(raw):'No disponible')}</div>`;
 if(activeBox){
  const b=gpsSelectedAssistanceBreakdown(r),active=b.assigned+b.enRoute+b.atWork;
  activeBox.innerHTML='<div class="gps-active-assistance-summary" style="padding:8px;border:1px solid #dbe4ee;background:#fff;border-radius:10px"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><strong style="font-size:12px;color:#334155">TOTAL ACTIVAS</strong><span style="font-size:22px;font-weight:800;color:#0f172a">'+active+'</span></div><div style="display:grid;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:12px;color:#475569">Asignadas</span><strong style="color:#7c3aed">'+b.assigned+'</strong></div><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:12px;color:#475569">En camino</span><strong style="color:#2563eb">'+b.enRoute+'</strong></div><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:12px;color:#475569">En asistencia</span><strong style="color:#d97706">'+b.atWork+'</strong></div><div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid #e2e8f0"><span style="font-size:12px;color:#15803d;font-weight:700">Completadas</span><strong style="color:#15803d">'+b.completed+'</strong></div></div></div>';
 }
}
async function loadUnlocatedLadderMarkers(){
 if(!S.token)return;
 const response=await fetch(
  S.base.replace(/\/$/,'')+'/api/technician/unlocated-ladder-markers',
  {method:'GET',headers:{
   Accept:'application/json',
   Authorization:'Bearer '+S.token
  }}
 );
 const raw=await response.text();
 let data={};
 try{data=raw?JSON.parse(raw):{}}catch(e){
  throw new Error('Respuesta inválida al consultar escaleras no localizadas');
 }
 if(!response.ok){
  throw new Error('HTTP '+response.status+': '+(data.message||data.error||raw||response.statusText));
 }
 const markers=Array.isArray(data.markers)?data.markers:[];
 const changed=JSON.stringify(markers)!==JSON.stringify(S.unlocatedLadderMarkers||[]);
 S.unlocatedLadderMarkers=markers;
 if(changed){
  Object.keys(S.maps||{}).forEach(key=>drawUnlocatedLadderMarkers(key));
 }
}

function gpsMapFilterEnabled(name){
 const el=document.getElementById('gpsFilter'+name);
 return el?!!el.checked:name==='Gps';
}
/* GPS_AUTO_ENABLE_ASSISTANCE_FILTER_ON_DRIVER_V1
 * Al seleccionar un conductor, activa la capa y muestra su resumen de asistencias.
 */
function enableGpsAssistanceFilterForSelectedDriver(){
 const checkbox=document.getElementById('gpsFilterActivas');
 if(!checkbox)return;
 if(!checkbox.checked){
  checkbox.checked=true;
  checkbox.dispatchEvent(new Event('change',{bubbles:true}));
 }else{
  const panel=document.getElementById('gpsActiveAssistancePanel');
  if(panel)panel.hidden=false;
 }
}
function bindGpsMapFilters(){
 ['Gps','Activas','Completadas','Escaleras'].forEach(name=>{
  const el=document.getElementById('gpsFilter'+name);
  if(!el||el.dataset.ready==='1')return;
  el.dataset.ready='1';
  el.addEventListener('change',()=>{
   if(el.checked&&name!=='Completadas'){
    // Las capas operativas pueden activarse desde Completadas y la desmarcan automáticamente.
    const completed=document.getElementById('gpsFilterCompletadas');
    if(completed)completed.checked=false;
   }
   if(name==='Completadas'&&el.checked){
    ['Gps','Activas','Escaleras'].forEach(otherName=>{
     const other=document.getElementById('gpsFilter'+otherName);
     if(other)other.checked=false;
    });
   }
   if(name==='Activas'){
    const panel=document.getElementById('gpsActiveAssistancePanel');
    if(panel)panel.hidden=!el.checked;
   }
   if(S.maps?.live)drawMap('live','liveMap',S.drivers);
  });
 });
}

function drawUnlocatedLadderMarkers(key){
 if(key==='live'&&!gpsMapFilterEnabled('Escaleras'))return;
 const map=S.maps?.[key];
 if(!map||!window.L)return;

 S.ladderMarkers=S.ladderMarkers||{};
 S.ladderMarkers[key]=S.ladderMarkers[key]||{};
 const registry=S.ladderMarkers[key];
 const ladderIconForZoom=(zoom)=>{
  const scale=Math.max(0.45,Math.min(1,Math.pow(1.25,zoom-12)));
  const w=Math.max(7,Math.round(14*scale));
  const h=Math.max(9,Math.round(17*scale));

  return L.divIcon({
   className:'',
   html:'<div style="width:'+w+'px;height:'+h+'px;filter:drop-shadow(0 1px 2px rgba(15,23,42,.30))"><svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 36 42"><path d="M18 1.5C10.82 1.5 5 7.32 5 14.5c0 9.5 13 26 13 26s13-16.5 13-26C31 7.32 25.18 1.5 18 1.5Z" fill="#2563eb" stroke="#ffffff" stroke-width="2"/><circle cx="18" cy="14.5" r="5" fill="#ffffff"/></svg></div>',
   iconSize:[w,h],
   iconAnchor:[w/2,h],
   popupAnchor:[0,-h]
  });
 };

 if(!map._ladderZoomResizeBound){
  map._ladderZoomResizeBound=true;
  map.on('zoomend',()=>{
   Object.values(S.ladderMarkers?.[key]||{}).forEach(m=>{
    if(m&&m.setIcon){
     m.setIcon(ladderIconForZoom(map.getZoom()));
    }
   });
  });
 }
 const valid=new Set();

 (S.unlocatedLadderMarkers||[]).forEach(item=>{
  // Una solicitud deja de pertenecer a esta capa cuando ya fue asignada.
  // En ese momento se consulta desde la capa de asistencias activas.
  const requestStatus=String(item.assistance_status||item.estado||'').trim().toUpperCase();
  const linkedAssistance=item.assistance_id!==undefined&&item.assistance_id!==null&&String(item.assistance_id).trim()!=='';
  if(linkedAssistance&&['ASIGNADA','ACCEPTED','EN_CAMINO','EN_ASISTENCIA','COMPLETADA','CANCELADA'].includes(requestStatus))return;
  const lat=Number(item.latitude);
  const lng=Number(item.longitude);

  if(!Number.isFinite(lat)||!Number.isFinite(lng))return;
  if(lat < -90||lat > 90||lng < -180||lng > 180)return;

  const markerId=String(item.id);
  valid.add(markerId);

  const nombre=esc(item.technician_name||'Técnico');
  const direccion=esc(item.technician_address||'No registrada');
  const ciudadRaw=item.ubicacion_nombre??item.ubicacion_atencion_nombre??item.assistance_location_name??
   item.ciudad_atencion??item.ciudad_nombre??item.city_name??item.location_name??item.city??item.ciudad??'';
  const ciudadTexto=String(ciudadRaw??'').trim();
  const ciudad=esc(ciudadTexto&& !['—','-','null','undefined'].includes(ciudadTexto.toLowerCase())
   ?ciudadTexto:'Sin ciudad registrada');
  const recurso=esc(item.resource_name||'No especificado');
  const estadoSolicitud=esc(requestStatus==='NUEVA'?'NUEVA · SIN ASIGNAR':'SOLICITUD DE APOYO');
  const fecha=esc(colombiaDateTime(item.created_at)||'No disponible');
  const precision=Number(item.precision_metros);
  const precisionTexto=Number.isFinite(precision)?precision.toFixed(1)+' m':'No disponible';

  const popup=`
   <div style="min-width:210px;line-height:1.6">
    <div style="font-weight:800;color:#1d4ed8;margin-bottom:6px">
     ${estadoSolicitud}
    </div>
    <div><b>Técnico:</b> ${nombre}</div>
    <div><b>Ciudad de atención:</b> ${ciudad}</div>
    <div><b>Dirección registrada:</b> ${direccion}</div>
    <div><b>Recurso:</b> ${recurso}</div>
    <div><b>Fecha:</b> ${fecha}</div>
    <div><b>Precisión GPS:</b> ${precisionTexto}</div>
    <div><b>Coordenadas:</b> ${lat.toFixed(6)}, ${lng.toFixed(6)}</div>
    ${item.assistance_id&&requestStatus==='NUEVA'?'<button type="button" data-map-assignment data-act="assign" data-id="'+esc(item.assistance_id)+'" style="margin-top:10px;width:100%;border:0;border-radius:8px;padding:10px 12px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer">ASIGNAR CONDUCTOR</button>':''}
    ${!item.assistance_id?'<div style="margin-top:8px;color:#64748b;font-size:12px">Esta ubicación no tiene una asistencia vinculada para asignar.</div>':''}
   </div>`;

  let marker=registry[markerId];

  if(!marker){
   marker=L.marker([lat,lng],{
   title:'Ubicación del técnico',
   icon:ladderIconForZoom(map.getZoom()),
   // Prioriza la solicitud de escalera sobre el icono GPS del conductor cuando coinciden.
   zIndexOffset:10000,
   riseOnHover:true
  }).addTo(map);
   registry[markerId]=marker;
  }else{
   marker.setLatLng([lat,lng]);
   marker.setZIndexOffset(10000);
  }

  marker.bindPopup(popup);
  marker.bindTooltip(popup,{direction:'top',sticky:true,opacity:0.98,className:'gps-hover-tooltip'});
 });

 Object.keys(registry).forEach(id=>{
  if(!valid.has(String(id))){
   map.removeLayer(registry[id]);
   delete registry[id];
  }
 });
}

function drawDriverStreetRoutes(map, rows){
 if(!map||!window.L)return;
 map._driverRouteLayers=map._driverRouteLayers||{};
 // La ruta azul pertenece exclusivamente a la capa "Asistencias activas".
 // Seleccionar un conductor solo activa su ubicación GPS, no sus rutas.
 if(map===S.maps.live&&(!gpsMapFilterEnabled('Activas')||!String(S.selectedDriverId||''))){
  Object.values(map._driverRouteLayers).forEach(entry=>{if(entry?.layer)map.removeLayer(entry.layer)});
  map._driverRouteLayers={};
  return;
 }
 if(map!==S.maps.live){
  Object.values(map._driverRouteLayers).forEach(entry=>{if(entry?.layer)map.removeLayer(entry.layer)});
  map._driverRouteLayers={};
  return;
 }
 const active=new Map();
 (Array.isArray(rows)?rows:[]).forEach(driver=>{
  const driverId=String(driver.id??driver.usuario_id??gpsDriverName(driver));
  const from=coords(driver);
  let assignments=driver.active_assistances;
  if(typeof assignments==='string'){try{assignments=JSON.parse(assignments)}catch{assignments=[]}}
  if(!Array.isArray(assignments)||!assignments.length){
   assignments=driver.asistencia_id?[{id:driver.asistencia_id,estado:driver.asistencia_estado,latitud:driver.assistance_latitude,longitud:driver.assistance_longitude}]:[];
  }
  if(!from)return;
  assignments.forEach(a=>{
   const status=String(a.estado||a.status||'').trim().toUpperCase();
   const toLat=Number(a.latitud??a.latitude),toLng=Number(a.longitud??a.longitude);
   const assistanceId=String(a.id??a.assistance_id??'');
   if(!assistanceId||status!=='EN_CAMINO'||!Number.isFinite(toLat)||!Number.isFinite(toLng)||Math.abs(toLat)>90||Math.abs(toLng)>180)return;
   if(Math.abs(from[0]-toLat)<0.000001&&Math.abs(from[1]-toLng)<0.000001)return;
   active.set(driverId+'|'+assistanceId,{from,to:[toLat,toLng],assistanceId});
  });
 }); Object.entries(map._driverRouteLayers).forEach(([id,entry])=>{
  if(!active.has(id)){
   if(entry.layer)map.removeLayer(entry.layer);
   delete map._driverRouteLayers[id];
  }
 });
 active.forEach((route,routeKey)=>{
  const signature=route.assistanceId+'|'+route.to.join(',');
  const existing=map._driverRouteLayers[routeKey];
  const moved=existing?(()=>{
   const rad=v=>v*Math.PI/180;
   const dLat=rad(route.from[0]-existing.from[0]),dLon=rad(route.from[1]-existing.from[1]);
   const a=Math.sin(dLat/2)**2+Math.cos(rad(route.from[0]))*Math.cos(rad(existing.from[0]))*Math.sin(dLon/2)**2;
   return 6371000*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))>=60;
  })():true;
  if(existing&&existing.signature===signature&&!moved&&(Date.now()-existing.fetchedAt)<45000)return;
  const entry=existing||{layer:null};
  entry.signature=signature;entry.from=route.from;entry.to=route.to;entry.fetchedAt=Date.now();entry.requestKey=route.from.join(',')+'|'+entry.fetchedAt;
  map._driverRouteLayers[routeKey]=entry;
  const routeUrls=[
 'https://router.project-osrm.org/route/v1/driving/'+route.from[1]+','+route.from[0]+';'+route.to[1]+','+route.to[0]+'?overview=full&geometries=geojson&steps=false',
 'https://routing.openstreetmap.de/routed-car/route/v1/driving/'+route.from[1]+','+route.from[0]+';'+route.to[1]+','+route.to[0]+'?overview=full&geometries=geojson&steps=false'
];
const fetchRoute=async()=>{
 let lastError;
 for(const url of routeUrls){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),10000);
  try{
   const response=await fetch(url,{headers:{Accept:'application/json'},signal:controller.signal});
   if(!response.ok)throw new Error('HTTP '+response.status);
   const data=await response.json();
   if(data?.code!=='Ok'||!Array.isArray(data?.routes?.[0]?.geometry?.coordinates)||data.routes[0].geometry.coordinates.length<2)throw new Error('Ruta vial no disponible');
   return data;
  }catch(error){lastError=error;}
  finally{clearTimeout(timer);}
 }
 throw lastError||new Error('No fue posible calcular la ruta vial');
};
fetchRoute().then(data=>{
 if(map._driverRouteLayers[routeKey]!==entry||entry.signature!==signature||entry.requestKey!==route.from.join(',')+'|'+entry.fetchedAt)return;
 // Evita que una respuesta de ruta tardía aparezca si se desactivó la capa.
 if(!gpsMapFilterEnabled('Activas')||!String(S.selectedDriverId||'')){
  if(entry.layer)map.removeLayer(entry.layer);
  entry.layer=null;
  return;
 }
 const coordinates=data.routes[0].geometry.coordinates;
 const latlngs=coordinates.map(point=>[Number(point[1]),Number(point[0])]).filter(point=>Number.isFinite(point[0])&&Number.isFinite(point[1]));
 if(latlngs.length<2)throw new Error('Geometría de ruta inválida');
 if(entry.layer)map.removeLayer(entry.layer);
 entry.layer=L.polyline(latlngs,{color:'#2563eb',weight:5,opacity:.88,lineCap:'round',lineJoin:'round'}).addTo(map);
 entry.routeError=null;
}).catch(error=>{
 entry.routeError=error.message||'No fue posible calcular la ruta vial';
 console.warn('Ruta vial de asistencia no disponible:',routeKey,entry.routeError);
});
 });
}

function gpsDriverRecordId(r){
 return String(r?.id??r?.usuario_id??r?.driver_id??gpsDriverName(r)??'');
}
function gpsAssistanceDriverId(r){
 const value=r?.conductor_id??r?.conductorId??r?.driver_id??r?.driverId??r?.usuario_conductor_id??r?.conductor_usuario_id;
 return value===undefined||value===null?'':String(value);
}
function syncGpsDriverFilter(){
 const select=document.getElementById('gpsDriverFilter');
 if(!select)return;
 const drivers=(Array.isArray(S.drivers)?S.drivers:[]).slice().sort((a,b)=>
  String(gpsDriverName(a)||'').localeCompare(String(gpsDriverName(b)||''),'es')
 );
 const signature=drivers.map(d=>gpsDriverRecordId(d)+'|'+String(gpsDriverName(d)||'')).join(';;');
 if(select.dataset.driverSignature!==signature){
  const selected=String(S.selectedDriverId||'');
  select.innerHTML='<option value="">Mostrar todo</option>'+drivers.map(d=>
   '<option value="'+esc(gpsDriverRecordId(d))+'">'+esc(gpsDriverName(d)||'Conductor')+'</option>'
  ).join('');
  select.dataset.driverSignature=signature;
  select.value=drivers.some(d=>gpsDriverRecordId(d)===selected)?selected:'';
 }
 syncGpsDriverCustomPicker();
}
function syncGpsDriverCustomPicker(){
 const select=document.getElementById('gpsDriverFilter');
 const picker=document.getElementById('gpsDriverPicker');
 if(!select||!picker)return;
 const trigger=picker.querySelector('.gps-driver-picker-trigger');
 const menu=picker.querySelector('.gps-driver-picker-menu');
 if(!trigger||!menu)return;
 const current=String(select.value||'');
 const selected=Array.from(select.options).find(o=>o.value===current);
 trigger.innerHTML='<span>'+esc(selected?.textContent||'Mostrar todo')+'</span><span aria-hidden="true">▾</span>';
 if(menu.dataset.signature!==select.dataset.driverSignature){
  menu.innerHTML=Array.from(select.options).map(o=>
   '<button type="button" class="gps-driver-picker-option" data-value="'+esc(o.value)+'" aria-selected="'+(o.value===current?'true':'false')+'">'+esc(o.textContent)+'</button>'
  ).join('');
  menu.dataset.signature=select.dataset.driverSignature||'';
 }
 menu.querySelectorAll('.gps-driver-picker-option').forEach(button=>{
  button.setAttribute('aria-selected',button.dataset.value===current?'true':'false');
 });
 if(!picker.dataset.ready){
  picker.dataset.ready='1';
  trigger.addEventListener('click',()=>{
   const open=menu.hidden;
   menu.hidden=!open;
   trigger.setAttribute('aria-expanded',open?'true':'false');
  });
  menu.addEventListener('click',event=>{
   const option=event.target.closest('.gps-driver-picker-option');
   if(!option)return;
   select.value=option.dataset.value||'';
   select.dispatchEvent(new Event('change',{bubbles:true}));
   menu.hidden=true;
   trigger.setAttribute('aria-expanded','false');
   syncGpsDriverCustomPicker();
  });
  document.addEventListener('click',event=>{
   if(!picker.contains(event.target)){
    menu.hidden=true;
    trigger.setAttribute('aria-expanded','false');
   }
  });
  select.addEventListener('change',()=>syncGpsDriverCustomPicker());
 }
}
function drawMap(key,id,rows){
 if(!window.L)return;
 const el=document.getElementById(id);
 if(!el)return;
 let m=S.maps[key];
 if(!m){
  m=L.map(id).setView([10.9685,-74.7813],7);
  m.attributionControl.setPrefix(false);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'Â© OpenStreetMap'}).addTo(m);
  S.maps[key]=m;
 }
 if(!S.markers[key]||Array.isArray(S.markers[key]))S.markers[key]={};
 const registry=S.markers[key],valid=[],groups=[],assigned=new Set();
 const selectedDriverId=key==='live'?String(S.selectedDriverId||''):'';
 const visibleDriverRows=selectedDriverId
  ?rows.filter(r=>String(r.id??r.usuario_id??gpsDriverName(r))===selectedDriverId)
  :rows;

 // Agrupa conductores a menos de 20 metros, sin alterar sus coordenadas GPS.
 visibleDriverRows.forEach(r=>{
  const c=coords(r);
  if(!c)return;
  const idDriver=String(r.id??r.usuario_id??gpsDriverName(r));
  if(assigned.has(idDriver))return;

  const members=visibleDriverRows.filter(x=>{
   const p=coords(x);
   if(!p)return false;
   const rad=v=>v*Math.PI/180;
   const dLat=rad(p[0]-c[0]),dLon=rad(p[1]-c[1]);
   const a=Math.sin(dLat/2)**2+
    Math.cos(rad(c[0]))*Math.cos(rad(p[0]))*Math.sin(dLon/2)**2;
   const distance=6371000*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
   return distance<=20;
  }).filter(x=>{
   const memberId=String(x.id??x.usuario_id??gpsDriverName(x));
   if(assigned.has(memberId))return false;
   assigned.add(memberId);
   return true;
  });

  const ids=members.map(x=>String(x.id??x.usuario_id??gpsDriverName(x)));
  groups.push({
   key:ids.slice().sort().join('|'),
   ids,
   members,
   coords:c
  });
 });

 groups.forEach(group=>{
  const selectedId=String(S.selectedDriverId||'');
  const display=group.members.find(x=>
   String(x.id??x.usuario_id??gpsDriverName(x))===selectedId
  )||group.members[0];
  const name=gpsDriverName(display),st=gpsDriverStatus(display);
  const count=group.members.length;
  const markerLabel=count>1?String(count):'';
  const icon=L.divIcon({
   className:'gps-marker-wrap',
   html:`<div class="gps-marker-compact ${st.key} ${group.ids.includes(selectedId)?'selected':''}" style="--gps-color:${st.color}" aria-label="${count>1?count+' conductores':esc(name)}">
    <svg viewBox="0 0 28 34" width="25" height="30" aria-hidden="true">
     <path d="M14 1.5C7.1 1.5 2 6.7 2 13.3c0 8.1 12 18.9 12 18.9s12-10.8 12-18.9C26 6.7 20.9 1.5 14 1.5Z" fill="var(--gps-color)" stroke="#fff" stroke-width="1.8"/>
     ${count>1?'<text x="14" y="17.2" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">'+markerLabel+'</text>':'<text x="14" y="18.2" text-anchor="middle" font-size="12" font-family="Arial,sans-serif" font-weight="800" fill="#fff">'+esc(String(name).trim().charAt(0).toUpperCase()||'C')+'</text>'}
    </svg>
   </div>`,
   iconSize:[25,30],iconAnchor:[12.5,29],popupAnchor:[0,-27]
  });

  const popup=`<div class="gps-group-popup">
   <b>${count>1?count+' conductores en esta ubicación':'Conductor en esta ubicación'}</b>
   <div style="margin-top:8px;display:grid;gap:7px">
   ${group.members.map(x=>{
    const memberId=String(x.id??x.usuario_id??gpsDriverName(x));
    const memberName=gpsDriverName(x);
    const memberStatus=gpsDriverStatus(x);
    return `<button type="button" class="gps-group-driver" data-gps-driver="${esc(memberId)}" style="text-align:left;padding:7px 9px;border:1px solid #d8e0eb;border-radius:7px;background:#fff;color:#172033;font-size:13px;font-weight:600;line-height:1.5;cursor:pointer">
     <strong>${esc(memberName)}</strong><br><small>${esc(memberStatus.label)}</small>
    </button>`;
   }).join('')}
   </div>
  </div>`;

  let marker=registry[group.key];
  if(!marker){
   marker=L.marker(group.coords,{icon}).addTo(m);
   registry[group.key]=marker;
   marker.on('click',()=>{
    if(marker._gpsMembers?.length===1){
     const only=marker._gpsMembers[0];
     S.selectedDriverId=String(only.id??only.usuario_id??gpsDriverName(only));
     enableGpsAssistanceFilterForSelectedDriver();
     drawMap(key,id,S.drivers);
    }
   });

   marker.on('popupopen',e=>{
    const root=e.popup.getElement();
    if(!root||root.dataset.gpsHandlerReady)return;
    root.dataset.gpsHandlerReady='1';

    // Delegación de clics: sobrevive a las actualizaciones automáticas del popup.
    root.addEventListener('click',ev=>{
     const button=ev.target.closest('[data-gps-driver]');
     if(!button||!root.contains(button))return;
     ev.preventDefault();
     ev.stopPropagation();

     const chosenId=button.getAttribute('data-gps-driver');
     const chosen=(marker._gpsMembers||[]).find(x=>
      String(x.id??x.usuario_id??gpsDriverName(x))===chosenId
     );
     if(!chosen)return;

     S.selectedDriverId=chosenId;
     enableGpsAssistanceFilterForSelectedDriver();
     m.closePopup();
     renderGpsSelection(chosen);
     drawMap(key,id,S.drivers);
    });
   });
  }else{
   marker.setLatLng(group.coords);
   marker.setIcon(icon);
  }

  marker._gpsMembers=group.members;
  marker._gpsDriverIds=group.ids;
  marker.bindPopup(popup);
  const hoverInfo='<div class="gps-group-popup"><b>'+(count>1?count+' conductores en esta ubicación':'Conductor')+'</b><div style="margin-top:6px;display:grid;gap:5px">'+group.members.map(x=>'<div><strong>'+esc(gpsDriverName(x))+'</strong><br><small>'+esc(gpsDriverStatus(x).label)+'</small></div>').join('')+'</div></div>';
  marker.bindTooltip(hoverInfo,{direction:'top',sticky:true,opacity:0.98,className:'gps-hover-tooltip'});
  valid.push({id:group.key,coords:group.coords});
 });

 Object.keys(registry).forEach(groupKey=>{
  if(!groups.some(g=>g.key===groupKey)){
   m.removeLayer(registry[groupKey]);
   delete registry[groupKey];
  }
 });

 // Las rutas viales solo se muestran al seleccionar un conductor; se muestran todas sus asistencias EN_CAMINO.
 // Se recalculan cuando el GPS avanza al menos 60 m o cada 45 s.
 drawDriverStreetRoutes(m,selectedDriverId?visibleDriverRows:[]);

 if(!m._gpsInitialFitDone&&valid.length){
  m.fitBounds(valid.map(x=>x.coords),{padding:[30,30],maxZoom:15});
  m._gpsInitialFitDone=true;
 }

 if(key==='live'){
  const selected=S.drivers.find(r=>
   String(r.id??r.usuario_id??gpsDriverName(r))===String(S.selectedDriverId||'')
  );
  renderGpsSelection(selected||null);

  const count=document.getElementById('gpsMapCount');
  if(count){
   const gpsCount=visibleDriverRows.filter(r=>coords(r)).length;
   count.textContent=selectedDriverId
    ?(gpsCount?'Ubicación GPS del conductor seleccionado':'El conductor aún no tiene ubicación GPS')
    :gpsCount+' conductores con coordenadas';
  }
  syncGpsDriverFilter();

  const center=document.getElementById('gpsCenterSelected');
  if(center&&!center.dataset.ready){
   center.dataset.ready='1';
   center.addEventListener('click',()=>{
    const selectedId=String(S.selectedDriverId||'');
    const mk=Object.values(S.markers.live||{}).find(x=>
     x._gpsDriverIds?.includes(selectedId)
    );
    if(mk){m.setView(mk.getLatLng(),16);mk.openPopup();}
   });
  }
 }
function drawInProgressAssistances(key,map){
 if(key!=='live'||!map)return;
 const selectedDriver=String(S.selectedDriverId||'');
 S.assistanceMarkers=S.assistanceMarkers||{};
 S.assistanceMarkers[key]=S.assistanceMarkers[key]||{};
 const registry=S.assistanceMarkers[key];
 const selectedDate=$('assistDate')?.value||colombiaToday();
 const rows=selectedDriver&&gpsMapFilterEnabled('Activas')?(Array.isArray(S.assist)?S.assist:[]).filter(r=>{
  const state=String(val(r,'estado','status')||'').trim().toUpperCase();
  return gpsAssistanceDriverId(r)===selectedDriver&&
   (['ASIGNADA','ACCEPTED','EN_CAMINO','EN_ASISTENCIA'].includes(state))&&
   assistRecordDate(r)===selectedDate&&coords(r);
 }):[];
 const valid=new Set();
 rows.forEach(r=>{
  const id=String(r.id??'');
  const position=coords(r);
  if(!id||!position)return;
  valid.add(id);
  const state=String(val(r,'estado','status')||'').trim().toUpperCase();
  const isArrived=state==='EN_ASISTENCIA';
  const stateLabel=state.replace(/_/g,' ');
  const technician=val(r,'tecnico_nombre','nombre_tecnico','tecnico_id')||'Técnico';
  const driver=val(r,'conductor_nombre','nombre_conductor','conductor_id')||'Conductor';
  const address=val(r,'direccion_tecnico','direccion','address')||'Sin dirección registrada';
  const cityRaw=val(r,'ubicacion_nombre','ubicacion_atencion_nombre','assistance_location_name','ciudad_atencion','ciudad','location_name');
  const city=String(cityRaw??'').trim();
  const attentionCity=(!city||['—','-','null','undefined'].includes(city.toLowerCase()))?'Sin ciudad registrada':city;
  const resource=assistResourceName(r);
  let marker=registry[id];
  if(!marker){
   marker=L.circleMarker(position,{
    radius:8,
    color:isArrived?'#c2410c':(['NUEVA','ASIGNADA','ACCEPTED'].includes(state)?'#7c3aed':'#1d4ed8'),
    fillColor:isArrived?'#fb923c':(['NUEVA','ASIGNADA','ACCEPTED'].includes(state)?'#c4b5fd':'#60a5fa'),
    fillOpacity:.95,
    weight:2
   }).addTo(map);
   registry[id]=marker;
  }else{
   marker.setLatLng(position);
   marker.setStyle({color:isArrived?'#c2410c':(['NUEVA','ASIGNADA','ACCEPTED'].includes(state)?'#7c3aed':'#1d4ed8'),fillColor:isArrived?'#fb923c':(['NUEVA','ASIGNADA','ACCEPTED'].includes(state)?'#c4b5fd':'#60a5fa')});
   if(!map.hasLayer(marker))marker.addTo(map);
  }
  const hoverInfo='<div><b>'+esc(stateLabel)+'</b>'+
   '<br><b>Técnico:</b> '+esc(technician)+'<br><b>Conductor:</b> '+esc(driver)+
   '<br><b>Recurso solicitado:</b> '+esc(resource)+'<br><b>Ciudad de atención:</b> '+esc(attentionCity)+
   '<br><b>Dirección:</b> '+esc(address)+'</div>';
  marker.bindPopup(hoverInfo);
  marker.bindTooltip(hoverInfo,{direction:'top',sticky:true,opacity:0.98,className:'gps-hover-tooltip'});
 });
 Object.keys(registry).forEach(id=>{
  if(!valid.has(String(id))){
   if(map.hasLayer(registry[id]))map.removeLayer(registry[id]);
   delete registry[id];
  }
 });
}
function drawCompletedAssistances(key,map){
 if(key!=='live'||!map)return;

 S.completedMarkers=S.completedMarkers||{};
 if(!S.completedMarkers[key])S.completedMarkers[key]={};
 const registry=S.completedMarkers[key];
 const selectedDate=$('assistDate')?.value||colombiaToday();

 const selectedDriver=String(S.selectedDriverId||'');
 const rows=selectedDriver&&(gpsMapFilterEnabled('Completadas')||gpsMapFilterEnabled('Activas'))?(Array.isArray(S.assist)?S.assist:[]).filter(r=>
  gpsAssistanceDriverId(r)===selectedDriver&&
  String(val(r,'estado','status')||'').trim().toUpperCase()==='COMPLETADA'&&
  assistRecordDate(r)===selectedDate&&coords(r)
 ):[];

 const valid=new Set();

 rows.forEach(r=>{
  const id=String(r.id??'');
  if(!id)return;

  const requestPosition=coords(r);
  if(!requestPosition)return;
  valid.add(id);

  const name=val(r,'tecnico_nombre','nombre_tecnico','tecnico_id')||'Técnico';
  const driver=val(r,'conductor_nombre','nombre_conductor','conductor_id')||'No disponible';
  const address=val(r,'direccion_tecnico','direccion','address')||'Sin dirección registrada';
  const completedRaw=val(r,'completada_at');
  const completedAt=completedRaw?(colombiaDateTime(completedRaw)||completedRaw):'No disponible';

  let group=registry[id];

  if(!group||group._completedTraceGroup!==true){
   if(group&&map.hasLayer(group))map.removeLayer(group);

   const requestMarker=L.circleMarker(requestPosition,{
    radius:8,
    color:'#15803d',
    fillColor:'#22c55e',
    fillOpacity:0.9,
    weight:2
   });

   group=L.layerGroup([requestMarker]).addTo(map);
   group._completedTraceGroup=true;
   group._requestMarker=requestMarker;
   registry[id]=group;

   requestMarker.on('popupopen',event=>{
    const root=event.popup?.getElement();
    if(!root||root.dataset.completedTraceHandler==='1')return;

    root.dataset.completedTraceHandler='1';

    root.addEventListener('click',clickEvent=>{
     const button=clickEvent.target.closest('[data-completed-trace]');
     if(!button||!root.contains(button))return;

     clickEvent.preventDefault();
     clickEvent.stopPropagation();

     const record=(S.assist||[]).find(item=>
      String(item.id)===String(button.dataset.completedTrace)
     );

     if(record&&typeof showCompletedAssistanceDetail==='function'){
      map.closePopup();
      showCompletedAssistanceDetail(record);
     }
    });
   });

  }else{
   group._requestMarker.setLatLng(requestPosition);

   if(!map.hasLayer(group)){
    group.addTo(map);
   }
  }

  const popup=`
   <div style="min-width:205px">
    <strong style="color:#15803d">Asistencia completada</strong>
    <div style="margin-top:7px"><b>ID:</b> ${esc(id)}</div>
    <div><b>Técnico:</b> ${esc(name)}</div>
    <div><b>Conductor:</b> ${esc(driver)}</div>
    <div><b>Dirección:</b> ${esc(address)}</div>
    <div><b>Completada:</b> ${esc(completedAt)}</div>
    <div style="margin-top:6px;color:#64748b;font-size:12px">Consultando GPS de llegada…</div>
    <button type="button" data-completed-trace="${esc(id)}"
     style="margin-top:9px;border:0;border-radius:7px;background:#2563eb;color:#fff;padding:8px 11px;font-size:12px;font-weight:700;cursor:pointer">
     Ver trazabilidad de esta asistencia
    </button>
   </div>`;

  group._requestMarker.bindPopup(popup);

  if(group._arrivalCoords)return;
  if(group._arrivalLookupPromise)return;
  if(group._arrivalLookupAt&&Date.now()-group._arrivalLookupAt<60000)return;

  group._arrivalLookupPromise=(async()=>{
   try{
    const response=await fetch(
     S.base.replace(/\/$/,'')+'/api/locations/assistance/'+encodeURIComponent(id),
     {
      headers:{
       Accept:'application/json',
       ...(S.token?{Authorization:'Bearer '+S.token}:{})
      }
     }
    );

    const data=await response.json();

    if(!response.ok){
     throw new Error(data?.error||'No fue posible consultar el GPS de llegada');
    }

    const positions=Array.isArray(data?.positions)?data.positions:[];
    const arrivalTime=r.en_asistencia_at?new Date(r.en_asistencia_at).getTime():NaN;

    const candidates=positions.filter(p=>{
     const lat=Number(p.latitud);
     const lon=Number(p.longitud);
     const time=new Date(p.registrado_at).getTime();

     return Number.isFinite(lat)&&
      Number.isFinite(lon)&&
      Math.abs(lat)<=90&&
      Math.abs(lon)<=180&&
      String(p.usuario_id)===String(r.conductor_id)&&
      Number.isFinite(time);
    });

    if(!candidates.length){
     throw new Error('No hay un punto GPS de llegada registrado para esta asistencia');
    }

    candidates.sort((a,b)=>{
     const ta=new Date(a.registrado_at).getTime();
     const tb=new Date(b.registrado_at).getTime();

     return Number.isFinite(arrivalTime)
      ?Math.abs(ta-arrivalTime)-Math.abs(tb-arrivalTime)
      :tb-ta;
    });

    const point=candidates[0];
    const arrivalPosition=[
     Number(point.latitud),
     Number(point.longitud)
    ];

    if(registry[id]!==group)return;

    const connection=L.polyline(
     [group._requestMarker.getLatLng(),arrivalPosition],
     {
      color:'#2563eb',
      weight:3,
      opacity:0.9,
      dashArray:'7 6'
     }
    );

    const arrivalMarker=L.circleMarker(arrivalPosition,{
     radius:8,
     color:'#ca8a04',
     fillColor:'#facc15',
     fillOpacity:0.95,
     weight:2
    });
 
     const driverName=val(r,'conductor_nombre','nombre_conductor')||'No disponible';
     const arrivalDate=new Date(point.registrado_at);
     const arrivalAt=Number.isNaN(arrivalDate.getTime())
      ?'Hora no disponible'
      :arrivalDate.toLocaleString('es-CO',{
       timeZone:'America/Bogota',
       dateStyle:'short',
       timeStyle:'short'
      });

     arrivalMarker.bindPopup(
      '<div style="min-width:190px">'+
      '<strong style="color:#1d4ed8">Llegada real del conductor</strong>'+
      '<div style="margin-top:8px"><b>Conductor:</b> '+esc(driverName)+'</div>'+
      '<div><b>Hora de llegada:</b> '+esc(arrivalAt)+'</div>'+
      '</div>'
     );
     // POPUP_LLEGADA_CONDUCTOR_HORA_V2

    group.addLayer(connection);
    group.addLayer(arrivalMarker);

    group._arrivalCoords=arrivalPosition;
    group._arrivalMarker=arrivalMarker;
    group._arrivalLine=connection;
    group._arrivalPrecision=point.precision_metros;

   }catch(error){
    console.warn(
     'GPS de llegada no disponible para asistencia '+id+':',
     error.message||error
    );
   }finally{
    group._arrivalLookupAt=Date.now();
    group._arrivalLookupPromise=null;
   }
  })();
 });

 Object.keys(registry).forEach(id=>{
  if(!valid.has(id)){
   if(map.hasLayer(registry[id]))map.removeLayer(registry[id]);
   delete registry[id];
  }
 });
}
function applyMapLayerVisibility(key,map){
 if(!map)return;
 const update=(markers,visible)=>{
  (markers||[]).forEach(layer=>{
   if(!layer)return;
   const present=map.hasLayer(layer);
   if(visible&&!present)layer.addTo(map);
   if(!visible&&present)map.removeLayer(layer);
  });
 };
 if(key==='live'){
  const selected=!!String(S.selectedDriverId||'');
  const drivers=Object.values(S.markers?.[key]||{});
  const inProgress=Object.values(S.assistanceMarkers?.[key]||{});
  const completed=Object.values(S.completedMarkers?.[key]||{});
  const unrelatedLadders=Object.values(S.ladderMarkers?.[key]||{});
  const routes=Object.values(map._driverRouteLayers||{}).map(entry=>entry?.layer).filter(Boolean);
  update(drivers,gpsMapFilterEnabled('Gps'));
  update(inProgress,selected&&gpsMapFilterEnabled('Activas'));
  // Al mostrar asistencias activas, una que se completa cambia automáticamente al marcador verde.
  update(completed,selected&&(gpsMapFilterEnabled('Completadas')||gpsMapFilterEnabled('Activas')));
  update(unrelatedLadders,gpsMapFilterEnabled('Escaleras'));
  update(routes,selected&&gpsMapFilterEnabled('Activas'));
  return;
 }
 const mode=S.mapLayerModes?.[key]||'all';
 update(Object.values(S.markers?.[key]||{}),mode==='all'||mode==='drivers');
 update(Object.values(S.ladderMarkers?.[key]||{}),mode==='all'||mode==='assistances');
 update(Object.values(S.completedMarkers?.[key]||{}),mode==='completed');
 update(Object.values(map._driverRouteLayers||{}).map(entry=>entry?.layer).filter(Boolean),mode==='all'||mode==='drivers');
}

function ensureMapLayerControl(key,map){
 if(key!=='live')return;
 const select=document.getElementById('gpsDriverFilter');
 if(!select)return;
 syncGpsDriverFilter();
 bindGpsMapFilters();
 if(select.dataset.ready!=='1'){
  select.dataset.ready='1';
  select.addEventListener('change',()=>{
   S.selectedDriverId=String(select.value||'');
   if(S.selectedDriverId)enableGpsAssistanceFilterForSelectedDriver();
   // Al elegir un conductor, activar automáticamente su capa de ubicación GPS.
   if(S.selectedDriverId){
    const gpsCheckbox=document.getElementById('gpsFilterGps');
    if(gpsCheckbox)gpsCheckbox.checked=true;
   }
   drawMap('live','liveMap',S.drivers);
   if(S.selectedDriverId){
    const marker=Object.values(S.markers.live||{}).find(m=>m._gpsDriverIds?.includes(S.selectedDriverId));
    if(marker)map.setView(marker.getLatLng(),16);
   }else{
    const points=Object.values(S.markers.live||{}).map(m=>m.getLatLng());
    if(points.length)map.fitBounds(points,{padding:[35,35],maxZoom:15});
   }
  });
 }
 select.value=String(S.selectedDriverId||'');
 const center=document.getElementById('gpsCenterSelected');
 if(center&&!center.dataset.ready){
  center.dataset.ready='1';
  center.addEventListener('click',()=>{
   const selectedId=String(S.selectedDriverId||'');
   const marker=Object.values(S.markers.live||{}).find(m=>m._gpsDriverIds?.includes(selectedId));
   if(marker){map.setView(marker.getLatLng(),16);marker.openPopup();}
  });
 }
}
 drawInProgressAssistances(key,m);
 drawCompletedAssistances(key,m);
 drawUnlocatedLadderMarkers(key);
 ensureMapLayerControl(key,m);
 applyMapLayerVisibility(key,m);
}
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
function showCompletedAssistanceDetail(r){
  const overlay=document.createElement('div');
  overlay.style.cssText='position:fixed;inset:0;z-index:100005;background:rgba(15,23,42,.62);display:flex;align-items:center;justify-content:center;padding:20px;';

  const modal=document.createElement('section');
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','completedDetailTitle');
  modal.style.cssText='box-sizing:border-box;width:min(100%,520px);max-height:90vh;overflow:auto;padding:26px;border-radius:18px;background:#fff;color:#0f172a;box-shadow:0 24px 70px rgba(0,0,0,.30);font-family:Segoe UI,Arial,sans-serif;animation:activityModalIn .18s ease-out;';

  modal.innerHTML=`
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:22px">
      <div style="width:46px;height:46px;flex-shrink:0;border-radius:14px;background:#dcfce7;color:#15803d;display:grid;place-items:center;font-size:23px;font-weight:700">✓</div>
      <div style="flex:1">
        <h2 id="completedDetailTitle" style="font-size:20px;margin:0 0 5px;font-weight:700">Detalle de asistencia</h2>
        <p style="font-size:13px;color:#64748b;margin:0">Resumen del proceso completado</p>
      </div>
      <button type="button" data-close aria-label="Cerrar" style="border:0;background:#f1f5f9;color:#475569;border-radius:9px;width:36px;height:36px;font-size:21px;cursor:pointer">×</button>
    </div>
    <div style="padding:13px 15px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:17px">
      <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:5px">Conductor asignado</div>
      <div data-driver style="font-size:15px;font-weight:700;color:#1e293b"></div>
    </div>
    <div style="display:grid;gap:11px">
      <div style="padding:13px 15px;border:1px solid #e2e8f0;border-radius:12px">
        <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:5px">Creación de la solicitud</div>
        <div data-created style="font-size:14px;color:#1e293b;font-weight:600"></div>
      </div>
      <div style="padding:13px 15px;border:1px solid #e2e8f0;border-radius:12px">
        <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:5px">Asignación del conductor</div>
        <div data-assigned style="font-size:14px;color:#1e293b;font-weight:600"></div>
      </div>
      <div style="padding:13px 15px;border:1px solid #e2e8f0;border-radius:12px">
        <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:5px">Asistencia completada</div>
        <div data-completed style="font-size:14px;color:#15803d;font-weight:700"></div>
      </div>
      <div style="padding:15px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px">
        <div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;margin-bottom:5px">Duración total del proceso</div>
        <div data-duration style="font-size:19px;color:#1e40af;font-weight:700"></div>
      </div>
    </div>
    <button type="button" data-close-bottom style="width:100%;margin-top:20px;border:0;border-radius:10px;background:#1d4ed8;color:white;padding:12px;font-size:14px;font-weight:600;cursor:pointer">Cerrar</button>
  `;

  modal.querySelectorAll('[data-driver],[data-created],[data-assigned],[data-completed],[data-duration],[data-enroute],[data-assistance-arrival]').forEach(el=>{
  el.style.color='#1d4ed8';
  if(el.previousElementSibling)el.previousElementSibling.style.color='#1d4ed8';
});
const isCompleted=String(r.estado||r.status||'').toUpperCase()==='COMPLETADA';
const isEnRoute=String(r.estado||r.status||'').toUpperCase()==='EN_CAMINO';
const enRouteCard=document.createElement('div');
enRouteCard.style.cssText='padding:13px 15px;border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;margin-bottom:12px';
enRouteCard.innerHTML='<div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;margin-bottom:5px">Inicio del recorrido</div><div data-enroute style="font-size:14px;color:#1e40af;font-weight:700"></div>';
const completedCard=modal.querySelector('[data-completed]')?.parentElement;
if(completedCard)completedCard.parentElement.insertBefore(enRouteCard,completedCard);
enRouteCard.style.display=(isEnRoute||String(r.estado||r.status||'').toUpperCase()==='EN_ASISTENCIA'||isCompleted)?'block':'none';
enRouteCard.querySelector('[data-enroute]').textContent=colombiaDateTime(r.en_camino_at)||'No disponible';
const assistanceArrivalCard=document.createElement('div');
assistanceArrivalCard.style.cssText='padding:13px 15px;border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;margin-bottom:12px';
assistanceArrivalCard.innerHTML='<div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;margin-bottom:5px">Llegada al lugar de asistencia</div><div data-assistance-arrival style="font-size:14px;color:#1d4ed8;font-weight:700"></div>';
const completedCardForArrival=modal.querySelector('[data-completed]')?.parentElement;
if(completedCardForArrival)completedCardForArrival.parentElement.insertBefore(assistanceArrivalCard,completedCardForArrival);
assistanceArrivalCard.style.display=String(r.estado||r.status||'').toUpperCase()==='EN_ASISTENCIA'||isCompleted?'block':'none';
assistanceArrivalCard.querySelector('[data-assistance-arrival]').textContent=colombiaDateTime(r.en_asistencia_at)||'No disponible';
const arrivalMapCard=document.createElement('div');
arrivalMapCard.style.cssText='padding:13px 15px;border:1px solid #bfdbfe;background:#fff;border-radius:12px;margin-bottom:12px';
arrivalMapCard.innerHTML='<div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;margin-bottom:8px">Punto GPS donde el conductor marcó llegada</div><div data-arrival-map-status style="font-size:13px;color:#64748b;margin-bottom:8px">Consultando ubicación registrada…</div><div data-arrival-map style="height:230px;width:100%;border-radius:9px;overflow:hidden;background:#f1f5f9"></div><div data-arrival-map-coords style="font-size:12px;color:#475569;margin-top:8px"></div>';
const arrivalCardParent=assistanceArrivalCard.parentElement;
if(arrivalCardParent)arrivalCardParent.insertBefore(arrivalMapCard,assistanceArrivalCard.nextSibling);
arrivalMapCard.style.display=(String(r.estado||r.status||'').toUpperCase()==='EN_ASISTENCIA'||isCompleted)?'block':'none';
if(arrivalMapCard.style.display!=='none'){
 const statusEl=arrivalMapCard.querySelector('[data-arrival-map-status]');
 const mapEl=arrivalMapCard.querySelector('[data-arrival-map]');
 const coordsEl=arrivalMapCard.querySelector('[data-arrival-map-coords]');
 (async()=>{
  try{
   const response=await fetch(S.base.replace(/\/$/,'')+'/api/locations/assistance/'+encodeURIComponent(String(r.id)),{headers:{Accept:'application/json',...(S.token?{Authorization:'Bearer '+S.token}:{})}});
   const data=await response.json();
   if(!response.ok)throw new Error(data?.error||'No fue posible consultar el GPS de llegada');
   const positions=Array.isArray(data?.positions)?data.positions:[];
   const arrivalTime=r.en_asistencia_at?new Date(r.en_asistencia_at).getTime():NaN;
   const candidates=positions.filter(p=>{
    const lat=Number(p.latitud),lon=Number(p.longitud),t=new Date(p.registrado_at).getTime();
    return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&String(p.usuario_id)===String(r.conductor_id)&&Number.isFinite(t);
   });
   if(!candidates.length)throw new Error('No hay un punto GPS de llegada registrado para esta asistencia');
   candidates.sort((a,b)=>{
    const ta=new Date(a.registrado_at).getTime(),tb=new Date(b.registrado_at).getTime();
    return Number.isFinite(arrivalTime)?Math.abs(ta-arrivalTime)-Math.abs(tb-arrivalTime):tb-ta;
   });
   const point=candidates[0],lat=Number(point.latitud),lon=Number(point.longitud);
   if(!window.L)throw new Error('El mapa no está disponible');
   const map=L.map(mapEl,{scrollWheelZoom:false});
   L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);

   // Punto original guardado cuando el técnico solicitó la escalera.
   const requestLat=Number(r.latitud??r.latitude);
   const requestLon=Number(r.longitud??r.longitude);
   const hasRequestPoint=Number.isFinite(requestLat)&&Number.isFinite(requestLon)&&Math.abs(requestLat)<=90&&Math.abs(requestLon)<=180&&(r.latitud??r.latitude)!==null&&(r.longitud??r.longitude)!==null;

   const bounds=[];
   if(hasRequestPoint){
    const requestMarker=L.circleMarker([requestLat,requestLon],{
     radius:9,color:'#1d4ed8',weight:3,fillColor:'#3b82f6',fillOpacity:1
    }).addTo(map);
    requestMarker.bindPopup('<b>Solicitud del técnico</b><br>Ubicación original donde pidió la escalera');
    bounds.push([requestLat,requestLon]);
   }

   // Punto GPS capturado cuando el conductor marcó llegada.
   const arrivalMarker=L.marker([lat,lon]).addTo(map);
   const _traceArrivalInfo = data?.arrival || {};
   const _traceDriverName = _traceArrivalInfo.conductor_nombre || point.conductor_nombre || r.conductor_nombre || 'No disponible';
   const _traceArrivalRaw = _traceArrivalInfo.arrival_at || point.registrado_at;
   const _traceArrivalDate = _traceArrivalRaw ? new Date(_traceArrivalRaw) : null;
   const _traceArrivalTime = _traceArrivalDate && !Number.isNaN(_traceArrivalDate.getTime())
    ? _traceArrivalDate.toLocaleString('es-CO',{timeZone:'America/Bogota',dateStyle:'short',timeStyle:'short'})
    : 'Hora no disponible';

   arrivalMarker.bindPopup(
    '<div style="min-width:190px">' +
    '<strong style="color:#0e7490">Llegada real del conductor</strong>' +
    '<div style="margin-top:8px"><b>Conductor:</b> '+esc(_traceDriverName)+'</div>' +
    '<div><b>Hora de llegada:</b> '+esc(_traceArrivalTime)+'</div>' +
    '</div>'
   );
   // TRACE_POPUP_CONDUCTOR_HORA_V1
   bounds.push([lat,lon]);

   if(hasRequestPoint){
    L.polyline([[requestLat,requestLon],[lat,lon]],{
     color:'#7c3aed',
     weight:4,
     opacity:0.9,
     dashArray:'8,7',
     lineCap:'round'
    }).addTo(map).bindPopup('Trayecto entre solicitud del técnico y llegada del conductor');
   }

   if(bounds.length>1){
    map.fitBounds(bounds,{padding:[35,35],maxZoom:16});
   }else{
    map.setView([lat,lon],16);
   }

   const legend=document.createElement('div');
   legend.style.cssText='display:flex;flex-wrap:wrap;gap:12px;font-size:11px;color:#475569;margin-top:7px';
   legend.innerHTML=(hasRequestPoint?'<span><b style="color:#2563eb">●</b> Solicitud del técnico</span>':'')+'<span><b style="color:#0ea5e9">●</b> Llegada del conductor</span>';
   mapEl.parentElement.appendChild(legend);

   setTimeout(()=>map.invalidateSize(),150);
   statusEl.textContent=hasRequestPoint?'Se muestran la solicitud original y la llegada del conductor':'No se encontraron coordenadas originales de la solicitud; se muestra la llegada';
   coordsEl.textContent='Llegada: '+lat.toFixed(6)+', '+lon.toFixed(6)+(point.precision_metros!=null?' · Precisión: '+Number(point.precision_metros).toFixed(0)+' m':'')+(hasRequestPoint?' · Solicitud: '+requestLat.toFixed(6)+', '+requestLon.toFixed(6):'');
   arrivalMapCard._arrivalMap=map;
  }catch(error){
   statusEl.textContent=error.message||'No se pudo cargar la ubicación de llegada';
   mapEl.style.display='none';
  }
 })();
}
  if(!isCompleted){
    modal.querySelector('[data-completed]').parentElement.style.display='none';
    modal.querySelector('[data-duration]').parentElement.style.display='none';
    modal.querySelector('p').textContent='Resumen del proceso de solicitud y asignación';
    const icon=modal.querySelector('h2').parentElement.previousElementSibling;
    if(icon){
      icon.textContent='';
      icon.style.background='#dbeafe';
      icon.style.color='#1d4ed8';
    }
  }
  const created=r.created_at||r.solicitada_at||r.requested_at;
  const assigned=r.asignada_at;
  const completed=r.completada_at;
  const driver=r.conductor_nombre||r.driver_name||(r.conductor_id?'Conductor asignado':'No disponible');

  const dateText=v=>v?colombiaDateTime(v)||'No disponible':'No disponible';
  const start=created?new Date(created).getTime():NaN;
  const end=completed?new Date(completed).getTime():NaN;
  let duration='No disponible';

  if(Number.isFinite(start)&&Number.isFinite(end)&&end>=start){
    let seconds=Math.floor((end-start)/1000);
    const days=Math.floor(seconds/86400);
    seconds%=86400;
    const hours=Math.floor(seconds/3600);
    seconds%=3600;
    const minutes=Math.floor(seconds/60);
    seconds%=60;
    duration=[
      days?days+' día(s)':null,
      hours?hours+' hora(s)':null,
      minutes?minutes+' minuto(s)':null,
      (!days&&!hours&&!minutes)||seconds?seconds+' segundo(s)':null
    ].filter(Boolean).join(', ');
  }

  modal.querySelector('[data-driver]').textContent=driver;
  modal.querySelector('[data-created]').textContent=dateText(created);
  modal.querySelector('[data-assigned]').textContent=dateText(assigned);
  modal.querySelector('[data-completed]').textContent=dateText(completed);
  modal.querySelector('[data-duration]').textContent=duration;

  const close=()=>{
    overlay.remove();
    document.removeEventListener('keydown',onKey);
  };
  const onKey=e=>{if(e.key==='Escape')close();};

  modal.querySelectorAll('[data-close],[data-close-bottom]').forEach(b=>b.addEventListener('click',close));
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  document.addEventListener('keydown',onKey);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
}
function overdueAssistanceAge(r){
 const raw=val(r,'solicitada_at','created_at','requested_at','createdAt','requestedAt','fecha_hora','fecha_creacion','fecha_solicitud','fecha');
 if(!raw||raw==='—')return null;
 const date=new Date(raw);
 if(Number.isNaN(date.getTime()))return null;
 return Math.max(0,Math.floor((Date.now()-date.getTime())/60000));
}
function formatOverdueDuration(minutes){
 const hours=Math.floor(minutes/60),mins=minutes%60;
 return hours+' h '+String(mins).padStart(2,'0')+' min';
}
function renderOverdueAssistances(){
 const activeStates=new Set(['NUEVA','ASIGNADA','ACCEPTED','EN_CAMINO','EN_ASISTENCIA']);
 const rows=(Array.isArray(S.assist)?S.assist:[]).filter(r=>{
  const state=String(val(r,'estado','status')||'').trim().toUpperCase();
  const age=overdueAssistanceAge(r);
  return activeStates.has(state)&&age!==null&&age>60;
 }).sort((a,b)=>overdueAssistanceAge(b)-overdueAssistanceAge(a));
 const count=document.getElementById('overdueAssistancesCount');
 if(count)count.textContent=String(rows.length);
 const target=document.getElementById('overdueAssistancesTable');
 if(!target)return;
 if(!rows.length){target.innerHTML='<div class="empty">No hay asistencias activas que superen una hora.</div>';return;}
 table('overdueAssistancesTable',rows,[
  {label:'Dirección',v:r=>val(r,'direccion_tecnico','direccion','address','direccion_solicitud','direccion_atencion')},
  {label:'Técnico',v:r=>val(r,'tecnico_nombre','nombre_tecnico','tecnico_id')},
  {label:'Recurso solicitado',v:r=>assistResourceName(r)},
  {label:'Conductor',v:r=>val(r,'conductor_nombre','nombre_conductor','conductor_id')},
  {label:'Estado',html:r=>pill(val(r,'estado','status'))},
  {label:'Tiempo transcurrido',html:r=>'<strong style="color:#b45309">'+formatOverdueDuration(overdueAssistanceAge(r))+'</strong>'},
  {label:'Fecha de solicitud',v:r=>colombiaDateTime(val(r,'solicitada_at','created_at','requested_at','createdAt','requestedAt','fecha_hora','fecha_creacion','fecha_solicitud','fecha'))}
 ]);
}
function renderAssist(){
 renderOverdueAssistances();
const driverSelect=$('assistDriver');
if(driverSelect){
 const selectedDriver=driverSelect.value;
 const selectedDateForDrivers=$('assistDate')?.value||colombiaToday();
 const drivers=[...new Map((Array.isArray(S.assist)?S.assist:[])
  .filter(r=>assistRecordDate(r)===selectedDateForDrivers&&r.conductor_id!=null)
  .map(r=>[String(r.conductor_id),{
   id:r.conductor_id,
   nombre_completo:r.conductor_nombre||r.nombre_conductor||r.nombre_completo||r.nombre||String(r.conductor_id)
  }])).values()]
  .sort((a,b)=>String(a.nombre_completo).localeCompare(String(b.nombre_completo),'es'));
 driverSelect.innerHTML='<option value="">Todos los conductores</option>'+drivers.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.nombre_completo)+'</option>').join('');
 if(drivers.some(d=>String(d.id)===String(selectedDriver))){
  driverSelect.value=selectedDriver;
 }
}let dateInput=$('assistDate');if(dateInput&&!dateInput.value)dateInput.value=colombiaToday();let selectedDate=dateInput?dateInput.value:colombiaToday();let dailyRows=S.assist.filter(r=>assistRecordDate(r)===selectedDate).sort((a,b)=>new Date(val(a,'solicitada_at','created_at','requested_at')).getTime()-new Date(val(b,'solicitada_at','created_at','requested_at')).getTime());let q=($('assistQ')?.value||'').toLowerCase(),st=$('assistState')?.value||'',driverId=$('assistDriver')?.value||'';
let rows=dailyRows.filter(r=>(!driverId||String(r.conductor_id??'')===String(driverId))&&JSON.stringify(r).toLowerCase().includes(q)&&(!st||String(r.estado||r.status).toUpperCase()===st));table('assistTable',rows,[{label:'ID',v:r=>r.id},{label:'Técnico',v:r=>val(r,'tecnico_nombre','nombre_tecnico','tecnico_id')},{label:'Dirección',v:r=>val(r,'direccion_tecnico','direccion','address')},{label:'Recurso',v:r=>{let otro=r.recurso_otro;if(otro)return String(otro).trim().toUpperCase();let nombre=val(r,'recurso_nombre','resource','nombre_recurso');if(nombre)return String(nombre).trim().toUpperCase()==='AMBAS'?'AMBAS ESCALERAS':String(nombre).trim().toUpperCase();let id=val(r,'recurso_id');let recurso=S.resources.find(x=>String(x.id)===String(id));return recurso?String(val(recurso,'nombre','nombre_recurso','descripcion')).trim().toUpperCase():(id||'Sin recurso especificado')}},{label:'Ciudad de atención',v:r=>val(r,'ubicacion_nombre','ubicacion_atencion_nombre','assistance_location_name','ciudad_atencion','ciudad','location_name') || 'Sin ciudad registrada'},{label:'Conductor',html:r=>'<span style="white-space:nowrap;word-break:normal;overflow-wrap:normal;display:inline-block">'+esc(val(r,'conductor_nombre','conductor_id'))+'</span>'},{label:'Estado',html:r=>{const estado=String(val(r,'estado','status')).toUpperCase();return ['COMPLETADA','ASIGNADA','EN_CAMINO','EN_ASISTENCIA'].includes(estado)?`<button type="button" class="pill ${estado==='COMPLETADA'?'green':'yellow'}" ${estado==='COMPLETADA'?'data-completed-detail':(estado==='EN_CAMINO'?'data-enroute-detail':(estado==='EN_ASISTENCIA'?'data-assistance-arrival-detail':'data-assigned-detail'))} data-id="${esc(r.id)}" aria-label="Ver detalle de asistencia" style="border:0;cursor:pointer;font:inherit">${esc(String(val(r,'estado','status')).replace(/_/g,' '))}</button>`:pill(val(r,'estado','status'))}},{label:'Creada',v:r=>colombiaDateTime(val(r,'solicitada_at','created_at','requested_at'))},{label:'Acciones',html:r=>`<div class="assist-actions-wrap"><button type="button" class="assist-actions-toggle" data-actions-toggle aria-expanded="false">Acciones <span class="assist-actions-arrow" aria-hidden="true"></span></button><div class="assist-actions-menu" hidden>${!['COMPLETADA','CANCELADA'].includes(String(val(r,'estado','status')).toUpperCase())?'<button type="button" data-act="assign" data-id="'+esc(r.id)+'">Asignar conductor</button>':''}<button type="button" data-act="state" data-id="${esc(r.id)}" data-state="EN_CAMINO">Marcar en camino</button><button type="button" data-act="state" data-id="${esc(r.id)}" data-state="EN_ASISTENCIA">Marcar en asistencia</button><button type="button" data-act="state" data-id="${esc(r.id)}" data-state="COMPLETADA">Completar asistencia</button><div class="assist-actions-divider"></div><button type="button" class="assist-cancel-action" data-act="state" data-id="${esc(r.id)}" data-state="CANCELADA">Cancelar asistencia</button></div></div>`}]);table('recent',dailyRows.slice(0,8),[{label:'Técnico',v:r=>val(r,'tecnico_nombre','tecnico_id')},{label:'Estado',html:r=>pill(r.estado)},{label:'Hora',v:r=>colombiaDateTime(val(r,'solicitada_at','created_at','requested_at'))}]);renderDriverPerformanceDashboard();renderDashboardInsights();let states=['NUEVA','ASIGNADA','EN_CAMINO','EN_ASISTENCIA','COMPLETADA','CANCELADA'];$('metrics').innerHTML=states.map(st=>`<div class="metric"><div class="label">${st.replace('_',' ')}</div><div class="number">${dailyRows.filter(r=>String(r.estado).toUpperCase()===st).length}</div></div>`).join('');renderDashboardInsights()}/* DRIVER_ASSIST_COUNT_V2 */
function driverAssistCount(r, states) {
    const estados = (Array.isArray(states) ? states : [])
        .map(s => String(s).trim().toUpperCase());

    const driverIds = new Set(
        [r?.id, r?.usuario_id, r?.conductor_id, r?.driver_id]
            .filter(v => v !== undefined && v !== null)
            .map(String)
    );

    const encontrados = new Map();

    for (const a of (S.assist || [])) {
        const ids = [
            a?.conductor_id,
            a?.conductorId,
            a?.driver_id,
            a?.driverId,
            a?.usuario_conductor_id,
            a?.conductor_usuario_id
        ].filter(v => v !== undefined && v !== null).map(String);

        const estado = String(val(a, 'estado', 'status') || '')
            .trim().toUpperCase();

        if (ids.some(id => driverIds.has(id)) && estados.includes(estado)) {
            encontrados.set(String(a.id ?? JSON.stringify(a)), a);
        }
    }

    // El endpoint de conductores entrega las asistencias EN_CAMINO
    // directamente en active_assistances.
    if (estados.includes('EN_CAMINO')) {
        for (const a of (Array.isArray(r?.active_assistances) ? r.active_assistances : [])) {
            const estado = String(val(a, 'estado', 'status') || 'EN_CAMINO')
                .trim().toUpperCase();

            if (estado === 'EN_CAMINO') {
                encontrados.set(String(a.id ?? JSON.stringify(a)), a);
            }
        }
    }

    return encontrados.size;
}

function driverAssistCell(r, states) {
    const cantidad = driverAssistCount(r, states);
    return cantidad > 0 ? String(cantidad) : '';
}function effectiveDriverStatus(r){
  const hasRoute=Object.prototype.hasOwnProperty.call(r||{},'route_active');
  if(hasRoute){
    const active=r.route_active===true||String(r.route_active).toLowerCase()==='true';
    const date=r.route_date?colombiaDateKey(r.route_date):'';
    if(!active||(date&&date!==colombiaToday()))return 'NO DISPONIBLE';
  }
  const raw=String(val(r,'estado','actividad')||'').trim().toUpperCase().replace(/\\s+/g,'_');
  if(['OTRA','OTRA_ACTIVIDAD'].includes(raw))return 'OTRA ACTIVIDAD';
  if(['VEHICULO_VARADO','VEHÍCULO_VARADO'].includes(raw))return 'VEHÍCULO VARADO';
  return raw.replace(/_/g,' ')||'SIN ESTADO';
}
function renderDriverPerformanceDashboard(){
 const today=colombiaToday();
 const startInput=document.getElementById('driverStatsStart');
 if(startInput){startInput.value=today;startInput.disabled=true;}
 const endInput=document.getElementById('driverStatsEnd');
 if(endInput){endInput.value=today;endInput.disabled=true;}
 const selected=document.getElementById('driverStatsSelect')?.value||'all';
 const records=(S.assist||[]).filter(a=>assistRecordDate(a)===today);
 const driverId=a=>a?.conductor_id??a?.conductorId??a?.driver_id??a?.driverId??a?.usuario_conductor_id??a?.conductor_usuario_id;
 const state=a=>String(val(a,'estado','status')||'').trim().toUpperCase();
 const pendingStates=['NUEVA','ASIGNADA','ACCEPTED','EN_CAMINO','EN_ASISTENCIA'];
 const completedStates=['COMPLETADA'];
 const cancelledStates=['CANCELADA'];
 const drivers=[...(S.drivers||[])];
 const allDrivers=[...new Map(drivers.filter(d=>(d.id??d.usuario_id)!=null).map(d=>[String(d.id??d.usuario_id),d]))].map(([id,d])=>({id,name:gpsDriverName(d)||d.nombre_completo||id}));
 const select=document.getElementById('driverStatsSelect');
 if(select){
  const prior=selected;
  select.innerHTML='<option value="all">Todos los conductores</option>'+allDrivers.sort((a,b)=>String(a.name).localeCompare(String(b.name),'es')).map(d=>'<option value="'+esc(d.id)+'">'+esc(d.name)+'</option>').join('');
  select.value=allDrivers.some(d=>String(d.id)===String(prior))?prior:'all';
 }
 const scoped=records.filter(a=>select?.value==='all'||String(driverId(a)??'')===String(select?.value));
 const total=scoped.length,completed=scoped.filter(a=>completedStates.includes(state(a))).length,cancelled=scoped.filter(a=>cancelledStates.includes(state(a))).length,pending=scoped.filter(a=>pendingStates.includes(state(a))).length;
 const activeDrivers=new Set(scoped.map(driverId).filter(x=>x!=null).map(String)).size;
 const kpis=document.getElementById('driverStatsKpis');
 const totalBadge=document.getElementById('driverStatsTotalBadge');if(totalBadge)totalBadge.textContent=String(total);
 const completedBadge=document.getElementById('driverStatsCompletedBadge');if(completedBadge)completedBadge.textContent=String(completed);
 if(kpis)kpis.innerHTML=[['Asistencias',total,'#2563eb'],['Completadas',completed,'#16a34a'],['Pendientes / activas',pending,'#d97706'],['Canceladas',cancelled,'#dc2626'],['Conductores con actividad',activeDrivers,'#7c3aed']].map(x=>'<article class="driver-stats-kpi"><span>'+x[0]+'</span><strong style="color:'+x[2]+'">'+x[1]+'</strong></article>').join('');
 const grouped=allDrivers.map(d=>{
  const own=scoped.filter(a=>String(driverId(a)??'')===String(d.id));
  const done=own.filter(a=>completedStates.includes(state(a))).length;
  const pend=own.filter(a=>pendingStates.includes(state(a))).length;
  const canc=own.filter(a=>cancelledStates.includes(state(a))).length;
  return {...d,total:own.length,done,pend,canc,effect:own.length?done/own.length*100:0};
 }).filter(d=>d.total>0).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'es'));
 const tableBox=document.getElementById('driverStatsTable');
 if(tableBox)tableBox.innerHTML=grouped.length?'<div class="tablewrap"><table><thead><tr><th>Conductor</th><th>Asistencias</th><th>Completadas</th><th>Pendientes / activas</th><th>Canceladas</th><th>Efectividad</th></tr></thead><tbody>'+grouped.map(d=>'<tr><td>'+esc(d.name)+'</td><td><strong>'+d.total+'</strong></td><td class="driver-stat-good">'+d.done+'</td><td class="driver-stat-warn">'+d.pend+'</td><td class="driver-stat-bad">'+d.canc+'</td><td><span class="driver-stat-rate">'+d.effect.toFixed(1).replace('.',',')+'%</span></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No hay asistencias asignadas a conductores en el período seleccionado.</div>';
 const chart=document.getElementById('driverStatsChart');
 if(chart){
  const max=Math.max(1,...grouped.map(d=>d.total));
  chart.innerHTML=grouped.length?grouped.slice(0,8).map(d=>'<div class="driver-stat-bar-row"><span title="'+esc(d.name)+'">'+esc(d.name)+'</span><div class="driver-stat-track"><i style="width:'+Math.max(3,d.total/max*100)+'%"></i></div><b>'+d.total+'</b></div>').join(''):'<div class="empty">Sin datos para graficar.</div>';
 }
 const status=document.getElementById('driverStatsStatus');
 if(status)status.textContent='Datos calculados a partir de asistencias registradas y conductor asignado. No se estiman tiempos ni kilómetros.';
}

function renderDashboardInsights(){
 const today=colombiaToday();
 const assist=(Array.isArray(S.assist)?S.assist:[]).filter(r=>assistRecordDate(r)===today);
 const drivers=Array.isArray(S.drivers)?S.drivers:[];
 const state=r=>String(val(r,'estado','status')||'').trim().toUpperCase();
 const completed=assist.filter(r=>state(r)==='COMPLETADA').length;
 const pending=assist.filter(r=>['NUEVA','ASIGNADA','ACCEPTED','EN_CAMINO','EN_ASISTENCIA'].includes(state(r))).length;
 const cancelled=assist.filter(r=>state(r)==='CANCELADA').length;
 const total=completed+pending+cancelled;
 const donut=document.getElementById('assistStatusDonut');
 const totalEl=document.getElementById('assistStatusTotal');
 const legend=document.getElementById('assistStatusLegend');
 if(totalEl)totalEl.textContent=String(total);
 const pct=total?completed/total*100:0;
 const pct2=total?(completed+pending)/total*100:0;
 if(donut)donut.style.background=total
  ?'conic-gradient(#22c879 0% '+pct+'%,#f4c430 '+pct+'% '+pct2+'%,#ef5350 '+pct2+'% 100%)'
  :'conic-gradient(#334155 0% 100%)';
 if(legend)legend.innerHTML=[
  ['Completadas',completed,'#22c879'],
  ['Pendientes',pending,'#f4c430'],
  ['Canceladas',cancelled,'#ef5350']
 ].map(x=>'<div class="insight-legend-row"><i style="background:'+x[2]+'"></i><span>'+x[0]+'</span><b>'+x[1]+' ('+(total?(x[1]/total*100).toFixed(1).replace('.',','):'0,0')+' %)</b></div>').join('');
 const getDriverId=r=>r?.conductor_id??r?.conductorId??r?.driver_id??r?.driverId??r?.usuario_conductor_id??r?.conductor_usuario_id;
 const getDriverName=r=>r?.conductor_nombre||r?.nombre_conductor||r?.driver_name||gpsDriverName(drivers.find(d=>String(d.id??d.usuario_id)===String(getDriverId(r)))||{})||String(getDriverId(r)||'Sin conductor');
 const toTimestamp=value=>{
  if(value===null||value===undefined||value==='')return NaN;
  if(value instanceof Date)return value.getTime();
  if(typeof value==='number')return Number.isFinite(value)?value:NaN;
  const text=String(value).trim();
  const parsed=Date.parse(text);
  if(Number.isFinite(parsed))return parsed;
  // Compatibilidad con fechas SQL sin zona horaria.
  const sql=text.match(/^(\\d{4})-(\\d{2})-(\\d{2})[ T](\\d{2}):(\\d{2})(?::(\\d{2})(?:\\.(\\d+))?)?$/);
  if(sql)return new Date(Number(sql[1]),Number(sql[2])-1,Number(sql[3]),Number(sql[4]),Number(sql[5]),Number(sql[6]||0),Number(('0.'+(sql[7]||'0'))*1000)).getTime();
  return NaN;
 };
 const completedDurations=assist.filter(r=>state(r)==='COMPLETADA').map(r=>{
  // Medir desde asignación/aceptación, nunca desde creación de la solicitud.
  const assignment=r.fecha_asignacion_calculo||r.asignada_at||r.asignado_at||r.aceptada_at||r.assigned_at||r.accepted_at||r.assignedAt||r.acceptedAt||r.asignacion?.aceptado_at||r.assignment?.accepted_at;
  const finish=r.fecha_fin_operativa||r.completada_at||r.completed_at||r.completedAt;
  const start=toTimestamp(assignment),end=toTimestamp(finish);
  const id=getDriverId(r);
  return {name:id!=null?getDriverName(r):'Conductor sin identificar',ms:end-start,valid:Number.isFinite(start)&&Number.isFinite(end)&&end>=start};
 }).filter(r=>r.valid);
 const byDriver=[...new Set(completedDurations.map(r=>r.name))].map(name=>{
  const values=completedDurations.filter(r=>r.name===name).map(r=>r.ms);
  return {name,ms:values.reduce((a,b)=>a+b,0)/values.length,count:values.length};
 }).sort((a,b)=>a.ms-b.ms);
 const fmt=ms=>{
  if(!Number.isFinite(ms))return 'Sin datos';
  const mins=Math.round(ms/60000);
  const hours=Math.floor(mins/60),rest=mins%60;
  return hours?hours+' h '+rest+' min':mins+' min';
 };
 const avg=completedDurations.length?completedDurations.reduce((a,r)=>a+r.ms,0)/completedDurations.length:NaN;
 const timeBox=document.getElementById('driverTimeSummary');
 if(timeBox){
  const fastest=byDriver[0],slowest=byDriver[byDriver.length-1];
  timeBox.innerHTML=[
   ['Menor tiempo',fastest?fastest.name:'—',fastest?fmt(fastest.ms):'Sin asistencias completadas','good'],
   ['Promedio general','Todos los conductores',(Number.isFinite(avg)?fmt(avg):'Sin asistencias completadas'),'normal'],
   ['Mayor tiempo',slowest?slowest.name:'—',slowest?fmt(slowest.ms):'Sin asistencias completadas','bad']
  ].map(x=>'<div class="insight-time-row"><span>'+x[0]+'</span><strong>'+esc(x[1])+'</strong><b class="'+x[3]+'">'+x[2]+'</b></div>').join('');
  const note=timeBox.parentElement?.querySelector('.insight-footnote');
  if(note)note.textContent='Desde asignación/aceptación hasta finalización. Registros válidos: '+completedDurations.length+' de '+assist.filter(r=>state(r)==='COMPLETADA').length+' asistencias completadas.';
 }
 const gpsInfo=drivers.map(d=>{
  const lat=Number(d.latitud??d.latitude),lon=Number(d.longitud??d.longitude);
  const validCoords=Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
  const raw=d.registrado_at??d.recordedAt??d.updated_at??null;
  const stamp=raw?new Date(raw).getTime():NaN;
  const age=Number.isFinite(stamp)?Math.max(0,(Date.now()-stamp)/60000):Infinity;
  const routeKnown=Object.prototype.hasOwnProperty.call(d,'route_active');
  const routeOn=!routeKnown||d.route_active===true||String(d.route_active).toLowerCase()==='true';
  return {online:validCoords&&age<=5,inactive:!routeOn};
 });
 const online=gpsInfo.filter(x=>x.online).length;
 const inactive=gpsInfo.filter(x=>!x.online&&x.inactive).length;
 const noSignal=Math.max(0,gpsInfo.length-online-inactive);
 const gpsDonut=document.getElementById('driverGpsDonut');
 const gpsPct=drivers.length?online/drivers.length*100:0;
 if(gpsDonut)gpsDonut.style.background=drivers.length
  ?'conic-gradient(#22c879 0% '+gpsPct+'%,#f4c430 '+gpsPct+'% '+Math.min(100,gpsPct+(noSignal/drivers.length*100))+'%,#64748b '+Math.min(100,gpsPct+(noSignal/drivers.length*100))+'% 100%)'
  :'conic-gradient(#334155 0% 100%)';
 const gpsPercent=document.getElementById('driverGpsPercent');if(gpsPercent)gpsPercent.textContent=Math.round(gpsPct)+'%';
 const gpsLegend=document.getElementById('driverGpsLegend');
 if(gpsLegend)gpsLegend.innerHTML=[
  ['En línea',online,'#22c879'],
  ['Sin señal',noSignal,'#f4c430'],
  ['Inactivos',inactive,'#64748b']
 ].map(x=>'<div class="insight-legend-row"><i style="background:'+x[2]+'"></i><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('');
}
function renderDashboardDrivers(){
 const all=S.drivers||[];
 const search=(document.getElementById('dashboardDriverSearch')?.value||'').trim().toLowerCase();
 const state=document.getElementById('dashboardDriverState')?.value||'all';
 const site=document.getElementById('dashboardDriverSite')?.value||'all';
 const order=document.getElementById('dashboardDriverOrder')?.value||'available';

 const statusKey=r=>gpsDriverStatus(r).key;
 const routeActive=r=>{
  const active=r.route_active===true||String(r.route_active).toLowerCase()==='true';
  const date=r.route_date?colombiaDateKey(r.route_date):'';
  return active&&(!date||date===colombiaToday());
 };
 const siteName=r=>val(r,'sede_nombre','sede_id');
 const name=r=>gpsDriverName(r);
 const ageText=r=>{
  const age=gpsPositionAge(r);
  return age===null?'Sin señal registrada':age===0?'Hace menos de 1 min':'Hace '+age+' min';
 };

 const counts={
  available:all.filter(r=>statusKey(r)==='available').length,
  lunch:all.filter(r=>statusKey(r)==='lunch').length,
  routes:all.filter(routeActive).length,
  unavailable:all.filter(r=>['offline','unavailable'].includes(statusKey(r))).length
 };

 const metrics=[
  ['Disponibles',counts.available,'#16a34a'],
  ['En almuerzo',counts.lunch,'#d97706'],
  ['Rutas activas',counts.routes,'#2563eb'],
  ['No disponibles',counts.unavailable,'#64748b']
 ];
 const metricsBox=document.getElementById('dashboardDriverMetrics');
 if(metricsBox){
  metricsBox.innerHTML=metrics.map(x=>`
   <div class="dashboard-driver-kpi">
    <span>${x[0]}</span>
    <strong style="color:${x[2]}">${x[1]}</strong>
   </div>`).join('');
 }

 const siteSelect=document.getElementById('dashboardDriverSite');
 if(siteSelect){
  const selected=siteSelect.value||'all';
  const sites=[...new Set(all.map(siteName).filter(x=>x&&x!=='—'))].sort((a,b)=>String(a).localeCompare(String(b),'es'));
  const signature=sites.join('|');
  if(siteSelect.dataset.sites!==signature){
   siteSelect.innerHTML='<option value="all">Todas las sedes</option>'+sites.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
   siteSelect.dataset.sites=signature;
   siteSelect.value=sites.includes(selected)?selected:'all';
  }
 }

 const priority={available:0,lunch:1,busy:2,unavailable:3,offline:4};
 let rows=all.filter(r=>{
  const matchesSearch=!search||String(name(r)).toLowerCase().includes(search);
  const matchesState=state==='all'||statusKey(r)===state;
  const matchesSite=!siteSelect||siteSelect.value==='all'||siteName(r)===siteSelect.value;
  return matchesSearch&&matchesState&&matchesSite;
 });

 rows.sort((a,b)=>{
  if(order==='name')return String(name(a)).localeCompare(String(name(b)),'es');
  return (priority[statusKey(a)]??5)-(priority[statusKey(b)]??5)||String(name(a)).localeCompare(String(name(b)),'es');
 });

 table('driverSummary',rows,[
  {label:'Conductor',v:r=>name(r)},
  {label:'Estado',html:r=>pill(gpsDriverStatus(r).label)},
  {label:'Ruta',html:r=>routeActive(r)?'<span class="dashboard-route-active">ACTIVA</span>':'<span class="dashboard-route-inactive">INACTIVA</span>'},
  
  {label:'Última señal GPS',v:r=>ageText(r)},
  {label:'Ubicación',html:r=>'<button type="button" class="dashboard-location-button" data-dashboard-driver-location="'+esc(r.id??r.usuario_id??'')+'">Ver ubicación</button>'}
 ]);

 const box=document.getElementById('driverSummary');
 if(box&&!box.dataset.locationReady){
  box.dataset.locationReady='1';
  box.addEventListener('click',e=>{
   const button=e.target.closest('[data-dashboard-driver-location]');
   if(!button)return;
   const id=String(button.dataset.dashboardDriverLocation);
   const driver=all.find(r=>String(r.id??r.usuario_id??'')===id);
   if(!driver)return;
   S.selectedDriverId=driver.id??driver.usuario_id;
   showPage('map');
   setTimeout(()=>{
    drawMap('live','liveMap',S.drivers);
    const marker=Object.values(S.markers.live||{}).find(m=>(m._gpsDriverIds||[]).some(x=>String(x)===id));
    if(marker){
     S.maps.live?.setView(marker.getLatLng(),16);
     marker.openPopup();
    }else{
     renderGpsSelection(driver);
    }
   },350);
  });
 }
}
function renderDrivers(){let q=($('driverQ')?.value||'').toLowerCase(),rows=S.drivers.filter(r=>JSON.stringify(r).toLowerCase().includes(q));drawMap('dash','dashMap',S.drivers);drawMap('live','liveMap',S.drivers);table('driversTable',rows,[{label:'Cédula',v:r=>val(r,'cedula')},{label:'Conductor',v:r=>val(r,'nombre_completo','nombre','usuario_nombre','usuario_id')},{label:'Estado operativo',html:r=>pill(effectiveDriverStatus(r))},{label:'Cambiar estado',html:r=>{
 const rol=String(S.user?.rol||'').toUpperCase();
 if(!['ADMIN','GESTOR'].includes(rol))return '';
 return `<button type="button" class="driver-count-button" data-driver-status="${esc(r.id)}">Cambiar estado</button>`;
}},{label:'Ruta',html:r=>{
const isPanelAdmin=String(S.user?.rol||'').toUpperCase()==='ADMIN'&&String(S.user?.scope||'').toUpperCase()==='PANEL';
if(!isPanelAdmin)return '';
const active=(r.route_active===true||String(r.route_active).toLowerCase()==='true')&&(!r.route_date||colombiaDateKey(r.route_date)===colombiaToday());
return `<button type="button" class="driver-count-button" data-driver-route="${esc(r.id)}">${active?'Desactivar ruta':'Activar ruta'}</button>`;
}},{label:'KIT OPERATIVO',html:r=>{
 const rol=String(S.user?.rol||'').toUpperCase();
 if(!['ADMIN','GESTOR'].includes(rol))return '';
 return `<button type="button" class="driver-count-button" data-driver-kit="${esc(r.id)}">KIT OPERATIVO</button>`;
}},{label:'Pendientes',html:r=>`<button type="button" class="driver-count-button" data-driver-detail="${esc(r.id)}" data-detail-state="PENDIENTES">${driverAssistCell(r,['NUEVA','ASIGNADA','ACCEPTED'])}</button>`},{label:'En camino',html:r=>`<button type="button" class="driver-count-button" data-driver-detail="${esc(r.id)}" data-detail-state="EN_CAMINO">${driverAssistCell(r,['EN_CAMINO'])}</button>`},{label:'En asistencia',html:r=>`<button type="button" class="driver-count-button" data-driver-detail="${esc(r.id)}" data-detail-state="EN_ASISTENCIA">${driverAssistCell(r,['EN_ASISTENCIA'])}</button>`}]);renderDashboardDrivers();renderDashboardInsights();table('lunchTable',S.drivers.filter(r=>r.inicio_almuerzo&&r.inicio_almuerzo!=='—'),[
{label:'Usuario',v:r=>val(r,'nombre','nombre_completo','usuario_id')},
{label:'Inicio',v:r=>{const x=r.inicio_almuerzo;if(!x)return '—';const d=new Date(x);return Number.isNaN(d.getTime())?x:d.toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit',timeZone:'America/Bogota'})}},
{label:'Fin estimado',html:r=>{const fin=r.fin_almuerzo;if(fin){const d=new Date(fin);return esc(Number.isNaN(d.getTime())?fin:d.toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit',timeZone:'America/Bogota'}))}const n=Number(r.minutos_restantes_almuerzo);if(r.minutos_restantes_almuerzo==null||!Number.isFinite(n)||n<0)return '—';const d=new Date(Date.now()+Math.round(n)*60000);return esc(d.toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit',timeZone:'America/Bogota'}))}},
{label:'Consumidos',html:r=>{const n=Number(r.minutos_consumidos_almuerzo);return r.minutos_consumidos_almuerzo!=null&&Number.isFinite(n)?esc(Math.round(n).toLocaleString('es-CO',{timeZone:'America/Bogota'}))+' min':'—'}},
{label:'Restantes',html:r=>{const n=Number(r.minutos_restantes_almuerzo);return r.minutos_restantes_almuerzo!=null&&Number.isFinite(n)?esc(Math.round(n).toLocaleString('es-CO',{timeZone:'America/Bogota'}))+' min':'—'}},
{label:'Progreso',html:r=>{const c=Number(r.minutos_consumidos_almuerzo),rem=Number(r.minutos_restantes_almuerzo);if(r.minutos_consumidos_almuerzo==null||r.minutos_restantes_almuerzo==null||!Number.isFinite(c)||!Number.isFinite(rem)||c<0||rem<0||c+rem<=0)return '<span class="lunch-no-data">Sin datos</span>';const p=Math.max(0,Math.min(100,c/(c+rem)*100));return '<div class="lunch-progress"><div class="lunch-progress-track"><div class="lunch-progress-fill" style="width:'+p.toFixed(1)+'%"></div></div><small>'+Math.round(p)+'% consumido</small></div>'}},
{label:'Estado',html:r=>{const active=r.almuerzo_activo===true||String(r.almuerzo_activo).toLowerCase()==='true';return pill(active?'EN ALMUERZO':'ALMUERZO FINALIZADO')}}
])}
(function(){
  if(document.getElementById('user-delete-initial-style'))return;
  const style=document.createElement('style');
  style.id='user-delete-initial-style';
  style.textContent='#usersTable [data-user-delete]{background:#dc2626!important;color:#fff!important;border:1px solid #b91c1c!important;border-radius:8px!important;padding:8px 14px!important;font-weight:600!important;cursor:pointer!important;box-shadow:0 2px 5px rgba(220,38,38,.18)!important;transition:transform .18s ease,box-shadow .18s ease,background .18s ease!important}#usersTable [data-user-delete]:hover{background:#991b1b!important;color:#fff!important;transform:translateY(-3px) scale(1.04)!important;box-shadow:0 7px 15px rgba(220,38,38,.32)!important}#usersTable [data-user-delete]:active{background:#7f1d1d!important;color:#fff!important;transform:scale(.98)!important}';
  document.head.appendChild(style);
})();
// USER_DELETE_INITIAL_STYLE_V1
function renderUsers(){
  const q=($('userQ')?.value||'').toLowerCase();
  const usuariosActivos=(Array.isArray(S.users)?S.users:[]).filter(r=>
    r.activo===true || String(r.activo).toLowerCase()==='true'
  );
  table('usersTable',usuariosActivos.filter(r=>
    JSON.stringify(r).toLowerCase().includes(q)
  ),[{label:'ID',v:r=>r.id},{label:'Cédula',v:r=>r.cedula},{label:'Nombre',v:r=>val(r,'nombre_completo','nombre')},{label:'Teléfono',v:r=>val(r,'telefono','teléfono','celular')},{label:'Rol',v:r=>val(r,'rol_nombre','rol','rol_id')},{label:'Sede',v:r=>val(r,'sede_nombre','sede_id')},{label:'Activo',html:r=>pill('ACTIVO')},{label:'Acciones',html:r=>`<div class="actions"><button type="button" data-user-edit="${esc(r.id)}">Editar</button><button type="button" data-user-reset="${esc(r.id)}">Restablecer contraseña</button><button type="button" data-user-delete="${esc(r.id)}">Eliminar</button></div>`}]);
}
function renderVehicles(){table('vehiclesTable',S.vehicles,[{label:'ID',v:r=>r.id},{label:'Placa',v:r=>r.placa},{label:'Tipo',v:r=>r.tipo},{label:'Marca/modelo',v:r=>[r.marca,r.modelo].filter(Boolean).join(' ')},{label:'Sede',v:r=>val(r,'sede_nombre','sede_id')},{label:'Activo',v:r=>val(r,'activo','estado')}])}
function renderHistory(){
  const contenedor=document.getElementById('historyTable');
  if(!contenedor)return;

  if(!document.getElementById('historyDailyStyles')){
    const style=document.createElement('style');
    style.id='historyDailyStyles';
    style.textContent=`
      #historyTable{display:flex;flex-direction:column;gap:20px}
      .history-day{background:var(--card-bg,#fff);border:1px solid #dce5f0;border-radius:15px;padding:18px;box-shadow:0 4px 14px rgba(20,40,70,.05)}
      .history-day-title{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 15px;color:var(--text-color,#172033);font-size:17px;font-weight:800}
      .history-day-count{font-size:12px;font-weight:700;color:#315b91;background:#eaf2fc;padding:6px 11px;border-radius:20px}
      .history-assistance{border:1px solid #e1e8f0;border-radius:11px;margin:10px 0;overflow:hidden;background:var(--card-bg,#fff)}
      .history-assistance summary{cursor:pointer;list-style:none;padding:15px 17px;display:grid;grid-template-columns:minmax(0,1fr) 125px 24px;align-items:center;gap:12px;background:rgba(100,140,190,.07);font-weight:750;color:var(--text-color,#172033)}
.history-assistance summary>span:first-child{min-width:0;overflow-wrap:anywhere}
.history-assistance-count{justify-self:center;text-align:center;white-space:nowrap;min-width:100px;box-sizing:border-box}
.history-assistance summary:after{justify-self:end;width:24px;text-align:center}
      .history-assistance summary::-webkit-details-marker{display:none}
      .history-assistance summary:after{content:'+';font-size:19px;color:#315b91}
      .history-assistance[open] summary:after{content:'−'}
      .history-assistance-id{font-size:12px;color:#52708f;font-weight:600;overflow-wrap:anywhere}
      .history-assistance-count{font-size:12px;color:#315b91;background:#eaf2fc;border-radius:15px;padding:5px 9px}
      .history-timeline{padding:17px 20px 18px 28px}
      .history-event{position:relative;border-left:2px solid #d5e3f3;padding:0 0 22px 22px;margin-left:5px}
      .history-event:last-child{border-left-color:transparent;padding-bottom:0}
      .history-event:before{content:'';position:absolute;left:-7px;top:2px;width:12px;height:12px;border-radius:50%;background:#2871c8;border:2px solid white;box-shadow:0 0 0 1px #b8cce5}
      .history-event-time{font-size:12px;font-weight:800;color:#315b91;margin-bottom:5px}
      .history-event-title{font-size:14px;font-weight:800;color:var(--text-color,#172033);margin-bottom:5px}
      .history-event-meta{font-size:12px;color:var(--muted,#64748b);margin-bottom:6px}
      .history-event-state{font-size:12px;color:#334155;margin:5px 0}
      .history-event-detail{font-size:13px;line-height:1.5;color:var(--text-color,#334155);background:rgba(100,140,190,.08);padding:9px 11px;border-radius:8px;overflow-wrap:anywhere}
      .history-empty{padding:28px;text-align:center;color:#64748b;background:var(--card-bg,#fff);border:1px dashed #cbd5e1;border-radius:12px}
      @media(max-width:600px){.history-day{padding:12px}.history-timeline{padding:15px 10px 15px 17px}.history-assistance summary{padding:13px}}
    `;
    document.head.appendChild(style);
  }

  const q=($('historyQ')?.value||'').trim().toLowerCase();
  let filas=(S.history||[]).filter(r=>JSON.stringify(r).toLowerCase().includes(q));

  const fechaInfo=r=>{
    const raw=val(r,'created_at','creado_at','fecha_hora','registrado_at');
    const d=new Date(raw);
    if(!raw||Number.isNaN(d.getTime()))return {key:'sin-fecha',label:'Fecha no disponible',time:'Hora no disponible',sort:0};
    const parts=new Intl.DateTimeFormat('en-CA',{
      timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'
    }).formatToParts(d);
    const get=t=>parts.find(p=>p.type===t)?.value||'';
    const key=get('year')+'-'+get('month')+'-'+get('day');
    return {
      key,
      label:new Intl.DateTimeFormat('es-CO',{
        timeZone:'America/Bogota',weekday:'long',day:'2-digit',month:'long',year:'numeric'
      }).format(d),
      time:new Intl.DateTimeFormat('es-CO',{
        timeZone:'America/Bogota',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true
      }).format(d),
      sort:d.getTime()
    };
  };

    const hoy=colombiaToday();
  const fechaPersonalizada=document.getElementById('historyCustomDate');
  if(fechaPersonalizada&&!fechaPersonalizada.value)fechaPersonalizada.value=hoy;
  const fechaElegida=fechaPersonalizada?.value||hoy;
  const etiquetaDia=fechaElegida===hoy?'HOY':'FECHA SELECCIONADA';

  if(!fechaElegida){
    contenedor.innerHTML='<div class="history-empty">Selecciona una fecha para consultar sus asistencias.</div>';
    return;
  }

  filas=filas.filter(r=>fechaInfo(r).key===fechaElegida);

  if(!filas.length){
    contenedor.innerHTML='<div class="history-empty"><strong>No hay eventos registrados para esta fecha.</strong><br>Selecciona otro día para consultar su historial.</div>';
    return;
  }


  if(!filas.length){
    contenedor.innerHTML='<div class="history-empty"><strong>No hay eventos registrados hoy.</strong><br>El seguimiento muestra únicamente las asistencias del día actual en Colombia.</div>';
    return;
  }

  const grupos={};
  filas.forEach(r=>{
    const f=fechaInfo(r);
    if(!grupos[f.key])grupos[f.key]={label:f.label,sort:f.sort,asistencias:{}};
    const id=String(r.asistencia_id||'sin-asistencia-'+(r.id??f.sort));
    if(!grupos[f.key].asistencias[id])grupos[f.key].asistencias[id]=[];
    grupos[f.key].asistencias[id].push(r);
  });

  const htmlEsc=v=>esc(String(v??'—'));
  const accionTexto=r=>{
    const accion=String(val(r,'accion','evento','tipo')||'');
    const nombres={
      ESCALERA_ASIGNADA:'Escalera asignada',
      ESCALERA_REASIGNADA:'Escalera reasignada',
      CAMBIO_ESTADO_ASIGNADA:'Asistencia asignada',
      CAMBIO_ESTADO_ACCEPTED:'Asistencia aceptada',
      CAMBIO_ESTADO_EN_CAMINO:'Conductor en camino',
      CAMBIO_ESTADO_EN_ASISTENCIA:'Asistencia en atención',
      CAMBIO_ESTADO_COMPLETADA:'Asistencia completada',
      CONDUCTOR_CAMBIO_ESTADO_COMPLETADA:'Asistencia completada',
      CANCELACION:'Asistencia cancelada'
    };
    return nombres[accion]||accion.replace(/_/g,' ');
  };

  const detalleTexto=r=>{
    let d=val(r,'detalle','descripcion');
    if(typeof d==='string'){
      try{d=JSON.parse(d)}catch(_){return d}
    }
    if(!d||typeof d!=='object')return d||'';

    const partes=[];
    if(d.recurso_nombre)partes.push('Escalera: '+d.recurso_nombre);
    if(d.conductor_anterior_nombre)partes.push('Conductor anterior: '+d.conductor_anterior_nombre);
    if(d.conductor_nuevo_nombre)partes.push('Conductor nuevo: '+d.conductor_nuevo_nombre);
    if(d.motivo)partes.push('Motivo: '+d.motivo);
    if(d.reason)partes.push('Motivo: '+d.reason);
    if(d.observation)partes.push('Observación: '+d.observation);
    if(d.descripcion)partes.push('Detalle: '+d.descripcion);
    return partes.join(' · ');
  };
  const dias=Object.entries(grupos).sort((a,b)=>b[1].sort-a[1].sort);

  contenedor.innerHTML=dias.map(([dia,g])=>{
    const asistencias=Object.entries(g.asistencias).sort((a,b)=>{
      return Math.max(...b[1].map(r=>fechaInfo(r).sort))-Math.max(...a[1].map(r=>fechaInfo(r).sort));
    });

    const bloques=asistencias.map(([id,eventos])=>{
      eventos.sort((a,b)=>fechaInfo(a).sort-fechaInfo(b).sort);
      const ultimo=eventos[eventos.length-1];
      const referencia=eventos[0]||{};
      const partesTitulo=[];
      if(referencia.tecnico_nombre)partesTitulo.push('Solicitante: '+referencia.tecnico_nombre);
      if(referencia.recurso_nombre){const recurso=String(referencia.recurso_nombre).trim().toUpperCase();partesTitulo.push('Escalera: '+(recurso==='AMBAS'?'AMBAS ESCALERAS':recurso));}
      if(referencia.direccion_tecnico)partesTitulo.push('Dirección: '+referencia.direccion_tecnico);
      if(referencia.conductor_nombre)partesTitulo.push('Conductor: '+referencia.conductor_nombre);
      const tituloAsistencia=partesTitulo.join(' · ')||'Seguimiento de asistencia';
      const timeline=eventos.map(r=>{
        const f=fechaInfo(r);
        const accion=accionTexto(r);
        const usuario=val(r,'usuario_nombre')!=='—'?val(r,'usuario_nombre'):r.usuario_id?'Usuario ID '+r.usuario_id:'No identificado';
        const anteriorRaw=r.estado_anterior;
        const nuevoRaw=r.estado_nuevo;
        const tieneCambio=(anteriorRaw!=null&&String(anteriorRaw).trim()!=='')||(nuevoRaw!=null&&String(nuevoRaw).trim()!=='');
        const cambio=tieneCambio
          ?'<div class="history-event-state">'+htmlEsc(anteriorRaw??'Sin estado')+' &rarr; '+htmlEsc(nuevoRaw??'Sin estado')+'</div>':'';
        const detalle=detalleTexto(r);
        return '<div class="history-event">'+
          '<div class="history-event-time">'+htmlEsc(f.time)+'</div>'+
          '<div class="history-event-title">'+htmlEsc(accion)+'</div>'+
          '<div class="history-event-meta">Responsable: '+htmlEsc(usuario)+'</div>'+
          cambio+
          (detalle&&detalle!=='—'?'<div class="history-event-detail">'+htmlEsc(detalle)+'</div>':'')+
          '</div>';
      }).join('');

      return '<details class="history-assistance">'+
        '<summary><span>'+htmlEsc(tituloAsistencia)+'</span>'+
        '<span class="history-assistance-count">'+eventos.length+' evento(s)</span></summary>'+
        '<div class="history-timeline">'+timeline+'</div></details>';
    }).join('');

    const total=Object.values(g.asistencias).reduce((n,a)=>n+a.length,0);
    return '<section class="history-day">'+
      '<h3 class="history-day-title"><span>'+htmlEsc(etiquetaDia)+' · '+htmlEsc(g.label)+'</span>'+
      '<span class="history-day-count">'+total+' evento(s) · '+asistencias.length+' asistencia(s)</span></h3>'+
      bloques+'</section>';
  }).join('');
}
async function refreshAll(){
 startRealtime();
 $('notice').classList.add('hidden');
 const tareas=[
  ['assist','assist','renderAssist'],
  ['locations','drivers','renderDrivers'],
  ['users','users','renderUsers'],
  ['vehicles','vehicles','renderVehicles'],
  ['history','history','renderHistory'],
  ['resources','resources','renderResources'],
  ['assistanceLocations','assistanceLocations','renderAssistanceLocations'],
  ['sites','sites','renderSites']
 ].filter(([key])=>route(key));

 const resultados=await Promise.all(tareas.map(async([key,store,render])=>{
  try{
   const datos=await load(key);
   S[store]=datos;
   if (typeof window[render] === 'function') {
    window[render]();
   } else if (render !== 'renderResources') {
    throw new Error('No existe la función de renderizado: ' + render);
   }
   return null;
  }catch(e){
   return key+': '+e.message;
  }
 }));

 let marcadorError='';
  try{
   await loadUnlocatedLadderMarkers();
  }catch(e){
   marcadorError='Marcadores de escaleras: '+e.message;
   console.warn(marcadorError);
  }
const errors=[...resultados.filter(Boolean),...(marcadorError?[marcadorError]:[])];
 $('apiStatus').textContent=errors.length?'API con errores':'Consultas finalizadas';
 $('apiDot').style.background=errors.length?'#dc2626':'#16a34a';
 if(errors.length)note(errors.join('\n'),true);
 else toast('Consultas configuradas finalizadas.');
 // Precargar el resumen del KIT en segundo plano para que sus indicadores estén listos al abrir el dashboard.
 if(Array.isArray(S.drivers)&&S.drivers.length)kitDashboardLoad({background:true});
}
function confirmDeleteSite(nombre,id){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:10000;background:rgba(10,18,32,.68);display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(3px)';
    const modal=document.createElement('div');
    modal.style.cssText='width:min(440px,100%);background:var(--card-bg,#fff);color:var(--text-color,#172033);border:1px solid rgba(128,128,128,.25);border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.3);padding:24px;font-family:inherit';
    const header=document.createElement('div');
    header.style.cssText='display:flex;align-items:center;gap:14px;margin-bottom:18px';
    const symbol=document.createElement('div');
    symbol.textContent='!';
    symbol.style.cssText='width:44px;height:44px;flex:0 0 44px;border-radius:12px;background:#FEE4E2;color:#B42318;display:flex;align-items:center;justify-content:center;font-size:25px;font-weight:700';
    const heading=document.createElement('div');
    const title=document.createElement('div');
    title.textContent='Eliminar sede';
    title.style.cssText='font-size:19px;font-weight:700;margin-bottom:4px';
    const subtitle=document.createElement('div');
    subtitle.textContent='Gestión de sedes operativas';
    subtitle.style.cssText='font-size:13px;opacity:.7';
    heading.append(title,subtitle);
    header.append(symbol,heading);
    const question=document.createElement('p');
    question.style.cssText='font-size:15px;line-height:1.55;margin:0 0 10px';
    question.append(document.createTextNode('¿Estás seguro de que deseas eliminar la sede '));
    const name=document.createElement('strong');
    name.textContent=nombre;
    question.append(name,document.createTextNode('?'));
    const warning=document.createElement('div');
    warning.textContent='Esta acción es permanente. Si la sede tiene registros asociados, el sistema rechazará la eliminación.';
    warning.style.cssText='font-size:13px;line-height:1.5;padding:12px 14px;margin:16px 0 22px;border-radius:10px;background:rgba(128,128,128,.10)';
    const actions=document.createElement('div');
    actions.style.cssText='display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap';
    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.textContent='Cancelar';
    cancel.style.cssText='padding:10px 17px;border:1px solid #98A2B3;border-radius:9px;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer';
    const confirm=document.createElement('button');
    confirm.type='button';
    confirm.textContent='Eliminar sede';
    confirm.style.cssText='padding:10px 17px;border:0;border-radius:9px;background:#B42318;color:white;font:inherit;font-weight:600;cursor:pointer';
    actions.append(cancel,confirm);
    modal.append(header,question,warning,actions);
    overlay.append(modal);
    document.body.append(overlay);
    let finished=false;
    const close=answer=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(answer);
    };
    const onKey=e=>{
      if(e.key==='Escape')close(false);
    };
    cancel.addEventListener('click',()=>close(false));
    confirm.addEventListener('click',()=>close(true));
    overlay.addEventListener('click',e=>{
      if(e.target===overlay)close(false);
    });
    document.addEventListener('keydown',onKey);
    cancel.focus();
  });
}
window.renderSites=()=>{
  const root=document.getElementById('sitesTable');
  if(!root)return;
  const isAdmin=S.user?.esAdminGlobal === true;
  root.innerHTML=(isAdmin?`<form id="sitesCreateForm" class="toolbar" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">
    <input name="codigo" placeholder="Código de sede" required>
    <input name="nombre" placeholder="Nombre de sede" required>
    <select name="ciudad" id="siteCitySelect" required><option value="">Seleccionar ciudad...</option></select>
    <datalist id="siteCitiesList"></datalist>
    <select name="departamento" required>
      <option value="">Seleccionar departamento...</option>
      <option>Amazonas</option><option>Antioquia</option><option>Arauca</option>
      <option>Atlántico</option><option>Bogotá D.C. (Distrito Capital)</option>
      <option>Bolívar</option><option>Boyacá</option><option>Caldas</option>
      <option>Caquetá</option><option>Casanare</option><option>Cauca</option>
      <option>Cesar</option><option>Chocó</option><option>Córdoba</option>
      <option>Cundinamarca</option><option>Guainía</option><option>Guaviare</option>
      <option>Huila</option><option>La Guajira</option><option>Magdalena</option>
      <option>Meta</option><option>Nariño</option><option>Norte de Santander</option>
      <option>Putumayo</option><option>Quindío</option><option>Risaralda</option>
      <option>San Andrés y Providencia</option><option>Santander</option>
      <option>Sucre</option><option>Tolima</option><option>Valle del Cauca</option>
      <option>Vaupés</option><option>Vichada</option>
    </select>
    <button type="submit">Crear sede</button>
  </form>`:'')+`<div style="margin:10px 0"><label>Mostrar sedes: </label><select id="sitesStatusFilter"><option value="active">Activas</option><option value="inactive">Inactivas</option><option value="all">Todas</option></select></div><div id="sitesDataTable"></div>`;
  const sitesView=S.sitesView||'active';
  const siteActive=r=>{
    const v=r.activa??r.activo??r.estado;
    return v===true||String(v).toLowerCase()==='true'||String(v).toLowerCase()==='activa'||v===1||String(v)==='1';
  };
  const sitesForView=(S.sites||[]).filter(r=>sitesView==='all'||(sitesView==='inactive'?!siteActive(r):siteActive(r)));
  const sitesFilter=root.querySelector('#sitesStatusFilter');
  if(sitesFilter){
    sitesFilter.value=sitesView;
    sitesFilter.addEventListener('change',e=>{
      S.sitesView=e.target.value;
      window.renderSites();
    });
  }
  table('sitesDataTable',sitesForView,[
    {label:'ID',v:r=>r.id},
    {label:'Código',v:r=>val(r,'codigo','codigo_sede')},
    {label:'Sede',v:r=>val(r,'nombre','nombre_sede')},
    {label:'Ciudad',v:r=>r.ciudad??'—'},
    {label:'Departamento',v:r=>r.departamento??'—'},
{label:'Estado',html:r=>{const v=r.activa??r.activo??r.estado;const a=v===true||String(v).toLowerCase()==='true'||String(v).toLowerCase()==='activa'||v===1||String(v)==='1';const i=v===false||String(v).toLowerCase()==='false'||String(v).toLowerCase()==='inactiva'||v===0||String(v)==='0';const t=a?'Activa':i?'Inactiva':(v??'—');const c=a?'activa':i?'inactiva':'';return '<span class="estado-pill '+c+'">'+esc(String(t))+'</span>';}},
    ...(isAdmin?[{label:'Acción',html:r=>{
      const active=(r.activa??r.activo??r.estado)===true;
      return `<div class="site-action-buttons"><button type="button" class="site-action-btn site-toggle-btn" data-site-toggle="${esc(r.id)}" data-active="${active}">${active?'Desactivar':'Activar'}</button><button type="button" class="site-action-btn site-delete-btn" data-site-delete="${esc(r.id)}">Eliminar</button></div>`;
    }}]:[])
  ]);
  const ciudadesColombia=[
    'Bogotá','Medellín','Bello','Envigado','Itagüí','Barranquilla','Soledad',
    'Malambo','Cartagena','Santa Marta','Valledupar','Montería','Sincelejo',
    'Riohacha','Cúcuta','Bucaramanga','Floridablanca','Tunja','Duitama',
    'Manizales','Pereira','Armenia','Ibagué','Neiva','Popayán','Pasto',
    'Cali','Buenaventura','Palmira','Villavicencio','Yopal','Arauca',
    'Quibdó','Florencia','Mocoa','Leticia','Mitú','Inírida','San José del Guaviare',
    'Puerto Carreño','San Andrés'
  ];
  const citySelect=root.querySelector('#siteCitySelect');
if(citySelect)citySelect.innerHTML='<option value="">Seleccionar ciudad...</option>'+ciudadesColombia.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
  const form=root.querySelector('#sitesCreateForm');
  if(form)form.addEventListener('submit',async ev=>{
    ev.preventDefault();
    const fd=new FormData(form);
    const body={
      codigo:String(fd.get('codigo')||'').trim(),
      nombre:String(fd.get('nombre')||'').trim(),
      ciudad:String(fd.get('ciudad')||'').trim(),
      departamento:String(fd.get('departamento')||'Atlántico').trim()
    };
    if(!body.codigo||!body.nombre||!body.ciudad||!body.departamento){
      note('Completa todos los campos de la sede.');
      return;
    }
    const submit=form.querySelector('button[type="submit"]');
    if(submit)submit.disabled=true;
    try{
      await api('createSite',{}, {method:'POST',body:JSON.stringify(body)});
      note('Sede creada correctamente.');
      S.sites=await load('sites');
      window.renderSites();
    }catch(e){
      note('No se pudo crear la sede: '+(e?.message||e));
    }finally{
      if(submit)submit.disabled=false;
    }
  });
  root.querySelectorAll('[data-site-toggle]').forEach(btn=>{
    btn.addEventListener('click',async()=>{
      const idRaw=btn.getAttribute('data-site-toggle');
      const id=String(idRaw??'').trim().replace(/^["']+|["']+$/g,'');
      if(!/^\d+$/.test(id)){note('ID de sede inválido: '+idRaw);return;}
      const activa=btn.getAttribute('data-active')!=='true';
      btn.disabled=true;
      try{
        await api('siteStatus',{id:Number(id)},{method:'PATCH',body:JSON.stringify({activa})});
        note(activa?'Sede activada.':'Sede desactivada.');
        S.sites=await load('sites');
        window.renderSites();
      }catch(e){
        note('No se pudo cambiar el estado: '+(e?.message||e));
        btn.disabled=false;
      }
    });
  });
  root.querySelectorAll('[data-site-delete]').forEach(btn=>{
    btn.addEventListener('click',async()=>{
      const idRaw=btn.getAttribute('data-site-delete');
      const id=String(idRaw??'').trim().replace(/^["']+|["']+$/g,'');
      if(!/^\d+$/.test(id)){note('ID de sede inválido: '+idRaw);return;}
      const row=(S.sites||[]).find(r=>String(r.id)===id);
      const nombre=row?.nombre||row?.nombre_sede||('ID '+id);
      if(!(await confirmDeleteSite(nombre,id)))return;
      btn.disabled=true;
      try{
        await api('siteStatus',{id:Number(id)},{method:'PATCH',body:JSON.stringify({activa:false})});
        note('Sede desactivada. Puedes reactivarla desde Inactivas.');
        S.sites=await load('sites');
        window.renderSites();
      }catch(e){
        note('No se pudo eliminar la sede: '+(e?.message||e));
        btn.disabled=false;
      }
    });
  });
  window.renderAssistanceLocations();
};
window.renderAssistanceLocations=()=>{
  const sitesRoot=document.getElementById('sitesTable');
  if(!sitesRoot)return;
  let section=document.getElementById('assistanceLocationsSection');
  if(!section){
    section=document.createElement('section');
    section.id='assistanceLocationsSection';
    section.style.cssText='margin-top:24px;padding-top:18px;border-top:1px solid rgba(128,128,128,.25)';
    section.innerHTML='<h3>Ubicaciones de atención por sede</h3><div id="assistanceLocationsManager"></div>';
    sitesRoot.appendChild(section);
  }
  const root=document.getElementById('assistanceLocationsManager');
  if(!root)return;
  const isAdmin=String(S.user?.rol||'').toUpperCase()==='ADMIN';
  const locationsView=S.locationsView||'active';
  const allLocations=S.assistanceLocations||[];
  const locationActive=r=>{
    const v=r.activa;
    return v===true||String(v).toLowerCase()==='true'||v===1||String(v)==='1';
  };
  const locations=allLocations.filter(r=>locationsView==='all'||(locationsView==='inactive'?!locationActive(r):locationActive(r)));
  const activeSite=s=>(s.activa??s.activo??s.estado)===true||String(s.activa??s.activo??s.estado).toLowerCase()==='true';
  root.innerHTML=(isAdmin?`<form id="assistanceLocationsForm" style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 16px">
    <select name="sedeId" required><option value="">Selecciona sede administrativa</option>${(S.sites||[]).filter(activeSite).map(s=>`<option value="${esc(s.id)}">${esc(val(s,'nombre','nombre_sede'))} · ${esc(val(s,'ciudad'))}</option>`).join('')}</select>
    <input name="nombre" placeholder="Ubicación (ej. Soledad)" maxlength="120" required>
    <button type="submit">Agregar ubicación</button>
  </form>`:'')+'<div style="margin:10px 0"><label>Mostrar ubicaciones: </label><select id="locationsStatusFilter"><option value="active">Activas</option><option value="inactive">Inactivas</option><option value="all">Todas</option></select></div><div id="assistanceLocationsTable"></div>';
  const locationsFilter=root.querySelector('#locationsStatusFilter');
  if(locationsFilter){
    locationsFilter.value=locationsView;
    locationsFilter.addEventListener('change',e=>{
      S.locationsView=e.target.value;
      window.renderAssistanceLocations();
    });
  }
  table('assistanceLocationsTable',locations,[
    {label:'Sede administrativa',v:r=>val(r,'sede_nombre','sede_id')},
    {label:'Ubicación de atención',v:r=>r.nombre},
{label:'Estado',html:r=>{const v=r.activa;const a=v===true||String(v).toLowerCase()==='true'||v===1||String(v)==='1';const i=v===false||String(v).toLowerCase()==='false'||v===0||String(v)==='0';const t=a?'Activa':i?'Inactiva':'—';const c=a?'activa':i?'inactiva':'';return '<span class="estado-pill '+c+'">'+esc(t)+'</span>';}},
    ...(isAdmin?[{label:'Acción',html:r=>{const active=r.activa===true||String(r.activa).toLowerCase()==='true';return `<div class="site-action-buttons"><button type="button" class="site-action-btn site-toggle-btn" data-location-toggle="${esc(r.id)}" data-active="${active}">${active?'Desactivar':'Activar'}</button> <button type="button" class="site-action-btn site-delete-btn" data-location-delete="${esc(r.id)}">Eliminar</button></div>`}}]:[])
  ],'Todavía no hay ubicaciones configuradas.');
  const form=root.querySelector('#assistanceLocationsForm');
  if(form)form.addEventListener('submit',async ev=>{
    ev.preventDefault();
    const fd=new FormData(form);
    const sedeId=Number(fd.get('sedeId'));
    const nombre=String(fd.get('nombre')||'').trim();
    if(!Number.isSafeInteger(sedeId)||sedeId<=0||!nombre){note('Selecciona una sede y escribe la ubicación.');return;}
    const btn=form.querySelector('button[type="submit"]');
    btn.disabled=true;
    try{
      await api('createAssistanceLocation',{}, {method:'POST',body:JSON.stringify({sedeId,nombre})});
      S.assistanceLocations=await load('assistanceLocations');
      window.renderAssistanceLocations();
      note('Ubicación agregada correctamente.');
    }catch(e){note('No se pudo agregar la ubicación: '+(e?.message||e),true);}
    finally{btn.disabled=false;}
  });
  root.querySelectorAll('[data-location-toggle]').forEach(btn=>btn.addEventListener('click',async()=>{
    const id=Number(btn.getAttribute('data-location-toggle'));
    const activa=btn.getAttribute('data-active')!=='true';
    btn.disabled=true;
    try{
      await api('assistanceLocationStatus',{id},{method:'PATCH',body:JSON.stringify({activa})});
      S.assistanceLocations=await load('assistanceLocations');
      window.renderAssistanceLocations();
      note(activa?'Ubicación activada.':'Ubicación desactivada.');
    }catch(e){note('No se pudo cambiar el estado: '+(e?.message||e),true);btn.disabled=false;}
  }));
  root.querySelectorAll('[data-location-delete]').forEach(btn=>btn.addEventListener('click',async()=>{
    const id=Number(btn.getAttribute('data-location-delete'));
    const loc=(S.assistanceLocations||[]).find(r=>Number(r.id)===id);
    if(!Number.isSafeInteger(id)||id<=0||!loc){note('No se encontró la ubicación.',true);return;}
    if(!(await confirmDeleteLocation(loc.nombre)))return;
    btn.disabled=true;
    try{
      await api('deleteAssistanceLocation',{id},{method:'DELETE'});
      S.assistanceLocations=await load('assistanceLocations');
      window.renderAssistanceLocations();
      note('Ubicación eliminada correctamente.');
    }catch(e){
      note('No se pudo eliminar la ubicación. '+(e?.message||e),true);
      btn.disabled=false;
    }
  }));
};

function kitFixText(value){
  let s=String(value??'');
  const mapa={'€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159};
  for(let i=0;i<2&&/(Ã|Â|â€|ðŸ)/.test(s);i++){
    try{
      const bytes=new Uint8Array(Array.from(s,ch=>{
        const code=ch.codePointAt(0);
        if(Object.prototype.hasOwnProperty.call(mapa,ch))return mapa[ch];
        if(code<=255)return code;
        throw new Error('Carácter no convertible');
      }));
      const fixed=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
      if(fixed===s)break;
      s=fixed;
    }catch(e){break;}
  }
  return s;
}
function kitFixData(value){
  if(typeof value==='string')return kitFixText(value);
  if(Array.isArray(value))return value.map(kitFixData);
  if(value&&typeof value==='object'){
    Object.keys(value).forEach(k=>{value[k]=kitFixData(value[k]);});
  }
  return value;
}
async function kitApi(path, options={}) {
  const response = await fetch(S.base.replace(/\/$/,'')+path,{
    ...options,
    headers:{Accept:'application/json',...(S.token?{Authorization:'Bearer '+S.token}:{}),...(options.body?{'Content-Type':'application/json'}:{}),...(options.headers||{})}
  });
  const raw=await response.text(); let data={};
  try{data=raw?JSON.parse(raw):{};}catch{data={message:raw};}
  if(!response.ok) throw new Error(data.error||data.message||('HTTP '+response.status));
  return kitFixData(data);
}
let kitCurrentData=[];
function kitTable(headers, rows) {
  return '<div style="overflow:auto"><table class="data-table"><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+
    (rows.length?rows.join(''):'<tr><td colspan="'+headers.length+'">Sin registros.</td></tr>')+'</tbody></table></div>';
}
async function kitLoadDriver(){
  const id=$('kitAdminDriver')?.value;
  const box=$('kitDriverInventoryTable');
  const editor=$('kitStandardTable');

  if(!id){
    kitCurrentData=[];
    if(box)box.textContent='';
    if(editor)editor.textContent='';
    return;
  }

  if(box)box.textContent='Consultando inventario...';
  if(editor)editor.textContent='Cargando herramientas...';

  try{
    const d=await kitApi('/api/admin/kit/conductores/'+encodeURIComponent(id));
    if(String($('kitAdminDriver')?.value)!==String(id))return;

    kitCurrentData=Array.isArray(d.elementos)?d.elementos:[];

    if(box){
      box.innerHTML=kitTable(['Herramienta','Asignadas'],kitCurrentData.map(x=>
        '<tr><td>'+esc(String(x.nombre||'').toLocaleUpperCase('es-CO'))+'</td><td>'+esc(x.cantidad)+'</td></tr>'
      ));
    }

    if(editor){
      editor.innerHTML=kitCurrentData.length
        ?kitTable(['Herramienta','Asignadas ahora','Nueva cantidad','Acción'],kitCurrentData.map((x,i)=>
          '<tr><td>'+esc(String(x.nombre||'').toLocaleUpperCase('es-CO'))+'</td><td>'+esc(x.cantidad)+'</td><td><input type="number" min="0" max="100" data-kit-driver-qty="'+i+'" value="'+esc(x.cantidad)+'" style="width:85px"></td><td><button type="button" data-kit-driver-save="'+i+'">Guardar</button></td></tr>'
        ))
        :'<div class="empty">Este conductor todavía no tiene herramientas asignadas.</div>';
    }
  }catch(e){
    if(String($('kitAdminDriver')?.value)!==String(id))return;
    if(box)box.innerHTML='<div class="empty">No se pudo consultar: '+esc(e.message)+'</div>';
    if(editor)editor.innerHTML='<div class="empty">No se pudo cargar el KIT: '+esc(e.message)+'</div>';
  }
}async function kitLoadStandard(){
  const box=$('kitStandardTable'); if(!box)return;
  try{
    const d=await kitApi('/api/admin/kit/estandar');
    box.innerHTML=kitTable(['Herramienta','Cantidad por conductor','Activa','Acción'],(d.elementos||[]).map(x=>
      '<tr><td>'+esc(String(x.nombre||'').toLocaleUpperCase('es-CO'))+'</td><td><input type="number" min="1" max="100" id="kitStdQty'+x.id+'" value="'+esc(x.cantidad)+'" style="width:85px"></td><td><input type="checkbox" id="kitStdActive'+x.id+'" '+(x.activo?'checked':'')+'></td><td><button type="button" data-kit-standard="'+x.id+'">Guardar</button></td></tr>'
    ));
  }catch(e){box.textContent='No se pudo cargar el kit estándar: '+e.message;}
}
async function kitLoadRequests(){
  const box=$('kitRequestsTable'); if(!box)return;
  try{
    const d=await kitApi('/api/admin/kit/solicitudes');
    box.innerHTML=kitTable(['Fecha','Conductor','Técnico','Herramienta','Estado','Acción'],(d.solicitudes||[]).map(x=>
      '<tr><td>'+esc(x.creado_at?new Date(x.creado_at).toLocaleString('es-CO',{timeZone:'America/Bogota'}):'—')+'</td><td>'+esc(x.conductor_nombre)+'</td><td>'+esc(x.tecnico_nombre)+'</td><td>'+esc(x.nombre_herramienta)+'</td><td>'+esc(x.estado)+'</td><td>'+(x.estado==='PENDIENTE'?'<button type="button" data-kit-approve="'+x.id+'">Autorizar</button> <button type="button" class="secondary" data-kit-reject="'+x.id+'">Rechazar</button>':'—')+'</td></tr>'
    ));
  }catch(e){box.textContent='No se pudieron cargar solicitudes: '+e.message;}
}
async function kitLoadHistory(){
  const box=$('kitHistoryTable'); if(!box)return;
  try{
    const d=await kitApi('/api/admin/kit/historial');
    box.innerHTML=kitTable(['Fecha','Conductor','Movimiento','Detalle'],(d.historial||[]).map(x=>
      '<tr><td>'+esc(x.creado_at?new Date(x.creado_at).toLocaleString('es-CO',{timeZone:'America/Bogota'}):'—')+'</td><td>'+esc(x.conductor_nombre)+'</td><td>'+esc(x.accion)+'</td><td><code>'+esc(JSON.stringify(x.detalle||{}))+'</code></td></tr>'
    ));
  }catch(e){box.textContent='No se pudo cargar el historial: '+e.message;}
}
async function kitLoadAll(){await Promise.all([kitLoadDriver(),kitLoadRequests()]);}
function renderKitAdminDriverSelector(){
  const select=$('kitAdminDriver');
  if(!select)return;

  const previous=select.value;
  const drivers=Array.isArray(S.drivers)?S.drivers:[];
  select.innerHTML='<option value="">Selecciona un conductor</option>'+drivers.map(d=>
    '<option value="'+esc(d.id)+'">'+esc(val(d,'nombre_completo','nombre','usuario_nombre','usuario_id'))+'</option>'
  ).join('');
  if(drivers.some(d=>String(d.id)===String(previous)))select.value=previous;

  if(!select.dataset.kitReady){
    select.addEventListener('change',()=>kitLoadDriver());
    select.dataset.kitReady='1';
  }

  const editor=$('kitStandardTable');
  if(editor&&!editor.dataset.driverKitEditorReady){
    editor.addEventListener('click',async ev=>{
      const button=ev.target.closest('[data-kit-driver-save]');
      if(!button)return;

      const conductorId=select.value;
      if(!conductorId){note('Primero selecciona un conductor.',true);return;}

      const indice=Number(button.dataset.kitDriverSave);
      const item=kitCurrentData?.[indice];
      if(!item){note('No se encontró la herramienta seleccionada.',true);return;}

      const input=editor.querySelector('[data-kit-driver-qty="'+indice+'"]');
      const nuevaCantidad=Number(input?.value);
      const cantidadActual=Number(item.cantidad||0);
      const ocupadas=Number(item.ocupadas||0);

      if(!Number.isSafeInteger(nuevaCantidad)||nuevaCantidad<0||nuevaCantidad>100){
        note('La cantidad debe ser un número entero entre 0 y 100.',true);return;
      }
      if(nuevaCantidad<ocupadas){
        note('No puedes retirar unidades que están ocupadas.',true);return;
      }
      if(nuevaCantidad===cantidadActual){toast('La cantidad ya coincide con el inventario actual.');return;}

      const accion=nuevaCantidad>cantidadActual?'AGREGAR':'RETIRAR';
      const diferencia=Math.abs(nuevaCantidad-cantidadActual);
      button.disabled=true;

      try{
        await kitApi('/api/admin/kit/conductores/'+encodeURIComponent(conductorId)+'/unidades',{
          method:'POST',
          body:JSON.stringify({nombre:item.nombre,accion,cantidad:diferencia})
        });
        if(String(select.value)===String(conductorId))await kitLoadDriver();
        toast('Inventario actualizado: '+item.nombre+'. Cantidad asignada: '+nuevaCantidad+'.');
      }catch(e){
        note('No se pudo actualizar el inventario: '+e.message,true);
        button.disabled=false;
      }
    });
    editor.dataset.driverKitEditorReady='1';
  }

  const requests=$('kitRequestsTable');
  if(requests&&!requests.dataset.kitRequestsReady){
    requests.addEventListener('click',async ev=>{
      const approve=ev.target.closest('[data-kit-approve]');
      const reject=ev.target.closest('[data-kit-reject]');
      if(!approve&&!reject)return;

      const id=approve?approve.dataset.kitApprove:reject.dataset.kitReject;
      let body={estado:'RECHAZADA'};
      if(approve){
        const cantidad=Number(prompt('Cantidad que se incorporará al kit del conductor:','1'));
        if(!Number.isSafeInteger(cantidad)||cantidad<1||cantidad>100)return;
        body={estado:'AUTORIZADA',cantidad};
      }else if(!confirm('¿Confirmas que deseas rechazar esta solicitud?'))return;

      try{
        await kitApi('/api/admin/kit/solicitudes/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(body)});
        await kitLoadAll();
        toast('Solicitud procesada correctamente.');
      }catch(e){note('No se pudo procesar la solicitud: '+e.message,true);}
    });
    requests.dataset.kitRequestsReady='1';
  }

  if(select.value){
    kitLoadDriver();
  }else{
    kitCurrentData=[];
    $('kitDriverInventoryTable').textContent='';
    $('kitStandardTable').textContent='';
  }
  kitLoadRequests();
}function showPage(k){document.querySelectorAll('.page').forEach(e=>e.classList.remove('active'));$('page-'+k).classList.add('active');document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===k));$('pageTitle').textContent=titles[k];const subtitle=$('pageSubtitle');if(subtitle)subtitle.hidden=k!=='dashboard';if(k==='kitInventory')renderKitAdminDriverSelector();if(k==='map')setTimeout(()=>{S.maps.live?.invalidateSize();drawMap('live','liveMap',S.drivers)},100);if(k==='dashboard')setTimeout(()=>{S.maps.dash?.invalidateSize();drawMap('dash','dashMap',S.drivers)},100)}
function professionalPasswordPrompt() {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:20000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,15,28,.76);backdrop-filter:blur(7px);font-family:inherit';

    const card = document.createElement('div');
    card.style.cssText = 'width:min(430px,100%);box-sizing:border-box;padding:30px;background:#101b2d;color:#f8fafc;border:1px solid #30415c;border-radius:20px;box-shadow:0 28px 80px rgba(0,0,0,.4)';

    const icon = document.createElement('div');
    icon.textContent = '✓';
    icon.style.cssText = 'width:44px;height:44px;display:grid;place-items:center;border-radius:13px;background:#173c35;color:#78e0b5;font-size:22px;margin-bottom:22px';

    const title = document.createElement('h2');
    title.textContent = 'Verificación de seguridad';
    title.style.cssText = 'font-size:22px;line-height:1.3;margin:0 0 9px;font-weight:700;color:#fff';

    const description = document.createElement('p');
    description.textContent = 'Introduce la segunda clave para acceder a API y permisos.';
    description.style.cssText = 'font-size:14px;line-height:1.6;color:#b9c5d8;margin:0 0 24px';

    const label = document.createElement('label');
    label.textContent = 'Segunda clave';
    label.style.cssText = 'display:block;font-size:13px;font-weight:600;margin-bottom:8px;color:#e2e8f0';

    const input = document.createElement('input');
    input.type = 'password';
    input.autocomplete = 'current-password';
    input.placeholder = 'Introduce tu clave';
    input.style.cssText = 'display:block;box-sizing:border-box;width:100%;padding:13px 42px 13px 14px;border:1px solid #455672;border-radius:10px;background:#0b1322;color:#fff;font:inherit;outline:none;margin-bottom:0';

    const buttons = document.createElement('div');
    buttons.style.cssText = 'display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap';

    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Cancelar';
    cancel.style.cssText = 'padding:11px 17px;border:1px solid #455672;border-radius:10px;background:transparent;color:#dbe5f3;font:inherit;font-weight:600;cursor:pointer';

    const submit = document.createElement('button');
    submit.type = 'button';
    submit.textContent = 'Verificar acceso';
    submit.style.cssText = 'padding:11px 18px;border:0;border-radius:10px;background:#42c99a;color:#09251d;font:inherit;font-weight:700;cursor:pointer';

    buttons.append(cancel, submit);
    const inputWrap = document.createElement('div'); inputWrap.className = 'api-password-wrap'; inputWrap.style.cssText = 'position:relative;width:100%;margin-bottom:22px'; inputWrap.appendChild(input); const eyeStyle = document.createElement('style'); eyeStyle.textContent = '.api-password-wrap > .ojito-password{top:50% !important;transform:translateY(-50%) !important;right:9px !important;}'; document.head.appendChild(eyeStyle); card.append(icon, title, description, label, inputWrap, buttons);
    overlay.append(card);
    document.body.append(overlay);

    let closed = false;
    const finish = value => {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(value);
    };
    const onKey = event => {
      if (event.key === 'Escape') finish(null);
      if (event.key === 'Enter') {
        event.preventDefault();
        submit.click();
      }
    };

    cancel.addEventListener('click', () => finish(null));
    submit.addEventListener('click', () => {
      if (!input.value) {
        input.focus();
        input.style.borderColor = '#f87171';
        return;
      }
      finish(input.value);
    });
    document.addEventListener('keydown', onKey);
    input.addEventListener('input', () => input.style.borderColor = '#455672');
    input.focus();
  });
}
async function verifyApiPermissions(){
  const password = await professionalPasswordPrompt();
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
$('loginForm').onsubmit=async e=>{e.preventDefault();S.apiPermissionsToken=null;S.base = 'https://asistencias-backend-production-813270db.up.railway.app'; apiBase.value = 'https://asistencias-backend-production-813270db.up.railway.app';$('loginError').textContent='Autenticando…';try{const loginPassword=$('password').value;let d=await api('login',{cedula:$('cedula').value.trim(),password:loginPassword});S.token=d.token||d.accessToken||d.access_token||d.jwt||d.data?.token||'';S.user=d.user||d.usuario||d.data?.user||d.data?.usuario||{};if(!S.token)throw Error('El endpoint respondió sin token reconocido. Ajusta el parser al formato real del backend.');if(S.user.debeCambiarPassword===true){const next=prompt('Tu contraseña fue restablecida. Ingresa una nueva contraseña de al menos 8 caracteres:');if(next===null)throw Error('Debes cambiar la contraseña para continuar.');const confirm=prompt('Confirma la nueva contraseña:');if(confirm===null||next!==confirm)throw Error('Las contraseñas no coinciden. Inicia sesión nuevamente para intentarlo.');if(next.length<8||next.length>128)throw Error('La contraseña debe tener entre 8 y 128 caracteres.');await api('changePassword',{}, {body:JSON.stringify({currentPassword:loginPassword,newPassword:next})});S.user.debeCambiarPassword=false;}sessionStorage.setItem("panel_auth_session_v1",JSON.stringify({token:S.token,user:S.user,base:S.base}));$('login').classList.add('hidden');$('shell').classList.remove('hidden');$('userLabel').textContent=`${val(S.user,'nombre_completo','nombre','cedula')} · ${val(S.user,'rol_nombre','rol','rol_id')}`;$('sessionInfo').textContent=JSON.stringify({usuario:S.user,base:S.base,rutas:Object.fromEntries(Object.entries(S.routes).map(([k,v])=>[k,{method:v.method,path:v.path}]))},null,2);assistDate.value=colombiaToday();await refreshAll()}catch(err){S.token='';S.user=null;sessionStorage.removeItem('panel_auth_session_v1');$('loginError').textContent=err.message+' — revisa URL, CORS y contrato de autenticación.'}};
$("logout").onclick=()=>{stopRealtime();sessionStorage.removeItem("panel_auth_session_v1");S.token="";S.user=null;S.apiPermissionsToken=null;$('shell').classList.add('hidden');$('login').classList.remove('hidden');$('password').value=''};
$('refresh').onclick=refreshAll;
let assistAutoRefreshBusy=false;
let panelUsersLastRefresh=0;
async function refreshAssistAutomatically(){
 if(!S.token||assistAutoRefreshBusy||document.hidden)return;
 assistAutoRefreshBusy=true;
 try{
  // Respaldo único: agrupa asistencias, ubicaciones y marcadores cuando SSE no está disponible.
  const [next,drivers]=await Promise.all([load('assist'),load('locations')]);
  const assistChanged=JSON.stringify(next)!==JSON.stringify(S.assist);
  const driversChanged=JSON.stringify(drivers)!==JSON.stringify(S.drivers);
  if(assistChanged){S.assist=next;renderAssist();renderDrivers();}
  if(driversChanged){S.drivers=drivers;renderDrivers();}
  if(assistChanged||driversChanged){renderDashboardInsights();renderDriverPerformanceDashboard();}
  await loadUnlocatedLadderMarkers();
  // Los usuarios cambian poco; se consulta como respaldo una vez por minuto.
  if(Date.now()-panelUsersLastRefresh>=60000){
   const users=await load('users');
   if(JSON.stringify(users)!==JSON.stringify(S.users)){S.users=users;renderUsers();}
   panelUsersLastRefresh=Date.now();
  }
 }catch(e){
  console.warn('Actualización automática del panel:',e.message||e);
 }finally{
  assistAutoRefreshBusy=false;
 }
}
// Sondeo de respaldo adaptativo:
// - SSE conectado: respaldo cada 60 s (los cambios normales llegan por eventos).
// - SSE desconectado: respaldo cada 15 s para conservar la actualización del panel.
let lastAssistFallbackAt = 0;
setInterval(() => {
 if (!S.token || document.hidden) return;
 const fallbackInterval = realtimeConnected ? 60000 : 15000;
 const now = Date.now();
 if (now - lastAssistFallbackAt < fallbackInterval) return;
 lastAssistFallbackAt = now;
 refreshAssistAutomatically();
},15000);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)refreshAssistAutomatically();
});[['reloadAssist',refreshAll],['reloadDrivers',refreshAll],['reloadUsers',refreshAll],['reloadVehicles',refreshAll],['reloadHistory',refreshAll],['reloadResources',refreshAll],['reloadSites',refreshAll]].forEach(([id,fn])=>$(id).onclick=fn);
$('assistQ').oninput=renderAssist;
$('assistDate').onchange=renderAssist;
$('assistToday').onclick=()=>{
 $('assistDate').value=colombiaToday();
 renderAssist();
};
function syncPanelDateFilters(today=colombiaToday()){
 // Todos los calendarios del panel deben iniciar y cambiar al día actual de Colombia.
 ['assistDate','driverStatsStart','driverStatsEnd','historyCustomDate','fromDate','toDate'].forEach(id=>{
  const input=document.getElementById(id);
  if(input)input.value=today;
 });
}
syncPanelDateFilters();
let assistObservedDate=colombiaToday();
setInterval(()=>{
 const today=colombiaToday();
 if(today!==assistObservedDate){
  assistObservedDate=today;
  syncPanelDateFilters(today);
  renderAssist();
  renderDriverPerformanceDashboard();
  renderHistory();
  // Si ya se generó un informe, volver a consultarlo con el nuevo día.
  if(reportData)requestReportData();
 }
},1000);$('assistState').onchange=renderAssist;$('assistDriver').onchange=renderAssist;$('driverQ').oninput=renderDrivers;
['dashboardDriverSearch','dashboardDriverState','dashboardDriverSite','dashboardDriverOrder'].forEach(id=>{
 const el=document.getElementById(id);
 if(el&&!el.dataset.dashboardFilterReady){
  el.dataset.dashboardFilterReady='1';
  el.addEventListener(id==='dashboardDriverSearch'?'input':'change',renderDashboardDrivers);
 }
});['driverStatsStart','driverStatsEnd','driverStatsSelect'].forEach(id=>{const el=document.getElementById(id);if(el&&!el.dataset.ready){el.dataset.ready='1';if(id==='driverStatsStart'||id==='driverStatsEnd')el.value=colombiaToday();el.addEventListener('change',renderDriverPerformanceDashboard);}});renderDriverPerformanceDashboard();$('userQ').oninput=renderUsers;$('historyQ').oninput=renderHistory;
const historyCustomDate=document.getElementById('historyCustomDate');
if(historyCustomDate&&!historyCustomDate.dataset.ready){historyCustomDate.dataset.ready='1';historyCustomDate.value=colombiaToday();historyCustomDate.addEventListener('change',renderHistory);}

async function kitLoadDriverPickups(conductorId){
  const box=$('driverKitPickups');
  if(!box)return;

  try{
    const data=await kitApi('/api/admin/kit/recogidas');

    const rows=(Array.isArray(data.recogidas)?data.recogidas:[])
      .filter(x=>
        String(x.conductor_recogida_id??'')===String(conductorId??'')
        && String(x.estado||'').toUpperCase()!=='RECOGIDA'
      );

    if(!rows.length){
      box.innerHTML='<div style="padding:14px;border-radius:9px;background:#f8fafc;color:#64748b;text-align:center">Este conductor no tiene recogidas pendientes.</div>';
      return;
    }

    function fechaLiberacion(valor){
      if(!valor)return null;
      const fecha=new Date(valor);
      return Number.isNaN(fecha.getTime())?null:fecha;
    }

    function tiempoTranscurrido(inicio){
      if(!inicio)return 'Hora no disponible';

      const minutos=Math.max(0,Math.floor((Date.now()-inicio)/60000));

      if(minutos<1)return 'Hace menos de un minuto';
      if(minutos<60)return 'Hace '+minutos+' '+(minutos===1?'minuto':'minutos');

      const horas=Math.floor(minutos/60);
      const resto=minutos%60;

      if(horas<24){
        return 'Hace '+horas+' '+(horas===1?'hora':'horas')+
          (resto?' y '+resto+' min':'');
      }

      const dias=Math.floor(horas/24);
      const horasRestantes=horas%24;

      return 'Hace '+dias+' '+(dias===1?'día':'días')+
        (horasRestantes?' y '+horasRestantes+' h':'');
    }

    box.innerHTML=
      '<div style="padding:12px 14px;margin-bottom:10px;border-radius:9px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-weight:800">'+
      '⚠ '+rows.length+' RECOGIDA(S) PENDIENTE(S) O EN CURSO PARA ESTE CONDUCTOR</div>'+
      '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12px;min-width:720px">'+
      '<thead style="background:#fff7ed;color:#7c2d12"><tr>'+
      '<th style="padding:10px;text-align:center">Recurso / unidad</th>'+
      '<th style="padding:10px;text-align:center">Técnico</th>'+
      '<th style="padding:10px;text-align:center">Hora de liberación</th>'+
      '<th style="padding:10px;text-align:center">Tiempo transcurrido</th>'+
      '<th style="padding:10px;text-align:center">Estado</th>'+
      '</tr></thead><tbody>'+
      rows.map(x=>{
        const fecha=fechaLiberacion(x.liberado_at);
        const inicio=fecha?fecha.getTime():0;
        const hora=fecha
          ?fecha.toLocaleTimeString('es-CO',{
            timeZone:'America/Bogota',
            hour:'2-digit',
            minute:'2-digit',
            hour12:true
          })
          :'—';

        return '<tr style="border-top:1px solid #fed7aa">'+
          '<td style="padding:10px;text-align:center;font-weight:800">'+
          esc(String(x.herramienta||'RECURSO').toLocaleUpperCase('es-CO'))+
          ' · Unidad #'+esc(x.numero_unidad??'—')+'</td>'+
          '<td style="padding:10px;text-align:center">'+esc(x.tecnico_nombre||'—')+'</td>'+
          '<td style="padding:10px;text-align:center;font-weight:700">'+esc(hora)+'</td>'+
          '<td style="padding:10px;text-align:center;font-weight:700;color:#9a3412">'+
          '<span data-kit-elapsed="'+inicio+'">'+esc(tiempoTranscurrido(inicio))+'</span></td>'+
          '<td style="padding:10px;text-align:center;font-weight:800">'+
          esc(String(x.estado||'PENDIENTE').replace(/_/g,' '))+'</td>'+
          '</tr>';
      }).join('')+
      '</tbody></table></div>';

    if(!box.dataset.kitElapsedTimer){
      box.dataset.kitElapsedTimer='1';

      const timer=setInterval(()=>{
        if(!box.isConnected){
          clearInterval(timer);
          delete box.dataset.kitElapsedTimer;
          return;
        }

        box.querySelectorAll('[data-kit-elapsed]').forEach(elemento=>{
          const inicio=Number(elemento.dataset.kitElapsed);
          if(inicio>0){
            elemento.textContent=tiempoTranscurrido(inicio);
          }
        });
      },15000);
    }

  }catch(e){
    box.innerHTML='<div style="padding:12px;color:#991b1b;background:#fef2f2;border-radius:8px">No se pudieron consultar las recogidas: '+esc(e.message)+'</div>';
  }
}

  /* KIT_MODAL_RESPONSIVE_V2 */
async function openDriverKit(conductorId){
  // KIT_PREVENIR_REAPERTURA_V1
  if(document.getElementById('driverKitOverlay'))return;
 const driver=(Array.isArray(S.drivers)?S.drivers:[]).find(
   d=>String(d?.id??'')===String(conductorId??'')
 );
 const conductorNombre=driver
   ?(driver.nombre_completo||driver.nombre||driver.usuario_nombre||'Nombre no disponible')
   :'Conductor no encontrado';

 document.getElementById('driverKitOverlay')?.remove();

 const overlay=document.createElement('div');
 overlay.id='driverKitOverlay';
 overlay.style.cssText='position:fixed;inset:0;z-index:10050;background:rgba(15,23,42,.58);display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;box-sizing:border-box';

 const panel=document.createElement('div');
 panel.style.cssText='background:#fff;width:min(1050px,calc(100vw - 24px));max-width:100%;overflow:visible;overflow-x:hidden;border-radius:10px;padding:4px;box-shadow:0 20px 60px rgba(0,0,0,.25);color:#1e293b;box-sizing:border-box;min-width:0';

 panel.innerHTML=
  '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:15px;flex-wrap:wrap">'+
   '<div>'+
    ''+
    '<h2 style="font-size:22px;margin:0 0 5px">EQUIPO OPERATIVO</h2>'+
    ''+
    '<div style="font-size:16px;font-weight:800;color:#0f172a;margin-top:3px">Conductor: '+esc(String(conductorNombre))+'</div>'+
   '</div>'+
   '<button type="button" data-kit-close style="appearance:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:105px!important;height:42px!important;padding:0 16px!important;border:1px solid #b91c1c!important;border-radius:9px!important;background:#dc2626!important;color:#ffffff!important;font-size:13px!important;font-weight:800!important;line-height:1!important;cursor:pointer!important;opacity:1!important;visibility:visible!important;position:relative!important;z-index:2!important;white-space:nowrap!important;">CERRAR</button>'+
  '</div>'+

  '<div id="driverKitStatus" style="margin-top:10px;padding:9px;background:#eff6ff;border-radius:9px;color:#1e40af;font-size:13px">⏳ CARGANDO KIT... Espera mientras consultamos los datos.</div>'+

  '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:3px;margin:0">'+
   '<div style="padding:3px;border:1px solid #e2e8f0;border-radius:11px;background:#f8fafc">'+
    '<div style="font-size:12px;color:#64748b">Total asignadas</div>'+
    '<div id="driverKitTotal" style="font-size:27px;font-weight:750;margin-top:5px">-</div>'+
   '</div>'+
   '<div style="padding:3px;border:1px solid #e2e8f0;border-radius:11px;background:#fff7ed">'+
    '<div style="font-size:12px;color:#9a3412">Ocupadas</div>'+
    '<div id="driverKitOccupied" style="font-size:27px;font-weight:750;margin-top:5px">-</div>'+
   '</div>'+
   '<div style="padding:3px;border:1px solid #e2e8f0;border-radius:11px;background:#f0fdf4">'+
    '<div style="font-size:12px;color:#166534">Disponibles</div>'+
    '<div id="driverKitAvailable" style="font-size:27px;font-weight:750;margin-top:5px">-</div>'+
   '</div>'+
  '</div>'+

  '<div id="driverKitInventory" style="display:none"></div>'+

  '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:2px 0 1px">'+
   '<h3 style="font-size:16px;margin:0">Detalle y responsable por unidad</h3>'+
   ''+
  '</div>'+
  '<div id="driverKitInUse" style="border:1px solid #e2e8f0;border-radius:10px;padding:14px;height:auto;max-height:none;overflow-y:visible;overflow-x:hidden;box-sizing:border-box">Consultando...</div>'+
  '<div style="margin:1px 0"><h3 style="font-size:16px;margin:0 0 8px">Recogidas de este conductor</h3><div style="font-size:12px;color:#64748b;margin-bottom:10px"></div><div id="driverKitPickups">Consultando recogidas...</div></div>'+
  '<div id="driverKitRequests" style="display:none"></div>'+

  '';

 let kitRefreshTimer=null;
  let kitRefreshBusy=false;
  function cerrarKit(){
    if(kitRefreshTimer)clearInterval(kitRefreshTimer);
    kitRefreshTimer=null;
    overlay.remove();
   document.removeEventListener('keydown',cerrarConEscape);
 }

 function cerrarConEscape(ev){
   if(ev.key==='Escape')cerrarKit();
 }

 panel.querySelector('[data-kit-close]').addEventListener('click',cerrarKit);
 overlay.addEventListener('click',ev=>{
   if(ev.target===overlay)cerrarKit();
 });
 document.addEventListener('keydown',cerrarConEscape);
 overlay.appendChild(panel);
  
  document.body.appendChild(overlay);
  // KIT_SIN_PARPADEO_V1
  const kitNativeInnerHTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  ['driverKitInventory','driverKitInUse','driverKitRequests'].forEach(id => {
    const elemento = document.getElementById(id);
    if (!elemento || elemento.dataset.kitNoBlink === '1') return;
    Object.defineProperty(elemento, 'innerHTML', {
      configurable: true,
      enumerable: kitNativeInnerHTML.enumerable,
      get() { return kitNativeInnerHTML.get.call(this); },
      set(valor) {
        const nuevo = String(valor);
        if (kitNativeInnerHTML.get.call(this) !== nuevo) {
          kitNativeInnerHTML.set.call(this, nuevo);
        }
      }
    });
    elemento.dataset.kitNoBlink = '1';
  });

 async function cargarDatos(){
   const estado=$('driverKitStatus');
   if(!estado.dataset.kitPrimeraCarga){
     estado.textContent='⏳ CARGANDO KIT... Espera mientras consultamos los datos.';
   }

   try{
     const inventario=await kitApi('/api/admin/kit/conductores/'+encodeURIComponent(conductorId));
      if(!overlay.isConnected)return;
      estado.dataset.kitPrimeraCarga='1';
      await kitLoadDriverPickups(conductorId);
      if(!overlay.isConnected)return;

      const elementos=Array.isArray(inventario.elementos)
        ?inventario.elementos:[];
      let solicitudesConductor=[];const total=elementos.reduce((s,x)=>s+Number(x.cantidad||0),0);
     const ocupadas=elementos.reduce((s,x)=>s+Number(x.ocupadas||0),0);
     const disponibles=elementos.reduce((s,x)=>s+Number(x.disponibles||0),0);

     $('driverKitTotal').textContent=total;
     $('driverKitOccupied').textContent=ocupadas;
     $('driverKitAvailable').textContent=disponibles;

     $('driverKitInventory').innerHTML=elementos.length
       ?'<table style="width:100%;border-collapse:collapse;font-size:13px;min-width:570px">'+
         '<thead style="background:#f1f5f9"><tr>'+
         '<th style="padding:12px;text-align:left">Herramienta</th>'+
         '<th style="padding:12px;text-align:center">Total</th>'+
         '<th style="padding:12px;text-align:center">Ocupadas</th>'+
         '<th style="padding:12px;text-align:center">Disponibles</th>'+
         '</tr></thead><tbody>'+
         elementos.map(x=>
           '<tr style="border-top:1px solid #e2e8f0">'+
           '<td style="padding:12px">'+esc(String(x.nombre||'').toLocaleUpperCase('es-CO'))+'</td>'+
           '<td style="padding:12px;text-align:center;font-weight:700">'+esc(x.cantidad)+'</td>'+
           '<td style="padding:12px;text-align:center">'+esc(x.ocupadas)+'</td>'+
           '<td style="padding:12px;text-align:center">'+esc(x.disponibles)+'</td>'+
           '</tr>'
         ).join('')+
         '</tbody></table>'
       :'<div style="padding:18px;text-align:center;color:#64748b">Este conductor todavía no tiene herramientas asignadas.</div>';

     const unidades=(Array.isArray(inventario.unidades)?inventario.unidades:[])
       .filter(u=>String(u.unidad_estado||'').toUpperCase()!=='INACTIVA');
     const estadoUnidad=valor=>{
       const estado=String(valor||'SIN ESTADO').toUpperCase();
       const fondo=estado==='DISPONIBLE'?'#dcfce7':estado==='OCUPADA'?'#ffedd5':estado==='INACTIVA'?'#e2e8f0':'#f1f5f9';
       const color=estado==='DISPONIBLE'?'#166534':estado==='OCUPADA'?'#9a3412':'#475569';
       const etiqueta=estado==='OCUPADA'?'EN USO':estado.replace(/_/g,' ');
       return '<span style="display:inline-block;padding:5px 9px;border-radius:20px;background:'+fondo+';color:'+color+';font-size:11px;font-weight:800">'+esc(etiqueta)+'</span>';
     };

     const adicionales=Array.isArray(inventario.adicionales)?inventario.adicionales:[];
     const filasUnidades=unidades.map(u=>({tipo:'KIT',...u}));
     const normalizarRecursoKit = valor => String(valor||'')
       .normalize('NFD').replace(/[\\u0300-\\u036f]/g,'')
       .trim().toUpperCase().replace(/\\s+/g,' ');
     // Una misma unidad prestada por una solicitud adicional aparece en ambas
     // fuentes: como unidad física ocupada y como asignación adicional.
     // Mostrar la fila física una sola vez evita duplicar la escalera ocupada.
     const filasAdicionales=adicionales
       .filter(x=>!unidades.some(u=>
         String(u.asistencia_id||'')===String(x.asistencia_id||'') &&
         String(u.unidad_estado||'').toUpperCase()==='OCUPADA' &&
         normalizarRecursoKit(u.herramienta||u.nombre)===normalizarRecursoKit(x.herramienta)
       ))
       .map(x=>({
         tipo:'ADICIONAL',
         asignacion_id:x.asignacion_id,
         herramienta:x.herramienta,
         cantidad:x.cantidad,
         tecnico_nombre:x.tecnico_nombre,
         asistencia_direccion:x.asistencia_direccion,
         asistencia_estado:x.asistencia_estado,
         asistencia_id:x.asistencia_id,
         asignacion_estado:x.asignacion_estado
       }));
     const filasDetalle=[...filasUnidades,...filasAdicionales];

     $('driverKitInUse').innerHTML=filasDetalle.length
       ?'<div style="width:100%;max-width:100%;overflow-x:hidden"><table style="width:100%;min-width:0;table-layout:fixed;border-collapse:collapse;font-size:12px">'+
         '<thead style="background:#eaf0f7;color:#334155"><tr>'+
         '<th style="padding:12px;text-align:center">Recurso</th>'+
         '<th style="padding:12px;text-align:center">Estado</th>'+
         '<th style="padding:12px;text-align:center">Técnico</th>'+
         '<th style="padding:12px;text-align:center">Asistencia</th>'+
         '<th style="padding:12px;text-align:center">Estado asistencia</th>'+
         '</tr></thead><tbody>'+
         filasDetalle.map(u=>{
           const adicional=u.tipo==='ADICIONAL';
           const ocupada=adicional||String(u.unidad_estado||'').toUpperCase()==='OCUPADA';
           const estado=adicional?'OCUPADA':String(u.unidad_estado||'');
           const estadoHtml=adicional?estadoUnidad('OCUPADA'):estadoUnidad(u.unidad_estado);
           const asistencia=adicional?(u.asistencia_direccion||u.asistencia_id||'—'):(ocupada?(u.asistencia_direccion||'Dirección no disponible'):'');
           return '<tr style="border-top:1px solid #e2e8f0">'+
             '<td style="padding:2px 3px;text-align:center;white-space:normal;overflow-wrap:anywhere;font-weight:700">'+esc(String(u.herramienta||'').toLocaleUpperCase('es-CO'))+(adicional&&Number(u.cantidad)>1?' × '+esc(u.cantidad):'')+'</td>'+
             '<td style="padding:2px 3px;text-align:center;white-space:normal;overflow-wrap:anywhere">'+estadoHtml+'</td>'+
             '<td style="padding:2px 3px;text-align:center;white-space:normal;overflow-wrap:anywhere">'+esc(ocupada?(u.tecnico_nombre||'No identificado'):'')+'</td>'+
             '<td style="padding:2px 3px;text-align:center;white-space:normal;overflow-wrap:anywhere">'+esc(asistencia)+'</td>'+
             '<td style="padding:2px 3px;text-align:center;white-space:normal;overflow-wrap:anywhere">'+esc(ocupada?String(u.asistencia_estado||'No disponible').replace(/_/g,' '):'')+'</td>'+
           '</tr>';
         }).join('')+
         '</tbody></table></div>'
       :'<div style="padding:18px;text-align:center;color:#64748b">No hay unidades en uso ni recursos adicionales activos para este conductor.</div>';

           try {
        const solicitudes=await kitApi('/api/admin/kit/solicitudes');
         if(!overlay.isConnected)return;
        const todasSolicitudes=Array.isArray(solicitudes.solicitudes)
          ?solicitudes.solicitudes:[];
        solicitudesConductor=todasSolicitudes.filter(
          x=>String(x.conductor_id)===String(conductorId)
        );
      } catch(error) {
        console.error('Error consultando solicitudes del KIT:',error);
      }
$('driverKitRequests').innerHTML=
 '<table style="width:100%;border-collapse:collapse;font-size:13px;min-width:700px">'+
 '<thead style="background:#f1f5f9"><tr>'+
 '<th style="padding:11px;text-align:left">Fecha</th>'+
 '<th style="padding:11px;text-align:left">Técnico</th>'+
 '<th style="padding:11px;text-align:left">Herramienta</th>'+
 '<th style="padding:11px;text-align:left">Asistencia</th>'+
 '<th style="padding:11px;text-align:left">Estado</th>'+
 '<th style="padding:11px;text-align:center">Acción</th>'+
 '</tr></thead><tbody>'+
 (solicitudesConductor.length
   ? solicitudesConductor.map(x=>
     '<tr style="border-top:1px solid #e2e8f0">'+
     '<td style="padding:11px">'+esc(x.creado_at?new Date(x.creado_at).toLocaleString('es-CO',{timeZone:'America/Bogota'}):'—')+'</td>'+
     '<td style="padding:11px">'+esc(x.tecnico_nombre||'—')+'</td>'+
     '<td style="padding:11px">'+esc(String(x.nombre_herramienta||'').toLocaleUpperCase('es-CO'))+'</td>'+
     '<td style="padding:11px">'+esc(x.asistencia_id||'—')+'</td>'+
     '<td style="padding:11px">'+esc(x.estado||'—')+
     (x.cantidad_autorizada?' ('+esc(x.cantidad_autorizada)+')':'')+'</td>'+
     '<td style="padding:11px;text-align:center">'+
     (x.estado==='PENDIENTE'
       ?'<button type="button" data-kit-modal-approve="'+esc(x.id)+'">Autorizar</button> '+
        '<button type="button" data-kit-modal-reject="'+esc(x.id)+'">Rechazar</button>'
       :'—')+
     '</td></tr>'
   ).join('')
   :'<tr><td colspan="6" style="padding:18px;text-align:center;color:#64748b">Sin solicitudes registradas para este conductor.</td></tr>'
 )+
 '</tbody></table>';
estado.style.background='#f0fdf4';
     estado.style.color='#166534';
     estado.textContent='✓ KIT CARGADO. Información actualizada.';

    }catch(e){
      console.error('Error original al cargar KIT operativo:',e);
      if(!overlay.isConnected)return;
      if(estado){
        estado.style.display='block';
        estado.style.background='#fef2f2';
        estado.style.color='#991b1b';
        estado.textContent='No se pudo consultar la información: '+e.message;
      }
      const inventarioActual=driverKitInventory;
      const detalleActual=driverKitInUse;
      const solicitudesActuales=driverKitRequests;
      if(inventarioActual)inventarioActual.textContent='No se pudo cargar el inventario.';
      if(detalleActual)detalleActual.textContent='No se pudo consultar.';
      if(solicitudesActuales)solicitudesActuales.textContent='No se pudieron cargar las solicitudes.';
    }
 }

 panel.addEventListener('click',async ev=>{
   const aprobar=ev.target.closest('[data-kit-modal-approve]');
   const rechazar=ev.target.closest('[data-kit-modal-reject]');
   if(!aprobar&&!rechazar)return;

   const boton=aprobar||rechazar;
   const id=boton.dataset.kitModalApprove||boton.dataset.kitModalReject;

   let body={estado:'RECHAZADA'};

   if(aprobar){
     const cantidad=Number(prompt('Cantidad que se incorporará al kit del conductor:','1'));
     if(!Number.isSafeInteger(cantidad)||cantidad<1||cantidad>100)return;
     body={estado:'AUTORIZADA',cantidad};
   }else{
     if(!confirm('¿Confirmas que deseas rechazar esta solicitud?'))return;
   }

   boton.disabled=true;

   try{
     await kitApi('/api/admin/kit/solicitudes/'+encodeURIComponent(id),{
       method:'PATCH',
       body:JSON.stringify(body)
     });
     toast('Solicitud procesada correctamente.');
     await cargarDatos();
     if(typeof kitLoadAll==='function')await kitLoadAll();
   }catch(e){
     toast('No se pudo procesar la solicitud: '+e.message);
     boton.disabled=false;
   }
 });

 await cargarDatos();
  
  kitRefreshTimer=setInterval(async()=>{
    if(kitRefreshBusy||!overlay.isConnected||document.hidden)return;
    kitRefreshBusy=true;
    try{
      await cargarDatos();
    }finally{
      kitRefreshBusy=false;
    }
  },10000);
 }
function showDriverStatusModal(driver){
 return new Promise(resolve=>{
  document.getElementById('driverStatusOverlay')?.remove();
  const overlay=document.createElement('div');overlay.id='driverStatusOverlay';
  overlay.style.cssText='position:fixed;inset:0;z-index:100080;background:rgba(15,23,42,.52);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:18px;';
  const box=document.createElement('section');
  box.style.cssText='width:min(100%,430px);background:#fff;color:#172033;border:1px solid #e2e8f0;border-radius:16px;padding:25px;box-shadow:0 22px 60px rgba(15,23,42,.25);font-family:inherit;';
  const name=String(val(driver,'nombre_completo','nombre','usuario_nombre')||'Conductor');
  box.innerHTML='<div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:#64748b;margin-bottom:8px">GESTIÓN DE CONDUCTORES</div><h2 style="font-size:20px;margin:0 0 7px;color:#0f172a">Cambiar estado operativo</h2><p style="font-size:13px;color:#64748b;margin:0 0 18px"></p><label style="display:block;font-size:12px;font-weight:700;margin-bottom:7px">Nuevo estado</label><select data-status-select style="width:100%;padding:11px 12px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#0f172a;font-size:14px;margin-bottom:20px"><option value="DISPONIBLE">DISPONIBLE</option><option value="ALMUERZO">ALMUERZO</option><option value="OTRA_ACTIVIDAD">OTRA ACTIVIDAD</option><option value="VEHICULO_VARADO">VEHÍCULO VARADO</option></select><div style="display:flex;justify-content:flex-end;gap:9px"><button type="button" data-status-cancel style="padding:10px 15px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#334155;font-weight:700;cursor:pointer">Cancelar</button><button type="button" data-status-save style="padding:10px 16px;border:0;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:700;cursor:pointer">Guardar estado</button></div>';
  box.querySelector('p').textContent=name;
  const finish=value=>{overlay.remove();resolve(value);};
  box.querySelector('[data-status-cancel]').onclick=()=>finish(null);
  overlay.onclick=e=>{if(e.target===overlay)finish(null);};
  box.querySelector('[data-status-save]').onclick=()=>finish(box.querySelector('[data-status-select]').value);
  document.addEventListener('keydown',function onKey(e){if(e.key==='Escape'){document.removeEventListener('keydown',onKey);finish(null);}});
  overlay.append(box);document.body.append(overlay);
 });
}
function driverAssistDetailHandler(){
 const tabla=document.getElementById('driversTable');
 if(!tabla||tabla.dataset.detailReady==='1')return;
 tabla.dataset.detailReady='1';
 tabla.addEventListener('click',async e=>{
  const statusButton=e.target.closest('[data-driver-status]');
  if(statusButton){
   const conductorId=statusButton.dataset.driverStatus;
   const driver=S.drivers.find(r=>String(r.id)===String(conductorId));
   if(!driver)return;
   const status=await showDriverStatusModal(driver);
   if(!status)return;
   statusButton.disabled=true;
   try{
    await api('driverStatusAdmin',{}, {method:'POST',body:JSON.stringify({conductorId,status})});
    const drivers=await load('locations');S.drivers=drivers;renderDrivers();
    toast('Estado operativo actualizado correctamente.');
   }catch(error){
    statusButton.disabled=false;
    toast('No se pudo actualizar el estado: '+error.message);
   }
   return;
  }
 const routeButton=e.target.closest('[data-driver-route]');
  if(routeButton){
   const conductorId=routeButton.dataset.driverRoute;
   const driver=S.drivers.find(r=>String(r.id)===String(conductorId));
   if(!driver)return;
   const routeIsActive=(driver.route_active===true||String(driver.route_active).toLowerCase()==='true')&&(!driver.route_date||colombiaDateKey(driver.route_date)===colombiaToday());
   const active=!routeIsActive;
   if(!(await showDriverRouteConfirmModal(driver,active))){
     return;
    }
   
   routeButton.disabled=true;
   try{
    const result=await api('driverRouteAdmin',{},{
     method:'POST',
     body:JSON.stringify({conductorId,active})
    });
    driver.route_active=result.route_active;
    driver.route_date=result.route_date;
    renderDrivers();
    toast(active?'Ruta activada correctamente.':'Ruta desactivada correctamente.');
   }catch(error){
    routeButton.disabled=false;
    toast('No se pudo cambiar la ruta: '+error.message);
   }
   return;
  }
  const kitButton=e.target.closest('[data-driver-kit]');
  if(kitButton){
   openDriverKit(kitButton.dataset.driverKit);
   return;
  }  const boton=e.target.closest('[data-driver-detail]');
  if(!boton)return;
  const conductorId=boton.dataset.driverDetail;
  const estado=boton.dataset.detailState;
  const estados=estado==='PENDIENTES'?['NUEVA','ASIGNADA','ACCEPTED']:[estado];
  const filas=S.assist.filter(a=>String(a.conductor_id??'')===String(conductorId)&&assistRecordDate(a)===colombiaToday()&&estados.includes(String(val(a,'estado','status')).trim().toUpperCase()));
  const conductor=S.drivers.find(r=>String(r.id)===String(conductorId));
  const nombre=esc(val(conductor||{},'nombre_completo','nombre','usuario_nombre','usuario_id'));
  document.getElementById('driverAssistDetailOverlay')?.remove();
  const overlay=document.createElement('div');
  overlay.id='driverAssistDetailOverlay';
  overlay.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px';
  const panel=document.createElement('section');
  panel.style.cssText='background:white;color:#0f172a;width:min(1000px,96vw);max-height:85vh;overflow:auto;border-radius:14px;padding:26px 28px;box-shadow:0 20px 60px rgba(0,0,0,.25);box-sizing:border-box';
  const titulo=estado==='PENDIENTES'?'Pendientes':estado==='EN_CAMINO'?'En camino':'En asistencia';
  const celdas=filas.map(a=>'<tr><td style="text-align:center;vertical-align:middle;padding:12px 8px;border-bottom:1px solid #edf0f5;overflow-wrap:anywhere">'+esc(val(a,'tecnico_nombre','nombre_tecnico','tecnico_id'))+'</td><td style="text-align:center;vertical-align:middle;padding:12px 8px;border-bottom:1px solid #edf0f5;overflow-wrap:anywhere">'+esc(val(a,'direccion_tecnico','direccion','address'))+'</td><td style="text-align:center;vertical-align:middle;padding:12px 8px;border-bottom:1px solid #edf0f5">'+esc(val(a,'estado','status'))+'</td><td style="text-align:center;vertical-align:middle;padding:12px 8px;border-bottom:1px solid #edf0f5;white-space:nowrap">'+esc(colombiaDateTime(val(a,'solicitada_at','created_at','requested_at')))+'</td></tr>').join('');
  panel.innerHTML='<div style="position:relative;display:flex;justify-content:center;align-items:center;min-height:38px;margin-bottom:12px"><h2 style="margin:0;font-size:21px;font-weight:800;text-align:center">'+esc(titulo)+'</h2><button type="button" data-detail-close style="position:absolute;right:0;top:0;padding:9px 18px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;color:#0f172a;font-size:13px;font-weight:800;cursor:pointer">Cerrar</button></div>'+
  '<div style="text-align:center;color:#475569;margin:0 0 20px;font-size:14px"><strong style="font-size:15px;font-weight:800;color:#0f172a">'+nombre+'</strong><span> · '+filas.length+' asistencia(s)</span></div>'+
  (filas.length?'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;table-layout:fixed;text-align:center;font-size:13px"><thead><tr><th style="text-align:center;padding:12px 8px;border-bottom:1px solid #dbe3ee;background:#f8fafc">Técnico</th><th style="text-align:center;padding:12px 8px;border-bottom:1px solid #dbe3ee;background:#f8fafc">Dirección</th><th style="text-align:center;padding:12px 8px;border-bottom:1px solid #dbe3ee;background:#f8fafc">Estado</th><th style="text-align:center;padding:12px 8px;border-bottom:1px solid #dbe3ee;background:#f8fafc">Creada</th></tr></thead><tbody>'+celdas+'</tbody></table></div>':'<p style="padding:18px;background:#f8fafc;border-radius:8px;text-align:center">No hay asistencias en esta categoría para este conductor.</p>');
  overlay.appendChild(panel);
  overlay.addEventListener('click',ev=>{if(ev.target===overlay)overlay.remove()});
  panel.querySelector('[data-detail-close]').addEventListener('click',()=>overlay.remove());
  document.addEventListener('keydown',function cerrar(ev){if(ev.key==='Escape'){overlay.remove();document.removeEventListener('keydown',cerrar)}});
  document.body.appendChild(overlay);
 });
}
driverAssistDetailHandler();
const configKeys=[['login','Login'],['assist','Asistencias GET'],['createAssist','Crear asistencia POST'],['assign','Asignar asistencia POST'],['state','Cambiar estado POST'],['cancel','Cancelar asistencia POST'],['locations','Ubicaciones/GPS GET'],['users','Usuarios GET'],['createUser','Crear usuario POST'],['deleteUser','Eliminar usuario DELETE'],['sites','Sedes GET'],['createSite','Crear sede POST'],['siteStatus','Estado sede PATCH'],['vehicles','Vehículos GET'],['createVehicle','Crear vehículo POST'],['resources','Recursos GET'],['history','Historial GET'],['lunchStart','Inicio almuerzo POST'],['lunchEnd','Fin almuerzo POST'],['driverRouteAdmin','Control de ruta de conductores POST']];
function buildRouteForm(){ $('routesForm').innerHTML=configKeys.map(([k,l])=>`<label>${l}<input data-route="${k}" value="${esc(S.routes[k].path)}" placeholder="/ruta/real/de/la/api"><select data-method="${k}">${['GET','POST','PATCH','PUT','DELETE'].map(m=>`<option ${S.routes[k].method===m?'selected':''}>${m}</option>`).join('')}</select>${S.routes[k].body!==undefined?`<textarea data-body="${k}" rows="2">${esc(S.routes[k].body)}</textarea>`:''}</label>`).join('');}
buildRouteForm();
$('saveRoutes').onclick=()=>{try{document.querySelectorAll('[data-route]').forEach(e=>S.routes[e.dataset.route].path=e.value.trim());document.querySelectorAll('[data-method]').forEach(e=>S.routes[e.dataset.method].method=e.value);document.querySelectorAll('[data-body]').forEach(e=>S.routes[e.dataset.body].body=e.value);persistSavedConfig();$('settingsResult').textContent='Configuración guardada en este navegador y aplicada a la sesión.';$('sessionInfo').textContent=JSON.stringify({usuario:S.user,base:S.base,rutas:Object.fromEntries(Object.entries(S.routes).map(([k,v])=>[k,v]))},null,2);toast('Configuración guardada')}catch(e){$('settingsResult').textContent='No se pudo guardar: '+e.message;alert('No se pudo guardar la configuración en este navegador.')}};
$('probeApi').onclick=async()=>{try{let d=await api('resources');$('settingsResult').textContent='La ruta de recursos respondió. Registros: '+arr(d).length;toast('API responde')}catch(e){$('settingsResult').textContent=e.message}};
$('createUser').onclick=()=>openModal('Crear usuario','createUser',[['cedula','Cédula','text'],['nombre_completo','Nombre completo','text'],['telefono','Número de teléfono','tel'],['rol_id','Rol','selectRole'],['sede_id','Sede','selectSites']]);
function actualizarRequeridoTelefono(){
  const rol=document.querySelector('#modalFields select[name="rol_id"]');
  const telefono=document.querySelector('#modalFields [name="telefono"]');
  if(!rol||!telefono)return;
  const obligatorio=String(rol.value)!=='1';
  telefono.required=obligatorio;
  const etiqueta=telefono.closest('label');
  if(etiqueta)etiqueta.firstChild.textContent='Número de teléfono'+(obligatorio?' *':'');
}
$('createVehicle').onclick=()=>openModal('Crear vehículo','createVehicle',[['placa','Placa','text'],['tipo','Tipo','text'],['marca','Marca','text'],['modelo','Modelo','text'],['sede_id','ID sede','number']]);
function openModal(title,key,fields){
  $('modalTitle').textContent=title;
  $('modalError').textContent='';
  $('modalFields').innerHTML=fields.map(([k,l,t])=>{
    let field;
    if(t==='textarea'){
      field=`<textarea name="${k}"></textarea>`;
    }else if(t==='selectRole'){
      field=`<select name="${k}" required>
        <option value="">Seleccionar rol</option>
        <option value="1">Administrador</option>
        <option value="3">Técnico</option>
        <option value="4">Conductor</option>
      </select>`;    }else if(t==='selectSites'){
      const sites=(S.sites||[]).filter(r=>{
        const active=r.activa??r.activo??r.estado;
        return active===true||String(active).toLowerCase()==='true';
      });
      field=`<select name="${k}" required>
        <option value="">Seleccionar sede</option>
        ${sites.map(r=>`<option value="${esc(r.id)}">${esc(val(r,'nombre','nombre_sede'))}${val(r,'codigo','codigo_sede')?' ('+esc(val(r,'codigo','codigo_sede'))+')':''}</option>`).join('')}
      </select>`;
    }else{
      field=`<input name="${k}" type="${t}" ${t==='number'?'step="1"':''} required>`;
    }
    return `<label class="${t==='textarea'?'wide':''}">${l}${field}</label>`;
  }).join('');
  $('modalBack').dataset.route=key;
  const rol=$('modalFields').querySelector('select[name="rol_id"]');
  if(rol)rol.addEventListener('change',actualizarRequeridoTelefono);
  actualizarRequeridoTelefono();
  $('modalBack').classList.remove('hidden');
}
function closeModal(){$('modalBack').classList.add('hidden')}
$('modalClose').onclick=closeModal;$('modalCancel').onclick=closeModal;
$('modalForm').onsubmit=async e=>{e.preventDefault();let key=$('modalBack').dataset.route,body={};new FormData(e.target).forEach((v,k)=>body[k]=v===''?null:v);try{if(key==='resetUserPassword'&&String(body.password||'').length<8)throw new Error('La contraseña temporal debe tener al menos 8 caracteres.');await api(key,{id:$('modalBack').dataset.userId},{body:JSON.stringify(body)});closeModal();toast(key==='resetUserPassword'?'Contraseña restablecida. El usuario deberá cambiarla al ingresar.':'Usuario actualizado correctamente');await refreshAll()}catch(err){$('modalError').textContent=err.message+' — revisa los datos e inténtalo de nuevo.'}};
$('usersTable').addEventListener('click',async e=>{
  const editBtn=e.target.closest('[data-user-edit]');
  const resetBtn=e.target.closest('[data-user-reset]');
  const btn=e.target.closest('[data-user-delete]');
  const actionBtn=editBtn||resetBtn||btn;
  if(!actionBtn)return;
  const id=String(actionBtn.getAttribute('data-user-edit')||actionBtn.getAttribute('data-user-reset')||actionBtn.getAttribute('data-user-delete')||'').trim();
  if(editBtn){
    const user=(S.users||[]).find(r=>String(r.id)===id);
    if(!user)return;
    openModal('Editar usuario','updateUser',[['cedula','Cédula','text'],['nombre_completo','Nombre completo','text'],['telefono','Número de teléfono','tel']]);
    $('modalBack').dataset.userId=id;
    for(const [key,value] of Object.entries({cedula:user.cedula,nombre_completo:user.nombre_completo,telefono:user.telefono||''})){
      const field=$('modalFields').querySelector('[name="'+key+'"]');
      if(field)field.value=value??'';
    }
    return;
  }
  if(resetBtn){
    openModal('Restablecer contraseña','resetUserPassword',[['password','Nueva contraseña temporal','password']]);
    $('modalBack').dataset.userId=id;
    const note=document.createElement('p');
    note.className='hint wide';
    note.textContent='El usuario deberá cambiar esta contraseña al iniciar sesión. Usa al menos 8 caracteres y entrégasela por un canal seguro.';
    $('modalFields').appendChild(note);
    return;
  }
  if(!/^\d+$/.test(id)||Number(id)<=0){alert('ID de usuario invalido.');return;}
  const usuario=(S.users||[]).find(r=>String(r.id)===id);
  const nombre=usuario?.nombre_completo||usuario?.cedula||('ID '+id);
  if(!await confirmDeleteUser(nombre))return;
  btn.disabled=true;
  try{
    await api('deleteUser',{id:Number(id)},{method:'DELETE'});
    toast('Usuario eliminado de la lista. Sus datos se conservaron.');
    await refreshAll();
  }catch(err){
    alert('No se pudo eliminar: '+err.message);
    btn.disabled=false;
  }
});

// ASSISTANCE_LOCATION_DELETE_MODAL_V1
function confirmDeleteLocation(nombre){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:10010;background:rgba(10,18,32,.68);display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(4px)';
    const modal=document.createElement('div');
    modal.style.cssText='box-sizing:border-box;width:min(440px,100%);background:var(--card-bg,#fff);color:var(--text-color,#172033);border:1px solid rgba(128,128,128,.25);border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.3);padding:24px;font-family:inherit;animation:userDeleteIn .2s ease';
    const header=document.createElement('div');
    header.style.cssText='display:flex;align-items:center;gap:14px;margin-bottom:18px';
    const symbol=document.createElement('div');
    symbol.textContent='🗑';
    symbol.style.cssText='width:46px;height:46px;flex:0 0 46px;border-radius:13px;background:#FEE4E2;color:#B42318;display:flex;align-items:center;justify-content:center;font-size:22px';
    const heading=document.createElement('div');
    const title=document.createElement('div');
    title.textContent='¿Eliminar ubicación?';
    title.style.cssText='font-size:19px;font-weight:700;margin-bottom:4px';
    const subtitle=document.createElement('div');
    subtitle.textContent='Administración de ubicaciones';
    subtitle.style.cssText='font-size:13px;opacity:.7';
    heading.append(title,subtitle);
    header.append(symbol,heading);
    const question=document.createElement('p');
    question.style.cssText='font-size:15px;line-height:1.55;margin:0 0 12px';
    question.textContent='¿Deseas eliminar la ubicación '+nombre+'?';
    const warning=document.createElement('div');
    warning.textContent='Esta acción eliminará la ubicación. Si tiene asistencias asociadas, el sistema protegerá el historial y no permitirá borrarla.';
    warning.style.cssText='font-size:13px;line-height:1.5;padding:12px 14px;margin:16px 0 22px;border-radius:10px;background:rgba(128,128,128,.10)';
    const actions=document.createElement('div');
    actions.style.cssText='display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap';
    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.textContent='Cancelar';
    cancel.style.cssText='padding:10px 17px;border:1px solid #98A2B3;border-radius:9px;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer';
    const confirm=document.createElement('button');
    confirm.type='button';
    confirm.textContent='Sí, eliminar';
    confirm.style.cssText='padding:10px 17px;border:0;border-radius:9px;background:#B42318;color:white;font:inherit;font-weight:600;cursor:pointer;transition:transform .18s ease,background .18s ease';
    confirm.onmouseenter=()=>{confirm.style.background='#912018';confirm.style.transform='translateY(-2px)'};
    confirm.onmouseleave=()=>{confirm.style.background='#B42318';confirm.style.transform='translateY(0)'};
    actions.append(cancel,confirm);
    modal.append(header,question,warning,actions);
    overlay.append(modal);
    document.body.append(overlay);
    let finished=false;
    const close=answer=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(answer);
    };
    const onKey=e=>{if(e.key==='Escape')close(false)};
    cancel.onclick=()=>close(false);
    confirm.onclick=()=>close(true);
    overlay.addEventListener('click',e=>{if(e.target===overlay)close(false)});
    document.addEventListener('keydown',onKey);
    cancel.focus();
  });
}
// END_ASSISTANCE_LOCATION_DELETE_MODAL_V1

// USER_DELETE_MODAL_V1
function confirmDeleteUser(nombre){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:10001;background:rgba(10,18,32,.68);display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(3px)';
    const modal=document.createElement('div');
    modal.style.cssText='width:min(440px,100%);background:var(--card-bg,#fff);color:var(--text-color,#172033);border:1px solid rgba(128,128,128,.25);border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.3);padding:24px;font-family:inherit;animation:userDeleteIn .2s ease';
    const styleId='user-delete-motion-style';
    if(!document.getElementById(styleId)){
      const style=document.createElement('style');
      style.id=styleId;
      style.textContent='@keyframes userDeleteIn{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}#usersTable [data-user-delete]{background:#fff1f0!important;color:#dc2626!important;border:1px solid #fca5a5!important;border-radius:8px!important;padding:5px 9px!important;height:25px!important;min-height:0!important;font-size:10px!important;line-height:1!important;font-weight:500!important;cursor:pointer;box-shadow:0 1px 3px rgba(220,38,38,.08)!important;transition:transform .18s ease,box-shadow .18s ease,background .18s ease,color .18s ease!important}#usersTable [data-user-delete]:hover{background:#dc2626!important;color:#fff!important;border-color:#dc2626!important;transform:translateY(-1px);box-shadow:0 3px 7px rgba(220,38,38,.2)!important}#usersTable [data-user-delete]:active{transform:scale(.98)}';
      document.head.appendChild(style);
    }
    const header=document.createElement('div');
    header.style.cssText='display:flex;align-items:center;gap:14px;margin-bottom:18px';
    const symbol=document.createElement('div');
    symbol.textContent='!';
    symbol.style.cssText='width:44px;height:44px;flex:0 0 44px;border-radius:12px;background:#FEE4E2;color:#B42318;display:flex;align-items:center;justify-content:center;font-size:25px;font-weight:700';
    const heading=document.createElement('div');
    const title=document.createElement('div');
    title.textContent='Eliminar usuario';
    title.style.cssText='font-size:19px;font-weight:700;margin-bottom:4px';
    const subtitle=document.createElement('div');
    subtitle.textContent='Gestión de usuarios';
    subtitle.style.cssText='font-size:13px;opacity:.7';
    heading.append(title,subtitle);
    header.append(symbol,heading);
    const question=document.createElement('p');
    question.style.cssText='font-size:15px;line-height:1.55;margin:0 0 10px';
    question.append(document.createTextNode('¿Deseas eliminar a '));
    const name=document.createElement('strong');
    name.textContent=nombre;
    question.append(name,document.createTextNode('?'));
    const warning=document.createElement('div');
    warning.textContent='El usuario desaparecerá de la lista, pero sus asistencias e historial se conservarán.';
    warning.style.cssText='font-size:13px;line-height:1.5;padding:12px 14px;margin:16px 0 22px;border-radius:10px;background:rgba(128,128,128,.10)';
    const actions=document.createElement('div');
    actions.style.cssText='display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap';
    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.textContent='Cancelar';
    cancel.style.cssText='padding:10px 17px;border:1px solid #98A2B3;border-radius:9px;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer';
    const confirm=document.createElement('button');
    confirm.type='button';
    confirm.textContent='Eliminar usuario';
    confirm.style.cssText='padding:10px 17px;border:0;border-radius:9px;background:#B42318;color:white;font:inherit;font-weight:600;cursor:pointer;transition:transform .18s ease,background .18s ease';
    confirm.onmouseenter=()=>{confirm.style.background='#912018';confirm.style.transform='translateY(-2px)'};
    confirm.onmouseleave=()=>{confirm.style.background='#B42318';confirm.style.transform='translateY(0)'};
    actions.append(cancel,confirm);
    modal.append(header,question,warning,actions);
    overlay.append(modal);
    document.body.append(overlay);
    let finished=false;
    const close=answer=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(answer);
    };
    const onKey=e=>{if(e.key==='Escape')close(false)};
    cancel.onclick=()=>close(false);
    confirm.onclick=()=>close(true);
    overlay.addEventListener('click',e=>{if(e.target===overlay)close(false)});
    document.addEventListener('keydown',onKey);
    cancel.focus();
  });
}
// END_USER_DELETE_MODAL_V1
// USER_DELETE_HANDLER_V1
// SELECTOR DE CONDUCTORES
function selectDriverForAssignment(){
  return new Promise(resolve=>{
    const drivers=(Array.isArray(S.drivers)?S.drivers:[])
      .filter(d=>d&&d.id!=null)
      .slice()
      .sort((a,b)=>String(a.nombre_completo||a.nombre||a.usuario_nombre||'').localeCompare(String(b.nombre_completo||b.nombre||b.usuario_nombre||''),'es'));

    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:10002;background:rgba(10,18,32,.68);display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(3px)';

    const modal=document.createElement('section');
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.style.cssText='box-sizing:border-box;width:min(520px,100%);max-height:85vh;overflow:hidden;background:var(--card-bg,#fff);color:var(--text-color,#172033);border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.3);padding:22px;font-family:inherit;display:flex;flex-direction:column';

    const title=document.createElement('div');
    title.textContent='Seleccionar conductor';
    title.style.cssText='font-size:19px;font-weight:700;margin-bottom:8px';

    const search=document.createElement('input');
    search.type='search';
    search.placeholder='Buscar conductor por nombre...';
    search.style.cssText='box-sizing:border-box;width:100%;padding:11px 13px;border:1px solid #cbd5e1;border-radius:9px;font:inherit;margin:10px 0 12px';

    const list=document.createElement('div');
    list.style.cssText='overflow-y:auto;display:flex;flex-direction:column;gap:9px;min-height:70px';

    const actions=document.createElement('div');
    actions.style.cssText='display:flex;justify-content:flex-end;margin-top:16px';

    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.textContent='Cancelar';
    cancel.style.cssText='padding:10px 18px;border:1px solid #cbd5e1;border-radius:9px;background:transparent;color:inherit;font-weight:600;cursor:pointer';
    actions.appendChild(cancel);

    modal.append(title,search,list,actions);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    let finished=false;
    const close=driver=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(driver||null);
    };
    const onKey=e=>{if(e.key==='Escape')close(null)};

    function renderList(){
      const query=search.value.trim().toLocaleLowerCase('es');
      list.replaceChildren();
      const filtered=drivers.filter(d=>
        String(d.nombre_completo||d.nombre||d.usuario_nombre||'Conductor').toLocaleLowerCase('es').includes(query)
      );

      if(!filtered.length){
        const empty=document.createElement('p');
        empty.textContent=drivers.length?'No se encontraron conductores.':'No hay conductores en la lista.';
        empty.style.cssText='padding:18px;text-align:center;opacity:.7';
        list.appendChild(empty);
        return;
      }

      filtered.forEach(driver=>{
        const row=document.createElement('div');
        row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 12px;border:1px solid rgba(128,128,128,.22);border-radius:10px';

        const name=document.createElement('span');
        name.textContent=String(driver.nombre_completo||driver.nombre||driver.usuario_nombre||'Conductor');
        name.style.cssText='font-weight:600;overflow-wrap:anywhere';

        const button=document.createElement('button');
        button.type='button';
        button.textContent='Seleccionar';
        // DRIVER_SELECTOR_HOVER_EFFECT_V1
        button.style.cssText='flex-shrink:0;padding:9px 13px;border:0;border-radius:8px;background:#2563eb;color:#fff;font-weight:600;cursor:pointer;transition:transform .2s ease,box-shadow .2s ease,background .2s ease';
        button.addEventListener('mouseenter',()=>{
          button.style.background='#1d4ed8';
          button.style.transform='translateY(-3px)';
          button.style.boxShadow='0 7px 16px rgba(37,99,235,.30)';
        });
        button.addEventListener('mouseleave',()=>{
          button.style.background='#2563eb';
          button.style.transform='translateY(0)';
          button.style.boxShadow='none';
        });
        button.addEventListener('mousedown',()=>{
          button.style.transform='translateY(0) scale(.96)';
        });
        button.addEventListener('mouseup',()=>{
          button.style.transform='translateY(-3px)';
        });
        button.addEventListener('click',()=>close(driver));

        row.append(name,button);
        list.appendChild(row);
      });
    }

    search.addEventListener('input',renderList);
    cancel.addEventListener('click',()=>close(null));
    overlay.addEventListener('click',e=>{if(e.target===overlay)close(null)});
    document.addEventListener('keydown',onKey);
    renderList();
    search.focus();
  });
}
// MODAL_AVISO_ALMUERZO_ASIGNACION
function showLunchAssignmentModal(driver){
  return new Promise(resolve=>{
    const name=String(driver.nombre_completo||driver.nombre||driver.usuario_nombre||'Conductor');
    const remaining=Number(driver.minutos_restantes_almuerzo);
    const timeText=Number.isFinite(remaining)
      ? Math.max(0,Math.ceil(remaining))+' minuto(s)'
      : 'No disponible';

    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100006;background:rgba(15,23,42,.68);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Segoe UI,Arial,sans-serif;';

    const modal=document.createElement('section');
    modal.setAttribute('role','alertdialog');
    modal.setAttribute('aria-modal','true');
    modal.style.cssText='box-sizing:border-box;width:min(100%,460px);padding:27px;border-radius:18px;background:#fff;color:#172033;box-shadow:0 24px 70px rgba(0,0,0,.30);';

    modal.innerHTML=`
      <div style="width:48px;height:48px;border-radius:14px;background:#fff7ed;color:#c2410c;display:grid;place-items:center;font-size:25px;font-weight:700;margin-bottom:17px">!</div>
      <h2 style="font-size:20px;font-weight:700;margin:0 0 9px">Conductor en almuerzo</h2>
      <p style="font-size:14px;line-height:1.6;color:#526078;margin:0 0 17px">El conductor seleccionado todavía se encuentra en su periodo de almuerzo.</p>
      <div style="padding:15px;background:#f3f6fa;border:1px solid #e2e8f0;border-radius:11px;margin-bottom:20px">
        <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:5px">Conductor</div>
        <div data-driver style="font-size:15px;font-weight:700;color:#172033;margin-bottom:13px"></div>
        <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:5px">Tiempo restante de almuerzo</div>
        <div data-time style="font-size:19px;font-weight:700;color:#b45309"></div>
      </div>
      <p style="font-size:13px;line-height:1.5;color:#64748b;margin:0 0 20px">Puedes continuar con la asignación o regresar a la lista para elegir otro conductor. Esta decisión no modifica el almuerzo ni el estado operativo.</p>
      <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px">
        <button type="button" data-choice="another" style="min-height:42px;padding:10px 15px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#334155;font-size:13px;font-weight:600;cursor:pointer">Elegir otro conductor</button>
        <button type="button" data-choice="assign" style="min-height:42px;padding:10px 15px;border:0;border-radius:9px;background:#2563eb;color:#fff;font-size:13px;font-weight:600;cursor:pointer">Asignar de todas formas</button>
      </div>
    `;

    modal.querySelector('[data-driver]').textContent=name;
    modal.querySelector('[data-time]').textContent=timeText;

    // LUNCH_BUTTON_HOVER_EFFECT_V1
    const buttonEffects=document.createElement('style');
    buttonEffects.textContent=`
      [data-choice="another"],[data-choice="assign"]{
        transition:transform .2s ease,box-shadow .2s ease,background .2s ease,border-color .2s ease!important;
      }
      [data-choice="another"]:hover{
        background:#f1f5f9!important;
        border-color:#94a3b8!important;
        transform:translateY(-3px);
        box-shadow:0 6px 14px rgba(15,23,42,.13);
      }
      [data-choice="assign"]:hover{
        background:#1d4ed8!important;
        transform:translateY(-3px);
        box-shadow:0 7px 16px rgba(37,99,235,.32);
      }
      [data-choice="another"]:active,[data-choice="assign"]:active{
        transform:translateY(0) scale(.97);
        box-shadow:0 2px 5px rgba(15,23,42,.15);
      }
      [data-choice="another"]:focus-visible,[data-choice="assign"]:focus-visible{
        outline:3px solid rgba(59,130,246,.35);
        outline-offset:3px;
      }
    `;
    modal.appendChild(buttonEffects);
    modal.style.position='relative';
    const closeButton=document.createElement('button');
    closeButton.type='button';
    closeButton.setAttribute('data-close-modal','true');
    closeButton.setAttribute('aria-label','Cerrar ventana');
    closeButton.title='Cerrar';
    closeButton.textContent='CERRAR';
    closeButton.style.cssText='position:absolute;top:12px;right:14px;width:auto;min-width:76px;height:34px;padding:0 10px;border:0;border-radius:9px;background:#f1f5f9;color:#475569;font-size:12px;font-weight:800;letter-spacing:.4px;line-height:1;cursor:pointer;display:grid;place-items:center;';
    closeButton.addEventListener('mouseenter',()=>{closeButton.style.background='#fee2e2';closeButton.style.color='#b91c1c';});
    closeButton.addEventListener('mouseleave',()=>{closeButton.style.background='#f1f5f9';closeButton.style.color='#475569';});
    modal.appendChild(closeButton);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    let finished=false;
    const close=choice=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(choice);
    };
    closeButton.addEventListener('click',()=>close('another'));
    const onKey=e=>{
      if(e.key==='Escape')close('another');
    };

    modal.querySelector('[data-choice="another"]').addEventListener('click',()=>close('another'));
    modal.querySelector('[data-choice="assign"]').addEventListener('click',()=>close('assign'));
    document.addEventListener('keydown',onKey);
    modal.querySelector('[data-choice="assign"]').focus();
  });
}

// AVISO_CONDUCTOR_CON_ASISTENCIAS_PENDIENTES_V1
function showPendingDriverAssignmentsModal(driver, pending){
  return new Promise(resolve=>{
    const name=String(driver.nombre_completo||driver.nombre||driver.usuario_nombre||'Conductor');
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100007;background:rgba(15,23,42,.68);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Segoe UI,Arial,sans-serif;';
    const modal=document.createElement('section');
    modal.setAttribute('role','alertdialog');
    modal.setAttribute('aria-modal','true');
    modal.style.cssText='box-sizing:border-box;width:min(100%,480px);padding:27px;border-radius:18px;background:#fff;color:#172033;box-shadow:0 24px 70px rgba(0,0,0,.30);';

    const items=pending.slice(0,5).map(a=>{
      const estado=String(val(a,'estado','status')||'PENDIENTE').replace(/_/g,' ');
      const tecnico=String(val(a,'tecnico_nombre','nombre_tecnico')||'Solicitud');
      const clave=estado.trim().toUpperCase();
      let fondo='#e2e8f0',color='#334155';

      if(clave==='ASIGNADA'){
        fondo='#dbeafe';color='#1d4ed8';
      }else if(clave==='EN CAMINO'||clave==='ENCAMINO'){
        fondo='#ffedd5';color='#c2410c';
      }else if(clave==='EN ASISTENCIA'||clave==='ENASISTENCIA'){
        fondo='#dcfce7';color='#15803d';
      }

      return '<li style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:9px 0;padding:9px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:9px;list-style:none">'+
        '<span style="font-size:14px;font-weight:600;color:#334155">'+esc(tecnico)+'</span>'+
        '<span style="flex-shrink:0;padding:6px 10px;border-radius:7px;background:'+fondo+';color:'+color+';font-size:12px;font-weight:800;letter-spacing:.3px">'+esc(estado)+'</span>'+
      '</li>';
    }).join('');

    modal.innerHTML=
      '<div style="width:48px;height:48px;border-radius:14px;background:#fff7ed;color:#c2410c;display:grid;place-items:center;font-size:25px;font-weight:700;margin-bottom:17px">!</div>'+
      '<h2 style="font-size:21px;font-weight:800;margin:0 0 15px">Conductor con solicitudes pendientes</h2>'+
      '<div style="display:flex;align-items:center;gap:15px;padding:13px 16px;background:#fff1f2;border:2px solid #fecdd3;border-radius:13px;margin-bottom:16px">'+
        '<span style="font-size:42px;line-height:1;font-weight:900;color:#be123c">'+pending.length+'</span>'+
        '<span style="font-size:14px;font-weight:800;color:#9f1239;text-transform:uppercase;line-height:1.35">Asistencias activas<br>asignadas</span>'+
      '</div>'+
      '<p style="font-size:14px;line-height:1.6;color:#526078;margin:0 0 15px">El conductor seleccionado ya tiene otras asistencias activas.</p>'+
      '<div style="padding:15px;background:#f3f6fa;border:1px solid #e2e8f0;border-radius:11px;margin-bottom:17px">'+
      '<div style="font-size:11px;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:5px">Conductor</div>'+
      '<div style="font-size:16px;font-weight:800;color:#172033;margin-bottom:14px">'+esc(name)+'</div>'+
      '<div style="font-size:12px;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:8px">Detalle de asistencias y estados</div>'+
      '<ul style="padding:0;margin:0">'+items+'</ul>'+
      (pending.length>5?'<div style="font-size:12px;font-weight:700;color:#64748b;margin-top:8px">Y '+(pending.length-5)+' solicitud(es) más.</div>':'')+
      '</div>'+
      '<p style="font-size:13px;line-height:1.5;color:#64748b;margin:0 0 20px">Puedes elegir otro conductor o continuar con la asignación.</p>'+
      '<div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px">'+
      '<button type="button" data-choice="another" style="min-height:42px;padding:10px 15px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#334155;font-size:13px;font-weight:600;cursor:pointer">Elegir otro conductor</button>'+
      '<button type="button" data-choice="assign" style="min-height:42px;padding:10px 15px;border:0;border-radius:9px;background:#2563eb;color:#fff;font-size:13px;font-weight:600;cursor:pointer">Asignar de todas formas</button>'+
      '</div>';

    modal.style.position='relative';
    const closeButton=document.createElement('button');
    closeButton.type='button';
    closeButton.setAttribute('data-close-modal','true');
    closeButton.setAttribute('aria-label','Cerrar ventana');
    closeButton.title='Cerrar';
    closeButton.textContent='CERRAR';
    closeButton.style.cssText='position:absolute;top:12px;right:14px;width:auto;min-width:76px;height:34px;padding:0 10px;border:0;border-radius:9px;background:#f1f5f9;color:#475569;font-size:12px;font-weight:800;letter-spacing:.4px;line-height:1;cursor:pointer;display:grid;place-items:center;';
    closeButton.addEventListener('mouseenter',()=>{closeButton.style.background='#fee2e2';closeButton.style.color='#b91c1c';});
    closeButton.addEventListener('mouseleave',()=>{closeButton.style.background='#f1f5f9';closeButton.style.color='#475569';});
    modal.appendChild(closeButton);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    let finished=false;
    const close=choice=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(choice);
    };
    closeButton.addEventListener('click',()=>close('another'));
    const onKey=e=>{if(e.key==='Escape')close('another');};
    modal.querySelector('[data-choice="another"]').addEventListener('click',()=>close('another'));
    modal.querySelector('[data-choice="assign"]').addEventListener('click',()=>close('assign'));
    overlay.addEventListener('click',e=>{if(e.target===overlay)close('another');});
    document.addEventListener('keydown',onKey);
    modal.querySelector('[data-choice="assign"]').focus();
  });
}
// FIN_AVISO_CONDUCTOR_CON_ASISTENCIAS_PENDIENTES_V1
// FIN MODAL_AVISO_ALMUERZO_ASIGNACION
// FIN SELECTOR DE CONDUCTORES
document.addEventListener('click',async e=>{
const clickedTable=e.target.closest('#assistTable');
const clickedFloating=e.target.closest('#assistActionsFloatingLayer');
const clickedMapAssignment=e.target.closest('[data-map-assignment][data-act="assign"]');

const closeFloatingAssistMenu=()=>{
 const root=document.getElementById('assistActionsFloatingLayer');
 const menu=root?.querySelector('.assist-actions-menu');
 if(!menu)return;
 menu.hidden=true;
 const toggle=menu._assistToggle;
 const wrap=menu._assistWrap;
 if(toggle){
  toggle.setAttribute('aria-expanded','false');
  toggle._assistMenu=null;
 }
 if(wrap?.isConnected)wrap.appendChild(menu);
 menu._assistToggle=null;
 menu._assistWrap=null;
 menu.style.cssText='';
 menu.querySelectorAll('button').forEach(b=>b.style.cssText='');
};

if(!clickedTable&&!clickedFloating&&!clickedMapAssignment){
 closeFloatingAssistMenu();
 return;
}
const toggle=e.target.closest('[data-actions-toggle]');
if(toggle){
 const wrap=toggle.closest('.assist-actions-wrap');
 const menu=toggle._assistMenu||wrap?.querySelector('.assist-actions-menu');
 if(!menu)return;

 const root=document.getElementById('assistActionsFloatingLayer');
 const currentMenu=root?.querySelector('.assist-actions-menu');

 if(currentMenu===menu){
  closeFloatingAssistMenu();
  return;
 }

 closeFloatingAssistMenu();

 let floatingRoot=document.getElementById('assistActionsFloatingLayer');
 if(!floatingRoot){
  floatingRoot=document.createElement('div');
  floatingRoot.id='assistActionsFloatingLayer';
  floatingRoot.style.cssText='position:fixed;inset:0;z-index:200000;pointer-events:none;';
  document.body.appendChild(floatingRoot);
 }

 menu._assistToggle=toggle;
 menu._assistWrap=wrap;
 toggle._assistMenu=menu;
 floatingRoot.appendChild(menu);

 menu.hidden=false;
 menu.style.cssText='position:fixed!important;display:flex!important;flex-direction:column!important;pointer-events:auto!important;z-index:200001!important;box-sizing:border-box!important;min-width:190px!important;max-width:calc(100vw - 16px)!important;max-height:calc(100vh - 16px)!important;overflow-y:auto!important;background:#fff!important;color:#1f2937!important;border:1px solid #dbe2ea!important;border-radius:10px!important;box-shadow:0 8px 24px rgba(0,0,0,.20)!important;padding:6px!important;gap:4px!important;font:inherit!important;';

 menu.querySelectorAll('button').forEach(b=>{
  b.style.cssText='display:block!important;width:100%!important;box-sizing:border-box!important;text-align:left!important;border:0!important;border-radius:6px!important;padding:9px 10px!important;background:transparent!important;color:inherit!important;font:inherit!important;cursor:pointer!important;white-space:normal!important;';
  if(b.classList.contains('assist-cancel-action')){
   b.style.color='#b42318';
  }
 });

 const rect=toggle.getBoundingClientRect();
 const menuRect=menu.getBoundingClientRect();
 const margin=8;
 const left=Math.max(margin,Math.min(rect.right-menuRect.width,window.innerWidth-menuRect.width-margin));
 let top=rect.bottom+5;

 if(top+menuRect.height>window.innerHeight-margin){
  top=rect.top-menuRect.height-5;
 }
 top=Math.max(margin,Math.min(top,window.innerHeight-menuRect.height-margin));

 menu.style.left=left+'px';
 menu.style.top=top+'px';
 toggle.setAttribute('aria-expanded','true');
 return;
}
if(!clickedFloating)closeFloatingAssistMenu();const completedDetail=e.target.closest('[data-completed-detail],[data-assigned-detail],[data-enroute-detail],[data-assistance-arrival-detail]');
if(completedDetail){
 const record=(S.assist||[]).find(r=>String(r.id)===String(completedDetail.dataset.id));
 if(record)showCompletedAssistanceDetail(record);
 return;
}let b=e.target.closest('[data-act]');
if(!b)return;
closeFloatingAssistMenu(); document.querySelectorAll('#assistTable .assist-actions-menu').forEach(m=>{m.hidden=true;m.closest('.assist-actions-wrap')?.querySelector('[data-actions-toggle]')?.setAttribute('aria-expanded','false')});
let id=b.dataset.id;try{if(b.dataset.act==='assign'){let driver;
while(true){
  driver=await selectDriverForAssignment();
  if(!driver)return;

  if(driver&&Object.prototype.hasOwnProperty.call(driver,'route_active')){
    const routeActive=driver.route_active===true||String(driver.route_active).toLowerCase()==='true';
    const routeDate=driver.route_date?colombiaDateKey(driver.route_date):'';
    if(!routeActive||(routeDate&&routeDate!==colombiaToday())){
      await showDriverUnavailableModal();
      continue;
    }
  }

  const pendingStates=['NUEVA','ASIGNADA','ACCEPTED','ACEPTADA','EN_CAMINO','EN_ASISTENCIA'];
  const pendingForDriver=(S.assist||[]).filter(a=>
    String(a.conductor_id??'')===String(driver.id)&&
    String(a.id??'')!==String(id)&&
    pendingStates.includes(String(val(a,'estado','status')||'').trim().toUpperCase())
  );
  if(pendingForDriver.length){
    const pendingDecision=await showPendingDriverAssignmentsModal(driver,pendingForDriver);
    if(pendingDecision!=='assign')continue;
  }

  const lunchActive=driver&&(driver.almuerzo_activo===true||String(driver.almuerzo_activo).toLowerCase()==='true'||/ALMUERZO/.test(String(driver.estado||'').toUpperCase())||/ALMUERZO/.test(String(driver.actividad||'').toUpperCase())||/ALMUERZO/.test(String(driver.actividad_tipo||'').toUpperCase()));

  if(!lunchActive)break;

  const decision=await showLunchAssignmentModal(driver);
  if(decision==='assign')break;
}
const cid=driver.id;
try {
  await api('assign',{id:id},{method:'POST',body:JSON.stringify({conductorId:Number(cid)})});
} catch(assignError) {
  const actividadAsignacion=String(assignError?.data?.actividad||'')
    .trim().toUpperCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[\\s-]+/g,'_');
  if(assignError?.data?.error==='CONDUCTOR_EN_ACTIVIDAD' &&
     ['OTRA','OTRA_ACTIVIDAD','MANTENIMIENTO','MANTENIMIENTO_VEHICULO','MANTENIMIENTO_DE_VEHICULO'].includes(actividadAsignacion) &&
     assignError?.data?.requiereConfirmacion===true){
    const confirmed=await showOtherActivityAssignmentModal(actividadAsignacion.startsWith('MANTENIMIENTO')?'MANTENIMIENTO_VEHICULO':'OTRA');
    if(!confirmed)return;
    await api('assign',{id:id},{
      method:'POST',
      body:JSON.stringify({conductorId:Number(cid),confirmOtherActivity:true})
    });
  } else if(assignError?.data?.error==='REASIGNACION_REQUERIDA') {
    const asistenciaReasignada=(S.assist||[]).find(a=>String(a.id)===String(id));
  const estadoActual=String(val(asistenciaReasignada||{},'estado','status')||'SIN ESTADO').trim().toUpperCase().replace(/_/g,' ');

  const confirmed=await showResourceReassignmentModal(
    assignError.data.conductorActual,
    estadoActual
  );

  if(!confirmed)return;

    await api('assign',{id:id},{
      method:'POST',
      body:JSON.stringify({
        conductorId:Number(cid),
        confirmReassignment:true,
        expectedCurrentConductorId:Number(assignError.data.conductorActualId)
      })
    });
  } else {
    throw assignError;
  }
}
const nombreConductorAsignado=String(val(driver,'nombre_completo','nombre','usuario_nombre','conductor_nombre')||'').trim();
const asistenciaActualizada=(S.assist||[]).find(a=>String(a.id)===String(id));
if(asistenciaActualizada){
  asistenciaActualizada.conductor_id=cid;
  if(nombreConductorAsignado){
    asistenciaActualizada.conductor_nombre=nombreConductorAsignado;
    asistenciaActualizada.driver_name=nombreConductorAsignado;
  }
  renderAssist();
}else{
  console.warn('La asignación fue aceptada, pero no se encontró la asistencia en la lista local para actualizar su nombre.');
}
}else{let state=b.dataset.state;if(state==='CANCELADA'&&!await showCancelAssistanceConfirm())return;if(state==="CANCELADA"){let motivo=await showCancelReasonModal();if(motivo===null)return;await api("cancel",{id:id},{method:"POST",body:JSON.stringify({reason:motivo})})}else{await api("state",{id:id},{method:"POST",body:JSON.stringify({status:state})})}}toast('Operación aceptada por el backend');
if(b.dataset.act==='assign'){
  load('assist').then(async next=>{
    S.assist=next;
    renderAssist();
    renderDrivers();
    if(b.dataset.mapAssignment){
      await loadUnlocatedLadderMarkers();
      Object.keys(S.maps||{}).forEach(key=>drawUnlocatedLadderMarkers(key));
    }
  }).catch(err=>console.warn('Error sincronizando asistencia:',err.message||err));
}else{
  await refreshAll();
}
}catch(err){
  if(String(err?.message||'').includes('TRANSICION_ESTADO_NO_PERMITIDA')){
    await showAssistanceTransitionErrorModal(id,b.dataset.state);
  }else if(String(err?.message||'').includes('VEHICULO_VARADO')||String(err?.message||'').includes('RUTA_CONDUCTOR_NO_ACTIVA')){
    await showVehicleUnavailableModal();
  }else{
    const errorText=String(err?.data?.error||err?.message||'').toUpperCase();
    if(errorText.includes('CONDUCTOR_EN_ACTIVIDAD')){
      await showAssignmentNoticeModal();
    }else if(errorText.includes('RUTA_CONDUCTOR_NO_ACTIVA')||errorText.includes('VEHICULO_VARADO')){
      alert('No es posible asignar este conductor.\\n\\nSu ruta no se encuentra habilitada para realizar la asistencia. Verifica su estado operativo en el panel de Conductores.\\n\\nNo se realizó ningún cambio en la asistencia.');
    }else{
      alert('No fue posible completar la operación.\\n\\n'+String(err?.message||'Se presentó un error inesperado.')+'\\n\\nNo se realizó ningún cambio. Si el problema continúa, contacta al administrador del sistema.');
    }
  }
}});


// AVISO_VISUAL_ASIGNACION
function showAssignmentNoticeModal(){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100090;background:rgba(15,23,42,.48);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:20px;';
    const modal=document.createElement('div');
    modal.style.cssText='width:min(100%,440px);background:#fff;color:#172033;border:1px solid #e2e8f0;border-radius:18px;padding:26px 26px 20px;box-shadow:0 24px 70px rgba(15,23,42,.28);font-family:inherit;animation:assignmentNoticeIn .18s ease-out;';
    const style=document.createElement('style');
    style.textContent='@keyframes assignmentNoticeIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}';
    const head=document.createElement('div');
    head.style.cssText='display:flex;align-items:center;gap:13px;margin-bottom:18px;';
    const icon=document.createElement('div');
    icon.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/></svg>';
    icon.style.cssText='width:48px;height:48px;flex:0 0 48px;border-radius:14px;background:#fff7ed;color:#c2410c;display:grid;place-items:center;';
    const title=document.createElement('h2');
    title.textContent='Asignación no permitida sin revisión';
    title.style.cssText='font-size:19px;line-height:1.3;font-weight:750;margin:0;color:#172033;';
    head.append(icon,title);
    const pill=document.createElement('span');
    pill.textContent='OTRA ACTIVIDAD';
    pill.style.cssText='display:inline-flex;align-items:center;padding:6px 10px;border-radius:999px;background:#fff7ed;color:#9a3412;font-size:11px;font-weight:800;letter-spacing:.045em;margin:0 0 13px;';
    const message=document.createElement('p');
    message.textContent='El conductor seleccionado se encuentra registrado en OTRA ACTIVIDAD. Verifica su disponibilidad antes de intentar asignarle esta asistencia.';
    message.style.cssText='font-size:14px;line-height:1.6;color:#475569;margin:0 0 12px;';
    const note=document.createElement('div');
    note.textContent='No se realizó ningún cambio en la asistencia.';
    note.style.cssText='padding:11px 13px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;color:#475569;font-size:12px;font-weight:600;margin-bottom:21px;';
    const actions=document.createElement('div');
    actions.style.cssText='display:flex;justify-content:flex-end;';
    const button=document.createElement('button');
    button.type='button';button.textContent='Entendido';
    button.style.cssText='min-width:112px;padding:11px 18px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 5px rgba(29,78,216,.2);';
    const close=()=>{document.removeEventListener('keydown',onKey);overlay.remove();resolve();};
    const onKey=e=>{if(e.key==='Escape'||e.key==='Enter')close();};
    button.onclick=close;overlay.onclick=e=>{if(e.target===overlay)close();};
    document.addEventListener('keydown',onKey);
    actions.append(button);modal.append(head,pill,message,note,actions);overlay.append(style,modal);document.body.appendChild(overlay);button.focus();
  });
}

// MODAL_CONFIRMACION_OTRA_ACTIVIDAD
function showOtherActivityAssignmentModal(activityType='OTRA'){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100060;background:rgba(15,23,42,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px;';
    const modal=document.createElement('div');
    modal.style.cssText='width:min(100%,460px);background:#fff;color:#172033;border-radius:18px;padding:28px 25px 22px;text-align:left;box-shadow:0 24px 70px rgba(0,0,0,.28);font-family:inherit;';
    const title=document.createElement('h2');
    title.textContent=activityType==='MANTENIMIENTO_VEHICULO'?'Conductor en mantenimiento del vehículo':'Conductor en otra actividad';
    title.style.cssText='font-size:20px;line-height:1.3;font-weight:750;margin:0 0 12px;';
    const message=document.createElement('p');
    message.textContent=activityType==='MANTENIMIENTO_VEHICULO'?'El conductor seleccionado figura en MANTENIMIENTO DE VEHÍCULO. ¿Confirmas que deseas asignarle esta asistencia y, si corresponde, la escalera?':'El conductor seleccionado figura en OTRA ACTIVIDAD. ¿Confirmas que deseas asignarle esta asistencia y, si corresponde, la escalera?';
    message.style.cssText='font-size:14px;line-height:1.65;color:#64748b;margin:0 0 22px;';
    const actions=document.createElement('div');
    actions.style.cssText='display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;';
    const cancel=document.createElement('button');
    cancel.type='button';cancel.textContent='Cancelar';
    cancel.style.cssText='padding:11px 17px;border:1px solid #cbd5e1;border-radius:9px;background:transparent;color:inherit;font-weight:700;cursor:pointer;';
    const confirm=document.createElement('button');
    confirm.type='button';confirm.textContent='Asignar de todas formas';
    confirm.style.cssText='padding:11px 17px;border:0;border-radius:9px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;';
    const close=value=>{document.removeEventListener('keydown',key);overlay.remove();resolve(value);};
    const key=e=>{if(e.key==='Escape')close(false);};
    cancel.onclick=()=>close(false);confirm.onclick=()=>close(true);
    overlay.onclick=e=>{if(e.target===overlay)close(false);};
    document.addEventListener('keydown',key);
    actions.append(cancel,confirm);modal.append(title,message,actions);overlay.appendChild(modal);document.body.appendChild(overlay);confirm.focus();
  });
}

// MODAL_AVISO_VEHICULO_NO_DISPONIBLE
function showVehicleUnavailableModal(){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100050;background:rgba(15,23,42,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px;';
    const modal=document.createElement('div');
    modal.style.cssText='width:min(100%,440px);background:#fff;color:#172033;border-radius:18px;padding:30px 26px 24px;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,.28);font-family:inherit;';
    const icono=document.createElement('div');
    icono.textContent='!';
    icono.style.cssText='width:62px;height:62px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:#fff4e5;border:2px solid #f5b544;color:#d97706;font-size:38px;font-weight:800;';
    const titulo=document.createElement('h2');
    titulo.textContent='No se puede asignar la asistencia';
    titulo.style.cssText='font-size:21px;line-height:1.3;font-weight:750;margin:0 0 12px;';
    const mensaje=document.createElement('p');
    mensaje.textContent='El conductor seleccionado tiene el vehículo varado o su ruta no está activa. No es posible asignarle nuevas asistencias hasta que se solucione esta situación.';
    mensaje.style.cssText='font-size:14px;line-height:1.65;color:#64748b;margin:0 0 24px;';
    const boton=document.createElement('button');
    boton.type='button';
    boton.textContent='ENTENDIDO';
    boton.style.cssText='width:100%;border:0;border-radius:10px;padding:13px 20px;background:#2563eb;color:#fff;font-size:14px;font-weight:750;letter-spacing:.5px;cursor:pointer;box-shadow:0 4px 12px rgba(37,99,235,.25);';
    const cerrar=()=>{document.removeEventListener('keydown',tecla);overlay.remove();resolve();};
    const tecla=e=>{if(e.key==='Escape')cerrar();};
    boton.onclick=cerrar;
    overlay.onclick=e=>{if(e.target===overlay)cerrar();};
    document.addEventListener('keydown',tecla);
    modal.append(icono,titulo,mensaje,boton);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    boton.focus();
  });
}
// MODAL_CONFIRMACION_REASIGNACION_ESCALERA
function showResourceReassignmentModal(driverName, currentState){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100005;background:rgba(15,23,42,.65);display:flex;align-items:center;justify-content:center;padding:18px;';

    const modal=document.createElement('div');
    modal.style.cssText='width:min(100%,460px);background:var(--panel-bg,#fff);color:var(--text,#172033);border-radius:16px;padding:25px;box-shadow:0 22px 65px rgba(0,0,0,.28);';

    const title=document.createElement('h3');
    title.textContent='Confirmar reasignación de escalera';
    title.style.cssText='font-size:19px;font-weight:800;margin:0 0 13px;';

    const message=document.createElement('p');
    message.appendChild(document.createTextNode('Esta escalera ya está asignada a '+String(driverName||'otro conductor')+' y se encuentra en estado:'));

  const estadoBadge=document.createElement('span');
  estadoBadge.textContent=String(currentState||'SIN ESTADO');
  estadoBadge.style.cssText='display:block;width:fit-content;margin:12px 0;padding:9px 16px;border-radius:8px;background:#FFF0C2;color:#8A4B00;font-size:17px;font-weight:800;letter-spacing:0.5px;border:1px solid #E8C66A;';

  message.appendChild(estadoBadge);
  message.appendChild(document.createTextNode('Si continúas, se cerrará la asignación anterior y la escalera quedará asignada al nuevo conductor. ¿Deseas continuar?'));
    message.style.cssText='font-size:14px;line-height:1.65;margin:0 0 22px;';

    const actions=document.createElement('div');
    actions.style.cssText='display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;';

    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.textContent='Cancelar';
    cancel.style.cssText='padding:11px 17px;border:1px solid #cbd5e1;border-radius:9px;background:transparent;color:inherit;font-weight:700;cursor:pointer;';

    const confirm=document.createElement('button');
    confirm.type='button';
    confirm.textContent='Sí, reasignar';
    confirm.style.cssText='padding:11px 17px;border:0;border-radius:9px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;';

    actions.append(cancel,confirm);
    modal.append(title,message,actions);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    let finished=false;

    const close=value=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(value);
    };

    const onKey=e=>{
      if(e.key==='Escape')close(false);
    };

    cancel.addEventListener('click',()=>close(false));
    confirm.addEventListener('click',()=>close(true));
    overlay.addEventListener('click',e=>{
      if(e.target===overlay)close(false);
    });

    document.addEventListener('keydown',onKey);
    confirm.focus();
  });
}

// MODAL PROFESIONAL PARA ACTIVAR O DESACTIVAR RUTA
function showDriverRouteConfirmModal(driver, active){
  return new Promise(resolve=>{
    const nombre=String(
      driver.nombre_completo ||
      driver.nombre ||
      driver.usuario_nombre ||
      'este conductor'
    );

    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100010;background:rgba(15,23,42,.68);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Segoe UI,Arial,sans-serif;';

    const modal=document.createElement('section');
    modal.setAttribute('role','alertdialog');
    modal.setAttribute('aria-modal','true');
    modal.style.cssText='box-sizing:border-box;width:min(100%,440px);background:#fff;color:#172033;border-radius:20px;padding:30px 28px 25px;box-shadow:0 25px 80px rgba(0,0,0,.32);text-align:center;animation:driverRouteModalIn .2s ease-out;';

    const color=active?'#16a34a':'#dc2626';
    const fondo=active?'#dcfce7':'#fee2e2';

    const icono=document.createElement('div');
    icono.textContent=active?'✓':'!';
    icono.style.cssText='width:64px;height:64px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:'+fondo+';color:'+color+';font-size:34px;font-weight:800;border:1px solid '+color+';';

    const titulo=document.createElement('h3');
    titulo.textContent=active?'Activar ruta del conductor':'Desactivar ruta del conductor';
    titulo.style.cssText='font-size:21px;font-weight:800;line-height:1.3;margin:0 0 12px;color:#172033;';

    const mensaje=document.createElement('p');
    mensaje.textContent=active
      ?'¿Confirmas la activación de la ruta para '+nombre+'? El conductor quedará habilitado para operar.'
      :'¿Confirmas la desactivación de la ruta para '+nombre+'? El conductor dejará de tener la ruta activa.';
    mensaje.style.cssText='font-size:14px;line-height:1.65;color:#64748b;margin:0 0 25px;';

    const acciones=document.createElement('div');
    acciones.style.cssText='display:flex;justify-content:center;gap:12px;flex-wrap:wrap;';

    const cancelar=document.createElement('button');
    cancelar.type='button';
    cancelar.textContent='Cancelar';
    cancelar.style.cssText='min-width:125px;padding:12px 19px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;font-size:14px;font-weight:700;cursor:pointer;';

    const confirmar=document.createElement('button');
    confirmar.type='button';
    confirmar.textContent=active?'Confirmar activación':'Confirmar desactivación';
    confirmar.style.cssText='min-width:155px;padding:12px 19px;border:0;border-radius:10px;background:'+color+';color:#fff;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 4px 12px '+color+'44;';

    acciones.append(cancelar,confirmar);
    modal.append(icono,titulo,mensaje,acciones);
    overlay.appendChild(modal);

    if(!document.getElementById('driverRouteModalStyles')){
      const style=document.createElement('style');
      style.id='driverRouteModalStyles';
      style.textContent='@keyframes driverRouteModalIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}#driverRouteModalStyles{}';
      document.head.appendChild(style);
    }

    document.body.appendChild(overlay);

    let terminado=false;

    const cerrar=valor=>{
      if(terminado)return;
      terminado=true;
      document.removeEventListener('keydown',tecla);
      overlay.remove();
      resolve(valor);
    };

    const tecla=e=>{
      if(e.key==='Escape')cerrar(false);
    };

    cancelar.addEventListener('click',()=>cerrar(false));
    confirmar.addEventListener('click',()=>cerrar(true));
    overlay.addEventListener('click',e=>{
      if(e.target===overlay)cerrar(false);
    });

    document.addEventListener('keydown',tecla);
    confirmar.focus();
  });
}
// Confirmacion profesional para cancelar asistencias.

// Aviso profesional cuando un conductor no tiene ruta activa.
function showDriverUnavailableModal(){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100001;background:rgba(15,23,42,.62);display:flex;align-items:center;justify-content:center;padding:20px;';

    const modal=document.createElement('section');
    modal.setAttribute('role','alertdialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-labelledby','driverUnavailableTitle');
    modal.style.cssText='box-sizing:border-box;width:min(100%,440px);padding:26px;border-radius:18px;background:#fff;color:#0f172a;box-shadow:0 24px 70px rgba(0,0,0,.30);font-family:Segoe UI,Arial,sans-serif;animation:activityModalIn .18s ease-out;';

    modal.innerHTML=`
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
        <div style="width:46px;height:46px;flex-shrink:0;border-radius:14px;background:#fff7ed;color:#c2410c;display:grid;place-items:center;font-size:24px;font-weight:700">!</div>
        <div>
          <h2 id="driverUnavailableTitle" style="font-size:20px;margin:0 0 5px;font-weight:700">Conductor no disponible</h2>
          <p style="font-size:13px;color:#64748b;margin:0">Disponibilidad de ruta</p>
        </div>
      </div>
      <p style="font-size:15px;line-height:1.65;color:#334155;margin:0 0 25px">
        No es posible asignar esta asistencia porque el conductor tiene la ruta desactivada o vencida.
      </p>
      <div style="display:flex;justify-content:flex-end">
        <button type="button" data-choice="close" style="min-height:42px;padding:0 22px;border:1px solid #1d4ed8;border-radius:10px;background:#2563eb;color:#fff;font-size:14px;font-weight:600;cursor:pointer">Entendido</button>
      </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const close=()=>{
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve();
    };
    const onKey=event=>{
      if(event.key==='Escape')close();
    };

    modal.querySelector('[data-choice="close"]').addEventListener('click',close);
    overlay.addEventListener('click',event=>{
      if(event.target===overlay)close();
    });
    document.addEventListener('keydown',onKey);
    modal.querySelector('[data-choice="close"]').focus();
  });
}
// MODAL_ERROR_TRANSICION_ASISTENCIA
function showAssistanceTransitionErrorModal(id,target){
  return new Promise(resolve=>{
    const row=(S.assist||[]).find(r=>String(r.id)===String(id));
    const current=String(row?.estado||row?.status||'No disponible').toUpperCase();
    const completing=String(target||'').toUpperCase()==='COMPLETADA';
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100005;background:rgba(15,23,42,.62);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Segoe UI,Arial,sans-serif;';
    const modal=document.createElement('div');
    modal.setAttribute('role','alertdialog');
    modal.setAttribute('aria-modal','true');
    modal.style.cssText='width:100%;max-width:460px;background:#fff;border-radius:18px;padding:28px;box-shadow:0 24px 70px rgba(0,0,0,.24);color:#172033;';
    modal.innerHTML=`
      <div style="width:48px;height:48px;border-radius:14px;background:#fff4e5;color:#b45309;display:flex;align-items:center;justify-content:center;font-size:25px;font-weight:700;margin-bottom:18px;">!</div>
      <div style="font-size:20px;font-weight:700;margin-bottom:9px;" data-title></div>
      <div style="font-size:14px;line-height:1.6;color:#526078;margin-bottom:20px;" data-message></div>
      <div style="background:#f3f6fa;border:1px solid #e2e8f0;border-radius:11px;padding:13px 15px;margin-bottom:17px;">
        <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.5px;margin-bottom:5px;">Estado actual</div>
        <div style="font-size:14px;font-weight:700;color:#263449;" data-state></div>
      </div>
      <div style="font-size:12px;color:#718096;margin-bottom:21px;">No se realizo ningun cambio en la asistencia.</div>
      <button type="button" data-close style="width:100%;border:0;border-radius:10px;background:#1d4ed8;color:white;padding:12px 18px;font-size:14px;font-weight:600;cursor:pointer;">Entendido</button>
    `;
    modal.querySelector('[data-title]').textContent=completing?'No es posible finalizar esta asistencia':'No es posible realizar este cambio';
    modal.querySelector('[data-message]').textContent=completing
      ?'La asistencia aun no ha completado las etapas necesarias del proceso de atencion. Verifica su estado actual y continua con el procedimiento correspondiente.'
      :'La asistencia no puede pasar al estado solicitado desde su estado actual. Verifica la etapa del proceso y continua con el procedimiento correspondiente.';
    modal.querySelector('[data-state]').textContent=current;
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    const close=()=>{
      overlay.remove();
      document.removeEventListener('keydown',onKey);
      resolve();
    };
    const onKey=e=>{if(e.key==='Escape')close();};
    modal.querySelector('[data-close]').addEventListener('click',close);
    overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
    document.addEventListener('keydown',onKey);
    modal.querySelector('[data-close]').focus();
  });
}
function showCancelAssistanceConfirm(){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.58);display:flex;align-items:center;justify-content:center;padding:20px;';

    const modal=document.createElement('section');
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-labelledby','cancelAssistanceTitle');
    modal.style.cssText='box-sizing:border-box;width:min(100%,440px);padding:26px;border-radius:18px;background:#fff;color:#0f172a;box-shadow:0 24px 70px rgba(0,0,0,.28);font-family:Segoe UI,Arial,sans-serif;animation:activityModalIn .18s ease-out;';

    modal.innerHTML=`
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
        <div style="width:46px;height:46px;flex-shrink:0;border-radius:14px;background:#fee2e2;color:#b91c1c;display:grid;place-items:center;font-size:24px;font-weight:700">!</div>
        <div>
          <h2 id="cancelAssistanceTitle" style="font-size:20px;margin:0 0 5px;font-weight:700">Confirmar cancelaci\u00f3n</h2>
          <p style="font-size:13px;color:#64748b;margin:0">Panel de control</p>
        </div>
      </div>
      <p style="font-size:15px;line-height:1.65;color:#334155;margin:0 0 25px">
        \u00bfEst\u00e1s seguro de que deseas cancelar esta asistencia?
      </p>
      <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap">
        <button type="button" data-choice="cancel" style="min-height:42px;padding:0 18px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;font-size:14px;font-weight:600;cursor:pointer">Volver</button>
        <button type="button" data-choice="confirm" style="min-height:42px;padding:0 18px;border:1px solid #b91c1c;border-radius:10px;background:#b91c1c;color:#fff;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 3px 8px rgba(185,28,28,.22)">Confirmar cancelaci\u00f3n</button>
      </div>
    `;

    if(!document.getElementById('activityModalAnimation')){
      const style=document.createElement('style');
      style.id='activityModalAnimation';
      style.textContent='@keyframes activityModalIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}';
      document.head.appendChild(style);
    }

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    let finished=false;
    const finish=result=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(result);
    };

    const onKey=event=>{
      if(event.key==='Escape')finish(false);
    };

    modal.querySelector('[data-choice="cancel"]').addEventListener('click',()=>finish(false));
    modal.querySelector('[data-choice="confirm"]').addEventListener('click',()=>finish(true));
    overlay.addEventListener('click',event=>{
      if(event.target===overlay)finish(false);
    });
    document.addEventListener('keydown',onKey);
    modal.querySelector('[data-choice="confirm"]').focus();
  });
}

// Ventana profesional para capturar el motivo de cancelacion.
function showCancelReasonModal(){
  return new Promise(resolve=>{
    const overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.62);display:flex;align-items:center;justify-content:center;padding:20px;';

    const modal=document.createElement('section');
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-labelledby','cancelReasonTitle');
    modal.style.cssText='box-sizing:border-box;width:min(100%,460px);padding:26px;border-radius:18px;background:#fff;color:#0f172a;box-shadow:0 24px 70px rgba(0,0,0,.30);font-family:Segoe UI,Arial,sans-serif;animation:activityModalIn .18s ease-out;';

    modal.innerHTML=`
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
        <div style="width:46px;height:46px;flex-shrink:0;border-radius:14px;background:#fff1f2;color:#be123c;display:grid;place-items:center;font-size:23px">!</div>
        <div>
          <h2 id="cancelReasonTitle" style="font-size:20px;margin:0 0 5px;font-weight:700">Motivo de cancelaci\u00f3n</h2>
          <p style="font-size:13px;color:#64748b;margin:0">Panel de control</p>
        </div>
      </div>
      <label for="cancelReasonInput" style="display:block;font-size:14px;font-weight:600;color:#334155;margin-bottom:8px">Describe por qu\u00e9 se cancela la asistencia</label>
      <textarea id="cancelReasonInput" rows="4" maxlength="500" placeholder="Escribe el motivo de cancelaci\u00f3n..." style="box-sizing:border-box;width:100%;resize:vertical;min-height:105px;padding:12px;border:1px solid #cbd5e1;border-radius:10px;font:14px Segoe UI,Arial,sans-serif;color:#0f172a;outline:none"></textarea>
      <p id="cancelReasonError" style="display:none;color:#b91c1c;font-size:12px;margin:7px 0 0">Debes escribir el motivo para continuar.</p>
      <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:22px">
        <button type="button" data-choice="cancel" style="min-height:42px;padding:0 18px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;font-size:14px;font-weight:600;cursor:pointer">Volver</button>
        <button type="button" data-choice="confirm" style="min-height:42px;padding:0 18px;border:1px solid #b91c1c;border-radius:10px;background:#b91c1c;color:#fff;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 3px 8px rgba(185,28,28,.22)">Confirmar cancelaci\u00f3n</button>
      </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    let finished=false;
    const finish=result=>{
      if(finished)return;
      finished=true;
      document.removeEventListener('keydown',onKey);
      overlay.remove();
      resolve(result);
    };
    const onKey=event=>{
      if(event.key==='Escape')finish(null);
    };
    const input=modal.querySelector('#cancelReasonInput');
    const error=modal.querySelector('#cancelReasonError');

    modal.querySelector('[data-choice="cancel"]').addEventListener('click',()=>finish(null));
    modal.querySelector('[data-choice="confirm"]').addEventListener('click',()=>{
      const reason=input.value.trim();
      if(!reason){
        error.style.display='block';
        input.focus();
        return;
      }
      finish(reason);
    });
    overlay.addEventListener('click',event=>{
      if(event.target===overlay)finish(null);
    });
    document.addEventListener('keydown',onKey);
    input.focus();
  });
}
async function writeAction(k,v,msg){if(!v.usuario_id||!confirm(msg))return;try{await api(k,v);toast('Operación aceptada por el backend');await refreshAll()}catch(e){alert('No se completó: '+e.message)}}
// REPORTES_PROFESIONALES_V1
let reportData = null;

function reportEscape(value){
  return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function reportNum(value,digits=1){
  if(value===null||value===undefined||value==='')return '—';
  const n=Number(value);
  return Number.isFinite(n)?n.toLocaleString('es-CO',{maximumFractionDigits:digits}):'—';
}
function reportDate(value){
  if(!value)return '—';
  const d=new Date(value);
  return Number.isNaN(d.getTime())?String(value):d.toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short',timeZone:'America/Bogota'});
}
function reportTable(target,headers,rows){
  const el=$(target);
  if(!el)return;
  if(!rows||!rows.length){
    el.innerHTML='<div class="report-empty">No hay registros para los filtros seleccionados.</div>';
    return;
  }
  el.innerHTML='<div class="report-table-wrap"><table class="report-table"><thead><tr>'+
    headers.map(h=>'<th>'+reportEscape(h)+'</th>').join('')+
    '</tr></thead><tbody>'+
    rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+
    '</tbody></table></div>';
}
function reportRender(data){
  reportData=data;
  const s=data.summary||{};
  const cards=[
    ['Asistencias',s.total,'Total del periodo'],
    ['Completadas',s.completadas,'Servicios finalizados'],
    ['Canceladas',s.canceladas,'Servicios cancelados'],
    ['Pendientes',s.pendientes,'Otros estados'],
    ['Cumplimiento',reportNum(s.cumplimiento_pct,0)+'%','Completadas sobre el total'],
    ['Kilómetros GPS',reportNum(s.kilometros_gps,2)+' km','Distancia estimada'],
    ['Conductores con GPS',s.conductores_con_gps,'Con posiciones registradas']
  ];
  $('reportMetrics').innerHTML=cards.map(c=>'<div class="report-kpi"><div class="report-kpi-label">'+reportEscape(c[0])+'</div><div class="report-kpi-value">'+reportEscape(c[1]??0)+'</div><div class="report-kpi-detail">'+reportEscape(c[2])+'</div></div>').join('');

  const select=$('reportDriver');
  const selected=select.value;
  const drivers=data.drivers||[];
  select.innerHTML='<option value="">Todos los conductores</option>'+drivers.map(d=>'<option value="'+reportEscape(d.conductor_id)+'">'+reportEscape(d.conductor_nombre||'Conductor')+'</option>').join('');
  if(selected&&drivers.some(d=>String(d.conductor_id)===selected))select.value=selected;

  reportTable('reportDrivers',
    ['Conductor','Asistencias','Completadas','Canceladas','Pendientes','Asignación promedio','Respuesta promedio','Atención promedio','Cumplimiento'],
    drivers.map(d=>[
      reportEscape(d.conductor_nombre||'—'),
      reportEscape(d.asistencias??0),
      reportEscape(d.completadas??0),
      reportEscape(d.canceladas??0),
      reportEscape(d.pendientes??0),
      d.asignacion_promedio_min==null?'Sin registro':reportEscape(reportNum(d.asignacion_promedio_min))+' min',
      d.respuesta_promedio_min==null?'Sin registro':reportEscape(reportNum(d.respuesta_promedio_min))+' min',
      d.atencion_promedio_min==null?'Sin registro':reportEscape(reportNum(d.atencion_promedio_min))+' min',
      '<span class="report-percent">'+reportEscape(reportNum(d.cumplimiento_pct,0))+'%</span>'
    ])
  );

  reportTable('reportAssistances',
    ['Asistencia','Estado','Conductor','Recurso','Creada','Asignación','Respuesta','Desplazamiento','Atención','Duración total'],
    (data.assistances||[]).map((a,i)=>[
      '<span title="Identificador: '+reportEscape(a.id)+'">#'+(i+1)+'</span>',
      reportEscape(String(a.estado||'').replace(/_/g,' ')),
      reportEscape(a.conductor_nombre||'Sin asignar'),
      reportEscape(String(a.recurso_nombre||'—').trim().toUpperCase()==='AMBAS'?'AMBAS ESCALERAS':String(a.recurso_nombre||'—').trim().toUpperCase()),
      reportEscape(reportDate(a.created_at||a.solicitada_at)),
      a.tiempo_asignacion_min==null?'Sin registro':reportEscape(reportNum(a.tiempo_asignacion_min))+' min',
      a.tiempo_respuesta_min==null?'Sin registro':reportEscape(reportNum(a.tiempo_respuesta_min))+' min',
      a.tiempo_desplazamiento_min==null?'Sin registro':reportEscape(reportNum(a.tiempo_desplazamiento_min))+' min',
      a.tiempo_atencion_min==null?'Sin registro':reportEscape(reportNum(a.tiempo_atencion_min))+' min',
      a.duracion_total_min==null?'Sin registro':reportEscape(reportNum(a.duracion_total_min))+' min'
    ])
  );

  reportTable('reportGps',
    ['Conductor','Registros GPS','Kilómetros estimados','Tiempo en movimiento','Última posición'],
    (data.gpsDrivers||[]).map(g=>[
      reportEscape(g.conductor_nombre||'—'),
      reportEscape(g.registros_gps??0),
      reportEscape(reportNum(g.kilometros_estimados,2))+' km',
      reportEscape(reportNum(g.minutos_movimiento))+' min',
      reportEscape(reportDate(g.ultima_posicion))
    ])
  );
}
async function requestReportData(){
  const desde=$('fromDate').value;
  const hasta=$('toDate').value;
  if(!desde||!hasta){$('reportStatus').textContent='Selecciona las fechas del informe.';return;}
  if(desde>hasta){$('reportStatus').textContent='La fecha inicial no puede ser posterior a la fecha final.';return;}
  const conductor=$('reportDriver').value;
  const params=new URLSearchParams({desde,hasta});
  if(conductor)params.set('conductorId',conductor);
  $('reportStatus').textContent='Consultando datos del informe...';
  $('buildReport').disabled=true;
  try{
    const response=await fetch(S.base.replace(/\/$/,'')+'/api/reports/data?'+params.toString(),{
      headers:{Accept:'application/json',...(S.token?{Authorization:'Bearer '+S.token}:{})}
    });
    const raw=await response.text();
    let data={};
    try{data=raw?JSON.parse(raw):{};}catch(e){data={message:raw};}
    if(!response.ok)throw new Error(data.error||data.message||('Error HTTP '+response.status));
    reportRender(data);
    $('reportStatus').textContent='Informe actualizado: '+desde+' a '+hasta+'.';
  }catch(error){
    $('reportStatus').textContent='No fue posible consultar el informe: '+error.message;
  }finally{
    $('buildReport').disabled=false;
  }
}
$('buildReport').onclick=requestReportData;


$('reportDriver').onchange=()=>{if(reportData)requestReportData();};

$('exportExcel').onclick=async()=>{
  const desde=$('fromDate').value;
  const hasta=$('toDate').value;
  if(!desde||!hasta||desde>hasta){$('reportStatus').textContent='Selecciona un rango de fechas válido.';return;}
  const params=new URLSearchParams({desde,hasta});
  if($('reportDriver').value)params.set('conductorId',$('reportDriver').value);
  $('reportStatus').textContent='Generando archivo Excel...';
  try{
    const response=await fetch(S.base.replace(/\/$/,'')+'/api/reports/export.xlsx?'+params.toString(),{
      headers:{...(S.token?{Authorization:'Bearer '+S.token}:{})}
    });
    if(!response.ok){
      let message='No fue posible exportar el Excel.';
      try{const d=await response.json();message=d.error||d.message||message;}catch(e){}
      throw new Error(message);
    }
    const blob=await response.blob();
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download='informe_operativo_'+desde+'_'+hasta+'.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    $('reportStatus').textContent='Archivo Excel generado correctamente.';
  }catch(error){
    $('reportStatus').textContent='Error al exportar: '+error.message;
  }
};

if($('fromDate')&&!$('fromDate').value)$('fromDate').value=colombiaToday();
if($('toDate')&&!$('toDate').value)$('toDate').value=colombiaToday();
$('exportCsv').onclick=()=>{if(!S.assist.length){alert('Primero carga asistencias desde la API.');return}let keys=[...new Set(S.assist.flatMap(r=>Object.keys(r)))],csv=[keys,...S.assist.map(r=>keys.map(k=>r[k]??''))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='informe_asistencias.csv';a.click();URL.revokeObjectURL(a.href)};
$('reloadAssist').onclick=refreshAll;






















// DIAGNOSTICO_RESTAURACION_SESION
console.log('[SESION] Inicio de restauración');
console.log('[SESION] S existe:', typeof S !== 'undefined');
console.log('[SESION] sessionStorage disponible:', !!sessionStorage.getItem('panel_auth_session_v1'));
// SESSION_RESTORE_APPLIED_V1
S.apiPermissionsToken=null;
try {
    const rawSession = sessionStorage.getItem('panel_auth_session_v1');
    if (rawSession) {
        const savedSession = JSON.parse(rawSession);
        if (savedSession && typeof savedSession.token === 'string' &&
            savedSession.token && savedSession.user &&
            typeof savedSession.user === 'object') {
            S.token = savedSession.token;
            S.user = savedSession.user;
            if (typeof savedSession.base === 'string' && savedSession.base) {
                S.base = savedSession.base;
            }
            $('login').classList.add('hidden');
            $('shell').classList.remove('hidden');
            $('userLabel').textContent =
                `${val(S.user,'nombre_completo','nombre','cedula')} · ${val(S.user,'rol_nombre','rol','rol_id')}`;
            $('sessionInfo').textContent = JSON.stringify({
                usuario: S.user,
                base: S.base,
                rutas: Object.fromEntries(Object.entries(S.routes).map(([k,v]) => [k,{method:v.method,path:v.path}]))
            }, null, 2);
            if ($('assistDate')) $('assistDate').value = colombiaToday();
            refreshAll().catch(err => console.error('No se pudieron cargar los datos de la sesión restaurada:', err));
        }
    }
} catch (err) {
    sessionStorage.removeItem('panel_auth_session_v1');
    console.warn('No se pudo restaurar la sesión guardada.', err);
}


// IMPORTACION_EXCEL_USUARIOS_FRONTEND_V1
(function () {
  'use strict';

  function iniciarImportacionExcelUsuarios() {
    if (document.getElementById('btnImportarExcelUsuarios')) return;

    const botonCrear = document.getElementById('createUser');
    if (!botonCrear || typeof window.api !== 'function') return;

    const boton = document.createElement('button');
    boton.id = 'btnImportarExcelUsuarios';
    boton.type = 'button';
    boton.textContent = 'Importar usuarios Excel';
    boton.style.cssText =
      'margin-left:8px;padding:9px 13px;border-radius:6px;cursor:pointer;';
    botonCrear.insertAdjacentElement('afterend', boton);

    const modal = document.createElement('div');
    modal.id = 'modalImportarExcelUsuarios';
    modal.style.cssText =
      'display:none;position:fixed;inset:0;background:#0009;z-index:99999;' +
      'overflow:auto;padding:24px;';

    modal.innerHTML = `
      <section style="background:white;color:#222;max-width:1000px;margin:20px auto;
        padding:22px;border-radius:10px;font-family:Arial,sans-serif">
        <h2>Importar usuarios desde Excel</h2>
        
        <input id="archivoExcelUsuarios" type="file"
          accept=".xlsx,.xls" />
        <button type="button" id="cerrarImportExcel">Cerrar</button>
        <div id="estadoImportExcel" style="margin:12px 0"></div>
        <div style="overflow:auto;max-height:48vh">
          <table style="width:100%;border-collapse:collapse">
            <thead><tr>
              <th style="text-align:left;padding:6px">Cédula</th>
              <th style="text-align:left;padding:6px">Nombre</th>
              <th style="text-align:left;padding:6px">Teléfono</th>
              <th style="text-align:left;padding:6px">Rol</th>
              <th style="text-align:left;padding:6px">Sede</th>
              <th style="text-align:left;padding:6px">Validación</th>
            </tr></thead>
            <tbody id="filasImportExcel"></tbody>
          </table>
        </div>
        <button type="button" id="ejecutarImportExcel" disabled>
          Importar usuarios válidos
        </button>
      </section>`;

    document.body.appendChild(modal);

    let filas = [];
    let libreriaLista = false;

    function estado(texto) {
      document.getElementById('estadoImportExcel').textContent = texto;
    }

    function normalizar(texto) {
      return String(texto ?? '').trim().toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[\s_-]+/g, '');
    }

    function obtenerFila(objeto, nombres) {
      const claves = Object.keys(objeto || {});
      for (const nombre of nombres) {
        const clave = claves.find(k => normalizar(k) === normalizar(nombre));
        if (clave !== undefined) return objeto[clave];
      }
      return '';
    }

    function dibujarFilas() {
      const cuerpo = document.getElementById('filasImportExcel');
      cuerpo.replaceChildren();

      filas.slice(0, 2000).forEach(f => {
        const tr = document.createElement('tr');
        [f.cedula, f.nombre, f.telefono, f.rol, f.sede, f.error || 'Válido'].forEach(valor => {
          const td = document.createElement('td');
          td.textContent = String(valor ?? '');
          td.style.cssText = 'padding:6px;border-bottom:1px solid #ddd';
          tr.appendChild(td);
        });
        cuerpo.appendChild(tr);
      });

      const validas = filas.filter(f => !f.error).length;
      document.getElementById('ejecutarImportExcel').disabled =
        !validas || filas.length > 2000;
      estado('Filas leídas: ' + filas.length + '. Válidas: ' + validas +
        '. Con errores: ' + (filas.length - validas) +
        (filas.length > 2000 ? '. Máximo permitido: 2000 filas.' : '.'));
    }

    function validarFilas(datos) {
      const existentes = new Set(
        (window.S?.users || []).map(u => String(u.cedula ?? '').trim())
      );
      const vistas = new Set();

      filas = datos.map((obj, indice) => {
        const cedula = String(obtenerFila(obj, ['cedula', 'documento', 'identificacion']) ?? '').trim();
        const nombre = String(obtenerFila(obj, ['nombre_completo', 'nombre completo', 'nombre']) ?? '').trim();
        const telefono = String(obtenerFila(obj, ['telefono', 'teléfono', 'celular', 'movil', 'móvil', 'numero de telefono', 'numero telefono']) ?? '').trim();
        const rolTexto = String(obtenerFila(obj, ['rol_id', 'rol id', 'rol']) ?? '').trim();
        const sedeTexto = String(obtenerFila(obj, ['sede_id', 'sede id', 'sede']) ?? '').trim();
        const rol = Number(rolTexto);
        const sede = Number(sedeTexto);
        let error = '';

        if (!cedula || !nombre || !rolTexto || !sedeTexto || ([3, 4].includes(rol) && !telefono)) {
          error = 'Faltan campos obligatorios (teléfono requerido para técnico y conductor)';
        } else if (![1, 3, 4].includes(rol)) {
          error = 'rol_id debe ser 1, 3 o 4';
        } else if (!Number.isInteger(sede) || sede <= 0) {
          error = 'sede_id debe ser un número válido';
        } else if (existentes.has(cedula) || vistas.has(cedula)) {
          error = 'Cédula duplicada';
        }

        vistas.add(cedula);
        return { fila: indice + 2, cedula, nombre, telefono, rol, sede, error };
      });

      dibujarFilas();
    }

    boton.addEventListener('click', async () => {
      modal.style.display = 'block';
      estado('Preparando lector de Excel…');

      if (!window.XLSX && !libreriaLista) {
        try {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
            script.onload = resolve;
            script.onerror = () => reject(new Error('No se pudo cargar el lector Excel. Verifica la conexión a internet.'));
            document.head.appendChild(script);
          });
          libreriaLista = true;
        } catch (e) {
          estado(e.message);
          return;
        }
      }

      estado('Selecciona un archivo .xlsx o .xls.');
    });

    document.getElementById('cerrarImportExcel').addEventListener('click', () => {
      modal.style.display = 'none';
    });

    document.getElementById('archivoExcelUsuarios').addEventListener('change', async event => {
      const archivo = event.target.files?.[0];
      if (!archivo) return;

      try {
        if (!window.XLSX) throw new Error('El lector Excel no está disponible.');
        const datosBinarios = await archivo.arrayBuffer();
        const libro = XLSX.read(datosBinarios, { type: 'array' });
        const hoja = libro.Sheets[libro.SheetNames[0]];
        const datos = XLSX.utils.sheet_to_json(hoja, { defval: '', raw: false });

        if (!datos.length) throw new Error('El archivo no contiene filas de datos.');
        if (datos.length > 2000) {
          filas = datos.slice(0, 2001).map(obj => ({
            cedula: obtenerFila(obj, ['cedula']),
            nombre: obtenerFila(obj, ['nombre_completo', 'nombre']),
            rol: obtenerFila(obj, ['rol_id']),
            sede: obtenerFila(obj, ['sede_id']),
            telefono: obtenerFila(obj, ['telefono', 'teléfono', 'celular']),
            error: 'Supera el límite de 2000 filas'
          }));
          dibujarFilas();
          return;
        }

        validarFilas(datos);
      } catch (e) {
        estado('No se pudo leer el archivo: ' + e.message);
      }
    });

    function confirmarImportacion(cantidad) {
      return new Promise(resolve => {
        const anterior = document.getElementById('confirmacionImportExcel');
        if (anterior) anterior.remove();

        const capa = document.createElement('div');
        capa.id = 'confirmacionImportExcel';
        capa.style.cssText = 'position:absolute;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.58);padding:20px;border-radius:10px;';

        const tarjeta = document.createElement('section');
        tarjeta.style.cssText = 'box-sizing:border-box;width:100%;max-width:440px;background:#fff;color:#172033;border-radius:16px;padding:28px;box-shadow:0 24px 70px rgba(0,0,0,.28);font-family:Arial,sans-serif;';

        const icono = document.createElement('div');
        icono.textContent = '✓';
        icono.style.cssText = 'width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:#e8f7ef;color:#16804a;font-size:24px;font-weight:bold;margin-bottom:18px;';

        const titulo = document.createElement('h3');
        titulo.textContent = 'Confirmar importación';
        titulo.style.cssText = 'margin:0 0 10px;font-size:21px;font-weight:700;';

        const texto = document.createElement('p');
        texto.textContent = 'Vas a crear ' + cantidad + ' usuario(s) en el sistema.';
        texto.style.cssText = 'margin:0 0 12px;color:#475569;line-height:1.5;font-size:14px;';

        const aviso = document.createElement('p');
        aviso.textContent = 'Revisa que los datos sean correctos. Esta acción enviará los registros al sistema.';
        aviso.style.cssText = 'margin:0 0 24px;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;color:#475569;font-size:13px;line-height:1.5;';

        const acciones = document.createElement('div');
        acciones.style.cssText = 'display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;';

        const cancelar = document.createElement('button');
        cancelar.type = 'button';
        cancelar.textContent = 'Cancelar';
        cancelar.style.cssText = 'padding:11px 18px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#334155;font-weight:600;cursor:pointer;';

        const aceptar = document.createElement('button');
        aceptar.type = 'button';
        aceptar.textContent = 'Confirmar importación';
        aceptar.style.cssText = 'padding:11px 18px;border:1px solid #1d4ed8;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:600;cursor:pointer;';

        let resuelto = false;
        function cerrar(resultado) {
          if (resuelto) return;
          resuelto = true;
          capa.remove();
          resolve(resultado);
        }

        cancelar.addEventListener('click', () => cerrar(false));
        aceptar.addEventListener('click', () => cerrar(true));
        capa.addEventListener('click', e => {
          if (e.target === capa) cerrar(false);
        });

        acciones.append(cancelar, aceptar);
        tarjeta.append(icono, titulo, texto, aviso, acciones);
        capa.appendChild(tarjeta);

        const panel = document.getElementById('modalImportarExcelUsuarios');
        panel.style.position = 'fixed';
        panel.appendChild(capa);
        cancelar.focus();
      });
    }

    document.getElementById('ejecutarImportExcel').addEventListener('click', async event => {
      const ejecutar = event.currentTarget;
      const validas = filas.filter(f => !f.error);

      if (!validas.length) {
        estado('No hay filas válidas para importar.');
        return;
      }

      if (!(await confirmarImportacion(validas.length))) return;

      ejecutar.disabled = true;
      let creados = 0;
      const errores = [];

      for (const f of validas) {
        try {
          await window.api('createUser', {}, {
            body: JSON.stringify({
              cedula: f.cedula,
              nombre_completo: f.nombre,
              telefono: f.telefono,
              rol_id: f.rol,
              sede_id: f.sede
            })
          });
          creados++;
        } catch (e) {
          errores.push('Fila ' + f.fila + ' / cédula ' + f.cedula +
            ': ' + (e.message || 'Error al crear usuario'));
        }
      }

      try {
        if (typeof window.refreshAll === 'function') await window.refreshAll();
      } catch (_) {}

      const resumen = 'Proceso terminado. Creados: ' + creados +
        '. Fallidos: ' + errores.length +
        (errores.length ? '\n\n' + errores.slice(0, 30).join('\n') : '');

      estado(resumen);
      document.getElementById('filasImportExcel').replaceChildren();
      ejecutar.disabled = true;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarImportacionExcelUsuarios);
  } else {
    iniciarImportacionExcelUsuarios();
  }

  let intentos = 0;
  const reintento = setInterval(() => {
    intentos++;
    if (document.getElementById('btnImportarExcelUsuarios') || intentos >= 20) {
      clearInterval(reintento);
      return;
    }
    iniciarImportacionExcelUsuarios();
  }, 500);
})();




// BOTONES_ACCIONES_COMPACTOS_V1
(function () {
  if (document.getElementById('estiloBotonesAccionesCompactos')) return;

  const estilo = document.createElement('style');
  estilo.id = 'estiloBotonesAccionesCompactos';
  estilo.textContent = `
    table button,
    table .btn,
    table [type="button"],
    table [type="submit"] {
      padding: 5px 10px !important;
      min-height: 29px !important;
      min-width: 0 !important;
      font-size: 11px !important;
      line-height: 1.2 !important;
      border-radius: 7px !important;
      box-shadow: none;
    }
  `;

  function instalar() {
    if (!document.getElementById('estiloBotonesAccionesCompactos')) {
      document.head.appendChild(estilo);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', instalar);
  } else {
    instalar();
  }
})();
// FIN BOTONES_ACCIONES_COMPACTOS_V1


// ELIMINAR_NEUTRO_HOVER_ROJO_V2
(function () {
  'use strict';

  function aplicarEstiloEliminarV2() {
    if (!document.getElementById('estiloEliminarNeutroHoverRojoV2')) {
      const estilo = document.createElement('style');
      estilo.id = 'estiloEliminarNeutroHoverRojoV2';
      estilo.textContent = `
        button.btn-eliminar-neutro-v2 {
          background: #f1f5f9 !important;
          color: #334155 !important;
          border: 1px solid #cbd5e1 !important;
          box-shadow: none !important;
          transition: background-color .18s ease, color .18s ease,
                      border-color .18s ease !important;
        }
        button.btn-eliminar-neutro-v2:hover {
          background: #dc2626 !important;
          color: #fff !important;
          border-color: #dc2626 !important;
        }
        button.btn-eliminar-neutro-v2:focus-visible {
          outline: 2px solid #dc2626 !important;
          outline-offset: 2px !important;
        }
      `;
      document.head.appendChild(estilo);
    }

    document.querySelectorAll('button').forEach(function (boton) {
      if (boton.textContent.trim().toLowerCase() === 'eliminar') {
        boton.classList.add('btn-eliminar-neutro-v2');
      }
    });
  }

  function iniciar() {
    aplicarEstiloEliminarV2();

    if (document.body && !window.__observadorEliminarNeutroV2) {
      window.__observadorEliminarNeutroV2 = new MutationObserver(
        aplicarEstiloEliminarV2
      );
      window.__observadorEliminarNeutroV2.observe(document.body, {
        childList: true,
        subtree: true
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
// FIN ELIMINAR_NEUTRO_HOVER_ROJO_V2







// ESTILO_ELIMINAR_FINAL_V4
(function () {
  const id = 'estiloEliminarFinalV4';
  if (document.getElementById(id)) return;

  const estilo = document.createElement('style');
  estilo.id = id;
  estilo.textContent = `
    button.eliminar-estilo-final-v4 {
      background: #ffffff !important;
      color: #dc2626 !important;
      border: 1px solid #cbd5e1 !important;
      box-shadow: none !important;
      transition: background-color .15s ease, color .15s ease,
                  border-color .15s ease !important;
    }
    button.eliminar-estilo-final-v4:hover {
      background: #fee2e2 !important;
      color: #b91c1c !important;
      border-color: #fca5a5 !important;
    }
  `;
  document.head.appendChild(estilo);

  function aplicar() {
    document.querySelectorAll('button').forEach(function (boton) {
      if (boton.textContent.trim().toLowerCase() === 'eliminar') {
        boton.classList.add('eliminar-estilo-final-v4');
      }
    });
  }

  function iniciar() {
    aplicar();
    if (!window.__observerEliminarFinalV4 && document.body) {
      window.__observerEliminarFinalV4 = new MutationObserver(aplicar);
      window.__observerEliminarFinalV4.observe(document.body, {
        childList: true,
        subtree: true
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
// FIN ESTILO_ELIMINAR_FINAL_V4


// FORZAR_TEXTO_ELIMINAR_ROJO_V5
(function () {
  const id = 'forzarTextoEliminarRojoV5';
  if (document.getElementById(id)) return;

  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    button.eliminar-estilo-final-v4,
    button.eliminar-estilo-final-v4:link,
    button.eliminar-estilo-final-v4:visited,
    button.eliminar-estilo-final-v4:focus,
    button.eliminar-estilo-final-v4:active,
    button.eliminar-estilo-final-v4:hover {
      color: #dc2626 !important;
    }
  `;
  document.head.appendChild(style);
})();
// FIN FORZAR_TEXTO_ELIMINAR_ROJO_V5


// ESTILO_ELIMINAR_SEDES_ROJO_V6
(function () {
  const id = 'estiloEliminarSedesRojoV6';
  if (!document.getElementById(id)) {
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      button[data-eliminar-sedes-rojo-v6="1"] {
        color: #dc2626 !important;
        background-color: #f8fafc !important;
        border-color: #cbd5e1 !important;
      }
      button[data-eliminar-sedes-rojo-v6="1"]:hover {
        color: #b91c1c !important;
        background-color: #fee2e2 !important;
        border-color: #fca5a5 !important;
      }
    `;
    document.head.appendChild(style);
  }

  function aplicar() {
    document.querySelectorAll('button').forEach(function (b) {
      if (b.textContent.trim().toLowerCase() === 'eliminar') {
        b.setAttribute('data-eliminar-sedes-rojo-v6', '1');
      }
    });
  }

  function iniciar() {
    aplicar();
    if (!window.__observerEliminarSedesRojoV6 && document.body) {
      window.__observerEliminarSedesRojoV6 = new MutationObserver(aplicar);
      window.__observerEliminarSedesRojoV6.observe(document.body, {
        childList: true,
        subtree: true
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
// FIN ESTILO_ELIMINAR_SEDES_ROJO_V6


// CORRECCION_SOLO_COLOR_TEXTO_ELIMINAR_V7
(function () {
  const id = 'correccionSoloColorTextoEliminarV7';
  if (document.getElementById(id)) return;

  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    button[data-eliminar-sedes-rojo-v6="1"],
    button.eliminar-estilo-final-v4,
    button.eliminar-letras-rojas-v3,
    button.btn-eliminar-neutro-v2 {
      color: #dc2626 !important;
    }
  `;
  document.head.appendChild(style);
})();
// FIN CORRECCION_SOLO_COLOR_TEXTO_ELIMINAR_V7


// UNIFORMAR_BOTONES_SEDES_V1
(function () {
  const id = 'uniformarBotonesSedesV1';
  if (document.getElementById(id)) return;

  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    #app button,
    main button,
    .content button {
      /* Los demás botones conservan su estilo original. */
    }

    button[data-sedes-uniformes-v1="1"] {
      box-sizing: border-box !important;
      width: 82px !important;
      min-width: 82px !important;
      height: 29px !important;
      min-height: 29px !important;
      padding: 0 6px !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      white-space: nowrap !important;
    }
  `;
  document.head.appendChild(style);

  function aplicar() {
    document.querySelectorAll('button').forEach(b => {
      const texto = b.textContent.trim().toLowerCase();
      if (texto === 'desactivar' || texto === 'eliminar') {
        b.setAttribute('data-sedes-uniformes-v1', '1');
      }
    });
  }

  aplicar();
  const observer = new MutationObserver(aplicar);
  observer.observe(document.body, { childList: true, subtree: true });
})();
// FIN UNIFORMAR_BOTONES_SEDES_V1


// ALINEAR_TABLAS_SEDES_V1
(function () {
  const id = 'alinearTablasSedesV1';
  if (document.getElementById(id)) return;

  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    table[data-tabla-sedes-ordenada-v1="1"] {
      width: 100%;
      table-layout: auto;
    }

    table[data-tabla-sedes-ordenada-v1="1"] th,
    table[data-tabla-sedes-ordenada-v1="1"] td {
      text-align: center !important;
      vertical-align: middle !important;
    }

    table[data-tabla-sedes-ordenada-v1="1"] td:has(button[data-sedes-uniformes-v1="1"]) {
      white-space: nowrap;
    }

    table[data-tabla-sedes-ordenada-v1="1"] td:has(button[data-sedes-uniformes-v1="1"]) button {
      margin: 2px 4px !important;
      vertical-align: middle !important;
    }
  `;
  document.head.appendChild(style);

  function ordenar() {
    document.querySelectorAll('table').forEach(tabla => {
      const botones = [...tabla.querySelectorAll('button')];
      const tieneAcciones = botones.some(b => {
        const t = b.textContent.trim().toLowerCase();
        return t === 'desactivar' || t === 'eliminar';
      });
      if (tieneAcciones) {
        tabla.setAttribute('data-tabla-sedes-ordenada-v1', '1');
      }
    });
  }

  ordenar();
  new MutationObserver(ordenar).observe(document.body, {
    childList: true,
    subtree: true
  });
})();
// FIN ALINEAR_TABLAS_SEDES_V1










// ESTILO_ELIMINAR_USUARIOS_FINAL_V4
(function () {
  const id = 'estiloEliminarUsuariosFinalV4';
  if (document.getElementById(id)) return;

  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    button[data-eliminar-usuarios-hover-v1="1"] {
      box-sizing: border-box !important;
      width: 82px !important;
      min-width: 82px !important;
      height: 29px !important;
      min-height: 29px !important;
      padding: 0 8px !important;
      font-size: 11px !important;
      line-height: normal !important;
      background: #f1f5f9 !important;
      background-color: #f1f5f9 !important;
      color: #334155 !important;
      border: 1px solid #cbd5e1 !important;
      border-radius: 7px !important;
      box-shadow: none !important;
      transition: background-color .15s ease, border-color .15s ease, color .15s ease;
    }

    button[data-eliminar-usuarios-hover-v1="1"]:hover {
      background: #fee2e2 !important;
      background-color: #fee2e2 !important;
      color: #b91c1c !important;
      border-color: #fca5a5 !important;
    }
  `;
  document.head.appendChild(style);
})();
// FIN ESTILO_ELIMINAR_USUARIOS_FINAL_V4


// ESTILO_REAL_BOTON_USER_DELETE_V5
(function () {
  const id = 'estiloRealBotonUserDeleteV5';
  if (document.getElementById(id)) return;

  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    #usersTable button[data-user-delete] {
      background: #f1f5f9 !important;
      background-color: #f1f5f9 !important;
      color: #334155 !important;
      border: 1px solid #cbd5e1 !important;
      border-radius: 7px !important;
      width: 82px !important;
      min-width: 82px !important;
      height: 29px !important;
      min-height: 29px !important;
      padding: 0 8px !important;
      font-size: 11px !important;
      line-height: normal !important;
      font-weight: 500 !important;
      box-shadow: none !important;
      transition: background-color .15s ease, color .15s ease, border-color .15s ease !important;
    }

    #usersTable button[data-user-delete]:hover {
      background: #fee2e2 !important;
      background-color: #fee2e2 !important;
      color: #b91c1c !important;
      border-color: #fca5a5 !important;
      box-shadow: none !important;
      transform: none !important;
    }

    #usersTable button[data-user-delete]:active {
      background: #fecaca !important;
      color: #991b1b !important;
    }
  `;
  document.head.appendChild(style);
})();
// FIN ESTILO_REAL_BOTON_USER_DELETE_V5



// CAMBIO_PASSWORD_PANEL_AUTOMATICO_V1
(function () {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    let pendingPasswordToken = '';

    function showPasswordChange() {
        let box = document.getElementById('mandatoryPasswordBox');

        if (!box) {
            box = document.createElement('div');
            box.id = 'mandatoryPasswordBox';
            box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#f1f5f9;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Arial,sans-serif';

            box.innerHTML = `
              <form id="mandatoryPasswordForm" style="background:white;padding:28px;border-radius:14px;width:100%;max-width:420px;box-shadow:0 8px 30px #0002">
                <h2 style="color:#12345A;margin-top:0">Actualiza tu contraseña</h2>
                <p>Por seguridad, debes cambiar tu contraseña antes de ingresar al panel.</p>
                <label style="display:block;margin:16px 0">Contraseña actual
                  <input id="mandatoryCurrentPassword" type="password" required autocomplete="current-password" style="display:block;width:100%;box-sizing:border-box;padding:12px;margin-top:6px">
                </label>
                <label style="display:block;margin:16px 0">Nueva contraseña
                  <input id="mandatoryNewPassword" type="password" required minlength="8" maxlength="128" autocomplete="new-password" style="display:block;width:100%;box-sizing:border-box;padding:12px;margin-top:6px">
                </label>
                <label style="display:block;margin:16px 0">Confirma la nueva contraseña
                  <input id="mandatoryConfirmPassword" type="password" required minlength="8" maxlength="128" autocomplete="new-password" style="display:block;width:100%;box-sizing:border-box;padding:12px;margin-top:6px">
                </label>
                <p id="mandatoryPasswordError" style="color:#b91c1c"></p>
                <button type="submit" style="width:100%;padding:13px;background:#12345A;color:white;border:0;border-radius:8px;font-weight:bold">Guardar contraseña e ingresar</button>
              </form>`;

            document.body.appendChild(box);

            document.getElementById('mandatoryPasswordForm').onsubmit = async function (e) {
                e.preventDefault();

                const currentPassword = document.getElementById('mandatoryCurrentPassword').value;
                const newPassword = document.getElementById('mandatoryNewPassword').value;
                const confirmPassword = document.getElementById('mandatoryConfirmPassword').value;
                const errorBox = document.getElementById('mandatoryPasswordError');
                const button = e.submitter || this.querySelector('button[type="submit"]');

                errorBox.textContent = '';

                if (newPassword.length < 8 || newPassword.length > 128) {
                    errorBox.textContent = 'La nueva contraseña debe tener entre 8 y 128 caracteres.';
                    return;
                }

                if (newPassword !== confirmPassword) {
                    errorBox.textContent = 'Las contraseñas nuevas no coinciden.';
                    return;
                }

                button.disabled = true;
                button.textContent = 'Guardando...';

                try {
                    const response = await fetch(S.base.replace(/\/$/, '') + '/api/auth/change-password', {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer ' + pendingPasswordToken
                        },
                        body: JSON.stringify({ currentPassword, newPassword })
                    });

                    const raw = await response.text();
                    let data = {};
                    try { data = raw ? JSON.parse(raw) : {}; }
                    catch (_) { data = { message: raw }; }

                    if (!response.ok) {
                        throw new Error(data.error || data.message || 'No se pudo cambiar la contraseña.');
                    }

                    S.token = pendingPasswordToken;
                    S.user.debeCambiarPassword = false;
                    S.user.debe_cambiar_password = false;

                    sessionStorage.setItem('panel_auth_session_v1', JSON.stringify({
                        token: S.token,
                        user: S.user,
                        base: S.base
                    }));

                    box.remove();
                    $('login').classList.add('hidden');
                    $('shell').classList.remove('hidden');
                    $('userLabel').textContent = `${val(S.user,'nombre_completo','nombre','cedula')} · ${val(S.user,'rol_nombre','rol','rol_id')}`;
                    $('sessionInfo').textContent = JSON.stringify({
                        usuario: S.user,
                        base: S.base,
                        rutas: Object.fromEntries(Object.entries(S.routes).map(([k,v]) => [k,{method:v.method,path:v.path}]))
                    }, null, 2);

                    if ($('assistDate')) $('assistDate').value = colombiaToday();

                    await refreshAll();
                } catch (err) {
                    errorBox.textContent = err.message;
                    button.disabled = false;
                    button.textContent = 'Guardar contraseña e ingresar';
                }
            };
        }

        box.style.display = 'flex';
        $('login').classList.add('hidden');
    }

    loginForm.onsubmit = async function (e) {
        e.preventDefault();
        S.apiPermissionsToken = null;
        S.base = 'https://asistencias-backend-production-813270db.up.railway.app'; apiBase.value = 'https://asistencias-backend-production-813270db.up.railway.app';
        $('loginError').textContent = 'Autenticando...';

        try {
            const d = await api('login', {
                cedula: $('cedula').value.trim(),
                password: $('password').value
            });

            const token = d.token || d.accessToken || d.access_token || d.jwt || d.data?.token || '';
            const user = d.user || d.usuario || d.data?.user || d.data?.usuario || {};

            if (!token) throw new Error('El servidor no devolvió un token válido.');

            if (user.debeCambiarPassword === true || user.debe_cambiar_password === true) {
                pendingPasswordToken = token;
                S.user = user;
                showPasswordChange();
                return;
            }

            S.token = token;
            S.user = user;

            sessionStorage.setItem('panel_auth_session_v1', JSON.stringify({
                token: S.token,
                user: S.user,
                base: S.base
            }));

            $('login').classList.add('hidden');
            $('shell').classList.remove('hidden');
            $('userLabel').textContent = `${val(S.user,'nombre_completo','nombre','cedula')} · ${val(S.user,'rol_nombre','rol','rol_id')}`;
            $('sessionInfo').textContent = JSON.stringify({
                usuario: S.user,
                base: S.base,
                rutas: Object.fromEntries(Object.entries(S.routes).map(([k,v]) => [k,{method:v.method,path:v.path}]))
            }, null, 2);

            if ($('assistDate')) $('assistDate').value = colombiaToday();
            await refreshAll();

        } catch (err) {
            $('loginError').textContent = err.message + ' — revisa URL, CORS y credenciales.';
        }
    };
})();
// OJITO_CAMBIO_PASSWORD_V2
(function () {
  function instalarOjitos() {
    document.querySelectorAll('input[type="password"]').forEach(function (input) {
      if (input.dataset.ojitoInstalado === '1') return;

      var contenedor = document.createElement('span');
      contenedor.className = 'campo-password-con-ojito';
      contenedor.style.cssText = 'position:relative;display:block;width:100%;min-width:0;';

      input.parentNode.insertBefore(contenedor, input);
      contenedor.appendChild(input);
      input.dataset.ojitoInstalado = '1';
      input.style.boxSizing = 'border-box';
      input.style.width = '100%';
      input.style.paddingRight = '44px';

      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'ojito-password';
      boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
      boton.title = 'Mostrar contraseña';
      boton.setAttribute('aria-label', 'Mostrar contraseña');
      boton.style.cssText = 'position:absolute!important;right:7px!important;top:50%!important;bottom:auto!important;transform:translateY(-50%)!important;margin:0!important;box-sizing:border-box!important;width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;padding:0!important;border:1px solid #168dbd!important;background:#087fb8!important;color:#fff!important;border-radius:8px!important;display:flex!important;align-items:center!important;justify-content:center!important;cursor:pointer!important;z-index:20!important;line-height:1!important;box-shadow:none!important;';
      boton.querySelector('svg').style.cssText = 'width:16px;height:16px;display:block;flex:none;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;';

      boton.addEventListener('click', function () {
        var mostrar = input.type === 'password';
        input.type = mostrar ? 'text' : 'password';
        boton.innerHTML = mostrar
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.8"/><path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8"/></svg>'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
        var svg = boton.querySelector('svg');
        svg.style.cssText = 'width:16px;height:16px;display:block;flex:none;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;';
        boton.title = mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña';
        boton.setAttribute('aria-label', boton.title);
      });

      contenedor.appendChild(boton);
    });
  }

  instalarOjitos();
  new MutationObserver(instalarOjitos).observe(document.body, {
    childList: true,
    subtree: true
  });
})();

// FIN OJITO_CAMBIO_PASSWORD_V2


// KIT_CARGA_SIN_SPINNER_EN_REFRESCOS_V1




let kitDashboardCache=[];
let kitDashboardLoaded=false;
let kitDashboardLoading=false;
function kitDashboardDriverName(driver){return String(driver.nombre_completo||driver.nombre||driver.usuario_nombre||'Conductor sin nombre');}
function kitDashboardRender(){
 const search=String(document.getElementById('kitDashboardSearch')?.value||'').trim().toLocaleLowerCase('es-CO');
 const box=document.getElementById('kitDashboardDrivers');
 if(!box)return;
 const rows=kitDashboardCache.filter(x=>!search||x.name.toLocaleLowerCase('es-CO').includes(search)||x.resources.some(r=>r.name.toLocaleLowerCase('es-CO').includes(search)));
 box.innerHTML=rows.length?rows.map(x=>{
  const lines=x.resources.map(r=>'<div class="kit-resource-line"><div><div class="kit-resource-name">'+esc(r.name)+'</div><div class="kit-resource-meta">'+esc(r.detail)+'</div></div><span class="kit-resource-state '+(r.busy?'busy':'free')+'">'+(r.busy?'EN USO':'DISPONIBLE')+'</span></div>').join('');
  return '<article class="kit-driver-card"><header class="kit-driver-card-head"><strong>'+esc(x.name)+'</strong><div class="kit-driver-counts"><span class="free">'+x.available+' disponibles</span><span class="busy">'+x.occupied+' en uso</span></div></header><div class="kit-driver-resources">'+(lines||'<div class="kit-dashboard-empty">No tiene recursos KIT asignados.</div>')+'</div></article>';
 }).join(''):'<div class="kit-dashboard-empty">No hay conductores o recursos que coincidan con la búsqueda.</div>';
}
async function kitDashboardLoad(options={}){
 const summary=document.getElementById('kitDashboardSummary');
 const box=document.getElementById('kitDashboardDrivers');
 const refresh=document.getElementById('kitDashboardRefresh');
 if(!summary||!box||kitDashboardLoading)return;
 if(!Array.isArray(S.drivers)||!S.drivers.length){summary.innerHTML='<div class="kit-dashboard-error">No hay conductores cargados para consultar.</div>';return;}
 const drivers=S.drivers.filter(d=>d&&d.id!=null);
 const driverCounter=document.getElementById('kitToggleDrivers');
 if(driverCounter)driverCounter.textContent=String(drivers.length);
 if(refresh)refresh.disabled=true;
 // Mantener los últimos totales visibles mientras se actualizan los inventarios.
 if(!kitDashboardCache.length&&!options.background)summary.innerHTML='<div class="kit-dashboard-loading">Consultando inventario real de los conductores…</div>';
 if(!kitDashboardCache.length)box.innerHTML='';
 kitDashboardLoading=true;
 const results=await Promise.allSettled(drivers.map(d=>kitApi('/api/admin/kit/conductores/'+encodeURIComponent(d.id))));
 let totalAvailable=0,totalOccupied=0,totalAssigned=0,success=0;
 const records=[];
 results.forEach((result,index)=>{
  if(result.status!=='fulfilled')return;
  success++;
  const driver=drivers[index],data=result.value||{};
  const units=Array.isArray(data.unidades)?data.unidades:[];
  const extras=Array.isArray(data.adicionales)?data.adicionales:[];
  const resources=[];
  units.forEach(u=>{
   const state=String(u.unidad_estado||'').toUpperCase();
   if(state==='INACTIVA')return;
   const busy=state==='OCUPADA';
   const name=String(u.herramienta||'Recurso sin nombre');
   const unit=u.numero_unidad!=null?'Unidad '+u.numero_unidad:'Unidad sin número';
   const tech=u.tecnico_nombre?' · Técnico: '+u.tecnico_nombre:'';
   const assist=u.asistencia_estado?' · Asistencia: '+String(u.asistencia_estado).replace(/_/g,' '):'';
   resources.push({name,busy,detail:unit+tech+assist});
   if(busy)totalOccupied++;else if(state==='DISPONIBLE')totalAvailable++;
   totalAssigned++;
  });
  extras.forEach(x=>{
   if(String(x.asignacion_estado||'').toUpperCase()!=='ACTIVO')return;
   const qty=Math.max(1,Number(x.cantidad)||1);
   const name=String(x.herramienta||'Recurso adicional');
   const tech=x.tecnico_nombre?' · Técnico: '+x.tecnico_nombre:'';
   const assist=x.asistencia_estado?' · Asistencia: '+String(x.asistencia_estado).replace(/_/g,' '):'';
   resources.push({name,busy:true,detail:qty+' unidad(es) · Recurso adicional'+tech+assist});
   totalOccupied+=qty;totalAssigned+=qty;
  });
  records.push({name:kitDashboardDriverName(driver),resources,available:resources.filter(r=>!r.busy).length,occupied:resources.filter(r=>r.busy).length});
 });
 kitDashboardCache=records;
 kitDashboardLoaded=true;
 kitDashboardLoading=false;
 if(refresh)refresh.disabled=false;
 if(!success){kitDashboardLoading=false;if(refresh)refresh.disabled=false;if(!kitDashboardCache.length)summary.innerHTML='<div class="kit-dashboard-error">No fue posible consultar los inventarios. Verifica tu conexión o permisos e inténtalo de nuevo.</div>';return;}
 const errors=drivers.length-success;
 const toggleValues={kitToggleDrivers:success,kitToggleAvailable:totalAvailable,kitToggleOccupied:totalOccupied};
 Object.entries(toggleValues).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.textContent=String(value);});
 summary.innerHTML='<div class="kit-dash-kpi"><span>Unidades consultadas</span><strong>'+totalAssigned+'</strong></div><div class="kit-dash-kpi available"><span>Disponibles</span><strong>'+totalAvailable+'</strong></div><div class="kit-dash-kpi occupied"><span>En uso</span><strong>'+totalOccupied+'</strong></div><div class="kit-dash-kpi"><span>Conductores consultados</span><strong>'+success+'</strong></div>'+(errors?'<div class="kit-dashboard-error" style="grid-column:1/-1">'+errors+' conductor(es) no pudieron consultarse; los totales corresponden solo a consultas exitosas.</div>':'');
 kitDashboardRender();
}
const dashboardAccordionItems=[
 {toggle:'driverPerformanceToggle',content:'driverPerformanceContent',label:'driverPerformanceToggleLabel',open:'Ocultar estadísticas',closed:'Ver estadísticas',after:()=>renderDriverPerformanceDashboard()},
 {toggle:'kitDashboardToggle',content:'kitDashboardContent',label:'kitDashboardToggleLabel',open:'Ocultar inventario',closed:'Explorar inventario',after:()=>{if(!kitDashboardLoaded)kitDashboardLoad();}},
 {toggle:'driverStatusToggle',content:'driverStatusContent',label:'driverStatusToggleLabel',open:'Ocultar conductores',closed:'Ver conductores',after:()=>renderDashboardDrivers()},
 {toggle:'overdueAssistancesToggle',content:'overdueAssistancesContent',label:'overdueAssistancesToggleLabel',open:'Ocultar asistencias',closed:'Ver asistencias',after:()=>renderOverdueAssistances()}
];
dashboardAccordionItems.forEach(item=>{
 const button=document.getElementById(item.toggle);
 if(!button||button.dataset.accordionBound==='1')return;
 button.dataset.accordionBound='1';
 button.addEventListener('click',event=>{
  event.preventDefault();
  event.stopPropagation();
  const content=document.getElementById(item.content);
  if(!content)return;
  const opening=button.getAttribute('aria-expanded')!=='true';
  dashboardAccordionItems.forEach(other=>{
   const panel=document.getElementById(other.content);
   const trigger=document.getElementById(other.toggle);
   const label=document.getElementById(other.label);
   const active=other===item&&opening;
   if(panel){
    panel.hidden=!active;
    panel.style.removeProperty('display');
   }
   if(trigger)trigger.setAttribute('aria-expanded',String(active));
   if(label)label.innerHTML=(active?other.open:other.closed)+' <b>'+(active?'⌃':'⌄')+'</b>';
  });
  if(opening){
   try{item.after();}catch(error){console.error('Error actualizando '+item.toggle,error);}
  }
 },true);
});
document.addEventListener('click',event=>{
 const target=event.target instanceof Element?event.target:null;
 if(target?.closest('#kitDashboardRefresh'))kitDashboardLoad();
});
document.addEventListener('input',event=>{if(event.target.id==='kitDashboardSearch')kitDashboardRender();});



// ESTILO_BOTONES_USUARIOS_GRIS_V1
(function () {
  const id = 'estiloBotonesUsuariosGrisV1';
  if (document.getElementById(id)) return;
  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    #usersTable button[data-user-edit],
    #usersTable button[data-user-reset] {
      background: #f1f5f9 !important;
      background-color: #f1f5f9 !important;
      color: #334155 !important;
      border: 1px solid #cbd5e1 !important;
      box-shadow: none !important;
    }
    #usersTable button[data-user-edit]:hover,
    #usersTable button[data-user-reset]:hover {
      background: #e2e8f0 !important;
      background-color: #e2e8f0 !important;
      color: #334155 !important;
      border-color: #94a3b8 !important;
      box-shadow: none !important;
      transform: none !important;
    }
    #usersTable button[data-user-edit]:active,
    #usersTable button[data-user-reset]:active {
      background: #cbd5e1 !important;
      background-color: #cbd5e1 !important;
      color: #1e293b !important;
    }
  `;
  document.head.appendChild(style);
})();
// FIN ESTILO_BOTONES_USUARIOS_GRIS_V1


// HOVER_VERDE_MENTA_BOTONES_USUARIOS_V1
(function () {
  const id = 'hoverVerdeMentaBotonesUsuariosV1';
  if (document.getElementById(id)) return;
  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    #usersTable button[data-user-edit]:hover,
    #usersTable button[data-user-reset]:hover {
      background: #d1fae5 !important;
      background-color: #d1fae5 !important;
      color: #065f46 !important;
      border-color: #a7f3d0 !important;
      box-shadow: none !important;
      transform: none !important;
    }
    #usersTable button[data-user-edit]:active,
    #usersTable button[data-user-reset]:active {
      background: #a7f3d0 !important;
      background-color: #a7f3d0 !important;
      color: #064e3b !important;
      border-color: #6ee7b7 !important;
    }
  `;
  document.head.appendChild(style);
})();
// FIN HOVER_VERDE_MENTA_BOTONES_USUARIOS_V1

// CIERRE_AUTOMATICO_POR_INACTIVIDAD_15_MIN_V1
(function () {
  'use strict';
  const LIMITE_INACTIVIDAD_MS = 15 * 60 * 1000;
  let ultimaActividad = Date.now();
  let sesionActivaAnterior = Boolean(S.token);
  let ultimoMovimientoPuntero = 0;

  function registrarActividad(event) {
    if (!S.token) return;
    if (event.type === 'pointermove') {
      const ahora = Date.now();
      if (ahora - ultimoMovimientoPuntero < 10000) return;
      ultimoMovimientoPuntero = ahora;
    }
    ultimaActividad = Date.now();
  }

  function cerrarPorInactividad() {
    stopRealtime();
    S.token = '';
    S.user = null;
    S.apiPermissionsToken = null;
    sessionStorage.removeItem('panel_auth_session_v1');
    $('shell')?.classList.add('hidden');
    $('login')?.classList.remove('hidden');
    if ($('password')) $('password').value = '';
    if ($('loginError')) {
      $('loginError').textContent = 'Sesión cerrada automáticamente por 15 minutos sin actividad. Inicia sesión nuevamente.';
    }
    sesionActivaAnterior = false;
  }

  ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel', 'scroll', 'click'].forEach(tipo => {
    document.addEventListener(tipo, registrarActividad, { capture: true, passive: true });
  });

  setInterval(() => {
    const sesionActiva = Boolean(S.token);
    if (sesionActiva && !sesionActivaAnterior) {
      ultimaActividad = Date.now();
    }
    sesionActivaAnterior = sesionActiva;
    if (sesionActiva && Date.now() - ultimaActividad >= LIMITE_INACTIVIDAD_MS) {
      cerrarPorInactividad();
    }
  }, 5000);
})();
// FIN CIERRE_AUTOMATICO_POR_INACTIVIDAD_15_MIN_V1

