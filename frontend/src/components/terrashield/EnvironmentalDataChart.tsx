'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import { coreAPI } from '@/lib/api';

interface EnvironmentalDataPoint {
  timestamp: string;
  temperature: number;
  humidity: number;
  precipitation: number;
  wind_speed: number;
}

const EnvironmentalDataChart: React.FC = () => {
  const { environmentalData, setEnvironmentalData, loading, setLoading } = useStore();
  const [chartData, setChartData] = useState<EnvironmentalDataPoint[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  useEffect(() => {
    const fetchEnvironmentalData = async () => {
      try {
        setLoading('environmentalData', true);
        const response = await coreAPI.getEnvironmentalData();
        const data = response.data.results || response.data;
        setEnvironmentalData(data);
        
        // Traiter les données pour le graphique
        processChartData(data);
      } catch (error) {
        console.error('Error fetching environmental data:', error);
      } finally {
        setLoading('environmentalData', false);
      }
    };

    fetchEnvironmentalData();
  }, [setEnvironmentalData, setLoading]);

  const processChartData = (data: any[]) => {
    // Grouper les données par timestamp et localisation
    const groupedData: { [key: string]: any } = {};
    
    data.forEach(item => {
      const timestamp = new Date(item.timestamp).toISOString().split('T')[0];
      const locationKey = selectedLocation === 'all' ? 'all' : item.location?.name || 'unknown';
      
      if (!groupedData[timestamp]) {
        groupedData[timestamp] = { timestamp };
      }
      
      // Filtrer par localisation si spécifiée
      if (selectedLocation === 'all' || item.location?.name === selectedLocation) {
        switch (item.data_type) {
          case 'T2M':
            groupedData[timestamp].temperature = item.value;
            break;
          case 'RH2M':
            groupedData[timestamp].humidity = item.value;
            break;
          case 'PRECTOT':
            groupedData[timestamp].precipitation = item.value;
            break;
          case 'WS2M':
            groupedData[timestamp].wind_speed = item.value;
            break;
        }
      }
    });
    
    // Convertir en tableau et trier par date
    const chartDataArray = Object.values(groupedData)
      .sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-30); // Dernières 30 données
    
    setChartData(chartDataArray);
  };

  useEffect(() => {
    if (environmentalData.length > 0) {
      processChartData(environmentalData);
    }
  }, [selectedLocation, environmentalData]);

  const getUniqueLocations = () => {
    const locations = new Set(environmentalData.map(item => item.location?.name).filter(Boolean));
    return Array.from(locations);
  };

  if (loading.environmentalData) {
    return (
      <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
        <h3 className="text-xl font-semibold text-black dark:text-white mb-4">
          Données Environnementales
        </h3>
        <div className="h-80 bg-gray-200 rounded-lg flex items-center justify-center animate-pulse">
          <p className="text-gray-500">Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-black dark:text-white">
          Données Environnementales
        </h3>
        
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 dark:text-gray-400">Localisation:</label>
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="px-3 py-1 border border-stroke rounded-md text-sm dark:border-strokedark dark:bg-boxdark"
          >
            <option value="all">Toutes</option>
            {getUniqueLocations().map(location => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="h-80 bg-gray-50 rounded-lg flex items-center justify-center dark:bg-gray-800">
          <div className="text-center">
            <div className="text-4xl mb-2">📊</div>
            <p className="text-gray-500 dark:text-gray-400">Aucune donnée disponible</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Métriques principales */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-red-50 rounded-lg dark:bg-red-900/20">
              <div className="text-2xl font-bold text-red-600">
                {chartData.length > 0 ? chartData[chartData.length - 1].temperature?.toFixed(1) || 'N/A' : 'N/A'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Température (°C)</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg dark:bg-blue-900/20">
              <div className="text-2xl font-bold text-blue-600">
                {chartData.length > 0 ? chartData[chartData.length - 1].humidity?.toFixed(1) || 'N/A' : 'N/A'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Humidité (%)</div>
            </div>
            <div className="text-center p-4 bg-cyan-50 rounded-lg dark:bg-cyan-900/20">
              <div className="text-2xl font-bold text-cyan-600">
                {chartData.length > 0 ? chartData[chartData.length - 1].precipitation?.toFixed(1) || 'N/A' : 'N/A'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Précipitations (mm)</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg dark:bg-purple-900/20">
              <div className="text-2xl font-bold text-purple-600">
                {chartData.length > 0 ? chartData[chartData.length - 1].wind_speed?.toFixed(1) || 'N/A' : 'N/A'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Vent (m/s)</div>
            </div>
          </div>

          {/* Tableau des données récentes */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stroke dark:border-strokedark">
                  <th className="text-left py-2">Date</th>
                  <th className="text-right py-2">Température</th>
                  <th className="text-right py-2">Humidité</th>
                  <th className="text-right py-2">Précipitations</th>
                  <th className="text-right py-2">Vent</th>
                </tr>
              </thead>
              <tbody>
                {chartData.slice(-10).reverse().map((data, index) => (
                  <tr key={index} className="border-b border-stroke dark:border-strokedark">
                    <td className="py-2 text-gray-600 dark:text-gray-400">
                      {new Date(data.timestamp).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-2 text-right">
                      {data.temperature ? `${data.temperature.toFixed(1)}°C` : 'N/A'}
                    </td>
                    <td className="py-2 text-right">
                      {data.humidity ? `${data.humidity.toFixed(1)}%` : 'N/A'}
                    </td>
                    <td className="py-2 text-right">
                      {data.precipitation ? `${data.precipitation.toFixed(1)}mm` : 'N/A'}
                    </td>
                    <td className="py-2 text-right">
                      {data.wind_speed ? `${data.wind_speed.toFixed(1)}m/s` : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnvironmentalDataChart;