'use client';

import React, { useEffect, useState } from 'react';
import { aiAPI } from '@/lib/api';

interface Prediction {
  id: number;
  model_name: string;
  prediction_type: string;
  confidence_score: number;
  predicted_value: number;
  actual_value?: number;
  created_at: string;
  location: {
    name: string;
    latitude: number;
    longitude: number;
  };
  parameters: any;
}

interface AIModel {
  id: number;
  name: string;
  model_type: string;
  status: string;
  accuracy: number;
  last_trained: string;
  description: string;
}

const PredictionsPage: React.FC = () => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('');

  useEffect(() => {
    fetchPredictions();
    fetchModels();
  }, []);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      const response = await aiAPI.getPredictions();
      setPredictions(response.data.results || response.data);
    } catch (err) {
      setError('Erreur lors du chargement des prédictions');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchModels = async () => {
    try {
      const response = await aiAPI.getModels();
      setModels(response.data.results || response.data);
    } catch (err) {
      console.error('Erreur models:', err);
    }
  };

  const filteredPredictions = predictions.filter(pred => {
    if (selectedModel && pred.model_name !== selectedModel) return false;
    if (selectedType && pred.prediction_type !== selectedType) return false;
    return true;
  });

  const modelNames = [...new Set(predictions.map(p => p.model_name).filter(Boolean))];
  const predictionTypes = [...new Set(predictions.map(p => p.prediction_type).filter(Boolean))];

  const getPredictionTypeIcon = (type: string) => {
    switch (type) {
      case 'fire_risk': return '🔥';
      case 'flood_risk': return '🌊';
      case 'drought_risk': return '🌵';
      case 'temperature': return '🌡️';
      case 'precipitation': return '🌧️';
      default: return '🤖';
    }
  };

  const getPredictionTypeName = (type: string) => {
    switch (type) {
      case 'fire_risk': return 'Risque d\'incendie';
      case 'flood_risk': return 'Risque d\'inondation';
      case 'drought_risk': return 'Risque de sécheresse';
      case 'temperature': return 'Température';
      case 'precipitation': return 'Précipitations';
      default: return type;
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
    if (score >= 0.6) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
    return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des prédictions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Prédictions IA
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Modèles d'intelligence artificielle et prédictions environnementales
        </p>
      </div>

      {/* Filtres */}
      <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Modèle IA
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
            >
              <option value="">Tous les modèles</option>
              {modelNames.map((model, index) => (
                <option key={`model-${model}-${index}`} value={model}>{model}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type de prédiction
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
            >
              <option value="">Tous les types</option>
              {predictionTypes.map((type, index) => (
                <option key={`type-${type}-${index}`} value={type}>
                  {getPredictionTypeName(type)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchPredictions}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {predictions.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Prédictions totales
          </div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {models.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Modèles IA
          </div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {predictionTypes.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Types de prédictions
          </div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {predictions.length > 0 ? (predictions.reduce((acc, p) => acc + (p.confidence_score || 0), 0) / predictions.length * 100).toFixed(1) : 0}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Confiance moyenne
          </div>
        </div>
      </div>

      {/* Modèles IA */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark mb-6">
        <div className="p-4 border-b border-stroke dark:border-strokedark">
          <h3 className="text-lg font-semibold text-black dark:text-white">
            Modèles IA Disponibles
          </h3>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {models.map((model) => (
              <div key={model.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-black dark:text-white">{model.name}</h4>
                  <span className={`px-2 py-1 rounded text-xs ${
                    model.status === 'active' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                  }`}>
                    {model.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {model.description}
                </p>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-500">
                  <span>Type: {model.model_type}</span>
                  <span>Précision: {(model.accuracy * 100).toFixed(1)}%</span>
                </div>
                {model.last_trained && (
                  <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Entraîné: {new Date(model.last_trained).toLocaleDateString('fr-FR')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Prédictions récentes */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-4 border-b border-stroke dark:border-strokedark">
          <h3 className="text-lg font-semibold text-black dark:text-white">
            Prédictions Récentes
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Modèle
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Prédiction
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Confiance
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Localisation
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredPredictions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    {error ? error : 'Aucune prédiction disponible'}
                  </td>
                </tr>
              ) : (
                filteredPredictions.slice(0, 50).map((prediction) => (
                  <tr key={prediction.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg mr-2">{getPredictionTypeIcon(prediction.prediction_type)}</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {getPredictionTypeName(prediction.prediction_type)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-sm text-gray-900 dark:text-white">
                        {prediction.model_name}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-sm text-gray-900 dark:text-white">
                        {prediction.predicted_value ? prediction.predicted_value.toFixed(2) : 'N/A'}
                        {prediction.actual_value && (
                          <span className="ml-2 text-xs text-gray-500">
                            (Réel: {prediction.actual_value.toFixed(2)})
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs ${getConfidenceColor(prediction.confidence_score)}`}>
                        {prediction.confidence_score ? (prediction.confidence_score * 100).toFixed(1) : '0.0'}%
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {prediction.location?.name || 'N/A'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {prediction.location?.latitude ? prediction.location.latitude.toFixed(4) : 'N/A'}, {prediction.location?.longitude ? prediction.location.longitude.toFixed(4) : 'N/A'}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(prediction.created_at).toLocaleString('fr-FR')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PredictionsPage;