'use client';

import React, { useEffect, useState } from 'react';
import { nasaAPI } from '@/lib/api';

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

interface NASATestResult {
  firms: {
    status: string;
    message: string;
    data_count?: number;
  };
  power: {
    status: string;
    message: string;
  };
  eonet: {
    status: string;
    message: string;
    data_count?: number;
  };
}

const NASADataPanel: React.FC = () => {
  const [status, setStatus] = useState<NASAStatus | null>(null);
  const [testResults, setTestResults] = useState<NASATestResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isTriggering, setIsTriggering] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      setIsLoading(true);
      const response = await nasaAPI.getStatus();
      setStatus(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération du statut:', error);
      setMessage('Erreur lors de la récupération du statut NASA');
    } finally {
      setIsLoading(false);
    }
  };

  const testConnection = async () => {
    try {
      setIsTesting(true);
      setMessage('');
      const response = await nasaAPI.testConnection();
      setTestResults(response.data.results);
      setMessage('Test de connexion terminé');
    } catch (error) {
      console.error('Erreur lors du test:', error);
      setMessage('Erreur lors du test de connexion NASA');
    } finally {
      setIsTesting(false);
    }
  };

  const triggerDataFetch = async () => {
    try {
      setIsTriggering(true);
      setMessage('');
      const response = await nasaAPI.triggerDataFetch();
      setMessage('Tâches NASA lancées avec succès!');
      // Rafraîchir le statut après un délai
      setTimeout(() => {
        fetchStatus();
      }, 2000);
    } catch (error) {
      console.error('Erreur lors du déclenchement:', error);
      setMessage('Erreur lors du déclenchement des tâches NASA');
    } finally {
      setIsTriggering(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'error': return 'text-red-600 bg-red-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          🌍 Données NASA en Temps Réel
        </h2>
        <div className="flex space-x-2">
          <button
            onClick={testConnection}
            disabled={isTesting}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
          >
            {isTesting ? 'Test...' : 'Tester Connexion'}
          </button>
          <button
            onClick={triggerDataFetch}
            disabled={isTriggering}
            className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50"
          >
            {isTriggering ? 'Récupération...' : 'Récupérer Données'}
          </button>
          <button
            onClick={fetchStatus}
            disabled={isLoading}
            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:opacity-50"
          >
            {isLoading ? 'Chargement...' : 'Actualiser'}
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
          {message}
        </div>
      )}

      {/* Statut des APIs */}
      {status && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{status.data_points_24h}</div>
            <div className="text-sm text-gray-600">Points de données (24h)</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">{status.alerts_24h}</div>
            <div className="text-sm text-gray-600">Alertes (24h)</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{status.data_sources}</div>
            <div className="text-sm text-gray-600">Sources de données</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{status.locations}</div>
            <div className="text-sm text-gray-600">Localisations</div>
          </div>
        </div>
      )}

      {/* Configuration des APIs */}
      {status && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-3">Configuration des APIs NASA</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${status.nasa_apis.firms_configured ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-gray-700">NASA FIRMS (Feux)</span>
              <span className={`px-2 py-1 rounded text-xs ${status.nasa_apis.firms_configured ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {status.nasa_apis.firms_configured ? 'Configuré' : 'Non configuré'}
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${status.nasa_apis.power_configured ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-gray-700">NASA POWER (Météo)</span>
              <span className={`px-2 py-1 rounded text-xs ${status.nasa_apis.power_configured ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {status.nasa_apis.power_configured ? 'Configuré' : 'Non configuré'}
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${status.nasa_apis.eonet_configured ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-gray-700">NASA EONET (Événements)</span>
              <span className={`px-2 py-1 rounded text-xs ${status.nasa_apis.eonet_configured ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {status.nasa_apis.eonet_configured ? 'Configuré' : 'Non configuré'}
              </span>
            </div>
          </div>
          {status.last_sync && (
            <div className="mt-3 text-sm text-gray-600">
              Dernière synchronisation: {new Date(status.last_sync).toLocaleString('fr-FR')}
            </div>
          )}
        </div>
      )}

      {/* Résultats des tests */}
      {testResults && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-3">Résultats des Tests</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center space-x-3">
                <span className="font-medium">NASA FIRMS</span>
                <span className={`px-2 py-1 rounded text-xs ${getStatusColor(testResults.firms.status)}`}>
                  {testResults.firms.status}
                </span>
              </div>
              <span className="text-sm text-gray-600">{testResults.firms.message}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center space-x-3">
                <span className="font-medium">NASA POWER</span>
                <span className={`px-2 py-1 rounded text-xs ${getStatusColor(testResults.power.status)}`}>
                  {testResults.power.status}
                </span>
              </div>
              <span className="text-sm text-gray-600">{testResults.power.message}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border">
              <div className="flex items-center space-x-3">
                <span className="font-medium">NASA EONET</span>
                <span className={`px-2 py-1 rounded text-xs ${getStatusColor(testResults.eonet.status)}`}>
                  {testResults.eonet.status}
                </span>
              </div>
              <span className="text-sm text-gray-600">{testResults.eonet.message}</span>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-800 mb-2">Instructions</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• <strong>Tester Connexion</strong>: Vérifie la connectivité aux APIs NASA</li>
          <li>• <strong>Récupérer Données</strong>: Lance les tâches pour récupérer les données en temps réel</li>
          <li>• <strong>Actualiser</strong>: Met à jour le statut des données</li>
        </ul>
      </div>
    </div>
  );
};

export default NASADataPanel;
