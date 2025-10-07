from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from .models import AIModel, Prediction, ModelTraining, DataProcessingJob
from .serializers import AIModelSerializer, PredictionSerializer, ModelTrainingSerializer, DataProcessingJobSerializer


class AIModelViewSet(viewsets.ModelViewSet):
    queryset = AIModel.objects.all()
    serializer_class = AIModelSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['model_type', 'task_type', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'accuracy', 'last_updated']
    ordering = ['-last_updated']
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """Retourne seulement les modèles actifs"""
        queryset = self.get_queryset().filter(is_active=True)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def predict(self, request, pk=None):
        """Effectue une prédiction avec le modèle"""
        model = self.get_object()
        input_data = request.data.get('input_data')
        
        if not input_data:
            return Response({'error': 'input_data requis'}, status=400)
        
        # Ici on appellerait le service d'IA pour faire la prédiction
        # Pour l'instant, on simule une prédiction
        prediction_data = {
            'model_id': model.id,
            'input_data': input_data,
            'confidence_score': 0.85,  # Simulation
            'prediction_type': model.task_type,
            'status': 'completed'
        }
        
        return Response(prediction_data)


class PredictionViewSet(viewsets.ModelViewSet):
    queryset = Prediction.objects.all()
    serializer_class = PredictionSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['model', 'prediction_type', 'status', 'location']
    search_fields = ['explanation']
    ordering_fields = ['created_at', 'confidence_score', 'probability']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def latest(self, request):
        """Retourne les dernières prédictions"""
        limit = request.query_params.get('limit', 10)
        try:
            limit = int(limit)
        except ValueError:
            limit = 10
        
        queryset = self.get_queryset()[:limit]
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_location(self, request):
        """Filtre les prédictions par localisation"""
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
        
        # Recherche simple par distance
        predictions = []
        for prediction in self.get_queryset():
            if prediction.latitude and prediction.longitude:
                import math
                distance = math.sqrt((prediction.latitude - lat)**2 + (prediction.longitude - lng)**2) * 111
                if distance <= radius:
                    predictions.append(prediction)
        
        serializer = self.get_serializer(predictions, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def retrain(self, request, pk=None):
        """Relance l'entraînement du modèle associé"""
        prediction = self.get_object()
        model = prediction.model
        
        # Créer une nouvelle tâche d'entraînement
        training = ModelTraining.objects.create(
            model=model,
            status='pending'
        )
        
        return Response({
            'message': 'Entraînement lancé',
            'training_id': training.id
        })


class ModelTrainingViewSet(viewsets.ModelViewSet):
    queryset = ModelTraining.objects.all()
    serializer_class = ModelTrainingSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['model', 'status']
    search_fields = ['model__name']
    ordering_fields = ['created_at', 'final_accuracy', 'duration']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def running(self, request):
        """Retourne les entraînements en cours"""
        queryset = self.get_queryset().filter(status='training')
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        """Démarre un entraînement"""
        training = self.get_object()
        if training.status != 'pending':
            return Response({'error': 'Entraînement déjà démarré ou terminé'}, status=400)
        
        training.status = 'training'
        from django.utils import timezone
        training.started_at = timezone.now()
        training.save()
        
        return Response({'message': 'Entraînement démarré'})
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Annule un entraînement"""
        training = self.get_object()
        if training.status not in ['pending', 'training']:
            return Response({'error': 'Entraînement non annulable'}, status=400)
        
        training.status = 'cancelled'
        training.save()
        
        return Response({'message': 'Entraînement annulé'})


class DataProcessingJobViewSet(viewsets.ModelViewSet):
    queryset = DataProcessingJob.objects.all()
    serializer_class = DataProcessingJobSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['job_type', 'status']
    search_fields = ['result_summary']
    ordering_fields = ['created_at', 'duration', 'progress']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def running(self, request):
        """Retourne les tâches en cours"""
        queryset = self.get_queryset().filter(status='running')
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        """Démarre une tâche"""
        job = self.get_object()
        if job.status != 'pending':
            return Response({'error': 'Tâche déjà démarrée ou terminée'}, status=400)
        
        job.status = 'running'
        from django.utils import timezone
        job.started_at = timezone.now()
        job.save()
        
        return Response({'message': 'Tâche démarrée'})
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Annule une tâche"""
        job = self.get_object()
        if job.status not in ['pending', 'running']:
            return Response({'error': 'Tâche non annulable'}, status=400)
        
        job.status = 'cancelled'
        job.save()
        
        return Response({'message': 'Tâche annulée'})