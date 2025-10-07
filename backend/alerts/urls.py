from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AlertViewSet, AlertRecipientViewSet, AlertTemplateViewSet

router = DefaultRouter()
router.register(r'alerts', AlertViewSet)
router.register(r'recipients', AlertRecipientViewSet)
router.register(r'templates', AlertTemplateViewSet)

urlpatterns = [
    path('', include(router.urls)),
]