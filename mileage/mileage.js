// Mileage tab: home + head office + all stores, 3 commute routes, trip builder, mileage log.
// Data (STORES, DIST, MINS, ROUTES) comes from mileage/data.js — road distances precomputed with OSRM.
(function(){
const CSS=`
#mileage-panel .mi{display:grid;grid-template-columns:380px 1fr;min-height:72vh}
#mileage-panel .mi-rail{padding:18px 20px;border-right:1px solid #eee;display:flex;flex-direction:column;gap:20px;max-height:78vh;overflow-y:auto}
#mileage-panel #mileageMap{height:78vh;width:100%}
#mileage-panel h3{font-size:.72rem;text-transform:uppercase;letter-spacing:.6px;color:#888;font-weight:700;margin-bottom:8px}
#mileage-panel .mi-note{font-size:.75rem;color:#888;margin-top:6px;line-height:1.4}
#mileage-panel .mi-route{display:grid;grid-template-columns:auto 1fr auto;gap:2px 10px;align-items:center;width:100%;text-align:left;background:#fff;border:1px solid #e3e3e3;border-radius:8px;padding:9px 12px;margin-bottom:6px;cursor:pointer;font:inherit;color:#1a1a2e}
#mileage-panel .mi-route:hover{border-color:#9fa8da}
#mileage-panel .mi-route.on{border-color:var(--rc);box-shadow:inset 4px 0 0 var(--rc)}
#mileage-panel .mi-sw{width:12px;height:12px;border-radius:50%;background:var(--rc)}
#mileage-panel .mi-route b{font-size:.92rem}
#mileage-panel .mi-km{font-weight:700;font-size:1.05rem;text-align:right;font-variant-numeric:tabular-nums;color:#1a237e}
#mileage-panel .mi-km small{display:block;font-size:.7rem;color:#888;font-weight:400}
#mileage-panel .mi-via{grid-column:2/4;font-size:.78rem;color:#666}
#mileage-panel label.mi-lbl{font-size:.7rem;text-transform:uppercase;color:#888;font-weight:600;letter-spacing:.5px;display:block;margin-bottom:3px}
#mileage-panel input,#mileage-panel select{font:inherit;font-size:.85rem;padding:6px 9px;border:1px solid #ddd;border-radius:6px;background:#fff;width:100%;min-width:0}
#mileage-panel .mi-row{display:flex;gap:8px;align-items:end}
#mileage-panel .mi-row>*{flex:1;min-width:0}
#mileage-panel .mi-btn{flex:none;padding:7px 12px;border-radius:6px;border:1px solid #1a237e;background:#1a237e;color:#fff;font-size:.8rem;font-weight:600;cursor:pointer;white-space:nowrap}
#mileage-panel .mi-btn.ghost{background:#fff;color:#1a237e}
#mileage-panel .mi-btn.sm{padding:4px 9px;font-size:.75rem}
#mileage-panel .mi-search{position:relative}
#mileage-panel .mi-results{position:absolute;z-index:1000;left:0;right:0;top:100%;margin-top:4px;background:#fff;border:1px solid #ddd;border-radius:8px;max-height:280px;overflow:auto;box-shadow:0 8px 24px rgba(0,0,0,.15)}
#mileage-panel .mi-results button{display:flex;gap:10px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #f0f0f0;padding:7px 10px;font:inherit;font-size:.85rem;cursor:pointer;color:#1a1a2e}
#mileage-panel .mi-results button:hover,#mileage-panel .mi-results button.on{background:#f5f7ff}
#mileage-panel .mi-results small{display:block;color:#888}
#mileage-panel .mi-dot{width:10px;height:10px;border-radius:50%;flex:none;margin-top:5px;display:inline-block}
#mileage-panel .mi-dot.l{background:#8a1c3c}#mileage-panel .mi-dot.c{background:#2e7d32}#mileage-panel .mi-dot.h{background:#0b5a7a}#mileage-panel .mi-dot.o{background:#1a1a2e;border-radius:2px}
#mileage-panel .mi-legs{border:1px solid #e3e3e3;border-radius:8px;overflow:hidden;margin-top:10px}
#mileage-panel .mi-stop{display:flex;gap:10px;align-items:flex-start;padding:7px 10px;font-size:.85rem}
#mileage-panel .mi-stop .n{font-weight:700;font-size:.75rem;line-height:20px;width:20px;height:20px;border-radius:50%;background:#1a237e;color:#fff;text-align:center;flex:none}
#mileage-panel .mi-stop[draggable]{cursor:grab}#mileage-panel .mi-stop.dragging{opacity:.4}#mileage-panel .mi-stop.drop{box-shadow:inset 0 2px 0 #1a237e}
#mileage-panel .mi-grip{color:#bbb;font-size:.8rem;line-height:20px;letter-spacing:-2px;user-select:none}
#mileage-panel .mi-mv{display:flex;flex-direction:column;flex:none}#mileage-panel .mi-mv .mi-x{font-size:.6rem;padding:1px 4px}#mileage-panel .mi-x:disabled{opacity:.25;cursor:default}
#mileage-panel .mi-stop .nm{flex:1;min-width:0}#mileage-panel .mi-stop small{display:block;color:#888}
#mileage-panel .mi-x{background:none;border:0;color:#999;cursor:pointer;font-size:1.1rem;line-height:1;padding:0 4px}
#mileage-panel .mi-leg{display:flex;gap:8px;align-items:center;padding:5px 10px 5px 40px;background:#f8f9fc;border-block:1px solid #eee;font-size:.78rem;color:#777}
#mileage-panel .mi-leg select{width:auto;padding:2px 6px;font-size:.78rem}
#mileage-panel .mi-leg input{width:72px;padding:2px 6px;text-align:right;font-variant-numeric:tabular-nums}
#mileage-panel .mi-leg input.edited{border-color:#e65100;background:#fff8f0}
#mileage-panel .mi-total{display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;gap:10px;flex-wrap:wrap}
#mileage-panel .mi-big{font-size:1.8rem;font-weight:700;color:#1a237e;font-variant-numeric:tabular-nums}
#mileage-panel .mi-big small{font-size:.9rem;color:#888;font-weight:400}
#mileage-panel .mi-chk{display:flex;gap:6px;align-items:center;font-size:.85rem;color:#444}
#mileage-panel .mi-chk input{width:auto}
#mileage-panel .mi-empty{padding:12px;color:#888;font-size:.82rem;background:#f8f9fc}
#mileage-panel .mi-tbl{border:1px solid #eee;border-radius:8px;overflow-x:auto}
#mileage-panel .mi-tbl table{font-size:.8rem}
#mileage-panel .mi-tbl td,#mileage-panel .mi-tbl th{padding:6px 8px;cursor:default;white-space:normal}
#mileage-panel .r{text-align:right;font-variant-numeric:tabular-nums}
#mileage-panel .mi-legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:.8rem;color:#555}
#mileage-panel .mi-legend span{display:inline-flex;gap:6px;align-items:center}
#mileage-panel .mi-legend .mi-dot{margin:0}
.mi-pop b{font-size:.95rem;color:#1a237e}.mi-pop .meta{color:#888;font-size:.75rem;margin:2px 0 8px}
.mi-pop .d{display:grid;grid-template-columns:auto auto;gap:2px 12px;margin-bottom:8px;font-size:.8rem}
.mi-pop .d span:nth-child(even){text-align:right;font-weight:600}
.mi-pop button{margin-top:2px;padding:4px 10px;border-radius:6px;border:1px solid #1a237e;background:#1a237e;color:#fff;font-size:.75rem;font-weight:600;cursor:pointer}
.mi-pin{display:flex;align-items:center;justify-content:center;font:700 11px 'Segoe UI',Arial,sans-serif;color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)}
.mi-pin.home{background:#0b5a7a;border-radius:50%}.mi-pin.ho{background:#1a1a2e;border-radius:3px}
.mi-seq{background:#1a237e;color:#fff;border-radius:50%;font:700 11px/18px 'Segoe UI',Arial,sans-serif;text-align:center;width:18px;height:18px;border:2px solid #fff}
.mi-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:#1a1a2e;color:#fff;padding:8px 14px;border-radius:6px;font-size:.85rem;z-index:3000}
@media(max-width:900px){#mileage-panel .mi{grid-template-columns:1fr}#mileage-panel #mileageMap{height:55vh;grid-row:1}#mileage-panel .mi-rail{max-height:none;border-right:0}}
`;
const HTML=`<div class="mi">
<div class="mi-rail">
  <section><h3>Home → Head Office (one way)</h3><div id="miRoutes"></div>
    <p class="mi-note">Times are without traffic. Click a route to show it alone; click again to show all three.</p></section>
  <section><h3>Build a trip</h3>
    <div class="mi-search"><label class="mi-lbl" for="miQ">Add a stop: store #, name, city or street</label>
      <input id="miQ" autocomplete="off" placeholder="e.g. 112, Cloverdale, Kingsway"><div class="mi-results" id="miResults" style="display:none"></div></div>
    <div class="mi-row" style="margin-top:8px"><button class="mi-btn sm" id="miNewHO" title="Start a new trip: Home, then Head Office, then add stores">New trip: Home → Head Office</button><button class="mi-btn ghost sm" id="miClear">New trip from Home</button></div>
    <div class="mi-row" style="margin-top:8px"><div><label class="mi-lbl" for="miUsual">My usual route to Head Office</label><select id="miUsual"><option value="">Fastest</option><option value="r1">Route 1 · Alex Fraser</option><option value="r2">Route 2 · Massey Tunnel</option><option value="r3">Route 3 · Hwy 1</option></select></div></div>
    <div class="mi-row" style="margin-top:8px"><button class="mi-btn ghost sm" id="miAddHome">+ Home</button><button class="mi-btn ghost sm" id="miAddHO">+ Head Office</button><span></span></div>
    <div class="mi-legs" id="miLegs"></div>
    <div class="mi-total"><div><div class="mi-big" id="miTot">0.0 <small>km</small></div><div class="mi-note" id="miTotm"></div></div>
      <label class="mi-chk"><input type="checkbox" id="miRt"> Return to start</label></div>
    <div class="mi-row" style="margin-top:10px"><div><label class="mi-lbl" for="miDate">Date</label><input type="date" id="miDate"></div>
      <div><label class="mi-lbl" for="miPurp">Purpose</label><input id="miPurp" placeholder="Store visits"></div></div>
    <div class="mi-row" style="margin-top:8px"><span></span><button class="mi-btn" id="miSave">Save to log</button></div></section>
  <section><h3>Mileage log</h3>
    <div class="mi-row" style="margin-bottom:8px"><div><label class="mi-lbl" for="miRate">Rate $/km (optional)</label><input id="miRate" type="number" step="0.01" min="0" placeholder="0.00"></div>
      <button class="mi-btn ghost" id="miCopy">Copy for spreadsheet</button></div>
    <div class="mi-tbl"><table><thead><tr><th>Date</th><th>Route</th><th class="r">km</th><th></th></tr></thead><tbody id="miLog"></tbody>
      <tfoot><tr><th colspan="2">Total</th><th class="r" id="miLogTot">0.0</th><th></th></tr></tfoot></table></div>
    <p class="mi-note">The log is saved in this browser only. Copy it into your spreadsheet or expense form regularly.</p></section>
  <section><h3>Map key</h3>
    <div class="mi-legend"><span><i class="mi-dot l"></i>BC Liquor Store</span><span><i class="mi-dot c"></i>BC Cannabis Store</span><span><i class="mi-dot h"></i>Home</span><span><i class="mi-dot o"></i>Head Office</span></div>
    <div class="mi-row" style="margin-top:8px"><label class="mi-chk"><input type="checkbox" id="miShowL" checked> Liquor</label><label class="mi-chk"><input type="checkbox" id="miShowC" checked> Cannabis</label></div>
    <p class="mi-note">Distances are fastest road routes from OpenStreetMap, computed Oct 2026. Any leg can be overwritten with your odometer reading.</p></section>
</div>
<div id="mileageMap"></div></div>`;

const $=s=>document.querySelector(s);
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RC={r1:'#1d63c9',r2:'#c77b00',r3:'#0f8a5f'};
const ROUTEDEF={
  r1:{name:'Route 1 · Alex Fraser',via:'99 → 91 → Queensborough Br → Marine Way → Boundary Rd'},
  r2:{name:'Route 2 · Massey Tunnel',via:'99 → Tunnel → Knight St Br → Marine Dr → Boundary Rd'},
  r3:{name:'Route 3 · Hwy 1',via:'152 St → Hwy 1 (Port Mann) → Willingdon'},
};
let usual='',mmap,PLACES,trip,log,routeSel,routeLines={},layers,seqLayer;

function init(){
  if(mmap){mmap.invalidateSize();return}
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  $('#mileage-panel').innerHTML=HTML;
  const HOME=window.MI_HOME;
  const HO={id:1,name:'BCLDB Head Office',sub:'3383 Gilmore Way, Burnaby',lat:49.2541714,lng:-123.0113407,t:'o'};
  PLACES=[HOME,HO,...STORES.map((s,i)=>({id:i+2,num:s[0],name:s[1],sub:`${s[3]}, ${s[2]}`,t:s[4],lat:s[5],lng:s[6],phone:s[7]}))];

  mmap=L.map('mileageMap').setView([49.16,-122.9],10);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap',maxZoom:18}).addTo(mmap);
  layers={l:L.layerGroup().addTo(mmap),c:L.layerGroup().addTo(mmap)};
  seqLayer=L.layerGroup().addTo(mmap);
  PLACES.slice(2).forEach(p=>L.circleMarker([p.lat,p.lng],{radius:6,color:'#fff',weight:1.5,fillColor:p.t==='l'?'#8a1c3c':'#2e7d32',fillOpacity:.95})
    .bindPopup(()=>popup(p)).bindTooltip(label(p),{direction:'top',offset:[0,-4]}).addTo(layers[p.t]));
  const icon=(c,t,s)=>L.divIcon({className:'',html:`<div class="mi-pin ${c}" style="width:${s}px;height:${s}px">${t}</div>`,iconSize:[s,s],iconAnchor:[s/2,s/2]});
  L.marker([HOME.lat,HOME.lng],{icon:icon('home','H',24),zIndexOffset:1000}).bindPopup(()=>popup(HOME)).addTo(mmap);
  L.marker([HO.lat,HO.lng],{icon:icon('ho','HO',26),zIndexOffset:1000}).bindPopup(()=>popup(HO)).addTo(mmap);
  mmap.on('popupopen',e=>{const el=e.popup.getElement(),b=el.querySelector('[data-add]'),v=el.querySelector('[data-viaho]');
    if(b)b.onclick=()=>{addStop(+b.dataset.add);mmap.closePopup()};
    if(v)v.onclick=()=>{trip={stops:[0,1,+v.dataset.viaho],legs:{},rt:true};renderTrip();toast('Trip: Home → Head Office → '+label(PLACES[+v.dataset.viaho])+' → Home');mmap.closePopup()}});
  $('#miShowL').onchange=e=>e.target.checked?layers.l.addTo(mmap):layers.l.remove();
  $('#miShowC').onchange=e=>e.target.checked?layers.c.addTo(mmap):layers.c.remove();

  routeSel=ls.get('mm_route',null);
  $('#miRoutes').addEventListener('click',e=>{const b=e.target.closest('.mi-route');if(!b)return;
    routeSel=routeSel===b.dataset.r?null:b.dataset.r;ls.set('mm_route',routeSel);renderRoutes();drawRoutes();
    mmap.fitBounds(routeSel?routeLines[routeSel].getBounds():L.featureGroup(Object.values(routeLines)).getBounds(),{padding:[30,30]})});

  usual=ls.get('mm_usual','');
  trip=ls.get('mm_trip',{stops:[0,1],legs:{},rt:true});
  $('#miLegs').addEventListener('click',e=>{
    const m=e.target.closest('[data-mv]');if(m){const[i,d]=m.dataset.mv.split(',').map(Number);moveStop(i,i+d);return}
    const d=e.target.closest('[data-del]');if(!d)return;trip.stops.splice(+d.dataset.del,1);trip.legs={};renderTrip()});
  let dragFrom=null;
  $('#miLegs').addEventListener('dragstart',e=>{const r=e.target.closest('.mi-stop[data-i]');if(!r)return;dragFrom=+r.dataset.i;r.classList.add('dragging');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',r.dataset.i)}catch(_){}});
  $('#miLegs').addEventListener('dragover',e=>{const r=e.target.closest('.mi-stop[data-i]');if(dragFrom==null||!r)return;e.preventDefault();
    document.querySelectorAll('#miLegs .drop').forEach(x=>x.classList.remove('drop'));r.classList.add('drop')});
  $('#miLegs').addEventListener('drop',e=>{const r=e.target.closest('.mi-stop[data-i]');if(dragFrom==null||!r)return;e.preventDefault();const to=+r.dataset.i,f=dragFrom;dragFrom=null;moveStop(f,to)});
  $('#miLegs').addEventListener('dragend',()=>{dragFrom=null;renderTrip()});
  $('#miLegs').addEventListener('change',e=>{
    const v=e.target.dataset.via,k=e.target.dataset.km;
    if(v!=null){(trip.legs[v]=trip.legs[v]||{}).via=e.target.value;delete trip.legs[v].km;renderTrip()}
    if(k!=null){const val=e.target.value.trim();(trip.legs[k]=trip.legs[k]||{}).km=val===''?null:(+val||0);renderTrip()}});
  $('#miRt').onchange=e=>{trip.rt=e.target.checked;renderTrip()};
  $('#miAddHome').onclick=()=>addStop(0);$('#miAddHO').onclick=()=>addStop(1);
  $('#miClear').onclick=()=>{trip={stops:[0],legs:{},rt:true};renderTrip()};
  $('#miNewHO').onclick=()=>{trip={stops:[0,1],legs:{},rt:true};renderTrip();toast('Trip started: Home → Head Office. Now add stores.');$('#miQ').focus()};
  $('#miUsual').value=usual;$('#miUsual').onchange=e=>{usual=e.target.value;ls.set('mm_usual',usual);renderTrip()};

  let hits=[],hi=0;
  const showHits=()=>{$('#miResults').style.display=hits.length?'block':'none';
    $('#miResults').innerHTML=hits.map((p,i)=>`<button class="${i===hi?'on':''}" data-pick="${p.id}"><i class="mi-dot ${p.t}"></i><span>${esc(label(p))}<small>${esc(p.sub)} · ${kmOf(0,p.id).toFixed(1)} km from home</small></span></button>`).join('')};
  const pick=id=>{addStop(id);$('#miQ').value='';$('#miResults').style.display='none';const p=PLACES[id];mmap.panTo([p.lat,p.lng]);$('#miQ').focus()};
  $('#miQ').addEventListener('input',()=>{const q=$('#miQ').value.trim().toLowerCase();if(!q){$('#miResults').style.display='none';return}
    const n=q.replace(/^#/,'');hits=PLACES.filter(p=>p.num===n||`${p.num||''} ${p.name} ${p.sub}`.toLowerCase().includes(q)).slice(0,30);
    hits.sort((a,b)=>(b.num===n)-(a.num===n));hi=0;showHits()});
  $('#miQ').addEventListener('keydown',e=>{if($('#miResults').style.display==='none')return;
    if(e.key==='ArrowDown'){hi=Math.min(hi+1,hits.length-1);showHits();e.preventDefault()}
    if(e.key==='ArrowUp'){hi=Math.max(hi-1,0);showHits();e.preventDefault()}
    if(e.key==='Enter'&&hits[hi]){pick(hits[hi].id);e.preventDefault()}
    if(e.key==='Escape')$('#miResults').style.display='none'});
  $('#miResults').addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b)pick(+b.dataset.pick)});
  document.addEventListener('click',e=>{if(!e.target.closest('.mi-search')&&$('#miResults'))$('#miResults').style.display='none'});

  log=ls.get('mm_log',[]);
  const d=new Date();$('#miDate').value=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
  $('#miRate').value=ls.get('mm_rate','');
  $('#miRate').oninput=()=>{ls.set('mm_rate',$('#miRate').value);renderLog()};
  $('#miSave').onclick=()=>{if(!pairs().length){toast('Add at least two stops first');return}
    log.unshift({date:$('#miDate').value,purpose:$('#miPurp').value.trim(),route:describe(),km:+totals().km.toFixed(1)});renderLog();toast('Saved to log')};
  $('#miLog').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){log.splice(+b.dataset.rm,1);renderLog()}});
  $('#miCopy').onclick=()=>{const rate=parseFloat($('#miRate').value)||0;
    const rows=[['Date','Purpose','Route','km',...(rate?['Amount']:[])],...log.slice().reverse().map(r=>[r.date,r.purpose,r.route,r.km.toFixed(1),...(rate?[(r.km*rate).toFixed(2)]:[])])];
    const txt=rows.map(r=>r.join('\t')).join('\n');
    navigator.clipboard.writeText(txt).then(()=>toast('Copied. Paste into Excel or Google Sheets.'),()=>toast('Copy failed. Select the log table and copy it instead.'))};

  renderRoutes();drawRoutes();renderTrip();renderLog();
  setTimeout(()=>{mmap.invalidateSize();mmap.fitBounds(L.featureGroup(Object.values(routeLines)).getBounds(),{padding:[30,30]})},50);
}

