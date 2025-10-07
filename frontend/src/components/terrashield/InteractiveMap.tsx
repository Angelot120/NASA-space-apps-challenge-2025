'use client';

import React, { useEffect, useState, useRef } from 'react';
import { coreAPI, alertsAPI } from '@/lib/api';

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

const InteractiveMap: React.FC = () => {
  const [data, setData] = useState<EnvironmentalData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataType, setSelectedDataType] = useState<string>('');
  const [selectedAlertType, setSelectedAlertType] = useState<string>('');
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [leafletInstance, setLeafletInstance] = useState<any>(null);

  useEffect(() => {
    fetchData();
    fetchAlerts();
    
    // Actualisation automatique toutes les 30 secondes
    const interval = setInterval(() => {
      fetchData();
      fetchAlerts();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const response = await coreAPI.getEnvironmentalData();
      setData(response.data.results || response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await alertsAPI.getAlerts();
      setAlerts(response.data.results || response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des alertes:', error);
    }
  };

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
      case 'critical': return '#ef4444';
      case 'high': return '#f97316';
      case 'medium': return '#eab308';
      case 'low': return '#22c55e';
      default: return '#6b7280';
    }
  };

  // Grouper les données par localisation
  const groupedData = data.reduce((acc, item) => {
    const key = `${item.location.latitude}-${item.location.longitude}`;
    if (!acc[key]) {
      acc[key] = {
        location: item.location,
        data: []
      };
    }
    acc[key].data.push(item);
    return acc;
  }, {} as Record<string, { location: any; data: EnvironmentalData[] }>);

  const filteredData = selectedDataType 
    ? Object.values(groupedData).map(group => ({
        ...group,
        data: group.data.filter(item => item.data_type === selectedDataType)
      })).filter(group => group.data.length > 0)
    : Object.values(groupedData);

  const filteredAlerts = selectedAlertType
    ? alerts.filter(alert => alert.alert_type === selectedAlertType)
    : alerts;

  const dataTypes = [...new Set(data.map(item => item.data_type))];
  const alertTypes = [...new Set(alerts.map(alert => alert.alert_type))];

  // Initialiser la carte avec Leaflet
  useEffect(() => {
    if (typeof window !== 'undefined' && mapRef.current && !mapInstance) {
      import('leaflet').then((L) => {
        // Configuration des icônes Leaflet
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });

        // Créer la carte
        const map = L.map(mapRef.current!, {
          center: [6.1375, 1.2123], // Lomé par défaut
          zoom: 8
        });

        // Ajouter la couche de tuiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        setMapInstance(map);
        setLeafletInstance(L);
      });
    }

    return () => {
      if (mapInstance) {
        mapInstance.remove();
        setMapInstance(null);
        setLeafletInstance(null);
      }
    };
  }, []);

  // Mettre à jour les marqueurs quand les données changent
  useEffect(() => {
    if (mapInstance && leafletInstance) {
      const L = leafletInstance;
      
      // Supprimer tous les marqueurs existants
      mapInstance.eachLayer((layer: any) => {
        if (layer instanceof L.Marker || layer instanceof L.Circle) {
          mapInstance.removeLayer(layer);
        }
      });

      // Ajouter les marqueurs des données environnementales
      filteredData.forEach((group) => {
        const marker = L.marker([group.location.latitude, group.location.longitude], {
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
            iconAnchor: [16, 16]
          })
        });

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

        marker.bindPopup(popupContent);
        marker.addTo(mapInstance);
      });

      // Ajouter les cercles des alertes
      filteredAlerts.forEach((alert) => {
        const color = getAlertColor(alert.alert_level);
        const circle = L.circle([alert.latitude, alert.longitude], {
          radius: 5000, // 5km de rayon
          color: color,
          fillColor: color,
          fillOpacity: 0.3,
          weight: 2
        });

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

        // Ajouter un marqueur au centre du cercle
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
      });

      // Ajuster la vue pour inclure tous les marqueurs
      if (filteredData.length > 0 || filteredAlerts.length > 0) {
        const group = new L.featureGroup();
        filteredData.forEach(group => {
          group.addLayer(L.marker([group.location.latitude, group.location.longitude]));
        });
        filteredAlerts.forEach(alert => {
          group.addLayer(L.marker([alert.latitude, alert.longitude]));
        });
        mapInstance.fitBounds(group.getBounds().pad(0.1));
      }
    }
  }, [mapInstance, leafletInstance, filteredData, filteredAlerts, animationEnabled]);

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
          Carte Interactive des Données
        </h3>
        
        {/* Filtres */}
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

      {/* Carte Leaflet */}
      <div 
        ref={mapRef} 
        className="w-full h-96 rounded-lg"
        style={{ minHeight: '400px' }}
      />

      {/* Panel des données */}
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

      {/* Légende */}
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

export default InteractiveMap;
