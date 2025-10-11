#!/usr/bin/env python3
"""
Script de test pour vérifier les vraies données IA
"""

import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

def test_ai_endpoints():
    """Teste les endpoints IA avec de vraies données"""
    
    base_url = "http://127.0.0.1:8000"
    
    print("🚀 Test des endpoints IA avec vraies données")
    print("=" * 50)
    
    # Obtenir un token d'authentification
    print("\n🔐 Authentification...")
    try:
        auth_response = requests.post(f"{base_url}/api/core/auth/login/", {
            'username': 'admin',
            'password': 'admin123'
        })
        
        if auth_response.status_code == 200:
            token = auth_response.json().get('access')
            headers = {'Authorization': f'Bearer {token}'}
            print("✅ Authentification réussie")
        else:
            print("❌ Échec de l'authentification")
            return
    except Exception as e:
        print(f"❌ Erreur d'authentification: {e}")
        return
    
    # Test des modèles
    print("\n🤖 Test des modèles IA...")
    try:
        response = requests.get(f"{base_url}/api/ai/models/", headers=headers)
        if response.status_code == 200:
            data = response.json()
            models = data.get('results', [])
            print(f"✅ {len(models)} modèles trouvés")
            
            for model in models[:3]:  # Afficher les 3 premiers
                print(f"   📋 {model['name']} - {model['model_type']} - Précision: {model['accuracy']:.1%}")
        else:
            print(f"❌ Erreur HTTP {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    # Test des prédictions
    print("\n📊 Test des prédictions...")
    try:
        response = requests.get(f"{base_url}/api/ai/predictions/?limit=10", headers=headers)
        if response.status_code == 200:
            data = response.json()
            predictions = data.get('results', [])
            print(f"✅ {len(predictions)} prédictions trouvées")
            
            for pred in predictions[:3]:  # Afficher les 3 premières
                print(f"   🔮 {pred['prediction_type']} - {pred['predicted_value']} - Confiance: {pred['confidence_score']:.1%}")
        else:
            print(f"❌ Erreur HTTP {response.status_code}")
    except Exception as e:
        print(f"❌ Erreur: {e}")
    
    print("\n" + "=" * 50)
    print("🎉 Tests terminés!")

if __name__ == "__main__":
    test_ai_endpoints()
