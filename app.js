(function(){
'use strict';
var clusters=window.JAZAN_CLUSTERS,boundary=window.JAZAN_BOUNDARY;
var colors=['#fee8c8','#fdbb84','#e34a33','#a50f15'];
function color(v){return v>=50?colors[3]:v>=20?colors[2]:v>=10?colors[1]:colors[0];}
function num(v,d){return Number(v).toLocaleString(undefined,{maximumFractionDigits:d,minimumFractionDigits:d});}
var map=L.map('map',{preferCanvas:true}).setView([16.91,42.57],12);
map.createPane('boundary');map.getPane('boundary').style.zIndex=450;
var tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});
// A file:// page cannot send the HTTP Referer required by the public OSM tile policy.
if(window.location.protocol==='http:'||window.location.protocol==='https:'){tiles.addTo(map);}else{
 document.getElementById('show-base').checked=false;
 document.getElementById('tile-status').textContent='Local file mode: background off. Use the included local server for online street tiles.';
}
tiles.on('tileerror',function(){document.getElementById('tile-status').textContent='Street tiles unavailable. Cluster and boundary data remain available.';});
var layer=L.geoJSON(clusters,{style:function(f){return {color:'#783e31',weight:1.4,fillColor:color(f.properties.deep_core_ha),fillOpacity:0.53};},onEachFeature:function(f,l){
 var p=f.properties;var html='<h3>Priority cluster '+num(p.cluster_rank,0)+'</h3><table>'+
 '<tr><td>Underlying depressions</td><td>'+num(p.patch_count,0)+'</td></tr>'+
 '<tr><td>Underlying low-spot area</td><td>'+num(p.ponding_area_ha,2)+' ha</td></tr>'+
 '<tr><td>Deeper-core area</td><td>'+num(p.deep_core_ha,2)+' ha</td></tr>'+
 '<tr><td>Mean apparent terrain depth</td><td>'+num(p.apparent_depth_m,2)+' m</td></tr>'+
 '<tr><td>Area-weighted smoothing persistence</td><td>'+num(p.persistence_pct,1)+'%</td></tr></table>'+
 '<p>Rank orders deeper-core area, not flood likelihood. Terrain depth is not water depth. Persistence is a sensitivity test, not confidence.</p>';
 l.bindPopup(html);l.bindTooltip('Priority cluster '+p.cluster_rank);
 l.on({mouseover:function(){l.setStyle({weight:3});},mouseout:function(){layer.resetStyle(l);}});
}}).addTo(map);
var outline=L.geoJSON(boundary,{pane:'boundary',interactive:false,style:{color:'#263746',weight:2,dashArray:'7 5',fill:false}}).addTo(map);
map.fitBounds(outline.getBounds(),{padding:[20,20]});
var labels=['Below 10 ha','10 to below 20 ha','20 to below 50 ha','50 ha and above'];
var legend=document.getElementById('legend');for(var i=0;i<colors.length;i++){var row=document.createElement('div');row.className='legend-row';var box=document.createElement('span');box.className='swatch';box.style.background=colors[i];row.appendChild(box);row.appendChild(document.createTextNode(labels[i]));legend.appendChild(row);}
document.getElementById('fit-study').onclick=function(){map.fitBounds(outline.getBounds(),{padding:[20,20]});};
document.getElementById('fit-clusters').onclick=function(){map.fitBounds(layer.getBounds(),{padding:[20,20]});};
document.getElementById('show-boundary').onchange=function(){if(this.checked){outline.addTo(map);}else{map.removeLayer(outline);}};
document.getElementById('show-base').onchange=function(){if(this.checked){if(window.location.protocol==='file:'){this.checked=false;return;}tiles.addTo(map);}else{map.removeLayer(tiles);}};
map.attributionControl.addAttribution('Boundary & water: Overture / OSM; terrain: GEDTM30. <a href="ATTRIBUTION.md">Source credits</a>');
window.jazanMap=map;
})();
