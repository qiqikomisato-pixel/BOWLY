from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class OrderItemCreate(BaseModel):
    type: str  # "set" или "custom"
    set_id: Optional[int] = None  
    recipe_id: Optional[int] = None
    name: Optional[str] = None 
    quantity: int = 1
    price: float
    ingredients_snapshot: Optional[dict] = None

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    delivery_address: str
    delivery_date: str
    delivery_time: str
    comment: Optional[str] = None

class OrderItemResponse(BaseModel):
    id: int
    order_id: int
    type: str
    set_id: Optional[str] = None
    recipe_id: Optional[int] = None
    quantity: int
    price: float
    ingredients_snapshot: Optional[dict] = None

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    user_id: int
    status: str
    total_price: float
    delivery_address: str
    delivery_date: str
    delivery_time: str
    comment: Optional[str] = None
    created_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True