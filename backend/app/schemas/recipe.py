from pydantic import BaseModel
from datetime import datetime

class RecipeCreate(BaseModel):
    name: str
    ingredients: dict
    total_price: float
    total_calories: float
    total_protein: float
    total_fats: float
    total_carbs: float

class RecipeResponse(BaseModel):
    id: int
    user_id: int
    name: str
    ingredients: dict
    total_price: float
    total_calories: float
    total_protein: float
    total_fats: float
    total_carbs: float
    created_at: datetime

    class Config:
        from_attributes = True

class RecipeUpdate(BaseModel):
    name: str | None = None
    
    class Config:
        from_attributes = True