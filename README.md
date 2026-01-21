# 🤖 Price Automation App

<div align="center">

[![Python](https://img.shields.io/badge/Python-3.12%2B-blue)](#)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-green)](#)
[![React](https://img.shields.io/badge/React-18.3-blue)](#)
[![Docker](https://img.shields.io/badge/Docker-Compose_2.20+-2496ED)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-orange)](#)

Sistema profissional para monitoramento automático de preços em e‑commerce, com histórico, alertas e dashboard em tempo real.

[Demo local](#-q-u-i-c-k-s-t-a-r-t) • [Instalação](#-instalação) • [Configuração](#-configuração) • [API](#-api-documentation) • [Estrutura](#-estrutura-do-projeto) • [Contribuir](#-contribuindo)

</div>

---

## 🎯 Sobre

O Price Automation acompanha preços de produtos e:
- Coleta automática (httpx + Playwright) com cache e retry
- Mantém histórico (PostgreSQL) e estado de estoque
- Dispara alertas (Telegram, Email, WebSocket)
- Exibe dashboard moderno (React + Tailwind + Recharts)

Diferenciais
- Arquitetura escalável, containerizada e com CI
- Scrapers modulares por loja (Strategy Pattern)
- Atualizações em tempo real via WebSocket

---

## ✨ Funcionalidades
- Monitoramento automatizado (com fallback Playwright)
- CRUD de produtos com preço alvo
- Histórico e estatísticas (mín/máx/média)
- Gráficos interativos
- Notificações multi‑canal (Telegram/Email)
- Dashboard responsivo com dark mode

Lojas suportadas
- Mercado Livre, Amazon BR, Kabum (ativas)
- Magazine Luiza, Americanas (roadmap)

---

## 🚀 Quick Start

### Docker (recomendado)

```powershell
# Na raiz do projeto
docker-compose up -d --build

# Acesso
# Frontend: http://localhost:3000
# Backend:  http://localhost:8000
# Swagger:  http://localhost:8000/docs
```

### Desenvolvimento local

Backend
```powershell
cd backend
python -m venv .venv; .\.venv\Scripts\activate
pip install -r requirements.txt
playwright install chromium
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Frontend
```powershell
cd frontend
npm install
npm run dev
```

---

## 🔧 Configuração
Crie `.env` na raiz (ou configure variáveis no Docker):

```dotenv
# App
DEBUG=false
SECRET_KEY=change-me

# Database
DATABASE_URL=postgresql+asyncpg://priceuser:pricepass@localhost:5432/pricedb

# Redis
REDIS_URL=redis://localhost:6379
CACHE_TTL=3600

# Scraping
SCRAPING_INTERVAL_HOURS=6
MAX_RETRIES=3
REQUEST_TIMEOUT=30

# Telegram
TELEGRAM_BOT_TOKEN=xxxxx
TELEGRAM_CHAT_ID=123456

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu-email@gmail.com
SMTP_PASSWORD=sua-senha-app
EMAIL_FROM=seu-email@gmail.com
```

Dica: no Docker, as variáveis principais já estão mapeadas em `docker-compose.yml`.

---

## 💻 Uso

Adicionar produto (via API):
```bash
curl -X POST "http://localhost:8000/api/products/" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.mercadolivre.com.br/produto-exemplo",
    "target_price": 199.90
  }'
```

Pela interface: Dashboard → "Adicionar Produto".

Monitoramento em tempo real: o dashboard é atualizado via WebSocket quando novos preços são coletados.

---

## 🛠️ Tecnologias

Backend: FastAPI, SQLAlchemy (async), PostgreSQL, Redis, httpx, BeautifulSoup, Playwright, APScheduler, Alembic

Frontend: React, Vite, TailwindCSS, Recharts, Axios, Lucide

DevOps/Qualidade: Docker, Docker Compose, GitHub Actions, Pytest, Ruff, Black, MyPy

---

## 🏗️ Arquitetura (resumo)

```
Frontend (React + Tailwind + Recharts)
    ↕ REST + WebSocket
Backend (FastAPI + Services + Scrapers)
    ↔ PostgreSQL (histórico)
    ↔ Redis (cache)
Alertas: Telegram/Email
```

Padrões de projeto: Strategy (scrapers), Repository, Dependency Injection, Observer, Factory.

---

## 📚 API Documentation

Swagger: `http://localhost:8000/docs`

Principais endpoints

Produtos
| Método | Endpoint                        | Descrição            |
|--------|----------------------------------|----------------------|
| POST   | /api/products/                   | Criar produto        |
| GET    | /api/products/                   | Listar produtos      |
| GET    | /api/products/{id}               | Obter produto        |
| PATCH  | /api/products/{id}/target-price  | Atualizar preço alvo |
| DELETE | /api/products/{id}               | Deletar produto      |

Preços
| Método | Endpoint                         | Descrição            |
|--------|----------------------------------|----------------------|
| GET    | /api/prices/{product_id}/history | Histórico de preços  |
| GET    | /api/prices/{product_id}/stats   | Estatísticas         |

Alertas
| Método | Endpoint     | Descrição      |
|--------|--------------|----------------|
| GET    | /api/alerts/ | Listar alertas |

---

## 📁 Estrutura do Projeto

```
price-automation-app/
├── backend/
│   ├── main.py
│   ├── api/
│   │   ├── routes/ (products, prices, alerts)
│   │   └── websocket.py
│   ├── models/ (product, price_history, alert)
│   ├── scrapers/ (amazon, mercadolivre, kabum)
│   ├── services/ (scraper_service, alert_service)
│   ├── notifications/ (telegram, email)
│   ├── scheduler/ (jobs)
│   └── requirements.txt, Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/ (StatCard, ProductCard, AdvancedPriceChart)
│   │   ├── pages/ (DashboardPremium)
│   │   ├── services/ (api, websocket)
│   │   ├── App.jsx, index.css, main.jsx
│   ├── Dockerfile, nginx.conf, package.json
├── docker-compose.yml
├── init.sql, Makefile, LICENSE, README.md
└── .github/workflows/ci.yml
```

---

## 🧪 Testes

```bash
# Backend
pytest -q

# Lint
ruff check backend
black --check backend
mypy backend
```

---

## 🚢 Deploy

### Docker Hub
```bash
# Build
docker build -t seu-usuario/price-automation-backend:latest ./backend
docker build -t seu-usuario/price-automation-frontend:latest ./frontend
# Push
docker push seu-usuario/price-automation-backend:latest
docker push seu-usuario/price-automation-frontend:latest
```

Alternativas: Railway, Fly.io, Render – configure variáveis e faça deploy conforme o provedor.

---

## ⚖️ Boas Práticas de Scraping
- Respeito a robots.txt quando aplicável
- Rate limiting (delays randômicos, cache, retries com backoff)
- User‑Agent identificado quando necessário
- Projeto educacional e uso pessoal

---

## 🗺️ Roadmap
- v1.0: 3 scrapers ativos, dashboard, alertas, histórico, Docker
- Próximo: novos e‑commerces, filtros avançados, exportação de dados

---

## 👤 Autor
**Gabriel de Souza**  
GitHub: https://github.com/gabiRioRange  
LinkedIn: https://www.linkedin.com/in/gabriel-de-souza-408430275  
Email: vieiragabrieldesouza78@gmail.com

---

## 📝 Licença
MIT License – veja `LICENSE`.

---

<div align="center">

### ⭐ Se este projeto foi útil, deixe uma estrela!

Feito com ❤️ em Python + React

</div>
