/* Jazan ponding priority map. Map design and analysis: Ali Abutaleb, PhD. */
(function(){
'use strict';
var clusters=window.JAZAN_CLUSTERS,boundary=window.JAZAN_BOUNDARY,cfg=window.JAZAN_CONFIG||{};
var $=function(id){return document.getElementById(id);};
var reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var isFile=window.location.protocol==='file:';
var mobile=function(){return window.innerWidth<=760;};
var sheet=$('panel'),toggle=$('sheet-toggle');

// ---------- classification: ground deeper than 1 m (ha) ----------
var breaks=[10,20,50];
var ramp=['#c4f0e8','#5fcfd1','#1f96c9','#2b4fae'];
var rampLabels=['under 10','10–20','20–50','50+'];
function classOf(v){return v>=breaks[2]?3:v>=breaks[1]?2:v>=breaks[0]?1:0;}
function fmt(v,d){return Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});}

// ---------- map ----------
var map=L.map('map',{preferCanvas:true,zoomControl:false,maxZoom:19,minZoom:8,zoomSnap:.25,wheelPxPerZoomLevel:90}).setView([16.9,42.52],11);
L.control.zoom({position:'topright'}).addTo(map);
L.control.scale({position:'bottomright',imperial:false,maxWidth:120}).addTo(map);
map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
map.attributionControl.addAttribution('Map &amp; analysis: <a href="https://www.linkedin.com/in/ali-abutalebphdaremotesensing/">Ali Abutaleb, PhD</a> | Terrain: GEDTM30 | Boundary &amp; water: Overture / OSM | <a href="ATTRIBUTION.md">Credits</a>');
map.createPane('mask').style.zIndex=380;
map.createPane('boundary').style.zIndex=450;
map.createPane('labels').style.zIndex=640;
function viewPad(){return mobile()?{paddingTopLeft:[16,60],paddingBottomRight:[16,Math.round(window.innerHeight*.5)]}:{paddingTopLeft:[410,30],paddingBottomRight:[30,30]};}

// ---------- basemaps ----------
var status=$('tile-status');function setStatus(t){status.textContent=t||'';}
var esriSat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{
 maxZoom:19,maxNativeZoom:18,zIndex:1,
 attribution:'Imagery: Powered by <a href="https://www.esri.com">Esri</a>. Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'});
var esriLabels=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:18,zIndex:2,opacity:.85});
var satellite=L.layerGroup([esriSat,esriLabels]),satelliteName='Esri World Imagery';
var streets=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});
esriSat.on('tileerror',function(){setStatus('Some imagery tiles did not load. The zones are still shown.');});
streets.on('tileerror',function(){setStatus('Street tiles did not load. The zones are still shown.');});

// Google satellite via the official Google Maps Platform Map Tiles API, only when a key is set in config.js.
function googleSatellite(key){
 var k=encodeURIComponent(key);
 return fetch('https://tile.googleapis.com/v1/createSession?key='+k,{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({mapType:'satellite',language:'en-US',region:'SA'})})
 .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
 .then(function(s){
  var layer=L.tileLayer('https://tile.googleapis.com/v1/2dtiles/{z}/{x}/{y}?session='+s.session+'&key='+k,
   {maxZoom:19,maxNativeZoom:s.maxZoom||19,zIndex:1,attribution:'<span aria-label="Google Maps"><b>Google Maps</b></span>'});
  var copyright='';
  function refresh(){var b=map.getBounds();
   fetch('https://tile.googleapis.com/tile/v1/viewport?session='+s.session+'&key='+k+'&zoom='+Math.round(map.getZoom())+
    '&north='+b.getNorth()+'&south='+b.getSouth()+'&east='+b.getEast()+'&west='+b.getWest())
   .then(function(r){return r.json();}).then(function(v){
    if(copyright)map.attributionControl.removeAttribution(copyright);
    copyright=v.copyright?'Imagery '+v.copyright:'';
    if(copyright&&map.hasLayer(layer))map.attributionControl.addAttribution(copyright);}).catch(function(){});}
  layer.on('add',function(){refresh();map.on('moveend',refresh);});
  layer.on('remove',function(){map.off('moveend',refresh);if(copyright)map.attributionControl.removeAttribution(copyright);});
  return layer;});
}

