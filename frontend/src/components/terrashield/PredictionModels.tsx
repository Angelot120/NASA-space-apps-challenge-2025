'use client';

import React, { useState, useEffect } from 'react';
import { aiAPI } from '@/lib/api';

interface AIModel {
  id: number;
  name: string;
  model_type: string;
  status: string;
  accuracy: number;
  last_trained: string;
  description: string;
  parameters?: any;
  training_data_size?: number;
  prediction_count?: number;
}

const PredictionModels: React.FC = () => {
  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<AIModel | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      setLoading(true);
      const response = await aiAPI.getModels();
      setModels(response.data.results || response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des modèles:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModelTypeIcon = (type: string) => {
    const icons = {
      'neural_network': '🧠',
      'random_forest': '🌲',
      'svm': '📊',
      'linear_regression': '📈',
      'lstm': '🔄',
      'transformer': '⚡',
      'ensemble': '🎯'
    };
    return icons[type as keyof typeof icons] || '🤖';
  };

  const getModelTypeName = (type: string) => {
    const names = {
      'neural_network': 'Réseau de neurones',
      'random_forest': 'Forêt aléatoire',
      'svm': 'Machine à vecteurs de support',
      'linear_regression': 'Régression linéaire',
      'lstm': 'LSTM (Long Short-Term Memory)',
      'transformer': 'Transformateur',
      'ensemble': 'Ensemble de modèles'
    };
    return names[type as keyof typeof names] || type;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      case 'training':
        return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400';
      case 'inactive':
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
      case 'error':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 0.9) return 'text-green-600';
    if (accuracy >= 0.8) return 'text-yellow-600';
    if (accuracy >= 0.7) return 'text-orange-600';
    return 'text-red-600';
  };

  const handleModelClick = (model: AIModel) => {
    setSelectedModel(model);
    setShowDetails(true);
  };

  const handleStartTraining = async (modelId: number) => {
    try {
      await aiAPI.startTraining(modelId);
      // Rafraîchir la liste des modèles
      fetchModels();
    } catch (error) {
      console.error('Erreur lors du démarrage de l\'entraînement:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement des modèles IA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-black dark:text-white">Modèles IA</h2>
          <p className="text-gray-600 dark:text-gray-400">Gestion des modèles d'intelligence artificielle</p>
        </div>
        <button
          onClick={fetchModels}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Actualiser
        </button>
      </div>

      {/* Statistiques des modèles */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{models.length}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total des modèles</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {models.filter(m => m.status === 'active').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Modèles actifs</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {models.filter(m => m.status === 'training').length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">En entraînement</div>
        </div>
        <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {models.length > 0 ? (models.reduce((acc, m) => acc + m.accuracy, 0) / models.length * 100).toFixed(1) : 0}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Précision moyenne</div>
        </div>
      </div>

      {/* Liste des modèles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map((model) => (
          <div
            key={model.id}
            className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark p-6 hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => handleModelClick(model)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="text-3xl">{getModelTypeIcon(model.model_type)}</div>
                <div>
                  <h3 className="font-semibold text-black dark:text-white">{model.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {getModelTypeName(model.model_type)}
                  </p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(model.status)}`}>
                {model.status}
              </span>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {model.description}
            </p>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Précision:</span>
                <span className={`text-sm font-medium ${getAccuracyColor(model.accuracy)}`}>
                  {(model.accuracy * 100).toFixed(1)}%
                </span>
              </div>
              
              {model.training_data_size && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Données d'entraînement:</span>
                  <span className="text-sm font-medium text-black dark:text-white">
                    {model.training_data_size.toLocaleString()}
                  </span>
                </div>
              )}

              {model.prediction_count && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Prédictions:</span>
                  <span className="text-sm font-medium text-black dark:text-white">
                    {model.prediction_count.toLocaleString()}
                  </span>
                </div>
              )}

              {model.last_trained && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Dernier entraînement:</span>
                  <span className="text-sm font-medium text-black dark:text-white">
                    {new Date(model.last_trained).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-stroke dark:border-strokedark">
              <div className="flex justify-between items-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartTraining(model.id);
                  }}
                  disabled={model.status === 'training'}
                  className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {model.status === 'training' ? 'Entraînement...' : 'Entraîner'}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleModelClick(model);
                  }}
                  className="px-3 py-1 text-xs border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Détails
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de détails du modèle */}
      {showDetails && selectedModel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-boxdark rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-black dark:text-white">
                Détails du modèle: {selectedModel.name}
              </h3>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type de modèle</label>
                  <p className="text-sm text-black dark:text-white">{getModelTypeName(selectedModel.model_type)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Statut</label>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(selectedModel.status)}`}>
                    {selectedModel.status}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                <p className="text-sm text-black dark:text-white">{selectedModel.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Précision</label>
                  <p className={`text-sm font-medium ${getAccuracyColor(selectedModel.accuracy)}`}>
                    {(selectedModel.accuracy * 100).toFixed(1)}%
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Dernier entraînement</label>
                  <p className="text-sm text-black dark:text-white">
                    {selectedModel.last_trained ? new Date(selectedModel.last_trained).toLocaleString('fr-FR') : 'N/A'}
                  </p>
                </div>
              </div>

              {selectedModel.parameters && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Paramètres</label>
                  <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-3 rounded overflow-x-auto">
                    {JSON.stringify(selectedModel.parameters, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowDetails(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Fermer
              </button>
              <button
                onClick={() => handleStartTraining(selectedModel.id)}
                disabled={selectedModel.status === 'training'}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {selectedModel.status === 'training' ? 'Entraînement en cours...' : 'Entraîner le modèle'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionModels;
