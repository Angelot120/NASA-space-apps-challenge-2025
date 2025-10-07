from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LocationViewSet, RiskZoneViewSet, DataSourceViewSet, EnvironmentalDataViewSet
from .auth_views import login, register, logout, user_profile, refresh_token, token_info

router = DefaultRouter()
router.register(r'locations', LocationViewSet)
router.register(r'risk-zones', RiskZoneViewSet)
router.register(r'data-sources', DataSourceViewSet)
router.register(r'environmental-data', EnvironmentalDataViewSet)

urlpatterns = [
    path('', include(router.urls)),
    # Auth endpoints
    path('auth/login/', login, name='login'),
    path('auth/register/', register, name='register'),
    path('auth/logout/', logout, name='logout'),
    path('auth/refresh/', refresh_token, name='refresh_token'),
    path('auth/token-info/', token_info, name='token_info'),
    path('auth/profile/', user_profile, name='user_profile'),
]