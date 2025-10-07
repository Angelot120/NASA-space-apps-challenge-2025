from django.core.management.base import BaseCommand
from django.utils import timezone
from core.token_models import ExpiringToken
from django.conf import settings


class Command(BaseCommand):
    help = 'Nettoie les tokens d\'authentification expirés et affiche les statistiques'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Affiche les tokens qui seraient supprimés sans les supprimer',
        )
        parser.add_argument(
            '--stats',
            action='store_true',
            help='Affiche les statistiques des tokens',
        )

    def handle(self, *args, **options):
        now = timezone.now()
        
        # Statistiques générales
        total_tokens = ExpiringToken.objects.count()
        expired_tokens = ExpiringToken.objects.filter(expires_at__lt=now)
        active_tokens = ExpiringToken.objects.filter(expires_at__gte=now)
        
        if options['stats']:
            self.stdout.write(
                self.style.SUCCESS('📊 Statistiques des tokens d\'authentification')
            )
            self.stdout.write(f'  Total des tokens: {total_tokens}')
            self.stdout.write(f'  Tokens actifs: {active_tokens.count()}')
            self.stdout.write(f'  Tokens expirés: {expired_tokens.count()}')
            
            # Tokens proches de l'expiration
            threshold_hours = getattr(settings, 'TOKEN_REFRESH_THRESHOLD_HOURS', 24)
            threshold_time = now + timezone.timedelta(hours=threshold_hours)
            tokens_needing_refresh = active_tokens.filter(expires_at__lte=threshold_time)
            
            self.stdout.write(f'  Tokens nécessitant un renouvellement: {tokens_needing_refresh.count()}')
            
            # Durée de vie configurée
            expiration_hours = getattr(settings, 'TOKEN_EXPIRATION_HOURS', 720)
            self.stdout.write(f'  Durée de vie configurée: {expiration_hours} heures ({expiration_hours/24:.1f} jours)')
            
            return
        
        # Nettoyage des tokens expirés
        count = expired_tokens.count()
        
        if options['dry_run']:
            self.stdout.write(
                self.style.WARNING(f'Mode simulation: {count} tokens expirés seraient supprimés')
            )
            for token in expired_tokens[:10]:  # Limiter l'affichage
                hours_expired = (now - token.expires_at).total_seconds() / 3600
                self.stdout.write(f'  - Token {token.key[:10]}... pour {token.user.username} (expiré depuis {hours_expired:.1f}h)')
            
            if count > 10:
                self.stdout.write(f'  ... et {count - 10} autres tokens')
        else:
            if count > 0:
                expired_tokens.delete()
                self.stdout.write(
                    self.style.SUCCESS(f'✅ {count} tokens expirés supprimés avec succès')
                )
            else:
                self.stdout.write(
                    self.style.SUCCESS('✅ Aucun token expiré trouvé')
                )
