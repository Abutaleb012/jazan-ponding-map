# Attribution and licensing

## Author
Ali Abutaleb, PhD, Remote Sensing and Geospatial Intelligence. Study design, terrain analysis in Wherobots (Apache Sedona), depression selection, priority clustering, cartography and web map.
LinkedIn: https://www.linkedin.com/in/ali-abutalebphdaremotesensing/ | GitHub: https://github.com/Abutaleb012
When reusing or referencing this work, please credit: Abutaleb, A. (2026). Jazan ponding priority clusters [Web map]. https://abutaleb012.github.io/jazan-ponding-map/

## Terrain
Ho, Y.-F., and Hengl, T. (2025), Global Ensemble Digital Terrain Model 30m (GEDTM30), distributed by OpenTopography. Study used GEDTM30 v1.2 through Wherobots Open Data. Nominal source epoch: 2006 to 2015. Derived operations: reprojection, depression filling, smoothing sensitivity, selection and clustering. No original elevation raster is bundled.
Dataset and license: https://portal.opentopography.org/raster?opentopoID=OTSDEM.082025.4326.1
CC BY 4.0: https://creativecommons.org/licenses/by/4.0/

## Boundary and water data
Overture Maps Foundation, overturemaps.org. Source: OpenStreetMap contributors, ODbL 1.0. The selected boundary and all 21 water-source records report ODbL-1.0. Their identifiers, update times and provenance are included in analysis/source-attributions.json. Changes: selection, projection, clipping, simplification, polygon extraction and use in derived cluster boundaries.
OpenStreetMap credit and license information: https://www.openstreetmap.org/copyright
ODbL 1.0: https://opendatacommons.org/licenses/odbl/1-0/
The OSM-derived boundary/water extracts and derived spatial database are distributed with ODbL notices. Keep source notices and attribution with redistribution; share-alike obligations apply where ODbL requires them. The GEDTM30 attribution remains required for terrain-derived measures. This is not a blanket permissive license for third-party data.

## Basemaps
All background tiles are requested live by the viewer's browser, never bulk downloaded or bundled.
- Satellite (default): Esri World Imagery. Powered by Esri. Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community. Place labels: Esri World Boundaries and Places. Terms: https://www.esri.com/en-us/legal/terms/full-master-agreement
- Satellite (optional): Google satellite tiles through the Google Maps Platform Map Tiles API, used only when an API key is set in config.js. Google Maps attribution and the live imagery copyright are shown on the map as Google requires. Policies: https://developers.google.com/maps/documentation/tile/policies
- Street map: OpenStreetMap contributors. Usage policy: https://operations.osmfoundation.org/policies/tiles/
For high traffic or commercial use, use a provider account whose terms permit the intended use (for example an ArcGIS Location Platform key). No unofficial Google or Google Earth tile URLs are used.

## Website code
Website and helper code, prepared by Ali Abutaleb, PhD: CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/. This applies only to new application/helper code, not map datasets, basemap imagery or third-party libraries.
Leaflet 1.9.4 is bundled under BSD-2-Clause. Its complete notice is in vendor/LEAFLET-LICENSE.txt. Retain it. Asset source: https://cdnjs.com/libraries/leaflet

No affiliation or endorsement by the data providers is implied. See METHODOLOGY.md for the screening limitations.
