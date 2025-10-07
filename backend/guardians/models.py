from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from alerts.models import Alert


class Guardian(models.Model):
    """Guardians - volontaires locaux pour valider les alertes"""
    GUARDIAN_TYPES = [
        ('volunteer', 'Volontaire'),
        ('municipal', 'Agent municipal'),
        ('farmer', 'Agriculteur'),
        ('ngo', 'ONG'),
        ('emergency_responder', 'Secouriste'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Actif'),
        ('inactive', 'Inactif'),
        ('suspended', 'Suspendu'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    guardian_type = models.CharField(max_length=20, choices=GUARDIAN_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    
    # Informations de contact
    phone_number = models.CharField(max_length=20, blank=True)
    whatsapp_number = models.CharField(max_length=20, blank=True)
    preferred_language = models.CharField(max_length=10, default='fr')
    
    # Zone de responsabilité
    # Zone de couverture simplifiée (centre + rayon)
    coverage_latitude = models.FloatField(null=True, blank=True)
    coverage_longitude = models.FloatField(null=True, blank=True)
    coverage_radius_km = models.FloatField(default=50.0)
    max_distance_km = models.FloatField(default=50.0)  # Distance max pour recevoir des alertes
    
    # Statistiques
    alerts_received = models.IntegerField(default=0)
    alerts_validated = models.IntegerField(default=0)
    accuracy_score = models.FloatField(default=0.0)  # Score de précision (0-1)
    
    # Métadonnées
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_active = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.get_full_name()} - {self.get_guardian_type_display()}"
    
    @property
    def is_active(self):
        return self.status == 'active' and (
            not self.last_active or 
            timezone.now() - self.last_active < timezone.timedelta(days=30)
        )


class GuardianFeedback(models.Model):
    """Feedback des Guardians sur les alertes"""
    FEEDBACK_TYPES = [
        ('confirmed', 'Confirmée'),
        ('false_positive', 'Faux positif'),
        ('partially_correct', 'Partiellement correcte'),
        ('needs_more_info', 'Besoin de plus d\'informations'),
    ]
    
    alert = models.ForeignKey(Alert, on_delete=models.CASCADE, related_name='guardian_feedbacks')
    guardian = models.ForeignKey(Guardian, on_delete=models.CASCADE, related_name='feedbacks')
    feedback_type = models.CharField(max_length=20, choices=FEEDBACK_TYPES)
    comment = models.TextField(blank=True)
    
    # Données additionnelles
    photos = models.JSONField(blank=True, null=True)  # URLs des photos
    location_accuracy = models.FloatField(null=True, blank=True)  # Précision de la localisation (0-1)
    severity_rating = models.IntegerField(null=True, blank=True)  # Évaluation de la gravité (1-5)
    
    # Géolocalisation du feedback
    feedback_latitude = models.FloatField(null=True, blank=True)
    feedback_longitude = models.FloatField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        unique_together = ['alert', 'guardian']  # Un guardian ne peut donner qu'un feedback par alerte
    
    def __str__(self):
        return f"{self.guardian.user.get_full_name()} - {self.alert.title} ({self.get_feedback_type_display()})"


class GuardianNotification(models.Model):
    """Notifications envoyées aux Guardians"""
    NOTIFICATION_TYPES = [
        ('alert', 'Alerte'),
        ('reminder', 'Rappel'),
        ('update', 'Mise à jour'),
        ('system', 'Système'),
    ]
    
    CHANNEL_TYPES = [
        ('sms', 'SMS'),
        ('whatsapp', 'WhatsApp'),
        ('email', 'Email'),
        ('push', 'Notification push'),
    ]
    
    guardian = models.ForeignKey(Guardian, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPES)
    channel = models.CharField(max_length=20, choices=CHANNEL_TYPES)
    title = models.CharField(max_length=200)
    message = models.TextField()
    
    # Référence à l'alerte si applicable
    alert = models.ForeignKey(Alert, on_delete=models.CASCADE, null=True, blank=True)
    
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
        return f"{self.guardian.user.get_full_name()} - {self.title}"


class GuardianZone(models.Model):
    """Zones de couverture des Guardians"""
    guardian = models.ForeignKey(Guardian, on_delete=models.CASCADE, related_name='zones')
    name = models.CharField(max_length=100)
    center_latitude = models.FloatField()
    center_longitude = models.FloatField()
    radius_km = models.FloatField(default=1.0)
    priority = models.IntegerField(default=1)  # Priorité de la zone (1 = plus haute)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['guardian', 'priority']
    
    def __str__(self):
        return f"{self.guardian.user.get_full_name()} - {self.name}"