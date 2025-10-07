from rest_framework import serializers
from .models import Guardian, GuardianFeedback, GuardianNotification, GuardianZone
from alerts.serializers import AlertSerializer


class GuardianSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = Guardian
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at', 'last_active']


class GuardianFeedbackSerializer(serializers.ModelSerializer):
    alert_data = AlertSerializer(source='alert', read_only=True)
    guardian_name = serializers.CharField(source='guardian.user.get_full_name', read_only=True)
    
    class Meta:
        model = GuardianFeedback
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class GuardianNotificationSerializer(serializers.ModelSerializer):
    alert_data = AlertSerializer(source='alert', read_only=True)
    
    class Meta:
        model = GuardianNotification
        fields = '__all__'
        read_only_fields = ['created_at']


class GuardianZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuardianZone
        fields = '__all__'
        read_only_fields = ['created_at']
