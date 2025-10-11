"""
Entraîneur de modèles IA pour TerraShield AI
Gère l'entraînement, l'évaluation et la sauvegarde des modèles de prédiction
"""

import os
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional, Any
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
import joblib

from .prediction_engine import PredictionEngine
from .data_processor import DataProcessor

logger = logging.getLogger(__name__)

class ModelTrainer:
    """Entraîneur de modèles IA"""
    
    def __init__(self):
        self.engine = PredictionEngine()
        self.processor = DataProcessor()
        self.models_dir = "ai_models"
        self.training_logs = []
        
        os.makedirs(self.models_dir, exist_ok=True)
    
    def train_environmental_model(self, model_id: str, model_type: str, 
                                training_data: List[Dict], target_column: str,
                                feature_columns: List[str], **kwargs) -> Dict:
        """Entraîne un modèle pour les données environnementales"""
        try:
            logger.info(f"Début de l'entraînement du modèle {model_id}")
            
            # Préparer les données
            X, y, final_features = self.processor.prepare_training_data(
                training_data, target_column, feature_columns, 
                time_series=kwargs.get('time_series', False)
            )
            
            if len(X) == 0:
                raise ValueError("Aucune donnée valide pour l'entraînement")
            
            # Diviser les données
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Normaliser les features
            X_train_scaled = self.processor.scale_features(X_train, method='standard', fit=True)
            X_test_scaled = self.processor.scale_features(X_test, method='standard', fit=False)
            
            # Créer et entraîner le modèle
            model = self.engine.create_model(model_type, **kwargs)
            model.fit(X_train_scaled, y_train)
            
            # Évaluer le modèle
            y_pred = model.predict(X_test_scaled)
            
            metrics = {
                'mse': mean_squared_error(y_test, y_pred),
                'rmse': np.sqrt(mean_squared_error(y_test, y_pred)),
                'mae': mean_absolute_error(y_test, y_pred),
                'r2': r2_score(y_test, y_pred)
            }
            
            # Validation croisée
            cv_scores = cross_val_score(model, X_train_scaled, y_train, cv=5, scoring='r2')
            metrics['cv_mean'] = cv_scores.mean()
            metrics['cv_std'] = cv_scores.std()
            
            # Sauvegarder le modèle
            model_path = os.path.join(self.models_dir, f"{model_id}.joblib")
            scaler_path = os.path.join(self.models_dir, f"{model_id}_scaler.joblib")
            
            joblib.dump(model, model_path)
            joblib.dump(self.processor.scalers[list(self.processor.scalers.keys())[-1]], scaler_path)
            
            # Créer les métadonnées du modèle
            model_metadata = {
                'model_id': model_id,
                'model_type': model_type,
                'target_column': target_column,
                'feature_columns': final_features,
                'training_samples': len(X_train),
                'test_samples': len(X_test),
                'metrics': metrics,
                'parameters': kwargs,
                'trained_at': datetime.now().isoformat(),
                'model_path': model_path,
                'scaler_path': scaler_path
            }
            
            # Sauvegarder les métadonnées
            metadata_path = os.path.join(self.models_dir, f"{model_id}_metadata.json")
            with open(metadata_path, 'w') as f:
                json.dump(model_metadata, f, indent=2)
            
            # Enregistrer dans les logs
            self.training_logs.append({
                'timestamp': datetime.now().isoformat(),
                'model_id': model_id,
                'status': 'completed',
                'metrics': metrics
            })
            
            logger.info(f"Entraînement du modèle {model_id} terminé avec succès")
            return model_metadata
            
        except Exception as e:
            logger.error(f"Erreur lors de l'entraînement du modèle {model_id}: {str(e)}")
            
            # Enregistrer l'erreur dans les logs
            self.training_logs.append({
                'timestamp': datetime.now().isoformat(),
                'model_id': model_id,
                'status': 'failed',
                'error': str(e)
            })
            
            raise
    
    def train_temperature_model(self, training_data: List[Dict]) -> Dict:
        """Entraîne un modèle de prédiction de température"""
        feature_columns = [
            'humidity', 'pressure', 'wind_speed', 'wind_direction',
            'precipitation', 'cloud_cover', 'visibility', 'hour', 'day_of_year'
        ]
        
        return self.train_environmental_model(
            'temperature_model',
            'random_forest',
            training_data,
            'temperature',
            feature_columns,
            n_estimators=200,
            max_depth=10,
            time_series=True
        )
    
    def train_precipitation_model(self, training_data: List[Dict]) -> Dict:
        """Entraîne un modèle de prédiction de précipitations"""
        feature_columns = [
            'temperature', 'humidity', 'pressure', 'wind_speed',
            'cloud_cover', 'visibility', 'hour', 'day_of_year'
        ]
        
        return self.train_environmental_model(
            'precipitation_model',
            'gradient_boosting',
            training_data,
            'precipitation',
            feature_columns,
            n_estimators=150,
            learning_rate=0.1,
            time_series=True
        )
    
    def train_fire_risk_model(self, training_data: List[Dict]) -> Dict:
        """Entraîne un modèle de prédiction de risque d'incendie"""
        feature_columns = [
            'temperature', 'humidity', 'wind_speed', 'precipitation',
            'vegetation_index', 'soil_moisture', 'elevation', 'hour', 'day_of_year'
        ]
        
        return self.train_environmental_model(
            'fire_risk_model',
            'neural_network',
            training_data,
            'fire_risk',
            feature_columns,
            hidden_layer_sizes=(100, 50, 25),
            max_iter=1000,
            time_series=True
        )
    
    def train_flood_risk_model(self, training_data: List[Dict]) -> Dict:
        """Entraîne un modèle de prédiction de risque d'inondation"""
        feature_columns = [
            'temperature', 'humidity', 'precipitation', 'wind_speed',
            'elevation', 'slope', 'drainage_area', 'hour', 'day_of_year'
        ]
        
        return self.train_environmental_model(
            'flood_risk_model',
            'random_forest',
            training_data,
            'flood_risk',
            feature_columns,
            n_estimators=300,
            max_depth=15,
            time_series=True
        )
    
    def train_drought_risk_model(self, training_data: List[Dict]) -> Dict:
        """Entraîne un modèle de prédiction de risque de sécheresse"""
        feature_columns = [
            'temperature', 'humidity', 'precipitation', 'wind_speed',
            'soil_moisture', 'vegetation_index', 'hour', 'day_of_year'
        ]
        
        return self.train_environmental_model(
            'drought_risk_model',
            'gradient_boosting',
            training_data,
            'drought_risk',
            feature_columns,
            n_estimators=200,
            learning_rate=0.05,
            time_series=True
        )
    
    def train_air_quality_model(self, training_data: List[Dict]) -> Dict:
        """Entraîne un modèle de prédiction de qualité de l'air"""
        feature_columns = [
            'temperature', 'humidity', 'pressure', 'wind_speed', 'wind_direction',
            'precipitation', 'visibility', 'hour', 'day_of_year'
        ]
        
        return self.train_environmental_model(
            'air_quality_model',
            'neural_network',
            training_data,
            'air_quality_index',
            feature_columns,
            hidden_layer_sizes=(80, 40),
            max_iter=800,
            time_series=True
        )
    
    def evaluate_model(self, model_id: str, test_data: List[Dict]) -> Dict:
        """Évalue un modèle sur de nouvelles données"""
        try:
            # Charger le modèle
            model_path = os.path.join(self.models_dir, f"{model_id}.joblib")
            scaler_path = os.path.join(self.models_dir, f"{model_id}_scaler.joblib")
            
            if not os.path.exists(model_path) or not os.path.exists(scaler_path):
                raise ValueError(f"Modèle {model_id} non trouvé")
            
            model = joblib.load(model_path)
            scaler = joblib.load(scaler_path)
            
            # Charger les métadonnées
            metadata_path = os.path.join(self.models_dir, f"{model_id}_metadata.json")
            with open(metadata_path, 'r') as f:
                metadata = json.load(f)
            
            # Préparer les données de test
            df = pd.DataFrame(test_data)
            feature_columns = metadata['feature_columns']
            
            # Nettoyer et préparer les données
            df = self.processor.clean_data(df)
            df = self.processor.create_features(df)
            
            # Sélectionner les features
            X = df[feature_columns].values
            y = df[metadata['target_column']].values
            
            # Normaliser
            X_scaled = scaler.transform(X)
            
            # Prédictions
            y_pred = model.predict(X_scaled)
            
            # Métriques d'évaluation
            metrics = {
                'mse': mean_squared_error(y, y_pred),
                'rmse': np.sqrt(mean_squared_error(y, y_pred)),
                'mae': mean_absolute_error(y, y_pred),
                'r2': r2_score(y, y_pred)
            }
            
            return {
                'model_id': model_id,
                'evaluation_metrics': metrics,
                'test_samples': len(y),
                'evaluated_at': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Erreur lors de l'évaluation du modèle {model_id}: {str(e)}")
            raise
    
    def get_training_logs(self) -> List[Dict]:
        """Retourne les logs d'entraînement"""
        return self.training_logs
    
    def get_model_info(self, model_id: str) -> Optional[Dict]:
        """Retourne les informations d'un modèle"""
        metadata_path = os.path.join(self.models_dir, f"{model_id}_metadata.json")
        
        if not os.path.exists(metadata_path):
            return None
        
        with open(metadata_path, 'r') as f:
            return json.load(f)
    
    def list_models(self) -> List[Dict]:
        """Liste tous les modèles disponibles"""
        models = []
        
        for filename in os.listdir(self.models_dir):
            if filename.endswith('_metadata.json'):
                model_id = filename.replace('_metadata.json', '')
                model_info = self.get_model_info(model_id)
                if model_info:
                    models.append(model_info)
        
        return models

# Instance globale
model_trainer = ModelTrainer()
