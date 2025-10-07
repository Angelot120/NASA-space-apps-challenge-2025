#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from core.models import EnvironmentalData, Location, DataSource

print("=== Vérification des relations des données environnementales ===")
print()

# Vérifier les données avec leurs relations
data = EnvironmentalData.objects.select_related('location', 'source').first()

if data:
    print(f"📊 Donnée: {data.data_type} = {data.value} {data.unit}")
    print(f"📍 Location: {data.location.name if data.location else 'None'} ({data.location.latitude if data.location else 'None'}, {data.location.longitude if data.location else 'None'})")
    print(f"📡 Source: {data.source.name if data.source else 'None'}")
    print()
    
    # Vérifier toutes les données
    total = EnvironmentalData.objects.count()
    with_location = EnvironmentalData.objects.filter(location__isnull=False).count()
    with_source = EnvironmentalData.objects.filter(source__isnull=False).count()
    
    print(f"📈 Statistiques:")
    print(f"  - Total données: {total}")
    print(f"  - Avec localisation: {with_location}")
    print(f"  - Avec source: {with_source}")
    print()
    
    # Vérifier les localisations
    locations = Location.objects.all()
    print(f"📍 Localisations disponibles: {locations.count()}")
    for loc in locations[:5]:
        print(f"  - {loc.name} ({loc.latitude}, {loc.longitude})")
    print()
    
    # Vérifier les sources
    sources = DataSource.objects.all()
    print(f"📡 Sources disponibles: {sources.count()}")
    for src in sources:
        print(f"  - {src.name} ({src.source_type})")
else:
    print("❌ Aucune donnée environnementale trouvée")
