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

const RecentAlerts: React.FC = () => {
  const { alerts, setAlerts, loading, setLoading } = useStore();
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading('alerts', true);
        const response = await alertsAPI.getAlerts();
        const data = response.data.results || response.data;
        setAlerts(data);
        
        // Prendre les 5 alertes les plus récentes
        const sorted = data
          .sort((a: Alert, b: Alert) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 5);
        setRecentAlerts(sorted);
      } catch (error) {
        console.error('Error fetching alerts:', error);
      } finally {
        setLoading('alerts', false);
      }
    };

    fetchAlerts();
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

  if (loading.alerts) {
    return (
      <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
        <h3 className="text-xl font-semibold text-black dark:text-white mb-4">
          Alertes Récentes
        </h3>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-black dark:text-white">
          Alertes Récentes
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {recentAlerts.length} alertes
        </span>
      </div>

      <div className="space-y-4">
        {recentAlerts.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">📊</div>
            <p className="text-gray-500 dark:text-gray-400">Aucune alerte récente</p>
          </div>
        ) : (
          recentAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-4 border border-stroke rounded-lg hover:bg-gray-50 dark:border-strokedark dark:hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{getAlertTypeIcon(alert.alert_type)}</span>
                  <h4 className="font-medium text-black dark:text-white line-clamp-1">
                    {alert.title}
                  </h4>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${getAlertLevelColor(alert.alert_level)}`}>
                  {alert.alert_level}
                </span>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                {alert.message}
              </p>

              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-4">
                  <span className={`px-2 py-1 rounded ${getStatusColor(alert.status)}`}>
                    {getStatusText(alert.status)}
                  </span>
                  <span>Confiance: {(alert.confidence_score * 100).toFixed(1)}%</span>
                  {alert.location && (
                    <span>📍 {alert.location.name}</span>
                  )}
                </div>
                <span>
                  {formatDistanceToNow(new Date(alert.created_at), { 
                    addSuffix: true
                  })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {recentAlerts.length > 0 && (
        <div className="mt-4 pt-4 border-t border-stroke dark:border-strokedark">
          <button className="w-full text-center text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors">
            Voir toutes les alertes →
          </button>
        </div>
      )}
    </div>
  );
};

export default RecentAlerts;
