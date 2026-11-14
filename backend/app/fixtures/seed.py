import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import async_session_maker
from app.models import Ingredient , BowlSet

# Берем данные из твоего старого data/products.js
INGREDIENTS_DATA = [
    # --- Шаг 1: Основа ---
    {"id": "rice-white", "step": 1, "name": "Рис белый", "emoji": "🍚", "weight": "150г", "calories": 180, "protein": 4.0, "fats": 1.0, "carbs": 38.0, "price": 50, "description": "Классическая база, нежный вкус"},
    {"id": "rice-brown", "step": 1, "name": "Рис бурый", "emoji": "🌾", "weight": "150г", "calories": 165, "protein": 4.0, "fats": 1.5, "carbs": 34.0, "price": 60, "description": "Полезный, с ореховым оттенком"},
    {"id": "quinoa", "step": 1, "name": "Киноа", "emoji": "🌱", "weight": "120г", "calories": 140, "protein": 5.0, "fats": 2.5, "carbs": 24.0, "price": 80, "description": "Суперфуд, богат белком"},
    {"id": "noodle-rice", "step": 1, "name": "Лапша рисовая", "emoji": "🍜", "weight": "140г", "calories": 160, "protein": 2.0, "fats": 0.5, "carbs": 36.0, "price": 55, "description": "Легкая и воздушная"},
    
    # --- Шаг 2: Белок ---
    {"id": "chicken", "step": 2, "name": "Курица гриль", "emoji": "🍗", "weight": "120г", "calories": 165, "protein": 31.0, "fats": 3.5, "carbs": 0.0, "price": 120, "description": "Нежное филе на гриле"},
    {"id": "salmon", "step": 2, "name": "Лосось", "emoji": "🐟", "weight": "130г", "calories": 250, "protein": 25.0, "fats": 16.0, "carbs": 0.0, "price": 180, "description": "Богат омега-3"},
    {"id": "tofu", "step": 2, "name": "Тофу", "emoji": "🧈", "weight": "140г", "calories": 120, "protein": 12.0, "fats": 7.0, "carbs": 3.0, "price": 90, "description": "Растительный белок"},
    
    # --- Шаг 3: Овощи ---
    {"id": "cucumber", "step": 3, "name": "Огурец", "emoji": "🥒", "weight": "60г", "calories": 10, "protein": 0.5, "fats": 0.0, "carbs": 2.0, "price": 20, "description": "Свежий и хрустящий"},
    {"id": "avocado", "step": 3, "name": "Авокадо", "emoji": "🥑", "weight": "60г", "calories": 95, "protein": 1.0, "fats": 9.0, "carbs": 3.0, "price": 80, "description": "Кремовый и питательный"},
    
    # --- Шаг 4: Соус ---
    {"id": "ranch", "step": 4, "name": "Йогуртовый ранч", "emoji": "🥛", "weight": "40г", "calories": 45, "protein": 2.0, "fats": 2.5, "carbs": 3.0, "price": 30, "description": "Нежный и сливочный"},
    {"id": "pesto", "step": 4, "name": "Зелёный песто-лайт", "emoji": "🌿", "weight": "35г", "calories": 80, "protein": 1.5, "fats": 7.0, "carbs": 2.0, "price": 40, "description": "Ароматный и яркий"},
    
    # --- Шаг 5: Посыпка ---
    {"id": "sesame-white", "step": 5, "name": "Кунжут белый", "emoji": "⚪", "weight": "15г", "calories": 40, "protein": 1.5, "fats": 3.5, "carbs": 1.0, "price": 20, "description": "Нежный ореховый привкус"}
]

import random

# ... (твой INGREDIENTS_DATA оставляем как есть) ...

# Базовые названия для сетов (чтобы было красиво)
SET_NAMES = {
    "chicken": ["Фитнес с курицей", "Курица терияки", "Протеиновый буст", "Гриль-боул", "Куриный рай"],
    "seafood": ["Средиземноморский", "Тайский с креветками", "Лосось на киноа", "Тунец-боул", "Морской коктейль"],
    "vegan": ["Веган-детокс", "Зелёный боул", "Тофу-терапия", "Растительный баланс", "Эко-боул"],
    "spicy": ["Кимчи-боул", "Огненный дракон", "Острые креветки", "Спайси-микс", "Перечный буст"]
}

def generate_sets(count=100):
    sets = []
    
    # Берем списки ингредиентов по шагам
    bases = [i for i in INGREDIENTS_DATA if i["step"] == 1]
    proteins = [i for i in INGREDIENTS_DATA if i["step"] == 2]
    veggies = [i for i in INGREDIENTS_DATA if i["step"] == 3]
    sauces = [i for i in INGREDIENTS_DATA if i["step"] == 4]
    toppings = [i for i in INGREDIENTS_DATA if i["step"] == 5]

    categories = ["chicken", "seafood", "vegan", "spicy"]
    
    for i in range(count):
        # Выбираем категорию по кругу
        cat = categories[i % 4]
        
        # Выбираем основу и белок в зависимости от категории
        base = random.choice(bases)
        
        if cat == "chicken":
            protein = next(p for p in proteins if p["id"] == "chicken")
        elif cat == "seafood":
            protein = random.choice([p for p in proteins if p["id"] in ["salmon", "tofu"]]) # временно
        elif cat == "vegan":
            protein = next(p for p in proteins if p["id"] == "tofu")
        else: # spicy
            protein = random.choice([p for p in proteins if p["id"] in ["chicken", "salmon"]])

        # Выбираем 3 овоща
        chosen_veggies = random.sample(veggies, min(3, len(veggies)))
        sauce = random.choice(sauces)
        topping = random.choice(toppings)

        # Считаем БЖУ
        all_ing = [base, protein] + chosen_veggies + [sauce, topping]
        total_cal = sum(x["calories"] for x in all_ing)
        total_pro = sum(x["protein"] for x in all_ing)
        total_fat = sum(x["fats"] for x in all_ing)
        total_carb = sum(x["carbs"] for x in all_ing)
        total_price = sum(x["price"] for x in all_ing) 

        # Название
        name_list = SET_NAMES[cat]
        name = f"{name_list[i % len(name_list)]} #{i+1}"
        
        # Теги
        tags = ["Хит"] if i % 7 == 0 else (["Новинка"] if i % 11 == 0 else [])

        sets.append({
            "id": f"set-gen-{i+1}",
            "name": name,
            "emoji": "🥗" if cat == "vegan" else ("🍗" if cat == "chicken" else ("🍤" if cat == "seafood" else "🌶️")),
            "category": cat,
            "tags": tags,
            "price": total_price,
            "calories": total_cal,
            "protein": float(total_pro),
            "fats": float(total_fat),
            "carbs": float(total_carb),
            "ingredients": [x["id"] for x in all_ing]
        })
        
    return sets

async def seed_ingredients(session: AsyncSession):
    for item in INGREDIENTS_DATA:
        session.add(Ingredient(**item))
    print(f" Added {len(INGREDIENTS_DATA)} ingredients")

SETS_DATA = generate_sets(100) 

async def seed_bowl_sets(session: AsyncSession):
    for item in SETS_DATA:
        session.add(BowlSet(**item))
    print(f"Added {len(SETS_DATA)} sets")

async def main():
    async with async_session_maker() as session:
        await seed_ingredients(session)
        await seed_bowl_sets(session)
        await session.commit()

if __name__ == "__main__":
    asyncio.run(main())