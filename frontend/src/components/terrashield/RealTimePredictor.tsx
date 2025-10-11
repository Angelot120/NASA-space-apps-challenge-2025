'use client';

import React, { useState, useEffect } from 'react';
import { aiAPI } from '@/lib/api';

interface PredictionRequest {
  location: {
    latitude: number;
    longitude: number;
    name?: string;
  };
  features: {
    temperature?: number;
    humidity?: number;
    pressure?: number;
    wind_speed?: number;
    wind_direction?: number;
    precipitation?: number;
    cloud_cover?: number;
    visibility?: number;
  };
}

interface PredictionResult {
  prediction_type: string;
  predicted_value: number;
  confidence: number;
  risk_level: string;
  recommendation: string;
  timestamp: string;
}

const RealTimePredictor: React.FC = () => {
  const [location, setLocation] = useState({ latitude: 0, longitude: 0, name: '' });
  const [features, setFeatures] = useState({
    temperature: 20,
    humidity: 50,
    pressure: 1013,
    wind_speed: 10,
    wind_direction: 180,
    precipitation: 0,
    cloud_cover: 30,
    visibility: 10
  });
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Obtenir la localisation actuelle
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            name: 'Position actuelle'
          });
        },
        (error) => {
          console.error('Erreur de géolocalisation:', error);
          // Position par défaut (Paris)
          setLocation({
            latitude: 48.8566,
            longitude: 2.3522,
            name: 'Paris, France'
          });
        }
      );
    }
  }, []);

  const predictAll = async () => {
    if (!location.latitude || !location.longitude) {
      setError('Veuillez sélectionner une localisation');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const predictionTypes = [
        'temperature',
        'precipitation', 
        'fire_risk',
        'flood_risk',
        'drought_risk',
        'air_quality'
      ];

      const results: PredictionResult[] = [];

      for (const predictionType of predictionTypes) {
        try {
          // Simuler une prédiction pour la démonstration
          const simulatedPrediction = simulatePrediction(predictionType, features);
          results.push(simulatedPrediction);
        } catch (err) {
          console.error(`Erreur pour ${predictionType}:`, err);
          // Ajouter une prédiction par défaut en cas d'erreur
          results.push({
            prediction_type: predictionType,
            predicted_value: 0,
            confidence: 0,
            risk_level: 'Inconnu',
            recommendation: 'Données insuffisantes',
            timestamp: new Date().toISOString()
          });
        }
      }

      setPredictions(results);
    } catch (err) {
      setError('Erreur lors de la prédiction');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const simulatePrediction = (type: string, features: any): PredictionResult => {
    // Simulation de prédictions basées sur les features
    let predictedValue = 0;
    let confidence = 0.8;

    switch (type) {
      case 'temperature':
        predictedValue = features.temperature + (Math.random() - 0.5) * 4;
        break;
      case 'precipitation':
        predictedValue = Math.max(0, features.precipitation + (Math.random() - 0.5) * 10);
        break;
      case 'fire_risk':
        // Calcul basé sur température, humidité, vent
        const tempFactor = Math.max(0, (features.temperature - 20) / 30);
        const humidityFactor = Math.max(0, (50 - features.humidity) / 50);
        const windFactor = Math.max(0, (features.wind_speed - 5) / 20);
        predictedValue = Math.min(1, (tempFactor + humidityFactor + windFactor) / 3);
        break;
      case 'flood_risk':
        // Calcul basé sur précipitations et pression
        const precipFactor = Math.min(1, features.precipitation / 50);
        const pressureFactor = Math.max(0, (1013 - features.pressure) / 20);
        predictedValue = Math.min(1, (precipFactor + pressureFactor) / 2);
        break;
      case 'drought_risk':
        // Calcul basé sur température, humidité, précipitations
        const tempDrought = Math.max(0, (features.temperature - 25) / 20);
        const humidityDrought = Math.max(0, (30 - features.humidity) / 30);
        const precipDrought = Math.max(0, (5 - features.precipitation) / 5);
        predictedValue = Math.min(1, (tempDrought + humidityDrought + precipDrought) / 3);
        break;
      case 'air_quality':
        // Calcul basé sur pression et humidité
        const pressureAir = Math.max(0, (1013 - features.pressure) / 20);
        const humidityAir = Math.max(0, (features.humidity - 40) / 40);
        predictedValue = Math.min(300, 50 + pressureAir * 100 + humidityAir * 50);
        break;
      default:
        predictedValue = Math.random() * 100;
    }

    return {
      prediction_type: type,
      predicted_value: Math.round(predictedValue * 100) / 100,
      confidence: confidence,
      risk_level: getRiskLevel(type, predictedValue),
      recommendation: getRecommendation(type, predictedValue),
      timestamp: new Date().toISOString()
    };
  };

  const getPredictionTypeIcon = (type: string) => {
    const icons = {
      'temperature': '🌡️',
      'precipitation': '🌧️',
      'fire_risk': '🔥',
      'flood_risk': '🌊',
      'drought_risk': '🌵',
      'air_quality': '💨'
    };
    return icons[type as keyof typeof icons] || '🤖';
  };

  const getPredictionTypeName = (type: string) => {
    const names = {
      'temperature': 'Température',
      'precipitation': 'Précipitations',
      'fire_risk': 'Risque d\'incendie',
      'flood_risk': 'Risque d\'inondation',
      'drought_risk': 'Risque de sécheresse',
      'air_quality': 'Qualité de l\'air'
    };
    return names[type as keyof typeof names] || type;
  };

  const getRiskLevel = (type: string, value: number) => {
    if (type === 'fire_risk' || type === 'flood_risk' || type === 'drought_risk') {
      if (value >= 0.8) return 'Très élevé';
      if (value >= 0.6) return 'Élevé';
      if (value >= 0.4) return 'Modéré';
      return 'Faible';
    }
    if (type === 'air_quality') {
      if (value >= 150) return 'Dangereux';
      if (value >= 100) return 'Malsain';
      if (value >= 50) return 'Modéré';
      return 'Bon';
    }
    return 'Normal';
  };

  const getRecommendation = (type: string, value: number) => {
    const recommendations = {
      'fire_risk': {
        high: 'Évitez les activités en plein air, surveillez les alertes incendie',
        medium: 'Soyez prudent avec les sources de chaleur',
        low: 'Conditions normales, activités extérieures autorisées'
      },
      'flood_risk': {
        high: 'Évitez les zones basses, préparez un plan d\'évacuation',
        medium: 'Surveillez les conditions météorologiques',
        low: 'Risque d\'inondation minimal'
      },
      'drought_risk': {
        high: 'Économisez l\'eau, évitez les activités consommatrices',
        medium: 'Surveillez la consommation d\'eau',
        low: 'Conditions hydriques normales'
      },
      'air_quality': {
        high: 'Évitez les activités extérieures, portez un masque',
        medium: 'Limitez les activités extérieures intenses',
        low: 'Qualité de l\'air acceptable'
      }
    };

    const recs = recommendations[type as keyof typeof recommendations];
    if (!recs) return 'Aucune recommandation spécifique';

    if (value >= 0.7) return recs.high;
    if (value >= 0.4) return recs.medium;
    return recs.low;
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Très élevé':
      case 'Dangereux':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      case 'Élevé':
      case 'Malsain':
        return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400';
      case 'Modéré':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'Faible':
      case 'Bon':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h2 className="text-2xl font-bold text-black dark:text-white">Prédicteur en Temps Réel</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Obtenez des prédictions instantanées basées sur les conditions actuelles
        </p>
      </div>

      {/* Configuration */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark p-6">
        <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
          Configuration des Prédictions
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Localisation */}
          <div>
            <h4 className="font-medium text-black dark:text-white mb-3">Localisation</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  value={location.latitude}
                  onChange={(e) => setLocation(prev => ({ ...prev, latitude: parseFloat(e.target.value) }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
                  step="0.0001"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  value={location.longitude}
                  onChange={(e) => setLocation(prev => ({ ...prev, longitude: parseFloat(e.target.value) }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
                  step="0.0001"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                  Nom du lieu
                </label>
                <input
                  type="text"
                  value={location.name}
                  onChange={(e) => setLocation(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
                  placeholder="Ex: Paris, France"
                />
              </div>
            </div>
          </div>

          {/* Conditions actuelles */}
          <div>
            <h4 className="font-medium text-black dark:text-white mb-3">Conditions Actuelles</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">
                  Température (°C)
                </label>
                <input
                  type="number"
                  value={features.temperature}
                  onChange={(e) => setFeatures(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">
                  Humidité (%)
                </label>
                <input
                  type="number"
                  value={features.humidity}
                  onChange={(e) => setFeatures(prev => ({ ...prev, humidity: parseFloat(e.target.value) }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">
                  Pression (hPa)
                </label>
                <input
                  type="number"
                  value={features.pressure}
                  onChange={(e) => setFeatures(prev => ({ ...prev, pressure: parseFloat(e.target.value) }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">
                  Vent (km/h)
                </label>
                <input
                  type="number"
                  value={features.wind_speed}
                  onChange={(e) => setFeatures(prev => ({ ...prev, wind_speed: parseFloat(e.target.value) }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">
                  Précipitations (mm)
                </label>
                <input
                  type="number"
                  value={features.precipitation}
                  onChange={(e) => setFeatures(prev => ({ ...prev, precipitation: parseFloat(e.target.value) }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">
                  Couverture nuageuse (%)
                </label>
                <input
                  type="number"
                  value={features.cloud_cover}
                  onChange={(e) => setFeatures(prev => ({ ...prev, cloud_cover: parseFloat(e.target.value) }))}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={predictAll}
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Prédiction en cours...</span>
              </>
            ) : (
              <>
                <span>🔮</span>
                <span>Générer les Prédictions</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Résultats des prédictions */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Note sur les prédictions simulées */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <span className="text-blue-600 dark:text-blue-400">ℹ️</span>
          <p className="text-blue-600 dark:text-blue-400 text-sm">
            <strong>Mode Démonstration :</strong> Les prédictions sont simulées en temps réel basées sur les conditions actuelles. 
            Pour des prédictions réelles avec des modèles IA entraînés, contactez l'administrateur système.
          </p>
        </div>
      </div>

      {predictions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-black dark:text-white">
            Résultats des Prédictions
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predictions.map((prediction, index) => (
              <div
                key={index}
                className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{getPredictionTypeIcon(prediction.prediction_type)}</span>
                    <h4 className="font-medium text-black dark:text-white">
                      {getPredictionTypeName(prediction.prediction_type)}
                    </h4>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getRiskColor(prediction.risk_level)}`}>
                    {prediction.risk_level}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Valeur prédite:</span>
                    <span className="font-semibold text-black dark:text-white">
                      {prediction.predicted_value.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Confiance:</span>
                    <span className={`text-sm font-medium ${getConfidenceColor(prediction.confidence)}`}>
                      {(prediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-stroke dark:border-strokedark">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {prediction.recommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RealTimePredictor;
