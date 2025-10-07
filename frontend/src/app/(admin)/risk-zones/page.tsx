'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { coreAPI } from '@/lib/api';

interface RiskZone {
  id: number;
  name: string;
  description: string;
  center_latitude: number;
  center_longitude: number;
  radius_km: number;
  risk_type: string;
  risk_level: string;
  confidence_score: number;
  population_at_risk: number;
  is_active: boolean;
  created_at: string;
}

const RiskZonesPage: React.FC = () => {
  const { riskZones, setRiskZones, loading, setLoading } = useStore();
  const [filteredZones, setFilteredZones] = useState<RiskZone[]>([]);
  const [filters, setFilters] = useState({
    type: 'all',
    level: 'all',
    status: 'all',
  });

  useEffect(() => {
    const fetchRiskZones = async () => {
      try {
        setLoading('riskZones', true);
        const response = await coreAPI.getRiskZones();
        const data = response.data.results || response.data;
        setRiskZones(data);
        setFilteredZones(data);
      } catch (error) {
        console.error('Error fetching risk zones:', error);
      } finally {
        setLoading('riskZones', false);
      }
    };

    fetchRiskZones();
  }, [setRiskZones, setLoading]);

  useEffect(() => {
    let filtered = riskZones;

    if (filters.type !== 'all') {
      filtered = filtered.filter(zone => zone.risk_type === filters.type);
    }
    if (filters.level !== 'all') {
      filtered = filtered.filter(zone => zone.risk_level === filters.level);
    }
    if (filters.status !== 'all') {
      filtered = filtered.filter(zone => 
        filters.status === 'active' ? zone.is_active : !zone.is_active
      );
    }

    setFilteredZones(filtered);
  }, [riskZones, filters]);

  const getRiskTypeIcon = (type: string) => {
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

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  if (loading.riskZones) {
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
          Zones à Risque
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Surveillez et gérez les zones à risque environnemental
        </p>
      </div>

      {/* Filtres */}
      <div className="mb-6 p-4 bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Type de risque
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
              Niveau de risque
            </label>
            <select
              value={filters.level}
              onChange={(e) => setFilters({ ...filters, level: e.target.value })}
              className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark"
            >
              <option value="all">Tous</option>
              <option value="critical">Critique</option>
              <option value="high">Élevé</option>
              <option value="medium">Modéré</option>
              <option value="low">Faible</option>
            </select>
          </div>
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
              <option value="active">Actives</option>
              <option value="inactive">Inactives</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-black dark:text-white">
            {riskZones.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-red-600">
            {riskZones.filter(z => z.risk_level === 'critical' || z.risk_level === 'high').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Haut risque</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-green-600">
            {riskZones.filter(z => z.is_active).length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Actives</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-blue-600">
            {riskZones.reduce((sum, z) => sum + z.population_at_risk, 0).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Population à risque</div>
        </div>
      </div>

      {/* Liste des zones */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-4 border-b border-stroke dark:border-strokedark">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            Zones à Risque ({filteredZones.length})
          </h2>
        </div>
        <div className="divide-y divide-stroke dark:divide-strokedark">
          {filteredZones.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl mb-2">🗺️</div>
              <p className="text-gray-500 dark:text-gray-400">Aucune zone trouvée</p>
            </div>
          ) : (
            filteredZones.map((zone) => (
              <div key={zone.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{getRiskTypeIcon(zone.risk_type)}</span>
                      <h3 className="text-lg font-medium text-black dark:text-white">
                        {zone.name}
                      </h3>
                      <span className={`px-2 py-1 rounded text-xs border ${getRiskLevelColor(zone.risk_level)}`}>
                        {zone.risk_level}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        zone.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {zone.is_active ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-3">
                      {zone.description}
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <div>
                        <p><strong>Type:</strong> {zone.risk_type}</p>
                        <p><strong>Confiance:</strong> {(zone.confidence_score * 100).toFixed(1)}%</p>
                      </div>
                      <div>
                        <p><strong>Population à risque:</strong> {zone.population_at_risk.toLocaleString()}</p>
                        <p><strong>Rayon:</strong> {zone.radius_km} km</p>
                      </div>
                      <div>
                        <p><strong>Centre:</strong> {zone.center_latitude.toFixed(4)}, {zone.center_longitude.toFixed(4)}</p>
                        <p><strong>Créé:</strong> {new Date(zone.created_at).toLocaleDateString('fr-FR')}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                          Voir détails
                        </button>
                        <button className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700">
                          Modifier
                        </button>
                      </div>
                    </div>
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

export default RiskZonesPage;
