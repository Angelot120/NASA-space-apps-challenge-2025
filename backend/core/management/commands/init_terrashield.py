from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from core.models import Location, DataSource
from guardians.models import Guardian
from alerts.models import AlertTemplate
from alerts.services import NotificationService


class Command(BaseCommand):
    help = 'Initialise TerraShield AI avec des données de base'

    def handle(self, *args, **options):
        self.stdout.write('Initialisation de TerraShield AI...')
        
        # Créer des localisations de base pour le Togo
        self.create_locations()
        
        # Créer des sources de données
        self.create_data_sources()
        
        # Créer des templates d'alertes
        self.create_alert_templates()
        
        # Créer un Guardian de test
        self.create_test_guardian()
        
        self.stdout.write(
            self.style.SUCCESS('TerraShield AI initialisé avec succès!')
        )

    def create_locations(self):
        """Crée des localisations de base pour le Togo"""
        locations_data = [
            {
                'name': 'Lomé',
                'latitude': 6.1375,
                'longitude': 1.2123,
                'country': 'Togo',
                'region': 'Maritime',
                'description': 'Capitale du Togo'
            },
            {
                'name': 'Kara',
                'latitude': 9.5511,
                'longitude': 1.1861,
                'country': 'Togo',
                'region': 'Kara',
                'description': 'Ville du nord du Togo'
            },
            {
                'name': 'Sokodé',
                'latitude': 8.9833,
                'longitude': 1.1333,
                'country': 'Togo',
                'region': 'Centrale',
                'description': 'Ville du centre du Togo'
            },
            {
                'name': 'Kpalimé',
                'latitude': 6.9000,
                'longitude': 0.6333,
                'country': 'Togo',
                'region': 'Plateaux',
                'description': 'Ville des plateaux du Togo'
            },
            {
                'name': 'Atakpamé',
                'latitude': 7.5333,
                'longitude': 1.1333,
                'country': 'Togo',
                'region': 'Plateaux',
                'description': 'Ville des plateaux du Togo'
            }
        ]
        
        for loc_data in locations_data:
            location, created = Location.objects.get_or_create(
                name=loc_data['name'],
                defaults=loc_data
            )
            if created:
                self.stdout.write(f'  ✓ Localisation créée: {location.name}')
            else:
                self.stdout.write(f'  - Localisation existante: {location.name}')

    def create_data_sources(self):
        """Crée les sources de données"""
        sources_data = [
            {
                'name': 'NASA FIRMS',
                'source_type': 'nasa_firms',
                'api_url': 'https://firms.modaps.eosdis.nasa.gov/api',
                'is_active': True
            },
            {
                'name': 'NASA POWER',
                'source_type': 'nasa_power',
                'api_url': 'https://power.larc.nasa.gov/api',
                'is_active': True
            },
            {
                'name': 'Météo Locale',
                'source_type': 'weather',
                'api_url': '',
                'is_active': True
            }
        ]
        
        for source_data in sources_data:
            source, created = DataSource.objects.get_or_create(
                name=source_data['name'],
                defaults=source_data
            )
            if created:
                self.stdout.write(f'  ✓ Source créée: {source.name}')
            else:
                self.stdout.write(f'  - Source existante: {source.name}')

    def create_alert_templates(self):
        """Crée les templates d'alertes"""
        service = NotificationService()
        
        templates = [
            ('fire', 'high', 'whatsapp'),
            ('fire', 'high', 'sms'),
            ('flood', 'high', 'whatsapp'),
            ('flood', 'high', 'sms'),
            ('drought', 'medium', 'whatsapp'),
            ('pollution', 'medium', 'whatsapp'),
        ]
        
        for alert_type, alert_level, channel in templates:
            service.create_alert_template(alert_type, alert_level, channel)
            self.stdout.write(f'  ✓ Template créé: {alert_type}_{alert_level}_{channel}')

    def create_test_guardian(self):
        """Crée un Guardian de test"""
        # Créer un utilisateur de test
        user, created = User.objects.get_or_create(
            username='guardian_test',
            defaults={
                'email': 'guardian@terrashield.ai',
                'first_name': 'Test',
                'last_name': 'Guardian'
            }
        )
        
        if created:
            user.set_password('password123')
            user.save()
            self.stdout.write('  ✓ Utilisateur Guardian créé')
        
        # Créer le profil Guardian
        guardian, created = Guardian.objects.get_or_create(
            user=user,
            defaults={
                'guardian_type': 'volunteer',
                'phone_number': '+22890123456',
                'whatsapp_number': '+22890123456',
                'coverage_latitude': 6.1375,  # Lomé
                'coverage_longitude': 1.2123,
                'coverage_radius_km': 50.0,
                'status': 'active'
            }
        )
        
        if created:
            self.stdout.write('  ✓ Guardian de test créé')
        else:
            self.stdout.write('  - Guardian de test existant')
