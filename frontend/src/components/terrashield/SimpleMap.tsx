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

const SimpleMap: React.FC = () => {
  const [data, setData] = useState<EnvironmentalData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataType, setSelectedDataType] = useState<string>('');
  const [selectedAlertType, setSelectedAlertType] = useState<string>('');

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
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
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

  return (
    <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
      <div className="p-4 border-b border-stroke dark:border-strokedark">
        <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
          Carte des Données Environnementales
        </h3>
        
        {/* Filtres */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
        </div>
      </div>

      {/* Carte simplifiée avec OpenStreetMap */}
      <div className="h-96 relative">
        <iframe
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${getBoundingBox()}&layer=mapnik&marker=6.1375,1.2123`}
          width="100%"
          height="100%"
          style={{ border: 'none', borderRadius: '0 0 0.5rem 0.5rem' }}
          title="Carte des données environnementales"
        />
        
        {/* Overlay avec les données */}
        <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg max-w-xs">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Données récentes</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {filteredData.slice(0, 5).map((group, index) => (
              <div key={index} className="text-sm">
                <div className="font-medium text-gray-900 dark:text-white">
                  {group.location.name}
                </div>
                <div className="text-gray-600 dark:text-gray-400">
                  {group.data.slice(0, 2).map((item, itemIndex) => (
                    <div key={itemIndex} className="flex items-center justify-between">
                      <span>{getDataTypeIcon(item.data_type)} {getDataTypeName(item.data_type)}</span>
                      <span>{item.value ? item.value.toFixed(1) : 'N/A'} {item.unit}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Overlay avec les alertes */}
        {filteredAlerts.length > 0 && (
          <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg max-w-xs">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Alertes actives</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {filteredAlerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className={`text-sm p-2 rounded border ${getAlertColor(alert.alert_level)}`}>
                  <div className="flex items-center">
                    <span className="mr-2">{getAlertIcon(alert.alert_type)}</span>
                    <span className="font-medium">{alert.title}</span>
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
        </div>
      </div>
    </div>
  );

  function getBoundingBox() {
    if (filteredData.length === 0) {
      return '1.0,6.0,1.5,6.5'; // Bbox par défaut pour le Togo
    }
    
    const lats = filteredData.map(group => group.location.latitude);
    const lngs = filteredData.map(group => group.location.longitude);
    
    const minLat = Math.min(...lats) - 0.1;
    const maxLat = Math.max(...lats) + 0.1;
    const minLng = Math.min(...lngs) - 0.1;
    const maxLng = Math.max(...lngs) + 0.1;
    
    return `${minLng},${minLat},${maxLng},${maxLat}`;
  }
};

export default SimpleMap;
