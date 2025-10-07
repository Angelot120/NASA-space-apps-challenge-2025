'use client';

import React, { useEffect, useState } from 'react';
import { coreAPI, nasaAPI } from '@/lib/api';

interface DataSource {
  id: number;
  name: string;
  source_type: string;
  api_url: string;
  description: string;
  last_sync: string | null;
  status: string;
  api_key?: string;
}

interface NASAStatus {
  data_points_24h: number;
  alerts_24h: number;
  data_sources: number;
  locations: number;
  last_sync: string | null;
  nasa_apis: {
    firms_configured: boolean;
    power_configured: boolean;
    eonet_configured: boolean;
  };
}

const DataSourcesPage: React.FC = () => {
  const [sources, setSources] = useState<DataSource[]>([]);
  const [nasaStatus, setNasaStatus] = useState<NASAStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [testingConnection, setTestingConnection] = useState(false);

  useEffect(() => {
    fetchSources();
    fetchNASAStatus();
  }, []);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const response = await coreAPI.getDataSources();
      setSources(response.data.results || response.data);
    } catch (err) {
      setError('Erreur lors du chargement des sources');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNASAStatus = async () => {
    try {
      const response = await nasaAPI.getStatus();
      setNasaStatus(response.data);
    } catch (err) {
      console.error('Erreur NASA status:', err);
    }
  };

  const testConnection = async () => {
    try {
      setTestingConnection(true);
      const response = await nasaAPI.testConnection();
      alert('Test de connexion terminé ! Vérifiez les résultats dans le panneau NASA.');
    } catch (err) {
      alert('Erreur lors du test de connexion');
      console.error('Erreur test:', err);
    } finally {
      setTestingConnection(false);
    }
  };

  const triggerDataFetch = async () => {
    try {
      const response = await nasaAPI.triggerDataFetch();
      alert('Récupération des données lancée ! Les données seront disponibles dans quelques minutes.');
      // Rafraîchir les sources après un délai
      setTimeout(() => {
        fetchSources();
        fetchNASAStatus();
      }, 2000);
    } catch (err) {
      alert('Erreur lors du lancement de la récupération');
      console.error('Erreur trigger:', err);
    }
  };

  const getSourceIcon = (type: string) => {
    switch (type) {
      case 'nasa_firms': return '🔥';
      case 'nasa_power': return '🌤️';
      case 'nasa_eonet': return '🌍';
      case 'weather': return '🌦️';
      case 'sentinel': return '🛰️';
      default: return '📡';
    }
  };

  const getSourceName = (type: string) => {
    switch (type) {
      case 'nasa_firms': return 'NASA FIRMS';
      case 'nasa_power': return 'NASA POWER';
      case 'nasa_eonet': return 'NASA EONET';
      case 'weather': return 'Météo Locale';
      case 'sentinel': return 'Sentinel Hub';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      case 'inactive': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
      case 'error': return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      default: return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des sources...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Sources de Données
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez et surveillez les sources de données externes et internes
        </p>
      </div>

      {/* Actions rapides */}
      <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark mb-6">
        <div className="flex flex-wrap gap-4">
          <button
            onClick={testConnection}
            disabled={testingConnection}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {testingConnection ? 'Test en cours...' : 'Tester Connexions NASA'}
          </button>
          <button
            onClick={triggerDataFetch}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Récupérer Données NASA
          </button>
          <button
            onClick={fetchSources}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Actualiser
          </button>
        </div>
      </div>

      {/* Statut NASA */}
      {nasaStatus && (
        <div className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 p-6 rounded-lg border border-stroke dark:border-strokedark mb-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            🌍 Statut des APIs NASA
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {nasaStatus.data_points_24h}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Points de données (24h)
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {nasaStatus.alerts_24h}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Alertes (24h)
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {nasaStatus.data_sources}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Sources actives
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {nasaStatus.locations}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Localisations
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Configuration des APIs NASA */}
      {nasaStatus && (
        <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark mb-6">
          <div className="p-4 border-b border-stroke dark:border-strokedark">
            <h3 className="text-lg font-semibold text-black dark:text-white">
              Configuration des APIs NASA
            </h3>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${nasaStatus.nasa_apis.firms_configured ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-gray-700 dark:text-gray-300">NASA FIRMS (Feux)</span>
                <span className={`px-2 py-1 rounded text-xs ${nasaStatus.nasa_apis.firms_configured ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'}`}>
                  {nasaStatus.nasa_apis.firms_configured ? 'Configuré' : 'Non configuré'}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${nasaStatus.nasa_apis.power_configured ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-gray-700 dark:text-gray-300">NASA POWER (Météo)</span>
                <span className={`px-2 py-1 rounded text-xs ${nasaStatus.nasa_apis.power_configured ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'}`}>
                  {nasaStatus.nasa_apis.power_configured ? 'Configuré' : 'Non configuré'}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${nasaStatus.nasa_apis.eonet_configured ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-gray-700 dark:text-gray-300">NASA EONET (Événements)</span>
                <span className={`px-2 py-1 rounded text-xs ${nasaStatus.nasa_apis.eonet_configured ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'}`}>
                  {nasaStatus.nasa_apis.eonet_configured ? 'Configuré' : 'Non configuré'}
                </span>
              </div>
            </div>
            {nasaStatus.last_sync && (
              <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                Dernière synchronisation: {new Date(nasaStatus.last_sync).toLocaleString('fr-FR')}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sources de données */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-4 border-b border-stroke dark:border-strokedark">
          <h3 className="text-lg font-semibold text-black dark:text-white">
            Sources Configurées
          </h3>
        </div>
        <div className="p-4">
          {sources.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {error ? error : 'Aucune source de données configurée'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sources.map((source) => (
                <div key={source.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{getSourceIcon(source.source_type)}</span>
                      <div>
                        <h4 className="font-medium text-black dark:text-white">{source.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {getSourceName(source.source_type)}
                        </p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs ${getStatusColor(source.status)}`}>
                      {source.status}
                    </span>
                  </div>
                  
                  {source.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {source.description}
                    </p>
                  )}
                  
                  <div className="space-y-2 text-xs text-gray-500 dark:text-gray-500">
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="font-mono">{source.source_type}</span>
                    </div>
                    {source.api_url && (
                      <div className="flex justify-between">
                        <span>URL:</span>
                        <span className="font-mono truncate max-w-32" title={source.api_url}>
                          {source.api_url.split('/')[2]}
                        </span>
                      </div>
                    )}
                    {source.last_sync && (
                      <div className="flex justify-between">
                        <span>Dernière sync:</span>
                        <span>{new Date(source.last_sync).toLocaleString('fr-FR')}</span>
                      </div>
                    )}
                    {source.api_key && (
                      <div className="flex justify-between">
                        <span>API Key:</span>
                        <span className="font-mono">••••••••</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-400">
                        Tester
                      </button>
                      <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 dark:bg-gray-900/20 dark:text-gray-400">
                        Configurer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataSourcesPage;