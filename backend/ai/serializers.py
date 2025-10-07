from rest_framework import serializers
from .models import AIModel, Prediction, ModelTraining, DataProcessingJob
from core.serializers import LocationSerializer


class AIModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIModel
        fields = '__all__'
        read_only_fields = ['created_at', 'last_updated']


class PredictionSerializer(serializers.ModelSerializer):
    location_data = LocationSerializer(source='location', read_only=True)
    
    class Meta:
        model = Prediction
        fields = '__all__'
        read_only_fields = ['created_at', 'completed_at']


class ModelTrainingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModelTraining
        fields = '__all__'
        read_only_fields = ['created_at']


class DataProcessingJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = DataProcessingJob
        fields = '__all__'
        read_only_fields = ['created_at']
