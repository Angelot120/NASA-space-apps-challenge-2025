from django.db import models
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
import secrets


class ExpiringToken(models.Model):
    """
    Token d'authentification avec expiration automatique
    """
    key = models.CharField(max_length=40, primary_key=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name='expiring_tokens',
        on_delete=models.CASCADE
    )
    created = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    last_used = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Token expirant"
        verbose_name_plural = "Tokens expirants"
    
    def save(self, *args, **kwargs):
        if not self.key:
            self.key = self.generate_key()
        if not self.expires_at:
            self.expires_at = timezone.now() + timedelta(
                hours=getattr(settings, 'TOKEN_EXPIRATION_HOURS', 24)
            )
        return super().save(*args, **kwargs)
    
    @staticmethod
    def generate_key():
        return secrets.token_urlsafe(40)
    
    @property
    def is_expired(self):
        return timezone.now() > self.expires_at
    
    @property
    def expires_in_hours(self):
        if self.is_expired:
            return 0
        delta = self.expires_at - timezone.now()
        return delta.total_seconds() / 3600
    
    @property
    def needs_refresh(self):
        """Vérifie si le token doit être renouvelé"""
        threshold_hours = getattr(settings, 'TOKEN_REFRESH_THRESHOLD_HOURS', 2)
        return self.expires_in_hours <= threshold_hours
    
    def refresh(self):
        """Renouvelle le token"""
        self.key = self.generate_key()
        self.expires_at = timezone.now() + timedelta(
            hours=getattr(settings, 'TOKEN_EXPIRATION_HOURS', 24)
        )
        self.save()
        return self
    
    def __str__(self):
        return f"Token for {self.user.username} (expires: {self.expires_at})"
