from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class Location(models.Model):
    """Modèle pour stocker les informations géographiques"""
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    country = models.CharField(max_length=100, blank=True)
    region = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return f"{self.name} ({self.country})"


class RiskZone(models.Model):
    """Zone géographique avec un niveau de risque"""
    RISK_LEVELS = [
        ('low', 'Faible'),
        ('medium', 'Modéré'),
        ('high', 'Élevé'),
        ('critical', 'Critique'),
    ]
    
    RISK_TYPES = [
        ('flood', 'Inondation'),
        ('fire', 'Incendie'),
        ('drought', 'Sécheresse'),
        ('pollution', 'Pollution'),
        ('earthquake', 'Séisme'),
        ('storm', 'Tempête'),
    ]
    
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    # Pour l'instant, on stocke les coordonnées du centre et un rayon
    center_latitude = models.FloatField()
    center_longitude = models.FloatField()
    radius_km = models.FloatField(default=1.0)  # Rayon en kilomètres
    risk_type = models.CharField(max_length=20, choices=RISK_TYPES)
    risk_level = models.CharField(max_length=20, choices=RISK_LEVELS)
    confidence_score = models.FloatField(default=0.0)  # Score de confiance IA (0-1)
    population_at_risk = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['-risk_level', '-confidence_score']
    
    def __str__(self):
        return f"{self.name} - {self.get_risk_type_display()} ({self.get_risk_level_display()})"


class DataSource(models.Model):
    """Source de données externes (NASA, satellites, etc.)"""
    SOURCE_TYPES = [
        ('nasa_firms', 'NASA FIRMS'),
        ('nasa_power', 'NASA POWER'),
        ('sentinel', 'Sentinel Hub'),
        ('weather', 'Météo locale'),
        ('iot', 'Capteurs IoT'),
    ]
    
    name = models.CharField(max_length=100)
    source_type = models.CharField(max_length=20, choices=SOURCE_TYPES)
    api_url = models.URLField(blank=True)
    is_active = models.BooleanField(default=True)
    last_sync = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return f"{self.name} ({self.get_source_type_display()})"


class EnvironmentalData(models.Model):
    """Données environnementales collectées"""
    source = models.ForeignKey(DataSource, on_delete=models.CASCADE)
    location = models.ForeignKey(Location, on_delete=models.CASCADE)
    data_type = models.CharField(max_length=50)  # temperature, humidity, precipitation, etc.
    value = models.FloatField()
    unit = models.CharField(max_length=20)  # °C, %, mm, etc.
    timestamp = models.DateTimeField(default=timezone.now)
    raw_data = models.JSONField(blank=True, null=True)  # Données brutes
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['location', 'data_type', 'timestamp']),
        ]
    
    def __str__(self):
        return f"{self.location.name} - {self.data_type}: {self.value}{self.unit}"