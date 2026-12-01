from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from backend.auth import get_current_user
from backend.database import get_db
from backend.models import CartItem, Product, User, WishlistItem
from backend.schemas import CartAdd, CartItemOut, CartUpdate, ProductOut

router = APIRouter(tags=["Cart & Wishlist"])


@router.get("/api/cart", response_model=list[CartItemOut])
async def get_cart(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(CartItem)
        .options(joinedload(CartItem.product))
        .where(CartItem.user_id == current_user.id)
        .order_by(CartItem.id)
    )
    items = (await db.scalars(stmt)).unique().all()
    return [
        CartItemOut(
            id=item.id,
            product_id=item.product_id,
            quantity=item.quantity,
            product_name=item.product.name,
            price=item.product.price,
            discount_price=item.product.discount_price,
            unit=item.product.unit,
            image_main=item.product.image_main,
            stock=item.product.stock,
            line_total=round(item.product.discount_price * item.quantity, 2),
        )
        for item in items
        if item.product
    ]


@router.post("/api/cart/add", status_code=status.HTTP_201_CREATED)
async def add_to_cart(
    payload: CartAdd,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    product = await db.get(Product, payload.product_id)
    if not product or not product.is_approved:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.stock < payload.quantity:
        raise HTTPException(status_code=400, detail="Insufficient product stock")

    existing = await db.scalar(
        select(CartItem).where(
            CartItem.user_id == current_user.id,
            CartItem.product_id == payload.product_id,
        )
    )
    if existing:
        new_qty = existing.quantity + payload.quantity
        if product.stock < new_qty:
            raise HTTPException(status_code=400, detail="Requested quantity exceeds available stock")
        existing.quantity = new_qty
    else:
        db.add(CartItem(user_id=current_user.id, product_id=payload.product_id, quantity=payload.quantity))

    await db.commit()
    return {"message": f"{product.name} added to cart"}


@router.put("/api/cart/update/{item_id}")
async def update_cart_item(
    item_id: int,
    payload: CartUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    item = await db.scalar(
        select(CartItem).options(joinedload(CartItem.product)).where(
            CartItem.id == item_id, CartItem.user_id == current_user.id
        )
    )
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if item.product.stock < payload.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    item.quantity = payload.quantity
    await db.commit()
    return {"message": "Cart updated", "quantity": item.quantity}


@router.delete("/api/cart/remove/{item_id}")
async def remove_cart_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    item = await db.scalar(
        select(CartItem).where(CartItem.id == item_id, CartItem.user_id == current_user.id)
    )
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    await db.delete(item)
    await db.commit()
    return {"message": "Item removed from cart"}


@router.get("/api/wishlist", response_model=list[ProductOut])
async def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(WishlistItem)
        .options(joinedload(WishlistItem.product).joinedload(Product.category))
        .where(WishlistItem.user_id == current_user.id)
    )
    items = (await db.scalars(stmt)).unique().all()
    return [
        ProductOut(
            id=w.product.id,
            seller_id=w.product.seller_id,
            category_id=w.product.category_id,
            category_name=w.product.category.name if w.product.category else None,
            name=w.product.name,
            slug=w.product.slug,
            description=w.product.description,
            price=w.product.price,
            discount_price=w.product.discount_price,
            stock=w.product.stock,
            unit=w.product.unit,
            image_main=w.product.image_main,
            image_back=w.product.image_back,
            image_use=w.product.image_use,
            is_approved=w.product.is_approved,
            created_at=w.product.created_at,
        )
        for w in items
        if w.product
    ]


@router.post("/api/wishlist/toggle/{product_id}")
async def toggle_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    product = await db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing = await db.scalar(
        select(WishlistItem).where(
            WishlistItem.user_id == current_user.id,
            WishlistItem.product_id == product_id,
        )
    )
    if existing:
        await db.delete(existing)
        await db.commit()
        return {"in_wishlist": False, "message": "Removed from wishlist"}

    db.add(WishlistItem(user_id=current_user.id, product_id=product_id))
    await db.commit()
    return {"in_wishlist": True, "message": "Saved to wishlist"}
