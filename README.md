# Fullstack Hotels 2025

Application full‑stack de gestion d’hébergements (CRUD Hôtels + Photos) construite avec:
- Backend: Laravel 11 (API REST)
- Frontend: Next.js 15 + React 19 + TypeScript + Chakra UI
- Base de données: PostgreSQL 15
- Conteneurisation: Docker Compose (API, Frontend, DB, Nginx prod‑like)

Objectif: permettre à tout correcteur de cloner, lancer et tester rapidement l’application via Docker, avec une documentation fidèle au code.

## ✅ Prérequis

- Docker Desktop (ou équivalent) et Docker Compose

Tout le reste (PHP, Node, Postgres) est géré par Docker.

## 🚀 Démarrage rapide

### Option 1: Avec Docker (recommandé pour les correcteurs)

1) Cloner le dépôt

```bash
git clone <url-du-repo>
cd test-fullstack-hotels-2025
```

2) Préparer les fichiers d'environnement utilisés par Docker Compose

```bash
# API Laravel
cp api-hotel/.env.docker.example api-hotel/.env.docker

# Frontend Next.js
cp frontend-hotel/.env.docker.example frontend-hotel/.env.docker
```

3) Lancer les services

```bash
docker-compose up -d --build
```

4) Initialiser la base et les assets de l'API (dans le conteneur API)

```bash
# Migrer + seed (base de test/démo)
docker-compose exec api php artisan migrate:fresh --seed

# Lier le stockage public (si nécessaire pour servir les images)
docker-compose exec api php artisan storage:link || true
```

5) Accéder aux applications
- API: http://localhost:8000 (base URL API: `http://localhost:8000/api`)
- Front: http://localhost:3000
- Nginx (prod‑like, reverse proxy simple): http://localhost:80

6) Arrêter les services

```bash
docker-compose down
```

### Option 2: Sans Docker (pour les développeurs)

#### Prérequis locaux

- **PHP 8.2+** avec extensions: `curl`, `dom`, `fileinfo`, `json`, `mbstring`, `openssl`, `pcre`, `tokenizer`, `xml`, `zip`, `gd`
- **Composer** (gestionnaire de dépendances PHP)
- **Node.js 18+** et **npm**
- **PostgreSQL 15+** (ou MySQL 8+)
- **Git**

#### Installation complète

1) Cloner le dépôt

```bash
git clone <url-du-repo>
cd test-fullstack-hotels-2025
```

2) Configuration de l'API Laravel

```bash
cd api-hotel

# Installer les dépendances PHP
composer install

# Configuration de l'environnement
cp .env.example .env

# Générer la clé d'application
php artisan key:generate

# Configurer la base de données dans .env
# DB_CONNECTION=pgsql
# DB_HOST=127.0.0.1
# DB_PORT=5432
# DB_DATABASE=hotels
# DB_USERNAME=your_username
# DB_PASSWORD=your_password

# Créer la base de données PostgreSQL
createdb hotels

# Migrer et peupler la base
php artisan migrate:fresh --seed

# Lier le stockage public pour servir les images
php artisan storage:link
```

3) Configuration du Frontend Next.js

```bash
cd ../frontend-hotel

# Installer les dépendances Node.js
npm install

# Configuration de l'environnement
cp .env.local.example .env.local

# Éditer .env.local pour pointer vers l'API locale
# NEXT_PUBLIC_API_URL=http://localhost:8000
```

4) Lancer les applications

**Terminal 1 - API Laravel:**
```bash
cd api-hotel
php artisan serve --port=8000
```

**Terminal 2 - Frontend Next.js:**
```bash
cd frontend-hotel
npm run dev
```

5) Accéder aux applications
- API: http://localhost:8000 (base URL API: `http://localhost:8000/api`)
- Front: http://localhost:3000

#### Commandes utiles (Makefile pour développement local)

```bash
# Démarrer API + Frontend en arrière-plan
make start-app

# Arrêter API + Frontend
make stop-app

# Lancer seulement l'API (mode dev)
make start-back

# Lancer seulement l'API (mode test)
make start-back-test

# Lancer seulement le Frontend
make start-client

# Migrer la base de test
make migrate-test-db

# Tests complets (lint + unit + e2e)
make all-tests
```

#### Configuration avancée

**Variables d'environnement importantes (.env):**

```bash

# Frontend Next.js (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

#### Tests et qualité de code

```bash
# Tests API Laravel
cd api-hotel
php artisan test

# Linting PHP (Laravel Pint)
composer fix

# Ou utiliser le Makefile
make all-back-test
make all-tests

# Tests Frontend + E2E
cd frontend-hotel
npm run lint
npm run type-check
npm run e2e

