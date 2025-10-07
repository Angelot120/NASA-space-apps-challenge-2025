from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta
import logging

from ai.tasks import (
    fetch_nasa_firms_data, 
    fetch_weather_data, 
    assess_environmental_risks,
    fetch_eonet_events,
    send_pending_alerts,
    generate_daily_report
)
from ai.services import NASAFIRMSService, NASAPowerService
from ai.eonet_service import EONETService
from core.models import Location, EnvironmentalData, DataSource
from alerts.models import Alert

logger = logging.getLogger(__name__)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def trigger_nasa_data_fetch(request):
    """
    Déclenche manuellement la récupération des données NASA
    """
    try:
        # Récupérer les données FIRMS
        firms_task = fetch_nasa_firms_data.delay()
        
        # Récupérer les données météo
        weather_task = fetch_weather_data.delay()
        
        # Récupérer les événements EONET
        eonet_task = fetch_eonet_events.delay()
        
        # Évaluer les risques
        risks_task = assess_environmental_risks.delay()
        
        return Response({
            'message': 'Tâches NASA lancées avec succès',
            'tasks': {
                'firms': firms_task.id,
                'weather': weather_task.id,
                'eonet': eonet_task.id,
                'risks': risks_task.id
            },
            'status': 'success'
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Erreur lors du déclenchement des tâches NASA: {e}")
        return Response({
            'error': f'Erreur lors du déclenchement des tâches: {str(e)}',
            'status': 'error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_nasa_data_status(request):
    """
    Récupère le statut des données NASA
    """
    try:
        # Compter les données récentes
        recent_data = EnvironmentalData.objects.filter(
            timestamp__gte=timezone.now() - timedelta(hours=24)
        )
        
        # Compter les alertes récentes
        recent_alerts = Alert.objects.filter(
            created_at__gte=timezone.now() - timedelta(hours=24)
        )
        
        # Compter les sources de données
        data_sources = DataSource.objects.all()
        
        # Compter les localisations
        locations = Location.objects.all()
        
        # Dernière synchronisation
        last_sync = DataSource.objects.filter(
            last_sync__isnull=False
        ).order_by('-last_sync').first()
        
        status_data = {
            'data_points_24h': recent_data.count(),
            'alerts_24h': recent_alerts.count(),
            'data_sources': data_sources.count(),
            'locations': locations.count(),
            'last_sync': last_sync.last_sync if last_sync else None,
            'nasa_apis': {
                'firms_configured': bool(DataSource.objects.filter(source_type='nasa_firms').exists()),
                'power_configured': bool(DataSource.objects.filter(source_type='nasa_power').exists()),
                'eonet_configured': bool(DataSource.objects.filter(source_type='nasa_eonet').exists()),
            }
        }
        
        return Response(status_data, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Erreur lors de la récupération du statut: {e}")
        return Response({
            'error': f'Erreur lors de la récupération du statut: {str(e)}',
            'status': 'error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def test_nasa_connection(request):
    """
    Teste la connexion aux APIs NASA
    """
    try:
        results = {}
        
        # Test FIRMS
        try:
            firms_service = NASAFIRMSService()
            firms_data = firms_service.fetch_active_fires(country='TG', days=1)
            results['firms'] = {
                'status': 'success',
                'data_count': len(firms_data),
                'message': f'{len(firms_data)} feux détectés'
            }
        except Exception as e:
            results['firms'] = {
                'status': 'error',
                'message': str(e)
            }
        
        # Test POWER
        try:
            power_service = NASAPowerService()
            # Test avec Lomé
            weather_data = power_service.fetch_weather_data(
                6.1375, 1.2123, 
                timezone.now() - timedelta(days=1),
                timezone.now()
            )
            results['power'] = {
                'status': 'success' if weather_data else 'warning',
                'message': 'Données météo récupérées' if weather_data else 'Aucune donnée météo'
            }
        except Exception as e:
            results['power'] = {
                'status': 'error',
                'message': str(e)
            }
        
        # Test EONET
        try:
            eonet_service = EONETService()
            eonet_events = eonet_service.fetch_events(days=1, limit=5)
            results['eonet'] = {
                'status': 'success',
                'data_count': len(eonet_events),
                'message': f'{len(eonet_events)} événements naturels détectés'
            }
        except Exception as e:
            results['eonet'] = {
                'status': 'error',
                'message': str(e)
            }
        
        return Response({
            'message': 'Test de connexion NASA terminé',
            'results': results,
            'status': 'success'
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Erreur lors du test de connexion NASA: {e}")
        return Response({
            'error': f'Erreur lors du test: {str(e)}',
            'status': 'error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recent_nasa_data(request):
    """
    Récupère les données NASA récentes
    """
    try:
        # Paramètres de requête
        hours = int(request.GET.get('hours', 24))
        data_type = request.GET.get('type', None)
        
        # Récupérer les données récentes
        recent_data = EnvironmentalData.objects.filter(
            timestamp__gte=timezone.now() - timedelta(hours=hours)
        )
        
        if data_type:
            recent_data = recent_data.filter(data_type=data_type)
        
        # Sérialiser les données
        data_list = []
        for data in recent_data.order_by('-timestamp')[:100]:  # Limiter à 100 résultats
            data_list.append({
                'id': data.id,
                'location': {
                    'name': data.location.name,
                    'latitude': data.location.latitude,
                    'longitude': data.location.longitude
                },
                'data_type': data.data_type,
                'value': data.value,
                'unit': data.unit,
                'timestamp': data.timestamp,
                'source': data.source.name if data.source else None
            })
        
        return Response({
            'data': data_list,
            'count': len(data_list),
            'hours': hours,
            'type': data_type,
            'status': 'success'
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des données récentes: {e}")
        return Response({
            'error': f'Erreur lors de la récupération: {str(e)}',
            'status': 'error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
