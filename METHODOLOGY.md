# Method and limitations

Author: Ali Abutaleb, PhD. Analysis performed in Wherobots (Apache Sedona).

## Question
Identify terrain-based inspection priority areas for rainwater ponding within the approved Jazan governorate boundary. This is a screening analysis, not observed inundation or a calibrated flood model.

## Inputs
- `wherobots_open_data.gedtm.gedtm_30m`: four bare-earth elevation tiles, approximately 30 m resolution. GEDTM30 v1.2; nominal source/training epoch 2006 to 2015. Elevations in meters above EGM2008.
- `wherobots_open_data.overture_maps_foundation.divisions_division_area`: Jazan governorate, area identifier `89b737db-6e5b-485f-b0ce-4ca894d3b06d`. Exact geodesic area 188.0133580471 square km. This is not all of Jazan Province.
- `wherobots_open_data.overture_maps_foundation.base_water`: 21 local water features, polygon components used for exclusion. Original source identifiers and reported licenses are in analysis/source-attributions.json.

## Terrain processing already completed
1. Extract elevation over the study area and a 10 km surrounding processing margin, using its projected envelope. Merge four tiles.
2. Reproject to EPSG:32638, UTM zone 38N, with nearest-neighbor resampling on a 30 m grid. Align to the earlier screening grid.
3. Fill depressions using 8-neighbor Priority-Flood. Cells beside nodata and the processing edge are open outlets. Apparent depth = max(filled elevation minus original elevation, 0).
4. Repeat after a 3 by 3 cell median smoothing filter. This is a sensitivity check, not independent validation.
5. Within the study area and outside mapped water polygons, retain 4-connected patches with raw apparent depth at least 0.5 m and area at least 0.25 ha. There were 1,967 candidates.
6. Define smoothing-persistent candidates as retaining at least 50 percent of raw candidate cells at depth at least 0.5 m after smoothing, with processing-edge flags considered separately. There were 805 persistent candidates.

## Simplification for this map
1. Select persistent candidates at least 1 ha in size and containing at least 0.5 ha of deeper core. Deeper core means raw apparent depression depth at least 1 m. This left 263 patches.
2. In EPSG:32638, buffer each patch by 100 m, dissolve overlapping buffers and split into connected components. This groups patches separated by up to 200 m, including chains of nearby patches. Proximity clusters are not watershed boundaries.
3. Sum original patch area and deeper-core area within each component. Calculate area-weighted apparent depth and smoothing persistence. Do not sum building counts or contributing areas as likelihood scores.
4. Rank by total deeper-core area, then total patch area. Select the top 20 clusters across the full selected study area, not only the current viewport.
5. Simplify buffered outlines with a 20 m topology-preserving tolerance, clip to the study polygon and subtract mapped water polygons. Transform to WGS84 longitude/latitude for export.
6. The final selected clusters contain 127 original low-spot patches, 12.6569 square km of underlying patch area, and 6.7536 square km of deeper cores. Buffer outlines include extra ground between patches, so their total area is not the ponding area.
7. Display only clusters and an unfilled study outline. Shade by deeper-core hectares. The public website groups that measure into four legend ranges; it does not claim the colors are probabilities.

## Important limits
- No rain event, flood occurrence observations, rainfall intensity, storm duration, drain capacity, infiltration, tides or complete upstream wadi catchments were modeled.
- Approximately 30 m terrain and older source epochs cannot resolve curbs, drains, culverts, recent construction or many street low spots.
- Terrain errors can create depressions. A 0.5 m cutoff is not a claim of sub-meter accuracy.
- Apparent depression depth is not predicted water depth. Smoothing persistence is not confidence. Rank is not flood probability. A larger deeper-core area does not establish a greater chance of flooding.
- Cluster polygons are generalized priority zones, not exact flooded boundaries. Areas outside the map highlights can flood.
- Use for inspection prioritization, not engineering design or property-safety decisions.

## What can be reproduced from this ZIP
The website runs entirely from exported snapshot data. The full candidate features, water exclusions and study polygon allow reclustering with scripts/rebuild_clusters.py. The original elevation pixels and upstream terrain-processing scripts are NOT included. This package does not recreate the elevation model or redo the Priority-Flood calculation. SQL/JTS and local Shapely/GEOS geometry operations can differ slightly at edges. Source catalogs may change over time.

Priority-Flood reference: https://ar5iv.labs.arxiv.org/html/1511.04463
