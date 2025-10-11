#!/usr/bin/env python3
"""
Script de test pour l'intégration API météo
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from weather_service import weather_service

def test_weather_api():
    """Teste l'intégration de l'API météo"""
    
    print("🌤️ Test de l'intégration API météo")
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
        print(f"✅ Source: {weather_data.get('weather_source', 'API')}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    # Test avec Lyon
    print("\n📍 Test avec Lyon, France...")
    try:
        weather_data = weather_service.get_current_weather(45.7640, 4.8357)
        print(f"✅ Température: {weather_data['temperature']}°C")
        print(f"✅ Humidité: {weather_data['humidity']}%")
        print(f"✅ Description: {weather_data['description']}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    # Test des prévisions
    print("\n📅 Test des prévisions...")
    try:
        forecasts = weather_service.get_forecast(48.8566, 2.3522, 3)
        print(f"✅ {len(forecasts)} prévisions récupérées")
        for i, forecast in enumerate(forecasts[:3]):
            print(f"   📊 Prévision {i+1}: {forecast['temperature']}°C - {forecast['description']}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    print("\n" + "=" * 50)
    print("🎉 Tests terminés!")
    
    print("\n💡 Pour utiliser de vraies données météo :")
    print("1. Obtenez une clé API gratuite sur https://openweathermap.org/api")
    print("2. Ajoutez-la dans le fichier .env : OPENWEATHER_API_KEY=votre_cle")
    print("3. Redémarrez le serveur Django")

if __name__ == "__main__":
    test_weather_api()
