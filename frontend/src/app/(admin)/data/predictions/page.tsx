'use client';

import React, { useState } from 'react';
import PredictionDashboard from '@/components/terrashield/PredictionDashboard';
import PredictionModels from '@/components/terrashield/PredictionModels';
import PredictionVisualizer from '@/components/terrashield/PredictionVisualizer';
import RealTimePredictor from '@/components/terrashield/RealTimePredictor';

type TabType = 'dashboard' | 'models' | 'visualizer' | 'realtime';

const PredictionsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'models', name: 'Modèles IA', icon: '🤖' },
    { id: 'visualizer', name: 'Visualisations', icon: '📈' },
    { id: 'realtime', name: 'Prédicteur Temps Réel', icon: '🔮' }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <PredictionDashboard />;
      case 'models':
        return <PredictionModels />;
      case 'visualizer':
        return <PredictionVisualizer />;
      case 'realtime':
        return <RealTimePredictor />;
      default:
        return <PredictionDashboard />;
    }
  };

  return (
    <div className="p-6">
      {/* En-tête */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-black dark:text-white mb-2">
          Intelligence Artificielle
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Prédictions environnementales avancées avec l'IA
        </p>
      </div>

      {/* Navigation par onglets */}
      <div className="mb-6">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Contenu des onglets */}
      <div className="min-h-[600px]">
        {renderContent()}
      </div>
    </div>
  );
};

export default PredictionsPage;