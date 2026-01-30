const protocol = new pmtiles.Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);

// Configuration de la carte
var map = new maplibregl.Map({
container: 'map',
style: ' https://basemaps.cartocdn.com/gl/positron-nolabels-gl-style/style.json', // Fond de carte
customAttribution : '<a href="https://sites-formations.univ-rennes2.fr/mastersigat/target="_blank">Master SIGAT-Alice DUBOIS--NICOLAS</a>',
center: [-1.68, 48.12], // lat/long
zoom: 11.5, // zoom
pitch: 0, // Inclinaison
bearing: 0, // Rotation
minZoom: 10
});

// Boutons de navigation
var nav = new maplibregl.NavigationControl();
map.addControl(nav, 'top-left');

// Ajout Echelle cartographique
map.addControl(new maplibregl.ScaleControl({
maxWidth: 120,
unit: 'metric'}));

// Bouton de géolocalisation

map.addControl(new maplibregl.GeolocateControl
({positionOptions: {enableHighAccuracy: true},
trackUserLocation: true,
showUserHeading: true}));


//appel du flux OSM
map.on('load', function () {


//Ajout PLU remplissage
 
map.addSource("PLUsource", {
type: "vector",
url: "pmtiles://https://raw.githubusercontent.com/fourniermarine105-hub/dataSIGAT/refs/heads/main/PLU.pmtiles"
});
map.addLayer({
id: "PLUfill",
type: "fill",
source: "PLUsource",
"source-layer": "PLU",
'layout':{'visibility':'none'},
paint: {'fill-color': ['match',['get', 'typezone'],
'U', 'Red',
'A','Yellow',
'N', 'Green',
'Ah','Orange',
'#ccc'],
'fill-outline-color' : 'white',
         'fill-opacity': 0.35}
});

//Ajout PLU ligne
 
map.addLayer ({
id : "PLUcontour",
type : "line",
source : "PLUsource",
"source-layer" :"PLU",
'layout':{'visibility':'none'},
paint : {'line-color':'white',  
         "line-width" :{'stops': [[12, 0.1], [20, 5]]}}
 });    
 
   // Ajout lignes de metros
map.addSource('lignes', {
type: 'geojson',
data: 'https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/metro-du-reseau-star-traces-de-laxe-des-lignes/exports/geojson?lang=fr&timezone=Europe%2FBerlin'
});
map.addLayer({
'id': 'lignesmetros',
'type': 'line',
'source': 'lignes',
 'layout':{'visibility':'visible'},
'paint': {'line-width': 4,
          'line-color': ['match',['get', 'ligne'],
          'a', 'red',
          'b', 'green',
          '#357C94']}

});
 
 
 
 

 
 
  // AJOUT DU CADASTRE ETALAB

map.addSource('Cadastre', {
type: 'vector',
url: 'https://openmaptiles.geo.data.gouv.fr/data/cadastre.json' });

map.addLayer({

'id': 'Cadastre',
'type': 'line',
'source': 'Cadastre',
'source-layer': 'parcelles',
'layout': {'visibility': 'none'},
'paint': {'line-color': '#000000', 'line-width':0.5},
'minzoom':10, 'maxzoom':19 });
 
 
     // Ajout BDTOPO
 
map.addSource('BDTOPO', {
type: 'vector',
url: 'https://data.geopf.fr/tms/1.0.0/BDTOPO/metadata.json',
minzoom: 14,
maxzoom: 19
});
 
 
   //ajout zone de végétation
  map.addLayer({
'id': 'vegetation',
'type': 'fill',
'source': 'BDTOPO',
'source-layer': 'zone_de_vegetation',
'paint': {'fill-color': '#6F965F',
'fill-opacity': 0.90}
});
 
 
  //ajout de bâtiments
map.addLayer({
'id': 'batiments',
'type': 'fill-extrusion',
'source': 'BDTOPO',
'source-layer': 'batiment',
'layout': {'visibility': 'visible'},
 "filter": ['==', 'usage_1', 'Résidentiel'],
'paint': {'fill-extrusion-color': 'pink',
'fill-extrusion-height':{'type': 'identity','property': 'hauteur'},
'fill-extrusion-opacity': 0.90,
'fill-extrusion-base': 15},
  'minzoom' : 15
});
 


  //Ajout Admin express
map.addSource('ADMIN_EXPRESS', {
type: 'vector',
url: 'https://data.geopf.fr/tms/1.0.0/ADMIN_EXPRESS/metadata.json',
minzoom: 1,
maxzoom: 19
});
   
  //ajout contour communes
  map.addLayer({
'id': 'Commune',
'type': 'line',
'source': 'ADMIN_EXPRESS',
'source-layer': 'commune',
'paint': {'line-color': '#808080','line-width':1}
});

$.getJSON('https://data.explore.star.fr/api/explore/v2.1/catalog/datasets/vls-stations-etat-tr/records?limit=60',
function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
nbvelos: element.nombreemplacementsdisponibles,
nbsocles: element.nombreemplacementsactuels}};

})
};
map.addLayer({ 'id': 'VLS',

'type':'circle',
'source': {'type': 'geojson',
'data': geojsonData4},
'layout': {'visibility': 'none'},
'paint': {'circle-color': 'orange','circle-radius' : 6, 'circle-stroke-color' : 'black', 'circle-stroke-width' : 2}
});
});
  
 $.getJSON('https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/tco-parcsrelais-star-etat-tr/records?limit=20',
function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
capacity: element.jrdinfosoliste}};

})
};
map.addLayer({ 'id': 'Parcrelais',

'type':'circle',
'source': {'type': 'geojson',
'data': geojsonData4},
'paint': {'circle-color': 'white', 'circle-radius' : 6, 'circle-stroke-color' : 'blue', 'circle-stroke-width' : 2}
});
});
//fin du map on
});

