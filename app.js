(function(){
'use strict';
var clusters=window.JAZAN_CLUSTERS,boundary=window.JAZAN_BOUNDARY,cfg=window.JAZAN_CONFIG||{};
var colors=['#fee8c8','#fdbb84','#e34a33','#a50f15'];
function color(v){return v>=50?colors[3]:v>=20?colors[2]:v>=10?colors[1]:colors[0];}
function num(v,d){return Number(v).toLocaleString(undefined,{maximumFractionDigits:d,minimumFractionDigits:d});}
var status=document.getElementById('tile-status');
function setStatus(t){status.textContent=t||'';}
var isFile=window.location.protocol==='file:';

var map=L.map('map',{preferCanvas:true,maxZoom:19}).setView([16.91,42.57],12);
map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
map.createPane('boundary');map.getPane('boundary').style.zIndex=450;

// ---------- Basemaps ----------
// Esri World Imagery: satellite and aerial imagery, no key required.
var esriSat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{
 maxZoom:19,maxNativeZoom:18,zIndex:1,
 attribution:'Imagery: Powered by <a href="https://www.esri.com">Esri</a>. Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
});
// Place-name labels drawn over the imagery.
var esriLabels=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:18,zIndex:2,opacity:0.9});
var satellite=L.layerGroup([esriSat,esriLabels]);
var satelliteName='Esri World Imagery';

// OpenStreetMap streets. The public OSM tile policy needs an HTTP Referer, so not in file mode.
var streets=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});

// Google satellite through the official Google Maps Platform Map Tiles API (only with a key).
function googleSatellite(key){
 return fetch('https://tile.googleapis.com/v1/createSession?key='+encodeURIComponent(key),{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({mapType:'satellite',language:'en-US',region:'SA'})
 }).then(function(r){if(!r.ok)throw new Error('createSession HTTP '+r.status);return r.json();}).then(function(s){
  var url='https://tile.googleapis.com/v1/2dtiles/{z}/{x}/{y}?session='+s.session+'&key='+encodeURIComponent(key);
  var layer=L.tileLayer(url,{maxZoom:19,maxNativeZoom:s.maxZoom||19,tileSize:s.tileWidth||256,attribution:'<span class="google-attr" aria-label="Google Maps">Google Maps</span>'});
  // Google requires the current imagery copyright string, which depends on the view.
  var copyright='';
  function refresh(){
   var b=map.getBounds();
   var q='https://tile.googleapis.com/tile/v1/viewport?session='+s.session+'&key='+encodeURIComponent(key)+
    '&zoom='+map.getZoom()+'&north='+b.getNorth()+'&south='+b.getSouth()+'&east='+b.getEast()+'&west='+b.getWest();
   fetch(q).then(function(r){return r.json();}).then(function(v){
    if(copyright)map.attributionControl.removeAttribution(copyright);
    copyright=v.copyright?'Imagery '+v.copyright:'';
    if(copyright&&map.hasLayer(layer))map.attributionControl.addAttribution(copyright);
   }).catch(function(){});
  }
  layer.on('add',function(){refresh();map.on('moveend',refresh);});
  layer.on('remove',function(){map.off('moveend',refresh);if(copyright)map.attributionControl.removeAttribution(copyright);});
  return layer;
 });
}

var current=null;
function useBasemap(name){
 if(current)map.removeLayer(current);current=null;setStatus('');
 if(name==='satellite'){current=satellite;}
 else if(name==='streets'){
  if(isFile){setStatus('Street map needs the local server (python serve.py). Satellite works in file mode.');return;}
  current=streets;
 }
 if(current)current.addTo(map);
 document.body.classList.toggle('on-imagery',name==='satellite');
}
esriSat.on('tileerror',function(){setStatus('Some imagery tiles did not load. Cluster and boundary data remain available.');});
streets.on('tileerror',function(){setStatus('Street tiles unavailable. Cluster and boundary data remain available.');});

