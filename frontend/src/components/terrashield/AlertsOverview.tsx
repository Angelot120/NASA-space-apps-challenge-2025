'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { alertsAPI } from '@/lib/api';

interface Alert {
  id: number;
  title: string;
  message: string;
  alert_type: string;
  alert_level: string;
  status: string;
  confidence_score: number;
  created_at: string;
}

const AlertsOverview: React.FC = () => {
  const { alerts, setAlerts, loading, setLoading } = useStore();
  const [alertStats, setAlertStats] = useState({
    total: 0,
    pending: 0,
    sent: 0,
    confirmed: 0,
    falsePositive: 0,
    byType: {} as Record<string, number>,
    byLevel: {} as Record<string, number>,
  });

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading('alerts', true);
        const response = await alertsAPI.getAlerts();
        const data = response.data.results || response.data;
        setAlerts(data);
        
        // Calculer les statistiques
        const stats = {
          total: data.length,
          pending: data.filter((alert: Alert) => alert.status === 'pending').length,
          sent: data.filter((alert: Alert) => alert.status === 'sent').length,
          confirmed: data.filter((alert: Alert) => alert.status === 'confirmed').length,
          falsePositive: data.filter((alert: Alert) => alert.status === 'false_positive').length,
          byType: data.reduce((acc: Record<string, number>, alert: Alert) => {
            acc[alert.alert_type] = (acc[alert.alert_type] || 0) + 1;
            return acc;
          }, {}),
          byLevel: data.reduce((acc: Record<string, number>, alert: Alert) => {
            acc[alert.alert_level] = (acc[alert.alert_level] || 0) + 1;
            return acc;
          }, {}),
        };
        setAlertStats(stats);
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
      case 'critical': return 'text-red-600 bg-red-100';
      case 'danger': return 'text-orange-600 bg-orange-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'info': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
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

  if (loading.alerts) {
    return (
      <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
        <h3 className="text-xl font-semibold text-black dark:text-white mb-4">
          Vue d'ensemble des Alertes
        </h3>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
      <h3 className="text-xl font-semibold text-black dark:text-white mb-4">
        Vue d'ensemble des Alertes
      </h3>
      
      {/* Statistiques générales */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center p-3 bg-gray-50 rounded-lg dark:bg-gray-800">
          <p className="text-2xl font-bold text-black dark:text-white">{alertStats.total}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg dark:bg-green-900/20">
          <p className="text-2xl font-bold text-green-600">{alertStats.confirmed}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Confirmées</p>
        </div>
      </div>

      {/* Répartition par statut */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-black dark:text-white mb-3">Par Statut</h4>
        <div className="space-y-2">
          {Object.entries(alertStats.byLevel).map(([level, count]) => (
            <div key={level} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-xs ${getAlertLevelColor(level)}`}>
                  {level}
                </span>
              </div>
              <span className="text-sm font-medium text-black dark:text-white">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Répartition par type */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-black dark:text-white mb-3">Par Type</h4>
        <div className="space-y-2">
          {Object.entries(alertStats.byType).map(([type, count]) => (
            <div key={type} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{getAlertTypeIcon(type)}</span>
                <span className="text-sm capitalize">{type}</span>
              </div>
              <span className="text-sm font-medium text-black dark:text-white">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Taux de confirmation */}
      <div className="pt-4 border-t border-stroke dark:border-strokedark">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-black dark:text-white">Taux de confirmation</span>
          <span className="text-sm font-medium text-black dark:text-white">
            {alertStats.total > 0 ? ((alertStats.confirmed / alertStats.total) * 100).toFixed(1) : 0}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
          <div 
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ 
              width: `${alertStats.total > 0 ? (alertStats.confirmed / alertStats.total) * 100 : 0}%` 
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default AlertsOverview;