var currentBase=null;
function useBasemap(name){
 if(currentBase)map.removeLayer(currentBase);currentBase=null;setStatus('');
 if(name==='satellite')currentBase=satellite;
 else if(name==='streets'){if(isFile){setStatus('The street map needs the local server (python serve.py). Satellite works offline from the file.');}else currentBase=streets;}
 if(currentBase)currentBase.addTo(map);
 document.body.classList.toggle('base-streets',name==='streets');
}
var radios=document.querySelectorAll('input[name="basemap"]');
Array.prototype.forEach.call(radios,function(r){r.addEventListener('change',function(){if(r.checked)useBasemap(r.value);});});
(function(){var start=cfg.defaultBasemap||'satellite';Array.prototype.forEach.call(radios,function(r){r.checked=r.value===start;});useBasemap(start);})();
if(cfg.googleMapsApiKey){
 googleSatellite(cfg.googleMapsApiKey).then(function(g){
  var on=currentBase===satellite;if(on)map.removeLayer(satellite);
  satellite=L.layerGroup([g]);satelliteName='Google satellite';$('sat-label').textContent='Satellite (Google)';
  g.on('tileerror',function(){setStatus('Some Google tiles did not load. The zones are still shown.');});
  if(on){currentBase=satellite;satellite.addTo(map);}
 }).catch(function(e){setStatus('Google satellite is unavailable ('+e.message+'). Showing Esri imagery instead.');});
}

// ---------- study area: lit inside, dimmed outside ----------
var rings=boundary.features.reduce(function(a,f){var g=f.geometry;
 return a.concat(g.type==='MultiLineString'?g.coordinates:g.type==='LineString'?[g.coordinates]:[]);},[])
 .map(function(r){return r.map(function(c){return [c[1],c[0]];});});
var world=[[-89,-179],[-89,179],[89,179],[89,-179]];
var mask=L.polygon([world].concat(rings),{pane:'mask',stroke:false,fillColor:'#06171c',fillOpacity:.62,interactive:false,fillRule:'evenodd'});
var outline=L.polyline(rings,{pane:'boundary',color:'#f1e7d0',weight:1.6,opacity:.85,dashArray:'6 5',interactive:false});
var studyGroup=L.layerGroup([mask,outline]).addTo(map);

// ---------- zones ----------
var feats=clusters.features.slice().sort(function(a,b){return a.properties.cluster_rank-b.properties.cluster_rank;});
var maxDeep=Math.max.apply(null,feats.map(function(f){return f.properties.deep_core_ha;}));
var byRank={},rows={},active=null,hovered=null;
function baseStyle(f){return {color:'#eafcff',weight:1.1,opacity:.9,fillColor:ramp[classOf(f.properties.deep_core_ha)],fillOpacity:.62};}
function styleFor(rank){
 var s=baseStyle(byRank[rank].feature);
 if(rank===active){s.color='#f3c860';s.weight=3.2;s.fillOpacity=.72;}
 else if(rank===hovered){s.color='#ffffff';s.weight=2.6;s.fillOpacity=.75;}
 return s;
}
function restyle(rank){if(byRank[rank])byRank[rank].setStyle(styleFor(rank));}

var zones=L.geoJSON(feats,{style:baseStyle,onEachFeature:function(f,l){
 var r=f.properties.cluster_rank;byRank[r]=l;
 l.bindTooltip('Zone '+r+': '+fmt(f.properties.deep_core_ha,0)+' ha deeper than 1 m',{className:'zone-tip',sticky:true,direction:'top',offset:[0,-8]});
 l.on({mouseover:function(){setHover(r);},mouseout:function(){setHover(null);},
  click:function(e){L.DomEvent.stopPropagation(e);select(r,true);}});
}}).addTo(map);

