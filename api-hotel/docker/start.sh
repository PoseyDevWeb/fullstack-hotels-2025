#!/bin/sh

# Script de démarrage pour l'API Laravel

set -e

echo "🚀 Démarrage de l'API Laravel..."

# Attendre que la base de données soit prête
echo "⏳ Attente de la base de données..."
until php artisan migrate:status > /dev/null 2>&1; do
    echo "Base de données non disponible, attente..."
    sleep 2
done

echo "✅ Base de données disponible"

# Vérifier et exécuter les migrations si nécessaire
echo "🔄 Vérification des migrations..."
php artisan migrate --force
php artisan db:seed --force

# Création du lien symbolique storage/public → public/storage
php artisan storage:link

# Nettoyer les caches si en mode développement
if [ "$APP_ENV" = "local" ]; then
    echo "🧹 Nettoyage des caches (mode développement)..."
    php artisan config:clear
    php artisan route:clear
    php artisan view:clear
    php artisan cache:clear
fi

# Démarrer le serveur PHP
echo "🌟 Démarrage du serveur PHP-FPM..."
php-fpm
