'use client';

import React, { useEffect, useState } from 'react';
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

const SVGMap: React.FC = () => {
  const [data, setData] = useState<EnvironmentalData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataType, setSelectedDataType] = useState<string>('');
  const [selectedAlertType, setSelectedAlertType] = useState<string>('');
  const [animationEnabled, setAnimationEnabled] = useState(true);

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

  const mapWidth = 800;
  const mapHeight = 500;
  const padding = 50;

  const latRange = bounds.maxLat - bounds.minLat;
  const lngRange = bounds.maxLng - bounds.minLng;
  const scale = Math.min(
    (mapWidth - 2 * padding) / lngRange,
    (mapHeight - 2 * padding) / latRange
  );

  // Fonction de projection géographique correcte
  const projectPoint = (lat: number, lng: number) => ({
    x: padding + (lng - bounds.minLng) * scale,
    y: mapHeight - padding - (lat - bounds.minLat) * scale
  });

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
          Carte SVG des Données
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

      {/* Carte SVG */}
      <div className="relative overflow-hidden" style={{ height: '500px' }}>
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${mapWidth} ${mapHeight}`}
          className="bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-800 dark:to-gray-900"
        >
          {/* Grille de fond */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e7eb" strokeWidth="1" opacity="0.3"/>
            </pattern>
            <pattern id="ocean" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="1" fill="#3b82f6" opacity="0.1"/>
            </pattern>
          </defs>
          
          {/* Fond de la carte */}
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Zone de la carte */}
          <rect
            x={padding}
            y={padding}
            width={mapWidth - 2 * padding}
            height={mapHeight - 2 * padding}
            fill="url(#ocean)"
            stroke="#3b82f6"
            strokeWidth="2"
            rx="10"
          />

          {/* Marqueurs des données environnementales */}
          {filteredData.map((group, index) => {
            const point = projectPoint(group.location.latitude, group.location.longitude);
            return (
              <g key={`data-${index}`}>
                {/* Ondes de propagation */}
                {animationEnabled && (
                  <>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="20"
                      fill="#3b82f6"
                      opacity="0.2"
                      className="animate-ping"
                    />
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="15"
                      fill="#3b82f6"
                      opacity="0.3"
                      className="animate-ping"
                      style={{ animationDelay: '0.5s' }}
                    />
                  </>
                )}
                {/* Marqueur principal */}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="12"
                  fill="#3b82f6"
                  stroke="#ffffff"
                  strokeWidth="3"
                  className="cursor-pointer hover:r-16 transition-all"
                />
                <text
                  x={point.x}
                  y={point.y + 4}
                  textAnchor="middle"
                  className="text-sm font-bold fill-white pointer-events-none"
                >
                  📊
                </text>
                {/* Label */}
                <text
                  x={point.x}
                  y={point.y - 20}
                  textAnchor="middle"
                  className="text-xs font-medium fill-gray-800 dark:fill-white pointer-events-none"
                >
                  {group.location.name}
                </text>
              </g>
            );
          })}

          {/* Cercles des alertes */}
          {filteredAlerts.map((alert) => {
            const point = projectPoint(alert.latitude, alert.longitude);
            const color = getAlertColor(alert.alert_level);
            return (
              <g key={alert.id}>
                {/* Ondes d'alerte */}
                {animationEnabled && (
                  <>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="25"
                      fill={color}
                      opacity="0.3"
                      className="animate-ping"
                    />
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="20"
                      fill={color}
                      opacity="0.4"
                      className="animate-ping"
                      style={{ animationDelay: '0.3s' }}
                    />
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="15"
                      fill={color}
                      opacity="0.5"
                      className="animate-ping"
                      style={{ animationDelay: '0.6s' }}
                    />
                  </>
                )}
                {/* Cercle d'alerte principal */}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="15"
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="3"
                  className="cursor-pointer hover:r-18 transition-all"
                />
                <text
                  x={point.x}
                  y={point.y + 5}
                  textAnchor="middle"
                  className="text-lg font-bold fill-white pointer-events-none"
                >
                  {getAlertIcon(alert.alert_type)}
                </text>
                {/* Label d'alerte */}
                <text
                  x={point.x}
                  y={point.y - 25}
                  textAnchor="middle"
                  className="text-xs font-medium fill-red-600 dark:fill-red-400 pointer-events-none"
                >
                  {alert.title}
                </text>
              </g>
            );
          })}

          {/* Légende des coordonnées */}
          <g>
            <rect
              x="20"
              y="20"
              width="200"
              height="80"
              fill="rgba(255,255,255,0.9)"
              stroke="#e5e7eb"
              strokeWidth="1"
              rx="8"
            />
            <text x="30" y="40" className="text-sm font-semibold fill-gray-800">
              Limites de la carte
            </text>
            <text x="30" y="55" className="text-xs fill-gray-600">
              Lat: {bounds.minLat.toFixed(3)} - {bounds.maxLat.toFixed(3)}
            </text>
            <text x="30" y="70" className="text-xs fill-gray-600">
              Lng: {bounds.minLng.toFixed(3)} - {bounds.maxLng.toFixed(3)}
            </text>
            <text x="30" y="85" className="text-xs fill-gray-600">
              Points: {allPoints.length}
            </text>
          </g>
        </svg>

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

export default SVGMap;
