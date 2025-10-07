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

print("=== Test détaillé NASA POWER ===")
print()

# Test avec une seule ville
service = NASAPowerService()
location = Location.objects.get(name='Lomé')

print(f"📍 Test avec {location.name} ({location.latitude}, {location.longitude})")

end_date = timezone.now()
start_date = end_date - timedelta(days=1)

print(f"📅 Période: {start_date.date()} à {end_date.date()}")

# Récupérer les données
print("🌤️ Récupération des données POWER...")
weather_data = service.fetch_weather_data(
    location.latitude, location.longitude, start_date, end_date
)

if weather_data:
    print("✅ Données récupérées!")
    print(f"📊 Structure: {list(weather_data.keys())}")
    
    if 'properties' in weather_data:
        print(f"🔍 Properties: {list(weather_data['properties'].keys())}")
        
        if 'parameter' in weather_data['properties']:
            params = weather_data['properties']['parameter']
            print(f"📈 Paramètres: {list(params.keys())}")
            
            # Afficher un exemple de données
            for date, values in list(params.items())[:2]:
                print(f"  📅 {date}: {values}")
    
    print("\n🔄 Traitement des données...")
    result = service.process_weather_data(weather_data, location)
    print(f"✅ Résultat: {result}")
    
    # Vérifier les données créées
    data_count = EnvironmentalData.objects.filter(location=location).count()
    print(f"📊 Données créées pour {location.name}: {data_count}")
    
    if data_count > 0:
        print("Dernières données:")
        for data in EnvironmentalData.objects.filter(location=location)[:5]:
            print(f"  - {data.data_type}: {data.value} {data.unit}")
else:
    print("❌ Aucune donnée récupérée")