// Label point: centroid of the largest ring, an interior point for these compact shapes.
function labelPoint(geom){
 var polys=geom.type==='Polygon'?[geom.coordinates]:geom.coordinates,best=null,bestA=0;
 polys.forEach(function(p){var ring=p[0],a=0,cx=0,cy=0;
  for(var i=0,j=ring.length-1;i<ring.length;j=i++){var x0=ring[j][0],y0=ring[j][1],x1=ring[i][0],y1=ring[i][1],k=x0*y1-x1*y0;a+=k;cx+=(x0+x1)*k;cy+=(y0+y1)*k;}
  if(Math.abs(a)>bestA){bestA=Math.abs(a);best=[cy/(3*a),cx/(3*a)];}});
 return best;
}
var labelGroup=L.layerGroup().addTo(map);
feats.forEach(function(f){var r=f.properties.cluster_rank;
 L.marker(labelPoint(f.geometry),{pane:'labels',interactive:false,keyboard:false,
  icon:L.divIcon({className:'',html:'<span class="zone-label" id="lbl-'+r+'">'+r+'</span>',iconSize:[24,24],iconAnchor:[12,12]})}).addTo(labelGroup);});

// ---------- legend ramp ----------
$('ramp').innerHTML=ramp.map(function(c,i){return '<div><span style="background:'+c+'"></span>'+rampLabels[i]+'</div>';}).join('');

// ---------- ranked list ----------
var list=$('rank-list');
feats.forEach(function(f){var p=f.properties,r=p.cluster_rank,w=p.deep_core_ha/maxDeep;
 var li=document.createElement('li');
 li.innerHTML='<button type="button" class="rank-btn" aria-label="Zone '+r+', '+fmt(p.deep_core_ha,1)+' hectares deeper than 1 meter">'+
  '<span class="rank-no">'+r+'</span><span class="bar"><span style="background:'+ramp[classOf(p.deep_core_ha)]+';transform:scaleX('+(reduceMotion?w:0)+')" data-w="'+w+'"></span></span>'+
  '<span class="rank-val">'+fmt(p.deep_core_ha,1)+'</span></button>';
 var b=li.firstChild;rows[r]=b;
 b.addEventListener('mouseenter',function(){setHover(r);});
 b.addEventListener('mouseleave',function(){setHover(null);});
 b.addEventListener('focus',function(){setHover(r);});
 b.addEventListener('blur',function(){setHover(null);});
 b.addEventListener('click',function(){select(r,true);});
 list.appendChild(li);
});

// Lede with totals computed from the data.
(function(){var deep=0,area=0,patches=0;feats.forEach(function(f){deep+=f.properties.deep_core_ha;area+=f.properties.ponding_area_ha;patches+=f.properties.patch_count;});
 $('lede').textContent=fmt(patches,0)+' terrain low spots across Jazan governorate, grouped into '+feats.length+' zones worth inspecting first after heavy rain. Together they hold '+fmt(area,0)+' ha of low ground, '+fmt(deep,0)+' ha of it more than 1 m below its surroundings.';})();

