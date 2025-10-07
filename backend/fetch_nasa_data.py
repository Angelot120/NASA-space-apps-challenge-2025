#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.tasks import fetch_nasa_firms_data, fetch_weather_data, fetch_eonet_events
from core.models import EnvironmentalData, DataSource, Location
from django.utils import timezone

print("=== Récupération des données NASA ===")
print()

# Vérifier l'état avant
print("📊 État avant la récupération:")
print(f"  - Sources: {DataSource.objects.count()}")
print(f"  - Localisations: {Location.objects.count()}")
print(f"  - Données environnementales: {EnvironmentalData.objects.count()}")
print()

# Lancer les tâches
print("🚀 Lancement des tâches NASA...")

try:
    # Tâche FIRMS (feux)
    print("  🔥 Récupération des données FIRMS (feux)...")
    firms_result = fetch_nasa_firms_data()
    print(f"    Résultat: {firms_result}")
except Exception as e:
    print(f"    ❌ Erreur FIRMS: {e}")

try:
    # Tâche POWER (météo)
    print("  🌤️ Récupération des données POWER (météo)...")
    weather_result = fetch_weather_data()
    print(f"    Résultat: {weather_result}")
except Exception as e:
    print(f"    ❌ Erreur POWER: {e}")

try:
    # Tâche EONET (événements)
    print("  🌍 Récupération des données EONET (événements)...")
    eonet_result = fetch_eonet_events()
    print(f"    Résultat: {eonet_result}")
except Exception as e:
    print(f"    ❌ Erreur EONET: {e}")

print()

# Vérifier l'état après
print("📊 État après la récupération:")
print(f"  - Sources: {DataSource.objects.count()}")
print(f"  - Localisations: {Location.objects.count()}")
print(f"  - Données environnementales: {EnvironmentalData.objects.count()}")

if EnvironmentalData.objects.count() > 0:
    print("\n✅ Données récupérées avec succès!")
    print("Dernières données:")
    for data in EnvironmentalData.objects.all()[:5]:
        print(f"  - {data.data_type}: {data.value} {data.unit} à {data.location.name}")
else:
    print("\n❌ Aucune donnée récupérée. Vérifiez les logs d'erreur ci-dessus.")
