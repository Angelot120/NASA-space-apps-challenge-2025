'use client';

import React, { useState, useEffect } from 'react';
import { authAPI } from '@/lib/api';

interface TokenInfo {
  token_key: string;
  created_at: string;
  expires_at: string;
  last_used: string;
  expires_in_hours: number;
  expires_in_days: number;
  needs_refresh: boolean;
  user: {
    id: number;
    username: string;
    email: string;
  };
}

export default function TokenInfoWidget() {
  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTokenInfo();
  }, []);

  const fetchTokenInfo = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getTokenInfo();
      setTokenInfo(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors du chargement des informations du token');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR');
  };

  const getExpirationColor = (days: number) => {
    if (days < 1) return 'text-red-600';
    if (days < 7) return 'text-orange-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Informations du Token
        </h3>
        <div className="text-red-600 dark:text-red-400">
          {error}
        </div>
      </div>
    );
  }

  if (!tokenInfo) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Informations du Token
        </h3>
        <button
          onClick={fetchTokenInfo}
          className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          Actualiser
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Token:</span>
          <span className="text-sm font-mono text-gray-900 dark:text-white">
            {tokenInfo.token_key}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Expire dans:</span>
          <span className={`text-sm font-semibold ${getExpirationColor(tokenInfo.expires_in_days)}`}>
            {tokenInfo.expires_in_days} jours ({tokenInfo.expires_in_hours.toFixed(1)}h)
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Créé le:</span>
          <span className="text-sm text-gray-900 dark:text-white">
            {formatDate(tokenInfo.created_at)}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Expire le:</span>
          <span className="text-sm text-gray-900 dark:text-white">
            {formatDate(tokenInfo.expires_at)}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Dernière utilisation:</span>
          <span className="text-sm text-gray-900 dark:text-white">
            {formatDate(tokenInfo.last_used)}
          </span>
        </div>

        {tokenInfo.needs_refresh && (
          <div className="mt-4 p-3 bg-orange-100 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
            <div className="flex items-center">
              <span className="text-orange-600 dark:text-orange-400 text-sm">
                ⚠️ Token proche de l'expiration - Renouvellement recommandé
              </span>
            </div>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Durée de vie configurée: 30 jours
          </div>
        </div>
      </div>
    </div>
  );
}
