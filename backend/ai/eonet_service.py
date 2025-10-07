import requests
import json
from django.conf import settings
from django.utils import timezone
from core.models import DataSource, Location
from alerts.models import Alert
import logging

logger = logging.getLogger(__name__)


class EONETService:
    """Service pour récupérer les données d'événements naturels de la NASA EONET v3"""
    
    def __init__(self):
        self.api_url = settings.TERRASHIELD_AI['NASA_EONET_API_URL']
        self.source, created = DataSource.objects.get_or_create(
            source_type='nasa_eonet',
            defaults={
                'name': 'NASA EONET',
                'api_url': self.api_url
            }
        )
    
    def fetch_events(self, days=7, limit=50):
        """Récupère les événements naturels récents"""
        try:
            url = f"{self.api_url}/events"
            params = {
                'days': days,
                'limit': limit
            }
            
            response = requests.get(url, params=params, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            
            # Mettre à jour la source
            self.source.last_sync = timezone.now()
            self.source.save()
            
            logger.info(f"Récupéré {len(data.get('events', []))} événements EONET")
            return data.get('events', [])
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération des données EONET: {e}")
            return []
    
    def fetch_event_details(self, event_id):
        """Récupère les détails d'un événement spécifique"""
        try:
            url = f"{self.api_url}/events/{event_id}"
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            
            return response.json()
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération de l'événement {event_id}: {e}")
            return None
    
    def process_event_data(self, event_data):
        """Traite les données d'événement et crée des alertes si nécessaire"""
        try:
            event_id = event_data.get('id')
            title = event_data.get('title', 'Événement naturel')
            categories = event_data.get('categories', [])
            geometry = event_data.get('geometry', [])
            
            if not geometry:
                return None
            
            # Prendre la dernière position géométrique
            latest_geometry = geometry[-1]
            coordinates = latest_geometry.get('coordinates', [])
            
            if len(coordinates) < 2:
                return None
            
            longitude, latitude = coordinates[0], coordinates[1]
            
            # Déterminer le type d'alerte basé sur les catégories
            alert_type = self._get_alert_type(categories)
            alert_level = self._get_alert_level(latest_geometry)
            
            # Créer ou récupérer la localisation
            location, created = Location.objects.get_or_create(
                latitude=latitude,
                longitude=longitude,
                defaults={
                    'name': f"{title} - {latitude:.4f}, {longitude:.4f}",
                    'country': 'Global',
                    'description': f"Événement naturel: {title}"
                }
            )
            
            # Créer une alerte
            alert = Alert.objects.create(
                title=f"🌍 {title}",
                message=f"Événement naturel détecté: {title}",
                alert_type=alert_type,
                alert_level=alert_level,
                latitude=latitude,
                longitude=longitude,
                location=location,
                confidence_score=0.9,  # EONET est très fiable
                ai_explanation=f"Événement naturel confirmé par la NASA EONET",
                raw_data={
                    'event_id': event_id,
                    'categories': categories,
                    'geometry': latest_geometry,
                    'sources': event_data.get('sources', [])
                }
            )
            
            logger.info(f"Créé une alerte pour l'événement {title}")
            return alert
            
        except Exception as e:
            logger.error(f"Erreur lors du traitement de l'événement: {e}")
            return None
    
    def _get_alert_type(self, categories):
        """Détermine le type d'alerte basé sur les catégories"""
        if not categories:
            return 'natural_event'
        
        category_id = categories[0].get('id', '')
        
        type_mapping = {
            'severeStorms': 'storm',
            'wildfires': 'fire',
            'floods': 'flood',
            'drought': 'drought',
            'dustHaze': 'dust',
            'earthquakes': 'earthquake',
            'landslides': 'landslide',
            'snow': 'snow',
            'volcanoes': 'volcano',
            'waterColor': 'water_quality'
        }
        
        return type_mapping.get(category_id, 'natural_event')
    
    def _get_alert_level(self, geometry):
        """Détermine le niveau d'alerte basé sur la magnitude"""
        magnitude_value = geometry.get('magnitudeValue', 0)
        magnitude_unit = geometry.get('magnitudeUnit', '')
        
        # Logique basée sur le type de magnitude
        if magnitude_unit == 'kts':  # Vents (cyclones)
            if magnitude_value >= 100:
                return 'critical'
            elif magnitude_value >= 75:
                return 'danger'
            elif magnitude_value >= 50:
                return 'warning'
            else:
                return 'info'
        elif magnitude_unit == 'Richter':  # Tremblements de terre
            if magnitude_value >= 7.0:
                return 'critical'
            elif magnitude_value >= 6.0:
                return 'danger'
            elif magnitude_value >= 5.0:
                return 'warning'
            else:
                return 'info'
        else:
            # Par défaut, niveau info pour les autres événements
            return 'info'
    
    def get_events_by_category(self, category_id, days=7):
        """Récupère les événements d'une catégorie spécifique"""
        try:
            url = f"{self.api_url}/categories/{category_id}"
            params = {
                'days': days,
                'limit': 20
            }
            
            response = requests.get(url, params=params, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            return data.get('events', [])
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération des événements de catégorie {category_id}: {e}")
            return []
    
    def get_categories(self):
        """Récupère la liste des catégories disponibles"""
        try:
            url = f"{self.api_url}/categories"
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            return data.get('categories', [])
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération des catégories: {e}")
            return []
