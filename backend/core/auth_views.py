from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import IntegrityError
from django.utils import timezone
from .token_models import ExpiringToken
from .token_auth import ExpiringTokenAuthentication


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """
    Endpoint de connexion pour obtenir un token d'authentification
    """
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response(
            {'error': 'Username et password requis'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Authentification
    user = authenticate(username=username, password=password)
    
    if user:
        # Supprimer les anciens tokens expirés de cet utilisateur
        ExpiringToken.objects.filter(user=user, expires_at__lt=timezone.now()).delete()
        
        # Créer un nouveau token
        token = ExpiringToken.objects.create(user=user)
        
        return Response({
            'token': token.key,
            'expires_at': token.expires_at.isoformat(),
            'expires_in_hours': token.expires_in_hours,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_staff': user.is_staff,
            }
        })
    else:
        return Response(
            {'error': 'Identifiants invalides'}, 
            status=status.HTTP_401_UNAUTHORIZED
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """
    Endpoint d'inscription pour créer un nouvel utilisateur
    """
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    first_name = request.data.get('first_name', '')
    last_name = request.data.get('last_name', '')
    
    if not username or not email or not password:
        return Response(
            {'error': 'Username, email et password requis'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Créer l'utilisateur
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name
        )
        
        # Créer le token
        token = ExpiringToken.objects.create(user=user)
        
        return Response({
            'token': token.key,
            'expires_at': token.expires_at.isoformat(),
            'expires_in_hours': token.expires_in_hours,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_staff': user.is_staff,
            }
        }, status=status.HTTP_201_CREATED)
        
    except IntegrityError:
        return Response(
            {'error': 'Ce nom d\'utilisateur ou email existe déjà'}, 
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
def logout(request):
    """
    Endpoint de déconnexion pour supprimer le token
    """
    try:
        # Récupérer le token depuis l'en-tête d'autorisation
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if auth_header.startswith('Token '):
            token_key = auth_header.split(' ')[1]
            try:
                token = ExpiringToken.objects.get(key=token_key)
                token.delete()
            except ExpiringToken.DoesNotExist:
                pass  # Token déjà supprimé ou invalide
        
        return Response({'message': 'Déconnexion réussie'})
    except Exception as e:
        return Response(
            {'error': 'Erreur lors de la déconnexion'}, 
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
def refresh_token(request):
    """
    Endpoint pour renouveler un token proche de l'expiration
    """
    try:
        # Récupérer le token depuis l'en-tête d'autorisation
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if not auth_header.startswith('Token '):
            return Response(
                {'error': 'Token requis'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        token_key = auth_header.split(' ')[1]
        token = ExpiringToken.objects.get(key=token_key)
        
        if token.is_expired:
            token.delete()
            return Response(
                {'error': 'Token expiré'}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        # Renouveler le token
        token.refresh()
        
        return Response({
            'token': token.key,
            'expires_at': token.expires_at.isoformat(),
            'expires_in_hours': token.expires_in_hours,
            'message': 'Token renouvelé avec succès'
        })
        
    except ExpiringToken.DoesNotExist:
        return Response(
            {'error': 'Token invalide'}, 
            status=status.HTTP_401_UNAUTHORIZED
        )


@api_view(['GET'])
def token_info(request):
    """
    Endpoint pour récupérer les informations sur le token actuel
    """
    try:
        # Récupérer le token depuis l'en-tête d'autorisation
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if not auth_header.startswith('Token '):
            return Response(
                {'error': 'Token requis'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        token_key = auth_header.split(' ')[1]
        token = ExpiringToken.objects.get(key=token_key)
        
        if token.is_expired:
            return Response(
                {'error': 'Token expiré'}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        return Response({
            'token_key': token.key[:10] + '...',  # Masquer le token complet
            'created_at': token.created.isoformat(),
            'expires_at': token.expires_at.isoformat(),
            'last_used': token.last_used.isoformat(),
            'expires_in_hours': token.expires_in_hours,
            'expires_in_days': round(token.expires_in_hours / 24, 1),
            'needs_refresh': token.needs_refresh,
            'user': {
                'id': token.user.id,
                'username': token.user.username,
                'email': token.user.email,
            }
        })
        
    except ExpiringToken.DoesNotExist:
        return Response(
            {'error': 'Token invalide'}, 
            status=status.HTTP_401_UNAUTHORIZED
        )


@api_view(['GET'])
def user_profile(request):
    """
    Endpoint pour récupérer le profil de l'utilisateur connecté
    """
    return Response({
        'user': {
            'id': request.user.id,
            'username': request.user.username,
            'email': request.user.email,
            'first_name': request.user.first_name,
            'last_name': request.user.last_name,
            'is_staff': request.user.is_staff,
            'date_joined': request.user.date_joined,
        }
    })