const label=p=>p.num?`#${p.num} ${p.name}`:p.name;
const kmOf=(a,b)=>DIST[a][b]/10, minOf=(a,b)=>MINS[a][b];
const isCommute=(a,b)=>(a===0&&b===1)||(a===1&&b===0);
function popup(p){
  return `<div class="mi-pop"><b>${esc(label(p))}</b><div class="meta">${p.t==='l'?'BC Liquor Store · ':p.t==='c'?'BC Cannabis Store · ':''}${esc(p.sub)}${p.phone?' · '+esc(p.phone):''}</div>
  ${p.id>1?`<div class="d"><span>From home</span><span>${kmOf(0,p.id).toFixed(1)} km · ${minOf(0,p.id)} min</span><span>From head office</span><span>${kmOf(1,p.id).toFixed(1)} km · ${minOf(1,p.id)} min</span><span>Home → HO → here → Home</span><span>${(commuteKm(usual)+kmOf(1,p.id)+kmOf(p.id,0)).toFixed(1)} km</span></div>`:''}
  <button data-add="${p.id}">Add to trip</button> <button data-viaho="${p.id}">Trip via Head Office</button></div>`;
}
function renderRoutes(){
  $('#miRoutes').innerHTML=Object.keys(ROUTES).map(k=>`<button class="mi-route${routeSel===k?' on':''}" style="--rc:${RC[k]}" data-r="${k}">
    <i class="mi-sw"></i><b>${ROUTEDEF[k].name}</b><span class="mi-km">${ROUTES[k].km.toFixed(1)} km<small>~${ROUTES[k].min} min</small></span><span class="mi-via">${ROUTEDEF[k].via}</span></button>`).join('');
}
function drawRoutes(){
  for(const k in ROUTES){
    if(routeLines[k])routeLines[k].remove();
    const on=!routeSel||routeSel===k;
    routeLines[k]=L.polyline(ROUTES[k].coords,{color:RC[k],weight:on?5:3,opacity:on?.9:.2}).addTo(mmap).bindTooltip(`${ROUTEDEF[k].name} · ${ROUTES[k].km} km`,{sticky:true});
    if(on)routeLines[k].bringToFront();
  }
}
const viaOf=o=>('via' in o)?o.via:usual;
const commuteKm=via=>ROUTES[via]?ROUTES[via].km:kmOf(0,1);
function legKm(i,a,b){const o=trip.legs[i]||{};if(o.km!=null&&o.km!=='')return +o.km;if(isCommute(a,b))return commuteKm(viaOf(o));return kmOf(a,b)}
function legMin(i,a,b){const o=trip.legs[i]||{},v=viaOf(o);if(isCommute(a,b)&&ROUTES[v])return ROUTES[v].min;return minOf(a,b)}
function pairs(){const s=trip.stops,p=[];for(let i=0;i<s.length-1;i++)p.push([i,s[i],s[i+1]]);
  if(trip.rt&&s.length>1&&s[s.length-1]!==s[0])p.push([s.length-1,s[s.length-1],s[0]]);return p}
