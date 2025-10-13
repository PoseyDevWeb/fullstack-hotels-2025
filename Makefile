# Makefile pour la gestion Docker de l'application Hotels

.PHONY: help build up down restart logs shell-api shell-frontend shell-db clean

# Variables
COMPOSE_FILE = docker-compose.yml
COMPOSE_OVERRIDE = docker-compose.override.yml
ENV_FILE = .env

# Couleurs pour les messages
GREEN = \033[0;32m
YELLOW = \033[1;33m
RED = \033[0;31m
NC = \033[0m # No Color

help: ## Afficher cette aide
	@echo "$(GREEN)🏨 Hotels App - Commandes Docker$(NC)"
	@echo ""
	@echo "$(YELLOW)Commandes disponibles:$(NC)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST)

setup: ## Configuration initiale (copie .env.example vers .env)
	@echo "$(YELLOW)📋 Configuration initiale...$(NC)"
	@if [ ! -f $(ENV_FILE) ]; then \
		cp env.example $(ENV_FILE); \
		echo "$(GREEN)✅ Fichier .env créé à partir de env.example$(NC)"; \
		echo "$(YELLOW)⚠️  N'oubliez pas de modifier les valeurs dans .env$(NC)"; \
	else \
		echo "$(YELLOW)⚠️  Le fichier .env existe déjà$(NC)"; \
	fi

build: ## Construire toutes les images Docker
	@echo "$(YELLOW)🔨 Construction des images...$(NC)"
	docker compose -f $(COMPOSE_FILE) build

up: ## Démarrer tous les services
	@echo "$(YELLOW)🚀 Démarrage des services...$(NC)"
	docker compose -f $(COMPOSE_FILE) up -d
	@echo "$(GREEN)✅ Services démarrés$(NC)"
	@echo "$(YELLOW)🌐 Frontend: http://localhost:3000$(NC)"
	@echo "$(YELLOW)🔧 API: http://localhost:8000$(NC)"
	@echo "$(YELLOW)🗄️  DB: localhost:5432$(NC)"

up-dev: ## Démarrer en mode développement (avec hot reload)
	@echo "$(YELLOW)🚀 Démarrage en mode développement...$(NC)"
	docker compose -f $(COMPOSE_FILE) -f $(COMPOSE_OVERRIDE) up -d
	@echo "$(GREEN)✅ Services démarrés en mode dev$(NC)"

down: ## Arrêter tous les services
	@echo "$(YELLOW)⏹️  Arrêt des services...$(NC)"
	docker compose -f $(COMPOSE_FILE) down
	@echo "$(GREEN)✅ Services arrêtés$(NC)"

restart: ## Redémarrer tous les services
	@echo "$(YELLOW)🔄 Redémarrage des services...$(NC)"
	docker compose -f $(COMPOSE_FILE) restart
	@echo "$(GREEN)✅ Services redémarrés$(NC)"

logs: ## Afficher les logs de tous les services
	docker compose -f $(COMPOSE_FILE) logs -f

logs-api: ## Afficher les logs de l'API
	docker compose -f $(COMPOSE_FILE) logs -f api

logs-frontend: ## Afficher les logs du frontend
	docker compose -f $(COMPOSE_FILE) logs -f frontend

logs-db: ## Afficher les logs de la base de données
	docker compose -f $(COMPOSE_FILE) logs -f db

shell-api: ## Ouvrir un shell dans le conteneur API
	docker compose -f $(COMPOSE_FILE) exec api sh

shell-frontend: ## Ouvrir un shell dans le conteneur frontend
	docker compose -f $(COMPOSE_FILE) exec frontend sh

shell-db: ## Ouvrir un shell PostgreSQL
	docker compose -f $(COMPOSE_FILE) exec db psql -U hotels_user -d hotels

migrate: ## Exécuter les migrations Laravel
	@echo "$(YELLOW)🔄 Exécution des migrations...$(NC)"
	docker compose -f $(COMPOSE_FILE) exec api php artisan migrate
	@echo "$(GREEN)✅ Migrations exécutées$(NC)"

seed: ## Exécuter les seeders Laravel
	@echo "$(YELLOW)🌱 Exécution des seeders...$(NC)"
	docker compose -f $(COMPOSE_FILE) exec api php artisan db:seed
	@echo "$(GREEN)✅ Seeders exécutés$(NC)"

fresh: ## Reset complet de la base de données (migrate + seed)
	@echo "$(YELLOW)🔄 Reset complet de la base de données...$(NC)"
	docker compose -f $(COMPOSE_FILE) exec api php artisan migrate:fresh --seed
	@echo "$(GREEN)✅ Base de données réinitialisée$(NC)"

test: ## Exécuter les tests
	@echo "$(YELLOW)🧪 Exécution des tests...$(NC)"
	docker compose -f $(COMPOSE_FILE) exec api php artisan test
	@echo "$(GREEN)✅ Tests exécutés$(NC)"

clean: ## Nettoyer les conteneurs et volumes (ATTENTION: supprime les données)
	@echo "$(RED)⚠️  ATTENTION: Cette commande supprimera tous les conteneurs et volumes$(NC)"
	@read -p "Êtes-vous sûr ? (y/N): " confirm && [ "$$confirm" = "y" ]
	docker compose -f $(COMPOSE_FILE) down -v --remove-orphans
	docker system prune -f
	@echo "$(GREEN)✅ Nettoyage terminé$(NC)"

status: ## Afficher le statut des services
	@echo "$(YELLOW)📊 Statut des services:$(NC)"
	docker compose -f $(COMPOSE_FILE) ps

health: ## Vérifier la santé des services
	@echo "$(YELLOW)🏥 Vérification de la santé des services...$(NC)"
	@echo "$(YELLOW)API:$(NC)"
	@curl -f http://localhost:8000/api/health || echo "$(RED)❌ API non disponible$(NC)"
	@echo "$(YELLOW)Frontend:$(NC)"
	@curl -f http://localhost:3000 || echo "$(RED)❌ Frontend non disponible$(NC)"