// ---------- interaction ----------
function setHover(r){
 if(hovered===r)return;var prev=hovered;hovered=r;
 if(prev!=null){restyle(prev);rows[prev].classList.remove('is-hover');}
 if(r!=null){restyle(r);byRank[r].bringToFront();rows[r].classList.add('is-hover');}
 if(active!=null&&byRank[active])byRank[active].bringToFront();
}
function select(r,fly){
 var prev=active;active=r;
 if(prev!=null){restyle(prev);rows[prev].classList.remove('is-active');var pl=$('lbl-'+prev);if(pl)pl.classList.remove('is-active');}
 if(r==null){$('detail').hidden=true;history.replaceState(null,'',location.pathname+location.search);return;}
 restyle(r);byRank[r].bringToFront();rows[r].classList.add('is-active');
 var lb=$('lbl-'+r);if(lb)lb.classList.add('is-active');
 rows[r].scrollIntoView({block:'nearest',behavior:reduceMotion?'auto':'smooth'});
 showDetail(byRank[r].feature.properties);
 if(mobile())setCollapsed(true);
 if(fly){var o=viewPad();o.maxZoom=15;o.duration=.9;
  o.paddingBottomRight=mobile()?[16,Math.min(420,Math.round(window.innerHeight*.55))]:[380,30];
  if(reduceMotion)map.fitBounds(byRank[r].getBounds(),o);else map.flyToBounds(byRank[r].getBounds(),o);}
 history.replaceState(null,'','#zone-'+r);
}
function showDetail(p){
 var r=p.cluster_rank,share=Math.min(100,p.deep_core_ha/p.ponding_area_ha*100);
 $('d-rank').textContent=r;
 $('d-title').textContent='Zone '+r;
 $('d-sub').textContent=r===1?'Most deep low ground of all '+feats.length+' zones':'Ranked '+r+' of '+feats.length+' by deep low ground';
 $('d-deep').innerHTML=fmt(p.deep_core_ha,1)+'<small>ha</small>';
 $('d-area').innerHTML=fmt(p.ponding_area_ha,1)+'<small>ha</small>';
 $('d-patches').textContent=fmt(p.patch_count,0);
 $('d-depth').innerHTML=fmt(p.apparent_depth_m,2)+'<small>m</small>';
 $('d-share-fill').style.width=share.toFixed(1)+'%';
 $('d-share').textContent=fmt(share,0)+'% of this zone’s low ground is more than 1 m deep.';
 $('d-persist').textContent=fmt(p.persistence_pct,0)+'% of these low spots remained after terrain smoothing, a check against terrain noise. Depth here describes ground shape, not water depth.';
 $('d-prev').disabled=r===1;$('d-next').disabled=r===feats.length;
 $('detail').hidden=false;
}
$('detail-close').addEventListener('click',function(){select(null);});
$('d-prev').addEventListener('click',function(){if(active>1)select(active-1,true);});
$('d-next').addEventListener('click',function(){if(active<feats.length)select(active+1,true);});
map.on('click',function(){if(active!=null)select(null);});
document.addEventListener('keydown',function(e){
 if($('about').open||active==null)return;
 var t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
 if(e.key==='Escape')select(null);
 else if(e.target===document.body&&(e.key==='ArrowRight'||e.key==='ArrowDown')){e.preventDefault();$('d-next').click();}
 else if(e.target===document.body&&(e.key==='ArrowLeft'||e.key==='ArrowUp')){e.preventDefault();$('d-prev').click();}
});

// ---------- tools ----------
var studyBounds=outline.getBounds();
var mainland=L.latLngBounds(rings.reduce(function(a,r){return r.length>a.length?r:a;},[])).extend(zones.getBounds());
function flyTo(b){var o=viewPad();o.duration=reduceMotion?0:.8;map.flyToBounds(b,o);}
$('fit-study').addEventListener('click',function(){flyTo(studyBounds);});
$('fit-clusters').addEventListener('click',function(){flyTo(mainland);});
$('show-boundary').addEventListener('change',function(){if(this.checked)studyGroup.addTo(map);else map.removeLayer(studyGroup);});
$('show-labels').addEventListener('change',function(){if(this.checked)labelGroup.addTo(map);else map.removeLayer(labelGroup);});
function labelVisibility(){var z=map.getZoom();document.body.classList.toggle('labels-off',z<10);document.body.classList.toggle('labels-small',z<11.75);}
map.on('zoomend',labelVisibility);
var about=$('about');$('open-about').addEventListener('click',function(){about.showModal();});
function setCollapsed(c){sheet.classList.toggle('is-collapsed',c);toggle.setAttribute('aria-expanded',String(!c));toggle.textContent=c?'Show guide':'Hide guide';}
toggle.addEventListener('click',function(){var c=!sheet.classList.contains('is-collapsed');setCollapsed(c);if(!c&&mobile()&&active!=null)select(null);});

// ---------- opening: zones arrive in rank order, bars grow to match ----------
map.fitBounds(mainland,viewPad());labelVisibility();
(function reveal(){
 if(reduceMotion)return;
 var bars=list.querySelectorAll('.bar span');
 feats.forEach(function(f,i){var r=f.properties.cluster_rank,l=byRank[r],lb=$('lbl-'+r);
  l.setStyle({fillOpacity:0,opacity:0});if(lb)lb.style.opacity=0;
  setTimeout(function(){l.setStyle(styleFor(r));if(lb){lb.style.transition='opacity .4s, transform .2s';lb.style.opacity=1;}
   bars[i].style.transform='scaleX('+bars[i].dataset.w+')';},250+i*55);});
})();
var deepLink=/^#zone-(\d+)$/.exec(location.hash);
if(deepLink&&byRank[+deepLink[1]])setTimeout(function(){select(+deepLink[1],true);},reduceMotion?0:1500);

window.jazanMap=map;window.jazanBasemap=function(){return satelliteName;};
})();
