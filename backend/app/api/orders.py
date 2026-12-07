from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.database import get_db
from app.models import Order, OrderItem
from app.schemas.order import OrderCreate, OrderResponse
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/orders", tags=["Orders"])

@router.get("", response_model=List[OrderResponse])
async def get_orders(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Order).where(Order.user_id == current_user.id).order_by(Order.created_at.desc())
    )
    orders = result.scalars().all()
    
    for order in orders:
        items_result = await db.execute(
            select(OrderItem).where(OrderItem.order_id == order.id)
        )
        order.items = items_result.scalars().all()
    
    return orders

@router.post("", response_model=OrderResponse, status_code=201)
async def create_order(
    data: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    total_price = sum(item.price * item.quantity for item in data.items)
    
    order = Order(
        user_id=current_user.id,
        total_price=total_price,
        delivery_address=data.delivery_address,
        delivery_date=data.delivery_date,
        delivery_time=data.delivery_time,
        comment=data.comment,
    )
    db.add(order)
    await db.flush()
    
    for item_data in data.items:
        order_item = OrderItem(
            order_id=order.id,
            type=item_data.type,
            set_id=item_data.set_id,
            recipe_id=item_data.recipe_id,
            quantity=item_data.quantity,
            price=item_data.price,
            ingredients_snapshot=item_data.ingredients_snapshot,
        )
        db.add(order_item)
    
    await db.commit()
    await db.refresh(order)
    
    items_result = await db.execute(
        select(OrderItem).where(OrderItem.order_id == order.id)
    )
    order.items = items_result.scalars().all()
    
    return order