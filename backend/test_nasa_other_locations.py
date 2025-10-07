#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.services import NASAPowerService
from core.models import EnvironmentalData, DataSource, Location
from django.utils import timezone
from datetime import timedelta
import logging

# Configurer le logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

print("=== Test NASA POWER avec différentes localisations ===")
print()

service = NASAPowerService()

# Tester plusieurs localisations
test_locations = [
    {'name': 'Paris', 'lat': 48.8566, 'lng': 2.3522},
    {'name': 'New York', 'lat': 40.7128, 'lng': -74.0060},
    {'name': 'Tokyo', 'lat': 35.6762, 'lng': 139.6503},
    {'name': 'Lomé', 'lat': 6.1375, 'lng': 1.2123},
]

end_date = timezone.now()
start_date = end_date - timedelta(days=7)  # Période plus longue

for city in test_locations:
    print(f"\n📍 Test avec {city['name']} ({city['lat']}, {city['lng']})")
    
    # Créer la localisation
    location, created = Location.objects.get_or_create(
        latitude=city['lat'],
        longitude=city['lng'],
        defaults={
            'name': city['name'],
            'country': 'Test',
            'description': f"Test location {city['name']}"
        }
    )
    
    # Récupérer les données
    weather_data = service.fetch_weather_data(
        city['lat'], city['lng'], start_date, end_date
    )
    
    if weather_data and 'properties' in weather_data:
        params = weather_data['properties']['parameter']
        
        # Compter les valeurs valides (non -999)
        valid_data = 0
        for param_name, values in params.items():
            if isinstance(values, dict):
                for date, value in values.items():
                    if value is not None and value != -999:
                        valid_data += 1
        
        print(f"  📊 Données valides: {valid_data}")
        
        if valid_data > 0:
            print(f"  ✅ Données disponibles!")
            # Traiter les données
            service.process_weather_data(weather_data, location)
            
            # Vérifier les données créées
            data_count = EnvironmentalData.objects.filter(location=location).count()
            print(f"  💾 Données stockées: {data_count}")
            
            if data_count > 0:
                print("  Dernières données:")
                for data in EnvironmentalData.objects.filter(location=location)[:3]:
                    print(f"    - {data.data_type}: {data.value} {data.unit}")
        else:
            print(f"  ❌ Aucune donnée valide (toutes les valeurs sont -999)")
    else:
        print(f"  ❌ Erreur de récupération")

print(f"\n📊 Total des données environnementales: {EnvironmentalData.objects.count()}")
