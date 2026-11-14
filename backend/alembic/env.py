import sys
import os
from logging.config import fileConfig

from sqlalchemy import pool
from sqlalchemy.ext.asyncio import async_engine_from_config
from alembic import context

# Добавляем путь к проекту, чтобы импорты работали
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

# Импортируем наши настройки и базовый класс моделей
from app.config import settings
from app.database import Base
from app.models import User  # Важно: импортируем модель, чтобы Alembic её видел

# Конфигурация Alembic
config = context.config

# Настраиваем логирование из alembic.ini
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Указываем, где лежат наши модели (метаданные)
target_metadata = Base.metadata


def get_url():
    """Берем URL базы данных из наших настроек (.env)"""
    return settings.database_url


def run_migrations_offline() -> None:
    """Запуск миграций в 'offline' режиме (без подключения к БД)"""
    url = get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection):
    """Вспомогательная функция для настройки контекста"""
    context.configure(
        connection=connection, 
        target_metadata=target_metadata
    )

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Запуск миграций в 'online' режиме (с подключением к БД)"""
    # Берем секцию из конфига и подставляем наш URL
    configuration = config.get_section(config.config_ini_section, {})
    configuration["sqlalchemy.url"] = get_url()

    # Создаем асинхронный движок
    connectable = async_engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        # Запускаем синхронную функцию миграции внутри асинхронного соединения
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    """Обертка для запуска асинхронных миграций"""
    import asyncio
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()