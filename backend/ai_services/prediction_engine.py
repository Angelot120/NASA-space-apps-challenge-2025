"""
Moteur de prédiction IA pour TerraShield AI
Implémente différents algorithmes de prédiction pour les données environnementales
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional, Any
import logging
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_squared_error, r2_score
import joblib
import os

logger = logging.getLogger(__name__)

class PredictionEngine:
    """Moteur de prédiction principal pour les données environnementales"""
    
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.model_dir = "ai_models"
        os.makedirs(self.model_dir, exist_ok=True)
    
    def create_model(self, model_type: str, **kwargs) -> Any:
        """Crée un nouveau modèle de prédiction"""
        model_types = {
            'random_forest': RandomForestRegressor,
            'gradient_boosting': GradientBoostingRegressor,
            'linear_regression': LinearRegression,
            'neural_network': MLPRegressor
        }
        
        if model_type not in model_types:
            raise ValueError(f"Type de modèle non supporté: {model_type}")
        
        # Paramètres par défaut
        default_params = {
            'random_forest': {'n_estimators': 100, 'random_state': 42},
            'gradient_boosting': {'n_estimators': 100, 'random_state': 42},
            'linear_regression': {},
            'neural_network': {'hidden_layer_sizes': (100, 50), 'random_state': 42, 'max_iter': 1000}
        }
        
        params = {**default_params.get(model_type, {}), **kwargs}
        return model_types[model_type](**params)
    
    def prepare_training_data(self, data: List[Dict], target_column: str, 
                            feature_columns: List[str]) -> Tuple[np.ndarray, np.ndarray]:
        """Prépare les données d'entraînement"""
        df = pd.DataFrame(data)
        
        # Nettoyer les données
        df = df.dropna(subset=[target_column] + feature_columns)
        
        X = df[feature_columns].values
        y = df[target_column].values
        
        return X, y
    
    def train_model(self, model_id: str, model_type: str, training_data: List[Dict],
                   target_column: str, feature_columns: List[str], **kwargs) -> Dict:
        """Entraîne un modèle de prédiction"""
        try:
            # Créer le modèle
            model = self.create_model(model_type, **kwargs)
            
            # Préparer les données
            X, y = self.prepare_training_data(training_data, target_column, feature_columns)
            
            if len(X) == 0:
                raise ValueError("Aucune donnée valide pour l'entraînement")
            
            # Normaliser les features
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X)
            
            # Entraîner le modèle
            model.fit(X_scaled, y)
            
            # Évaluer le modèle
            y_pred = model.predict(X_scaled)
            mse = mean_squared_error(y, y_pred)
            r2 = r2_score(y, y_pred)
            
            # Sauvegarder le modèle
            model_path = os.path.join(self.model_dir, f"{model_id}.joblib")
            scaler_path = os.path.join(self.model_dir, f"{model_id}_scaler.joblib")
            
            joblib.dump(model, model_path)
            joblib.dump(scaler, scaler_path)
            
            self.models[model_id] = model
            self.scalers[model_id] = scaler
            
            return {
                'model_id': model_id,
                'model_type': model_type,
                'accuracy': r2,
                'mse': mse,
                'training_samples': len(X),
                'feature_columns': feature_columns,
                'target_column': target_column,
                'trained_at': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Erreur lors de l'entraînement du modèle {model_id}: {str(e)}")
            raise
    
    def load_model(self, model_id: str) -> bool:
        """Charge un modèle sauvegardé"""
        try:
            model_path = os.path.join(self.model_dir, f"{model_id}.joblib")
            scaler_path = os.path.join(self.model_dir, f"{model_id}_scaler.joblib")
            
            if not os.path.exists(model_path) or not os.path.exists(scaler_path):
                return False
            
            self.models[model_id] = joblib.load(model_path)
            self.scalers[model_id] = joblib.load(scaler_path)
            
            return True
        except Exception as e:
            logger.error(f"Erreur lors du chargement du modèle {model_id}: {str(e)}")
            return False
    
    def predict(self, model_id: str, features: Dict[str, float]) -> Dict:
        """Effectue une prédiction avec un modèle"""
        if model_id not in self.models:
            if not self.load_model(model_id):
                raise ValueError(f"Modèle {model_id} non trouvé")
        
        model = self.models[model_id]
        scaler = self.scalers[model_id]
        
        # Préparer les features
        feature_array = np.array([[features.get(col, 0) for col in model.feature_names_in_]]).reshape(1, -1)
        feature_scaled = scaler.transform(feature_array)
        
        # Prédiction
        prediction = model.predict(feature_scaled)[0]
        
        # Calculer la confiance (basé sur la variance des prédictions d'ensemble si disponible)
        confidence = 0.8  # Valeur par défaut
        
        if hasattr(model, 'predict_proba'):
            # Pour les modèles qui supportent les probabilités
            try:
                proba = model.predict_proba(feature_scaled)
                confidence = np.max(proba)
            except:
                pass
        
        return {
            'prediction': float(prediction),
            'confidence': float(confidence),
            'model_id': model_id,
            'features_used': list(features.keys()),
            'predicted_at': datetime.now().isoformat()
        }
    
    def batch_predict(self, model_id: str, features_list: List[Dict[str, float]]) -> List[Dict]:
        """Effectue des prédictions en lot"""
        predictions = []
        
        for features in features_list:
            try:
                pred = self.predict(model_id, features)
                predictions.append(pred)
            except Exception as e:
                logger.error(f"Erreur lors de la prédiction: {str(e)}")
                predictions.append({
                    'prediction': None,
                    'confidence': 0.0,
                    'error': str(e)
                })
        
        return predictions

class EnvironmentalPredictor:
    """Prédicteur spécialisé pour les données environnementales"""
    
    def __init__(self):
        self.engine = PredictionEngine()
        self.weather_features = [
            'temperature', 'humidity', 'pressure', 'wind_speed', 'wind_direction',
            'precipitation', 'cloud_cover', 'visibility'
        ]
        self.risk_features = [
            'temperature', 'humidity', 'wind_speed', 'precipitation',
            'vegetation_index', 'soil_moisture', 'elevation'
        ]
    
    def predict_temperature(self, location_data: Dict, model_id: str = 'temp_model') -> Dict:
        """Prédit la température"""
        features = {k: v for k, v in location_data.items() if k in self.weather_features}
        return self.engine.predict(model_id, features)
    
    def predict_precipitation(self, location_data: Dict, model_id: str = 'precip_model') -> Dict:
        """Prédit les précipitations"""
        features = {k: v for k, v in location_data.items() if k in self.weather_features}
        return self.engine.predict(model_id, features)
    
    def predict_fire_risk(self, location_data: Dict, model_id: str = 'fire_risk_model') -> Dict:
        """Prédit le risque d'incendie"""
        features = {k: v for k, v in location_data.items() if k in self.risk_features}
        return self.engine.predict(model_id, features)
    
    def predict_flood_risk(self, location_data: Dict, model_id: str = 'flood_risk_model') -> Dict:
        """Prédit le risque d'inondation"""
        features = {k: v for k, v in location_data.items() if k in self.risk_features}
        return self.engine.predict(model_id, features)
    
    def predict_drought_risk(self, location_data: Dict, model_id: str = 'drought_risk_model') -> Dict:
        """Prédit le risque de sécheresse"""
        features = {k: v for k, v in location_data.items() if k in self.risk_features}
        return self.engine.predict(model_id, features)
    
    def predict_air_quality(self, location_data: Dict, model_id: str = 'air_quality_model') -> Dict:
        """Prédit la qualité de l'air"""
        features = {k: v for k, v in location_data.items() if k in self.weather_features + ['pollution_index']}
        return self.engine.predict(model_id, features)
    
    def generate_forecast(self, location_data: Dict, hours_ahead: int = 24) -> List[Dict]:
        """Génère une prévision sur plusieurs heures"""
        forecast = []
        current_data = location_data.copy()
        
        for hour in range(1, hours_ahead + 1):
            # Prédire la température
            temp_pred = self.predict_temperature(current_data)
            current_data['temperature'] = temp_pred['prediction']
            
            # Prédire les précipitations
            precip_pred = self.predict_precipitation(current_data)
            current_data['precipitation'] = precip_pred['prediction']
            
            # Prédire l'humidité (simplifié)
            current_data['humidity'] = max(0, min(100, current_data['humidity'] - 0.5 * hour))
            
            # Prédire les risques
            fire_risk = self.predict_fire_risk(current_data)
            flood_risk = self.predict_flood_risk(current_data)
            
            forecast.append({
                'hour_ahead': hour,
                'timestamp': (datetime.now() + timedelta(hours=hour)).isoformat(),
                'temperature': temp_pred['prediction'],
                'precipitation': precip_pred['prediction'],
                'humidity': current_data['humidity'],
                'fire_risk': fire_risk['prediction'],
                'flood_risk': flood_risk['prediction'],
                'confidence': min(temp_pred['confidence'], precip_pred['confidence'])
            })
        
        return forecast

# Instance globale
prediction_engine = PredictionEngine()
environmental_predictor = EnvironmentalPredictor()
