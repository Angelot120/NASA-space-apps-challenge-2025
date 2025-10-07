#!/usr/bin/env python
"""
Script pour démarrer les tâches Celery et récupérer les données NASA
"""

import os
import sys
import django
from datetime import datetime

# Configuration Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from ai.tasks import fetch_nasa_firms_data, fetch_weather_data, assess_environmental_risks
from celery import Celery

def run_nasa_tasks():
    """Exécuter les tâches NASA manuellement"""
    print("🚀 Démarrage des tâches NASA...")
    
    try:
        # Tâche 1: Récupérer les données FIRMS
        print("🔥 Récupération des données FIRMS...")
        result1 = fetch_nasa_firms_data.delay()
        print(f"Tâche FIRMS lancée: {result1.id}")
        
        # Tâche 2: Récupérer les données météo
        print("🌤️ Récupération des données météo...")
        result2 = fetch_weather_data.delay()
        print(f"Tâche météo lancée: {result2.id}")
        
        # Tâche 3: Évaluer les risques
        print("⚠️ Évaluation des risques...")
        result3 = assess_environmental_risks.delay()
        print(f"Tâche risques lancée: {result3.id}")
        
        print("\n✅ Toutes les tâches ont été lancées!")
        print("Vérifiez les résultats dans le dashboard TerraShield AI")
        
    except Exception as e:
        print(f"❌ Erreur lors du lancement des tâches: {e}")

def check_celery_status():
    """Vérifier le statut de Celery"""
    print("🔍 Vérification du statut Celery...")
    
    try:
        from celery import current_app
        inspect = current_app.control.inspect()
        
        # Vérifier les workers actifs
        active_workers = inspect.active()
        if active_workers:
            print(f"Workers actifs: {list(active_workers.keys())}")
        else:
            print("⚠️ Aucun worker Celery actif détecté")
            print("Démarrez Celery avec: celery -A backend worker --loglevel=info")
        
        # Vérifier les tâches enregistrées
        registered_tasks = inspect.registered()
        if registered_tasks:
            print(f"Tâches enregistrées: {len(registered_tasks)}")
            for worker, tasks in registered_tasks.items():
                print(f"  {worker}: {len(tasks)} tâches")
        
    except Exception as e:
        print(f"❌ Erreur lors de la vérification Celery: {e}")

def main():
    """Fonction principale"""
    print("🌍 TerraShield AI - Récupération des données NASA")
    print("=" * 50)
    
    # Vérifier le statut Celery
    check_celery_status()
    
    # Lancer les tâches
    run_nasa_tasks()
    
    print("\n📋 Instructions pour démarrer Celery:")
    print("1. Ouvrez un terminal dans le dossier backend/")
    print("2. Activez l'environnement virtuel: .\\env\\Scripts\\activate")
    print("3. Démarrez Celery: celery -A backend worker --loglevel=info")
    print("4. Dans un autre terminal, démarrez Celery Beat: celery -A backend beat --loglevel=info")

if __name__ == "__main__":
    main()
