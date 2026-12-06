from sqlalchemy import String, Integer, Float, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base

class Ingredient(Base):
    __tablename__ = "ingredients"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    step: Mapped[int] = mapped_column(Integer, nullable=False) # 1-основа, 2-белок, 3-овощи, 4-соус, 5-посыпка
    
    # Локализация
    name_ru: Mapped[str] = mapped_column(String(100), nullable=False)
    name_en: Mapped[str] = mapped_column(String(100), nullable=False)
    description_ru: Mapped[str] = mapped_column(Text, nullable=True)
    description_en: Mapped[str] = mapped_column(Text, nullable=True)
    
    emoji: Mapped[str] = mapped_column(String(10), nullable=False)
    weight: Mapped[str] = mapped_column(String(20), nullable=False)
    calories: Mapped[int] = mapped_column(Integer, default=0)
    protein: Mapped[float] = mapped_column(Float, default=0.0)
    fats: Mapped[float] = mapped_column(Float, default=0.0)
    carbs: Mapped[float] = mapped_column(Float, default=0.0)
    price: Mapped[int] = mapped_column(Integer, default=0)