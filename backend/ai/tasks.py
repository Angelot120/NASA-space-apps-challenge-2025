from celery import shared_task
from django.utils import timezone
from datetime import timedelta
import logging
from .services import NASAFIRMSService, NASAPowerService, RiskAssessmentService
from .eonet_service import EONETService
from alerts.services import NotificationService
from core.models import Location, EnvironmentalData
from alerts.models import Alert

logger = logging.getLogger(__name__)


@shared_task
def fetch_nasa_firms_data():
    """Tâche pour récupérer les données de feux de la NASA FIRMS"""
    try:
        service = NASAFIRMSService()
        
        # Récupérer les données pour le Togo
        fires = service.fetch_active_fires(country='TG', days=1)
        
        alerts_created = 0
        for fire_data in fires:
            alert = service.process_fire_data(fire_data)
            if alert:
                alerts_created += 1
        
        logger.info(f"Tâche FIRMS terminée: {len(fires)} feux traités, {alerts_created} alertes créées")
        return f"Traité {len(fires)} feux, créé {alerts_created} alertes"
        
    except Exception as e:
        logger.error(f"Erreur dans la tâche FIRMS: {e}")
        return f"Erreur: {str(e)}"


@shared_task
def fetch_eonet_events():
    """Tâche pour récupérer les événements naturels de la NASA EONET"""
    try:
        service = EONETService()
        
        # Récupérer les événements des 7 derniers jours
        events = service.fetch_events(days=7, limit=50)
        
        alerts_created = 0
        for event_data in events:
            alert = service.process_event_data(event_data)
            if alert:
                alerts_created += 1
        
        logger.info(f"Tâche EONET terminée: {len(events)} événements traités, {alerts_created} alertes créées")
        return f"Traité {len(events)} événements, créé {alerts_created} alertes"
        
    except Exception as e:
        logger.error(f"Erreur dans la tâche EONET: {e}")
        return f"Erreur: {str(e)}"


@shared_task
def fetch_weather_data():
    """Tâche pour récupérer les données météorologiques"""
    try:
        service = NASAPowerService()
        
        # Récupérer les données pour des villes avec des données disponibles
        cities = [
            {'name': 'Lomé', 'lat': 6.1375, 'lng': 1.2123},
            {'name': 'Paris', 'lat': 48.8566, 'lng': 2.3522},
            {'name': 'New York', 'lat': 40.7128, 'lng': -74.0060},
            {'name': 'Tokyo', 'lat': 35.6762, 'lng': 139.6503},
        ]
        
        end_date = timezone.now()
        start_date = end_date - timedelta(days=7)  # Période plus longue pour avoir des données valides
        
        data_processed = 0
        for city in cities:
            # Créer ou récupérer la localisation
            location, created = Location.objects.get_or_create(
                latitude=city['lat'],
                longitude=city['lng'],
                defaults={
                    'name': city['name'],
                    'country': 'Togo',
                    'description': f"Ville de {city['name']}"
                }
            )
            
            # Récupérer les données météorologiques
            weather_data = service.fetch_weather_data(
                city['lat'], city['lng'], start_date, end_date
            )
            
            if weather_data:
                result = service.process_weather_data(weather_data, location)
                if result:
                    data_processed += 1
                    logger.info(f"Données traitées pour {city['name']}")
                else:
                    logger.warning(f"Échec du traitement des données pour {city['name']}")
            else:
                logger.warning(f"Aucune donnée récupérée pour {city['name']}")
        
        logger.info(f"Tâche météo terminée: {data_processed} villes traitées")
        return f"Données météo récupérées pour {data_processed} villes"
        
    except Exception as e:
        logger.error(f"Erreur dans la tâche météo: {e}")
        return f"Erreur: {str(e)}"


