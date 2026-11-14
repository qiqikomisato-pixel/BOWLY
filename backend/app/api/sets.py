from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models import BowlSet

router = APIRouter(prefix="/api/sets", tags=["Sets"])

@router.get("")
async def get_sets(
    page: int = Query(1, ge=1), 
    size: int = Query(12, ge=1, le=50),
    category: str = Query(None),
    db: AsyncSession = Depends(get_db)
):
    # Базовый запрос
    query = select(BowlSet)
    
    # Если выбрана категория (кроме 'all')
    if category and category != "all":
        query = query.where(BowlSet.category == category)
        
    # Считаем общее количество подходящих сетов
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    # Применяем пагинацию (сдвиг и лимит)
    offset = (page - 1) * size
    query = query.offset(offset).limit(size)
    
    # Получаем данные
    result = await db.execute(query)
    items = result.scalars().all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "size": size,
        "pages": (total + size - 1) // size # Всего страниц
    }