#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.tasks import fetch_weather_data

print("=== Test simple de la tâche météo ===")
print()

result = fetch_weather_data()
print(f"Résultat: {result}")

from core.models import EnvironmentalData
count = EnvironmentalData.objects.count()
print(f"Données dans la base: {count}")

if count > 0:
    print("Dernières données:")
    for data in EnvironmentalData.objects.all()[:5]:
        print(f"  - {data.data_type}: {data.value} {data.unit} à {data.location.name}")
