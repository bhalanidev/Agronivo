from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from backend.database import Base, engine
from backend import models  # noqa: F401
from backend.routers import (
    admin_router,
    auth_router,
    cart_wishlist_router,
    orders_payment_router,
    products_router,
    seller_router,
)
from backend.seed import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS store_name VARCHAR(120)"))
        await conn.execute(text("ALTER TABLE order_items ADD COLUMN IF NOT EXISTS commission_amount DOUBLE PRECISION NOT NULL DEFAULT 0"))
        await conn.execute(text("ALTER TABLE order_items ADD COLUMN IF NOT EXISTS seller_payout DOUBLE PRECISION NOT NULL DEFAULT 0"))
        await conn.execute(text("""
            UPDATE order_items oi
            SET commission_amount = ROUND((oi.subtotal * 0.10)::numeric, 2),
                seller_payout = ROUND((oi.subtotal * 0.90)::numeric, 2)
            FROM payments p
            WHERE p.order_id = oi.order_id
              AND p.payment_status = 'Paid'
              AND oi.commission_amount = 0
        """))
    await seed_database()
    yield
    await engine.dispose()


app = FastAPI(
    title="AgriNivo / AgriMart Full-Stack API",
    description="Async FastAPI + PostgreSQL backend serving AgriNivo storefront, Seller & Admin portals.",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def cache_static_assets(request: Request, call_next):
    response = await call_next(request)
    path = request.url.path
    if path.startswith("/assets/"):
        response.headers.setdefault("Cache-Control", "public, max-age=86400")
    elif path.startswith("/js/") or path.startswith("/css/"):
        response.headers["Cache-Control"] = "no-cache"
    return response


@app.get("/api/health")
async def health_check():
    return {"status": "online", "app": "AgriNivo", "database": "PostgreSQL (asyncpg)"}


app.include_router(auth_router.router)
app.include_router(products_router.router)
app.include_router(cart_wishlist_router.router)
app.include_router(orders_payment_router.router)
app.include_router(seller_router.router)
app.include_router(admin_router.router)

STATIC_DIR = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="frontend")
