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

print("=== Debug méthode process_weather_data ===")
print()

service = NASAPowerService()

# Créer la localisation
location, created = Location.objects.get_or_create(
    latitude=48.8566,
    longitude=2.3522,
    defaults={
        'name': 'Paris Debug',
        'country': 'France',
        'description': 'Test location Paris Debug'
    }
)

# Supprimer les données existantes pour cette localisation
EnvironmentalData.objects.filter(location=location).delete()

end_date = timezone.now()
start_date = end_date - timedelta(days=7)

# Récupérer les données
weather_data = service.fetch_weather_data(
    location.latitude, location.longitude, start_date, end_date
)

if weather_data and 'properties' in weather_data:
    print("🔍 Structure des données:")
    print(f"  - properties: {list(weather_data['properties'].keys())}")
    
    params = weather_data['properties']['parameter']
    print(f"  - parameter keys: {list(params.keys())}")
    
    print("\n🔄 Test de la méthode process_weather_data...")
    result = service.process_weather_data(weather_data, location)
    print(f"Résultat: {result}")
    
    # Vérifier les données créées
    count = EnvironmentalData.objects.filter(location=location).count()
    print(f"📊 Données créées: {count}")
    
    if count > 0:
        print("Dernières données:")
        for data in EnvironmentalData.objects.filter(location=location)[:3]:
            print(f"  - {data.data_type}: {data.value} {data.unit}")
else:
    print("❌ Aucune donnée récupérée")
