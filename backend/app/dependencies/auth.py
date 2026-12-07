from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models import User
from app.core.security import decode_token

# Схема безопасности — токен приходит в заголовке Authorization: Bearer <token>
security_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Получает текущего пользователя из access-токена"""
    if credentials is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    # Декодируем токен
    payload = decode_token(credentials.credentials)
    if payload is None or payload.get("type") != "access":
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    # Ищем пользователя в БД
    result = await db.execute(select(User).where(User.id == int(user_id)))
    user = result.scalar_one_or_none()

    if user is None or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")

    # Проверяем token_version — если пользователь нажал "Выйти со всех устройств",
    # все старые токены становятся невалидными
    if payload.get("token_version") != user.token_version:
        raise HTTPException(status_code=401, detail="Token revoked")

    return user


async def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Проверяет, что текущий пользователь — админ"""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    return current_user