var radios=document.querySelectorAll('input[name="basemap"]');
for(var r=0;r<radios.length;r++){radios[r].onchange=function(){if(this.checked)useBasemap(this.value);};}
function selectBasemap(name){for(var i=0;i<radios.length;i++){radios[i].checked=radios[i].value===name;}useBasemap(name);}
selectBasemap(cfg.defaultBasemap||'satellite');

if(cfg.googleMapsApiKey){
 googleSatellite(cfg.googleMapsApiKey).then(function(g){
  var wasOn=current===satellite;
  if(wasOn)map.removeLayer(satellite);
  satellite=L.layerGroup([g]);satelliteName='Google satellite';
  g.on('tileerror',function(){setStatus('Some Google tiles did not load. Cluster and boundary data remain available.');});
  document.getElementById('sat-label').textContent='Satellite (Google)';
  if(wasOn){current=satellite;satellite.addTo(map);}
 }).catch(function(e){
  setStatus('Google satellite unavailable ('+e.message+'). Showing Esri World Imagery instead.');
 });
}

// ---------- Data layers ----------
var layer=L.geoJSON(clusters,{style:function(f){return {color:'#5a1f12',weight:1.6,fillColor:color(f.properties.deep_core_ha),fillOpacity:0.6};},onEachFeature:function(f,l){
 var p=f.properties;var html='<h3>Priority cluster '+num(p.cluster_rank,0)+'</h3><table>'+
 '<tr><td>Underlying depressions</td><td>'+num(p.patch_count,0)+'</td></tr>'+
 '<tr><td>Underlying low-spot area</td><td>'+num(p.ponding_area_ha,2)+' ha</td></tr>'+
 '<tr><td>Deeper-core area</td><td>'+num(p.deep_core_ha,2)+' ha</td></tr>'+
 '<tr><td>Mean apparent terrain depth</td><td>'+num(p.apparent_depth_m,2)+' m</td></tr>'+
 '<tr><td>Area-weighted smoothing persistence</td><td>'+num(p.persistence_pct,1)+'%</td></tr></table>'+
 '<p>Rank orders deeper-core area, not flood likelihood. Terrain depth is not water depth. Persistence is a sensitivity test, not confidence.</p>'+
 '<p class="popup-credit">Analysis: Ali Abutaleb, PhD</p>';
 l.bindPopup(html);l.bindTooltip('Priority cluster '+p.cluster_rank);
 l.on({mouseover:function(){l.setStyle({weight:3});},mouseout:function(){layer.resetStyle(l);}});
}}).addTo(map);
var outline=L.geoJSON(boundary,{pane:'boundary',interactive:false,style:{color:'#ffd21f',weight:2.4,dashArray:'7 5',fill:false}}).addTo(map);
map.fitBounds(outline.getBounds(),{padding:[20,20]});

var labels=['Below 10 ha','10 to below 20 ha','20 to below 50 ha','50 ha and above'];
var legend=document.getElementById('legend');for(var i=0;i<colors.length;i++){var row=document.createElement('div');row.className='legend-row';var box=document.createElement('span');box.className='swatch';box.style.background=colors[i];row.appendChild(box);row.appendChild(document.createTextNode(labels[i]));legend.appendChild(row);}
document.getElementById('fit-study').onclick=function(){map.fitBounds(outline.getBounds(),{padding:[20,20]});};
document.getElementById('fit-clusters').onclick=function(){map.fitBounds(layer.getBounds(),{padding:[20,20]});};
document.getElementById('show-boundary').onchange=function(){if(this.checked){outline.addTo(map);}else{map.removeLayer(outline);}};

map.attributionControl.addAttribution('Map &amp; analysis: <a href="https://www.linkedin.com/in/ali-abutalebphdaremotesensing/">Ali Abutaleb, PhD</a> | Boundary &amp; water: Overture / OSM; terrain: GEDTM30. <a href="ATTRIBUTION.md">Credits</a>');
window.jazanMap=map;
window.jazanBasemap=function(){return satelliteName;};
})();
