from rest_framework import serializers
from .models import Location, RiskZone, DataSource, EnvironmentalData


class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = '__all__'


class RiskZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = RiskZone
        fields = '__all__'


class DataSourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = DataSource
        fields = '__all__'


class EnvironmentalDataSerializer(serializers.ModelSerializer):
    location = LocationSerializer(read_only=True)
    source = DataSourceSerializer(read_only=True)
    
    class Meta:
        model = EnvironmentalData
        fields = '__all__'
