from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models import BowlSet, Ingredient

router = APIRouter(prefix="/api/sets", tags=["Sets"])

@router.get("")
async def get_sets(
    page: int = Query(1, ge=1), 
    size: int = Query(12, ge=1, le=50),
    category: str = Query(None),
    lang: str = Query("ru", pattern="^(ru|en)$"), # <-- Добавили язык
    db: AsyncSession = Depends(get_db)
):
    query = select(BowlSet)
    if category and category != "all":
        query = query.where(BowlSet.category == category)
        
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    offset = (page - 1) * size
    query = query.offset(offset).limit(size)
    
    result = await db.execute(query)
    items = result.scalars().all()

    # Форматируем ответ, подставляя нужное имя в поле "name"
    formatted_items = []
    for item in items:
        formatted_items.append({
            "id": item.id,
            "name": item.name_ru if lang == "ru" else item.name_en,
            "emoji": item.emoji,
            "category": item.category,
            "tags": item.tags,
            "price": item.price,
            "calories": item.calories,
            "protein": item.protein,
            "fats": item.fats,
            "carbs": item.carbs,
            "ingredients": item.ingredients # Для списка оставляем ID, это нормально
        })

    return {
        "items": formatted_items,
        "total": total,
        "page": page,
        "size": size,
        "pages": (total + size - 1) // size
    }

@router.get("/{set_id}")
async def get_set_by_id(
    set_id: str,
    lang: str = Query("ru", pattern="^(ru|en)$"), # <-- Добавили язык
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(BowlSet).where(BowlSet.id == set_id))
    bowl_set = result.scalar_one_or_none()
    
    if not bowl_set:
        raise HTTPException(status_code=404, detail="Set not found")
    
    # Получаем объекты ингредиентов по их ID
    ing_result = await db.execute(
        select(Ingredient).where(Ingredient.id.in_(bowl_set.ingredients))
    )
    ingredients = ing_result.scalars().all()
    
    # Создаем словарь для быстрого поиска по ID
    ing_dict = {ing.id: ing for ing in ingredients}
    
    # Собираем итоговый ответ с переведенными названиями ингредиентов
    return {
        "id": bowl_set.id,
        "name": bowl_set.name_ru if lang == "ru" else bowl_set.name_en,
        "description": bowl_set.description_ru if lang == "ru" else bowl_set.description_en,
        "emoji": bowl_set.emoji,
        "category": bowl_set.category,
        "tags": bowl_set.tags,
        "price": bowl_set.price,
        "calories": bowl_set.calories,
        "protein": bowl_set.protein,
        "fats": bowl_set.fats,
        "carbs": bowl_set.carbs,
        "ingredients": [
            {
                "id": ing.id,
                "name": ing.name_ru if lang == "ru" else ing.name_en,
                "emoji": ing.emoji,
                "weight": ing.weight
            }
            for ing_id in bowl_set.ingredients
            if (ing := ing_dict.get(ing_id)) # Безопасное получение из словаря
        ]
    }