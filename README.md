# Jazan ponding priority map

A complete static website with 20 terrain-based priority clusters and the Jazan study-area outline. No Wherobots login, API key, account, backend or build service is needed to view it. All displayed geometry is included. The public map is based on the saved simplified analysis, not a live link to Wherobots.

## Start here
1. Download the ZIP, then extract it completely.
2. Open the extracted `jazan-ponding-map` folder.
3. Double-click `index.html` in a desktop web browser. Cluster polygons and boundary work in local-file mode. Background tiles are intentionally off because file-mode requests do not satisfy the public tile service Referer requirements.
4. For the full online street background, install Python 3 if needed, open a terminal in this folder, and run `python serve.py` (Windows may use `py serve.py`; macOS/Linux may use `python3 serve.py`). Open http://localhost:8000. Stop the local server with Ctrl+C. No Python packages are needed to serve the website.

The geometry and Leaflet library are local, so the polygons and outline work without internet. Street background tiles and external documentation need internet. No Google Earth imagery is included. If the background fails, turn it off; data remains visible.

## Publish on GitHub Pages
1. Create a GitHub repository, for example `jazan-ponding-map`. On GitHub Free, use a public repository for Pages.
2. Upload the CONTENTS of the extracted folder, not the ZIP and not a second enclosing folder. `index.html` must be at the repository root. Preserve data/, vendor/, analysis/ and scripts/ subfolders. Include `.nojekyll` if your upload tool shows hidden files.
3. Commit to main. Open Settings > Pages > Build and deployment > Source > Deploy from a branch. Choose main and / (root), then Save.
4. Open the site address shown by GitHub after its deployment succeeds. Anyone with access to the public site can read and download its data.
5. Keep the source credits, limitations, and third-party notices with the site.
GitHub guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Files
- index.html: website page.
- app.js: styling, map logic, popups and layer controls. Four shade ranges reflect deeper-core area in hectares, not probability.
- style.css: page layout.
- data/ponding-clusters.geojson: authoritative exported final cluster snapshot, WGS84 longitude/latitude.
- data/study-boundary.geojson: unfilled MultiLineString study outline, WGS84.
- data/cluster-summary.csv: 20-row attribute table.
- data/map-data.js: browser-readable copy of both layers, so no local fetch is required.
- vendor/: Leaflet 1.9.4 and its license, all local.
- serve.py: optional localhost server, standard Python only.
- scripts/rebuild_data_js.py: regenerate browser data after editing GeoJSON.
- scripts/rebuild_clusters.py: change selection and clustering from supplied analysis snapshots.
- analysis/: candidate polygons, full study polygon, clipped water inputs, source credits and optional reclustering requirements.
- METHODOLOGY.md and ATTRIBUTION.md: method, caveats and credits.
- validation.json and SHA256SUMS.txt: export checks and file checksums at packaging time.

## Edit the map
Edit the title in index.html and colors/ranges in app.js. Change starting view by editing the final fitBounds call in app.js. For geometry edits, modify the GeoJSON then run `python scripts/rebuild_data_js.py` and reload the page.
For reclustering, first run `python -m pip install -r analysis/requirements.txt`, edit constants in scripts/rebuild_clusters.py, then run it. Reclustering changes the map GeoJSON and embedded browser data, but the original CSV and validation/checksum files describe the original exported snapshot and are not automatically refreshed. Recompute those if publishing modified data. This does not redo terrain processing; elevation rasters are not bundled.

## Attributes
cluster_rank: relative rank by deeper-core area, not flood likelihood.
patch_count: original selected depression patches in a cluster.
ponding_area_ha: original depression area, excludes added buffer/gaps.
deep_core_ha: area of cells at apparent terrain depth >=1 m.
apparent_depth_m: patch-area-weighted mean apparent terrain depth, NOT water depth.
persistence_pct: patch-area-weighted overlap after smoothing, NOT statistical confidence.

## Limits and privacy
This is a preliminary approximately 30 m terrain screen, not observed flooding or a storm forecast. Cluster outlines are generalized, and unmarked areas can flood. Do not use for engineering design or property-safety decisions. See METHODOLOGY.md.
The ZIP contains public-source geographic data and generated analysis, but no credentials, account IDs or private storage URLs. Publishing is your choice. Public geometry and attributes can be downloaded by anyone. The downloaded ZIP and GitHub copies do not depend on expiring Wherobots result files.