// Interactivité HOVER
var popup = new maplibregl.Popup({
  className: "MypopupParc",
  closeButton: false,
  closeOnClick: false
});

// Version courte et fluide
let targetPitch = 0;
let currentPitch = 0;

function animatePitch() {
    if (Math.abs(currentPitch - targetPitch) > 0.1) {
        currentPitch += (targetPitch - currentPitch) * 0.1;
        map.setPitch(currentPitch);
        requestAnimationFrame(animatePitch);
    }
}

map.on('zoom', function() {
    const zoom = map.getZoom();
    targetPitch = zoom >= 15 ? 60 : 0;
    
    if (Math.abs(targetPitch - currentPitch) > 1) {
        animatePitch();
    }
});
map.on('mousemove', function(e) {
  var features = map.queryRenderedFeatures(e.point, { layers: ['Parcrelais'] });
  map.getCanvas().style.cursor = features.length ? 'pointer' : '';

  if (!features.length) {
    popup.remove();
    return;
  }
  

  var feature = features[0];

  popup
    .setLngLat(feature.geometry.coordinates)
    .setHTML(
      '<strong>' + feature.properties.name + '</strong><br>' +
      'Places disponibles : ' + feature.properties.capacity
    )
    .addTo(map);
});


// Interactivité CLICK
map.on('click', function (e) {
  var features = map.queryRenderedFeatures(e.point, { layers: ['VLS'] });
  if (!features.length) return;

  var feature = features[0];

  new maplibregl.Popup({ offset: [0, -15] })
    .setLngLat(feature.geometry.coordinates)
    .setHTML(
      '<h2>' + feature.properties.name + '</h2>' +
      '<h3>nbvelos : ' + feature.properties.nbvelos + '</h3>' +
      '<p>nbsocles : ' + feature.properties.nbsocles + '</p>'
    )
    .addTo(map);

});

map.on('mousemove', function (e) {
var features = map.queryRenderedFeatures(e.point, { layers: ['VLS'] });
map.getCanvas().style.cursor = (features.length) ? 'pointer' : '';
});

 // Fonction switch layer
switchlayer = function (lname) {
            if (document.getElementById(lname).checked) {
                map.setLayoutProperty(lname, 'visibility', 'visible');
            } else {
                map.setLayoutProperty(lname, 'visibility', 'none');
           }
        }

// Configuration onglets géographiques 

document.getElementById('Rennes').addEventListener('click', function () 
{ map.flyTo({zoom: 12,
           center: [-1.672, 48.1043],
	          pitch: 0,
            bearing:0 });
});

document.getElementById('Gare').addEventListener('click', function () 
{ map.flyTo({zoom: 16,
           center: [-1.672, 48.1043],
	          pitch: 20,
            bearing: -197.6 });
});


document.getElementById('Rennes1').addEventListener('click', function () 
{ map.flyTo({zoom: 16,
           center: [-1.6396, 48.1186],
	          pitch: 20,
            bearing: -197.6 });
});

document.getElementById('Rennes2').addEventListener('click', function () 
{ map.flyTo({zoom: 16,
           center: [-1.7023, 48.1194],
	          pitch: 30,
            bearing: -197.6 });
});