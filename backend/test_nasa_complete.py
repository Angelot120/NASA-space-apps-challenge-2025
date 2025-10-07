#!/usr/bin/env python
"""
Script de test amélioré pour les APIs NASA avec les vraies données
"""

import os
import sys
import django
import requests
import json
from datetime import datetime, timedelta

# Configuration Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.services import NASAFIRMSService, NASAPowerService
from ai.eonet_service import EONETService
from core.models import Location, DataSource, EnvironmentalData
from alerts.models import Alert

def test_nasa_firms_with_token():
    """Test de l'API NASA FIRMS avec le vrai token"""
    print("🔥 Test de l'API NASA FIRMS avec token...")
    
    try:
        service = NASAFIRMSService()
        
        # Test avec le Togo
        fires = service.fetch_active_fires(country='TG', days=7)
        print(f"Feux détectés au Togo (7 jours): {len(fires)}")
        
        if fires:
            print("Premiers feux détectés:")
            for i, fire in enumerate(fires[:3]):
                print(f"  Feu {i+1}: {fire}")
        
        # Test avec d'autres pays africains
        countries = ['BF', 'CI', 'GH', 'NG']  # Burkina Faso, Côte d'Ivoire, Ghana, Nigeria
        for country in countries:
            fires_country = service.fetch_active_fires(country=country, days=3)
            print(f"Feux détectés en {country} (3 jours): {len(fires_country)}")
            
    except Exception as e:
        print(f"Erreur lors du test FIRMS: {e}")

def test_nasa_power_enhanced():
    """Test amélioré de l'API NASA POWER"""
    print("\n🌤️ Test amélioré de l'API NASA POWER...")
    
    try:
        service = NASAPowerService()
        
        # Test avec plusieurs villes africaines
        cities = [
            {'name': 'Lomé', 'lat': 6.1375, 'lng': 1.2123, 'country': 'Togo'},
            {'name': 'Abidjan', 'lat': 5.3600, 'lng': -4.0083, 'country': 'Côte d\'Ivoire'},
            {'name': 'Accra', 'lat': 5.6037, 'lng': -0.1870, 'country': 'Ghana'},
            {'name': 'Lagos', 'lat': 6.5244, 'lng': 3.3792, 'country': 'Nigeria'},
        ]
        
        end_date = datetime.now()
        start_date = end_date - timedelta(days=3)
        
        for city in cities:
            print(f"\nDonnées météo pour {city['name']}, {city['country']}:")
            
            weather_data = service.fetch_weather_data(
                city['lat'], city['lng'], start_date, end_date
            )
            
            if weather_data and 'properties' in weather_data:
                parameters = weather_data['properties'].get('parameter', {})
                for param, values in parameters.items():
                    if isinstance(values, dict):
                        latest_value = list(values.values())[-1] if values else 'N/A'
                        print(f"  {param}: {latest_value}")
            else:
                print("  Aucune donnée météo disponible")
                
    except Exception as e:
        print(f"Erreur lors du test POWER: {e}")

def test_eonet_v3():
    """Test de l'API EONET v3"""
    print("\n🌍 Test de l'API NASA EONET v3...")
    
    try:
        service = EONETService()
        
        # Test récupération des événements
        print("Récupération des événements récents...")
        events = service.fetch_events(days=7, limit=20)
        print(f"Événements récupérés: {len(events)}")
        
        if events:
            print("\nPremiers événements:")
            for i, event in enumerate(events[:5]):
                title = event.get('title', 'N/A')
                categories = [cat.get('title', 'N/A') for cat in event.get('categories', [])]
                geometry = event.get('geometry', [])
                
                print(f"  {i+1}. {title}")
                print(f"     Catégories: {', '.join(categories)}")
                print(f"     Positions: {len(geometry)}")
                
                if geometry:
                    latest_pos = geometry[-1]
                    coords = latest_pos.get('coordinates', [])
                    if len(coords) >= 2:
                        print(f"     Dernière position: {coords[1]:.2f}°N, {coords[0]:.2f}°E")
        
        # Test récupération des catégories
        print("\nRécupération des catégories disponibles...")
        categories = service.get_categories()
        print(f"Catégories disponibles: {len(categories)}")
        
        for cat in categories[:5]:
            print(f"  - {cat.get('title', 'N/A')} (ID: {cat.get('id', 'N/A')})")
            
    except Exception as e:
        print(f"Erreur lors du test EONET: {e}")

def test_data_processing():
    """Test du traitement des données et création d'alertes"""
    print("\n⚙️ Test du traitement des données...")
    
    try:
        # Test EONET - traitement des événements
        eonet_service = EONETService()
        events = eonet_service.fetch_events(days=3, limit=5)
        
        alerts_created = 0
        for event in events:
            alert = eonet_service.process_event_data(event)
            if alert:
                alerts_created += 1
                print(f"✅ Alerte créée: {alert.title}")
        
        print(f"Total alertes créées: {alerts_created}")
        
        # Test FIRMS - traitement des feux
        firms_service = NASAFIRMSService()
        fires = firms_service.fetch_active_fires(country='TG', days=7)
        
        fire_alerts = 0
        for fire_data in fires:
            alert = firms_service.process_fire_data(fire_data)
            if alert:
                fire_alerts += 1
                print(f"🔥 Alerte feu créée: {alert.title}")
        
        print(f"Total alertes feux créées: {fire_alerts}")
        
    except Exception as e:
        print(f"Erreur lors du traitement des données: {e}")

def show_database_stats():
    """Affiche les statistiques de la base de données"""
    print("\n📊 Statistiques de la base de données:")
    
    try:
        # Compter les données
        locations_count = Location.objects.count()
        alerts_count = Alert.objects.count()
        data_sources_count = DataSource.objects.count()
        env_data_count = EnvironmentalData.objects.count()
        
        print(f"  Localisations: {locations_count}")
        print(f"  Alertes: {alerts_count}")
        print(f"  Sources de données: {data_sources_count}")
        print(f"  Données environnementales: {env_data_count}")
        
        # Alertes récentes
        recent_alerts = Alert.objects.filter(
            created_at__gte=datetime.now() - timedelta(hours=24)
        ).order_by('-created_at')[:5]
        
        if recent_alerts:
            print(f"\n  Alertes récentes (24h):")
            for alert in recent_alerts:
                print(f"    - {alert.title} ({alert.alert_type}) - {alert.created_at}")
        
        # Sources de données configurées
        sources = DataSource.objects.all()
        print(f"\n  Sources de données configurées:")
        for source in sources:
            print(f"    - {source.name} ({source.source_type})")
            if source.last_sync:
                print(f"      Dernière sync: {source.last_sync}")
        
    except Exception as e:
        print(f"Erreur lors de l'affichage des statistiques: {e}")

def main():
    """Fonction principale"""
    print("🚀 Test complet des APIs NASA pour TerraShield AI")
    print("=" * 60)
    
    # Tests des APIs
    test_nasa_firms_with_token()
    test_nasa_power_enhanced()
    test_eonet_v3()
    
    # Test du traitement des données
    test_data_processing()
    
    # Statistiques de la base
    show_database_stats()
    
    print("\n✅ Tests terminés!")
    print("\n🎯 Prochaines étapes:")
    print("1. Démarrer le serveur Django: python manage.py runserver")
    print("2. Démarrer Celery: celery -A backend worker --loglevel=info")
    print("3. Tester l'interface web: http://localhost:3000")
    print("4. Utiliser le panneau NASA pour déclencher les tâches")

if __name__ == "__main__":
    main()
