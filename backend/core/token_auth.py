from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from django.utils import timezone
from .token_models import ExpiringToken


class ExpiringTokenAuthentication(BaseAuthentication):
    """
    Authentification par token avec expiration automatique
    """
    
    def authenticate(self, request):
        auth_header = request.META.get('HTTP_AUTHORIZATION')
        
        if not auth_header or not auth_header.startswith('Token '):
            return None
        
        token_key = auth_header.split(' ')[1]
        
        try:
            token = ExpiringToken.objects.get(key=token_key)
        except ExpiringToken.DoesNotExist:
            raise AuthenticationFailed('Token invalide')
        
        if token.is_expired:
            # Supprimer le token expiré
            token.delete()
            raise AuthenticationFailed('Token expiré')
        
        # Mettre à jour la dernière utilisation
        token.last_used = timezone.now()
        token.save(update_fields=['last_used'])
        
        return (token.user, token)
    
    def authenticate_header(self, request):
        return 'Token'
