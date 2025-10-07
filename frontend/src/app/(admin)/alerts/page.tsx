'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { alertsAPI } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';

interface Alert {
  id: number;
  title: string;
  message: string;
  alert_type: string;
  alert_level: string;
  status: string;
  confidence_score: number;
  created_at: string;
  location?: {
    name: string;
    latitude: number;
    longitude: number;
  };
}

const AlertsPage: React.FC = () => {
  const { alerts, setAlerts, loading, setLoading } = useStore();
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    level: 'all',
  });

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading('alerts', true);
        const response = await alertsAPI.getAlerts();
        const data = response.data.results || response.data;
        setAlerts(data);
        setFilteredAlerts(data);
      } catch (error) {
        console.error('Error fetching alerts:', error);
      } finally {
        setLoading('alerts', false);
      }
    };

    fetchAlerts();
  }, [setAlerts, setLoading]);

  useEffect(() => {
    let filtered = alerts;

    if (filters.status !== 'all') {
      filtered = filtered.filter(alert => alert.status === filters.status);
    }
    if (filters.type !== 'all') {
      filtered = filtered.filter(alert => alert.alert_type === filters.type);
    }
    if (filters.level !== 'all') {
      filtered = filtered.filter(alert => alert.alert_level === filters.level);
    }

    setFilteredAlerts(filtered);
  }, [alerts, filters]);

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case 'fire': return '🔥';
      case 'flood': return '🌊';
      case 'drought': return '☀️';
      case 'pollution': return '☁️';
      case 'earthquake': return '🌍';
      case 'storm': return '⛈️';
      default: return '⚠️';
    }
  };

  const getAlertLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'danger': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'warning': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'info': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'sent': return 'text-blue-600 bg-blue-100';
      case 'confirmed': return 'text-green-600 bg-green-100';
      case 'false_positive': return 'text-red-600 bg-red-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'sent': return 'Envoyée';
      case 'confirmed': return 'Confirmée';
      case 'false_positive': return 'Faux positif';
      case 'expired': return 'Expirée';
      default: return status;
    }
  };

  const handleAlertAction = async (alertId: number, action: string) => {
    try {
      switch (action) {
        case 'confirm':
          await alertsAPI.confirmAlert(alertId);
          break;
        case 'false_positive':
          await alertsAPI.markFalsePositive(alertId);
          break;
        case 'send':
          await alertsAPI.sendAlert(alertId);
          break;
      }
      // Rafraîchir les alertes
      const response = await alertsAPI.getAlerts();
      const data = response.data.results || response.data;
      setAlerts(data);
    } catch (error) {
      console.error('Error performing alert action:', error);
    }
  };

  if (loading.alerts) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Gestion des Alertes
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez et surveillez toutes les alertes environnementales
        </p>
      </div>

      {/* Filtres */}
      <div className="mb-6 p-4 bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Statut
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark"
            >
              <option value="all">Tous</option>
              <option value="pending">En attente</option>
              <option value="sent">Envoyées</option>
              <option value="confirmed">Confirmées</option>
              <option value="false_positive">Faux positifs</option>
              <option value="expired">Expirées</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Type
            </label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark"
            >
              <option value="all">Tous</option>
              <option value="fire">Incendie</option>
              <option value="flood">Inondation</option>
              <option value="drought">Sécheresse</option>
              <option value="pollution">Pollution</option>
              <option value="earthquake">Tremblement</option>
              <option value="storm">Tempête</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Niveau
            </label>
            <select
              value={filters.level}
              onChange={(e) => setFilters({ ...filters, level: e.target.value })}
              className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark"
            >
              <option value="all">Tous</option>
              <option value="critical">Critique</option>
              <option value="danger">Danger</option>
              <option value="warning">Avertissement</option>
              <option value="info">Information</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-black dark:text-white">
            {alerts.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-blue-600">
            {alerts.filter(a => a.status === 'pending' || a.status === 'sent').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Actives</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-green-600">
            {alerts.filter(a => a.status === 'confirmed').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Confirmées</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-red-600">
            {alerts.filter(a => a.status === 'false_positive').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Faux positifs</div>
        </div>
      </div>

      {/* Liste des alertes */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-4 border-b border-stroke dark:border-strokedark">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            Alertes ({filteredAlerts.length})
          </h2>
        </div>
        <div className="divide-y divide-stroke dark:divide-strokedark">
          {filteredAlerts.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl mb-2">📊</div>
              <p className="text-gray-500 dark:text-gray-400">Aucune alerte trouvée</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => (
              <div key={alert.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{getAlertTypeIcon(alert.alert_type)}</span>
                      <h3 className="text-lg font-medium text-black dark:text-white">
                        {alert.title}
                      </h3>
                      <span className={`px-2 py-1 rounded text-xs border ${getAlertLevelColor(alert.alert_level)}`}>
                        {alert.alert_level}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs ${getStatusColor(alert.status)}`}>
                        {getStatusText(alert.status)}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      {alert.message}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span>Confiance: {(alert.confidence_score * 100).toFixed(1)}%</span>
                      {alert.location && (
                        <span>📍 {alert.location.name}</span>
                      )}
                      <span>
                        {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {alert.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleAlertAction(alert.id, 'send')}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Envoyer
                        </button>
                        <button
                          onClick={() => handleAlertAction(alert.id, 'false_positive')}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                        >
                          Faux positif
                        </button>
                      </>
                    )}
                    {alert.status === 'sent' && (
                      <button
                        onClick={() => handleAlertAction(alert.id, 'confirm')}
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                      >
                        Confirmer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;
