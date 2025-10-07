#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.services import NASAPowerService
from core.models import EnvironmentalData, Location
from django.utils import timezone
from datetime import timedelta

print("=== Test traitement des données ===")
print()

service = NASAPowerService()

# Créer la localisation
location, created = Location.objects.get_or_create(
    latitude=48.8566,
    longitude=2.3522,
    defaults={
        'name': 'Paris',
        'country': 'France',
        'description': 'Test location Paris'
    }
)

end_date = timezone.now()
start_date = end_date - timedelta(days=7)

# Récupérer les données
weather_data = service.fetch_weather_data(
    location.latitude, location.longitude, start_date, end_date
)

if weather_data and 'properties' in weather_data:
    params = weather_data['properties']['parameter']
    
    print("🔄 Traitement manuel des données...")
    data_created = 0
    
    for param_name, date_values in params.items():
        if isinstance(date_values, dict):
            for date, value in date_values.items():
                if value is not None and value != -999:
                    print(f"  Création: {param_name} = {value} {service._get_unit(param_name)}")
                    EnvironmentalData.objects.create(
                        source=service.source,
                        location=location,
                        data_type=param_name,
                        value=float(value),
                        unit=service._get_unit(param_name),
                        timestamp=timezone.now(),
                        raw_data={'date': date, 'value': value}
                    )
                    data_created += 1
    
    print(f"✅ {data_created} données créées")
    
    # Vérifier
    count = EnvironmentalData.objects.filter(location=location).count()
    print(f"📊 Total dans la base: {count}")
    
    if count > 0:
        print("Dernières données:")
        for data in EnvironmentalData.objects.filter(location=location)[:5]:
            print(f"  - {data.data_type}: {data.value} {data.unit}")
