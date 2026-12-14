from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, JSON, Enum as SqlEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.database import Base
from sqlalchemy import String, Integer, Float, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum


class OrderStatus(str, enum.Enum):
    PENDING = "pending"
    COOKING = "cooking"
    DELIVERING = "delivering"
    DELIVERED = "delivered"
    CANCELLED = "cancelled" 


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    status: Mapped[OrderStatus] = mapped_column(SqlEnum(OrderStatus), default=OrderStatus.PENDING, nullable=False)
    
    total_price: Mapped[float] = mapped_column(Float, nullable=False)
    
    # Доставка
    delivery_address: Mapped[str] = mapped_column(String(255), nullable=False)
    delivery_date: Mapped[str] = mapped_column(String(10), nullable=False)  # "10.08.2026"
    delivery_time: Mapped[str] = mapped_column(String(5), nullable=False)  # "14:30"
    
    comment: Mapped[str | None] = mapped_column(String(500), nullable=True)
    
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Связи
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan", lazy="selectin")


class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    order_id: Mapped[int] = mapped_column(Integer, ForeignKey("orders.id"), nullable=False, index=True)
    
    # Тип: "set" или "custom"
    type: Mapped[str] = mapped_column(String(10), nullable=False)
    
    # Если type="set"
    set_id: Mapped[int | None] = mapped_column(Integer, nullable=True)  # <-- Изменили str на int
    
    # Если type="custom"
    recipe_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("recipes.id"), nullable=True)
    
    # Название товара (добавили)
    name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    
    quantity: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    price: Mapped[float] = mapped_column(Float, nullable=False)
    
    # Снимок состава на момент заказа (JSONB)
    ingredients_snapshot: Mapped[dict] = mapped_column(JSONB, nullable=True)  # <-- Изменили JSON на JSONB
    
    # Связи
    order = relationship("Order", back_populates="items")
    recipe = relationship("Recipe")