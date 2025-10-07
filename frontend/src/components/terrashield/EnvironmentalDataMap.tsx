'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { coreAPI, alertsAPI } from '@/lib/api';
import SafeMap from './SafeMap';
import SimpleMap from './SimpleMap';
import CoordinateMap from './CoordinateMap';
import GeographicMap from './GeographicMap';
import DynamicMap from './DynamicMap';
import SVGMap from './SVGMap';
import PreciseMap from './PreciseMap';
import InteractiveMap from './InteractiveMap';
import InteractiveMapFixed from './InteractiveMapFixed';
import WorkingMap from './WorkingMap';

// Import dynamique pour éviter les erreurs SSR
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });
const Circle = dynamic(() => import('react-leaflet').then(mod => mod.Circle), { ssr: false });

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

const EnvironmentalDataMap: React.FC = () => {
  const [data, setData] = useState<EnvironmentalData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataType, setSelectedDataType] = useState<string>('');
  const [selectedAlertType, setSelectedAlertType] = useState<string>('');
  const [mapType, setMapType] = useState<'coordinate' | 'geographic' | 'dynamic' | 'svg' | 'precise' | 'interactive' | 'interactive-fixed' | 'working' | 'simple'>('interactive-fixed'); // Utiliser la carte corrigée par défaut

  useEffect(() => {
    fetchData();
    fetchAlerts();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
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
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#d97706';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  };

  const getDataColor = (type: string, value: number) => {
    switch (type) {
      case 'T2M':
        if (value > 30) return '#dc2626'; // Rouge pour chaud
        if (value > 20) return '#ea580c'; // Orange
        if (value > 10) return '#16a34a'; // Vert
        return '#3b82f6'; // Bleu pour froid
      case 'PRECTOTCORR':
      case 'PRECTOT':
        if (value > 10) return '#3b82f6'; // Bleu pour beaucoup de pluie
        if (value > 1) return '#60a5fa'; // Bleu clair
        return '#e5e7eb'; // Gris pour peu de pluie
      case 'RH2M':
        if (value > 80) return '#3b82f6'; // Bleu pour humide
        if (value > 60) return '#60a5fa'; // Bleu clair
        return '#e5e7eb'; // Gris pour sec
      case 'WS2M':
        if (value > 10) return '#dc2626'; // Rouge pour vent fort
        if (value > 5) return '#ea580c'; // Orange
        return '#16a34a'; // Vert pour vent faible
      default:
        return '#6b7280';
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

  // Utiliser la carte appropriée selon le type sélectionné
  if (mapType === 'coordinate') {
    return <CoordinateMap />;
  }
  
  if (mapType === 'geographic') {
    return <GeographicMap />;
  }
  
  if (mapType === 'dynamic') {
    return <DynamicMap />;
  }
  
  if (mapType === 'svg') {
    return <SVGMap />;
  }
  
  if (mapType === 'precise') {
    return <PreciseMap />;
  }
  
  if (mapType === 'interactive') {
    return <InteractiveMap />;
  }
  
  if (mapType === 'interactive-fixed') {
    return <InteractiveMapFixed />;
  }
  
  if (mapType === 'working') {
    return <WorkingMap />;
  }
  
  if (mapType === 'simple') {
    return <SimpleMap />;
  }

  return (
    <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
      <div className="p-4 border-b border-stroke dark:border-strokedark">
        <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
          Carte des Données Environnementales
        </h3>
        
        {/* Filtres */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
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
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type de carte
            </label>
            <select
              value={mapType}
              onChange={(e) => setMapType(e.target.value as 'coordinate' | 'geographic' | 'dynamic' | 'svg' | 'precise' | 'interactive' | 'interactive-fixed' | 'working' | 'simple')}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
            >
              <option value="interactive-fixed">Carte Interactive (Corrigée) - Recommandé</option>
              <option value="working">Carte Fonctionnelle</option>
              <option value="interactive">Interactive (Original)</option>
              <option value="precise">Précise</option>
              <option value="svg">SVG</option>
              <option value="dynamic">Dynamique</option>
              <option value="geographic">Géographique</option>
              <option value="coordinate">Coordonnées SVG</option>
              <option value="simple">OpenStreetMap</option>
            </select>
          </div>
          <div className="flex items-end">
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

      <SafeMap center={[6.1375, 1.2123]} zoom={6} className="h-96">
        {/* Marqueurs pour les données environnementales */}
        {filteredData.map((group, index) => (
          <Marker
            key={`data-${index}`}
            position={[group.location.latitude, group.location.longitude]}
          >
            <Popup>
              <div className="p-2">
                <h4 className="font-semibold text-gray-900 mb-2">{group.location.name}</h4>
                <div className="space-y-1">
                  {group.data.map((item, itemIndex) => (
                    <div key={itemIndex} className="flex items-center justify-between text-sm">
                      <span className="flex items-center">
                        {getDataTypeIcon(item.data_type)} {getDataTypeName(item.data_type)}
                      </span>
                      <span className="font-medium">
                        {item.value ? item.value.toFixed(2) : 'N/A'} {item.unit}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Source: {group.data[0]?.source?.name || 'N/A'}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Cercles colorés pour les alertes */}
        {filteredAlerts.map((alert) => (
          <Circle
            key={alert.id}
            center={[alert.latitude, alert.longitude]}
            radius={5000} // 5km de rayon
            pathOptions={{
              color: getAlertColor(alert.alert_level),
              fillColor: getAlertColor(alert.alert_level),
              fillOpacity: 0.3,
              weight: 2
            }}
          >
            <Popup>
              <div className="p-2">
                <div className="flex items-center mb-2">
                  <span className="text-xl mr-2">{getAlertIcon(alert.alert_type)}</span>
                  <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                </div>
                <p className="text-sm text-gray-600 mb-2">{alert.message}</p>
                <div className="text-xs text-gray-500">
                  <p><strong>Type:</strong> {alert.alert_type}</p>
                  <p><strong>Niveau:</strong> {alert.alert_level}</p>
                  <p><strong>Confiance:</strong> {(alert.confidence_score * 100).toFixed(1)}%</p>
                  <p><strong>Localisation:</strong> {alert.location?.name || 'N/A'}</p>
                </div>
              </div>
            </Popup>
          </Circle>
        ))}
      </SafeMap>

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
        </div>
      </div>
    </div>
  );
};

export default EnvironmentalDataMap;
