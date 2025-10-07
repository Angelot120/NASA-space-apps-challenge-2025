#!/usr/bin/env python
import os
import sys
import django
import logging

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

# Configuration du logging
logging.basicConfig(level=logging.INFO, format='%(levelname)s:%(name)s:%(message)s')

from ai.tasks import fetch_weather_data
from core.models import EnvironmentalData

print("=== Test tâche avec debug ===")
print()

# Compter avant
before_count = EnvironmentalData.objects.count()
print(f"📊 Données avant: {before_count}")

# Lancer la tâche
print("🚀 Lancement de la tâche...")
result = fetch_weather_data()
print(f"Résultat: {result}")

# Compter après
after_count = EnvironmentalData.objects.count()
print(f"📊 Données après: {after_count}")
print(f"📈 Différence: {after_count - before_count}")

if after_count > 0:
    print("Dernières données:")
    for data in EnvironmentalData.objects.all()[:5]:
        print(f"  - {data.data_type}: {data.value} {data.unit} à {data.location.name}")
