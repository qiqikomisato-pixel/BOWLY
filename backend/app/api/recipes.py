from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from fastapi import HTTPException

from app.database import get_db
from app.models import Recipe
from app.schemas.recipe import RecipeCreate, RecipeResponse, RecipeUpdate
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/recipes", tags=["Recipes"])

@router.get("", response_model=List[RecipeResponse])
async def get_recipes(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Recipe).where(Recipe.user_id == current_user.id).order_by(Recipe.created_at.desc())
    )
    return result.scalars().all()
@router.get("/{recipe_id}", response_model=RecipeResponse)
async def get_recipe_by_id(
    recipe_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Получить рецепт по ID (только если он принадлежит текущему пользователю)"""
    result = await db.execute(
        select(Recipe).where(
            Recipe.id == recipe_id,
            Recipe.user_id == current_user.id
        )
    )
    recipe = result.scalar_one_or_none()
    
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found or access denied")
    
    return recipe
@router.patch("/{recipe_id}", response_model=RecipeResponse)
async def update_recipe(
    recipe_id: int,
    data: RecipeUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Обновить рецепт (только если он принадлежит текущему пользователю)"""
    result = await db.execute(
        select(Recipe).where(
            Recipe.id == recipe_id,
            Recipe.user_id == current_user.id
        )
    )
    recipe = result.scalar_one_or_none()
    
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found or access denied")
    
    # Обновляем только разрешенные поля
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(recipe, field, value)
    
    await db.commit()
    await db.refresh(recipe)
    return recipe

@router.post("", response_model=RecipeResponse, status_code=201)
async def create_recipe(
    data: RecipeCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Сохранить новый рецепт. Если такой же боул уже есть — вернуть существующий."""
    # Ищем идентичный рецепт этого пользователя (сравнение JSON по значениям)
    existing_result = await db.execute(
        select(Recipe).where(
            Recipe.user_id == current_user.id,
            Recipe.ingredients == data.ingredients
        )
    )
    existing = existing_result.scalar_one_or_none()
    if existing:
        return existing  # не создаём дубликат

    recipe = Recipe(
        user_id=current_user.id,
        name=data.name,
        ingredients=data.ingredients,
        total_price=data.total_price,
        total_calories=data.total_calories,
        total_protein=data.total_protein,
        total_fats=data.total_fats,
        total_carbs=data.total_carbs,
    )
    db.add(recipe)
    await db.commit()
    await db.refresh(recipe)
    return recipe
@router.delete("/{recipe_id}")
async def delete_recipe(
    recipe_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Recipe).where(Recipe.id == recipe_id, Recipe.user_id == current_user.id)
    )
    recipe = result.scalar_one_or_none()
    
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    await db.delete(recipe)
    await db.commit()
    return {"detail": "Recipe deleted"}