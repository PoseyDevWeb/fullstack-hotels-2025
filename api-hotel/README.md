# API Hotels Laravel

API REST Laravel pour la gestion des hôtels et de leurs photos.

## 🚀 Démarrage rapide

```bash
# Installation des dépendances
composer install

# Configuration de l'environnement
# Envirnement dev
cp .env.example .env

# Envirnement test
cp .env.ci.example .env.testing

#environement docker avec Nginx pour Prod-like
cp .env.docker.example .env.docker


#generation Key
php artisan key:generate

# Migration et seeding de la base de données
php artisan migrate --seed

# Démarrage du serveur
php artisan serve
```

L'API sera accessible sur `http://localhost:8000`

## 📋 Base URL

```
http://localhost:8000/api
```

## 🔗 Endpoints disponibles

### Routes générales

| Méthode | URL | Description |
|---------|-----|-------------|
| `GET` | `/health` | Vérification de l'état de l'API |
| `GET` | `/stats` | Statistiques globales |

### Routes des hôtels (v1)

| Méthode | URL | Description |
|---------|-----|-------------|
| `GET` | `/v1/hotels` | Liste paginée des hôtels |
| `POST` | `/v1/hotels` | Créer un nouvel hôtel |
| `GET` | `/v1/hotels/{id}` | Détails d'un hôtel |
| `PUT` | `/v1/hotels/{id}` | Modifier un hôtel |
| `DELETE` | `/v1/hotels/{id}` | Supprimer un hôtel |
| `GET` | `/v1/hotels/{hotel}/pictures` | Photos d'un hôtel |

### Routes des photos (v1)

| Méthode | URL | Description |
|---------|-----|-------------|
| `POST` | `/v1/hotels/{hotel}/pictures` | Uploader une photo |
| `PUT` | `/v1/hotels/{hotel}/pictures/{picture}` | Modifier la position d'une photo |
| `DELETE` | `/v1/hotels/{hotel}/pictures/{picture}` | Supprimer une photo |

---

## 📖 Documentation détaillée des endpoints

### 🏥 Gestion des hôtels

#### `GET /api/v1/hotels` - Liste des hôtels

Retourne une liste paginée des hôtels avec possibilité de filtrage et tri.

**Paramètres de requête :**
- `q` (string, optionnel) : Recherche dans nom, ville, pays
- `sort` (string, optionnel) : Champ de tri (`name`, `city`, `price_per_night`)
- `order` (string, optionnel) : Ordre de tri (`asc`, `desc`)
- `per_page` (integer, optionnel) : Nombre d'éléments par page (défaut: 10)
- `page` (integer, optionnel) : Numéro de page

**Exemple de requête :**
```bash
GET /api/v1/hotels?q=paris&sort=price_per_night&order=asc&per_page=5
```

