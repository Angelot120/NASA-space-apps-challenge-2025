# TerraShield AI - Frontend

Interface utilisateur Next.js pour la plateforme TerraShield AI de surveillance environnementale.

## 🚀 Fonctionnalités

- **Dashboard interactif** avec métriques en temps réel
- **Carte des zones à risque** avec Leaflet
- **Gestion des alertes** multicanal
- **Interface Guardians** pour les volontaires locaux
- **Graphiques de données** environnementales
- **Design responsive** avec Tailwind CSS
- **Mode sombre/clair** intégré

## 🛠️ Technologies

- **Next.js 15** - Framework React
- **TypeScript** - Typage statique
- **Tailwind CSS** - Styling
- **Zustand** - Gestion d'état
- **Axios** - Requêtes HTTP
- **Leaflet** - Cartes interactives
- **Recharts** - Graphiques
- **React Leaflet** - Intégration Leaflet

## 📦 Installation

1. **Installer les dépendances** :
```bash
   npm install
   ```

2. **Configurer l'environnement** :
   Créer un fichier `.env.local` :
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   NEXT_PUBLIC_APP_NAME=TerraShield AI
   NEXT_PUBLIC_APP_DESCRIPTION=Plateforme d'intelligence artificielle pour la surveillance environnementale
   ```

3. **Démarrer le serveur de développement** :
    ```bash
    npm run dev
   ```

4. **Ouvrir dans le navigateur** :
   http://localhost:3000

## 🏗️ Structure du projet

```
frontend/
├── src/
│   ├── app/                    # Pages Next.js
│   │   ├── (admin)/           # Pages admin
│   │   └── layout.tsx         # Layout principal
│   ├── components/            # Composants React
│   │   ├── terrashield/       # Composants TerraShield AI
│   │   ├── ui/                # Composants UI de base
│   │   └── ...
│   ├── lib/                   # Utilitaires
│   │   └── api.ts            # Configuration API
│   ├── store/                 # Gestion d'état
│   │   └── useStore.ts       # Store Zustand
│   ├── context/               # Contextes React
│   └── icons/                 # Icônes SVG
├── public/                    # Fichiers statiques
└── package.json
```

## 🎨 Composants TerraShield AI

### Dashboard
- **TerraShieldMetrics** - Métriques principales
- **RiskZonesMap** - Carte des zones à risque
- **AlertsOverview** - Vue d'ensemble des alertes
- **RecentAlerts** - Alertes récentes
- **GuardiansStatus** - Statut des Guardians
- **EnvironmentalDataChart** - Graphiques de données

### Fonctionnalités
- **Cartes interactives** avec Leaflet
- **Graphiques en temps réel** avec Recharts
- **Gestion d'état** avec Zustand
- **API intégrée** avec le backend Django
- **Design responsive** mobile-first

## 🔌 Intégration API

Le frontend communique avec le backend Django via :

- **Core API** : Localisations, zones à risque, données environnementales
- **Alerts API** : Gestion des alertes et notifications
- **Guardians API** : Gestion des volontaires locaux
- **AI API** : Prédictions et modèles d'IA

## 🎯 Pages principales

- **/** - Dashboard principal
- **/alerts** - Gestion des alertes
- **/guardians** - Gestion des Guardians
- **/risk-zones** - Carte des zones à risque
- **/data** - Données et prédictions
- **/reports** - Rapports et statistiques
- **/settings** - Configuration

## 🚀 Déploiement

### Production

1. **Build de production** :
   ```bash
   npm run build
   ```

2. **Démarrer le serveur** :
   ```bash
   npm start
   ```

### Docker

```bash
# Construire l'image
docker build -t terrashield-frontend .

# Lancer le conteneur
docker run -p 3000:3000 terrashield-frontend
```

## 🎨 Personnalisation

### Thèmes
- Mode clair/sombre intégré
- Couleurs personnalisables via Tailwind
- Thème TerraShield AI par défaut

### Composants
- Composants réutilisables dans `/components/ui/`
- Composants TerraShield dans `/components/terrashield/`
- Styles cohérents avec Tailwind CSS

## 📱 Responsive Design

- **Mobile** : Interface optimisée pour smartphones
- **Tablet** : Layout adaptatif pour tablettes
- **Desktop** : Interface complète pour ordinateurs

## 🔧 Scripts disponibles

```bash
npm run dev          # Serveur de développement
npm run build        # Build de production
npm run start        # Serveur de production
npm run lint         # Linting ESLint
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commiter les changements
4. Pousser vers la branche
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.