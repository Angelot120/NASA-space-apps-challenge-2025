'use client';

import React, { useState, useEffect, useRef } from 'react';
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

interface ChartData {
  labels: string[];
  predicted: number[];
  actual?: number[];
  confidence: number[];
}

const PredictionVisualizer: React.FC = () => {
  const [predictions, setPredictions] = useState<PredictionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [timeRange, setTimeRange] = useState('7d');
  const [chartType, setChartType] = useState<'line' | 'bar' | 'scatter'>('line');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    fetchPredictions();
  }, [selectedType, selectedModel, timeRange]);

  useEffect(() => {
    if (predictions.length > 0) {
      drawChart();
    }
  }, [predictions, chartType]);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      const response = await aiAPI.getPredictions();
      const data = response.data.results || response.data;
      
      // Filtrer les données selon les critères sélectionnés
      let filteredData = data;
      
      if (selectedType) {
        filteredData = filteredData.filter((p: PredictionData) => p.prediction_type === selectedType);
      }
      
      if (selectedModel) {
        filteredData = filteredData.filter((p: PredictionData) => p.model_name === selectedModel);
      }
      
      // Filtrer par plage de temps
      const now = new Date();
      const timeRanges = {
        '1h': 1 * 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
      };
      
      const timeLimit = timeRanges[timeRange as keyof typeof timeRanges];
      if (timeLimit) {
        filteredData = filteredData.filter((p: PredictionData) => {
          const predictionTime = new Date(p.created_at).getTime();
          return (now.getTime() - predictionTime) <= timeLimit;
        });
      }
      
      setPredictions(filteredData);
    } catch (error) {
      console.error('Erreur lors du chargement des prédictions:', error);
    } finally {
      setLoading(false);
    }
  };

  const drawChart = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Effacer le canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Préparer les données pour le graphique
    const sortedPredictions = predictions
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .slice(-50); // Limiter à 50 points pour la lisibilité

    const chartData: ChartData = {
      labels: sortedPredictions.map(p => new Date(p.created_at).toLocaleString('fr-FR', { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit' 
      })),
      predicted: sortedPredictions.map(p => p.predicted_value),
      actual: sortedPredictions.map(p => p.actual_value).filter(v => v !== undefined) as number[],
      confidence: sortedPredictions.map(p => p.confidence_score)
    };

    if (chartData.predicted.length === 0) return;

    // Configuration du graphique
    const padding = 40;
    const chartWidth = canvas.width - 2 * padding;
    const chartHeight = canvas.height - 2 * padding;

    // Trouver les valeurs min/max
    const allValues = [...chartData.predicted, ...(chartData.actual || [])];
    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);
    const valueRange = maxValue - minValue;
    const paddingValue = valueRange * 0.1;

    const yMin = minValue - paddingValue;
    const yMax = maxValue + paddingValue;

    // Fonction pour convertir les coordonnées
    const x = (index: number) => padding + (index / (chartData.predicted.length - 1)) * chartWidth;
    const y = (value: number) => padding + chartHeight - ((value - yMin) / (yMax - yMin)) * chartHeight;

    // Dessiner les axes
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, padding + chartHeight);
    ctx.lineTo(padding + chartWidth, padding + chartHeight);
    ctx.stroke();

    // Dessiner les grilles
    ctx.strokeStyle = '#f3f4f6';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 5; i++) {
      const yPos = padding + (i / 5) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(padding, yPos);
      ctx.lineTo(padding + chartWidth, yPos);
      ctx.stroke();
    }

    // Dessiner les données selon le type de graphique
    if (chartType === 'line') {
      // Ligne des prédictions
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      chartData.predicted.forEach((value, index) => {
        if (index === 0) {
          ctx.moveTo(x(index), y(value));
        } else {
          ctx.lineTo(x(index), y(value));
        }
      });
      ctx.stroke();

      // Ligne des valeurs réelles si disponibles
      if (chartData.actual && chartData.actual.length > 0) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        chartData.actual.forEach((value, index) => {
          if (index === 0) {
            ctx.moveTo(x(index), y(value));
          } else {
            ctx.lineTo(x(index), y(value));
          }
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Points de données
      ctx.fillStyle = '#3b82f6';
      chartData.predicted.forEach((value, index) => {
        ctx.beginPath();
        ctx.arc(x(index), y(value), 3, 0, 2 * Math.PI);
        ctx.fill();
      });

      if (chartData.actual && chartData.actual.length > 0) {
        ctx.fillStyle = '#10b981';
        chartData.actual.forEach((value, index) => {
          ctx.beginPath();
          ctx.arc(x(index), y(value), 3, 0, 2 * Math.PI);
          ctx.fill();
        });
      }

    } else if (chartType === 'bar') {
      // Barres des prédictions
      const barWidth = chartWidth / chartData.predicted.length * 0.8;
      ctx.fillStyle = '#3b82f6';
      chartData.predicted.forEach((value, index) => {
        const barHeight = ((value - yMin) / (yMax - yMin)) * chartHeight;
        ctx.fillRect(x(index) - barWidth/2, y(value), barWidth, barHeight);
      });

    } else if (chartType === 'scatter') {
      // Nuage de points avec taille basée sur la confiance
      chartData.predicted.forEach((value, index) => {
        const confidence = chartData.confidence[index];
        const radius = Math.max(3, confidence * 10);
        
        ctx.fillStyle = `rgba(59, 130, 246, ${confidence})`;
        ctx.beginPath();
        ctx.arc(x(index), y(value), radius, 0, 2 * Math.PI);
        ctx.fill();
      });
    }

    // Dessiner les labels des axes
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    
    // Labels Y
    for (let i = 0; i <= 5; i++) {
      const value = yMin + (i / 5) * (yMax - yMin);
      const yPos = padding + chartHeight - (i / 5) * chartHeight;
      ctx.fillText(value.toFixed(2), padding - 10, yPos + 4);
    }

    // Titre du graphique
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(
      `Prédictions ${selectedType ? `- ${selectedType}` : ''}`, 
      canvas.width / 2, 
      20
    );
  };

  const predictionTypes = [...new Set(predictions.map(p => p.prediction_type).filter(Boolean))];
  const modelNames = [...new Set(predictions.map(p => p.model_name).filter(Boolean))];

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement des données de visualisation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête avec contrôles */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-black dark:text-white">Visualisation des Prédictions</h2>
          <p className="text-gray-600 dark:text-gray-400">Graphiques et analyses des prédictions IA</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
          >
            <option value="">Tous les types</option>
            {predictionTypes.map((type, index) => (
              <option key={`type-${type}-${index}`} value={type}>
                {getPredictionTypeName(type)}
              </option>
            ))}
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
          
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-black dark:text-white"
          >
            <option value="1h">Dernière heure</option>
            <option value="24h">Dernières 24h</option>
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
          </select>
        </div>
      </div>

      {/* Contrôles du graphique */}
      <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Type de graphique:</span>
            <div className="flex space-x-2">
              {(['line', 'bar', 'scatter'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setChartType(type)}
                  className={`px-3 py-1 text-sm rounded ${
                    chartType === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {type === 'line' ? 'Ligne' : type === 'bar' ? 'Barres' : 'Nuage de points'}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {predictions.length} prédiction{predictions.length !== 1 ? 's' : ''}
            </span>
            <button
              onClick={fetchPredictions}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Graphique principal */}
      <div className="bg-white dark:bg-boxdark rounded-lg border border-stroke dark:border-strokedark p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
            Évolution des Prédictions
          </h3>
          <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Prédictions</span>
            </div>
            {predictions.some(p => p.actual_value !== undefined) && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Valeurs réelles</span>
              </div>
            )}
            {chartType === 'scatter' && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Taille = Confiance</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={800}
            height={400}
            className="w-full h-auto max-w-full"
          />
        </div>
      </div>

      {/* Statistiques des prédictions */}
      {predictions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
            <h4 className="font-semibold text-black dark:text-white mb-2">Précision moyenne</h4>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {(predictions.reduce((acc, p) => acc + p.confidence_score, 0) / predictions.length * 100).toFixed(1)}%
            </div>
          </div>
          
          <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
            <h4 className="font-semibold text-black dark:text-white mb-2">Valeur moyenne</h4>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {(predictions.reduce((acc, p) => acc + p.predicted_value, 0) / predictions.length).toFixed(2)}
            </div>
          </div>
          
          <div className="bg-white dark:bg-boxdark p-4 rounded-lg border border-stroke dark:border-strokedark">
            <h4 className="font-semibold text-black dark:text-white mb-2">Tendances</h4>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {predictions.length > 1 ? (
                predictions[predictions.length - 1].predicted_value > predictions[0].predicted_value ? '↗️' : '↘️'
              ) : '➡️'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionVisualizer;