function totals(){let km=0,mn=0;for(const[i,a,b]of pairs()){km+=legKm(i,a,b);mn+=legMin(i,a,b)}return{km,mn}}
function describe(){const s=trip.stops.map(id=>label(PLACES[id]));if(trip.rt&&s.length>1&&trip.stops.at(-1)!==trip.stops[0])s.push(s[0]);return s.join(' → ')}
function legRow([i,a,b]){
  const o=trip.legs[i]||{},v=viaOf(o),auto=isCommute(a,b)?commuteKm(v):kmOf(a,b),ed=o.km!=null&&o.km!=='';
  const via=isCommute(a,b)?`<select data-via="${i}"><option value="">Fastest</option>${Object.keys(ROUTES).map(k=>`<option value="${k}"${v===k?' selected':''}>${ROUTEDEF[k].name}</option>`).join('')}</select>`:'<span>fastest road route</span>';
  return `<div class="mi-leg">${via}<span style="flex:1"></span><input class="${ed?'edited':''}" data-km="${i}" inputmode="decimal" value="${ed?o.km:auto.toFixed(1)}" title="${ed?'Your odometer value. Clear it to go back to '+auto.toFixed(1):'Type your odometer reading to override'}"> km</div>`;
}
function renderTrip(){
  ls.set('mm_trip',trip);$('#miRt').checked=!!trip.rt;
  const s=trip.stops,P=pairs();let h=s.length?'':'<div class="mi-empty">Search for a store above, or click any dot on the map, to start a trip.</div>';
  s.forEach((id,i)=>{const p=PLACES[id];
    h+=`<div class="mi-stop" draggable="true" data-i="${i}"><span class="mi-grip" title="Drag to reorder">⋮⋮</span><span class="n">${i+1}</span><span class="nm">${esc(label(p))}<small>${esc(p.sub)}</small></span><span class="mi-mv"><button class="mi-x" data-mv="${i},-1" title="Move up"${i===0?' disabled':''}>▲</button><button class="mi-x" data-mv="${i},1" title="Move down"${i===s.length-1?' disabled':''}>▼</button></span><button class="mi-x" data-del="${i}" title="Remove">×</button></div>`;
    const leg=P.find(x=>x[0]===i);if(leg)h+=legRow(leg)});
  if(trip.rt&&s.length>1&&s.at(-1)!==s[0])h+=`<div class="mi-stop"><span class="n">↩</span><span class="nm">${esc(label(PLACES[s[0]]))}<small>back to start</small></span></div>`;
  $('#miLegs').innerHTML=h;
  const t=totals();$('#miTot').innerHTML=`${t.km.toFixed(1)} <small>km</small>`;
  $('#miTotm').textContent=P.length?`${P.length} leg${P.length>1?'s':''} · about ${Math.floor(t.mn/60)?Math.floor(t.mn/60)+' h ':''}${t.mn%60} min driving`:'';
  seqLayer.clearLayers();
  if(s.length>1){const pts=s.map(id=>[PLACES[id].lat,PLACES[id].lng]);if(trip.rt)pts.push(pts[0]);
    L.polyline(pts,{color:'#1a237e',weight:2,dashArray:'4 6',opacity:.6}).addTo(seqLayer);
    s.forEach((id,i)=>L.marker([PLACES[id].lat,PLACES[id].lng],{icon:L.divIcon({className:'',html:`<div class="mi-seq">${i+1}</div>`,iconSize:[22,22],iconAnchor:[-4,22]}),interactive:false}).addTo(seqLayer))}
}
function moveStop(from,to){const s=trip.stops;if(to<0||to>=s.length||from===to)return;const[x]=s.splice(from,1);s.splice(to,0,x);trip.legs={};renderTrip()}
function addStop(id){trip.stops.push(id);renderTrip();toast(`Added ${label(PLACES[id])}`)}
function renderLog(){
  ls.set('mm_log',log);const rate=parseFloat($('#miRate').value)||0;
  $('#miLog').innerHTML=log.length?log.map((r,i)=>`<tr><td>${r.date}</td><td>${r.purpose?`<b>${esc(r.purpose)}</b><br>`:''}${esc(r.route)}</td><td class="r">${r.km.toFixed(1)}${rate?`<br><small>$${(r.km*rate).toFixed(2)}</small>`:''}</td><td><button class="mi-x" data-rm="${i}" title="Delete entry">×</button></td></tr>`).join('')
    :`<tr><td colspan="4" class="mi-empty">No trips saved yet. Build a trip above and press Save to log.</td></tr>`;
  const t=log.reduce((a,r)=>a+r.km,0);$('#miLogTot').innerHTML=t.toFixed(1)+(rate?`<br><small>$${(t*rate).toFixed(2)}</small>`:'');
}
let tt;function toast(m){let t=document.querySelector('.mi-toast');if(!t){t=document.createElement('div');t.className='mi-toast';document.body.append(t)}
  t.textContent=m;t.style.display='block';clearTimeout(tt);tt=setTimeout(()=>t.style.display='none',2200)}

window.initMileage=init;
})();
