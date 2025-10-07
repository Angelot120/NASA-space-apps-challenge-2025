'use client';

import React from 'react';
import EnvironmentalDataMap from '@/components/terrashield/EnvironmentalDataMap';

const MapPage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Carte Interactive des Données
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Visualisez les données environnementales et les alertes sur une carte interactive
        </p>
      </div>

      <EnvironmentalDataMap />
    </div>
  );
};

export default MapPage;
