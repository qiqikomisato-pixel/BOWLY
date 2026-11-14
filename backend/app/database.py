from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from app.config import settings

# Движок (двигатель) для подключения к БД
engine = create_async_engine(
    settings.database_url,
    echo=False, 
)

# Фабрика сессий (каждый запрос к БД будет использовать свою сессию)
async_session_maker = async_sessionmaker(
    engine, 
    class_=AsyncSession, 
    expire_on_commit=False
)

# Базовый класс для всех наших моделей (таблиц)
class Base(DeclarativeBase):
    pass

# Зависимость для FastAPI (получение сессии)
async def get_db():
    async with async_session_maker() as session:
        yield session