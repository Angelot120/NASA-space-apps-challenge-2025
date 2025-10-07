from django.db import models
from django.utils import timezone
from core.models import Location, RiskZone, EnvironmentalData


class AIModel(models.Model):
    """Modèles d'IA utilisés pour les prédictions"""
    MODEL_TYPES = [
        ('classification', 'Classification'),
        ('regression', 'Régression'),
        ('segmentation', 'Segmentation'),
        ('time_series', 'Série temporelle'),
        ('anomaly_detection', 'Détection d\'anomalies'),
    ]
    
    TASK_TYPES = [
        ('fire_detection', 'Détection d\'incendie'),
        ('flood_prediction', 'Prédiction d\'inondation'),
        ('drought_analysis', 'Analyse de sécheresse'),
        ('pollution_monitoring', 'Surveillance de pollution'),
        ('risk_assessment', 'Évaluation des risques'),
    ]
    
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    model_type = models.CharField(max_length=20, choices=MODEL_TYPES)
    task_type = models.CharField(max_length=20, choices=TASK_TYPES)
    
    # Fichiers du modèle
    model_file = models.FileField(upload_to='ai_models/', null=True, blank=True)
    config_file = models.FileField(upload_to='ai_models/configs/', null=True, blank=True)
    
    # Métadonnées du modèle
    version = models.CharField(max_length=20, default='1.0.0')
    accuracy = models.FloatField(null=True, blank=True)  # Précision du modèle
    training_date = models.DateTimeField(null=True, blank=True)
    last_updated = models.DateTimeField(auto_now=True)
    
    # Configuration
    input_features = models.JSONField(blank=True, null=True)  # Features d'entrée
    output_classes = models.JSONField(blank=True, null=True)  # Classes de sortie
    hyperparameters = models.JSONField(blank=True, null=True)  # Hyperparamètres
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} v{self.version} - {self.get_task_type_display()}"


class Prediction(models.Model):
    """Prédictions générées par l'IA"""
    PREDICTION_TYPES = [
        ('fire_risk', 'Risque d\'incendie'),
        ('flood_risk', 'Risque d\'inondation'),
        ('drought_risk', 'Risque de sécheresse'),
        ('pollution_level', 'Niveau de pollution'),
        ('general_risk', 'Risque général'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('processing', 'En cours'),
        ('completed', 'Terminée'),
        ('failed', 'Échouée'),
    ]
    
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE)
    prediction_type = models.CharField(max_length=20, choices=PREDICTION_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Géolocalisation
    location = models.ForeignKey(Location, on_delete=models.CASCADE, null=True, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    
    # Résultats de la prédiction
    confidence_score = models.FloatField(default=0.0)  # Score de confiance (0-1)
    risk_level = models.CharField(max_length=20, choices=RiskZone.RISK_LEVELS, blank=True)
    probability = models.FloatField(null=True, blank=True)  # Probabilité d'occurrence
    
    # Données d'entrée et de sortie
    input_data = models.JSONField(blank=True, null=True)  # Données d'entrée
    output_data = models.JSONField(blank=True, null=True)  # Résultats détaillés
    explanation = models.TextField(blank=True)  # Explication de la prédiction
    
    # Métadonnées
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    processing_time = models.FloatField(null=True, blank=True)  # Temps de traitement en secondes
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['prediction_type', 'status']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.get_prediction_type_display()} - {self.location or 'Point'} ({self.get_status_display()})"


class ModelTraining(models.Model):
    """Historique des entraînements de modèles"""
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('training', 'En cours'),
        ('completed', 'Terminé'),
        ('failed', 'Échoué'),
    ]
    
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE, related_name='trainings')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Configuration de l'entraînement
    training_data_size = models.IntegerField(null=True, blank=True)
    validation_data_size = models.IntegerField(null=True, blank=True)
    epochs = models.IntegerField(null=True, blank=True)
    batch_size = models.IntegerField(null=True, blank=True)
    learning_rate = models.FloatField(null=True, blank=True)
    
    # Résultats
    final_accuracy = models.FloatField(null=True, blank=True)
    final_loss = models.FloatField(null=True, blank=True)
    validation_accuracy = models.FloatField(null=True, blank=True)
    validation_loss = models.FloatField(null=True, blank=True)
    
    # Logs et métriques
    training_logs = models.JSONField(blank=True, null=True)
    metrics = models.JSONField(blank=True, null=True)
    
    # Métadonnées
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    duration = models.FloatField(null=True, blank=True)  # Durée en secondes
    error_message = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.model.name} - Training {self.id} ({self.get_status_display()})"


class DataProcessingJob(models.Model):
    """Tâches de traitement de données pour l'IA"""
    JOB_TYPES = [
        ('data_collection', 'Collecte de données'),
        ('data_preprocessing', 'Préprocessing'),
        ('feature_extraction', 'Extraction de features'),
        ('model_inference', 'Inférence de modèle'),
        ('data_validation', 'Validation de données'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('running', 'En cours'),
        ('completed', 'Terminé'),
        ('failed', 'Échoué'),
        ('cancelled', 'Annulé'),
    ]
    
    job_type = models.CharField(max_length=20, choices=JOB_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Configuration
    parameters = models.JSONField(blank=True, null=True)
    input_data = models.JSONField(blank=True, null=True)
    output_data = models.JSONField(blank=True, null=True)
    
    # Résultats
    progress = models.FloatField(default=0.0)  # Progression (0-1)
    result_summary = models.TextField(blank=True)
    error_message = models.TextField(blank=True)
    
    # Métadonnées
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    duration = models.FloatField(null=True, blank=True)  # Durée en secondes
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_job_type_display()} - {self.id} ({self.get_status_display()})"