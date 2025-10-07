from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from django.utils import timezone
from .models import Alert, AlertRecipient, AlertTemplate
from .serializers import AlertSerializer, AlertRecipientSerializer, AlertTemplateSerializer


class AlertViewSet(viewsets.ModelViewSet):
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['alert_type', 'alert_level', 'status', 'location', 'risk_zone']
    search_fields = ['title', 'message']
    ordering_fields = ['created_at', 'alert_level', 'confidence_score']
    ordering = ['-created_at']
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """Retourne les alertes actives (non expirées)"""
        from django.utils import timezone
        queryset = self.get_queryset().filter(
            status__in=['pending', 'sent', 'confirmed'],
            expires_at__isnull=True
        ) | self.get_queryset().filter(
            status__in=['pending', 'sent', 'confirmed'],
            expires_at__gt=timezone.now()
        )
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_location(self, request):
        """Filtre les alertes par localisation"""
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')
        radius = request.query_params.get('radius', 10)  # km par défaut
        
        if not lat or not lng:
            return Response({'error': 'lat et lng sont requis'}, status=400)
        
        try:
            lat = float(lat)
            lng = float(lng)
            radius = float(radius)
        except ValueError:
            return Response({'error': 'Coordonnées invalides'}, status=400)
        
        # Recherche simple par distance (à améliorer avec PostGIS)
        alerts = []
        for alert in self.get_queryset():
            if alert.latitude and alert.longitude:
                import math
                distance = math.sqrt((alert.latitude - lat)**2 + (alert.longitude - lng)**2) * 111
                if distance <= radius:
                    alerts.append(alert)
        
        serializer = self.get_serializer(alerts, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def send(self, request, pk=None):
        """Envoie une alerte"""
        from django.utils import timezone
        alert = self.get_object()
        if alert.status != 'pending':
            return Response({'error': 'Alerte déjà envoyée'}, status=400)
        
        # Ici on appellerait le service d'envoi d'alertes
        # Pour l'instant, on change juste le statut
        alert.status = 'sent'
        alert.sent_at = timezone.now()
        alert.save()
        
        return Response({'message': 'Alerte envoyée avec succès'})
    
    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        """Confirme une alerte (par un Guardian)"""
        alert = self.get_object()
        alert.status = 'confirmed'
        alert.save()
        
        return Response({'message': 'Alerte confirmée'})
    
    @action(detail=True, methods=['post'])
    def mark_false_positive(self, request, pk=None):
        """Marque une alerte comme faux positif"""
        alert = self.get_object()
        alert.status = 'false_positive'
        alert.save()
        
        return Response({'message': 'Alerte marquée comme faux positif'})


class AlertRecipientViewSet(viewsets.ModelViewSet):
    queryset = AlertRecipient.objects.all()
    serializer_class = AlertRecipientSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['alert', 'recipient_type', 'channel', 'user']
    search_fields = ['contact_info']
    permission_classes = [permissions.IsAuthenticated]


class AlertTemplateViewSet(viewsets.ModelViewSet):
    queryset = AlertTemplate.objects.all()
    serializer_class = AlertTemplateSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['alert_type', 'alert_level', 'channel', 'is_active']
    search_fields = ['name', 'subject_template', 'message_template']
    permission_classes = [permissions.IsAuthenticated]