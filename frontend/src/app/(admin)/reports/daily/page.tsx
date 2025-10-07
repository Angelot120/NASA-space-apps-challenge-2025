'use client';

import React from 'react';

const ReportsPage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Rapports et Statistiques
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Consultez les rapports détaillés et les statistiques de TerraShield AI
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-4xl mb-4">📅</div>
          <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
            Rapport Quotidien
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Résumé des activités et alertes de la journée
          </p>
          <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Générer le rapport
          </button>
        </div>

        <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
            Rapport Mensuel
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Analyse complète des performances du mois
          </p>
          <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Voir le rapport
          </button>
        </div>

        <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-4xl mb-4">📈</div>
          <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
            Statistiques
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Métriques détaillées et tendances
          </p>
          <button className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
            Consulter
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
