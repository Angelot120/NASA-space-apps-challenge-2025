'use client';

import React from 'react';

const ProfilePage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Profil Utilisateur
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez votre profil et vos préférences
        </p>
      </div>

      <div className="max-w-2xl">
        <div className="bg-white dark:bg-boxdark p-6 rounded-lg border border-stroke dark:border-strokedark">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">U</span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-black dark:text-white">
                Utilisateur TerraShield AI
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Administrateur du système
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-2">
                Nom d'utilisateur
              </label>
              <input
                type="text"
                value="admin"
                className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark"
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-2">
                Email
              </label>
              <input
                type="email"
                value="admin@terrashield.ai"
                className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark"
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-2">
                Rôle
              </label>
              <input
                type="text"
                value="Administrateur"
                className="w-full px-3 py-2 border border-stroke rounded-md dark:border-strokedark dark:bg-boxdark"
                readOnly
              />
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-stroke dark:border-strokedark">
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Modifier le profil
            </button>
            <button className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 ml-2">
              Changer le mot de passe
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