# Ou utiliser le Makefile
make all-client-test
make all-tests
```

#### Dépannage développement local

- **Erreur de connexion DB**: Vérifiez que PostgreSQL/MySQL est démarré et que les credentials dans `.env` sont corrects
- **Images ne s'affichent pas**: Vérifiez `php artisan storage:link` et que `storage/app/public` est accessible
- **CORS errors**: Vérifiez `config/cors.php` et que `NEXT_PUBLIC_API_URL` pointe vers le bon port
- **Port déjà utilisé**: Changez le port avec `php artisan serve --port=8001` ou `npm run dev -- -p 3001`

## 🔧 Commandes utiles (Makefile)

Le Makefile expose des raccourcis pour travailler en local ou dans Docker.

- Lancer tous les services Docker: `make docker-up`
- Arrêter les services Docker: `make docker-down`
- Lancer l’API (artisan serve) dans Docker: `make start-back-docker`
- Lancer le Front dans Docker: `make start-client-docker`
- Migrer la DB (Docker): `make migrate-test-db-docker`
- E2E (Docker): `make ci-e2e-docker`

Pour un usage hors Docker (optionnel pour dev local), voir aussi:
- Démarrer API+Front: `make start-app` (API: 8000, Front: 3000)
- Stopper API+Front: `make stop-app`

Toutes les cibles sont visibles dans `Makefile`.

## 🧭 URLs locales et santé

- Santé API: `GET http://localhost:8000/api/health`
- Statistiques API: `GET http://localhost:8000/api/stats`
- Frontend Home: `http://localhost:3000`

Le `docker-compose.yml` expose les ports par défaut:
- DB: `${DB_PORT:-5432}` → 5432
- API: `${API_PORT:-8000}` → 8000
- Front: `${FRONTEND_PORT:-3000}` → 3000
- Nginx: `80` → 80

## 🧱 Architecture et communication

Structure racine:
```
api-hotel/         # API Laravel (REST)
frontend-hotel/    # Front Next.js (App Router)
nginx/             # Conf Nginx prod-like
docker-compose.yml # Orchestration des services
Makefile           # Raccourcis dev/CI
```

Schéma de communication:
- Le Front appelle l’API via `NEXT_PUBLIC_API_URL` (par défaut `http://localhost:8000`).
- L’API sert aussi les images via `/storage/**` (voir `next.config.ts` pour les domaines autorisés: `localhost:8000` et `api:8000`).
- Nginx (optionnel) peut proxyfier le Front et/ou l’API pour un mode prod‑like local.

## 🗄️ Base de données

- PostgreSQL 15 (image: `postgres:15-alpine`)
- Variables (voir `docker-compose.yml` et `api-hotel/.env.docker.example`):
  - `DB_DATABASE` (défaut: `hotels`)
  - `DB_USERNAME` (défaut: `hotels_user`)
  - `DB_PASSWORD` (défaut: `hotels_password`)
- Initialisation: `php artisan migrate:fresh --seed`

## 🔐 Sécurité & pratiques

- Validation stricte des payloads (côté API, règles alignées avec les Requests Laravel)
- CORS configuré pour le Front local (voir `config/cors.php`)
- Stockage local des images (disk `public`), exposition via `/storage` (penser à `storage:link`)
- Rate limiting par IP (60 req/min par défaut)

## 🔎 Pagination, tri, recherche (API)

- Liste des hôtels: `GET /api/v1/hotels`
- Query params:
  - `q` (recherche: nom, ville, pays)
  - `sort` (`name`, `city`, `price_per_night`)
  - `order` (`asc`, `desc`)
  - `per_page`, `page`

Voir la documentation détaillée dans le README de l’API ci‑dessous.

## 📚 Documentation détaillée par application

- **[API Laravel](api-hotel/README.md)** - Documentation complète de l'API REST
- **[Front Next.js](frontend-hotel/README.md)** - Documentation du frontend React

Ces documents couvrent:
- **API** : Endpoints, exemples de réponses, validation, codes d'erreur
- **Frontend** : Architecture, pages, composants, hooks, services API, scripts

Ces documents couvrent:
- Endpoints, exemples de réponses, validation (API)
- Architecture du Front, pages, services API, scripts (Front)

## 🧪 Tests

- Backend (dans Docker): `make ci-back-docker`
- Front + E2E (dans Docker): `make ci-e2e-docker`

## 🆘 Dépannage

- Le Front ne charge pas les images: vérifiez `php artisan storage:link` dans le conteneur API et que `next.config.ts` autorise `localhost:8000`.
- L’API retourne 500 après `docker-compose up`: vérifiez que la DB est healthy (Compose attend la santé DB avant l’API). Regarder `docker logs hotels_api` et `storage/logs/laravel.log`.
- 404 sur `/api/health`: assurez‑vous que l’API écoute sur le port 8000 et que le healthcheck cible `http://localhost:8000/api/health`.

---

Bon lancement et bonne correction !
