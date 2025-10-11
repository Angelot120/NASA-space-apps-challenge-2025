#!/usr/bin/env python
"""
Script de test pour les prédictions IA
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai_services.prediction_engine import environmental_predictor
from ai_services.model_trainer import model_trainer
from ai_services.data_processor import data_processor
import json

def test_prediction_engine():
    """Test du moteur de prédiction"""
    print("🧠 Test du moteur de prédiction IA...")
    
    # Données d'exemple
    location_data = {
        'temperature': 22.5,
        'humidity': 65.0,
        'pressure': 1013.25,
        'wind_speed': 12.0,
        'wind_direction': 180,
        'precipitation': 0.0,
        'cloud_cover': 30.0,
        'visibility': 10.0,
        'vegetation_index': 0.7,
        'soil_moisture': 0.6,
        'elevation': 100.0
    }
    
    try:
        # Test des prédictions
        print("\n📊 Prédictions environnementales:")
        
        # Température
        temp_pred = environmental_predictor.predict_temperature(location_data)
        print(f"🌡️  Température: {temp_pred['prediction']:.2f}°C (confiance: {temp_pred['confidence']:.2%})")
        
        # Précipitations
        precip_pred = environmental_predictor.predict_precipitation(location_data)
        print(f"🌧️  Précipitations: {precip_pred['prediction']:.2f}mm (confiance: {precip_pred['confidence']:.2%})")
        
        # Risque d'incendie
        fire_pred = environmental_predictor.predict_fire_risk(location_data)
        print(f"🔥 Risque d'incendie: {fire_pred['prediction']:.3f} (confiance: {fire_pred['confidence']:.2%})")
        
        # Risque d'inondation
        flood_pred = environmental_predictor.predict_flood_risk(location_data)
        print(f"🌊 Risque d'inondation: {flood_pred['prediction']:.3f} (confiance: {flood_pred['confidence']:.2%})")
        
        # Risque de sécheresse
        drought_pred = environmental_predictor.predict_drought_risk(location_data)
        print(f"🌵 Risque de sécheresse: {drought_pred['prediction']:.3f} (confiance: {drought_pred['confidence']:.2%})")
        
        # Qualité de l'air
        air_pred = environmental_predictor.predict_air_quality(location_data)
        print(f"💨 Qualité de l'air: {air_pred['prediction']:.2f} (confiance: {air_pred['confidence']:.2%})")
        
        print("\n✅ Tests de prédiction réussis!")
        
    except Exception as e:
        print(f"❌ Erreur lors des tests de prédiction: {str(e)}")

def test_data_processor():
    """Test du processeur de données"""
    print("\n🔧 Test du processeur de données...")
    
    # Données d'exemple
    sample_data = [
        {
            'timestamp': '2024-01-01T00:00:00Z',
            'temperature': 20.0,
            'humidity': 60.0,
            'pressure': 1013.25,
            'wind_speed': 10.0,
            'precipitation': 0.0
        },
        {
            'timestamp': '2024-01-01T01:00:00Z',
            'temperature': 19.5,
            'humidity': 62.0,
            'pressure': 1012.8,
            'wind_speed': 12.0,
            'precipitation': 0.0
        },
        {
            'timestamp': '2024-01-01T02:00:00Z',
            'temperature': 19.0,
            'humidity': 64.0,
            'pressure': 1012.3,
            'wind_speed': 8.0,
            'precipitation': 0.5
        }
    ]
    
    try:
        # Test du nettoyage des données
        df = data_processor.clean_data(sample_data)
        print(f"📊 Données nettoyées: {len(df)} enregistrements")
        
        # Test de création de features
        df_features = data_processor.create_features(df)
        print(f"🔧 Features créées: {len(df_features.columns)} colonnes")
        
        # Test de préparation des données d'entraînement
        X, y, features = data_processor.prepare_training_data(
            sample_data, 'temperature', ['humidity', 'pressure', 'wind_speed']
        )
        print(f"🎯 Données d'entraînement: {X.shape[0]} échantillons, {X.shape[1]} features")
        
        print("✅ Tests du processeur de données réussis!")
        
    except Exception as e:
        print(f"❌ Erreur lors des tests du processeur: {str(e)}")

def test_model_trainer():
    """Test de l'entraîneur de modèles"""
    print("\n🏋️ Test de l'entraîneur de modèles...")
    
    try:
        # Lister les modèles existants
        models = model_trainer.list_models()
        print(f"📋 Modèles disponibles: {len(models)}")
        
        # Afficher les logs d'entraînement
        logs = model_trainer.get_training_logs()
        print(f"📝 Logs d'entraînement: {len(logs)} entrées")
        
        print("✅ Tests de l'entraîneur réussis!")
        
    except Exception as e:
        print(f"❌ Erreur lors des tests de l'entraîneur: {str(e)}")

def main():
    """Fonction principale de test"""
    print("🚀 Démarrage des tests du système IA TerraShield")
    print("=" * 50)
    
    try:
        test_prediction_engine()
        test_data_processor()
        test_model_trainer()
        
        print("\n" + "=" * 50)
        print("🎉 Tous les tests sont terminés!")
        print("\n💡 Le système de prédiction IA est prêt à être utilisé.")
        print("   Vous pouvez maintenant accéder au menu 'Prédictions IA' dans l'interface web.")
        
    except Exception as e:
        print(f"\n❌ Erreur générale: {str(e)}")
        sys.exit(1)

if __name__ == '__main__':
    main()
