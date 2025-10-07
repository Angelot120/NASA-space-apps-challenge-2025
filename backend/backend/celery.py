import os
from celery import Celery
from django.conf import settings

# Configuration de l'environnement Django pour Celery
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

app = Celery('terrashield_ai')

# Configuration de Celery
app.config_from_object('django.conf:settings', namespace='CELERY')

# Découverte automatique des tâches
app.autodiscover_tasks()

# Configuration des tâches périodiques
app.conf.beat_schedule = {
    'fetch-nasa-firms-data': {
        'task': 'ai.tasks.fetch_nasa_firms_data',
        'schedule': 300.0,  # Toutes les 5 minutes
    },
    'fetch-weather-data': {
        'task': 'ai.tasks.fetch_weather_data',
        'schedule': 1800.0,  # Toutes les 30 minutes
    },
    'assess-environmental-risks': {
        'task': 'ai.tasks.assess_environmental_risks',
        'schedule': 600.0,  # Toutes les 10 minutes
    },
    'send-pending-alerts': {
        'task': 'ai.tasks.send_pending_alerts',
        'schedule': 60.0,  # Toutes les minutes
    },
    'cleanup-old-data': {
        'task': 'ai.tasks.cleanup_old_data',
        'schedule': 86400.0,  # Tous les jours
    },
    'generate-daily-report': {
        'task': 'ai.tasks.generate_daily_report',
        'schedule': 86400.0,  # Tous les jours à minuit
    },
    # Nettoyage des tokens d'authentification
    'cleanup-expired-tokens': {
        'task': 'core.token_tasks.cleanup_expired_tokens',
        'schedule': 3600.0,  # Toutes les heures
    },
    'token-health-check': {
        'task': 'core.token_tasks.token_health_check',
        'schedule': 86400.0,  # Tous les jours
    },
}

app.conf.timezone = 'UTC'

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
