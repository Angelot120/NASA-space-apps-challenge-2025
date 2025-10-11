"""
Processeur de données pour l'entraînement des modèles IA
Prépare et traite les données environnementales pour l'apprentissage automatique
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional, Any
import logging
from scipy import stats
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.feature_selection import SelectKBest, f_regression
import warnings

warnings.filterwarnings('ignore')
logger = logging.getLogger(__name__)

class DataProcessor:
    """Processeur de données pour l'IA"""
    
    def __init__(self):
        self.scalers = {}
        self.feature_selectors = {}
    
    def clean_data(self, df: pd.DataFrame) -> pd.DataFrame:
        """Nettoie les données en supprimant les valeurs aberrantes et manquantes"""
        # Supprimer les doublons
        df = df.drop_duplicates()
        
        # Remplacer les valeurs infinies par NaN
        df = df.replace([np.inf, -np.inf], np.nan)
        
        # Supprimer les colonnes avec trop de valeurs manquantes (>50%)
        threshold = len(df) * 0.5
        df = df.dropna(axis=1, thresh=threshold)
        
        # Remplacer les valeurs manquantes par la médiane pour les colonnes numériques
        numeric_columns = df.select_dtypes(include=[np.number]).columns
        for col in numeric_columns:
            if df[col].isna().sum() > 0:
                df[col].fillna(df[col].median(), inplace=True)
        
        # Supprimer les lignes avec des valeurs manquantes restantes
        df = df.dropna()
        
        return df
    
    def detect_outliers(self, df: pd.DataFrame, columns: List[str], method: str = 'iqr') -> pd.DataFrame:
        """Détecte et traite les valeurs aberrantes"""
        df_clean = df.copy()
        
        for col in columns:
            if col not in df_clean.columns:
                continue
                
            if method == 'iqr':
                # Méthode IQR (Interquartile Range)
                Q1 = df_clean[col].quantile(0.25)
                Q3 = df_clean[col].quantile(0.75)
                IQR = Q3 - Q1
                lower_bound = Q1 - 1.5 * IQR
                upper_bound = Q3 + 1.5 * IQR
                
                # Remplacer les valeurs aberrantes par les bornes
                df_clean[col] = np.where(df_clean[col] < lower_bound, lower_bound, df_clean[col])
                df_clean[col] = np.where(df_clean[col] > upper_bound, upper_bound, df_clean[col])
                
            elif method == 'zscore':
                # Méthode Z-Score
                z_scores = np.abs(stats.zscore(df_clean[col]))
                df_clean = df_clean[z_scores < 3]
        
        return df_clean
    
    def create_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Crée des features dérivées pour améliorer les prédictions"""
        df_features = df.copy()
        
        # Features temporelles
        if 'timestamp' in df_features.columns:
            df_features['timestamp'] = pd.to_datetime(df_features['timestamp'])
            df_features['hour'] = df_features['timestamp'].dt.hour
            df_features['day_of_year'] = df_features['timestamp'].dt.dayofyear
            df_features['month'] = df_features['timestamp'].dt.month
            df_features['is_weekend'] = df_features['timestamp'].dt.weekday >= 5
        
        # Features météorologiques dérivées
        if 'temperature' in df_features.columns:
            df_features['temp_squared'] = df_features['temperature'] ** 2
            df_features['temp_cubed'] = df_features['temperature'] ** 3
        
        if 'humidity' in df_features.columns and 'temperature' in df_features.columns:
            # Indice de confort thermique
            df_features['heat_index'] = self.calculate_heat_index(
                df_features['temperature'], df_features['humidity']
            )
        
        if 'wind_speed' in df_features.columns and 'wind_direction' in df_features.columns:
            # Composantes du vent
            df_features['wind_u'] = df_features['wind_speed'] * np.cos(np.radians(df_features['wind_direction']))
            df_features['wind_v'] = df_features['wind_speed'] * np.sin(np.radians(df_features['wind_direction']))
        
        # Features de tendance (moyennes mobiles)
        numeric_columns = df_features.select_dtypes(include=[np.number]).columns
        for col in numeric_columns:
            if col not in ['latitude', 'longitude', 'elevation']:
                df_features[f'{col}_ma_3'] = df_features[col].rolling(window=3, min_periods=1).mean()
                df_features[f'{col}_ma_7'] = df_features[col].rolling(window=7, min_periods=1).mean()
        
        return df_features
    
    def calculate_heat_index(self, temperature: pd.Series, humidity: pd.Series) -> pd.Series:
        """Calcule l'indice de chaleur"""
        # Formule de l'indice de chaleur (Heat Index)
        T = temperature
        RH = humidity
        
        # Formule simplifiée de l'indice de chaleur
        HI = 0.5 * (T + 61.0 + ((T - 68.0) * 1.2) + (RH * 0.094))
        
        # Ajustement pour des températures plus élevées
        mask = T >= 80
        HI[mask] = -42.379 + 2.04901523 * T[mask] + 10.14333127 * RH[mask] - 0.22475541 * T[mask] * RH[mask] - 6.83783e-3 * T[mask]**2 - 5.481717e-2 * RH[mask]**2 + 1.22874e-3 * T[mask]**2 * RH[mask] + 8.5282e-4 * T[mask] * RH[mask]**2 - 1.99e-6 * T[mask]**2 * RH[mask]**2
        
        return HI
    
    def select_features(self, X: np.ndarray, y: np.ndarray, k: int = 10) -> Tuple[np.ndarray, List[int]]:
        """Sélectionne les meilleures features"""
        selector = SelectKBest(score_func=f_regression, k=min(k, X.shape[1]))
        X_selected = selector.fit_transform(X, y)
        
        # Sauvegarder le sélecteur
        selector_id = f"selector_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        self.feature_selectors[selector_id] = selector
        
        return X_selected, selector.get_support(indices=True).tolist()
    
    def scale_features(self, X: np.ndarray, method: str = 'standard', fit: bool = True) -> np.ndarray:
        """Normalise les features"""
        if method == 'standard':
            scaler = StandardScaler()
        elif method == 'minmax':
            scaler = MinMaxScaler()
        else:
            raise ValueError(f"Méthode de normalisation non supportée: {method}")
        
        if fit:
            X_scaled = scaler.fit_transform(X)
            scaler_id = f"scaler_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            self.scalers[scaler_id] = scaler
        else:
            X_scaled = scaler.transform(X)
        
        return X_scaled
    
    def create_time_series_features(self, df: pd.DataFrame, target_column: str, 
                                  lags: List[int] = [1, 2, 3, 6, 12, 24]) -> pd.DataFrame:
        """Crée des features de séries temporelles"""
        df_ts = df.copy()
        
        # Features de lag
        for lag in lags:
            df_ts[f'{target_column}_lag_{lag}'] = df_ts[target_column].shift(lag)
        
        # Features de différence
        df_ts[f'{target_column}_diff_1'] = df_ts[target_column].diff(1)
        df_ts[f'{target_column}_diff_24'] = df_ts[target_column].diff(24)
        
        # Moyennes mobiles
        for window in [3, 6, 12, 24]:
            df_ts[f'{target_column}_ma_{window}'] = df_ts[target_column].rolling(window=window).mean()
            df_ts[f'{target_column}_std_{window}'] = df_ts[target_column].rolling(window=window).std()
        
        # Features cycliques pour les heures et jours
        if 'timestamp' in df_ts.columns:
            df_ts['timestamp'] = pd.to_datetime(df_ts['timestamp'])
            df_ts['hour_sin'] = np.sin(2 * np.pi * df_ts['timestamp'].dt.hour / 24)
            df_ts['hour_cos'] = np.cos(2 * np.pi * df_ts['timestamp'].dt.hour / 24)
            df_ts['day_sin'] = np.sin(2 * np.pi * df_ts['timestamp'].dt.dayofyear / 365)
            df_ts['day_cos'] = np.cos(2 * np.pi * df_ts['timestamp'].dt.dayofyear / 365)
        
        return df_ts
    
    def prepare_training_data(self, data: List[Dict], target_column: str, 
                            feature_columns: List[str], 
                            time_series: bool = False,
                            lags: List[int] = [1, 2, 3, 6, 12, 24]) -> Tuple[np.ndarray, np.ndarray, List[str]]:
        """Prépare les données d'entraînement complètes"""
        # Convertir en DataFrame
        df = pd.DataFrame(data)
        
        # Nettoyer les données
        df = self.clean_data(df)
        
        # Créer des features dérivées
        df = self.create_features(df)
        
        # Créer des features de séries temporelles si nécessaire
        if time_series and 'timestamp' in df.columns:
            df = self.create_time_series_features(df, target_column, lags)
        
        # Détecter et traiter les valeurs aberrantes
        numeric_columns = df.select_dtypes(include=[np.number]).columns.tolist()
        df = self.detect_outliers(df, numeric_columns)
        
        # Sélectionner les features finales
        available_features = [col for col in feature_columns if col in df.columns]
        if not available_features:
            available_features = [col for col in df.columns if col != target_column and df[col].dtype in ['int64', 'float64']]
        
        # Supprimer les lignes avec des valeurs manquantes
        df = df.dropna(subset=[target_column] + available_features)
        
        if len(df) == 0:
            raise ValueError("Aucune donnée valide après le nettoyage")
        
        X = df[available_features].values
        y = df[target_column].values
        
        return X, y, available_features
    
    def create_synthetic_data(self, base_data: List[Dict], n_samples: int = 1000) -> List[Dict]:
        """Crée des données synthétiques pour l'entraînement"""
        df = pd.DataFrame(base_data)
        
        # Générer des données synthétiques basées sur les statistiques des données réelles
        synthetic_data = []
        
        for _ in range(n_samples):
            sample = {}
            for col in df.columns:
                if df[col].dtype in ['int64', 'float64']:
                    # Générer une valeur aléatoire basée sur la distribution
                    mean = df[col].mean()
                    std = df[col].std()
                    sample[col] = np.random.normal(mean, std)
                else:
                    # Pour les colonnes non numériques, choisir une valeur aléatoire
                    sample[col] = df[col].sample(1).iloc[0]
            
            synthetic_data.append(sample)
        
        return synthetic_data

# Instance globale
data_processor = DataProcessor()
