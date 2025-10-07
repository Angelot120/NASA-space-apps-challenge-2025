'use client';

import React from 'react';

const SettingsPage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Configuration
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Configurez les paramètres de TerraShield AI
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-4xl mb-4">⚙️</div>
          <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
            Paramètres Généraux
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Configuration générale de l'application
          </p>
          <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Configurer
          </button>
        </div>

        <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-4xl mb-4">📝</div>
          <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
            Templates d'Alertes
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Modèles de messages pour les alertes
          </p>
          <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Gérer
          </button>
        </div>

        <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-4xl mb-4">🔗</div>
          <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
            Intégrations
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            APIs externes et services tiers
          </p>
          <button className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
            Configurer
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
