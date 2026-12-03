"""Recluster included candidate snapshots. Does not rerun elevation processing.
Install analysis/requirements.txt. Change constants here to change selection.
Shapely/GEOS and original SQL/JTS overlays can differ slightly at boundaries.
"""
import json,pathlib,runpy
from shapely.geometry import shape,mapping
from shapely.ops import transform
from shapely import union_all,STRtree
from pyproj import Transformer
root=pathlib.Path(__file__).resolve().parents[1]
GAP_M=200;TOP_N=20;MIN_AREA_HA=1;MIN_CORE_HA=0.5
fwd=Transformer.from_crs(4326,32638,always_xy=True).transform
rev=Transformer.from_crs(32638,4326,always_xy=True).transform
read=lambda p:json.loads((root/p).read_text(encoding='utf-8'))['features']
candidates=read('analysis/depression-candidates.geojson')
selected=[f for f in candidates if f['properties']['sensitivity']=='persists_after_smoothing' and f['properties']['area_ha']>=MIN_AREA_HA and f['properties']['deep_core_ha']>=MIN_CORE_HA]
polys=[transform(fwd,shape(f['geometry'])) for f in selected]
merged=union_all([g.buffer(GAP_M/2,quad_segs=8) for g in polys])
parts=list(merged.geoms) if merged.geom_type=='MultiPolygon' else [merged]
aoi=union_all([transform(fwd,shape(f['geometry'])) for f in read('analysis/study-area-polygon.geojson')])
waters=[]
for f in read('analysis/water-exclusions.geojson'):
 g=transform(fwd,shape(f['geometry']))
 if g.geom_type in ('Polygon','MultiPolygon'):waters.append(g)
 elif g.geom_type=='GeometryCollection':waters.extend(x for x in g.geoms if x.geom_type in ('Polygon','MultiPolygon'))
water=union_all(waters);tree=STRtree(polys);output=[]
for part in parts:
 ids=tree.query(part,predicate='intersects');props=[selected[int(i)]['properties'] for i in ids]
 area=sum(p['area_ha'] for p in props);core=sum(p['deep_core_ha'] for p in props)
 geom=part.simplify(20,preserve_topology=True).intersection(aoi).difference(water)
 output.append({'type':'Feature','properties':{'patch_count':len(props),'ponding_area_ha':round(area,2),'deep_core_ha':round(core,2),'apparent_depth_m':round(sum(p['area_ha']*p['mean_depth_m'] for p in props)/area,2),'persistence_pct':round(sum(p['area_ha']*p['smoothed_overlap_pct'] for p in props)/area,1)},'geometry':mapping(transform(rev,geom))})
output.sort(key=lambda f:(-f['properties']['deep_core_ha'],-f['properties']['ponding_area_ha']))
output=output[:TOP_N]
for i,f in enumerate(output,1):f['properties']['cluster_rank']=i
(root/'data/ponding-clusters.geojson').write_text(json.dumps({'type':'FeatureCollection','features':output},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
runpy.run_path(str(root/'scripts/rebuild_data_js.py'),run_name='__main__')
print('Rebuilt',len(output),'clusters. Original published snapshot remains in the ZIP you downloaded.')
