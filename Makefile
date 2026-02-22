# =============================================================================
# Makefile for KI Hub (AI Legal Ops)
# =============================================================================
# Convenient commands for development, testing, and deployment
#
# Usage: make <target>

.PHONY: help install dev build up down logs test lint clean deploy

# Default target
.DEFAULT_GOAL := help

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[0;33m
RED := \033[0;31m
CYAN := \033[0;36m
NC := \033[0m

##@ Help

help: ## Display this help message
	@echo "$(CYAN)╔════════════════════════════════════════════════════════════╗$(NC)"
	@echo "$(CYAN)║          🚀 KI Hub - Development Commands                  ║$(NC)"
	@echo "$(CYAN)╚════════════════════════════════════════════════════════════╝$(NC)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"; printf "Usage: make $(GREEN)<target>$(NC)\n\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(GREEN)%-18s$(NC) %s\n", $$1, $$2 } /^##@/ { printf "\n$(YELLOW)%s$(NC)\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Installation

install: ## Install all dependencies (frontend + backend)
	@echo "$(BLUE)Installing dependencies...$(NC)"
	@echo "$(GREEN)→ Backend (Python)$(NC)"
	pip install -r requirements.txt
	@echo "$(GREEN)→ Frontend (Node.js)$(NC)"
	cd frontend && npm install
	@echo "$(GREEN)✓ Dependencies installed$(NC)"

install-dev: ## Install dev dependencies
	@echo "$(BLUE)Installing dev dependencies...$(NC)"
	pip install -r requirements.txt
	pip install pytest pytest-asyncio pytest-cov ruff black mypy
	cd frontend && npm install
	@echo "$(GREEN)✓ Dev dependencies installed$(NC)"

##@ Development

dev: ## Start development environment (Docker)
	@echo "$(BLUE)Starting development environment...$(NC)"
	docker compose up -d
	@echo "$(GREEN)✓ Services started$(NC)"
	@echo ""
	@echo "$(CYAN)🌐 URLs:$(NC)"
	@echo "   Frontend: http://localhost:3000"
	@echo "   Backend:  http://localhost:8004"
	@echo "   API Docs: http://localhost:8004/docs"

dev-backend: ## Start backend only (local)
	@echo "$(BLUE)Starting backend server...$(NC)"
	cd app && uvicorn main:app --reload --host 0.0.0.0 --port 8000

dev-frontend: ## Start frontend only (local)
	@echo "$(BLUE)Starting frontend server...$(NC)"
	cd frontend && npm run dev

##@ Docker

build: ## Build Docker images
	@echo "$(BLUE)Building Docker images...$(NC)"
	docker compose build
	@echo "$(GREEN)✓ Images built$(NC)"

build-prod: ## Build production Docker images
	@echo "$(BLUE)Building production images...$(NC)"
	docker compose -f docker-compose.prod.yml build
	@echo "$(GREEN)✓ Production images built$(NC)"

up: ## Start all services (detached)
	@echo "$(BLUE)Starting services...$(NC)"
	docker compose up -d
	@echo "$(GREEN)✓ Services started$(NC)"

down: ## Stop all services
	@echo "$(BLUE)Stopping services...$(NC)"
	docker compose down
	@echo "$(GREEN)✓ Services stopped$(NC)"

down-volumes: ## Stop all services and remove volumes (DELETES DATA!)
	@echo "$(RED)⚠ WARNING: This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker compose down -v; \
		echo "$(GREEN)✓ Services stopped and volumes removed$(NC)"; \
	else \
		echo "$(YELLOW)Cancelled$(NC)"; \
	fi

restart: ## Restart all services
	@echo "$(BLUE)Restarting services...$(NC)"
	docker compose restart
	@echo "$(GREEN)✓ Services restarted$(NC)"

logs: ## View logs from all services
	docker compose logs -f

logs-backend: ## View backend logs
	docker compose logs -f api

logs-frontend: ## View frontend logs
	docker compose logs -f frontend

ps: ## Show running containers
	docker compose ps

##@ Testing

test: ## Run all tests
	@echo "$(BLUE)Running all tests...$(NC)"
	$(MAKE) test-backend
	$(MAKE) test-frontend
	@echo "$(GREEN)✓ All tests passed$(NC)"

test-backend: ## Run backend tests
	@echo "$(BLUE)Running backend tests...$(NC)"
	cd app && pytest tests/ -v --cov=. --cov-report=term-missing

test-frontend: ## Run frontend tests
	@echo "$(BLUE)Running frontend tests...$(NC)"
	cd frontend && npm run test

test-e2e: ## Run E2E tests (Playwright)
	@echo "$(BLUE)Running E2E tests...$(NC)"
	cd frontend && npx playwright test

test-coverage: ## Run tests with coverage report
	@echo "$(BLUE)Running tests with coverage...$(NC)"
	cd app && pytest tests/ --cov=. --cov-report=html
	cd frontend && npm run test:coverage
	@echo "$(GREEN)✓ Coverage reports generated$(NC)"

##@ Code Quality

lint: ## Run linters
	@echo "$(BLUE)Running linters...$(NC)"
	$(MAKE) lint-backend
	$(MAKE) lint-frontend
	@echo "$(GREEN)✓ Linting complete$(NC)"

lint-backend: ## Run backend linters
	@echo "$(BLUE)Linting backend...$(NC)"
	ruff check app/
	black --check app/

lint-frontend: ## Run frontend linters
	@echo "$(BLUE)Linting frontend...$(NC)"
	cd frontend && npm run lint

format: ## Format code
	@echo "$(BLUE)Formatting code...$(NC)"
	$(MAKE) format-backend
	$(MAKE) format-frontend
	@echo "$(GREEN)✓ Code formatted$(NC)"

format-backend: ## Format backend code
	@echo "$(BLUE)Formatting backend...$(NC)"
	ruff check --fix app/
	black app/

format-frontend: ## Format frontend code
	@echo "$(BLUE)Formatting frontend...$(NC)"
	cd frontend && npx prettier --write "src/**/*.{ts,tsx,js,jsx,json,css}"

##@ Health Checks

health: ## Check service health
	@echo "$(BLUE)Checking service health...$(NC)"
	@curl -sf http://localhost:8004/health && echo " Backend: ✅" || echo " Backend: ❌"
	@curl -sf http://localhost:3000/ > /dev/null && echo " Frontend: ✅" || echo " Frontend: ❌"

##@ Deployment

deploy: ## Full remote deploy (SSH)
	@echo "$(BLUE)Deploying to production...$(NC)"
	./scripts/deploy-ssh.sh

deploy-quick: ## Quick deploy (sync + restart)
	@echo "$(BLUE)Quick deploy...$(NC)"
	./scripts/deploy-ssh.sh --quick

deploy-sync: ## Sync files to server only
	@echo "$(BLUE)Syncing files...$(NC)"
	./scripts/deploy-ssh.sh --sync

deploy-status: ## Check remote status
	./scripts/deploy-ssh.sh --status

deploy-logs: ## View remote logs
	./scripts/deploy-ssh.sh --logs

deploy-shell: ## SSH into server
	./scripts/deploy-ssh.sh --shell

deploy-setup: ## Initial server setup
	./scripts/deploy-ssh.sh --setup

deploy-ssl: ## Setup SSL certificates
	./scripts/deploy-ssh.sh --ssl

##@ Cleanup

clean: ## Clean build artifacts and caches
	@echo "$(BLUE)Cleaning build artifacts...$(NC)"
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete 2>/dev/null || true
	rm -rf htmlcov .pytest_cache .coverage coverage.xml .mypy_cache .ruff_cache
	rm -rf frontend/.next frontend/out frontend/node_modules/.cache
	@echo "$(GREEN)✓ Cleanup complete$(NC)"

clean-docker: ## Remove all Docker containers and images
	@echo "$(RED)⚠ WARNING: This will remove all Docker data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker compose down -v --rmi all; \
		echo "$(GREEN)✓ Docker cleaned$(NC)"; \
	else \
		echo "$(YELLOW)Cancelled$(NC)"; \
	fi

##@ Information

version: ## Show versions
	@echo "$(CYAN)KI Hub Versions$(NC)"
	@echo "Backend:  $$(cat VERSION 2>/dev/null || echo 'unknown')"
	@echo "Frontend: $$(cd frontend && node -p "require('./package.json').version" 2>/dev/null || echo 'unknown')"
	@echo ""
	@echo "$(CYAN)Tool Versions$(NC)"
	@echo "Python:   $$(python --version 2>/dev/null || echo 'not installed')"
	@echo "Node:     $$(node --version 2>/dev/null || echo 'not installed')"
	@echo "Docker:   $$(docker --version 2>/dev/null || echo 'not installed')"

info: ## Show service URLs
	@echo "$(CYAN)╔════════════════════════════════════════════════════════════╗$(NC)"
	@echo "$(CYAN)║                  🚀 KI Hub Services                        ║$(NC)"
	@echo "$(CYAN)╚════════════════════════════════════════════════════════════╝$(NC)"
	@echo ""
	@echo "$(YELLOW)Local Development:$(NC)"
	@echo "   Frontend:  http://localhost:3000"
	@echo "   Backend:   http://localhost:8004"
	@echo "   API Docs:  http://localhost:8004/docs"
	@echo "   Redis:     localhost:6384"
	@echo ""
	@echo "$(YELLOW)Production:$(NC)"
	@echo "   Frontend:  https://kihub.app"
	@echo "   API:       https://api.kihub.app"
