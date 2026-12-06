from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models import Ingredient

router = APIRouter(prefix="/api/ingredients", tags=["Ingredients"])

@router.get("")
async def get_ingredients(
    step: int = Query(None, ge=1, le=5),
    lang: str = Query("ru", pattern="^(ru|en)$"),
    db: AsyncSession = Depends(get_db)
):
    query = select(Ingredient)
    if step is not None:
        query = query.where(Ingredient.step == step)

    result = await db.execute(query)
    ingredients = result.scalars().all()

    return [
        {
            "id": ing.id,
            "step": ing.step,
            "name": ing.name_ru if lang == "ru" else ing.name_en,
            "description": ing.description_ru if lang == "ru" else ing.description_en,
            "emoji": ing.emoji,
            "weight": ing.weight,
            "calories": ing.calories,
            "protein": ing.protein,
            "fats": ing.fats,
            "carbs": ing.carbs,
            "price": ing.price,
        }
        for ing in ingredients
    ]