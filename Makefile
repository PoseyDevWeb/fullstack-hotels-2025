.PHONY: lint-back ci-back lint-client ci-e2e start-back start-back-test start-client start-app stop-app migrate-test-db \
	docker-up docker-down lint-back-docker ci-back-docker lint-client-docker ci-e2e-docker \
	start-back-docker start-back-test-docker start-client-docker migrate-test-db-docker \
	all-back-test all-client-test all-tests all-back-test-docker all-client-test-docker all-tests-docker


# Usage:
# - Sans Docker: tout se lance localement
# - Avec Docker: tout se lance dans les conteneurs


#########################################################
# SANS DOCKER
#########################################################




#########################################################
# Backend
#########################################################

lint-back:
	@echo
	@echo "🔵 Running Laravel Pint (PHP CS Fixer) globally..."
	cd api-hotel && \
	composer fix -- --dry-run || { echo "❌ Pint failed"; exit 1; }
	@echo "✅ Laravel Pint finished successfully!"

ci-back:
	@echo
	@echo "📦 Installing backend dependencies..."
	cd api-hotel && \
	composer install --no-interaction --prefer-dist
	@echo "🔑 Generating app key..."
	cd api-hotel && php artisan key:generate --force --env=testing
	@echo "🗄️ Migrating and seeding test database..."
	cd api-hotel && php artisan migrate:fresh --seed --force --env=testing
	@echo "🧪 Running all Laravel tests..."
	cd api-hotel && php artisan test --env=testing || { echo "❌ Backend tests failed"; exit 1; }
	@echo "\n✅ All Laravel tests feature and unit passed! 🚀\n"

#########################################################
# Frontend
#########################################################

lint-client:
	@echo
	@echo "📁 Entering frontend-hotel directory..."
	cd frontend-hotel && \
		echo "📥 Installing dependencies..." && npm ci && \
		echo "🧹 Running ESLint..." && npm run lint && \
		echo "🖊 Checking Prettier formatting..." && npm run format-check && \
		echo "🔎 Running TypeScript type check..." && npm run type-check || { echo "❌ Frontend checks failed"; exit 1; }
	@echo "✅ Frontend checks completed successfully!"

#########################################################
# E2E Tests
#########################################################

ci-e2e:
	@echo "🚀 Starting backend and frontend for E2E tests..."
	# Start backend (testing) in background
	cd api-hotel && php artisan serve --env=testing --port=8000 & echo $$! > ../backend.pid
	# Start frontend in background
	cd frontend-hotel && npm run dev & echo $$! > ../frontend.pid
	# Wait a few seconds for servers to start
	@sleep 10
	# Optionally, check if backend is up
	@echo "🔎 Checking backend..."
	@until curl -s http://localhost:8000/health > /dev/null; do echo "Waiting for backend..."; sleep 1; done
	@echo "✅ Backend is ready"
	# Run Playwright tests
	cd frontend-hotel && npx playwright test --reporter=dot || { echo "❌ E2E tests failed"; exit 1; }
	@echo "\n✅ Playwright E2E tests passed! 🎉\n"
	# Kill backend/frontend
	@echo "🛑 Stopping backend and frontend..."
	@kill $$(cat ../backend.pid) || true
	@kill $$(cat ../frontend.pid) || true
	@rm -f ../backend.pid ../frontend.pid


#########################################################
# Dev / Test Servers
#########################################################

start-back-test:
	@echo "🗄️ Running migrations on test DB..."
	cd api-hotel && php artisan migrate:fresh --seed  --force --env=testing
	@echo "⚡ Starting Laravel backend (testing)..."
	cd api-hotel && php artisan serve --env=testing --port=8000

start-back:
	@echo "⚡ Starting Laravel backend (testing)..."
	cd api-hotel && php artisan serve --env=dev --port=8000

start-client:
	@echo "⚡ Starting Next.js frontend..."
	cd frontend-hotel && npm run dev

start-app:
	@echo "🚀 Starting backend and frontend..."
	# Vérifier si les processus sont déjà en cours
	@if [ -f backend.pid ] && kill -0 $$(cat backend.pid) 2>/dev/null; then \
		echo "⚠️  Backend already running (PID: $$(cat backend.pid))"; \
	else \
		echo "🟢 Starting backend Laravel..."; \
		cd api-hotel && nohup php artisan serve --port=8000 > ../backend.log 2>&1 & \
		echo $$! > ../backend.pid; \
		sleep 3; \
		if kill -0 $$(cat ../backend.pid) 2>/dev/null; then \
			echo "✅ Backend started (PID: $$(cat ../backend.pid))"; \
		else \
			echo "❌ Backend failed to start"; \
			exit 1; \
		fi; \
	fi
	@if [ -f frontend.pid ] && kill -0 $$(cat frontend.pid) 2>/dev/null; then \
		echo "⚠️  Frontend already running (PID: $$(cat frontend.pid))"; \
	else \
		echo "🟢 Starting frontend Next.js..."; \
		cd frontend-hotel && nohup npm run dev > ../frontend.log 2>&1 & \
		echo $$! > ../frontend.pid; \
		sleep 5; \
		if kill -0 $$(cat ../frontend.pid) 2>/dev/null; then \
			echo "✅ Frontend started (PID: $$(cat ../frontend.pid))"; \
		else \
			echo "❌ Frontend failed to start"; \
			exit 1; \
		fi; \
	fi
	@echo ""
	@echo "🌐 Backend: http://localhost:8000"
	@echo "🌐 Frontend: http://localhost:3000"
	@echo "📋 Logs: backend.log, frontend.log"
	@echo "🛑 Stop with: make stop-app"



stop-app:
	@echo "🛑 Stopping backend and frontend..."
	@if [ -f backend.pid ]; then \
		if kill -0 $$(cat backend.pid) 2>/dev/null; then \
			echo "Stopping backend (PID: $$(cat backend.pid))"; \
			kill $$(cat backend.pid) || true; \
		else \
			echo "Backend process not running"; \
		fi; \
		rm -f backend.pid; \
	else \
		echo "No backend.pid file found"; \
	fi
	@if [ -f frontend.pid ]; then \
		if kill -0 $$(cat frontend.pid) 2>/dev/null; then \
			echo "Stopping frontend (PID: $$(cat frontend.pid))"; \
			kill $$(cat frontend.pid) || true; \
		else \
			echo "Frontend process not running"; \
		fi; \
		rm -f frontend.pid; \
	else \
		echo "No frontend.pid file found"; \
	fi
	@echo "✅ All stopped!"

#########################################################
# DB Management
#########################################################

migrate-test-db:
	@echo "🗄️ Running migrations on test DB..."
	cd api-hotel && php artisan migrate --force --env=testing

# ------------------------------------------------
# All tests combined
# ------------------------------------------------
all-back-test:
	@echo "\n===================="
	@echo "🚀 Starting Backend Tests"
	@echo "===================="
	make lint-back
	make ci-back
	@echo "\n✅ Backend tests finished successfully!\n"

all-client-test:
	@echo "\n===================="
	@echo "🚀 Starting Frontend Tests"
	@echo "===================="
	make lint-client
	make ci-e2e
	@echo "\n✅ Frontend tests finished successfully!\n"

all-tests:
	@echo "\n===================="
	@echo "🚀 Running ALL tests"
	@echo "===================="
	make all-back-test
	make all-client-test
	make ci-e2e
	@echo "\n🎉 ALL tests passed successfully! Congratulations! 🚀\n"






#####################################################################################
# AVEC DOCKER 
#####################################################################################



#########################################################
# Docker commands
#########################################################

docker-up:
	@echo "🟢 Starting all Docker services..."
	docker-compose up -d
	@echo "✅ Docker services are up"

docker-down:
	@echo "🔴 Stopping all Docker services..."
	docker-compose down
	@echo "✅ Docker services stopped"

#########################################################
# Backend (Laravel) inside Docker
#########################################################

lint-back-docker:
	@echo
	@echo "🔵 Running Laravel Pint (PHP CS Fixer) inside Docker..."
	docker-compose exec api composer fix -- --dry-run || { echo "❌ Pint failed"; exit 1; }
	@echo "✅ Laravel Pint finished successfully!"

ci-back-docker:
	@echo
	@echo "📦 Installing backend dependencies inside Docker..."
	docker-compose exec api composer install --no-interaction --prefer-dist
	@echo "🔑 Generating app key..."
	docker-compose exec api php artisan key:generate --force --env=testing
	@echo "🗄️ Migrating and seeding test database..."
	docker-compose exec api php artisan migrate:fresh --seed --force --env=testing
	@echo "🧪 Running all Laravel tests..."
	docker-compose exec api php artisan test --env=testing || { echo "❌ Backend tests failed"; exit 1; }
	@echo "\n✅ All Laravel tests passed! 🚀\n"

#########################################################
# Frontend (Next.js) inside Docker
#########################################################

lint-client-docker:
	@echo
	@echo "📁 Entering frontend-hotel inside Docker..."
	docker-compose exec frontend sh -c "npm ci && npm run lint && npm run format-check && npm run type-check" || { echo "❌ Frontend checks failed"; exit 1; }
	@echo "✅ Frontend checks completed successfully!"

#########################################################
# E2E Tests inside Docker
#########################################################

ci-e2e-docker:
	@echo "🚀 Starting backend and frontend for E2E tests inside Docker..."
	# Start backend + frontend containers in detached mode
	docker-compose up -d api frontend
	# Wait for backend to be healthy
	@echo "🔎 Waiting for backend to be ready..."
	@until docker-compose exec api curl -s http://localhost:8000/health > /dev/null; do echo "Waiting for backend..."; sleep 1; done
	@echo "✅ Backend is ready"
	# Run Playwright tests from frontend container
	@echo "🧪 Running Playwright E2E tests..."
	docker-compose exec frontend npx playwright test --reporter=dot || { echo "❌ E2E tests failed"; exit 1; }
	@echo "✅ Playwright E2E tests passed! 🎉"
	# Stop backend and frontend containers after tests
	@echo "🛑 Stopping backend and frontend containers..."
	docker-compose stop api frontend


#########################################################
# Dev / Test Servers inside Docker
#########################################################

start-back-test-docker:
	@echo "⚡ Starting Laravel backend (testing) inside Docker..."
	docker-compose exec -d api php artisan serve --env=testing --host=0.0.0.0 --port=8000

start-back-docker:
	@echo "⚡ Starting Laravel backend inside Docker..."
	docker-compose exec -d api php artisan serve --host=0.0.0.0 --port=8000

start-client-docker:
	@echo "⚡ Starting Next.js frontend inside Docker..."
	docker-compose exec -d frontend npm run dev


#########################################################
# DB Management inside Docker
#########################################################

migrate-test-db-docker:
	@echo "🗄️ Running migrations on test DB inside Docker..."
	docker-compose exec api php artisan migrate --force --env=testing

#########################################################
# All tests combined inside Docker
#########################################################

all-back-test-docker:
	@echo "\n===================="
	@echo "🚀 Starting Backend Tests inside Docker"
	@echo "===================="
	make lint-back-docker
	make ci-back-docker
	@echo "\n✅ Backend tests finished successfully!\n"

all-client-test-docker:
	@echo "\n===================="
	@echo "🚀 Starting Frontend Tests inside Docker"
	@echo "===================="
	make lint-client-docker
	make ci-e2e-docker
	@echo "\n✅ Frontend tests finished successfully!\n"

all-tests-docker:
	@echo "\n===================="
	@echo "🚀 Running ALL tests inside Docker"
	@echo "===================="
	make all-back-test-docker
	make all-client-test-docker
	@echo "\n🎉 ALL tests passed successfully! Congratulations! 🚀\n"

