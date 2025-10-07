'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { guardiansAPI } from '@/lib/api';

interface Guardian {
  id: number;
  user: {
    first_name: string;
    last_name: string;
    email: string;
  };
  guardian_type: string;
  status: string;
  phone_number: string;
  alerts_received: number;
  alerts_validated: number;
  accuracy_score: number;
  last_active?: string;
}

const GuardiansStatus: React.FC = () => {
  const { guardians, setGuardians, loading, setLoading } = useStore();
  const [guardianStats, setGuardianStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0,
    totalAlertsReceived: 0,
    totalAlertsValidated: 0,
    averageAccuracy: 0,
  });

  useEffect(() => {
    const fetchGuardians = async () => {
      try {
        setLoading('guardians', true);
        const response = await guardiansAPI.getGuardians();
        const data = response.data.results || response.data;
        setGuardians(data);
        
        // Calculer les statistiques
        const activeGuardians = data.filter((guardian: Guardian) => guardian.status === 'active');
        const inactiveGuardians = data.filter((guardian: Guardian) => guardian.status === 'inactive');
        const suspendedGuardians = data.filter((guardian: Guardian) => guardian.status === 'suspended');
        
        const totalAlertsReceived = data.reduce((sum: number, guardian: Guardian) => 
          sum + guardian.alerts_received, 0
        );
        const totalAlertsValidated = data.reduce((sum: number, guardian: Guardian) => 
          sum + guardian.alerts_validated, 0
        );
        const averageAccuracy = data.length > 0 
          ? data.reduce((sum: number, guardian: Guardian) => sum + guardian.accuracy_score, 0) / data.length
          : 0;

        setGuardianStats({
          total: data.length,
          active: activeGuardians.length,
          inactive: inactiveGuardians.length,
          suspended: suspendedGuardians.length,
          totalAlertsReceived,
          totalAlertsValidated,
          averageAccuracy,
        });
      } catch (error) {
        console.error('Error fetching guardians:', error);
      } finally {
        setLoading('guardians', false);
      }
    };

    fetchGuardians();
  }, [setGuardians, setLoading]);

  const getGuardianTypeIcon = (type: string) => {
    switch (type) {
      case 'volunteer': return '👤';
      case 'municipal': return '🏛️';
      case 'farmer': return '🚜';
      case 'ngo': return '🤝';
      case 'emergency_responder': return '🚨';
      default: return '👤';
    }
  };

  const getGuardianTypeText = (type: string) => {
    switch (type) {
      case 'volunteer': return 'Volontaire';
      case 'municipal': return 'Municipal';
      case 'farmer': return 'Agriculteur';
      case 'ngo': return 'ONG';
      case 'emergency_responder': return 'Secouriste';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-yellow-600 bg-yellow-100';
      case 'suspended': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Actif';
      case 'inactive': return 'Inactif';
      case 'suspended': return 'Suspendu';
      default: return status;
    }
  };

  const isRecentlyActive = (lastActive?: string) => {
    if (!lastActive) return false;
    const lastActiveDate = new Date(lastActive);
    const now = new Date();
    const diffInHours = (now.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60);
    return diffInHours <= 24; // Actif dans les dernières 24h
  };

  if (loading.guardians) {
    return (
      <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
        <h3 className="text-xl font-semibold text-black dark:text-white mb-4">
          Statut des Guardians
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
        Statut des Guardians
      </h3>
      
      {/* Statistiques générales */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg dark:bg-blue-900/20">
          <p className="text-2xl font-bold text-blue-600">{guardianStats.active}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Actifs</p>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg dark:bg-gray-800">
          <p className="text-2xl font-bold text-black dark:text-white">{guardianStats.total}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
        </div>
      </div>

      {/* Métriques de performance */}
      <div className="space-y-3 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Alertes reçues</span>
          <span className="text-sm font-medium text-black dark:text-white">
            {guardianStats.totalAlertsReceived}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Alertes validées</span>
          <span className="text-sm font-medium text-black dark:text-white">
            {guardianStats.totalAlertsValidated}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Précision moyenne</span>
          <span className="text-sm font-medium text-black dark:text-white">
            {(guardianStats.averageAccuracy * 100).toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Taux de validation */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-black dark:text-white">Taux de validation</span>
          <span className="text-sm font-medium text-black dark:text-white">
            {guardianStats.totalAlertsReceived > 0 
              ? ((guardianStats.totalAlertsValidated / guardianStats.totalAlertsReceived) * 100).toFixed(1)
              : 0}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
          <div 
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ 
              width: `${guardianStats.totalAlertsReceived > 0 
                ? (guardianStats.totalAlertsValidated / guardianStats.totalAlertsReceived) * 100 
                : 0}%` 
            }}
          ></div>
        </div>
      </div>

      {/* Répartition par statut */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-black dark:text-white">Répartition par statut</h4>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm">Actifs</span>
            </div>
            <span className="text-sm font-medium text-black dark:text-white">
              {guardianStats.active}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="text-sm">Inactifs</span>
            </div>
            <span className="text-sm font-medium text-black dark:text-white">
              {guardianStats.inactive}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-sm">Suspendus</span>
            </div>
            <span className="text-sm font-medium text-black dark:text-white">
              {guardianStats.suspended}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuardiansStatus;
