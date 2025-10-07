#!/usr/bin/env python
"""
Script de test pour les APIs NASA
Ce script teste la connexion aux APIs NASA et récupère des données réelles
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
from core.models import Location, DataSource, EnvironmentalData
from alerts.models import Alert

def test_nasa_firms():
    """Test de l'API NASA FIRMS"""
    print("🔥 Test de l'API NASA FIRMS...")
    
    try:
        # Test direct de l'API FIRMS (sans clé API pour commencer)
        url = "https://firms.modaps.eosdis.nasa.gov/api/country/csv/0/TG/MODIS_NRT/1"
        print(f"URL testée: {url}")
        
        response = requests.get(url, timeout=30)
        print(f"Status code: {response.status_code}")
        
        if response.status_code == 200:
            lines = response.text.strip().split('\n')
            print(f"Nombre de lignes reçues: {len(lines)}")
            
            if len(lines) > 1:
                headers = lines[0].split(',')
                print(f"Colonnes disponibles: {headers}")
                
                # Afficher les premiers feux détectés
                for i, line in enumerate(lines[1:6]):  # Afficher les 5 premiers
                    if line.strip():
                        values = line.split(',')
                        fire_data = dict(zip(headers, values))
                        print(f"Feu {i+1}: {fire_data}")
            else:
                print("Aucun feu détecté pour le Togo aujourd'hui")
        else:
            print(f"Erreur API: {response.text}")
            
    except Exception as e:
        print(f"Erreur lors du test FIRMS: {e}")

def test_nasa_power():
    """Test de l'API NASA POWER"""
    print("\n🌤️ Test de l'API NASA POWER...")
    
    try:
        # Test pour Lomé, Togo
        params = {
            'parameters': 'T2M,PRECTOT,WS2M,RH2M',
            'community': 'RE',
            'longitude': 1.2123,
            'latitude': 6.1375,
            'start': '20241201',
            'end': '20241201',
            'format': 'JSON'
        }
        
        url = "https://power.larc.nasa.gov/api/temporal/daily/point"
        print(f"URL testée: {url}")
        print(f"Paramètres: {params}")
        
        response = requests.get(url, params=params, timeout=30)
        print(f"Status code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("Données POWER reçues:")
            print(json.dumps(data, indent=2)[:500] + "...")
        else:
            print(f"Erreur API: {response.text}")
            
    except Exception as e:
        print(f"Erreur lors du test POWER: {e}")

def test_eonet():
    """Test de l'API EONET"""
    print("\n🌍 Test de l'API EONET...")
    
    try:
        url = "https://eonet.gsfc.nasa.gov/api/v2.1/events"
        print(f"URL testée: {url}")
        
        response = requests.get(url, timeout=30)
        print(f"Status code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Nombre d'événements: {len(data.get('events', []))}")
            
            # Afficher les premiers événements
            for i, event in enumerate(data.get('events', [])[:3]):
                print(f"Événement {i+1}: {event.get('title', 'N/A')} - {event.get('categories', [{}])[0].get('title', 'N/A')}")
        else:
            print(f"Erreur API: {response.text}")
            
    except Exception as e:
        print(f"Erreur lors du test EONET: {e}")

def create_test_data():
    """Créer des données de test dans la base"""
    print("\n📊 Création de données de test...")
    
    try:
        # Créer une localisation de test
        location, created = Location.objects.get_or_create(
            latitude=6.1375,
            longitude=1.2123,
            defaults={
                'name': 'Lomé (Test)',
                'country': 'Togo',
                'description': 'Localisation de test pour les données NASA'
            }
        )
        print(f"Localisation {'créée' if created else 'existante'}: {location.name}")
        
        # Créer une source de données
        source, created = DataSource.objects.get_or_create(
            source_type='nasa_test',
            defaults={
                'name': 'NASA Test Data',
                'api_url': 'https://test.nasa.gov',
                'description': 'Source de test pour les données NASA'
            }
        )
        print(f"Source de données {'créée' if created else 'existante'}: {source.name}")
        
        # Créer des données environnementales de test
        test_data = [
            {'type': 'T2M', 'value': 28.5, 'unit': '°C'},
            {'type': 'PRECTOT', 'value': 15.2, 'unit': 'mm'},
            {'type': 'WS2M', 'value': 3.1, 'unit': 'm/s'},
            {'type': 'RH2M', 'value': 75.0, 'unit': '%'},
        ]
        
        for data in test_data:
            env_data, created = EnvironmentalData.objects.get_or_create(
                source=source,
                location=location,
                data_type=data['type'],
                defaults={
                    'value': data['value'],
                    'unit': data['unit'],
                    'timestamp': datetime.now(),
                    'raw_data': {'test': True, 'source': 'manual'}
                }
            )
            print(f"Donnée {'créée' if created else 'existante'}: {data['type']} = {data['value']} {data['unit']}")
        
        # Créer une alerte de test
        alert, created = Alert.objects.get_or_create(
            title="Test d'alerte NASA",
            location=location,
            defaults={
                'message': 'Ceci est une alerte de test générée par les données NASA',
                'alert_type': 'test',
                'alert_level': 'info',
                'latitude': location.latitude,
                'longitude': location.longitude,
                'confidence_score': 0.85,
                'ai_explanation': 'Alerte générée automatiquement par le système de test',
                'raw_data': {'test': True, 'source': 'nasa_test'}
            }
        )
        print(f"Alerte {'créée' if created else 'existante'}: {alert.title}")
        
    except Exception as e:
        print(f"Erreur lors de la création des données de test: {e}")

def main():
    """Fonction principale"""
    print("🚀 Test des APIs NASA pour TerraShield AI")
    print("=" * 50)
    
    # Tests des APIs
    test_nasa_firms()
    test_nasa_power()
    test_eonet()
    
    # Création de données de test
    create_test_data()
    
    print("\n✅ Tests terminés!")
    print("\nProchaines étapes:")
    print("1. Configurer les clés API dans settings.py")
    print("2. Démarrer Celery pour les tâches automatiques")
    print("3. Vérifier les données dans le frontend")

if __name__ == "__main__":
    main()
