from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import sets , ingredients, auth, recipes, orders, users , admin

app = FastAPI(
    title="BOWLY API",
    description="API для онлайн-конструктора здорового питания",
    version="1.0.0"
)
# CORS настройки
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:9000",  # Vite dev server
        "http://localhost:3000",  # На всякий случай
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],  # Разрешаем все методы (GET, POST, PUT, DELETE, PATCH, OPTIONS)
    allow_headers=["*"],  # Разрешаем все заголовки (Authorization, Content-Type и т.д.)
)

# Подключаем роутеры
app.include_router(sets.router)
app.include_router(ingredients.router) 
app.include_router(auth.router)
app.include_router(recipes.router)  
app.include_router(orders.router)   
app.include_router(users.router) 
app.include_router(admin.router)

@app.get("/")
async def root():
    return {"message": "BOWLY API is running!"}

@app.get("/health")
def health():
    return {"status": "ok"}