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

const PreciseMap: React.FC = () => {
  const [data, setData] = useState<EnvironmentalData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataType, setSelectedDataType] = useState<string>('');
  const [selectedAlertType, setSelectedAlertType] = useState<string>('');
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const [mapCenter, setMapCenter] = useState({ lat: 6.1375, lng: 1.2123 }); // Lomé par défaut
  const [mapZoom, setMapZoom] = useState(8);
  const iframeRef = useRef<HTMLIFrameElement>(null);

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
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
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

  // Calculer les limites de la carte
  const allPoints = [
    ...filteredData.map(group => ({ lat: group.location.latitude, lng: group.location.longitude })),
    ...filteredAlerts.map(alert => ({ lat: alert.latitude, lng: alert.longitude }))
  ];

  const bounds = allPoints.length > 0 ? {
    minLat: Math.min(...allPoints.map(p => p.lat)),
    maxLat: Math.max(...allPoints.map(p => p.lat)),
    minLng: Math.min(...allPoints.map(p => p.lng)),
    maxLng: Math.max(...allPoints.map(p => p.lng))
  } : {
    minLat: 5.5, maxLat: 6.5, minLng: 0.5, maxLng: 2.0 // Togo par défaut
  };

  // Mettre à jour le centre de la carte si on a des données
  useEffect(() => {
    if (allPoints.length > 0) {
      const centerLat = (bounds.minLat + bounds.maxLat) / 2;
      const centerLng = (bounds.minLng + bounds.maxLng) / 2;
      setMapCenter({ lat: centerLat, lng: centerLng });
    }
  }, [allPoints.length, bounds]);

  // Fonction pour convertir les coordonnées en pixels sur l'iframe
  const getPixelPosition = (lat: number, lng: number) => {
    // Calculer la position relative dans les limites de la carte
    const latPercent = (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat);
    const lngPercent = (lng - bounds.minLng) / (bounds.maxLng - bounds.minLng);
    
    return {
      x: lngPercent * 100,
      y: (1 - latPercent) * 100 // Inverser Y pour SVG
    };
  };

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
          Carte Précise des Données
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

      {/* Carte avec iframe et marqueurs précis */}
      <div className="relative overflow-hidden" style={{ height: '500px' }}>
        {/* Carte de fond OpenStreetMap */}
        <div className="absolute inset-0">
          <iframe
            ref={iframeRef}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${bounds.minLng - 0.1},${bounds.minLat - 0.1},${bounds.maxLng + 0.1},${bounds.maxLat + 0.1}&layer=mapnik&marker=${mapCenter.lat},${mapCenter.lng}`}
            width="100%"
            height="100%"
            style={{ border: 'none' }}
            title="Carte précise des données environnementales"
          />
        </div>
        
        {/* Overlay avec marqueurs précis */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Marqueurs des données environnementales */}
          {filteredData.map((group, index) => {
            const position = getPixelPosition(group.location.latitude, group.location.longitude);
            
            return (
              <div
                key={`data-${index}`}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer group"
                style={{
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                  animation: animationEnabled ? 'dataPulse 2s infinite' : 'none'
                }}
                title={`${group.location.name}: ${group.data.map(d => `${getDataTypeName(d.data_type)}: ${d.value?.toFixed(1) || 'N/A'} ${d.unit}`).join(', ')}`}
              >
                <div className="relative">
                  {/* Ondes de propagation */}
                  {animationEnabled && (
                    <>
                      <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-75"></div>
                      <div className="absolute inset-0 rounded-full bg-blue-300 animate-ping opacity-50" style={{ animationDelay: '0.5s' }}></div>
                    </>
                  )}
                  {/* Marqueur principal */}
                  <div className="relative w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-sm font-bold hover:scale-125 hover:bg-blue-600 transition-all">
                    📊
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-black text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    {group.location.name}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Marqueurs des alertes */}
          {filteredAlerts.map((alert) => {
            const position = getPixelPosition(alert.latitude, alert.longitude);
            const color = getAlertColor(alert.alert_level);
            
            return (
              <div
                key={alert.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer group"
                style={{
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                  animation: animationEnabled ? 'alertPulse 1.5s infinite' : 'none'
                }}
                title={`${alert.title} - ${alert.location?.name || 'N/A'} (${alert.alert_level})`}
              >
                <div className="relative">
                  {/* Ondes d'alerte */}
                  {animationEnabled && (
                    <>
                      <div className={`absolute inset-0 rounded-full ${color} animate-ping opacity-75`}></div>
                      <div className={`absolute inset-0 rounded-full ${color} animate-ping opacity-50`} style={{ animationDelay: '0.3s' }}></div>
                      <div className={`absolute inset-0 rounded-full ${color} animate-ping opacity-25`} style={{ animationDelay: '0.6s' }}></div>
                    </>
                  )}
                  {/* Marqueur d'alerte */}
                  <div className={`relative w-10 h-10 ${color} rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-lg font-bold hover:scale-125 transition-all`}>
                    {getAlertIcon(alert.alert_type)}
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-red-600 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    {alert.title}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Panel des données */}
        <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg max-w-xs max-h-80 overflow-y-auto">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Données récentes</h4>
          <div className="space-y-2">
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

        {/* Panel des alertes */}
        {filteredAlerts.length > 0 && (
          <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg max-w-xs max-h-40 overflow-y-auto">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Alertes actives</h4>
            <div className="space-y-2">
              {filteredAlerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className={`text-sm p-2 rounded border-l-4 ${getAlertColor(alert.alert_level)} border-opacity-50`}>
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

      {/* CSS pour les animations */}
      <style jsx>{`
        @keyframes dataPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        
        @keyframes alertPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
      `}</style>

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

export default PreciseMap;
