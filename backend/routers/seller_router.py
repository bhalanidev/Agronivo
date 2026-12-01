import re
import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import ValidationError
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from backend.auth import require_seller
from backend.database import get_db
from backend.models import Category, Order, OrderItem, Product, User
from backend.schemas import OrderStatusUpdate, ProductCreate, ProductOut, ProductUpdate

router = APIRouter(prefix="/api/seller", tags=["Seller"])
UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "agrinivo" / "assets" / "images" / "products"


def _slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


async def _get_seller_stats(current_user: User, db: AsyncSession) -> dict:
    total_products = await db.scalar(
        select(func.count(Product.id)).where(Product.seller_id == current_user.id)
    )
    active_stock = await db.scalar(
        select(func.coalesce(func.sum(Product.stock), 0)).where(Product.seller_id == current_user.id)
    )
    total_sales = await db.scalar(
        select(func.coalesce(func.sum(OrderItem.subtotal), 0.0)).where(
            OrderItem.seller_id == current_user.id
        )
    )
    total_commission = await db.scalar(
        select(func.coalesce(func.sum(OrderItem.commission_amount), 0.0)).where(
            OrderItem.seller_id == current_user.id
        )
    )
    total_payout = await db.scalar(
        select(func.coalesce(func.sum(OrderItem.seller_payout), 0.0)).where(
            OrderItem.seller_id == current_user.id
        )
    )
    pending_orders = await db.scalar(
        select(func.count(func.distinct(Order.id)))
        .join(Order.items)
        .where(OrderItem.seller_id == current_user.id, Order.order_status == "Pending")
    )
    total_orders = await db.scalar(
        select(func.count(func.distinct(Order.id)))
        .join(Order.items)
        .where(OrderItem.seller_id == current_user.id)
    )
    best_prod_row = (
        await db.execute(
            select(Product.name, func.sum(OrderItem.quantity).label("qty"))
            .join(OrderItem, OrderItem.product_id == Product.id)
            .where(OrderItem.seller_id == current_user.id)
            .group_by(Product.id, Product.name)
            .order_by(func.sum(OrderItem.quantity).desc())
            .limit(1)
        )
    ).first()

    gross = round(float(total_sales or 0.0), 2)
    comm = round(float(total_commission or 0.0), 2)
    net = round(float(total_payout or 0.0), 2) if total_payout else round(gross - comm, 2)
    cnt_orders = total_orders or 0
    return {
        "total_products": total_products or 0,
        "active_stock": int(active_stock or 0),
        "total_orders": cnt_orders,
        "gross_sales": gross,
        "admin_commission": comm,
        "net_payout": net,
        "total_revenue": net,
        "total_sales": net,
        "pending_orders": pending_orders or 0,
        "avg_order_value": round(gross / cnt_orders, 2) if cnt_orders else 0.0,
        "best_selling_product": best_prod_row[0] if best_prod_row else "No sales yet",
        "best_selling_units": int(best_prod_row[1]) if best_prod_row else 0,
    }


