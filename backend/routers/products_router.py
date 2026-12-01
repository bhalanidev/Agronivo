from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import asc, desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from backend.database import get_db
from backend.models import Category, ContactMessage, Product
from backend.schemas import CategoryOut, ContactCreate, ProductOut

router = APIRouter(tags=["Catalog & Contact"])


def _to_product_out(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        seller_id=p.seller_id,
        category_id=p.category_id,
        category_name=p.category.name if p.category else None,
        name=p.name,
        slug=p.slug,
        description=p.description,
        price=p.price,
        discount_price=p.discount_price,
        stock=p.stock,
        unit=p.unit,
        image_main=p.image_main,
        image_back=p.image_back,
        image_use=p.image_use,
        is_approved=p.is_approved,
        created_at=p.created_at,
    )


@router.get("/api/categories", response_model=list[CategoryOut])
async def list_categories(db: AsyncSession = Depends(get_db)):
    result = await db.scalars(select(Category).order_by(Category.id))
    return list(result.all())


@router.get("/api/products", response_model=list[ProductOut])
async def list_products(
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    min_price: Optional[float] = Query(default=None),
    max_price: Optional[float] = Query(default=None),
    sort: Optional[str] = Query(default="popular"),
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.is_approved.is_(True))
    )

    if category and category.lower() not in ("all", ""):
        stmt = stmt.join(Product.category).where(Category.name.ilike(category))

    if search and search.strip():
        q = f"%{search.strip()}%"
        stmt = stmt.where(Product.name.ilike(q) | Product.description.ilike(q))

    if min_price is not None:
        stmt = stmt.where(Product.discount_price >= min_price)
    if max_price is not None:
        stmt = stmt.where(Product.discount_price <= max_price)

    if sort == "lo":
        stmt = stmt.order_by(asc(Product.discount_price))
    elif sort == "hi":
        stmt = stmt.order_by(desc(Product.discount_price))
    elif sort == "newest":
        stmt = stmt.order_by(desc(Product.created_at))
    else:
        stmt = stmt.order_by(asc(Product.id))

    stmt = stmt.offset(offset).limit(limit)
    result = await db.scalars(stmt)
    return [_to_product_out(p) for p in result.unique().all()]


@router.get("/api/products/{product_id}", response_model=ProductOut)
async def get_product(product_id: int, db: AsyncSession = Depends(get_db)):
    stmt = select(Product).options(joinedload(Product.category)).where(Product.id == product_id)
    product = await db.scalar(stmt)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return _to_product_out(product)


@router.get("/api/contact")
async def list_contact_messages(db: AsyncSession = Depends(get_db)):
    result = await db.scalars(select(ContactMessage).order_by(desc(ContactMessage.created_at)).limit(20))
    return [
        {
            "id": m.id,
            "name": m.name,
            "email": m.email,
            "subject": m.subject,
            "message": m.message,
            "created_at": m.created_at.isoformat() if m.created_at else None,
        }
        for m in result.all()
    ]


@router.post("/api/contact", status_code=status.HTTP_201_CREATED)
async def submit_contact(payload: ContactCreate, db: AsyncSession = Depends(get_db)):
    msg = ContactMessage(**payload.model_dump())
    db.add(msg)
    await db.commit()
    await db.refresh(msg)
    return {"message": "Thank you for contacting AgriNivo! Our team will respond shortly.", "id": msg.id}
