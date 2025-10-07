from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import GuardianViewSet, GuardianFeedbackViewSet, GuardianNotificationViewSet, GuardianZoneViewSet

router = DefaultRouter()
router.register(r'guardians', GuardianViewSet)
router.register(r'feedbacks', GuardianFeedbackViewSet)
router.register(r'notifications', GuardianNotificationViewSet)
router.register(r'zones', GuardianZoneViewSet)

urlpatterns = [
    path('', include(router.urls)),
]