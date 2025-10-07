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
logger = logging.getLogger(__name__)

from ai.services import NASAPowerService
from core.models import EnvironmentalData, Location
from django.utils import timezone
from datetime import timedelta

print("=== Test direct du service NASA POWER ===")
print()

service = NASAPowerService()

# Test avec Paris
location, created = Location.objects.get_or_create(
    latitude=48.8566,
    longitude=2.3522,
    defaults={
        'name': 'Paris',
        'country': 'France',
        'description': 'Test location Paris'
    }
)

print(f"📍 Test avec {location.name}")

end_date = timezone.now()
start_date = end_date - timedelta(days=2)

print("🌤️ Récupération des données...")
weather_data = service.fetch_weather_data(
    location.latitude, location.longitude, start_date, end_date
)

if weather_data:
    print("✅ Données récupérées")
    print("🔄 Traitement des données...")
    result = service.process_weather_data(weather_data, location)
    print(f"Résultat: {result}")
    
    # Vérifier les données créées
    data_count = EnvironmentalData.objects.filter(location=location).count()
    print(f"📊 Données créées: {data_count}")
    
    if data_count > 0:
        print("Dernières données:")
        for data in EnvironmentalData.objects.filter(location=location)[:5]:
            print(f"  - {data.data_type}: {data.value} {data.unit}")
else:
    print("❌ Aucune donnée récupérée")
