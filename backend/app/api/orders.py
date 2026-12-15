from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.database import get_db
from app.models import Order, OrderItem, BowlSet, Ingredient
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
        select(Order)
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    )
    orders = result.scalars().all()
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
        ingredients_snapshot = item_data.ingredients_snapshot

        # Если это готовый сет и snapshot не передан — подгружаем состав из БД
        if item_data.type == "set" and not ingredients_snapshot and item_data.set_id:
            # 1. Получаем сет
            set_result = await db.execute(
                select(BowlSet).where(BowlSet.id == item_data.set_id)
            )
            bowl_set = set_result.scalar_one_or_none()

            if bowl_set and bowl_set.ingredients:
                # 2. ingredients — это JSON со списком ID ингредиентов
                ingredient_ids = bowl_set.ingredients
                
                # 3. Подгружаем ингредиенты по ID
                ing_result = await db.execute(
                    select(Ingredient).where(Ingredient.id.in_(ingredient_ids))
                )
                ingredients = ing_result.scalars().all()

                # 4. Формируем snapshot с локализацией
                ingredients_snapshot = [
                    {
                        "id": ing.id,
                        "name_ru": ing.name_ru,
                        "name_en": ing.name_en,
                        "step": ing.step,
                        "calories": ing.calories,
                        "protein": ing.protein,
                        "fats": ing.fats,
                        "carbs": ing.carbs,
                        "weight": ing.weight,
                        "emoji": ing.emoji,
                    }
                    for ing in ingredients
                ]

        order_item = OrderItem(
            order_id=order.id,
            type=item_data.type,
            set_id=item_data.set_id,
            recipe_id=item_data.recipe_id,
            name=item_data.name,
            quantity=item_data.quantity,
            price=item_data.price,
            ingredients_snapshot=ingredients_snapshot,
        )
        db.add(order_item)

    await db.commit()
    await db.refresh(order)

    return order


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order_by_id(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Order).where(
            Order.id == order_id,
            Order.user_id == current_user.id
        )
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found or access denied")

    items_result = await db.execute(
        select(OrderItem).where(OrderItem.order_id == order.id)
    )
    order.items = items_result.scalars().all()

    return order