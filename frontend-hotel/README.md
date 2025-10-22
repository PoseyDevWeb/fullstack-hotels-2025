# Frontend Hotels - Next.js

Application frontend Next.js pour la gestion des hôtels et de leurs photos, connectée à l'API Laravel.

## 🚀 Démarrage rapide

```bash
# Installation des dépendances
npm install

# Configuration de l'environnement
# Environnement local
cp .env.local.example .env.local

#environement de test
cp .env.ci.example .env.test.local

#environement docker avec Nginx pour Prod-like
cp .env.docker.example .env.docker.local

# Éditer .env.local pour configurer NEXT_PUBLIC_API_URL

# Démarrage du serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

## 📋 Technologies utilisées

### Framework et bibliothèques principales

- **Next.js 15.5.4** - Framework React avec App Router
- **React 19.1.0** - Bibliothèque UI
- **TypeScript 5** - Typage statique
- **Chakra UI 2.10.9** - Système de composants UI

### Gestion des données

- **TanStack Query 5.90.2** - Gestion du cache et des requêtes
- **React Query** - Synchronisation avec l'API

### Fonctionnalités avancées

- **@dnd-kit** - Drag & drop pour réorganiser les photos
- **Framer Motion 11.18.2** - Animations
- **Playwright** - Tests end-to-end

## 🏗️ Architecture de l'application

### Structure des dossiers

```
src/
├── app/                    # Pages Next.js (App Router)
│   ├── hotels/            # Pages des hôtels
│   │   ├── [id]/         # Détail d'un hôtel
│   │   ├── new/          # Création d'un hôtel
│   │   └── page.tsx      # Liste des hôtels
│   ├── layout.tsx        # Layout principal
│   ├── providers.tsx     # Providers React Query & Chakra
│   └── page.tsx          # Page d'accueil
├── components/           # Composants réutilisables
│   ├── hotels/           # Composants spécifiques aux hôtels
│   ├── layout/           # Composants de layout
│   └── ui/               # Composants UI génériques
├── hooks/                 # Hooks personnalisés
├── services/              # Services API
└── utils/                 # Utilitaires
```

### Pages disponibles

| Route          | Description         | Composant           |
| -------------- | ------------------- | ------------------- |
| `/`            | Page d'accueil      | `page.tsx`          |
| `/hotels`      | Liste des hôtels    | `HotelsPage`        |
| `/hotels/[id]` | Détail d'un hôtel   | `HotelDetailClient` |
| `/hotels/new`  | Création d'un hôtel | `HotelFormClient`   |

## 🎨 Composants principaux

### 📊 Liste des hôtels (`/hotels`)

**Fonctionnalités :**

- Affichage en tableau avec pagination
- Recherche textuelle (nom, ville, pays)
- Tri par nom, ville, prix
- Images des hôtels avec fallback
- Liens vers les détails

**Composants utilisés :**

- `HotelTable` - Tableau principal
- `HotelSearchBar` - Barre de recherche et tri
- `Pagination` - Navigation entre pages
- `EmptyState` - État vide
- `Loader` - Indicateur de chargement

### 🏨 Détail d'un hôtel (`/hotels/[id]`)

**Fonctionnalités :**

- Affichage complet des informations
- Galerie de photos avec drag & drop
- Upload de nouvelles photos
- Modification des positions
- Suppression de photos
- Boutons d'action (modifier, supprimer)

**Composants utilisés :**

- `HotelDetailClient` - Conteneur principal
- `HotelGallery` - Galerie de photos
- `SortablePhoto` - Photo avec drag & drop
- `DeleteConfirmDialog` - Confirmation de suppression

### ➕ Création/Modification d'hôtel (`/hotels/new`)

**Fonctionnalités :**

- Formulaire complet avec validation
- Upload multiple de photos
- Prévisualisation des images
- Gestion des erreurs
- Sauvegarde avec feedback
- Ajustement des postions de l'image automatique ou manuelle

**Composants utilisés :**

- `HotelForm` - Formulaire principal
- `HotelFormFields` - Champs du formulaire
- `HotelFormPhotos` - Gestion des photos
- `HotelFormActions` - Boutons d'action

## 🔌 Intégration API

### Service API (`src/services/api.ts`)

**Fonctions principales :**

- `apiFetch<T>()` - Requête générique avec gestion d'erreurs
- `getHotel(id)` - Récupération d'un hôtel
- `deleteHotel(id)` - Suppression d'un hôtel
- `getBackendOrigin()` - URL du backend

**Configuration :**

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
```

### Hooks de données

#### `useHotels(query, sort, order, page)`

Gestion de la liste des hôtels avec :

- Recherche textuelle
- Tri et pagination
- Cache avec `keepPreviousData`
- Gestion des erreurs

#### `useHotel(id)`

Récupération d'un hôtel spécifique :

- Requête conditionnelle (`enabled: !!id`)
- Cache par ID
- Typage TypeScript

#### `useHotelMutations()`

Mutations pour les hôtels :

- `useCreateHotel()` - Création
- `useUpdateHotel()` - Modification
- `useDeleteHotel()` - Suppression
- `useUploadHotelPictures()` - Upload de photos

## 🎯 Types TypeScript

### Types principaux

```typescript
export type Hotel = {
  id: number;
  name: string;
  address1?: string;
  address2?: string | null;
  zipcode?: string;
  city?: string;
  country?: string;
  lat?: number;
  lng?: number;
  description?: string;
  max_capacity?: number;
  price_per_night?: number;
  pictures?: HotelPicture[];
};

export type HotelPicture = {
  id?: number;
  filepath?: string;
  url?: string;
  position?: number;
};
```

