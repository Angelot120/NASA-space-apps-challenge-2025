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

const ActiveAlertsPage: React.FC = () => {
  const { alerts, setAlerts, loading, setLoading } = useStore();
  const [activeAlerts, setActiveAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const fetchActiveAlerts = async () => {
      try {
        setLoading('alerts', true);
        const response = await alertsAPI.getActiveAlerts();
        const data = response.data.results || response.data;
        setAlerts(data);
        setActiveAlerts(data);
      } catch (error) {
        console.error('Error fetching active alerts:', error);
      } finally {
        setLoading('alerts', false);
      }
    };

    fetchActiveAlerts();
  }, [setAlerts, setLoading]);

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
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'sent': return 'Envoyée';
      case 'confirmed': return 'Confirmée';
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
      const response = await alertsAPI.getActiveAlerts();
      const data = response.data.results || response.data;
      setAlerts(data);
      setActiveAlerts(data);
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
          Alertes Actives
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Alertes en cours nécessitant une attention immédiate
        </p>
      </div>

      {/* Statistiques des alertes actives */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
          <div className="text-2xl font-bold text-red-600">
            {activeAlerts.filter(a => a.alert_level === 'critical').length}
          </div>
          <div className="text-sm text-red-600">Critiques</div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
          <div className="text-2xl font-bold text-orange-600">
            {activeAlerts.filter(a => a.alert_level === 'danger').length}
          </div>
          <div className="text-sm text-orange-600">Danger</div>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <div className="text-2xl font-bold text-yellow-600">
            {activeAlerts.filter(a => a.alert_level === 'warning').length}
          </div>
          <div className="text-sm text-yellow-600">Avertissements</div>
        </div>
      </div>

      {/* Liste des alertes actives */}
      <div className="space-y-4">
        {activeAlerts.length === 0 ? (
          <div className="bg-white dark:bg-boxdark p-8 rounded-lg border border-stroke dark:border-strokedark text-center">
            <div className="text-4xl mb-2">✅</div>
            <p className="text-gray-500 dark:text-gray-400">Aucune alerte active</p>
          </div>
        ) : (
          activeAlerts.map((alert) => (
            <div key={alert.id} className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{getAlertTypeIcon(alert.alert_type)}</span>
                      <h3 className="text-xl font-semibold text-black dark:text-white">
                        {alert.title}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getAlertLevelColor(alert.alert_level)}`}>
                        {alert.alert_level.toUpperCase()}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(alert.status)}`}>
                        {getStatusText(alert.status)}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-3 text-lg">
                      {alert.message}
                    </p>
                    <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <span className="font-medium">Confiance:</span>
                        {(alert.confidence_score * 100).toFixed(1)}%
                      </span>
                      {alert.location && (
                        <span className="flex items-center gap-1">
                          <span>📍</span>
                          {alert.location.name}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <span>🕒</span>
                        {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 ml-4">
                    {alert.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleAlertAction(alert.id, 'send')}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                        >
                          Envoyer l'alerte
                        </button>
                        <button
                          onClick={() => handleAlertAction(alert.id, 'false_positive')}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                        >
                          Marquer faux positif
                        </button>
                      </>
                    )}
                    {alert.status === 'sent' && (
                      <button
                        onClick={() => handleAlertAction(alert.id, 'confirm')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                      >
                        Confirmer l'alerte
                      </button>
                    )}
                    {alert.status === 'confirmed' && (
                      <div className="px-4 py-2 bg-green-100 text-green-800 rounded-lg text-sm font-medium text-center">
                        ✅ Confirmée
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActiveAlertsPage;
