import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from backend.auth import hash_password, require_admin
from backend.database import get_db
from backend.models import Category, Order, OrderItem, Payment, Product, User
from backend.schemas import (
    AdminUserCreate,
    AdminUserUpdate,
    OrderStatusUpdate,
    ProductApproveUpdate,
    ProductCreate,
    ProductOut,
    ProductUpdate,
    UserOut,
    UserRoleUpdate,
)

router = APIRouter(prefix="/api/admin", tags=["Admin"])


def _slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def _to_product_out(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        seller_id=p.seller_id,
        seller_name=p.seller.full_name if p.seller else None,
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


@router.get("/stats")
async def admin_stats(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    total_users = await db.scalar(select(func.count(User.id)).where(User.role == "user"))
    total_sellers = await db.scalar(select(func.count(User.id)).where(User.role == "seller"))
    total_products = await db.scalar(select(func.count(Product.id)))
    pending_approvals = await db.scalar(
        select(func.count(Product.id)).where(Product.is_approved.is_(False))
    )
    total_orders = await db.scalar(select(func.count(Order.id)))
    platform_revenue = await db.scalar(
        select(func.coalesce(func.sum(Order.total_amount), 0.0)).where(
            Order.order_status != "Cancelled"
        )
    )
    total_commission = await db.scalar(
        select(func.coalesce(func.sum(OrderItem.commission_amount), 0.0))
    )
    return {
        "total_users": total_users or 0,
        "total_sellers": total_sellers or 0,
        "total_products": total_products or 0,
        "pending_approvals": pending_approvals or 0,
        "total_orders": total_orders or 0,
        "platform_revenue": round(float(platform_revenue or 0.0), 2),
        "total_commission": round(float(total_commission or 0.0), 2),
    }


@router.get("/users", response_model=list[UserOut])
async def admin_list_users(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.scalars(select(User).order_by(User.id.desc()))
    return list(result.all())


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def admin_create_user(
    payload: AdminUserCreate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    existing = await db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")
    user = User(
        full_name=payload.full_name.strip(),
        email=payload.email.lower().strip(),
        phone=payload.phone.strip(),
        hashed_password=hash_password(payload.password),
        role=payload.role,
        store_name=payload.store_name,
        is_active=payload.is_active,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


@router.put("/users/{user_id}", response_model=UserOut)
async def admin_update_user(
    user_id: int,
    payload: AdminUserUpdate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    for field, val in payload.model_dump(exclude_unset=True).items():
        setattr(user, field, val)
    await db.commit()
    await db.refresh(user)
    return user


@router.patch("/users/{user_id}/toggle-active", response_model=UserOut)
async def toggle_user_active(
    user_id: int,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    await db.commit()
    await db.refresh(user)
    return user


@router.patch("/users/{user_id}/role", response_model=UserOut)
async def change_user_role(
    user_id: int,
    payload: UserRoleUpdate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = payload.role
    await db.commit()
    await db.refresh(user)
    return user


@router.delete("/users/{user_id}")
async def admin_delete_user(
    user_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    if user_id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account")
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await db.delete(user)
    await db.commit()
    return {"message": "User deleted"}


@router.get("/products", response_model=list[ProductOut])
async def admin_list_products(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.seller))
        .order_by(Product.id.desc())
    )
    rows = (await db.scalars(stmt)).unique().all()
    return [_to_product_out(p) for p in rows]


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def admin_create_product(
    payload: ProductCreate,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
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
        seller_id=current_admin.id,
        slug=slug,
        is_approved=True,
        **payload.model_dump(),
    )
    db.add(product)
    await db.commit()
    stmt = (
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.seller))
        .where(Product.id == product.id)
    )
    saved = await db.scalar(stmt)
    return _to_product_out(saved)


@router.put("/products/{product_id}", response_model=ProductOut)
async def admin_update_product(
    product_id: int,
    payload: ProductUpdate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.seller))
        .where(Product.id == product_id)
    )
    product = await db.scalar(stmt)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    for field, val in payload.model_dump(exclude_unset=True).items():
        setattr(product, field, val)
    await db.commit()
    await db.refresh(product)
    return _to_product_out(product)


@router.patch("/products/{product_id}/approve", response_model=ProductOut)
async def approve_product(
    product_id: int,
    payload: ProductApproveUpdate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Product)
        .options(joinedload(Product.category), joinedload(Product.seller))
        .where(Product.id == product_id)
    )
    product = await db.scalar(stmt)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.is_approved = payload.is_approved
    await db.commit()
    await db.refresh(product)
    return _to_product_out(product)


@router.delete("/products/{product_id}")
async def admin_delete_product(
    product_id: int,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    product = await db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    await db.delete(product)
    await db.commit()
    return {"message": "Product deleted"}


@router.get("/orders")
async def admin_list_orders(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Order)
        .options(joinedload(Order.user), joinedload(Order.payment), joinedload(Order.items))
        .order_by(Order.created_at.desc())
    )
    orders = (await db.scalars(stmt)).unique().all()
    return [
        {
            "id": o.id,
            "order_number": o.order_number,
            "customer": o.user.full_name if o.user else "Customer",
            "items_count": len(o.items),
            "total_amount": o.total_amount,
            "payment_status": o.payment.payment_status if o.payment else "Pending",
            "order_status": o.order_status,
            "created_at": o.created_at,
        }
        for o in orders
    ]


@router.patch("/orders/{order_id}/status")
async def admin_update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    order = await db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.order_status = payload.order_status
    await db.commit()
    return {"message": "Order status updated", "order_status": order.order_status}


@router.get("/payments")
async def admin_list_payments(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Payment)
        .options(joinedload(Payment.order).joinedload(Order.user))
        .order_by(Payment.id.desc())
    )
    rows = (await db.scalars(stmt)).unique().all()
    return [
        {
            "id": p.id,
            "pid": f"PAY-{p.id}",
            "oid": p.order.order_number if p.order else f"#{p.order_id}",
            "customer": p.order.user.full_name if p.order and p.order.user else "Customer",
            "amount": p.amount,
            "method": p.payment_method,
            "txn": p.transaction_id,
            "status": p.payment_status,
            "paid_at": p.paid_at,
        }
        for p in rows
    ]


@router.get("/commissions")
async def admin_commissions(
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(
            User.id.label("seller_id"),
            User.full_name.label("seller_name"),
            User.email.label("seller_email"),
            func.count(func.distinct(OrderItem.order_id)).label("orders_count"),
            func.coalesce(func.sum(OrderItem.subtotal), 0.0).label("gross_sales"),
            func.coalesce(func.sum(OrderItem.commission_amount), 0.0).label("admin_commission"),
            func.coalesce(func.sum(OrderItem.seller_payout), 0.0).label("seller_payout"),
        )
        .outerjoin(OrderItem, OrderItem.seller_id == User.id)
        .where(User.role == "seller")
        .group_by(User.id, User.full_name, User.email)
        .order_by(func.coalesce(func.sum(OrderItem.commission_amount), 0.0).desc())
    )
    rows = (await db.execute(stmt)).all()
    by_seller = [
        {
            "seller_id": r.seller_id,
            "seller_name": r.seller_name,
            "seller_email": r.seller_email,
            "orders_count": int(r.orders_count or 0),
            "gross_sales": round(float(r.gross_sales or 0.0), 2),
            "admin_commission": round(float(r.admin_commission or 0.0), 2),
            "seller_payout": round(float(r.seller_payout or 0.0), 2),
        }
        for r in rows
    ]
    total_commission = round(sum(s["admin_commission"] for s in by_seller), 2)
    return {
        "commission_rate_percent": 10,
        "total_commission": total_commission,
        "by_seller": by_seller,
    }


@router.post("/categories", status_code=status.HTTP_201_CREATED)
async def admin_create_category(
    payload: dict,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    name = str(payload.get("name", "")).strip()
    if not name:
        raise HTTPException(status_code=400, detail="Category name is required")
    existing = await db.scalar(select(Category).where(Category.name.ilike(name)))
    if existing:
        raise HTTPException(status_code=400, detail="Category already exists")
    slug = _slugify(name)
    cat = Category(
        name=name,
        slug=slug,
        description=str(payload.get("description", "")).strip(),
        image_url=str(payload.get("image_url", "")).strip(),
    )
    db.add(cat)
    await db.commit()
    await db.refresh(cat)
    return {"id": cat.id, "name": cat.name, "slug": cat.slug, "description": cat.description}


@router.delete("/categories/{cat_id}")
async def admin_delete_category(
    cat_id: int,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    cat = await db.get(Category, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    prod_count = await db.scalar(select(func.count(Product.id)).where(Product.category_id == cat_id))
    if prod_count:
        raise HTTPException(status_code=400, detail="Cannot delete category that has products")
    await db.delete(cat)
    await db.commit()
    return {"message": "Category deleted"}
