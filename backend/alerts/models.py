from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from core.models import RiskZone, Location


class Alert(models.Model):
    """Système d'alertes pour les risques environnementaux"""
    ALERT_LEVELS = [
        ('info', 'Information'),
        ('warning', 'Avertissement'),
        ('danger', 'Danger'),
        ('critical', 'Critique'),
    ]
    
    ALERT_TYPES = [
        ('flood', 'Inondation'),
        ('fire', 'Incendie'),
        ('drought', 'Sécheresse'),
        ('pollution', 'Pollution'),
        ('earthquake', 'Séisme'),
        ('storm', 'Tempête'),
    ]
    
    ALERT_STATUS = [
        ('pending', 'En attente'),
        ('sent', 'Envoyée'),
        ('confirmed', 'Confirmée'),
        ('false_positive', 'Faux positif'),
        ('expired', 'Expirée'),
    ]
    
    title = models.CharField(max_length=200)
    message = models.TextField()
    alert_type = models.CharField(max_length=20, choices=ALERT_TYPES)
    alert_level = models.CharField(max_length=20, choices=ALERT_LEVELS)
    status = models.CharField(max_length=20, choices=ALERT_STATUS, default='pending')
    
    # Géolocalisation
    location = models.ForeignKey(Location, on_delete=models.CASCADE, null=True, blank=True)
    risk_zone = models.ForeignKey(RiskZone, on_delete=models.CASCADE, null=True, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    
    # Données IA
    confidence_score = models.FloatField(default=0.0)  # Score de confiance (0-1)
    ai_explanation = models.TextField(blank=True)  # Explication de l'IA
    raw_data = models.JSONField(blank=True, null=True)  # Données brutes de l'IA
    
    # Métadonnées
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    sent_at = models.DateTimeField(null=True, blank=True)
    
    # Utilisateur qui a créé l'alerte
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['alert_type', 'alert_level', 'status']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.get_alert_level_display()} ({self.get_status_display()})"
    
    @property
    def is_expired(self):
        if self.expires_at:
            return timezone.now() > self.expires_at
        return False


class AlertRecipient(models.Model):
    """Destinataires des alertes"""
    RECIPIENT_TYPES = [
        ('guardian', 'Guardian'),
        ('admin', 'Administrateur'),
        ('public', 'Public'),
        ('emergency_services', 'Services d\'urgence'),
    ]
    
    CHANNEL_TYPES = [
        ('sms', 'SMS'),
        ('whatsapp', 'WhatsApp'),
        ('email', 'Email'),
        ('push', 'Notification push'),
        ('web', 'Interface web'),
    ]
    
    alert = models.ForeignKey(Alert, on_delete=models.CASCADE, related_name='recipients')
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    recipient_type = models.CharField(max_length=20, choices=RECIPIENT_TYPES)
    channel = models.CharField(max_length=20, choices=CHANNEL_TYPES)
    contact_info = models.CharField(max_length=200)  # Numéro de téléphone, email, etc.
    
    # Statut de livraison
    sent_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    read_at = models.DateTimeField(null=True, blank=True)
    failed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.alert.title} -> {self.contact_info} ({self.get_channel_display()})"


class AlertTemplate(models.Model):
    """Templates pour les messages d'alerte"""
    name = models.CharField(max_length=100)
    alert_type = models.CharField(max_length=20, choices=Alert.ALERT_TYPES)
    alert_level = models.CharField(max_length=20, choices=Alert.ALERT_LEVELS)
    channel = models.CharField(max_length=20, choices=AlertRecipient.CHANNEL_TYPES)
    subject_template = models.CharField(max_length=200, blank=True)
    message_template = models.TextField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['alert_type', 'alert_level', 'channel']
        unique_together = ['alert_type', 'alert_level', 'channel']
    
    def __str__(self):
        return f"{self.name} - {self.get_alert_type_display()} ({self.get_channel_display()})"