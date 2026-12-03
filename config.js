// Basemap settings for the Jazan ponding map.
//
// GOOGLE SATELLITE (optional)
// Paste a Google Maps Platform API key below to use Google satellite imagery.
// 1. In Google Cloud Console, create a project, enable billing, and enable "Map Tiles API".
// 2. Create an API key, restrict it to "Map Tiles API", and add a website restriction for
//    https://abutaleb012.github.io/* (plus http://localhost:8000/* for local testing).
// 3. Paste the key between the quotes and commit. The key is visible in the page source,
//    which is normal for browser keys; the website restriction is what protects it.
// Leave it empty to use Esri World Imagery, which needs no key.
window.JAZAN_CONFIG = {
  googleMapsApiKey: '',
  defaultBasemap: 'satellite' // 'satellite', 'streets' or 'none'
};
