from django.core.management.base import BaseCommand
from django.utils import timezone
from core.token_models import ExpiringToken


class Command(BaseCommand):
    help = 'Nettoie les tokens d\'authentification expirés'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Affiche les tokens qui seraient supprimés sans les supprimer',
        )

    def handle(self, *args, **options):
        now = timezone.now()
        expired_tokens = ExpiringToken.objects.filter(expires_at__lt=now)
        
        count = expired_tokens.count()
        
        if options['dry_run']:
            self.stdout.write(
                self.style.WARNING(f'Mode simulation: {count} tokens expirés seraient supprimés')
            )
            for token in expired_tokens:
                self.stdout.write(f'  - Token {token.key[:10]}... pour {token.user.username}')
        else:
            if count > 0:
                expired_tokens.delete()
                self.stdout.write(
                    self.style.SUCCESS(f'{count} tokens expirés supprimés avec succès')
                )
            else:
                self.stdout.write(
                    self.style.SUCCESS('Aucun token expiré trouvé')
                )
