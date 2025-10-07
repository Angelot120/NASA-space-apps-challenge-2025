'use client';

import React, { useState } from 'react';
import { guardiansAPI } from '@/lib/api';

const CreateGuardianPage: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    guardian_type: 'volunteer',
    phone_number: '',
    whatsapp_number: '',
    preferred_language: 'fr',
    coverage_latitude: '',
    coverage_longitude: '',
    coverage_radius_km: 10,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'coverage_radius_km' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const guardianData = {
        user: {
          username: formData.username,
          first_name: formData.first_name,
          last_name: formData.last_name,
          email: formData.email,
          password: formData.password,
        },
        guardian_type: formData.guardian_type,
        phone_number: formData.phone_number,
        whatsapp_number: formData.whatsapp_number,
        preferred_language: formData.preferred_language,
        coverage_latitude: parseFloat(formData.coverage_latitude),
        coverage_longitude: parseFloat(formData.coverage_longitude),
        coverage_radius_km: formData.coverage_radius_km,
      };

      // Note: Cette API n'existe pas encore dans le backend, mais on prépare la structure
      console.log('Guardian data:', guardianData);
      
      // Simuler une création réussie
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSubmitStatus('success');
      
      // Reset form
      setFormData({
        username: '',
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        guardian_type: 'volunteer',
        phone_number: '',
        whatsapp_number: '',
        preferred_language: 'fr',
        coverage_latitude: '',
        coverage_longitude: '',
        coverage_radius_km: 10,
      });
    } catch (error) {
      console.error('Error creating guardian:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getGuardianTypeIcon = (type: string) => {
    switch (type) {
      case 'volunteer': return '👤';
      case 'municipal': return '🏛️';
      case 'farmer': return '🚜';
      case 'ngo': return '🤝';
      case 'emergency_responder': return '🚨';
      default: return '👤';
    }
  };

  const getGuardianTypeText = (type: string) => {
    switch (type) {
      case 'volunteer': return 'Volontaire';
      case 'municipal': return 'Municipal';
      case 'farmer': return 'Agriculteur';
      case 'ngo': return 'ONG';
      case 'emergency_responder': return 'Secouriste';
      default: return type;
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Ajouter un Nouveau Guardian
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Enregistrez un nouveau volontaire pour la surveillance environnementale
        </p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informations personnelles */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-black dark:text-white mb-4">
              Informations personnelles
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Prénom *
                </label>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Nom *
                </label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Nom d'utilisateur *
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Mot de passe *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Type de Guardian */}
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-2">
              Type de Guardian *
            </label>
            <select
              name="guardian_type"
              value={formData.guardian_type}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="volunteer">👤 Volontaire</option>
              <option value="municipal">🏛️ Municipal</option>
              <option value="farmer">🚜 Agriculteur</option>
              <option value="ngo">🤝 ONG</option>
              <option value="emergency_responder">🚨 Secouriste</option>
            </select>
          </div>

          {/* Contact */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-black dark:text-white mb-4">
              Informations de contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  WhatsApp
                </label>
                <input
                  type="tel"
                  name="whatsapp_number"
                  value={formData.whatsapp_number}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Langue préférée
                </label>
                <select
                  name="preferred_language"
                  value={formData.preferred_language}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="pt">Português</option>
                </select>
              </div>
            </div>
          </div>

          {/* Zone de couverture */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-black dark:text-white mb-4">
              Zone de couverture
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  name="coverage_latitude"
                  value={formData.coverage_latitude}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="6.1375"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  name="coverage_longitude"
                  value={formData.coverage_longitude}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="1.2123"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-2">
                  Rayon (km) *
                </label>
                <input
                  type="number"
                  name="coverage_radius_km"
                  value={formData.coverage_radius_km}
                  onChange={handleInputChange}
                  required
                  min="1"
                  max="100"
                  className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Aperçu */}
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-black dark:text-white mb-2">
              Aperçu du Guardian
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{getGuardianTypeIcon(formData.guardian_type)}</span>
              <div>
                <p className="font-medium text-black dark:text-white">
                  {formData.first_name || 'Prénom'} {formData.last_name || 'Nom'}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {getGuardianTypeText(formData.guardian_type)} • {formData.email || 'email@example.com'}
                </p>
                <p className="text-xs text-gray-500">
                  📍 Zone: {formData.coverage_latitude || '0'}, {formData.coverage_longitude || '0'} (rayon: {formData.coverage_radius_km} km)
                </p>
              </div>
            </div>
          </div>

          {/* Statut de soumission */}
          {submitStatus === 'success' && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              ✅ Guardian créé avec succès !
            </div>
          )}
          {submitStatus === 'error' && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              ❌ Erreur lors de la création du Guardian
            </div>
          )}

          {/* Boutons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Création...' : 'Créer le Guardian'}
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

export default CreateGuardianPage;
