import requests
import json
from django.conf import settings
from django.utils import timezone
from core.models import DataSource, EnvironmentalData, Location
from alerts.models import Alert
import logging

logger = logging.getLogger(__name__)


class NASAFIRMSService:
    """Service pour récupérer les données de feux de la NASA FIRMS"""
    
    def __init__(self):
        self.api_url = settings.TERRASHIELD_AI['NASA_FIRMS_API_URL']
        self.api_key = settings.TERRASHIELD_AI.get('NASA_FIRMS_API_KEY', '0')
        self.source, created = DataSource.objects.get_or_create(
            source_type='nasa_firms',
            defaults={
                'name': 'NASA FIRMS',
                'api_url': self.api_url,
                'api_key': self.api_key
            }
        )
    
    def fetch_active_fires(self, country='TG', days=1):
        """Récupère les feux actifs pour un pays donné"""
        try:
            url = f"{self.api_url}/country/csv/{self.api_key}/{country}/MODIS_NRT/{days}"
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            
            # Parser le CSV (simplifié)
            lines = response.text.strip().split('\n')
            headers = lines[0].split(',')
            fires = []
            
            for line in lines[1:]:
                if line.strip():
                    values = line.split(',')
                    fire_data = dict(zip(headers, values))
                    fires.append(fire_data)
            
            # Mettre à jour la source
            self.source.last_sync = timezone.now()
            self.source.save()
            
            logger.info(f"Récupéré {len(fires)} feux actifs pour {country}")
            return fires
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération des données FIRMS: {e}")
            return []
    
    def process_fire_data(self, fire_data):
        """Traite les données de feu et crée des alertes si nécessaire"""
        try:
            latitude = float(fire_data.get('latitude', 0))
            longitude = float(fire_data.get('longitude', 0))
            confidence = float(fire_data.get('confidence', 0))
            
            if latitude == 0 or longitude == 0:
                return None
            
            # Créer ou récupérer la localisation
            location, created = Location.objects.get_or_create(
                latitude=latitude,
                longitude=longitude,
                defaults={
                    'name': f"Fire at {latitude:.4f}, {longitude:.4f}",
                    'country': fire_data.get('country', 'Unknown'),
                    'description': f"Fire detected with confidence {confidence}%"
                }
            )
            
            # Créer une alerte si la confiance est élevée
            if confidence > 70:  # Seuil de confiance
                alert = Alert.objects.create(
                    title=f"Incendie détecté - Confiance {confidence}%",
                    message=f"Un incendie a été détecté par satellite à {location.name}",
                    alert_type='fire',
                    alert_level='high' if confidence > 85 else 'medium',
                    latitude=latitude,
                    longitude=longitude,
                    location=location,
                    confidence_score=confidence / 100,
                    ai_explanation=f"Détection satellite avec confiance de {confidence}%",
                    raw_data=fire_data
                )
                
                logger.info(f"Créé une alerte pour l'incendie à {location.name}")
                return alert
            
            return None
            
        except Exception as e:
            logger.error(f"Erreur lors du traitement des données de feu: {e}")
            return None


