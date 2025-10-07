from celery import shared_task
from django.utils import timezone
from core.token_models import ExpiringToken
import logging

logger = logging.getLogger(__name__)


@shared_task
def cleanup_expired_tokens():
    """
    Tâche Celery pour nettoyer automatiquement les tokens expirés
    """
    try:
        now = timezone.now()
        expired_tokens = ExpiringToken.objects.filter(expires_at__lt=now)
        count = expired_tokens.count()
        
        if count > 0:
            expired_tokens.delete()
            logger.info(f'🧹 Nettoyage automatique: {count} tokens expirés supprimés')
            return f'{count} tokens expirés supprimés'
        else:
            logger.info('🧹 Nettoyage automatique: Aucun token expiré trouvé')
            return 'Aucun token expiré trouvé'
            
    except Exception as e:
        logger.error(f'❌ Erreur lors du nettoyage des tokens: {str(e)}')
        raise


@shared_task
def token_health_check():
    """
    Tâche Celery pour vérifier la santé du système de tokens
    """
    try:
        now = timezone.now()
        
        # Statistiques
        total_tokens = ExpiringToken.objects.count()
        expired_tokens = ExpiringToken.objects.filter(expires_at__lt=now).count()
        active_tokens = total_tokens - expired_tokens
        
        # Tokens proches de l'expiration (dans les 24h)
        threshold_time = now + timezone.timedelta(hours=24)
        tokens_needing_refresh = ExpiringToken.objects.filter(
            expires_at__lte=threshold_time,
            expires_at__gt=now
        ).count()
        
        stats = {
            'total_tokens': total_tokens,
            'active_tokens': active_tokens,
            'expired_tokens': expired_tokens,
            'tokens_needing_refresh': tokens_needing_refresh,
            'timestamp': now.isoformat()
        }
        
        logger.info(f'📊 Santé des tokens: {stats}')
        return stats
        
    except Exception as e:
        logger.error(f'❌ Erreur lors de la vérification de santé des tokens: {str(e)}')
        raise
