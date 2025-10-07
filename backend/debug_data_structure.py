#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.services import NASAPowerService
from core.models import EnvironmentalData
from django.utils import timezone
from datetime import timedelta

print("=== Debug structure des données NASA POWER ===")
print()

service = NASAPowerService()
end_date = timezone.now()
start_date = end_date - timedelta(days=2)

# Récupérer les données pour Paris
weather_data = service.fetch_weather_data(48.8566, 2.3522, start_date, end_date)

if weather_data and 'properties' in weather_data:
    params = weather_data['properties']['parameter']
    print("📊 Structure des paramètres:")
    for param_name, values in params.items():
        print(f"  {param_name}: {type(values)}")
        if isinstance(values, dict):
            print(f"    Dates: {list(values.keys())[:3]}...")
            print(f"    Exemple: {list(values.items())[0]}")
        print()

print("🔍 Données stockées dans la base:")
for data in EnvironmentalData.objects.all()[:5]:
    print(f"  - {data.data_type}: {data.value} {data.unit} (source: {data.source.name})")
