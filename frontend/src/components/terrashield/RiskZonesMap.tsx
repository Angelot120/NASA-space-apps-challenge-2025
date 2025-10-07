'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { coreAPI } from '@/lib/api';

interface RiskZone {
  id: number;
  name: string;
  center_latitude: number;
  center_longitude: number;
  radius_km: number;
  risk_type: string;
  risk_level: string;
  confidence_score: number;
  population_at_risk: number;
}

const RiskZonesMap: React.FC = () => {
  const { riskZones, setRiskZones, loading, setLoading } = useStore();

  useEffect(() => {
    const fetchRiskZones = async () => {
      try {
        setLoading('riskZones', true);
        const response = await coreAPI.getRiskZones();
        const data = response.data.results || response.data;
        setRiskZones(data);
      } catch (error) {
        console.error('Error fetching risk zones:', error);
      } finally {
        setLoading('riskZones', false);
      }
    };

    fetchRiskZones();
  }, [setRiskZones, setLoading]);

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskTypeIcon = (riskType: string) => {
    switch (riskType) {
      case 'fire': return '🔥';
      case 'flood': return '🌊';
      case 'drought': return '☀️';
      case 'pollution': return '☁️';
      case 'earthquake': return '🌍';
      case 'storm': return '⛈️';
      default: return '⚠️';
    }
  };

  if (loading.riskZones) {
    return (
      <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
        <h3 className="text-xl font-semibold text-black dark:text-white mb-4">
          Zones à Risque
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
        Zones à Risque
      </h3>
      
      {riskZones.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🗺️</div>
          <p className="text-gray-500 dark:text-gray-400">Aucune zone à risque détectée</p>
        </div>
      ) : (
        <div className="space-y-4">
          {riskZones.slice(0, 5).map((zone: RiskZone) => (
            <div key={zone.id} className="p-4 border border-stroke rounded-lg hover:bg-gray-50 dark:border-strokedark dark:hover:bg-gray-800 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getRiskTypeIcon(zone.risk_type)}</span>
                  <h4 className="font-medium text-black dark:text-white">{zone.name}</h4>
                </div>
                <span className={`px-2 py-1 rounded text-xs border ${getRiskColor(zone.risk_level)}`}>
                  {zone.risk_level}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
                <div>
                  <p><strong>Type:</strong> {zone.risk_type}</p>
                  <p><strong>Confiance:</strong> {(zone.confidence_score * 100).toFixed(1)}%</p>
                </div>
                <div>
                  <p><strong>Population à risque:</strong> {zone.population_at_risk.toLocaleString()}</p>
                  <p><strong>Rayon:</strong> {zone.radius_km} km</p>
                </div>
              </div>
              
              <div className="mt-2 text-xs text-gray-500">
                📍 {zone.center_latitude.toFixed(4)}, {zone.center_longitude.toFixed(4)}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="mt-4 pt-4 border-t border-stroke dark:border-strokedark">
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Critique</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span>Élevé</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>Modéré</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Faible</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskZonesMap;