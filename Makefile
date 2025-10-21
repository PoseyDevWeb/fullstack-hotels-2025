.PHONY: lint-backend ci-backend ci-frontend ci-e2e start-backend start-frontend migrate-test-db

#########################################################
# Backend
#########################################################

lint-backend:
	@echo
	@echo "🔵 Running Laravel Pint (PHP CS Fixer) globally..."
	cd api-hotel && \
	composer fix -- --dry-run || { echo "❌ Pint failed"; exit 1; }
	@echo "✅ Laravel Pint finished successfully!"

ci-backend:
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

ci-frontend:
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
	@echo "⚡ Starting Laravel backend (testing)..."
	cd api-hotel && php artisan serve --env=testing --port=8000

start-back:
	@echo "⚡ Starting Laravel backend (testing)..."
	cd api-hotel && php artisan serve --env=testing --port=8000

start-client:
	@echo "⚡ Starting Next.js frontend..."
	cd frontend-hotel && npm run dev

start-app:	start-backend start-frontend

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
	make lint-backend
	make ci-backend
	@echo "\n✅ Backend tests finished successfully!\n"

all-client-test:
	@echo "\n===================="
	@echo "🚀 Starting Frontend Tests"
	@echo "===================="
	make ci-frontend
	make ci-e2e
	@echo "\n✅ Frontend tests finished successfully!\n"

all-tests:
	@echo "\n===================="
	@echo "🚀 Running ALL tests"
	@echo "===================="
	make all-backend-test
	make all-frontend-test
	make ci-e2e
	@echo "\n🎉 ALL tests passed successfully! Congratulations! 🚀\n"
