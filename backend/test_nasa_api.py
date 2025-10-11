#!/usr/bin/env python3
"""
Script de test pour l'intégration API NASA
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from weather_service import weather_service

def test_nasa_api():
    """Teste l'intégration de l'API NASA"""
    
    print("🚀 Test de l'intégration API NASA")
    print("=" * 50)
    
    # Test avec Paris
    print("\n📍 Test avec Paris, France...")
    try:
        weather_data = weather_service.get_current_weather(48.8566, 2.3522)
        print(f"✅ Température: {weather_data['temperature']}°C")
        print(f"✅ Humidité: {weather_data['humidity']}%")
        print(f"✅ Pression: {weather_data['pressure']} hPa")
        print(f"✅ Vent: {weather_data['wind_speed']} km/h")
        print(f"✅ Précipitations: {weather_data['precipitation']} mm")
        print(f"✅ Description: {weather_data['description']}")
        print(f"✅ Source: {weather_data['weather_source']}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    # Test avec Lyon
    print("\n📍 Test avec Lyon, France...")
    try:
        weather_data = weather_service.get_current_weather(45.7640, 4.8357)
        print(f"✅ Température: {weather_data['temperature']}°C")
        print(f"✅ Humidité: {weather_data['humidity']}%")
        print(f"✅ Description: {weather_data['description']}")
        print(f"✅ Source: {weather_data['weather_source']}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    # Test des prévisions
    print("\n📅 Test des prévisions NASA...")
    try:
        forecasts = weather_service.get_forecast(48.8566, 2.3522, 3)
        print(f"✅ {len(forecasts)} prévisions récupérées")
        for i, forecast in enumerate(forecasts[:3]):
            print(f"   📊 Prévision {i+1}: {forecast['temperature']}°C - {forecast['description']}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    # Test de l'API NASA directe
    print("\n🛰️ Test de l'API NASA Earth Observations...")
    try:
        import requests
        url = "https://api.nasa.gov/planetary/earth/assets"
        params = {
            'lat': 48.8566,
            'lon': 2.3522,
            'api_key': 'DEMO_KEY',
            'dim': 0.1
        }
        
        response = requests.get(url, params=params, timeout=10)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ API NASA accessible - {len(data.get('results', []))} observations")
        else:
            print(f"⚠️ API NASA réponse: {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur API NASA: {e}")
    
    print("\n" + "=" * 50)
    print("🎉 Tests terminés!")
    
    print("\n💡 Pour utiliser les vraies données NASA :")
    print("1. Obtenez une clé API gratuite sur https://api.nasa.gov/")
    print("2. Ajoutez-la dans le fichier .env : NASA_API_KEY=votre_cle")
    print("3. Redémarrez le serveur Django")
    print("\n🛰️ APIs NASA disponibles :")
    print("- Earth Observations : Données satellitaires terrestres")
    print("- Mars Weather : Données météo de Mars")
    print("- Near Earth Objects : Astéroïdes et comètes")
    print("- Astronomy Picture of the Day : Images astronomiques")

if __name__ == "__main__":
    test_nasa_api()
