'use client';

import React, { useState, useEffect } from 'react';
import { aiAPI } from '@/lib/api';

interface PredictionData {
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

const PredictionDashboard: React.FC = () => {
  const [predictions, setPredictions] = useState<PredictionData[]>([]);
  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [selectedRegion, setSelectedRegion] = useState('france');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [weatherSource, setWeatherSource] = useState('NASA Earth Observations API');

  const getRegionDisplayName = (region: string) => {
    const regionNames: { [key: string]: string } = {
      'france': 'France',
      'europe': 'Europe',
      'north_america': 'Amérique du Nord',
      'south_america': 'Amérique du Sud',
      'asia': 'Asie',
      'africa': 'Afrique',
      'oceania': 'Océanie',
      'world': 'Monde Entier'
    };
    return regionNames[region] || region;
  };

  const getCityCoordinates = (location: any, region: string) => {
    const cityName = location.name.split(',')[0]; // Prendre seulement le nom de la ville
    
    // Coordonnées mondiales simplifiées pour la carte SVG
    const worldCoordinates: { [key: string]: { x: number; y: number; color: string; name: string } } = {
      // France
      'Paris': { x: 380, y: 100, color: '#ef4444', name: 'Paris' },
      'Lyon': { x: 390, y: 110, color: '#f97316', name: 'Lyon' },
      'Marseille': { x: 395, y: 125, color: '#eab308', name: 'Marseille' },
      'Toulouse': { x: 375, y: 120, color: '#22c55e', name: 'Toulouse' },
      'Nice': { x: 400, y: 130, color: '#06b6d4', name: 'Nice' },
      'Nantes': { x: 365, y: 105, color: '#8b5cf6', name: 'Nantes' },
      'Strasbourg': { x: 395, y: 95, color: '#ec4899', name: 'Strasbourg' },
      'Montpellier': { x: 390, y: 125, color: '#84cc16', name: 'Montpellier' },
      'Bordeaux': { x: 370, y: 115, color: '#f59e0b', name: 'Bordeaux' },
      'Lille': { x: 385, y: 90, color: '#10b981', name: 'Lille' },
      
      // Europe
      'London': { x: 360, y: 95, color: '#ef4444', name: 'London' },
      'Berlin': { x: 420, y: 90, color: '#f97316', name: 'Berlin' },
      'Madrid': { x: 350, y: 120, color: '#eab308', name: 'Madrid' },
      'Rome': { x: 430, y: 130, color: '#22c55e', name: 'Rome' },
      'Amsterdam': { x: 390, y: 85, color: '#06b6d4', name: 'Amsterdam' },
      'Vienna': { x: 410, y: 100, color: '#8b5cf6', name: 'Vienna' },
      'Prague': { x: 405, y: 95, color: '#ec4899', name: 'Prague' },
      'Warsaw': { x: 440, y: 90, color: '#84cc16', name: 'Warsaw' },
      'Stockholm': { x: 420, y: 60, color: '#f59e0b', name: 'Stockholm' },
      'Oslo': { x: 400, y: 65, color: '#10b981', name: 'Oslo' },
      
      // Amérique du Nord
      'New York': { x: 200, y: 100, color: '#ef4444', name: 'New York' },
      'Los Angeles': { x: 120, y: 120, color: '#f97316', name: 'Los Angeles' },
      'Chicago': { x: 180, y: 95, color: '#eab308', name: 'Chicago' },
      'Toronto': { x: 190, y: 90, color: '#22c55e', name: 'Toronto' },
      'Vancouver': { x: 100, y: 80, color: '#06b6d4', name: 'Vancouver' },
      'Mexico City': { x: 150, y: 140, color: '#8b5cf6', name: 'Mexico City' },
      'Miami': { x: 220, y: 130, color: '#ec4899', name: 'Miami' },
      'Seattle': { x: 110, y: 85, color: '#84cc16', name: 'Seattle' },
      'Denver': { x: 160, y: 110, color: '#f59e0b', name: 'Denver' },
      'Montreal': { x: 200, y: 85, color: '#10b981', name: 'Montreal' },
      
      // Amérique du Sud
      'São Paulo': { x: 250, y: 200, color: '#ef4444', name: 'São Paulo' },
      'Buenos Aires': { x: 240, y: 220, color: '#f97316', name: 'Buenos Aires' },
      'Lima': { x: 200, y: 180, color: '#eab308', name: 'Lima' },
      'Bogotá': { x: 220, y: 160, color: '#22c55e', name: 'Bogotá' },
      'Santiago': { x: 230, y: 210, color: '#06b6d4', name: 'Santiago' },
      'Caracas': { x: 230, y: 150, color: '#8b5cf6', name: 'Caracas' },
      'Quito': { x: 210, y: 170, color: '#ec4899', name: 'Quito' },
      'Montevideo': { x: 245, y: 225, color: '#84cc16', name: 'Montevideo' },
      'La Paz': { x: 235, y: 190, color: '#f59e0b', name: 'La Paz' },
      'Asunción': { x: 245, y: 205, color: '#10b981', name: 'Asunción' },
      
      // Asie
      'Tokyo': { x: 650, y: 120, color: '#ef4444', name: 'Tokyo' },
      'Beijing': { x: 600, y: 100, color: '#f97316', name: 'Beijing' },
      'Seoul': { x: 630, y: 110, color: '#eab308', name: 'Seoul' },
      'Mumbai': { x: 520, y: 160, color: '#22c55e', name: 'Mumbai' },
      'Bangkok': { x: 580, y: 180, color: '#06b6d4', name: 'Bangkok' },
      'Singapore': { x: 570, y: 200, color: '#8b5cf6', name: 'Singapore' },
      'Jakarta': { x: 590, y: 220, color: '#ec4899', name: 'Jakarta' },
      'Manila': { x: 640, y: 190, color: '#84cc16', name: 'Manila' },
      'Kuala Lumpur': { x: 560, y: 195, color: '#f59e0b', name: 'Kuala Lumpur' },
      'Ho Chi Minh City': { x: 580, y: 185, color: '#10b981', name: 'Ho Chi Minh City' },
      
      // Afrique
      'Cairo': { x: 450, y: 140, color: '#ef4444', name: 'Cairo' },
      'Lagos': { x: 400, y: 180, color: '#f97316', name: 'Lagos' },
      'Johannesburg': { x: 450, y: 220, color: '#eab308', name: 'Johannesburg' },
      'Nairobi': { x: 480, y: 190, color: '#ec4899', name: 'Nairobi' },
      'Casablanca': { x: 360, y: 140, color: '#06b6d4', name: 'Casablanca' },
      'Tunis': { x: 410, y: 135, color: '#8b5cf6', name: 'Tunis' },
      'Algiers': { x: 390, y: 135, color: '#ec4899', name: 'Algiers' },
      'Accra': { x: 380, y: 170, color: '#84cc16', name: 'Accra' },
      'Addis Ababa': { x: 480, y: 180, color: '#f59e0b', name: 'Addis Ababa' },
      'Dakar': { x: 350, y: 160, color: '#10b981', name: 'Dakar' },
      
      // Océanie
      'Sydney': { x: 650, y: 200, color: '#ef4444', name: 'Sydney' },
      'Melbourne': { x: 640, y: 210, color: '#f97316', name: 'Melbourne' },
      'Auckland': { x: 700, y: 250, color: '#eab308', name: 'Auckland' },
      'Brisbane': { x: 660, y: 190, color: '#22c55e', name: 'Brisbane' },
      'Perth': { x: 600, y: 200, color: '#06b6d4', name: 'Perth' },
      'Adelaide': { x: 630, y: 215, color: '#8b5cf6', name: 'Adelaide' },
      'Wellington': { x: 700, y: 260, color: '#ec4899', name: 'Wellington' },
      'Christchurch': { x: 700, y: 270, color: '#84cc16', name: 'Christchurch' },
      'Gold Coast': { x: 665, y: 195, color: '#f59e0b', name: 'Gold Coast' },
      'Canberra': { x: 645, y: 205, color: '#10b981', name: 'Canberra' }
    };

    return worldCoordinates[cityName] || { x: 400, y: 200, color: '#6b7280', name: cityName };
  };

  useEffect(() => {
    fetchData();
  }, [selectedTimeRange, selectedRegion, selectedModel]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [predictionsRes, modelsRes] = await Promise.all([
        aiAPI.getPredictions({ limit: 300, region: selectedRegion, model: selectedModel }),
        aiAPI.getModels()
      ]);
      
      const predictionsData = predictionsRes.data.results || predictionsRes.data;
      setPredictions(predictionsData);
      setModels(modelsRes.data.results || modelsRes.data);
      
      // Détecter la source des données météo
      if (predictionsData.length > 0) {
        const firstPrediction = predictionsData[0];
        if (firstPrediction.parameters && firstPrediction.parameters.weather_source) {
          setWeatherSource(firstPrediction.parameters.weather_source);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPredictionTypeIcon = (type: string) => {
    const icons = {
      'fire_risk': '🔥',
      'flood_risk': '🌊',
      'drought_risk': '🌵',
      'temperature': '🌡️',
      'precipitation': '🌧️',
      'air_quality': '💨',
      'wind_speed': '💨',
      'humidity': '💧'
    };
    return icons[type as keyof typeof icons] || '🤖';
  };

  const getPredictionTypeName = (type: string) => {
    const names = {
      'fire_risk': 'Risque d\'incendie',
      'flood_risk': 'Risque d\'inondation',
      'drought_risk': 'Risque de sécheresse',
      'temperature': 'Température',
      'precipitation': 'Précipitations',
      'air_quality': 'Qualité de l\'air',
      'wind_speed': 'Vitesse du vent',
      'humidity': 'Humidité'
    };
    return names[type as keyof typeof names] || type;
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
    if (score >= 0.6) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
    return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
  };

  const getRiskLevel = (type: string, value: number) => {
    if (type === 'fire_risk' || type === 'flood_risk' || type === 'drought_risk') {
      if (value >= 0.8) return { level: 'Très élevé', color: 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400' };
      if (value >= 0.6) return { level: 'Élevé', color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400' };
      if (value >= 0.4) return { level: 'Modéré', color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400' };
      return { level: 'Faible', color: 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400' };
    }
    return { level: 'Normal', color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400' };
  };

  const filteredPredictions = predictions.filter(pred => {
    // Filtre par modèle seulement
    if (selectedModel && pred.model_name !== selectedModel) return false;
    
    // Afficher toutes les données sans filtrage temporel
    return true;
  });

  const recentPredictions = filteredPredictions
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const modelNames = [...new Set(predictions.map(p => p.model_name).filter(Boolean))];
  const predictionTypes = [...new Set(predictions.map(p => p.prediction_type).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement des prédictions IA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête avec contrôles */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-black dark:text-white">Dashboard Prédictions IA</h2>
          <p className="text-gray-600 dark:text-gray-400">Intelligence artificielle pour la prédiction environnementale</p>
        </div>
        
        <div className="flex gap-3">
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
          >
            <option value="france">🇫🇷 France</option>
            <option value="europe">🇪🇺 Europe</option>
            <option value="north_america">🇺🇸 Amérique du Nord</option>
            <option value="south_america">🇧🇷 Amérique du Sud</option>
            <option value="asia">🇨🇳 Asie</option>
            <option value="africa">🇿🇦 Afrique</option>
            <option value="oceania">🇦🇺 Océanie</option>
            <option value="world">🌍 Monde Entier</option>
          </select>
          
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
          >
            <option value="1h">Dernière heure</option>
            <option value="24h">Dernières 24h</option>
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
          </select>
          
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
          >
            <option value="">Tous les modèles</option>
            {modelNames.map((model, index) => (
              <option key={`model-${model}-${index}`} value={model}>{model}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Prédictions totales</p>
              <p className="text-3xl font-bold">{predictions.length}</p>
              <p className="text-blue-200 text-xs">Données NASA</p>
            </div>
            <div className="text-4xl opacity-50">🤖</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Modèles actifs</p>
              <p className="text-3xl font-bold">{models.filter(m => m.status === 'active').length}</p>
            </div>
            <div className="text-4xl opacity-50">⚡</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 rounded-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Types de prédictions</p>
              <p className="text-3xl font-bold">{predictionTypes.length}</p>
            </div>
            <div className="text-4xl opacity-50">📊</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-lg text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Confiance moyenne</p>
              <p className="text-3xl font-bold">
                {filteredPredictions.length > 0 
                  ? (filteredPredictions.reduce((acc, p) => acc + (p.confidence_score || 0), 0) / filteredPredictions.length * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
            <div className="text-4xl opacity-50">🎯</div>
          </div>
        </div>
      </div>

      {/* Carte des Prédictions */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-6 border-b border-stroke dark:border-strokedark">
          <h3 className="text-lg font-semibold text-black dark:text-white">
            Carte des Prédictions NASA - {getRegionDisplayName(selectedRegion)}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Visualisation géographique des prédictions basées sur les données NASA
          </p>
        </div>
        
        <div className="p-6">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg h-96 overflow-hidden">
            <div className="h-full w-full relative">
              {/* Carte mondiale SVG */}
              <svg viewBox="0 0 800 400" className="w-full h-full">
                {/* Fond de la carte */}
                <rect width="800" height="400" fill="#e5e7eb" className="dark:fill-gray-700"/>

                {/* Continents simplifiés */}
                {/* Europe */}
                <path d="M350 80 L450 70 L500 90 L480 120 L450 130 L400 125 L350 110 Z"
                      fill="#f8fafc"
                      stroke="#64748b"
                      strokeWidth="1"
                      className="dark:fill-gray-600 dark:stroke-gray-400"/>

                {/* Afrique */}
                <path d="M420 150 L450 140 L480 160 L470 220 L440 240 L420 230 L400 200 L410 170 Z"
                      fill="#f8fafc"
                      stroke="#64748b"
                      strokeWidth="1"
                      className="dark:fill-gray-600 dark:stroke-gray-400"/>

                {/* Asie */}
                <path d="M500 60 L700 50 L750 80 L720 120 L680 140 L600 130 L520 100 Z"
                      fill="#f8fafc"
                      stroke="#64748b"
                      strokeWidth="1"
                      className="dark:fill-gray-600 dark:stroke-gray-400"/>

                {/* Amérique du Nord */}
                <path d="M100 50 L200 40 L250 80 L240 120 L200 130 L150 120 L120 90 Z"
                      fill="#f8fafc"
                      stroke="#64748b"
                      strokeWidth="1"
                      className="dark:fill-gray-600 dark:stroke-gray-400"/>

                {/* Amérique du Sud */}
                <path d="M200 200 L250 190 L280 220 L270 280 L240 300 L200 290 L180 250 Z"
                      fill="#f8fafc"
                      stroke="#64748b"
                      strokeWidth="1"
                      className="dark:fill-gray-600 dark:stroke-gray-400"/>

                {/* Océanie */}
                <path d="M650 250 L720 240 L750 270 L740 300 L700 310 L660 290 L640 260 Z"
                      fill="#f8fafc"
                      stroke="#64748b"
                      strokeWidth="1"
                      className="dark:fill-gray-600 dark:stroke-gray-400"/>

                {/* Villes avec prédictions */}
                {predictions.slice(0, 10).map((prediction, index) => {
                  const cityCoords = getCityCoordinates(prediction.location, selectedRegion);
                  const riskLevel = prediction.prediction_type.includes('risk') ?
                    (prediction.predicted_value > 0.7 ? 'high' :
                     prediction.predicted_value > 0.4 ? 'medium' : 'low') : 'normal';

                  return (
                    <g key={prediction.id}>
                      {/* Cercle de la ville */}
                      <circle
                        cx={cityCoords.x}
                        cy={cityCoords.y}
                        r={riskLevel === 'high' ? 8 : riskLevel === 'medium' ? 6 : 4}
                        fill={cityCoords.color}
                        stroke="white"
                        strokeWidth="2"
                        className="cursor-pointer hover:r-10 transition-all"
                      />

                      {/* Nom de la ville */}
                      <text
                        x={cityCoords.x}
                        y={cityCoords.y - 15}
                        textAnchor="middle"
                        className="text-xs font-medium fill-gray-700 dark:fill-gray-300"
                      >
                        {cityCoords.name}
                      </text>

                      {/* Valeur de prédiction */}
                      <text
                        x={cityCoords.x}
                        y={cityCoords.y + 3}
                        textAnchor="middle"
                        className="text-xs font-bold fill-white"
                      >
                        {prediction.predicted_value.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Légende */}
                <g transform="translate(650, 20)">
                  <rect x="0" y="0" width="140" height="80" fill="white" stroke="#d1d5db" rx="4" className="dark:fill-gray-800 dark:stroke-gray-600"/>
                  <text x="10" y="15" className="text-xs font-semibold fill-gray-700 dark:fill-gray-300">Légende</text>
                  
                  <circle cx="15" cy="30" r="4" fill="#ef4444"/>
                  <text x="25" y="35" className="text-xs fill-gray-600 dark:fill-gray-400">Risque élevé</text>
                  
                  <circle cx="15" cy="45" r="3" fill="#f97316"/>
                  <text x="25" y="50" className="text-xs fill-gray-600 dark:fill-gray-400">Risque moyen</text>
                  
                  <circle cx="15" cy="60" r="2" fill="#22c55e"/>
                  <text x="25" y="65" className="text-xs fill-gray-600 dark:fill-gray-400">Risque faible</text>
                </g>
              </svg>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              🗺️ Carte interactive des prédictions NASA
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {recentPredictions.length} prédictions sur {getRegionDisplayName(selectedRegion)}
            </p>
          </div>
        </div>
      </div>

      {/* Prédictions récentes */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark">
        <div className="p-6 border-b border-stroke dark:border-strokedark">
          <h3 className="text-lg font-semibold text-black dark:text-white">
            Toutes les Prédictions ({recentPredictions.length})
          </h3>
        </div>
        
        <div className="p-6">
          {recentPredictions.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">🤖</div>
              <p className="text-gray-500 dark:text-gray-400">Aucune prédiction disponible</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentPredictions.map((prediction) => {
                const riskLevel = getRiskLevel(prediction.prediction_type, prediction.predicted_value);
                
                return (
                  <div key={prediction.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="text-2xl">{getPredictionTypeIcon(prediction.prediction_type)}</div>
                      <div>
                        <h4 className="font-medium text-black dark:text-white">
                          {getPredictionTypeName(prediction.prediction_type)}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {prediction.location?.name || 'Localisation inconnue'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold text-black dark:text-white">
                          {prediction.predicted_value ? prediction.predicted_value.toFixed(2) : 'N/A'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {prediction.model_name}
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded text-xs ${getConfidenceColor(prediction.confidence_score)}`}>
                          {(prediction.confidence_score * 100).toFixed(1)}%
                        </span>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {new Date(prediction.created_at).toLocaleString('fr-FR')}
                        </p>
                      </div>
                      
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${riskLevel.color}`}>
                        {riskLevel.level}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictionDashboard;