**Réponse (200) :**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Hotel Paris Central",
      "address1": "123 Rue de Rivoli",
      "address2": null,
      "zipcode": "75001",
      "city": "Paris",
      "country": "France",
      "lat": 48.8566,
      "lng": 2.3522,
      "description": "Un hôtel de luxe au cœur de Paris",
      "max_capacity": 150,
      "price_per_night": 250.00,
      "pictures": [
        {
          "id": 1,
          "hotel_id": 1,
          "filepath": "http://localhost:8000/storage/hotels/hotel_1_1.jpg",
          "position": 1
        }
      ],
      "created_at": "2024-01-15T10:30:00.000000Z",
      "updated_at": "2024-01-15T10:30:00.000000Z"
    }
  ],
  "meta": {
    "total": 25,
    "per_page": 10,
    "current_page": 1
  }
}
```

#### `POST /api/v1/hotels` - Créer un hôtel

Crée un nouvel hôtel.

**Body (JSON) :**
```json
{
  "name": "Hotel Example",
  "address1": "123 Main Street",
  "address2": "Suite 100",
  "zipcode": "12345",
  "city": "Example City",
  "country": "Example Country",
  "lat": 40.7128,
  "lng": -74.0060,
  "description": "Description de l'hôtel",
  "max_capacity": 100,
  "price_per_night": 150.00
}
```

**Réponse (201) :**
```json
{
  "id": 2,
  "name": "Hotel Example",
  "address1": "123 Main Street",
  "address2": "Suite 100",
  "zipcode": "12345",
  "city": "Example City",
  "country": "Example Country",
  "lat": 40.7128,
  "lng": -74.0060,
  "description": "Description de l'hôtel",
  "max_capacity": 100,
  "price_per_night": 150.00,
  "pictures": [],
  "created_at": "2024-01-15T10:30:00.000000Z",
  "updated_at": "2024-01-15T10:30:00.000000Z"
}
```

#### `GET /api/v1/hotels/{id}` - Détails d'un hôtel

Retourne les détails complets d'un hôtel.

**Réponse (200) :**
```json
{
  "id": 1,
  "name": "Hotel Paris Central",
  "address1": "123 Rue de Rivoli",
  "address2": null,
  "zipcode": "75001",
  "city": "Paris",
  "country": "France",
  "lat": 48.8566,
  "lng": 2.3522,
  "description": "Un hôtel de luxe au cœur de Paris",
  "max_capacity": 150,
  "price_per_night": 250.00,
  "pictures": [
    {
      "id": 1,
      "hotel_id": 1,
      "filepath": "http://localhost:8000/storage/hotels/hotel_1_1.jpg",
      "position": 1
    }
  ],
  "created_at": "2024-01-15T10:30:00.000000Z",
  "updated_at": "2024-01-15T10:30:00.000000Z"
}
```

**Réponse (404) :**
```json
{
  "error": "Hotel not found"
}
```

#### `PUT /api/v1/hotels/{id}` - Modifier un hôtel

Met à jour les informations d'un hôtel existant.

**Body (JSON) - Tous les champs sont optionnels :**
```json
{
  "name": "Hotel Updated Name",
  "price_per_night": 200.00,
  "description": "Nouvelle description"
}
```

**Réponse (200) :**
```json
{
  "id": 1,
  "name": "Hotel Updated Name",
  "address1": "123 Rue de Rivoli",
  "address2": null,
  "zipcode": "75001",
  "city": "Paris",
  "country": "France",
  "lat": 48.8566,
  "lng": 2.3522,
  "description": "Nouvelle description",
  "max_capacity": 150,
  "price_per_night": 200.00,
  "pictures": [...],
  "created_at": "2024-01-15T10:30:00.000000Z",
  "updated_at": "2024-01-15T11:45:00.000000Z"
}
```

#### `DELETE /api/v1/hotels/{id}` - Supprimer un hôtel

Supprime un hôtel et toutes ses photos associées.

**Réponse (200) :**
```json
{
  "message": "Hotel deleted"
}
```

#### `GET /api/v1/hotels/{hotel}/pictures` - Photos d'un hôtel

Retourne toutes les photos d'un hôtel triées par position.

**Réponse (200) :**
```json
{
  "data": [
    {
      "id": 1,
      "hotel_id": 1,
      "filepath": "http://localhost:8000/storage/hotels/hotel_1_1.jpg",
      "position": 1
    },
    {
      "id": 2,
      "hotel_id": 1,
      "filepath": "http://localhost:8000/storage/hotels/hotel_1_2.jpg",
      "position": 2
    }
  ]
}
```

### 📸 Gestion des photos

#### `POST /api/v1/hotels/{hotel}/pictures` - Uploader une photo

Ajoute une nouvelle photo à un hôtel.

**Body (multipart/form-data) :**
- `picture` (file, requis) : Fichier image (JPEG, PNG, WebP, max 5MB)
- `position` (integer, optionnel) : Position de la photo (défaut: dernière position)

**Réponse (201) :**
```json
{
  "data": {
    "id": 3,
    "hotel_id": 1,
    "filepath": "http://localhost:8000/storage/hotels/hotel_1_3.jpg",
    "position": 3
  }
}
```

#### `PUT /api/v1/hotels/{hotel}/pictures/{picture}` - Modifier la position d'une photo

Met à jour la position d'une photo existante.

**Body (JSON) :**
```json
{
  "position": 1
}
```

**Réponse (200) :**
```json
{
  "data": {
    "id": 3,
    "hotel_id": 1,
    "filepath": "http://localhost:8000/storage/hotels/hotel_1_3.jpg",
    "position": 1
  }
}
```

#### `DELETE /api/v1/hotels/{hotel}/pictures/{picture}` - Supprimer une photo

Supprime une photo et le fichier associé.

**Réponse (200) :**
```json
{
  "message": "Picture deleted successfully"
}
```

### 📊 Routes utilitaires

#### `GET /api/health` - Santé de l'API

Vérifie l'état de l'API.

**Réponse (200) :**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000000Z",
  "service": "hotels-api"
}
```

#### `GET /api/stats` - Statistiques

Retourne les statistiques globales.

**Réponse (200) :**
```json
{
  "total_hotels": 25,
  "total_pictures": 150,
  "last_updated": "2024-01-15T10:30:00.000000Z"
}
```

---

## ✅ Règles de validation

### Hôtel (création)

