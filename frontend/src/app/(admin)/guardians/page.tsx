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
  whatsapp_number: string;
  preferred_language: string;
  coverage_latitude?: number;
  coverage_longitude?: number;
  coverage_radius_km: number;
  alerts_received: number;
  alerts_validated: number;
  accuracy_score: number;
  created_at: string;
  last_active?: string;
}

const GuardiansPage: React.FC = () => {
  const { guardians, setGuardians, loading, setLoading } = useStore();
  const [filteredGuardians, setFilteredGuardians] = useState<Guardian[]>([]);
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
  });

  useEffect(() => {
    const fetchGuardians = async () => {
      try {
        setLoading('guardians', true);
        const response = await guardiansAPI.getGuardians();
        const data = response.data.results || response.data;
        setGuardians(data);
        setFilteredGuardians(data);
      } catch (error) {
        console.error('Error fetching guardians:', error);
      } finally {
        setLoading('guardians', false);
      }
    };

    fetchGuardians();
  }, [setGuardians, setLoading]);

  useEffect(() => {
    let filtered = guardians;

    if (filters.status !== 'all') {
      filtered = filtered.filter(guardian => guardian.status === filters.status);
    }
    if (filters.type !== 'all') {
      filtered = filtered.filter(guardian => guardian.guardian_type === filters.type);
    }

    setFilteredGuardians(filtered);
  }, [guardians, filters]);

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
    return diffInHours <= 24;
  };

  if (loading.guardians) {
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
          Gestion des Guardians
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez les volontaires locaux qui surveillent l'environnement
        </p>
      </div>

      {/* Filtres */}
      <div className="mb-6 p-4 bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
              <option value="suspended">Suspendus</option>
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
              <option value="volunteer">Volontaires</option>
              <option value="municipal">Municipaux</option>
              <option value="farmer">Agriculteurs</option>
              <option value="ngo">ONG</option>
              <option value="emergency_responder">Secouristes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-black dark:text-white">
            {guardians.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-green-600">
            {guardians.filter(g => g.status === 'active').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Actifs</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-blue-600">
            {guardians.reduce((sum, g) => sum + g.alerts_received, 0)}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Alertes reçues</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-purple-600">
            {guardians.length > 0 ? (guardians.reduce((sum, g) => sum + g.accuracy_score, 0) / guardians.length * 100).toFixed(1) : 0}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Précision moyenne</div>
        </div>
      </div>

      {/* Liste des Guardians */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-4 border-b border-stroke dark:border-strokedark">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            Guardians ({filteredGuardians.length})
          </h2>
        </div>
        <div className="divide-y divide-stroke dark:divide-strokedark">
          {filteredGuardians.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl mb-2">👥</div>
              <p className="text-gray-500 dark:text-gray-400">Aucun Guardian trouvé</p>
            </div>
          ) : (
            filteredGuardians.map((guardian) => (
              <div key={guardian.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{getGuardianTypeIcon(guardian.guardian_type)}</span>
                      <h3 className="text-lg font-medium text-black dark:text-white">
                        {guardian.user.first_name} {guardian.user.last_name}
                      </h3>
                      <span className={`px-2 py-1 rounded text-xs ${getStatusColor(guardian.status)}`}>
                        {getStatusText(guardian.status)}
                      </span>
                      {isRecentlyActive(guardian.last_active) && (
                        <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800">
                          🟢 Récent
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <div>
                        <p><strong>Type:</strong> {getGuardianTypeText(guardian.guardian_type)}</p>
                        <p><strong>Email:</strong> {guardian.user.email}</p>
                      </div>
                      <div>
                        <p><strong>Téléphone:</strong> {guardian.phone_number}</p>
                        <p><strong>WhatsApp:</strong> {guardian.whatsapp_number}</p>
                      </div>
                      <div>
                        <p><strong>Alertes reçues:</strong> {guardian.alerts_received}</p>
                        <p><strong>Alertes validées:</strong> {guardian.alerts_validated}</p>
                      </div>
                      <div>
                        <p><strong>Précision:</strong> {(guardian.accuracy_score * 100).toFixed(1)}%</p>
                        <p><strong>Rayon:</strong> {guardian.coverage_radius_km} km</p>
                      </div>
                    </div>
                    {guardian.coverage_latitude && guardian.coverage_longitude && (
                      <div className="mt-2 text-xs text-gray-500">
                        📍 Zone: {guardian.coverage_latitude.toFixed(4)}, {guardian.coverage_longitude.toFixed(4)}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                      Voir détails
                    </button>
                    <button className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700">
                      Modifier
                    </button>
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

export default GuardiansPage;
