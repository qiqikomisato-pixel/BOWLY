from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Создаём приложение
app = FastAPI(
    title="BOWLY API",
    description="API для онлайн-конструктора здорового питания",
    version="1.0.0"
)

# Настраиваем CORS, чтобы React (localhost:5173) мог делать запросы
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"], # Адреса нашего фронтенда
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Простой тестовый эндпоинт, чтобы проверить, что сервер работает
@app.get("/")
async def root():
    return {"message": "BOWLY API is running!"}