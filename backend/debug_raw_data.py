#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.services import NASAPowerService
from django.utils import timezone
from datetime import timedelta

print("=== Debug données brutes NASA POWER ===")
print()

service = NASAPowerService()

end_date = timezone.now()
start_date = end_date - timedelta(days=7)  # Période plus longue

print("🌤️ Récupération des données pour Paris...")
weather_data = service.fetch_weather_data(48.8566, 2.3522, start_date, end_date)

if weather_data and 'properties' in weather_data:
    params = weather_data['properties']['parameter']
    
    print("📊 Analyse des paramètres:")
    for param_name, date_values in params.items():
        print(f"\n{param_name}:")
        if isinstance(date_values, dict):
            valid_count = 0
            total_count = 0
            for date, value in date_values.items():
                total_count += 1
                if value is not None and value != -999:
                    valid_count += 1
                    print(f"  ✅ {date}: {value}")
                else:
                    print(f"  ❌ {date}: {value} (invalide)")
            
            print(f"  📈 Valides: {valid_count}/{total_count}")
else:
    print("❌ Aucune donnée récupérée")