class NASAPowerService:
    """Service pour récupérer les données météorologiques de la NASA POWER"""
    
    def __init__(self):
        self.api_url = settings.TERRASHIELD_AI['NASA_POWER_API_URL']
        self.source, created = DataSource.objects.get_or_create(
            source_type='nasa_power',
            defaults={
                'name': 'NASA POWER',
                'api_url': self.api_url
            }
        )
    
    def fetch_weather_data(self, latitude, longitude, start_date, end_date):
        """Récupère les données météorologiques pour une localisation"""
        try:
            params = {
                'parameters': 'T2M,PRECTOT,WS2M,RH2M',
                'community': 'RE',
                'longitude': longitude,
                'latitude': latitude,
                'start': start_date.strftime('%Y%m%d'),
                'end': end_date.strftime('%Y%m%d'),
                'format': 'JSON'
            }
            
            response = requests.get(f"{self.api_url}/temporal/daily/point", params=params, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            
            # Mettre à jour la source
            self.source.last_sync = timezone.now()
            self.source.save()
            
            return data
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération des données POWER: {e}")
            return None
    
    def process_weather_data(self, weather_data, location):
        """Traite les données météorologiques et les stocke"""
        try:
            if 'properties' not in weather_data or 'parameter' not in weather_data['properties']:
                logger.warning(f"Structure de données POWER invalide pour {location.name}")
                return None
            
            parameters = weather_data['properties']['parameter']
            data_created = 0
            
            # Créer des enregistrements de données environnementales
            for param_name, date_values in parameters.items():
                if isinstance(date_values, dict):
                    for date, value in date_values.items():
                        if value is not None and value != -999:  # -999 est une valeur d'erreur de l'API
                            EnvironmentalData.objects.create(
                                source=self.source,
                                location=location,
                                data_type=param_name,
                                value=float(value),
                                unit=self._get_unit(param_name),
                                timestamp=timezone.now(),
                                raw_data={'date': date, 'value': value}
                            )
                            data_created += 1
            
            logger.info(f"Traité les données météorologiques pour {location.name}: {data_created} points créés")
            return True
            
        except Exception as e:
            logger.error(f"Erreur lors du traitement des données météorologiques: {e}")
            return None
    
    def _get_unit(self, parameter):
        """Retourne l'unité pour un paramètre donné"""
        units = {
            'T2M': '°C',
            'PRECTOT': 'mm',
            'PRECTOTCORR': 'mm',  # Précipitations corrigées
            'WS2M': 'm/s',
            'RH2M': '%'
        }
        return units.get(parameter, 'unknown')


class RiskAssessmentService:
    """Service pour l'évaluation des risques environnementaux"""
    
    def assess_flood_risk(self, location, weather_data):
        """Évalue le risque d'inondation basé sur les données météorologiques"""
        try:
            # Logique simplifiée d'évaluation du risque
            precipitation = weather_data.get('precipitation', 0)
            humidity = weather_data.get('humidity', 0)
            
            risk_score = 0
            
            # Facteurs de risque
            if precipitation > 50:  # mm
                risk_score += 0.4
            if precipitation > 100:
                risk_score += 0.3
            if humidity > 80:  # %
                risk_score += 0.2
            if humidity > 90:
                risk_score += 0.1
            
            # Déterminer le niveau de risque
            if risk_score >= 0.7:
                risk_level = 'critical'
            elif risk_score >= 0.5:
                risk_level = 'high'
            elif risk_score >= 0.3:
                risk_level = 'medium'
            else:
                risk_level = 'low'
            
            return {
                'risk_score': risk_score,
                'risk_level': risk_level,
                'factors': {
                    'precipitation': precipitation,
                    'humidity': humidity
                }
            }
            
        except Exception as e:
            logger.error(f"Erreur lors de l'évaluation du risque d'inondation: {e}")
            return None
    
    def assess_fire_risk(self, location, weather_data):
        """Évalue le risque d'incendie basé sur les données météorologiques"""
        try:
            temperature = weather_data.get('temperature', 0)
            humidity = weather_data.get('humidity', 0)
            wind_speed = weather_data.get('wind_speed', 0)
            
            risk_score = 0
            
            # Facteurs de risque d'incendie
            if temperature > 30:  # °C
                risk_score += 0.3
            if temperature > 35:
                risk_score += 0.2
            if humidity < 30:  # %
                risk_score += 0.3
            if humidity < 20:
                risk_score += 0.2
            if wind_speed > 10:  # m/s
                risk_score += 0.2
            
            # Déterminer le niveau de risque
            if risk_score >= 0.7:
                risk_level = 'critical'
            elif risk_score >= 0.5:
                risk_level = 'high'
            elif risk_score >= 0.3:
                risk_level = 'medium'
            else:
                risk_level = 'low'
            
            return {
                'risk_score': risk_score,
                'risk_level': risk_level,
                'factors': {
                    'temperature': temperature,
                    'humidity': humidity,
                    'wind_speed': wind_speed
                }
            }
            
        except Exception as e:
            logger.error(f"Erreur lors de l'évaluation du risque d'incendie: {e}")
            return None
