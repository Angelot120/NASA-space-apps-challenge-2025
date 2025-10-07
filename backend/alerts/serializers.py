from rest_framework import serializers
from .models import Alert, AlertRecipient, AlertTemplate
from core.serializers import LocationSerializer, RiskZoneSerializer


class AlertSerializer(serializers.ModelSerializer):
    location_data = LocationSerializer(source='location', read_only=True)
    risk_zone_data = RiskZoneSerializer(source='risk_zone', read_only=True)
    
    class Meta:
        model = Alert
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class AlertRecipientSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlertRecipient
        fields = '__all__'
        read_only_fields = ['created_at']


class AlertTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlertTemplate
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']
