"""Run from any folder after editing either data/*.geojson file."""
import json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
c=json.loads((root/'data/ponding-clusters.geojson').read_text(encoding='utf-8'))
b=json.loads((root/'data/study-boundary.geojson').read_text(encoding='utf-8'))
assert c['type']==b['type']=='FeatureCollection'
(root/'data/map-data.js').write_text('window.JAZAN_CLUSTERS='+json.dumps(c,ensure_ascii=False,separators=(',',':'))+';\nwindow.JAZAN_BOUNDARY='+json.dumps(b,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
print('Updated data/map-data.js')
