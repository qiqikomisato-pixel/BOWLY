from sqlalchemy import String, Integer, Float, JSON, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base

class BowlSet(Base):
    __tablename__ = "bowl_sets"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    
    # Локализация (ТЗ 4.3)
    name_ru: Mapped[str] = mapped_column(String(100), nullable=False)
    name_en: Mapped[str] = mapped_column(String(100), nullable=False)
    description_ru: Mapped[str] = mapped_column(Text, nullable=True)
    description_en: Mapped[str] = mapped_column(Text, nullable=True)
    
    emoji: Mapped[str] = mapped_column(String(10), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    tags: Mapped[list] = mapped_column(JSON, default=list)
    price: Mapped[int] = mapped_column(Integer, nullable=False)
    calories: Mapped[int] = mapped_column(Integer, default=0)
    protein: Mapped[float] = mapped_column(Float, default=0.0)
    fats: Mapped[float] = mapped_column(Float, default=0.0)
    carbs: Mapped[float] = mapped_column(Float, default=0.0)
    ingredients: Mapped[list] = mapped_column(JSON, default=list) # Список ID ингредиентов