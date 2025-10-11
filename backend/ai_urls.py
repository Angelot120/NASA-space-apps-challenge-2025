"""
URLs pour l'API d'intelligence artificielle
"""

from django.urls import path
import ai_views

urlpatterns = [
    # Modèles IA
    path('models/', ai_views.get_models, name='ai_models'),
    path('models/<int:model_id>/', ai_views.get_model, name='ai_model_detail'),
    path('models/active/', ai_views.get_active_models, name='ai_active_models'),
    path('models/<int:model_id>/predict/', ai_views.predict_with_model, name='ai_predict'),
    
    # Prédictions
    path('predictions/', ai_views.get_predictions, name='ai_predictions'),
    path('predictions/<int:prediction_id>/', ai_views.get_prediction, name='ai_prediction_detail'),
    path('predictions/latest/', ai_views.get_latest_predictions, name='ai_latest_predictions'),
    path('predictions/by_location/', ai_views.get_predictions_by_location, name='ai_predictions_by_location'),
    
    # Entraînements
    path('trainings/', ai_views.get_trainings, name='ai_trainings'),
    path('trainings/<int:training_id>/start/', ai_views.start_training, name='ai_start_training'),
    path('trainings/<int:training_id>/cancel/', ai_views.cancel_training, name='ai_cancel_training'),
]