@router.get("/stats")
async def seller_stats(
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    return await _get_seller_stats(current_user, db)


@router.get("/dashboard")
async def seller_dashboard(
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    return await _get_seller_stats(current_user, db)


@router.get("/products", response_model=list[ProductOut])
async def seller_products(
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.seller_id == current_user.id)
        .order_by(Product.id.desc())
    )
    rows = (await db.scalars(stmt)).unique().all()
    return [
        ProductOut(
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
        for p in rows
    ]


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def create_seller_product(
    request: Request,
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    content_type = request.headers.get("content-type", "")
    try:
        if "multipart/form-data" in content_type:
            form = await request.form()
            image_main = "assets/images/products/1.jpg"
            upload = form.get("image")
            if upload and hasattr(upload, "filename") and upload.filename:
                UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
                ext = Path(upload.filename).suffix or ".jpg"
                fname = f"prod_{uuid.uuid4().hex[:10]}{ext}"
                (UPLOAD_DIR / fname).write_bytes(await upload.read())
                image_main = f"assets/images/products/{fname}"
            payload = ProductCreate(
                category_id=int(form.get("category_id")),
                name=str(form.get("name", "")).strip(),
                description=str(form.get("description", "")).strip(),
                price=float(form.get("price", 0)),
                discount_price=float(form.get("discount_price") or form.get("price", 0)),
                stock=int(form.get("stock", 0)),
                unit=str(form.get("unit", "kg")),
                image_main=image_main,
            )
        else:
            data = await request.json()
            payload = ProductCreate(**data)
    except ValidationError as exc:
        raise HTTPException(status_code=422, detail=exc.errors())
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    cat = await db.get(Category, payload.category_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    base_slug = _slugify(payload.name)
    slug = base_slug
    idx = 1
    while await db.scalar(select(Product).where(Product.slug == slug)):
        slug = f"{base_slug}-{idx}"
        idx += 1

    product = Product(
        seller_id=current_user.id,
        slug=slug,
        is_approved=True,
        **payload.model_dump(),
    )
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return ProductOut(
        id=product.id,
        seller_id=product.seller_id,
        category_id=product.category_id,
        category_name=cat.name,
        name=product.name,
        slug=product.slug,
        description=product.description,
        price=product.price,
        discount_price=product.discount_price,
        stock=product.stock,
        unit=product.unit,
        image_main=product.image_main,
        image_back=product.image_back,
        image_use=product.image_use,
        is_approved=product.is_approved,
        created_at=product.created_at,
    )


@router.put("/products/{product_id}", response_model=ProductOut)
async def update_seller_product(
    product_id: int,
    payload: ProductUpdate,
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Product).options(joinedload(Product.category)).where(
        Product.id == product_id, Product.seller_id == current_user.id
    )
    product = await db.scalar(stmt)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    for field, val in payload.model_dump(exclude_unset=True).items():
        setattr(product, field, val)
    await db.commit()
    await db.refresh(product)
    return ProductOut(
        id=product.id,
        seller_id=product.seller_id,
        category_id=product.category_id,
        category_name=product.category.name if product.category else None,
        name=product.name,
        slug=product.slug,
        description=product.description,
        price=product.price,
        discount_price=product.discount_price,
        stock=product.stock,
        unit=product.unit,
        image_main=product.image_main,
        image_back=product.image_back,
        image_use=product.image_use,
        is_approved=product.is_approved,
        created_at=product.created_at,
    )


@router.delete("/products/{product_id}")
async def delete_seller_product(
    product_id: int,
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    product = await db.scalar(
        select(Product).where(Product.id == product_id, Product.seller_id == current_user.id)
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    await db.delete(product)
    await db.commit()
    return {"message": "Product deleted"}


@router.get("/orders")
async def seller_orders(
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Order)
        .join(Order.items)
        .options(joinedload(Order.user), joinedload(Order.payment), joinedload(Order.items).joinedload(OrderItem.product))
        .where(OrderItem.seller_id == current_user.id)
        .order_by(Order.created_at.desc())
    )
    orders = (await db.scalars(stmt)).unique().all()
    return [
        {
            "id": o.id,
            "order_number": o.order_number,
            "customer": o.user.full_name if o.user else "Customer",
            "total_amount": o.total_amount,
            "payment_status": o.payment.payment_status if o.payment else "Pending",
            "order_status": o.order_status,
            "created_at": o.created_at,
            "items": [
                {
                    "product_name": i.product.name if i.product else "",
                    "quantity": i.quantity,
                    "subtotal": i.subtotal,
                }
                for i in o.items
                if i.seller_id == current_user.id
            ],
        }
        for o in orders
    ]


@router.patch("/orders/{order_id}/status")
async def update_seller_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    has_item = await db.scalar(
        select(OrderItem.id).where(
            OrderItem.order_id == order_id, OrderItem.seller_id == current_user.id
        )
    )
    if not has_item:
        raise HTTPException(status_code=404, detail="Order not found for this seller")

    order = await db.get(Order, order_id)
    order.order_status = payload.order_status
    await db.commit()
    return {"message": "Order status updated", "order_status": order.order_status}


@router.get("/customers")
async def seller_customers(
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(
            User.id,
            User.full_name,
            User.email,
            User.phone,
            func.count(func.distinct(Order.id)).label("orders_count"),
            func.coalesce(func.sum(OrderItem.subtotal), 0.0).label("total_spent"),
        )
        .join(Order, Order.user_id == User.id)
        .join(OrderItem, OrderItem.order_id == Order.id)
        .where(OrderItem.seller_id == current_user.id)
        .group_by(User.id, User.full_name, User.email, User.phone)
        .order_by(func.sum(OrderItem.subtotal).desc())
    )
    rows = (await db.execute(stmt)).all()
    return [
        {
            "id": r.id,
            "full_name": r.full_name,
            "email": r.email,
            "phone": r.phone,
            "orders_count": int(r.orders_count or 0),
            "total_spent": round(float(r.total_spent or 0.0), 2),
        }
        for r in rows
    ]


@router.put("/profile")
async def update_seller_profile(
    request: Request,
    current_user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    data = await request.json()
    if data.get("full_name"):
        current_user.full_name = str(data["full_name"]).strip()
    if "store_name" in data:
        current_user.store_name = str(data["store_name"]).strip()
    if "phone" in data:
        current_user.phone = str(data["phone"]).strip()
    await db.commit()
    await db.refresh(current_user)
    return {
        "message": "Seller profile updated",
        "full_name": current_user.full_name,
        "store_name": current_user.store_name,
        "phone": current_user.phone,
    }