## 🎨 Système de design

### Thème Chakra UI

**Couleurs personnalisées :**

```typescript
colors: {
  brand: {
    50: "#e3f2f9",
    100: "#c5e4f3",
    500: "#3182CE",
    700: "#2B6CB0",
  },
}
```

**Configuration globale :**

- Police : Inter (heading et body)
- Arrière-plan : `gray.50`
- Couleur de texte : `gray.800`

### Composants UI personnalisés

- `Loader` - Indicateur de chargement
- `EmptyState` - État vide avec message
- `Pagination` - Navigation entre pages
- `ConfirmDialog` - Dialogue de confirmation

## 🔧 Configuration

### Variables d'environnement

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Next.js Config (`next.config.ts`)

**Optimisations :**

- `output: "standalone"` - Build optimisé pour Docker
- Configuration des images pour le backend Laravel
- Patterns d'URL pour les images distantes

**Domaines d'images autorisés :**

- `localhost:8000`
- `api:8000` (pour Docker)

### TypeScript Config (`tsconfig.json`)

**Configuration :**

- `baseUrl: "src"` - Racine des imports
- `paths: { "@/*": ["*"] }` - Alias `@/` pour `src/`
- `strict: true` - Mode strict activé

## 🧪 Tests

### Tests end-to-end avec Playwright

```bash
# Installation des dépendances Playwright
npm run e2e:install

# Exécution des tests
npm run e2e

# Interface graphique
npm run e2e:ui

# Génération de code de test
npm run e2e:codegen
```

**Tests disponibles :**

- `tests-e2e/hotels.spec.ts` - Tests des fonctionnalités hôtels

### Scripts de développement

```bash
# Développement avec Turbopack
npm run dev

# Build de production
npm run build

# Démarrage en production
npm run start

# Linting et formatage
npm run lint
npm run lint:fix
npm run format
npm run format-check

# Vérification TypeScript
npm run type-check
```

## 🚀 Déploiement

### Build de production

```bash
npm run build
npm run start
```

### Docker

Le projet inclut un `Dockerfile` pour le déploiement :

- Build optimisé avec `output: "standalone"`
- Image Node.js Alpine
- Configuration pour production

## 🔄 Gestion des données

### React Query Configuration

**Options par défaut :**

```typescript
{
  queries: {
    staleTime: 30_000,        // 30 secondes
    retry: 1,                // 1 tentative
    refetchOnWindowFocus: false,
  },
  mutations: {
    retry: 0,                // Pas de retry pour les mutations
  },
}
```

### Cache et synchronisation

- **Invalidation automatique** après mutations
- **Placeholder data** pour éviter les flashs
- **Optimistic updates** pour l'UX
- **Background refetch** intelligent

## 📱 Responsive Design

### Breakpoints Chakra UI

- **Mobile** : < 768px
- **Tablet** : 768px - 1024px
- **Desktop** : > 1024px

### Adaptations mobiles

- Tableau avec scroll horizontal
- Boutons adaptés au touch
- Images optimisées
- Navigation simplifiée

## 🎯 Fonctionnalités avancées

### Drag & Drop des photos

**Technologie :** `@dnd-kit`

- Réorganisation des photos par glisser-déposer
- Feedback visuel pendant le drag
- Sauvegarde automatique des positions
- Support tactile (mobile)

### Upload de fichiers

**Fonctionnalités :**

- Upload multiple simultané
- Prévisualisation des images
- Validation côté client (types, taille)
- Progress indicators
- Gestion des erreurs

### Recherche et filtres

**Paramètres disponibles :**

- `q` - Recherche textuelle
- `sort` - Champ de tri (name, city, price_per_night)
- `order` - Ordre (asc, desc)
- `page` - Pagination
- `per_page` - Éléments par page

## 🛠️ Développement

### Structure des hooks

**Pattern utilisé :**

```typescript
export function useCustomHook(params) {
  return useQuery({
    queryKey: ["key", params],
    queryFn: () => apiCall(params),
    // options...
  });
}
```

### Gestion des erreurs

**Stratégie :**

- Erreurs API centralisées dans `apiFetch`
- Messages d'erreur utilisateur-friendly
- Fallbacks visuels (EmptyState, Loader)
- Retry automatique configuré

### Performance

**Optimisations :**

- Lazy loading des images
- Code splitting par route
- Memoization des composants
- Cache intelligent React Query

## 📚 Ressources

### Documentation des technologies

- [Next.js 15](https://nextjs.org/docs)
- [Chakra UI](https://chakra-ui.com/docs)
- [TanStack Query](https://tanstack.com/query/latest)
- [@dnd-kit](https://dndkit.com/)

### Patterns utilisés

- **Server Components** pour les pages statiques
- **Client Components** pour l'interactivité
- **Custom Hooks** pour la logique métier
- **Compound Components** pour les formulaires
- **Render Props** pour la flexibilité

---

## 🎯 Objectifs atteints

✅ **Interface utilisateur moderne** avec Chakra UI  
✅ **Gestion d'état robuste** avec React Query  
✅ **TypeScript complet** pour la sécurité  
✅ **Tests end-to-end** avec Playwright  
✅ **Responsive design** mobile-first  
✅ **Performance optimisée** avec Next.js 15  
✅ **Intégration API** complète et typée  
✅ **UX avancée** avec drag & drop et upload
