'use client';

import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { alertsAPI, coreAPI } from '@/lib/api';

const CreateAlertPage: React.FC = () => {
  const { locations, setLoading } = useStore();
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    alert_type: 'fire',
    alert_level: 'warning',
    latitude: '',
    longitude: '',
    location: '',
    confidence_score: 0.8,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'confidence_score' ? parseFloat(value) : value
    }));
  };

  const handleLocationSelect = (location: any) => {
    setFormData(prev => ({
      ...prev,
      location: location.name,
      latitude: location.latitude.toString(),
      longitude: location.longitude.toString(),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const alertData = {
        title: formData.title,
        message: formData.message,
        alert_type: formData.alert_type,
        alert_level: formData.alert_level,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        confidence_score: formData.confidence_score,
      };

      await alertsAPI.createAlert(alertData);
      setSubmitStatus('success');
      
      // Reset form
      setFormData({
        title: '',
        message: '',
        alert_type: 'fire',
        alert_level: 'warning',
        latitude: '',
        longitude: '',
        location: '',
        confidence_score: 0.8,
      });
    } catch (error) {
      console.error('Error creating alert:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case 'fire': return '🔥';
      case 'flood': return '🌊';
      case 'drought': return '☀️';
      case 'pollution': return '☁️';
      case 'earthquake': return '🌍';
      case 'storm': return '⛈️';
      default: return '⚠️';
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Créer une Nouvelle Alerte
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Créez une alerte environnementale pour informer les Guardians locaux
        </p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Titre de l'alerte */}
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Titre de l'alerte *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ex: Incendie détecté dans la zone forestière"
            />
          </div>

          {/* Message de l'alerte */}
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Message détaillé *
            </label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleInputChange}
              required
              rows={4}
              className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Décrivez la situation en détail..."
            />
          </div>

          {/* Type et niveau d'alerte */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-2">
                Type d'alerte *
              </label>
              <select
                name="alert_type"
                value={formData.alert_type}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="fire">🔥 Incendie</option>
                <option value="flood">🌊 Inondation</option>
                <option value="drought">☀️ Sécheresse</option>
                <option value="pollution">☁️ Pollution</option>
                <option value="earthquake">🌍 Tremblement de terre</option>
                <option value="storm">⛈️ Tempête</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-2">
                Niveau d'alerte *
              </label>
              <select
                name="alert_level"
                value={formData.alert_level}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="info">ℹ️ Information</option>
                <option value="warning">⚠️ Avertissement</option>
                <option value="danger">🚨 Danger</option>
                <option value="critical">🔥 Critique</option>
              </select>
            </div>
          </div>

          {/* Localisation */}
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Localisation *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Latitude (ex: 6.1375)"
                />
              </div>
              <div>
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Longitude (ex: 1.2123)"
                />
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Coordonnées GPS de l'événement
            </p>
          </div>

          {/* Score de confiance */}
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Score de confiance: {(formData.confidence_score * 100).toFixed(0)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              name="confidence_score"
              value={formData.confidence_score}
              onChange={handleInputChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Aperçu de l'alerte */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-black dark:text-white mb-2">Aperçu de l'alerte</h3>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{getAlertTypeIcon(formData.alert_type)}</span>
              <span className="font-medium text-black dark:text-white">
                {formData.title || 'Titre de l\'alerte'}
              </span>
              <span className={`px-2 py-1 rounded text-xs ${
                formData.alert_level === 'critical' ? 'bg-red-100 text-red-800' :
                formData.alert_level === 'danger' ? 'bg-orange-100 text-orange-800' :
                formData.alert_level === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {formData.alert_level}
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {formData.message || 'Message de l\'alerte...'}
            </p>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Confiance: {(formData.confidence_score * 100).toFixed(0)}%
            </div>
          </div>

          {/* Statut de soumission */}
          {submitStatus === 'success' && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              ✅ Alerte créée avec succès !
            </div>
          )}
          {submitStatus === 'error' && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              ❌ Erreur lors de la création de l'alerte
            </div>
          )}

          {/* Boutons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Création...' : 'Créer l\'alerte'}
            </button>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAlertPage;
