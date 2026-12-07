from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.database import get_db
from app.models import Recipe
from app.schemas.recipe import RecipeCreate, RecipeResponse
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

@router.post("", response_model=RecipeResponse, status_code=201)
async def create_recipe(
    data: RecipeCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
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