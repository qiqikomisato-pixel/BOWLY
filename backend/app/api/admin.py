from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List

from app.database import get_db
from app.models import User, Order, BowlSet
from app.models.order import OrderStatus  # <-- ВАЖНО: импорт enum
from app.schemas.order import OrderResponse
from app.dependencies.auth import require_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])


# ================= ЗАКАЗЫ =================

@router.get("/orders", response_model=List[OrderResponse])
async def admin_get_all_orders(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items), selectinload(Order.user))
        .order_by(Order.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()


@router.patch("/orders/{order_id}/status")
async def admin_change_order_status(
    order_id: int,
    status_data: dict,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    new_status = status_data.get("status")
    valid = ["pending", "cooking", "delivering", "delivered", "cancelled"]
    if new_status not in valid:
        raise HTTPException(status_code=400, detail=f"Invalid status: {new_status}")

    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Присваиваем ЭКЗЕМПЛЯР enum, а не строку
    order.status = new_status.upper()  # "cancelled" -> "CANCELLED"
    await db.commit()

    return {"detail": "Status updated", "order_id": order.id, "new_status": new_status}


# ================= ПОЛЬЗОВАТЕЛИ (только просмотр) =================

@router.get("/users")
async def admin_get_users(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).order_by(User.id).offset(skip).limit(limit))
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


# ================= СЕТЫ =================

@router.get("/sets")
async def admin_get_all_sets(
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(BowlSet).order_by(BowlSet.id))
    return result.scalars().all()


@router.delete("/sets/{set_id}")
async def admin_delete_set(
    set_id: str,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(BowlSet).where(BowlSet.id == set_id))
    set_item = result.scalar_one_or_none()
    if not set_item:
        raise HTTPException(status_code=404, detail="Set not found")
    await db.delete(set_item)
    await db.commit()
    return {"detail": "Set deleted", "id": set_id}