from rest_framework import viewsets, filters, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Location, RiskZone, DataSource, EnvironmentalData
from .serializers import LocationSerializer, RiskZoneSerializer, DataSourceSerializer, EnvironmentalDataSerializer


class LocationViewSet(viewsets.ModelViewSet):
    queryset = Location.objects.all()
    serializer_class = LocationSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['country', 'region']
    search_fields = ['name', 'description', 'country', 'region']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    @action(detail=False, methods=['get'])
    def nearby(self, request):
        """Trouve les locations proches d'un point donné"""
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
        
        # Pour l'instant, on fait une recherche simple par distance approximative
        # Dans une vraie implémentation, on utiliserait PostGIS avec ST_DWithin
        locations = []
        for location in Location.objects.all():
            # Calcul de distance simple (approximative)
            import math
            distance = math.sqrt((location.latitude - lat)**2 + (location.longitude - lng)**2) * 111  # km approximatif
            if distance <= radius:
                locations.append({
                    'id': location.id,
                    'name': location.name,
                    'latitude': location.latitude,
                    'longitude': location.longitude,
                    'distance_km': round(distance, 2)
                })
        
        return Response(locations)


class RiskZoneViewSet(viewsets.ModelViewSet):
    queryset = RiskZone.objects.all()
    serializer_class = RiskZoneSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['risk_type', 'risk_level', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['risk_level', 'confidence_score', 'created_at']
    ordering = ['-risk_level', '-confidence_score']
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """Retourne seulement les zones de risque actives"""
        queryset = self.get_queryset().filter(is_active=True)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_type(self, request):
        """Filtre par type de risque"""
        risk_type = request.query_params.get('type')
        if risk_type:
            queryset = self.get_queryset().filter(risk_type=risk_type)
            serializer = self.get_serializer(queryset, many=True)
            return Response(serializer.data)
        return Response({'error': 'Paramètre type requis'}, status=400)


class DataSourceViewSet(viewsets.ModelViewSet):
    queryset = DataSource.objects.all()
    serializer_class = DataSourceSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['source_type', 'is_active']
    search_fields = ['name']
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]


class EnvironmentalDataViewSet(viewsets.ModelViewSet):
    queryset = EnvironmentalData.objects.select_related('location', 'source').all()
    serializer_class = EnvironmentalDataSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['source', 'location', 'data_type']
    search_fields = ['data_type']
    ordering_fields = ['timestamp', 'value']
    ordering = ['-timestamp']
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    @action(detail=False, methods=['get'])
    def latest(self, request):
        """Retourne les dernières données pour chaque type"""
        data_type = request.query_params.get('type')
        location_id = request.query_params.get('location')
        
        queryset = self.get_queryset()
        if data_type:
            queryset = queryset.filter(data_type=data_type)
        if location_id:
            queryset = queryset.filter(location_id=location_id)
        
        # Grouper par type et location, prendre le plus récent
        latest_data = {}
        for data in queryset.order_by('data_type', 'location', '-timestamp'):
            key = f"{data.data_type}_{data.location_id}"
            if key not in latest_data:
                latest_data[key] = data
        
        serializer = self.get_serializer(list(latest_data.values()), many=True)
        return Response(serializer.data)