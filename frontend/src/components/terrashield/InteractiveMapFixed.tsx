'use client';

import React, { useEffect, useState, useRef } from 'react';
import { coreAPI, alertsAPI } from '@/lib/api';
import 'leaflet/dist/leaflet.css';

// Interfaces pour les données environnementales et les alertes
interface EnvironmentalData {
  id: number;
  data_type: string;
  value: number;
  unit: string;
  timestamp: string;
  location: {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country: string;
  };
  source: {
    id: number;
    name: string;
    source_type: string;
  };
}

interface Alert {
  id: number;
  title: string;
  message: string;
  alert_type: string;
  alert_level: string;
  latitude: number;
  longitude: number;
  confidence_score: number;
  location: {
    name: string;
  };
}

const InteractiveMapFixed: React.FC = () => {
  const [data, setData] = useState<EnvironmentalData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataType, setSelectedDataType] = useState<string>('');
  const [selectedAlertType, setSelectedAlertType] = useState<string>('');
  const [animationEnabled, setAnimationEnabled] = useState(true);
  
  // Référence pour l'élément DOM de la carte
  const mapRef = useRef<HTMLDivElement>(null);
  // Instances de la carte Leaflet et de l'objet L (Leaflet global)
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [leafletInstance, setLeafletInstance] = useState<any>(null);
  // Tableau pour garder une trace des marqueurs/cercles ajoutés à la carte
  const [markers, setMarkers] = useState<any[]>([]);

  useEffect(() => {
    // Récupération initiale des données et des alertes
    fetchData();
    fetchAlerts();
    
    // Actualisation automatique des données toutes les 30 secondes
    const interval = setInterval(() => {
      fetchData();
      fetchAlerts();
    }, 30000);
    
    // Nettoyage de l'intervalle lors du démontage du composant
    return () => clearInterval(interval);
  }, []); // Exécuté une seule fois au montage

  // Fonction pour récupérer les données environnementales
  const fetchData = async () => {
    try {
      const response = await coreAPI.getEnvironmentalData();
      if (response && response.data) {
        setData(response.data.results || response.data);
      } else {
        console.warn('Aucune donnée environnementale reçue');
        setData([]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour récupérer les alertes
  const fetchAlerts = async () => {
    try {
      const response = await alertsAPI.getAlerts();
      if (response && response.data) {
        setAlerts(response.data.results || response.data);
      } else {
        console.warn('Aucune alerte reçue');
        setAlerts([]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des alertes:', error);
      setAlerts([]);
    }
  };

  // Fonctions utilitaires pour obtenir les icônes et noms
  const getDataTypeIcon = (type: string) => {
    switch (type) {
      case 'T2M': return '🌡️';
      case 'PRECTOT': return '🌧️';
      case 'PRECTOTCORR': return '🌧️';
      case 'WS2M': return '💨';
      case 'RH2M': return '💧';
      case 'NDVI': return '🌱';
      default: return '📊';
    }
  };

  const getDataTypeName = (type: string) => {
    switch (type) {
      case 'T2M': return 'Température';
      case 'PRECTOT': return 'Précipitations';
      case 'PRECTOTCORR': return 'Précipitations';
      case 'WS2M': return 'Vitesse du vent';
      case 'RH2M': return 'Humidité relative';
      case 'NDVI': return 'Indice de végétation';
      default: return type;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'fire': return '🔥';
      case 'flood': return '🌊';
      case 'drought': return '☀️';
      case 'storm': return '⛈️';
      case 'earthquake': return '🌍';
      default: return '⚠️';
    }
  };

  const getAlertColor = (level: string) => {
    switch (level) {
      case 'critical': return '#ef4444'; // Rouge
      case 'high': return '#f97316';     // Orange
      case 'medium': return '#eab308';    // Jaune
      case 'low': return '#22c55e';      // Vert
      default: return '#6b7280';         // Gris
    }
  };

  // Groupement des données par localisation pour éviter les marqueurs superposés
  const groupedData = data && data.length > 0 ? data.reduce((acc, item) => {
    if (item && item.location && typeof item.location.latitude === 'number' && typeof item.location.longitude === 'number') {
      const key = `${item.location.latitude}-${item.location.longitude}`;
      if (!acc[key]) {
        acc[key] = {
          location: item.location,
          data: []
        };
      }
      acc[key].data.push(item);
    }
    return acc;
  }, {} as Record<string, { location: any; data: EnvironmentalData[] }>) : {};

  // Filtrage des données selon le type sélectionné
  const filteredData = selectedDataType 
    ? Object.values(groupedData).map(group => ({
        ...group,
        data: group.data.filter(item => item.data_type === selectedDataType)
      })).filter(group => group.data.length > 0)
    : Object.values(groupedData);

  // Filtrage des alertes selon le type sélectionné
  const filteredAlerts = alerts && alerts.length > 0 ? (selectedAlertType
    ? alerts.filter(alert => alert && alert.alert_type === selectedAlertType)
    : alerts) : [];

  // Obtention des types de données et d'alertes uniques pour les filtres
  const dataTypes = data && data.length > 0 ? [...new Set(data.map(item => item.data_type).filter(Boolean))] : [];
  const alertTypes = alerts && alerts.length > 0 ? [...new Set(alerts.map(alert => alert.alert_type).filter(Boolean))] : [];

  // Fonction pour supprimer tous les marqueurs et couches de la carte
  const clearMarkers = () => {
    if (markers && markers.length > 0) {
      markers.forEach(layer => {
        if (mapInstance && layer) {
          try {
            mapInstance.removeLayer(layer);
          } catch (error) {
            console.warn('Erreur lors de la suppression d\'un marqueur:', error);
          }
        }
      });
    }
    setMarkers([]);
  };

  // Effet pour initialiser la carte Leaflet
  useEffect(() => {
    let mounted = true;
    
    // Fonction d'initialisation avec délai pour s'assurer que le DOM est prêt
    const initializeMap = () => {
      // S'assure que nous sommes côté client (window existe) et que la carte n'est pas déjà initialisée
      if (typeof window !== 'undefined' && mapRef.current && !mapInstance) {
        console.log('Initialisation de la carte Leaflet...');
        
        // Import dynamique de Leaflet pour éviter les problèmes de SSR (Server-Side Rendering)
        import('leaflet').then((L) => {
          if (!mounted) return;
          
          console.log('Leaflet chargé:', L);
          
          // Correction du chemin des icônes Leaflet par défaut (problème courant avec Webpack/Next.js)
          delete (L.Icon.Default.prototype as any)._getIconUrl;
          L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
          });

          // Vérifier que l'élément DOM existe toujours
          if (!mapRef.current) {
            console.warn('Élément de carte non trouvé');
            return;
          }

          // Créer l'instance de la carte
          const map = L.map(mapRef.current, {
            center: [6.1375, 1.2123], // Coordonnées par défaut (Lomé, Togo)
            zoom: 8, // Niveau de zoom initial
            zoomControl: true, // Afficher les contrôles de zoom
            attributionControl: true // Afficher l'attribution des tuiles
          });

          console.log('Carte créée:', map);

          // Ajouter la couche de tuiles OpenStreetMap
          const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
            subdomains: ['a', 'b', 'c'] // Subdomains pour un meilleur chargement
          });
          
          osmLayer.addTo(map); // Ajouter la couche à la carte
          console.log('Couche OpenStreetMap ajoutée');

          // Ajouter des couches de tuiles alternatives en cas de problème avec OSM
          const cartoLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
            subdomains: 'abcd',
            maxZoom: 19
          });

          const esriLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, Esri China (Hong Kong), Esri (Thailand), TomTom, 2012',
            maxZoom: 19
          });

          // Créer un contrôle de couches pour permettre à l'utilisateur de choisir le fond de carte
          const baseMaps = {
            "OpenStreetMap": osmLayer,
            "CartoDB (Clair)": cartoLayer,
            "Esri World Street": esriLayer
          };

          L.control.layers(baseMaps).addTo(map);

          if (mounted) {
            setMapInstance(map); // Stocker l'instance de la carte dans l'état
            setLeafletInstance(L); // Stocker l'objet global Leaflet
            console.log('Carte initialisée avec succès');
          }
        }).catch((error) => {
          console.error('Erreur lors du chargement de Leaflet:', error);
        });
      }
    };

    // Délai pour s'assurer que le DOM est complètement chargé
    const timeoutId = setTimeout(initializeMap, 100);

    // Fonction de nettoyage pour la carte lors du démontage du composant
    return () => {
      mounted = false;
      clearTimeout(timeoutId);
      if (mapInstance) {
        console.log('Nettoyage de la carte...');
        mapInstance.remove(); // Supprime la carte du DOM et libère les ressources
        setMapInstance(null);
        setLeafletInstance(null);
      }
    };
  }, []); // Dépendances vides pour n'exécuter qu'une seule fois au montage

  // Effet séparé pour mettre à jour les marqueurs quand les données changent
  useEffect(() => {
    if (mapInstance && leafletInstance) {
      const L = leafletInstance;
      
      clearMarkers(); // Supprime tous les marqueurs/cercles précédents
      const newMarkers: any[] = []; // Tableau temporaire pour les nouveaux marqueurs

      // Ajout des marqueurs pour les données environnementales (seulement s'il y a des données)
      if (filteredData.length > 0) {
        filteredData.forEach((group) => {
        if (!group || !group.location || typeof group.location.latitude !== 'number' || typeof group.location.longitude !== 'number') {
          return;
        }
        
        const marker = L.marker([group.location.latitude, group.location.longitude], {
          // Utilisation de L.divIcon pour personnaliser l'apparence des marqueurs avec Tailwind CSS
          icon: L.divIcon({
            className: 'custom-marker',
            html: `
              <div class="relative">
                ${animationEnabled ? `
                  <div class="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-75"></div>
                  <div class="absolute inset-0 rounded-full bg-blue-300 animate-ping opacity-50" style="animation-delay: 0.5s;"></div>
                ` : ''}
                <div class="relative w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-sm font-bold">
                  📊
                </div>
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 16] // Point d'ancrage de l'icône
          })
        });

        // Contenu de la popup pour les données environnementales
        const popupContent = `
          <div class="p-2">
            <h4 class="font-semibold text-gray-900 mb-2">${group.location.name}</h4>
            <div class="space-y-1">
              ${group.data.map(item => `
                <div class="flex items-center justify-between text-sm">
                  <span class="flex items-center">
                    ${getDataTypeIcon(item.data_type)} ${getDataTypeName(item.data_type)}
                  </span>
                  <span class="font-medium">
                    ${item.value ? item.value.toFixed(2) : 'N/A'} ${item.unit}
                  </span>
                </div>
              `).join('')}
            </div>
            <div class="mt-2 text-xs text-gray-500">
              Source: ${group.data[0]?.source?.name || 'N/A'}
            </div>
          </div>
        `;

        marker.bindPopup(popupContent); // Attacher la popup au marqueur
        marker.addTo(mapInstance);      // Ajouter le marqueur à la carte
        newMarkers.push(marker);        // Ajouter à la liste des marqueurs gérés
      });
      }

      // Ajout des cercles et marqueurs pour les alertes (seulement s'il y a des alertes)
      if (filteredAlerts.length > 0) {
        filteredAlerts.forEach((alert) => {
        if (!alert || typeof alert.latitude !== 'number' || typeof alert.longitude !== 'number') {
          return;
        }
        
        const color = getAlertColor(alert.alert_level); // Couleur basée sur le niveau d'alerte
        const circle = L.circle([alert.latitude, alert.longitude], {
          radius: 5000, // Rayon du cercle en mètres (5km)
          color: color, // Couleur du contour
          fillColor: color, // Couleur de remplissage
          fillOpacity: 0.3, // Opacité du remplissage
          weight: 2 // Épaisseur du contour
        });

        // Contenu de la popup pour les alertes
        const popupContent = `
          <div class="p-2">
            <div class="flex items-center mb-2">
              <span class="text-xl mr-2">${getAlertIcon(alert.alert_type)}</span>
              <h4 class="font-semibold text-gray-900">${alert.title}</h4>
            </div>
            <p class="text-sm text-gray-600 mb-2">${alert.message}</p>
            <div class="text-xs text-gray-500">
              <p><strong>Type:</strong> ${alert.alert_type}</p>
              <p><strong>Niveau:</strong> ${alert.alert_level}</p>
              <p><strong>Confiance:</strong> ${(alert.confidence_score * 100).toFixed(1)}%</p>
              <p><strong>Localisation:</strong> ${alert.location?.name || 'N/A'}</p>
            </div>
          </div>
        `;

        circle.bindPopup(popupContent);
        circle.addTo(mapInstance);
        newMarkers.push(circle);

        // Ajout d'un marqueur personnalisé au centre du cercle pour les alertes
        const alertMarker = L.marker([alert.latitude, alert.longitude], {
          icon: L.divIcon({
            className: 'custom-alert-marker',
            html: `
              <div class="relative">
                ${animationEnabled ? `
                  <div class="absolute inset-0 rounded-full ${color.replace('#', 'bg-')} animate-ping opacity-75"></div>
                  <div class="absolute inset-0 rounded-full ${color.replace('#', 'bg-')} animate-ping opacity-50" style="animation-delay: 0.3s;"></div>
                  <div class="absolute inset-0 rounded-full ${color.replace('#', 'bg-')} animate-ping opacity-25" style="animation-delay: 0.6s;"></div>
                ` : ''}
                <div class="relative w-10 h-10 ${color.replace('#', 'bg-')} rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-lg font-bold">
                  ${getAlertIcon(alert.alert_type)}
                </div>
              </div>
            `,
            iconSize: [40, 40],
            iconAnchor: [20, 20]
          })
        });

        alertMarker.bindPopup(popupContent);
        alertMarker.addTo(mapInstance);
        newMarkers.push(alertMarker);
      });
      }

      setMarkers(newMarkers); // Mettre à jour l'état avec la nouvelle liste de marqueurs

      // Ajuster la vue de la carte pour inclure tous les marqueurs si des données sont présentes
      if (filteredData.length > 0 || filteredAlerts.length > 0) {
        try {
          const group = new L.featureGroup(); // Créer un groupe de couches pour les marqueurs
          filteredData.forEach(groupItem => {
            if (groupItem && groupItem.location && typeof groupItem.location.latitude === 'number' && typeof groupItem.location.longitude === 'number') {
              group.addLayer(L.marker([groupItem.location.latitude, groupItem.location.longitude]));
            }
          });
          filteredAlerts.forEach(alertItem => {
            if (alertItem && typeof alertItem.latitude === 'number' && typeof alertItem.longitude === 'number') {
              group.addLayer(L.marker([alertItem.latitude, alertItem.longitude]));
            }
          });
          // Adapter la carte pour qu'elle contienne tous les marqueurs, avec un léger rembourrage
          if (group.getLayers().length > 0) {
            mapInstance.fitBounds(group.getBounds().pad(0.1));
          }
        } catch (error) {
          console.warn('Erreur lors de l\'ajustement de la vue de la carte:', error);
        }
      }
    }
  }, [mapInstance, leafletInstance, filteredData, filteredAlerts, animationEnabled]);

  // Affichage d'un loader pendant le chargement initial
  if (loading) {
    return (
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark p-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement de la carte...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
      <div className="p-4 border-b border-stroke dark:border-strokedark">
        <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
          Carte Interactive des Données (Version Corrigée)
        </h3>
        
        {/* Section des filtres */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type de données
            </label>
            <select
              value={selectedDataType}
              onChange={(e) => setSelectedDataType(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
            >
              <option value="">Tous les types</option>
              {dataTypes.map((type, index) => (
                <option key={`type-${type}-${index}`} value={type}>
                  {getDataTypeName(type)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type d'alerte
            </label>
            <select
              value={selectedAlertType}
              onChange={(e) => setSelectedAlertType(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
            >
              <option value="">Tous les types</option>
              {alertTypes.map((type, index) => (
                <option key={`alert-${type}-${index}`} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end space-x-2">
            <button
              onClick={() => setAnimationEnabled(!animationEnabled)}
              className={`px-4 py-2 rounded text-sm ${
                animationEnabled 
                  ? 'bg-green-600 text-white hover:bg-green-700' 
                  : 'bg-gray-600 text-white hover:bg-gray-700'
              }`}
            >
              {animationEnabled ? 'Animations ON' : 'Animations OFF'}
            </button>
            <button
              onClick={() => {
                fetchData();
                fetchAlerts();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
            >
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Conteneur de la carte Leaflet */}
      <div 
        ref={mapRef} 
        className="w-full h-96 rounded-lg" // Classes Tailwind pour la taille et le style
        style={{ 
          minHeight: '400px', // Hauteur minimale pour que la carte soit visible
          height: '400px',
          width: '100%',
          position: 'relative'
        }}
      />

      {/* Panel des données récentes et alertes actives */}
      <div className="p-4 border-t border-stroke dark:border-strokedark">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Données récentes</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {filteredData.slice(0, 5).map((group, index) => (
                <div key={index} className="text-sm border-b border-gray-200 dark:border-gray-700 pb-2">
                  <div className="font-medium text-gray-900 dark:text-white">
                    {group.location.name}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400 text-xs">
                    {group.location.latitude.toFixed(4)}, {group.location.longitude.toFixed(4)}
                  </div>
                  <div className="mt-1">
                    {group.data.slice(0, 2).map((item, itemIndex) => (
                      <div key={itemIndex} className="flex items-center justify-between text-xs">
                        <span>{getDataTypeIcon(item.data_type)} {getDataTypeName(item.data_type)}</span>
                        <span>{item.value ? item.value.toFixed(1) : 'N/A'} {item.unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {filteredAlerts.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Alertes actives</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {filteredAlerts.slice(0, 3).map((alert) => (
                  <div key={alert.id} className="text-sm p-2 rounded border-l-4" style={{ borderLeftColor: getAlertColor(alert.alert_level) }}>
                    <div className="flex items-center">
                      <span className="mr-2">{getAlertIcon(alert.alert_type)}</span>
                      <span className="font-medium text-xs">{alert.title}</span>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {alert.location?.name || 'N/A'} - {alert.alert_level}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Légende de la carte */}
      <div className="p-4 border-t border-stroke dark:border-strokedark">
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>Données environnementales</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Alertes critiques</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span>Alertes élevées</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>Alertes modérées</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Alertes faibles</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveMapFixed;