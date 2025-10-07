import logging
from django.conf import settings
from django.utils import timezone
from .models import Alert, AlertTemplate, AlertRecipient
from guardians.models import Guardian, GuardianNotification
import requests
import json

logger = logging.getLogger(__name__)


class NotificationService:
    """Service pour l'envoi de notifications"""
    
    def __init__(self):
        self.twilio_account_sid = settings.TERRASHIELD_AI.get('TWILIO_ACCOUNT_SID')
        self.twilio_auth_token = settings.TERRASHIELD_AI.get('TWILIO_AUTH_TOKEN')
        self.twilio_whatsapp_number = settings.TERRASHIELD_AI.get('TWILIO_WHATSAPP_NUMBER')
    
    def send_alert_notifications(self, alert):
        """Envoie les notifications pour une alerte"""
        try:
            # Récupérer les destinataires
            recipients = self._get_alert_recipients(alert)
            
            for recipient in recipients:
                self._send_notification(alert, recipient)
            
            # Mettre à jour le statut de l'alerte
            alert.status = 'sent'
            alert.sent_at = timezone.now()
            alert.save()
            
            logger.info(f"Notifications envoyées pour l'alerte {alert.id}")
            return True
            
        except Exception as e:
            logger.error(f"Erreur lors de l'envoi des notifications: {e}")
            return False
    
    def _get_alert_recipients(self, alert):
        """Récupère les destinataires pour une alerte"""
        recipients = []
        
        # Guardians proches de l'alerte
        if alert.latitude and alert.longitude:
            nearby_guardians = self._get_nearby_guardians(
                alert.latitude, 
                alert.longitude, 
                radius_km=50
            )
            
            for guardian in nearby_guardians:
                if guardian.phone_number:
                    recipients.append({
                        'type': 'guardian',
                        'user': guardian.user,
                        'contact': guardian.phone_number,
                        'channel': 'whatsapp' if guardian.whatsapp_number else 'sms'
                    })
        
        return recipients
    
    def _get_nearby_guardians(self, latitude, longitude, radius_km=50):
        """Récupère les Guardians proches d'un point"""
        guardians = []
        
        for guardian in Guardian.objects.filter(status='active'):
            if guardian.coverage_latitude and guardian.coverage_longitude:
                distance = self._calculate_distance(
                    latitude, longitude,
                    guardian.coverage_latitude, guardian.coverage_longitude
                )
                
                if distance <= radius_km:
                    guardians.append(guardian)
        
        return guardians
    
    def _calculate_distance(self, lat1, lon1, lat2, lon2):
        """Calcule la distance entre deux points (en km)"""
        import math
        
        # Formule de Haversine
        R = 6371  # Rayon de la Terre en km
        
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        
        a = (math.sin(dlat/2) * math.sin(dlat/2) +
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
             math.sin(dlon/2) * math.sin(dlon/2))
        
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        distance = R * c
        
        return distance
    
    def _send_notification(self, alert, recipient):
        """Envoie une notification à un destinataire"""
        try:
            if recipient['channel'] == 'whatsapp':
                self._send_whatsapp(alert, recipient)
            elif recipient['channel'] == 'sms':
                self._send_sms(alert, recipient)
            elif recipient['channel'] == 'email':
                self._send_email(alert, recipient)
            
            # Créer un enregistrement de notification
            GuardianNotification.objects.create(
                guardian=recipient.get('guardian'),
                notification_type='alert',
                channel=recipient['channel'],
                title=alert.title,
                message=alert.message,
                alert=alert,
                sent_at=timezone.now()
            )
            
        except Exception as e:
            logger.error(f"Erreur lors de l'envoi de notification: {e}")
    
    def _send_whatsapp(self, alert, recipient):
        """Envoie un message WhatsApp via Twilio"""
        if not self.twilio_account_sid or not self.twilio_auth_token:
            logger.warning("Twilio non configuré, simulation d'envoi WhatsApp")
            return
        
        try:
            url = f"https://api.twilio.com/2010-04-01/Accounts/{self.twilio_account_sid}/Messages.json"
            
            data = {
                'From': f"whatsapp:{self.twilio_whatsapp_number}",
                'To': f"whatsapp:{recipient['contact']}",
                'Body': f"🚨 {alert.title}\n\n{alert.message}\n\nConfiance: {alert.confidence_score*100:.1f}%"
            }
            
            response = requests.post(
                url,
                data=data,
                auth=(self.twilio_account_sid, self.twilio_auth_token),
                timeout=30
            )
            
            response.raise_for_status()
            logger.info(f"WhatsApp envoyé à {recipient['contact']}")
            
        except Exception as e:
            logger.error(f"Erreur envoi WhatsApp: {e}")
    
    def _send_sms(self, alert, recipient):
        """Envoie un SMS via Twilio"""
        if not self.twilio_account_sid or not self.twilio_auth_token:
            logger.warning("Twilio non configuré, simulation d'envoi SMS")
            return
        
        try:
            url = f"https://api.twilio.com/2010-04-01/Accounts/{self.twilio_account_sid}/Messages.json"
            
            data = {
                'From': '+1234567890',  # Numéro Twilio
                'To': recipient['contact'],
                'Body': f"ALERTE: {alert.title} - {alert.message}"
            }
            
            response = requests.post(
                url,
                data=data,
                auth=(self.twilio_account_sid, self.twilio_auth_token),
                timeout=30
            )
            
            response.raise_for_status()
            logger.info(f"SMS envoyé à {recipient['contact']}")
            
        except Exception as e:
            logger.error(f"Erreur envoi SMS: {e}")
    
    def _send_email(self, alert, recipient):
        """Envoie un email (simulation)"""
        logger.info(f"Email envoyé à {recipient['contact']}: {alert.title}")
    
    def create_alert_template(self, alert_type, alert_level, channel):
        """Crée un template d'alerte"""
        templates = {
            ('fire', 'high', 'whatsapp'): {
                'subject_template': '🔥 Alerte Incendie',
                'message_template': '🚨 ALERTE INCENDIE 🚨\n\n{title}\n\n{message}\n\n📍 Localisation: {location}\n⏰ {timestamp}\n\nConfiance: {confidence}%\n\nRestez en sécurité!'
            },
            ('flood', 'high', 'whatsapp'): {
                'subject_template': '🌊 Alerte Inondation',
                'message_template': '🚨 ALERTE INONDATION 🚨\n\n{title}\n\n{message}\n\n📍 Localisation: {location}\n⏰ {timestamp}\n\nConfiance: {confidence}%\n\nÉvitez les zones inondables!'
            },
            ('fire', 'high', 'sms'): {
                'subject_template': 'Alerte Incendie',
                'message_template': 'ALERTE INCENDIE - {title} - {message} - Confiance: {confidence}%'
            },
            ('flood', 'high', 'sms'): {
                'subject_template': 'Alerte Inondation',
                'message_template': 'ALERTE INONDATION - {title} - {message} - Confiance: {confidence}%'
            }
        }
        
        template_data = templates.get((alert_type, alert_level, channel))
        if template_data:
            AlertTemplate.objects.get_or_create(
                alert_type=alert_type,
                alert_level=alert_level,
                channel=channel,
                defaults={
                    'name': f"{alert_type}_{alert_level}_{channel}",
                    **template_data
                }
            )
