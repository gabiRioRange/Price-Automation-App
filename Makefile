.PHONY: help install dev test lint format clean docker-up docker-down migrate update update-full update-rebuild logs status

help:
	@echo "Comandos disponíveis:"
	@echo ""
	@echo "🚀 INICIAR/PARAR:"
	@echo "  make docker-up      - Subir containers"
	@echo "  make docker-down    - Parar containers"
	@echo "  make status         - Ver status dos containers"
	@echo ""
	@echo "🔄 ATUALIZAR:"
	@echo "  make update         - Atualização simples (recomendada)"
	@echo "  make update-full    - Atualização com limpeza completa"
	@echo "  make update-rebuild - Rebuildar imagens"
	@echo ""
	@echo "💻 DESENVOLVIMENTO:"
	@echo "  make install        - Instalar dependências"
	@echo "  make dev            - Iniciar dev (backend + frontend)"
	@echo "  make logs           - Ver logs dos containers"
	@echo ""
	@echo "🧪 QUALIDADE:"
	@echo "  make test           - Executar testes"
	@echo "  make lint           - Verificar código"
	@echo "  make format         - Formatar código"
	@echo ""
	@echo "🗑️  LIMPEZA:"
	@echo "  make clean          - Limpar arquivos temporários"
	@echo ""
	@echo "📚 BANCO DE DADOS:"
	@echo "  make migrate        - Executar migrações"

install:
	cd backend && pip install -r requirements.txt
	cd frontend && npm install

dev:
	docker-compose up -d db redis
	@echo ""
	@echo "✅ Database e Redis prontos"
	@echo ""
	@echo "⚠️  Execute em terminais separados:"
	@echo "    Terminal 1: cd backend && uvicorn main:app --reload"
	@echo "    Terminal 2: cd frontend && npm run dev"

test:
	cd backend && pytest --cov=. --cov-report=html

lint:
	cd backend && ruff check .
	cd backend && black --check .
	cd frontend && npm run lint

format:
	cd backend && ruff check --fix .
	cd backend && black .

clean:
	find . -type d -name __pycache__ -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
	rm -rf backend/.pytest_cache
	rm -rf backend/htmlcov
	@echo "✅ Limpeza concluída"

docker-up:
	docker-compose up -d
	@echo ""
	@echo "🌐 Acesse:"
	@echo "   Frontend:  http://localhost:3000"
	@echo "   Backend:   http://localhost:8000"
	@echo "   Swagger:   http://localhost:8000/docs"

docker-down:
	docker-compose down
	@echo "✅ Containers parados"

status:
	@docker-compose ps

logs:
	docker-compose logs -f

migrate:
	cd backend && alembic upgrade head
	@echo "✅ Migrações executadas"

# 🔄 NOVOS COMANDOS DE ATUALIZAÇÃO

update:
	@echo "🔄 Atualização Simples..."
	@docker-compose down
	@echo "✅ Containers parados"
	@docker-compose down --rmi all
	@echo "✅ Imagens removidas"
	@docker-compose pull
	@echo "✅ Imagens atualizadas"
	@docker-compose up -d
	@echo "✅ Containers iniciados"
	@echo ""
	@echo "🎉 Atualização concluída!"
	@echo ""
	@echo "🌐 Acesse:"
	@echo "   Frontend:  http://localhost:3000"
	@echo "   Backend:   http://localhost:8000"

update-full:
	@echo "⚠️  AVISO: Isso vai remover TODOS OS DADOS!"
	@read -p "Tem certeza? (s/n): " confirm; \
	if [ "$$confirm" = "s" ]; then \
		echo "🔄 Limpeza completa em andamento..."; \
		docker-compose down; \
		docker-compose down -v --rmi all; \
		docker system prune -a --volumes -f; \
		docker-compose up -d; \
		echo ""; \
		echo "🎉 Atualização com limpeza concluída!"; \
		echo ""; \
		echo "🌐 Acesse:"; \
		echo "   Frontend:  http://localhost:3000"; \
		echo "   Backend:   http://localhost:8000"; \
	else \
		echo "Operação cancelada"; \
	fi

update-rebuild:
	@echo "🔄 Rebuilding imagens..."
	@docker-compose build --no-cache
	@echo "✅ Rebuild concluído"
	@docker-compose up -d
	@echo "✅ Containers iniciados"
	@echo ""
	@echo "🎉 Rebuild concluído!"
