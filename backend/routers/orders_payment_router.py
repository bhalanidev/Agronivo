from datetime import datetime, timezone
import random
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from backend.auth import get_current_user
from backend.database import get_db
from backend.models import Address, CartItem, Order, OrderItem, Payment, Product, User
from backend.schemas import CheckoutRequest, OrderItemOut, OrderOut, PaymentProcessRequest

router = APIRouter(tags=["Orders & Payments"])


@router.post("/api/orders/checkout", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
async def checkout_order(
    payload: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    cart_stmt = (
        select(CartItem)
        .options(joinedload(CartItem.product))
        .where(CartItem.user_id == current_user.id)
    )
    cart_items = (await db.scalars(cart_stmt)).unique().all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Your cart is empty")

    subtotal = 0.0
    for item in cart_items:
        if not item.product or item.product.stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {item.product.name if item.product else 'product'}",
            )
        subtotal += item.product.discount_price * item.quantity

    shipping_fee = 0.0 if subtotal >= 499 else 49.0
    total_amount = round(subtotal + shipping_fee, 2)

    address = Address(
        user_id=current_user.id,
        full_name=payload.address.full_name,
        phone=payload.address.phone,
        street_address=payload.address.street_address,
        city=payload.address.city,
        state=payload.address.state,
        pincode=payload.address.pincode,
        is_default=True,
    )
    db.add(address)
    await db.flush()

    order = Order(
        order_number=f"#AGN-{random.randint(10000, 99999)}",
        user_id=current_user.id,
        address_id=address.id,
        subtotal=round(subtotal, 2),
        shipping_fee=shipping_fee,
        total_amount=total_amount,
        order_status="Pending",
    )
    db.add(order)
    await db.flush()

    created_items: list[OrderItemOut] = []
    for item in cart_items:
        prod = item.product
        prod.stock -= item.quantity
        line_sub = round(prod.discount_price * item.quantity, 2)
        oi = OrderItem(
            order_id=order.id,
            product_id=prod.id,
            seller_id=prod.seller_id,
            quantity=item.quantity,
            unit_price=prod.discount_price,
            subtotal=line_sub,
        )
        db.add(oi)
        await db.flush()
        created_items.append(
            OrderItemOut(
                id=oi.id,
                product_id=oi.product_id,
                product_name=prod.name,
                quantity=oi.quantity,
                unit_price=oi.unit_price,
                subtotal=oi.subtotal,
            )
        )

    await db.execute(delete(CartItem).where(CartItem.user_id == current_user.id))
    await db.commit()
    await db.refresh(order)

    return OrderOut(
        id=order.id,
        order_number=order.order_number,
        user_id=order.user_id,
        subtotal=order.subtotal,
        shipping_fee=order.shipping_fee,
        total_amount=order.total_amount,
        order_status=order.order_status,
        created_at=order.created_at,
        items=created_items,
    )


@router.post("/api/payments/process")
async def process_payment(
    payload: PaymentProcessRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    order = await db.scalar(
        select(Order).options(joinedload(Order.items)).where(Order.id == payload.order_id, Order.user_id == current_user.id)
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    existing_pay = await db.scalar(select(Payment).where(Payment.order_id == order.id))
    if existing_pay and existing_pay.payment_status == "Paid":
        raise HTTPException(status_code=400, detail="Order is already paid")

    txn_id = payload.transaction_id or f"TXN_{uuid.uuid4().hex[:10].upper()}"
    is_cod = payload.payment_method == "COD"

    payment = existing_pay or Payment(
        order_id=order.id,
        user_id=current_user.id,
        payment_method=payload.payment_method,
        transaction_id=txn_id,
        amount=order.total_amount,
        payment_status="Pending" if is_cod else "Paid",
        paid_at=None if is_cod else datetime.now(timezone.utc),
    )
    if existing_pay:
        payment.payment_method = payload.payment_method
        payment.transaction_id = txn_id
        payment.payment_status = "Pending" if is_cod else "Paid"
        payment.paid_at = None if is_cod else datetime.now(timezone.utc)
    else:
        db.add(payment)

    if not is_cod:
        for item in order.items:
            comm = round(item.subtotal * 0.10, 2)
            item.commission_amount = comm
            item.seller_payout = round(item.subtotal - comm, 2)

    order.order_status = "Confirmed"
    await db.commit()
    return {
        "message": "Payment processed & order confirmed",
        "order_number": order.order_number,
        "transaction_id": txn_id,
        "payment_status": payment.payment_status,
        "order_status": order.order_status,
    }


@router.get("/api/orders/my-orders", response_model=list[OrderOut])
async def my_orders(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    )
    orders = (await db.scalars(stmt)).unique().all()
    return [
        OrderOut(
            id=o.id,
            order_number=o.order_number,
            user_id=o.user_id,
            subtotal=o.subtotal,
            shipping_fee=o.shipping_fee,
            total_amount=o.total_amount,
            order_status=o.order_status,
            created_at=o.created_at,
            items=[
                OrderItemOut(
                    id=i.id,
                    product_id=i.product_id,
                    product_name=i.product.name if i.product else None,
                    quantity=i.quantity,
                    unit_price=i.unit_price,
                    subtotal=i.subtotal,
                )
                for i in o.items
            ],
        )
        for o in orders
    ]
