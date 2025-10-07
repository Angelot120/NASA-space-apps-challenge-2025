from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from .models import Guardian, GuardianFeedback, GuardianNotification, GuardianZone
from .serializers import GuardianSerializer, GuardianFeedbackSerializer, GuardianNotificationSerializer, GuardianZoneSerializer


class GuardianViewSet(viewsets.ModelViewSet):
    queryset = Guardian.objects.all()
    serializer_class = GuardianSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['guardian_type', 'status', 'preferred_language']
    search_fields = ['user__first_name', 'user__last_name', 'user__email', 'phone_number']
    ordering_fields = ['created_at', 'accuracy_score', 'alerts_validated']
    ordering = ['-created_at']
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """Retourne seulement les Guardians actifs"""
        queryset = self.get_queryset().filter(status='active')
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def nearby(self, request):
        """Trouve les Guardians proches d'un point donné"""
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')
        radius = request.query_params.get('radius', 50)  # km par défaut
        
        if not lat or not lng:
            return Response({'error': 'lat et lng sont requis'}, status=400)
        
        try:
            lat = float(lat)
            lng = float(lng)
            radius = float(radius)
        except ValueError:
            return Response({'error': 'Coordonnées invalides'}, status=400)
        
        # Recherche simple par distance
        guardians = []
        for guardian in self.get_queryset().filter(status='active'):
            if guardian.coverage_latitude and guardian.coverage_longitude:
                import math
                distance = math.sqrt((guardian.coverage_latitude - lat)**2 + (guardian.coverage_longitude - lng)**2) * 111
                if distance <= radius:
                    guardians.append({
                        'id': guardian.id,
                        'name': guardian.user.get_full_name(),
                        'type': guardian.get_guardian_type_display(),
                        'latitude': guardian.coverage_latitude,
                        'longitude': guardian.coverage_longitude,
                        'distance_km': round(distance, 2),
                        'accuracy_score': guardian.accuracy_score
                    })
        
        return Response(guardians)
    
    @action(detail=True, methods=['post'])
    def update_activity(self, request, pk=None):
        """Met à jour l'activité d'un Guardian"""
        guardian = self.get_object()
        from django.utils import timezone
        guardian.last_active = timezone.now()
        guardian.save()
        
        return Response({'message': 'Activité mise à jour'})


class GuardianFeedbackViewSet(viewsets.ModelViewSet):
    queryset = GuardianFeedback.objects.all()
    serializer_class = GuardianFeedbackSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['alert', 'guardian', 'feedback_type']
    search_fields = ['comment']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def by_alert(self, request):
        """Retourne les feedbacks pour une alerte spécifique"""
        alert_id = request.query_params.get('alert_id')
        if not alert_id:
            return Response({'error': 'alert_id requis'}, status=400)
        
        queryset = self.get_queryset().filter(alert_id=alert_id)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_guardian(self, request):
        """Retourne les feedbacks d'un Guardian spécifique"""
        guardian_id = request.query_params.get('guardian_id')
        if not guardian_id:
            return Response({'error': 'guardian_id requis'}, status=400)
        
        queryset = self.get_queryset().filter(guardian_id=guardian_id)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class GuardianNotificationViewSet(viewsets.ModelViewSet):
    queryset = GuardianNotification.objects.all()
    serializer_class = GuardianNotificationSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['guardian', 'notification_type', 'channel', 'alert']
    search_fields = ['title', 'message']
    ordering_fields = ['created_at', 'sent_at']
    ordering = ['-created_at']
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def unread(self, request):
        """Retourne les notifications non lues"""
        guardian_id = request.query_params.get('guardian_id')
        if not guardian_id:
            return Response({'error': 'guardian_id requis'}, status=400)
        
        queryset = self.get_queryset().filter(
            guardian_id=guardian_id,
            read_at__isnull=True
        )
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        """Marque une notification comme lue"""
        notification = self.get_object()
        from django.utils import timezone
        notification.read_at = timezone.now()
        notification.save()
        
        return Response({'message': 'Notification marquée comme lue'})


class GuardianZoneViewSet(viewsets.ModelViewSet):
    queryset = GuardianZone.objects.all()
    serializer_class = GuardianZoneSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['guardian', 'priority', 'is_active']
    search_fields = ['name']
    ordering_fields = ['priority', 'created_at']
    ordering = ['guardian', 'priority']
    permission_classes = [permissions.IsAuthenticated]