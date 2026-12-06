from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import sets , ingredients # <-- Импортируем наш роутер

app = FastAPI(
    title="BOWLY API",
    description="API для онлайн-конструктора здорового питания",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем роутер
app.include_router(sets.router)
app.include_router(ingredients.router) 

@app.get("/")
async def root():
    return {"message": "BOWLY API is running!"}