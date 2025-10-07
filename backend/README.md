# TerraShield AI - Backend

Backend Django pour la plateforme TerraShield AI de surveillance environnementale.

## 🚀 Fonctionnalités

- **API REST** complète avec Django REST Framework
- **Modèles de données** pour la gestion des risques environnementaux
- **Système d'alertes** multicanal (SMS, WhatsApp, Email)
- **Intégration IA** pour la prédiction des risques
- **Système de Guardians** (volontaires locaux)
- **Tâches asynchrones** avec Celery
- **Intégration NASA** (FIRMS, POWER)

## 📁 Structure du projet

```
backend/
├── backend/           # Configuration Django
├── core/              # Modèles de base et géolocalisation
├── ai/                # Services d'IA et prédictions
├── alerts/            # Système d'alertes et notifications
├── guardians/         # Gestion des Guardians
├── management/        # Commandes de gestion
└── requirements.txt   # Dépendances Python
```

## 🛠️ Installation

1. **Activer l'environnement virtuel** :
   ```bash
   .\env\Scripts\activate  # Windows
   source env/bin/activate  # Linux/Mac
   ```

2. **Installer les dépendances** :
   ```bash
   pip install -r requirements.txt
   ```

3. **Appliquer les migrations** :
   ```bash
   python manage.py migrate
   ```

4. **Créer un superutilisateur** :
   ```bash
   python manage.py createsuperuser
   ```

5. **Initialiser TerraShield AI** :
   ```bash
   python manage.py init_terrashield
   ```

## 🚀 Démarrage

1. **Démarrer le serveur Django** :
   ```bash
   python manage.py runserver
   ```

2. **Démarrer Celery (dans un autre terminal)** :
   ```bash
   celery -A backend worker --loglevel=info
   ```

3. **Démarrer Celery Beat (pour les tâches périodiques)** :
   ```bash
   celery -A backend beat --loglevel=info
   ```

## 📡 API Endpoints

### Core
- `GET /api/core/locations/` - Liste des localisations
- `GET /api/core/risk-zones/` - Zones de risque
- `GET /api/core/environmental-data/` - Données environnementales

### Alerts
- `GET /api/alerts/alerts/` - Liste des alertes
- `POST /api/alerts/alerts/` - Créer une alerte
- `GET /api/alerts/alerts/active/` - Alertes actives

### Guardians
- `GET /api/guardians/guardians/` - Liste des Guardians
- `POST /api/guardians/feedbacks/` - Feedback Guardian

### AI
- `GET /api/ai/models/` - Modèles d'IA
- `GET /api/ai/predictions/` - Prédictions
- `POST /api/ai/models/{id}/predict/` - Faire une prédiction

## 🔧 Configuration

### Variables d'environnement

Créez un fichier `.env` dans le dossier backend :

```env
# Twilio (pour les notifications)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=+1234567890

# NASA APIs
NASA_FIRMS_API_KEY=your_api_key
NASA_POWER_API_KEY=your_api_key

# Base de données (optionnel)
DATABASE_URL=postgresql://user:password@localhost:5432/terrashield
```

### Configuration Redis

Pour Celery, vous devez avoir Redis en cours d'exécution :

```bash
# Windows (avec Chocolatey)
choco install redis
redis-server

# Linux
sudo apt-get install redis-server
redis-server

# Docker
docker run -d -p 6379:6379 redis:alpine
```

## 🤖 Tâches automatiques

Le système exécute automatiquement :

- **Récupération des données FIRMS** : Toutes les 5 minutes
- **Données météorologiques** : Toutes les 30 minutes
- **Évaluation des risques** : Toutes les 10 minutes
- **Envoi d'alertes** : Toutes les minutes
- **Nettoyage des données** : Tous les jours
- **Rapport quotidien** : Tous les jours

## 📊 Modèles de données

### Core
- **Location** : Localisations géographiques
- **RiskZone** : Zones de risque environnemental
- **DataSource** : Sources de données externes
- **EnvironmentalData** : Données environnementales

### Alerts
- **Alert** : Alertes de risque
- **AlertRecipient** : Destinataires des alertes
- **AlertTemplate** : Templates de messages

### Guardians
- **Guardian** : Volontaires locaux
- **GuardianFeedback** : Feedback des Guardians
- **GuardianNotification** : Notifications aux Guardians

### AI
- **AIModel** : Modèles d'IA
- **Prediction** : Prédictions générées
- **ModelTraining** : Entraînements de modèles

## 🔐 Authentification

L'API utilise l'authentification par token :

```bash
# Obtenir un token
curl -X POST http://localhost:8000/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "password"}'

# Utiliser le token
curl -H "Authorization: Token your_token_here" \
  http://localhost:8000/api/core/locations/
```

## 🧪 Tests

```bash
# Lancer les tests
python manage.py test

# Tests avec couverture
coverage run --source='.' manage.py test
coverage report
```

## 📈 Monitoring

- **Admin Django** : http://localhost:8000/admin/
- **API Browser** : http://localhost:8000/api/
- **Flower (Celery)** : http://localhost:5555 (si installé)

## 🚀 Déploiement

### Production

1. **Configurer les variables d'environnement**
2. **Utiliser PostgreSQL** au lieu de SQLite
3. **Configurer Redis** pour Celery
4. **Utiliser Gunicorn** pour le serveur WSGI
5. **Configurer Nginx** comme proxy inverse

### Docker

```bash
# Construire l'image
docker build -t terrashield-backend .

# Lancer les conteneurs
docker-compose up -d
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commiter les changements
4. Pousser vers la branche
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.
