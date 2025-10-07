'use client';

import React, { useEffect, useState } from 'react';
import { coreAPI } from '@/lib/api';
import EnvironmentalDataMap from '@/components/terrashield/EnvironmentalDataMap';

interface EnvironmentalData {
  id: number;
  data_type: string;
  value: number;
  unit: string;
  timestamp: string;
  location: {
    name: string;
    latitude: number;
    longitude: number;
  };
  source: {
    name: string;
  };
}

interface DataSource {
  id: number;
  name: string;
  source_type: string;
  last_sync: string | null;
  status: string;
}

const EnvironmentalDataPage: React.FC = () => {
  const [data, setData] = useState<EnvironmentalData[]>([]);
  const [sources, setSources] = useState<DataSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<string>('');

  useEffect(() => {
    fetchData();
    fetchSources();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await coreAPI.getEnvironmentalData();
      setData(response.data.results || response.data);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSources = async () => {
    try {
      const response = await coreAPI.getDataSources();
      setSources(response.data.results || response.data);
    } catch (err) {
      console.error('Erreur sources:', err);
    }
  };

  const filteredData = data.filter(item => {
    if (selectedType && item.data_type !== selectedType) return false;
    if (selectedLocation && item.location.name !== selectedLocation) return false;
    return true;
  });

  const dataTypes = [...new Set(data.map(item => item.data_type).filter(Boolean))];
  const locations = [...new Set(data.map(item => item.location?.name).filter(Boolean))];

  const getDataTypeIcon = (type: string) => {
    switch (type) {
      case 'T2M': return '🌡️';
      case 'PRECTOT': return '🌧️';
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
      case 'WS2M': return 'Vitesse du vent';
      case 'RH2M': return 'Humidité relative';
      case 'NDVI': return 'Indice de végétation';
      default: return type;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des données...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Données Environnementales
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Visualisez et analysez les données environnementales collectées en temps réel
        </p>
      </div>

      {/* Filtres */}
      <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type de données
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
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
              Localisation
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
            >
              <option value="">Toutes les localisations</option>
              {locations.map((location, index) => (
                <option key={`location-${location}-${index}`} value={location}>{location}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchData}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {data.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Points de données
          </div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {dataTypes.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Types de données
          </div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {locations.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Localisations
          </div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {sources.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Sources actives
          </div>
        </div>
      </div>

      {/* Carte des données */}
      <div className="mb-6">
        <EnvironmentalDataMap />
      </div>

      {/* Tableau des données */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-4 border-b border-stroke dark:border-strokedark">
          <h3 className="text-lg font-semibold text-black dark:text-white">
            Données Récentes
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Valeur
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Localisation
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Source
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    {error ? error : 'Aucune donnée disponible'}
                  </td>
                </tr>
              ) : (
                filteredData.slice(0, 50).map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg mr-2">{getDataTypeIcon(item.data_type)}</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {getDataTypeName(item.data_type)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-sm text-gray-900 dark:text-white">
                        {item.value ? item.value.toFixed(2) : 'N/A'} {item.unit || ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {item.location?.name || 'N/A'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {item.location?.latitude ? item.location.latitude.toFixed(4) : 'N/A'}, {item.location?.longitude ? item.location.longitude.toFixed(4) : 'N/A'}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-sm text-gray-900 dark:text-white">
                        {item.source?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(item.timestamp).toLocaleString('fr-FR')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sources de données */}
      <div className="mt-6 bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-4 border-b border-stroke dark:border-strokedark">
          <h3 className="text-lg font-semibold text-black dark:text-white">
            Sources de Données
          </h3>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sources.map((source) => (
              <div key={source.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-black dark:text-white">{source.name}</h4>
                  <span className={`px-2 py-1 rounded text-xs ${
                    source.status === 'active' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                  }`}>
                    {source.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Type: {source.source_type}
                </p>
                {source.last_sync && (
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    Dernière sync: {new Date(source.last_sync).toLocaleString('fr-FR')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnvironmentalDataPage;