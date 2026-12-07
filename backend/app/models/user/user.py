from sqlalchemy import String, Integer, Boolean, Enum as SqlEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship 
from app.database import Base
import enum

# Перечисление ролей (чтобы в БД нельзя было записать левую роль)
class UserRole(str, enum.Enum):
    USER = "user"
    OPERATOR = "operator"
    ADMIN = "admin"

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    
    # Данные для входа
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    
    # Личные данные
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    address: Mapped[str | None] = mapped_column(String(255), nullable=True)
    
    # Роли и филиалы
    role: Mapped[UserRole] = mapped_column(SqlEnum(UserRole), default=UserRole.USER, nullable=False)
    branch_id: Mapped[int | None] = mapped_column(Integer, nullable=True) # Пока просто число, потом сделаем таблицу branches
    
    # Безопасность и сессии
    session_ttl: Mapped[int] = mapped_column(Integer, default=604800, nullable=False) # 7 дней по умолчанию
    token_version: Mapped[int] = mapped_column(Integer, default=0, nullable=False) # Для logout со всех устройств
    
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    # Связи с рецептами и заказами
    recipes = relationship("Recipe", back_populates="user", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")