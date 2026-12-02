# AgriNivo — Full-Stack Agriculture E-Commerce Platform

AgriNivo is a full-stack agricultural marketplace connecting farmers, verified sellers, and administrators. Built with **FastAPI**, **PostgreSQL (Async SQLAlchemy 2.0 + asyncpg)**, **JWT Authentication**, **Bootstrap 5.3.3**, and **Docker**.

## Project Structure

```text
Agronivo/
├── frontend/                  # HTML, CSS, JS & product images
├── backend/                   # FastAPI app, SQLAlchemy models, schemas & routers
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
└── README.md
```

## Quick Start

### Local Development
```bash
pip install -r requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

### Docker
```bash
cp .env.example .env
docker compose up -d --build
docker exec -it agrinivo_web python -m backend.seed
```

- **Storefront:** `http://localhost:8000/`
- **Unified Login:** `http://localhost:8000/auth.html`
- **API Docs:** `http://localhost:8000/docs`

## Default Seeded Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@agrinivo.com` | `admin123` |
| **Seller** | `seller@agrinivo.com` | `seller123` |
| **Buyer** | `user@agrinivo.com` | `user123` |
