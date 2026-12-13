from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List

from app.database import get_db
from app.models import User, Order, OrderItem, BowlSet, Recipe
from app.schemas.order import OrderResponse
from app.schemas.auth import UserResponse
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])


# --- ЗАКАЗЫ ---

@router.get("/orders", response_model=List[OrderResponse])
async def admin_get_all_orders(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Получить все заказы (только для админа)"""
    result = await db.execute(
        select(Order)
        .order_by(Order.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    orders = result.scalars().all()
    
    # Подгружаем items для каждого заказа
    for order in orders:
        items_result = await db.execute(
            select(OrderItem).where(OrderItem.order_id == order.id)
        )
        order.items = items_result.scalars().all()
    
    return orders


@router.patch("/orders/{order_id}/status")
async def admin_change_order_status(
    order_id: int,
    status_data: dict,  # {"status": "cooking"}
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Сменить статус заказа (только для админа)"""
    new_status = status_data.get("status")
    
    valid_statuses = ["pending", "cooking", "delivering", "delivered", "cancelled"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalar_one_or_none()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = new_status
    await db.commit()
    await db.refresh(order)
    
    return {"detail": "Status updated", "order_id": order.id, "new_status": new_status}


# --- ПОЛЬЗОВАТЕЛИ ---

@router.get("/users")
async def admin_get_users(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Получить список пользователей (только для админа)"""
    result = await db.execute(
        select(User)
        .order_by(User.id)
        .offset(skip)
        .limit(limit)
    )
    users = result.scalars().all()
    
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role.value if hasattr(u.role, "value") else str(u.role),
            "is_active": u.is_active,
        }
        for u in users
    ]

# --- СЕТЫ (ТОВАРЫ) ---

@router.delete("/sets/{set_id}")
async def admin_delete_set(
    set_id: str,  # <-- было int, стало str
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Удалить сет (только для админа)"""
    result = await db.execute(select(BowlSet).where(BowlSet.id == set_id))
    set_item = result.scalar_one_or_none()
    
    if not set_item:
        raise HTTPException(status_code=404, detail="Set not found")
    
    await db.delete(set_item)
    await db.commit()
    
    return {"detail": "Set deleted", "id": set_id}

@router.get("/sets")
async def admin_get_all_sets(
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Получить все сеты без пагинации (только для админа)"""
    result = await db.execute(select(BowlSet).order_by(BowlSet.id))
    return result.scalars().all()

@router.delete("/users/{user_id}")
async def admin_delete_user(
    user_id: int,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Удалить пользователя (только для админа)"""
    # Запрещаем удалять самого себя
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    await db.delete(user)
    await db.commit()
    
    return {"detail": "User deleted", "id": user_id}