@shared_task
def assess_environmental_risks():
    """Tâche pour évaluer les risques environnementaux"""
    try:
        service = RiskAssessmentService()
        
        # Récupérer les dernières données météorologiques
        recent_data = EnvironmentalData.objects.filter(
            timestamp__gte=timezone.now() - timedelta(hours=6)
        ).order_by('location', 'data_type', '-timestamp')
        
        # Grouper par localisation
        locations_data = {}
        for data in recent_data:
            location_id = data.location.id
            if location_id not in locations_data:
                locations_data[location_id] = {
                    'location': data.location,
                    'data': {}
                }
            locations_data[location_id]['data'][data.data_type] = data.value
        
        risks_assessed = 0
        for location_id, data in locations_data.items():
            location = data['location']
            weather_data = data['data']
            
            # Évaluer le risque d'inondation
            flood_risk = service.assess_flood_risk(location, weather_data)
            if flood_risk and flood_risk['risk_score'] > 0.5:
                self._create_risk_alert(location, 'flood', flood_risk)
                risks_assessed += 1
            
            # Évaluer le risque d'incendie
            fire_risk = service.assess_fire_risk(location, weather_data)
            if fire_risk and fire_risk['risk_score'] > 0.5:
                self._create_risk_alert(location, 'fire', fire_risk)
                risks_assessed += 1
        
        logger.info(f"Tâche d'évaluation des risques terminée: {risks_assessed} alertes créées")
        return f"Évalué {len(locations_data)} localisations, créé {risks_assessed} alertes"
        
    except Exception as e:
        logger.error(f"Erreur dans la tâche d'évaluation des risques: {e}")
        return f"Erreur: {str(e)}"
    
    def _create_risk_alert(self, location, risk_type, risk_data):
        """Crée une alerte de risque"""
        alert_type_map = {
            'flood': 'inondation',
            'fire': 'incendie'
        }
        
        alert_level_map = {
            'low': 'info',
            'medium': 'warning',
            'high': 'danger',
            'critical': 'critical'
        }
        
        Alert.objects.create(
            title=f"Risque d'{alert_type_map[risk_type]} détecté",
            message=f"Risque {risk_data['risk_level']} d'{alert_type_map[risk_type]} à {location.name}",
            alert_type=risk_type,
            alert_level=alert_level_map[risk_data['risk_level']],
            latitude=location.latitude,
            longitude=location.longitude,
            location=location,
            confidence_score=risk_data['risk_score'],
            ai_explanation=f"Évaluation basée sur: {risk_data['factors']}",
            raw_data=risk_data
        )


@shared_task
def send_pending_alerts():
    """Tâche pour envoyer les alertes en attente"""
    try:
        service = NotificationService()
        
        # Récupérer les alertes en attente
        pending_alerts = Alert.objects.filter(status='pending')
        
        alerts_sent = 0
        for alert in pending_alerts:
            if service.send_alert_notifications(alert):
                alerts_sent += 1
        
        logger.info(f"Tâche d'envoi d'alertes terminée: {alerts_sent} alertes envoyées")
        return f"Envoyé {alerts_sent} alertes"
        
    except Exception as e:
        logger.error(f"Erreur dans la tâche d'envoi d'alertes: {e}")
        return f"Erreur: {str(e)}"


@shared_task
def cleanup_old_data():
    """Tâche de nettoyage des anciennes données"""
    try:
        from datetime import timedelta
        
        # Supprimer les données environnementales de plus de 30 jours
        old_data = EnvironmentalData.objects.filter(
            timestamp__lt=timezone.now() - timedelta(days=30)
        )
        old_data_count = old_data.count()
        old_data.delete()
        
        # Marquer comme expirées les alertes de plus de 7 jours
        old_alerts = Alert.objects.filter(
            created_at__lt=timezone.now() - timedelta(days=7),
            status__in=['pending', 'sent']
        )
        old_alerts.update(status='expired')
        
        logger.info(f"Nettoyage terminé: {old_data_count} données supprimées, {old_alerts.count()} alertes expirées")
        return f"Nettoyé {old_data_count} données, expiré {old_alerts.count()} alertes"
        
    except Exception as e:
        logger.error(f"Erreur dans la tâche de nettoyage: {e}")
        return f"Erreur: {str(e)}"


@shared_task
def generate_daily_report():
    """Tâche pour générer un rapport quotidien"""
    try:
        from datetime import timedelta
        
        yesterday = timezone.now() - timedelta(days=1)
        today = timezone.now()
        
        # Statistiques des alertes
        alerts_created = Alert.objects.filter(created_at__gte=yesterday).count()
        alerts_sent = Alert.objects.filter(sent_at__gte=yesterday).count()
        alerts_confirmed = Alert.objects.filter(
            status='confirmed',
            updated_at__gte=yesterday
        ).count()
        
        # Statistiques des données
        data_points = EnvironmentalData.objects.filter(timestamp__gte=yesterday).count()
        
        # Statistiques des Guardians
        from guardians.models import Guardian
        active_guardians = Guardian.objects.filter(status='active').count()
        
        report = {
            'date': yesterday.date(),
            'alerts': {
                'created': alerts_created,
                'sent': alerts_sent,
                'confirmed': alerts_confirmed
            },
            'data_points': data_points,
            'active_guardians': active_guardians
        }
        
        logger.info(f"Rapport quotidien généré: {report}")
        return report
        
    except Exception as e:
        logger.error(f"Erreur dans la génération du rapport: {e}")
        return f"Erreur: {str(e)}"
