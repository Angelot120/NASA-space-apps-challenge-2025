#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from core.models import EnvironmentalData, DataSource, Location

print("=== Vérification des données TerraShield AI ===")
print()

# Vérifier les sources de données
sources_count = DataSource.objects.count()
print(f"📡 Sources de données: {sources_count}")
for source in DataSource.objects.all():
    print(f"  - {source.name} ({source.source_type}) - Active: {source.is_active}")
print()

# Vérifier les localisations
locations_count = Location.objects.count()
print(f"📍 Localisations: {locations_count}")
for location in Location.objects.all()[:5]:
    print(f"  - {location.name} ({location.latitude}, {location.longitude})")
print()

# Vérifier les données environnementales
data_count = EnvironmentalData.objects.count()
print(f"🌡️ Données environnementales: {data_count}")
if data_count > 0:
    print("Dernières données:")
    for data in EnvironmentalData.objects.all()[:10]:
        print(f"  - {data.data_type}: {data.value} {data.unit} à {data.location.name} ({data.timestamp})")
else:
    print("❌ Aucune donnée environnementale trouvée!")
    print("💡 Suggestion: Lancez les tâches NASA pour récupérer des données")
print()

# Vérifier les données récentes (24h)
from django.utils import timezone
from datetime import timedelta
recent_data = EnvironmentalData.objects.filter(
    timestamp__gte=timezone.now() - timedelta(hours=24)
).count()
print(f"🕐 Données des dernières 24h: {recent_data}")

if data_count == 0:
    print("\n🔧 Pour récupérer des données:")
    print("1. Démarrez le serveur Django: python manage.py runserver")
    print("2. Démarrez Celery: celery -A backend worker --loglevel=info")
    print("3. Lancez les tâches NASA depuis l'interface web")
