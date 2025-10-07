#!/usr/bin/env python
import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

print("=== Test de la réponse API des données environnementales ===")
print()

# Tester l'API directement
try:
    response = requests.get('http://localhost:8000/api/core/environmental-data/')
    if response.status_code == 200:
        data = response.json()
        print(f"✅ API accessible - Status: {response.status_code}")
        print(f"📊 Nombre de résultats: {len(data.get('results', data))}")
        
        if data.get('results') or data:
            # Prendre le premier élément
            first_item = data.get('results', data)[0] if data.get('results') else data[0]
            print(f"\n🔍 Premier élément:")
            print(f"  - Type: {first_item.get('data_type')}")
            print(f"  - Valeur: {first_item.get('value')} {first_item.get('unit')}")
            print(f"  - Location: {first_item.get('location')}")
            print(f"  - Source: {first_item.get('source')}")
            
            if first_item.get('location'):
                loc = first_item['location']
                print(f"    📍 Location détaillée: {loc.get('name')} ({loc.get('latitude')}, {loc.get('longitude')})")
            else:
                print("    ❌ Location manquante")
                
            if first_item.get('source'):
                src = first_item['source']
                print(f"    📡 Source détaillée: {src.get('name')} ({src.get('source_type')})")
            else:
                print("    ❌ Source manquante")
        else:
            print("❌ Aucune donnée dans la réponse")
    else:
        print(f"❌ Erreur API - Status: {response.status_code}")
        print(f"Réponse: {response.text}")
        
except requests.exceptions.ConnectionError:
    print("❌ Impossible de se connecter à l'API. Le serveur Django est-il démarré ?")
    print("💡 Lancez: python manage.py runserver")
except Exception as e:
    print(f"❌ Erreur: {e}")
