from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AIModelViewSet, PredictionViewSet, ModelTrainingViewSet, DataProcessingJobViewSet
from .nasa_views import (
    trigger_nasa_data_fetch,
    get_nasa_data_status,
    test_nasa_connection,
    get_recent_nasa_data
)

router = DefaultRouter()
router.register(r'models', AIModelViewSet)
router.register(r'predictions', PredictionViewSet)
router.register(r'trainings', ModelTrainingViewSet)
router.register(r'jobs', DataProcessingJobViewSet)

urlpatterns = [
    path('', include(router.urls)),
    # Endpoints NASA
    path('nasa/trigger/', trigger_nasa_data_fetch, name='trigger_nasa_data'),
    path('nasa/status/', get_nasa_data_status, name='nasa_data_status'),
    path('nasa/test/', test_nasa_connection, name='test_nasa_connection'),
    path('nasa/data/', get_recent_nasa_data, name='recent_nasa_data'),
]