| Champ | Règles | Description |
|-------|--------|-------------|
| `name` | `required\|string\|max:255` | Nom de l'hôtel (obligatoire) |
| `address1` | `required\|string` | Adresse principale (obligatoire) |
| `address2` | `nullable\|string` | Adresse secondaire (optionnel) |
| `zipcode` | `required\|string` | Code postal (obligatoire) |
| `city` | `required\|string` | Ville (obligatoire) |
| `country` | `required\|string` | Pays (obligatoire) |
| `lat` | `required\|numeric\|between:-90,90` | Latitude (obligatoire) |
| `lng` | `required\|numeric\|between:-180,180` | Longitude (obligatoire) |
| `description` | `nullable\|string\|max:5000` | Description (optionnel, max 5000 caractères) |
| `max_capacity` | `required\|integer\|min:1\|max:200` | Capacité maximale (obligatoire) |
| `price_per_night` | `required\|numeric\|min:0` | Prix par nuit (obligatoire, positif) |

### Hôtel (modification)

Tous les champs utilisent la règle `sometimes` au lieu de `required`, permettant la mise à jour partielle.

### Photo

| Champ | Règles | Description |
|-------|--------|-------------|
| `picture` | `required\|file\|mimes:jpeg,png,webp\|max:5120` | Fichier image (obligatoire, max 5MB) |
| `position` | `nullable\|integer\|min:1` | Position de la photo (optionnel) |

### Modification de position de photo

| Champ | Règles | Description |
|-------|--------|-------------|
| `position` | `required\|integer\|min:1` | Nouvelle position (obligatoire) |

---

## 🚨 Codes d'erreur

| Code | Description | Exemple |
|------|-------------|---------|
| `200` | Succès | Opération réussie |
| `201` | Créé | Ressource créée avec succès |
| `400` | Mauvaise requête | Paramètres invalides |
| `404` | Non trouvé | Ressource introuvable |
| `422` | Erreur de validation | Données invalides |
| `429` | Trop de requêtes | Rate limit dépassé |
| `500` | Erreur serveur | Erreur interne |

### Exemples d'erreurs

**Erreur de validation (422) :**
```json
{
  "errors": {
    "name": ["Le champ nom est obligatoire."],
    "price_per_night": ["Le prix doit être un nombre positif."]
  }
}
```

**Erreur de validation pour upload (422) :**
```json
{
  "message": "Validation error",
  "errors": {
    "picture": ["Le fichier doit être une image (jpeg, png, webp)."],
    "picture": ["Le fichier ne doit pas dépasser 5120 kilobytes."]
  }
}
```

---

## 🔧 Filtres et pagination

### Paramètres de recherche

- **`q`** : Recherche textuelle dans les champs `name`, `city`, `country`
- **`sort`** : Tri par champ (`name`, `city`, `price_per_night`)
- **`order`** : Ordre de tri (`asc`, `desc`)
- **`per_page`** : Nombre d'éléments par page (1-100)
- **`page`** : Numéro de page

### Exemples d'utilisation

```bash
# Recherche d'hôtels à Paris
GET /api/v1/hotels?q=paris

# Tri par prix croissant
GET /api/v1/hotels?sort=price_per_night&order=asc

# Pagination personnalisée
GET /api/v1/hotels?per_page=5&page=2

# Combinaison de filtres
GET /api/v1/hotels?q=france&sort=name&order=asc&per_page=10
```

---

## 🛡️ Sécurité et limitations

### Rate Limiting

- **Limite** : 60 requêtes par minute par IP
- **Headers de réponse** :
  - `X-RateLimit-Limit` : Limite totale
  - `X-RateLimit-Remaining` : Requêtes restantes
  - `X-RateLimit-Reset` : Timestamp de réinitialisation

### Types de fichiers acceptés

- **Images** : JPEG, PNG, WebP
- **Taille maximale** : 5MB par fichier
- **Stockage** : `storage/app/public/hotels/`

### Nettoyage des données

- **Sanitisation** : Suppression automatique des balises HTML des champs texte
- **Validation** : Vérification stricte des types et formats

---

## 🧪 Tests

```bash
# Exécuter tous les tests
php artisan test

# Tests spécifiques
php artisan test --filter=HotelApiTest
php artisan test --filter=HotelPictureApiTest

#test php-cs-fixer
composer fix
```

---

## 📝 Notes techniques

- **Version de l'API** : v1
- **Format de réponse** : JSON uniquement
- **Encodage** : UTF-8
- **Timezone** : UTC
- **Pagination** : Laravel Pagination avec métadonnées
- **Relations** : Eager loading des photos par défaut