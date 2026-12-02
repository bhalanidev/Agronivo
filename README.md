# AgriNivo — Full-Stack Agriculture E-Commerce Platform

AgriNivo is a full-stack agricultural marketplace connecting farmers, verified sellers, and administrators. Built with **FastAPI**, **PostgreSQL (Async SQLAlchemy 2.0 + asyncpg)**, **JWT Authentication**, **Bootstrap 5.3.3**, and **Docker**.

---

## Features

### Buyer / Farmer Storefront (`agrinivo/`)
- **Catalog & Search:** Browse products by category, price range, rating, and keyword search (`index.html`, `shop.html`, `categories.html`, `product.html`).
- **Unified Auth (`auth.html`):** Single Login & Registration page for Buyers, Sellers, and Admins with automatic role-based redirect, All-India State/District/Auto-Pincode selection, and duplicate email/mobile validation.
- **Per-User Cart & Wishlist:** Isolated per logged-in user and synced directly with PostgreSQL (`cart_items`, `wishlist_items`).
- **Checkout & Payments (`checkout.html`, `payment.html`):** Auto-filled registered delivery address (with optional edit), stock validation inside a DB transaction, UPI / Card / NetBanking / COD support, and printable invoice.
- **Contact Us (`contact.html`):** Saves inquiries directly to PostgreSQL (`contact_messages`) and displays saved messages.

### Seller Portal (`seller.html`)
- **Strict Seller Isolation:** Each seller sees only their own products, orders, sales, and customers.
- **Product CRUD & Image Upload:** Add (with image upload to `agrinivo/assets/images/products/`), edit, and delete products synced live to `shop.html`.
- **Order Fulfillment:** View seller-specific orders and update status (`Pending`, `Confirmed`, `Packed`, `Shipped`, `Delivered`, `Cancelled`).
- **Revenue & Commission Tracking:** Displays net seller payout (90%) and 10% platform commission deduction.

### Admin Panel (`admin.html`)
- **Platform KPIs & Commission Chart:** Live Chart.js bar chart and breakdown table showing **10% Admin Commission by Seller**.
- **User & Seller Management:** Add sellers/customers, toggle active status, change roles, or delete accounts.
- **Product Moderation & CRUD:** Approve/hide seller products, add/edit/delete products, and manage categories.
- **Order & Payment Monitoring:** View all platform orders and payment transactions (`UPI`, `Card`, `NetBanking`, `COD`).

---

## Tech Stack

- **Backend:** FastAPI, Uvicorn, SQLAlchemy 2.0 (Async), `asyncpg`, Pydantic v2
- **Database:** PostgreSQL 16
- **Auth & Security:** `bcrypt` password hashing, `python-jose` JWT Bearer tokens, Role-Based Access Control (`user`, `seller`, `admin`)
- **Frontend:** HTML5, CSS3 (`css/style.css`), Bootstrap 5.3.3, Bootstrap Icons, Chart.js, Modular Vanilla JS
- **DevOps:** Docker, Docker Compose, Nginx, Let's Encrypt SSL (Certbot)

---

## Project Structure

```text
Agronivo/
├── backend/
│   ├── main.py                     # FastAPI app, lifespan, static mount & middleware
│   ├── database.py                 # Async SQLAlchemy engine & session config
│   ├── models.py                   # 10 PostgreSQL ORM tables
│   ├── schemas.py                  # Pydantic v2 request/response schemas
│   ├── auth.py                     # bcrypt & JWT RBAC dependencies
│   ├── seed.py                     # Initial users, categories & 12 products
│   └── routers/
│       ├── auth_router.py          # /api/auth/*
│       ├── products_router.py      # /api/products, /api/categories, /api/contact
│       ├── cart_wishlist_router.py # /api/cart/*, /api/wishlist/*
│       ├── orders_payment_router.py# /api/orders/*, /api/payments/*
│       ├── seller_router.py        # /api/seller/*
│       └── admin_router.py         # /api/admin/*
├── agrinivo/                       # Frontend HTML, CSS, JS & product images
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
└── .env.example
```

---

## Quick Start with Docker

1. **Clone the repository:**
   ```bash
   git clone https://github.com/bhalanidev/Agronivo.git
   cd Agronivo
   ```

2. **Build and start FastAPI + PostgreSQL:**
   ```bash
   docker compose up -d --build
   ```

3. **Seed the PostgreSQL database:**
   ```bash
   docker exec -it agrinivo_web python -m backend.seed
   ```

4. **Open in Browser:**
   - **Storefront:** `http://localhost:8000/`
   - **Unified Login:** `http://localhost:8000/auth.html`
   - **Swagger API Docs:** `http://localhost:8000/docs`

---

## Default Seeded Accounts

| Role | Email | Password | Redirects To |
| :--- | :--- | :--- | :--- |
| **Admin** | 
| **Seller** |
| **Buyer** | 
